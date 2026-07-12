import { Note } from '../models/Note.js';
import { ApiError } from '../utils/ApiError.js';
import { ACTIVITY_ACTION } from '../models/Activity.js';
import * as activityService from './activity.service.js';

export async function listNotes(ownerId, query = {}) {
  const { category, tag, search } = query;
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 50));

  const filter = { owner: ownerId };
  if (category) filter.category = category;
  if (tag) filter.tags = tag;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { body: { $regex: search, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    Note.find(filter)
      .sort({ pinned: -1, updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Note.countDocuments(filter),
  ]);

  return { items, total, page, limit, pages: Math.ceil(total / limit) };
}

export async function getNote(ownerId, id) {
  const note = await Note.findOne({ _id: id, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  return note;
}

export async function createNote(ownerId, payload) {
  const note = await Note.create({ ...payload, owner: ownerId });
  activityService.log(ownerId, ACTIVITY_ACTION.NOTE_CREATED, note.title);
  return note;
}

export async function updateNote(ownerId, id, payload) {
  const note = await Note.findOne({ _id: id, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  Object.assign(note, payload);
  await note.save();
  return note;
}

export async function deleteNote(ownerId, id) {
  const note = await Note.findOneAndDelete({ _id: id, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  return { deleted: true };
}

export async function togglePin(ownerId, id) {
  const note = await Note.findOne({ _id: id, owner: ownerId });
  if (!note) throw ApiError.notFound('Note not found');
  note.pinned = !note.pinned;
  await note.save();
  return note;
}
