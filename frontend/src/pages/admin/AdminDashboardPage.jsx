import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Download,
  Eye,
  FilePlus2,
  FolderKanban,
  GraduationCap,
  Library,
  Plus,
  Tag,
  Trash2,
} from 'lucide-react';
import { adminApi, libraryApi } from '../../services/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { LoadingState } from '../../components/LoadingState';

export const AdminDashboardPage = () => {
  useDocumentTitle('Admin Dashboard');

  const [dashboard, setDashboard] = useState(null);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [catError, setCatError] = useState('');
  const [catSuccess, setCatSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [dashRes, catRes] = await Promise.all([
        adminApi.getDashboard(),
        libraryApi.getCategories({ includeInactive: true }),
      ]);
      setDashboard(dashRes);
      setCategories(catRes.categories || []);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setCatError('');
    setCatSuccess('');
    if (!newCategory.name.trim()) return;

    try {
      await adminApi.createCategory(newCategory);
      setNewCategory({ name: '', description: '' });
      setCatSuccess('Category added successfully.');
      loadData();
    } catch (err) {
      setCatError(err.response?.data?.message || 'Failed to add category.');
    }
  };

  const handleDeleteCategory = async (id) => {
    setCatError('');
    setCatSuccess('');
    try {
      await adminApi.deleteCategory(id);
      setCatSuccess('Category removed.');
      loadData();
    } catch (err) {
      setCatError(err.response?.data?.message || 'Cannot delete category.');
    }
  };

  if (loading) {
    return <LoadingState label="Loading admin dashboard..." fullPage />;
  }

  const stats = dashboard?.stats || {};

  const statCards = [
    {
      label: 'Total Materials',
      value: stats.totalMaterials || 0,
      icon: Library,
      color: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Classes (5–10)',
      value: stats.totalClasses || 0,
      icon: GraduationCap,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Subjects',
      value: stats.totalSubjects || 0,
      icon: FolderKanban,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Student Views',
      value: stats.totalViews || 0,
      icon: Eye,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Downloads',
      value: stats.totalDownloads || 0,
      icon: Download,
      color: 'bg-violet-50 text-violet-600',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Library Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage study materials, subjects, classes, and categories across SCO Lib.
          </p>
        </div>

        <Link
          to="/admin/materials/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>Add New Material</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900"
            >
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">{card.value}</p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{card.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Materials */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Recently Added Materials
            </h2>
            <Link
              to="/admin/materials"
              className="text-xs font-bold text-brand-600 hover:underline dark:text-cyan-400"
            >
              Manage all →
            </Link>
          </div>

          {dashboard?.recentMaterials?.length ? (
            <div className="divide-y divide-slate-100 dark:divide-white/10">
              {dashboard.recentMaterials.map((mat) => (
                <div
                  key={mat._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{mat.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Class {mat.class} • {mat.subject?.name || mat.subjectName} • {mat.category}
                    </p>
                  </div>
                  <Link
                    to={`/admin/materials/${mat._id}/edit`}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No materials added yet. Click &ldquo;Add New Material&rdquo; to publish your first PDF.
            </div>
          )}
        </div>

        {/* Manage Material Categories */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Tag className="h-5 w-5 text-brand-600 dark:text-cyan-400" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Manage Categories
            </h2>
          </div>

          {catError && (
            <div className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {catError}
            </div>
          )}
          {catSuccess && (
            <div className="mb-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              {catSuccess}
            </div>
          )}

          <form onSubmit={handleAddCategory} className="mb-4 flex gap-2">
            <input
              type="text"
              value={newCategory.name}
              onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              placeholder="New category name..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </button>
          </form>

          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-950"
              >
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{cat.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{cat.materialCount || 0} materials</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat._id)}
                  title="Delete category"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/admin/materials"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm dark:border-white/10 dark:bg-slate-900"
        >
          <BookOpen className="h-5 w-5 text-brand-600 dark:text-cyan-400" />
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">Manage All Materials</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Search, edit, or delete uploaded links</p>
          </div>
        </Link>
        <Link
          to="/admin/subjects"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm dark:border-white/10 dark:bg-slate-900"
        >
          <FolderKanban className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">Manage Subjects</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Add or edit subjects per class</p>
          </div>
        </Link>
        <Link
          to="/admin/classes"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm dark:border-white/10 dark:bg-slate-900"
        >
          <GraduationCap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">Manage Classes 5–10</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Customize class descriptions & status</p>
          </div>
        </Link>
      </div>
    </div>
  );
};
