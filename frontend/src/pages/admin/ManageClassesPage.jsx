import { useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Save, X } from 'lucide-react';
import { adminApi, libraryApi } from '../../services/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { LoadingState } from '../../components/LoadingState';

const GRADIENT_OPTIONS = [
  { label: 'Rose to Orange', value: 'from-rose-500 to-orange-500' },
  { label: 'Amber to Orange', value: 'from-amber-500 to-orange-600' },
  { label: 'Emerald to Teal', value: 'from-emerald-500 to-teal-600' },
  { label: 'Teal to Cyan', value: 'from-teal-500 to-cyan-600' },
  { label: 'Sky to Blue', value: 'from-sky-500 to-blue-600' },
  { label: 'Blue to Indigo', value: 'from-blue-500 to-indigo-600' },
  { label: 'Indigo to Violet', value: 'from-indigo-500 to-violet-600' },
  { label: 'Violet to Purple', value: 'from-violet-500 to-purple-600' },
  { label: 'Purple to Fuchsia', value: 'from-purple-500 to-fuchsia-600' },
  { label: 'Brand Blue to Cyan', value: 'from-brand-600 to-cyan-600' },
];

export const ManageClassesPage = () => {
  useDocumentTitle('Manage Classes 5–10');

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadClasses = async () => {
    setLoading(true);
    try {
      const res = await libraryApi.getClasses({ includeInactive: true });
      setClasses(res.classes || []);
    } catch {
      setMessage({ type: 'error', text: 'Failed to load classes.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setMessage({ type: '', text: '' });

    try {
      await adminApi.updateClass(editing._id, {
        name: editing.name,
        tagline: editing.tagline,
        description: editing.description,
        accentColor: editing.accentColor,
        isActive: editing.isActive,
      });
      setMessage({ type: 'success', text: `${editing.name} updated successfully.` });
      setEditing(null);
      loadClasses();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update class.',
      });
    }
  };

  if (loading) {
    return <LoadingState label="Loading classes..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          Manage Classes (Class 5 – Class 10)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Customize class names, taglines, descriptions, color themes, and visibility.
        </p>
      </div>

      {message.text && (
        <div
          className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium ${
            message.type === 'success'
              ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          {message.type === 'success' && <CheckCircle2 className="h-4 w-4" />}
          <span>{message.text}</span>
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-brand-200 bg-white p-6 shadow-md dark:border-white/15 dark:bg-slate-900"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Editing Class {editing.classNumber}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                Display Name
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                Card Theme Gradient
              </label>
              <select
                value={editing.accentColor}
                onChange={(e) => setEditing({ ...editing, accentColor: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
              >
                {GRADIENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                Short Tagline
              </label>
              <input
                type="text"
                value={editing.tagline}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
                Class Description
              </label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600"
                />
                <span>Show this class on the public library website</span>
              </label>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-white/15 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-sm font-bold text-white hover:bg-brand-700"
            >
              <Save className="h-4 w-4" />
              <span>Save Class</span>
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map((cls) => (
          <div
            key={cls._id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900"
          >
            <div>
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cls.accentColor} text-base font-extrabold text-white`}
                >
                  {cls.classNumber}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    cls.isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {cls.isActive ? 'Visible' : 'Hidden'}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">{cls.name}</h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{cls.tagline}</p>
              <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                {cls.subjectCount || 0} Subjects • {cls.materialCount || 0} Materials
              </p>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  setEditing({ ...cls });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-indigo-950 dark:hover:text-cyan-300"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Class Details</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
