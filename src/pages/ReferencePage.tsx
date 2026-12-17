import { Link } from 'react-router-dom';
import { REFERENCE_CAVEATS, REFERENCE_META, REFERENCE_TABLE } from '../clinical/referenceTable';
import { SourceLabels } from '../components/SourceLabel';
import { INTERVAL_VS_THRESHOLD } from '../clinical/copy';

/** Static, identical-for-everyone table of published figures. Reads no user data. */
export function ReferencePage() {
  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-semibold">Published reference figures</h1>
      <div className="panel">
        <ul className="ml-5 list-disc space-y-1">
          {REFERENCE_CAVEATS.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className="mt-2">
          <Link to="/knowledge/intervals-and-thresholds" className="link">
            Reference intervals and decision thresholds explained
          </Link>
        </p>
      </div>

      {REFERENCE_TABLE.map((g) => (
        <section key={g.analyte} aria-labelledby={`ref-${g.analyte}`} className="panel">
          <h2 id={`ref-${g.analyte}`} className="text-xl font-semibold">
            {g.title} <span className="text-base font-normal text-slate-700">({g.unit})</span>
          </h2>
          <p className="mt-1">{g.intro}</p>
          {/* Phones: one stacked card per figure. */}
          <ul className="mt-3 space-y-3 md:hidden">
            {g.rows.map((r) => (
              <li key={r.id} className="rounded border border-slate-200 p-3">
                <p className="text-lg font-semibold tabular-nums">{r.figure}</p>
                <dl className="mt-1 space-y-1">
                  <div>
                    <dt className="text-sm font-medium text-slate-700">Applies to</dt>
                    <dd>{r.population}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-slate-700">Used for</dt>
                    <dd>{r.meaning}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-slate-700">Source</dt>
                    <dd>
                      <SourceLabels ids={r.sourceIds} bare />
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          {/* Tablet and desktop: table. */}
          <div className="mt-3 hidden md:block">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Published {g.title} figures, with population and source</caption>
              <thead>
                <tr className="border-b border-slate-300">
                  <th scope="col" className="py-2 pr-3">
                    Figure
                  </th>
                  <th scope="col" className="py-2 pr-3">
                    Applies to
                  </th>
                  <th scope="col" className="py-2 pr-3">
                    Used for
                  </th>
                  <th scope="col" className="py-2">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map((r) => (
                  <tr key={r.id} className="border-b border-slate-200 align-top">
                    <td className="py-2 pr-3 font-semibold tabular-nums">{r.figure}</td>
                    <td className="py-2 pr-3">{r.population}</td>
                    <td className="py-2 pr-3">{r.meaning}</td>
                    <td className="py-2">
                      <SourceLabels ids={r.sourceIds} bare />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <p className="text-sm text-slate-700">
        {INTERVAL_VS_THRESHOLD.noOptimal} Table version {REFERENCE_META.version}; sources listed {REFERENCE_META.sourcesListedOn};{' '}
        {REFERENCE_META.reviewStatus.toLowerCase()}.
      </p>
    </div>
  );
}
