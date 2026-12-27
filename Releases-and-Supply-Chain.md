---
title: "Verify a Wickra release — provenance, tags, dependencies"
description: "How to check a Wickra crate, wheel, NuGet package, jar or C archive before you use it, and how every library of the family chooses and audits dependencies."
---

# Releases and supply chain

This page holds for the indicator core and for the
[libraries built on it](Ecosystem). It says how to check a file before you use
it, how a dependency gets into a build and what happens when one turns out to be
vulnerable, and what the family does so that its code can be used safely. Where a
repository differs, it is named.

## Check a release {#verify}

### Build provenance

The release workflow signs a build provenance attestation for the files it
publishes. The [GitHub CLI](https://cli.github.com) checks a downloaded file
against it:

```bash
gh attestation verify <file> --repo wickra-lib/<repository>
```

For `wickra-darwin-core-0.2.3.crate` from the
[wickra-darwin release](https://github.com/wickra-lib/wickra-darwin/releases/tag/v0.2.3)
a good answer contains these lines:

```text
✓ Verification succeeded!

- Attestation #1
  - Build repo:..... wickra-lib/wickra-darwin
  - Build workflow:. .github/workflows/release.yml@refs/tags/v0.2.3
```

It proves that this exact file came out of that repository's release workflow, run
for that tag. A file nobody attested, or one changed after the build, ends in
`HTTP 404: Not Found` and exit code 1. In a script look at the exit code: the
success text appears in a terminal only.

| File | Attested |
|---|---|
| `.crate` | yes |
| Python wheels and source distribution | yes |
| NuGet package `.nupkg` | yes |
| Java `.jar`, also the one from Maven Central | yes |
| C ABI archive `*-c-<target>.tar.gz` | yes |
| npm packages | by npm itself, see below |
| command-line archives, `.node` files, `*.cdx.json` bills of materials | no; the synth and terminal archives are |

Three repositories publish something else as well or instead: wickra-zk attests
its guest program and image id, wickra-pico its `.uf2` firmware, and wickra-embed
has the crate and the C archives alone.

### npm packages

The npm packages are published with `npm publish --provenance`. In a project that
has them installed:

```bash
npm audit signatures
```

It reports how many packages have verified registry signatures and how many have
verified attestations. The package page on npmjs.com shows the same provenance,
with the commit and the workflow.

### The signed tag

Every release belongs to a tag `vX.Y.Z`, signed with the maintainer's SSH key.
GitHub lists the public signing keys of an account at
`https://api.github.com/users/<account>/ssh_signing_keys`; the maintainer's
account is `kingchenc`. To check a tag in a clone, put those keys into a file, one
line each, with a name in front:

```text
kingchenc ssh-ed25519 AAAA...
```

and point git at it:

```bash
git -c gpg.ssh.allowedSignersFile=allowed_signers tag -v v0.2.3
```

A good answer ends in `Good "git" signature for kingchenc with ED25519 key`. The
tag page on GitHub carries the *Verified* mark for the same signature.

## Dependencies

### How they are chosen

Each repository has a `deny.toml` that [cargo-deny](https://embarkstudios.github.io/cargo-deny/)
enforces for the Rust graph:

- **Licences.** The products allow MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC,
  Unicode-3.0 and Zlib, and all but wickra-backtest and wickra-exchange MPL-2.0. The
  core has a list of its own in
  [its `deny.toml`](https://github.com/wickra-lib/wickra/blob/main/deny.toml). Any
  other licence is an error.
- **Sources.** An unknown registry and an unknown git repository are errors, so a
  crate comes from crates.io. Where a git source is allowed at all, it is one of
  the `wickra-lib` organisation.
- **Versions.** A wildcard requirement and a yanked version are errors.

### How they are fetched

`Cargo.lock` is committed in every repository, and so is the npm lock file beside
a Node binding, which CI installs with `npm ci`. CI's Python tools come from
requirement files with hashes (`--require-hashes`); wickra-embed and wickra-pico
use none. Every GitHub Action is pinned to a full commit, not to a tag that can
move.

### How they are watched

- **Dependabot** looks for new versions once a month in every ecosystem a
  repository has: Cargo, GitHub Actions, and with the bindings npm, pip, NuGet, Go
  and Maven.
- **cargo-deny** and **OSV-Scanner** run on every pull request that is ready for
  review and on every push to `main`: the first reads the RustSec advisories, the
  second also the lock files and manifests of the other languages.
- **OpenSSF Scorecard** runs weekly.

### What happens on a finding

The check turns red and the change waits. Either the dependency is raised or
dropped, or the finding does not reach the code that ships. In that case it is
written into `deny.toml` and `osv-scanner.toml` with the reason, where everybody
can read it. The [remediation policy](https://github.com/wickra-lib/wickra/blob/main/SECURITY.md#remediation-policy-dependencies-and-code-scanning)
of the core says which severity has to be gone before a release.

## Why the software can be used safely

- **Memory safety.** The workspaces set `unsafe_code = "forbid"`. The C ABI is the
  exception, because it reads pointers the caller hands over; the Node bindings
  relax the lint for the code napi-rs generates. The firmware crate of wickra-pico
  needs `unsafe` for the hardware.
- **A panic does not unwind into the calling language.** The C ABI of
  wickra-backtest, wickra-terminal and wickra-zk catches it at the boundary and
  returns an error. In the core and the other products a panic that reaches the C
  ABI ends the process.
- **Input is parsed before it is used.** A malformed command or spec comes back as
  an error. The parsers and the code behind them have fuzz targets, which
  `cargo-fuzz` runs with AddressSanitizer for 30 seconds or more each in CI.
- **Static analysis.** Clippy runs with `clippy::pedantic` and warnings as errors,
  CodeQL reads the code, and zizmor and actionlint read the workflows.
- **Least privilege.** The CI token is read-only by default, and a job that needs
  more says so itself. A release starts only when the tagged commit has passed CI.

What an attacker could want from a product, where outside input enters it and what
is trusted stands in that repository's own `THREAT_MODEL.md`.

### What this does not cover

- An attestation says where a file was built, not that its code is free of faults.
- 30 seconds of fuzzing per target find a regression, not every fault.
- A parser bounds the shape of its input, not every amount of work a valid spec can
  ask for. Limit the time and memory of a run that takes specs from strangers.
- No independent security audit of the code is claimed here.
- A backtest or a signal is not a promise about the market.

## If the maintainer is gone

Who can go on with issues, changes and releases is written down in the core's
[governance document](https://github.com/wickra-lib/wickra/blob/main/GOVERNANCE.md#continuity-and-succession).

## See also

- [Report a vulnerability](https://wickra.org/security) — privately, never in a
  public issue.
- [Requirements](Requirements) — what each language needs to install a package.
- [Ecosystem](Ecosystem) — every repository this page speaks of.
