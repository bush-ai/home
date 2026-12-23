import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sitePath } from './base.js';

// The URL changes only when the public file changes, so browsers can cache safely.
export function assetPath(path) {
  const digest = createHash('sha256').update(readFileSync(join(process.cwd(), 'public', path))).digest('hex').slice(0, 16);
  return `${sitePath(path)}?v=${digest}`;
}
