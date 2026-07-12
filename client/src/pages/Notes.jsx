import { useEffect, useState, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { noteApi } from '../services/noteService.js';
import Modal from '../components/Modal.jsx';
import Spinner from '../components/Spinner.jsx';

const COLORS = ['#ffffff', '#fde68a', '#bbf7d0', '#bfdbfe', '#fbcfe8', '#e9d5ff', '#fecaca'];

export default function Notes() {
  const [data, setData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', category: '', tag: '' });
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [color, setColor] = useState('#ffffff');
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { title: '', body: '', category: 'General', tags: '' } });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await noteApi.list(filters);
      setData(list);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const categories = useMemo(
    () => [...new Set(data.items.map((n) => n.category).filter(Boolean))],
    [data.items]
  );

  const setFilter = (k, v) => setFilters((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditing(null);
    setColor('#ffffff');
    reset({ title: '', body: '', category: 'General', tags: '' });
    setOpen(true);
  };

  const openEdit = (note) => {
    setEditing(note);
    setColor(note.color || '#ffffff');
    reset({
      title: note.title,
      body: note.body,
      category: note.category,
      tags: (note.tags || []).join(', '),
    });
    setOpen(true);
  };

  const onSubmit = async (values) => {
    setError('');
    try {
      const payload = { ...values, color };
      if (editing) {
        await noteApi.update(editing._id, payload);
      } else {
        await noteApi.create(payload);
      }
      setOpen(false);
      await load();
    } catch (e) {
      setError(e.message || 'Could not save note');
    }
  };

  const onDelete = async (id) => {
    if (!confirm('Delete this note?')) return;
    try {
      await noteApi.remove(id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const onTogglePin = async (id) => {
    try {
      await noteApi.togglePin(id);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Markdown notes with tags, categories &amp; search.
          </p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ New Note</button>
      </div>

      {/* Filters */}
      <div className="card flex flex-wrap items-end gap-3">
        <div className="min-w-[200px] flex-1">
          <label className="label">Search</label>
          <input
            className="input"
            placeholder="Search title or body…"
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
          />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input w-44" value={filters.category} onChange={(e) => setFilter('category', e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Tag</label>
          <input
            className="input w-40"
            placeholder="e.g. react"
            value={filters.tag}
            onChange={(e) => setFilter('tag', e.target.value)}
          />
        </div>
        {(filters.search || filters.category || filters.tag) && (
          <button
            className="btn-ghost border border-slate-200 dark:border-slate-700"
            onClick={() => setFilters({ search: '', category: '', tag: '' })}
          >
            Clear
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-900/30">{error}</div>
      )}

      {loading ? (
        <Spinner label="Loading notes…" />
      ) : data.items.length === 0 ? (
        <div className="card grid place-items-center py-16 text-center">
          <div className="mb-3 text-4xl">📝</div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">No notes found</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Try clearing filters or create a new note.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {data.items.map((n) => (
              <motion.div
                key={n._id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="card flex flex-col gap-2 !p-4"
                style={{ backgroundColor: n.color && n.color !== '#ffffff' ? n.color : undefined }}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => openEdit(n)}
                    className="text-left font-semibold text-slate-800 hover:text-brand-600 dark:text-slate-100"
                  >
                    {n.title}
                  </button>
                  <button
                    onClick={() => onTogglePin(n._id)}
                    aria-label="Toggle pin"
                    className={`shrink-0 text-lg ${n.pinned ? 'text-amber-500' : 'text-slate-300 hover:text-slate-400'}`}
                  >
                    📌
                  </button>
                </div>
                <p className="line-clamp-4 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
                  {n.body || <span className="italic text-slate-400">No content</span>}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {n.category}
                  </span>
                  {(n.tags || []).map((t) => (
                    <span key={t} className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
                      #{t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-black/5 pt-2 text-xs text-slate-400">
                  <span>{new Date(n.updatedAt).toLocaleDateString()}</span>
                  <div className="flex gap-2">
                    <button className="hover:text-brand-600" onClick={() => openEdit(n)}>Edit</button>
                    <button className="hover:text-rose-600" onClick={() => onDelete(n._id)}>Delete</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create / Edit modal */}
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Note' : 'New Note'} maxWidth="max-w-xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              className="input"
              placeholder="Note title"
              {...register('title', { required: 'Title is required' })}
            />
            {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Body (markdown)</label>
            <textarea className="input" rows={6} placeholder="Write your note…" {...register('body')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <input className="input" placeholder="General" {...register('category')} />
            </div>
            <div>
              <label className="label">Tags (comma separated)</label>
              <input className="input" placeholder="react, backend" {...register('tags')} />
            </div>
          </div>
          <div>
            <label className="label">Color</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full border-2 ${color === c ? 'border-brand-600' : 'border-slate-200 dark:border-slate-700'}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editing ? 'Save Changes' : 'Create Note'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
