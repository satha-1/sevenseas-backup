const express = require('express');
const router = express.Router();
const Client = require('../models/Client');
const advancedResults = require('../middleware/advancedResults');
const {
    getAllClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient,
} = require('../controllers/clientController');
const { protect, authorize } = require('../middleware/auth');


router.route('/')
    .get(
        getAllClients,
    )
    .post(
        protect,
        createClient,
    );

router.route('/:id')
    .get(
        getClientById,
    )
    .put(
        protect,
        updateClient
    )
    .delete(
        protect,
        authorize('super_admin'),
        deleteClient
    );


module.exports = router;