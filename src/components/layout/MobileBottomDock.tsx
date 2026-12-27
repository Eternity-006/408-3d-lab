import React from 'react';
import { BookOpen, FlaskConical, HelpCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export const MobileBottomDock: React.FC = () => {
  const activeModule = useAppStore((s) => s.activeModule);
  const leftCollapsed = useAppStore((s) => s.leftCollapsed);
  const rightCollapsed = useAppStore((s) => s.rightCollapsed);
  const inspectorTab = useAppStore((s) => s.inspectorTab);
  const setLeftCollapsed = useAppStore((s) => s.setLeftCollapsed);
  const setRightCollapsed = useAppStore((s) => s.setRightCollapsed);
  const setInspectorTab = useAppStore((s) => s.setInspectorTab);
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  const isGrand = activeModule === 'grand_408';

  // Hide dock while a mobile drawer or sheet is open
  if (!leftCollapsed || !rightCollapsed) return null;

  return (
    <nav
      aria-label="移动端快捷导航"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      className="lg:hidden fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 safe-bottom pointer-events-none"
    >
      <div className="pointer-events-auto glass-panel border rounded-2xl p-1 shadow-float flex items-center gap-0.5 max-w-[380px] w-full">
        <button
          onClick={() => {
            setRightCollapsed(true);
            setLeftCollapsed(false);
          }}
          className="flex-1 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.07]"
        >
          <BookOpen className="w-4 h-4" />
          <span>目录</span>
        </button>

        <button
          onClick={() => setActiveModule('grand_408', 'lab')}
          className={`flex-1 h-11 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
            isGrand
              ? 'bg-[#111418] text-white dark:bg-[#eceff4] dark:text-[#0a0c10]'
              : 'text-[#111418] dark:text-[#eceff4] hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.07]'
          }`}
        >
          <span className="grid grid-cols-2 gap-[2px]" aria-hidden="true">
            <span className={`w-[5px] h-[5px] rounded-full ${isGrand ? 'bg-[#60a5fa] dark:bg-[#1d4ed8]' : 'bg-[#1d4ed8] dark:bg-[#60a5fa]'}`} />
            <span className={`w-[5px] h-[5px] rounded-full ${isGrand ? 'bg-[#34d399] dark:bg-[#047857]' : 'bg-[#047857] dark:bg-[#34d399]'}`} />
            <span className={`w-[5px] h-[5px] rounded-full ${isGrand ? 'bg-[#a78bfa] dark:bg-[#6d28d9]' : 'bg-[#6d28d9] dark:bg-[#a78bfa]'}`} />
            <span className={`w-[5px] h-[5px] rounded-full ${isGrand ? 'bg-[#fbbf24] dark:bg-[#b45309]' : 'bg-[#b45309] dark:bg-[#fbbf24]'}`} />
          </span>
          <span>四科全景</span>
        </button>

        <button
          onClick={() => {
            setLeftCollapsed(true);
            if (inspectorTab === 'quiz') setInspectorTab('lab');
            setRightCollapsed(false);
          }}
          className="flex-1 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.07]"
        >
          <FlaskConical className="w-4 h-4 text-accent" />
          <span>实验考点</span>
        </button>

        <button
          onClick={() => {
            setLeftCollapsed(true);
            setInspectorTab('quiz');
            setRightCollapsed(false);
          }}
          className="flex-1 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-900/[0.05] dark:hover:bg-white/[0.07]"
        >
          <HelpCircle className="w-4 h-4" />
          <span>闪卡</span>
        </button>
      </div>
    </nav>
  );
};
