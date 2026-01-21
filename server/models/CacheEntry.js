import mongoose from 'mongoose';

const CacheEntrySchema = new mongoose.Schema({
  inputHash: {
    type: String,
    required: true,
    unique: true,
    index: true, // Index for efficient lookups
  },
  inputJson: {
    type: String,
    required: true,
  },
  outputJson: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true, // Index for time-based queries or cleanup
  },
  lastAccessedAt: {
    type: Date,
    default: Date.now,
  },
  accessCount: {
    type: Number,
    default: 0,
  },
});

const CacheEntry = mongoose.model('CacheEntry', CacheEntrySchema);

export default CacheEntry;
