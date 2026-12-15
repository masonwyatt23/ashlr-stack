import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';

// The node suite builds real git fixtures and spawns nested runners, so it takes
// 15-20s on a quiet machine and longer under coverage. Bun's 5s default test
// timeout made this fail on the daily Coverage run; give it an explicit budget.
const BUDGET_MS = 180_000;

test(
  'MCP registry readiness and publication regression tests',
  () => {
    const run = spawnSync('node', ['--test', 'scripts/mcp-registry-gate.node-tests.mjs'], {
      encoding: 'utf8',
      timeout: BUDGET_MS - 10_000,
    });
    expect(run.status, run.stdout + run.stderr).toBe(0);
  },
  BUDGET_MS,
);
