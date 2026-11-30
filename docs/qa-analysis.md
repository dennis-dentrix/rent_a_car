# QA and Product Analysis

**Date:** 30 November 2026. **Scope:** the working tree on `staging`, including 42 uncommitted files (the new booking and My bookings screens).

## 1. How it was checked

- Ran lint, format, duplicate scan, and unit tests.
- Read the uncommitted changes and the code behind each finding.
- Walked the public pages in a browser at 375 x 812 and 1440 x 900. The web app was running locally against the staging API. Nothing was submitted.
- Read the hosted database's migration list, request logs, and security advisor (read only).
- **Not checked:** signed-in renter, company, and admin pages (code only), submitting a booking, `npm run test:db` (Docker answered 500, so the local database was down), dark theme, screen reader, a real phone, Lighthouse, and findings 5 and 6 of `ui-accessibility-review.md`.

Each finding says **Seen** (observed) or **Code** (read from the source, not reproduced).

## 2. Verdict

The base is sound, but the site is not ready to release. Three things shown to renters are wrong or cannot be done, and the booking funnel cannot be measured, so there is no way to tell whether a change brings more bookings.

**Keep:** prices and availability worked out on the server; a database rule against double booking; shared Zod schemas; security headers and `no-store` on private answers; API calls with a timeout that never throw; submit buttons that block a second click; a branded 404 page; no duplicated code.

## 3. Check results

| Check             | Result                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| Lint              | 0 errors, **34 warnings** (all `max-params`)                                                              |
| Format            | **Fails** on `.claude/settings.local.json`, a local file. This stops `npm run check` before the next steps |
| Duplicate scan    | Pass, 0 clones (run on its own)                                                                           |
| Unit tests        | Pass: 399 (API 71, web 269, shared 59), run on their own                                                  |
| Database and API  | Not run                                                                                                   |

## 4. Fix before release

| #  | Finding | Evidence | Fix | Where |
| -- | ------- | -------- | --- | ----- |
| R1 | **Past dates are offered as bookable.** `/cars?start=2020-01-01&end=2020-01-02` says "1 car available for your dates", with a total and "Book now". | Seen | Refuse or move a past start in one shared rule, used by the search and the API | `schemas/catalogue.js` (`checksStay`), `app/(site)/cars/page.js` |
| R2 | **The price and the dates disagree.** On the car page with those dates, the date field shows 30 November (1 day) while the price is still for the 2020 request (2 days, KES 7,000). The server refuses such a quote, so nothing is booked, but the screen is wrong. | Seen; refusal is Code | The same rule as R1, applied before the price is asked for | `lib/use-car-stay.js`, `components/CarBooking.js` |
| R3 | **The FAQ promises what the site cannot do:** "You can cancel from your account, and change your dates once". No renter screen cancels or changes a booking, although the API can. The ruling of 23 November also says this wording stays off until the owner supplies it. | Code | Remove the answer now; build cancel and change once the wording is ruled | `copy/home.js`, renter booking page |
| R4 | **The support phone number is a placeholder** (`+254700000000`) and the closing band on the home and service pages dials it. | Code | Set the real number, or hide the button until there is one | `packages/shared/src/brand.js`, `CtaBand.js` |

R1 and R2 are price and availability defects, which block release under the project rules.

## 5. High priority

| #   | Finding | Evidence | Fix |
| --- | ------- | -------- | --- |
| H1  | **A booking request can be made twice.** Each submit makes a new quote, a request holds no dates, and there is no idempotency key. If the web app's 5 second limit passes after the booking is saved, the renter sees a failure and tries again. | Code | An idempotency key from the form, enforced in the database function |
| H2  | **An upcoming booking can vanish.** My bookings asks for one page (20, newest made first) and offers no more. | Code | Fetch upcoming bookings by their own filter, and page the past ones |
| H3  | **The car list stops at 100** and filters in the browser, so car 101 never appears. | Code | Filter, sort, and page in the API |
| H4  | **The funnel cannot be measured.** Only `search_submitted`, `sticky_bar_cta_clicked`, and `class_viewed` are sent. `vehicle_viewed`, `booking_details_started`, and `booking_created` are missing, and the API sends no events. | Code | Send the events in `analytics-events.md`, starting with these three |
| H5  | **Failures are silent or dead ends.** The home page and My bookings drop the car list when the API fails. My bookings and one booking show an error with no way to retry. The booking page has no loading state of its own. | Code | Use `LoadError` with a retry; add `loading.js` |
| H6  | **API answers are not checked in the web app.** `lib/api.js` passes `data` on as received. | Code | A response schema per endpoint in the shared package, starting with price and booking |
| H7  | **No safety net around releases:** no CI workflow, no end-to-end test (Playwright is installed, unused), no Lighthouse run, no Sentry package. | Code | CI running `check` and `test:db`; one browser test of search to booking; Sentry |
| H8  | **Car pages are hard to find in search.** They are not in the sitemap and carry only `Organization` structured data. | Seen and code | Add them to `sitemap.js`; use the existing `productJsonLd` and breadcrumbs |

## 6. Database security advisor (hosted project)

All 50 local migrations are applied.

| Item | Action |
| ---- | ------ |
| Leaked-password protection is off | Switch it on in Supabase Auth |
| `public_vehicles` and `listed_class_prices` run with their owner's rights | Probably intended, for public listings. Confirm the columns are safe and record why |
| Trigger and helper functions can be called without signing in | Revoke `execute` where no caller needs it |
| 4 functions have no fixed `search_path` | Set it in a migration |
| `rls_auto_enable` exists in the database but in no migration | Find its source; it may be a Supabase feature |

## 7. Local environment

The API started with `apps/api/.env.local` answers 500 on every public endpoint. That file has the **hosted** database address with the **local demo** keys, and the database answers 401. Put the hosted keys in that file, or point it at the local database. The web app was unaffected because it calls the staging API. This is the same symptom as section 8 of the 25 November review.

## 8. Your standards against the code

| Standard | State | Gap |
| -------- | ----- | --- |
| Strict typing | **Conflict** | The owner ruled JavaScript, no TypeScript. The equivalent is Zod at every boundary: met for input, not for API answers (H6) |
| UI separate from logic and data | Mostly met | The new `lib/` helpers are clean and tested |
| Small, reusable components | Met | Lint caps size; 34 functions take too many arguments |
| Four states on every view | Partly | H5 |
| Accessibility | Partly | No skip link; some targets under the project's 44 px |
| No duplicate submission | Partly | Buttons are covered; retries are not (H1) |
| Idempotency, rollback, confirmation | Partly | No idempotency key; renter cannot cancel (R3) |
| Zero warnings, tests of critical flows | Not met | Section 3, H7 |

## 9. Pages: more renters and more bookings

The three reading sources agree on a few things: give each screen one obvious action, show enough to trust before asking for commitment, ask only what is needed, let people undo, design for the phone, and judge the site by completed transactions.

| Order | Change | Why | Seen today |
| ----- | ------ | --- | ---------- |
| 1 | **Car page: show "Book now" clear of the tab bar on first view,** and put the total on the floating button that appears after scrolling past it | One obvious action | At 375 x 812 the button starts partly behind the tab bar |
| 2 | **Car page: company rules and how to cancel,** and ask companies to fill in empty car details (the page hides them) | Trust before commitment | The test car shows price, dates, company name, and three general promises |
| 3 | **Keep the trip in view at sign-in:** car, dates, total, and "Create account" as the main action when arriving from "Book now" | The step most likely to lose a new renter | A plain "Sign in" form; creating an account is a small link |
| 4 | **Let a visitor ask without an account** (the guest enquiry in the working rulings). This needs the owner's decision, because the newer booking plan asks for an account | Fewer steps | Booking and chat lead to sign-in |
| 5 | **Few or no results: offer to tell the renter when a car fits,** saving an enquiry with the dates and place | Turns an empty search into a lead | Staging has one car; the transfers page shows none |
| 6 | **Say the 2 day minimum where it applies** | No surprise in the price | A 1 day search says "1 day", then totals 2 days |
| 7 | **A page for each company:** cars, rules, places served | Familiar marketplace pattern | Only a name and "Approved company" |
| 8 | **Bigger phone targets and reading text** | Inclusive, mobile first | Chat, car type, and password buttons 40 px; clear date 34 px; 70% of text on `/cars` under 14 px |
| 9 | Brand in every page title; a skip link | Search and keyboard use | The sign-up title is "Create an account" |

**Measure it:** search to car page, car page to booking page, booking page to booking. These need H4 first. Supply matters most: no layout makes up for one listed car.

## 10. Suggested order

1. R1 to R4.
2. H4, so later changes can be measured.
3. H1, H2, H5.
4. Pages 1 to 3 and 6.
5. H7, then the rest.

## 11. Fixes made on 30 November (uncommitted)

Sections 3 to 9 describe the state before these changes.

**Checks:** `npm run check` passes with 0 clones and the same 34 lint warnings. `npm run test:db` passes. Five browser tests (`npm run test:e2e`) pass on the local stack, including search, sign-in, and booking. `.claude` was added to `.prettierignore`.

| Item | State | What changed |
| --- | --- | --- |
| R1, R2 | Fixed | The API refuses a past start in car search; the web app drops passed dates and asks again |
| R3 | Fixed | The cancel and date-change promises are replaced by "message the company". Cancelling in the app is still not built |
| R4 | Hidden | `supportPhone` is empty, so the call button and the phone line in emails are left out. Set the real number in `brand.js` |
| H1 | Fixed | One live booking or request per renter, car, and times (unique index). A repeat is given the first booking |
| H2 | Fixed | Upcoming bookings have their own list; past ones page |
| H3 | Fixed | The API filters, sorts, and pages the car list (24 a page); `GET /vehicles/facets` feeds the filters |
| H4 | Mostly | `vehicle_viewed`, `booking_details_started`, and `booking_created` are sent; visit source is worked out. Other server events are not sent |
| H5 | Fixed | Retry and loading states on the renter's booking screens |
| H6 | Renter screens | Car, quote, booking, class, rate, and location answers are checked. Company and admin screens are not |
| H7 | Mostly | CI workflow (never yet run) and browser tests. Sentry waits for a project key; no Lighthouse |
| H8 | Fixed | Car pages are in the sitemap with `Product` and breadcrumb data |

**Found and fixed on the way:** a car type page could fail with a server error in a built website when its type was not known at build time; it is now rendered on request.

**Pages (section 9):** a floating "Book now" with the total on the car page; the car, dates, and total shown at sign-in, with account creation as a button; the minimum hire said on result cards; a message option on empty results; 44 px buttons; a skip link; brand in sign-in page titles.

**Car search layout** (owner's reference image, 30 November): collapsible filters with a word search and fuel, compact result cards, and, from the `wide` screen size (1440 px), the chosen car beside the list with booking and details. Left out because there is nothing true to show: ratings, favourites, distance, a map, insurance options, and hourly prices.

**Release order:** apply the three migrations, then deploy the API, then the web app. The new web app does not work against the old API. The second migration fails if the database holds duplicate live bookings.

## Sources

- [PastPaperHero: transactional websites, site purpose](https://www.pastpaperhero.com/resources/edexcel-a-level-applied-ict-9751-transactional-websites-site-purpose) (a school revision note)
- [PravUX: 10 principles of good UI design](https://www.pravux.com/10-principles-of-good-ui-design-simple-clear-and-user-friendly-interfaces/)
- [UXPin: characteristics of good UI design](https://www.uxpin.com/studio/blog/good-ui-design-characteristics/)

These give general principles, not evidence about car hire or Kenya. The order in section 9 is a judgement to test with real renters and with the funnel figures.
