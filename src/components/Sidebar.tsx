import {
  BookOpenCheck,
  Calculator,
  FileSpreadsheet,
  Layers,
  LayoutGrid,
  Menu,
  Moon,
  Scale,
  Sun,
  Timer,
  X,
} from 'lucide-react';
import type { AppProgress, CurrencyCode, ViewId } from '../types';
import { CURRENCIES } from '../utils/storage';
import { JOURNAL_EXERCISES } from '../data/journalExercises';
import { FLASHCARDS } from '../data/flashcards';

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  progress: AppProgress;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (code: CurrencyCode) => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export function Sidebar({
  activeView,
  onSelectView,
  progress,
  theme,
  onToggleTheme,
  currency,
  onChangeCurrency,
  isOpen,
  onToggleOpen,
}: SidebarProps) {
  const pendingTasks = progress.tasks.filter((t) => !t.completed).length;

  const navItems: {
    id: ViewId;
    label: string;
    icon: typeof LayoutGrid;
    badge?: string;
    group: 'main' | 'tools';
  }[] = [
    { id: 'overview', label: 'الرئيسية والتقدم', icon: LayoutGrid, group: 'main' },
    {
      id: 'journal',
      label: 'القيود وميزان المراجعة',
      icon: BookOpenCheck,
      badge: `${progress.solvedJournalIds.length}/${JOURNAL_EXERCISES.length}`,
      group: 'main',
    },
    {
      id: 'statements',
      label: 'القوائم المالية',
      icon: FileSpreadsheet,
      group: 'main',
    },
    {
      id: 'study-cards',
      label: 'البطاقات والاختبارات',
      icon: Layers,
      badge: `${progress.masteredCardIds.length}/${FLASHCARDS.length}`,
      group: 'main',
    },
    { id: 'calculators', label: 'الحاسبات المحاسبية', icon: Calculator, group: 'tools' },
    {
      id: 'planner',
      label: 'خطة الدراسة وبومودورو',
      icon: Timer,
      badge: pendingTasks > 0 ? String(pendingTasks) : undefined,
      group: 'tools',
    },
  ];

  const handleNav = (id: ViewId) => {
    onSelectView(id);
    if (isOpen) onToggleOpen();
  };

  return (
    <>
      <header className="mobile-topbar">
        <div className="brand">
          <div className="brand-mark" style={{ width: 32, height: 32 }}>
            <Scale size={18} strokeWidth={2.2} />
          </div>
          <span className="brand-name" style={{ fontSize: '1rem' }}>
            مِيزان
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label="تبديل المظهر"
            id="mobile-theme-toggle"
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleOpen}
            aria-label="القائمة"
            id="mobile-menu-toggle"
          >
            {isOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onToggleOpen}
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="التنقل الرئيسي">
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark">
              <Scale size={20} strokeWidth={2.2} />
            </div>
            <div className="brand-text">
              <span className="brand-name">مِيزان</span>
              <span className="brand-sub">مساحة دراسة المحاسبة الشاملة</span>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-section-label">التطبيق والممارسة</span>
          {navItems
            .filter((i) => i.group === 'main')
            .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  type="button"
                  className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  <Icon size={18} strokeWidth={activeView === item.id ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-item-badge">{item.badge}</span>}
                </button>
              );
            })}

          <span className="nav-section-label" style={{ marginTop: 10 }}>
            الأدوات والتنظيم
          </span>
          {navItems
            .filter((i) => i.group === 'tools')
            .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  type="button"
                  className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  <Icon size={18} strokeWidth={activeView === item.id ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-item-badge">{item.badge}</span>}
                </button>
              );
            })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-controls">
            <select
              id="currency-selector"
              className="currency-select"
              value={currency}
              onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
              aria-label="العملة المعروضة"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCIES[code].label}
                </option>
              ))}
            </select>
            <button
              id="theme-toggle-btn"
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              title={theme === 'light' ? 'الوضع الداكن' : 'الوضع الفاتح'}
              aria-label="تبديل المظهر"
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
          </div>
          <div
            style={{
              fontSize: '0.74rem',
              color: 'var(--text-muted)',
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0 2px',
            }}
          >
            <span>الحفظ تلقائي محلياً</span>
            <span className="tabular">{progress.totalStudyMinutes} دقيقة</span>
          </div>
        </div>
      </aside>
    </>
  );
}
