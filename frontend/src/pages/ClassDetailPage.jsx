import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, FolderOpen, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { libraryApi } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { staggerContainer } from '../animations/motionPresets';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialPreviewModal } from '../components/MaterialPreviewModal';
import { LoadingState } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

export const ClassDetailPage = () => {
  const { classNumber } = useParams();
  const cachedClass = libraryApi.getCached(`/classes/${classNumber}`);
  const cachedCats = libraryApi.getCached('/categories');

  const [classInfo, setClassInfo] = useState(cachedClass?.classInfo || null);
  const [subjects, setSubjects] = useState(cachedClass?.subjects || []);
  const [materials, setMaterials] = useState(cachedClass?.materials || []);
  const [categories, setCategories] = useState(cachedCats?.categories || []);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(!cachedClass);
  const [error, setError] = useState('');
  const [previewMaterial, setPreviewMaterial] = useState(null);

  useDocumentTitle(
    `Class ${classNumber}`,
    `Study notes, previous question papers, model papers, and important questions for Class ${classNumber}.`
  );

  useEffect(() => {
    let active = true;
    const instantClass = libraryApi.getCached(`/classes/${classNumber}`);
    if (instantClass) {
      setClassInfo(instantClass.classInfo);
      setSubjects(instantClass.subjects || []);
      setMaterials(instantClass.materials || []);
      setLoading(false);
    } else {
      setLoading(true);
    }
    setError('');
    setSelectedCategory('All');
    setSelectedSubject('All');
    setSearchTerm('');

    Promise.all([libraryApi.getClassByNumber(classNumber), libraryApi.getCategories()])
      .then(([classRes, catRes]) => {
        if (!active) return;
        setClassInfo(classRes.classInfo);
        setSubjects(classRes.subjects || []);
        setMaterials(classRes.materials || []);
        setCategories(catRes.categories || []);
      })
      .catch((err) => {
        if (active && !instantClass) {
          setError(err.response?.data?.message || 'Unable to load class resources.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [classNumber]);

  const categoryTabs = useMemo(() => {
    const names = categories.map((c) => c.name);
    const defaults = ['Notes', 'Question Paper', 'Model Paper', 'Important Questions'];
    const merged = Array.from(new Set([...names, ...defaults]));
    return ['All', ...merged];
  }, [categories]);

  const filteredMaterials = useMemo(() => {
    return materials.filter((mat) => {
      if (selectedCategory !== 'All' && mat.category !== selectedCategory) return false;
      const matSubId = mat.subject?._id || mat.subject;
      if (selectedSubject !== 'All' && String(matSubId) !== selectedSubject) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.trim().toLowerCase();
        const hay = `${mat.title} ${mat.chapter} ${mat.description} ${mat.subjectName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [materials, selectedCategory, selectedSubject, searchTerm]);

  if (loading) {
    return <LoadingState label={`Loading Class ${classNumber} library...`} fullPage />;
  }

  if (error || !classInfo) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14">
        <EmptyState
          title="Class not found"
          description={error || 'The requested class could not be loaded.'}
          actionLabel="Back to All Classes"
          actionTo="/classes"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/classes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-cyan-400"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>All Classes</span>
      </Link>

      {/* Banner */}
      <div
        className={`mt-4 rounded-3xl bg-gradient-to-br ${
          classInfo.accentColor || 'from-brand-600 to-indigo-700'
        } p-7 text-white shadow-card sm:p-10`}
      >
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
              Class {classInfo.classNumber} Digital Shelf
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
              {classInfo.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-white/90 sm:text-base">
              {classInfo.description || classInfo.tagline}
            </p>
          </div>
          <div className="flex gap-4 rounded-2xl bg-white/15 p-4 backdrop-blur-sm">
            <div>
              <p className="font-display text-2xl font-extrabold">{subjects.length}</p>
              <p className="text-xs text-white/80">Subjects</p>
            </div>
            <div className="border-l border-white/25 pl-4">
              <p className="font-display text-2xl font-extrabold">{materials.length}</p>
              <p className="text-xs text-white/80">Study Materials</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subjects Section */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
            Subjects in {classInfo.name}
          </h2>
        </div>

        {subjects.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {subjects.map((sub) => (
              <Link
                key={sub._id}
                to={`/classes/${classInfo.classNumber}/subjects/${sub._id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-xl transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-card dark:border-white/10 dark:bg-slate-900/75 dark:hover:border-cyan-400/40"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-indigo-950 dark:text-cyan-400">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {sub.materialCount} items
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-cyan-300">
                    {sub.name}
                  </h3>
                  {sub.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{sub.description}</p>
                  )}
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-bold text-brand-600 dark:text-cyan-400">
                  <span>Open Subject</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/80 p-6 text-center text-sm text-slate-600 dark:border-white/15 dark:bg-slate-900/60 dark:text-slate-400">
            No subjects configured for {classInfo.name} yet. Administrators can add subjects from the Admin Panel.
          </div>
        )}
      </section>

      {/* Materials Section with Tabs */}
      <section className="mt-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              Study Materials & Question Papers
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Filter by Notes, Question Papers, Model Papers, or Important Questions.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search chapter or title..."
                className="rounded-xl border border-slate-200 bg-white/90 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100"
              />
            </div>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              aria-label="Filter by subject"
              className="rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-sm font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-200"
            >
              <option value="All">All Subjects</option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-5 flex flex-wrap gap-2">
          {categoryTabs.map((cat) => (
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
          {filteredMaterials.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredMaterials.map((mat, idx) => (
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
              title="No matching materials in this view"
              description={`Try selecting another category or clearing the search filter for Class ${classNumber}.`}
              actionLabel="Reset Filters"
              onAction={() => {
                setSelectedCategory('All');
                setSelectedSubject('All');
                setSearchTerm('');
              }}
            />
          )}
        </div>
      </section>

      {previewMaterial && (
        <MaterialPreviewModal
          material={previewMaterial}
          onClose={() => setPreviewMaterial(null)}
        />
      )}
    </div>
  );
};
