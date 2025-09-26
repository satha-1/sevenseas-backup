const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
    title: {
        type: String,
        enum: ['Mr', 'Mrs', 'Miss', 'Dr', 'Rev'],
        required: [true, 'Please add a client title.']
    },
    initials: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    mobile: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: false
    },
    residentialAddress: {
        type: String,
        required: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    nic: {
        type: String,
        required: false
    },
    birthdate: {
        type: String,
        required: false
    }
});

const Client = mongoose.model('Client', ClientSchema);

module.exports = Client;
