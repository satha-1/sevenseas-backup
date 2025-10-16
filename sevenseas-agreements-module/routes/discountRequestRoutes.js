const express = require('express');
const router = express.Router();
const {
    getDiscountRequests,
    getDiscountRequestById,
    updateDiscountRequest,
    deleteDiscountRequest,
    getDiscountRequestsBySite
} = require('../controllers/agreementController');
const { protect } = require('../middleware/auth');

router.route('/')
    .get(
        protect,
        getDiscountRequests
    );

router.route('/site/:siteId')
    .get(
        protect,
        getDiscountRequestsBySite
    );

router.route('/:id')
    .get(
        protect,
        getDiscountRequestById
    )
    .put(
        protect,
        updateDiscountRequest
    )
    .delete(
        protect,
        deleteDiscountRequest
    );

module.exports = router;