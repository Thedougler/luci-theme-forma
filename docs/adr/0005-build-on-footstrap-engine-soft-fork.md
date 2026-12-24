# Build Forma on a soft fork of Footstrap's engine

None of the ten existing LuCI themes surveyed meets Forma's goal ([D1](../research/2026-12-21-d1-adopt-or-build.md)). They include Bootstrap, Material, OpenWrt 2020, Footstrap, Argon, Aurora and Kucat. Footstrap comes closest to a UniFi feel: an SPA shell, a mobile drawer, search, about 3× faster page paint than Bootstrap, and an active, documented, Apache-2.0 upstream.

Forma vendors Footstrap's **engine** (`fs-router`, `fs-menutree`, `fs-sheets` from v0.14.23) with a rename script to `forma-*`, and merges each upstream tag. The rename is required because in-tree Footstrap has the same resource file names. Forma writes its own:

- shell, with its rail;
- navigation map;
- CSS design system;
- templates and login page.

Footstrap's settings app, preferences and axes, wallpaper, select and table rewrites (`fs-select`, `fs-fit`) and CSS build are left behind. Nick decided this on 2026-12-21.

## Considered Options

- **Derive the shell from Bootstrap and render LuCI's menu as-is.** This was the first recommendation, when compatibility ranked first. Dropped when interaction became #1: with full page loads, the shell can't stay in place while pages change.
- **Fork all of Footstrap and restyle it.** Rejected because most of it would have to be removed again. That covers a settings app (a non-goal), a build step, the design language and a 25 KB gzip stylesheet over budget.
- **Contribute upstream and become a variant of Footstrap.** Rejected: VizzleTF would control the navigation structure and the release pace.

## Consequences

- Each upstream release brings a merge, and the vendored files keep their Apache-2.0 attribution. If merges hurt after two upstream releases, switch to a hard fork. Bug fixes that Forma's tests find go back upstream.
- The engine's correctness on Forma's targets is **unproven**, because Nick skipped the tracer bullet. CI's SPA checks (ADR 0011) are the proof.

Sources: [D1](../research/2026-12-21-d1-adopt-or-build.md), [D3b](../research/2026-12-21-d3b-spa-shell.md), [Footstrap upstream notes](../research/2026-12-21-footstrap-upstream-and-openwrt-support.md).
