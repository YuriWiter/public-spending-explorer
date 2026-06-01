export type VendorPayment = {
  biennium: string;
  fiscalYear: number;
  fiscalMonth: number;
  agencyCode: number;
  agency: string;
  objectCode: string;
  category: string;
  subObjectCode: string;
  subCategory: string;
  vendor: string;
  amount: number;
};

export type ChartType = 'bar' | 'line' | 'pie';

export type ChartPoint = {
  name: string;
  value: number;
  [key: string]: string | number;
};

export type QuickActionId =
  | 'top-vendors'
  | 'spending-trends'
  | 'compare-fiscal-years'
  | 'largest-payments'
  | 'fund-analysis'
  | 'executive-summary';

export type TableColumn = {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  format?: 'currency' | 'number' | 'text' | 'percentage';
};

export type Insight = {
  id: string;
  question: string;
  executiveSummary: string;
  keyFindings: string[];
  chartType: ChartType;
  chartData: ChartPoint[];
  chartTitle: string;
  chartXLabel?: string;
  chartYLabel?: string;
  tableData: Record<string, string | number>[];
  tableColumns: TableColumn[];
  timestamp: Date;
  queryType: QuickActionId | 'custom';
};

export type DatasetSummary = {
  totalRecords: number;
  totalAmount: number;
  fiscalYears: number[];
  agencies: string[];
  vendors: number;
  categories: string[];
  dateRange: { from: string; to: string };
};
