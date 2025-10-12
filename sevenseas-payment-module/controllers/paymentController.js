const Payment = require('../models/Payment');


exports.createPayment = async (req, res) => {
  console.log(req.body)

  try {
    const {
      paymentType,
      installmentId,
      agreementId,
      paymentMethod,
      paymentAmount,
      date,
      notes
    } = req.body;

    if (!paymentType || !installmentId || !agreementId || !paymentMethod || !paymentAmount || !date) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const paymentData = {
      paymentType,
      installmentId,
      agreementId,
      paymentMethod,
      paymentAmount,
      date,
      notes: notes || null,
      filePath: req.file ? `/uploads/${req.file.filename}` : null,
      status: 'pending'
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

exports.updatePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validate status if it's being updated
    if (updateData.status && !['pending', 'approved', 'rejected'].includes(updateData.status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const payment = await Payment.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.status(200).json({
      message: 'Payment updated successfully',
      data: payment
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const payment = await Payment.findById(id);

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.status(200).json({
      data: payment
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
