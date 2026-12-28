import type { StudyTask } from '../types';

export const DEFAULT_STUDY_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'حل 3 تمارين قيود يومية في مبادئ المحاسبة',
    branch: 'financial',
    priority: 'عالية',
    dueLabel: 'اليوم',
    completed: false,
    notes: 'التركيز على قيود التسوية ومصروفات الاستحقاق.',
  },
  {
    id: 'task-2',
    title: 'مراجعة بطاقات الإهلاك وطرق تسعير المخزون (FIFO)',
    branch: 'intermediate',
    priority: 'متوسطة',
    dueLabel: 'غداً',
    completed: false,
  },
  {
    id: 'task-3',
    title: 'تطبيق عملي على حاسبة نقطة التعادل وهامش الأمان',
    branch: 'cost',
    priority: 'متوسطة',
    dueLabel: 'هذا الأسبوع',
    completed: false,
  },
  {
    id: 'task-4',
    title: 'إجراء اختبار سريع في معيار IFRS 15 و IFRS 16',
    branch: 'ifrs',
    priority: 'عادية',
    dueLabel: 'نهاية الأسبوع',
    completed: false,
  },
];
