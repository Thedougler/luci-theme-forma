# No build step, Apache-2.0, and a size budget

Forma installs plain CSS, LuCI module-loader JS and ucode templates exactly as written. There is no preprocessor, bundler, framework or minifier. The Makefile sets `LUCI_MINIFY_CSS:=0`, `LUCI_MINIFY_JS:=0` and `LUCI_MINIFY_UT:=0`, because:

- csstidy drops modern CSS;
- jsmin mangles regex literals;
- the template bytecode of LuCI's `master` adds a `ucode>=` dependency that 25.12 can't meet (argon#715).

Budgets: installed CSS ≤ 20 KB gzip, and the whole theme ≤ 120 KB gzip. Of the 120 KB, the engine is about 20 KB, CSS up to 20 KB and fonts about 45 KB. Bytes are also reported raw, because uhttpd doesn't use gzip or `Cache-Control`. The licence is Apache-2.0. Vendored third-party assets must be compatible: OFL fonts, ISC icons, Apache-2.0 code. These are hard constraints (Nick, 2026-12-21).

## Considered Options

- **Footstrap's upstream pipeline** (concatenation, then lightningcss and uglify-js). Rejected: it adds a toolchain to maintain alone, and LuCI already serves separate files well over HTTP/1.1 keep-alive.
- **A 100 KB whole-theme budget.** Raised to 120 KB by Nick (2026-12-21) to fit the Footstrap engine alongside the bundled fonts.

## Consequences

- One-time asset preparation is allowed if both the script and its output are committed, as with font subsetting. The package build only copies files.
- CI enforces both budgets on the files the package installs.

Sources: [D2](../research/2026-12-21-d2-css-architecture.md), [D3](../research/2026-12-21-d3-shell-contract.md), [D5](../research/2026-12-21-d5-typography.md).
