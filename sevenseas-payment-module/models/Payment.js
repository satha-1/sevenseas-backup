const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    paymentType: {
      type: String,
      required: true,
    },
    installmentId: {
      type: String,
      required: true
    },
    agreementId: {
      type: String,
 
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['cheque', 'cash', 'online_transfer', 'cash_deposit', 'other']
    },
    lots: {
      type: String
     
    },
    installmentValue: {
      type: Number,
      required: false
    },
    paymentAmount: {
      type: Number,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    referenceNumber: {
      type: String,
      default: null
    },
    notes: {
      type: String,
      default: null
    },
    filePath: {
      type: String,
      default: null
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      required: false
    },
    refernce: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', PaymentSchema);
