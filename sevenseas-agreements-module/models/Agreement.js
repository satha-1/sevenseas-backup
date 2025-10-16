const mongoose = require('mongoose');

const AgreementSchema = new mongoose.Schema({
  siteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Site',
    required: [true, 'Please add a site ID'],
  },
  downPayment: {
    type: Number,
    required: [true, 'Please add a down payment'],
  },
  discountPercentage: {
    type: Number,
    required: [true, 'Please add an discount percentage'],
  },
  discountAmount: {
    type: Number,
    required: [true, 'Please add an discount amount'],
  },
  advancedPayment: {
    type: Number,
    required: [true, 'Please add an advanced payment'],
  },
  totalBeforeDiscount: {
    type: Number,
    required: [true, 'Please add an total before discount'],
  },
  totalPayment: {
    type: Number,
    required: [true, 'Please add a total payment'],
  },
  extraPayment: {
    type: Number,
    default: 0
  },
  extraDiscount: {
    type: Number,
    default: 0
  },
  paymentType :{
    type: String,
    enum: ['fullPayment', 'paymentPlan', 'customPlan'],
    default: 'paymentPlan'
  },
  installments: {
    type: [{
      date: {
        type: Date,
        required: [true, 'Please add the installment date']
      },
      amount: {
        type: Number,
        required: [true, 'Please add the installment amount']
      },
      type: {
        type: String,
        required: [true, 'Please add the installment type'],
        enum: ['downpayment', 'regular', 'advancedpayment', 'overduepayment']
      },
      paid: {
        type: Boolean,
        default: false
      },
      extraDiscount:{
        type: Number,
        default: 0
        
      }
      // status: {
      // waiting for approve, approved
      // }
    }],
    required: [true, 'Please add installments'],
    validate: {
      validator: function(v) {
        return v.length > 0;
      },
      message: 'There must be at least one installment'
    }
  },
  lotIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lot',
    required: [true, 'Please add a lot IDs'],
  }],
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Please add a buyer ID'],
  },
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'Please add a team ID'],
  },
  nextPaymentDate: {
    type: Date,
    required: [true, 'Please add a next payment date'],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  status: {
    type: String,
    enum: ['Pending', 'Reserved', 'Signed', 'Completed', 'Cancelled','Waiting'],
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

module.exports = mongoose.model('Agreement', AgreementSchema);