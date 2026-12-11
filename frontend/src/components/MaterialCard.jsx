import { BookOpen, Download, ExternalLink, Eye, FileText, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
import { parseGoogleDriveUrl, resolveThumbnailUrl } from '../services/googleDrive';
import { libraryApi } from '../services/api';
import { staggerItem } from '../animations/motionPresets';

const CATEGORY_STYLES = {
  Notes:
    'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-500/30',
  'Question Paper':
    'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-500/30',
  'Model Paper':
    'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-950/80 dark:text-violet-300 dark:border-violet-500/30',
  'Important Questions':
    'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-500/30',
};

const COVER_GRADIENTS = [
  'from-indigo-600 via-blue-600 to-cyan-500',
  'from-emerald-600 via-teal-500 to-cyan-500',
  'from-violet-600 via-purple-600 to-indigo-500',
  'from-amber-500 via-orange-500 to-rose-500',
];

export const MaterialCard = ({ material, onPreview, index = 0 }) => {
  const driveLinks = material.driveLinks?.isValid
    ? material.driveLinks
    : parseGoogleDriveUrl(material.googleDriveUrl);

  const thumbUrl = resolveThumbnailUrl(material.thumbnail);
  const subjectName = material.subject?.name || material.subjectName || 'Subject';
  const categoryBadge =
    CATEGORY_STYLES[material.category] || 'bg-slate-100 text-slate-700 border-slate-200';
  const coverGradient = COVER_GRADIENTS[(material.class + index) % COVER_GRADIENTS.length];

  const handleTrack = (action) => {
    libraryApi.trackMaterialAction(material._id, action).catch(() => {});
  };

  return (
    <motion.article
      variants={staggerItem}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-sm backdrop-blur-xl transition-shadow duration-300 hover:border-indigo-200 hover:shadow-card dark:border-white/10 dark:bg-slate-900/80 dark:hover:border-cyan-400/40"
    >
      {/* Thumbnail or Rich Cover */}
      <div className="relative h-36 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={material.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-br ${coverGradient} p-4 text-white`}
          >
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-xl" />
            <div className="flex items-center justify-between">
              <span className="rounded-xl bg-white/20 px-2.5 py-1 text-xs font-bold backdrop-blur-md">
                Class {material.class}
              </span>
              <FileText className="h-6 w-6 text-white/85" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white/85">{subjectName}</p>
              <p className="line-clamp-1 text-sm font-bold text-white">
                {material.chapter || material.category}
              </p>
            </div>
          </div>
        )}

        {thumbUrl && (
          <span className="absolute left-3 top-3 rounded-xl bg-slate-900/75 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md">
            Class {material.class}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${categoryBadge}`}>
            {material.category}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100/90 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <BookOpen className="h-3 w-3 text-indigo-500 dark:text-cyan-400" />
            {subjectName}
          </span>
        </div>

        <h3 className="line-clamp-2 text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700 dark:text-white dark:group-hover:text-cyan-300">
          {material.title}
        </h3>

        {material.chapter && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Layers className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>{material.chapter}</span>
          </p>
        )}

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {material.description}
        </p>

        {/* Stats */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5 text-indigo-500 dark:text-cyan-400" />
            {material.views || 0} views
          </span>
          <span className="inline-flex items-center gap-1">
            <Download className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
            {material.downloads || 0} downloads
          </span>
        </div>

        {/* Actions */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              handleTrack('view');
              onPreview?.(material);
            }}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-50 px-2.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/80 dark:text-indigo-300 dark:hover:bg-indigo-900"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview</span>
          </button>

          <a
            href={driveLinks.viewUrl || material.googleDriveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleTrack('view')}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Open</span>
          </a>

          <a
            href={driveLinks.downloadUrl || material.googleDriveUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleTrack('download')}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-2.5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PDF</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
};
