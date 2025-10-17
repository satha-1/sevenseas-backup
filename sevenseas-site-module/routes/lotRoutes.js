// routes/lotRoutes.js
const express = require('express');
const router = express.Router();
const {
  getLotsBySiteId,
  getLotById,
  createLot,
  updateLot,
  deleteLot,
  bulkCreateLots,
  bulkUpdateLots,
  bulkDeleteLots,
  getLotDashboard 
} = require('../controllers/lotController');
const { protect, authorize } = require('../middleware/auth');

router.route('/sites/:siteId/lots')
  .get(getLotsBySiteId);

router.route('/')
  .post(protect, authorize('admin', 'super_admin'), createLot);

router.route('/bulk')
  .post(protect, authorize('admin', 'super_admin'), bulkCreateLots)
  .put(protect, authorize('admin', 'super_admin'), bulkUpdateLots);

router.route('/bulk-delete')
  .post(protect, authorize('admin', 'super_admin'), bulkDeleteLots);

router.route('/:id')
  .get(getLotById)
  .put(protect, authorize('admin', 'super_admin'), updateLot)
  .delete(protect, authorize('admin', 'super_admin'), deleteLot);

// Lot dashboard
router.route('/reports/dashboard') 
  .get(getLotDashboard);

module.exports = router;
