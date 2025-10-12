const Deed = require('../models/Deed');
const cron = require('node-cron');

// Daily cron job to update deed statuses
cron.schedule('0 0 * * *', async () => { 
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0); 

    const deeds = await Deed.find({ status: 'Started' });

    for (const deed of deeds) {
      const stageDate = deed.dates.find(d => d.stage === deed.stage)?.date;

      if (stageDate) {
        const deedDate = new Date(stageDate);
        deedDate.setHours(0, 0, 0, 0);
        
        if (deedDate.getTime() === today.getTime()) {
          deed.status = 'Processing';
          await deed.save();
        }
      }
    }
  } catch (error) {
    console.error('Cron job error:', error);
  }
});

// Create new deed
const createDeed = async (req, res) => {
  try {
    const deedData = {
      ...req.body,
      createdBy: req.body.createdBy
    };

    const existingDeedCheck = await Deed.find({
      agreementId: req.body.agreementId,
      createdBy: req.body.createdBy
    });

    if (existingDeedCheck && existingDeedCheck.length > 0) {
      return res.status(400).json({ success: false, message: "Already Exist." });
    }

    const deed = await Deed.create(deedData);
    return res.status(201).json({ success: true, data: deed });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


// Get all deeds with filtering
// const getDeeds = async (req, res) => {
//   try {
//     const { agreementId, stage, status, assignedTo, sort = '-createdAt' } = req.query;

//     const query = {};
//     if (agreementId) query.agreementId = agreementId;
//     if (stage) query.stage = stage;
//     if (status) query.status = status;
//     if (assignedTo) query.assignedTo = assignedTo;

//     const deeds = await Deed.find(query)
//       .sort(sort)
//       .populate('agreementId')
//       .populate('createdBy')
//       .populate('assignedTo');
    
//     res.status(200).json({
//       success: true,
//       count: deeds.length,
//       data: deeds
//     });
//   } catch (error) {
//     res.status(500).json({ success: false, message: error.message });
//   }
// };

// Add pagination to getDeeds
const getDeeds = async (req, res) => {
  try {
    const { 
      agreementId, 
      stage, 
      status, 
      createdBy, 
      sort = '-createdAt',
      page = 1,
      limit = 10
    } = req.query;

    const pageInt = parseInt(page);
    const limitInt = parseInt(limit);
    const skip = (pageInt - 1) * limitInt;

    const query = {};
    if (agreementId) query.agreementId = agreementId;
    if (stage) query.stage = stage;
    if (status) query.status = status;
    if (createdBy) query.createdBy = createdBy;

    const total = await Deed.countDocuments(query);
    
    const deeds = await Deed.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limitInt)
    
  
let data = deeds
    
    res.status(200).json({
      success: true,
      count: deeds.length,
      total,
      totalPages: Math.ceil(total / limitInt),
      currentPage: pageInt,
      data 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get deed by agreement ID
const getDeedByAgreementId = async (req, res) => {
  try {
    const deed = await Deed.findOne({ agreementId: req.params.id })
      .populate('agreementId')
      .populate('createdBy')

    if (!deed) {
      return res.status(404).json({ success: false, message: 'Deed not found' });
    }
    res.status(200).json({ success: true, data: deed });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single deed
const getDeed = async (req, res) => {
  try {
    const deed = await Deed.findById(req.params.id)
      .populate('agreementId')
      .populate('createdBy')
      
    if (!deed) {
      return res.status(404).json({ success: false, message: 'Deed not found' });
    }
    res.status(200).json({ success: true, data: deed });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update deed
// const updateDeed = async (req, res) => {
//   try {
//     const deed = await Deed.findById(req.params.id);

//     if (!deed) {
//       return res.status(404).json({ success: false, message: 'Deed not found' });
//     }

//     if (req.body.stage && req.body.stage !== deed.stage) {
//       deed.stage = req.body.stage;
//       deed.status = 'Pending';
//     }

//     if (req.body.status) {
//       const actionableStages = [
//         'Sign Process', 
//         'Land Registry Submission', 
//         'Customer Handover Process'
//       ];

//       if (req.body.status === 'Started') {
//         if (!actionableStages.includes(deed.stage)) {
//           return res.status(400).json({
//             success: false,
//             message: 'Cannot start deed in current stage'
//           });
//         }

//         if (!req.body.dates[0].date) {
//           return res.status(400).json({
//             success: false,
//             message: 'Date is required when starting a deed'
//           });
//         }

//         const dateIndex = deed.dates.findIndex(d => d.stage === deed.stage);
//         if (dateIndex > -1) {
//           deed.dates[dateIndex].date = req.body.date;
//         } else {
//           deed.dates.push({
//             stage: deed.stage,
//             date: req.body.date
//           });
//         }
//       }
      
//       deed.status = req.body.status;
//     }

//     if (req.body.createdBy) deed.createdBy = req.body.createdBy;
//     if (req.body.notes) deed.notes = req.body.notes;

//     console.log("updated deed: ", deed)

//     const updatedDeed = await deed.save();
//     res.status(200).json({ success: true, data: updatedDeed });
//   } catch (error) {
//     console.log(error.message)
//     res.status(400).json({ success: false, message: error.message });
//   }
// };

const updateDeed = async (req, res) => {
  try {
    const deed = await Deed.findById(req.params.id);

    if (!deed) {
      return res.status(404).json({ success: false, message: 'Deed not found' });
    }

    // Stage update
    if (req.body.stage && req.body.stage !== deed.stage) {
      deed.stage = req.body.stage;
      deed.status = 'Pending';
    }

    if (req.body.status) {
      const actionableStages = [
        'Sign Process',
        'Land Registry Submission',
        'Customer Handover Process'
      ];

      if (req.body.status === 'Started') {
        if (!actionableStages.includes(deed.stage)) {
          return res.status(400).json({
            success: false,
            message: 'Cannot start deed in current stage'
          });
        }

        if (!Array.isArray(req.body.dates) || req.body.dates.length === 0) {
          return res.status(400).json({
            success: false,
            message: 'Dates array is required when starting a deed'
          });
        }

        for (const { stage, date } of req.body.dates) {
          if (!stage || !date) continue;

          const existingIndex = deed.dates.findIndex(d => d.stage === stage);

          if (existingIndex > -1) {
            // Only update if the date is missing or null
            if (!deed.dates[existingIndex].date) {
              deed.dates[existingIndex].date = date;
            }
          } else {
            // Add new stage-date entry
            deed.dates.push({ stage, date });
          }
        }
      }

      deed.status = req.body.status;
    }

    // Handle date updates (even without status change)
    if (Array.isArray(req.body.dates) && req.body.dates.length > 0) {
      for (const { stage, date } of req.body.dates) {
        if (!stage || !date) continue;

        const existingIndex = deed.dates.findIndex(d => d.stage === stage);

        if (existingIndex > -1) {
          // Update existing date
          deed.dates[existingIndex].date = date;
        } else {
          // Add new stage-date entry
          deed.dates.push({ stage, date });
        }
      }
    }

    // Optional fields
    if (req.body.createdBy) deed.createdBy = req.body.createdBy;
    if (req.body.notes) deed.notes = req.body.notes;

    console.log("Updated deed: ", deed);

    const updatedDeed = await deed.save();
    res.status(200).json({ success: true, data: updatedDeed });

  } catch (error) {
    console.error("Error updating deed:", error.message);
    res.status(400).json({ success: false, message: error.message });
  }
};


module.exports = {
  createDeed,
  getDeeds,
  getDeed,
  updateDeed,
  getDeedByAgreementId
};