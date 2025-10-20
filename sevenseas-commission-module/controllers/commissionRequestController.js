const CommissionRequest = require('../models/CommissionRequest')
const ErrorResponse = require('../utils/errorResponse')
const asyncHandler = require('../middleware/asyncHandler')
const mongoose = require('mongoose');
const User = require('../models/User');

/**
 * @desc    Get all agreements with filtering, sorting, and pagination
 * @route   GET /api/commission
 * @access  Private
 */
exports.getCommissionRequests = asyncHandler(async (req, res, next) => {
    const { 
        page = 1, 
        limit = 10, 
        sort = '-createdAt', 
        agreementId, 
        createdBy,
        user 
    } = req.query;

    const query = {};

    if (agreementId) {
        query.agreementId = agreementId;
    }

    if (createdBy) {
        query.createdBy = createdBy;
    }

    if (user) {
        query['commission.user'] = user;
    }

    const commissions = await CommissionRequest.find(query)
        .sort(sort)
        .limit(parseInt(limit))
        .skip((page - 1) * limit)
        .populate('agreementId')
        .populate('createdBy')
        .populate('commission.user');

    const total = await CommissionRequest.countDocuments(query);

    res.status(200).json({
        success: true,
        count: commissions.length,
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: parseInt(page),
        data: commissions
    });
});

/**
 * @desc    Create new commission request
 * @route   POST /api/commission
 * @access  Private
 */
exports.createCommissionRequests = asyncHandler(async(req, res, next) => {
    const { agreementId, commission, createdBy } = req.body;

    console.log(req.body)
    console.log(req.body)

    if (!agreementId || !commission || !Array.isArray(commission) || commission.length === 0) {
        return next(new ErrorResponse('Please provide agreementId and at least one commission entry', 400));
    }

    for (const entry of commission) {
        if (!entry.user || !entry.commissionPercentage) {
            return next(new ErrorResponse('Each commission entry must have user and commissionPercentage', 400));
        }
        if (entry.commissionPercentage <= 0) {
            return next(new ErrorResponse('Commission percentage must be greater than 0', 400));
        }
    }

    const commissionRequest = await CommissionRequest.create({
        agreementId,
        commission,
        createdBy,
    });

    const populatedRequest = await CommissionRequest.findById(commissionRequest._id)
        .populate('agreementId')
        .populate('createdBy')
        .populate('commission.user');

    res.status(201).json({
        success: true,
        data: populatedRequest
    });
});

/**
 * @desc    Update commission request status and ..etc
 * @route   POST /api/commission/:id
 * @access  Private
 */
exports.updateCommissionRequest = asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const { status, agreementAmount, rejectionMessage } = req.body;

    console.log(req.body)

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(new ErrorResponse('Invalid commission request ID', 400));
    }

    if (!status || !['approved', 'rejected', 'approvedManager', 'approvedAdmin'].includes(status)) {
        return next(new ErrorResponse('Status must be "approved", "rejected", "approvedManager", or "approvedAdmin"', 400));
    }

    if (status === 'approvedAdmin' && !agreementAmount) {
        return next(new ErrorResponse('Agreement amount is required when admin approves a commission request', 400));
    }

    const commissionRequest = await CommissionRequest.findById(id)
        .populate('agreementId')
        .populate('createdBy')
        .populate('commission.user');

    if (!commissionRequest) {
        return next(new ErrorResponse(`Commission request not found with id ${id}`, 404));
    }

    if (!['pending', 'approvedManager'].includes(commissionRequest.status)) {
        return next(new ErrorResponse('Commission request has already been processed', 400));
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Handle status transitions based on current status
        if (commissionRequest.status === 'pending' && status === 'approvedManager') {
            // Sales manager approval - just change status
            commissionRequest.status = 'approvedManager';
        } else if (commissionRequest.status === 'approvedManager' && status === 'approvedAdmin') {
            // Admin approval - change status and process commissions
            commissionRequest.status = 'approvedAdmin';
            
            const Commission = require('../models/Commission');
            const commissionEntries = commissionRequest.commission.map(entry => ({
                user: entry.user._id,
                agreementId: commissionRequest.agreementId._id,
                amount: (entry.commissionPercentage / 1.25) * eligibility.remainingCommission,
            }));



            await Commission.insertMany(commissionEntries, { session });

            // Use Promise.all to properly handle async operations within forEach
            await Promise.all(commissionRequest.commission.map(async (entry, index) => {
                let amount = (agreementAmount * entry.commissionPercentage) / 100;
         
                // Use $inc with $ifNull to handle cases where availableCommission doesn't exist
                await User.findByIdAndUpdate(
                    entry.user, 
                    [
                        {
                            $set: {
                                availableCommission: {
                                    $add: [
                                        { $ifNull: ["$availableCommission", 0] },
                                        amount
                                    ]
                                }
                            }
                        }
                    ],
                    { session }
                );
            }));




        } else if (status === 'rejected') {
            // Rejection can happen at any stage
            commissionRequest.status = 'rejected';
            if (rejectionMessage) {
                commissionRequest.message = rejectionMessage;
            }
        } else {
            await session.abortTransaction();
            return next(new ErrorResponse('Invalid status transition', 400));
        }
        
        await commissionRequest.save({ session });

        await session.commitTransaction();        res.status(200).json({
            success: true,
            data: commissionRequest
        });
    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        return next(new ErrorResponse(`Error updating commission request: ${error.message}`, 500));
    } finally {
        session.endSession();
    }
});