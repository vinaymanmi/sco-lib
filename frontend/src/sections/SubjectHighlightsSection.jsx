import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerContainer, staggerItem } from '../animations/motionPresets';

const COLOR_MAP = {
  blue: 'from-blue-500 to-indigo-600',
  indigo: 'from-indigo-500 to-violet-600',
  emerald: 'from-emerald-500 to-teal-600',
  amber: 'from-amber-500 to-orange-600',
  orange: 'from-orange-500 to-rose-500',
  rose: 'from-rose-500 to-pink-600',
};

export const SubjectHighlightsSection = ({ subjects = [] }) => {
  if (!subjects.length) return null;

  return (
    <section className="border-b border-white/60 bg-white/50 py-16 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
              Explore by Discipline
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Browse by Subject
            </h2>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 dark:text-cyan-400"
          >
            <span>Filter all subjects</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
        >
          {subjects.map((sub) => {
            const grad = COLOR_MAP[sub.color] || COLOR_MAP.blue;
            return (
              <motion.div
                key={sub.name}
                variants={staggerItem}
                whileHover={{ y: -4, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              >
                <Link
                  to={`/search?subject=${encodeURIComponent(sub.name)}`}
                  className="group flex items-center gap-4 rounded-2xl border border-white/80 bg-white/85 p-4 shadow-sm backdrop-blur-xl transition hover:border-indigo-300 hover:bg-white hover:shadow-md dark:border-white/10 dark:bg-slate-900/75 dark:hover:border-cyan-400/40 dark:hover:bg-slate-900"
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${grad} text-white shadow-sm transition-transform duration-300 group-hover:scale-105`}
                  >
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-cyan-300">
                      {sub.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {sub.materialCount} material{sub.materialCount === 1 ? '' : 's'} • Classes{' '}
                      {sub.classes?.length ? `${sub.classes[0]}–${sub.classes[sub.classes.length - 1]}` : '5–10'}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};
