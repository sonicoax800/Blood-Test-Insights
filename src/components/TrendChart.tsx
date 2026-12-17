import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { TrendPoint } from '../clinical/trends';
import { formatDate, formatNumber } from '../services/format';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface Props {
  points: readonly TrendPoint[];
  unit: string;
  label: string;
  referenceLines: readonly { value: number; label: string }[];
}

/**
 * Line chart (visual) plus a data table (screen-reader and keyboard
 * equivalent). The chart is hidden from assistive technology because the
 * table conveys the same information.
 */
export function TrendChart({ points, unit, label, referenceLines }: Props) {
  const reduced = usePrefersReducedMotion();
  const data = points.map((p) => ({ ...p, display: formatDate(p.date) }));
  return (
    <div>
      {points.length > 0 && (
        <div aria-hidden="true" className="h-72 w-full rounded border border-slate-200 bg-white p-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 16, right: 24, bottom: 8, left: 0 }}>
              <CartesianGrid stroke="#e2e8f0" />
              <XAxis dataKey="display" tick={{ fill: '#334155', fontSize: 13 }} />
              <YAxis tick={{ fill: '#334155', fontSize: 13 }} width={56} />
              <Tooltip formatter={(v) => [`${formatNumber(Number(v))} ${unit}`, label]} />
              {referenceLines.map((r) => (
                <ReferenceLine
                  key={r.value}
                  y={r.value}
                  stroke="#475569"
                  strokeDasharray="6 4"
                  label={{ value: r.label, position: 'insideTopRight', fill: '#334155', fontSize: 12 }}
                />
              ))}
              <Line type="linear" dataKey="value" stroke="#1F4E79" strokeWidth={2.5} dot={{ r: 4 }} isAnimationActive={!reduced} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="text-left font-semibold">
            {label} results ({unit}), oldest first
          </caption>
          <thead>
            <tr className="border-b border-slate-300">
              <th scope="col" className="py-2 pr-4">
                Date
              </th>
              <th scope="col" className="py-2">
                {label} ({unit})
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.id} className="border-b border-slate-200">
                <td className="py-2 pr-4">{formatDate(p.date)}</td>
                <td className="py-2 tabular-nums">{formatNumber(p.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
