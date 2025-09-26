const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  agreementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Agreement",
    required: [true, "Agreement Id is required for the payment"]
  },
  status: {
    type: String,
    default: "pending"
  },
  
});

module.exports = mongoose.model('Payment', PaymentSchema);