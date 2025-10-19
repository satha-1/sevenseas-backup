const express = require('express');
const router = express.Router();
const { 
    getCommissions
} = require('../controllers/commissionController');
const { protect, authorize } = require('../middleware/auth');


router.get('/', protect, getCommissions);

module.exports = router;