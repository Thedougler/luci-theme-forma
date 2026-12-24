# Each test runs on one router

CI took 14 minutes for a pull request, and up to 20 more to refresh the reference screenshots. Nearly all of it was repetition: 25.12 and the Flint 2 twin ran the same 261 tests, each opened every page six times, and three routers had their own screenshots of the same look. Nick wants a quarter of that time and no redundancy (2026-12-24). So a test runs on one router, once.

- **25.12** tests the look of every page and of the shell, and how forms and dialogs work. It alone has reference screenshots.
- **The twin** tests soft navigation to and from every page. It also runs the ⌘K palette's tests, those of staged changes, and the smoke test in Firefox and WebKit.
- **Both** open every page, each in a test of its own, and test the login page, because LuCI's versions differ there and a mistake locks people out.
- **Snapshot** runs every test weekly, without screenshots.
- A page is opened once and checked at two combinations: 1440 px in light and 390 px in dark. `ci:contrast` checks every pair of colour tokens in both appearances.
- The package is built only by `router:install`, when the way the package is built, registered or installed changes. The other tests copy the theme's files to the router, so a change to only those files builds no package.
- Playwright doesn't record traces. On three cores, recording took a quarter to a half of the tests' time. `scripts/test router --trace on` records one.

This amends [ADR 0011](0011-layered-playwright-test-suite.md), whose six layers stay.

## Consequences

- A fault that only one LuCI version has, outside what both routers test, shows up in the weekly snapshot run or not at all.
- The tests miss a fault that shows in just one other combination, such as dark on a desktop, light on a phone or a tablet's width.
- A page that breaks only in Firefox or WebKit is caught if it is one of the smoke test's three.
- A file that only the package manager rejects, such as one whose path another package owns, passes the pull request. The release finds it: `release.yml` runs every task, `router:install` included, before it publishes.
- `playwright.config.mjs` says which router runs which file. A new file runs on 25.12.
