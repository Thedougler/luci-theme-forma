# Private source, self-hosted CI, public mirror for releases

Forma is developed in a private repository. CI runs only on Nick's self-hosted runners (the `luci-theme-forma-docker` ARC scale set in homelab-ops). Releases and user-facing sources publish to a public mirror. These are hard constraints set by Nick on 2026-12-21.

A private source keeps fork pull requests off the self-hosted runners, and makes it safe for CI to hold a read credential for private homelab-ops (the twin's LuCI pin, the shared Renovate preset).

Distribution follows Argon's model: unsigned `.apk` packages on the mirror's GitHub Releases, plus a buildroot/source-feed path for firmware builders. Each release adds `SHA256SUMS`. Upstreaming into `openwrt/luci` is deferred.

## Considered Options

- **Public source repo with a fork guard on `pull_request`.** This is the interim measure until homelab-ops#2409 is merged. Rejected as the end state because a guard can be misconfigured, and the runners would have a homelab-ops credential.
- **A signed package feed, as Footstrap does (owfeed).** Deferred: a signed feed belongs to nido's distribution.
- **Upstream into openwrt/luci now.** Deferred: maintainers expect one theme in, one out ([D1](../research/2026-12-21-d1-adopt-or-build.md)). Revisit after a v1.0 has run green through one OpenWrt release cycle.

## Repo layout and export (Nick, 2026-12-21)

- **Repos**: this repo is renamed `Thedougler/luci-theme-forma-src` and made private. A new public `Thedougler/luci-theme-forma` is the mirror, so users get the canonical package-name URL, as with Argon. ARC's `githubConfigUrl` changes once, and nido's links to issues #2 to #4 move.
- **Export**: `git filter-repo` filters the history, under #2049's gitleaks and Rego policy. It syncs on tags and on each push to `main` that changes the package. Text such as `README.md` goes out with the next of them. The allowlist:
  - the package: `Makefile`, `htdocs/`, `ucode/`, `root/`;
  - `LICENSE` and `README.md`;
  - the docs: `docs/foundation.md`, `docs/adr/`, `docs/design/`, `docs/research/`, `GLOSSARY.md`.

  CI, tests, `scripts/` and `AGENTS.md` are private.
- **Issues** live on the mirror. Outside patches are applied privately with `git am` and come back out with the next sync.

## Consequences

- Nick accepted the risk of unsigned packages, as Argon has (2026-12-21).
- Nick accepted that CI and releases wait when the runners are down.
- The mirror's export allowlist and secret scanning are tracked in [homelab-ops#2409](https://github.com/Thedougler/homelab-ops/issues/2409).

Sources: the [Argon distribution notes](../research/2026-12-21-argon-distribution.md), [Q4](../research/2026-12-21-q4-public-mirror-export.md).
