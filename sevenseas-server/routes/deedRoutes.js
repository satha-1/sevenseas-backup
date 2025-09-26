const express = require('express');
const router = express.Router();
const deedController = require('../controllers/deedController');

router.post('/', deedController.createDeed);
router.get('/', deedController.getDeeds);
router.get('/:id', deedController.getDeed);
router.put('/:id', deedController.updateDeed);
router.get('/agreement/:id', deedController.getDeedByAgreementId);

module.exports = router;