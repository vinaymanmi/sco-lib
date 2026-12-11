import { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { motion } from 'framer-motion';
import { libraryApi } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { staggerContainer } from '../animations/motionPresets';
import { ClassCard } from '../components/ClassCard';
import { LoadingState } from '../components/LoadingState';

export const ClassesPage = () => {
  useDocumentTitle('Classes 5–10', 'Browse study materials by class from Class 5 to Class 10.');

  const cached = libraryApi.getCached('/classes');
  const [classes, setClasses] = useState(cached?.classes || []);
  const [groupFilter, setGroupFilter] = useState('all');
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    libraryApi
      .getClasses()
      .then((res) => {
        if (active) setClasses(res.classes || []);
      })
      .catch((err) => {
        if (active && !cached) {
          setError(err.response?.data?.message || 'Failed to load classes.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = classes.filter((c) => {
    if (groupFilter === 'primary') return c.classNumber >= 5 && c.classNumber <= 7;
    if (groupFilter === 'high') return c.classNumber >= 8 && c.classNumber <= 10;
    return c.classNumber >= 5 && c.classNumber <= 10;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-indigo-700 via-brand-600 to-cyan-600 p-7 text-white shadow-card sm:p-10">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
            <GraduationCap className="h-4 w-4" />
            Classes 5 to 10
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-4xl">
            Browse Library by Class
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-brand-100 sm:text-base">
            Select your class (5th to 10th) to access subject-wise notes, previous question papers,
            model papers, and important exam questions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Classes (5–10)' },
            { id: 'primary', label: 'Primary (5–7)' },
            { id: 'high', label: 'High School (8–10)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setGroupFilter(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                groupFilter === tab.id
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading classes..." />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
        >
          {filtered.map((cls) => (
            <ClassCard key={cls._id || cls.classNumber} classInfo={cls} />
          ))}
        </motion.div>
      )}
    </div>
  );
};
