import { useEffect, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { libraryApi } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useDebounce } from '../hooks/useDebounce';
import { staggerContainer } from '../animations/motionPresets';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialPreviewModal } from '../components/MaterialPreviewModal';
import { CardSkeletonGrid } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

export const NotesPage = () => {
  useDocumentTitle('Study Notes', 'Browse chapter-wise study notes for Class 5 to Class 10.');

  const defaultParams = { category: 'Notes', class: 'all', subject: 'all', search: '', limit: 48 };
  const initialCached = libraryApi.getCached('/materials', defaultParams);

  const [materials, setMaterials] = useState(initialCached?.materials || []);
  const [subjects, setSubjects] = useState(
    libraryApi.getCached('/subjects', {})?.subjects || []
  );
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(!initialCached);
  const [previewMaterial, setPreviewMaterial] = useState(null);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    libraryApi
      .getSubjects(selectedClass !== 'all' ? { class: selectedClass } : {})
      .then((res) => setSubjects(res.subjects || []))
      .catch(() => {});
  }, [selectedClass]);

  useEffect(() => {
    let active = true;
    const params = {
      category: 'Notes',
      class: selectedClass,
      subject: selectedSubject,
      search: debouncedSearch,
      limit: 48,
    };
    const instant = libraryApi.getCached('/materials', params);
    if (instant) {
      setMaterials(instant.materials || []);
      setLoading(false);
    } else {
      setLoading(true);
    }

    libraryApi
      .getMaterials(params)
      .then((res) => {
        if (active) setMaterials(res.materials || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedClass, selectedSubject, debouncedSearch]);

  const uniqueSubjectNames = Array.from(new Set(subjects.map((s) => s.name))).sort();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 p-7 text-white shadow-card sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
          <BookOpen className="h-4 w-4" />
          Chapter-wise Study Notes
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          Class 5–10 Study Notes
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
          Clear, structured chapter notes prepared for quick revision and deep understanding.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-6 grid gap-3 rounded-3xl border border-white/80 bg-white/85 p-4 shadow-glass backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes by title or chapter..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
          />
        </div>

        <select
          value={selectedClass}
          onChange={(e) => {
            setSelectedClass(e.target.value);
            setSelectedSubject('all');
          }}
          aria-label="Filter by class"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-200"
        >
          <option value="all">All Classes (5–10)</option>
          {[5, 6, 7, 8, 9, 10].map((num) => (
            <option key={num} value={num}>
              Class {num}
            </option>
          ))}
        </select>

        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          aria-label="Filter by subject"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-200"
        >
          <option value="all">All Subjects</option>
          {selectedClass === 'all'
            ? uniqueSubjectNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))
            : subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
        </select>
      </div>

      <div className="mt-8">
        {loading ? (
          <CardSkeletonGrid count={6} />
        ) : materials.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {materials.map((mat, idx) => (
              <MaterialCard
                key={mat._id}
                material={mat}
                index={idx}
                onPreview={setPreviewMaterial}
              />
            ))}
          </motion.div>
        ) : (
          <EmptyState
            title="No notes found for your selection"
            description="Try selecting All Classes or clearing your search query."
            actionLabel="Reset Filters"
            onAction={() => {
              setSelectedClass('all');
              setSelectedSubject('all');
              setSearch('');
            }}
          />
        )}
      </div>

      {previewMaterial && (
        <MaterialPreviewModal
          material={previewMaterial}
          onClose={() => setPreviewMaterial(null)}
        />
      )}
    </div>
  );
};
