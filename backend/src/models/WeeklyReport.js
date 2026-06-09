import mongoose from 'mongoose';

const siteSummarySchema = new mongoose.Schema(
  {
    domain: String,
    category: String,
    productivityType: {
      type: String,
      enum: ['productive', 'unproductive', 'neutral']
    },
    totalSeconds: Number,
    usagePercentage: Number
  },
  { _id: false }
);

const weeklyReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    weekStart: {
      type: Date,
      required: true
    },
    weekEnd: {
      type: Date,
      required: true
    },
    totalProductiveSeconds: {
      type: Number,
      default: 0
    },
    totalUnproductiveSeconds: {
      type: Number,
      default: 0
    },
    totalNeutralSeconds: {
      type: Number,
      default: 0
    },
    productivityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    topProductiveSites: {
      type: [siteSummarySchema],
      default: []
    },
    topDistractingSites: {
      type: [siteSummarySchema],
      default: []
    },
    recommendations: {
      type: [String],
      default: []
    },
    generatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

weeklyReportSchema.index({ user: 1, weekStart: 1 }, { unique: true });

export const WeeklyReport = mongoose.model('WeeklyReport', weeklyReportSchema);
