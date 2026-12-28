import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Scale, Shuffle } from 'lucide-react';
import type { CurrencyCode } from '../types';
import {
  BASE_STATEMENT_ITEMS,
  CLASSIFICATION_CHALLENGES,
} from '../data/financialStatements';
import { formatMoney } from '../utils/storage';
import { playChime } from '../utils/sound';

interface StatementsViewProps {
  currency: CurrencyCode;
  classifiedCorrectCount: number;
  onRecordClassificationCorrect: () => void;
}

type StmtTab = 'income' | 'balance' | 'cashflow' | 'classify';

export function StatementsView({
  currency,
  classifiedCorrectCount,
  onRecordClassificationCorrect,
}: StatementsViewProps) {
  const [activeTab, setActiveTab] = useState<StmtTab>('balance');
  const [amounts, setAmounts] = useState<Record<string, number>>(() =>
    BASE_STATEMENT_ITEMS.reduce(
      (acc, item) => {
        acc[item.id] = item.amount;
        return acc;
      },
      {} as Record<string, number>,
    ),
  );

  // Classifier challenge state
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<'income' | 'balance' | 'cashflow' | null>(null);

  const resetAmounts = () => {
    setAmounts(
      BASE_STATEMENT_ITEMS.reduce(
        (acc, item) => {
          acc[item.id] = item.amount;
          return acc;
        },
        {} as Record<string, number>,
      ),
    );
  };

  // Calculations
  const calc = useMemo(() => {
    const sumCat = (cat: string) =>
      BASE_STATEMENT_ITEMS.filter((i) => i.category === cat).reduce(
        (s, i) => s + (amounts[i.id] ?? 0),
        0,
      );

    const netSales = sumCat('revenue');
    const cogs = sumCat('cogs');
    const grossProfit = netSales - cogs;
    const opex = sumCat('opex');
    const operatingIncome = grossProfit - opex;
    const otherAndTax = sumCat('other');
    const netIncome = operatingIncome + otherAndTax;

    const currentAssets = sumCat('current_asset');
    const nonCurrentAssets = sumCat('non_current_asset');
    const totalAssets = currentAssets + nonCurrentAssets;

    const currentLiabilities = sumCat('current_liability');
    const nonCurrentLiabilities = sumCat('non_current_liability');
    const totalLiabilities = currentLiabilities + nonCurrentLiabilities;

    const equity = sumCat('equity');
    const totalLiabAndEquity = totalLiabilities + equity;
    const bsDiff = totalAssets - totalLiabAndEquity;

    const opCF = sumCat('operating_cf');
    const invCF = sumCat('investing_cf');
    const finCF = sumCat('financing_cf');
    const netChangeCF = opCF + invCF + finCF;
    const beginningCash = 30000;
    const endingCash = beginningCash + netChangeCF;

    return {
      netSales,
      cogs,
      grossProfit,
      opex,
      operatingIncome,
      otherAndTax,
      netIncome,
      currentAssets,
      nonCurrentAssets,
      totalAssets,
      currentLiabilities,
      nonCurrentLiabilities,
      totalLiabilities,
      equity,
      totalLiabAndEquity,
      bsDiff,
      opCF,
      invCF,
      finCF,
      netChangeCF,
      beginningCash,
      endingCash,
    };
  }, [amounts]);

  const handleEdit = (id: string, val: string) => {
    setAmounts((prev) => ({ ...prev, [id]: parseFloat(val) || 0 }));
  };

  const renderEditableGroup = (category: string) =>
    BASE_STATEMENT_ITEMS.filter((i) => i.category === category).map((item) => (
      <div key={item.id} className="stmt-row">
        <div>
          <div>{item.label}</div>
          <div className="mono" style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
            {item.enLabel}
          </div>
        </div>
        <input
          type="number"
          className="stmt-row-input"
          value={amounts[item.id] ?? 0}
          onChange={(e) => handleEdit(item.id, e.target.value)}
          aria-label={item.label}
        />
      </div>
    ));

  const currentChallenge = CLASSIFICATION_CHALLENGES[challengeIdx];

  const handleClassify = (choice: 'income' | 'balance' | 'cashflow') => {
    if (selectedChoice) return;
    setSelectedChoice(choice);
    if (choice === currentChallenge.correctStatement) {
      playChime('success');
      onRecordClassificationCorrect();
    } else {
      playChime('error');
    }
  };

  const nextChallenge = () => {
    setSelectedChoice(null);
    setChallengeIdx((i) => (i + 1) % CLASSIFICATION_CHALLENGES.length);
  };

  const stmtLabels: Record<'income' | 'balance' | 'cashflow', string> = {
    income: 'قائمة الدخل',
    balance: 'قائمة المركز المالي (الميزانية)',
    cashflow: 'قائمة التدفقات النقدية',
  };

  return (
    <div className="view-enter stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">القوائم المالية التفاعلية</h1>
          <p className="page-subtitle">
            عدّل أي رقم في القوائم الثلاث وراقب أثره الفوري على الأرباح وتوازن المعادلة المحاسبية،
            أو اختبر مهارتك في تصنيف البنود.
          </p>
        </div>
        <div className="page-actions">
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'balance' ? 'active' : ''}`}
              onClick={() => setActiveTab('balance')}
            >
              المركز المالي
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'income' ? 'active' : ''}`}
              onClick={() => setActiveTab('income')}
            >
              قائمة الدخل
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'cashflow' ? 'active' : ''}`}
              onClick={() => setActiveTab('cashflow')}
            >
              التدفقات النقدية
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'classify' ? 'active' : ''}`}
              onClick={() => setActiveTab('classify')}
            >
              <Shuffle size={14} />
              اختبار التصنيف
            </button>
          </div>
          {activeTab !== 'classify' && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={resetAmounts}>
              <RotateCcw size={14} />
              إعادة الأرقام الأصلية
            </button>
          )}
        </div>
      </header>

      {/* Live Accounting Equation Banner */}
      {activeTab === 'balance' && (
        <div className="stack-md">
          <div className="surface equation-banner">
            <div className="equation-term">
              <span className="equation-term-label">إجمالي الأصول</span>
              <span className="equation-term-value" style={{ color: 'var(--text-primary)' }}>
                {formatMoney(calc.totalAssets, currency)}
              </span>
            </div>
            <span className="equation-op">=</span>
            <div className="equation-term">
              <span className="equation-term-label">إجمالي الالتزامات</span>
              <span className="equation-term-value" style={{ color: 'var(--accent-debit)' }}>
                {formatMoney(calc.totalLiabilities, currency)}
              </span>
            </div>
            <span className="equation-op">+</span>
            <div className="equation-term">
              <span className="equation-term-label">حقوق الملكية</span>
              <span className="equation-term-value" style={{ color: 'var(--accent-credit)' }}>
                {formatMoney(calc.equity, currency)}
              </span>
            </div>
            <span
              className={`tag ${Math.abs(calc.bsDiff) < 0.01 ? 'tag-emerald' : 'tag-debit'}`}
              style={{ marginRight: 8 }}
            >
              <Scale size={14} />
              {Math.abs(calc.bsDiff) < 0.01
                ? 'الميزانية متوازنة'
                : `فرق التوازن: ${formatMoney(calc.bsDiff, currency)}`}
            </span>
          </div>

          <div className="grid-2">
            {/* Assets */}
            <div className="surface surface-padded stack-md">
              <h2 className="section-title">الأصول (Assets)</h2>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  الأصول المتداولة
                </div>
                {renderEditableGroup('current_asset')}
                <div className="stmt-subtotal">
                  <span>إجمالي الأصول المتداولة</span>
                  <span className="num">{formatMoney(calc.currentAssets, currency)}</span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  الأصول غير المتداولة
                </div>
                {renderEditableGroup('non_current_asset')}
                <div className="stmt-subtotal">
                  <span>إجمالي الأصول غير المتداولة</span>
                  <span className="num">{formatMoney(calc.nonCurrentAssets, currency)}</span>
                </div>
              </div>

              <div className="stmt-grandtotal">
                <span>إجمالي الأصول</span>
                <span className="num">{formatMoney(calc.totalAssets, currency)}</span>
              </div>
            </div>

            {/* Liabilities & Equity */}
            <div className="surface surface-padded stack-md">
              <h2 className="section-title">الالتزامات وحقوق الملكية</h2>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  الالتزامات المتداولة
                </div>
                {renderEditableGroup('current_liability')}
                <div className="stmt-subtotal">
                  <span>إجمالي الالتزامات المتداولة</span>
                  <span className="num">{formatMoney(calc.currentLiabilities, currency)}</span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  الالتزامات غير المتداولة
                </div>
                {renderEditableGroup('non_current_liability')}
                <div className="stmt-subtotal">
                  <span>إجمالي الالتزامات غير المتداولة</span>
                  <span className="num">{formatMoney(calc.nonCurrentLiabilities, currency)}</span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  حقوق الملكية
                </div>
                {renderEditableGroup('equity')}
                <div className="stmt-subtotal">
                  <span>إجمالي حقوق الملكية</span>
                  <span className="num">{formatMoney(calc.equity, currency)}</span>
                </div>
              </div>

              <div className="stmt-grandtotal">
                <span>إجمالي الالتزامات وحقوق الملكية</span>
                <span className="num">{formatMoney(calc.totalLiabAndEquity, currency)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'income' && (
        <div className="surface surface-padded stack-md" style={{ maxWidth: 780, margin: '0 auto', width: '100%' }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="section-title">قائمة الدخل متعددة الخطوات (Multi-Step Income Statement)</h2>
              <p className="section-caption">عدّل المبيعات أو التكاليف لترى أثرها المباشر على الهوامش</p>
            </div>
            <span className="tag tag-emerald num">
              هامش الربح:{' '}
              {calc.netSales > 0 ? ((calc.netIncome / calc.netSales) * 100).toFixed(1) : '0.0'}%
            </span>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
              الإيرادات
            </div>
            {renderEditableGroup('revenue')}
            <div className="stmt-subtotal">
              <span>صافي المبيعات</span>
              <span className="num">{formatMoney(calc.netSales, currency)}</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
              تكلفة المبيعات (تُطرح)
            </div>
            {renderEditableGroup('cogs')}
            <div className="stmt-subtotal">
              <span>مجمل الربح (Gross Profit)</span>
              <span className="num">{formatMoney(calc.grossProfit, currency)}</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
              المصروفات التشغيلية (تُطرح)
            </div>
            {renderEditableGroup('opex')}
            <div className="stmt-subtotal">
              <span>الربح التشغيلي (Operating Income / EBIT)</span>
              <span className="num">{formatMoney(calc.operatingIncome, currency)}</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
              بنود غير تشغيلية وضريبة الدخل
            </div>
            {renderEditableGroup('other')}
          </div>

          <div className="stmt-grandtotal">
            <span>صافي الربح (Net Income)</span>
            <span className="num">{formatMoney(calc.netIncome, currency)}</span>
          </div>
        </div>
      )}

      {activeTab === 'cashflow' && (
        <div className="surface surface-padded stack-md" style={{ maxWidth: 780, margin: '0 auto', width: '100%' }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="section-title">قائمة التدفقات النقدية — الطريقة غير المباشرة</h2>
              <p className="section-caption">تحويل صافي الربح الاستحقاقي إلى صافي تغير فعلي في النقدية</p>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
              أولاً: التدفقات النقدية من الأنشطة التشغيلية
            </div>
            {renderEditableGroup('operating_cf')}
            <div className="stmt-subtotal">
              <span>صافي التدفق التشغيلي</span>
              <span className="num">{formatMoney(calc.opCF, currency)}</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
              ثانياً: التدفقات النقدية من الأنشطة الاستثمارية
            </div>
            {renderEditableGroup('investing_cf')}
            <div className="stmt-subtotal">
              <span>صافي التدفق الاستثماري</span>
              <span className="num">{formatMoney(calc.invCF, currency)}</span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
              ثالثاً: التدفقات النقدية من الأنشطة التمويلية
            </div>
            {renderEditableGroup('financing_cf')}
            <div className="stmt-subtotal">
              <span>صافي التدفق التمويلي</span>
              <span className="num">{formatMoney(calc.finCF, currency)}</span>
            </div>
          </div>

          <div className="stmt-row" style={{ paddingTop: 12 }}>
            <strong>صافي التغير في النقدية خلال الفترة</strong>
            <strong className="num">{formatMoney(calc.netChangeCF, currency)}</strong>
          </div>
          <div className="stmt-row">
            <span>رصيد النقدية أول الفترة</span>
            <span className="num">{formatMoney(calc.beginningCash, currency)}</span>
          </div>
          <div className="stmt-grandtotal">
            <span>رصيد النقدية آخر الفترة (مطابق للميزانية)</span>
            <span className="num">{formatMoney(calc.endingCash, currency)}</span>
          </div>
        </div>
      )}

      {activeTab === 'classify' && (
        <div className="surface surface-padded stack-md quiz-card" style={{ width: '100%' }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="section-title">اختبار تصنيف البنود المحاسبية</h2>
              <p className="section-caption">
                سؤال <span className="num">{challengeIdx + 1}</span> من{' '}
                <span className="num">{CLASSIFICATION_CHALLENGES.length}</span>
              </p>
            </div>
            <span className="tag tag-emerald">
              <CheckCircle2 size={14} /> إجابات صحيحة: <span className="num">{classifiedCorrectCount}</span>
            </span>
          </div>

          <div
            className="surface-subtle"
            style={{ padding: '26px 20px', textAlign: 'center', borderRadius: 'var(--radius-md)' }}
          >
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              في أي قائمة مالية يظهر البند التالي؟
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {currentChallenge.item}
            </div>
          </div>

          <div className="grid-3">
            {(['income', 'balance', 'cashflow'] as const).map((choice) => {
              const isSelected = selectedChoice === choice;
              const isCorrect = currentChallenge.correctStatement === choice;
              let cls = 'btn btn-secondary btn-lg';
              if (selectedChoice) {
                if (isCorrect) cls = 'btn btn-lg';
              }
              return (
                <button
                  key={choice}
                  type="button"
                  className={cls}
                  style={
                    selectedChoice && isCorrect
                      ? {
                          backgroundColor: 'var(--accent-primary-soft)',
                          borderColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary-text)',
                        }
                      : selectedChoice && isSelected && !isCorrect
                        ? {
                            backgroundColor: 'var(--accent-debit-soft)',
                            borderColor: 'var(--accent-debit)',
                            color: 'var(--accent-debit)',
                          }
                        : undefined
                  }
                  onClick={() => handleClassify(choice)}
                >
                  {stmtLabels[choice]}
                </button>
              );
            })}
          </div>

          {selectedChoice && (
            <div
              className={`callout ${
                selectedChoice === currentChallenge.correctStatement
                  ? 'callout-success'
                  : 'callout-error'
              }`}
              style={{ flexDirection: 'column', gap: 6 }}
            >
              <strong>
                {selectedChoice === currentChallenge.correctStatement ? 'إجابة صحيحة!' : 'ليست دقيقة — راجع التصنيف:'}{' '}
                {currentChallenge.subLabel}
              </strong>
              <span>{currentChallenge.explanation}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-primary" onClick={nextChallenge}>
              البند التالي
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
