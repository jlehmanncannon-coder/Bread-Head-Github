import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

/** Repo root, for tests only. Rule modules themselves never touch the file system: they are handed data. */
export const REPO = resolve(__dirname, '../../..');

/** Load a JSON file from the repo's data/ folder, for example loadData('weapons/weapons.json'). */
export function loadData<T = any>(relPath: string): T {
  return JSON.parse(readFileSync(resolve(REPO, 'data', relPath), 'utf8')) as T;
}

export function dataExists(relPath: string): boolean {
  return existsSync(resolve(REPO, 'data', relPath));
}

/** Read any text file in the repo, for example a story mission script. */
export function readRepoFile(relPath: string): string {
  return readFileSync(resolve(REPO, relPath), 'utf8');
}
