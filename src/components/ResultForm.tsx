import { useId, useState, type FormEvent } from 'react';
import {
  ANALYTES,
  BloodTestSchema,
  CORE_ANALYTES,
  OPTIONAL_ANALYTES,
  todayIsoLocal,
  toCanonical,
  type AnalyteKey,
  type BloodTest,
  type Measurement,
} from '../schemas';
import { newId } from '../services/format';

interface FieldDraft {
  value: string;
  unit: string;
  low: string;
  high: string;
}

type Draft = Record<AnalyteKey, FieldDraft>;

function emptyDraft(): Draft {
  return Object.fromEntries(
    Object.values(ANALYTES).map((d) => [d.key, { value: '', unit: d.canonicalUnit, low: '', high: '' }]),
  ) as Draft;
}

function draftFrom(test: BloodTest): Draft {
  const d = emptyDraft();
  for (const def of Object.values(ANALYTES)) {
    const m = test.measurements[def.key];
    if (!m) continue;
    // Edit in the unit originally entered, so lab-range figures stay as typed.
    const unit = m.originalUnit ?? def.canonicalUnit;
    const factor = def.inputUnits.find((u) => u.unit === unit)?.toCanonical ?? 1;
    d[def.key] = {
      value: String(m.originalValue ?? m.value),
      unit,
      low: m.labRangeLow !== undefined ? String(Math.round((m.labRangeLow / factor) * 1e6) / 1e6) : '',
      high: m.labRangeHigh !== undefined ? String(Math.round((m.labRangeHigh / factor) * 1e6) / 1e6) : '',
    };
  }
  return d;
}

function parseNumber(s: string): number | 'invalid' | undefined {
  const t = s.trim().replace(',', '.');
  if (t === '') return undefined;
  if (!/^-?\d+(\.\d+)?$/.test(t)) return 'invalid';
  return Number(t);
}

interface Props {
  existing?: BloodTest;
  onSave: (test: BloodTest) => { ok: boolean; message?: string };
  onCancel?: () => void;
}

export function ResultForm({ existing, onSave, onCancel }: Props) {
  const formId = useId();
  const [date, setDate] = useState(existing?.date ?? todayIsoLocal());
  const [labLabel, setLabLabel] = useState(existing?.labLabel ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [futureConfirmed, setFutureConfirmed] = useState(existing?.futureDateConfirmed ?? false);
  const [fields, setFields] = useState<Draft>(() => (existing ? draftFrom(existing) : emptyDraft()));
  const [showMore, setShowMore] = useState(() => (existing ? OPTIONAL_ANALYTES.some((k) => existing.measurements[k]) : false));
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  const isFuture = date > todayIsoLocal();

  const update = (key: AnalyteKey, patch: Partial<FieldDraft>) => setFields((f) => ({ ...f, [key]: { ...f[key], ...patch } }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    const problems: string[] = [];
    const measurements: Partial<Record<AnalyteKey, Measurement>> = {};

    for (const def of Object.values(ANALYTES)) {
      const f = fields[def.key];
      const v = parseNumber(f.value);
      const lo = parseNumber(f.low);
      const hi = parseNumber(f.high);
      if (v === undefined) {
        if (lo !== undefined || hi !== undefined) problems.push(`${def.label}: enter a result value, or clear the lab range.`);
        continue;
      }
      if (v === 'invalid' || lo === 'invalid' || hi === 'invalid') {
        problems.push(`${def.label}: use numbers only (for example 25 or 12.5).`);
        continue;
      }
      if (v < 0 || (lo !== undefined && lo < 0) || (hi !== undefined && hi < 0)) {
        problems.push(`${def.label}: values cannot be negative.`);
        continue;
      }
      const m: Measurement = { value: toCanonical(def.key, v, f.unit), unit: def.canonicalUnit };
      if (lo !== undefined) m.labRangeLow = toCanonical(def.key, lo, f.unit);
      if (hi !== undefined) m.labRangeHigh = toCanonical(def.key, hi, f.unit);
      if (f.unit !== def.canonicalUnit) {
        m.originalValue = v;
        m.originalUnit = f.unit;
      }
      // Preserve any extension fields from the existing measurement.
      const prev = existing?.measurements[def.key];
      const merged: Measurement = { ...(prev ?? {}), ...m };
      if (f.unit === def.canonicalUnit) {
        delete merged.originalValue;
        delete merged.originalUnit;
      }
      if (lo === undefined) delete merged.labRangeLow;
      if (hi === undefined) delete merged.labRangeHigh;
      measurements[def.key] = merged;
    }

    // Start from the existing record so compatible extension fields are kept.
    const candidate: Record<string, unknown> = { ...(existing ?? {}), id: existing?.id ?? newId(), date, measurements };
    if (labLabel.trim()) candidate.labLabel = labLabel.trim();
    else delete candidate.labLabel;
    if (note.trim()) candidate.note = note;
    else delete candidate.note;
    if (isFuture && futureConfirmed) candidate.futureDateConfirmed = true;
    else delete candidate.futureDateConfirmed;

    if (problems.length === 0) {
      const parsed = BloodTestSchema.safeParse(candidate);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) problems.push(issue.message);
      } else {
        const res = onSave(parsed.data);
        if (res.ok) {
          setStatus(existing ? 'Changes saved.' : 'Result saved.');
          if (!existing) {
            setFields(emptyDraft());
            setNote('');
            setLabLabel('');
            setFutureConfirmed(false);
          }
        } else {
          problems.push(res.message ?? 'The result could not be saved.');
        }
      }
    }
    setErrors(problems);
  };

  const renderField = (key: AnalyteKey) => {
    const def = ANALYTES[key];
    const f = fields[key];
    const base = `${formId}-${key}`;
    return (
      <fieldset key={key} className="rounded border border-slate-300 p-3">
        <legend className="px-1 font-semibold">{def.label}</legend>
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <div>
            <label htmlFor={`${base}-value`} className="label">
              {def.shortLabel} result ({f.unit})
            </label>
            <input
              id={`${base}-value`}
              className="input"
              inputMode="decimal"
              autoComplete="off"
              value={f.value}
              onChange={(e) => update(key, { value: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor={`${base}-unit`} className="label">
              {def.shortLabel} unit
            </label>
            {def.inputUnits.length > 1 ? (
              <select id={`${base}-unit`} className="input" value={f.unit} onChange={(e) => update(key, { unit: e.target.value })}>
                {def.inputUnits.map((u) => (
                  <option key={u.unit} value={u.unit}>
                    {u.unit}
                  </option>
                ))}
              </select>
            ) : (
              <input id={`${base}-unit`} className="input bg-slate-100" value={f.unit} readOnly />
            )}
          </div>
          <div>
            <label htmlFor={`${base}-low`} className="label">
              Lab range low (optional, {f.unit})
            </label>
            <input id={`${base}-low`} className="input" inputMode="decimal" value={f.low} onChange={(e) => update(key, { low: e.target.value })} />
          </div>
          <div>
            <label htmlFor={`${base}-high`} className="label">
              Lab range high (optional, {f.unit})
            </label>
            <input id={`${base}-high`} className="input" inputMode="decimal" value={f.high} onChange={(e) => update(key, { high: e.target.value })} />
          </div>
        </div>
        {f.unit !== def.canonicalUnit && (
          <p className="mt-1 text-sm text-slate-700">Stored and compared in {def.canonicalUnit}; your entered figure is kept for reference.</p>
        )}
      </fieldset>
    );
  };

  return (
    <form onSubmit={submit} noValidate aria-describedby={errors.length ? `${formId}-errors` : undefined} className="space-y-4">
      {errors.length > 0 && (
        <div id={`${formId}-errors`} role="alert" className="panel border-2 border-amber-600 bg-amber-50">
          <h3 className="font-semibold">Please check the following</h3>
          <ul className="ml-5 list-disc">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${formId}-date`} className="label">
            Test date (required)
          </label>
          <input id={`${formId}-date`} type="date" className="input" required value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label htmlFor={`${formId}-lab`} className="label">
            Lab or source (optional)
          </label>
          <input id={`${formId}-lab`} className="input" maxLength={120} value={labLabel} onChange={(e) => setLabLabel(e.target.value)} />
        </div>
      </div>
      {isFuture && (
        <div className="panel border-amber-400 bg-amber-50">
          <p>This date is in the future.</p>
          <label className="mt-1 flex items-center gap-2">
            <input type="checkbox" checked={futureConfirmed} onChange={(e) => setFutureConfirmed(e.target.checked)} />
            I entered this future date intentionally
          </label>
        </div>
      )}

      <p className="text-sm text-slate-700">Enter at least one result. Leave blank any test you do not have.</p>
      <div className="space-y-3">{CORE_ANALYTES.map(renderField)}</div>

      <div>
        <button type="button" className="btn-secondary" aria-expanded={showMore} aria-controls={`${formId}-more`} onClick={() => setShowMore((s) => !s)}>
          {showMore ? 'Hide more results' : 'More results'}
        </button>
        <div id={`${formId}-more`} hidden={!showMore} className="mt-3 space-y-3">
          <p className="text-sm text-slate-700">These are stored and charted as entered. The app does not compare them with thresholds.</p>
          {OPTIONAL_ANALYTES.map(renderField)}
        </div>
      </div>

      <div>
        <label htmlFor={`${formId}-note`} className="label">
          Note (optional, not used in any calculation)
        </label>
        <textarea id={`${formId}-note`} className="input min-h-[5rem]" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary">
          {existing ? 'Save changes' : 'Save result'}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      <p role="status" aria-live="polite" className="min-h-[1.5rem] font-medium">
        {status}
      </p>
    </form>
  );
}
