# SPA shell that re-instantiates LuCI views, with full loads as the floor

Forma's shell persists across navigation. On a menu click, the vendored router re-instantiates the target LuCI `view` inside the existing document, using the `ui.menu` tree, instead of fetching and swapping HTML. Whenever it can't prove parity with a direct load, it declines and does a normal page load. That covers legacy `template`/`call` pages, app CSS that would leak, stray `<body>` nodes, an expired session and a flushed menu cache.

Every page renders the identical chrome on a direct load, so the fallback looks the same. Inside the shell, Forma keeps LuCI's contract:

- a single `#indicators`;
- `#view` inside `#maincontent`;
- `#tabmenu`;
- `cbi.js` before `luci.js`;
- `data-page`;
- an owned `sysauth.ut` that renders master's `auth_*` login-plugin fields.

## Considered Options

- **An iframe content area inside a persistent shell.** Rejected: `luci-plugin-csp`'s strict preset (`default-src 'none'`) refuses every frame, and `ui.awaitReconnect` navigates only the frame, which nests the shell inside itself.
- **Full page loads made app-like with cross-document view transitions.** This is the floor and the fallback, not the main path: it costs about 300 ms and a spinner per page, which fails interaction, ranked #1.
- **Fetch and swap `#maincontent`.** Rejected: LuCI views assume a fresh document.

## Consequences

- Page CSS keys off `:where(#view)[data-page]`, never `body[data-page]`, because two pages share `body` during a navigation.
- The ⌘K palette yields when openwrt/luci#9284 (a core palette) lands.
- Unproven until CI's persistence, parity, leak and decline checks run on 25.12, main and the twin.

Sources: [D3](../research/2026-12-21-d3-shell-contract.md), [D3b](../research/2026-12-21-d3b-spa-shell.md).
