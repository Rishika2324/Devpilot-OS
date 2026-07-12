import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { useAuth } from '../context/AuthContext.jsx';
import StatCard from '../components/StatCard.jsx';
import { IconProjects, IconBug, IconNotes, IconToolbox } from '../components/Icons.jsx';
import { projectApi } from '../services/projectService.js';
import { bugApi } from '../services/bugService.js';
import { noteApi } from '../services/noteService.js';
import { activityApi } from '../services/activityService.js';
import * as Tools from '../components/toolbox/tools.jsx';

const TOOLS_COUNT = Object.keys(Tools).length;
const BUG_STATUS_LABELS = ['open', 'in_progress', 'resolved', 'closed', 'reopened'];

const ACTION_LABELS = {
  project_created: 'Created project',
  bug_created: 'Reported bug',
  bug_resolved: 'Resolved bug',
  note_created: 'Added note',
};

function timeAgo(dateStr) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { beginAtZero: true, grid: { color: 'rgba(148,163,184,0.15)' } },
    x: { grid: { display: false } },
  },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [counts, setCounts] = useState({ projects: null, bugStats: null, notes: null });
  const [recentActivity, setRecentActivity] = useState(null);
  const [weekly, setWeekly] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [projects, bugStats, notes, recent, days] = await Promise.all([
          projectApi.list(),
          bugApi.stats(),
          noteApi.list({ limit: 1 }),
          activityApi.recent(),
          activityApi.weekly(),
        ]);
        if (!cancelled) {
          setCounts({ projects: projects.length, bugStats, notes: notes.total });
          setRecentActivity(recent);
          setWeekly(days);
        }
      } catch {
        // Leave state as null (rendered as loading/—) if any endpoint fails.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const bugStatusData = {
    labels: ['Open', 'In Progress', 'Resolved', 'Closed', 'Reopened'],
    datasets: [
      {
        data: BUG_STATUS_LABELS.map((s) => counts.bugStats?.byStatus?.[s] || 0),
        backgroundColor: ['#f43f5e', '#f59e0b', '#10b981', '#64748b', '#8b5cf6'],
        borderWidth: 0,
      },
    ],
  };

  const activityData = {
    labels: (weekly || []).map((d) => WEEKDAY_LABELS[new Date(d.day).getDay()]),
    datasets: [
      {
        label: 'Events',
        data: (weekly || []).map((d) => d.count),
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37,99,235,0.12)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Here's what's happening in your workspace today.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active Projects"
          value={counts.projects ?? '—'}
          icon={IconProjects}
          accent="brand"
        />
        <StatCard
          label="Open Bugs"
          value={counts.bugStats?.open ?? '—'}
          icon={IconBug}
          accent="rose"
        />
        <StatCard label="Notes" value={counts.notes ?? '—'} icon={IconNotes} accent="amber" />
        <StatCard label="Tools Available" value={TOOLS_COUNT} icon={IconToolbox} accent="green" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card lg:col-span-2"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800 dark:text-slate-100">Weekly Activity</h2>
            <span className="text-xs text-slate-400">Last 7 days</span>
          </div>
          <div className="h-64">
            {weekly ? (
              <Line data={activityData} options={chartOptions} />
            ) : (
              <div className="grid h-full place-items-center text-sm text-slate-400">Loading…</div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="card"
        >
          <h2 className="mb-4 font-semibold text-slate-800 dark:text-slate-100">Bug Status</h2>
          <div className="h-64">
            {counts.bugStats ? (
              <Doughnut
                data={bugStatusData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom' } },
                }}
              />
            ) : (
              <div className="grid h-full place-items-center text-sm text-slate-400">Loading…</div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recent activity */}
      <div className="card">
        <h2 className="mb-4 font-semibold text-slate-800 dark:text-slate-100">Recent Activity</h2>
        {recentActivity === null ? (
          <p className="py-6 text-center text-sm text-slate-400">Loading…</p>
        ) : recentActivity.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">
            No activity yet — create a project, bug or note to see it here.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentActivity.map((a) => (
              <li key={a._id} className="flex items-center justify-between py-3 text-sm">
                <span className="text-slate-600 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-white">
                    {ACTION_LABELS[a.action] || a.action}
                  </span>{' '}
                  · {a.label}
                </span>
                <span className="text-xs text-slate-400">{timeAgo(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
