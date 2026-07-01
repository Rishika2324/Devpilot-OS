import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle.jsx';

/** Split-screen shell for the login/register pages. */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-12 text-white lg:flex">
        <div className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-white/15 text-lg font-bold">
            D
          </div>
          <span className="text-lg font-bold">DevPilot OS</span>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h1 className="text-4xl font-extrabold leading-tight">
            The workspace built for developers.
          </h1>
          <p className="mt-4 max-w-md text-brand-100">
            Projects, bug tracking, developer tools, notes, and analytics — one enterprise
            workspace. Runs fully offline.
          </p>
        </motion.div>
        <p className="text-sm text-brand-200">© {new Date().getFullYear()} DevPilot OS</p>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col items-center justify-center p-6 lg:w-1/2">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">
          <div className="mb-6 text-center lg:text-left">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
