const express = require('express');
const router = express.Router();
const { 
    getCommissions,
    getCommissionsByUser
} = require('../controllers/commissionController');
const { protect, authorize } = require('../middleware/auth');


router.get('/', protect, getCommissions);

router.get('/commisions/:userId', protect, getCommissionsByUser);

module.exports = router;