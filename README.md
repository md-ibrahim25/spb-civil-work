# SPB Civil Work Cleaning Service — Website

Marketing site for a water sump & tank cleaning business in Varthur, Bengaluru.
Built with Next.js 16 (App Router), TypeScript and Tailwind CSS v4.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also type-checks)
npm run lint
```

## Pages

| Route       | Content                                                        |
| ----------- | -------------------------------------------------------------- |
| `/`         | Hero, price checker, services, 4-step process, service areas   |
| `/services` | All six services in detail, cleaning process, equipment        |
| `/pricing`  | Sump and tank price tables + price checker                     |
| `/gallery`  | Before/after photos                                            |
| `/about`    | Company story and values                                       |
| `/contact`  | Booking form (sends to WhatsApp), phone numbers, address, map  |
| `/services/<slug>` | One page per service (e.g. `/services/sump-cleaning`)   |
| `/areas`, `/areas/<slug>` | Service areas, one page per area (e.g. `/areas/whitefield`) |

Bookings don't go to a server: the booking form and "Book on WhatsApp" buttons open
WhatsApp with the customer's details pre-filled, sent to `site.contact.whatsapp`.

## Website editor (/admin)

The client edits text, prices, photos and videos at **https://www.spbcivilworks.com/admin**, a
Sanity Studio built into the site (Sanity free plan, connected through the Vercel Marketplace).

- **Sign in:** with a Sanity account (Google, GitHub or email). Only people invited to the project
  can edit: sanity.io/manage → project → Members → Invite (role: Editor or Administrator).
- **What can be edited:** prices, gallery photos, before/after sliders and YouTube videos,
  business details (phones, WhatsApp, address, hours, social links), every service (name, photo,
  text, FAQs, Google title/description), page banners and headings, FAQs, cleaning steps,
  equipment and area texts. Documents are fixed: they can be changed and published, not added or
  deleted. Service and area web addresses can't change (the sitemap and 404 rules depend on them).
- **Going live:** press **Publish**. The site picks up changes within about a minute.
- **Prices in text:** write `{from}`, `{sumpFrom}`, `{tankFrom}`, `{largestSump}`,
  `{largestTank}`, `{sumpPriceList}` or `{tankPriceList}` and the site fills in the current price,
  so text never shows an old price.
- **Fallback:** `lib/content.ts` merges Sanity with the built-in content in `content/`. If Sanity
  is empty or unreachable, or a field is left blank, the site shows the built-in text and photos.
- **First-time setup** (already done for production): `scripts/seed-sanity.ts` copies the built-in
  content and photos into Sanity. It skips documents that already exist, so it never overwrites
  the client's edits. Run it from a folder whose path has no backslash:
  `npx tsx --env-file=.env.local scripts/seed-sanity.ts` (after `vercel env pull .env.local`).
- **CORS:** the editor only works from addresses allowed in sanity.io/manage → project → API →
  CORS origins (`https://www.spbcivilworks.com` and `http://localhost:3000`, "Allow credentials" on).
- Customer reviews are managed separately at `/admin/reviews` (password login, see below).
- **Staff login:** `/login` (linked as "Staff login" in the footer, hidden from Google) has a button
  for each admin area, since the two have separate logins.

## Editing content in code

The built-in content (used as the fallback above, and for anything not in the editor) lives in
`content/`:

- `content/site.ts`: name, phone numbers, WhatsApp number, address, hours, service areas, menu
- `content/services.ts`: services, the 4-step cleaning process, equipment
- `content/pricing.ts`: sump and tank price lists and notes
- `content/gallery.ts`: gallery photos and captions
- `content/faq.ts`: frequently asked questions
- `content/service-details.ts`: text, SEO title/description and FAQs for each service page
- `content/areas.ts`: service areas and the text on each area page

**Images** live in `public/images` and every path is listed in `content/images.ts`:

| Folder | Contents |
| --- | --- |
| `brand/` | `logo.png` (full badge), `emblem.png` (round mark for header and small spaces) |
| `hero/` | One banner photo per page header (no repeats) |
| `services/` | One photo per service card, plus the "Why choose us" photo |
| `jobs/tanks/`, `jobs/sumps/` | Real before/after photos from the client's jobs |

Stock photos (in `hero/` and `services/`) are openly licensed (CC0, public domain or CC BY) and
credited in `content/credits.ts`, shown on `/credits` (linked in the footer). **CC BY photos must
stay credited.** `home-tank-cleaning.jpg`, `waterproof-paint.jpg` and `toilet-cleaning.jpg` came
from the earlier reference site (spb-cleaning.lovable.app). Only real job photos go in the gallery
and before/after sliders, never stock photos.

Name files in lowercase-with-dashes (e.g. `white-tank-before.jpg`) and keep photos under ~1600px.
Before/after slider pairs are set in `content/gallery.ts`; only pair photos of the same tank or sump.

Source artwork that isn't served on the site (logo PDF, rate chart) is kept in `design/`.

**Logo & icons:** `components/Logo.tsx` (header/footer); `app/icon.png`, `app/apple-icon.png` and
`app/favicon.ico` (browser tab and phone home-screen icons, made from the round emblem).

## To confirm with the client

These are defaults, marked "placeholder" in the content files:

- [ ] Prices for sizes between the rate chart's ranges (e.g. 4,000–5,000 L or 12,000–14,000 L sumps)
- [ ] Prices for pipe acid wash, waterproofing and toilet cleaning (currently "Price on inspection")
- [ ] Which number receives WhatsApp bookings (currently 9148298431)
- [ ] Service areas (currently Varthur, Whitefield, Sarjapur Road and nearby)
- [ ] Working hours (currently Mon – Sun, 8 am – 7 pm)
- [ ] Email address (none yet)
- [ ] Real job photos and the logo file; what the "UCS" logo on the flyer is
- [ ] About-page story (years in business, team)
- [ ] Kannada text reviewed by a native speaker
- [ ] Rights to use the 3 photos from the reference site (`hero/home-tank-cleaning.jpg`, `services/waterproof-paint.jpg`, `services/toilet-cleaning.jpg`)
- [ ] "Acid wash" on the rate chart: a separate service from pipe acid wash?
- [ ] FAQ answers (job duration, what customers need to do) and the "1–3 hrs" figure on the home page
- [ ] Whether solar panel cleaning / deep cleaning (listed on the reference site) should be added

## Customer reviews

Customers leave a star rating and review at `/reviews` (linked from the menu, home page and
service pages). **Reviews appear on the site as soon as they're sent**; there's no approval step.

- **Delete spam or abusive reviews:** Staff login → Manage reviews, or open `https://www.spbcivilworks.com/admin/reviews`. The browser
  asks for a login: username = `ADMIN_USERNAME`, password = `ADMIN_PASSWORD` (Vercel environment
  variables). If `ADMIN_USERNAME` isn't set, any username works. Use a long password: there's no
  lockout after wrong attempts.
- **Where they're stored:** Upstash Redis, connected through Vercel → Storage
  (`UPSTASH_REDIS_REST_URL` / `KV_REST_API_URL` env vars). Code: `lib/reviews.ts`.
- **Spam protection:** a hidden bot trap field and a limit of 3 reviews per IP address per day.
- **Privacy:** the optional mobile number is only shown on the admin page, never publicly.
- **Google reviews:** once the Google Business Profile exists, paste its "Ask for reviews" link into
  `googleReviewUrl` in `content/site.ts` to show a "Review us on Google" button.
- Without the database or `ADMIN_PASSWORD`, the site still works: the form says reviews aren't
  open yet, and `/admin/reviews` returns "not found".
- Only real customer reviews: never add made-up ones (it's misleading and against Google's policies).

## SEO

- Every page has its own title, description, canonical URL and WhatsApp/Facebook share image
  (`lib/seo.ts`, `lib/og.tsx`, `opengraph-image.tsx` files).
- Structured data for Google: LocalBusiness with prices, hours and service areas on every page,
  plus Service, FAQ and breadcrumb data where relevant.
- `sitemap.xml` lists every page; `proxy.ts` returns a real 404 for unknown service/area URLs.
- Off-site steps (custom domain, Google Business Profile, Search Console): see
  [`docs/google-setup.md`](docs/google-setup.md).

## Deploy

Hosted on Vercel (project `spb-civil-work`). Deploy with `vercel deploy --prod`, or connect the
GitHub repo in Vercel for automatic deploys on every push to `main`.

Domain: **www.spbcivilworks.com** (set as `domain` in `content/site.ts`, matching the logo).
Vercel's domain settings redirect the bare `spbcivilworks.com` to it. Don't add a redirect in the
other direction in code: the two would loop. Production builds use it for canonical URLs, the sitemap and share links.
To override, set `NEXT_PUBLIC_SITE_URL`. For Search Console's HTML-tag verification, set
`GOOGLE_SITE_VERIFICATION`.
