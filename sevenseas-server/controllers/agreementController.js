const Agreement = require('../models/Agreement');
const Client = require('../models/Client')
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');
const mongoose = require('mongoose');

/**
 * @desc    Get all agreements with filtering, sorting, and pagination
 * @route   GET /api/agreements
 * @access  Private
 */
exports.getAgreements = asyncHandler(async (req, res, next) => {
  // Build query
  const queryObj = { ...req.query };
  const excludedFields = ['page', 'sort', 'limit', 'fields'];
  excludedFields.forEach(el => delete queryObj[el]);

  // Advanced filtering
  let queryStr = JSON.stringify(queryObj);
  queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);

  let query = Agreement.find(JSON.parse(queryStr))
    .populate('siteId', 'name address deedNumber deedDate surveyorName lawyerName planNumber planDate')
    .populate('buyerId', 'firstName lastName fullName email mobile address nic')
    .populate('teamId', 'name')
    .populate('lotIds', 'lotNumber block status size listingPrice')
    .populate('createdBy', 'name');

  // Sorting
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  // Field limiting
  if (req.query.fields) {
    const fields = req.query.fields.split(',').join(' ');
    query = query.select(fields);
  } else {
    query = query.select('-__v');
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 100;
  const skip = (page - 1) * limit;

  query = query.skip(skip).limit(limit);

  const agreements = await query;

  res.status(200).json({
    success: true,
    count: agreements.length,
    data: agreements
  });
});

/**
 * @desc    Get single agreement
 * @route   GET /api/agreements/:id
 * @access  Private
 */
exports.getAgreementById = asyncHandler(async (req, res, next) => {
  const agreement = await Agreement.findById(req.params.id)
    .populate('siteId', 'name address')
    .populate('buyerId', 'firstName lastName email phone')
    .populate('teamId', 'name')
    .populate('lotIds', 'lotNumber block status');

  if (!agreement) {
    return next(
      new ErrorResponse(`Agreement not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: agreement
  });
});

/**
 * @desc    Create new agreement with flexible payment options
 * @route   POST /api/agreements
 * @access  Private
 */
exports.createAgreement = asyncHandler(async (req, res, next) => {
  const { downPayment, totalPayment, installments, buyerId } = req.body;

  console.log('Creating agreement with data:', req.body);

  // Validate payment structure
  if (downPayment > totalPayment) {
    return next(
      new ErrorResponse('Down payment cannot exceed total payment', 400)
    );
  }

  // Calculate total from all installments
  const totalInstallments = installments.reduce((sum, i) => sum + i.amount, 0);

  // Allow for down payment to be paid in installments
  // So we only check that installments sum to total payment (not total - downPayment)
  if (Math.abs(totalInstallments - totalPayment) > 0.01) {
    return next(
      new ErrorResponse(
        `Total installments (${totalInstallments}) must equal total payment (${totalPayment})`,
        400
      )
    );
  }

  // Sort installments by date
  req.body.installments.sort((a, b) => new Date(a.date) - new Date(b.date));

  // Set nextPaymentDate to first installment date
  if (req.body.installments.length > 0) {
    req.body.nextPaymentDate = req.body.installments[0].date;
  }

  // Create the agreement
  const agreement = await Agreement.create(req.body);

  res.status(201).json({
    success: true,
    data: agreement
  });
});

/**
 * @desc    Update agreement
 * @route   PUT /api/agreements/:id
 * @access  Private
 */
exports.updateAgreement = asyncHandler(async (req, res, next) => {
  let agreement = await Agreement.findById(req.params.id);
  console.log(req.params)

  if (!agreement) {
    return next(
      new ErrorResponse(`Agreement not found with id of ${req.params.id}`, 404)
    );
  }

  // Validate installments if they're being updated
  if (req.body.installments) {
    const totalPayment = req.body.totalPayment || agreement.totalPayment;
    const totalInstallments = req.body.installments.reduce((sum, i) => sum + i.amount, 0);

    if (Math.abs(totalInstallments - totalPayment) > 0.01) {
      return next(
        new ErrorResponse(
          `Total installments (${totalInstallments}) must equal total payment (${totalPayment})`,
          400
        )
      );
    }

    // Sort installments by date
    req.body.installments.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Update nextPaymentDate to first unpaid installment
    const nextPayment = req.body.installments.find(i => !i.paid) || req.body.installments[0];
    req.body.nextPaymentDate = nextPayment.date;
  }

  // Update fields
  const fieldsToUpdate = [
    'siteId', 'downPayment', 'totalPayment', 'installments',
    'lotIds', 'buyerId', 'teamId', 'nextPaymentDate', 'status'
  ];

  fieldsToUpdate.forEach(field => {
    if (req.body[field] !== undefined) {
      agreement[field] = req.body[field];
    }
  });

  // Save changes
  const updatedAgreement = await agreement.save();

  res.status(200).json({
    success: true,
    data: updatedAgreement
  });
});

/**
 * @desc    Delete agreement
 * @route   DELETE /api/agreements/:id
 * @access  Private
 */
exports.deleteAgreement = asyncHandler(async (req, res, next) => {
  const agreement = await Agreement.findById(req.params.id);

  if (!agreement) {
    return next(
      new ErrorResponse(`Agreement not found with id of ${req.params.id}`, 404)
    );
  }

  // Check if agreement can be deleted (business rules)
  if (agreement.status === 'Completed') {
    return next(
      new ErrorResponse('Completed agreements cannot be deleted', 400)
    );
  }

  await agreement.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

/**
 * @desc    Mark installment as paid
 * @route   PATCH /api/agreements/:id/installments/:index
 * @access  Private
 */
exports.markInstallmentPaid = asyncHandler(async (req, res, next) => {
  const agreement = await Agreement.findById(req.params.id);

  if (!agreement) {
    return next(
      new ErrorResponse(`Agreement not found with id of ${req.params.id}`, 404)
    );
  }

  const index = parseInt(req.params.index);
  if (isNaN(index) || index < 0 || index >= agreement.installments.length) {
    return next(
      new ErrorResponse('Invalid installment index', 400)
    );
  }

  // Mark installment as paid
  agreement.installments[index].paid = true;

  // Update next payment date to the next unpaid installment
  const nextUnpaid = agreement.installments.find(i => !i.paid);
  if (nextUnpaid) {
    agreement.nextPaymentDate = nextUnpaid.date;
  } else {
    // All installments paid
    agreement.status = 'Completed';
    agreement.nextPaymentDate = null;
  }

  const updatedAgreement = await agreement.save();

  res.status(200).json({
    success: true,
    data: updatedAgreement
  });
});

/**
 * @desc    Get agreements summary statistics
 * @route   GET /api/agreements/stats
 * @access  Private
 */
exports.getAgreementStats = asyncHandler(async (req, res, next) => {
  const stats = await Agreement.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalValue: { $sum: '$totalPayment' },
        avgPayment: { $avg: '$totalPayment' }
      }
    },
    {
      $addFields: { status: '$_id' }
    },
    {
      $project: { _id: 0 }
    }
  ]);

  res.status(200).json({
    success: true,
    data: stats
  });
});

/**
 * @desc    Get agreements by buyer
 * @route   GET /api/agreements/buyer/:buyerId
 * @access  Private
 */
exports.getAgreementsByBuyer = asyncHandler(async (req, res, next) => {
  const agreements = await Agreement.find({ buyerId: req.params.buyerId })
    .sort('-createdAt')
    .populate('siteId', 'name')
    .populate('lotIds', 'lotNumber block');

  res.status(200).json({
    success: true,
    count: agreements.length,
    data: agreements
  });
});

/**
 * @desc    Get upcoming payments
 * @route   GET /api/agreements/upcoming-payments
 * @access  Private
 */
exports.getUpcomingPayments = asyncHandler(async (req, res, next) => {
  const { days = 30 } = req.query;
  const date = new Date();
  const endDate = new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

  const agreements = await Agreement.find({
    status: 'Pending',
    nextPaymentDate: {
      $gte: date,
      $lte: endDate
    }
  })
    .populate('buyerId', 'firstName lastName phone email')
    .populate('siteId', 'name')
    .sort('nextPaymentDate');

  res.status(200).json({
    success: true,
    count: agreements.length,
    data: agreements
  });
});