# Git Internals

Inspected with `git cat-file` on the latest commit of `main`, `955f014`.

## Commit

```
$ git cat-file -t 955f014
commit

$ git cat-file -p 955f014
tree 5e23a1864a2168ad9bfb188fa6bd7a3553857231
parent b95204ad9a410dc6f728556adb8389073814fe35
parent 224caf6a737c18cc4780ab2d7473a0b50967860b
author vishnu vardhan <88186805+Flutevishnu@users.noreply.github.com> 1796136582 +0530
committer GitHub <noreply@github.com> 1796136582 +0530
gpgsig -----BEGIN PGP SIGNATURE-----
...
 -----END PGP SIGNATURE-----

Merge pull request #2 from Flutevishnu/feature/performance-and-security
```

A commit is a snapshot, not a diff. It points to one `tree` (the project root at that moment), to its `parent` commits, and holds the author, committer and message. This commit has two parents because it is a merge commit: the first is the previous `main`, the second is the tip of the feature branch. GitHub signed it (`gpgsig`).

## Tree

```
$ git cat-file -t 5e23a18
tree

$ git cat-file -p 5e23a18
100644 blob a547bf36d8d11a4f89c59c144f24795749086dd1    .gitignore
100644 blob 2d31cb6812c559c0ab8e67de3cfe5fc58ef78eb4    README.md
040000 tree 7c43b58fac359ff24ec31a0b83eeaa6ae8b7b38d    docs
100644 blob c9daac60f9e7bdf910c68e50fca4217f4409cb10    eslint.config.js
...
040000 tree 261a4ba0e8e09b93c54929b50573d80793487f47    src
...
```

A tree is one directory. Each line holds a mode (`100644` is a normal file, `040000` is a directory), an object type, a hash and a name. `docs`, `public` and `src` are subtrees, each with its own tree object. File names live in the tree, not in the files.

## Blob

```
$ git cat-file -t a547bf3
blob

$ git cat-file -s a547bf3
253

$ git cat-file -p a547bf3
# Logs
logs
*.log
...
```

A blob is the raw content of one file (`.gitignore`, 253 bytes) with no name and no metadata. Two files with identical content share one blob, because the hash is calculated from the content.

## Refs and HEAD

```
$ type .git/HEAD
ref: refs/heads/main

$ git rev-parse main
955f0144e98c284707c910c9bd8a64e3651d1346

$ git rev-parse origin/main
955f0144e98c284707c910c9bd8a64e3651d1346

$ git rev-parse --symbolic-full-name origin/main
refs/remotes/origin/main
```

A ref is a name that points to a commit hash. `main` is the ref `refs/heads/main`. `origin/main` is the ref `refs/remotes/origin/main`: it records where `main` was on the remote `origin` the last time we fetched or pushed. Here it matches local `main`, so both are at `955f014`. `HEAD` normally points to a branch ref, here `main`, so a new commit moves `main` forward. In a detached HEAD, `HEAD` holds a commit hash directly, so new commits are not on any branch and can be lost.

## Index

```
$ git ls-files --stage
100644 a547bf36d8d11a4f89c59c144f24795749086dd1 0	.gitignore
100644 2d31cb6812c559c0ab8e67de3cfe5fc58ef78eb4 0	README.md
100644 12920a31b422a762452690e3d8be63b0524fd069 0	docs/adr/0001-rendering-strategy.md
...
```

The index (staging area) lists the files, with their blob hashes, that go into the next commit. `git add` writes a blob and updates the index. `git commit` turns the index into a tree and creates a commit that points to it. The blob hashes for `.gitignore` and `README.md` match the tree above because nothing has changed since the commit.

## How they connect

`HEAD` → `refs/heads/main` → commit `955f014` → tree `5e23a18` → blobs and subtrees.

## Rebase

Practice repository `rebase-lab`, branch `feature/case-export`. Eight messy commits (`wip`, `fix`, `WIP tests`, `add header row`, `oops forgot test update`, `temp`, `remove temp file`, `docs`) were rewritten with `git rebase -i main`:

```
reword 29d2471 # wip
fixup  c471ca4 # fix
fixup  fccf06e # add header row
reword b6342b1 # WIP tests
fixup  54e5685 # oops forgot test update
drop   08418db # temp
drop   a7203b3 # remove temp file
reword c7bbfe1 # docs
```

`add header row` was moved up so it is squashed into the export commit and not the test commit. `temp` and `remove temp file` cancel each other out, so both were dropped. The result is three conventional commits, and `node src/export.test.js` still passes.

### Why `--force-with-lease`

A rebase creates new commits with new hashes, so a normal `git push` is rejected. To show why `--force-with-lease` is safer than `--force`:

1. In a second clone of `remote.git`, a teammate commit was pushed to `feature/case-export`.
2. In `rebase-lab`, the last commit was amended and pushed again:

```
$ git commit --amend --no-edit
$ git push --force-with-lease
To C:/dev/innovationsLab/git-practice/remote.git
 ! [rejected]        feature/case-export -> feature/case-export (stale info)
error: failed to push some refs to 'C:/dev/innovationsLab/git-practice/remote.git'
```

The push was rejected because `origin/feature/case-export` in `rebase-lab` still pointed at the old commit, while the remote had moved on with the teammate's commit. `--force-with-lease` only overwrites the remote branch if it is still where we last saw it. A plain `--force` would have deleted the teammate's commit without any warning.
