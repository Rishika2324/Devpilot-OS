import { NavLink } from 'react-router-dom';
import {
  IconDashboard,
  IconProjects,
  IconBug,
  IconToolbox,
  IconNotes,
  IconUser,
} from '../components/Icons.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', icon: IconDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: IconProjects, soon: true },
  { to: '/bugs', label: 'Bug Tracker', icon: IconBug, soon: true },
  { to: '/toolbox', label: 'Dev Toolbox', icon: IconToolbox, soon: true },
  { to: '/notes', label: 'Notes', icon: IconNotes, soon: true },
  { to: '/profile', label: 'Profile', icon: IconUser },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 font-bold text-white">
            D
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-slate-900 dark:text-white">
              DevPilot OS
            </p>
            <p className="text-[11px] leading-tight text-slate-400">Developer Workspace</p>
          </div>
        </div>

        <nav className="space-y-1 p-3">
          {NAV.map(({ to, label, icon: Icon, end, soon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon />
                {label}
              </span>
              {soon && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400 dark:bg-slate-800">
                  Soon
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
