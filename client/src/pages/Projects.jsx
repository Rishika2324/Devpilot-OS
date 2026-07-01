import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { projectApi } from '../services/projectService.js';
import Modal from '../components/Modal.jsx';
import Spinner from '../components/Spinner.jsx';
import { PriorityBadge, StatusBadge } from '../components/Badge.jsx';

function ProgressBar({ done, total }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] text-slate-400">
        <span>{done}/{total} tasks</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { priority: 'medium', color: '#2563eb' },
  });

  const load = async () => {
    setLoading(true);
    try {
      setProjects(await projectApi.list());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onCreate = async (values) => {
    setError('');
    try {
      await projectApi.create(values);
      reset({ priority: 'medium', color: '#2563eb' });
      setOpen(false);
      load();
    } catch (e) {
      setError(e.message || 'Could not create project');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Projects</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage your projects, teams and Kanban boards.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>+ New Project</button>
      </div>

      {loading ? (
        <Spinner label="Loading projects…" />
      ) : projects.length === 0 ? (
        <div className="card grid place-items-center py-16 text-center">
          <div className="mb-3 text-4xl">📁</div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">No projects yet</p>
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            Create your first project to start planning work.
          </p>
          <button className="btn-primary" onClick={() => setOpen(true)}>+ New Project</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <motion.div
              key={p._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Link to={`/projects/${p._id}`} className="card block transition hover:shadow-md">
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-lg text-xs font-bold text-white"
                      style={{ backgroundColor: p.color }}
                    >
                      {p.key}
                    </span>
                    <div>
                      <p className="font-semibold leading-tight text-slate-900 dark:text-white">
                        {p.name}
                      </p>
                      <StatusBadge status={p.status} />
                    </div>
                  </div>
                  <PriorityBadge priority={p.priority} />
                </div>
                {p.description && (
                  <p className="mb-4 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                    {p.description}
                  </p>
                )}
                <ProgressBar done={p.doneCount} total={p.taskCount} />
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={open} onClose={() => setOpen(false)} title="Create Project">
        {error && (
          <div className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-900/30 dark:text-rose-300">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit(onCreate)} className="space-y-4">
          <div>
            <label className="label">Project name</label>
            <input className="input" placeholder="Payment Gateway Integration"
              {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Too short' } })} />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Key (2–6 letters)</label>
              <input className="input uppercase" placeholder="PGI" maxLength={6}
                {...register('key', {
                  required: 'Key is required',
                  pattern: { value: /^[A-Za-z]{2,6}$/, message: '2–6 letters only' },
                })} />
              {errors.key && <p className="mt-1 text-xs text-rose-500">{errors.key.message}</p>}
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" {...register('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} placeholder="What is this project about?"
              {...register('description')} />
          </div>
          <div className="flex items-center gap-3">
            <label className="label !mb-0">Color</label>
            <input type="color" className="h-9 w-14 cursor-pointer rounded border border-slate-300 dark:border-slate-700"
              {...register('color')} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
