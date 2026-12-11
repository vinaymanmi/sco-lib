import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Download, Share, Smartphone, Sparkles, X } from 'lucide-react';
import { AppLogo } from './AppLogo';

const isStandaloneApp = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true
  );
};

const detectPlatform = () => {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  if (/android/i.test(ua)) return 'android';
  return 'desktop';
};

export const InstallAppModal = () => {
  const [open, setOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__scoInstallPrompt : null
  );
  const [showManualSteps, setShowManualSteps] = useState(false);
  const [installStatus, setInstallStatus] = useState('');
  const platform = detectPlatform();

  useEffect(() => {
    if (isStandaloneApp()) return undefined;

    // Show install popup on every page load / refresh
    const timer = setTimeout(() => {
      setOpen(true);
    }, 500);

    const onPromptReady = () => {
      if (window.__scoInstallPrompt) {
        setDeferredPrompt(window.__scoInstallPrompt);
      }
    };

    const onBeforeInstall = (e) => {
      e.preventDefault();
      window.__scoInstallPrompt = e;
      setDeferredPrompt(e);
    };

    const onAppInstalled = () => {
      window.__scoInstallPrompt = null;
      setDeferredPrompt(null);
      setInstallStatus('SCO Lib App installed! You can launch it from your home screen.');
      setTimeout(() => setOpen(false), 1800);
    };

    window.addEventListener('sco-install-prompt-ready', onPromptReady);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('sco-install-prompt-ready', onPromptReady);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || window.__scoInstallPrompt;
    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') {
          window.__scoInstallPrompt = null;
          setDeferredPrompt(null);
          setInstallStatus('Installing SCO Lib App...');
        }
      } catch {
        setShowManualSteps(true);
      }
    } else {
      setShowManualSteps((prev) => !prev);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-app-title"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/70 bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/95"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close install popup"
              className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-4">
              <AppLogo className="h-16 w-16 shrink-0 rounded-2xl shadow-glow ring-2 ring-indigo-500/20" />
              <div className="min-w-0 pr-6">
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-cyan-300">
                  <Sparkles className="h-3 w-3" />
                  Install App
                </span>
                <h2
                  id="install-app-title"
                  className="mt-1 font-display text-xl font-extrabold text-slate-900 dark:text-white"
                >
                  SCO Lib Android & Web App
                </h2>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Shri Channaveereshwar Online Library
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Install <strong>SCO Lib</strong> on your phone or computer for 1-tap access to Class
              5–10 notes, previous question papers, and model papers right from your home screen.
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Smartphone className="h-3.5 w-3.5 text-indigo-500 dark:text-cyan-400" />
                Android WebAPK Ready
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Fast App Launch
              </span>
            </div>

            {installStatus && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{installStatus}</span>
              </div>
            )}

            {showManualSteps && !installStatus && (
              <div className="mt-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 text-xs text-slate-700 dark:border-indigo-500/30 dark:bg-indigo-950/50 dark:text-slate-200">
                {platform === 'ios' ? (
                  <p className="flex items-start gap-2 leading-relaxed">
                    <Share className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-cyan-400" />
                    <span>
                      On iPhone/iPad Safari, tap the <strong>Share</strong> icon at the bottom, then
                      select <strong>Add to Home Screen</strong>.
                    </span>
                  </p>
                ) : platform === 'android' ? (
                  <p className="leading-relaxed">
                    In Android Chrome, tap the <strong>⋮ (top-right menu)</strong> →{' '}
                    <strong>Install app</strong> (or <strong>Add to Home screen</strong>) to install
                    SCO Lib as an Android app.
                  </p>
                ) : (
                  <p className="leading-relaxed">
                    Click the <strong>Install icon</strong> in the right side of Chrome/Edge&apos;s
                    address bar (or open <strong>Menu ⋮ → Save and share → Install SCO Lib</strong>).
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-brand-500 to-cyan-600 px-5 py-3 text-sm font-bold text-white shadow-glow transition hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                <span>Install App Now</span>
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Later
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
