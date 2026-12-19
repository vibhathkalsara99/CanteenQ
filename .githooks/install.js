// IN3510 CanteenQ · turns on the commit-message check in .githooks/.
// Runs automatically on `npm install` in app/ (the "prepare" script). Provided code: do not change.
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
try {
  const top = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] })
    .toString()
    .trim();
  if (path.resolve(top) === root) {
    execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { cwd: root });
    console.log('Commit-message check is on (.githooks/commit-msg).');
  }
} catch {
  // Not a git repository, or git is not installed: nothing to do.
}
