import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeToggle } from './ThemeToggle';
import { AppLogo } from './AppLogo';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/classes', label: 'Classes' },
  { to: '/notes', label: 'Notes' },
  { to: '/question-papers', label: 'Question Papers' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    setMobileOpen(false);
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/75 shadow-[0_4px_24px_rgba(30,27,75,0.05)] backdrop-blur-xl transition-colors duration-300 dark:border-white/10 dark:bg-slate-950/75 dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-2.5">
          <AppLogo className="h-10 w-10 rounded-2xl transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-tight">
            <span className="block font-display text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
              SCO Lib
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:block">
              Shri Channaveereshwar Online Library
            </span>
          </div>
        </Link>

        {/* Desktop Nav with Spring Active Pill */}
        <nav
          className="hidden items-center gap-1 rounded-2xl border border-slate-200/70 bg-slate-100/60 p-1 dark:border-white/10 dark:bg-slate-900/70 lg:flex"
          aria-label="Primary"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={`relative rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-indigo-700 dark:text-cyan-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-slate-800"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleQuickSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search notes, class, subject..."
              aria-label="Search study materials"
              className="w-48 rounded-xl border border-slate-200/80 bg-white/80 py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:w-60 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-900 xl:w-60"
            />
          </form>

          <Link
            to="/search"
            aria-label="Search library"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-700 transition hover:bg-white dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-200 md:hidden"
          >
            <Search className="h-4 w-4" />
          </Link>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-700 dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-200 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-slate-200/70 bg-white/95 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/95 lg:hidden"
          >
            <div className="space-y-3 px-4 py-4">
              <form onSubmit={handleQuickSearch} className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search notes, papers, chapters..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-900 dark:text-slate-100"
                />
              </form>

              <div className="grid grid-cols-2 gap-2">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-cyan-300'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>

              <ThemeToggle showLabel className="w-full py-2.5" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
