# A layered Playwright Test suite on disposable routers

Forma is tested on disposable `openwrt/rootfs` routers (25.12, main and the Flint 2 twin), with Nick's apps installed. Tests use Playwright Test 1.66.1 in the pinned `mcr.microsoft.com/playwright` image, run with `--init --ipc=host`. The suite has these layers:

1. **Static**:
   - ESLint for JS (with LuCI's own rules), for CSS (Baseline "widely available") and for JSON;
   - the size gate;
   - the public-token snapshot.
2. **Render contract on every page**:
   - HTTP 200;
   - Forma's stylesheet in use;
   - spinner gone;
   - no Forma errors;
   - no horizontal overflow at 320 px.
3. **Visual regression** against committed per-router baselines. Volatile content is masked, and the clock and polling are stopped. Blocking on 25.12 and the twin. Advisory on main.
4. **Accessibility**:
   - axe at WCAG 2.2 AA, with zero tolerance inside Forma-owned regions and for contrast;
   - keyboard and focus checks;
   - a token-pair contrast matrix.
5. **Interactions**:
   - modals;
   - pending changes;
   - apply and rollback under a fake clock;
   - the appearance switch;
   - ⌘K;
   - SPA persistence, parity, leak and decline checks.
6. **Cross-engine**: a WebKit and Firefox smoke run.

Nick decided this on 2026-12-21.

## Considered Options

- **The current `screenshots.mjs` with a human eyeballing 216 images.** Rejected because it can't fail on a visual regression. It passed `admin/status/syslog`, which 404s on every target.
- **reg-cli diffing against the last green main artifact.** Rejected: baselines are invisible in review, and it adds a second diff engine.
- **Lost Pixel, BackstopJS.** Rejected, because Lost Pixel is archived, and BackstopJS has had no release since 2024-09.

## Consequences

- WireGuard is not tested: `luci-proto-wireguard` is left out of the test app set (Nick, 2026-12-21, [Q2](../research/2026-12-21-q2-wireguard-in-containers.md)). The VPN group in Network is covered only by whatever VPN pages the other apps bring.
- About 430 committed baselines. A label-triggered job refreshes them in the same image. Bumping Playwright or the twin is its own PR with a baseline refresh.
- uhttpd's request limits are raised in the test image.
- The twin overlay must run after extra apps are installed.

Sources: [D6](../research/2026-12-21-d6-test-strategy.md).
