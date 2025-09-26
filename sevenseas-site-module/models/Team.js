const mongoose = require('mongoose');

const TeamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a team name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  memberIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  assignedSiteIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Site',
  }],
  isComplete: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

TeamSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

TeamSchema.post('save', async function(doc) {
  if (doc.assignedSiteId) {
    await mongoose.model('Site').updateTeamInfo(doc.assignedSiteId);
    
    await mongoose.model('User').updateMany(
      { _id: { $in: doc.memberIds } },
      { 
        $set: { 
          assignedSite: doc.assignedSiteId.toString(),
          teamId: doc._id 
        } 
      }
    );
  }
});

// TeamSchema.pre('deleteOne', { document: false, query: true }, async function() {
//   const session = this.getOptions().session;

//   const doc = await this.model.findOne(this.getFilter()).session(session);

//   if (doc && doc.assignedSiteId) {
//     await mongoose.model('Site').updateMany(
//       { teamId: doc._id },
//       { $unset: { teamId: 1, teamName: 1, manager: 1 } },
//       { session } 
//     );
//   }

//   console.log(doc._id)

//   await mongoose.model('User').updateMany(
//     { teamId: doc._id },
//     { $unset: { assignedSite: 1, teamId: 1 } },
//     { session } 
//   );
// });


TeamSchema.pre('deleteOne', { document: false, query: true }, async function () {
  const session = this.getOptions().session;
  const doc = await this.model.findOne(this.getFilter()).session(session);
  if (!doc) return;

  const assignedSiteIds = (doc.assignedSiteIds || []).map(id => id.toString());

  if (assignedSiteIds.length > 0) {
    await mongoose.model('Site').updateMany(
      { _id: { $in: assignedSiteIds } },
      { $unset: { teamId: 1, teamName: 1, manager: 1 } },
      { session }
    );
  }

  await mongoose.model('User').updateMany(
    { teamId: doc._id },
    { $unset: { assignedSite: 1, teamId: 1 } },
    { session }
  );
});


TeamSchema.methods.addMember = async function(userId) {
  if (!this.memberIds.includes(userId)) {
    this.memberIds.push(userId);
    await this.save();

    await mongoose.model('User').findByIdAndUpdate(userId, {
      teamId: this._id,
      ...(this.assignedSiteId && { assignedSite: this.assignedSiteId.toString() })
    });
  }
};

TeamSchema.methods.removeMember = async function(userId) {
  this.memberIds = this.memberIds.filter(id => id.toString() !== userId.toString());
  await this.save();
  
  await mongoose.model('User').findByIdAndUpdate(userId, {
    $unset: {
      teamId: 1,
      assignedSite: 1
    }
  });
};

module.exports = mongoose.model('Team', TeamSchema);