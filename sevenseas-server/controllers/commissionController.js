const Commission = require('../models/Commission')
const ErrorResponse = require('../utils/errorResponse')
const asyncHandler = require('../middleware/asyncHandler')
const mongoose = require('mongoose')

/**
 * @desc    Get all commissions with filtering, sorting, and pagination
 * @route   GET /api/commission-summary
 * @access  Private
 */
exports.getCommissions = asyncHandler(async (req, res, next) => {
    const { 
        page = 1, 
        limit = 10, 
        sort = '-createdAt', 
        agreementId, 
        user,
        fromDate,
        toDate
    } = req.query;

    const query = {};

    if (agreementId) {
        query.agreementId = agreementId;
    }

    if (user) {
        query.user = user;
    }

    if (fromDate || toDate) {
        query.createdAt = {};
        if (fromDate) {
            query.createdAt.$gte = new Date(fromDate);
        }
        if (toDate) {
            query.createdAt.$lte = new Date(toDate);
        }
    }

    const commissions = await Commission.find(query)
        .sort(sort)
        .limit(parseInt(limit))
        .skip((page - 1) * limit)
        .populate('agreementId')
        .populate('user');

    const total = await Commission.countDocuments(query);

    const totalAmount = await Commission.aggregate([
        { $match: query },
        { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    res.status(200).json({
        success: true,
        count: commissions.length,
        total,
        totalAmount: totalAmount.length > 0 ? totalAmount[0].total : 0,
        totalPages: Math.ceil(total / limit),
        currentPage: parseInt(page),
        data: commissions,
        createdAt: commissions.createdAt
    });
});