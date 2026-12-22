# Atkinson Hyperlegible Next and Mono, bundled

Forma bundles Atkinson Hyperlegible Next for text and Atkinson Hyperlegible Mono for machine-owned values (MAC, IP, interface names, UCI paths, hex).

Router admins read identifiers all day. In D5's rendered samples, only Atkinson separates I, l and 1 and slashes 0 without a font feature, in both the sans and the mono. That serves accessibility, and it makes the type Forma's identity rather than another Inter default.

The google/fonts builds (OFL, no reserved font name) ship as committed Latin and Latin-Ext subsets. They add 45 KB to the package, and an English page downloads about 30 KB. Fonts load with `font-display: swap` and a deliberate system fallback. Nick decided this on 2026-12-21.

## Considered Options

- **A system font stack.** 0 bytes, but identifiers render differently on every OS and the type stops being the brand.
- **Inter + JetBrains Mono.** 61.6 KB, and Inter needs `ss02` to disambiguate.
- **Hanken, Host, Instrument, Funnel, Geist, Manrope.** None separates I/l/1 by default.
- **IBM Plex.** Its reserved font name would force a rename when subsetting.

## Consequences

- Under `luci-plugin-csp`'s strict preset (master only, off by default), web fonts are blocked. Text then falls back to Segoe UI, SF or Roboto, and identifiers stay in a system mono.
- The subsetting script is committed with its output and is not a package build step (ADR 0004).

Sources: [D5](../research/2026-12-21-d5-typography.md).
