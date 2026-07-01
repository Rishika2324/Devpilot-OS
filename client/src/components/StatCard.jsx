import { motion } from 'framer-motion';

/** Dashboard metric card with a subtle entrance animation. */
export default function StatCard({ label, value, delta, icon: Icon, accent = 'brand' }) {
  const accentMap = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300',
    green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card flex items-center justify-between"
    >
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        {delta && <p className="mt-1 text-xs font-medium text-emerald-600">{delta}</p>}
      </div>
      {Icon && (
        <div className={`grid h-12 w-12 place-items-center rounded-xl ${accentMap[accent]}`}>
          <Icon />
        </div>
      )}
    </motion.div>
  );
}
