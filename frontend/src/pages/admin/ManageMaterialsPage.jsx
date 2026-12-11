import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  FilePlus2,
  Search,
  Trash2,
} from 'lucide-react';
import { adminApi, libraryApi } from '../../services/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useDebounce } from '../../hooks/useDebounce';
import { MaterialPreviewModal } from '../../components/MaterialPreviewModal';
import { LoadingState } from '../../components/LoadingState';
import { EmptyState } from '../../components/EmptyState';

export const ManageMaterialsPage = () => {
  useDocumentTitle('Manage Study Materials');
  const location = useLocation();

  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(location.state?.banner || '');
  const [error, setError] = useState('');
  const [previewMaterial, setPreviewMaterial] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const debouncedSearch = useDebounce(search, 300);

  const fetchMaterials = async () => {
    setLoading(true);
    try {
      const res = await libraryApi.getMaterials({
        search: debouncedSearch,
        class: selectedClass,
        category: selectedCategory,
        includeUnpublished: 'true',
        limit: 100,
      });
      setMaterials(res.materials || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load materials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    libraryApi
      .getCategories({ includeInactive: true })
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchMaterials();
  }, [debouncedSearch, selectedClass, selectedCategory]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError('');
    try {
      await adminApi.deleteMaterial(deleteTarget._id);
      setBanner(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      fetchMaterials();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete material.');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Manage Study Materials
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search, preview, edit, or remove study materials across Classes 5–10.
          </p>
        </div>

        <Link
          to="/admin/materials/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>Add Material</span>
        </Link>
      </div>

      {banner && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {banner}
          </span>
          <button type="button" onClick={() => setBanner('')} className="text-xs font-bold">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, subject, chapter..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 dark:border-white/15 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="all">All Classes (5–10)</option>
          {[5, 6, 7, 8, 9, 10].map((num) => (
            <option key={num} value={num}>
              Class {num}
            </option>
          ))}
        </select>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 dark:border-white/15 dark:bg-slate-950 dark:text-slate-200"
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

      {/* Table / List */}
      {loading ? (
        <LoadingState label="Loading materials..." />
      ) : materials.length === 0 ? (
        <EmptyState
          variant="library"
          title="No materials found"
          description="Try clearing your search filters or publish a new study material."
          actionLabel="Add Material"
          actionTo="/admin/materials/new"
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Material</th>
                  <th className="px-4 py-3.5">Class</th>
                  <th className="px-4 py-3.5">Subject</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {materials.map((mat) => (
                  <tr key={mat._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="max-w-xs px-5 py-4">
                      <p className="truncate font-bold text-slate-900 dark:text-white">{mat.title}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {mat.chapter || 'General'} • {mat.views || 0} views
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-700 dark:text-slate-200">
                      Class {mat.class}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-slate-700 dark:text-slate-300">
                      {mat.subject?.name || mat.subjectName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {mat.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          mat.isPublished
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {mat.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewMaterial(mat)}
                          title="Preview PDF"
                          className="rounded-lg p-2 text-slate-500 hover:bg-brand-50 hover:text-brand-600 dark:text-slate-400 dark:hover:bg-indigo-950 dark:hover:text-cyan-400"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <a
                          href={mat.driveLinks?.viewUrl || mat.googleDriveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open in Google Drive"
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <Link
                          to={`/admin/materials/${mat._id}/edit`}
                          title="Edit material"
                          className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-600 dark:text-slate-400 dark:hover:bg-amber-950 dark:hover:text-amber-300"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(mat)}
                          title="Delete material"
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-slate-900">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Delete Material?</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to remove <strong>{deleteTarget.title}</strong> from SCO Lib?
              This removes the listing from MongoDB (the Google Drive file itself is untouched).
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"
              >
                Delete Material
              </button>
            </div>
          </div>
        </div>
      )}

      {previewMaterial && (
        <MaterialPreviewModal
          material={previewMaterial}
          onClose={() => setPreviewMaterial(null)}
        />
      )}
    </div>
  );
};
