import { useEffect, useRef, useState } from 'react';

const EXAMPLE_QUESTIONS = [
  'Who received the most money in 2023?',
  'Which vendors grew the most between years?',
  'How did spending change between FY2022 and FY2023?',
  'What are the biggest spending categories?',
  'Show me the top 10 vendors by total payment',
  'Which agency spent the most overall?',
];

type SearchBarProps = {
  onSubmit: (question: string) => void;
  isLoading: boolean;
};

export function SearchBar({ onSubmit, isLoading }: SearchBarProps) {
  const [value, setValue] = useState('');
  const [placeholder, setPlaceholder] = useState(EXAMPLE_QUESTIONS[0]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const exampleIndex = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      exampleIndex.current = (exampleIndex.current + 1) % EXAMPLE_QUESTIONS.length;
      setPlaceholder(EXAMPLE_QUESTIONS[exampleIndex.current]);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const question = value.trim();
    if (!question || isLoading) return;
    onSubmit(question);
    setValue('');
  }

  function resizeTextarea() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className={`relative flex items-end gap-3 bg-white rounded-2xl border-2 transition-all duration-200 shadow-sm ${
          isLoading
            ? 'border-indigo-300 shadow-indigo-100'
            : 'border-slate-200 hover:border-slate-300 focus-within:border-indigo-400 focus-within:shadow-indigo-100 focus-within:shadow-md'
        }`}
      >
        <div className="flex-1 px-4 py-3">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              resizeTextarea();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={placeholder}
            disabled={isLoading}
            className="w-full resize-none bg-transparent text-slate-900 placeholder-slate-400 text-[15px] leading-relaxed outline-none disabled:opacity-60"
            style={{ minHeight: '28px', maxHeight: '160px' }}
          />
        </div>
        <div className="px-3 pb-3 flex-shrink-0">
          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
              value.trim() && !isLoading
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-sm'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="hidden sm:inline">Analyzing…</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
                <span>Analyze</span>
              </>
            )}
          </button>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-400 text-center">
        Press <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-500 font-mono text-xs">Enter</kbd> to analyze ·{' '}
        <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-500 font-mono text-xs">Shift+Enter</kbd> for new line
      </p>
    </form>
  );
}
