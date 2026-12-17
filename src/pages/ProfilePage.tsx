import { useId, useState, type FormEvent } from 'react';
import { useAppState } from '../context/AppStateContext';
import { ProfileSchema, type Profile } from '../schemas';

type Option<T extends string> = { value: T; label: string };

function RadioGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
  hint,
}: {
  legend: string;
  name: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (v: T) => void;
  hint?: string;
}) {
  const hintId = `${name}-hint`;
  return (
    <fieldset className="rounded border border-slate-300 p-3" aria-describedby={hint ? hintId : undefined}>
      <legend className="px-1 font-semibold">{legend}</legend>
      {hint && (
        <p id={hintId} className="mb-2 text-sm text-slate-700">
          {hint}
        </p>
      )}
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {options.map((o) => (
          <label key={o.value} className="flex items-center gap-2">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const TRI = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
  { value: 'unspecified', label: 'Prefer not to say / not sure' },
] as const;

export function ProfilePage() {
  const { state, saveProfile } = useAppState();
  const id = useId();
  const [draft, setDraft] = useState<Profile>(state.profile);
  const [ageText, setAgeText] = useState(state.profile.age === null ? '' : String(state.profile.age));
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState<string | null>(null);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setStatus(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = ageText.trim();
    const age = trimmed === '' ? null : /^\d+$/.test(trimmed) ? Number(trimmed) : Number.NaN;
    const parsed = ProfileSchema.safeParse({ ...draft, age });
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((i) => (i.path[0] === 'age' && Number.isNaN(age) ? 'Age must be a whole number.' : i.message)));
      setStatus(null);
      return;
    }
    const res = saveProfile(parsed.data);
    if (res.ok) {
      setErrors([]);
      setStatus('Profile saved.');
    } else {
      setErrors([res.message]);
      setStatus(null);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <p>
        These details are used only to choose which published thresholds can be shown. Every field is optional. The app
        never infers menopause status from age, and treats missing information conservatively.
      </p>
      <form onSubmit={submit} noValidate className="space-y-4">
        {errors.length > 0 && (
          <div role="alert" className="panel border-2 border-amber-600 bg-amber-50">
            <ul className="ml-5 list-disc">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <label htmlFor={`${id}-age`} className="label">
            Age in years (18 or over; optional)
          </label>
          <input
            id={`${id}-age`}
            className="input max-w-[10rem]"
            inputMode="numeric"
            value={ageText}
            onChange={(e) => {
              setAgeText(e.target.value);
              setStatus(null);
            }}
          />
        </div>
        <RadioGroup
          legend="Reference category used by your laboratory"
          name="sex"
          hint="Some thresholds (such as haemoglobin) differ by the sex category the laboratory uses for its reference ranges."
          value={draft.sexFromLabReference}
          onChange={(v) => set('sexFromLabReference', v)}
          options={[
            { value: 'female', label: 'Female' },
            { value: 'male', label: 'Male' },
            { value: 'unspecified', label: 'Prefer not to specify' },
          ]}
        />
        <RadioGroup
          legend="Menstrual / menopause status"
          name="menopause"
          value={draft.menopauseStatus}
          onChange={(v) => set('menopauseStatus', v)}
          options={[
            { value: 'pre', label: 'Pre-menopausal (periods ongoing)' },
            { value: 'peri', label: 'Peri-menopausal' },
            { value: 'post', label: 'Post-menopausal (periods have stopped)' },
            { value: 'na', label: 'Not applicable' },
            { value: 'unspecified', label: 'Prefer not to say' },
          ]}
        />
        <RadioGroup legend="Currently pregnant?" name="pregnancy" value={draft.pregnancyStatus} onChange={(v) => set('pregnancyStatus', v)} options={TRI} />
        <RadioGroup
          legend="Diet"
          name="diet"
          hint="Shown for your own context only. It does not change any threshold."
          value={draft.diet}
          onChange={(v) => set('diet', v)}
          options={[
            { value: 'omnivore', label: 'Eats meat/fish' },
            { value: 'vegetarian', label: 'Vegetarian' },
            { value: 'vegan', label: 'Vegan' },
            { value: 'unspecified', label: 'Prefer not to say' },
          ]}
        />
        <RadioGroup
          legend="Regular blood donor?"
          name="donor"
          hint="Shown for your own context only. It does not change any threshold."
          value={draft.bloodDonor}
          onChange={(v) => set('bloodDonor', v)}
          options={TRI}
        />
        <RadioGroup
          legend="Known inflammation, infection or inflammatory condition at the time of testing?"
          name="inflammation"
          hint="Inflammation can raise ferritin. If yes, the usual ferritin thresholds are not applied automatically."
          value={draft.inflammationFlag}
          onChange={(v) => set('inflammationFlag', v)}
          options={TRI}
        />
        <button type="submit" className="btn-primary">
          Save profile
        </button>
        <p role="status" aria-live="polite" className="min-h-[1.5rem] font-medium">
          {status}
        </p>
      </form>
    </div>
  );
}
