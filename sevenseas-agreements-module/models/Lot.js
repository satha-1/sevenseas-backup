const mongoose = require('mongoose');
const ErrorResponse = require('../utils/errorResponse');

const LotSchema = new mongoose.Schema({
  siteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Site',
    required: [true, 'Please add a site ID'],
  },
  lotNumber: {
    type: String,
    required: [true, 'Please add a lot number'],
    trim: true,
    maxlength: [50, 'Lot number cannot be more than 50 characters']
  },
  size: {
    type: Number,
    required: [true, 'Please add the lot size'],
    min: [0, 'Size must be a positive number']
  },
  listingPrice: {
    type: Number,
    required: [true, 'Please add a listing price'],
    min: [0, 'Price must be a positive number']
  },
  pricePerPerch: {
    type: Number,
  },
  status: {
    type: String,
    enum: ['Available', 'Sold', 'Reserved'],
    default: 'Available'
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

// Update the updatedAt field before saving
// LotSchema.pre('save', function(next) {
//   this.updatedAt = Date.now();
//   next();
// });

// Auto-calculate pricePerPerch & update updatedAt before save
LotSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  this.pricePerPerch = this.listingPrice / this.size;

  next();
});

// Ensure pricePerPerch updates also on findOneAndUpdate
LotSchema.pre('findOneAndUpdate', function(next) {
  const update = this.getUpdate();

  if (update.listingPrice !== undefined || update.size !== undefined) {
    const listingPrice = update.listingPrice ?? this._update.$set?.listingPrice;
    const size = update.size ?? this._update.$set?.size;

    if (listingPrice !== undefined && size !== undefined && size > 0) {
      update.pricePerPerch = listingPrice / size;
    }
    update.updatedAt = Date.now();
    this.setUpdate(update);
  }

  next();
});

// Update available lots count in Site when lot status changes
LotSchema.post('save', async function(doc) {
  const Site = mongoose.model('Site');
  const site = await Site.findById(doc.siteId);
  
  if (site) {
    const availableLots = await this.model('Lot').countDocuments({
      siteId: doc.siteId,
      status: 'Available'
    });
    
    site.availableLots = availableLots;
    await site.save();
  }
});

module.exports = mongoose.model('Lot', LotSchema);