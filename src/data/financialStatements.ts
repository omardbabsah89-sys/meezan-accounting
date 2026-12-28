import type { StatementLineItem } from '../types';

export const BASE_STATEMENT_ITEMS: StatementLineItem[] = [
  // Income Statement
  { id: 'is-1', label: 'إيرادات المبيعات والخدمات', enLabel: 'Sales & Service Revenue', amount: 420000, statement: 'income', category: 'revenue' },
  { id: 'is-2', label: 'مردودات وخصم مسموح به', enLabel: 'Sales Returns & Discounts', amount: -12000, statement: 'income', category: 'revenue' },
  { id: 'is-3', label: 'تكلفة البضاعة المباعة', enLabel: 'Cost of Goods Sold', amount: 218000, statement: 'income', category: 'cogs' },
  { id: 'is-4', label: 'مصروف الرواتب والأجور', enLabel: 'Salaries & Wages Expense', amount: 62000, statement: 'income', category: 'opex' },
  { id: 'is-5', label: 'مصروف الإيجار', enLabel: 'Rent Expense', amount: 18000, statement: 'income', category: 'opex' },
  { id: 'is-6', label: 'مصروف الإهلاك', enLabel: 'Depreciation Expense', amount: 14000, statement: 'income', category: 'opex' },
  { id: 'is-7', label: 'مصروفات تسويقية وإدارية', enLabel: 'Selling & Admin Expense', amount: 21000, statement: 'income', category: 'opex' },
  { id: 'is-8', label: 'إيرادات فوائد', enLabel: 'Interest Income', amount: 5000, statement: 'income', category: 'other' },
  { id: 'is-9', label: 'مصروف فوائد تمويلية', enLabel: 'Interest Expense', amount: -10000, statement: 'income', category: 'other' },
  { id: 'is-10', label: 'مصروف ضريبة الدخل', enLabel: 'Income Tax Expense', amount: -14000, statement: 'income', category: 'other' },

  // Balance Sheet
  { id: 'bs-1', label: 'النقدية وما في حكمها', enLabel: 'Cash & Equivalents', amount: 68000, statement: 'balance', category: 'current_asset' },
  { id: 'bs-2', label: 'الذمم المدينة (صافي)', enLabel: 'Accounts Receivable, net', amount: 54000, statement: 'balance', category: 'current_asset' },
  { id: 'bs-3', label: 'المخزون السلعي', enLabel: 'Inventory', amount: 48000, statement: 'balance', category: 'current_asset' },
  { id: 'bs-4', label: 'مصروفات مدفوعة مقدماً', enLabel: 'Prepaid Expenses', amount: 6000, statement: 'balance', category: 'current_asset' },
  { id: 'bs-5', label: 'الأراضي والمباني (صافي)', enLabel: 'Land & Buildings, net', amount: 190000, statement: 'balance', category: 'non_current_asset' },
  { id: 'bs-6', label: 'الآلات والمعدات (بالتكلفة)', enLabel: 'Machinery & Equipment', amount: 124000, statement: 'balance', category: 'non_current_asset' },
  { id: 'bs-7', label: 'مجمع إهلاك الآلات والمعدات', enLabel: 'Accumulated Depreciation', amount: -30000, statement: 'balance', category: 'non_current_asset' },
  { id: 'bs-8', label: 'أصول غير ملموسة (برمجيات)', enLabel: 'Intangible Assets', amount: 20000, statement: 'balance', category: 'non_current_asset' },

  { id: 'bs-9', label: 'الذمم الدائنة', enLabel: 'Accounts Payable', amount: 42000, statement: 'balance', category: 'current_liability' },
  { id: 'bs-10', label: 'أوراق دفع قصيرة الأجل', enLabel: 'Short-term Notes Payable', amount: 18000, statement: 'balance', category: 'current_liability' },
  { id: 'bs-11', label: 'مصروفات مستحقة', enLabel: 'Accrued Expenses', amount: 9000, statement: 'balance', category: 'current_liability' },
  { id: 'bs-12', label: 'إيرادات مقبوضة مقدماً', enLabel: 'Unearned Revenue', amount: 11000, statement: 'balance', category: 'current_liability' },
  { id: 'bs-13', label: 'قروض طويلة الأجل', enLabel: 'Long-term Debt', amount: 110000, statement: 'balance', category: 'non_current_liability' },
  { id: 'bs-14', label: 'التزامات عقود الإيجار (IFRS 16)', enLabel: 'Lease Liabilities', amount: 34000, statement: 'balance', category: 'non_current_liability' },

  { id: 'bs-15', label: 'رأس المال المدفوع', enLabel: 'Share Capital', amount: 200000, statement: 'balance', category: 'equity' },
  { id: 'bs-16', label: 'الأرباح المحتجزة (صافي الربح)', enLabel: 'Retained Earnings', amount: 56000, statement: 'balance', category: 'equity' },

  // Cash Flow Statement (Indirect Method) — Opening Cash = 30,000, Closing = 68,000
  { id: 'cf-1', label: 'صافي الربح المحاسبي', enLabel: 'Net Income', amount: 56000, statement: 'cashflow', category: 'operating_cf' },
  { id: 'cf-2', label: 'تعديل الإهلاك (مصروف غير نقدي)', enLabel: 'Depreciation Add-back', amount: 14000, statement: 'cashflow', category: 'operating_cf' },
  { id: 'cf-3', label: 'الزيادة في الذمم المدينة', enLabel: 'Increase in Receivables', amount: -8000, statement: 'cashflow', category: 'operating_cf' },
  { id: 'cf-4', label: 'الانخفاض في المخزون', enLabel: 'Decrease in Inventory', amount: 5000, statement: 'cashflow', category: 'operating_cf' },
  { id: 'cf-5', label: 'الزيادة في الذمم الدائنة', enLabel: 'Increase in Payables', amount: 6000, statement: 'cashflow', category: 'operating_cf' },

  { id: 'cf-6', label: 'شراء آلات ومعدات جديدة', enLabel: 'Purchase of Equipment', amount: -38000, statement: 'cashflow', category: 'investing_cf' },
  { id: 'cf-7', label: 'متحصلات بيع استثمارات قديمة', enLabel: 'Proceeds from Sale of Investments', amount: 10000, statement: 'cashflow', category: 'investing_cf' },

  { id: 'cf-8', label: 'سداد جزء من قرض طويل الأجل', enLabel: 'Repayment of Long-term Debt', amount: -15000, statement: 'cashflow', category: 'financing_cf' },
  { id: 'cf-9', label: 'توزيعات أرباح نقدية مدفوعة', enLabel: 'Dividends Paid', amount: -12000, statement: 'cashflow', category: 'financing_cf' },
  { id: 'cf-10', label: 'إصدار أسهم جديدة نقداً', enLabel: 'Proceeds from Share Issue', amount: 20000, statement: 'cashflow', category: 'financing_cf' },
];

export interface ClassificationChallengeItem {
  id: string;
  item: string;
  correctStatement: 'income' | 'balance' | 'cashflow';
  subLabel: string;
  explanation: string;
}

export const CLASSIFICATION_CHALLENGES: ClassificationChallengeItem[] = [
  {
    id: 'cl-1',
    item: 'مجمع إهلاك المباني',
    correctStatement: 'balance',
    subLabel: 'قائمة المركز المالي — حساب مقابل أصل غير متداول',
    explanation: 'مجمع الإهلاك حساب تراكمي يُطرح من تكلفة المبنى في قائمة المركز المالي لإظهار القيمة الدفترية الصافية.',
  },
  {
    id: 'cl-2',
    item: 'إيرادات مقبوضة مقدماً من العملاء',
    correctStatement: 'balance',
    subLabel: 'قائمة المركز المالي — التزام متداول',
    explanation: 'هو التزام على الشركة بتقديم سلعة أو خدمة مستقبلاً وليس إيراداً مكتسباً بعد.',
  },
  {
    id: 'cl-3',
    item: 'مصروف الديون المشكوك في تحصيلها',
    correctStatement: 'income',
    subLabel: 'قائمة الدخل — مصروف تشغيلي',
    explanation: 'يمثل مصروف الفترة الناتج عن تقدير عدم تحصيل جزء من الذمم المدينة.',
  },
  {
    id: 'cl-4',
    item: 'سداد أصل قرض بنكي طويل الأجل',
    correctStatement: 'cashflow',
    subLabel: 'قائمة التدفقات النقدية — أنشطة تمويلية',
    explanation: 'تغير في هيكل التمويل (تدفق نقدي خارج تمويلي)، ولا يؤثر مباشرة على صافي الربح.',
  },
  {
    id: 'cl-5',
    item: 'شراء خط إنتاج نقداً',
    correctStatement: 'cashflow',
    subLabel: 'قائمة التدفقات النقدية — أنشطة استثمارية',
    explanation: 'حيازة أصل طويل الأجل تُصنف كتدفق نقدي خارج ضمن الأنشطة الاستثمارية.',
  },
  {
    id: 'cl-6',
    item: 'تكلفة البضاعة المباعة',
    correctStatement: 'income',
    subLabel: 'قائمة الدخل — تُطرح من صافي المبيعات',
    explanation: 'تُقابل صافي إيراد المبيعات في قائمة الدخل للوصول إلى مجمل الربح.',
  },
  {
    id: 'cl-7',
    item: 'شهرة المحل المشتراة (Goodwill)',
    correctStatement: 'balance',
    subLabel: 'قائمة المركز المالي — أصل غير ملموس',
    explanation: 'تنشأ عند الاستحواذ وتظهر ضمن الأصول غير المتداولة ويُختبر انخفاض قيمتها سنوياً.',
  },
  {
    id: 'cl-8',
    item: 'توزيعات أرباح مدفوعة للمساهمين',
    correctStatement: 'cashflow',
    subLabel: 'قائمة التدفقات النقدية — أنشطة تمويلية (أو تشغيلية وفق خيار IFRS)',
    explanation: 'توزيعات الأرباح ليست مصروفاً بل توزيعاً للربح؛ وتُصنف غالباً كنشاط تمويلي في التدفقات النقدية.',
  },
  {
    id: 'cl-9',
    item: 'مصروفات التأمين المدفوعة مقدماً',
    correctStatement: 'balance',
    subLabel: 'قائمة المركز المالي — أصل متداول',
    explanation: 'يمثل منفعة مستقبلية مدفوعة مسبقاً، ويُحوّل إلى مصروف في قائمة الدخل مع مرور الوقت.',
  },
  {
    id: 'cl-10',
    item: 'خسائر بيع معدات قديمة',
    correctStatement: 'income',
    subLabel: 'قائمة الدخل — مصروفات / خسائر أخرى',
    explanation: 'الفرق السالب بين سعر البيع وصافي القيمة الدفترية للمعدات يُعترف به في قائمة الدخل.',
  },
];
