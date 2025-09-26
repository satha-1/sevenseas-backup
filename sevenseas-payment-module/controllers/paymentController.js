const Payment = require('../models/Payment');


exports.createPayment = async (req, res) => {
  console.log(req.body)

  try {
    const {
      paymentType,
      installmentId,
      paymentMethod,
      paymentAmount,
      date,
      notes
    } = req.body;

    if (!paymentType || !installmentId || !paymentMethod || !paymentAmount || !date) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const paymentData = {
      paymentType,
      installmentId,
      paymentMethod,
      paymentAmount,
      date,
      notes: notes || null,
      filePath: req.file ? `/uploads/${req.file.filename}` : null
    };

    const payment = await Payment.create(paymentData);

    res.status(201).json({
      message: 'Payment created successfully',
      data: payment
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });
    res.status(200).json({
      payments
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
