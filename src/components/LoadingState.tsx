import { useEffect, useState } from 'react';

const ANALYSIS_STEPS = [
  'Searching 150+ records…',
  'Aggregating vendor totals…',
  'Detecting spending patterns…',
  'Generating key insights…',
  'Preparing visualization…',
];

export function LoadingState() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, ANALYSIS_STEPS.length - 1));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 flex flex-col items-center gap-4">
      <div className="relative w-12 h-12">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center">
            <svg className="w-3 h-3 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-slate-700">Analyzing spending data…</p>
        <p className="text-xs text-indigo-600 mt-1 font-medium transition-all">{ANALYSIS_STEPS[stepIndex]}</p>
      </div>
      <div className="flex gap-1.5">
        {ANALYSIS_STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-all duration-300 ${i <= stepIndex ? 'bg-indigo-500 w-6' : 'bg-slate-200 w-3'}`}
          />
        ))}
      </div>
    </div>
  );
}
