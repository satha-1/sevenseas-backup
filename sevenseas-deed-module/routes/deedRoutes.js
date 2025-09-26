const express = require('express');
const router = express.Router();
const {
    createDeed,
    getDeeds,
    getDeed,
    updateDeed,
    getDeedByAgreementId
} = require('../controllers/deedController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createDeed);
router.get('/', protect, getDeeds);
router.get('/:id', protect, getDeed);
router.put('/:id', protect, updateDeed);
router.get('/agreement/:id', protect, getDeedByAgreementId);

module.exports = router;