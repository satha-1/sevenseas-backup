const mongoose = require('mongoose');

const SiteSchema = new mongoose.Schema({
  name: {
    type: String,
    // required: [true, 'Please add a name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  address: {
    type: String,
    // required: [true, 'Please add an address'],
    maxlength: [255, 'Address cannot be more than 255 characters']
  },
  description: {
    type: String,
    // required: [true, 'Please add a description'],
    maxlength: [10000, 'Description cannot be more than 1000 characters']
  },
  city: {
    type: String,
    // required: [true, 'Please add a city'],
    maxlength: [100, 'City cannot be more than 100 characters']
  },
  deedDate: {
    type: Date,
    // required: [true, 'Please add the deed date']
  },
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    // required: [true, 'Please add a team ID']
  },
  teamName: {
    type: String,
    // required: [true, 'Please add the team name'],
    maxlength: [100, 'Team name cannot be more than 100 characters']
  },
  deedNumber: {
    type: String,
    // required: [true, 'Please add the deed number'],
    maxlength: [50, 'Deed number cannot be more than 50 characters']
  },
  lawyerName: {
    type: String,
    // required: [true, 'Please add the lawyer name'],
    maxlength: [100, 'Lawyer name cannot be more than 100 characters']
  },
  planNumber: {
    type: String,
    // required: [true, 'Please add the plan number'],
    maxlength: [100, 'Plan number cannot be more than 100 characters']
  },
  planDate: {
    type: Date,
    // required: [true, 'Please add the plan date']
  },
  surveyorName: {
    type: String,
    default: null,
    maxlength: [100, 'Surveyor name cannot be more than 100 characters']
  },
  size: {
    type: Number,
    // required: [true, 'Please add the site size'],
    min: [0, 'Size must be a positive number']
  },
  priceRange: {
    min: {
      type: Number,
      // required: true,
      min: [0, 'Minimum price must be positive']
    },
    max: {
      type: Number,
      // required: true,
      validate: {
        validator: function(v) {
          return v >= this.priceRange.min;
        },
        message: 'Max price must be greater than or equal to min price'
      }
    }
  },
  imageUrl: {
    type: String,
    default: null
  },
  totalLots: {
    type: Number,
    default: 0,
  },
  availableLots: {
    type: Number,
    default: function() {
      return this.totalLots;
    },
    min: [0, 'Available lots cannot be negative']
  },
  reservedLots: {
    type: Number,
    default: 0,
    min: [0, 'Reserved lots cannot be negative']
  },
  amenities: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance'],
    default: 'active'
  },
  manager: {
    type: String,
    default: 'N/A',
    maxlength: [100, 'Manager name cannot be more than 100 characters']
  },
  landExtent: {
    type: Number,
  },
  nonSaleable: {
    type: Number,
  },
  totalLandPurchasingValue: {
    type: Number,
  },
  ownership: {
    type: Number,
  },
  developmentCost: [
    {
      category: {
        type: String,
      },
      type: {
        type: String,
        // required: true
      },
      amount: {
        type: Number,
        // required: true
      }
    }
  ],
  avgSalePricePerPerch: {
    type: Number,
  },
  discountPercentage: {
    type: Number,
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

SiteSchema.virtual('lots', {
  ref: 'Lot',
  localField: '_id',
  foreignField: 'siteId',
  justOne: false
});

// Update timestamps and lot counts before saving
SiteSchema.pre('save', async function(next) {
  this.updatedAt = Date.now();
  
  if (this.isModified('totalLots')) {
    const reservedCount = await mongoose.model('Lot').countDocuments({
      siteId: this._id,
      status: 'Reserved'
    });
    
    this.availableLots = this.totalLots - reservedCount;
    this.reservedLots = reservedCount;
  }
  
  next();
});

// Static method to update lot counts
SiteSchema.statics.updateLotCounts = async function(siteId) {
  const counts = await mongoose.model('Lot').aggregate([
    { $match: { siteId: new mongoose.Types.ObjectId(siteId) } },
    { $group: { 
      _id: '$status',
      count: { $sum: 1 }
    }}
  ]);
  
  const statusCounts = counts.reduce((acc, curr) => {
    acc[curr._id] = curr.count;
    return acc;
  }, {});
  
  const available = statusCounts['Available'] || 0;
  const reserved = statusCounts['Reserved'] || 0;
  const total = available + reserved + (statusCounts['Sold'] || 0);
  
  return this.findByIdAndUpdate(siteId, {
    availableLots: available,
    reservedLots: reserved,
    totalLots: total
  }, { new: true });
};

// Static method to update team info
SiteSchema.statics.updateTeamInfo = async function(siteId) {
  const site = await this.findById(siteId).populate('teamId');
  if (!site || !site.teamId) return null;

  const team = await mongoose.model('Team').findById(site.teamId)
    .populate({
      path: 'memberIds',
      match: { role: 'assistant_sales_manager' },
      select: 'name'
    });
  
  const manager = team.memberIds.length > 0 ? team.memberIds[0].name : 'N/A';
  
  return this.findByIdAndUpdate(siteId, {
    teamName: team.name,
    manager: manager
  }, { new: true });
};

module.exports = mongoose.model('Site', SiteSchema);
