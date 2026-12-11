import { useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Plus, Trash2, X } from 'lucide-react';
import { adminApi, libraryApi } from '../../services/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { LoadingState } from '../../components/LoadingState';

const COLORS = ['blue', 'indigo', 'emerald', 'amber', 'orange', 'rose'];

export const ManageSubjectsPage = () => {
  useDocumentTitle('Manage Subjects');

  const [subjects, setSubjects] = useState([]);
  const [filterClass, setFilterClass] = useState('all');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    class: '10',
    description: '',
    color: 'blue',
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadSubjects = async () => {
    setLoading(true);
    try {
      const res = await libraryApi.getSubjects(
        filterClass !== 'all' ? { class: filterClass } : {}
      );
      setSubjects(res.subjects || []);
    } catch {
      setMessage({ type: 'error', text: 'Failed to load subjects.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, [filterClass]);

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', class: filterClass !== 'all' ? filterClass : '10', description: '', color: 'blue' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    if (!form.name.trim()) return;

    try {
      if (editingId) {
        await adminApi.updateSubject(editingId, { ...form, class: Number(form.class) });
        setMessage({ type: 'success', text: 'Subject updated successfully.' });
      } else {
        await adminApi.createSubject({ ...form, class: Number(form.class) });
        setMessage({ type: 'success', text: 'Subject created successfully.' });
      }
      resetForm();
      loadSubjects();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Unable to save subject.',
      });
    }
  };

  const handleEdit = (sub) => {
    setEditingId(sub._id);
    setForm({
      name: sub.name,
      class: String(sub.class),
      description: sub.description || '',
      color: sub.color || 'blue',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (sub) => {
    setMessage({ type: '', text: '' });
    try {
      await adminApi.deleteSubject(sub._id);
      setMessage({ type: 'success', text: `Deleted "${sub.name}" (Class ${sub.class}).` });
      loadSubjects();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Cannot delete subject.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          Manage Subjects
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Add or modify subjects for any class (5–10). Changes immediately reflect on student pages.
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

      {/* Add / Edit Subject Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {editingId ? 'Edit Subject' : 'Add New Subject'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
              Subject Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Mathematics, Science, Computer Science"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
              Class *
            </label>
            <select
              value={form.class}
              onChange={(e) => setForm({ ...form, class: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
            >
              {[5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  Class {n}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
              Accent Color
            </label>
            <select
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium capitalize text-slate-900 dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
            >
              {COLORS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600 dark:text-slate-300">
              Description (Optional)
            </label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief overview of topics covered in this subject"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? 'Save Subject' : 'Add Subject'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Filter & List */}
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Configured Subjects ({subjects.length})
        </h2>
        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 dark:border-white/15 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">All Classes (5–10)</option>
          {[5, 6, 7, 8, 9, 10].map((n) => (
            <option key={n} value={n}>
              Class {n}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState label="Loading subjects..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((sub) => (
            <div
              key={sub._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                    Class {sub.class}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {sub.materialCount || 0} materials
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">{sub.name}</h3>
                {sub.description && (
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{sub.description}</p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => handleEdit(sub)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(sub)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
