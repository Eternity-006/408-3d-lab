import React, { useEffect, useRef, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { TopNavbar } from './components/layout/TopNavbar';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { RightInspector } from './components/layout/RightInspector';
import { MobileBottomDock } from './components/layout/MobileBottomDock';
import { ProgressModal } from './components/layout/ProgressModal';
import { PastExamsModal } from './components/layout/PastExamsModal';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal';
import { WrongbookModal } from './components/layout/WrongbookModal';
import { SceneCanvas } from './components/three/SceneCanvas';

/** Subject-aware calibrated instrument accent palette (RGB triplets for `rgb(var(--accent-rgb) / a)`). */
const ACCENTS: Record<'coa' | 'ds' | 'os' | 'cn' | 'grand', { light: string; dark: string }> = {
  coa: { light: '29 78 216', dark: '96 165 250' },
  ds: { light: '4 120 87', dark: '52 211 153' },
  os: { light: '109 40 217', dark: '167 139 250' },
  cn: { light: '180 83 9', dark: '251 191 36' },
  grand: { light: '15 23 42', dark: '226 232 240' },
};

const SPLASH_KEY = '408-lab-splash-shown';

const SplashScreen: React.FC<{ leaving: boolean; isDark: boolean }> = ({ leaving, isDark }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.scale(dpr, dpr);

    const cx = w / 2;
    const cy = h / 2 - 22;
    const palette = isDark
      ? ['#60a5fa', '#34d399', '#a78bfa', '#fbbf24']
      : ['#1d4ed8', '#047857', '#6d28d9', '#b45309'];

    const count = prefersReduced ? 0 : Math.min(96, Math.max(48, Math.floor((w * h) / 14000)));
    const particles = Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2 + (i % 7) * 0.27;
      const startDist = Math.max(w, h) * (0.28 + ((i * 37) % 100) / 360);
      const endRadius = 42 + (i % 5) * 8;
      return {
        sx: cx + Math.cos(angle) * startDist,
        sy: cy + Math.sin(angle) * startDist,
        ex: cx + Math.cos(angle + 0.55) * endRadius,
        ey: cy + Math.sin(angle + 0.55) * endRadius,
        size: 1.5 + (i % 3) * 0.75,
        color: palette[i % 4],
        delay: (i % 12) * 0.018,
      };
    });

    if (particles.length === 0) return;

    let rafId = 0;
    const start = performance.now();
    const duration = 950;

    const tick = (now: number) => {
      const elapsed = (now - start) / duration;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const rawT = Math.min(1, Math.max(0, (elapsed - p.delay) / 0.78));
        const ease = 1 - Math.pow(1 - rawT, 4);
        const x = p.sx + (p.ex - p.sx) * ease;
        const y = p.sy + (p.ey - p.sy) * ease;
        const alpha = rawT < 0.15 ? rawT / 0.15 : rawT > 0.85 ? (1 - rawT) / 0.15 : 0.85;

        ctx.globalAlpha = Math.max(0, alpha * (isDark ? 0.8 : 0.65));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (elapsed < 1.15) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isDark]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[var(--app-bg)] transition-opacity duration-500 ease-out-expo ${
        leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex flex-col items-center gap-5 animate-scale-in">
        <div className="relative w-16 h-16 rounded-2xl bg-[#111418] dark:bg-[#eceff4] flex items-center justify-center border border-black/10 dark:border-white/20 shadow-soft">
          <span className="font-mono text-lg font-bold tracking-tight text-white dark:text-[#0a0c10]">408</span>
          <span className="absolute -right-1 -bottom-1 grid grid-cols-2 gap-[2px] p-[3px] rounded-md bg-[var(--app-bg)] border border-black/10 dark:border-white/15">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1d4ed8] dark:bg-[#60a5fa]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#047857] dark:bg-[#34d399]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#6d28d9] dark:bg-[#a78bfa]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#b45309] dark:bg-[#fbbf24]" />
          </span>
        </div>
        <div className="text-center space-y-1">
          <div className="text-[15px] font-semibold tracking-tight text-[#111418] dark:text-[#eceff4]">408 · 3D 复习实验室</div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tracking-wide">COA · DS · OS · CN</div>
        </div>
        <div className="w-36 h-[2px] rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
          <div className="h-full w-full origin-left bg-[#111418] dark:bg-[#eceff4] animate-splash-bar" />
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const theme = useAppStore((s) => s.theme);
  const activeSubject = useAppStore((s) => s.activeSubject);
  const activeModule = useAppStore((s) => s.activeModule);

  const [splash, setSplash] = useState<'show' | 'leaving' | 'gone'>(() => {
    try {
      return sessionStorage.getItem(SPLASH_KEY) ? 'gone' : 'show';
    } catch {
      return 'gone';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const key = activeModule === 'grand_408' ? 'grand' : activeSubject;
    const rgb = ACCENTS[key][theme === 'dark' ? 'dark' : 'light'];
    document.documentElement.style.setProperty('--accent-rgb', rgb);
  }, [activeSubject, activeModule, theme]);

  // Only collapse/expand sidebars automatically when crossing the 1024px breakpoint
  const prevCompactRef = useRef<boolean>(typeof window !== 'undefined' && window.innerWidth < 1024);
  useEffect(() => {
    const onResize = () => {
      const compact = window.innerWidth < 1024;
      if (compact !== prevCompactRef.current) {
        prevCompactRef.current = compact;
        useAppStore.getState().setLeftCollapsed(compact);
        useAppStore.getState().setRightCollapsed(compact);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (splash !== 'show') return;
    const t1 = window.setTimeout(() => setSplash('leaving'), 1150);
    const t2 = window.setTimeout(() => {
      setSplash('gone');
      try {
        sessionStorage.setItem(SPLASH_KEY, '1');
      } catch {
        // ignore
      }
    }, 1700);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [splash]);

  return (
    <div className="w-screen h-[100dvh] flex flex-col app-backdrop text-slate-900 dark:text-slate-100 overflow-hidden overscroll-none">
      <TopNavbar />
      <main className="flex-1 min-h-0 flex relative overflow-hidden">
        <LeftSidebar />
        <section className="flex-1 min-w-0 h-full relative">
          <SceneCanvas />
        </section>
        <RightInspector />
      </main>
      <MobileBottomDock />
      <ProgressModal />
      <PastExamsModal />
      <GlobalSearchModal />
      <WrongbookModal />
      {splash !== 'gone' && <SplashScreen leaving={splash === 'leaving'} isDark={theme === 'dark'} />}
    </div>
  );
}
