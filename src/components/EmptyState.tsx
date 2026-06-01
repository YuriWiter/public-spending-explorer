export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mb-5">
        <svg className="w-8 h-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M8 16l2.879-2.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-2">Ask anything about public spending</h3>
      <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
        Type a question above or click one of the quick actions to explore Washington State government spending data for the 2021-23 biennium.
      </p>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2 text-left max-w-md w-full">
        {[
          '"Who received the most money in 2023?"',
          '"How did spending change between years?"',
          '"What are the top spending categories?"',
          '"Show me the largest single payments"',
        ].map((example) => (
          <div
            key={example}
            className="text-xs text-slate-500 bg-slate-50 rounded-lg px-3 py-2 border border-slate-100 italic"
          >
            {example}
          </div>
        ))}
      </div>
    </div>
  );
}
