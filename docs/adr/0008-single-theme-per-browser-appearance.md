# One theme entry, appearance chosen per browser

Forma registers one UCI theme, `Forma`. The shell's light/dark/system switch saves each browser's choice in `localStorage`, and the default is system.

An inline script in `<head>` runs before the stylesheets, including on the login page. It resolves the appearance, then sets:

- Forma's styling hook `data-appearance`;
- the outbound contract `data-darkmode="true|false"` for apps;
- `<meta name="color-scheme">`.

Storage access is wrapped in try/catch. Nick decided this on 2026-12-21.

## Considered Options

- **Keep FormaLight and FormaDark as UCI router defaults, with the switch overriding them per browser.** This was the research recommendation. Nick chose one entry instead. There is no release yet, so dropping the variants costs only test-router state.
- **A switch that writes UCI.** Rejected because it changes the setting for every admin and shows up as a pending change. It also needs the `luci-mod-system-config` ACL.

## Consequences

- The `forma-dark`/`forma-light` symlinks and the FormaDark/FormaLight UCI entries go. uci-defaults removes stale entries and repoints `mediaurlbase` from `/luci-static/forma-*` to `/luci-static/forma`.
- Forma never styles off `data-darkmode`, because third-party apps such as OpenClash rewrite it.
- The DSL graph reads `data-darkmode` once, so it needs a reload when the appearance changes while it is open.

Sources: [D4](../research/2026-12-21-d4-appearance.md).
