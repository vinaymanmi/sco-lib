import { BookOpen, CheckCircle2, Cloud, Download, Search, ShieldCheck, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerContainer, staggerItem } from '../animations/motionPresets';

const BENEFITS = [
  {
    icon: BookOpen,
    title: 'Class 5 to 10 Organized Shelf',
    description: 'Every class and subject is cleanly structured so students find notes in seconds.',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    icon: Cloud,
    title: 'Instant Google Drive PDFs',
    description: 'Preview documents directly on the site or open and download via Google Drive.',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    icon: Search,
    title: 'Smart Search & Filters',
    description: 'Search by chapter, topic, subject, class, or paper type with zero friction.',
    color: 'from-violet-500 to-purple-600',
  },
  {
    icon: CheckCircle2,
    title: 'No Student Login Needed',
    description: 'Students can read and download verified school resources right away without sign-up.',
    color: 'from-amber-500 to-orange-600',
  },
  {
    icon: Smartphone,
    title: 'Mobile & Tablet Friendly',
    description: 'Designed to work smoothly on Android phones, iPhones, tablets, and school laptops.',
    color: 'from-rose-500 to-pink-600',
  },
  {
    icon: ShieldCheck,
    title: 'Curated by School Faculty',
    description: 'All notes, model papers, and question banks are reviewed and published by admins.',
    color: 'from-cyan-500 to-sky-600',
  },
];

export const WhyChooseSection = () => {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white/80 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700 backdrop-blur dark:border-white/15 dark:bg-slate-900/75 dark:text-cyan-300">
          <Download className="h-3.5 w-3.5" />
          Built for Students
        </span>
        <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          Why Choose SCO Lib?
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          A focused, distraction-free digital library crafted for Shri Channaveereshwar students from Class 5 to Class 10.
        </p>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {BENEFITS.map((item) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              variants={staggerItem}
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="rounded-3xl border border-white/80 bg-white/85 p-6 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-card dark:border-white/10 dark:bg-slate-900/75"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-white shadow-sm`}
              >
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.description}</p>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
};
