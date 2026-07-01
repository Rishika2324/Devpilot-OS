import { motion } from 'framer-motion';
import { PriorityBadge } from '../Badge.jsx';

/** A draggable Kanban task card. */
export default function TaskCard({ task, onDragStart, onDragEnd, onDelete, dragging }) {
  const initials = task.assignee?.name
    ?.split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <motion.div
      layout
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onDragEnd={onDragEnd}
      className={`group cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition active:cursor-grabbing dark:border-slate-700 dark:bg-slate-800 ${
        dragging ? 'opacity-40' : 'hover:border-brand-300 hover:shadow'
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{task.title}</p>
        <button
          onClick={() => onDelete(task)}
          className="opacity-0 transition group-hover:opacity-100 text-slate-300 hover:text-rose-500"
          title="Delete task"
          aria-label="Delete task"
        >
          ✕
        </button>
      </div>

      {task.description && (
        <p className="mb-2 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
          {task.description}
        </p>
      )}

      {task.labels?.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {task.labels.map((l) => (
            <span key={l} className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-700 dark:text-slate-300">
              {l}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <PriorityBadge priority={task.priority} />
        {task.assignee && (
          <span
            className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-[10px] font-semibold text-white"
            title={task.assignee.name}
          >
            {initials}
          </span>
        )}
      </div>
    </motion.div>
  );
}
