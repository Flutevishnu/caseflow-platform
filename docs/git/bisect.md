# bisect.log

# bad: [e55078e8754625631cbab19463787e32220828b1] docs: update notes (40)

# good: [c818b4eb5e46d3f677406037286d4731e869bc49] feat(sla): add SLA hours and breach check

git bisect start 'v1.1.0' 'v1.0.0'

# bad: [e48f885913fcc9e97b0ed9a918e5c28d9d3ca6e4] docs: update notes (20)

git bisect bad e48f885913fcc9e97b0ed9a918e5c28d9d3ca6e4

# good: [f0af5eedb46c2db4bde704308416071ac682f51c] docs: update notes (10)

git bisect good f0af5eedb46c2db4bde704308416071ac682f51c

# bad: [2121c2a004d29cef2edabe30e8aacbd1a42bbbd9] docs: update notes (15)

git bisect bad 2121c2a004d29cef2edabe30e8aacbd1a42bbbd9

# good: [98b223c6f5a0edf398b8e15bd2d1626417b7bb4d] docs: update notes (12)

git bisect good 98b223c6f5a0edf398b8e15bd2d1626417b7bb4d

# bad: [1368ebaa4d0832dea8831e9b071c21b9a576e5a3] refactor(sla): extract SLA table

git bisect bad 1368ebaa4d0832dea8831e9b071c21b9a576e5a3

# good: [38761f33f66bca4efa756c7f1c0218ca92f72c64] docs: update notes (13)

git bisect good 38761f33f66bca4efa756c7f1c0218ca92f72c64

# first bad commit: [1368ebaa4d0832dea8831e9b071c21b9a576e5a3] refactor(sla): extract SLA table

# git bisect run :

running 'node' 'test/check.js'
node:assert:152
  throw new AssertionError(obj);
  ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

12 !== 8

```
at Object.<anonymous> (C:\dev\innovationsLab\git-practice\bisect-hunt\test\check.js:5:8)
at Module._compile (node:internal/modules/cjs/loader:1830:14)
at Object..js (node:internal/modules/cjs/loader:1961:10)
at Module.load (node:internal/modules/cjs/loader:1553:32)
at Module._load (node:internal/modules/cjs/loader:1355:12)
at wrapModuleLoad (node:internal/modules/cjs/loader:255:19)
at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
at node:internal/main/run_main_module:33:47 {
```

  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: 12,
  expected: 8,
  operator: 'strictEqual',
  diff: 'simple'
}

Node.js v24.15.0
Bisecting: 9 revisions left to test after this (roughly 3 steps)
[f0af5eedb46c2db4bde704308416071ac682f51c] docs: update notes (10)
running 'node' 'test/check.js'
sla checks passed
Bisecting: 4 revisions left to test after this (roughly 2 steps)
[2121c2a004d29cef2edabe30e8aacbd1a42bbbd9] docs: update notes (15)
running 'node' 'test/check.js'
node:assert:152
  throw new AssertionError(obj);
  ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

12 !== 8

```
at Object.<anonymous> (C:\dev\innovationsLab\git-practice\bisect-hunt\test\check.js:5:8)
at Module._compile (node:internal/modules/cjs/loader:1830:14)
at Object..js (node:internal/modules/cjs/loader:1961:10)
at Module.load (node:internal/modules/cjs/loader:1553:32)
at Module._load (node:internal/modules/cjs/loader:1355:12)
at wrapModuleLoad (node:internal/modules/cjs/loader:255:19)
at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
at node:internal/main/run_main_module:33:47 {
```

  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: 12,
  expected: 8,
  operator: 'strictEqual',
  diff: 'simple'
}

Node.js v24.15.0
Bisecting: 2 revisions left to test after this (roughly 1 step)
[98b223c6f5a0edf398b8e15bd2d1626417b7bb4d] docs: update notes (12)
running 'node' 'test/check.js'
sla checks passed
Bisecting: 0 revisions left to test after this (roughly 1 step)
[1368ebaa4d0832dea8831e9b071c21b9a576e5a3] refactor(sla): extract SLA table
running 'node' 'test/check.js'
node:assert:152
  throw new AssertionError(obj);
  ^

AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

12 !== 8

```
at Object.<anonymous> (C:\dev\innovationsLab\git-practice\bisect-hunt\test\check.js:5:8)
at Module._compile (node:internal/modules/cjs/loader:1830:14)
at Object..js (node:internal/modules/cjs/loader:1961:10)
at Module.load (node:internal/modules/cjs/loader:1553:32)
at Module._load (node:internal/modules/cjs/loader:1355:12)
at wrapModuleLoad (node:internal/modules/cjs/loader:255:19)
at Module.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
at node:internal/main/run_main_module:33:47 {
```

  generatedMessage: true,
  code: 'ERR_ASSERTION',
  actual: 12,
  expected: 8,
  operator: 'strictEqual',
  diff: 'simple'
}

Node.js v24.15.0
Bisecting: 0 revisions left to test after this (roughly 0 steps)
[38761f33f66bca4efa756c7f1c0218ca92f72c64] docs: update notes (13)
running 'node' 'test/check.js'
sla checks passed
1368ebaa4d0832dea8831e9b071c21b9a576e5a3 is the first bad commit
commit 1368ebaa4d0832dea8831e9b071c21b9a576e5a3
Author: CaseFlow Team <team@innovationslab.ai>
Date:   Tue Sep 15 14:00:00 2026 +0530

```
refactor(sla): extract SLA table
```

 CHANGELOG.md     | 1 +
 src/sla-table.js | 1 +
 src/sla.js       | 2 +-
 3 files changed, 3 insertions(+), 1 deletion(-)
 create mode 100644 src/sla-table.js
bisect found first bad commit

## Root cause

`git bisect` found `1368eba refactor(sla): extract SLA table` as the first bad commit in 5 test runs out of 40 commits. The commit moved the SLA table from `src/sla.js` into `src/sla-table.js`, and changed a value while doing it:

```
- const SLA_HOURS = { urgent: 4, high: 8, medium: 24, low: 72 };
+ const SLA_HOURS = require('./sla-table.js');
```

```
+ module.exports = { urgent: 4, high: 6 * 8 / 6 * 1.5, medium: 24, low: 72 };
```

`6 * 8 / 6 * 1.5` is 12, not 8, so `slaHours('high')` returned 12 and `test/check.js` failed with `12 !== 8`.

## Why the commit message hid it

The message says `refactor`, and "extract SLA table" describes a move that should not change behaviour. A reviewer skims a refactor for moved code and does not recompute the values. The `high` value was rewritten as an expression, so the diff did not show an obvious change from 8.

## Finding it without bisect

`git log -S` lists the commits that added or removed an exact string:

```
$ git log -S"6 * 8" --oneline
1368eba refactor(sla): extract SLA table
```

`git blame` shows which commit last changed each line:

```
$ git blame -w -C src/sla-table.js
1368ebaa (CaseFlow Team 2026-09-15 14:00:00 +0530 1) module.exports = { urgent: 4, high: 6 * 8 / 6 * 1.5, medium: 24, low: 72 };
```
