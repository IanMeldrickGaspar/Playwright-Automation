# COMS Playwright Automation

End-to-end tests for the deployed **COMS (Canal Obstruction Maintenance System)** web application, written with [Playwright](https://playwright.dev) and the Page Object Model (POM).

## Modules under test

| Module | URL | Spec file | Roles covered |
|---|---|---|---|
| Flood Risk | `/FloodRisk` | `tests/floodrisk.spec.js` | Resident, Admin, LGU |
| Community Reports | `/Reports` | `tests/reports.spec.js` | Admin, LGU, Resident (access check) |

Login is not counted as a module. It is handled by the reusable `LoginPage.login()` helper, called from each spec's `beforeEach` hook (or at the start of a test).

## Project structure

```
playwright-automation/
├── pages/
│   ├── LoginPage.js            # Reusable login helper
│   ├── FloodRiskPage.js        # Locators and actions for Flood Risk
│   └── CommunityReportsPage.js # Locators and actions for Community Reports
├── tests/
│   ├── floodrisk.spec.js       # Flood Risk test suite
│   └── reports.spec.js         # Community Reports test suite
├── utils/
│   └── testData.js             # Test accounts loaded from .env
├── playwright.config.js        # baseURL, reporters, browsers
├── package.json
├── .env                        # Credentials (NOT committed)
└── README.md
```

Locators and page interactions live in `pages/`. Assertions live in `tests/`.

## Prerequisites

- [Node.js](https://nodejs.org) 18 or newer (check with `node -v`)
- Network access to the deployed application
- Test accounts for the User/Resident, Admin and LGU roles

## Setup

1. Open this folder in VS Code and open a terminal (**Terminal > New Terminal**).
2. Install dependencies and browsers:

   ```bash
   npm install
   npx playwright install
   ```

3. Create a `.env` file in the project root:

   ```dotenv
   BASE_URL=https://coms-mvc-production-2c1a.up.railway.app
   USER_EMAIL=<resident email>
   USER_PASSWORD=<resident password>
   ADMIN_USER=<admin email or username>
   ADMIN_PASSWORD=<admin password>
   LGU_USER=<lgu email or username>
   LGU_PASSWORD=<lgu password>
   ```

4. Make sure `.gitignore` contains `.env` so credentials are never committed.

`playwright.config.js` reads `BASE_URL` through `dotenv`:

```js
require('dotenv').config();
// ...
use: { baseURL: process.env.BASE_URL }
```

## Running the tests

```bash
# All tests, Chromium only
npx playwright test --project=chromium

# Watch the browser
npx playwright test --project=chromium --headed

# One spec file
npx playwright test tests/reports.spec.js

# One test by name
npx playwright test -g "Reset restores the full list"

# Interactive UI mode
npx playwright test --ui

# Step-through debugging
npx playwright test --debug

# All browsers (Chromium, Firefox, WebKit)
npx playwright test
```

## Viewing reports

```bash
npx playwright show-report
```

Screenshots and traces are kept for failed tests. Failure artifacts are written to `test-results/`, which is cleared at the start of each run.

## Test coverage

### Flood Risk (`floodrisk.spec.js`)

- Resident sees risk cards with a score and a level
- Resident can open Details and see the assessment and history table
- Resident does not see Re-assess controls
- Admin and LGU see Re-assess and Re-assess All
- Admin re-assess shows a success message and the new result on the details page

### Community Reports (`reports.spec.js`)

- Page loads with filters and report table (Admin)
- Report count in the summary matches the table rows
- Filter by status shows only that status
- Filter by report type shows only that type
- Reset restores the full list
- View button opens the selected report
- LGU can open the page
- Resident is blocked from `/Reports` (see Known defects)

## Conventions

- User-facing locators (`getByRole`, `getByLabel`, `getByText`, `getByPlaceholder`) instead of XPath or generated CSS selectors
- Web-first assertions (`toBeVisible`, `toHaveCount`, `toHaveURL`) that retry automatically
- No `page.waitForTimeout()`; Playwright's auto-waiting is used throughout
- Credentials come from `.env`, never from the test files

## Known defects

| Test | Issue |
|---|---|
| Community Reports - resident is blocked | A Resident can open `/Reports` directly by typing the URL and sees reports submitted by other users. The page should be restricted to Admin and LGU. The test is marked with `test.fail()` so the suite stays green while the defect exists. Remove that line once the defect is fixed. |

## Notes and limitations

- The tests run against a **live deployment**. Almost all of them are read-only. The one exception is **admin re-assess**, which adds a new assessment to the history (simulated sensor data). Avoid running it repeatedly without telling the team.
- Filter tests depend on the data that currently exists (for example, at least one Pending and one Flooding report). If the data changes, update those tests.
- Both Flood Risk cards share the name "Talamban-Kalubihan Canal", so tests act on the first card.
