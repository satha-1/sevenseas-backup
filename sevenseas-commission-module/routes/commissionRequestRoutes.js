const express = require('express');
const router = express.Router();
const { 
    createCommissionRequests,
    getCommissionRequests,
    updateCommissionRequest
 } = require('../controllers/commissionRequestController');
const { protect, authorize } = require('../middleware/auth');


router.route('/')
    .get(
        protect,
        getCommissionRequests
    )
    .post(
        protect,
        createCommissionRequests
    )

router.route('/:id')
    .put(
        protect,
        updateCommissionRequest
    )

module.exports = router;