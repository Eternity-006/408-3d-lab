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

/** Subject-aware accent palette (RGB triplets for `rgb(var(--accent-rgb) / a)`). */
const ACCENTS: Record<'coa' | 'ds' | 'os' | 'cn' | 'grand', { light: string; dark: string }> = {
  coa: { light: '37 99 235', dark: '96 165 250' },
  ds: { light: '5 150 105', dark: '52 211 153' },
  os: { light: '124 58 237', dark: '167 139 250' },
  cn: { light: '217 119 6', dark: '251 191 36' },
  grand: { light: '79 70 229', dark: '129 140 248' },
};

const SPLASH_KEY = '408-lab-splash-shown';

const SplashScreen: React.FC<{ leaving: boolean }> = ({ leaving }) => (
  <div
    className={`fixed inset-0 z-[100] flex items-center justify-center bg-[var(--app-bg)] transition-opacity duration-500 ease-out-expo ${
      leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'
    }`}
  >
    <div className="flex flex-col items-center gap-5 animate-scale-in">
      <div className="relative">
        <div className="absolute -inset-6 rounded-[28px] bg-accent/15 blur-2xl animate-breathe" />
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 flex items-center justify-center shadow-float">
          <span className="font-mono text-lg font-bold tracking-tight text-white dark:text-slate-900">408</span>
        </div>
      </div>
      <div className="text-center space-y-1">
        <div className="text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white">408 · 3D 复习实验室</div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 tracking-wide">计组 · 数据结构 · 操作系统 · 计网</div>
      </div>
      <div className="w-40 h-[2px] rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
        <div className="h-full w-full origin-left bg-accent animate-splash-bar" />
      </div>
    </div>
  </div>
);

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
      {splash !== 'gone' && <SplashScreen leaving={splash === 'leaving'} />}
    </div>
  );
}
