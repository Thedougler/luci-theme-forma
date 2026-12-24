# Navigation map: six destinations from drop-in JSON

Amended by [ADR 0012](0012-a-package-brings-its-own-icons.md): a package can bring its own icons.

The **destinations** on the rail are Overview, Network, Wireless, Security, Services and System. VPN is a group inside Network.

Pages are assigned by drop-in JSON files in `/usr/share/forma/nav.d/`. Forma provides `10-luci.json`. A rule is an exact LuCI path, and child pages inherit the destination of their longest matching prefix. Services is the catch-all for any path the map does not know, which keeps every page and app in the menu. `ui.menu`'s ACL filtering still hides what the user may not see.

`header.ut` reads the files in filename order and inlines the merged map. It parses each file in try/catch, because LuCI silently falls back to another theme when the header throws. nido adds its own file (such as `50-nido.json`, with Dashboard, Devices and Clients) and edits nothing of Forma's. Rail icons are vendored Lucide (ISC) as one inline sprite. Nick decided this on 2026-12-21.

## Considered Options

- **UniFi's own names now** (Dashboard, Devices, Clients, Settings). Rejected, because Devices and Clients would be empty until nido is released.
- **One static JSON fetched by the menu JS.** Simpler, but nido would have to patch Forma's file, and the rail would wait on a second request.
- **Hints on LuCI `menu.d` nodes.** Impossible: the dispatcher drops unknown keys.

## Consequences

- When LuCI adds or moves a page, it falls to the catch-all instead of vanishing. CI asserts that every titled page appears under exactly one destination.
- Forma owns three new msgids (`Security`, `Other`, `DHCP & DNS`). The rest already exist in luci-base.
- Reading files from the template is proven practice: in-tree Footstrap calls `require('fs')` from its header on 25.12 and LuCI's `master` ([Q1](../research/2026-12-21-q1-template-fs-import.md)). CI checks that a malformed file and an empty `nav.d` still render.
- UniFi 11 calls its landing page "Dashboard"; Forma keeps "Overview" until nido supplies a real one ([Q3](../research/2026-12-21-q3-unifi-navigation-naming.md), Nick, 2026-12-21).

Sources: [D7](../research/2026-12-21-d7-navigation-map.md).
