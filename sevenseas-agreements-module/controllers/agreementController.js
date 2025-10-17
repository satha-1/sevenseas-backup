const Agreement = require('../models/Agreement');
const Client = require('../models/Client')
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');
const mongoose = require('mongoose');
const Lot = require('../models/Lot');
const Site = require('../models/Site');
const DiscountRequest = require('../models/DiscountRequest');

// Utility function to normalize lot numbers
const normalizeLotLabel = (raw) => {
  if (raw == null) return null;
  const s = String(raw).trim();

  // Grab the first continuous run of digits anywhere in the string
  const m = s.match(/\d+/);
  if (!m) return null;

  // Remove leading zeros safely (keep "0" if all zeros)
  let n = m[0].replace(/^0+(?=\d)/, "");
  // Convert to number to ensure "000" -> 0 then back to string
  n = String(parseInt(n, 10));

  return `Lot ${n}`;
};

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
  const { downPayment, totalPayment, installments, buyerId, extraDiscount } = req.body;

  try {
    console.log('Creating agreement with data:', req.body);
    console.log('extraDiscount in req.body:', req.body.extraDiscount);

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
    // if (Math.abs(totalInstallments - totalPayment) > 0.01) {
    //   return next(
    //     new ErrorResponse(
    //       `Total installments (${totalInstallments}) must equal total payment (${totalPayment})`,
    //       400
    //     )
    //   );
    // }

    // Sort installments by date
    req.body.installments.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Set nextPaymentDate to first installment date
    if (req.body.installments.length > 0) {
      req.body.nextPaymentDate = req.body.installments[0].date;
    }


    if (extraDiscount && extraDiscount > 0) {
      req.body.status = "Waiting"


    }

    // Create the agreement
    const agreement = await Agreement.create(req.body);

    console.log('Created agreement:', agreement);
    console.log('extraDiscount in created agreement:', agreement.extraDiscount);

    if (extraDiscount && extraDiscount > 0) {
      const discountRequestData = {
        siteId: agreement.siteId,
        agreementId: agreement._id,
        buyerId: agreement.buyerId,
        status: "Pending",
        ammount: extraDiscount,
        paymentType: req.body.paymentType
      }

      const discountRequest = await DiscountRequest.create(discountRequestData);

      console.log(discountRequest);




      res.status(201).json({
        success: true,
        data: agreement
      });


    }
  } catch (error) {

    console.log(error);
    res.status(400).json({

      success: false,
      error: error.message


    });

  }





});

/**
 * @desc    Update agreement
 * @route   PUT /api/agreements/:id
 * @access  Private
 */
exports.updateAgreement = asyncHandler(async (req, res, next) => {
  let agreement = await Agreement.findById(req.params.id);
  console.log('Agreement update params:', req.params)
  console.log('Agreement update body:', JSON.stringify(req.body, null, 2))

  if (!agreement) {
    return next(
      new ErrorResponse(`Agreement not found with id of ${req.params.id}`, 404)
    );
  }

  // Validate installments if they're being updated
  if (req.body.installments) {
    const totalPayment = req.body.totalPayment || agreement.totalPayment;

    // Calculate total installments excluding overdue payments (which are extra charges)
    const regularInstallments = req.body.installments.filter(i => i.type !== 'overduepayment');
    const totalInstallments = regularInstallments.reduce((sum, i) => sum + i.amount, 0);

    if (Math.abs(totalInstallments - totalPayment) > 0.01) {
      const overdueInstallments = req.body.installments.filter(i => i.type === 'overduepayment');
      const overdueTotal = overdueInstallments.reduce((sum, i) => sum + i.amount, 0);

      console.log(`Agreement validation: Regular installments: ${totalInstallments}, Total payment: ${totalPayment}, Overdue installments: ${overdueTotal}`);

      return next(
        new ErrorResponse(
          `Total regular installments (${totalInstallments}) must equal total payment (${totalPayment}). Overdue payments (${overdueTotal}) are calculated separately.`,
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
    'siteId', 'downPayment', 'totalPayment', 'installments', 'extraPayment', 'extraDiscount',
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

/**
 * @desc    Get annual report dashboard stats
 * @route   GET /api/agreements/annual-report
 * @access  Private
 */
exports.getAnnualReportDashboardStats = asyncHandler(async (req, res, next) => {

  const agreements = await Agreement.find().populate('siteId', 'name').populate('lotIds', 'lotNumber block').populate('buyerId', 'fullName');

  /**
   * Build annual revenue by month from installments only.
   * Includes ANY type (advancedpayment, downpayment, regular, etc.) as long as paid === true.
   *
   * @param {Array} installments - items with {date, amount, type, paid}
   * @returns {Array<{year:number, revanue: Array<{month:string, amount:number}>}>}
   */
  const getAnnualRevenue = (installments) => {
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const ymFromISO = (iso) => {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return null;
      return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; // 0..11
    };

    // Only paid installments with valid date & numeric amount
    const paidItems = Array.isArray(installments)
      ? installments.filter(it => it && it.paid === true && it.date && typeof it.amount === "number")
      : [];

    const byYear = new Map(); // year -> Map(monthIdx -> total)

    for (const it of paidItems) {
      const ym = ymFromISO(it.date);
      if (!ym) continue;
      const { y, m } = ym;

      if (!byYear.has(y)) byYear.set(y, new Map());
      const byMonth = byYear.get(y);
      byMonth.set(m, (byMonth.get(m) || 0) + it.amount);
    }

    const years = Array.from(byYear.keys()).sort((a, b) => a - b);

    return years.map(y => {
      const byMonth = byYear.get(y);
      const months = Array.from(byMonth.keys()).sort((a, b) => a - b);
      const revanue = months.map(mIdx => ({
        month: monthNames[mIdx],
        amount: byMonth.get(mIdx)
      }));
      return { year: y, revanue };
    });
  };






  const getAgreementAnnualReportRecoards = (annualRevenue, agreement) => {

    let recoards = [];

    annualRevenue.forEach((yearData) => {

      const recoard = {
        customerName: agreement.buyerId?.fullName || 'N/A',
        agreementId: agreement._id,
        projectName: agreement.siteId.name,
        lots: agreement.lotIds.map(l => normalizeLotLabel(l.lotNumber)).filter(lot => lot !== null).join(", "),
        year: yearData.year,
        jannary: yearData.revanue.find(m => m.month === "January")?.amount || 0,
        february: yearData.revanue.find(m => m.month === "February")?.amount || 0,
        march: yearData.revanue.find(m => m.month === "March")?.amount || 0,
        april: yearData.revanue.find(m => m.month === "April")?.amount || 0,
        may: yearData.revanue.find(m => m.month === "May")?.amount || 0,
        june: yearData.revanue.find(m => m.month === "June")?.amount || 0,
        july: yearData.revanue.find(m => m.month === "July")?.amount || 0,
        august: yearData.revanue.find(m => m.month === "August")?.amount || 0,
        september: yearData.revanue.find(m => m.month === "September")?.amount || 0,
        october: yearData.revanue.find(m => m.month === "October")?.amount || 0,
        november: yearData.revanue.find(m => m.month === "November")?.amount || 0,
        december: yearData.revanue.find(m => m.month === "December")?.amount || 0,
        total: yearData.revanue.reduce((sum, m) => sum + m.amount, 0)
      };

      recoards.push(recoard);
    });

    return recoards;



  }

  let finalRecoards = [];

  agreements.forEach((agreement) => {
    const annualRevenue = getAnnualRevenue(
      agreement.installments,
    );
    const agreementRecoards = getAgreementAnnualReportRecoards(annualRevenue, agreement);
    finalRecoards = finalRecoards.concat(agreementRecoards);
  })






  res.status(200).json({
    success: true,
    data: { finalRecoards }
  });

});


exports.getFilterValuesForAnnualReport = asyncHandler(async (req, res, next) => {

  // Get distinct site names
  const siteData = await Agreement.aggregate([
    { $match: { siteId: { $exists: true, $ne: null } } },
    { $lookup: { from: 'sites', localField: 'siteId', foreignField: '_id', as: 'site' } },
    { $unwind: '$site' },
    { $group: { _id: '$site.name' } },
    { $sort: { _id: 1 } }
  ]);

  // Get distinct lot numbers
  const lotData = await Agreement.aggregate([
    { $match: { lotIds: { $exists: true, $ne: [] } } },
    { $unwind: '$lotIds' },
    { $lookup: { from: 'lots', localField: 'lotIds', foreignField: '_id', as: 'lot' } },
    { $unwind: '$lot' },
    { $group: { _id: '$lot.lotNumber' } },
    { $sort: { _id: 1 } }
  ]);

  // Get distinct buyer names
  const buyerData = await Agreement.aggregate([
    { $match: { buyerId: { $exists: true, $ne: null } } },
    { $lookup: { from: 'clients', localField: 'buyerId', foreignField: '_id', as: 'buyer' } },
    { $unwind: '$buyer' },
    { $group: { _id: '$buyer.fullName' } },
    { $sort: { _id: 1 } }
  ]);

  // Normalize and deduplicate lot numbers
  const normalizedLots = [...new Set(
    lotData
      .map(item => normalizeLotLabel(item._id))
      .filter(lot => lot !== null)
  )].sort();

  res.status(200).json({
    success: true,
    data: {
      sites: siteData.map(item => item._id).filter(name => name),
      lots: normalizedLots,
      buyers: buyerData.map(item => item._id).filter(name => name)
    }
  });

});


exports.getMonthlyReportDashboardStats = asyncHandler(async (req, res, next) => {

  const agreements = await Agreement.find().populate('siteId', 'name').populate('lotIds', 'lotNumber size').populate('buyerId', 'fullName nic');
  let totalSalesOfTheMonth = 0;
  let receivedPaymentsOfTheMonth = 0;
  let pendingPaymentsOfTheMonth = 0;
  let NoOfBuyersOfTheMonth = 0;
  let SoldBlocksOfTheMonth = 0;
  let reservedBlocksOfTheMonth = 0;
  let reservedPerchasesOfTheMonth = 0;
  let perchasesSoldOfTheMonth = 0;
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  let records = [];
  agreements.forEach((agreement) => {
    // Calculate total sales of the month
    if (agreement.createdAt.getMonth() === currentMonth && agreement.createdAt.getFullYear() === currentYear) {
      totalSalesOfTheMonth += agreement.totalPayment;
      let record = {
        purchaseDate: agreement.createdAt,
        customerName: agreement.buyerId?.fullName || 'N/A',
        agreementId: agreement._id,
        nic: agreement.buyerId?.nic || 'N/A',
        projectName: agreement.siteId.name,
        lots: agreement.lotIds.map(l => normalizeLotLabel(l.lotNumber)).filter(lot => lot !== null).join(", "),
        totalPayment: agreement.totalPayment,
        numberOfPerchases: agreement.lotIds.reduce((sum, lot) => sum + (lot.size || 0), 0),
        pricePerPerch: agreement.totalPayment / agreement.lotIds.reduce((sum, lot) => sum + (lot.size || 0), 0),
        receivedAmmount: agreement.installments.filter(i => i.paid).reduce((sum, i) => sum + i.amount, 0),
        pendingAmmount: agreement.installments.filter(i => !i.paid).reduce((sum, i) => sum + i.amount, 0),

      };

      records.push(record);
    }

    // Calculate received and pending payments for the month
    const paidInstallments = agreement.installments.filter(i => i.paid && new Date(i.date).getMonth() === currentMonth && new Date(i.date).getFullYear() === currentYear);
    const unpaidInstallments = agreement.installments.filter(i => !i.paid && new Date(i.date).getMonth() === currentMonth && new Date(i.date).getFullYear() === currentYear);
    receivedPaymentsOfTheMonth += paidInstallments.reduce((sum, i) => sum + i.amount, 0);
    pendingPaymentsOfTheMonth += unpaidInstallments.reduce((sum, i) => sum + i.amount, 0);

    // Count buyers of the month
    if (agreement.createdAt.getMonth() === currentMonth && agreement.createdAt.getFullYear() === currentYear) {
      NoOfBuyersOfTheMonth += 1;
    }

    // Calculate reserved blocks (agreements created this month)
    if (agreement.createdAt.getMonth() === currentMonth && agreement.createdAt.getFullYear() === currentYear) {
      reservedBlocksOfTheMonth += agreement.lotIds ? agreement.lotIds.length : 0;


      agreement.lotIds.forEach(lot => { reservedPerchasesOfTheMonth += lot.size || 0; });
    }



    // Calculate sold blocks (all payments completed this month)
    const allInstallmentsPaid = agreement.installments.every(installment => installment.paid === true);

    if (allInstallmentsPaid && agreement.installments.length > 0) {
      // Find the last payment date (most recent paid installment)
      const paidInstallmentDates = agreement.installments
        .filter(i => i.paid && i.date)
        .map(i => new Date(i.date))
        .sort((a, b) => b - a); // Sort descending to get the latest date first

      if (paidInstallmentDates.length > 0) {
        const lastPaymentDate = paidInstallmentDates[0];

        // Check if the last payment was made in the current month and year
        if (lastPaymentDate.getMonth() === currentMonth && lastPaymentDate.getFullYear() === currentYear) {
          SoldBlocksOfTheMonth += agreement.lotIds ? agreement.lotIds.length : 0;
          agreement.lotIds.forEach(lot => { perchasesSoldOfTheMonth += lot.size || 0; });

        }
      }
    }
  });

  const allLotscount = await Lot.countDocuments();
  const newLotsOfMonth = await Lot.countDocuments({ createdAt: { $gte: new Date(currentYear, currentMonth, 1), $lt: new Date(currentYear, currentMonth + 1, 1) } });
  const availableLotsCount = await Lot.countDocuments({ status: 'Available' });
  const allLots = await Lot.find();
  let allPerchases = 0;
  allLots.forEach(lot => { allPerchases += lot.size || 0; });

  const AvgSellingPricePerPerchase = totalSalesOfTheMonth / (reservedPerchasesOfTheMonth || 1);
  const AvgSellingPricePerLot = totalSalesOfTheMonth / (reservedBlocksOfTheMonth || 1);

  res.status(200).json({
    success: true,
    data: {
      totalSalesOfTheMonth,
      receivedPaymentsOfTheMonth,
      pendingPaymentsOfTheMonth,
      NoOfBuyersOfTheMonth,
      SoldBlocksOfTheMonth,
      reservedBlocksOfTheMonth,
      reservedPerchasesOfTheMonth,
      allLotscount,
      newLotsOfMonth,
      availableLotsCount,
      allPerchases,
      perchasesSoldOfTheMonth,
      AvgSellingPricePerPerchase,
      AvgSellingPricePerLot,
      records
    }
  });
});

/**
 * @desc    Get filter values for monthly report (project name, lot number, customer name)
 * @route   GET /api/agreements/monthly-report-filters
 * @access  Private
 */
exports.getFilterValuesForMonthlyReport = asyncHandler(async (req, res, next) => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // Get the start and end dates for the current month
  const monthStart = new Date(currentYear, currentMonth, 1);
  const monthEnd = new Date(currentYear, currentMonth + 1, 1);

  // Get distinct project names from agreements created this month
  const projectData = await Agreement.aggregate([
    {
      $match: {
        siteId: { $exists: true, $ne: null },
        createdAt: { $gte: monthStart, $lt: monthEnd }
      }
    },
    { $lookup: { from: 'sites', localField: 'siteId', foreignField: '_id', as: 'site' } },
    { $unwind: '$site' },
    { $group: { _id: '$site.name' } },
    { $sort: { _id: 1 } }
  ]);

  // Get distinct lot numbers from agreements created this month
  const lotData = await Agreement.aggregate([
    {
      $match: {
        lotIds: { $exists: true, $ne: [] },
        createdAt: { $gte: monthStart, $lt: monthEnd }
      }
    },
    { $unwind: '$lotIds' },
    { $lookup: { from: 'lots', localField: 'lotIds', foreignField: '_id', as: 'lot' } },
    { $unwind: '$lot' },
    { $group: { _id: '$lot.lotNumber' } },
    { $sort: { _id: 1 } }
  ]);

  // Get distinct customer names from agreements created this month
  const customerData = await Agreement.aggregate([
    {
      $match: {
        buyerId: { $exists: true, $ne: null },
        createdAt: { $gte: monthStart, $lt: monthEnd }
      }
    },
    { $lookup: { from: 'clients', localField: 'buyerId', foreignField: '_id', as: 'buyer' } },
    { $unwind: '$buyer' },
    { $group: { _id: '$buyer.fullName' } },
    { $sort: { _id: 1 } }
  ]);

  // Normalize and deduplicate lot numbers
  const normalizedLots = [...new Set(
    lotData
      .map(item => normalizeLotLabel(item._id))
      .filter(lot => lot !== null)
  )].sort();

  res.status(200).json({
    success: true,
    data: {
      projects: projectData.map(item => item._id).filter(name => name),
      lots: normalizedLots,
      customers: customerData.map(item => item._id).filter(name => name)
    }
  });
});


exports.getMonthlyPaymentData = asyncHandler(async (req, res, next) => {


  const agreements = await Agreement.find().populate('siteId', 'name').populate('lotIds', 'lotNumber size').populate('buyerId', 'fullName nic');
  let monthlyPayments = [];
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  let toReceive = 0;
  let received = 0;
  let total = 0;

  agreements.forEach((agreement) => {

    agreement.installments.forEach(installment => {
      const installmentDate = new Date(installment.date);
      if (installmentDate.getFullYear() === currentYear && installmentDate.getMonth() === currentMonth) {

        let payment = {
          projectName: agreement.siteId?.name || 'N/A',
          customerName: agreement.buyerId?.fullName || 'N/A',
          agreementId: agreement._id,
          Lots: agreement.lotIds?.map(l => normalizeLotLabel(l.lotNumber)).filter(lot => lot !== null).join(", ") || 'N/A',
          paymentType: installment.type || 'N/A',
          date: installment.date,
          amount: installment.amount,
          status: installment.paid ? 'Paid' : 'Pending'

        }
        if (installment.paid) {
          received += installment.amount;
          total += installment.amount;
        }
        else {
          toReceive += installment.amount;
          total += installment.amount;
        }


        monthlyPayments.push(payment);
      }
    });
  });

  res.status(200).json({
    success: true,
    data: {
      monthlyPayments,
      total,
      received,
      toReceive
    }


  });

});

exports.getFilterValuesForMonthlyPaymentData = asyncHandler(async (req, res, next) => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // Get all agreements and filter in JavaScript (simpler approach)
  const agreements = await Agreement.find().populate('siteId', 'name').populate('lotIds', 'lotNumber').populate('buyerId', 'fullName');

  // Filter agreements that have installments in current month
  const agreementsWithCurrentMonthPayments = agreements.filter(agreement => {
    return agreement.installments && agreement.installments.some(installment => {
      const installmentDate = new Date(installment.date);
      return installmentDate.getFullYear() === currentYear &&
        installmentDate.getMonth() === currentMonth;
    });
  });

  // Get distinct project names
  const projectNames = [...new Set(
    agreementsWithCurrentMonthPayments
      .map(agreement => agreement.siteId?.name)
      .filter(name => name)
  )].sort();

  // Get distinct customer names  
  const customerNames = [...new Set(
    agreementsWithCurrentMonthPayments
      .map(agreement => agreement.buyerId?.fullName)
      .filter(name => name)
  )].sort();

  // Get distinct lot numbers and normalize them
  const allLotNumbers = agreementsWithCurrentMonthPayments
    .flatMap(agreement => agreement.lotIds || [])
    .map(lot => lot?.lotNumber)
    .filter(lotNumber => lotNumber);

  const normalizedLots = [...new Set(
    allLotNumbers
      .map(lotNumber => normalizeLotLabel(lotNumber))
      .filter(lot => lot !== null)
  )].sort();

  // Get distinct payment types from installments in current month
  const paymentTypes = [...new Set(
    agreementsWithCurrentMonthPayments
      .flatMap(agreement =>
        agreement.installments
          .filter(installment => {
            const installmentDate = new Date(installment.date);
            return installmentDate.getFullYear() === currentYear &&
              installmentDate.getMonth() === currentMonth;
          })
          .map(installment => installment.type)
      )
      .filter(type => type)
  )].sort();

  // Get payment statuses (Paid, Pending)
  const paymentStatuses = ['Paid', 'Pending'];

  res.status(200).json({
    success: true,
    data: {
      projects: projectNames,
      customers: customerNames,
      lots: normalizedLots,
      paymentTypes: paymentTypes,
      paymentStatuses: paymentStatuses
    }
  });
});



exports.getTotalSummaryData = asyncHandler(async (req, res, next) => {
  const agreements = await Agreement.find().populate('siteId', 'name').populate('lotIds', 'lotNumber size').populate('buyerId', 'fullName nic');

  const totalprojects = await Site.countDocuments();
  const totalLots = await Lot.countDocuments();

  let totalPurchases = 0;
  const lots = await Lot.find();
  lots.forEach(lot => { totalPurchases += lot.size || 0; });
  let totalSales = 0;
  let allAgreements = [];
  agreements.forEach((agreement) => {
    totalSales += agreement.totalPayment;
    let agreementId = agreement._id;
    let agreementName = agreement.siteId?.name + " - " + (agreement.lotIds?.map(l => normalizeLotLabel(l.lotNumber)).filter(lot => lot !== null).join(", ") || 'N/A');
    let agreementData = {
      value: agreementId,
      label: agreementName
    };
    allAgreements.push(agreementData);
  });



  res.status(200).json({
    success: true,
    data: {
      totalProjects: totalprojects,
      totalLots: totalLots,
      totalPurchases: totalPurchases,
      totalSales: totalSales,
      agreements: allAgreements
    }
  });
});


exports.getPaymentsOfAgreement = asyncHandler(async (req, res, next) => {
  const { agreementId, date } = req.body;

  // Validate required fields
  if (!agreementId || !date) {
    return next(
      new ErrorResponse('Agreement ID and date are required', 400)
    );
  }

  // Validate date format
  const filterDate = new Date(date);
  if (isNaN(filterDate.getTime())) {
    return next(
      new ErrorResponse('Invalid date format', 400)
    );
  }

  // Find the agreement by ID
  const agreement = await Agreement.findById(agreementId)
    .populate('siteId', 'name')
    .populate('buyerId', 'fullName')
    .populate('lotIds', 'lotNumber');

  if (!agreement) {
    return next(
      new ErrorResponse(`Agreement not found with id of ${agreementId}`, 404)
    );
  }

  // Filter only unpaid installments (paid: false)
  const unpaidInstallments = agreement.installments.filter(installment =>
    installment.paid === false
  );

  // Separate payments into before and after the given date
  const toReceiveBefore = [];
  const toReceiveAfter = [];
  let totalBeforeAmount = 0;
  let totalAfterAmount = 0;

  unpaidInstallments.forEach(installment => {
    const installmentDate = new Date(installment.date);

    const paymentInfo = {
      installmentId: installment._id,
      date: installment.date,
      amount: installment.amount,
      type: installment.type || 'regular',
      description: `${installment.type || 'Payment'} - ${agreement.siteId?.name || 'Project'}`
    };

    if (installmentDate < filterDate) {
      toReceiveBefore.push(paymentInfo);
      totalBeforeAmount += installment.amount;
    } else {
      toReceiveAfter.push(paymentInfo);
      totalAfterAmount += installment.amount;
    }
  });

  // Sort payments by date
  toReceiveBefore.sort((a, b) => new Date(a.date) - new Date(b.date));
  toReceiveAfter.sort((a, b) => new Date(a.date) - new Date(b.date));

  res.status(200).json({
    success: true,
    data: {
      agreementInfo: {
        agreementId: agreement._id,
        projectName: agreement.siteId?.name || 'N/A',
        customerName: agreement.buyerId?.fullName || 'N/A',
        lots: agreement.lotIds?.map(lot => normalizeLotLabel(lot.lotNumber)).filter(lot => lot !== null).join(", ") || 'N/A'
      },
      filterDate: filterDate.toISOString(),
      toReceiveBefore: {
        payments: toReceiveBefore,
        totalAmount: totalBeforeAmount,
        count: toReceiveBefore.length
      },
      toReceiveAfter: {
        payments: toReceiveAfter,
        totalAmount: totalAfterAmount,
        count: toReceiveAfter.length
      },
      summary: {
        totalUnpaidAmount: totalBeforeAmount + totalAfterAmount,
        totalUnpaidCount: unpaidInstallments.length
      }
    }
  });
})/**
 * @desc    Get all discount requests
 * @route   GET /api/discount-requests
 * @access  Private
 */
exports.getDiscountRequests = asyncHandler(async (req, res, next) => {
  const discountRequests = await DiscountRequest.find()

    .populate('agreementId')
    .populate('siteId')
    .populate('buyerId')

    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: discountRequests.length,
    data: discountRequests
  });
});

/**
 * @desc    Get single discount request
 * @route   GET /api/discount-requests/:id
 * @access  Private
 */
exports.getDiscountRequestById = asyncHandler(async (req, res, next) => {
  const discountRequest = await DiscountRequest.findById(req.params.id)
    .populate('siteId', 'name')
    .populate('agreementId', 'id')
    .populate('buyerId', 'firstName lastName fullName');

  if (!discountRequest) {
    return next(
      new ErrorResponse(`Discount request not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: discountRequest
  });
});

/**
 * @desc    Update discount request status
 * @route   PUT /api/discount-requests/:id
 * @access  Private
 */
exports.updateDiscountRequest = asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  console.log(req.body, "req.body updating req");


  if (!status || !['Pending', 'Approved', 'Rejected'].includes(status)) {
    return next(
      new ErrorResponse('Please provide a valid status (Pending, Approved, Rejected)', 400)
    );
  }

  const discountRequest = await DiscountRequest.findByIdAndUpdate(
    req.params.id,
    { status, updatedAt: Date.now() },
    { new: true, runValidators: true }
  )
    .populate('siteId', 'name')
    .populate('agreementId', 'id')
    .populate('buyerId', 'firstName lastName fullName');

  if (!discountRequest) {
    return next(
      new ErrorResponse(`Discount request not found with id of ${req.params.id}`, 404)
    );
  }

  // If approved, update the agreement status
  if (status === 'Approved') {
    await Agreement.findByIdAndUpdate(discountRequest.agreementId, { status: 'Pending' });
  }

  if (status === 'Rejected') {
    const agreement = await Agreement.findById(discountRequest.agreementId);
    if (agreement.paymentType === "paymentPlan") {
      const valueToAdd = discountRequest.ammount - req.body.maxDiscount || 0;
      console.log(valueToAdd, "valuetoadd");

      const installments = agreement.installments
      const valueToAddToEach = valueToAdd / (installments.length - 2);
      console.log(agreement.installments);
      console.log("=======================================================");

      installments.filter(i => i.type === "regular").forEach(i => i.amount += valueToAddToEach);
      console.log(valueToAddToEach, "valueToAddToEach");
      console.log(agreement.installments);
      agreement.totalPayment += valueToAdd;
      agreement.extraDiscount -= valueToAdd;
      agreement.status = "Pending";
      await agreement.save();
    } else if (agreement.paymentType === "fullPayment") {
      agreement.totalPayment += discountRequest.ammount - req.body.maxDiscount || 0;
      agreement.extraDiscount -= discountRequest.ammount - req.body.maxDiscount || 0;
      const installments = agreement.installments
      installments.find(i => i.type === "regular").amount += discountRequest.ammount - req.body.maxDiscount || 0;
      agreement.status = "Pending";
      await agreement.save();


    } else {
      agreement.totalPayment += discountRequest.ammount - req.body.maxDiscount || 0;
      agreement.extraDiscount -= discountRequest.ammount - req.body.maxDiscount || 0;
      
      await agreement.save();

    }
  }

  res.status(200).json({
    success: true,
    data: discountRequest
  });
});

/**
 * @desc    Delete discount request
 * @route   DELETE /api/discount-requests/:id
 * @access  Private
 */
exports.deleteDiscountRequest = asyncHandler(async (req, res, next) => {
  const discountRequest = await DiscountRequest.findById(req.params.id);

  if (!discountRequest) {
    return next(
      new ErrorResponse(`Discount request not found with id of ${req.params.id}`, 404)
    );
  }

  await discountRequest.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

/**
 * @desc    Get discount requests by site
 * @route   GET /api/discount-requests/site/:siteId
 * @access  Private
 */
exports.getDiscountRequestsBySite = asyncHandler(async (req, res, next) => {
  const discountRequests = await DiscountRequest.find({ siteId: req.params.siteId })
    .populate('siteId', 'name')
    .populate('agreementId', 'id')
    .populate('buyerId', 'firstName lastName fullName')
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: discountRequests.length,
    data: discountRequests
  });
});


exports.getLotAvailabilityBySite = asyncHandler(async (req, res, next) => {
  const siteId = req.params.siteId;

  // Validate siteId
  if (!siteId) {
    return next(
      new ErrorResponse('Site ID is required', 400)
    );
  }
  const site = Site.findById(siteId);
  if (!site) {
    return next(
      new ErrorResponse('Site not found', 404)
    );
  }

  
});