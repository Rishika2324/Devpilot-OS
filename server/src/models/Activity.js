import mongoose from 'mongoose';

export const ACTIVITY_ACTION = Object.freeze({
  PROJECT_CREATED: 'project_created',
  BUG_CREATED: 'bug_created',
  BUG_RESOLVED: 'bug_resolved',
  NOTE_CREATED: 'note_created',
});

const activitySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, enum: Object.values(ACTIVITY_ACTION), required: true },
    label: { type: String, required: true, trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

// Recent-activity feed and weekly-count queries both filter by owner, sort by recency.
activitySchema.index({ owner: 1, createdAt: -1 });

export const Activity = mongoose.model('Activity', activitySchema);
