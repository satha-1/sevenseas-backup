const mongoose = require('mongoose');

const WithdrawalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, "User ID required for the withdrawal request."],
    },
    amount: {
        type: Number,
        required: [true, "Amount required for the withdrawal request."],
        min: [0.01, "Amount must be greater than 0."],
    },
    message: {
        type: String,
        trim: true,
        maxlength: [500, "Message cannot be more than 500 characters."],
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'processed'],
        default: 'pending',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
    processedAt: {
        type: Date,
    },
    processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    rejectionReason: {
        type: String,
        trim: true,
        maxlength: [500, "Rejection reason cannot be more than 500 characters."],
    },
});

// Update the updatedAt field before saving
WithdrawalSchema.pre('save', function(next) {
    if (this.isModified() && !this.isNew) {
        this.updatedAt = Date.now();
    }
    next();
});

module.exports = mongoose.model('Withdrawal', WithdrawalSchema);