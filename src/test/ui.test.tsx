import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { renderApp, seed } from './renderApp';
import { MemoryStorage } from './memoryStorage';
import { ID1, ID2, bt, m, postMenopausalWoman, stateWith, validEnvelope } from './fixtures';
import { STATE_KEY } from '../services/storage';
import { DISCLAIMER } from '../clinical/copy';

function seeded(results = [bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25, { labRangeLow: 13, labRangeHigh: 150 }), haemoglobin: m('haemoglobin', 125) })]) {
  const storage = new MemoryStorage();
  storage.setItem('unrelated-site-data', 'keep me');
  seed(storage, stateWith(results, postMenopausalWoman));
  return storage;
}

describe('dashboard (records-only)', () => {
  it('shows the empty state and persistent disclaimer', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: 'No results yet' })).toBeInTheDocument();
    expect(screen.getByText(DISCLAIMER)).toBeInTheDocument();
    expect(screen.getAllByText(/not yet been reviewed by a clinician/).length).toBeGreaterThan(0);
  });

  it('shows recorded values, units, dates and lab range exactly as entered', () => {
    renderApp({ storage: seeded() });
    expect(screen.getByRole('heading', { name: 'Latest recorded values' })).toBeInTheDocument();
    const ferritin = screen.getByRole('article', { name: 'Ferritin' });
    expect(within(ferritin).getByText('25')).toBeInTheDocument();
    expect(within(ferritin).getByText(/Test date: 1 Mar 2026/)).toBeInTheDocument();
    expect(within(ferritin).getByText(/Lab reference range: 13 to 150/)).toBeInTheDocument();
    const hb = screen.getByRole('article', { name: 'Haemoglobin (Hb)' });
    expect(within(hb).getByText(/No lab reference range entered/)).toBeInTheDocument();
  });

  it('makes no interpretation or comparison of the user’s results, whatever the profile', () => {
    const interpretive = /below 30|below 120|not below|low iron stores|within the reference|above the reference|after menstrual periods|discuss results with a clinician if you have concerns|anaemia threshold/i;
    for (const profile of [postMenopausalWoman, { ...postMenopausalWoman, sexFromLabReference: 'male' as const, menopauseStatus: 'na' as const }]) {
      const storage = new MemoryStorage();
      seed(storage, stateWith([bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25), haemoglobin: m('haemoglobin', 125), tsat: m('tsat', 15), crp: m('crp', 20) })], profile));
      const { container, unmount } = renderApp({ storage });
      expect(container.querySelector('main')!.textContent).not.toMatch(interpretive);
      unmount();
    }
  });

  it('links to the static reference figures', async () => {
    const { user } = renderApp({ storage: seeded() });
    await user.click(screen.getByRole('link', { name: /Published reference figures/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Published reference figures' })).toBeInTheDocument();
  });
});

describe('reference figures page', () => {
  it('is identical for every user and lists attributed figures', () => {
    const render = (profile: typeof postMenopausalWoman) => {
      const storage = new MemoryStorage();
      seed(storage, stateWith([bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) })], profile));
      const { container, unmount } = renderApp({ route: '/reference', storage });
      const html = container.querySelector('main')!.innerHTML;
      unmount();
      return html;
    };
    const a = render(postMenopausalWoman);
    const b = render({ ...postMenopausalWoman, sexFromLabReference: 'male', menopauseStatus: 'na', pregnancyStatus: 'yes' });
    expect(a).toBe(b);
    renderApp({ route: '/reference' });
    expect(screen.getByRole('table', { name: /Published Ferritin figures/ })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: /Published Haemoglobin/ })).toBeInTheDocument();
    expect(screen.getAllByText(/not applied to your results/).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /British Society of Gastroenterology/ }).length).toBeGreaterThan(0);
  });
});

describe('results entry', () => {
  it('validates: at least one measurement required', async () => {
    const { user } = renderApp({ route: '/results' });
    await user.click(screen.getByRole('button', { name: 'Save result' }));
    expect(await screen.findByText('Enter at least one measurement.')).toBeInTheDocument();
  });

  it('rejects negative and non-numeric values with a clear message', async () => {
    const { user } = renderApp({ route: '/results' });
    await user.type(screen.getByLabelText('Ferritin result (µg/L)'), '-5');
    await user.click(screen.getByRole('button', { name: 'Save result' }));
    expect(await screen.findByText(/values cannot be negative/)).toBeInTheDocument();
    await user.clear(screen.getByLabelText('Ferritin result (µg/L)'));
    await user.type(screen.getByLabelText('Ferritin result (µg/L)'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Save result' }));
    expect(await screen.findByText(/use numbers only/)).toBeInTheDocument();
  });

  it('saves a result, converting g/dL to g/L, and lists it in history', async () => {
    const storage = new MemoryStorage();
    const { user } = renderApp({ route: '/results', storage });
    const date = screen.getByLabelText('Test date (required)');
    await user.clear(date);
    await user.type(date, '2026-03-01');
    await user.type(screen.getByLabelText('Ferritin result (µg/L)'), '25');
    await user.selectOptions(screen.getByLabelText('Hb unit'), 'g/dL');
    await user.type(screen.getByLabelText('Hb result (g/dL)'), '12.5');
    await user.click(screen.getByRole('button', { name: 'Save result' }));
    expect(await screen.findByText('Result saved.')).toBeInTheDocument();
    const stored = JSON.parse(storage.getItem(STATE_KEY)!);
    expect(stored.results[0].measurements.haemoglobin).toMatchObject({ value: 125, unit: 'g/L', originalValue: 12.5, originalUnit: 'g/dL' });
    const history = screen.getByRole('heading', { name: 'History' }).parentElement!;
    expect(within(history).getByText(/125 g\/L/)).toBeInTheDocument();
  });

  it('optional metrics are hidden under "More results"', async () => {
    const { user } = renderApp({ route: '/results' });
    expect(screen.queryByLabelText('CRP result (mg/L)')).not.toBeVisible();
    await user.click(screen.getByRole('button', { name: 'More results' }));
    expect(screen.getByLabelText('CRP result (mg/L)')).toBeVisible();
  });

  it('edits an existing result', async () => {
    const storage = seeded();
    const { user } = renderApp({ route: '/results', storage });
    await user.click(screen.getByRole('button', { name: /Edit result from 1 Mar 2026/ }));
    const ferritin = screen.getByLabelText('Ferritin result (µg/L)');
    expect(ferritin).toHaveValue('25');
    await user.clear(ferritin);
    await user.type(ferritin, '27');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(JSON.parse(storage.getItem(STATE_KEY)!).results[0].measurements.ferritin.value).toBe(27));
    // Lab range is preserved through edit.
    expect(JSON.parse(storage.getItem(STATE_KEY)!).results[0].measurements.ferritin.labRangeHigh).toBe(150);
  });

  it('delete requires confirmation; cancel preserves the result', async () => {
    const storage = seeded();
    const { user } = renderApp({ route: '/results', storage });
    await user.click(screen.getByRole('button', { name: /Delete result from 1 Mar 2026/ }));
    const dialog = screen.getByRole('alertdialog', { name: 'Delete this result?' });
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(JSON.parse(storage.getItem(STATE_KEY)!).results).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: /Delete result from 1 Mar 2026/ }));
    await user.click(screen.getByRole('button', { name: 'Delete result' }));
    expect(JSON.parse(storage.getItem(STATE_KEY)!).results).toHaveLength(0);
    expect(screen.getByText('No results recorded yet.')).toBeInTheDocument();
  });

  it('renders notes as escaped text (XSS)', () => {
    const storage = seeded([bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) }, { note: '<img src=x onerror="alert(1)"><script>alert(2)</script>' })]);
    const { container } = renderApp({ route: '/results', storage });
    expect(screen.getByText(/<img src=x onerror="alert\(1\)">/)).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
  });

  it('never renders unknown extension fields', () => {
    const storage = new MemoryStorage();
    seed(storage, { ...stateWith([{ ...bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) }), secretExt: '<b>INJECTED</b>' } as never]), rootExt: 'ROOT-EXT' } as never);
    renderApp({ route: '/results', storage });
    expect(screen.queryByText(/INJECTED/)).not.toBeInTheDocument();
    expect(screen.queryByText(/ROOT-EXT/)).not.toBeInTheDocument();
  });
});

describe('trends', () => {
  it('shows chart data table and neutral numeric summary', () => {
    const storage = seeded([
      bt(ID2, '2026-09-01', { ferritin: m('ferritin', 31) }),
      bt(ID1, '2026-03-01', { ferritin: m('ferritin', 25) }),
    ]);
    renderApp({ route: '/trends', storage });
    const table = screen.getByRole('table', { name: /Ferritin results/ });
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(within(rows[1]!).getByText('1 Mar 2026')).toBeInTheDocument();
    expect(screen.getByText('+6 µg/L')).toBeInTheDocument();
    expect(screen.getByText('+24%')).toBeInTheDocument();
  });

  it('says directly when there is insufficient data', () => {
    renderApp({ route: '/trends', storage: seeded() });
    expect(screen.getByText(/only one result/)).toBeInTheDocument();
  });
});

describe('settings: import, export, delete', () => {
  it('import requires confirmation before overwriting; cancel keeps old data', async () => {
    const storage = seeded();
    const before = storage.getItem(STATE_KEY);
    const { user } = renderApp({ route: '/settings', storage });
    const file = new File([JSON.stringify(validEnvelope())], 'backup.json', { type: 'application/json' });
    await user.upload(screen.getByLabelText(/Choose a backup file/), file);
    const dialog = await screen.findByRole('alertdialog', { name: 'Replace your current data?' });
    expect(within(dialog).getByText(/This will overwrite/)).toBeInTheDocument();
    expect(within(dialog).getByText('2')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(storage.getItem(STATE_KEY)).toBe(before);

    await user.upload(screen.getByLabelText(/Choose a backup file/), file);
    await user.click(await screen.findByRole('button', { name: 'Replace with backup' }));
    expect(await screen.findByText(/Backup imported: 2 result/)).toBeInTheDocument();
    expect(JSON.parse(storage.getItem(STATE_KEY)!).results).toHaveLength(2);
  });

  it('invalid import never deletes old data', async () => {
    const storage = seeded();
    const before = storage.getItem(STATE_KEY);
    const { user } = renderApp({ route: '/settings', storage });
    const bad = new File([JSON.stringify(validEnvelope({ schemaVersion: 7 }))], 'future.json', { type: 'application/json' });
    await user.upload(screen.getByLabelText(/Choose a backup file/), bad);
    expect(await screen.findByText(/newer version of the app/)).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(storage.getItem(STATE_KEY)).toBe(before);
  });

  it('delete-all requires confirmation, clears only app keys and resets the UI', async () => {
    const storage = seeded();
    const { user } = renderApp({ route: '/settings', storage });
    await user.click(screen.getByRole('button', { name: /Delete all app data/ }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(storage.getItem(STATE_KEY)).not.toBeNull();

    await user.click(screen.getByRole('button', { name: /Delete all app data/ }));
    await user.click(screen.getByRole('button', { name: 'Delete everything' }));
    expect(storage.getItem(STATE_KEY)).toBeNull();
    expect(storage.getItem('unrelated-site-data')).toBe('keep me');
    expect(screen.getByText(/All app data has been deleted/)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Dashboard' }));
    expect(screen.getByRole('heading', { name: 'No results yet' })).toBeInTheDocument();
  });

  it('shows version, schema version, review status and storage warning', () => {
    renderApp({ route: '/settings' });
    expect(screen.getByText('Data schema version')).toBeInTheDocument();
    expect(screen.getAllByText(/downloaded backups are not encrypted/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Not yet reviewed').length).toBeGreaterThan(0);
  });
});

describe('navigation and accessibility', () => {
  it('nav links are keyboard reachable and mark the current page', async () => {
    const { user } = renderApp();
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const results = within(nav).getByRole('link', { name: 'Results' });
    results.focus();
    expect(results).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('heading', { level: 1, name: 'Results' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Results' })).toHaveAttribute('aria-current', 'page');
  });

  it('skip link moves focus to main content', async () => {
    const { user } = renderApp();
    await user.tab();
    expect(screen.getByText('Skip to main content')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(document.getElementById('main')).toHaveFocus();
  });

  it('every form control on the results page has an accessible label', async () => {
    const { user, container } = renderApp({ route: '/results' });
    await user.click(screen.getByRole('button', { name: 'More results' }));
    const labelFor = new Set(Array.from(container.querySelectorAll('label')).map((l) => l.htmlFor).filter(Boolean));
    const controls = container.querySelectorAll('input, select, textarea');
    expect(controls.length).toBeGreaterThan(40);
    for (const el of Array.from(controls)) {
      const labelled = labelFor.has(el.id) || el.closest('label') !== null;
      expect(labelled, `control ${el.id || el.outerHTML} needs a label`).toBe(true);
    }
  });

  it('source chips click through to the bibliography', async () => {
    const { user } = renderApp({ route: '/reference' });
    await user.click(screen.getAllByRole('link', { name: /British Society of Gastroenterology/ })[0]!);
    expect(await screen.findByRole('heading', { name: 'Sources and bibliography' })).toBeInTheDocument();
    expect(screen.getAllByText(/not yet reviewed/i).length).toBeGreaterThan(0);
  });

  it('unknown routes (including the removed /profile) show a helpful not-found page', () => {
    renderApp({ route: '/profile' });
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to the dashboard' })).toBeInTheDocument();
  });

  it('knowledge articles exist for each required topic', async () => {
    for (const slug of ['ferritin', 'haemoglobin', 'tsat', 'menopause', 'iron-deficiency-without-anaemia', 'intervals-and-thresholds']) {
      const { unmount } = renderApp({ route: `/knowledge/${slug}` });
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: 'Page not found' })).not.toBeInTheDocument();
      unmount();
    }
  });
});
