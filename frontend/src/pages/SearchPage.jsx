import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { libraryApi } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useDebounce } from '../hooks/useDebounce';
import { staggerContainer } from '../animations/motionPresets';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialPreviewModal } from '../components/MaterialPreviewModal';
import { CardSkeletonGrid } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';

export const SearchPage = () => {
  useDocumentTitle(
    'Search Study Materials',
    'Search and filter Class 5 to 10 notes, previous question papers, model papers, and important questions.'
  );

  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedClass, setSelectedClass] = useState(searchParams.get('class') || 'all');
  const [selectedSubject, setSelectedSubject] = useState(searchParams.get('subject') || 'all');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'recent');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const initialQueryParams = {
    search: searchParams.get('q') || '',
    class: searchParams.get('class') || 'all',
    subject: searchParams.get('subject') || 'all',
    category: searchParams.get('category') || 'all',
    sort: searchParams.get('sort') || 'recent',
    page: Number(searchParams.get('page')) || 1,
    limit: 12,
  };
  const initialCached = libraryApi.getCached('/materials', initialQueryParams);

  const [subjects, setSubjects] = useState(
    libraryApi.getCached('/subjects', {})?.subjects || []
  );
  const [categories, setCategories] = useState(
    libraryApi.getCached('/categories', {})?.categories || []
  );
  const [materials, setMaterials] = useState(initialCached?.materials || []);
  const [pagination, setPagination] = useState(
    initialCached?.pagination || { total: 0, page: 1, totalPages: 1 }
  );
  const [loading, setLoading] = useState(!initialCached);
  const [previewMaterial, setPreviewMaterial] = useState(null);

  const debouncedQuery = useDebounce(query, 240);

  // Sync URL query parameters when quick search from navbar changes
  useEffect(() => {
    const urlQ = searchParams.get('q') || '';
    const urlSub = searchParams.get('subject') || 'all';
    const urlSort = searchParams.get('sort') || 'recent';
    setQuery(urlQ);
    setSelectedSubject(urlSub);
    setSort(urlSort);
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      libraryApi.getSubjects(selectedClass !== 'all' ? { class: selectedClass } : {}),
      libraryApi.getCategories(),
    ])
      .then(([subRes, catRes]) => {
        setSubjects(subRes.subjects || []);
        setCategories(catRes.categories || []);
      })
      .catch(() => {});
  }, [selectedClass]);

  useEffect(() => {
    let active = true;
    const params = {
      search: debouncedQuery,
      class: selectedClass,
      subject: selectedSubject,
      category: selectedCategory,
      sort,
      page,
      limit: 12,
    };
    const instant = libraryApi.getCached('/materials', params);
    if (instant) {
      setMaterials(instant.materials || []);
      setPagination(instant.pagination || { total: 0, page: 1, totalPages: 1 });
      setLoading(false);
    } else {
      setLoading(true);
    }

    libraryApi
      .getMaterials(params)
      .then((res) => {
        if (!active) return;
        setMaterials(res.materials || []);
        setPagination(res.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, selectedClass, selectedSubject, selectedCategory, sort, page]);

  const handleReset = () => {
    setQuery('');
    setSelectedClass('all');
    setSelectedSubject('all');
    setSelectedCategory('all');
    setSort('recent');
    setPage(1);
    setSearchParams({});
  };

  const uniqueSubjectNames = Array.from(new Set(subjects.map((s) => s.name))).sort();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Search & Filter Library
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          Find study materials by material title, class (5–10), subject, chapter, or category.
        </p>
      </div>

      {/* Search & Filter Panel */}
      <div className="rounded-3xl border border-white/80 bg-white/85 p-5 shadow-glass backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search material, chapter, topic, or class..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-100"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setSelectedSubject('all');
                setPage(1);
              }}
              aria-label="Select Class"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-200"
            >
              <option value="all">All Classes</option>
              {[5, 6, 7, 8, 9, 10].map((num) => (
                <option key={num} value={num}>
                  Class {num}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setPage(1);
              }}
              aria-label="Select Subject"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-200"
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

          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Select Category"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-200"
            >
              <option value="all">All Categories</option>
              {(categories.length
                ? categories.map((c) => c.name)
                : ['Notes', 'Question Paper', 'Model Paper', 'Important Questions']
              ).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-white/10 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-brand-600 dark:text-cyan-400" />
            <span>
              Showing <strong>{materials.length}</strong> of <strong>{pagination.total}</strong>{' '}
              study materials
            </span>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort results"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-white/15 dark:bg-slate-950/70 dark:text-slate-200"
            >
              <option value="recent">Newest First</option>
              <option value="popular">Most Popular</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {loading ? (
          <CardSkeletonGrid count={6} />
        ) : materials.length > 0 ? (
          <>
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

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="px-3 text-sm font-medium text-slate-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="No study materials matched your search"
            description="Try searching with fewer keywords, switching to All Classes, or resetting the category filter."
            actionLabel="Clear All Filters"
            onAction={handleReset}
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
