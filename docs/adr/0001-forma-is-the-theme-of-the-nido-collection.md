# Forma is a standalone theme; nido supplies the UniFi-like views

Nick wants an open-source experience that leans UniFi rather than OpenWrt. It is split across two sets of OpenWrt packages that were developed separately and are now being brought together, Forma first.

**Forma** (`luci-theme-forma`) is a theme. It owns:

- navigation, chrome and look;
- an SPA shell and a slim icon rail;
- a curated **navigation map** that regroups LuCI's menu into UniFi-style **destinations**;
- UniFi-grade styling of every LuCI page.

**nido** (`Thedougler/nido`) is a collection of packages that includes Forma and adds everything that needs new data, pages or writes: the dashboard, devices, clients, topology, simplified settings and live stats.

Forma must stand alone on stock OpenWrt. Every LuCI page and installed app stays reachable, and pages, forms and APIs stay LuCI's.

## Considered Options

- **Forma carries the whole UniFi layer, theme plus pages.** Rejected: it makes Forma a large app package. A LuCI upgrade could then break pages Forma can't fix with styling, which is the failure that sends Nick back to Argon.
- **Forma stays a LuCI-shaped theme that renders LuCI's menu as-is, and nido carries all the UniFi parts.** This was the original split, and the old hard rule "keep LuCI's menu". Nick relaxed it on 2026-12-21: navigation and chrome are where the UniFi feel comes from, and they need no new data.

## Consequences

- Quality attributes, ranked: interaction, compatibility, maintainability, accessibility (WCAG 2.2 AA), performance, distinctiveness.
- Owned surfaces: the shell (header, icon rail, phone drawer, footer), the navigation map, the login page, the appearance switch and a ⌘K palette that only navigates. Nothing else.
- Not Forma's job: a config app, new pages or workflows, a framework or bundler, per-app CSS hacks, its own translation catalogue (beyond strings the owned surfaces add), and hiding LuCI's helper text.
- nido's `docs/direction.md` ("either useful without the other") predates this split. nido should update it when its shell work is planned.
- Decided by Nick, 2026-12-21. Sources: [issues #2–#4 digest](../research/2026-12-21-issues-2-4-digest.md).
