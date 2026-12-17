import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { interpretMeasurements } from '../clinical/interpret';
import { sortByDate } from '../clinical/trends';
import { INTERVAL_VS_THRESHOLD } from '../clinical/copy';
import { InterpretationCard, NoticeList } from '../components/InterpretationCard';
import { ANALYTES, OPTIONAL_ANALYTES, type AnalyteKey, type BloodTest, type Measurement } from '../schemas';
import { formatDate, formatNumber } from '../services/format';

/** Latest valid value per analyte, with the date it came from. */
function latestPerAnalyte(results: readonly BloodTest[]): Partial<Record<AnalyteKey, { m: Measurement; date: string }>> {
  const out: Partial<Record<AnalyteKey, { m: Measurement; date: string }>> = {};
  for (const r of sortByDate(results)) {
    for (const [k, m] of Object.entries(r.measurements) as [AnalyteKey, Measurement | undefined][]) {
      if (m && Number.isFinite(m.value)) out[k] = { m, date: r.date };
    }
  }
  return out;
}

export function DashboardPage() {
  const { state } = useAppState();
  const results = state.results;
  const latestTest = sortByDate(results).at(-1);

  return (
    <div className="space-y-6">
      <section aria-labelledby="intro-heading">
        <h1 id="intro-heading" className="text-2xl font-semibold">
          Your iron-related results
        </h1>
        <p className="mt-2 max-w-3xl">
          Record your ferritin, haemoglobin and related results, see how they compare with your laboratory’s reference
          interval and with clearly labelled published thresholds, and follow changes over time. This app does not
          diagnose, screen, predict risk or recommend treatment.
        </p>
      </section>

      {!latestTest ? (
        <section className="panel" aria-labelledby="empty-heading">
          <h2 id="empty-heading" className="text-xl font-semibold">
            No results yet
          </h2>
          <p className="mt-2">Start by adding a result from your lab report. Optionally, complete your profile so the right published thresholds can be shown.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/results" className="btn-primary">
              Add a result
            </Link>
            <Link to="/profile" className="btn-secondary">
              Complete profile
            </Link>
          </div>
        </section>
      ) : (
        <LatestResults latest={latestTest} results={results} />
      )}

      <section aria-labelledby="terms-heading" className="panel">
        <h2 id="terms-heading" className="text-xl font-semibold">
          Three different things
        </h2>
        <ul className="mt-2 ml-5 list-disc space-y-1">
          <li>{INTERVAL_VS_THRESHOLD.labInterval}</li>
          <li>{INTERVAL_VS_THRESHOLD.decisionThreshold}</li>
          <li>{INTERVAL_VS_THRESHOLD.noOptimal}</li>
        </ul>
        <p className="mt-2">
          <Link to="/knowledge/intervals-and-thresholds" className="link">
            Read more about intervals and thresholds
          </Link>
        </p>
      </section>
    </div>
  );
}

function LatestResults({ latest, results }: { latest: BloodTest; results: readonly BloodTest[] }) {
  const { state } = useAppState();
  const interpretation = interpretMeasurements(latest.measurements, state.profile);
  const latestAny = latestPerAnalyte(results);
  const cards = [interpretation.ferritin, interpretation.haemoglobin, interpretation.tsat].filter((x) => x !== null);
  const others = OPTIONAL_ANALYTES.filter((k) => latest.measurements[k]);
  const olderCore = (['ferritin', 'haemoglobin', 'tsat'] as const).filter((k) => !latest.measurements[k] && latestAny[k]);

  return (
    <section aria-labelledby="latest-heading" className="space-y-4">
      <div>
        <h2 id="latest-heading" className="text-xl font-semibold">
          Latest results: {formatDate(latest.date)}
        </h2>
        {latest.labLabel && <p className="text-slate-700">Source: {latest.labLabel}</p>}
      </div>
      {cards.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((c) => (
            <InterpretationCard
              key={c.analyte}
              item={c}
              date={latest.date}
              original={{ value: latest.measurements[c.analyte]?.originalValue, unit: latest.measurements[c.analyte]?.originalUnit }}
            />
          ))}
        </div>
      ) : (
        <p>The latest record has no ferritin, haemoglobin or TSAT figure.</p>
      )}

      <NoticeList notices={interpretation.notices} />

      {olderCore.length > 0 && (
        <div className="panel">
          <h3 className="font-semibold">Most recent earlier values</h3>
          <p className="text-sm text-slate-700">Not part of the latest record, so not compared together with it.</p>
          <ul className="mt-1">
            {olderCore.map((k) => (
              <li key={k}>
                {ANALYTES[k].label}: {formatNumber(latestAny[k]!.m.value)} {latestAny[k]!.m.unit} ({formatDate(latestAny[k]!.date)})
              </li>
            ))}
          </ul>
        </div>
      )}

      {others.length > 0 && (
        <div className="panel">
          <h3 className="font-semibold">Other results in this record</h3>
          <p className="text-sm text-slate-700">Shown as entered. The app does not compare these with thresholds.</p>
          <ul className="mt-1">
            {others.map((k) => {
              const m = latest.measurements[k]!;
              return (
                <li key={k}>
                  {ANALYTES[k].label}: {formatNumber(m.value)} {m.unit}
                  {m.labRangeLow !== undefined || m.labRangeHigh !== undefined
                    ? ` (lab range ${m.labRangeLow ?? '–'} to ${m.labRangeHigh ?? '–'})`
                    : ''}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
