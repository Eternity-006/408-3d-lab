import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  Award,
  BookMarked,
  Moon,
  PanelLeft,
  PanelRight,
  Search,
  Sun,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { SUBJECTS } from '../../data/subjects';
import { COA_MODULES } from '../../data/coaModules';
import { CN_MODULES } from '../../data/cnModules';
import { DS_MODULES } from '../../data/dsModules';
import { OS_MODULES } from '../../data/osModules';

const SUBJECT_META: Record<string, { full: string; pts: string }> = {
  coa: { full: '计算机组成原理', pts: '45 分' },
  ds: { full: '数据结构', pts: '45 分' },
  os: { full: '操作系统', pts: '35 分' },
  cn: { full: '计算机网络', pts: '25 分' },
};

/** Tiny circular progress ring */
const ProgressRing: React.FC<{ pct: number }> = ({ pct }) => {
  const r = 7;
  const c = 2 * Math.PI * r;
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" className="-rotate-90 shrink-0">
      <circle cx="9" cy="9" r={r} fill="none" strokeWidth="2.2" className="stroke-slate-200 dark:stroke-white/10" />
      <circle
        cx="9"
        cy="9"
        r={r}
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="stroke-accent transition-[stroke-dashoffset] duration-700 ease-out-expo"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct / 100)}
      />
    </svg>
  );
};

/** Bespoke 2x2 four-subject dot matrix icon */
const FourDotIcon: React.FC<{ inverted?: boolean }> = ({ inverted }) => (
  <span className="grid grid-cols-2 gap-[2px] shrink-0" aria-hidden="true">
    <span className={`w-[4.5px] h-[4.5px] rounded-full ${inverted ? 'bg-[#60a5fa] dark:bg-[#1d4ed8]' : 'bg-[#1d4ed8] dark:bg-[#60a5fa]'}`} />
    <span className={`w-[4.5px] h-[4.5px] rounded-full ${inverted ? 'bg-[#34d399] dark:bg-[#047857]' : 'bg-[#047857] dark:bg-[#34d399]'}`} />
    <span className={`w-[4.5px] h-[4.5px] rounded-full ${inverted ? 'bg-[#a78bfa] dark:bg-[#6d28d9]' : 'bg-[#6d28d9] dark:bg-[#a78bfa]'}`} />
    <span className={`w-[4.5px] h-[4.5px] rounded-full ${inverted ? 'bg-[#fbbf24] dark:bg-[#b45309]' : 'bg-[#b45309] dark:bg-[#fbbf24]'}`} />
  </span>
);

const IconButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }
> = ({ className = '', active, children, ...rest }) => (
  <button
    {...rest}
    className={`h-8 min-w-8 px-2 rounded-lg inline-flex items-center justify-center gap-1.5 text-[12px] font-medium whitespace-nowrap ${
      active
        ? 'bg-slate-900/[0.06] text-slate-900 dark:bg-white/10 dark:text-white'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-900/[0.05] dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/[0.07]'
    } ${className}`}
  >
    {children}
  </button>
);

export const TopNavbar: React.FC = () => {
  const activeSubject = useAppStore((s) => s.activeSubject);
  const activeModule = useAppStore((s) => s.activeModule);
  const setActiveSubject = useAppStore((s) => s.setActiveSubject);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const masteryMap = useAppStore((s) => s.masteryMap);
  const quizResults = useAppStore((s) => s.quizResults);
  const setProgressModalOpen = useAppStore((s) => s.setProgressModalOpen);
  const setPastExamsModalOpen = useAppStore((s) => s.setPastExamsModalOpen);
  const setSearchModalOpen = useAppStore((s) => s.setSearchModalOpen);
  const setWrongbookModalOpen = useAppStore((s) => s.setWrongbookModalOpen);
  const leftCollapsed = useAppStore((s) => s.leftCollapsed);
  const rightCollapsed = useAppStore((s) => s.rightCollapsed);
  const setLeftCollapsed = useAppStore((s) => s.setLeftCollapsed);
  const setRightCollapsed = useAppStore((s) => s.setRightCollapsed);

  const isGrand = activeModule === 'grand_408';
  const isCn = activeSubject === 'cn';
  const isDs = activeSubject === 'ds';
  const isOs = activeSubject === 'os';
  const activeModules = isCn ? CN_MODULES : isDs ? DS_MODULES : isOs ? OS_MODULES : COA_MODULES;
  const masteredCount = activeModules.filter((m) => masteryMap[m.id] === 'mastered').length;
  const pct = Math.round((masteredCount / activeModules.length) * 100);
  const wrongCount = Object.values(quizResults).filter((r) => !r.correct).length;

  // ---- Sliding segmented indicator ----
  const navRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const activeKey = isGrand ? 'grand' : activeSubject;

  useLayoutEffect(() => {
    const measure = () => {
      const btn = btnRefs.current[activeKey];
      const nav = navRef.current;
      if (!btn || !nav) return;
      const nb = nav.getBoundingClientRect();
      const bb = btn.getBoundingClientRect();
      setIndicator({ left: bb.left - nb.left, width: bb.width });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [activeKey]);

  const meta = SUBJECT_META[activeSubject];

  return (
    <header className="h-12 shrink-0 chrome-surface border-b flex items-center justify-between gap-3 px-2.5 z-30">
      {/* Left: brand */}
      <div className="flex items-center gap-2 min-w-0">
        <IconButton onClick={() => setLeftCollapsed(!leftCollapsed)} title="展开/收起章节侧栏" aria-label="展开/收起章节侧栏">
          <PanelLeft className="w-4 h-4" />
        </IconButton>

        <div className="flex items-center gap-2 min-w-0">
          <div className="relative w-7 h-7 rounded-[8px] bg-[#111418] dark:bg-[#eceff4] flex items-center justify-center shrink-0">
            <span className="font-mono text-[10px] font-bold tracking-tight text-white dark:text-[#0a0c10]">408</span>
            <span className="absolute -right-0.5 -bottom-0.5 w-2 h-2 rounded-full bg-accent ring-2 ring-[var(--app-bg)] transition-colors duration-500" />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-[12.5px] sm:text-[13px] font-semibold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
              <span className="sm:hidden">
                {isGrand ? '四科全景' : SUBJECTS.find((s) => s.id === activeSubject)?.shortName ?? '408'}
              </span>
              <span className="hidden sm:inline">408 复习实验室</span>
            </div>
            <div key={activeKey} className="hidden sm:block text-[10.5px] text-slate-500 dark:text-slate-400 whitespace-nowrap animate-fade-in">
              {isGrand ? '四科融汇 · 150ms 全栈之旅' : `${meta.full} · ${meta.pts}`}
            </div>
          </div>
        </div>
      </div>

      {/* Center: segmented subject switcher with sliding indicator */}
      <nav
        ref={navRef}
        className="relative hidden md:flex items-center p-[3px] rounded-[11px] bg-slate-900/[0.045] dark:bg-white/[0.06] shrink-0"
      >
        {indicator && (
          <span
            className={`absolute top-[3px] bottom-[3px] rounded-[8px] transition-all duration-500 ease-out-expo ${
              isGrand
                ? 'bg-[#111418] dark:bg-[#eceff4] shadow-soft'
                : 'bg-white dark:bg-white/[0.12] border border-black/[0.04] dark:border-white/[0.06] shadow-soft'
            }`}
            style={{ left: indicator.left, width: indicator.width }}
          />
        )}

        {SUBJECTS.map((sub) => {
          const current = !isGrand && sub.id === activeSubject;
          return (
            <button
              key={sub.id}
              ref={(el) => {
                btnRefs.current[sub.id] = el;
              }}
              onClick={() => setActiveSubject(sub.id)}
              className={`relative z-10 h-7 px-3 rounded-[8px] text-[12px] font-medium whitespace-nowrap ${
                current
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {sub.shortName}
            </button>
          );
        })}

        <span className="relative z-10 w-px h-3.5 bg-slate-300/80 dark:bg-white/15 mx-1" />

        <button
          ref={(el) => {
            btnRefs.current.grand = el;
          }}
          onClick={() => setActiveModule('grand_408', 'lab')}
          className={`relative z-10 h-7 px-3 rounded-[8px] text-[12px] font-semibold whitespace-nowrap inline-flex items-center gap-1.5 ${
            isGrand
              ? 'text-white dark:text-[#0a0c10]'
              : 'text-[#111418] hover:text-black dark:text-[#eceff4] dark:hover:text-white'
          }`}
          title="408 四科融汇 3D 全景：150ms 搜索的一生"
        >
          <FourDotIcon inverted={isGrand} />
          四科全景
        </button>
      </nav>

      {/* Right: tools */}
      <div className="flex items-center gap-0.5 shrink-0">
        <button
          onClick={() => setSearchModalOpen(true)}
          className="group h-8 px-2 lg:pl-2.5 lg:pr-1.5 mr-0.5 lg:mr-1 rounded-lg inline-flex items-center gap-2 text-[12px] text-slate-500 bg-slate-900/[0.04] hover:bg-slate-900/[0.07] dark:text-slate-400 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] whitespace-nowrap"
          title="全局 408 公式 / 考点 / 真题速查 (Ctrl+K)"
          aria-label="全局搜索"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden xl:inline pr-6">搜索公式、考点、真题</span>
          <kbd className="hidden lg:inline-flex items-center h-5 px-1.5 rounded-md bg-white dark:bg-white/10 text-[10px] font-mono text-slate-500 dark:text-slate-400 shadow-hairline">
            Ctrl K
          </kbd>
        </button>

        <IconButton onClick={() => setWrongbookModalOpen(true)} title="错题本与薄弱模块专刷" aria-label="错题本" className="relative">
          <BookMarked className="w-4 h-4" />
          <span className="hidden lg:inline">错题本</span>
          {wrongCount > 0 && (
            <span className="min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white font-mono text-[9.5px] font-bold leading-4 text-center animate-scale-in">
              {wrongCount}
            </span>
          )}
        </IconButton>

        <IconButton onClick={() => setPastExamsModalOpen(true)} title="408 近五年真题 3D 一键演示" aria-label="历年真题">
          <Award className="w-4 h-4" />
          <span className="hidden lg:inline">真题</span>
        </IconButton>

        <IconButton onClick={() => setProgressModalOpen(true)} title="四科复习掌握度看板" aria-label="掌握度" className="hidden sm:inline-flex">
          <ProgressRing pct={pct} />
          <span className="font-mono text-[11.5px] tabular-nums">{pct}%</span>
        </IconButton>

        <span className="hidden sm:inline-block w-px h-4 bg-slate-200 dark:bg-white/10 mx-1" />

        <IconButton onClick={toggleTheme} title={theme === 'light' ? '切换深色模式' : '切换浅色模式'} aria-label="切换主题">
          <span key={theme} className="inline-flex animate-scale-in">
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </span>
        </IconButton>

        <IconButton onClick={() => setRightCollapsed(!rightCollapsed)} title="展开/收起右侧实验台" aria-label="展开/收起右侧实验台" className="hidden lg:inline-flex">
          <PanelRight className="w-4 h-4" />
        </IconButton>
      </div>
    </header>
  );
};
