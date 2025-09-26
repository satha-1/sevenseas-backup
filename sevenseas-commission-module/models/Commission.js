const mongoose = require('mongoose');

const CommissionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "UserId required for the commission request."],
    },
    agreementId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Agreement',
        required: [true, "AgreementId required for the commission request."],
    },
    amount: {
        type: Number,
        required: [true, "Amount required for the commission request."],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Commissions', CommissionSchema);