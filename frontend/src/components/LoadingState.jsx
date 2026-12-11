import { Loader2 } from 'lucide-react';

export const LoadingState = ({ label = 'Loading library resources...', fullPage = false }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 text-center ${
        fullPage ? 'min-h-[60vh]' : 'py-16'
      }`}
    >
      <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 shadow-sm dark:bg-indigo-950 dark:text-cyan-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</p>
    </div>
  );
};

export const CardSkeletonGrid = ({ count = 6 }) => {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70"
        >
          <div className="mb-4 h-36 rounded-xl bg-slate-200/70 dark:bg-slate-800" />
          <div className="mb-2 flex gap-2">
            <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="mb-2 h-5 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mb-4 h-4 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
          <div className="flex gap-2">
            <div className="h-9 flex-1 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-9 flex-1 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          </div>
        </div>
      ))}
    </div>
  );
};
