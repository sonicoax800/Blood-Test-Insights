/**
 * Stepwise schema migration registry.
 *
 * Contract:
 *  - Keyed by `fromVersion`; each entry migrates exactly from N to N+1.
 *  - Migrations are pure: they must not mutate their input.
 *  - Migrations must preserve data values and unknown extension fields.
 *  - A failure throws; callers leave current data untouched.
 *
 * CURRENT_SCHEMA_VERSION is 1, so the ACTIVE registry is intentionally empty.
 * Do not add a placeholder or no-op 1→2 migration until a real version 2
 * schema exists in src/schemas.
 */
import { CURRENT_SCHEMA_VERSION } from '../schemas/version';

export interface Migration {
  fromVersion: number;
  toVersion: number;
  description: string;
  migrate: (input: Readonly<Record<string, unknown>>) => Record<string, unknown>;
}

export type MigrationRegistry = Readonly<Record<number, Migration>>;

export const ACTIVE_MIGRATIONS: MigrationRegistry = Object.freeze({});

export class MigrationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MigrationError';
  }
}

export function assertRegistryContract(registry: MigrationRegistry): void {
  for (const [key, m] of Object.entries(registry)) {
    const from = Number(key);
    if (!Number.isInteger(from) || m.fromVersion !== from || m.toVersion !== from + 1) {
      throw new MigrationError(`Migration registered at ${key} must migrate ${key}→${from + 1}.`);
    }
  }
}

function deepFreezeCopy<T>(value: T): T {
  // structuredClone gives each migration a private copy, so a buggy
  // migration cannot mutate the caller's object.
  return structuredClone(value);
}

export function migrateToVersion(
  input: Readonly<Record<string, unknown>>,
  fromVersion: number,
  targetVersion: number = CURRENT_SCHEMA_VERSION,
  registry: MigrationRegistry = ACTIVE_MIGRATIONS,
): Record<string, unknown> {
  assertRegistryContract(registry);
  if (fromVersion > targetVersion) {
    throw new MigrationError(`Cannot migrate down from version ${fromVersion} to ${targetVersion}.`);
  }
  let current = deepFreezeCopy(input) as Record<string, unknown>;
  for (let v = fromVersion; v < targetVersion; v += 1) {
    const step = registry[v];
    if (!step) throw new MigrationError(`No migration is available from version ${v} to ${v + 1}.`);
    current = step.migrate(deepFreezeCopy(current));
    current = { ...current, schemaVersion: v + 1 };
  }
  return current;
}
