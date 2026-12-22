# luci-theme-forma: a LuCI theme package. It builds with the OpenWrt SDK or buildroot like any LuCI
# package: put this directory in a feed next to the luci feed and run
#   make package/luci-theme-forma/compile
# OpenWrt 25.12 and later produce an .apk.

include $(TOPDIR)/rules.mk

PKG_NAME:=luci-theme-forma
LUCI_NAME:=luci-theme-forma
PKG_VERSION:=0.0.1
PKG_RELEASE:=1
PKG_LICENSE:=Apache-2.0
PKG_LICENSE_FILES:=LICENSE

LUCI_TITLE:=Forma theme
LUCI_DESCRIPTION:=A modern, responsive LuCI theme with light, dark and system appearance.
LUCI_DEPENDS:=+luci-base
LUCI_PKGARCH:=all

# csstidy, LuCI's default CSS minifier, drops modern CSS such as :has() and color-mix(), so the
# stylesheet ships as written.
LUCI_MINIFY_CSS:=0

define Package/luci-theme-forma/postrm
#!/bin/sh
# The package manager runs this with "upgrade" during an upgrade: keep the theme selected then.
case "$$1" in *upgrade*) exit 0 ;; esac
[ -n "$${IPKG_INSTROOT}" ] || {
	uci -q delete luci.themes.Forma
	uci -q delete luci.themes.FormaDark
	uci -q delete luci.themes.FormaLight
	case "$$(uci -q get luci.main.mediaurlbase)" in
		/luci-static/forma*) uci set luci.main.mediaurlbase=/luci-static/bootstrap ;;
	esac
	uci commit luci
}
exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
