#!/usr/bin/env node
/**
 * Adds the macOS app to an existing GitHub release.
 *
 *   npm run release:mac -- 0.6.5
 *
 * Run it after `npm run release -- <version>` and after the version bump is
 * committed and pushed (the Mac build is made from the pushed master branch).
 *
 * Steps: start the mac-build workflow on GitHub (a Mac machine) → wait for it →
 * download the .dmg and the updater .tar.gz → sign the .tar.gz here with the
 * updater key (the key never leaves this computer) → upload both, and add the
 * Mac entries to the release's latest.json so installed Mac apps update too.
 *
 * The app is not signed by Apple, so Mac users open it once via
 * System Settings → Privacy & Security → Open Anyway (see README).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const version = process.argv.slice(2).find((a) => !a.startsWith('--'));
const WORKFLOW = 'mac-build.yml';

function fail(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}
const step = (msg) => console.log(`\n▶ ${msg}`);
function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: opts.capture ? 'pipe' : 'inherit', encoding: 'utf8' });
  if (r.error) fail(`Could not run ${cmd}: ${r.error.message}`);
  if (r.status !== 0 && !opts.allowFail) fail(`${cmd} ${args.join(' ')} failed (exit ${r.status}).${opts.capture ? `\n${r.stderr}` : ''}`);
  return r;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- checks ---------- */

if (!version || !/^\d+\.\d+\.\d+$/.test(version)) fail('Give the released version, e.g. `npm run release:mac -- 0.6.5`.');
const conf = JSON.parse(readFileSync(join(ROOT, 'src-tauri', 'tauri.conf.json'), 'utf8'));
if (conf.version !== version) fail(`tauri.conf.json has version ${conf.version}, not ${version}.`);
const m = (conf.plugins?.updater?.endpoints?.[0] ?? '').match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/releases\//);
if (!m) fail('Could not read the GitHub repository from the updater endpoint in tauri.conf.json.');
const repo = `${m[1]}/${m[2]}`;
const tag = `v${version}`;

const keyPath = process.env.TAURI_SIGNING_PRIVATE_KEY_PATH ?? join(homedir(), '.tauri', 'code-odyssey-updater.key');
if (!existsSync(keyPath)) fail(`Updater private key not found at ${keyPath}.`);

const gh = ['gh', 'C:\\Program Files\\GitHub CLI\\gh.exe'].find((c) => {
  const r = spawnSync(c, ['--version'], { encoding: 'utf8' });
  return !r.error && r.status === 0;
});
if (!gh) fail('GitHub CLI not found. Install it and run `gh auth login`.');
if (run(gh, ['release', 'view', tag, '--repo', repo], { capture: true, allowFail: true }).status !== 0) fail(`Release ${tag} does not exist yet. Run \`npm run release -- ${version}\` first.`);

const local = run('git', ['rev-parse', 'HEAD'], { capture: true }).stdout.trim();
run('git', ['fetch', '-q', 'origin', 'master']);
const remote = run('git', ['rev-parse', 'origin/master'], { capture: true }).stdout.trim();
if (local !== remote) fail('This commit is not the pushed master. Commit and push first: the Mac build is made from GitHub\'s master branch.');

/* ---------- build on GitHub ---------- */

step(`Starting the Mac build on GitHub for ${version}`);
const latestRunId = () => {
  const out = run(gh, ['run', 'list', '--repo', repo, '--workflow', WORKFLOW, '--limit', '1', '--json', 'databaseId'], { capture: true }).stdout;
  return JSON.parse(out)[0]?.databaseId ?? null;
};
const before = latestRunId();
run(gh, ['workflow', 'run', WORKFLOW, '--repo', repo, '--ref', 'master', '-f', `version=${version}`]);
let runId = null;
for (let i = 0; i < 30 && (!runId || runId === before); i++) {
  await sleep(4000);
  runId = latestRunId();
}
if (!runId || runId === before) fail('The Mac build did not start. Check the Actions tab on GitHub.');
console.log(`  https://github.com/${repo}/actions/runs/${runId}`);

step('Waiting for the Mac build (about 10–20 minutes)');
const watched = run(gh, ['run', 'watch', String(runId), '--repo', repo, '--exit-status', '--interval', '30'], { allowFail: true });
if (watched.status !== 0) fail(`The Mac build failed. See https://github.com/${repo}/actions/runs/${runId}`);

/* ---------- download and sign ---------- */

step('Downloading and signing the update package');
const outDir = join(ROOT, 'release-out', version, 'mac');
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
run(gh, ['run', 'download', String(runId), '--repo', repo, '--name', `mac-${version}`, '--dir', outDir]);
const dmg = `CodeOdyssey_${version}_universal.dmg`;
const archive = `CodeOdyssey_${version}_universal.app.tar.gz`;
for (const f of [dmg, archive]) if (!existsSync(join(outDir, f))) fail(`${f} is missing from the build output (${readdirSync(outDir).join(', ')}).`);

run(process.execPath, [
  join(ROOT, 'node_modules', '@tauri-apps', 'cli', 'tauri.js'), 'signer', 'sign',
  '--private-key-path', keyPath,
  '--password', process.env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD ?? '',
  join(outDir, archive),
]);
const signature = readFileSync(join(outDir, `${archive}.sig`), 'utf8').trim();

/* ---------- update latest.json and upload ---------- */

step('Adding the Mac entries to latest.json');
const jsonDir = join(outDir, 'json');
mkdirSync(jsonDir, { recursive: true });
run(gh, ['release', 'download', tag, '--repo', repo, '--pattern', 'latest.json', '--dir', jsonDir, '--clobber']);
const manifestPath = join(jsonDir, 'latest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (manifest.version !== version) fail(`The release's latest.json is for ${manifest.version}, not ${version}.`);
const mac = { signature, url: `https://github.com/${repo}/releases/download/${tag}/${archive}` };
manifest.platforms = { ...manifest.platforms, 'darwin-aarch64': mac, 'darwin-x86_64': mac };
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');

step(`Uploading to the ${tag} release`);
run(gh, ['release', 'upload', tag, join(outDir, dmg), join(outDir, archive), manifestPath, '--repo', repo, '--clobber']);

const body = run(gh, ['release', 'view', tag, '--repo', repo, '--json', 'body', '--jq', '.body'], { capture: true }).stdout.trim();
if (!body.includes('macOS')) {
  const notes = join(outDir, 'notes.md');
  writeFileSync(notes, `${body}\n\n**macOS:** download \`${dmg}\`. The app is not signed by Apple, so the first time, open it via System Settings → Privacy & Security → Open Anyway. See the README for details.\n`);
  run(gh, ['release', 'edit', tag, '--repo', repo, '--notes-file', notes]);
}

console.log(`\n✓ Mac app added to ${tag}: https://github.com/${repo}/releases/tag/${tag}`);
