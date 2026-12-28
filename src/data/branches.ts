import type { AccountingBranch, AccountingBranchId } from '../types';

export const ACCOUNTING_BRANCHES: AccountingBranch[] = [
  {
    id: 'financial',
    name: 'مبادئ المحاسبة المالية',
    enName: 'Financial Accounting',
    description: 'الدورة المحاسبية الكاملة، القيود اليومية، دفتر الأستاذ، ميزان المراجعة، والقوائم الأساسية.',
    coreTopics: ['معادلة المحاسبة', 'القيود اليومية', 'قيود التسوية', 'القوائم المالية'],
    accentTag: 'emerald',
  },
  {
    id: 'intermediate',
    name: 'المحاسبة المتوسطة والمتقدمة',
    enName: 'Intermediate & Advanced',
    description: 'الأصول الثابتة والإهلاك، المخزون، الاستثمارات، الالتزامات طويلة الأجل، واندماج الأعمال.',
    coreTopics: ['الإهلاك والانخفاض', 'تسعير المخزون', 'السندات والعقود', 'القوائم الموحدة'],
    accentTag: 'info',
  },
  {
    id: 'cost',
    name: 'محاسبة التكاليف والإدارية',
    enName: 'Cost & Managerial',
    description: 'تصنيف التكاليف، نقطة التعادل، الموازنات التقديرية، تحليل الانحرافات، وتكلفة الأوامر.',
    coreTopics: ['نقطة التعادل', 'هامش المساهمة', 'تكاليف الأوامر', 'الموازنات'],
    accentTag: 'amber',
  },
  {
    id: 'tax',
    name: 'المحاسبة الضريبية والزكاة',
    enName: 'Tax & Zakat',
    description: 'ضريبة الدخل، ضريبة المبيعات / القيمة المضافة، الفروقات الدائمة والمؤقتة، والوعاء الزكوي.',
    coreTopics: ['ضريبة القيمة المضافة', 'الوعاء الضريبي', 'الضرائب المؤجلة', 'الزكاة الشرعية'],
    accentTag: 'emerald',
  },
  {
    id: 'auditing',
    name: 'التدقيق والمراجعة الداخلية',
    enName: 'Auditing & Assurance',
    description: 'معايير التدقيق الدولية، تقييم الرقابة الداخلية، أدلة الإثبات، الأهمية النسبية، وتقرير المدقق.',
    coreTopics: ['الأهمية النسبية', 'مخاطر التدقيق', 'أدلة الإثبات', 'آراء المدقق'],
    accentTag: 'info',
  },
  {
    id: 'government',
    name: 'المحاسبة الحكومية وغير الربحية',
    enName: 'Government & Nonprofit',
    description: 'محاسبة الصناديق والأموال، الموازنة العامة للدولة، الاعتمادات المالية، والتقارير للجهات المانحة.',
    coreTopics: ['أساس الاستحقاق المعدل', 'محاسبة الأموال', 'الاعتمادات', 'المنح المقيدة'],
    accentTag: 'neutral',
  },
  {
    id: 'ifrs',
    name: 'المعايير الدولية للتقارير IFRS',
    enName: 'IFRS Standards',
    description: 'الاعتراف بالإيراد IFRS 15، عقود الإيجار IFRS 16، الأدوات المالية IFRS 9، وانخفاض القيمة IAS 36.',
    coreTopics: ['IFRS 15', 'IFRS 16', 'IFRS 9', 'IAS 36'],
    accentTag: 'amber',
  },
];

export const BRANCH_MAP: Record<AccountingBranchId, AccountingBranch> =
  ACCOUNTING_BRANCHES.reduce(
    (acc, b) => {
      acc[b.id] = b;
      return acc;
    },
    {} as Record<AccountingBranchId, AccountingBranch>,
  );
