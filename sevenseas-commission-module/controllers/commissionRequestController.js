const CommissionRequest = require('../models/CommissionRequest')
const ErrorResponse = require('../utils/errorResponse')
const asyncHandler = require('../middleware/asyncHandler')
const mongoose = require('mongoose')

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

    if (!status || !['approved', 'rejected'].includes(status)) {
        return next(new ErrorResponse('Status must be either "approved" or "rejected"', 400));
    }

    if (status === 'approved' && !agreementAmount) {
        return next(new ErrorResponse('Agreement amount is required when approving a commission request', 400));
    }

    const commissionRequest = await CommissionRequest.findById(id)
        .populate('agreementId')
        .populate('createdBy')
        .populate('commission.user');

    if (!commissionRequest) {
        return next(new ErrorResponse(`Commission request not found with id ${id}`, 404));
    }

    if (commissionRequest.status !== 'pending') {
        return next(new ErrorResponse('Commission request has already been processed', 400));
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        commissionRequest.status = status;
        
        if (rejectionMessage) {
            commissionRequest.message = rejectionMessage;
        }
        
        await commissionRequest.save({ session });

        if (status === 'approved') {
            const Commission = require('../models/Commission');
            const commissionEntries = commissionRequest.commission.map(entry => ({
                user: entry.user._id,
                agreementId: commissionRequest.agreementId._id,
                amount: (agreementAmount * entry.commissionPercentage) / 100,
            }));

            await Commission.insertMany(commissionEntries, { session });
        }

        await session.commitTransaction();
        
        res.status(200).json({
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