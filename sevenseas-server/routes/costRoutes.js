const express = require('express');
const router = express.Router();
const {
  createSiteCost,
  deleteSiteCost,
  getSiteCosts,
  getSiteCostById,
} = require('../controllers/costController');

router.route('/')
    .post(createSiteCost)
    .get(getSiteCosts);

router.route('/:id')
    .get(getSiteCostById)
    .delete(deleteSiteCost);

module.exports = router;
