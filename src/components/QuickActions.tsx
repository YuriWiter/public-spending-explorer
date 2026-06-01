import type { QuickActionId } from '../types';

export type QuickAction = {
  id: QuickActionId;
  label: string;
  description: string;
  icon: string;
  question: string;
};

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'top-vendors',
    label: 'Top Vendors',
    description: 'Who received the most money?',
    icon: '🏆',
    question: 'Who are the top vendors by total payment amount?',
  },
  {
    id: 'spending-trends',
    label: 'Spending Trends',
    description: 'How did spending change over time?',
    icon: '📈',
    question: 'How did government spending trend over time across fiscal months?',
  },
  {
    id: 'compare-fiscal-years',
    label: 'Compare Fiscal Years',
    description: 'FY2022 vs FY2023 side by side',
    icon: '⚖️',
    question: 'Compare total spending between fiscal year 2022 and fiscal year 2023',
  },
  {
    id: 'largest-payments',
    label: 'Largest Payments',
    description: 'Find the biggest single transactions',
    icon: '💰',
    question: 'What are the largest single payments in the dataset?',
  },
  {
    id: 'fund-analysis',
    label: 'Fund Analysis',
    description: 'Spending by agency and category',
    icon: '🏛️',
    question: 'Break down spending by agency and category',
  },
  {
    id: 'executive-summary',
    label: 'Executive Summary',
    description: 'Full overview at a glance',
    icon: '📋',
    question: 'Give me a complete executive summary of all government spending',
  },
];

type QuickActionsProps = {
  onSelect: (action: QuickAction) => void;
  isLoading: boolean;
};

export function QuickActions({ onSelect, isLoading }: QuickActionsProps) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">Quick Analysis</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {QUICK_ACTIONS.map((action) => (
          <button
            key={action.id}
            onClick={() => onSelect(action)}
            disabled={isLoading}
            className={`group flex flex-col items-start gap-1.5 p-3 rounded-xl border text-left transition-all duration-150 bg-white ${
              isLoading
                ? 'opacity-50 cursor-not-allowed border-slate-200'
                : 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 hover:shadow-sm active:scale-95 cursor-pointer'
            }`}
          >
            <span className="text-xl leading-none">{action.icon}</span>
            <div>
              <p
                className={`text-xs font-semibold leading-tight ${
                  isLoading ? 'text-slate-500' : 'text-slate-800 group-hover:text-indigo-700'
                }`}
              >
                {action.label}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-tight hidden sm:block">{action.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
