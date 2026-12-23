# luci-theme-forma

Forma is a modern theme for OpenWrt's LuCI web interface. It is a standard LuCI theme package that installs, upgrades and removes like any other.

> Status: in development, with no release yet. The decisions behind it are in [docs/adr/](docs/adr/).

## Install

Download the package for your release from [Releases](https://github.com/Thedougler/luci-theme-forma/releases) and install it:

```sh
apk add --allow-untrusted luci-theme-forma-*.apk   # OpenWrt 25.12 and later
```

A fresh install selects Forma. On an upgrade, or to switch back to it, choose **Forma** under **System > System > Language and Style**. Forma follows your system's light or dark appearance until you choose one at the bottom of the rail, the column that lists the pages; the choice is kept in your browser. On a phone or tablet, the menu button in the header opens the rail as a drawer. Press Ctrl+K, or ⌘K on a Mac, to find any page by name. Removing the package switches LuCI back to Bootstrap.

## Build

Forma builds like any LuCI package. Clone this repository into an OpenWrt buildroot or SDK that has the luci feed installed, then run there:

```sh
cp -r luci-theme-forma package/
make package/luci-theme-forma/compile
```

## Layout

| Path | What it is |
|---|---|
| `Makefile` | Package definition (luci.mk) |
| `htdocs/luci-static/forma/` | Styles, fonts and images |
| `htdocs/luci-static/resources/` | JavaScript of the shell, the navigation map and the ⌘K palette, and the vendored engine that swaps pages without a full reload |
| `root/usr/share/forma/nav.d/` | The navigation map: which destination on the rail holds each LuCI page |
| `ucode/template/themes/forma/` | Templates of the shell and the login page |
| `root/etc/uci-defaults/` | Registers the theme on install |
| `docs/adr/` | The architecture decisions, and why each was made |

## License

Apache-2.0. The page templates derive from LuCI's Bootstrap theme, and the engine is [Footstrap](https://github.com/VizzleTF/luci-theme-footstrap)'s, both Apache-2.0. The icons are [Lucide](https://lucide.dev)'s, ISC. The fonts are [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) Next and Mono, SIL Open Font License 1.1.
