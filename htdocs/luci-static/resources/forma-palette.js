'use strict';
'require baseclass';
'require ui';
'require forma-nav as nav';

/* The ⌘K palette (ADR 0001), a command palette that only opens pages: it finds one by its name, its place or a keyword of
 * the navigation map. Loaded when it is first opened. */

let dialog, input, list, empty;
let entries = [];

const fold = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/* Every page of the rail, and the tabs below each. */
function index(destinations, tree) {
	const { rules = {} } = nav.map();
	const found = [];

	const add = (path, title, place) => found.push({
		path, title, place,
		name: fold(title),
		/* A keyword is found by its start: "ip" shouldn't find "description". */
		words: [ ...place, title, ...(Array.isArray(rules[path]?.keywords) ? rules[path].keywords : []) ].flatMap((text) => fold(String(text)).split(/[^\p{L}\p{N}]+/u))
	});
	const below = (node, path, place) => ui.menu.getChildren(node).forEach((child) => {
		const title = _(child.title);

		add(`${path}/${child.name}`, title, place);
		below(child, `${path}/${child.name}`, [ ...place, title ]);
	});

	destinations.forEach((destination) => destination.groups.forEach((group) => group.pages.forEach((page) => {
		const title = _(page.title);
		const place = [ _(destination.title), ...(page.category ? [ _(page.category) ] : []) ];

		add(page.path, title, (page === destination.own) ? [] : place);
		found.at(-1).page = true;
		below(page.path.split('/').reduce((node, name) => node?.children?.[name], tree) ?? {}, page.path, [ ...place, title ]);
	})));

	return found;
}

/* Every word typed must match. A page whose name starts with the query comes first, then names that contain it. */
function search(query) {
	const typed = fold(query).trim();
	const words = typed.split(/\s+/);

	if (!typed)
		return entries.filter((entry) => entry.page);

	const rank = ({ name }) => (name.startsWith(typed) ? 0 : name.includes(typed) ? 1 : words.some((word) => name.includes(word)) ? 2 : 3);

	return entries
		.filter((entry) => words.every((word) => entry.name.includes(word) || entry.words.some((known) => known.startsWith(word))))
		.sort((a, b) => rank(a) - rank(b));
}

function select(option) {
	list.querySelector('[aria-selected="true"]')?.setAttribute('aria-selected', 'false');
	option?.setAttribute('aria-selected', 'true');
	option?.scrollIntoView({ block: 'nearest' });

	if (option)
		input.setAttribute('aria-activedescendant', option.id);
	else
		input.removeAttribute('aria-activedescendant');
}

function show() {
	const results = search(input.value);

	/* Links, so a page can be opened in a new tab, and the engine sees an ordinary click. */
	list.replaceChildren(...results.map(({ path, title, place }, at) => E('a', {
		'role': 'option', 'id': `forma-palette-${at}`, 'href': L.url(path), 'tabindex': '-1', 'aria-selected': 'false'
	}, [ E('span', [ title ]), E('small', [ place.join(' › ') ]) ])));
	list.hidden = !results.length;
	empty.textContent = results.length ? '' : _('No entries available');
	select(list.firstElementChild);
}

function onKey(ev) {
	const options = [ ...list.children ];
	const at = options.findIndex((option) => option.getAttribute('aria-selected') === 'true');

	/* An input method is composing: the key is its own. */
	if (ev.isComposing || !options.length)
		return;

	if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')
		select(options.at((at + (ev.key === 'ArrowDown' ? 1 : -1)) % options.length));
	else if (ev.key === 'Enter')
		options[at].click();
	else
		return;

	ev.preventDefault();
}

function create() {
	input = E('input', {
		'type': 'text', 'role': 'combobox', 'aria-label': _('Search'), 'placeholder': _('Search'), 'aria-expanded': 'true',
		'aria-controls': 'forma-palette-list', 'aria-autocomplete': 'list', 'autocomplete': 'off', 'spellcheck': 'false',
		'autofocus': '', 'enterkeyhint': 'go'
	});
	list = E('div', { 'id': 'forma-palette-list', 'role': 'listbox', 'aria-label': _('Search') });
	empty = E('p', { 'role': 'status' });
	dialog = E('dialog', { 'id': 'forma-palette', 'data-forma-chrome': '', 'aria-label': _('Search') }, [ input, list, empty ]);

	input.addEventListener('input', show);
	input.addEventListener('keydown', onKey);
	/* Closed first, so focus is back in the page when the engine moves it. */
	list.addEventListener('click', (ev) => {
		if (ev.target.closest('a') && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey)
			dialog.close();
	});
	/* Only the backdrop is the dialog itself. */
	dialog.addEventListener('click', (ev) => ev.target === dialog && dialog.close());
	document.body.append(dialog);
}

return baseclass.extend({
	open(destinations, tree) {
		if (!dialog)
			create();

		if (dialog.open)
			return;

		entries = index(destinations, tree);
		input.value = '';
		dialog.showModal();
		show();
	}
});
