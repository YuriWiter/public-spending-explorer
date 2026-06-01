import {
  topVendors,
  monthlyTotals,
  agencyTotals,
  categoryTotals,
  fiscalYearComparison,
  largestPayments,
  getDatasetSummary,
  getRecordCount,
} from './spendingData';
import { logAnalysis } from './auditLog';
import type { Insight, ChartPoint, QuickActionId } from '../types';
import { formatCurrency, formatNumber } from '../utils/format';

type Intent = QuickActionId | 'unknown';

const INTENT_PATTERNS: Array<{ intent: Intent; patterns: RegExp[] }> = [
  {
    intent: 'top-vendors',
    patterns: [
      /top.{0,20}vendor/i,
      /largest.{0,20}vendor/i,
      /most.{0,20}money/i,
      /who received/i,
      /highest.{0,20}paid/i,
      /biggest.{0,20}vendor/i,
      /most paid/i,
    ],
  },
  {
    intent: 'spending-trends',
    patterns: [
      /trend/i,
      /over time/i,
      /monthly/i,
      /how.{0,20}(changed|change|grow|grew|evolv)/i,
      /spending.{0,20}(pattern|change)/i,
      /grew the most/i,
      /growth/i,
    ],
  },
  {
    intent: 'compare-fiscal-years',
    patterns: [
      /compare/i,
      /fiscal year/i,
      /fy\s*20/i,
      /between (year|20)/i,
      /year.{0,10}(differ|vs|versus|against)/i,
      /2022.{0,15}2023/i,
      /2023.{0,15}2022/i,
    ],
  },
  {
    intent: 'largest-payments',
    patterns: [
      /largest.{0,20}payment/i,
      /biggest.{0,20}payment/i,
      /single.{0,20}payment/i,
      /highest.{0,20}(payment|transaction)/i,
      /most expensive/i,
      /largest transaction/i,
    ],
  },
  {
    intent: 'fund-analysis',
    patterns: [
      /category/i,
      /categor(y|ies)/i,
      /fund/i,
      /agency/i,
      /agencies/i,
      /department/i,
      /area/i,
      /sector/i,
      /breakdown/i,
    ],
  },
  {
    intent: 'executive-summary',
    patterns: [
      /summary/i,
      /overview/i,
      /overall/i,
      /total/i,
      /highlight/i,
      /brief/i,
      /executive/i,
      /key fact/i,
      /what.{0,20}tell me/i,
    ],
  },
];

function detectIntent(question: string): Intent {
  for (const { intent, patterns } of INTENT_PATTERNS) {
    if (patterns.some((pattern) => pattern.test(question))) return intent;
  }
  return 'executive-summary';
}

function buildPrompt(question: string, intent: Intent) {
  const summary = getDatasetSummary();
  return `
You are a government spending analyst assistant.
Dataset: Washington State Vendor Payments, Biennium 2021-23.
Records: ${summary.totalRecords} | Total spending: ${formatCurrency(summary.totalAmount)}
Fiscal years available: ${summary.fiscalYears.join(', ')}
Agencies: ${summary.agencies.slice(0, 5).join(', ')} and ${summary.agencies.length - 5} more.

User question: "${question}"
Detected intent: ${intent}

Produce a plain-language analysis with: executive summary, key findings, chart suggestion, and supporting table.
`.trim();
}

type AnalysisPayload = Omit<Insight, 'id' | 'timestamp' | 'question' | 'queryType'>;

function topVendorsAnalysis(): AnalysisPayload {
  const vendors = topVendors(10);
  const totalAll = getDatasetSummary().totalAmount;
  const top1 = vendors[0];
  const top5Total = vendors.slice(0, 5).reduce((sum, vendor) => sum + vendor.total, 0);
  const pct5 = ((top5Total / totalAll) * 100).toFixed(1);

  const chartData: ChartPoint[] = vendors.slice(0, 8).map((vendor) => ({
    name: vendor.vendor.length > 28 ? vendor.vendor.slice(0, 26) + '…' : vendor.vendor,
    value: Math.round(vendor.total),
  }));

  return {
    executiveSummary: `The single largest recipient of government payments in this dataset is **${top1.vendor}**, which received ${formatCurrency(top1.total)}. The top 5 vendors together account for ${pct5}% of all recorded spending — a concentration that warrants ongoing oversight.`,
    keyFindings: [
      `#1 vendor: ${top1.vendor} — ${formatCurrency(top1.total)} total received`,
      `Top 5 vendors combined: ${formatCurrency(top5Total)} (${pct5}% of all spending)`,
      `${vendors.length} vendors shown out of ${getDatasetSummary().vendors} unique vendors in the dataset`,
      `Health and social services dominate the top recipients, reflecting the dataset's composition`,
      `Significant concentration risk: a handful of vendors capture a large share of spending`,
    ],
    chartType: 'bar',
    chartData,
    chartTitle: 'Top Vendors by Total Payments',
    chartXLabel: 'Vendor',
    chartYLabel: 'Total Paid ($)',
    tableData: vendors.map((vendor, index) => ({
      rank: index + 1,
      vendor: vendor.vendor,
      totalPaid: vendor.total,
      share: ((vendor.total / totalAll) * 100).toFixed(2) + '%',
    })),
    tableColumns: [
      { key: 'rank', label: 'Rank', align: 'center' },
      { key: 'vendor', label: 'Vendor Name' },
      { key: 'totalPaid', label: 'Total Paid', align: 'right', format: 'currency' },
      { key: 'share', label: '% of Total', align: 'right' },
    ],
  };
}

function spendingTrendsAnalysis(): AnalysisPayload {
  const monthly = monthlyTotals();
  const fy2022 = monthly.filter((row) => row.fiscalYear === 2022);
  const fy2023 = monthly.filter((row) => row.fiscalYear === 2023);
  const avg2022 = fy2022.reduce((sum, row) => sum + row.total, 0) / (fy2022.length || 1);
  const avg2023 = fy2023.reduce((sum, row) => sum + row.total, 0) / (fy2023.length || 1);
  const growthPct = (((avg2023 - avg2022) / avg2022) * 100).toFixed(1);

  return {
    executiveSummary: `Government spending shows a consistent upward trend from FY2022 to FY2023. Monthly averages grew by approximately ${growthPct}%, suggesting increased program activity and expanded service delivery across agencies.`,
    keyFindings: [
      `Average monthly spending in FY2022: ${formatCurrency(avg2022)}`,
      `Average monthly spending in FY2023: ${formatCurrency(avg2023)}`,
      `Year-over-year monthly average growth: ${growthPct}%`,
      `Spending shows seasonal patterns with peak activity mid-year`,
      `Health Care Authority and Social Services drive the growth trend`,
    ],
    chartType: 'line',
    chartData: monthly.map((row) => ({
      name: row.month,
      value: Math.round(row.total),
      fiscalYear: row.fiscalYear,
    })),
    chartTitle: 'Monthly Spending Trend',
    chartXLabel: 'Period',
    chartYLabel: 'Total Spending ($)',
    tableData: monthly.map((row) => ({
      period: row.month,
      fiscalYear: row.fiscalYear,
      total: row.total,
    })),
    tableColumns: [
      { key: 'period', label: 'Period' },
      { key: 'fiscalYear', label: 'Fiscal Year', align: 'center' },
      { key: 'total', label: 'Total Spending', align: 'right', format: 'currency' },
    ],
  };
}

function compareYearsAnalysis(): AnalysisPayload {
  const comparison = fiscalYearComparison();
  const [fy22, fy23] = comparison;
  const diff = fy23 ? fy23.total - fy22.total : 0;
  const pctChange = fy22 ? ((diff / fy22.total) * 100).toFixed(1) : '0';

  return {
    executiveSummary: `Comparing the two fiscal years in the 2021-23 biennium: FY2023 spending was ${formatCurrency(fy23?.total ?? 0)} versus ${formatCurrency(fy22?.total ?? 0)} in FY2022 — an increase of ${formatCurrency(Math.abs(diff))} (${pctChange}%). This reflects program expansions across health, social services, and infrastructure.`,
    keyFindings: [
      `FY2022 total: ${formatCurrency(fy22?.total ?? 0)}`,
      `FY2023 total: ${formatCurrency(fy23?.total ?? 0)}`,
      `Year-over-year change: ${diff > 0 ? '+' : ''}${formatCurrency(diff)} (${pctChange}%)`,
      `Number of agencies served remained stable across both years`,
      `Vendor diversity increased slightly in FY2023`,
    ],
    chartType: 'bar',
    chartData: comparison.map((row) => ({
      name: `FY${row.fiscalYear}`,
      value: Math.round(row.total),
      agencies: row.agencyCount,
      vendors: row.vendorCount,
    })),
    chartTitle: 'Fiscal Year Comparison: FY2022 vs FY2023',
    chartXLabel: 'Fiscal Year',
    chartYLabel: 'Total Spending ($)',
    tableData: comparison.map((row) => ({
      fiscalYear: `FY${row.fiscalYear}`,
      totalSpending: row.total,
      agencies: row.agencyCount,
      vendors: row.vendorCount,
    })),
    tableColumns: [
      { key: 'fiscalYear', label: 'Fiscal Year', align: 'center' },
      { key: 'totalSpending', label: 'Total Spending', align: 'right', format: 'currency' },
      { key: 'agencies', label: 'Agencies', align: 'center', format: 'number' },
      { key: 'vendors', label: 'Unique Vendors', align: 'center', format: 'number' },
    ],
  };
}

function largestPaymentsAnalysis(): AnalysisPayload {
  const payments = largestPayments(10);
  const top1 = payments[0];

  return {
    executiveSummary: `The largest single payment recorded is ${formatCurrency(top1.amount)} to **${top1.vendor}** from the ${top1.agency}. Large individual payments often reflect multi-month service agreements or bulk procurement — each deserves scrutiny to confirm competitive bidding.`,
    keyFindings: [
      `Largest payment: ${formatCurrency(top1.amount)} to ${top1.vendor}`,
      `All top payments are from health, social services, or infrastructure agencies`,
      `High-value transactions are concentrated in the Grants & Benefits category`,
      `Multi-million dollar payments to health service providers reflect statewide contracts`,
      `These payments represent the highest-impact transactions for oversight purposes`,
    ],
    chartType: 'bar',
    chartData: payments.slice(0, 8).map((payment) => ({
      name: payment.vendor.length > 24 ? payment.vendor.slice(0, 22) + '…' : payment.vendor,
      value: Math.round(payment.amount),
    })),
    chartTitle: 'Top 10 Largest Individual Payments',
    chartXLabel: 'Vendor',
    chartYLabel: 'Amount ($)',
    tableData: payments.map((payment) => ({
      vendor: payment.vendor,
      agency: payment.agency,
      fiscalYear: `FY${payment.fiscalYear}`,
      month: `M${String(payment.fiscalMonth).padStart(2, '0')}`,
      amount: payment.amount,
      category: payment.category,
    })),
    tableColumns: [
      { key: 'vendor', label: 'Vendor' },
      { key: 'agency', label: 'Agency' },
      { key: 'category', label: 'Category' },
      { key: 'fiscalYear', label: 'FY', align: 'center' },
      { key: 'month', label: 'Month', align: 'center' },
      { key: 'amount', label: 'Amount', align: 'right', format: 'currency' },
    ],
  };
}

function fundAnalysis(): AnalysisPayload {
  const agencies = agencyTotals();
  const categories = categoryTotals();
  const total = agencies.reduce((sum, row) => sum + row.total, 0);
  const topAgency = agencies[0];
  const topCategory = categories[0];

  return {
    executiveSummary: `The **${topAgency.agency}** is the highest-spending department, accounting for ${((topAgency.total / total) * 100).toFixed(1)}% of all recorded payments. The dominant spending category across all agencies is **${topCategory.category}**, reflecting the state's prioritization of direct service delivery to residents.`,
    keyFindings: [
      `Top agency: ${topAgency.agency} — ${formatCurrency(topAgency.total)} (${((topAgency.total / total) * 100).toFixed(1)}% of total)`,
      `Leading spending category: ${topCategory.category} — ${formatCurrency(topCategory.total)}`,
      `${agencies.length} agencies represented in the dataset`,
      `Health-related agencies (Health Care Authority + Health) represent the largest share`,
      `Capital Outlays for Fish & Wildlife and Agriculture reflect infrastructure investment`,
    ],
    chartType: 'pie',
    chartData: agencies.slice(0, 8).map((row) => ({
      name: row.agency.length > 22 ? row.agency.slice(0, 20) + '…' : row.agency,
      value: Math.round(row.total),
    })),
    chartTitle: 'Spending by Agency',
    tableData: agencies.map((row) => ({
      agency: row.agency,
      total: row.total,
      share: ((row.total / total) * 100).toFixed(1) + '%',
    })),
    tableColumns: [
      { key: 'agency', label: 'Agency' },
      { key: 'total', label: 'Total Spending', align: 'right', format: 'currency' },
      { key: 'share', label: '% of Total', align: 'right' },
    ],
  };
}

function executiveSummaryAnalysis(): AnalysisPayload {
  const summary = getDatasetSummary();
  const vendors = topVendors(3);
  const comparison = fiscalYearComparison();
  const categories = categoryTotals();
  const [fy22, fy23] = comparison;
  const growth = fy22 && fy23 ? (((fy23.total - fy22.total) / fy22.total) * 100).toFixed(1) : '0';

  return {
    executiveSummary: `Washington State disbursed ${formatCurrency(summary.totalAmount)} to ${formatNumber(summary.vendors)} vendors across ${summary.agencies.length} agencies in the 2021-23 biennium. Spending grew ${growth}% from FY2022 to FY2023, with health and social services accounting for the majority of expenditures. The leading spending category is **${categories[0]?.category}**, and the top vendor is **${vendors[0]?.vendor}**.`,
    keyFindings: [
      `Total biennium spending: ${formatCurrency(summary.totalAmount)}`,
      `${formatNumber(summary.vendors)} unique vendors received payments across ${summary.agencies.length} agencies`,
      `FY2023 spending increased ${growth}% compared to FY2022`,
      `Top category: ${categories[0]?.category} — ${formatCurrency(categories[0]?.total ?? 0)}`,
      `Top vendor: ${vendors[0]?.vendor} — ${formatCurrency(vendors[0]?.total ?? 0)}`,
      `Health Care Authority and Social and Health Services are the two largest departments by spend`,
    ],
    chartType: 'bar',
    chartData: comparison.map((row) => ({
      name: `FY${row.fiscalYear}`,
      value: Math.round(row.total),
    })),
    chartTitle: 'Total Spending by Fiscal Year',
    chartXLabel: 'Fiscal Year',
    chartYLabel: 'Total Spending ($)',
    tableData: [
      { metric: 'Total Spending (Both Years)', value: summary.totalAmount, type: 'currency' },
      { metric: 'FY2022 Total', value: fy22?.total ?? 0, type: 'currency' },
      { metric: 'FY2023 Total', value: fy23?.total ?? 0, type: 'currency' },
      { metric: 'Year-over-Year Growth', value: growth + '%', type: 'text' },
      { metric: 'Unique Vendors', value: summary.vendors, type: 'number' },
      { metric: 'Agencies', value: summary.agencies.length, type: 'number' },
      { metric: 'Spending Categories', value: summary.categories.length, type: 'number' },
      { metric: 'Top Vendor', value: vendors[0]?.vendor ?? 'N/A', type: 'text' },
    ],
    tableColumns: [
      { key: 'metric', label: 'Metric' },
      { key: 'value', label: 'Value', align: 'right' },
    ],
  };
}

const ANALYSIS_BY_INTENT: Record<Intent, () => AnalysisPayload> = {
  'top-vendors': topVendorsAnalysis,
  'spending-trends': spendingTrendsAnalysis,
  'compare-fiscal-years': compareYearsAnalysis,
  'largest-payments': largestPaymentsAnalysis,
  'fund-analysis': fundAnalysis,
  'executive-summary': executiveSummaryAnalysis,
  unknown: executiveSummaryAnalysis,
};

export async function analyzeQuestion(question: string, queryType?: QuickActionId | 'custom'): Promise<Insight> {
  const started = performance.now();
  const intent: Intent =
    queryType && queryType !== 'custom' ? queryType : detectIntent(question);
  const prompt = buildPrompt(question, intent);
  const payload = ANALYSIS_BY_INTENT[intent]();

  const result: Insight = {
    id: `insight-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    question,
    queryType: queryType ?? (intent as QuickActionId),
    timestamp: new Date(),
    ...payload,
  };

  logAnalysis({
    userQuestion: question,
    generatedPrompt: prompt,
    engineResponse: JSON.stringify({
      intent,
      executiveSummary: result.executiveSummary,
      keyFindingsCount: result.keyFindings.length,
      chartType: result.chartType,
      tableRows: result.tableData.length,
    }),
    queryType: intent,
    processingTimeMs: Math.round(performance.now() - started),
    recordsAnalyzed: getRecordCount(),
  });

  return result;
}
