import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const batch = args.find(arg => !arg.startsWith('--'));
const apply = args.includes('--apply');
if (!batch || args.some(arg => arg.startsWith('--') && arg !== '--apply')) {
  console.error('Usage: node scripts/handoff-merge.mjs <extracted-batch-directory> [--apply]');
  process.exit(1);
}
const batchPath = path.resolve(batch);
const exclusions = path.join(batchPath, 'skip-ids.json');
const skipped = new Set(fs.existsSync(exclusions) ? JSON.parse(fs.readFileSync(exclusions, 'utf8').replace(/^\uFEFF/, '')) : []);
const files = ['bushai-media', 'clips', 'community-posts'];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'bushai-handoff-'));
const merged = new Map();
try {
  fs.cpSync(path.join(root, 'data'), path.join(temp, 'data'), { recursive: true });
  for (const name of files) {
    const current = read(path.join(root, 'data', `${name}.json`));
    const delta = read(path.join(batchPath, `${name}.json`));
    if (current.schemaVersion !== 1 || delta.schemaVersion !== 1 || !Array.isArray(delta.records)) throw new Error(`${name}: invalid envelope`);
    const ids = new Set();
    let added = 0, updated = 0, excluded = 0;
    for (const incoming of delta.records) {
      if (!incoming.id || ids.has(incoming.id)) throw new Error(`${name}: duplicate or missing delta ID ${incoming.id}`);
      ids.add(incoming.id);
      if (name === 'community-posts' && skipped.has(incoming.id)) { excluded++; continue; }
      const existing = current.records.find(record => record.id === incoming.id);
      if (!existing) { current.records.push(incoming); added++; continue; }
      for (const [key, value] of Object.entries(incoming)) {
        if (['sources', 'snapshots', 'verifiedAt'].includes(key)) continue;
        // Playback details may be observed after a record was first added.
        if (['hasVideo', 'aspectRatio', 'durationSeconds'].includes(key) && existing[key] === undefined) { existing[key] = value; continue; }
        if (JSON.stringify(existing[key]) !== JSON.stringify(value)) throw new Error(`${name} ${incoming.id}: conflicting ${key}; review manually`);
      }
      for (const source of incoming.sources) {
        const old = existing.sources.find(item => item.url === source.url);
        if (!old) existing.sources.push(source);
        else if (source.checkedAt > old.checkedAt) old.checkedAt = source.checkedAt;
      }
      for (const snapshot of incoming.snapshots || []) {
        const old = existing.snapshots.find(item => item.sourceUrl === snapshot.sourceUrl && item.observedAt === snapshot.observedAt);
        if (!old) existing.snapshots.push(snapshot);
        else for (const [key, value] of Object.entries(snapshot)) {
          if (old[key] !== undefined && old[key] !== value) throw new Error(`${name} ${incoming.id}: conflicting snapshot ${key}`);
          old[key] = value;
        }
      }
      if (incoming.verifiedAt > existing.verifiedAt) existing.verifiedAt = incoming.verifiedAt;
      updated++;
    }
    const contents = `${JSON.stringify(current, null, 2)}\n`;
    fs.writeFileSync(path.join(temp, 'data', `${name}.json`), contents);
    merged.set(name, contents);
    console.log(`${name}: ${added} added, ${updated} matched, ${excluded} skipped`);
  }
  // The validator also confirms that creator profile images exist.
  fs.cpSync(path.join(root, 'public', 'creators'), path.join(temp, 'public', 'creators'), { recursive: true });
  // Run the normal validator with a temporary data directory and the project's schemas and dependencies.
  fs.cpSync(path.join(root, 'schemas'), path.join(temp, 'schemas'), { recursive: true });
  fs.cpSync(path.join(root, 'src', 'social-identity.js'), path.join(temp, 'social-identity.js'));
  const validator = fs.readFileSync(path.join(root, 'scripts', 'validate.mjs'), 'utf8')
    .replace("'../src/social-identity.js'", JSON.stringify(pathToFileURL(path.join(temp, 'social-identity.js')).href))
    .replace("'ajv/dist/2020.js'", JSON.stringify(pathToFileURL(path.join(root, 'node_modules/ajv/dist/2020.js')).href))
    .replace("'ajv-formats'", JSON.stringify(pathToFileURL(path.join(root, 'node_modules/ajv-formats/dist/index.js')).href));
  fs.writeFileSync(path.join(temp, 'validate.mjs'), validator);
  fs.writeFileSync(path.join(temp, 'package.json'), '{"type":"module"}');
  const validation = spawnSync(process.execPath, ['validate.mjs'], { cwd: temp, stdio: 'inherit' });
  if (validation.status !== 0) throw new Error('Merged data failed validation');
  if (apply) {
    for (const [name, contents] of merged) fs.writeFileSync(path.join(root, 'data', `${name}.json`), contents);
    console.log('Merged records written to live data files.');
  } else console.log('Dry run only; live data files unchanged.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
