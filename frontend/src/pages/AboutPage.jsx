import { Link } from 'react-router-dom';
import { Award, BookOpen, Compass, GraduationCap, HeartHandshake, Sparkles } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const AboutPage = () => {
  useDocumentTitle(
    'About School & Library',
    'Learn about Shri Channaveereshwar Online Library (SCO Lib), our mission, and how students from Class 5 to 10 benefit.'
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-br from-brand-700 via-indigo-700 to-slate-900 p-8 text-white shadow-card sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          About SCO Lib
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-5xl">
          Shri Channaveereshwar Online Library
        </h1>
        <p className="mt-3 text-lg font-semibold text-amber-300">
          &ldquo;Your Knowledge, Your Future&rdquo;
        </p>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-indigo-100 sm:text-base">
          SCO Lib is the official digital academic resource center built for students of
          Shri Channaveereshwar School from Class 5 through Class 10. Our goal is to make trusted,
          teacher-curated notes, model papers, and previous question papers accessible anytime,
          from any device, without registration barriers.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Compass,
            title: 'Our Mission',
            text: 'Empower every student from Class 5 to 10 with organized, high-quality study resources that strengthen daily learning and exam confidence.',
          },
          {
            icon: BookOpen,
            title: 'Open Student Access',
            text: 'Zero login friction for students. Browse by class or subject, preview PDFs right inside the browser, or download them for offline study.',
          },
          {
            icon: GraduationCap,
            title: 'Board & Term Readiness',
            text: 'Dedicated collections of previous year question papers, model papers, and chapter-wise important questions help students practice effectively.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-indigo-950 dark:text-cyan-400">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{card.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{card.text}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 grid gap-6 rounded-3xl border border-slate-200/80 bg-white/85 p-8 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 md:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            How Google Drive Integration Works
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Study materials are hosted securely on Google Drive and linked into SCO Lib by
            school administrators. Students can preview documents directly or open and download
            PDFs on any phone, tablet, or computer.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Always up-to-date notes and revised question banks</span>
            </li>
            <li className="flex items-center gap-2">
              <HeartHandshake className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
              <span>Fast loading on mobile networks and school Wi-Fi</span>
            </li>
          </ul>
        </div>
        <div className="flex flex-col justify-center rounded-2xl bg-slate-50 p-6 dark:bg-slate-950/70">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Ready to start studying?</h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Jump straight into your class shelf or search for any topic across Classes 5 to 10.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/classes"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
            >
              Browse Classes 5–10
            </Link>
            <Link
              to="/contact"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
            >
              Contact Library Team
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
