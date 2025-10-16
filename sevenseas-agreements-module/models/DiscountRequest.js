const mongoose = require('mongoose');
const ErrorResponse = require('../utils/errorResponse');

const DiscountRequestSchema = new mongoose.Schema({
    siteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Site',
        required: [true, 'Please add a site ID'],
    },
    agreementId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Agreement',
        required: [true, 'Please add a agreement ID'],
    },
    buyerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Client',
        required: [true, 'Please add a user ID'],
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    ammount:{
        type: Number,
        required: [true, 'Please add a discount amount'],
    },
    paymentType:{
        type: String,
        enum: ['fullPayment', 'paymentPlan', 'customPlan'],
        default: 'paymentPlan'

    }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});


module.exports = mongoose.model('DiscountRequest', DiscountRequestSchema);