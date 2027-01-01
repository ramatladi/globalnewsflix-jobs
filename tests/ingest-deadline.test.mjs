import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// No publisher or site calls: an expired pass must terminate before requesting targets or OIDC.
test('expired scheduled deadline refuses to start a new pass', () => {
  const env = { ...process.env, INGEST_DEADLINE: '1', PASS: '4', PASSES: '4', SITE: 'http://127.0.0.1:1' };
  delete env.ACTIONS_ID_TOKEN_REQUEST_URL;
  delete env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('../ingest-runner.mjs', import.meta.url))], { env, encoding: 'utf8', timeout: 5000 });
  assert.ifError(r.error);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Pass not started; shared collection deadline has elapsed/);
  assert.doesNotMatch(r.stderr + r.stdout, /OIDC not available|ingest targets:|retrying/);
});
