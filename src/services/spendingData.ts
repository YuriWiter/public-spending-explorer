import * as XLSX from 'xlsx';
import { RAW_VENDOR_PAYMENTS } from '../data/vendorPayments';
import type { VendorPayment, DatasetSummary } from '../types';

const COLUMN_MAP: Record<string, keyof VendorPayment> = {
  bien: 'biennium',
  biennium: 'biennium',
  fy: 'fiscalYear',
  fiscalyear: 'fiscalYear',
  fmonth: 'fiscalMonth',
  fiscalmonth: 'fiscalMonth',
  agy: 'agencyCode',
  agencycode: 'agencyCode',
  agency: 'agency',
  object: 'objectCode',
  objectcode: 'objectCode',
  category: 'category',
  subobj: 'subObjectCode',
  subobjectcode: 'subObjectCode',
  subcategory: 'subCategory',
  vendor: 'vendor',
  amount: 'amount',
};

let records: VendorPayment[] = [];
let loaded = false;

function normalizeHeader(raw: string) {
  return raw.trim().toLowerCase().replace(/[\s_-]/g, '');
}

function parseRow(row: Record<string, unknown>): VendorPayment | null {
  const parsed: Partial<VendorPayment> = {};

  for (const [rawKey, value] of Object.entries(row)) {
    const field = COLUMN_MAP[normalizeHeader(rawKey)];
    if (!field) continue;

    if (field === 'fiscalYear' || field === 'fiscalMonth' || field === 'agencyCode') {
      parsed[field] = Number(value) as never;
    } else if (field === 'amount') {
      parsed.amount = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : Number(value);
    } else {
      (parsed as Record<string, unknown>)[field] = String(value ?? '').trim();
    }
  }

  if (!parsed.vendor || !parsed.amount) return null;

  return {
    biennium: parsed.biennium ?? '2021-23',
    fiscalYear: parsed.fiscalYear ?? 0,
    fiscalMonth: parsed.fiscalMonth ?? 0,
    agencyCode: parsed.agencyCode ?? 0,
    agency: parsed.agency ?? 'Unknown',
    objectCode: parsed.objectCode ?? '',
    category: parsed.category ?? 'Unknown',
    subObjectCode: parsed.subObjectCode ?? '',
    subCategory: parsed.subCategory ?? '',
    vendor: parsed.vendor,
    amount: parsed.amount,
  };
}

export function loadEmbeddedData() {
  records = [...RAW_VENDOR_PAYMENTS];
  loaded = true;
}

export async function loadFromXlsx(file: File) {
  try {
    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '', raw: false });
    const parsed = rows.map(parseRow).filter((row): row is VendorPayment => row !== null);

    if (parsed.length === 0) {
      throw new Error('No valid records found. Check that the file matches the expected format.');
    }

    records = parsed;
    loaded = true;
    return { success: true as const, recordCount: parsed.length };
  } catch (err) {
    loadEmbeddedData();
    return {
      success: false as const,
      recordCount: records.length,
      error: err instanceof Error ? err.message : 'Unknown parsing error',
    };
  }
}

function getRecords() {
  if (!loaded) loadEmbeddedData();
  return records;
}

function filterByYear(years: number[]) {
  return getRecords().filter((row) => years.includes(row.fiscalYear));
}

export function topVendors(limit = 10, years?: number[]) {
  const source = years ? filterByYear(years) : getRecords();
  const totals = new Map<string, number>();

  for (const row of source) {
    totals.set(row.vendor, (totals.get(row.vendor) ?? 0) + row.amount);
  }

  return [...totals.entries()]
    .map(([vendor, total]) => ({ vendor, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export function monthlyTotals(years?: number[]) {
  const source = years ? filterByYear(years) : getRecords();
  const totals = new Map<string, number>();

  for (const row of source) {
    const key = `${row.fiscalYear}-${String(row.fiscalMonth).padStart(2, '0')}`;
    totals.set(key, (totals.get(key) ?? 0) + row.amount);
  }

  return [...totals.entries()]
    .map(([month, total]) => {
      const [fy] = month.split('-');
      return { month, total, fiscalYear: parseInt(fy, 10) };
    })
    .sort((a, b) => a.month.localeCompare(b.month));
}

export function agencyTotals(years?: number[]) {
  const source = years ? filterByYear(years) : getRecords();
  const totals = new Map<string, number>();

  for (const row of source) {
    totals.set(row.agency, (totals.get(row.agency) ?? 0) + row.amount);
  }

  return [...totals.entries()]
    .map(([agency, total]) => ({ agency, total }))
    .sort((a, b) => b.total - a.total);
}

export function categoryTotals(years?: number[]) {
  const source = years ? filterByYear(years) : getRecords();
  const totals = new Map<string, number>();

  for (const row of source) {
    totals.set(row.category, (totals.get(row.category) ?? 0) + row.amount);
  }

  return [...totals.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
}

export function fiscalYearComparison() {
  const byYear = new Map<number, { total: number; agencies: Set<string>; vendors: Set<string> }>();

  for (const row of getRecords()) {
    if (!byYear.has(row.fiscalYear)) {
      byYear.set(row.fiscalYear, { total: 0, agencies: new Set(), vendors: new Set() });
    }
    const entry = byYear.get(row.fiscalYear)!;
    entry.total += row.amount;
    entry.agencies.add(row.agency);
    entry.vendors.add(row.vendor);
  }

  return [...byYear.entries()]
    .map(([fiscalYear, data]) => ({
      fiscalYear,
      total: data.total,
      agencyCount: data.agencies.size,
      vendorCount: data.vendors.size,
    }))
    .sort((a, b) => a.fiscalYear - b.fiscalYear);
}

export function largestPayments(limit = 10) {
  return [...getRecords()].sort((a, b) => b.amount - a.amount).slice(0, limit);
}

export function getDatasetSummary(): DatasetSummary {
  const data = getRecords();
  const fiscalYears = [...new Set(data.map((row) => row.fiscalYear))].sort();

  return {
    totalRecords: data.length,
    totalAmount: data.reduce((sum, row) => sum + row.amount, 0),
    fiscalYears,
    agencies: [...new Set(data.map((row) => row.agency))].sort(),
    vendors: new Set(data.map((row) => row.vendor)).size,
    categories: [...new Set(data.map((row) => row.category))],
    dateRange: {
      from: `FY${fiscalYears[0]} M01`,
      to: `FY${fiscalYears[fiscalYears.length - 1]} M12`,
    },
  };
}

export function getRecordCount() {
  return getRecords().length;
}
