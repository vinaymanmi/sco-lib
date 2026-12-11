import { BookOpen, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';

export const EmptyState = ({
  title = 'No study materials found',
  description = 'Try clearing your filters or searching with a different keyword, class, or subject.',
  actionLabel,
  actionTo,
  onAction,
  variant = 'search',
}) => {
  const Icon = variant === 'library' ? BookOpen : SearchX;

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 px-6 py-14 text-center shadow-sm backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/70">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-indigo-950 dark:text-cyan-400">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex items-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
