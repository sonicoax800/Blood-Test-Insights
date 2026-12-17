import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import type { StorageLike } from '../services/storage';
import { MemoryStorage } from './memoryStorage';
import type { AppState } from '../schemas';

export function seed(storage: MemoryStorage, state: AppState): void {
  storage.setItem('blood-test-insights.state', JSON.stringify(state));
}

export function renderApp({ route = '/', storage = new MemoryStorage() }: { route?: string; storage?: StorageLike | null } = {}) {
  window.location.hash = `#${route}`;
  const user = userEvent.setup();
  const utils = render(<App storage={storage} />);
  return { ...utils, user, storage };
}
