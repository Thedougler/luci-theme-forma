# A package brings its own icons as SVG files

A package that adds a **destination** can supply its icon without changing a file of Forma's. In the package's `nav.d` file, a destination's `icon` is one of two things:

- the name of an icon in Forma's sprite, such as `"network"`;
- the URL path of an SVG file that the package installs, such as `"/luci-static/nido/icons/clients.svg"`.

```json
{
  "destinations": [
    { "id": "clients", "title": "Clients", "icon": "/luci-static/nido/icons/clients.svg", "order": 12 }
  ],
  "rules": [
    { "path": "admin/nido/clients", "to": "clients" }
  ]
}
```

The package installs that file as `/www/luci-static/nido/icons/clients.svg`. The path starts with `/`, ends in `.svg` and has only letters, digits, `.`, `_` and `-` between its slashes. It can't point to another host.

Only the file's shape is used. The rail draws it as a mask filled with the current text colour, at the size of Forma's icons. It follows light, dark, forced colours and the current destination's accent, and the file's own colours are ignored. An unchanged Lucide file works. Lucide's files have a stroke width of 2, and Forma draws its own icons at 1.75. To match them exactly, set `stroke-width="1.75"` in the file.

The Services icon shows when the file is missing, empty or not a valid SVG, and when `icon` is an unknown name or not a string.

This amends [ADR 0010](0010-navigation-map-nav-d.md), which had every rail icon in the inline sprite. Forma's own icons stay there. Decided on 2026-12-23.

## Considered Options

- **Insert the SVG's markup into the page.** Rejected, because a file could then run script or break the page.
- **Draw the file with `<img>`.** Rejected: an image can't take the rail's text colour, so `currentColor` in the file would be black in the dark appearance too.
- **Let a package add symbols to the sprite.** Rejected: the header template would have to read and trust markup from other packages, and a package could not use an unchanged icon file.

## Consequences

- Each package icon costs a request for its file. Forma's own icons still cost none.
- A file that is valid but draws nothing shows as an empty space, because the browser doesn't report an error for it.
