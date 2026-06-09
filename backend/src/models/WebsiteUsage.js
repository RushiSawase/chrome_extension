import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      trim: true
    },
    startedAt: {
      type: Date,
      required: true
    },
    endedAt: {
      type: Date,
      required: true
    },
    duration: {
      type: Number,
      required: true,
      min: 1
    },
    url: {
      type: String,
      trim: true,
      maxlength: 2048
    },
    title: {
      type: String,
      trim: true,
      maxlength: 300
    },
    source: {
      type: String,
      enum: ['extension', 'manual', 'import'],
      default: 'extension'
    }
  },
  {
    _id: false
  }
);

const websiteUsageSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    domain: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 180
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      default: 'Uncategorized'
    },
    productivityType: {
      type: String,
      enum: ['productive', 'unproductive', 'neutral'],
      required: true,
      default: 'neutral'
    },
    totalTimeSpent: {
      type: Number,
      default: 0,
      min: 0
    },
    date: {
      type: Date,
      required: true,
      index: true
    },
    sessions: {
      type: [sessionSchema],
      default: []
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

websiteUsageSchema.index({ user: 1, date: -1 });
websiteUsageSchema.index({ user: 1, domain: 1, date: 1 }, { unique: true });
websiteUsageSchema.index({ user: 1, productivityType: 1, date: -1 });

export const WebsiteUsage = mongoose.model('WebsiteUsage', websiteUsageSchema);
