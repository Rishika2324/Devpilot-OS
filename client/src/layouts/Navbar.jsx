import { useAuth } from '../context/AuthContext.jsx';
import ThemeToggle from '../components/ThemeToggle.jsx';
import { IconMenu, IconSearch, IconLogout } from '../components/Icons.jsx';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const initials = user?.name
    ?.split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="flex items-center gap-3">
        <button className="btn-ghost !p-2 lg:hidden" onClick={onMenuClick} aria-label="Menu">
          <IconMenu />
        </button>
        <div className="relative hidden sm:block">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input w-64 pl-9"
            placeholder="Search…  (global search — coming soon)"
            disabled
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <div className="mx-1 hidden items-center gap-2 sm:flex">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-sm font-semibold text-white">
            {initials || 'U'}
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {user?.name}
            </p>
            <p className="text-[11px] capitalize text-slate-400">{user?.role}</p>
          </div>
        </div>
        <button className="btn-ghost !p-2" onClick={logout} title="Log out" aria-label="Log out">
          <IconLogout />
        </button>
      </div>
    </header>
  );
}
