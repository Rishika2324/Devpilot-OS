import mongoose from 'mongoose';

/**
 * Atomic named counters (e.g. sequential bug numbers).
 * `getNextSequence('bug')` returns 1, 2, 3, … safely under concurrency.
 */
const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model('Counter', counterSchema);

export async function getNextSequence(name) {
  const doc = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}

export default Counter;
