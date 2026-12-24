# Layered CSS with a public token contract

Forma's styles live in three files, `tokens.css`, `components.css` and `shell.css`. Each is loaded by its own `<link>` with `?v={{ pkgs_update_time }}` and wrapped in `@layer forma.reset, forma.tokens, forma.base, forma.components, forma.shell`.

**Public tokens** are named `--forma-{category}-{role}[-variant][-state]` and are an API for nido and for luci-apps. Primitives and component internals are private (`--_forma-*`). A compatibility block aliases Bootstrap's 29 public variable names (plus `--background-color`), because about 12 in-tree apps read them with light-only fallbacks.

CI compares the sorted list of public tokens with the recorded one (`tests/tokens.txt`). Removing a name is a major release, and happens only after an alias has covered it. Only web features that Baseline marks "widely available" are allowed. Nick decided this on 2026-12-21.

## Considered Options

- **One unlayered `forma.css`.** About 10% smaller and one request, but nido could only override the shell, never omit it. Rejected.
- **Unprefixed or primitive-only tokens.** Rejected: no stable seam for nido, and collisions with apps' own variables.

## Consequences

- Unlayered app CSS beats Forma's layered rules whatever their specificity. Nick accepted this risk. Test routers have real apps to catch it.
- Forma avoids `!important` except for reduced-motion and forced-colors.
- `data-darkmode` is always `"true"` or `"false"`, because some apps treat a missing value as "follow the OS".
- Banned until widely available: `@property` (2027-01-09), relative colour syntax, `@scope`, style queries, `popover`, anchor positioning, view transitions (used only as a harmless enhancement) and `accent-color`.

Sources: [D2](../research/2026-12-21-d2-css-architecture.md).
