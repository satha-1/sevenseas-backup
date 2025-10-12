const express = require('express');
const router = express.Router();
const { 
    createWithdrawal,
    getWithdrawals,
    getWithdrawal,
    updateWithdrawalStatus,
    getUserWithdrawals
} = require('../controllers/withdrawalController');
const { protect, authorize } = require('../middleware/auth');

// Specific routes first (to avoid conflicts)
router.get('/user/:userId', protect, getUserWithdrawals);
router.put('/:id/status', protect, authorize('admin', 'manager', 'super_admin'), updateWithdrawalStatus);
router.get('/:id', protect, authorize('admin', 'manager', 'super_admin'), getWithdrawal);

// General routes
router.post('/', protect, createWithdrawal);
router.get('/', protect, authorize('admin', 'manager', 'super_admin'), getWithdrawals);

module.exports = router;