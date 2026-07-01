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

// Demo analytics data (wired to real APIs in later phases).
const activityData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    {
      label: 'Tasks completed',
      data: [5, 8, 6, 11, 9, 4, 7],
      borderColor: '#2563eb',
      backgroundColor: 'rgba(37,99,235,0.12)',
      fill: true,
      tension: 0.4,
    },
  ],
};

const bugStatusData = {
  labels: ['Open', 'In Progress', 'Resolved'],
  datasets: [
    {
      data: [8, 5, 21],
      backgroundColor: ['#f43f5e', '#f59e0b', '#10b981'],
      borderWidth: 0,
    },
  ],
};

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
        <StatCard label="Active Projects" value="6" delta="+2 this week" icon={IconProjects} accent="brand" />
        <StatCard label="Open Bugs" value="8" delta="-3 since Monday" icon={IconBug} accent="rose" />
        <StatCard label="Notes" value="24" icon={IconNotes} accent="amber" />
        <StatCard label="Tools Used" value="11" icon={IconToolbox} accent="green" />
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
            <Line data={activityData} options={chartOptions} />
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
            <Doughnut
              data={bugStatusData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Recent activity */}
      <div className="card">
        <h2 className="mb-4 font-semibold text-slate-800 dark:text-slate-100">Recent Activity</h2>
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {[
            ['Created project', 'Payment Gateway Integration', '2h ago'],
            ['Resolved bug', '#DP-142 Login redirect loop', '5h ago'],
            ['Added note', 'SOQL performance tips', 'Yesterday'],
            ['Used tool', 'JWT Decoder', 'Yesterday'],
          ].map(([action, target, time]) => (
            <li key={target} className="flex items-center justify-between py-3 text-sm">
              <span className="text-slate-600 dark:text-slate-300">
                <span className="font-medium text-slate-900 dark:text-white">{action}</span> ·{' '}
                {target}
              </span>
              <span className="text-xs text-slate-400">{time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
