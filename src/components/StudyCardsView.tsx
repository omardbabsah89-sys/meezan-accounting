import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Layers,
  RotateCcw,
  RefreshCw,
} from 'lucide-react';
import type { AccountingBranchId, AppProgress } from '../types';
import { ACCOUNTING_BRANCHES, BRANCH_MAP } from '../data/branches';
import { FLASHCARDS } from '../data/flashcards';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { playChime } from '../utils/sound';

interface StudyCardsViewProps {
  progress: AppProgress;
  onMarkCard: (cardId: string, status: 'mastered' | 'review') => void;
  onFinishQuiz: (branch: AccountingBranchId | 'all', score: number, total: number) => void;
  initialBranch?: AccountingBranchId | 'all';
}

export function StudyCardsView({
  progress,
  onMarkCard,
  onFinishQuiz,
  initialBranch = 'all',
}: StudyCardsViewProps) {
  const [mode, setMode] = useState<'flashcards' | 'quiz'>('flashcards');
  const [branchFilter, setBranchFilter] = useState<AccountingBranchId | 'all'>(initialBranch);

  // Flashcards state
  const filteredCards = useMemo(() => {
    if (branchFilter === 'all') return FLASHCARDS;
    return FLASHCARDS.filter((c) => c.branch === branchFilter);
  }, [branchFilter]);

  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const currentCard = filteredCards[cardIndex] ?? filteredCards[0];

  const moveCard = (dir: 1 | -1) => {
    setFlipped(false);
    setCardIndex((prev) => (prev + dir + filteredCards.length) % filteredCards.length);
  };

  const handleMarkAndNext = (status: 'mastered' | 'review') => {
    if (!currentCard) return;
    onMarkCard(currentCard.id, status);
    if (status === 'mastered') playChime('success');
    moveCard(1);
  };

  // Quiz state
  const filteredQuestions = useMemo(() => {
    if (branchFilter === 'all') return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter((q) => q.branch === branchFilter);
  }, [branchFilter]);

  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const resetQuizState = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setQuizDone(false);
  };

  const handleBranchChange = (nextBranch: AccountingBranchId | 'all') => {
    setBranchFilter(nextBranch);
    setCardIndex(0);
    setFlipped(false);
    resetQuizState();
  };

  const handleModeChange = (nextMode: 'flashcards' | 'quiz') => {
    setMode(nextMode);
    resetQuizState();
  };

  const currentQ = filteredQuestions[qIndex];

  const handleSelectOption = (optIdx: number) => {
    if (selectedOpt !== null || !currentQ) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQ.correctIndex) {
      setScore((s) => s + 1);
      playChime('success');
    } else {
      playChime('error');
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= filteredQuestions.length) {
      setQuizDone(true);
      onFinishQuiz(branchFilter, score, filteredQuestions.length);
      playChime('complete');
    } else {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const restartQuiz = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setScore(0);
    setQuizDone(false);
  };

  const letters = ['أ', 'ب', 'ج', 'د'];

  return (
    <div className="view-enter stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">بطاقات المراجعة والاختبارات</h1>
          <p className="page-subtitle">
            ثبّت المصطلحات العربية والإنجليزية والمعادلات ببطاقات تفاعلية، ثم اختبر فهمك بأسئلة
            اختيار من متعدد مع تفسير فوري لكل إجابة.
          </p>
        </div>
        <div className="tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'flashcards' ? 'active' : ''}`}
            onClick={() => handleModeChange('flashcards')}
            id="tab-flashcards"
          >
            <Layers size={15} />
            بطاقات المراجعة ({filteredCards.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'quiz' ? 'active' : ''}`}
            onClick={() => handleModeChange('quiz')}
            id="tab-quiz"
          >
            <HelpCircle size={15} />
            الاختبارات ({filteredQuestions.length})
          </button>
        </div>
      </header>

      {/* Branch filter chips */}
      <div className="chip-row">
        <button
          type="button"
          className={`chip ${branchFilter === 'all' ? 'active' : ''}`}
          onClick={() => handleBranchChange('all')}
        >
          جميع الفروع
        </button>
        {ACCOUNTING_BRANCHES.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`chip ${branchFilter === b.id ? 'active' : ''}`}
            onClick={() => handleBranchChange(b.id)}
          >
            {b.name}
          </button>
        ))}
      </div>

      {mode === 'flashcards' && currentCard ? (
        <div className="stack-md">
          <div
            style={{
              maxWidth: 680,
              margin: '0 auto',
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.84rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>
              بطاقة <strong className="num">{cardIndex + 1}</strong> من{' '}
              <strong className="num">{filteredCards.length}</strong>
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              <span className="tag tag-emerald">
                متقنة: <span className="num">{progress.masteredCardIds.length}</span>
              </span>
              <span className="tag tag-amber">
                للمراجعة: <span className="num">{progress.reviewCardIds.length}</span>
              </span>
            </div>
          </div>

          <div className="flashcard-stage">
            <div
              className={`flashcard-inner ${flipped ? 'flipped' : ''}`}
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              aria-label="اقلب البطاقة لعرض الشرح"
            >
              {/* Front */}
              <div className="flashcard-face">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="tag tag-emerald">{BRANCH_MAP[currentCard.branch].name}</span>
                  {progress.masteredCardIds.includes(currentCard.id) ? (
                    <span className="tag tag-emerald">
                      <CheckCircle2 size={13} /> أتقنتها
                    </span>
                  ) : progress.reviewCardIds.includes(currentCard.id) ? (
                    <span className="tag tag-amber">تحتاج مراجعة</span>
                  ) : null}
                </div>
                <div>
                  <div className="flashcard-term">{currentCard.term}</div>
                  <div className="flashcard-en">{currentCard.enTerm}</div>
                </div>
                <div style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  اضغط على البطاقة لإظهار التعريف والمثال
                </div>
              </div>

              {/* Back */}
              <div className="flashcard-face flashcard-back">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="tag tag-info">{currentCard.enTerm}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>التعريف والشرح</span>
                </div>
                <div>
                  <p className="flashcard-def">{currentCard.definition}</p>
                  {currentCard.formula && (
                    <div
                      style={{
                        marginTop: 12,
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-xs)',
                        backgroundColor: 'var(--accent-primary-soft)',
                        color: 'var(--accent-primary-text)',
                        textAlign: 'center',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                      }}
                    >
                      {currentCard.formula}
                    </div>
                  )}
                  <div className="flashcard-example">
                    <strong>مثال:</strong> {currentCard.example}
                  </div>
                </div>
                <div style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  اضغط للعودة إلى الواجهة
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div
            style={{
              maxWidth: 680,
              margin: '0 auto',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <button type="button" className="btn btn-secondary" onClick={() => moveCard(-1)}>
              <ChevronRight size={17} />
              السابقة
            </button>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleMarkAndNext('review')}
              >
                <RefreshCw size={15} />
                أحتاج مراجعة
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleMarkAndNext('mastered')}
              >
                <CheckCircle2 size={16} />
                أتقنت المفهوم
              </button>
            </div>

            <button type="button" className="btn btn-secondary" onClick={() => moveCard(1)}>
              التالية
              <ChevronLeft size={17} />
            </button>
          </div>
        </div>
      ) : (
        <div className="surface surface-padded quiz-card stack-md" style={{ width: '100%' }}>
          {quizDone ? (
            <div style={{ textAlign: 'center', padding: '20px 10px' }} className="stack-md">
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-primary-soft)',
                  color: 'var(--accent-primary)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto',
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.45rem', fontWeight: 700 }}>أكملت الاختبار بنجاح!</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
                  نتيجتك في هذا الاختبار:{' '}
                  <strong className="num">
                    {score} / {filteredQuestions.length}
                  </strong>{' '}
                  (
                  <strong className="num">
                    {Math.round((score / filteredQuestions.length) * 100)}%
                  </strong>
                  )
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button type="button" className="btn btn-primary" onClick={restartQuiz}>
                  <RotateCcw size={16} />
                  إعادة الاختبار
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleBranchChange('all')}
                >
                  اختبار جميع الفروع
                </button>
              </div>
            </div>
          ) : currentQ ? (
            <>
              <div className="section-header" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className="tag tag-emerald">{BRANCH_MAP[currentQ.branch].name}</span>
                  <span className="tag tag-amber">{currentQ.difficulty}</span>
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  سؤال <strong className="num">{qIndex + 1}</strong> /{' '}
                  <strong className="num">{filteredQuestions.length}</strong> • النتيجة:{' '}
                  <strong className="num">{score}</strong>
                </div>
              </div>

              <div className="progress-track" style={{ height: 5 }}>
                <div
                  className="progress-fill"
                  style={{ width: `${((qIndex + (selectedOpt !== null ? 1 : 0)) / filteredQuestions.length) * 100}%` }}
                />
              </div>

              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, lineHeight: 1.6 }}>
                {currentQ.question}
              </h2>

              <div className="stack-sm">
                {currentQ.options.map((opt, idx) => {
                  const isCorrect = idx === currentQ.correctIndex;
                  const isChosen = selectedOpt === idx;
                  let cls = 'quiz-option';
                  if (selectedOpt !== null) {
                    if (isCorrect) cls += ' selected-correct';
                    else if (isChosen && !isCorrect) cls += ' selected-wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      disabled={selectedOpt !== null}
                      onClick={() => handleSelectOption(idx)}
                    >
                      <span className="quiz-letter">{letters[idx]}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div
                  className={`callout ${
                    selectedOpt === currentQ.correctIndex ? 'callout-success' : 'callout-error'
                  }`}
                  style={{ flexDirection: 'column', gap: 4 }}
                >
                  <strong>
                    {selectedOpt === currentQ.correctIndex
                      ? 'إجابة صحيحة!'
                      : `الإجابة الصحيحة هي (${letters[currentQ.correctIndex]}).`}
                  </strong>
                  <span>{currentQ.explanation}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={selectedOpt === null}
                  onClick={handleNextQuestion}
                >
                  {qIndex + 1 >= filteredQuestions.length ? 'عرض النتيجة النهائية' : 'السؤال التالي'}
                </button>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
