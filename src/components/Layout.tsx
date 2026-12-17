import { NavLink, Outlet } from 'react-router-dom';
import { useState } from 'react';
import { DISCLAIMER, PROTOTYPE_NOTICE } from '../clinical/copy';
import { SaveErrorBanner } from './SaveErrorBanner';
import { CorruptDataRecovery } from './CorruptDataRecovery';
import { useAppState } from '../context/AppStateContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/results', label: 'Results', end: false },
  { to: '/trends', label: 'Trends', end: false },
  { to: '/reference', label: 'Reference figures', end: false },
  { to: '/knowledge', label: 'Knowledge', end: false },
  { to: '/settings', label: 'Settings & data', end: false },
] as const;

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { corrupt, storageAvailable } = useAppState();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a href="#main" className="skip-link" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to main content
      </a>
      <div role="note" className="no-print border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-950">
        <strong>Prototype:</strong> {PROTOTYPE_NOTICE}
      </div>
      <header className="no-print bg-navy text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <p className="text-lg font-semibold">
            Blood Test Insights <span className="font-normal opacity-90">· Iron Edition</span>
          </p>
          <button
            type="button"
            className="btn-on-dark md:hidden"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? 'Close menu' : 'Menu'}
          </button>
          <nav id="primary-nav" aria-label="Main" className={`${menuOpen ? 'block' : 'hidden'} w-full md:block md:w-auto`}>
            <ul className="flex flex-col gap-1 md:flex-row md:flex-wrap md:gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `block rounded px-3 py-2 text-base underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                        isActive ? 'bg-white text-navy font-semibold' : 'text-white hover:underline'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-6 focus:outline-none">
        {!storageAvailable && (
          <div role="alert" className="panel mb-4 border-amber-400 bg-amber-50">
            Browser storage is not available (for example in some private-browsing modes), so nothing you enter can be
            saved on this device.
          </div>
        )}
        <SaveErrorBanner />
        {corrupt ? <CorruptDataRecovery /> : <Outlet />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4 text-sm text-slate-700">
          <p>{DISCLAIMER}</p>
          <p className="mt-2">Your figures are kept in this browser only and are never sent to a server by this app.</p>
        </div>
      </footer>
    </div>
  );
}
