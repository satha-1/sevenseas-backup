const express = require('express');
const router = express.Router();
const {
  createPayment,
  getAllPayments
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/uploadMiddleware');


router.post('/', upload.single('file'), protect, createPayment);
router.get('/', protect, getAllPayments);

module.exports = router;
