import { X, ExternalLink, Download, FileText, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseGoogleDriveUrl } from '../services/googleDrive';
import { libraryApi } from '../services/api';

export const MaterialPreviewModal = ({ material, onClose }) => {
  if (!material) return null;

  const driveLinks = material.driveLinks?.isValid
    ? material.driveLinks
    : parseGoogleDriveUrl(material.googleDriveUrl);

  const handleTrack = (action) => {
    libraryApi.trackMaterialAction(material._id, action).catch(() => {});
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 backdrop-blur-sm sm:p-6"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl dark:border dark:border-white/10 dark:bg-slate-900"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-white/10">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                  Class {material.class}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {material.subject?.name || material.subjectName}
                </span>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  {material.category}
                </span>
              </div>
              <h3
                id="preview-modal-title"
                className="mt-1 truncate text-base font-bold text-slate-900 dark:text-white sm:text-lg"
              >
                {material.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={driveLinks.viewUrl || material.googleDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleTrack('view')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
              >
                <ExternalLink className="h-4 w-4" />
                <span className="hidden sm:inline">Open in New Tab</span>
              </a>
              <a
                href={driveLinks.downloadUrl || material.googleDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleTrack('download')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:text-sm"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Preview Iframe */}
          <div className="relative flex-1 bg-slate-100 dark:bg-slate-950">
            {driveLinks.previewUrl ? (
              <iframe
                src={driveLinks.previewUrl}
                title={material.title}
                className="h-full w-full border-0"
                allow="autoplay"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <FileText className="mb-3 h-12 w-12 text-slate-400" />
                <p className="text-sm font-medium text-slate-600">
                  Inline preview is unavailable for this link. Use &ldquo;Open in New Tab&rdquo; above.
                </p>
              </div>
            )}
          </div>

          {/* Footer Note */}
          <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Info className="h-4 w-4 shrink-0 text-brand-600" />
              <span>
                If the preview does not load, click <strong>Open in New Tab</strong> to view or download directly on Google Drive.
              </span>
            </span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
