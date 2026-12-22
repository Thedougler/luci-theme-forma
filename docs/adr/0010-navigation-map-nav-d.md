# Navigation map: six destinations from drop-in JSON

The icon rail has six **destinations**: Overview, Network, Wireless, Security, Services, System. VPN is a group inside Network.

Pages are assigned by drop-in JSON files in `/usr/share/forma/nav.d/`. Forma ships `10-luci.json`. Rules are exact LuCI paths, and child pages inherit the destination of their longest matching prefix. Any path the map does not know lands in Services, the catch-all, so no page or app ever becomes unreachable. `ui.menu`'s ACL filtering still hides what the user may not see.

`header.ut` reads the files in filename order, parses each one in try/catch (a throwing header silently swaps the theme), and inlines the merged map. nido adds its own file (for example `50-nido.json`, with Dashboard, Devices and Clients) and edits nothing of Forma's. Rail icons are vendored Lucide (ISC) as one inline sprite. Nick decided this on 2026-12-21.

## Considered Options

- **UniFi's own names now** (Dashboard, Devices, Clients, Settings). Rejected: Devices and Clients would sit empty until nido ships.
- **One static JSON fetched by the menu JS.** Simpler, but nido would have to patch Forma's file, and the rail would wait on a second request.
- **Hints on LuCI `menu.d` nodes.** Impossible: the dispatcher drops unknown keys.

## Consequences

- When LuCI adds or moves a page, it falls to the catch-all instead of vanishing. CI asserts that every titled page appears under exactly one destination.
- Forma owns three new msgids (`Security`, `Other`, `DHCP & DNS`). The rest already exist in luci-base.
- Reading files from the template is proven practice: in-tree Footstrap calls `require('fs')` from its header on 25.12 and master ([Q1](../research/2026-12-21-q1-template-fs-import.md)). CI checks that a malformed file and an empty `nav.d` still render.
- UniFi 11 calls its landing page "Dashboard"; Forma keeps "Overview" until nido supplies a real one ([Q3](../research/2026-12-21-q3-unifi-navigation-naming.md), Nick, 2026-12-21).

Sources: [D7](../research/2026-12-21-d7-navigation-map.md).
