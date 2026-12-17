import { describe, expect, it } from 'vitest';
import {
  ACTIVE_MIGRATIONS,
  MigrationError,
  assertRegistryContract,
  migrateToVersion,
  type MigrationRegistry,
} from '../migrations/registry';
import { CURRENT_SCHEMA_VERSION } from '../schemas/version';

describe('migration registry', () => {
  it('current schema version is 1 and no active migrations exist', () => {
    expect(CURRENT_SCHEMA_VERSION).toBe(1);
    expect(Object.keys(ACTIVE_MIGRATIONS)).toHaveLength(0);
    expect(() => assertRegistryContract(ACTIVE_MIGRATIONS)).not.toThrow();
  });

  it('migrating current→current is identity and does not mutate input', () => {
    const input = { schemaVersion: 1, profile: { x: 1 }, ext: { deep: { a: [1, 2] } } };
    const snapshot = structuredClone(input);
    const out = migrateToVersion(input, 1);
    expect(out).toEqual(input);
    expect(out).not.toBe(input);
    expect(input).toEqual(snapshot);
  });

  it('refuses to migrate downward', () => {
    expect(() => migrateToVersion({ schemaVersion: 2 }, 2)).toThrow(MigrationError);
  });

  // Contract tests use a TEST-ONLY registry (never wired into the app).
  const testRegistry: MigrationRegistry = {
    1: {
      fromVersion: 1,
      toVersion: 2,
      description: 'test-only',
      migrate: (input) => {
        const copy = input as Record<string, unknown>;
        copy.renamed = copy.old; // would mutate if input were not a private copy
        delete copy.old;
        return copy;
      },
    },
  };

  it('steps from→from+1, preserves unknown fields and never mutates input', () => {
    const input = { schemaVersion: 1, old: 'v', unknownExtension: { nested: { keep: true } } };
    const snapshot = structuredClone(input);
    const out = migrateToVersion(input, 1, 2, testRegistry);
    expect(out).toEqual({ schemaVersion: 2, renamed: 'v', unknownExtension: { nested: { keep: true } } });
    expect(input).toEqual(snapshot);
  });

  it('rejects a registry that breaks the from→from+1 contract', () => {
    const bad: MigrationRegistry = { 1: { fromVersion: 1, toVersion: 3, description: 'skip', migrate: (x) => ({ ...x }) } };
    expect(() => assertRegistryContract(bad)).toThrow(MigrationError);
  });

  it('fails clearly when a step is missing', () => {
    expect(() => migrateToVersion({ schemaVersion: 1 }, 1, 3, testRegistry)).toThrow(/No migration is available from version 2/);
  });
});
