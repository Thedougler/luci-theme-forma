# Targets follow OpenWrt's supported releases, plus the Flint 2 twin

Forma supports a rolling set of targets:

- every OpenWrt stable series that OpenWrt still supports;
- snapshot, the builds of OpenWrt's `main` branch;
- a **Flint 2 twin**, an official rootfs overlaid with the LuCI commit that homelab-ops pins for Nick's GL.iNet Flint 2 (`FEED_luci` in homelab-ops' `firmware/pin.env`).

OpenWrt changed its policy on 2026-12-08 to support only one stable series at a time, and 24.10 reached end of life in September 2026. So today the targets are 25.12, snapshot and the twin, and Forma's packages are `.apk` only. The next major (expected February 2027) joins when it is released, and 25.12 leaves when OpenWrt stops supporting it. The rule is a hard constraint (Nick, 2026-12-21). Forma must never depend on a fork of OpenWrt or LuCI, and the twin is only a test target.

## Considered Options

- **A fixed list (25.12, 24.10, snapshot).** Rejected: it keeps EOL releases alive in CI.
- **Keep 24.10 as a non-blocking canary until 24.10.9.** Rejected by Nick (2026-12-21): it is EOL and would cost an `.ipk` path.

## Consequences

- CI reads the twin's LuCI pin from homelab-ops directly instead of a copied `scripts/twin.env`.
- Upstream Footstrap still supports 24.10.3+. Code vendored from it may have 24.10 paths that Forma doesn't test.

Sources: [OpenWrt's change of security policy](https://lists.openwrt.org/pipermail/openwrt-announce/2026-December/000091.html), 2026-12-08, read 2026-12-21. [notes](../research/2026-12-21-footstrap-upstream-and-openwrt-support.md).
