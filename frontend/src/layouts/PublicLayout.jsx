import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { MathBackground } from '../components/MathBackground';

export const PublicLayout = () => {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#f6f8ff] text-slate-900 transition-colors duration-300 dark:bg-[#070b19] dark:text-slate-100">
      <MathBackground />
      <Navbar />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
      <ScrollRestoration />
    </div>
  );
};
