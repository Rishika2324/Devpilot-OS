import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { projectApi, taskApi } from '../services/projectService.js';
import KanbanColumn from '../components/kanban/KanbanColumn.jsx';
import Modal from '../components/Modal.jsx';
import Spinner from '../components/Spinner.jsx';
import { PriorityBadge, StatusBadge } from '../components/Badge.jsx';

const COLUMNS = ['backlog', 'todo', 'in_progress', 'done'];

export default function ProjectBoard() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [draggedTask, setDraggedTask] = useState(null);
  const [addColumn, setAddColumn] = useState(null); // status for the add-task modal

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { priority: 'medium' },
  });

  const load = async () => {
    setLoading(true);
    try {
      const [p, b] = await Promise.all([projectApi.get(id), taskApi.board(id)]);
      setProject(p);
      setBoard(b);
    } catch (e) {
      setError(e.message || 'Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  // --- Drag & drop ---
  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };
  const handleDragEnd = () => setDraggedTask(null);

  const handleDrop = async (task, targetStatus, targetIndex) => {
    setDraggedTask(null);
    // No-op if dropped in the exact same spot.
    const sameColumn = task.status === targetStatus;
    const currentIndex = board[task.status].findIndex((t) => t._id === task._id);
    if (sameColumn && (targetIndex === currentIndex || targetIndex === currentIndex + 1)) return;

    // Optimistic update, then reconcile with server's authoritative board.
    try {
      const fresh = await taskApi.move(id, task._id, {
        status: targetStatus,
        order: targetIndex,
      });
      setBoard(fresh);
    } catch (e) {
      setError(e.message || 'Move failed');
      load();
    }
  };

  // --- Add task ---
  const onAddTask = async (values) => {
    try {
      await taskApi.create(id, { ...values, status: addColumn });
      reset({ priority: 'medium' });
      setAddColumn(null);
      const b = await taskApi.board(id);
      setBoard(b);
    } catch (e) {
      setError(e.message || 'Could not create task');
    }
  };

  const onDeleteTask = async (task) => {
    if (!confirm(`Delete task "${task.title}"?`)) return;
    try {
      await taskApi.remove(id, task._id);
      setBoard((prev) => ({
        ...prev,
        [task.status]: prev[task.status].filter((t) => t._id !== task._id),
      }));
    } catch (e) {
      setError(e.message || 'Delete failed');
    }
  };

  const onDeleteProject = async () => {
    if (!confirm(`Delete project "${project.name}" and all its tasks? This cannot be undone.`)) return;
    try {
      await projectApi.remove(id);
      navigate('/projects');
    } catch (e) {
      setError(e.message || 'Delete failed');
    }
  };

  if (loading) return <Spinner label="Loading board…" />;

  if (error && !project) {
    return (
      <div className="card text-center">
        <p className="text-rose-500">{error}</p>
        <Link to="/projects" className="btn-ghost mt-3 inline-flex">← Back to projects</Link>
      </div>
    );
  }

  const totalTasks = COLUMNS.reduce((n, c) => n + (board[c]?.length || 0), 0);
  const doneTasks = board.done?.length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link to="/projects" className="mb-2 inline-flex text-sm text-slate-400 hover:text-brand-600">
          ← Projects
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="grid h-11 w-11 place-items-center rounded-lg text-sm font-bold text-white"
              style={{ backgroundColor: project.color }}
            >
              {project.key}
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">{project.name}</h1>
              <div className="mt-1 flex items-center gap-2">
                <StatusBadge status={project.status} />
                <PriorityBadge priority={project.priority} />
                <span className="text-xs text-slate-400">
                  {doneTasks}/{totalTasks} tasks done
                </span>
              </div>
            </div>
          </div>
          <button className="btn-ghost text-rose-500" onClick={onDeleteProject}>
            Delete project
          </button>
        </div>
        {project.description && (
          <p className="mt-3 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            {project.description}
          </p>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 dark:bg-rose-900/30 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={board[status] || []}
            draggedTask={draggedTask}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDrop={handleDrop}
            onAddClick={setAddColumn}
            onDeleteTask={onDeleteTask}
          />
        ))}
      </div>

      {/* Add task modal */}
      <Modal open={!!addColumn} onClose={() => setAddColumn(null)} title="Add Task">
        <form onSubmit={handleSubmit(onAddTask)} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input" placeholder="Implement login endpoint"
              {...register('title', { required: 'Title is required' })} />
            {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} placeholder="Optional details…"
              {...register('description')} />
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
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setAddColumn(null)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Adding…' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
