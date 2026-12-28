import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Eye,
  Lightbulb,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { AccountingBranchId, CurrencyCode, JournalLine } from '../types';
import { JOURNAL_EXERCISES } from '../data/journalExercises';
import { ACCOUNTING_BRANCHES, BRANCH_MAP } from '../data/branches';
import { formatMoney } from '../utils/storage';
import { playChime } from '../utils/sound';

interface JournalLabViewProps {
  solvedIds: string[];
  onMarkSolved: (exerciseId: string) => void;
  currency: CurrencyCode;
  initialBranch?: AccountingBranchId | 'all';
}

interface DraftRow {
  id: string;
  account: string;
  debit: string;
  credit: string;
}

type LabTab = 'practice' | 'ledger';

function makeEmptyRows(): DraftRow[] {
  return [
    { id: 'r-1', account: '', debit: '', credit: '' },
    { id: 'r-2', account: '', debit: '', credit: '' },
  ];
}

export function JournalLabView({
  solvedIds,
  onMarkSolved,
  currency,
  initialBranch = 'all',
}: JournalLabViewProps) {
  const [branchFilter, setBranchFilter] = useState<AccountingBranchId | 'all'>(initialBranch);
  const [activeTab, setActiveTab] = useState<LabTab>('practice');

  const filteredExercises = useMemo(() => {
    if (branchFilter === 'all') return JOURNAL_EXERCISES;
    return JOURNAL_EXERCISES.filter((e) => e.branch === branchFilter);
  }, [branchFilter]);

  const [selectedId, setSelectedId] = useState<string>(
    () => filteredExercises[0]?.id ?? JOURNAL_EXERCISES[0].id,
  );

  const activeExercise =
    filteredExercises.find((e) => e.id === selectedId) ??
    filteredExercises[0] ??
    JOURNAL_EXERCISES[0];

  const [rows, setRows] = useState<DraftRow[]>(makeEmptyRows);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [feedback, setFeedback] = useState<{ status: 'success' | 'error'; message: string } | null>(
    null,
  );

  const handleSelectExercise = (id: string) => {
    setSelectedId(id);
    setRows(makeEmptyRows());
    setShowHint(false);
    setShowSolution(false);
    setFeedback(null);
  };

  const handleBranchChange = (b: AccountingBranchId | 'all') => {
    setBranchFilter(b);
    const nextList = b === 'all' ? JOURNAL_EXERCISES : JOURNAL_EXERCISES.filter((e) => e.branch === b);
    if (nextList[0]) {
      handleSelectExercise(nextList[0].id);
    }
  };

  const updateRow = (id: string, field: keyof DraftRow, value: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (field === 'debit' && Number(value) > 0) return { ...r, debit: value, credit: '' };
        if (field === 'credit' && Number(value) > 0) return { ...r, credit: value, debit: '' };
        return { ...r, [field]: value };
      }),
    );
    setFeedback(null);
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: `r-${Date.now()}-${prev.length}`, account: '', debit: '', credit: '' },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 2 ? prev.filter((r) => r.id !== id) : prev));
  };

  const totalDebit = rows.reduce((sum, r) => sum + (parseFloat(r.debit) || 0), 0);
  const totalCredit = rows.reduce((sum, r) => sum + (parseFloat(r.credit) || 0), 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.01 && totalDebit > 0;

  const checkAnswer = () => {
    const cleanRows: JournalLine[] = rows
      .filter((r) => r.account && ((parseFloat(r.debit) || 0) > 0 || (parseFloat(r.credit) || 0) > 0))
      .map((r) => ({
        account: r.account,
        debit: parseFloat(r.debit) || 0,
        credit: parseFloat(r.credit) || 0,
      }));

    if (cleanRows.length < 2) {
      setFeedback({
        status: 'error',
        message: 'يرجى اختيار الحسابات وإدخال مبالغ المدين والدائن في سطرين على الأقل.',
      });
      return;
    }

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      playChime('error');
      setFeedback({
        status: 'error',
        message: `القيد غير متوازن! مجموع المدين (${formatMoney(totalDebit, currency)}) لا يساوي مجموع الدائن (${formatMoney(totalCredit, currency)}).`,
      });
      return;
    }

    // Aggregate by account
    const aggregate = (lines: JournalLine[]) => {
      const map = new Map<string, { debit: number; credit: number }>();
      for (const l of lines) {
        const cur = map.get(l.account) ?? { debit: 0, credit: 0 };
        cur.debit += l.debit;
        cur.credit += l.credit;
        map.set(l.account, cur);
      }
      return map;
    };

    const userMap = aggregate(cleanRows);
    const solMap = aggregate(activeExercise.solution);

    let matches = userMap.size === solMap.size;
    if (matches) {
      for (const [acc, vals] of solMap.entries()) {
        const u = userMap.get(acc);
        if (
          !u ||
          Math.abs(u.debit - vals.debit) > 0.01 ||
          Math.abs(u.credit - vals.credit) > 0.01
        ) {
          matches = false;
          break;
        }
      }
    }

    if (matches) {
      playChime('success');
      onMarkSolved(activeExercise.id);
      setShowSolution(true);
      setFeedback({
        status: 'success',
        message: 'إجابة صحيحة ومتوازنة 100%! أحسنت، تم تسجيل التمرين ضمن إنجازاتك.',
      });
    } else {
      playChime('error');
      setFeedback({
        status: 'error',
        message:
          'القيد متوازن لكن الحسابات أو توزيع المبالغ لا يطابق المعالجة الصحيحة. يمكنك طلب تلميح أو عرض القيد النموذجي.',
      });
    }
  };

  const resetEntry = () => {
    setRows(makeEmptyRows());
    setFeedback(null);
    setShowSolution(false);
  };

  // Build T-Accounts & Trial Balance from solved exercises (or all exercises if none solved yet)
  const ledgerSource = useMemo(() => {
    const solved = JOURNAL_EXERCISES.filter((e) => solvedIds.includes(e.id));
    return solved.length > 0 ? solved : JOURNAL_EXERCISES.slice(0, 4);
  }, [solvedIds]);

  const ledgerData = useMemo(() => {
    const accounts = new Map<
      string,
      { debits: number[]; credits: number[]; totalDebit: number; totalCredit: number }
    >();
    for (const ex of ledgerSource) {
      for (const line of ex.solution) {
        const entry = accounts.get(line.account) ?? {
          debits: [],
          credits: [],
          totalDebit: 0,
          totalCredit: 0,
        };
        if (line.debit > 0) {
          entry.debits.push(line.debit);
          entry.totalDebit += line.debit;
        }
        if (line.credit > 0) {
          entry.credits.push(line.credit);
          entry.totalCredit += line.credit;
        }
        accounts.set(line.account, entry);
      }
    }

    const trialRows = Array.from(accounts.entries()).map(([account, data]) => {
      const diff = data.totalDebit - data.totalCredit;
      return {
        account,
        debitBalance: diff > 0 ? diff : 0,
        creditBalance: diff < 0 ? Math.abs(diff) : 0,
        debits: data.debits,
        credits: data.credits,
      };
    });

    const tbDebitTotal = trialRows.reduce((s, r) => s + r.debitBalance, 0);
    const tbCreditTotal = trialRows.reduce((s, r) => s + r.creditBalance, 0);

    return { trialRows, tbDebitTotal, tbCreditTotal };
  }, [ledgerSource]);

  const isPreviewMode = solvedIds.length === 0;

  return (
    <div className="view-enter stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">مختبر القيود اليومية وميزان المراجعة</h1>
          <p className="page-subtitle">
            حل تمارين عملية حقيقية عبر جميع فروع المحاسبة، مع تحقق فوري من توازن المدين والدائن
            وترحيل تلقائي إلى حسابات حرف T وميزان المراجعة.
          </p>
        </div>
        <div className="tabs" role="tablist">
          <button
            type="button"
            className={`tab-btn ${activeTab === 'practice' ? 'active' : ''}`}
            onClick={() => setActiveTab('practice')}
            id="tab-journal-practice"
          >
            <BookOpen size={15} />
            التدريب على القيود
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === 'ledger' ? 'active' : ''}`}
            onClick={() => setActiveTab('ledger')}
            id="tab-journal-ledger"
          >
            <CheckCircle2 size={15} />
            دفتر الأستاذ وميزان المراجعة
          </button>
        </div>
      </header>

      {activeTab === 'practice' ? (
        <div className="stack-md">
          <div className="chip-row">
            <button
              type="button"
              className={`chip ${branchFilter === 'all' ? 'active' : ''}`}
              onClick={() => handleBranchChange('all')}
            >
              الكل ({JOURNAL_EXERCISES.length})
            </button>
            {ACCOUNTING_BRANCHES.map((b) => {
              const count = JOURNAL_EXERCISES.filter((e) => e.branch === b.id).length;
              if (count === 0) return null;
              return (
                <button
                  key={b.id}
                  type="button"
                  className={`chip ${branchFilter === b.id ? 'active' : ''}`}
                  onClick={() => handleBranchChange(b.id)}
                >
                  {b.name} ({count})
                </button>
              );
            })}
          </div>

          <div className="journal-layout">
            {/* Exercises List */}
            <aside className="exercise-list" aria-label="قائمة التمارين">
              {filteredExercises.map((ex) => {
                const isSolved = solvedIds.includes(ex.id);
                const isActive = ex.id === activeExercise.id;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    className={`exercise-item ${isActive ? 'active' : ''}`}
                    onClick={() => handleSelectExercise(ex.id)}
                  >
                    <div className="exercise-item-head">
                      <span className="tag tag-neutral">{BRANCH_MAP[ex.branch].name}</span>
                      {isSolved && <CheckCircle2 size={16} color="var(--accent-primary)" />}
                    </div>
                    <div className="exercise-item-title">{ex.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>المستوى: {ex.difficulty}</span>
                      <span className="num">{ex.date}</span>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Active Workspace */}
            <div className="surface surface-padded stack-md">
              <div className="section-header" style={{ marginBottom: 0 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                    <span className="tag tag-emerald">{BRANCH_MAP[activeExercise.branch].name}</span>
                    <span className="tag tag-amber">{activeExercise.difficulty}</span>
                    <span className="num" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {activeExercise.date}
                    </span>
                    {solvedIds.includes(activeExercise.id) && (
                      <span className="tag tag-emerald">
                        <CheckCircle2 size={13} /> محلول
                      </span>
                    )}
                  </div>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{activeExercise.title}</h2>
                </div>
              </div>

              <div
                className="surface-subtle"
                style={{ padding: '14px 16px', fontSize: '0.94rem', lineHeight: 1.75 }}
              >
                {activeExercise.scenario}
              </div>

              {showHint && (
                <div className="callout callout-amber">
                  <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>تلميح:</strong> {activeExercise.hint}
                  </div>
                </div>
              )}

              {/* Journal Entry Builder */}
              <div className="stack-sm">
                <div
                  className="journal-row-grid"
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    padding: '0 2px',
                  }}
                >
                  <span>اسم الحساب</span>
                  <span>مدين (Dr)</span>
                  <span>دائن (Cr)</span>
                  <span />
                </div>

                {rows.map((row) => (
                  <div key={row.id} className="journal-row-grid">
                    <div className="account-select-wrap">
                      <select
                        className="select"
                        value={row.account}
                        onChange={(e) => updateRow(row.id, 'account', e.target.value)}
                        aria-label="اختيار الحساب"
                      >
                        <option value="">— اختر الحساب —</option>
                        {activeExercise.accountOptions.map((acc) => (
                          <option key={acc} value={acc}>
                            {acc}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="number"
                      min="0"
                      className="input input-num"
                      placeholder="0"
                      value={row.debit}
                      onChange={(e) => updateRow(row.id, 'debit', e.target.value)}
                      aria-label="المبلغ المدين"
                    />
                    <input
                      type="number"
                      min="0"
                      className="input input-num"
                      placeholder="0"
                      value={row.credit}
                      onChange={(e) => updateRow(row.id, 'credit', e.target.value)}
                      aria-label="المبلغ الدائن"
                    />
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => removeRow(row.id)}
                      disabled={rows.length <= 2}
                      title="حذف السطر"
                      aria-label="حذف السطر"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                    paddingTop: 10,
                    borderTop: '1px solid var(--border-light)',
                  }}
                >
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addRow}>
                    <Plus size={15} />
                    إضافة سطر
                  </button>

                  <div style={{ display: 'flex', gap: 18, alignItems: 'center', fontSize: '0.88rem', flexWrap: 'wrap' }}>
                    <span>
                      مجموع المدين:{' '}
                      <strong className="num debit-text">{formatMoney(totalDebit, currency)}</strong>
                    </span>
                    <span>
                      مجموع الدائن:{' '}
                      <strong className="num credit-text">{formatMoney(totalCredit, currency)}</strong>
                    </span>
                    <span className={`tag ${isBalanced ? 'tag-emerald' : 'tag-neutral'}`}>
                      {isBalanced ? 'متوازن' : totalDebit === 0 && totalCredit === 0 ? 'فارغ' : 'غير متوازن'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={checkAnswer}
                  id="btn-check-journal"
                >
                  <CheckCircle2 size={17} />
                  التحقق من القيد
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowHint((h) => !h)}
                >
                  <Lightbulb size={16} />
                  {showHint ? 'إخفاء التلميح' : 'تلميح'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowSolution((s) => !s)}
                >
                  <Eye size={16} />
                  {showSolution ? 'إخفاء الحل' : 'عرض القيد النموذجي'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={resetEntry}>
                  <RotateCcw size={15} />
                  مسح
                </button>
              </div>

              {feedback && (
                <div className={`callout ${feedback.status === 'success' ? 'callout-success' : 'callout-error'}`}>
                  {feedback.status === 'success' ? (
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              {showSolution && (
                <div className="stack-sm">
                  <div className="section-title" style={{ fontSize: '0.94rem' }}>
                    القيد اليومي النموذجي والشرح
                  </div>
                  <div className="table-wrap">
                    <table className="ledger-table">
                      <thead>
                        <tr>
                          <th>الحساب</th>
                          <th className="num-col">مدين</th>
                          <th className="num-col">دائن</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeExercise.solution.map((line, idx) => (
                          <tr key={idx}>
                            <td style={{ paddingRight: line.credit > 0 ? 32 : 14 }}>
                              {line.debit > 0 ? `من ح/ ${line.account}` : `إلى ح/ ${line.account}`}
                            </td>
                            <td className="num-col debit-text">
                              {line.debit > 0 ? formatMoney(line.debit, currency) : '—'}
                            </td>
                            <td className="num-col credit-text">
                              {line.credit > 0 ? formatMoney(line.credit, currency) : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="callout callout-info">
                    <span>{activeExercise.explanation}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="stack-lg">
          {isPreviewMode && (
            <div className="callout callout-info">
              <span>
                أنت تشاهد حالياً بيانات معاينة لأول 4 تمارين. بمجرد حلك للتمارين في تبويب{' '}
                <strong>التدريب على القيود</strong>، سيُبنى دفتر الأستاذ وميزان المراجعة تلقائياً من
                حلولك!
              </span>
            </div>
          )}

          {/* Trial Balance */}
          <section className="surface surface-padded stack-md">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <div>
                <h2 className="section-title">ميزان المراجعة بالأرصدة</h2>
                <p className="section-caption">
                  مجمّع تلقائياً من {ledgerSource.length} قيد محاسبي
                </p>
              </div>
              <span className="tag tag-emerald">
                <CheckCircle2 size={14} /> متوازن
              </span>
            </div>

            <div className="table-wrap">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>اسم الحساب</th>
                    <th className="num-col">رصيد مدين</th>
                    <th className="num-col">رصيد دائن</th>
                  </tr>
                </thead>
                <tbody>
                  {ledgerData.trialRows.map((row) => (
                    <tr key={row.account}>
                      <td>{row.account}</td>
                      <td className="num-col">
                        {row.debitBalance > 0 ? formatMoney(row.debitBalance, currency) : '—'}
                      </td>
                      <td className="num-col">
                        {row.creditBalance > 0 ? formatMoney(row.creditBalance, currency) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td>الإجمالي</td>
                    <td className="num-col ledger-total-double debit-text">
                      {formatMoney(ledgerData.tbDebitTotal, currency)}
                    </td>
                    <td className="num-col ledger-total-double credit-text">
                      {formatMoney(ledgerData.tbCreditTotal, currency)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* T-Accounts */}
          <section className="stack-md">
            <div>
              <h2 className="section-title">دفتر الأستاذ — حسابات حرف (T-Accounts)</h2>
              <p className="section-caption">
                توضح الحركة المدينة والدائنة لكل حساب والرصيد الختامي المرحّل لميزان المراجعة
              </p>
            </div>
            <div className="t-account-grid">
              {ledgerData.trialRows.map((row) => (
                <div key={row.account} className="t-account">
                  <div className="t-account-title">{row.account}</div>
                  <div className="t-account-body">
                    <div className="t-account-col">
                      <div className="t-account-col-head">مدين</div>
                      {row.debits.map((d, i) => (
                        <div key={i} className="t-account-entry debit-text">
                          {formatMoney(d, currency)}
                        </div>
                      ))}
                    </div>
                    <div className="t-account-col">
                      <div className="t-account-col-head">دائن</div>
                      {row.credits.map((c, i) => (
                        <div key={i} className="t-account-entry credit-text">
                          {formatMoney(c, currency)}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="t-account-footer">
                    <span>الرصيد:</span>
                    <span className="num">
                      {row.debitBalance > 0
                        ? `${formatMoney(row.debitBalance, currency)} (مدين)`
                        : `${formatMoney(row.creditBalance, currency)} (دائن)`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
