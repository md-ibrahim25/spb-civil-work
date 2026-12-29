import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "next-sanity";
import type { ImageSource, SanityImageValue } from "@/components/Picture";
import * as areasDefaults from "@/content/areas";
import { faqs as faqDefaults } from "@/content/faq";
import * as galleryDefaults from "@/content/gallery";
import * as pageDefaults from "@/content/pages";
import * as pricingDefaults from "@/content/pricing";
import { derivePrices, priceSentence, type PriceRow } from "@/content/pricing";
import { serviceDetails as detailDefaults, type ServiceDetail } from "@/content/service-details";
import * as serviceDefaults from "@/content/services";
import type { Service } from "@/content/services";
import * as siteDefaults from "@/content/site";
import { apiVersion, dataset, projectId, sanityConfigured } from "@/sanity/env";

// All editable content for the site, in one object. It comes from Sanity (edited by the
// client at /admin) and falls back, field by field, to the built-in defaults in content/*.ts
// when Sanity isn't configured, can't be reached, or a field is left empty.
//
// Cached for about a minute: a change published in the admin shows on the site within
// a minute or so. Words in {braces} are replaced with current figures (see `fill`).

export const CONTENT_TAG = "content";

type Item = { title: string; text: string };
type Faq = { q: string; a: string };

export type Content = Awaited<ReturnType<typeof loadContent>>;

export async function getContent() {
  "use cache";
  cacheTag(CONTENT_TAG);
  // Check Sanity for edits every minute, but keep the old copy for up to 30 days, so the
  // site keeps working through a Sanity outage.
  cacheLife({ stale: 300, revalidate: 60, expire: 60 * 60 * 24 * 30 });
  return loadContent();
}

// ---- Reading from Sanity -------------------------------------------------------------

const IMG = `{..., asset->{_id, url, metadata{lqip, dimensions}}}`;
const PAGE = `{..., image${IMG}}`;
const QUERY = `{
  "settings": *[_id == "siteSettings"][0],
  "pricing": *[_id == "pricing"][0],
  "process": *[_id == "process"][0],
  "faqs": *[_id == "faqs"][0].items,
  "services": *[_type == "service" && !(_id in path("drafts.**"))]{..., image${IMG}},
  "areas": *[_type == "area" && !(_id in path("drafts.**"))],
  "gallery": *[_id == "gallery"][0]{
    ..., pairs[]{..., before${IMG}, after${IMG}}, photos[]{..., image${IMG}}
  },
  "pages": *[_id == "pages"][0]{
    ...,
    home{..., image${IMG}, whyUsImage${IMG}},
    services${PAGE}, pricing${PAGE}, gallery${PAGE}, about${PAGE},
    contact${PAGE}, areas${PAGE}, reviews${PAGE}
  }
}`;

// What the query returns. Every field may be missing: the client can leave things empty.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Raw = {
  settings?: any;
  pricing?: any;
  process?: any;
  faqs?: any;
  services?: any[];
  areas?: any[];
  gallery?: any;
  pages?: any;
};

// The last content loaded successfully by this server, kept in memory.
let lastGood: Raw | null = null;

async function fetchRaw(): Promise<Raw | null> {
  if (!sanityConfigured) return null;
  try {
    const client = createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      perspective: "published",
      // Server-only token: reads the dataset even if it's set to private.
      token: process.env.SANITY_API_READ_TOKEN,
    });
    lastGood = await client.fetch<Raw>(QUERY);
    return lastGood;
  } catch (error) {
    // Sanity unreachable. Never swap the client's edits for the built-in content while the
    // site is running: reuse the last good copy, or throw so Next.js keeps serving the pages
    // it already has. Only a build with no copy at all falls back to the built-in content.
    if (lastGood) {
      console.error("Loading content from Sanity failed; using the last loaded content", error);
      return lastGood;
    }
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.error("Loading content from Sanity failed; building with the built-in content", error);
      return null;
    }
    throw error;
  }
}

// ---- Merging with the defaults -------------------------------------------------------

const text = (value: unknown, fallback: string) =>
  typeof value === "string" && value.trim() ? value.trim() : fallback;

const optionalText = (value: unknown, fallback: string | null) =>
  typeof value === "string" && value.trim() ? value.trim() : fallback;

// A list the client edits. Used as-is when it has items; empty or missing → default.
function list<T>(value: unknown, fallback: T[], map: (item: any) => T | null = (x) => x): T[] {
  if (!Array.isArray(value)) return fallback;
  const items = value.map(map).filter((x): x is T => x !== null && x !== undefined && x !== "");
  return items.length ? items : fallback;
}

// A list the client may intentionally empty (gallery photos, videos).
function emptiableList<T>(value: unknown, fallback: T[], map: (item: any) => T | null): T[] {
  if (!Array.isArray(value)) return fallback;
  return value.map(map).filter((x): x is T => x !== null && x !== undefined);
}

const image = (value: any, fallback: ImageSource): ImageSource =>
  value?.asset?.url ? (value as SanityImageValue) : fallback;

const strings = (value: unknown, fallback: string[]) =>
  list(value, fallback, (s) => (typeof s === "string" && s.trim() ? s.trim() : null));

const items = (value: unknown, fallback: Item[]) =>
  list(value, fallback, (x) => (x?.title ? { title: text(x.title, ""), text: text(x.text, "") } : null));

const faqs = (value: unknown, fallback: Faq[]) =>
  list(value, fallback, (x) => (x?.q && x?.a ? { q: text(x.q, ""), a: text(x.a, "") } : null));

const digits = (value: unknown) => (typeof value === "string" ? value.replace(/\D/g, "").slice(-10) : "");

const priceRows = (value: unknown, fallback: PriceRow[]) =>
  list(value, fallback, (row) =>
    row?.label && Number.isFinite(row?.price) && row.price > 0
      ? { id: String(row._key ?? row.label), label: text(row.label, ""), price: Math.round(row.price) }
      : null,
  );

// "https://youtu.be/abc", "…/watch?v=abc", "…/shorts/abc" or "…/embed/abc" → "abc".
export function youtubeId(url: unknown) {
  if (typeof url !== "string") return null;
  const match = url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
  return match ? match[1] : null;
}

async function loadContent() {
  const raw = (await fetchRaw()) ?? {};
  const s = raw.settings ?? {};
  const b = siteDefaults.business;

  const business = {
    tagline: text(s.tagline, b.tagline),
    taglineKn: text(s.taglineKn, b.taglineKn),
    description: text(s.description, b.description),
    contact: {
      phones: list(s.phones, b.contact.phones, (p) => (digits(p).length === 10 ? digits(p) : null)),
      whatsapp: digits(s.whatsapp).length === 10 ? digits(s.whatsapp) : b.contact.whatsapp,
      email: text(s.email, b.contact.email),
      address: strings(s.address, b.contact.address),
      addressKn: text(s.addressKn, b.contact.addressKn),
      hours: text(s.hours, b.contact.hours),
      opens: /^\d{2}:\d{2}$/.test(s.opens ?? "") ? s.opens : b.contact.opens,
      closes: /^\d{2}:\d{2}$/.test(s.closes ?? "") ? s.closes : b.contact.closes,
      mapQuery: text(s.mapQuery, b.contact.mapQuery),
      geo:
        Number.isFinite(s.latitude) && Number.isFinite(s.longitude)
          ? { latitude: s.latitude as number, longitude: s.longitude as number }
          : b.contact.geo,
    },
    googleReviewUrl: optionalText(s.googleReviewUrl, b.googleReviewUrl),
    profiles: [
      { label: "Google Maps", url: optionalText(s.googleMapsUrl, b.profiles[0].url) },
      { label: "Facebook", url: optionalText(s.facebookUrl, b.profiles[1].url) },
      { label: "Instagram", url: optionalText(s.instagramUrl, b.profiles[2].url) },
      { label: "YouTube", url: optionalText(s.youtubeUrl, b.profiles[3].url) },
    ],
  };

  const p = raw.pricing ?? {};
  const sumpPrices = priceRows(p.sumpPrices, pricingDefaults.sumpPrices);
  const tankPrices = priceRows(p.tankPrices, pricingDefaults.tankPrices);
  const prices = derivePrices(sumpPrices, tankPrices);

  const proc = raw.process ?? {};
  const cleaningProcess = list(proc.steps, serviceDefaults.cleaningProcess, (x) =>
    x?.title ? { title: text(x.title, ""), titleKn: text(x.titleKn, ""), text: text(x.text, "") } : null,
  );
  const equipment = list(proc.equipment, serviceDefaults.equipment, (x) =>
    x?.name ? { name: text(x.name, ""), text: text(x.text, "") } : null,
  );

  const services: Service[] = serviceDefaults.services.map((d) => {
    const r = raw.services?.find((x) => x?.slug === d.slug) ?? {};
    return {
      ...d,
      title: text(r.title, d.title),
      titleKn: text(r.titleKn, d.titleKn),
      image: r.image?.asset?.url ? (r.image as SanityImageValue) : d.image,
      summary: text(r.summary, d.summary),
      points: strings(r.points, d.points),
      price: text(r.price, d.price),
    };
  });

  const serviceDetails: Record<string, ServiceDetail> = Object.fromEntries(
    serviceDefaults.services.map(({ slug }) => {
      const d = detailDefaults[slug];
      const r = raw.services?.find((x) => x?.slug === slug) ?? {};
      return [
        slug,
        {
          seoTitle: text(r.seoTitle, d.seoTitle),
          metaDescription: text(r.metaDescription, d.metaDescription),
          heading: text(r.heading, d.heading),
          intro: strings(r.intro, d.intro),
          signs: strings(r.signs, d.signs),
          faqs: faqs(r.faqs, d.faqs),
        },
      ];
    }),
  );

  const areas = areasDefaults.areas.map((d) => {
    const r = raw.areas?.find((x) => x?.slug === d.slug) ?? {};
    return { ...d, name: text(r.name, d.name), nameKn: text(r.nameKn, d.nameKn), intro: text(r.intro, d.intro) };
  });

  const g = raw.gallery;
  const beforeAfterPairs = emptiableList(g?.pairs, galleryDefaults.beforeAfterPairs, (x) =>
    x?.before?.asset?.url && x?.after?.asset?.url
      ? { before: x.before as SanityImageValue, after: x.after as SanityImageValue, label: text(x.label, "") }
      : null,
  );
  const gallery = emptiableList(g?.photos, galleryDefaults.gallery, (x) =>
    x?.image?.asset?.url
      ? {
          src: x.image as SanityImageValue,
          alt: text(x.alt, text(x.caption, "Photo from our work")),
          caption: text(x.caption, ""),
          stage: x.stage === "Before" ? ("Before" as const) : ("After" as const),
          category: x.category === "Sump" ? ("Sump" as const) : ("Tank" as const),
        }
      : null,
  );
  const videos = emptiableList(g?.videos, galleryDefaults.videos, (x) => {
    const id = youtubeId(x?.url);
    return id ? { title: text(x.title, "Video from our work"), youtubeId: id } : null;
  });

  const pg = raw.pages ?? {};
  const heading = (key: pageDefaults.PageKey) => {
    const d = pageDefaults.pages[key];
    const r = pg[key] ?? {};
    return {
      image: image(r.image, d.image),
      eyebrow: text(r.eyebrow, d.eyebrow),
      title: text(r.title, d.title),
      titleKn: text(r.titleKn, d.titleKn),
      intro: text(r.intro, d.intro),
    };
  };
  const pageKeys = Object.keys(pageDefaults.pages) as pageDefaults.PageKey[];
  const pages = Object.fromEntries(pageKeys.map((k) => [k, heading(k)])) as Record<
    pageDefaults.PageKey,
    pageDefaults.PageHeading
  >;
  const h = pg.home ?? {};
  const home = {
    image: image(h.image, pageDefaults.home.image),
    badge: text(h.badge, pageDefaults.home.badge),
    slogan: strings(h.slogan, pageDefaults.home.slogan),
    intro: text(h.intro, pageDefaults.home.intro),
    whyUsImage: image(h.whyUsImage, pageDefaults.home.whyUsImage),
  };
  const a = pg.about ?? {};
  const about = {
    story: strings(a.story, pageDefaults.about.story),
    values: strings(a.values, pageDefaults.about.values),
    signs: strings(a.signs, pageDefaults.about.signs),
  };

  const content = {
    business,
    sumpPrices,
    tankPrices,
    prices,
    pricingNotes: strings(p.notes, pricingDefaults.pricingNotes),
    included: strings(p.included, pricingDefaults.included),
    sizeHelp: text(p.sizeHelp, pricingDefaults.sizeHelp),
    services,
    serviceDetails,
    cleaningProcess,
    equipment,
    faqs: faqs(raw.faqs, faqDefaults),
    trustPoints: items(s.trustPoints, siteDefaults.trustPoints),
    audiences: items(s.audiences, siteDefaults.audiences),
    bookingSteps: items(s.bookingSteps, siteDefaults.bookingSteps),
    areas,
    beforeAfterPairs,
    gallery,
    videos,
    pages,
    home,
    about,
  };

  return fill(content, {
    from: prices.from,
    sumpFrom: prices.sumpFrom,
    tankFrom: prices.tankFrom,
    largestSump: prices.largestSump,
    largestTank: prices.largestTank,
    sumpPriceList: priceSentence(sumpPrices),
    tankPriceList: priceSentence(tankPrices),
    steps: String(cleaningProcess.length),
  });
}

// Replaces {name} in every piece of text with the current value, so wording like
// "From {sumpFrom}" stays right when prices change. Unknown names are left as they are.
function fill<T>(value: T, vars: Record<string, string>): T {
  if (typeof value === "string") {
    return value.replace(/\{(\w+)\}/g, (match, name: string) => vars[name] ?? match) as T;
  }
  if (Array.isArray(value)) return value.map((v) => fill(v, vars)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v, vars)])) as T;
  }
  return value;
}

// ---- Lookups -------------------------------------------------------------------------

export const findService = (c: Content, slug: string) => c.services.find((s) => s.slug === slug);
export const findArea = (c: Content, slug: string) => c.areas.find((a) => a.slug === slug);
