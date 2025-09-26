const Team = require('../models/Team');
const User = require('../models/User');
const Site = require('../models/Site');
const mongoose = require('mongoose');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get all teams
// @route   GET /api/teams
// @access  Public
exports.getAllTeams = asyncHandler(async (req, res, next) => {
    const teams = await Team.find()
        .sort('-createdAt')
        .populate('memberIds', 'name email role avatar')
        .populate('assignedSiteIds');

    res.status(200).json({
        data: teams,
    });
});

// @desc    Get single team
// @route   GET /api/teams/:id
// @access  Public
exports.getTeamById = asyncHandler(async (req, res, next) => {
    const team = await Team.findById(req.params.id).populate('memberIds', 'name email role avatar');

    if (!team) {
        return next(
            new ErrorResponse(`Team not found with id of ${req.params.id}`, 404)
        );
    }

    res.status(200).json({data: team})
});

// @desc    Create new team
// @route   POST /api/teams
// @access  Private
exports.createTeam = asyncHandler(async (req, res, next) => {
    const { name, description, memberIds, assignedSiteId } = req.body;

    // Validate memberIds if provided
    if (memberIds) {
        const invalidIds = memberIds.filter(id => !mongoose.Types.ObjectId.isValid(id));
        if (invalidIds.length > 0) {
            return next(new ErrorResponse(`Invalid member IDs: ${invalidIds.join(', ')}`, 400));
        }
    }

    // Create the team
    const team = await Team.create({
        name,
        description,
        memberIds: memberIds || [],
        assignedSiteId
    });

    // Update all members with the new team ID and assigned site
    if (team.memberIds && team.memberIds.length > 0) {
        await User.updateMany(
            { _id: { $in: team.memberIds } },
            { 
                teamId: team._id,
                ...(team.assignedSiteId && { assignedSite: team.assignedSiteId })
            }
        );
    }

    res.status(201).json({
        data: team,
    });
});

// exports.createTeam = asyncHandler(async (req, res, next) => {
//     const { name, description, memberIds, assignedSiteId } = req.body;

//     // Create the team
//     const team = await Team.create({
//         name,
//         description,
//         memberIds: memberIds || [],
//         assignedSiteId
//     });

//     // Update all members with the new team ID and assigned site
//     if (memberIds && memberIds.length > 0) {
//         await User.updateMany(
//             { _id: { $in: memberIds } },
//             { 
//                 teamId: team._id,
//                 ...(assignedSiteId && { assignedSite: assignedSiteId })
//             }
//         );
//     }

//     res.status(201).json({
//         data: team,
//     });
// });

// @desc    Update team
// @route   PUT /api/teams/:id
// @access  Private
// exports.updateTeam = asyncHandler(async (req, res, next) => {
//     let team = await Team.findById(req.params.id);
//     if (!team) return next(new ErrorResponse(`Team not found with id of ${req.params.id}`, 404));

//     const oldMemberIds = team.memberIds.map(id => id.toString());
//     const oldSiteIds = (team.assignedSiteIds || []).map(id => id.toString());
//     const newMemberIds = req.body.memberIds ? req.body.memberIds.map(id => id.toString()) : oldMemberIds;
//     const newSiteIds = req.body.assignedSiteIds ? req.body.assignedSiteIds.map(id => id.toString()) : oldSiteIds;

//     Object.assign(team, req.body);
//     await team.save();

//     const membersToAdd = newMemberIds.filter(id => !oldMemberIds.includes(id));
//     const membersToRemove = oldMemberIds.filter(id => !newMemberIds.includes(id));

//     if (membersToAdd.length > 0) {
//         await User.updateMany(
//             { _id: { $in: membersToAdd } },
//             { 
//                 teamId: team._id,
//                 assignedSites: newSiteIds 
//             }
//         );
//     }

//     if (membersToRemove.length > 0) {
//         await User.updateMany(
//             { _id: { $in: membersToRemove } },
//             { 
//                 $unset: { 
//                     teamId: 1,
//                     assignedSites: 1
//                 } 
//             }
//         );
//     }

//     const sitesChanged = oldSiteIds.length !== newSiteIds.length || oldSiteIds.some(id => !newSiteIds.includes(id));

//     if (sitesChanged) {
//         for (const oldSiteId of oldSiteIds) {
//             await Site.updateTeamInfo(oldSiteId);
//         }
//         for (const newSiteId of newSiteIds) {
//             await Site.updateTeamInfo(newSiteId);
//         }
//         if (team.memberIds.length > 0) {
//             await User.updateMany(
//                 { _id: { $in: team.memberIds } },
//                 { assignedSites: newSiteIds }
//             );
//         }
//     }

//     res.status(200).json({ data: team });
// });

exports.updateTeam = asyncHandler(async (req, res, next) => {
    let team = await Team.findById(req.params.id);
    if (!team) return next(new ErrorResponse(`Team not found with id of ${req.params.id}`, 404));

    const oldMemberIds = team.memberIds.map(id => id.toString());
    const oldSiteIds = (team.assignedSiteIds || []).map(id => id.toString());

    const newMemberIds = req.body.memberIds
        ? req.body.memberIds.map(id => id.toString())
        : oldMemberIds;

    let newSiteIds = [...oldSiteIds];

    if (req.body.assignedSiteIds) {
        const incomingSiteIds = req.body.assignedSiteIds.map(id => id.toString());
        incomingSiteIds.forEach(id => {
            if (!newSiteIds.includes(id)) {
                newSiteIds.push(id);
            }
        });
    }

    Object.assign(team, req.body, { assignedSiteIds: newSiteIds });
    await team.save();

    const membersToAdd = newMemberIds.filter(id => !oldMemberIds.includes(id));
    const membersToRemove = oldMemberIds.filter(id => !newMemberIds.includes(id));

    if (membersToAdd.length > 0) {
        await User.updateMany(
            { _id: { $in: membersToAdd } },
            {
                teamId: team._id,
                assignedSites: newSiteIds
            }
        );
    }

    if (membersToRemove.length > 0) {
        await User.updateMany(
            { _id: { $in: membersToRemove } },
            {
                $unset: {
                    teamId: 1,
                    assignedSites: 1
                }
            }
        );
    }

    const sitesChanged = oldSiteIds.length !== newSiteIds.length || oldSiteIds.some(id => !newSiteIds.includes(id));

    if (sitesChanged) {
        for (const oldSiteId of oldSiteIds) {
            await Site.updateTeamInfo(oldSiteId);
        }
        for (const newSiteId of newSiteIds) {
            await Site.updateTeamInfo(newSiteId);
        }
        if (team.memberIds.length > 0) {
            await User.updateMany(
                { _id: { $in: team.memberIds } },
                { assignedSites: newSiteIds }
            );
        }
    }

    res.status(200).json({ data: team });
});


// @desc    Delete team
// @route   DELETE /api/teams/:id
// @access  Private
// exports.deleteTeam = asyncHandler(async (req, res, next) => {
//     const team = await Team.findById(req.params.id);

//     if (!team) {
//         return next(
//             new ErrorResponse(`Team not found with id of ${req.params.id}`, 404)
//         );
//     }

//     // Remove team reference from all members
//     if (team.memberIds.length > 0) {
//         await User.updateMany(
//             { _id: { $in: team.memberIds } },
//             { 
//                 $unset: { 
//                     teamId: 1,
//                     assignedSite: 1
//                 } 
//             }
//         );
//     }

//     // Update site if team was assigned to one
//     if (team.assignedSiteId) {
//         await Site.updateTeamInfo(team.assignedSiteId);
//     }

//     await team.deleteOne();

//     res.status(200).json({
//         success: true,
//         data: {}
//     });
// });

exports.deleteTeam = asyncHandler(async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
        const team = await Team.findById(req.params.id).session(session);

        if (!team) {
            return next(
                new ErrorResponse(`Team not found with id of ${req.params.id}`, 404)
            );
        }

        if (team.memberIds.length > 0) {
            await User.updateMany(
                { _id: { $in: team.memberIds } },
                { 
                    $unset: { 
                        teamId: 1,
                        assignedSite: 1
                    } 
                },
                { session }
            );
        }

        if (team.assignedSiteId) {
            await Site.updateTeamInfo(team.assignedSiteId, session);
        }

        team.$session(session);
        await team.deleteOne();

        await session.commitTransaction();
        
        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        await session.abortTransaction();
        next(error);
    } finally {
        session.endSession();
    }
});

// @desc    Add member to team
// @route   PUT /api/teams/:id/add-member
// @access  Private
exports.addTeamMember = asyncHandler(async (req, res, next) => {
    const team = await Team.findById(req.params.id);
    if (!team) return next(new ErrorResponse(`Team not found with id of ${req.params.id}`, 404));

    const { userId } = req.body;
    if (!userId) return next(new ErrorResponse(`Please provide a user ID`, 400));

    // Check if user is already in team
    if (team.memberIds.includes(userId)) {
        return next(new ErrorResponse(`User is already a member of this team`, 400));
    }

    // Add user to team
    team.memberIds.push(userId);
    await team.save();

    // Update user with team info
    await User.findByIdAndUpdate(userId, {
        teamId: team._id,
        ...(team.assignedSiteId && { assignedSite: team.assignedSiteId })
    });

    res.status(200).json({ data: team });
});

// @desc    Remove member from team
// @route   PUT /api/teams/:id/remove-member
// @access  Private
exports.removeTeamMember = asyncHandler(async (req, res, next) => {
    const team = await Team.findById(req.params.id);
    if (!team) return next(new ErrorResponse(`Team not found with id of ${req.params.id}`, 404));

    const { userId } = req.body;
    if (!userId) return next(new ErrorResponse(`Please provide a user ID`, 400));

    // Check if user is in team
    if (!team.memberIds.includes(userId)) {
        return next(new ErrorResponse(`User is not a member of this team`, 400));
    }

    // Remove user from team
    team.memberIds = team.memberIds.filter(id => id.toString() !== userId.toString());
    await team.save();

    // Remove team info from user
    await User.findByIdAndUpdate(userId, {
        $unset: {
            teamId: 1,
            assignedSite: 1
        }
    });

    res.status(200).json({ data: team });
});