#!/usr/bin/env node
/**
 * Publishes a new Code Odyssey version that installed apps pick up by themselves.
 *
 *   npm run release -- 0.2.0              build, sign, upload to GitHub Releases
 *   npm run release -- 0.2.0 --dry-run    everything except the upload
 *
 * Needs:
 *   - release-notes/<version>.md   what changed, in plain words (shown in the app)
 *   - the updater private key      default: %USERPROFILE%\.tauri\code-odyssey-updater.key
 *                                  (or TAURI_SIGNING_PRIVATE_KEY / _PASSWORD env vars)
 *   - GitHub CLI, logged in        `gh auth login` (not needed for --dry-run)
 *
 * Steps: check inputs → set the version in all four places → run unit tests →
 * `tauri build` (signs the installer) → write latest.json → create the GitHub
 * release (marked "latest", which is what installed apps read).
 *
 * Commands are always run with argument arrays, never by joining strings into
 * a shell command.
 */
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const version = args.find((a) => !a.startsWith('--'));

function fail(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}
function step(msg) {
  console.log(`\n▶ ${msg}`);
}
function run(cmd, cmdArgs, opts = {}) {
  const r = spawnSync(cmd, cmdArgs, { cwd: ROOT, stdio: opts.capture ? 'pipe' : 'inherit', encoding: 'utf8', env: opts.env ?? process.env });
  if (r.error) fail(`Could not run ${cmd}: ${r.error.message}`);
  if (r.status !== 0 && !opts.allowFail) fail(`${cmd} ${cmdArgs.join(' ')} failed (exit ${r.status}).${opts.capture ? `\n${r.stderr}` : ''}`);
  return r;
}
const readJson = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const writeJson = (p, v) => writeFileSync(join(ROOT, p), JSON.stringify(v, null, 2) + '\n');

/* ---------- 1. check inputs ---------- */

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;
if (!version || !SEMVER.test(version)) fail('Give the new version, e.g. `npm run release -- 0.2.0`.');
const current = readJson('package.json').version;
const toNum = (v) => v.match(SEMVER).slice(1).map(Number);
const [a, b] = [toNum(version), toNum(current)];
const newer = a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
if (newer < 0) fail(`${version} is older than the current version ${current}. Installed apps only update to a higher version.`);

const notesPath = join(ROOT, 'release-notes', `${version}.md`);
if (!existsSync(notesPath)) fail(`Write the release notes first: release-notes/${version}.md (plain words; "- " lines become a list in the app).`);
const notes = readFileSync(notesPath, 'utf8').trim();
if (!notes) fail(`release-notes/${version}.md is empty.`);

const keyPath = process.env.TAURI_SIGNING_PRIVATE_KEY ?? join(homedir(), '.tauri', 'code-odyssey-updater.key');
if (!process.env.TAURI_SIGNING_PRIVATE_KEY && !existsSync(keyPath)) fail(`Updater private key not found at ${keyPath}. Without it, installed apps cannot accept the update.`);

const conf = readJson('src-tauri/tauri.conf.json');
const endpoint = conf.plugins?.updater?.endpoints?.[0] ?? '';
const m = endpoint.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/releases\/latest\/download\/latest\.json$/);
if (!m) fail(`tauri.conf.json plugins.updater.endpoints[0] is not a GitHub "latest release" URL: ${endpoint}`);
const repo = `${m[1]}/${m[2]}`;

function findGh() {
  for (const c of ['gh', 'C:\\Program Files\\GitHub CLI\\gh.exe']) {
    const r = spawnSync(c, ['--version'], { encoding: 'utf8' });
    if (!r.error && r.status === 0) return c;
  }
  return null;
}
const gh = dryRun ? null : findGh();
if (!dryRun) {
  if (!gh) fail('GitHub CLI not found. Install it (winget install GitHub.cli) and run `gh auth login`.');
  if (run(gh, ['auth', 'status'], { capture: true, allowFail: true }).status !== 0) fail('GitHub CLI is not logged in. Run `gh auth login` first.');
  const exists = run(gh, ['release', 'view', `v${version}`, '--repo', repo], { capture: true, allowFail: true });
  if (exists.status === 0) fail(`Release v${version} already exists on ${repo}. Use a higher version.`);
}

console.log(`Releasing Code Odyssey ${current} → ${version} to ${repo}${dryRun ? ' (dry run: no upload)' : ''}`);

/* ---------- 2. set the version everywhere ---------- */

step('Setting the version');
const pkg = readJson('package.json');
pkg.version = version;
writeJson('package.json', pkg);
const lock = readJson('package-lock.json');
lock.version = version;
if (lock.packages?.['']) lock.packages[''].version = version;
writeJson('package-lock.json', lock);
conf.version = version;
writeJson('src-tauri/tauri.conf.json', conf);
const cargoPath = join(ROOT, 'src-tauri', 'Cargo.toml');
const cargo = readFileSync(cargoPath, 'utf8');
const cargoNew = cargo.replace(/(\[package\][^[]*?\nversion = ")[^"]+(")/, `$1${version}$2`);
if (cargoNew === cargo && current !== version) fail('Could not find the [package] version in src-tauri/Cargo.toml.');
writeFileSync(cargoPath, cargoNew);

/* ---------- 3. tests ---------- */

step('Running unit and content tests');
run(process.execPath, [join(ROOT, 'node_modules', 'vitest', 'vitest.mjs'), 'run']);

step('Running the Java in the lessons');
run(process.execPath, [join(ROOT, 'scripts', 'check-java.mjs')]);

/* ---------- 4. build and sign ---------- */

step('Building and signing the desktop app (several minutes)');
const env = {
  ...process.env,
  TAURI_SIGNING_PRIVATE_KEY: keyPath,
  TAURI_SIGNING_PRIVATE_KEY_PASSWORD: process.env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD ?? '',
};
run(process.execPath, [join(ROOT, 'node_modules', '@tauri-apps', 'cli', 'tauri.js'), 'build'], { env });

const nsisDir = join(ROOT, 'src-tauri', 'target', 'release', 'bundle', 'nsis');
const setup = readdirSync(nsisDir).find((f) => f.endsWith(`_${version}_x64-setup.exe`));
if (!setup || !existsSync(join(nsisDir, `${setup}.sig`))) fail(`Signed installer for ${version} not found in ${nsisDir}.`);

/* ---------- 5. assemble the release ---------- */

step('Writing latest.json');
// GitHub turns spaces in file names into dots; use a name that stays the same.
const assetName = `CodeOdyssey_${version}_x64-setup.exe`;
const outDir = join(ROOT, 'release-out', version);
mkdirSync(outDir, { recursive: true });
copyFileSync(join(nsisDir, setup), join(outDir, assetName));
const signature = readFileSync(join(nsisDir, `${setup}.sig`), 'utf8').trim();
const manifest = {
  version,
  notes,
  pub_date: new Date().toISOString(),
  platforms: {
    'windows-x86_64': {
      signature,
      url: `https://github.com/${repo}/releases/download/v${version}/${assetName}`,
    },
  },
};
writeFileSync(join(outDir, 'latest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`  ${join(outDir, assetName)}\n  ${join(outDir, 'latest.json')}`);

if (dryRun) {
  console.log('\n✓ Dry run complete. Nothing was uploaded. The version files were updated; revert them if you do not release.');
  process.exit(0);
}

/* ---------- 6. publish ---------- */

step(`Publishing to github.com/${repo}`);
if (run(gh, ['repo', 'view', repo], { capture: true, allowFail: true }).status !== 0) {
  console.log(`  Creating public repository ${repo} `);
  run(gh, ['repo', 'create', repo, '--public', '--add-readme', '--description', 'Code Odyssey']);
}
run(gh, [
  'release', 'create', `v${version}`,
  join(outDir, assetName), join(outDir, 'latest.json'),
  '--repo', repo,
  '--title', `Code Odyssey ${version}`,
  '--notes-file', notesPath,
  '--latest',
]);

console.log(`\n✓ Released ${version}.`);
console.log(`  Installed apps will offer it on their next start (when online).`);
console.log(`  Download page for new users: https://github.com/${repo}/releases/latest`);
