import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Compass,
  FlaskConical,
  Search,
  Sigma,
  X,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { COA_MODULES } from '../../data/coaModules';
import { CN_MODULES } from '../../data/cnModules';
import { DS_MODULES } from '../../data/dsModules';
import { OS_MODULES } from '../../data/osModules';
import { GRAND_408_MODULE } from '../../data/grand408Steps';
import { PAST_EXAMS } from '../../data/pastExams';
import { CN_PAST_EXAMS } from '../../data/cnPastExams';
import { DS_PAST_EXAMS } from '../../data/dsPastExams';
import { OS_PAST_EXAMS } from '../../data/osPastExams';
import { ModuleId } from '../../types/course';

type ItemKind = 'formula' | 'pitfall' | 'module' | 'exam';
type SubjectFilter = 'all' | 'coa' | 'ds' | 'os' | 'cn' | 'grand';

interface SearchEntry {
  id: string;
  kind: ItemKind;
  subject: Exclude<SubjectFilter, 'all'>;
  subjectLabel: string;
  title: string;
  expr?: string;
  detail: string;
  moduleId: ModuleId;
  searchBlob: string;
  runExam?: () => void;
}

const HOT_TERMS = [
  'Belady',
  'nextval',
  '8字节',
  'Load-Use',
  'i-node',
  '双缓冲',
  'Reno',
  '银行家',
  'IEEE 754',
];

const KIND_META: Record<ItemKind, { label: string; badgeCls: string; icon: React.ReactNode }> = {
  formula: {
    label: '必背公式',
    badgeCls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35',
    icon: <Sigma className="w-3.5 h-3.5" />,
  },
  pitfall: {
    label: '高频易错',
    badgeCls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35',
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
  },
  module: {
    label: '3D 章节',
    badgeCls: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/35',
    icon: <FlaskConical className="w-3.5 h-3.5" />,
  },
  exam: {
    label: '历年真题',
    badgeCls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/35',
    icon: <Award className="w-3.5 h-3.5" />,
  },
};

const SUB_BADGE: Record<Exclude<SubjectFilter, 'all'>, string> = {
  coa: 'bg-blue-600/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200',
  ds: 'bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200',
  os: 'bg-purple-600/10 text-purple-700 dark:bg-purple-500/20 dark:text-purple-200',
  cn: 'bg-amber-600/10 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200',
  grand: 'bg-indigo-600/10 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200',
};

function inferSubject(moduleId: ModuleId): Exclude<SubjectFilter, 'all'> {
  if (moduleId === 'grand_408') return 'grand';
  if (moduleId.startsWith('ds_')) return 'ds';
  if (moduleId.startsWith('os_')) return 'os';
  if (moduleId.startsWith('cn_')) return 'cn';
  return 'coa';
}

function subjectLabelOf(sub: Exclude<SubjectFilter, 'all'>): string {
  switch (sub) {
    case 'coa':
      return '计组';
    case 'ds':
      return 'DS';
    case 'os':
      return 'OS';
    case 'cn':
      return '计网';
    case 'grand':
      return '四科';
  }
}

export const GlobalSearchModal: React.FC = () => {
  const open = useAppStore((s) => s.searchModalOpen);
  const setOpen = useAppStore((s) => s.setSearchModalOpen);
  const setActiveModule = useAppStore((s) => s.setActiveModule);

  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | ItemKind>('all');
  const [subjectFilter, setSubjectFilter] = useState<SubjectFilter>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allEntries = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [];
    const mods = [...COA_MODULES, ...DS_MODULES, ...OS_MODULES, ...CN_MODULES, GRAND_408_MODULE];

    for (const m of mods) {
      const sub = inferSubject(m.id);
      const subLabel = subjectLabelOf(sub);

      entries.push({
        id: `mod-${m.id}`,
        kind: 'module',
        subject: sub,
        subjectLabel: subLabel,
        title: `${m.code} · ${m.title}`,
        detail: `${m.tagline} ${m.summary.slice(0, 80)}`,
        moduleId: m.id,
        searchBlob: `${m.code} ${m.title} ${m.shortTitle} ${m.tagline} ${m.summary} ${m.sections.map((s) => `${s.title} ${s.points.join(' ')}`).join(' ')}`.toLowerCase(),
      });

      m.formulas.forEach((f, i) => {
        entries.push({
          id: `frm-${m.id}-${i}`,
          kind: 'formula',
          subject: sub,
          subjectLabel: subLabel,
          title: f.label,
          expr: f.expr,
          detail: `${f.note} · 出自 ${m.shortTitle}`,
          moduleId: m.id,
          searchBlob: `${f.label} ${f.expr} ${f.note} ${m.title} ${m.shortTitle}`.toLowerCase(),
        });
      });

      m.pitfalls.forEach((p, i) => {
        entries.push({
          id: `pit-${m.id}-${i}`,
          kind: 'pitfall',
          subject: sub,
          subjectLabel: subLabel,
          title: p.title,
          detail: p.detail,
          moduleId: m.id,
          searchBlob: `${p.title} ${p.detail} ${m.title} ${m.shortTitle}`.toLowerCase(),
        });
      });
    }

    const exams = [...PAST_EXAMS, ...DS_PAST_EXAMS, ...OS_PAST_EXAMS, ...CN_PAST_EXAMS];
    for (const e of exams) {
      const sub = inferSubject(e.targetModule);
      entries.push({
        id: `ex-${e.id}`,
        kind: 'exam',
        subject: sub,
        subjectLabel: subjectLabelOf(sub),
        title: `${e.year} 408 ${e.qNum} · ${e.title}`,
        expr: e.tags.join(' / '),
        detail: e.setup,
        moduleId: e.targetModule,
        searchBlob: `${e.year} ${e.qNum} ${e.title} ${e.tags.join(' ')} ${e.setup} ${e.subQuestions.map((sq) => `${sq.q} ${sq.a}`).join(' ')}`.toLowerCase(),
        runExam: e.actions[0]?.run,
      });
    }

    return entries;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const list = allEntries.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
      if (tokens.length === 0) return true;
      return tokens.every((tk) => item.searchBlob.includes(tk));
    });
    // Prioritize title/formula matches first
    if (tokens.length > 0) {
      list.sort((a, b) => {
        const aHit = tokens.every((tk) => a.title.toLowerCase().includes(tk) || (a.expr ?? '').toLowerCase().includes(tk)) ? 0 : 1;
        const bHit = tokens.every((tk) => b.title.toLowerCase().includes(tk) || (b.expr ?? '').toLowerCase().includes(tk)) ? 0 : 1;
        if (aHit !== bHit) return aHit - bHit;
        const order: Record<ItemKind, number> = { formula: 0, pitfall: 1, exam: 2, module: 3 };
        return order[a.kind] - order[b.kind];
      });
    }
    return list.slice(0, 60);
  }, [allEntries, query, kindFilter, subjectFilter]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, kindFilter, subjectFilter, open]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const cur = useAppStore.getState().searchModalOpen;
        useAppStore.getState().setSearchModalOpen(!cur);
      } else if (e.key === 'Escape' && useAppStore.getState().searchModalOpen) {
        e.preventDefault();
        useAppStore.getState().setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  if (!open) return null;

  const activateEntry = (item: SearchEntry) => {
    setOpen(false);
    if (item.kind === 'exam' && item.runExam) {
      item.runExam();
    } else if (item.kind === 'module') {
      setActiveModule(item.moduleId, item.moduleId === 'grand_408' ? 'lab' : 'guide');
    } else {
      setActiveModule(item.moduleId, 'guide');
    }
  };

  const handleInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(Math.max(0, filtered.length - 1), i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      e.preventDefault();
      activateEntry(filtered[activeIdx]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/35 dark:bg-black/65 backdrop-blur-[6px] flex items-start justify-center pt-[4vh] sm:pt-[8vh] px-2.5 sm:px-4 animate-overlay-in"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] sm:max-h-[80vh] glass-panel border border-slate-900/[0.08] dark:border-white/[0.08] rounded-2xl flex flex-col overflow-hidden shadow-float animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="px-4 py-3 border-b border-slate-900/[0.06] dark:border-white/[0.06] flex items-center gap-2.5 shrink-0">
          <Search className="w-4 h-4 text-blue-600 dark:text-sky-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKey}
            placeholder="搜 408 全四科公式 / 易错坑 / 章节 / 真题（如 Belady、nextval、8字节、Reno）..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px] text-slate-500">
            ESC
          </kbd>
          <button
            onClick={() => setOpen(false)}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            aria-label="关闭搜索"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Kind & Subject Filters */}
        <div className="px-4 py-2 border-b border-slate-900/[0.06] dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.02] space-y-2 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {([
                { id: 'all', label: '全部' },
                { id: 'formula', label: '必背公式' },
                { id: 'pitfall', label: '高频易错' },
                { id: 'module', label: '3D 章节' },
                { id: 'exam', label: '历年真题' },
              ] as const).map((k) => (
                <button
                  key={k.id}
                  onClick={() => setKindFilter(k.id)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition ${
                    kindFilter === k.id
                      ? 'bg-blue-600 border-blue-600 text-white dark:bg-sky-500/25 dark:border-sky-400 dark:text-sky-200'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 text-[10.5px]">
              {([
                { id: 'all', label: '全部' },
                { id: 'coa', label: '计组' },
                { id: 'ds', label: 'DS' },
                { id: 'os', label: 'OS' },
                { id: 'cn', label: '计网' },
                { id: 'grand', label: '四科' },
              ] as const).map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSubjectFilter(s.id)}
                  className={`px-2 py-0.5 rounded-md font-medium transition ${
                    subjectFilter === s.id
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {!query.trim() && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[10px] text-slate-400">高频速查：</span>
              {HOT_TERMS.map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10.5px] text-slate-700 dark:text-slate-300 hover:border-blue-400 hover:text-blue-600 transition"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {filtered.length === 0 ? (
            <div className="py-10 text-center space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <Compass className="w-7 h-7 mx-auto opacity-40" />
              <div>没有找到与「{query}」匹配的考点或公式</div>
              <button
                onClick={() => {
                  setQuery('');
                  setKindFilter('all');
                  setSubjectFilter('all');
                }}
                className="text-blue-600 dark:text-sky-400 hover:underline font-medium"
              >
                重置全部筛选条件
              </button>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const km = KIND_META[item.kind];
              const isActive = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => activateEntry(item)}
                  className={`w-full text-left rounded-xl border p-2.5 flex items-start justify-between gap-3 transition ${
                    isActive
                      ? 'bg-blue-50/90 dark:bg-sky-500/15 border-blue-400 dark:border-sky-400/60 shadow-sm'
                      : 'bg-white dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${SUB_BADGE[item.subject]}`}>
                        {item.subjectLabel}
                      </span>
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border inline-flex items-center gap-1 ${km.badgeCls}`}>
                        {km.icon}
                        {km.label}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </span>
                    </div>
                    {item.expr && (
                      <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold truncate">
                        {item.expr}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug">
                      {item.detail}
                    </p>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 text-[10px] text-blue-600 dark:text-sky-300 font-medium pt-1">
                    <span>{item.kind === 'exam' && item.runExam ? '演练' : '直达'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-slate-900/[0.06] dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.02] flex items-center justify-between text-[10px] text-slate-500 shrink-0">
          <span>已索引全站 {allEntries.length} 条（31 章节 · 全公式 · 高频易错 · 24 套真题）</span>
          <span className="hidden sm:inline font-mono">↑↓ 选择 · Enter 跳转 · Ctrl+K 呼出</span>
        </div>
      </div>
    </div>
  );
};
