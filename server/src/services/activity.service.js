import { Activity } from '../models/Activity.js';

/** Fire-and-forget event log write. Never throws into the calling flow. */
export async function log(ownerId, action, label) {
  try {
    await Activity.create({ owner: ownerId, action, label });
  } catch {
    // Activity logging must never break the primary operation.
  }
}

export async function listRecent(ownerId, limit = 8) {
  return Activity.find({ owner: ownerId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
}

/** Daily counts for the last 7 days (including today), oldest first. */
export async function weeklyCounts(ownerId) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }

  const since = new Date(now);
  since.setDate(since.getDate() - 6);
  since.setHours(0, 0, 0, 0);

  const rows = await Activity.aggregate([
    { $match: { owner: ownerId, createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
  ]);
  const byDay = Object.fromEntries(rows.map((r) => [r._id, r.count]));

  return days.map((day) => ({ day, count: byDay[day] || 0 }));
}
