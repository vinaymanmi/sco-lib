import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  ImagePlus,
  Info,
  Loader2,
} from 'lucide-react';
import { adminApi, libraryApi } from '../services/api';
import { parseGoogleDriveUrl, resolveThumbnailUrl } from '../services/googleDrive';

export const MaterialForm = ({ initialData = null, onSubmit, submitLabel = 'Publish Material' }) => {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    class: initialData?.class ? String(initialData.class) : '10',
    subject: initialData?.subject?._id || initialData?.subject || '',
    chapter: initialData?.chapter || '',
    category: initialData?.category || 'Notes',
    description: initialData?.description || '',
    googleDriveUrl: initialData?.googleDriveUrl || '',
    thumbnail: initialData?.thumbnail || '',
    isPublished: initialData?.isPublished !== undefined ? initialData.isPublished : true,
  });

  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [error, setError] = useState('');
  const [previewInfo, setPreviewInfo] = useState(null);
  const [showLivePreview, setShowLivePreview] = useState(false);

  useEffect(() => {
    libraryApi
      .getCategories()
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingMeta(true);
    libraryApi
      .getSubjects({ class: form.class })
      .then((res) => {
        if (!active) return;
        const list = res.subjects || [];
        setSubjects(list);
        if (list.length > 0 && !list.some((s) => s._id === form.subject)) {
          setForm((prev) => ({ ...prev, subject: list[0]._id }));
        } else if (list.length === 0) {
          setForm((prev) => ({ ...prev, subject: '' }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingMeta(false);
      });

    return () => {
      active = false;
    };
  }, [form.class]);

  useEffect(() => {
    if (!form.googleDriveUrl.trim()) {
      setPreviewInfo(null);
      return;
    }
    setPreviewInfo(parseGoogleDriveUrl(form.googleDriveUrl));
  }, [form.googleDriveUrl]);

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append('thumbnail', file);
    setUploadingThumb(true);
    setError('');

    try {
      const res = await adminApi.uploadThumbnail(fd);
      setForm((prev) => ({ ...prev, thumbnail: res.thumbnailUrl }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload thumbnail image.');
    } finally {
      setUploadingThumb(false);
    }
  };

  const handlePreviewDrive = async () => {
    setError('');
    const localCheck = parseGoogleDriveUrl(form.googleDriveUrl);
    if (!localCheck.isValid) {
      setError(localCheck.error);
      setShowLivePreview(false);
      return;
    }

    try {
      const res = await adminApi.validateDriveLink(form.googleDriveUrl);
      setPreviewInfo(res.driveLinks);
      setShowLivePreview(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not validate Google Drive link.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Material title is required.');
      return;
    }
    if (!form.subject) {
      setError(`Please select a subject for Class ${form.class} (or create one first in Manage Subjects).`);
      return;
    }
    if (!form.description.trim()) {
      setError('Please enter a short description for students.');
      return;
    }

    const driveValidation = parseGoogleDriveUrl(form.googleDriveUrl);
    if (!driveValidation.isValid) {
      setError(driveValidation.error);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        class: Number(form.class),
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save study material.');
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions = categories.length
    ? categories.map((c) => c.name)
    : ['Notes', 'Question Paper', 'Model Paper', 'Important Questions'];

  const resolvedThumb = resolveThumbnailUrl(form.thumbnail);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Sharing Permission Guidance */}
      <div className="flex items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50/70 p-4 text-sm text-brand-900 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-100">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-cyan-400" />
        <div>
          <p className="font-bold">Google Drive Sharing Requirement</p>
          <p className="mt-0.5 text-xs leading-relaxed text-brand-800 dark:text-indigo-200">
            Before publishing, ensure the PDF in Google Drive has sharing set to{' '}
            <strong>&ldquo;Anyone with the link – Viewer&rdquo;</strong> so students can preview and
            download it without permission errors. Only metadata and the Google Drive URL are stored
            in MongoDB.
          </p>
        </div>
      </div>

      <div className="grid gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Material Title *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Class 10 Mathematics Quadratic Equations Complete Notes"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Class (5–10) *
          </label>
          <select
            value={form.class}
            onChange={(e) => setForm({ ...form, class: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
          >
            {[5, 6, 7, 8, 9, 10].map((num) => (
              <option key={num} value={num}>
                Class {num}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              Subject *
            </label>
            <Link to="/admin/subjects" className="text-[11px] font-semibold text-brand-600 hover:underline dark:text-cyan-400">
              + Manage Subjects
            </Link>
          </div>
          <select
            required
            disabled={loadingMeta}
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
          >
            {subjects.length === 0 ? (
              <option value="">No subjects for Class {form.class} — create one first</option>
            ) : (
              subjects.map((sub) => (
                <option key={sub._id} value={sub._id}>
                  {sub.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Category *
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Chapter Name (Optional)
          </label>
          <input
            type="text"
            value={form.chapter}
            onChange={(e) => setForm({ ...form, chapter: e.target.value })}
            placeholder="e.g., Chapter 4 or Full Syllabus"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Description *
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Summarize what topics, solved examples, or exam year this PDF covers..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
          />
        </div>

        {/* Google Drive URL + Preview Before Publishing */}
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Google Drive PDF URL *
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              required
              value={form.googleDriveUrl}
              onChange={(e) => setForm({ ...form, googleDriveUrl: e.target.value })}
              placeholder="https://drive.google.com/file/d/FILE_ID/view"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
            />
            <button
              type="button"
              onClick={handlePreviewDrive}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100 dark:border-indigo-500/30 dark:bg-indigo-950/70 dark:text-cyan-300 dark:hover:bg-indigo-900 sm:text-sm"
            >
              <Eye className="h-4 w-4" />
              <span>Preview Link</span>
            </button>
          </div>

          {form.googleDriveUrl && previewInfo && (
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
              {previewInfo.isValid ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Valid Google Drive link (ID: {previewInfo.fileId})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-rose-600 dark:text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {previewInfo.error}
                </span>
              )}
              {previewInfo.isValid && (
                <a
                  href={previewInfo.viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline dark:text-cyan-400"
                >
                  <span>Test in New Tab</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}

          {showLivePreview && previewInfo?.isValid && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-white/15 dark:bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200">
                <span className="flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
                  Pre-Publish Google Drive Preview
                </span>
                <button
                  type="button"
                  onClick={() => setShowLivePreview(false)}
                  className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Hide Preview
                </button>
              </div>
              <iframe
                src={previewInfo.previewUrl}
                title="Google Drive Pre-Publish Preview"
                className="h-80 w-full border-0"
              />
            </div>
          )}
        </div>

        {/* Optional Thumbnail URL or Upload */}
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Cover Image / Thumbnail URL (Optional)
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              value={form.thumbnail}
              onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
              placeholder="Paste image URL or upload an image file"
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950"
            />
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
              {uploadingThumb ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
              )}
              <span>{uploadingThumb ? 'Uploading...' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleThumbnailUpload}
                className="hidden"
              />
            </label>
          </div>
          {resolvedThumb && (
            <div className="mt-3 flex items-center gap-3">
              <img
                src={resolvedThumb}
                alt="Thumbnail preview"
                className="h-16 w-28 rounded-xl border border-slate-200 object-cover dark:border-white/15"
              />
              <button
                type="button"
                onClick={() => setForm({ ...form, thumbnail: '' })}
                className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
              >
                Remove Thumbnail
              </button>
            </div>
          )}
        </div>

        {/* Publish Toggle */}
        <div className="sm:col-span-2">
          <label className="inline-flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-white/20 dark:bg-slate-950"
            />
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Publish immediately so students can view this material
            </span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          to="/admin/materials"
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{submitting ? 'Saving...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
};
