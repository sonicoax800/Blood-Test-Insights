import { ANALYTES, ANALYTE_KEYS, type AppState } from '../schemas';
import { sortByDate } from '../clinical/trends';
import { formatDate, formatNumber } from '../services/format';
import { DISCLAIMER, PROTOTYPE_NOTICE } from '../clinical/copy';
import { RULESET_META } from '../clinical/rules';

/** Print-only summary generated locally from state (no network, no new window). */
export function PrintSummary({ state, generatedAt }: { state: AppState; generatedAt: Date }) {
  const results = sortByDate(state.results);
  const used = ANALYTE_KEYS.filter((k) => results.some((r) => r.measurements[k]));
  return (
    <section className="print-only" aria-hidden="true">
      <h1 className="text-2xl font-bold">Blood Test Insights: results summary</h1>
      <p>Generated {generatedAt.toLocaleString('en-GB')} from data stored in this browser.</p>
      <p className="mt-2">{DISCLAIMER}</p>
      <p className="mt-1">{PROTOTYPE_NOTICE}</p>
      <p className="mt-1">Rule set {RULESET_META.version}; clinical review status: {RULESET_META.reviewStatus}.</p>
      <table className="mt-4 w-full border-collapse text-left text-sm">
        <thead>
          <tr>
            <th className="border border-slate-400 p-1">Date</th>
            {used.map((k) => (
              <th key={k} className="border border-slate-400 p-1">
                {ANALYTES[k].shortLabel} ({ANALYTES[k].canonicalUnit})
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.id}>
              <td className="border border-slate-400 p-1">{formatDate(r.date)}</td>
              {used.map((k) => {
                const m = r.measurements[k];
                return (
                  <td key={k} className="border border-slate-400 p-1">
                    {m ? formatNumber(m.value) : ''}
                    {m && (m.labRangeLow !== undefined || m.labRangeHigh !== undefined)
                      ? ` (lab ${m.labRangeLow ?? '–'}–${m.labRangeHigh ?? '–'})`
                      : ''}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
