import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { bugApi } from '../services/bugService.js';
import Spinner from '../components/Spinner.jsx';
import { SeverityBadge, BugStatusBadge, PriorityBadge } from '../components/Badge.jsx';

const STATUSES = ['open', 'in_progress', 'resolved', 'closed', 'reopened'];
const SEVERITIES = ['minor', 'major', 'critical', 'blocker'];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

const timeAgo = (d) => new Date(d).toLocaleString();

export default function BugDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bug, setBug] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setBug(await bugApi.get(id));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const patch = async (field, value) => {
    setSaving(true);
    try {
      setBug(await bugApi.update(id, { [field]: value }));
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const postComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      setBug(await bugApi.addComment(id, comment));
      setComment('');
    } catch (e2) {
      setError(e2.message);
    }
  };

  const onDelete = async () => {
    if (!confirm(`Delete ${bug.ref}? This cannot be undone.`)) return;
    await bugApi.remove(id);
    navigate('/bugs');
  };

  if (loading) return <Spinner label="Loading bug…" />;
  if (!bug) return <div className="card text-center text-rose-500">{error || 'Bug not found'}</div>;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to="/bugs" className="inline-flex text-sm text-slate-400 hover:text-brand-600">← All bugs</Link>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card">
            <div className="mb-2 flex items-center gap-2">
              <span className="font-mono font-semibold text-brand-600">{bug.ref}</span>
              <BugStatusBadge status={bug.status} />
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">{bug.title}</h1>
            <p className="mt-1 text-xs text-slate-400">
              Reported by {bug.reporter?.name} · {timeAgo(bug.createdAt)}
            </p>
            {bug.description && (
              <div className="mt-4">
                <h3 className="mb-1 text-xs font-semibold uppercase text-slate-400">Description</h3>
                <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{bug.description}</p>
              </div>
            )}
            {bug.stepsToReproduce && (
              <div className="mt-4">
                <h3 className="mb-1 text-xs font-semibold uppercase text-slate-400">Steps to reproduce</h3>
                <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{bug.stepsToReproduce}</p>
              </div>
            )}
          </div>

          {/* Attachments */}
          {bug.attachments?.length > 0 && (
            <div className="card">
              <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Attachments ({bug.attachments.length})
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {bug.attachments.map((a) => (
                  <a key={a.url} href={a.url} target="_blank" rel="noreferrer"
                    className="group overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700">
                    {a.mimetype?.startsWith('image/') ? (
                      <img src={a.url} alt={a.originalName} className="h-28 w-full object-cover transition group-hover:scale-105" />
                    ) : (
                      <div className="grid h-28 place-items-center bg-slate-50 text-3xl dark:bg-slate-800">📄</div>
                    )}
                    <p className="truncate px-2 py-1 text-xs text-slate-500">{a.originalName}</p>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="card">
            <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              Comments ({bug.comments?.length || 0})
            </h3>
            <div className="space-y-3">
              {bug.comments?.map((c) => (
                <div key={c._id} className="flex gap-3">
                  <div className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-semibold text-white">
                    {c.author?.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-400">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">{c.author?.name}</span> · {timeAgo(c.createdAt)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">{c.body}</p>
                  </div>
                </div>
              ))}
              {(!bug.comments || bug.comments.length === 0) && (
                <p className="text-sm text-slate-400">No comments yet.</p>
              )}
            </div>
            <form onSubmit={postComment} className="mt-4 flex gap-2">
              <input className="input flex-1" placeholder="Add a comment…" value={comment} onChange={(e) => setComment(e.target.value)} />
              <button className="btn-primary" disabled={!comment.trim()}>Post</button>
            </form>
          </div>
        </div>

        {/* Sidebar — editable properties */}
        <div className="space-y-4">
          <div className="card space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Properties {saving && <span className="text-xs text-slate-400">saving…</span>}
            </h3>
            <div>
              <label className="label">Status</label>
              <select className="input" value={bug.status} onChange={(e) => patch('status', e.target.value)}>
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Severity</label>
              <select className="input" value={bug.severity} onChange={(e) => patch('severity', e.target.value)}>
                {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={bug.priority} onChange={(e) => patch('priority', e.target.value)}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            {bug.environment && (
              <div>
                <p className="label">Environment</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{bug.environment}</p>
              </div>
            )}
            {bug.labels?.length > 0 && (
              <div>
                <p className="label">Labels</p>
                <div className="flex flex-wrap gap-1">
                  {bug.labels.map((l) => (
                    <span key={l} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500 dark:bg-slate-800">{l}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button className="btn-ghost w-full border border-rose-200 text-rose-500 hover:bg-rose-50 dark:border-rose-900/50" onClick={onDelete}>
            Delete bug
          </button>
        </div>
      </div>
    </div>
  );
}
