import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { AppLogo } from './AppLogo';

export const Footer = () => {
  return (
    <footer className="relative overflow-hidden border-t border-indigo-900/40 bg-gradient-to-b from-slate-950 via-brand-950 to-slate-950 text-slate-300">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* School / Library Brand */}
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <AppLogo className="h-10 w-10 rounded-2xl" />
              <div>
                <span className="block font-display text-lg font-extrabold">SCO Lib</span>
                <span className="text-xs text-cyan-300/90">Your Knowledge, Your Future</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Shri Channaveereshwar Online Library provides free, organized digital study notes,
              previous question papers, model papers, and important questions for Classes 5 to 10.
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-white">
              Explore Library
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/classes" className="transition hover:text-cyan-300">
                  All Classes (5–10)
                </Link>
              </li>
              <li>
                <Link to="/notes" className="transition hover:text-cyan-300">
                  Chapter-wise Notes
                </Link>
              </li>
              <li>
                <Link to="/question-papers" className="transition hover:text-cyan-300">
                  Previous & Model Papers
                </Link>
              </li>
              <li>
                <Link to="/search" className="transition hover:text-cyan-300">
                  Search & Filter Materials
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-cyan-300">
                  About School & Library
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Class Links */}
          <div>
            <h4 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-white">
              Browse by Class
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              {[5, 6, 7, 8, 9, 10].map((num) => (
                <Link
                  key={num}
                  to={`/classes/${num}`}
                  className="rounded-lg bg-white/5 px-2.5 py-1.5 text-slate-300 transition hover:bg-indigo-500/25 hover:text-white"
                >
                  Class {num}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact & Admin */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              School & Support
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>Shri Channaveereshwar School Campus, Digital Knowledge Wing</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-cyan-400" />
                <span>library@scolibrary.edu.in</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-cyan-400" />
                <span>Mon – Sat, 8:30 AM – 4:30 PM</span>
              </li>
            </ul>
            <div className="pt-2">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-950/70 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition hover:border-cyan-400/60 hover:bg-indigo-900 hover:text-white"
              >
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
                <span>Administrator Portal</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Shri Channaveereshwar Online Library (SCO Lib). All rights reserved.
          </p>
          <p>Open Student Access • Classes 5 to 10</p>
        </div>
      </div>
    </footer>
  );
};
