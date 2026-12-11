import { Link } from 'react-router-dom';
import { ArrowRight, BookMarked, FileStack } from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerItem } from '../animations/motionPresets';

const FALLBACK_GRADIENTS = {
  5: 'from-sky-500 to-blue-600',
  6: 'from-blue-500 to-indigo-600',
  7: 'from-indigo-500 to-violet-600',
  8: 'from-violet-500 to-purple-600',
  9: 'from-purple-500 to-fuchsia-600',
  10: 'from-indigo-600 to-cyan-500',
};

export const ClassCard = ({ classInfo }) => {
  const num = classInfo.classNumber;
  const gradient = classInfo.accentColor || FALLBACK_GRADIENTS[num] || 'from-indigo-600 to-cyan-500';
  const isHighSchool = num >= 8;

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ y: -6, scale: 1.015 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
    >
      <Link
        to={`/classes/${num}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl transition-shadow duration-300 hover:border-indigo-300/80 hover:shadow-card dark:border-white/10 dark:bg-slate-900/75 dark:hover:border-cyan-400/40"
      >
        <div
          className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-xl transition-opacity duration-300 group-hover:opacity-25`}
        />

        <div className="mb-4 flex items-center justify-between">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-lg font-extrabold text-white shadow-sm transition-transform duration-300 group-hover:scale-110`}
          >
            {num}
          </div>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
              isHighSchool
                ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70 dark:bg-indigo-950/80 dark:text-indigo-300 dark:ring-indigo-500/30'
                : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 dark:bg-amber-950/70 dark:text-amber-300 dark:ring-amber-500/30'
            }`}
          >
            {isHighSchool ? 'High School' : 'Primary'}
          </span>
        </div>

        <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-white dark:group-hover:text-cyan-300">
          {classInfo.name || `Class ${num}`}
        </h3>
        <p className="mt-1 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {classInfo.tagline || 'Study notes, question papers, model papers & important questions'}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <BookMarked className="h-3.5 w-3.5 text-indigo-500 dark:text-cyan-400" />
            {classInfo.subjectCount ?? 0} Subjects
          </span>
          <span className="inline-flex items-center gap-1">
            <FileStack className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
            {classInfo.materialCount ?? 0} PDFs
          </span>
        </div>

        <div className="mt-3 flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-cyan-400">
          <span>Open Class</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </div>
      </Link>
    </motion.div>
  );
};
