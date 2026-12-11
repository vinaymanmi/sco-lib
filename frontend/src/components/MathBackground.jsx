import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const MATH_ITEMS = [
  { text: 'a² + b² = c²', top: '9%', left: '5%', color: 'text-indigo-500/25 dark:text-indigo-400/25', size: 'text-lg sm:text-xl', dx: 18, dy: -24, dur: 11 },
  { text: 'x = (-b ± √(b² - 4ac)) / 2a', top: '16%', left: '62%', color: 'text-cyan-600/25 dark:text-cyan-400/25', size: 'text-sm sm:text-base', dx: -22, dy: 20, dur: 14 },
  { text: 'sin²θ + cos²θ = 1', top: '28%', left: '14%', color: 'text-violet-600/25 dark:text-violet-400/25', size: 'text-base sm:text-lg', dx: 20, dy: 18, dur: 12 },
  { text: 'A = πr²', top: '24%', left: '84%', color: 'text-amber-600/30 dark:text-amber-400/25', size: 'text-xl sm:text-2xl', dx: -16, dy: -20, dur: 10 },
  { text: '∑ n = n(n + 1) / 2', top: '44%', left: '72%', color: 'text-emerald-600/25 dark:text-emerald-400/25', size: 'text-base sm:text-lg', dx: -24, dy: 22, dur: 13 },
  { text: '(a + b)² = a² + 2ab + b²', top: '52%', left: '6%', color: 'text-indigo-600/25 dark:text-cyan-300/25', size: 'text-sm sm:text-base', dx: 24, dy: -16, dur: 15 },
  { text: 'y = mx + c', top: '66%', left: '80%', color: 'text-rose-500/25 dark:text-rose-400/25', size: 'text-lg sm:text-xl', dx: -18, dy: -22, dur: 11 },
  { text: '∫ f(x) dx', top: '74%', left: '16%', color: 'text-cyan-600/25 dark:text-cyan-400/25', size: 'text-xl sm:text-2xl', dx: 20, dy: 16, dur: 12 },
  { text: 'E = mc²', top: '85%', left: '64%', color: 'text-amber-600/30 dark:text-amber-400/25', size: 'text-lg sm:text-xl', dx: -15, dy: -18, dur: 10 },
  { text: 'π ≈ 3.14159', top: '37%', left: '42%', color: 'text-indigo-500/20 dark:text-indigo-300/20', size: 'text-sm sm:text-base', dx: 14, dy: -16, dur: 13 },
  { text: 'Δ = b² − 4ac', top: '61%', left: '44%', color: 'text-violet-500/20 dark:text-violet-300/20', size: 'text-sm sm:text-base', dx: -16, dy: 14, dur: 14 },
  { text: 'V = ⁴⁄₃πr³', top: '87%', left: '34%', color: 'text-emerald-600/25 dark:text-emerald-400/20', size: 'text-base sm:text-lg', dx: 18, dy: -14, dur: 12 },
];

export const MathBackground = () => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) setReducedMotion(true);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Aurora Color Glow */}
      <div className="aurora-bg absolute inset-0 animate-aurora-slow" />

      {/* Subtle Coordinate Grid */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(99, 102, 241, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Animated SVG Trigonometric Waves & Geometric Curves (pure GPU transforms) */}
      <svg
        className="absolute inset-0 h-full w-full opacity-30 dark:opacity-25"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="math-wave-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="math-wave-2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#10b981" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        <motion.path
          d="M -360 260 Q -180 120 0 260 T 360 260 T 720 260 T 1080 260 T 1440 260 T 1800 260"
          fill="none"
          stroke="url(#math-wave-1)"
          strokeWidth="2.5"
          animate={reducedMotion ? undefined : { x: [0, 360], y: [0, 14, 0] }}
          transition={{
            x: { duration: 14, repeat: Infinity, ease: 'linear' },
            y: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
          }}
        />

        <motion.path
          d="M -480 640 Q -240 500 0 640 T 480 640 T 960 640 T 1440 640 T 1920 640"
          fill="none"
          stroke="url(#math-wave-2)"
          strokeWidth="2"
          strokeDasharray="8 8"
          animate={reducedMotion ? undefined : { x: [0, -480], y: [0, -14, 0] }}
          transition={{
            x: { duration: 18, repeat: Infinity, ease: 'linear' },
            y: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          }}
        />

        {/* Rotating Geometric Polygon Accents */}
        <g transform="translate(1240 180)">
          <motion.circle
            cx="0"
            cy="0"
            r="90"
            fill="none"
            stroke="rgba(79,70,229,0.22)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          />
        </g>
        <g transform="translate(190 750)">
          <motion.polygon
            points="0,-60 60,45 -60,45"
            fill="none"
            stroke="rgba(6,182,212,0.24)"
            strokeWidth="2"
            animate={reducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
          />
        </g>
      </svg>

      {/* Floating Mathematical Formulas */}
      {MATH_ITEMS.map((item) => (
        <motion.span
          key={item.text}
          style={{ top: item.top, left: item.left }}
          className={`absolute font-display font-bold tracking-wide ${item.color} ${item.size}`}
          animate={
            reducedMotion
              ? undefined
              : {
                  x: [0, item.dx, 0],
                  y: [0, item.dy, 0],
                  opacity: [0.65, 1, 0.65],
                }
          }
          transition={{
            duration: item.dur,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {item.text}
        </motion.span>
      ))}
    </div>
  );
};

export default MathBackground;
