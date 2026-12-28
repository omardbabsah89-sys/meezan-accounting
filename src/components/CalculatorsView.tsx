import { useMemo, useState } from 'react';
import type { CurrencyCode } from '../types';
import { formatMoney, formatNumber } from '../utils/storage';

interface CalculatorsViewProps {
  currency: CurrencyCode;
}

type CalcTab = 'depreciation' | 'ratios' | 'breakeven' | 'tvm' | 'inventory';

export function CalculatorsView({ currency }: CalculatorsViewProps) {
  const [tab, setTab] = useState<CalcTab>('depreciation');

  // 1. Depreciation
  const [assetCost, setAssetCost] = useState(50000);
  const [salvage, setSalvage] = useState(5000);
  const [usefulLife, setUsefulLife] = useState(5);
  const [depMethod, setDepMethod] = useState<'sl' | 'ddb' | 'syd'>('sl');

  const depSchedule = useMemo(() => {
    const cost = Math.max(0, assetCost);
    const salv = Math.min(Math.max(0, salvage), cost);
    const life = Math.max(1, Math.min(40, Math.round(usefulLife)));
    const depreciableBase = cost - salv;
    const rows: { year: number; beginBook: number; expense: number; accum: number; endBook: number }[] = [];

    let book = cost;
    let accum = 0;
    const sydSum = (life * (life + 1)) / 2;

    for (let y = 1; y <= life; y++) {
      let exp = 0;
      if (depMethod === 'sl') {
        exp = depreciableBase / life;
      } else if (depMethod === 'ddb') {
        const rate = 2 / life;
        exp = book * rate;
        if (book - exp < salv) exp = Math.max(0, book - salv);
        if (y === life && book - exp > salv) exp = Math.max(0, book - salv);
      } else {
        exp = (depreciableBase * (life - y + 1)) / sydSum;
      }
      accum += exp;
      const endBook = Math.max(salv, book - exp);
      rows.push({ year: y, beginBook: book, expense: exp, accum, endBook });
      book = endBook;
    }
    return rows;
  }, [assetCost, salvage, usefulLife, depMethod]);

  // 2. Financial Ratios
  const [curAssets, setCurAssets] = useState(176000);
  const [inventory, setInventory] = useState(48000);
  const [totAssets, setTotAssets] = useState(480000);
  const [curLiab, setCurLiab] = useState(80000);
  const [totLiab, setTotLiab] = useState(224000);
  const [equity, setEquity] = useState(256000);
  const [sales, setSales] = useState(408000);
  const [netIncome, setNetIncome] = useState(56000);

  const ratios = useMemo(() => {
    const currentRatio = curLiab > 0 ? curAssets / curLiab : 0;
    const quickRatio = curLiab > 0 ? (curAssets - inventory) / curLiab : 0;
    const profitMargin = sales > 0 ? (netIncome / sales) * 100 : 0;
    const roa = totAssets > 0 ? (netIncome / totAssets) * 100 : 0;
    const roe = equity > 0 ? (netIncome / equity) * 100 : 0;
    const debtRatio = totAssets > 0 ? (totLiab / totAssets) * 100 : 0;
    return [
      {
        label: 'نسبة التداول (السيولة الجارية)',
        value: `${formatNumber(currentRatio, 2)}x`,
        formula: 'الأصول المتداولة ÷ الالتزامات المتداولة',
        status: currentRatio >= 1.5 ? 'جيدة' : currentRatio >= 1 ? 'مقبولة' : 'منخفضة',
        tag: currentRatio >= 1.5 ? 'emerald' : currentRatio >= 1 ? 'amber' : 'debit',
      },
      {
        label: 'نسبة السيولة السريعة',
        value: `${formatNumber(quickRatio, 2)}x`,
        formula: '(الأصول المتداولة − المخزون) ÷ الالتزامات المتداولة',
        status: quickRatio >= 1 ? 'جيدة' : quickRatio >= 0.7 ? 'مقبولة' : 'تحتاج متابعة',
        tag: quickRatio >= 1 ? 'emerald' : quickRatio >= 0.7 ? 'amber' : 'debit',
      },
      {
        label: 'هامش صافي الربح',
        value: `${formatNumber(profitMargin, 1)}%`,
        formula: 'صافي الربح ÷ صافي المبيعات',
        status: profitMargin >= 12 ? 'مرتفع' : profitMargin >= 5 ? 'متوسط' : 'منخفض',
        tag: profitMargin >= 12 ? 'emerald' : profitMargin >= 5 ? 'amber' : 'debit',
      },
      {
        label: 'العائد على الأصول (ROA)',
        value: `${formatNumber(roa, 1)}%`,
        formula: 'صافي الربح ÷ إجمالي الأصول',
        status: roa >= 8 ? 'كفاءة عالية' : roa >= 3 ? 'مقبول' : 'ضعيف',
        tag: roa >= 8 ? 'emerald' : roa >= 3 ? 'amber' : 'debit',
      },
      {
        label: 'العائد على حقوق الملكية (ROE)',
        value: `${formatNumber(roe, 1)}%`,
        formula: 'صافي الربح ÷ إجمالي حقوق الملكية',
        status: roe >= 15 ? 'ممتاز' : roe >= 8 ? 'جيد' : 'منخفض',
        tag: roe >= 15 ? 'emerald' : roe >= 8 ? 'amber' : 'debit',
      },
      {
        label: 'نسبة المديونية (Debt Ratio)',
        value: `${formatNumber(debtRatio, 1)}%`,
        formula: 'إجمالي الالتزامات ÷ إجمالي الأصول',
        status: debtRatio <= 50 ? 'آمنة' : debtRatio <= 70 ? 'متوسطة' : 'مرتفعة',
        tag: debtRatio <= 50 ? 'emerald' : debtRatio <= 70 ? 'amber' : 'debit',
      },
    ];
  }, [curAssets, inventory, totAssets, curLiab, totLiab, equity, sales, netIncome]);

  // 3. Break-Even Point
  const [fixedCosts, setFixedCosts] = useState(60000);
  const [sellPrice, setSellPrice] = useState(80);
  const [varCost, setVarCost] = useState(50);
  const [expectedUnits, setExpectedUnits] = useState(3200);
  const [targetProfit, setTargetProfit] = useState(30000);

  const bep = useMemo(() => {
    const cmUnit = sellPrice - varCost;
    const cmRatio = sellPrice > 0 ? cmUnit / sellPrice : 0;
    const units = cmUnit > 0 ? Math.ceil(fixedCosts / cmUnit) : 0;
    const revenue = units * sellPrice;
    const targetUnits = cmUnit > 0 ? Math.ceil((fixedCosts + targetProfit) / cmUnit) : 0;
    const marginSafetyUnits = expectedUnits - units;
    const expectedProfit = expectedUnits * cmUnit - fixedCosts;
    return { cmUnit, cmRatio, units, revenue, targetUnits, marginSafetyUnits, expectedProfit };
  }, [fixedCosts, sellPrice, varCost, expectedUnits, targetProfit]);

  // 4. TVM
  const [tvmPrincipal, setTvmPrincipal] = useState(10000);
  const [tvmRate, setTvmRate] = useState(8);
  const [tvmYears, setTvmYears] = useState(5);

  const tvm = useMemo(() => {
    const r = tvmRate / 100;
    const n = Math.max(0, tvmYears);
    const fv = tvmPrincipal * Math.pow(1 + r, n);
    const pv = tvmPrincipal / Math.pow(1 + r, n);
    return { fv, pv, interestEarned: fv - tvmPrincipal };
  }, [tvmPrincipal, tvmRate, tvmYears]);

  // 5. Inventory (FIFO vs Weighted Avg)
  const [b1Qty, setB1Qty] = useState(100);
  const [b1Cost, setB1Cost] = useState(10);
  const [b2Qty, setB2Qty] = useState(150);
  const [b2Cost, setB2Cost] = useState(14);
  const [soldQty, setSoldQty] = useState(140);

  const invCalc = useMemo(() => {
    const totalQty = b1Qty + b2Qty;
    const totalCost = b1Qty * b1Cost + b2Qty * b2Cost;
    const clampedSold = Math.min(Math.max(0, soldQty), totalQty);
    const endingQty = totalQty - clampedSold;

    // FIFO
    const fromB1 = Math.min(clampedSold, b1Qty);
    const fromB2 = Math.max(0, clampedSold - fromB1);
    const fifoCogs = fromB1 * b1Cost + fromB2 * b2Cost;
    const fifoEnd = totalCost - fifoCogs;

    // Weighted Average
    const avgUnitCost = totalQty > 0 ? totalCost / totalQty : 0;
    const waCogs = clampedSold * avgUnitCost;
    const waEnd = endingQty * avgUnitCost;

    return { totalQty, totalCost, clampedSold, endingQty, avgUnitCost, fifoCogs, fifoEnd, waCogs, waEnd };
  }, [b1Qty, b1Cost, b2Qty, b2Cost, soldQty]);

  return (
    <div className="view-enter stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">الحاسبات المحاسبية والمالية</h1>
          <p className="page-subtitle">
            أدوات حسابية فورية مع عرض المعادلات والتفسيرات لمساعدتك في حل الواجبات ومراجعة القوانين.
          </p>
        </div>
      </header>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'depreciation' ? 'active' : ''}`}
          onClick={() => setTab('depreciation')}
        >
          الإهلاك
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'ratios' ? 'active' : ''}`}
          onClick={() => setTab('ratios')}
        >
          النسب المالية
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'breakeven' ? 'active' : ''}`}
          onClick={() => setTab('breakeven')}
        >
          نقطة التعادل
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'inventory' ? 'active' : ''}`}
          onClick={() => setTab('inventory')}
        >
          المخزون (FIFO)
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'tvm' ? 'active' : ''}`}
          onClick={() => setTab('tvm')}
        >
          القيمة الزمنية للنقود
        </button>
      </div>

      {/* Depreciation */}
      {tab === 'depreciation' && (
        <div className="stack-md">
          <div className="surface surface-padded grid-4">
            <div className="field">
              <label htmlFor="dep-cost">تكلفة الأصل</label>
              <input
                id="dep-cost"
                type="number"
                className="input input-num"
                value={assetCost}
                onChange={(e) => setAssetCost(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="field">
              <label htmlFor="dep-salvage">قيمة الخردة المقدرة</label>
              <input
                id="dep-salvage"
                type="number"
                className="input input-num"
                value={salvage}
                onChange={(e) => setSalvage(parseFloat(e.target.value) || 0)}
              />
            </div>
            <div className="field">
              <label htmlFor="dep-life">العمر الإنتاجي (سنوات)</label>
              <input
                id="dep-life"
                type="number"
                min="1"
                max="40"
                className="input input-num"
                value={usefulLife}
                onChange={(e) => setUsefulLife(parseFloat(e.target.value) || 1)}
              />
            </div>
            <div className="field">
              <label htmlFor="dep-method">طريقة الإهلاك</label>
              <select
                id="dep-method"
                className="select"
                value={depMethod}
                onChange={(e) => setDepMethod(e.target.value as 'sl' | 'ddb' | 'syd')}
              >
                <option value="sl">القسط الثابت (Straight-Line)</option>
                <option value="ddb">القسط المتناقص المضاعف (DDB)</option>
                <option value="syd">مجموع أرقام السنوات (SYD)</option>
              </select>
            </div>
          </div>

          <div className="surface surface-padded stack-md">
            <div className="section-header" style={{ marginBottom: 0 }}>
              <h2 className="section-title">جدول الإهلاك السنوي</h2>
              <span className="tag tag-emerald num">
                القيمة القابلة للإهلاك: {formatMoney(Math.max(0, assetCost - salvage), currency)}
              </span>
            </div>
            <div className="table-wrap">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>السنة</th>
                    <th className="num-col">القيمة الدفترية أول السنة</th>
                    <th className="num-col">مصروف الإهلاك</th>
                    <th className="num-col">مجمع الإهلاك</th>
                    <th className="num-col">القيمة الدفترية آخر السنة</th>
                  </tr>
                </thead>
                <tbody>
                  {depSchedule.map((row) => (
                    <tr key={row.year}>
                      <td className="num">السنة {row.year}</td>
                      <td className="num-col">{formatMoney(row.beginBook, currency, 2)}</td>
                      <td className="num-col debit-text">{formatMoney(row.expense, currency, 2)}</td>
                      <td className="num-col">{formatMoney(row.accum, currency, 2)}</td>
                      <td className="num-col credit-text">{formatMoney(row.endBook, currency, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Financial Ratios */}
      {tab === 'ratios' && (
        <div className="stack-md">
          <div className="surface surface-padded grid-4">
            <div className="field">
              <label>الأصول المتداولة</label>
              <input type="number" className="input input-num" value={curAssets} onChange={(e) => setCurAssets(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>المخزون السلعي</label>
              <input type="number" className="input input-num" value={inventory} onChange={(e) => setInventory(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>إجمالي الأصول</label>
              <input type="number" className="input input-num" value={totAssets} onChange={(e) => setTotAssets(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>الالتزامات المتداولة</label>
              <input type="number" className="input input-num" value={curLiab} onChange={(e) => setCurLiab(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>إجمالي الالتزامات</label>
              <input type="number" className="input input-num" value={totLiab} onChange={(e) => setTotLiab(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>حقوق الملكية</label>
              <input type="number" className="input input-num" value={equity} onChange={(e) => setEquity(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>صافي المبيعات</label>
              <input type="number" className="input input-num" value={sales} onChange={(e) => setSales(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>صافي الربح</label>
              <input type="number" className="input input-num" value={netIncome} onChange={(e) => setNetIncome(parseFloat(e.target.value) || 0)} />
            </div>
          </div>

          <div className="grid-3">
            {ratios.map((r) => (
              <div key={r.label} className="ratio-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{r.label}</span>
                  <span className={`tag tag-${r.tag}`}>{r.status}</span>
                </div>
                <div className="ratio-value">{r.value}</div>
                <div className="ratio-formula">{r.formula}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Break-even */}
      {tab === 'breakeven' && (
        <div className="stack-md">
          <div className="surface surface-padded grid-3">
            <div className="field">
              <label>التكاليف الثابتة الكلية</label>
              <input type="number" className="input input-num" value={fixedCosts} onChange={(e) => setFixedCosts(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>سعر بيع الوحدة</label>
              <input type="number" className="input input-num" value={sellPrice} onChange={(e) => setSellPrice(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>التكلفة المتغيرة للوحدة</label>
              <input type="number" className="input input-num" value={varCost} onChange={(e) => setVarCost(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>المبيعات المتوقعة (وحدات)</label>
              <input type="number" className="input input-num" value={expectedUnits} onChange={(e) => setExpectedUnits(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>الربح المستهدف</label>
              <input type="number" className="input input-num" value={targetProfit} onChange={(e) => setTargetProfit(parseFloat(e.target.value) || 0)} />
            </div>
          </div>

          {bep.cmUnit <= 0 ? (
            <div className="callout callout-error">
              يجب أن يكون سعر البيع أكبر من التكلفة المتغيرة للوحدة حتى يكون هامش المساهمة موجباً.
            </div>
          ) : (
            <div className="grid-3">
              <div className="ratio-card">
                <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>هامش المساهمة للوحدة</span>
                <div className="ratio-value">{formatMoney(bep.cmUnit, currency, 2)}</div>
                <span className="ratio-formula">
                  نسبة هامش المساهمة: {(bep.cmRatio * 100).toFixed(1)}%
                </span>
              </div>
              <div className="ratio-card">
                <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>نقطة التعادل بالوحدات</span>
                <div className="ratio-value">{formatNumber(bep.units, 0)}</div>
                <span className="ratio-formula">
                  بقيمة مبيعات: {formatMoney(bep.revenue, currency)}
                </span>
              </div>
              <div className="ratio-card">
                <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>وحدات الربح المستهدف</span>
                <div className="ratio-value">{formatNumber(bep.targetUnits, 0)}</div>
                <span className="ratio-formula">
                  هامش الأمان المتوقع: {formatNumber(bep.marginSafetyUnits, 0)} وحدة
                </span>
              </div>
            </div>
          )}

          <div className="callout callout-info">
            <span>
              عند بيع <strong className="num">{formatNumber(expectedUnits, 0)}</strong> وحدة، فإن صافي
              الربح التشغيلي المتوقع هو{' '}
              <strong className="num">{formatMoney(bep.expectedProfit, currency)}</strong>.
            </span>
          </div>
        </div>
      )}

      {/* Inventory */}
      {tab === 'inventory' && (
        <div className="stack-md">
          <div className="surface surface-padded grid-3">
            <div className="field">
              <label>كمية مخزون أول المدة / الدفعة 1</label>
              <input type="number" className="input input-num" value={b1Qty} onChange={(e) => setB1Qty(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>تكلفة الوحدة (الدفعة 1)</label>
              <input type="number" className="input input-num" value={b1Cost} onChange={(e) => setB1Cost(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>الوحدات المباعة</label>
              <input type="number" className="input input-num" value={soldQty} onChange={(e) => setSoldQty(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>كمية المشتريات / الدفعة 2</label>
              <input type="number" className="input input-num" value={b2Qty} onChange={(e) => setB2Qty(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>تكلفة الوحدة (الدفعة 2)</label>
              <input type="number" className="input input-num" value={b2Cost} onChange={(e) => setB2Cost(parseFloat(e.target.value) || 0)} />
            </div>
          </div>

          <div className="grid-2">
            <div className="surface surface-padded stack-sm">
              <h3 className="section-title">الوارد أولاً صادر أولاً (FIFO)</h3>
              <div className="stmt-row">
                <span>تكلفة البضاعة المباعة (COGS)</span>
                <strong className="num debit-text">{formatMoney(invCalc.fifoCogs, currency, 2)}</strong>
              </div>
              <div className="stmt-row">
                <span>تكلفة مخزون آخر المدة ({invCalc.endingQty} وحدة)</span>
                <strong className="num credit-text">{formatMoney(invCalc.fifoEnd, currency, 2)}</strong>
              </div>
            </div>

            <div className="surface surface-padded stack-sm">
              <h3 className="section-title">المتوسط المرجح (Weighted Avg)</h3>
              <div className="stmt-row">
                <span>متوسط تكلفة الوحدة</span>
                <strong className="num">{formatMoney(invCalc.avgUnitCost, currency, 2)}</strong>
              </div>
              <div className="stmt-row">
                <span>تكلفة البضاعة المباعة (COGS)</span>
                <strong className="num debit-text">{formatMoney(invCalc.waCogs, currency, 2)}</strong>
              </div>
              <div className="stmt-row">
                <span>تكلفة مخزون آخر المدة ({invCalc.endingQty} وحدة)</span>
                <strong className="num credit-text">{formatMoney(invCalc.waEnd, currency, 2)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TVM */}
      {tab === 'tvm' && (
        <div className="stack-md">
          <div className="surface surface-padded grid-3">
            <div className="field">
              <label>المبلغ الأساسي</label>
              <input type="number" className="input input-num" value={tvmPrincipal} onChange={(e) => setTvmPrincipal(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>معدل الفائدة / الخصم السنوي (%)</label>
              <input type="number" step="0.5" className="input input-num" value={tvmRate} onChange={(e) => setTvmRate(parseFloat(e.target.value) || 0)} />
            </div>
            <div className="field">
              <label>عدد السنوات (n)</label>
              <input type="number" min="0" className="input input-num" value={tvmYears} onChange={(e) => setTvmYears(parseFloat(e.target.value) || 0)} />
            </div>
          </div>

          <div className="grid-3">
            <div className="ratio-card">
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>القيمة المستقبلية (FV)</span>
              <div className="ratio-value credit-text">{formatMoney(tvm.fv, currency, 2)}</div>
              <span className="ratio-formula">FV = PV × (1 + r)ⁿ</span>
            </div>
            <div className="ratio-card">
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>الفائدة المركبة المكتسبة</span>
              <div className="ratio-value">{formatMoney(tvm.interestEarned, currency, 2)}</div>
              <span className="ratio-formula">الفرق بين القيمة المستقبلية والأصل</span>
            </div>
            <div className="ratio-card">
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>القيمة الحالية (PV) لنفس المبلغ مستقبلاً</span>
              <div className="ratio-value" style={{ color: 'var(--accent-info)' }}>{formatMoney(tvm.pv, currency, 2)}</div>
              <span className="ratio-formula">PV = FV ÷ (1 + r)ⁿ</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
