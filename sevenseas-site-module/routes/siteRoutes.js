// routes/siteRoutes.js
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
  getSiteAvailability,
  getSitecosts,
  getExecutiveDashboard
} = require('../controllers/siteController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(
    advancedResults(Site), 
    getAllSites
  )
  .post(
    protect, 
    authorize('admin', 'super_admin'),  
    createSite
  );

router.route('/costs/:id')
  .get(
    protect,
    authorize('admin', 'super_admin'),
    getSitecosts
  );

router.route('/reports/executive-dashboard') 
  .get(
    getExecutiveDashboard
  );

router.route('/:id')
  .get(getSiteById)
  .put(
    protect, 
    authorize('admin', 'super_admin'), 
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