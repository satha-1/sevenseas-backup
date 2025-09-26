const express = require('express');
const router = express.Router();
const advancedResults = require('../middleware/advancedResults');
const Site = require('../models/Site');
const {
  getAllSites,
  getSiteById,
  createSite,
  updateSite,
  deleteSite,
  getSiteStatistics,
  getSiteAvailability
} = require('../controllers/siteController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const uploadMiddleware = upload.single('image');

router.route('/')
  .get(
    advancedResults(Site), 
    getAllSites
  )
  .post(
    protect, 
    authorize('admin', 'super_admin'), 
    // uploadMiddleware, 
    createSite
  );

router.route('/:id')
  .get(getSiteById)
  .put(
    protect, 
    authorize('admin', 'super_admin'), 
    // uploadMiddleware, 
    updateSite
  )
  .delete(
    protect, 
    authorize('admin', 'super_admin'), 
    deleteSite
  );

router.route('/:id/statistics')
  .get(
    protect, 
    authorize('admin', 'super_admin'), 
    getSiteStatistics
  );

router.route('/:id/availability')
  .get(getSiteAvailability);

module.exports = router;