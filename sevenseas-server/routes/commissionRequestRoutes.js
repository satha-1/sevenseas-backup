const express = require('express');
const router = express.Router();
const { 
    createCommissionRequests,
    getCommissionRequests,
    updateCommissionRequest
 } = require('../controllers/commissionRequestController')


router.route('/')
    .get(
        getCommissionRequests
    )
    .post(
        createCommissionRequests
    )

router.route('/:id')
    .put(
        updateCommissionRequest
    )

module.exports = router;