// IN3510 CanteenQ · copies your index number from app/student.json into README.md.
// Runs automatically before every commit (.githooks/pre-commit). Provided code: do not change.
// You type your index number in ONE place, app/student.json, and README.md follows it.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const LINE = /^([-*][ \t]+\*\*Index number:\*\*)[ \t]*.*$/m; // the "- **Index number:** ..." line

let typed = '';
try {
  typed = String(JSON.parse(fs.readFileSync(path.join(root, 'app', 'student.json'), 'utf8')).indexNumber ?? '');
} catch {
  // Missing or broken student.json: leave README.md alone.
}
const index = typed.trim().toUpperCase();

if (!/^\d{6}[A-Z]$/.test(index)) {
  console.warn('! app/student.json has no valid index number (e.g. 214001A), so README.md was not updated.');
  process.exit(0); // never block the commit for this
}

const readmePath = path.join(root, 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');
const updated = readme.replace(LINE, `$1 ${index}`);
if (updated !== readme) {
  fs.writeFileSync(readmePath, updated);
  execFileSync('git', ['add', 'README.md'], { cwd: root });
  console.log(`README.md: Index number set to ${index} from app/student.json.`);
}
