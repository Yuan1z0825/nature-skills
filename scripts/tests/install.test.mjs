import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), 'nature install '));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const root = join(home, 'repo');
  const cli = join(root, 'scripts', 'install.mjs');
  mkdirSync(join(root, 'scripts'), { recursive: true });
  copyFileSync(new URL('../install.mjs', import.meta.url), cli);
  for (const name of ['nature-example', 'nature-shared']) {
    const dir = join(root, 'skills', name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'SKILL.md'), name);
  }
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  for (const key of Object.keys(env)) if (key.toUpperCase() === 'PATH') delete env[key];
  env.PATH = home;
  function run(...args) {
    const result = spawnSync(process.execPath, [cli, ...args], { cwd: home, encoding: 'utf8', env });
    assert.ifError(result.error);
    return result;
  }
  return { home, root, run };
}

test('lists both targets and distinguishes directory and PATH evidence without installing', t => {
  const { home, run } = fixture(t);
  mkdirSync(join(home, '.pi', 'agent'), { recursive: true });
  writeFileSync(join(home, process.platform === 'win32' ? 'omp.cmd' : 'omp'), '', { mode: 0o755 });
  const result = run('--list');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /pi  Pi  \[directory found\]/);
  assert.match(result.stdout, /oh-my-pi .*\[command on PATH\]/);
  assert.match(result.stdout, /Codex  \[not detected\]/);
  assert.ok(result.stdout.includes(join(home, '.omp', 'agent', 'skills')));
  assert.ok(!existsSync(join(home, '.omp')));
  assert.ok(!existsSync(join(home, '.pi', 'agent', 'skills')));
});

for (const [id, dir] of [['pi', '.pi'], ['oh-my-pi', '.omp'], ['omp', '.omp']]) {
  test(`installs ${id} and its shared dependency under the user agent directory`, t => {
    const { home, run } = fixture(t);
    const result = run('--agent', id);
    assert.equal(result.status, 0, result.stderr);
    const dest = join(home, dir, 'agent', 'skills');
    assert.deepEqual(readdirSync(dest).sort(), ['nature-example', 'nature-shared']);
    assert.equal(readFileSync(join(dest, 'nature-shared', 'SKILL.md'), 'utf8'), 'nature-shared');
  });
}

test('custom target, preview, repeat install and existing links', t => {
  const { home, run } = fixture(t);
  const path = '研究 skills';
  const dest = join(home, path);
  assert.equal(run('--dest', path, '--dry-run').status, 0);
  assert.ok(!existsSync(dest));
  const local = join(home, 'custom');
  mkdirSync(local);
  mkdirSync(dest);
  symlinkSync(local, join(dest, 'nature-example'), 'junction');
  writeFileSync(join(dest, 'untouched'), 'local');
  assert.equal(run('--dest', path).status, 0);
  const file = join(dest, 'nature-shared', 'SKILL.md');
  writeFileSync(file, 'edited');
  assert.equal(run('--dest', '~/' + path).status, 0);
  assert.equal(readFileSync(file, 'utf8'), 'edited');
  assert.deepEqual(readdirSync(local), []);
  assert.equal(readFileSync(join(dest, 'untouched'), 'utf8'), 'local');
});

test('rejects ambiguous targets, missing input and recursive copies before writing', t => {
  const { root, run } = fixture(t);
  for (const args of [[], ['--dest', ''], ['--agent', 'unknown'],
    ['--agent', 'pi', '--dest', 'other'], ['--dest', join(root, 'skills', 'nested')]]) {
    assert.equal(run(...args).status, 1);
  }
  assert.ok(!existsSync(join(root, 'skills', 'nested')));
});
