import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const NotFoundPage = () => {
  useDocumentTitle('Page Not Found');

  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-indigo-950 dark:text-cyan-400">
        <BookOpen className="h-8 w-8" />
      </div>
      <h1 className="font-display text-4xl font-extrabold text-slate-900 dark:text-white">404</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
        The library page you are looking for could not be found. Let&apos;s take you back to the
        study shelves.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Home</span>
      </Link>
    </div>
  );
};
