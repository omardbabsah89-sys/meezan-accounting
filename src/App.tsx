import { useCallback, useEffect, useState } from 'react';
import type {
  AccountingBranchId,
  AppProgress,
  CurrencyCode,
  StudyTask,
  ViewId,
} from './types';
import { loadFromStorage, saveToStorage } from './utils/storage';
import { DEFAULT_STUDY_TASKS } from './data/studyDefaults';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { JournalLabView } from './components/JournalLabView';
import { StatementsView } from './components/StatementsView';
import { StudyCardsView } from './components/StudyCardsView';
import { CalculatorsView } from './components/CalculatorsView';
import { PlannerView } from './components/PlannerView';

const STORAGE_KEY_PROGRESS = 'meezan_accounting_progress_v1';
const STORAGE_KEY_THEME = 'meezan_accounting_theme_v1';
const STORAGE_KEY_CURRENCY = 'meezan_accounting_currency_v1';

const DEFAULT_PROGRESS: AppProgress = {
  solvedJournalIds: [],
  masteredCardIds: [],
  reviewCardIds: [],
  quizHistory: [],
  bestQuizAccuracy: 0,
  classifiedCorrectCount: 0,
  tasks: DEFAULT_STUDY_TASKS,
  pomodoroSessions: [],
  totalStudyMinutes: 0,
};

export function App() {
  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [focusedBranch, setFocusedBranch] = useState<AccountingBranchId | 'all'>('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadFromStorage<'light' | 'dark'>(STORAGE_KEY_THEME, 'light'),
  );
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    loadFromStorage<CurrencyCode>(STORAGE_KEY_CURRENCY, 'JOD'),
  );
  const [progress, setProgress] = useState<AppProgress>(() =>
    loadFromStorage<AppProgress>(STORAGE_KEY_PROGRESS, DEFAULT_PROGRESS),
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveToStorage(STORAGE_KEY_THEME, theme);
  }, [theme]);

  useEffect(() => {
    saveToStorage(STORAGE_KEY_CURRENCY, currency);
  }, [currency]);

  useEffect(() => {
    saveToStorage(STORAGE_KEY_PROGRESS, progress);
  }, [progress]);

  const handleNavigate = (view: ViewId, branch?: AccountingBranchId) => {
    setFocusedBranch(branch ?? 'all');
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkJournalSolved = useCallback((exerciseId: string) => {
    setProgress((prev) =>
      prev.solvedJournalIds.includes(exerciseId)
        ? prev
        : { ...prev, solvedJournalIds: [...prev.solvedJournalIds, exerciseId] },
    );
  }, []);

  const handleMarkCard = useCallback((cardId: string, status: 'mastered' | 'review') => {
    setProgress((prev) => {
      const mastered = prev.masteredCardIds.filter((id) => id !== cardId);
      const review = prev.reviewCardIds.filter((id) => id !== cardId);
      return {
        ...prev,
        masteredCardIds: status === 'mastered' ? [...mastered, cardId] : mastered,
        reviewCardIds: status === 'review' ? [...review, cardId] : review,
      };
    });
  }, []);

  const handleFinishQuiz = useCallback(
    (branch: AccountingBranchId | 'all', score: number, total: number) => {
      const acc = total > 0 ? Math.round((score / total) * 100) : 0;
      setProgress((prev) => ({
        ...prev,
        bestQuizAccuracy: Math.max(prev.bestQuizAccuracy, acc),
        quizHistory: [
          {
            id: `quiz-${Date.now()}`,
            branch,
            score,
            total,
            date: new Date().toISOString(),
          },
          ...prev.quizHistory,
        ].slice(0, 20),
      }));
    },
    [],
  );

  const handleRecordClassificationCorrect = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      classifiedCorrectCount: prev.classifiedCorrectCount + 1,
    }));
  }, []);

  const handleAddTask = useCallback((task: Omit<StudyTask, 'id' | 'completed'>) => {
    setProgress((prev) => ({
      ...prev,
      tasks: [
        { ...task, id: `task-${Date.now()}`, completed: false },
        ...prev.tasks,
      ],
    }));
  }, []);

  const handleToggleTask = useCallback((taskId: string) => {
    setProgress((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t,
      ),
    }));
  }, []);

  const handleDeleteTask = useCallback((taskId: string) => {
    setProgress((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const handleLogPomodoro = useCallback((branch: AccountingBranchId, minutes: number) => {
    setProgress((prev) => ({
      ...prev,
      totalStudyMinutes: prev.totalStudyMinutes + minutes,
      pomodoroSessions: [
        {
          id: `pom-${Date.now()}`,
          branch,
          minutes,
          completedAt: new Date().toISOString(),
        },
        ...prev.pomodoroSessions,
      ].slice(0, 30),
    }));
  }, []);

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onSelectView={(v) => handleNavigate(v)}
        progress={progress}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        currency={currency}
        onChangeCurrency={setCurrency}
        isOpen={sidebarOpen}
        onToggleOpen={() => setSidebarOpen((o) => !o)}
      />

      <main className="main-content">
        <div className="page-container">
          {activeView === 'overview' && (
            <OverviewView
              progress={progress}
              onNavigate={handleNavigate}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeView === 'journal' && (
            <JournalLabView
              key={focusedBranch}
              solvedIds={progress.solvedJournalIds}
              onMarkSolved={handleMarkJournalSolved}
              currency={currency}
              initialBranch={focusedBranch}
            />
          )}

          {activeView === 'statements' && (
            <StatementsView
              currency={currency}
              classifiedCorrectCount={progress.classifiedCorrectCount}
              onRecordClassificationCorrect={handleRecordClassificationCorrect}
            />
          )}

          {activeView === 'study-cards' && (
            <StudyCardsView
              key={focusedBranch}
              progress={progress}
              onMarkCard={handleMarkCard}
              onFinishQuiz={handleFinishQuiz}
              initialBranch={focusedBranch}
            />
          )}

          {activeView === 'calculators' && <CalculatorsView currency={currency} />}

          {activeView === 'planner' && (
            <PlannerView
              progress={progress}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onLogPomodoro={handleLogPomodoro}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
