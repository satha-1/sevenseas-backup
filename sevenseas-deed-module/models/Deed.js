const mongoose = require('mongoose');

const DeedSchema = new mongoose.Schema({
  agreementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agreement',
    required: [true, "AgreementId is required."]
  },
  stage: {
    type: String,
    enum: ['Pending', 'Sign Process', 'Land Registry Submission', 'Customer Handover Process'],
    default: 'Pending',
  },
  status: {
    type: String,
    enum: ['-', 'Pending', 'Started', 'Processing', 'Completed'],
    default: '-',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  notes: {
    type: String,
  },
  dates: {
    type: [{
      stage: {
        type: String,
        enum: ['Sign Process', 'Land Registry Submission', 'Customer Handover Process'],
      },
      date: {
        type: Date,
      }
    }]
  }
});

module.exports = mongoose.model('Deed', DeedSchema);
