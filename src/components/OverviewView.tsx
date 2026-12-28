import {
  ArrowLeft,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  Timer,
} from 'lucide-react';
import type { AccountingBranchId, AppProgress, ViewId } from '../types';
import { ACCOUNTING_BRANCHES } from '../data/branches';
import { JOURNAL_EXERCISES } from '../data/journalExercises';
import { FLASHCARDS } from '../data/flashcards';
import { QUIZ_QUESTIONS } from '../data/quizzes';

interface OverviewViewProps {
  progress: AppProgress;
  onNavigate: (view: ViewId, branch?: AccountingBranchId) => void;
  onToggleTask: (taskId: string) => void;
}

export function OverviewView({ progress, onNavigate, onToggleTask }: OverviewViewProps) {
  const solvedCount = progress.solvedJournalIds.length;
  const masteredCount = progress.masteredCardIds.length;
  const completedTasks = progress.tasks.filter((t) => t.completed).length;

  const overallPercent = Math.round(
    ((solvedCount / JOURNAL_EXERCISES.length) * 0.45 +
      (masteredCount / FLASHCARDS.length) * 0.4 +
      (progress.quizHistory.length > 0 ? Math.min(progress.bestQuizAccuracy, 100) / 100 : 0) * 0.15) *
      100,
  );

  const todayTasks = progress.tasks.filter((t) => !t.completed).slice(0, 4);

  return (
    <div className="view-enter stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">مرحباً بك في مساحة دراسة المحاسبة</h1>
          <p className="page-subtitle">
            كل أدواتك لفهم وإتقان فروع المحاسبة السبعة في مكان واحد: تطبيق عملي على القيود
            والقوائم، مراجعة ذكية بالبطاقات والاختبارات، وحاسبات مالية جاهزة.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('journal')}
            id="hero-start-journal"
          >
            <BookOpenCheck size={17} />
            ابدأ بحل قيد يومي
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('planner')}
            id="hero-start-pomodoro"
          >
            <Timer size={17} />
            جلسة تركيز
          </button>
        </div>
      </header>

      {/* KPI Row */}
      <section className="grid-4" aria-label="ملخص التقدم">
        <div className="surface kpi-card">
          <div className="kpi-label">
            <span>التقدم الكلي</span>
            <span className="tag tag-emerald">مستمر</span>
          </div>
          <div className="kpi-value num">{overallPercent}%</div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${overallPercent}%` }} />
          </div>
        </div>

        <div className="surface kpi-card">
          <div className="kpi-label">
            <span>القيود المحلولة</span>
          </div>
          <div className="kpi-value num">
            {solvedCount} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ {JOURNAL_EXERCISES.length}</span>
          </div>
          <div className="kpi-meta">عبر جميع فروع المحاسبة</div>
        </div>

        <div className="surface kpi-card">
          <div className="kpi-label">
            <span>البطاقات المتقنة</span>
          </div>
          <div className="kpi-value num">
            {masteredCount} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ {FLASHCARDS.length}</span>
          </div>
          <div className="kpi-meta">
            {progress.reviewCardIds.length > 0
              ? `${progress.reviewCardIds.length} بانتظار المراجعة`
              : 'لا توجد بطاقات متأخرة'}
          </div>
        </div>

        <div className="surface kpi-card">
          <div className="kpi-label">
            <span>ساعات الدراسة</span>
          </div>
          <div className="kpi-value" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span className="num">{(progress.totalStudyMinutes / 60).toFixed(1)}</span>
            <span style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--text-muted)' }}>
              ساعة
            </span>
          </div>
          <div className="kpi-meta">
            أفضل دقة اختبار: <span className="num">{progress.bestQuizAccuracy}%</span> • {completedTasks} مهمة منجزة
          </div>
        </div>
      </section>

      {/* Split Section: Quick Launch + Today's Tasks */}
      <section className="grid-2">
        <div className="surface surface-padded stack-md">
          <div className="section-header" style={{ marginBottom: 4 }}>
            <h2 className="section-title">وصول سريع للأدوات</h2>
          </div>
          <div className="stack-sm">
            <button type="button" className="quick-action-btn" onClick={() => onNavigate('journal')}>
              <span className="quick-action-icon">
                <BookOpenCheck size={19} />
              </span>
              <span style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>مختبر القيود اليومية ودفتر الأستاذ</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  تدرب على المدين والدائن، وتفقد حسابات حرف T وميزان المراجعة
                </span>
              </span>
              <ArrowLeft size={16} color="var(--text-muted)" />
            </button>

            <button type="button" className="quick-action-btn" onClick={() => onNavigate('statements')}>
              <span className="quick-action-icon">
                <FileSpreadsheet size={19} />
              </span>
              <span style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>محاكي القوائم المالية وتصنيف البنود</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  قائمة الدخل، المركز المالي المتوازن، والتدفقات النقدية
                </span>
              </span>
              <ArrowLeft size={16} color="var(--text-muted)" />
            </button>

            <button type="button" className="quick-action-btn" onClick={() => onNavigate('study-cards')}>
              <span className="quick-action-icon">
                <Layers size={19} />
              </span>
              <span style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>بطاقات المراجعة والاختبارات السريعة</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {FLASHCARDS.length} مصطلح عربي/إنجليزي و {QUIZ_QUESTIONS.length} سؤال مع تفسير
                </span>
              </span>
              <ArrowLeft size={16} color="var(--text-muted)" />
            </button>

            <button type="button" className="quick-action-btn" onClick={() => onNavigate('calculators')}>
              <span className="quick-action-icon">
                <Calculator size={19} />
              </span>
              <span style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>حزمة الحاسبات المحاسبية</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  الإهلاك، النسب المالية، نقطة التعادل، القيمة الزمنية، والمخزون
                </span>
              </span>
              <ArrowLeft size={16} color="var(--text-muted)" />
            </button>
          </div>
        </div>

        <div className="surface surface-padded stack-md">
          <div className="section-header" style={{ marginBottom: 4 }}>
            <h2 className="section-title">مهام المذاكرة القادمة</h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('planner')}
            >
              إدارة الكل
            </button>
          </div>

          {todayTasks.length === 0 ? (
            <div className="empty-state">
              <CheckCircle2 size={28} color="var(--accent-primary)" />
              <p>أنجزت جميع مهامك الحالية! أضف مهاماً جديدة من صفحة خطة الدراسة.</p>
            </div>
          ) : (
            <div className="stack-sm">
              {todayTasks.map((task) => {
                const branch = ACCOUNTING_BRANCHES.find((b) => b.id === task.branch);
                return (
                  <div key={task.id} className="task-item">
                    <button
                      type="button"
                      className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                      onClick={() => onToggleTask(task.id)}
                      aria-label={`إكمال ${task.title}`}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="task-title">{task.title}</div>
                      <div style={{ marginTop: 5, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        {branch && <span className="tag tag-neutral">{branch.name}</span>}
                        <span
                          className={`tag ${
                            task.priority === 'عالية'
                              ? 'tag-debit'
                              : task.priority === 'متوسطة'
                                ? 'tag-amber'
                                : 'tag-info'
                          }`}
                        >
                          {task.priority}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {task.dueLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Branches Mastery Grid */}
      <section className="stack-md">
        <div className="section-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="section-title">فروع المحاسبة المغطاة</h2>
            <p className="section-caption">
              اضغط على أي فرع للانتقال مباشرة إلى تمارينه ومفاهيمه
            </p>
          </div>
        </div>

        <div className="branch-grid">
          {ACCOUNTING_BRANCHES.map((branch) => {
            const bJournals = JOURNAL_EXERCISES.filter((e) => e.branch === branch.id);
            const bJournalsDone = bJournals.filter((e) => progress.solvedJournalIds.includes(e.id)).length;
            const bCards = FLASHCARDS.filter((c) => c.branch === branch.id);
            const bCardsDone = bCards.filter((c) => progress.masteredCardIds.includes(c.id)).length;
            const totalItems = bJournals.length + bCards.length;
            const doneItems = bJournalsDone + bCardsDone;
            const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

            return (
              <button
                key={branch.id}
                type="button"
                className="surface branch-card"
                onClick={() => onNavigate('study-cards', branch.id)}
              >
                <div className="branch-card-top">
                  <div>
                    <div className="branch-title">{branch.name}</div>
                    <span className="branch-en">{branch.enName}</span>
                  </div>
                  <span className={`tag tag-${branch.accentTag} num`}>{pct}%</span>
                </div>
                <p className="branch-desc">{branch.description}</p>
                <div className="progress-track" style={{ height: 5 }}>
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="branch-stats">
                  <span>
                    قيود: <strong className="num">{bJournalsDone}/{bJournals.length}</strong>
                  </span>
                  <span>
                    بطاقات: <strong className="num">{bCardsDone}/{bCards.length}</strong>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
