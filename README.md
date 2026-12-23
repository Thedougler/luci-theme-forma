# luci-theme-forma

Forma is a modern theme for OpenWrt's LuCI web interface. It is a standard LuCI theme package that installs, upgrades and removes like any other.

> Status: in development, with no release yet. What it will be, and why, is in [docs/foundation.md](docs/foundation.md).

## Install

Download the package for your release from [Releases](https://github.com/Thedougler/luci-theme-forma/releases) and install it:

```sh
apk add --allow-untrusted luci-theme-forma-*.apk   # OpenWrt 25.12 and later
```

A fresh install selects Forma. On an upgrade, or to switch back to it, choose **Forma** under **System > System > Language and Style**. It follows your system's light or dark appearance until you choose one at the bottom of the menu; the choice is kept in your browser. Press Ctrl+K, or ⌘K on a Mac, to find any page by name. Removing the package switches LuCI back to Bootstrap.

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

`ci/router/build` starts a disposable OpenWrt router from an official `openwrt/rootfs` image with the package installed. `ci/test` then logs in, checks that every page in `tests/pages.json` loads and works with Forma, and saves it at 390, 820 and 1440 px, in light and dark:

```sh
mise run router:25.12   # or router:twin, router:snapshot
```

When a pull request changes the theme, its tests or the scripts they use, CI runs this on stock 25.12 and on a twin of the maintainer's GL.iNet Flint 2 (`ci/twin.env`). Both must pass, because Forma has to work on stock OpenWrt. A weekly run tests stock snapshot.

## Layout

| Path | What it is |
|---|---|
| `Makefile` | Package definition (luci.mk) |
| `htdocs/luci-static/forma/` | Styles and images |
| `htdocs/luci-static/resources/` | The shell's JavaScript |
| `root/usr/share/forma/nav.d/` | Which destination holds each LuCI page |
| `ucode/template/themes/forma/` | Page header and footer templates, with the shell |
| `root/etc/uci-defaults/` | Registers the theme on install |
| `ci/` | Package build, test routers, the vendored navigation engine, release |
| `mise.toml` | Pinned tools and every check; `mise run ci` runs the ones that need no Docker |
| `tests/` | Tests of every page, and the list of pages |

## License

Apache-2.0. The page templates derive from LuCI's Bootstrap theme, and the navigation engine is [Footstrap](https://github.com/VizzleTF/luci-theme-footstrap)'s, both Apache-2.0. The icons are [Lucide](https://lucide.dev)'s, ISC. The fonts are [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) Next and Mono, SIL Open Font License 1.1.
