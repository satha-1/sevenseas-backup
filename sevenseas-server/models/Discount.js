const mongoose = require("mongoose");

const DiscountSchema = new mongoose.Schema({
    percentage: {
        type: Number,
        required: true
    },
    minValue: {
        type: Number,
        // required: true
    },
    maxValue: {
        type: Number,
        // required: true
    },
    type: {
        type: String,
        required: true
    },
    siteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Site',
    }
});

module.exports = mongoose.model('Discount', DiscountSchema);