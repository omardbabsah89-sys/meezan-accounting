import { useEffect, useState } from 'react';
import {
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { AccountingBranchId, AppProgress, StudyTask } from '../types';
import { ACCOUNTING_BRANCHES, BRANCH_MAP } from '../data/branches';
import { playChime } from '../utils/sound';

interface PlannerViewProps {
  progress: AppProgress;
  onAddTask: (task: Omit<StudyTask, 'id' | 'completed'>) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onLogPomodoro: (branch: AccountingBranchId, minutes: number) => void;
}

type TimerMode = 'focus25' | 'focus50' | 'shortBreak' | 'longBreak';

const MODE_CONFIG: Record<TimerMode, { label: string; minutes: number }> = {
  focus25: { label: 'تركيز 25 دقيقة', minutes: 25 },
  focus50: { label: 'جلسة عميقة 50 دقيقة', minutes: 50 },
  shortBreak: { label: 'استراحة قصيرة', minutes: 5 },
  longBreak: { label: 'استراحة طويلة', minutes: 15 },
};

export function PlannerView({
  progress,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onLogPomodoro,
}: PlannerViewProps) {
  // Pomodoro state
  const [mode, setMode] = useState<TimerMode>('focus25');
  const [timerBranch, setTimerBranch] = useState<AccountingBranchId>('financial');
  const [secondsLeft, setSecondsLeft] = useState(MODE_CONFIG.focus25.minutes * 60);
  const [isRunning, setIsRunning] = useState(false);

  const totalSeconds = MODE_CONFIG[mode].minutes * 60;

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setIsRunning(false);
          playChime('complete');
          if (mode === 'focus25' || mode === 'focus50') {
            onLogPomodoro(timerBranch, MODE_CONFIG[mode].minutes);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, mode, timerBranch, onLogPomodoro]);

  const switchMode = (m: TimerMode) => {
    setIsRunning(false);
    setMode(m);
    setSecondsLeft(MODE_CONFIG[m].minutes * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(MODE_CONFIG[mode].minutes * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progressPct = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const radius = 98;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressPct);

  // Task manager state
  const [title, setTitle] = useState('');
  const [branch, setBranch] = useState<AccountingBranchId>('financial');
  const [priority, setPriority] = useState<'عالية' | 'متوسطة' | 'عادية'>('متوسطة');
  const [dueLabel, setDueLabel] = useState('اليوم');
  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'done'>('all');

  const handleSubmitTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask({
      title: trimmed,
      branch,
      priority,
      dueLabel: dueLabel.trim() || 'اليوم',
    });
    setTitle('');
  };

  const visibleTasks = progress.tasks.filter((t) => {
    if (taskFilter === 'pending') return !t.completed;
    if (taskFilter === 'done') return t.completed;
    return true;
  });

  const doneCount = progress.tasks.filter((t) => t.completed).length;

  return (
    <div className="view-enter stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">خطة الدراسة ومؤقت بومودورو</h1>
          <p className="page-subtitle">
            اربط جلسات التركيز بالمادة المحاسبية الحالية لتتبع ساعاتك الفعلية، ونظم مهام المذاكرة
            حسب الأولوية والفرع.
          </p>
        </div>
        <div className="page-actions">
          <span className="tag tag-emerald">
            إجمالي الدراسة: <strong className="num">{progress.totalStudyMinutes}</strong> دقيقة
          </span>
          <span className="tag tag-info">
            الجلسات المكتملة: <strong className="num">{progress.pomodoroSessions.length}</strong>
          </span>
        </div>
      </header>

      <div className="pomodoro-layout">
        {/* Pomodoro Panel */}
        <section className="surface surface-padded stack-md">
          <div className="tabs" style={{ width: '100%', justifyContent: 'center' }}>
            {(['focus25', 'focus50', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`tab-btn ${mode === m ? 'active' : ''}`}
                style={{ fontSize: '0.76rem', padding: '0 9px' }}
                onClick={() => switchMode(m)}
              >
                {m === 'focus25'
                  ? '25 د'
                  : m === 'focus50'
                    ? '50 د'
                    : m === 'shortBreak'
                      ? 'استراحة 5'
                      : 'طويلة 15'}
              </button>
            ))}
          </div>

          <div className="timer-ring-wrap">
            <svg className="timer-ring-svg" viewBox="0 0 224 224">
              <circle
                cx="112"
                cy="112"
                r={radius}
                fill="none"
                stroke="var(--bg-muted)"
                strokeWidth="10"
              />
              <circle
                cx="112"
                cy="112"
                r={radius}
                fill="none"
                stroke={
                  mode === 'shortBreak' || mode === 'longBreak'
                    ? 'var(--accent-amber)'
                    : 'var(--accent-primary)'
                }
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                style={{ transition: 'stroke-dashoffset 450ms linear' }}
              />
            </svg>
            <div className="timer-ring-center">
              <span className="timer-clock">
                {mins}:{secs}
              </span>
              <span className="timer-mode-label">{MODE_CONFIG[mode].label}</span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="timer-branch">المادة المرتبطة بهذه الجلسة</label>
            <select
              id="timer-branch"
              className="select"
              value={timerBranch}
              onChange={(e) => setTimerBranch(e.target.value as AccountingBranchId)}
            >
              {ACCOUNTING_BRANCHES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              onClick={() => setIsRunning((r) => !r)}
              id="btn-timer-toggle"
            >
              {isRunning ? <Pause size={18} /> : <Play size={18} />}
              {isRunning ? 'إيقاف مؤقت' : 'ابدأ الجلسة'}
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 44, height: 44 }}
              onClick={resetTimer}
              title="إعادة ضبط المؤقت"
              aria-label="إعادة ضبط المؤقت"
            >
              <RotateCcw size={18} />
            </button>
          </div>

          {progress.pomodoroSessions.length > 0 && (
            <div className="stack-sm" style={{ borderTop: '1px solid var(--border-light)', paddingTop: 12 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                آخر الجلسات المكتملة
              </div>
              {progress.pomodoroSessions.slice(0, 4).map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.82rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>{BRANCH_MAP[s.branch].name}</span>
                  <span className="num">{s.minutes} د</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Study Tasks Manager */}
        <section className="surface surface-padded stack-md">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="section-title">قائمة مهام المذاكرة</h2>
              <p className="section-caption">
                منجز <span className="num">{doneCount}</span> من{' '}
                <span className="num">{progress.tasks.length}</span> مهمة
              </p>
            </div>
            <div className="tabs">
              <button
                type="button"
                className={`tab-btn ${taskFilter === 'all' ? 'active' : ''}`}
                onClick={() => setTaskFilter('all')}
              >
                الكل
              </button>
              <button
                type="button"
                className={`tab-btn ${taskFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setTaskFilter('pending')}
              >
                متبقية
              </button>
              <button
                type="button"
                className={`tab-btn ${taskFilter === 'done' ? 'active' : ''}`}
                onClick={() => setTaskFilter('done')}
              >
                منجزة
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmitTask} className="surface-subtle stack-sm" style={{ padding: 14 }}>
            <div className="field">
              <label htmlFor="new-task-title">إضافة مهمة دراسية جديدة</label>
              <input
                id="new-task-title"
                className="input"
                placeholder="مثال: مراجعة تمارين تسوية البنك أو قراءة IFRS 15..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-task-branch">الفرع المحاسبي</label>
              <select
                id="new-task-branch"
                className="select"
                value={branch}
                onChange={(e) => setBranch(e.target.value as AccountingBranchId)}
                aria-label="الفرع المحاسبي"
              >
                {ACCOUNTING_BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid-2">
              <select
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'عالية' | 'متوسطة' | 'عادية')}
                aria-label="الأولوية"
              >
                <option value="عالية">أولوية عالية</option>
                <option value="متوسطة">أولوية متوسطة</option>
                <option value="عادية">أولوية عادية</option>
              </select>
              <input
                className="input"
                placeholder="الموعد (مثلاً: اليوم)"
                value={dueLabel}
                onChange={(e) => setDueLabel(e.target.value)}
                aria-label="موعد المهمة"
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary btn-sm" id="btn-add-task">
                <Plus size={15} />
                إضافة المهمة
              </button>
            </div>
          </form>

          <div className="stack-sm">
            {visibleTasks.length === 0 ? (
              <div className="empty-state">
                <p>لا توجد مهام ضمن هذا التصنيف حالياً.</p>
              </div>
            ) : (
              visibleTasks.map((task) => (
                <div key={task.id} className={`task-item ${task.completed ? 'done' : ''}`}>
                  <button
                    type="button"
                    className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                    onClick={() => onToggleTask(task.id)}
                    aria-label={task.completed ? 'إلغاء الإكمال' : 'تحديد كمكتملة'}
                  >
                    {task.completed && <Check size={13} strokeWidth={3} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="task-title">{task.title}</div>
                    {task.notes && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {task.notes}
                      </div>
                    )}
                    <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="tag tag-neutral">{BRANCH_MAP[task.branch].name}</span>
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
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label="حذف المهمة"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
