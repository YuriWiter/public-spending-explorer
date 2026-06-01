import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { QuickActions, type QuickAction } from './components/QuickActions';
import { ChartSection } from './components/ChartSection';
import { DataTable } from './components/DataTable';
import { LoadingState } from './components/LoadingState';
import { EmptyState } from './components/EmptyState';
import { analyzeQuestion } from './services/analysis';
import { loadEmbeddedData, getDatasetSummary } from './services/spendingData';
import type { Insight, DatasetSummary } from './types';

const CHART_LABELS = {
  bar: 'Bar Chart',
  line: 'Line Chart',
  pie: 'Pie Chart',
};

export default function App() {
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [activeInsight, setActiveInsight] = useState<Insight | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadEmbeddedData();
    setSummary(getDatasetSummary());
  }, []);

  async function handleQuestion(question: string, queryType?: QuickAction['id'] | 'custom') {
    if (isLoading) return;

    setIsLoading(true);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 600));

    try {
      const insight = await analyzeQuestion(question, queryType ?? 'custom');
      setInsights((current) => [insight, ...current]);
      setActiveInsight(insight);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  const hasInsights = insights.length > 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <Header summary={summary} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!hasInsights && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-medium mb-4">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              AI-Powered Analysis · No SQL Required
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3 leading-tight">
              Public Spending Explorer
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
              Explore government spending data using natural language.
            </p>
          </div>
        )}

        <div className={`${hasInsights ? 'mb-6' : 'mb-8'} max-w-3xl mx-auto`}>
          <SearchBar onSubmit={(question) => handleQuestion(question, 'custom')} isLoading={isLoading} />
        </div>

        <div className="mb-8 max-w-3xl mx-auto">
          <QuickActions onSelect={(action) => handleQuestion(action.question, action.id)} isLoading={isLoading} />
        </div>

        {error && (
          <div className="max-w-3xl mx-auto mb-6 bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-center gap-3">
            <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {hasInsights ? (
          <div className="flex flex-col lg:flex-row gap-6">
            <aside className="lg:w-72 flex-shrink-0">
              <div className="sticky top-24">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Analysis History</p>
                  <span className="text-xs text-slate-400">
                    {insights.length} result{insights.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto pr-1">
                  {insights.map((insight) => {
                    const isActive = activeInsight?.id === insight.id;
                    return (
                      <button
                        key={insight.id}
                        onClick={() => setActiveInsight(insight)}
                        className={`w-full text-left px-4 py-3 rounded-xl border transition-all duration-150 ${
                          isActive
                            ? 'bg-indigo-50 border-indigo-300 shadow-sm'
                            : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                              isActive ? 'bg-indigo-600' : 'bg-slate-100'
                            }`}
                          >
                            <svg
                              className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                              />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-sm font-medium leading-snug truncate ${
                                isActive ? 'text-indigo-800' : 'text-slate-700'
                              }`}
                            >
                              {insight.question}
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {insight.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0 mt-2" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            <main className="flex-1 min-w-0">
              {isLoading ? (
                <LoadingState />
              ) : activeInsight ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                  <InsightView insight={activeInsight} />
                </div>
              ) : (
                <EmptyState />
              )}
            </main>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">{isLoading ? <LoadingState /> : <EmptyState />}</div>
        )}
      </div>
    </div>
  );
}

function renderBoldText(text: string) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <strong key={index} className="text-slate-900 font-semibold">
        {part}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function InsightView({ insight }: { insight: Insight }) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 pb-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-500 uppercase tracking-wide font-medium mb-1">Your question</p>
          <p className="text-base font-medium text-slate-900 leading-snug">{insight.question}</p>
        </div>
        <span className="text-xs text-slate-400 flex-shrink-0">
          {insight.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <div className="space-y-4">
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-indigo-700 uppercase tracking-wider mb-1.5">
                Executive Summary
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">{renderBoldText(insight.executiveSummary)}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Key Findings</h3>
          <ul className="space-y-2">
            {insight.keyFindings.map((finding, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span className="text-sm text-slate-700 leading-relaxed">{finding}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Visualization</p>
          <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
            {CHART_LABELS[insight.chartType]}
          </span>
        </div>
        <ChartSection
          type={insight.chartType}
          data={insight.chartData}
          title={insight.chartTitle}
          xLabel={insight.chartXLabel}
          yLabel={insight.chartYLabel}
        />
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Supporting Data</p>
        <DataTable rows={insight.tableData} columns={insight.tableColumns} />
      </div>

      <p className="text-xs text-slate-400">
        Analysis based on Washington State Vendor Payment data · Biennium 2021-23 · {insight.tableData.length} records
      </p>
    </div>
  );
}
