export type ViewId =
  | 'overview'
  | 'journal'
  | 'statements'
  | 'study-cards'
  | 'calculators'
  | 'planner';

export type AccountingBranchId =
  | 'financial'
  | 'intermediate'
  | 'cost'
  | 'tax'
  | 'auditing'
  | 'government'
  | 'ifrs';

export type CurrencyCode = 'JOD' | 'SAR' | 'AED' | 'EGP' | 'USD';

export interface AccountingBranch {
  id: AccountingBranchId;
  name: string;
  enName: string;
  description: string;
  coreTopics: string[];
  accentTag: 'emerald' | 'amber' | 'info' | 'neutral';
}

export interface JournalLine {
  account: string;
  debit: number;
  credit: number;
}

export interface JournalExercise {
  id: string;
  branch: AccountingBranchId;
  difficulty: 'أساسي' | 'متوسط' | 'متقدم';
  date: string;
  title: string;
  scenario: string;
  hint: string;
  accountOptions: string[];
  solution: JournalLine[];
  explanation: string;
}

export interface StatementLineItem {
  id: string;
  label: string;
  enLabel: string;
  amount: number;
  statement: 'income' | 'balance' | 'cashflow';
  category:
    | 'revenue'
    | 'cogs'
    | 'opex'
    | 'other'
    | 'current_asset'
    | 'non_current_asset'
    | 'current_liability'
    | 'non_current_liability'
    | 'equity'
    | 'operating_cf'
    | 'investing_cf'
    | 'financing_cf';
}

export interface Flashcard {
  id: string;
  branch: AccountingBranchId;
  term: string;
  enTerm: string;
  definition: string;
  example: string;
  formula?: string;
}

export interface QuizQuestion {
  id: string;
  branch: AccountingBranchId;
  difficulty: 'أساسي' | 'متوسط' | 'متقدم';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyTask {
  id: string;
  title: string;
  branch: AccountingBranchId;
  priority: 'عالية' | 'متوسطة' | 'عادية';
  dueLabel: string;
  completed: boolean;
  notes?: string;
}

export interface PomodoroSessionLog {
  id: string;
  branch: AccountingBranchId;
  minutes: number;
  completedAt: string;
}

export interface AppProgress {
  solvedJournalIds: string[];
  masteredCardIds: string[];
  reviewCardIds: string[];
  quizHistory: {
    id: string;
    branch: AccountingBranchId | 'all';
    score: number;
    total: number;
    date: string;
  }[];
  bestQuizAccuracy: number;
  classifiedCorrectCount: number;
  tasks: StudyTask[];
  pomodoroSessions: PomodoroSessionLog[];
  totalStudyMinutes: number;
}
