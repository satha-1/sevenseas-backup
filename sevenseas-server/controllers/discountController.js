const mongoose = require('mongoose');
const Discount = require('../models/Discount');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');

/**
 * @desc    Get all discounts with filtering, sorting, and pagination
 * @route   GET /api/discount
 * @access  Private
 */
exports.getDiscounts = asyncHandler(async (req, res, next) => {
    const { page = 1, limit = 10, sort = 'createdAt', type, siteId } = req.query;

    const query = {};
    if (type) query.type = type;

    if (siteId === 'null') {
        query.siteId = { $in: [null, undefined] };
    } else if (siteId) {
        query.siteId = siteId;
    }

    const skip = (page - 1) * limit;

    const discounts = await Discount.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean();

    const total = await Discount.countDocuments(query);

    res.status(200).json({
        success: true,
        count: discounts.length,
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / limit),
        data: discounts
    });
});


// exports.getDiscounts = asyncHandler(async (req, res, next) => {
//     const { page = 1, limit = 10, sort = 'createdAt', type, siteId } = req.query;

//     const query = {};
//     if (type) query.type = type;
//     if (siteId) query.siteId = siteId;

//     const skip = (page - 1) * limit;

//     const discounts = await Discount.find(query)
//         .sort(sort)
//         .skip(skip)
//         .limit(parseInt(limit))
//         .lean();

//     const total = await Discount.countDocuments(query);

//     res.status(200).json({
//         success: true,
//         count: discounts.length,
//         total,
//         page: parseInt(page),
//         totalPages: Math.ceil(total / limit),
//         data: discounts
//     });
// });


/**
 * @desc    Edit a discount by ID
 * @route   PUT /api/discount/:id
 * @access  Private
 * @param   {string} id - Discount document ID in the URL param
 * @body    {number} [percentage]
 * @body    {number} [minValue]
 * @body    {number} [maxValue]
 * @body    {string} [type]
 */
exports.editDiscounts = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(new ErrorResponse(`Invalid discount ID`, 400));
    }

    const discount = await Discount.findById(id);
    if (!discount) {
        return next(new ErrorResponse(`Discount not found with ID: ${id}`, 404));
    }

    const updatableFields = ['percentage', 'minValue', 'maxValue', 'type'];
    updatableFields.forEach(field => {
        if (req.body[field] !== undefined) {
            discount[field] = req.body[field];
        }
    });

    const updatedDiscount = await discount.save();

    res.status(200).json({
        success: true,
        data: updatedDiscount
    });
});

/**
 * @desc    Create a new discount
 * @route   POST /api/discount/:id
 * @access  Private
 * @body    {number} [percentage]
 * @body    {number} [minValue]
 * @body    {number} [maxValue]
 * @body    {string} [type]
 */
exports.createDiscounts = asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const discountData = req.body;

    const existingDiscount = await Discount.findById(id);
    if (existingDiscount) {
        return next(new ErrorResponse(`Discount already exists with ID: ${id}`, 400));
    }

    try {
        const newDiscount = await Discount.create({
            _id: id,
            ...discountData,
        });

        res.status(201).json({
            success: true,
            data: newDiscount,
            message: 'Discount created successfully.',
        });
    } catch (error) {
        console.error('Error creating discount:', error);
        return next(
            new ErrorResponse('Failed to create discount. Please check your input and try again.', 500)
        );
    }
});

/**
 * @desc    Delete discounts
 * @route   Delete /api/discount/:id
 * @access  Private
 */
exports.deleteDiscount = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    try {
        const discount = await Discount.findById(id);
        if (!discount) {
            return next (
                new ErrorResponse(`Discount with id: ${id} could not be found`, 404)
            )
        } else {
            await discount.deleteOne();
        }
    } catch (error) {
        console.error('Error creating discount:', error);
        return next(
            new ErrorResponse('Failed to update discount. Please check your data and try again.', 500)
        );
    }
});