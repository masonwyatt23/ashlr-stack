import { expect, test } from 'bun:test';
import { spawnSync } from 'node:child_process';

// The node suite builds real git fixtures (about 15s on a fast Mac, longer on
// Windows runners), so it needs more than bun's 5s default test timeout.
test('MCP registry readiness and publication regression tests', () => {
  const run = spawnSync('node', ['--test', 'scripts/mcp-registry-gate.node-tests.mjs'], {
    encoding: 'utf8',
  });
  expect(run.status, run.stdout + run.stderr).toBe(0);
}, 180_000);
