# Tours and Travel: Company Types, Marketing, and Content Plan

**Status:** plan, 2 December 2026. Nothing here is built. It follows the working agreement: plan each phase, then wait for the gate. It adds to, and does not change, `product-pack.md`, `growth-seo.md`, `content-management.md`, and `operator-console.md`; where it touches them, section 8 lists the edits to make once the owner approves.

**Why:** the owner wants to add tour and travel companies, with their listings under a Safari service (2 December 2026). Rental companies and tour companies need to be told apart from the first step of sign-up, so each can be handled by category.

## 1. Rulings and open decisions

Owner ruling (2 December 2026): when a company signs up it says whether it is a **rental company** or a **tours and travel company**.

| #   | Decision                                                | Recommendation                                                                                                                                                                                              | Why                                                                                                                                       |
| --- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | One type per company, or both                           | One type per company at launch. A business that does both starts with the type that is most of its work; admin can change the type, and "both" is revisited when a real company asks.                       | One account is one company today, and every console screen would otherwise need two modes. Simple first.                                  |
| 2   | Can the company change its own type                     | No. Admin changes it, with an audit entry.                                                                                                                                                                  | The type decides what is checked at approval and which listings are allowed.                                                              |
| 3   | What a tours company is checked on                      | Business registration and KRA PIN as for rental companies, plus a tourism licence number. The licensing body and the exact licence name to be confirmed with the owner and a lawyer before the form is built. | Renters trust "approved company"; the check must mean the same thing for both types.                                                      |
| 4   | Where the safari pages sit                              | `/safaris` is a page like `/car-hire`, `/transfers`, and `/events`: a tab in the search and a section on the home page, not a navigation place (ruling of 30 November 2026).                                 | Keeps the navigation rulings intact.                                                                                                      |
| 5   | Can a tour be booked online at launch                   | No. A tour is first an enquiry or a message to the company. A booking engine for departures is a later phase with its own design.                                                                          | Bookings today are built around one vehicle and its dates; tours need seats, departures, and per-person prices (see the earlier review).  |
| 6   | Who writes safari guides                                | Admin only, as now. Operators may supply facts and photos, which the owner approves.                                                                                                                        | `content-management.md` rules; avoids unchecked claims.                                                                                   |

## 2. Part A: company type at sign-up

### 2.1 What the person sees

1. On `/auth/operator` and `/auth/operator/company`, before the business name, one required choice: "What does your company do?" with two options, **Rental company** (cars, transfers, events) and **Tours and travel company** (safaris and trips). Two large cards, nothing pre-selected, so the choice is deliberate.
2. A tours and travel company is also asked for its tourism licence number. It may leave it blank at sign-up; the admin will not approve without it.
3. The words after sign-up say what happens next for that type (pending review, then what they can do). A tours company is told plainly that listings open in a later release, and what they can do now (company details, messages).

### 2.2 Data

- `operators.operator_type`: enum `operator_type` (`rental`, `tours`), not null, default `rental`. Every existing company is a rental company.
- `operators.tourism_licence_no`: text, nullable.
- `register_operator(p_business_name, p_phone, p_type)`: the type is a third argument (within the three-argument limit); a missing or unknown type is `VALIDATION_FAILED`. The licence number is added by the operator's first company update.
- `set_operator_services` refuses a service that does not belong to the company's type: the `safari` group only for `tours`, the three existing groups only for `rental`. One rule, in the database function, tested there.
- `services.service_group` gains `safari` (its check constraint, `packages/shared/src/services.js`, and the unit test that keeps the two lists equal). Starting services: `safari_package`, `day_trip`, `beach_holiday`, `custom_itinerary`. Names to be confirmed.
- Index: the admin review queue filters by status and type, newest first, so `operators (status, operator_type, created_at desc, id desc)` ships in the same migration.
- Row Level Security: unchanged; the type is read with the operator row, and only admin may write it after sign-up.

### 2.3 API and shared package

- `POST /me/operator` takes `operator_type`. `GET /me` and the operator's own company read return it.
- `GET /admin/operators` takes `type` as a filter, and returns it in each row. `PATCH` of the type is admin only.
- The Zod schema for sign-up lives in `packages/shared`; the type list is one constant used by the database check test, the form, and the filter.
- Error codes: none new.

### 2.4 Operator console and admin

- The console menu is chosen by type. Rental companies keep Fleet, Owners, Calendar, Inspections, and the rest. A tours company, until listings are built, sees Overview, Company, Services, and Messages, and a short note about what is coming. This is the same shell, with a different list of pages.
- The admin review queue shows the type as a badge, can filter by it, and shows the licence number for tours companies.
- Public: a company appears only on pages for its own type. A tours company never appears in the car list, and a rental company never on `/safaris`.
- Company pages: rental companies already have `/rental-companies` and `/rental-companies/{slug}` (ruling of 2 December 2026). A tours company gets the matching pair under its own name (to confirm, for example `/tour-companies`), with the same rules: shown only once approved and with at least one published listing, never its phone, email, or address, and removed from every public surface when suspended. `GET /companies` takes the type so each list shows its own kind.

### 2.5 Analytics (add to `analytics-events.md`)

`operator_signup_started` and `operator_signup_completed`, each with `operator_type`; no names or contact details. Sent only after the visitor accepts analytics, as for all events.

### 2.6 Tests (each rule at the layer that owns it)

- Database: the type defaults to rental; an unknown type is refused; `set_operator_services` refuses a service of the other type; only admin changes the type.
- API: sign-up with each type returns it on `/me`; the admin filter works.
- Unit: the shared type list and the service groups agree.
- Existing sign-up tests are extended, not duplicated.

## 3. Part B: what comes after the type (for scale only)

The marketing in Part C needs something to point at. In order, each with its own gate:

| Phase | Build                                                                                                                                                                           | Gate                                                                 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| T0    | Company type at sign-up, admin filter and licence check, `safari` service group, a tours section on `/operators`, the analytics events.                                          | Sign-up tests pass for both types; admin can approve a tours company. |
| T1    | `/safaris` page that says honestly what exists, an enquiry form that saves an enquiry, the `topic` field on guides, the first guides (Part D), operator recruitment (Part C).    | Pages indexed; first guides published; at least a few approved companies. |
| T2    | Tour listings in the console (package, itinerary, inclusions, from-price, photos), public tour pages with a message-the-company button and enquiry.                              | A real company has published a real listing.                          |
| T3    | Departures, seats, per-person and per-group pricing, booking and payment. Separate design document and owner decisions first (decisions 5 and the open items in section 7).     | Double-booking and pricing tests pass, as for cars.                   |

## 4. Part C: marketing plan

Two audiences, worked in this order: companies first (nothing to sell without listings), then travellers.

### 4.1 Companies (supply)

- **Pilot first.** Five to ten tours and travel companies the owner already knows, onboarded by hand, free during launch (every operator is on `free_launch`). Their feedback shapes the listing form before it is built.
- **Landing page.** A tours section on `/operators`: what a company gets, what is checked, how long review takes, and a plain "apply" route. Nothing promised that the product does not do (ruling of 1 December 2026: no slogans, nothing the product does not do).
- **Outreach.** Owner-led: a short list of companies, a call, then a walk-through. Industry associations and tourism bodies as introductions, with written permission before any name is used.
- **Reasons to join.** Reach from the car-hire traffic that already exists, a company page with verified reviews, messages kept in the app (ruling of 23 November 2026), no fee while the platform launches.
- **Quality bar.** Photos the company owns or has a licence for, a real itinerary, a real from-price. The admin refuses a listing without these.

### 4.2 Travellers (demand)

| Channel                | What to do                                                                                                                                                                                      | When          |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Search (organic)       | `/safaris` hub, one page per destination, and the guides in Part D. Same rules as `growth-seo.md`: one page owns each term, no doorway pages, nothing indexed for places no listed company serves. | From T1       |
| Cross-selling cars     | Safari pages link to tour vans, 4x4s, and airport transfers; car pages and transfer guides link back to safaris. Already a strength of one platform.                                            | From T1       |
| Google Business        | Listing wording and photos updated once safari enquiries are live.                                                                                                                              | T1            |
| Email                  | A single message to existing renters who opted in, when the first approved companies are listed. Never to anyone who has not opted in.                                                          | T2            |
| Social                 | Photo-led posts from approved companies' own pictures, with their permission. No invented testimonials.                                                                                         | T2            |
| Hotels and airports    | The existing partner list (`growth-seo.md` section 9): add safari companies as a reason to talk.                                                                                                | T2            |
| Paid                   | Not before 90 days of organic data (existing rule).                                                                                                                                             | After T2      |

### 4.3 Free tools (extends `growth-seo.md` section 6.1)

Each works before any company is listed and uses no invented data:

1. **Which park or destination suits me?** A short chooser (time available, wildlife wanted, budget band, travelling with children), pointing to the matching guide.
2. **Kenya trip packing list**, printable.
3. **Safari budget estimator**, only after real quotes from listed companies exist, labelled as an estimate (same rule as the trip cost tool).

### 4.4 Measures (monthly, with the existing report)

Safari page views, enquiries sent per page, enquiries answered by a company within a day, companies applied, approved, and live, guide clicks to `/safaris`, and operator sign-ups by type. Figures come from the database and PostHog, never typed by hand.

## 5. Part D: blog and guides

### 5.1 How it fits the system we have

- Guides stay in the `posts` table, written by admin, with the same structured fields (intro, sections, FAQ, related links) and the same publish rules (main term in the title and the first paragraph, alt text on every image).
- Add `posts.topic` (`cars`, `safari`; room for more): a column with a check, filled for the existing guides as `cars`. `/blog` gets topic filters; `/safaris` shows the safari guides. Address stays `/blog/{slug}` and never changes after publishing.
- Index: the public list by topic, `(topic, status, published_at desc, id desc)`, in the same migration.
- Markup: `Article` and `FAQPage` as now. `TouristTrip` markup is added to tour pages when T2 builds them, not to guides.

### 5.2 First guides

Confirm each term in Search Console and a keyword tool before writing (existing rule). Facts on seasons, fees, entry rules, and health must be checked against official sources and dated; anything that changes is on a refresh list.

| #   | Working title                                          | Term it owns                            | Notes                                                                                           |
| --- | ------------------------------------------------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1   | Kenya safari: how to choose where to go                | kenya safari                            | Parks compared in plain words; links to the chooser tool.                                       |
| 2   | Best time to go on safari in Kenya                     | best time for safari in kenya           | Seasons and what each means for wildlife and crowds; verify before publishing.                  |
| 3   | Day trips from Nairobi                                 | day trips from nairobi                  | Links to car hire and transfers.                                                                |
| 4   | Safari by road: tour package, driver, or self-drive    | self drive safari kenya                 | The bridge to car hire; honest about what each costs and risks.                                 |
| 5   | What to expect on a game drive, and what to pack       | what to pack for a safari               | Supports the packing list tool.                                                                 |
| 6   | How to choose a tour company, and what a licence means | how to choose a safari company          | Supports the trust story. Written after decision 3 is settled.                                  |
| 7   | Entry rules and health advice for visiting Kenya       | documents needed to visit kenya         | High risk of being wrong: official sources linked, legal review, dated, refreshed.             |
| 8   | What a Kenya safari costs                              | safari cost kenya                       | Only after real quotes from listed companies exist (no invented numbers). Written last.         |

### 5.3 Process

1. The owner approves each topic and each finished guide.
2. Images: owned, licensed, or supplied by a company with written permission; alt text on all. The licence for each image is recorded in its caption field.
3. One guide a month after the first set, as in `growth-seo.md` section 6; each guide is checked for freshness every six months.
4. Every guide ends with related links to the matching page (destination, car type, transfer), never an outside site.

## 6. Risks

| Risk                                                         | Handling                                                                                                                             |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Tours listed that the company cannot deliver                 | Licence check at approval; messages and reviews only from real enquiries and trips; admin can suspend, as for rental companies.      |
| Wrong travel facts in a guide                                | Official sources, dates on every guide, owner approval, refresh list.                                                                |
| A site that promises more than exists                        | The `/safaris` page says what is available now. No claim about booking or payment until T3.                                          |
| The car engine is disturbed while adding tours               | Tours get their own tables in T2 and T3; the car booking engine is not changed to fit them.                                          |
| Photo rights                                                 | Licence recorded per image; nothing published without it.                                                                            |

## 7. Questions for the owner

1. Decision 1 to 3 in section 1: one type per company, admin-only type changes, and the tourism licence required for tours companies. Which licence, exactly?
2. Which destinations and tour types are first (parks, day trips, beach, custom itineraries)? This sets the service names and the first guides.
3. Who are the first five to ten companies for the pilot?
4. Per person or per group pricing, instant booking or request, and deposit rules, for T3. Not needed before T2.
5. Who approves guide wording and the facts in them (existing open question in `growth-seo.md` section 12)?

## 8. Edits to make once this plan is approved

- `docs/CLAUDE.md`: add the ruling (company type at sign-up) and this document to the map; add `POST /me/operator` taking `operator_type`, the admin `type` filter, and the new `safari` service group to the API additions.
- `database-design.md`: `operator_type`, `tourism_licence_no`, `posts.topic`, and the new indexes.
- `api-spec.md`: the sign-up and admin changes above.
- `operator-console.md`: the console menu by company type.
- `growth-seo.md`: the safari keyword themes (section 5), the free tools (section 6.1), and the channels (section 9).
- `content-management.md`: the `topic` column and its index.
- `information-architecture.md`: `/safaris` and its destination pages.
- `analytics-events.md`: the two sign-up events.
