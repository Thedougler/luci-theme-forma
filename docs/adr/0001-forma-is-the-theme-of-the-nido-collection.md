# Forma is a standalone theme; nido supplies the UniFi-like pages

Nick wants an open-source experience that leans UniFi rather than OpenWrt. It is split across two sets of OpenWrt packages that were developed separately and are now being brought together, Forma first.

**Forma** (`luci-theme-forma`) is a theme. It owns:

- navigation and look;
- an SPA shell with a navigation rail;
- a curated **navigation map** that regroups LuCI's menu into UniFi-style **destinations**;
- UniFi-grade styling of every LuCI page.

**nido** (`Thedougler/nido`) is a collection of packages that includes Forma and adds everything that needs new data, pages or writes: the dashboard, devices, clients, topology, simplified settings and live stats.

Forma must work without nido on stock OpenWrt. The menu leads to all LuCI pages and installed apps, and pages, forms and APIs stay LuCI's.

## Considered Options

- **Forma has the whole UniFi layer, theme plus pages.** Rejected: it makes Forma a large app package. A LuCI upgrade could then break pages Forma can't fix with styling, which is the failure that sends Nick back to Argon.
- **Forma stays a plain LuCI theme that renders LuCI's menu as-is, and nido has all the UniFi parts.** This was the original split, and the old hard rule "keep LuCI's menu". Nick relaxed it on 2026-12-21: navigation and the shell are where the UniFi feel comes from, and they work with LuCI's existing data.

## Consequences

- Quality attributes, ranked: interaction, compatibility, maintainability, accessibility (WCAG 2.2 AA), performance, distinctiveness.
- Forma's own parts are the shell and the navigation map, along with the login page and the appearance switch. The shell is the header, rail, navigation drawer and footer. A ⌘K palette opens pages and does no more.
- Config apps, new pages and new workflows are not Forma's job. Neither are per-app CSS hacks, a framework or bundler, or hiding LuCI's descriptions of its forms and options. It has no translation catalogue beyond the strings its own parts add.
- nido's `docs/direction.md` ("either useful without the other") predates this split. nido updates it when its shell work is planned.
- Decided by Nick, 2026-12-21. Sources: [digest of issues #2 to #4](../research/2026-12-21-issues-2-4-digest.md).
