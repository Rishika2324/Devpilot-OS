import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    body: { type: String, default: '', maxlength: 20000 }, // markdown
    category: { type: String, trim: true, default: 'General', maxlength: 60, index: true },
    tags: { type: [String], default: [], index: true },
    color: { type: String, default: '#ffffff' },
    pinned: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

// Keyword search across title + body.
noteSchema.index({ title: 'text', body: 'text' });
// Common list ordering: pinned first, then most recent.
noteSchema.index({ owner: 1, pinned: -1, updatedAt: -1 });

export const Note = mongoose.model('Note', noteSchema);
