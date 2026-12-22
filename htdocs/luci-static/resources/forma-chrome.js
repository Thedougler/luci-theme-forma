'use strict';
'require baseclass';
'require ui';
'require forma-nav as nav';

/* Draws the shell: the rail, which is a drawer on a phone, and the tabs of the current page. LuCI's menu tree decides
 * what exists; the navigation map decides where it goes. */

let tree = null;
let destinations = [];

const icon = (id) => {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');

	/* Another package's map can name an icon the sprite lacks. */
	use.setAttribute('href', `#forma-icon-${document.getElementById(`forma-icon-${id}`) ? id : 'services'}`);
	svg.setAttribute('class', 'forma-icon');
	svg.setAttribute('aria-hidden', 'true');
	svg.append(use);

	return svg;
};

const link = (path, content, current) => E('a', {
	'href': L.url(path),
	'aria-current': current
}, content);

function renderRail() {
	const here = L.env.dispatchpath.join('/');

	document.getElementById('topmenu').replaceChildren(...destinations.map((destination) => {
		const pages = destination.groups.flatMap((group) => group.pages);
		const active = pages.some((page) => nav.holds(page, here));

		return E('li', { 'class': 'forma-destination', 'data-destination': destination.id }, [
			/* The page itself is what is current; the destination only contains it. */
			link(pages[0].path, [ icon(destination.icon), E('span', [ _(destination.title) ]) ], active ? 'true' : null),
			E('div', { 'class': 'forma-pages', 'hidden': active ? null : '' }, destination.groups.map((group) => E('section', [
				(group.pages.length > 1 && destination.groups.length > 1) ? E('h2', [ group.title ? _(group.title) : _('Other') ]) : '',
				E('ul', group.pages.map((page) => E('li', [
					link(page.path, [ _(page.title), page.category ? E('small', [ ` ${_(page.category)}` ]) : '' ], nav.holds(page, here) ? 'page' : null)
				])))
			])))
		]);
	}));
}

/* The levels below a page are its tabs. The walk uses the menu as it is: getChildren() follows an alias, and a page that is
 * an alias of its first tab, such as Firewall, would lose the others. */
function renderTabs() {
	const host = document.getElementById('tabmenu');
	const here = L.env.dispatchpath;
	const rows = [];
	let node = tree;

	for (let depth = 0; node && depth < here.length; depth++) {
		node = node.children?.[here[depth]];

		const tabs = (node && depth >= 2) ? ui.menu.getChildren(node) : [];

		if (tabs.length)
			rows.push(E('ul', { 'class': 'tabs' }, tabs.map((tab) => {
				const current = tab.name === here[depth + 1];

				return E('li', { 'class': `tabmenu-item-${tab.name}${current ? ' active' : ''}` }, [
					link([ ...here.slice(0, depth + 1), tab.name ].join('/'), [ _(tab.title) ], current ? 'page' : null)
				]);
			})));
	}

	host.replaceChildren(...rows);
	host.style.display = rows.length ? '' : 'none';
	host.querySelectorAll('.active').forEach((tab) => {
		tab.parentNode.scrollLeft = tab.offsetLeft - tab.parentNode.offsetLeft;
	});
}

/* On a phone the rail is a drawer over the page: while it is open, nothing behind it can be reached. */
function setDrawer(open) {
	const button = document.getElementById('forma-menu');

	document.body.classList.toggle('forma-drawer-open', open);
	document.getElementById('maincontent').inert = open;
	button.setAttribute('aria-expanded', String(open));

	if (open)
		(document.querySelector('#forma-rail [aria-current="page"]') ?? document.querySelector('#forma-rail a')).focus();
	else if (document.getElementById('forma-rail').contains(document.activeElement))
		button.focus();
}

function wireDrawer() {
	const isOpen = () => document.body.classList.contains('forma-drawer-open');

	document.getElementById('forma-menu').addEventListener('click', () => setDrawer(!isOpen()));
	document.getElementById('forma-scrim').addEventListener('click', () => setDrawer(false));
	document.getElementById('forma-rail').addEventListener('click', (ev) => {
		if (isOpen() && ev.target.closest('a'))
			setDrawer(false);
	});
	document.addEventListener('keydown', (ev) => {
		if (ev.key === 'Escape' && isOpen())
			setDrawer(false);
	});
	/* Rotating a tablet can bring the rail back while the drawer is open. */
	window.matchMedia('(width >= 64rem)').addEventListener('change', (query) => query.matches && isOpen() && setDrawer(false));
}

/* header.ut applies the choice before the page paints; this only shows and changes it. */
function wireAppearance() {
	const choices = document.querySelectorAll('#forma-appearance input');
	const show = () => choices.forEach((choice) => { choice.checked = (choice.value === window.formaAppearance.get()); });

	choices.forEach((choice) => choice.addEventListener('change', () => window.formaAppearance.set(choice.value)));
	document.addEventListener('forma-appearance', show);
	show();
}

function renderChrome() {
	renderRail();
	renderTabs();
}

return baseclass.extend({
	renderChrome,

	start(menu) {
		tree = menu;
		destinations = nav.build(menu, nav.map());
		wireDrawer();
		wireAppearance();
		renderChrome();
	}
});
