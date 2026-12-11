import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  FilePlus2,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { AppLogo } from '../components/AppLogo';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/materials/new', label: 'Add Material', icon: FilePlus2 },
  { to: '/admin/materials', label: 'Manage Materials', icon: Library, end: true },
  { to: '/admin/subjects', label: 'Manage Subjects', icon: FolderKanban },
  { to: '/admin/classes', label: 'Manage Classes', icon: GraduationCap },
];

export const AdminLayout = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <Link to="/admin" className="mb-8 flex items-center gap-3">
          <AppLogo className="h-10 w-10 rounded-xl" />
          <div>
            <span className="block font-display text-base font-extrabold text-white">
              SCO Lib
            </span>
            <span className="text-[11px] font-medium text-slate-400">Admin Console</span>
          </div>
        </Link>

        <nav className="space-y-1.5" aria-label="Admin navigation">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-800 pt-5">
        <div className="rounded-xl bg-slate-900 px-3.5 py-2.5">
          <p className="text-xs font-semibold text-white">{admin?.username || 'Administrator'}</p>
          <p className="truncate text-[11px] text-slate-400">{admin?.email}</p>
        </div>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>View Public Library</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600/15 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-600 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900 transition-colors duration-300 dark:bg-[#070b19] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-slate-950 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 bg-slate-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end p-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-slate-950 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 dark:border-white/15 dark:text-slate-200"
          >
            <Menu className="h-4 w-4" />
            <span>Admin Menu</span>
          </button>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/admin/materials/new" className="rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white">
              + Add Material
            </Link>
          </div>
        </header>

        <div className="hidden items-center justify-end border-b border-slate-200/80 bg-white/75 px-8 py-3 backdrop-blur dark:border-white/10 dark:bg-slate-950/75 lg:flex">
          <ThemeToggle showLabel />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
