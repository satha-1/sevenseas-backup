const Client = require('../models/Client');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get all clients
// @route   GET /api/clients
// @access  Public
exports.getAllClients = asyncHandler(async (req, res, next) => {
    const clients = await Client.find().sort('-createdAt');
    res.status(200).json({
        data: clients,
    });
})

// @desc    Get single client
// @route   GET /api/clients/:id
// @access  Public
exports.getClientById = asyncHandler(async (req, res, next) => {
    const client = await Client.findById(req.params.id);

    if (!client) {
        return next(
            new ErrorResponse(`Client not found with id of ${req.params.id}`, 404)
        );
    }

    res.status(200).json({data: client})
})

// @desc    Create new client
// @route   POST /api/clients/
// @access  Private
exports.createClient = asyncHandler(async (req, res, next) => {
    const client = await Client.create(req.body);

    res.status(200).json({
        data: client,
    })
})

// @desc    Update client
// @route   PUT /api/clients/:id
// @access  Private
exports.updateClient = asyncHandler(async (req, res, next) => {
    let client = await Client.findById(req.params.id);
    if (!client) {
        return next(new ErrorResponse(`client not found with id of ${req.params.id}`, 404));
    }

    if (req.body.title) client.title = req.body.title;
    if (req.body.initials) client.initials = req.body.initials;
    if (req.body.lastName) client.lastName = req.body.lastName;
    if (req.body.fullName) client.fullName = req.body.fullName;
    if (req.body.email) client.email = req.body.email; 
    if (req.body.mobile) client.mobile = req.body.mobile;
    if (req.body.address) client.address = req.body.address;
    if (req.body.residentialAddress) client.residentialAddress = req.body.residentialAddress;
    if (req.body.nic) client.nic = req.body.nic;
    if (req.body.birthdate) client.birthdate = req.body.birthdate;

    try {
        const updatedClient = await client.save();
        res.status(200).json({
            success: true,
            data: updatedClient
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return next(new ErrorResponse(messages.join(', '), 400));
        }
        next(error);
    }
})

// @desc    Delete client
// @route   PUT /api/clients/:id
// @access  Private
exports.deleteClient = asyncHandler(async (req, res, next) => {
    const client = await Client.findById(req.params.id);

    if (!client) {
        return next(
            new ErrorResponse(`Client not found with id of ${req.params.id}`, 404)
        );
    }

    await client.deleteOne();

    res.status(200).json({
        success: true,
        data: {}
    });
})