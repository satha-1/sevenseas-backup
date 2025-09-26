const mongoose = require('mongoose');

const CommissionRequestSchema = new mongoose.Schema({
    agreementId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Agreement',
        required: [true, 'Missing Agreement Id']
    },
    commission: {
        type: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: [true, 'Missing User']
            },
            commissionPercentage: {
                type: Number,
                required: [true, 'Missing Commission Percentage']
            }
        }],
        required: [true, 'Missing Commission Attributes']
    },
    commissionTotalPercentageInRequest: {
        type: Number,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Missing Created User']
    },
    status: {
        type: String,
        default: "pending"
    },
    message: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
})

CommissionRequestSchema.pre('save', function (next) {
    if (this.commission && Array.isArray(this.commission)) {
        this.commissionTotalPercentageInRequest = this.commission.reduce((total, entry) => {
            return total + (entry.commissionPercentage || 0);
        }, 0);
    }
    next();
});

module.exports = mongoose.model('CommissionRequest', CommissionRequestSchema);