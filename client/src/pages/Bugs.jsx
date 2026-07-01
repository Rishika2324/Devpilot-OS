import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { bugApi } from '../services/bugService.js';
import Modal from '../components/Modal.jsx';
import Spinner from '../components/Spinner.jsx';
import { SeverityBadge, BugStatusBadge, PriorityBadge } from '../components/Badge.jsx';

const STATUSES = ['open', 'in_progress', 'resolved', 'closed', 'reopened'];
const SEVERITIES = ['minor', 'major', 'critical', 'blocker'];

function StatChip({ label, value, tone = 'slate' }) {
  const tones = {
    slate: 'text-slate-600 dark:text-slate-300',
    rose: 'text-rose-600',
    amber: 'text-amber-600',
    emerald: 'text-emerald-600',
  };
  return (
    <div className="card flex-1 py-3 text-center">
      <p className={`text-2xl font-bold ${tones[tone]}`}>{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
    </div>
  );
}

export default function Bugs() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', severity: '', search: '', page: 1 });
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { severity: 'major', priority: 'medium' },
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, s] = await Promise.all([
        bugApi.list({ ...filters, limit: 10 }),
        bugApi.stats(),
      ]);
      setData(list);
      setStats(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const onCreate = async (values) => {
    setError('');
    try {
      await bugApi.create(values, files);
      reset({ severity: 'major', priority: 'medium' });
      setFiles([]);
      setOpen(false);
      setFilters((f) => ({ ...f, page: 1 }));
    } catch (e) {
      setError(e.message || 'Could not create bug');
    }
  };

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: 1 }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Bug Tracker</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Report, triage and resolve issues with filters & search.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>+ Report Bug</button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="flex flex-wrap gap-4">
          <StatChip label="Total" value={stats.total} />
          <StatChip label="Open" value={stats.open} tone="rose" />
          <StatChip label="In Progress" value={stats.byStatus.in_progress || 0} tone="amber" />
          <StatChip label="Resolved" value={stats.byStatus.resolved || 0} tone="emerald" />
        </div>
      )}

      {/* Filters */}
      <div className="card flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="label">Search</label>
          <input className="input" placeholder="Search by title, description or ref (DP-1)…"
            value={filters.search} onChange={(e) => setFilter('search', e.target.value)} />
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input w-40" value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Severity</label>
          <select className="input w-40" value={filters.severity} onChange={(e) => setFilter('severity', e.target.value)}>
            <option value="">All severities</option>
            {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        {(filters.status || filters.severity || filters.search) && (
          <button className="btn-ghost border border-slate-200 dark:border-slate-700"
            onClick={() => setFilters({ status: '', severity: '', search: '', page: 1 })}>Clear</button>
        )}
      </div>

      {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-900/30">{error}</div>}

      {/* List */}
      {loading ? (
        <Spinner label="Loading bugs…" />
      ) : data.items.length === 0 ? (
        <div className="card grid place-items-center py-16 text-center">
          <div className="mb-3 text-4xl">🐛</div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">No bugs found</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Try clearing filters or report a new bug.</p>
        </div>
      ) : (
        <div className="card overflow-hidden !p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-400 dark:border-slate-800 dark:bg-slate-900/50">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Assignee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.items.map((b) => (
                <motion.tr key={b._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3">
                    <Link to={`/bugs/${b._id}`} className="font-mono font-semibold text-brand-600 hover:underline">{b.ref}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/bugs/${b._id}`} className="font-medium text-slate-800 hover:text-brand-600 dark:text-slate-100">
                      {b.title}
                    </Link>
                    {b.attachments?.length > 0 && <span className="ml-2 text-xs text-slate-400">📎{b.attachments.length}</span>}
                    {b.comments?.length > 0 && <span className="ml-1 text-xs text-slate-400">💬{b.comments.length}</span>}
                  </td>
                  <td className="px-4 py-3"><BugStatusBadge status={b.status} /></td>
                  <td className="px-4 py-3"><SeverityBadge severity={b.severity} /></td>
                  <td className="px-4 py-3"><PriorityBadge priority={b.priority} /></td>
                  <td className="px-4 py-3 text-slate-500">{b.assignee?.name || '—'}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {/* Pagination */}
          {data.pages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm dark:border-slate-800">
              <span className="text-slate-400">Page {data.page} of {data.pages} · {data.total} bugs</span>
              <div className="flex gap-2">
                <button className="btn-ghost border border-slate-200 !py-1 disabled:opacity-40 dark:border-slate-700"
                  disabled={data.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Prev</button>
                <button className="btn-ghost border border-slate-200 !py-1 disabled:opacity-40 dark:border-slate-700"
                  disabled={data.page >= data.pages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create modal */}
      <Modal open={open} onClose={() => setOpen(false)} title="Report a Bug" maxWidth="max-w-xl">
        <form onSubmit={handleSubmit(onCreate)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="Short summary of the bug"
              {...register('title', { required: 'Title is required', minLength: { value: 3, message: 'Too short' } })} />
            {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} placeholder="What happened?" {...register('description')} />
          </div>
          <div>
            <label className="label">Steps to reproduce</label>
            <textarea className="input" rows={2} placeholder="1. … 2. … 3. …" {...register('stepsToReproduce')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Severity</label>
              <select className="input" {...register('severity')}>
                {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" {...register('priority')}>
                {['low', 'medium', 'high', 'urgent'].map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Environment</label>
            <input className="input" placeholder="e.g. Chrome 120, Windows 11" {...register('environment')} />
          </div>
          <div>
            <label className="label">Attachments (screenshots, up to 5)</label>
            <input type="file" multiple accept="image/*,application/pdf,text/plain"
              onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 5))}
              className="block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-600 dark:file:bg-brand-900/30 dark:file:text-brand-300" />
            {files.length > 0 && <p className="mt-1 text-xs text-slate-400">{files.length} file(s) selected</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Reporting…' : 'Report Bug'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
