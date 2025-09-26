const express = require('express');
const router = express.Router();
const {
    getAllTeams,
    getTeamById,
    createTeam,
    updateTeam,
    deleteTeam,
} = require('../controllers/teamController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
    .get(getAllTeams)
    .post(
        protect, 
        authorize('admin', 'super_admin'), 
        createTeam
    );

router.route('/:id')
    .get(getTeamById)
    .put(
        protect, 
        authorize('admin', 'super_admin'), 
        updateTeam
    )
    .delete(
        protect, 
        authorize('admin', 'super_admin'), 
        deleteTeam
    );

module.exports = router;