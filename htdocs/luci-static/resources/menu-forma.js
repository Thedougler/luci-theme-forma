'use strict';
'require baseclass';
'require ui';
'require forma-chrome as chrome';
'require forma-menutree as tree';
'require forma-router as router';
'require forma-sheets as sheets';

/* footer.ut loads this on every page of a session: it fetches LuCI's menu once, starts the shell and hands navigation to
 * the engine, which makes each a soft navigation and falls back to a full page load whenever it can't match one (ADR 0006). */

/* What the pages under Status > Overview call as globals. LuCI's template admin_status/index.ut defines them, so they are
 * missing when Overview is reached by a soft navigation. Copied from there: Copyright 2008-2022 Jo-Philipp Wich, Apache License 2.0. */
const overviewHelpers = {
	progressbar(query, value, max, byte) {
		const bar = document.querySelector(query);
		const now = parseInt(value) || 0;
		const most = parseInt(max) || 100;
		const show = (number) => (byte ? String.format('%1024.2mB', number) : number);
		const percent = Math.floor((100 / most) * now);

		if (bar) {
			bar.firstElementChild.style.width = `${percent}%`;
			bar.setAttribute('title', '%s / %s (%d%%)'.format(show(value), show(max), percent));
		}
	},

	renderBox(title, active, childs, ...items) {
		return E('div', { 'class': 'ifacebox' }, [
			E('div', { 'class': `ifacebox-head center ${active ? 'active' : ''}` }, [ E('strong', [ title ]) ]),
			E('div', { 'class': 'ifacebox-body left' }, [ ui.itemlist(E('span'), items), ...(childs ?? []) ])
		]);
	},

	renderBadge(icon, title, ...items) {
		return E('span', { 'class': 'ifacebadge' }, [
			E('img', { 'src': icon, 'title': title || '' }),
			ui.itemlist(E('span'), items)
		]);
	}
};

return baseclass.extend({
	__init__() {
		Object.entries(overviewHelpers).forEach(([ name, helper ]) => (window[name] ??= helper));

		/* Before the menu arrives: an app's stylesheet that reaches the shell is already painting. */
		sheets.watchViewSheets();

		ui.menu.load().then((menu) => {
			tree.setTree(menu);
			router.seed();
			chrome.start(menu);
			router.wire();
		});
	}
});
