# SPA shell that re-instantiates LuCI views, with full page loads as the fallback

Forma's shell persists across navigation. A menu click is a soft navigation: the engine uses the `ui.menu` tree to re-instantiate the target LuCI `view` inside the existing document. HTML is never fetched and swapped. Whenever it can't prove parity with a direct load, it falls back to a full page load. That covers server-rendered pages (`template` and `call`), app CSS that would leak, stray `<body>` nodes, an expired session and a flushed menu cache.

A direct load renders the identical shell, which makes the fallback look the same. Inside the shell, Forma keeps LuCI's contract:

- exactly one `#indicators`;
- `#view` inside `#maincontent`;
- `#tabmenu`;
- `cbi.js` before `luci.js`;
- `data-page`;
- an owned `sysauth.ut` that renders the `auth_*` login-plugin fields of LuCI's `master`.

## Considered Options

- **An iframe content area inside a persistent shell.** Rejected: `luci-plugin-csp`'s strict preset (`default-src 'none'`) refuses every frame, and `ui.awaitReconnect` changes only the frame, which nests the shell inside itself.
- **Full page loads made app-like with cross-document view transitions.** This is the fallback, not the main path. Each page costs about 300 ms and a spinner, and interaction is ranked #1.
- **Fetch and swap `#maincontent`.** Rejected: LuCI views assume a fresh document.

## Consequences

- Page CSS keys off `:where(#view)[data-page]`, never `body[data-page]`, because two pages share `body` during a soft navigation.
- The ⌘K palette yields when openwrt/luci#9284 (LuCI's own palette) lands.
- Unproven until CI's persistence, parity, leak and fallback checks run on 25.12, snapshot and the twin.

Sources: [D3](../research/2026-12-21-d3-shell-contract.md), [D3b](../research/2026-12-21-d3b-spa-shell.md).
