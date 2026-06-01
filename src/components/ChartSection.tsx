import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { ChartType, ChartPoint } from '../types';
import { formatCurrency } from '../utils/format';

const PALETTE = [
  '#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b',
  '#ef4444', '#3b82f6', '#ec4899', '#14b8a6', '#f97316',
];

type ChartSectionProps = {
  type: ChartType;
  data: ChartPoint[];
  title: string;
  xLabel?: string;
  yLabel?: string;
};

function ValueTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2.5 text-sm">
      <p className="font-medium text-slate-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-slate-600">
          <span className="font-semibold text-indigo-600">{formatCurrency(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; percent: number }>;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-3 py-2.5 text-sm max-w-48">
      <p className="font-medium text-slate-700 mb-1 break-words">{item.name}</p>
      <p className="text-indigo-600 font-semibold">{formatCurrency(item.value)}</p>
      <p className="text-slate-500 text-xs">{(item.percent * 100).toFixed(1)}% of total</p>
    </div>
  );
}

function renderCustomPieLabel({ percent }: { name?: string; percent?: number }) {
  if (!percent || percent < 0.06) return null;
  return `${(percent * 100).toFixed(0)}%`;
}

export function ChartSection({ type, data, title, xLabel, yLabel }: ChartSectionProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">{title}</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' ? (
            <BarChart data={data} margin={{ top: 4, right: 12, left: 8, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                angle={-35}
                textAnchor="end"
                interval={0}
                label={xLabel ? { value: xLabel, position: 'insideBottom', offset: -28, fontSize: 11, fill: '#64748b' } : undefined}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                tickFormatter={(v) => formatCurrency(v)}
                width={70}
                label={yLabel ? { value: yLabel, angle: -90, position: 'insideLeft', offset: 10, fontSize: 11, fill: '#64748b' } : undefined}
              />
              <Tooltip content={<ValueTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {data.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          ) : type === 'line' ? (
            <LineChart data={data} margin={{ top: 4, right: 12, left: 8, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                angle={-35}
                textAnchor="end"
                interval={Math.floor(data.length / 8)}
                label={xLabel ? { value: xLabel, position: 'insideBottom', offset: -28, fontSize: 11, fill: '#64748b' } : undefined}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                tickFormatter={(v) => formatCurrency(v)}
                width={70}
              />
              <Tooltip content={<ValueTooltip />} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ fill: '#6366f1', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#4f46e5' }}
              />
            </LineChart>
          ) : (
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                outerRadius={110}
                innerRadius={55}
                dataKey="value"
                labelLine={false}
                label={renderCustomPieLabel}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
              <Legend
                formatter={(value) => (
                  <span className="text-xs text-slate-600">
                    {value.length > 24 ? value.slice(0, 22) + '…' : value}
                  </span>
                )}
              />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
