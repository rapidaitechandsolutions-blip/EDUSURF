import mongoose from 'mongoose';

const webPageSchema = new mongoose.Schema({
  url: String,
  title: String,
  content: String,
  metadata: {
    description: String,
    keywords: [String],
    author: String
  },
  screenshot: String, // base64 or URL
  visitedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const browserLogSchema = new mongoose.Schema({
  action: String, // 'navigate', 'scroll', 'click', 'extract', 'wait'
  message: String,
  timestamp: {
    type: Date,
    default: Date.now
  },
  metadata: mongoose.Schema.Types.Mixed
}, { _id: true });

const entrySchema = new mongoose.Schema({
  prompt: {
    type: String,
    required: true
  },
  ai_response: {
    summary: String,
    insights: [String],
    keyFindings: [String],
    references: [String],
    rawResponse: String
  },
  web_pages: [webPageSchema],
  browser_logs: [browserLogSchema],
  screenshots: [String], // Array of base64 screenshots
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const notebookSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  entries: [entrySchema],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
notebookSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('Notebook', notebookSchema);

