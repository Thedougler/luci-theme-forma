'use strict';
'require baseclass';
'require ui';
'require forma-chrome as chrome';

/* footer.ut loads this on every page of a session: it fetches LuCI's menu once and starts the shell. */
return baseclass.extend({
	__init__() {
		ui.menu.load().then((menu) => chrome.start(menu));
	}
});
