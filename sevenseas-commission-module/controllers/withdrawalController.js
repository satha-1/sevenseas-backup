const Withdrawal = require('../models/Withdrawal')
const ErrorResponse = require('../utils/errorResponse')
const asyncHandler = require('../middleware/asyncHandler')

/**
 * @desc    Create a new withdrawal request
 * @route   POST /api/withdrawals
 * @access  Private
 */
exports.createWithdrawal = asyncHandler(async (req, res, next) => {
    const { userId, amount, message } = req.body;

    // Validate required fields
    if (!userId) {
        return next(new ErrorResponse('User ID is required', 400));
    }

    if (!amount || amount <= 0) {
        return next(new ErrorResponse('Valid amount is required', 400));
    }

    // Create withdrawal request
    const withdrawal = await Withdrawal.create({
        user: userId,
        amount,
        message: message || '',
    });

    // Populate user information for response
    await withdrawal.populate('user', 'name email');

    res.status(201).json({
        success: true,
        data: withdrawal,
        message: 'Withdrawal request created successfully'
    });
});

/**
 * @desc    Get all withdrawal requests with filtering and pagination
 * @route   GET /api/withdrawals
 * @access  Private
 */
exports.getWithdrawals = asyncHandler(async (req, res, next) => {
    const { 
        page = 1, 
        limit = 10, 
        sort = '-createdAt', 
        status,
        userId,
        fromDate,
        toDate
    } = req.query;

    const query = {};

    // Filter by status
    if (status) {
        query.status = status;
    }

    // Filter by user
    if (userId) {
        query.user = userId;
    }

    // Filter by date range
    if (fromDate || toDate) {
        query.createdAt = {};
        if (fromDate) {
            query.createdAt.$gte = new Date(fromDate);
        }
        if (toDate) {
            query.createdAt.$lte = new Date(toDate);
        }
    }

    const withdrawals = await Withdrawal.find(query)
        .sort(sort)
        .limit(parseInt(limit))
        .skip((page - 1) * limit)
        .populate('user', 'name email')
        .populate('processedBy', 'name email');

    const total = await Withdrawal.countDocuments(query);

    res.status(200).json({
        success: true,
        count: withdrawals.length,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
        },
        data: withdrawals
    });
});

/**
 * @desc    Get single withdrawal request
 * @route   GET /api/withdrawals/:id
 * @access  Private
 */
exports.getWithdrawal = asyncHandler(async (req, res, next) => {
    const withdrawal = await Withdrawal.findById(req.params.id)
        .populate('user', 'name email')
        .populate('processedBy', 'name email');

    if (!withdrawal) {
        return next(new ErrorResponse(`Withdrawal not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
        success: true,
        data: withdrawal
    });
});

/**
 * @desc    Update withdrawal status
 * @route   PUT /api/withdrawals/:id/status
 * @access  Private (Admin only)
 */
exports.updateWithdrawalStatus = asyncHandler(async (req, res, next) => {
    const { status, rejectionReason } = req.body;
    const { id } = req.params;

    // Validate status
    const validStatuses = ['pending', 'approved', 'rejected', 'processed'];
    if (!validStatuses.includes(status)) {
        return next(new ErrorResponse('Invalid status provided', 400));
    }

    const updateData = {
        status,
        updatedAt: Date.now()
    };

    // If rejecting, require rejection reason
    if (status === 'rejected') {
        if (!rejectionReason) {
            return next(new ErrorResponse('Rejection reason is required when rejecting withdrawal', 400));
        }
        updateData.rejectionReason = rejectionReason;
    }

    // If processing, set processed date and user (from auth middleware)
    if (status === 'processed') {
        updateData.processedAt = Date.now();
        updateData.processedBy = req.user?.id; // Assuming auth middleware sets req.user
    }

    // Get the withdrawal first to check current status and get amount for deduction
    const currentWithdrawal = await Withdrawal.findById(id).populate('user');
    if (!currentWithdrawal) {
        return next(new ErrorResponse(`Withdrawal not found with id of ${id}`, 404));
    }

    // Check if withdrawal is already processed to prevent double deduction
    if (['processed'].includes(currentWithdrawal.status)) {
        return next(new ErrorResponse('Withdrawal has already been processed', 400));
    }

    if (status === 'approved') {
        updateData.processedAt = Date.now();
        updateData.processedBy = req.user?.id; // Assuming auth middleware sets req.user
        
        // Import User model
        const User = require('../models/User');
        
        // Check if user has sufficient available commission
        const user = await User.findById(currentWithdrawal.user._id);
        const availableCommission = user.availableCommission || 0;
        
        if (availableCommission < currentWithdrawal.amount) {
            return next(new ErrorResponse(`Insufficient available commission. Available: ${availableCommission}, Requested: ${currentWithdrawal.amount}`, 400));
        }
        
        // Deduct the withdrawal amount from user's available commission
        await User.findByIdAndUpdate(
            currentWithdrawal.user._id,
            [
                {
                    $set: {
                        availableCommission: {
                            $subtract: [
                                { $ifNull: ["$availableCommission", 0] },
                                currentWithdrawal.amount
                            ]
                        }
                    }
                }
            ]
        );
    }

    const withdrawal = await Withdrawal.findByIdAndUpdate(
        id,
        updateData,
        {
            new: true,
            runValidators: true
        }
    ).populate('user', 'name email').populate('processedBy', 'name email');

    if (!withdrawal) {
        return next(new ErrorResponse(`Withdrawal not found with id of ${id}`, 404));
    }

    res.status(200).json({
        success: true,
        data: withdrawal,
        message: `Withdrawal status updated to ${status}`
    });
});

/**
 * @desc    Get user's withdrawal requests
 * @route   GET /api/withdrawals/user/:userId
 * @access  Private
 */
exports.getUserWithdrawals = asyncHandler(async (req, res, next) => {
    const { userId } = req.params;
    const { 
        page = 1, 
        limit = 10, 
        sort = '-createdAt',
        status
    } = req.query;

    const query = { user: userId };

    if (status) {
        query.status = status;
    }

    const withdrawals = await Withdrawal.find(query)
        .sort(sort)
        .limit(parseInt(limit))
        .skip((page - 1) * limit)
        .populate('processedBy', 'name email');

    const total = await Withdrawal.countDocuments(query);

    res.status(200).json({
        success: true,
        count: withdrawals.length,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
        },
        data: withdrawals
    });
});