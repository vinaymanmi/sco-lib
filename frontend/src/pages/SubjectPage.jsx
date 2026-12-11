import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { libraryApi } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { staggerContainer } from '../animations/motionPresets';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialPreviewModal } from '../components/MaterialPreviewModal';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

export const SubjectPage = () => {
  const { subjectId, classNumber } = useParams();
  const cachedSub = libraryApi.getCached(`/subjects/${subjectId}`);
  const [subject, setSubject] = useState(cachedSub?.subject || null);
  const [materials, setMaterials] = useState(cachedSub?.materials || []);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(!cachedSub);
  const [error, setError] = useState('');
  const [previewMaterial, setPreviewMaterial] = useState(null);

  useDocumentTitle(
    subject ? `${subject.name} (Class ${subject.class})` : 'Subject Library',
    'Browse chapter-wise notes, question papers, model papers, and important questions by subject.'
  );

  useEffect(() => {
    let active = true;
    const instant = libraryApi.getCached(`/subjects/${subjectId}`);
    if (instant) {
      setSubject(instant.subject);
      setMaterials(instant.materials || []);
      setLoading(false);
    } else {
      setLoading(true);
    }
    libraryApi
      .getSubjectById(subjectId)
      .then((res) => {
        if (!active) return;
        setSubject(res.subject);
        setMaterials(res.materials || []);
      })
      .catch((err) => {
        if (active && !instant) setError(err.response?.data?.message || 'Subject could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [subjectId]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(materials.map((m) => m.category)));
    return ['All', ...unique];
  }, [materials]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return materials;
    return materials.filter((m) => m.category === selectedCategory);
  }, [materials, selectedCategory]);

  if (loading) {
    return <LoadingState label="Loading subject materials..." fullPage />;
  }

  if (error || !subject) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <EmptyState
          title="Subject not found"
          description={error || 'The selected subject does not exist.'}
          actionLabel="Browse Classes"
          actionTo="/classes"
        />
      </div>
    );
  }

  const resolvedClass = classNumber || subject.class;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={`/classes/${resolvedClass}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-cyan-400"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Class {resolvedClass}</span>
      </Link>

      <div className="mt-4 rounded-3xl bg-gradient-to-r from-brand-700 via-indigo-700 to-violet-700 p-7 text-white shadow-card sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
              <BookOpen className="h-3.5 w-3.5" />
              Class {subject.class} Subject
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
              {subject.name}
            </h1>
            {subject.description && (
              <p className="mt-2 max-w-2xl text-sm text-indigo-100 sm:text-base">
                {subject.description}
              </p>
            )}
          </div>
          <div className="rounded-2xl bg-white/15 px-5 py-3 text-center backdrop-blur-sm">
            <p className="font-display text-2xl font-extrabold">{materials.length}</p>
            <p className="text-xs text-indigo-100">Available PDFs</p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
              selectedCategory === cat
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white/85 text-slate-700 hover:bg-white dark:border-white/15 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-7">
        {filtered.length > 0 ? (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((mat, idx) => (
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
            variant="library"
            title={`No materials yet for ${subject.name}`}
            description="Check back soon as teachers add new chapter notes and question papers."
            actionLabel={`Explore Class ${resolvedClass}`}
            actionTo={`/classes/${resolvedClass}`}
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
