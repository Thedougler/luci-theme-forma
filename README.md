# luci-theme-forma

Forma is a modern theme for OpenWrt's LuCI web interface. It is a standard LuCI theme package that installs, upgrades and removes like any other.

> Status: Milestone 0. The package, its registration and the test harness work. Until the design system lands, Forma renders with Bootstrap's stylesheet. The plan and its decisions are in [docs/foundation.md](docs/foundation.md).

## Install

Download the package for your release from [Releases](https://github.com/Thedougler/luci-theme-forma/releases) and install it:

```sh
apk add --allow-untrusted luci-theme-forma-*.apk   # OpenWrt 25.12 and later
```

A fresh install selects Forma. Choose **Forma** (follows the system appearance), **FormaLight** or **FormaDark** under System > System > Language and Style. Removing the package switches LuCI back to Bootstrap.

## Build

Forma builds like any LuCI package. Inside an OpenWrt buildroot or SDK with the luci feed installed:

```sh
cp -r luci-theme-forma package/
make package/luci-theme-forma/compile
```

Or use the official SDK container (needs Docker):

```sh
ci/build-package   # dist/*.apk
```

## Test

`ci/router/build` starts a disposable OpenWrt router from an official `openwrt/rootfs` image with the package installed, and `tests/screenshots.mjs` logs in and screenshots every page in `tests/pages.json` at 390, 820 and 1440 px, in light and dark:

```sh
mise run router:25.12   # or router:twin, router:snapshot
```

When a pull request changes the theme, its tests or the scripts they use, CI runs this on stock 25.12 and on a twin of the maintainer's GL.iNet Flint 2 (`ci/twin.env`). Both must pass, because Forma has to work on stock OpenWrt. A weekly run tests stock snapshot.

## Layout

| Path | What it is |
|---|---|
| `Makefile` | Package definition (luci.mk) |
| `htdocs/luci-static/forma/` | Stylesheet and images; `forma-dark` and `forma-light` link to it |
| `htdocs/luci-static/resources/menu-forma.js` | Navigation |
| `ucode/template/themes/forma/` | Page header and footer templates |
| `root/etc/uci-defaults/` | Registers the theme on install |
| `ci/` | Package build, test routers, release |
| `mise.toml` | Pinned tools and every check; `mise run ci` runs the ones that need no Docker |
| `tests/` | Screenshot test and its page list |

## License

Apache-2.0. Parts of the templates and the menu script derive from LuCI's Bootstrap theme, also Apache-2.0.
