'use strict';
'require baseclass';
'require ui';
'require forma-nav as nav';

/* Draws the shell: the rail, which becomes the navigation drawer below 1024 px, and the tabs of the current page. LuCI's menu
 * tree decides what exists; the navigation map decides where it goes. */

let tree = null;
let destinations = [];

const SVG = 'http://www.w3.org/2000/svg';

/* Icon files that failed to load, so that later renders of the rail don't ask for them again. */
const broken = new Set();

/* A destination's icon: a name from the sprite, or the path of an SVG file that another package installs (ADR 0012).
 * Whatever can't be drawn is the Services icon. */
const icon = (id) => {
	const svg = document.createElementNS(SVG, 'svg');
	const draw = (tag, attributes) => {
		const shape = document.createElementNS(SVG, tag);

		Object.entries(attributes).forEach(([ name, value ]) => shape.setAttribute(name, value));
		svg.replaceChildren(shape);
	};
	const symbol = (name) => draw('use', { href: `#forma-icon-${name}` });

	svg.setAttribute('class', 'forma-icon');
	svg.setAttribute('aria-hidden', 'true');

	if (typeof id === 'string' && /^(\/[\w.-]+)+\.svg$/.test(id) && !broken.has(id)) {
		const file = new Image();

		/* The file is only a mask over a square in the text colour, so its markup never enters the page. A mask that
		 * fails to load hides the square and raises no event; an image does.
		 * Context7: /mdn/content, "mask-image" */
		file.addEventListener('error', () => {
			broken.add(id);
			svg.style.maskImage = '';
			symbol('services');
		});
		file.src = id;
		svg.style.maskImage = `url("${id}")`;
		draw('rect', { width: '100%', height: '100%', fill: 'currentColor' });
	}
	else {
		symbol((typeof id === 'string' && document.getElementById(`forma-icon-${id}`)) ? id : 'services');
	}

	return svg;
};

const link = (path, content, current) => E('a', {
	'href': L.url(path),
	'aria-current': current
}, content);

const name = (page) => [ _(page.title), page.category ? E('small', [ ` ${_(page.category)}` ]) : '' ];

function renderRail() {
	const here = L.env.dispatchpath.join('/');

	document.getElementById('topmenu').replaceChildren(...destinations.map((destination) => {
		const pages = destination.groups.flatMap((group) => group.pages);
		const { own } = destination;
		const active = pages.some((page) => nav.holds(page, here));
		/* The destination's own page is the destination, so it isn't listed again below it. */
		const groups = destination.groups
			.map((group) => ({ title: group.title, pages: group.pages.filter((page) => page !== own) }))
			.filter((group) => group.pages.length);

		return E('li', { 'class': 'forma-destination', 'data-destination': destination.id }, [
			/* The page itself is what is current; a destination that only contains it is marked differently. */
			link((own ?? pages[0]).path, [ icon(destination.icon), E('span', [ _(destination.title) ]) ], active ? ((own && nav.holds(own, here)) ? 'page' : 'true') : null),
			groups.length ? E('div', { 'class': 'forma-pages', 'hidden': active ? null : '' }, groups.map((group) => E('section', [
				(group.pages.length > 1 && groups.length > 1) ? E('h2', [ group.title ? _(group.title) : _('Other') ]) : '',
				E('ul', group.pages.map((page) => E('li', [
					link(page.path, name(page), nav.holds(page, here) ? 'page' : null)
				])))
			]))) : ''
		]);
	}));
}

/* The header names the current page as the rail does, after the destination that holds it. A page the rail doesn't list has
 * only its title. */
function renderPlace() {
	const here = L.env.dispatchpath.join('/');
	const destination = destinations.find(({ groups }) => groups.some(({ pages }) => pages.some((page) => nav.holds(page, here))));
	const page = destination?.groups.flatMap((group) => group.pages).find((candidate) => nav.holds(candidate, here));

	document.getElementById('forma-place').replaceChildren(
		(page && page !== destination.own) ? E('span', [ _(destination.title) ]) : '',
		E('strong', !page ? [ document.getElementById('forma-title').textContent ] : (page === destination.own) ? [ _(destination.title) ] : name(page))
	);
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

/* The navigation drawer: the rail over the page. While it is open, the page behind it is inert. */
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
	/* Rotating a tablet can bring the rail back while the navigation drawer is open. */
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

/* Makes LuCI's dialogs modal for the keyboard too: the page behind one is inert, and closing it returns focus to where it
 * was. LuCI only covers the page. */
function wireDialogs() {
	const behind = document.querySelectorAll('.forma-skip, .forma-bar, #forma-rail, #maincontent');
	let opener = null;
	let open = false;

	document.addEventListener('focusin', (ev) => {
		if (!open && !ev.target.closest('#modal_overlay'))
			opener = ev.target;
	});

	new MutationObserver(() => {
		if (open === document.body.classList.contains('modal-overlay-active'))
			return;

		open = !open;
		behind.forEach((part) => { part.inert = open; });

		if (!open && document.activeElement === document.body && opener?.isConnected)
			opener.focus();
	}).observe(document.body, { attributes: true, attributeFilter: [ 'class' ] });
}

/* The ⌘K palette's code is fetched when it is first opened. LuCI may bring a palette of its own on the same keys; then Forma
 * offers none (https://github.com/openwrt/luci/pull/9284). */
function wireSearch() {
	if (ui.commandPalette)
		return;

	const open = () => {
		/* A dialog of LuCI's may hold unsaved edits. */
		if (document.body.classList.contains('modal-overlay-active'))
			return;

		setDrawer(false);
		L.require('forma-palette').then((palette) => palette.open(destinations, tree));
	};

	document.querySelectorAll('.forma-search').forEach((button) => {
		button.hidden = false;
		button.addEventListener('click', open);
	});
	document.querySelector('.forma-search kbd').textContent = /Mac|iP(hone|ad)/.test(navigator.platform) ? '⌘K' : 'Ctrl K';
	document.addEventListener('keydown', (ev) => {
		if (!ev.defaultPrevented && (ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && ev.key.toLowerCase() === 'k') {
			ev.preventDefault();
			open();
		}
	});
}

function renderChrome() {
	renderRail();
	renderPlace();
	renderTabs();
}

return baseclass.extend({
	renderChrome,

	start(menu) {
		tree = menu;
		destinations = nav.build(menu, nav.map());
		wireDrawer();
		wireDialogs();
		wireAppearance();
		wireSearch();
		renderChrome();
	}
});
