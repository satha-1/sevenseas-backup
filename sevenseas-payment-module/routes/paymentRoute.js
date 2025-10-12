const express = require('express');
const router = express.Router();
const {
  createPayment,
  getAllPayments,
  updatePayment,
  getPaymentById
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/uploadMiddleware');


router.post('/', upload.single('file'), protect, createPayment);
router.get('/', protect, getAllPayments);
router.get('/:id', protect, getPaymentById);
router.put('/:id', protect, updatePayment);

module.exports = router;
