const Commission = require('../models/Commission')
const ErrorResponse = require('../utils/errorResponse')
const asyncHandler = require('../middleware/asyncHandler')
const mongoose = require('mongoose')

// Import Site and Lot models from site module
const Site = require('../models/Site')
const Lot = require('../models/Lot')
const User = require('../models/User')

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
        .populate('user')
        .populate({
            path: 'agreementId',
            populate: [
                {
                    path: 'siteId',
                    select: 'name address city description'
                },
                {
                    path: 'lotIds',
                    select: 'lotNumber size listingPrice status'
                }
            ]
        });

    const total = await Commission.countDocuments(query);

    const totalAmount = await Commission.aggregate([
        { $match: query },
        { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // Transform the data to include site name and lot names
    const transformedCommissions = commissions.map(commission => {
        const agreementData = commission.agreementId;
        
        // Extract site information
        const siteInfo = agreementData?.siteId ? {
            siteId: agreementData.siteId._id,
            siteName: agreementData.siteId.name,
            siteAddress: agreementData.siteId.address,
            siteCity: agreementData.siteId.city,
            siteDescription: agreementData.siteId.description
        } : null;

        // Extract lot information
        const lotInfo = agreementData?.lotIds?.map(lot => ({
            lotId: lot._id,
            lotNumber: lot.lotNumber,
            lotSize: lot.size,
            lotPrice: lot.listingPrice,
            lotStatus: lot.status
        })) || [];

        // Create lot names array for easy display
        const lotNames = lotInfo.map(lot => lot.lotNumber);

        return {
            _id: commission._id,
            user: commission.user,
            agreementId: commission.agreementId._id,
            amount: commission.amount,
            createdAt: commission.createdAt,
            // Additional enriched data
            siteInfo,
            lotInfo,
            lotNames, // Array of lot numbers for easy access
            siteName: siteInfo?.siteName || 'N/A', // Direct access to site name
            totalLots: lotInfo.length,
            // Keep original agreement data if needed
            agreementDetails: agreementData
        };
    });

    res.status(200).json({
        success: true,
        count: transformedCommissions.length,
        total,
        totalAmount: totalAmount.length > 0 ? totalAmount[0].total : 0,
        totalPages: Math.ceil(total / limit),
        currentPage: parseInt(page),
        data: transformedCommissions,
        createdAt: commissions.createdAt
    });
});

exports.getCommissionsByUser = asyncHandler(async (req, res, next) => {
    const { userId } = req.params;

    console.log(req.params);

    // Fetch commissions with populated agreement, user, and nested site/lot information
    const commissions = await Commission.find({ user: userId })

        .populate({
            path: 'agreementId',
            populate: [
                {
                    path: 'siteId',
                    select: 'name' // Get site name 
                },
                {
                    path: 'lotIds',
                    select: 'lotNumber' // Get lot details
                }
            ]
        });

    if (!commissions || commissions.length === 0) {
        return res.status(200).json({
            success: true,
            count: 0,
            data: { transformedCommissions: [], availableCommission: 0 },
            message: "No commissions found for user"
        });
    }
    // Fetch available commission for the user once (await is allowed here because the enclosing function is async)
    const user = await User.findById(userId).select('availableCommission');
    console.log(user);
    
    const availableCommission = user?.availableCommission || 0;

    // Transform the data to include site name and lot names directly in each commission
    const transformedCommissions = commissions.map(commission => {
        const agreementData = commission.agreementId;
        
        // Extract site information
        const siteInfo = agreementData?.siteId ? {
            siteId: agreementData.siteId._id,
            siteName: agreementData.siteId.name,
        } : null;

        // Extract lot information
        const lotInfo = agreementData?.lotIds?.map(lot => ({
            lotId: lot._id,
            lotNumber: lot.lotNumber,
        })) || [];

        // Create lot names array for easy display
        const lotNames = lotInfo.map(lot => lot.lotNumber);

        return {
            _id: commission._id,
            amount: commission.amount,
            createdAt: commission.createdAt,
            // Additional enriched data
            siteName: siteInfo?.siteName || 'N/A',
            lotNames, // Array of lot numbers for easy access
        };
    });

    res.status(200).json({
        success: true,
        count: transformedCommissions.length,
        data: { transformedCommissions, availableCommission }
    });
});
