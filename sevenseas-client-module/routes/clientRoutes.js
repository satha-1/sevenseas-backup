const express = require('express');
const router = express.Router();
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
        protect,
        getAllClients,
    )
    .post(
        protect,
        createClient,
    );

router.route('/:id')
    .get(
        protect,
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