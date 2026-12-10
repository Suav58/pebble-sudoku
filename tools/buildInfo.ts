// What the supervisory controls say about a build: version, the last
// commit, and whether there are changes since. Read when Vite starts.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function buildInfo(root: string) {
  const git = (cmd: string) => { try { return execSync(`git ${cmd}`, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
  return {
    version: JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).version as string,
    built: new Date().toISOString(),
    commit: git('rev-parse --short HEAD'),
    committed: git('log -1 --format=%cI'),
    uncommitted: git('status --porcelain') !== '',
  };
}
