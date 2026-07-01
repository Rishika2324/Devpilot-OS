import mongoose from 'mongoose';
import { PRIORITY } from './Project.js';

// Kanban columns. `order` is used for stable positioning within a column.
export const TASK_STATUS = Object.freeze({
  BACKLOG: 'backlog',
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  DONE: 'done',
});

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: 200,
    },
    description: { type: String, trim: true, maxlength: 4000, default: '' },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.BACKLOG,
      index: true,
    },
    priority: {
      type: String,
      enum: Object.values(PRIORITY),
      default: PRIORITY.MEDIUM,
    },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    labels: { type: [String], default: [] },
    // Position within its status column (lower = higher on the board).
    order: { type: Number, default: 0 },
    dueDate: { type: Date },
  },
  { timestamps: true }
);

// Efficiently fetch a project's board, ordered per column.
taskSchema.index({ project: 1, status: 1, order: 1 });

export const Task = mongoose.model('Task', taskSchema);
