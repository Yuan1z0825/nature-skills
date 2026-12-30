#!/usr/bin/env node
// Standalone installer for npx github:Yuan1z0825/nature-skills and local clones.
import { accessSync, constants, cpSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, realpathSync,
  renameSync, rmSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { delimiter, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const source = fileURLToPath(new URL('../skills/', import.meta.url));
const home = homedir();
const targets = new Map([
  ['pi', ['Pi', '.pi/agent', 'pi']],
  ['oh-my-pi', ['oh-my-pi (omp)', '.omp/agent', 'omp']],
  ['codex', ['Codex', '.codex', 'codex']],
  ['claude-code', ['Claude Code', '.claude', 'claude']],
  ['universal', ['Shared', '.agents']],
]);

// Only report evidence. A stale settings directory does not prove an installation.
function onPath(command) {
  const extensions = process.platform === 'win32' ? ['.exe', '.cmd', '.bat', '.ps1'] : [''];
  return (process.env.PATH || '').split(delimiter).some(dir =>
    dir && extensions.some(ext => {
      const candidate = join(dir, command + ext);
      try {
        accessSync(candidate, constants.X_OK);
        return statSync(candidate).isFile();
      } catch {
        return false;
      }
    }));
}

function showTargets() {
  console.log('Global targets (default paths):');
  for (const [id, [label, dir, command]] of targets) {
    const base = join(home, dir);
    const found = statSync(base, { throwIfNoEntry: false })?.isDirectory();
    const evidence = [found && 'directory found', command && onPath(command) && 'command on PATH'];
    console.log(`  ${id}  ${label}  [${evidence.filter(Boolean).join(', ') || 'not detected'}]  ${join(base, 'skills')}`);
  }
  console.log('  custom  Enter a skills directory, or pass --dest <path>');
}

function resolveDest(input) {
  if (!input?.trim()) throw new Error('Provide a non-empty skills directory.');
  if (input === '~') return home;
  return /^~[\\/]/.test(input) ? resolve(home, input.slice(2)) : resolve(input);
}

async function choose({ agent, dest }) {
  if (agent !== undefined && dest !== undefined) throw new Error('Choose either --agent or --dest.');
  if (dest !== undefined) return resolveDest(dest);
  if (agent === undefined) {
    showTargets();
    if (!process.stdin.isTTY) throw new Error('Pass --agent <id> or --dest <path>.');
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    try {
      agent = (await prompt.question('Target ID (Enter to cancel): ')).trim();
      if (!agent) return;
      if (agent === 'custom') return resolveDest(await prompt.question('Skills directory: '));
    } finally {
      prompt.close();
    }
  }
  const target = targets.get(agent === 'omp' ? 'oh-my-pi' : agent);
  if (!target) throw new Error('Unknown agent. Use --list to see target IDs.');
  return join(home, target[1], 'skills');
}

function install(dest, dryRun) {
  const names = readdirSync(source, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('nature-'))
    .map(entry => entry.name).sort();
  if (!names.includes('nature-shared')) throw new Error('Missing nature-shared.');
  for (const name of names) {
    if (!lstatSync(join(source, name, 'SKILL.md')).isFile()) throw new Error(`Invalid skill: ${name}`);
  }
  // Resolve existing ancestors before creating anything, including Windows junctions.
  let parent = dest;
  while (!lstatSync(parent, { throwIfNoEntry: false })) {
    const next = resolve(parent, '..');
    if (next === parent) throw new Error('Destination volume unavailable.');
    parent = next;
  }
  if (!statSync(parent).isDirectory()) throw new Error(`Not a directory: ${parent}`);
  const rel = relative(realpathSync(source), realpathSync(parent));
  if (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep)) {
    throw new Error('Destination cannot be inside the source skills directory.');
  }

  console.log(`Target: ${dest}`);
  // Never merge into or follow an existing skill, including dangling links.
  const exists = name => lstatSync(join(dest, name), { throwIfNoEntry: false });
  const pending = names.filter(name => !exists(name));
  for (const name of names) {
    console.log(`${pending.includes(name) ? 'Add' : 'Keep existing'}  ${name}`);
  }
  if (dryRun || pending.length === 0) return;
  mkdirSync(dest, { recursive: true });
  const stage = mkdtempSync(join(dest, '.nature-stage-'));
  try {
    for (const name of pending) {
      cpSync(join(source, name), join(stage, name), {
        recursive: true,
        filter(path) {
          if (lstatSync(path).isSymbolicLink()) throw new Error(`Unexpected source link: ${path}`);
          return !/(^|[\\/])(__pycache__|\.pytest_cache|\.DS_Store|.*\.py[co])$/.test(path);
        },
      });
    }
    for (const name of pending) {
      if (exists(name)) throw new Error(`Destination changed during installation: ${name}`);
      renameSync(join(stage, name), join(dest, name));
    }
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
  console.log(`Installed ${pending.length} directories. Kept ${names.length - pending.length} existing.`);
}

async function main() {
  const { values } = parseArgs({ options: {
    agent: { type: 'string', short: 'a' },
    dest: { type: 'string' },
    list: { type: 'boolean' },
    'dry-run': { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  } });
  if (values.help) {
    console.log('Usage: nature-skills [--list] [--agent <id> | --dest <skills-dir>] [--dry-run]');
    console.log('Copies missing skills only. Existing skills and links are preserved.');
  }
  if (values.list || values.help) return showTargets();
  const dest = await choose(values);
  if (dest) install(dest, values['dry-run']);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
