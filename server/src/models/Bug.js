import mongoose from 'mongoose';

export const BUG_STATUS = Object.freeze({
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
  REOPENED: 'reopened',
});

export const BUG_SEVERITY = Object.freeze({
  MINOR: 'minor',
  MAJOR: 'major',
  CRITICAL: 'critical',
  BLOCKER: 'blocker',
});

export const BUG_PRIORITY = Object.freeze({
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
});

const commentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true, maxlength: 4000 },
  },
  { timestamps: true }
);

const attachmentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true }, // served from /uploads
    size: { type: Number, default: 0 },
    mimetype: { type: String, default: '' },
  },
  { timestamps: true }
);

const bugSchema = new mongoose.Schema(
  {
    // Human-readable sequential key per install, e.g. DP-1, DP-2 …
    ref: { type: String, unique: true, index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    description: { type: String, trim: true, maxlength: 8000, default: '' },
    stepsToReproduce: { type: String, trim: true, maxlength: 4000, default: '' },

    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null, index: true },

    status: { type: String, enum: Object.values(BUG_STATUS), default: BUG_STATUS.OPEN, index: true },
    severity: { type: String, enum: Object.values(BUG_SEVERITY), default: BUG_SEVERITY.MAJOR, index: true },
    priority: { type: String, enum: Object.values(BUG_PRIORITY), default: BUG_PRIORITY.MEDIUM, index: true },

    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },

    labels: { type: [String], default: [] },
    environment: { type: String, trim: true, default: '' },

    comments: { type: [commentSchema], default: [] },
    attachments: { type: [attachmentSchema], default: [] },

    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

// Text index powers keyword search across title/description.
bugSchema.index({ title: 'text', description: 'text' });

export const Bug = mongoose.model('Bug', bugSchema);
