# SEO map

One intent per page. H1 includes the service and Colorado Springs on service pages. Canonical host: `https://truefixauto.co/`.

Hours in the live HTML are the winter schedule: Monday to Saturday, 9:00 AM to 5:00 PM. Sunday closed.

| Page | File | Title | Meta description | OG title | OG description |
| --- | --- | --- | --- | --- | --- |
| Home | `index.html` | TrueFix Auto \| Auto Repair in Colorado Springs | Veteran-owned auto repair at 3826 E Pikes Peak Ave, Colorado Springs. Oil changes $74.99. Alignments $99.99. Call (719) 877-3191. | Same as title | Same as meta description |
| Services hub | `services.html` | Auto Repair Services in Colorado Springs \| TrueFix Auto | One page per repair and maintenance job. | Same as title | Same as meta description |
| Each service | `brake-repair-colorado-springs.html` and the other service files | `[Service] in Colorado Springs \| TrueFix Auto` | Service name, Colorado Springs, price or by quote, warranty, phone. | Same as title | Same as meta description |
| Vehicles | `vehicles.html` | Vehicles We Service in Colorado Springs \| TrueFix Auto | See all car, truck, and SUV makes we service in Colorado Springs. Veteran-owned shop, 5.0 from 154 Google reviews, 24-month/24,000-mile warranty. | Same as title | Same as meta description |
| Pricing | `pricing.html` | Repair & Oil Change Prices Colorado Springs \| TrueFix Auto | TrueFix Auto prices in Colorado Springs: oil change $74.99, alignment $99.99, diagnostic $159.99 or $87.99 on your first visit ever. See prices and call. | Same as title | Same as meta description |
| About | `about.html` | Veteran-Owned Auto Repair, Colorado Springs \| TrueFix Auto | TrueFix Auto is a veteran-owned, family-run auto repair shop in Colorado Springs with a 5.0 from 154 Google reviews. Read our story and schedule a visit. | Same as title | Same as meta description |
| Contact | `contact.html` | Contact TrueFix Auto in Colorado Springs | 3826 E Pikes Peak Ave, Colorado Springs, CO 80909. Call (719) 877-3191 or email service@truefixauto.co. | Same as title | Same as meta description |
| Careers | `careers.html` | Careers in Colorado Springs \| TrueFix Auto | TrueFix Auto is hiring in Colorado Springs. Email service@truefixauto.co. | Same as title | Same as meta description |
| Specials | `specials.html` | Oil Change and Alignment Specials \| TrueFix Auto | Full synthetic oil change $74.99 and alignment $99.99 at TrueFix Auto in Colorado Springs. | Same as title | Same as meta description |

## Not built

City pages for Fountain, Security-Widefield, Manitou Springs, Monument, Falcon, Peterson SFB, and Fort Carson were skipped. The shop serves them, and the home page names them, but each city page would repeat the same offer without a local fact of its own.

## Structured data

- `AutoRepair` on every page with NAP, winter hours (09:00 to 17:00), and geo. Visible Google rating and review count stay on the page. JSON-LD does not include `aggregateRating` or `Review` markup.
- Offers for the priced services: oil change 74.99, alignment 99.99, vehicle inspection from 99.99, pre-purchase inspection 99.99.
- `FAQPage` on the home page, matching the visible questions.
- `BreadcrumbList` on inner pages.

`sitemap.xml` and `robots.txt` are in this folder.
