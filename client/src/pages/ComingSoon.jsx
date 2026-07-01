import { motion } from 'framer-motion';

/** Placeholder for modules shipping in later phases. */
export default function ComingSoon({ title, description }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid min-h-[60vh] place-items-center"
    >
      <div className="max-w-md text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-900/30">
          🚧
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {description || 'This module is on the roadmap and shipping in an upcoming phase.'}
        </p>
      </div>
    </motion.div>
  );
}
