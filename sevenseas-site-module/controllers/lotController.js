const Lot = require('../models/Lot');
const Site = require('../models/Site');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');


// Helper function to update site after lot operations
const updateSiteAfterLotChange = async (siteId) => {
  await Site.updateLotCounts(siteId);
  await Site.updateTeamInfo(siteId);
};

// @desc    Get all lots for a site
// @route   GET /api/sites/:siteId/lots
// @access  Public
exports.getLotsBySiteId = asyncHandler(async (req, res, next) => {
  const lots = await Lot.find({ siteId: req.params.siteId });

  res.status(200).json({
    success: true,
    count: lots.length,
    data: lots
  });
});

// @desc    Get single lot
// @route   GET /api/v1/lots/:id
// @access  Public
exports.getLotById = asyncHandler(async (req, res, next) => {
  const lot = await Lot.findById(req.params.id);

  if (!lot) {
    return next(
      new ErrorResponse(`Lot not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: lot
  });
});

// @desc    Create new lot
// @route   POST /api/v1/lots
// @access  Private
exports.createLot = asyncHandler(async (req, res, next) => {
  // Check if site exists
  const site = await Site.findById(req.body.siteId);

  console.log('Creating lot for site:', req.body.siteId);
  console.log('Site found:', req.body);

  if (!site) {
    return next(
      new ErrorResponse(`Site not found with id of ${req.body.siteId}`, 404)
    );
  }

  const lot = await Lot.create(req.body);
  await updateSiteAfterLotChange(req.body.siteId);

  res.status(201).json({
    success: true,
    data: lot
  });
});

// @desc    Update lot
// @route   PUT /api/lots/:id
// @access  Private
exports.updateLot = asyncHandler(async (req, res, next) => {
  let lot = await Lot.findById(req.params.id);

  if (!lot) {
    return next(
      new ErrorResponse(`Lot not found with id of ${req.params.id}`, 404)
    );
  }

  lot = await Lot.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  // Update available lots count in Site if status changed
  await updateSiteAfterLotChange(lot.siteId);

  res.status(200).json({
    success: true,
    data: lot
  });
});

// @desc    Delete lot
// @route   DELETE /api/v1/lots/:id
// @access  Private
exports.deleteLot = asyncHandler(async (req, res, next) => {
  const lot = await Lot.findById(req.params.id);

  if (!lot) {
    return next(
      new ErrorResponse(`Lot not found with id of ${req.params.id}`, 404)
    );
  }

  await lot.deleteOne();

  // Update available lots count in Site
  await updateSiteAfterLotChange(lot.siteId);

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Bulk create lots
// @route   POST /api/lots/bulk
// @access  Private
exports.bulkCreateLots = asyncHandler(async (req, res, next) => {
  if (!req.body.lots || !Array.isArray(req.body.lots) || req.body.lots.length === 0) {
    return next(new ErrorResponse('Please provide a non-empty array of lots', 400));
  }

  const siteId = req.body.lots[0]?.siteId;
  if (!siteId || !mongoose.Types.ObjectId.isValid(siteId)) {
    return next(new ErrorResponse('Invalid or missing siteId in lot data', 400));
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const site = await Site.findById(siteId).session(session);
    if (!site) {
      return next(new ErrorResponse(`Site not found with id of ${siteId}`, 404));
    }
    const invalidLots = req.body.lots.filter(lot => lot.siteId !== siteId);
    if (invalidLots.length > 0) {
      return next(new ErrorResponse(
        `All lots must belong to the same site. Found ${invalidLots.length} with different siteIds`,
        400
      ));
    }

    const lotsToCreate = req.body.lots.map(lot => ({
      ...lot,
      createdAt: new Date(),
      updatedAt: new Date(),
      status: lot.status || 'Available' 
    }));

    const createdLots = await Lot.insertMany(lotsToCreate, { session });

    await updateSiteAfterLotChange(siteId, session);
    await session.commitTransaction();

    res.status(201).json({ 
      success: true, 
      count: createdLots.length,
      data: createdLots
    });

  } catch (error) {
    await session.abortTransaction();
    next(new ErrorResponse(`Failed to create lots: ${error.message}`, 500));
  } finally {
    session.endSession();
  }
});

// @desc    Bulk update lots
// @route   PUT /api/lots/bulk
// @access  Private
exports.bulkUpdateLots = asyncHandler(async (req, res, next) => {
  console.log(req.body)  

  if (!req.body.updates || req.body.updates.length === 0) {
    return next(new ErrorResponse('Please provide updates data', 400));
  }

  const bulkOps = req.body.updates.map(update => ({
    updateOne: { filter: { _id: update.id }, update: update.data }
  }));

  const result = await Lot.bulkWrite(bulkOps);
  const updatedLots = await Lot.find({ _id: { $in: req.body.updates.map(u => u.id) } });
  const siteIds = [...new Set(updatedLots.map(lot => lot.siteId.toString()))];
  
  await Promise.all(siteIds.map(siteId => updateSiteAfterLotChange(siteId)));

  res.status(200).json({ 
    success: true, 
    data: result 
  });
});

// @desc    Bulk delete lots
// @route   POST /api/v1/lots/bulk-delete
// @access  Private
exports.bulkDeleteLots = asyncHandler(async (req, res, next) => {
  if (!req.body.ids || req.body.ids.length === 0) {
    return next(new ErrorResponse('Please provide lot IDs to delete', 400));
  }

  const lotsToDelete = await Lot.find({ _id: { $in: req.body.ids } });
  const siteIds = [...new Set(lotsToDelete.map(lot => lot.siteId.toString()))];
  
  await Lot.deleteMany({ _id: { $in: req.body.ids } });
  await Promise.all(siteIds.map(siteId => updateSiteAfterLotChange(siteId)));

  res.status(200).json({ 
    success: true, 
    data: {} 
  });
});

// @desc    Get lot dashboard statistics (with optional date range filter)
// @route   GET /api/lots/reports/dashboard?range=mtd|qtd|ytd
// @access  Private or Public (depending on auth setup)
exports.getLotDashboard = asyncHandler(async (req, res, next) => {
  try {
    const { range } = req.query;
    const now = new Date();
    let startDate;

    // --- Determine the start date based on the selected range ---
    switch (range) {
      case "mtd":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "qtd":
        const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
        startDate = new Date(now.getFullYear(), quarterStartMonth, 1);
        break;
      case "ytd":
      default:
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    // --- Optional: Filter only lots created or updated within range ---
    const dateFilter = { $gte: startDate, $lte: now };

    // --- Aggregate lots by status ---
    const lotStats = await Lot.aggregate([
      {
        $match: {
          createdAt: dateFilter, // you can also change this to `updatedAt` if preferred
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const totalLots = lotStats.reduce((sum, item) => sum + item.count, 0);
    const availableLots = lotStats.find((l) => l._id === "Available")?.count || 0;
    const reservedLots = lotStats.find((l) => l._id === "Reserved")?.count || 0;
    const soldLots = lotStats.find((l) => l._id === "Sold")?.count || 0;

    // --- Compute additional ratios for visualization ---
    const soldPercentage = totalLots > 0 ? ((soldLots / totalLots) * 100).toFixed(2) : 0;
    const reservedPercentage = totalLots > 0 ? ((reservedLots / totalLots) * 100).toFixed(2) : 0;
    const availablePercentage = totalLots > 0 ? ((availableLots / totalLots) * 100).toFixed(2) : 0;

    // --- Response payload ---
    res.status(200).json({
      success: true,
      data: {
        range: range || "ytd",
        dateRange: { start: startDate, end: now },
        totalLots,
        availableLots,
        reservedLots,
        soldLots,
        percentages: {
          available: availablePercentage,
          reserved: reservedPercentage,
          sold: soldPercentage,
        },
      },
    });
  } catch (error) {
    console.error("Error generating lot dashboard:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate lot dashboard report",
      error: error.message,
    });
  }
});