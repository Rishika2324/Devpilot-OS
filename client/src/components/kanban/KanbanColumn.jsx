import { useState } from 'react';
import TaskCard from './TaskCard.jsx';

const COLUMN_META = {
  backlog: { title: 'Backlog', dot: 'bg-slate-400' },
  todo: { title: 'To Do', dot: 'bg-blue-500' },
  in_progress: { title: 'In Progress', dot: 'bg-amber-500' },
  done: { title: 'Done', dot: 'bg-emerald-500' },
};

/**
 * A Kanban column. Handles drop targeting:
 *  - dropping over a card inserts before that card
 *  - dropping on empty column space appends to the end
 */
export default function KanbanColumn({
  status,
  tasks,
  draggedTask,
  onDragStart,
  onDragEnd,
  onDrop,
  onAddClick,
  onDeleteTask,
}) {
  const meta = COLUMN_META[status];
  const [isOver, setIsOver] = useState(false);

  const handleDrop = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOver(false);
    if (!draggedTask) return;
    onDrop(draggedTask, status, index);
  };

  return (
    <div
      className={`flex w-72 flex-shrink-0 flex-col rounded-xl border p-3 transition ${
        isOver
          ? 'border-brand-400 bg-brand-50/50 dark:bg-brand-900/10'
          : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50'
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => handleDrop(e, tasks.length)}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{meta.title}</h3>
          <span className="rounded-full bg-slate-200 px-1.5 text-xs text-slate-500 dark:bg-slate-700 dark:text-slate-300">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddClick(status)}
          className="text-slate-400 hover:text-brand-600"
          title="Add task"
          aria-label="Add task"
        >
          +
        </button>
      </div>

      <div className="flex min-h-[80px] flex-1 flex-col gap-2">
        {tasks.map((task, index) => (
          <div
            key={task._id}
            onDrop={(e) => handleDrop(e, index)}
            onDragOver={(e) => e.preventDefault()}
          >
            <TaskCard
              task={task}
              dragging={draggedTask?._id === task._id}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onDelete={onDeleteTask}
            />
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="grid flex-1 place-items-center rounded-lg border-2 border-dashed border-slate-200 py-6 text-xs text-slate-300 dark:border-slate-700">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
}
