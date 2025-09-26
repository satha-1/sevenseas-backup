const SiteCost = require('../models/SiteCost');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');

/**
 * @desc    Create a site cost entry
 * @route   POST /api/site-costs
 * @access  Private
 */
exports.createSiteCost = asyncHandler(async (req, res, next) => {
  const { siteId, costCategory, costType, method, amount, description } = req.body;

  console.log(req.body)

  if (!siteId || !costCategory || !costType || !method || amount == null) {
    return next(new ErrorResponse('Required fields are missing', 400));
  }

  const siteCost = await SiteCost.create({
    siteId,
    costCategory,
    costType,
    method,
    amount,
    description,
  });

  res.status(201).json({
    success: true,
    data: siteCost,
  });
});

/**
 * @desc    Delete a site cost entry
 * @route   DELETE /api/site-costs/:id
 * @access  Private
 */
exports.deleteSiteCost = asyncHandler(async (req, res, next) => {
  console.log("backend hi",req.params.id)

  const siteCost = await SiteCost.findById(req.params.id);

  if (!siteCost) {
    return next(new ErrorResponse(`Site cost entry not found with ID ${req.params.id}`, 404));
  }

  await siteCost.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

/**
 * @desc    Get all site costs with filtering, sorting, and pagination
 * @route   GET /api/site-costs
 * @access  Private
 */
exports.getSiteCosts = asyncHandler(async (req, res, next) => {
  const queryObj = { ...req.query };
  const excludedFields = ['page', 'sort', 'limit', 'fields'];
  excludedFields.forEach(el => delete queryObj[el]);

  let queryStr = JSON.stringify(queryObj);
  queryStr = queryStr.replace(/\b(gte|gt|lte|lt|in)\b/g, match => `$${match}`);

  let query = SiteCost.find(JSON.parse(queryStr)).populate('siteId', 'name address');

  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  if (req.query.fields) {
    const fields = req.query.fields.split(',').join(' ');
    query = query.select(fields);
  } else {
    query = query.select('-__v');
  }

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 50;
  const skip = (page - 1) * limit;

  query = query.skip(skip).limit(limit);

  const costs = await query;

  res.status(200).json({
    data: costs,
  });
});

/**
 * @desc    Get a single site cost entry by ID
 * @route   GET /api/site-costs/:id
 * @access  Private
 */
exports.getSiteCostById = asyncHandler(async (req, res, next) => {
  const cost = await SiteCost.findById(req.params.id).populate('siteId', 'name address');

  if (!cost) {
    return next(new ErrorResponse(`Site cost not found with ID ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: cost,
  });
});
