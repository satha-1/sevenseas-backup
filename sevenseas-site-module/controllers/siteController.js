const Site = require('../models/Site');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');
const mongoose = require('mongoose');
const Lot = require('../models/Lot');
const SiteCost = require('../models/SiteCost');
const path = require('path');
const fs = require('fs');

// @desc    Get all sites
// @route   GET /api/sites
// @access  Public
exports.getAllSites = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults);
});

// @desc    Get single site
// @route   GET /api/sites/:id
// @access  Public
exports.getSiteById = asyncHandler(async (req, res, next) => {
  const site = await Site.findById(req.params.id);

  if (!site) {
    return next(
      new ErrorResponse(`Site not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: site
  });
});

// @desc    Create new site
// @route   POST /api/sites
// @access  Private
exports.createSite = asyncHandler(async (req, res, next) => {
  console.log(">>>>>>>>>>\n", req.body)

  if (!req.body.name || !req.body.address) {
    return next(new ErrorResponse('Name and address are required', 400));
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const siteData = {
      ...req.body,
      image: req.body.imageUrl || null,
      totalLots: 0,
      availableLots: 0
    };

    const [site] = await Site.create([siteData], { session });

    let createdLots = [];
    if (req.body.lots?.length > 0) {
      const lotsToCreate = req.body.lots.map(lot => ({
        ...lot,
        siteId: site._id,
        lotNumber: lot.lotNumber || `LOT-${Date.now()}`,
        status: lot.status || 'Available',
        createdAt: new Date(),
        updatedAt: new Date()
      }));

      createdLots = await Lot.insertMany(lotsToCreate, { session });

      site.totalLots = createdLots.length;
      site.availableLots = createdLots.filter(l => l.status === 'Available').length;
      await site.save({ session });
    }

    await updateSiteAfterLotChange(site._id, session);

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      data: {
        ...site.toObject(),
        lots: createdLots
      }
    });

  } catch (error) {
    await session.abortTransaction();

    if (error.name === 'ValidationError') {
      return next(new ErrorResponse(error.message, 400));
    }
    return next(new ErrorResponse('Failed to create site and lots', 500));
    
  } finally {
    session.endSession();
  }
});

// helper function to support sessions
async function updateSiteAfterLotChange(siteId, session = null) {
  const options = session ? { session } : {};
  
  const lotCounts = await Lot.aggregate([
    { $match: { siteId: new mongoose.Types.ObjectId(siteId) } },
    { $group: { 
      _id: '$status',
      count: { $sum: 1 }
    }}
  ], options);

  const updateData = {
    totalLots: 0,
    availableLots: 0,
    reservedLots: 0,
    soldLots: 0
  };

  lotCounts.forEach(item => {
    updateData.totalLots += item.count;
    updateData[`${item._id.toLowerCase()}Lots`] = item.count;
  });

  await Site.findByIdAndUpdate(
    siteId,
    updateData,
    { ...options, new: true }
  );
}

// @desc    Update site
// @route   PUT /api/sites/:id
// @access  Private
exports.updateSite = asyncHandler(async (req, res, next) => {
  console.log(">>>>>>>>>>>>",req.body)

  let site = await Site.findById(req.params.id);
  if (!site) {
    return next(new ErrorResponse(`Site not found with id of ${req.params.id}`, 404));
  }

  // Parse stringified fields
  const parseField = (field) => {
    if (typeof field === 'string') {
      try { return JSON.parse(field); } 
      catch (e) { return field; }
    }
    return field;
  };

  // Handle priceRange first to ensure complete object
  if (req.body.priceRange) {
    try {
      const priceRange = parseField(req.body.priceRange);
      if (!priceRange.min || !priceRange.max) {
        return next(new ErrorResponse('Price range must include min and max', 400));
      }
      
      // Manually validate before update
      if (Number(priceRange.min) > Number(priceRange.max)) {
        return next(new ErrorResponse('Min price must be ≤ max price', 400));
      }
      
      // Apply to existing document first
      site.priceRange = {
        ...site.priceRange.toObject(),
        ...priceRange
      };
    } catch (e) {
      return next(new ErrorResponse('Invalid priceRange format', 400));
    }
  }

  // Apply other updates directly to the document
  if (req.body.name) site.name = req.body.name;
  if (req.body.address) site.address = req.body.address;
  if (req.body.description) site.description = req.body.description;
  if (req.body.size) site.size = req.body.size;
  if (req.body.totalLots) site.totalLots = req.body.totalLots;
  if (req.body.amenities) site.amenities = parseField(req.body.amenities);
  if (req.body.teamId) site.teamId = req.body.teamId;
  if (req.body.teamName) site.teamName = req.body.teamName;
  if (req.body.status) site.status = req.body.status;
  if (req.body.city) site.city = req.body.city;
  if (req.body.location) site.location = parseField(req.body.location);
  if (req.body.image) site.image = req.body.image;
  if (req.body.deedDate) site.deedDate = new Date(req.body.deedDate);
  if (req.body.deedNumber) site.deedNumber = req.body.deedNumber;
  if (req.body.deedDate) site.deedDate = new Date(req.body.deedDate);
  if (req.body.lawyerName) site.lawyerName = req.body.lawyerName;
  if (req.body.planNumber) site.planNumber = req.body.planNumber;
  if (req.body.manager) site.manager = req.body.manager;
  if (req.body.planDate) site.planDate = new Date(req.body.planDate);
  if (req.body.surveyorName) site.surveyorName = req.body.surveyorName;
  if (req.body.teamId) site.teamId = req.body.teamId;
  if (req.body.teamName) site.teamName = req.body.teamName;
  if (req.body.landExtent) site.landExtent = req.body.landExtent;
  if (req.body.nonSaleable) site.nonSaleable = req.body.nonSaleable;
  if (req.body.totalLandPurchasingValue) site.totalLandPurchasingValue = req.body.totalLandPurchasingValue;
  if (req.body.ownership) site.ownership = req.body.ownership;
  if (req.body.avgSalePricePerPerch) site.avgSalePricePerPerch = req.body.avgSalePricePerPerch;
  if (req.body.discountPercentage) site.discountPercentage = req.body.discountPercentage;
  if (req.body.developmentCost) site.developmentCost = req.body.developmentCost;

  // Validate and save the complete document
  try {
    const updatedSite = await site.save();
    res.status(200).json({
      success: true,
      data: updatedSite
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return next(new ErrorResponse(messages.join(', '), 400));
    }
    next(error);
  }
});

// @desc    Delete site
// @route   DELETE /api/sites/:id
// @access  Private
exports.deleteSite = asyncHandler(async (req, res, next) => {
  const site = await Site.findById(req.params.id);

  if (!site) {
    return next(
      new ErrorResponse(`Site not found with id of ${req.params.id}`, 404)
    );
  }

  // Delete image if exists
  if (site.image) {
    fs.unlink(`${process.env.FILE_UPLOAD_PATH}/${site.image}`, err => {
      if (err) console.error(err);
    });
  }

  await site.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get site statistics
// @route   GET /api/sites/:id/statistics
// @access  Private
exports.getSiteStatistics = asyncHandler(async (req, res, next) => {
  const site = await Site.findById(req.params.id);

  if (!site) {
    return next(
      new ErrorResponse(`Site not found with id of ${req.params.id}`, 404)
    );
  }

  // In a real app, you would calculate actual statistics
  const statistics = {
    totalLots: site.totalLots,
    availableLots: site.availableLots,
    occupancyRate: ((site.totalLots - site.availableLots) / site.totalLots) * 100,
    revenue: site.totalLots * site.priceRange.min * 0.7 // Example calculation
  };

  res.status(200).json({
    success: true,
    data: statistics
  });
});

// @desc    Get site availability
// @route   GET /api/sites/:id/availability
// @access  Public
exports.getSiteAvailability = asyncHandler(async (req, res, next) => {
  const site = await Site.findById(req.params.id);

  if (!site) {
    return next(
      new ErrorResponse(`Site not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: {
      available: site.availableLots,
      total: site.totalLots
    }
  });
});

exports.getSitecosts = asyncHandler(async (req, res, next) => {
  const SiteCosts = await SiteCost.find({ siteId: req.params.id });
  res.status(200).json({
    success: true,
    data: SiteCosts
  });
});

// @desc    Get executive dashboard data (site + lot metrics only)
// @route   GET /api/sites/reports/executive-dashboard
// @access  Private
// @desc    Get executive dashboard data (site + lot metrics only)
// @route   GET /api/sites/reports/executive-dashboard
// @access  Private
exports.getExecutiveDashboard = asyncHandler(async (req, res, next) => {
  const { range = 'ytd' } = req.query; // default to YTD if no range provided
  const now = new Date();
  let startDate;

  // Determine start date based on range
  switch (range.toLowerCase()) {
    case 'mtd': // Month to date
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'qtd': // Quarter to date
      const quarter = Math.floor(now.getMonth() / 3);
      startDate = new Date(now.getFullYear(), quarter * 3, 1);
      break;
    case 'ytd': // Year to date
    default:
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
  }

  // 1Aggregate lots updated/created since startDate
  const lotAggregation = await Lot.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: '$siteId',
        available: { $sum: { $cond: [{ $eq: ['$status', 'Available'] }, 1, 0] } },
        reserved: { $sum: { $cond: [{ $eq: ['$status', 'Reserved'] }, 1, 0] } },
        sold: { $sum: { $cond: [{ $eq: ['$status', 'Sold'] }, 1, 0] } },
        total: { $sum: 1 }
      }
    }
  ]);

  //  Prepare project status summary
  const projectStatus = {
    active: lotAggregation.reduce((sum, l) => sum + l.available, 0),
    reserved: lotAggregation.reduce((sum, l) => sum + l.reserved, 0),
    sold: lotAggregation.reduce((sum, l) => sum + l.sold, 0),
    totalProgress: lotAggregation.length
      ? (lotAggregation.reduce((sum, l) => sum + l.sold, 0) /
         lotAggregation.reduce((sum, l) => sum + l.total, 0)) * 100
      : 0
  };

  //  Build project array for frontend
  const sites = await Site.find().lean();
  const projects = sites.map(site => {
    const lotStats = lotAggregation.find(l => l._id.toString() === site._id.toString());
    return {
      name: site.name,
      completion: lotStats ? ((lotStats.sold / lotStats.total) * 100).toFixed(0) : 0,
      revenue: 0,   // leave for finance API
      status: site.status || "Active",
    };
  });

  // Return site/lot metrics with filtered range
  res.status(200).json({
    success: true,
    data: {
      range, // indicate which range was used
      executive: {
        projectStatus,
        cashFlowStatus: {
          current: 0,
          trend: "up",
          percentage: 0
        }
      },
      projects,
      profitMargin: 0,   // leave for finance API
      sales: {
        leads: 0,
        customerVisits: 0,
        totalSales: 0,
        conversionRate: 0,
        reservations: { active: 0, expired: 0 },
        paymentMethods: {
          fullPayment: { amount: 0, percentage: 0 },
          paymentPlan: { amount: 0, percentage: 0 }
        }
      }
    }
  });
});

