# luci-theme-forma

Forma is a modern theme for OpenWrt's LuCI web interface. It is a standard LuCI theme package that installs, upgrades and removes like any other.

> Status: in development. The decisions behind it are in [docs/adr/](docs/adr/).

## Install

Forma needs OpenWrt 25.12 or later with LuCI. Connect to the router over SSH (`ssh root@***REMOVED***`) and run:

```sh
cd /tmp
url=https://github.com/Thedougler/luci-theme-forma/releases/latest/download
wget -O SHA256SUMS "$url/SHA256SUMS"
package=$(awk '{print $2}' SHA256SUMS)
wget -O "$package" "$url/$package"
sha256sum -c SHA256SUMS && apk add --allow-untrusted "./$package"
```

These commands download the package from the latest [release](https://github.com/Thedougler/luci-theme-forma/releases), compare it with its checksum and install it. The package isn't signed with a key your router trusts, so `apk` needs `--allow-untrusted`.

- **To upgrade**, run the same commands again. The router keeps the theme it uses.
- **To remove it**, run `apk del luci-theme-forma`. LuCI switches back to Bootstrap.

A fresh install selects Forma. To switch back to it later, choose **Forma** under **System > System > Language and Style**. Forma follows your system's light or dark appearance until you choose one at the bottom of the rail, the column that lists the pages. Your browser remembers the choice. On a phone or tablet, the menu button in the header opens the rail as a navigation drawer. Press Ctrl+K, or ⌘K on a Mac, to find any page by name.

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
| `htdocs/luci-static/resources/` | JavaScript of the shell, the navigation map and the ⌘K palette, and the vendored engine for soft navigation, which changes pages without a full page load |
| `root/usr/share/forma/nav.d/` | The navigation map: which destination on the rail contains each LuCI page |
| `ucode/template/themes/forma/` | Templates of the shell and the login page |
| `root/etc/uci-defaults/` | Registers the theme on install |
| `docs/adr/` | The architecture decisions, and why each was made |

## License

Apache-2.0. The page templates derive from LuCI's Bootstrap theme, and the engine is [Footstrap](https://github.com/VizzleTF/luci-theme-footstrap)'s, both Apache-2.0. The icons are [Lucide](https://lucide.dev)'s, ISC. The fonts are [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) Next and Mono, SIL Open Font License 1.1.
