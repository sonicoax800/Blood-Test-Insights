import { Link } from 'react-router-dom';
import type { AnalyteInterpretation, Notice } from '../clinical/interpret';
import { ANALYTES } from '../schemas/analytes';
import { formatDate, formatNumber } from '../services/format';
import { SourceLabels } from './SourceLabel';
import { RULESET_META } from '../clinical/rules';

const ARTICLE_FOR: Record<AnalyteInterpretation['analyte'], string> = {
  ferritin: 'ferritin',
  haemoglobin: 'haemoglobin',
  tsat: 'tsat',
};

const LAB_TEXT: Record<AnalyteInterpretation['labRangeComparison'], string> = {
  'below-lab-range': 'Below the reference interval you entered from your lab report.',
  'within-lab-range': 'Within the reference interval you entered from your lab report.',
  'above-lab-range': 'Above the reference interval you entered from your lab report.',
  'no-lab-range': 'No laboratory reference interval was entered for this result.',
};

export function InterpretationCard({ item, date, original }: { item: AnalyteInterpretation; date: string; original?: { value?: number; unit?: string } }) {
  const def = ANALYTES[item.analyte];
  const headingId = `card-${item.analyte}`;
  return (
    <article aria-labelledby={headingId} className="panel">
      <h3 id={headingId} className="text-lg font-semibold">
        {def.label}
      </h3>
      <p className="mt-1">
        <span className="text-3xl font-semibold tabular-nums">{formatNumber(item.value)}</span>{' '}
        <span className="text-lg">{item.unit}</span>
        <span className="block text-sm text-slate-700">Test date: {formatDate(date)}</span>
        {original?.unit && original.unit !== item.unit && original.value !== undefined && (
          <span className="block text-sm text-slate-700">
            Entered as {formatNumber(original.value)} {original.unit}
          </span>
        )}
      </p>

      <h4 className="mt-3 font-semibold">Your laboratory’s reference interval</h4>
      <p>
        {item.labRange
          ? `${item.labRange.low !== undefined ? formatNumber(item.labRange.low) : '–'} to ${item.labRange.high !== undefined ? formatNumber(item.labRange.high) : '–'} ${item.unit}. `
          : ''}
        {LAB_TEXT[item.labRangeComparison]}
      </p>

      <h4 className="mt-3 font-semibold">Published decision thresholds</h4>
      {item.gate ? (
        <div className="mt-1 rounded border-l-4 border-slate-500 bg-slate-100 p-3">
          <p>{item.gate.notice.message}</p>
          <SourceLabels ids={item.gate.notice.sourceIds} />
        </div>
      ) : (
        <ul className="mt-1 space-y-2">
          {item.findings.map((f) => (
            <li key={f.ruleId} className="rounded border-l-4 border-navy bg-navy-light p-3">
              <p>{f.message}</p>
              <p className="mt-1 text-sm text-slate-700">Applies to: {f.scope}</p>
              <SourceLabels ids={f.sourceIds} />
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm text-slate-700">
        Rule set {RULESET_META.version}. Last clinically reviewed: {RULESET_META.lastClinicallyReviewed ?? 'not yet reviewed'}.{' '}
        <Link className="link" to={`/knowledge/${ARTICLE_FOR[item.analyte]}`}>
          About {def.shortLabel}
        </Link>
      </p>
    </article>
  );
}

export function NoticeList({ notices }: { notices: readonly Notice[] }) {
  if (notices.length === 0) return null;
  return (
    <ul className="space-y-2">
      {notices.map((n) => (
        <li key={n.id} className="panel border-l-4 border-l-slate-600">
          <p>{n.message}</p>
          <SourceLabels ids={n.sourceIds} />
        </li>
      ))}
    </ul>
  );
}
