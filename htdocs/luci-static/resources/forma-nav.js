'use strict';
'require baseclass';
'require ui';

/* The navigation map applied to LuCI's menu (ADR 0010): which destination holds each page. No DOM.
 *
 * A page is what LuCI's menu shows below a category, or a category with nothing below it. The tabs below a page go
 * where the page goes. */

/* Where a page goes that no rule names. It exists even without any `nav.d` file, so no page is ever lost. */
const CATCH_ALL = 'services';
const LAST = 1000;

const own = (object, key) => (Object.hasOwn(object ?? {}, key) ? object[key] : undefined);

/* The rule for a path: its own, else that of the closest path above it. */
function ruleFor(map, path) {
	for (let at = path; at; at = at.slice(0, Math.max(at.lastIndexOf('/'), 0))) {
		const rule = own(map.rules, at);

		if (rule)
			return rule;
	}
}

/* Every page the user may see. ui.menu.getChildren() leaves out what they may not. */
function pagesIn(tree) {
	const pages = [];
	const add = (node, path, order, category) => pages.push({ path, order, category, title: node.title, name: node.name });

	ui.menu.getChildren(tree).forEach((mode) => {
		ui.menu.getChildren(mode).forEach((category, rank) => {
			const path = `${mode.name}/${category.name}`;
			const children = ui.menu.getChildren(category);

			/* The shell has its own way to log out. */
			if (path === 'admin/logout')
				return;

			if (!children.length)
				add(category, path, [ category.order ?? LAST, rank ]);

			children.forEach((page) => add(page, `${path}/${page.name}`, [ page.order ?? LAST, rank ], category.title));
		});
	});

	return pages;
}

/* The destinations in order, each with its pages in groups: [{ id, title, icon, own, groups: [{ id, title, pages }] }].
 * A destination without a page the user may see is left out, and so is an empty group.
 *
 * `own` is the page that the destination itself stands for: its only page, or the one with its title, such as Overview in
 * Overview. Pages that share a title keep LuCI's category as `category`, to tell them apart. When only one of them is
 * outside LuCI's Status, where settings are, it needs none: Firewall and Firewall Status. */
function build(tree, map) {
	const found = new Map();

	const destination = (id) => {
		if (!found.has(id)) {
			const known = own(map.destinations, id) ?? { title: 'Services' };
			const groups = Array.isArray(known.groups) ? known.groups : [];

			found.set(id, {
				id, title: known.title, icon: known.icon ?? CATCH_ALL, order: known.order ?? LAST,
				groups: [ ...groups, {} ].map((group) => ({ id: group.id, title: group.title, pages: [] }))
			});
		}

		return found.get(id);
	};

	pagesIn(tree).forEach((page) => {
		const rule = ruleFor(map, page.path);
		const known = rule && own(map.destinations, rule.to);
		const { groups } = destination(known ? rule.to : CATCH_ALL);
		const group = groups.find((candidate) => known && rule.group && candidate.id === rule.group) ?? groups.at(-1);

		if (rule?.path === page.path && rule.order != null)
			page.order = [ rule.order, 0 ];

		group.pages.push(page);
	});

	return [ ...found.values() ].map((entry) => {
		entry.groups = entry.groups.filter((group) => group.pages.length);

		const all = entry.groups.flatMap((group) => group.pages);

		Object.values(Object.groupBy(all, (page) => page.title)).forEach((namesakes) => {
			const settings = namesakes.filter((page) => !page.path.startsWith('admin/status/'));

			(settings.length === 1 ? settings : namesakes.length === 1 ? namesakes : []).forEach((page) => delete page.category);
		});
		entry.own = (all.length === 1) ? all[0] : all.find((page) => !page.category && _(page.title) === _(entry.title));
		entry.groups.forEach((group) => group.pages.sort((a, b) =>
			(a.order[0] - b.order[0]) || (a.order[1] - b.order[1]) || L.naturalCompare(a.name, b.name)));

		return entry;
	}).sort((a, b) => (a.order - b.order) || L.naturalCompare(a.id, b.id));
}

return baseclass.extend({
	build,

	/* What header.ut wrote into the page. */
	map() {
		try {
			return JSON.parse(document.getElementById('forma-nav').textContent);
		}
		catch (e) {
			console.error('forma: the navigation map is unreadable, so every page is under Services', e);
			return {};
		}
	},

	/* Is `path` this page, or something below it? */
	holds: (page, path) => path === page.path || path.startsWith(`${page.path}/`)
});
