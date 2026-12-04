# SEO Audit

**Date:** 1 December 2026. **Scope:** the 20 points the owner listed. The code was read, the live staging site was crawled, and a locally built copy of the current code was crawled after the fixes.

## Urgent: the staging site is failing

During the audit `stage.fikahire.com` answered many pages with **500** or **503 "Worker exceeded resource limits"** (Cloudflare error 1102), including the home page, car pages, and `/car-hire`. Two car pages failed during the crawl, then most pages failed, and some were still failing about half an hour later. The crawl made about 55 requests, so it may have contributed.

- **Likely cause (not confirmed from Cloudflare's logs):** pages are rendered on every request, there is no page cache (`apps/web/open-next.config.js`), and the free Workers plan allows very little processing time per request. `docs/hosted-setup.md` already says production needs the paid plan.
- **Effect:** a search engine that meets these errors crawls less and can drop pages. Fix this before anything below matters.
- **Options:** move to the paid Workers plan (smallest change), and add the adapter's page cache.

## Results

| #   | Item                    | State              | Notes                                                                                                                                                                               |
| --- | ----------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Sitemap                 | In place           | `/sitemap.xml`: fixed pages, guides, car types, cars                                                                                                                                |
| 2   | Robots rules            | In place           | Private areas are closed; the sitemap is named                                                                                                                                      |
| 3   | No accidental `noindex` | In place           | Only private pages, filtered searches, and missing pages carry it                                                                                                                   |
| 4   | Canonical addresses     | In place           | Every public page                                                                                                                                                                   |
| 5   | Titles                  | In place           | Unique. Four run past 60 characters and may be cut short in results: home, events, and two guides (editable in the admin)                                                           |
| 6   | Descriptions            | Fixed              | Home, car hire, transfers, events, companies, cars, car type, and car pages now run to about 140 to 160 characters. Guides were already there                                       |
| 7   | One H1 per page         | Fixed              | The loading shape added a second H1 to car lists and car type pages. The "not found" page had none                                                                                  |
| 8   | Heading order           | Fixed              | The guide list and the car page skipped a level                                                                                                                                     |
| 9   | Image alt text          | In place           | No image lacks it. Decorative thumbnails beside a name are empty on purpose                                                                                                         |
| 10  | Structured data         | Fixed              | Organisation, FAQ, service, breadcrumb, product, and article existed. Car pages now add the rating once there are five (growth-seo section 7). Office markup waits for office pages |
| 11  | Internal links          | In place           | Home, service pages, guides, car types, and cars link to each other                                                                                                                 |
| 12  | Broken links            | None found         | 32 internal links on the local build. The staging check was spoiled by the errors above                                                                                             |
| 13  | Image compression       | In place           | Images are resized and converted on request. The bundled type photos are 100 to 345 KB                                                                                              |
| 14  | Core Web Vitals         | **Not measured**   | No Lighthouse run. Measure once staging is stable                                                                                                                                   |
| 15  | Mobile layout           | In place           | No sideways scrolling at 320 px on the public pages checked                                                                                                                         |
| 16  | HTTPS                   | Fixed in code      | Staging answered a plain `http://` visit without redirecting. The site now redirects it. Also turn on "Always Use HTTPS" in Cloudflare                                              |
| 17  | Clean addresses         | **Partly**         | Pages and car types are clean. A car's address ends in a long ID: `/cars/suv/edf36ab3-…`                                                                                            |
| 18  | Share image             | In place, improved | Brand picture everywhere; a shared car link now shows the car's own photo                                                                                                           |
| 19  | Search Console          | **Needs you**      | The site adds the verification tag once `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is set                                                                                               |
| 20  | `llms.txt`              | Added              | `/llms.txt`: what the site is, its public pages, and published guides                                                                                                               |

## Needs the owner

1. **Staging errors:** choose the paid Workers plan, a page cache, or both.
2. **Staging and the API are closed to search engines** in the code (owner, 1 December 2026): any `stage.` host and every API answer carry `X-Robots-Tag: noindex, nofollow`. It takes effect when deployed.
3. **Production domain:** `fikahire.com` and `www.fikahire.com` did not answer.
4. **Search Console:** create the property, set the verification code, redeploy, submit the sitemap.
5. **Cloudflare:** turn on "Always Use HTTPS".
6. **Car addresses:** a readable address such as `/cars/suv/toyota-prado-nairobi` needs a stored name for each car, a database change, and redirects from the old addresses.

## How it was checked

Web unit tests (313) and lint pass, with no duplicated code. The local crawl covered 12 listed pages and their links, and phone-width checks covered the public pages and one car page. The last fix to the car page's heading order was not rechecked in a browser. The full browser and database tests were not run: other sessions were using the same local database.
