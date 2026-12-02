#!/usr/bin/env bash
# Day 11 — builds local Git practice repositories. Requires git and node.
#
#   bash make-git-practice.sh [target-dir]      (default: ./git-practice)
#
# Creates:
#   <target>/remote.git     bare repo acting as "origin" for the rebase exercise
#   <target>/rebase-lab     clone with a messy feature/case-export branch to clean up
#   <target>/bisect-hunt    40-commit history with one hidden regression
set -euo pipefail

TARGET="${1:-git-practice}"
if [ -e "$TARGET" ]; then
  echo "$TARGET already exists; remove it or pass another directory." >&2
  exit 1
fi
mkdir -p "$TARGET"
TARGET="$(cd "$TARGET" && pwd)"

commit() {
  git add -A
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"
}

# ---------------------------------------------------------------- rebase-lab
git init -q --bare -b main "$TARGET/remote.git"
git clone -q "$TARGET/remote.git" "$TARGET/rebase-lab" 2>/dev/null
cd "$TARGET/rebase-lab"
git config user.name "${GIT_PRACTICE_NAME:-Practice Engineer}"
git config user.email "${GIT_PRACTICE_EMAIL:-practice@innovationslab.ai}"
git switch -q -c main 2>/dev/null || git switch -q main

mkdir -p src
cat > src/cases.js <<'EOF'
export const cases = [
  { reference: 'CF-1001', title: 'Login fails', status: 'new' },
  { reference: 'CF-1002', title: 'Report is slow', status: 'in_progress' },
];
EOF
echo "# CaseFlow export lab" > README.md
echo '{ "name": "rebase-lab", "private": true, "type": "module" }' > package.json
commit "2026-10-01T09:00:00" "chore: initial project"
echo "export const formatReference = (r) => r.toUpperCase();" > src/format.js
commit "2026-10-01T09:30:00" "feat(cases): add reference formatter"
git push -q -u origin main

git switch -q -c feature/case-export
cat > src/export.js <<'EOF'
import { cases } from './cases.js';
export function toCsv() {
  return cases.map((c) => [c.reference, c.title, c.status].join(',')).join('\n')
}
EOF
commit "2026-10-02T10:00:00" "wip"
cat > src/export.js <<'EOF'
import { cases } from './cases.js';
export function toCsv() {
  return cases.map((c) => [c.reference, c.title, c.status].join(',')).join('\n');
}
EOF
commit "2026-10-02T10:05:00" "fix"
cat > src/export.test.js <<'EOF'
import { toCsv } from './export.js';
if (!toCsv().startsWith('CF-1001,')) throw new Error('csv broken');
EOF
commit "2026-10-02T10:20:00" "WIP tests"
cat > src/export.js <<'EOF'
import { cases } from './cases.js';
const HEADER = 'reference,title,status';
export function toCsv() {
  return [HEADER, ...cases.map((c) => [c.reference, c.title, c.status].join(','))].join('\n');
}
EOF
commit "2026-10-02T11:00:00" "add header row"
cat > src/export.test.js <<'EOF'
import { toCsv } from './export.js';
const lines = toCsv().split('\n');
if (lines[0] !== 'reference,title,status') throw new Error('missing header');
if (!lines[1].startsWith('CF-1001,')) throw new Error('csv broken');
EOF
commit "2026-10-02T11:10:00" "oops forgot test update"
echo "debug log" > debug.txt
commit "2026-10-02T11:15:00" "temp"
git rm -q debug.txt
commit "2026-10-02T11:16:00" "remove temp file"
echo "Export cases with \`toCsv()\`." >> README.md
commit "2026-10-02T11:30:00" "docs"
git push -q -u origin feature/case-export

# ---------------------------------------------------------------- bisect-hunt
mkdir -p "$TARGET/bisect-hunt"
cd "$TARGET/bisect-hunt"
git init -q -b main
git config user.name "CaseFlow Team"
git config user.email "team@innovationslab.ai"
mkdir -p src test

cat > src/sla.js <<'EOF'
const SLA_HOURS = { urgent: 4, high: 8, medium: 24, low: 72 };

function slaHours(priority) {
  const hours = SLA_HOURS[priority];
  if (hours === undefined) throw new Error(`unknown priority ${priority}`);
  return hours;
}

function isBreached(priority, openedAt, now) {
  return now - openedAt > slaHours(priority) * 3600 * 1000;
}

module.exports = { slaHours, isBreached };
EOF
cat > test/check.js <<'EOF'
const assert = require('node:assert');
const { slaHours, isBreached } = require('../src/sla.js');
const t0 = Date.UTC(2026, 0, 1);
assert.strictEqual(slaHours('urgent'), 4);
assert.strictEqual(slaHours('high'), 8);
assert.strictEqual(isBreached('high', t0, t0 + 9 * 3600 * 1000), true);
assert.strictEqual(isBreached('low', t0, t0 + 9 * 3600 * 1000), false);
console.log('sla checks passed');
EOF
echo "# SLA service" > README.md
echo "# Changelog" > CHANGELOG.md
commit "2026-09-01T09:00:00" "feat(sla): add SLA hours and breach check"
git tag v1.0.0

BAD=$(( (RANDOM % 23) + 12 ))
for i in $(seq 1 40); do
  day=$(printf "%02d" $(( (i % 28) + 1 )))
  when="2026-09-${day}T$(printf "%02d" $(( (i % 9) + 9 ))):00:00"
  if [ "$i" -eq "$BAD" ]; then
    cat > src/sla-table.js <<'EOF'
module.exports = { urgent: 4, high: 6 * 8 / 6 * 1.5, medium: 24, low: 72 };
EOF
    sed -i.bak "s/^const SLA_HOURS = .*/const SLA_HOURS = require('.\/sla-table.js');/" src/sla.js && rm src/sla.js.bak
    echo "- Extract SLA table into its own module" >> CHANGELOG.md
    commit "$when" "refactor(sla): extract SLA table"
  else
    echo "- Change $i: tidy formatting and docs" >> CHANGELOG.md
    printf "\nNote %s: SLA values are reviewed quarterly.\n" "$i" >> README.md
    commit "$when" "docs: update notes ($i)"
  fi
done
git tag v1.1.0

cat <<EOF

Created:
  $TARGET/rebase-lab    branch feature/case-export (origin: $TARGET/remote.git)
  $TARGET/bisect-hunt   good: v1.0.0, bad: v1.1.0, test: node test/check.js

Follow git-exercises.md from the Day 11 resources.
EOF