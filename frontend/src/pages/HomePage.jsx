import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  FileCheck2,
  FileText,
  FlaskConical,
  GraduationCap,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { libraryApi } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { fadeUp, staggerContainer } from '../animations/motionPresets';
import { ClassCard } from '../components/ClassCard';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialPreviewModal } from '../components/MaterialPreviewModal';
import { CardSkeletonGrid } from '../components/LoadingState';
import { EmptyState } from '../components/EmptyState';
import { WhyChooseSection } from '../sections/WhyChooseSection';
import { SubjectHighlightsSection } from '../sections/SubjectHighlightsSection';

export const HomePage = () => {
  useDocumentTitle(
    'Home',
    'Shri Channaveereshwar Online Library (SCO Lib) – Your Knowledge, Your Future. Class 5 to 10 notes, previous question papers, and model papers.'
  );

  const initialCached = libraryApi.getCached('/materials/highlights');
  const [data, setData] = useState(initialCached);
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState('');
  const [previewMaterial, setPreviewMaterial] = useState(null);

  useEffect(() => {
    let active = true;
    libraryApi
      .getHighlights()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active && !initialCached) {
          setError(err.response?.data?.message || 'Unable to connect to library database.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Section (Fast, Zero-WebGL, Modern Glass Bento) */}
      <section className="relative overflow-hidden pb-14 pt-10 sm:pb-20 sm:pt-14">
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/80 px-4 py-1.5 text-xs font-bold text-indigo-700 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-slate-900/75 dark:text-cyan-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span>Digital School Library • Classes 5 to 10</span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.25rem]">
              Shri Channaveereshwar{' '}
              <span className="gradient-text">Online Library</span>
            </h1>

            <p className="mt-3 text-lg font-bold text-indigo-700 dark:text-cyan-300 sm:text-xl">
              &ldquo;Your Knowledge, Your Future&rdquo;
            </p>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Access chapter-wise study notes, previous question papers, model papers, and important
              questions for Class 5 through Class 10—completely free with instant Google Drive PDF
              preview and download.
            </p>

            {/* Primary & Secondary CTA */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to="/search"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-brand-500 to-cyan-600 px-6 py-3.5 text-sm font-bold text-white shadow-glow transition duration-300 hover:-translate-y-0.5 hover:brightness-110"
              >
                <Search className="h-4 w-4" />
                <span>Explore Library</span>
              </Link>
              <Link
                to="/classes"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/80 bg-white/85 px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-white hover:text-indigo-700 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800"
              >
                <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-cyan-400" />
                <span>Browse Classes</span>
              </Link>
            </div>

            {/* Live Stats Strip */}
            {data?.stats && (
              <div className="mt-8 grid max-w-md grid-cols-3 gap-3 rounded-3xl border border-white/80 bg-white/75 p-4 shadow-glass backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75">
                <div>
                  <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {data.stats.totalClasses || 6}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Classes (5–10)</p>
                </div>
                <div className="border-l border-slate-200/80 pl-3 dark:border-white/10">
                  <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    {data.stats.totalSubjects || 0}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Subjects</p>
                </div>
                <div className="border-l border-slate-200/80 pl-3 dark:border-white/10">
                  <p className="font-display text-xl font-extrabold text-indigo-600 dark:text-cyan-400">
                    {data.stats.totalMaterials || 0}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">PDF Resources</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Fast Quick-Jump Library Hub Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-white/80 bg-white/80 p-6 shadow-card backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
                    Quick Jump
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    SCO Lib Study Hub
                  </h2>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-sm">
                  <BookOpen className="h-5 w-5" />
                </div>
              </div>

              {/* Class Quick Pills */}
              <div className="mt-5">
                <p className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  Select Your Class (5th – 10th)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[5, 6, 7, 8, 9, 10].map((num) => (
                    <Link
                      key={num}
                      to={`/classes/${num}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-2.5 text-xs font-bold text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:border-cyan-400/50 dark:hover:bg-slate-800"
                    >
                      <span>Class {num}</span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {num <= 7 ? 'Pri' : 'High'}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Category Quick Links */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 dark:border-white/10">
                <Link
                  to="/notes"
                  className="flex items-center gap-2 rounded-xl bg-indigo-50/80 px-3 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300"
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>Study Notes</span>
                </Link>
                <Link
                  to="/question-papers"
                  className="flex items-center gap-2 rounded-xl bg-emerald-50/80 px-3 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300"
                >
                  <FileCheck2 className="h-4 w-4 shrink-0" />
                  <span>Question Papers</span>
                </Link>
                <Link
                  to="/search?subject=Mathematics"
                  className="flex items-center gap-2 rounded-xl bg-amber-50/80 px-3 py-2.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100 dark:bg-amber-950/70 dark:text-amber-300"
                >
                  <Calculator className="h-4 w-4 shrink-0" />
                  <span>Mathematics</span>
                </Link>
                <Link
                  to="/search?subject=Science"
                  className="flex items-center gap-2 rounded-xl bg-cyan-50/80 px-3 py-2.5 text-xs font-bold text-cyan-800 transition hover:bg-cyan-100 dark:bg-cyan-950/70 dark:text-cyan-300"
                >
                  <FlaskConical className="h-4 w-4 shrink-0" />
                  <span>Science & Geo</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {error && (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-4 text-sm font-medium text-rose-700 backdrop-blur">
            {error}
          </div>
        </div>
      )}

      {/* Available Classes Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
              Select Your Standard
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Available Classes (Class 5 – Class 10)
            </h2>
          </div>
          <Link
            to="/classes"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/80 px-3.5 py-2 text-sm font-bold text-indigo-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-indigo-700 dark:border dark:border-white/10 dark:bg-slate-900/80 dark:text-cyan-400 dark:hover:bg-slate-800"
          >
            <span>View all classes</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-44 animate-pulse rounded-3xl bg-white/70 p-5 shadow-sm dark:bg-slate-900/60" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
          >
            {(data?.classes || []).map((cls) => (
              <ClassCard key={cls._id || cls.classNumber} classInfo={cls} />
            ))}
          </motion.div>
        )}
      </section>

      {/* Popular Study Materials */}
      <section className="border-y border-white/60 bg-white/45 py-14 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <TrendingUp className="h-3.5 w-3.5" />
                Most Accessed
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                Popular Study Materials
              </h2>
            </div>
            <Link
              to="/search?sort=popular"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 dark:text-cyan-400"
            >
              <span>Explore popular</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8">
            {loading ? (
              <CardSkeletonGrid count={3} />
            ) : data?.popularMaterials?.length ? (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {data.popularMaterials.map((mat, idx) => (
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
                title="No study materials published yet"
                description="Once the administrator adds notes and question papers, the most popular resources will appear here."
              />
            )}
          </div>
        </div>
      </section>

      {/* Recently Added Notes */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-400">
              <BookOpen className="h-3.5 w-3.5" />
              Freshly Updated
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
              Recently Added Notes
            </h2>
          </div>
          <Link
            to="/notes"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 dark:text-cyan-400"
          >
            <span>Browse all notes</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <CardSkeletonGrid count={3} />
          ) : data?.recentNotes?.length ? (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {data.recentNotes.map((mat, idx) => (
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
              title="No notes available yet"
              description="Chapter-wise notes added by teachers and administrators will show up here."
            />
          )}
        </div>
      </section>

      {/* Previous & Model Question Papers */}
      <section className="border-y border-white/60 bg-indigo-50/40 py-14 backdrop-blur-md dark:border-white/10 dark:bg-indigo-950/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <FileText className="h-3.5 w-3.5" />
                Exam Preparation
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                Previous Question Papers & Model Papers
              </h2>
            </div>
            <Link
              to="/question-papers"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 dark:text-cyan-400"
            >
              <span>All question papers</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8">
            {loading ? (
              <CardSkeletonGrid count={3} />
            ) : data?.questionPapers?.length ? (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {data.questionPapers.map((mat, idx) => (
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
                title="No question papers added yet"
                description="Previous year question papers and model papers will appear here once uploaded."
              />
            )}
          </div>
        </div>
      </section>

      {/* Browse by Subject */}
      <SubjectHighlightsSection subjects={data?.subjectHighlights || []} />

      {/* Why Choose SCO Lib */}
      <WhyChooseSection />

      {/* Preview Modal */}
      {previewMaterial && (
        <MaterialPreviewModal
          material={previewMaterial}
          onClose={() => setPreviewMaterial(null)}
        />
      )}
    </div>
  );
};
