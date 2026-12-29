// Copies the built-in content (content/*.ts) and photos (public/images) into Sanity, so the
// editor at /admin starts with exactly what the site shows. Safe to run again: documents that
// already exist in Sanity are left alone (the client's edits are never overwritten).
//
//   npx tsx --env-file=.env.local scripts/seed-sanity.ts
//
// Needs NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and SANITY_API_WRITE_TOKEN
// (`vercel env pull` puts them in .env.local).

import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { basename, join } from "node:path";
import { createClient } from "next-sanity";
import { areas } from "../content/areas";
import { faqs } from "../content/faq";
import { beforeAfterPairs, gallery } from "../content/gallery";
import { about, home, pages } from "../content/pages";
import { included, pricingNotes, sizeHelp, sumpPrices, tankPrices } from "../content/pricing";
import { serviceDetails } from "../content/service-details";
import { cleaningProcess, equipment, services } from "../content/services";
import { audiences, bookingSteps, business, trustPoints } from "../content/site";

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2026-12-01",
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
});

const key = () => randomUUID().slice(0, 12);
const keyed = <T extends object>(items: T[]) => items.map((item) => ({ _key: key(), ...item }));

// Upload each photo once, even if it's used in several places.
const uploads = new Map<string, Promise<{ _type: "image"; asset: { _type: "reference"; _ref: string } }>>();
function photo(src: unknown) {
  if (typeof src !== "string") throw new Error("Expected a built-in photo path");
  if (!uploads.has(src)) {
    uploads.set(
      src,
      client.assets
        .upload("image", createReadStream(join(process.cwd(), "public", src)), { filename: basename(src) })
        .then((asset) => {
          console.log("  uploaded", src);
          return { _type: "image" as const, asset: { _type: "reference" as const, _ref: asset._id } };
        }),
    );
  }
  return uploads.get(src)!;
}

async function pageHeading(page: (typeof pages)[keyof typeof pages]) {
  const { image, ...text } = page;
  return { image: await photo(image), ...text };
}

async function main() {
  if (!client.config().projectId || !client.config().token) {
    throw new Error("Missing Sanity settings: run `vercel env pull` first.");
  }

  const docs: Record<string, unknown>[] = [
    {
      _id: "siteSettings",
      _type: "siteSettings",
      tagline: business.tagline,
      taglineKn: business.taglineKn,
      description: business.description,
      phones: business.contact.phones,
      whatsapp: business.contact.whatsapp,
      email: business.contact.email || undefined,
      address: business.contact.address,
      addressKn: business.contact.addressKn,
      hours: business.contact.hours,
      opens: business.contact.opens,
      closes: business.contact.closes,
      mapQuery: business.contact.mapQuery,
      trustPoints: keyed(trustPoints),
      audiences: keyed(audiences),
      bookingSteps: keyed(bookingSteps),
    },
    {
      _id: "pricing",
      _type: "pricing",
      sumpPrices: keyed(sumpPrices.map(({ label, price }) => ({ label, price }))),
      tankPrices: keyed(tankPrices.map(({ label, price }) => ({ label, price }))),
      notes: pricingNotes,
      included,
      sizeHelp,
    },
    { _id: "process", _type: "process", steps: keyed(cleaningProcess), equipment: keyed(equipment) },
    { _id: "faqs", _type: "faqs", items: keyed(faqs) },
  ];

  for (const s of services) {
    const d = serviceDetails[s.slug];
    docs.push({
      _id: `service-${s.slug}`,
      _type: "service",
      slug: s.slug,
      title: s.title,
      titleKn: s.titleKn,
      image: s.image ? await photo(s.image) : undefined,
      summary: s.summary,
      points: s.points,
      price: s.price,
      heading: d.heading,
      intro: d.intro,
      signs: d.signs,
      faqs: keyed(d.faqs),
      seoTitle: d.seoTitle,
      metaDescription: d.metaDescription,
    });
  }

  for (const a of areas) {
    docs.push({ _id: `area-${a.slug}`, _type: "area", slug: a.slug, name: a.name, nameKn: a.nameKn, intro: a.intro });
  }

  docs.push({
    _id: "gallery",
    _type: "gallery",
    pairs: await Promise.all(
      beforeAfterPairs.map(async (p) => ({ _key: key(), label: p.label, before: await photo(p.before), after: await photo(p.after) })),
    ),
    photos: await Promise.all(
      gallery.map(async (g) => ({ _key: key(), image: await photo(g.src), caption: g.caption, alt: g.alt, stage: g.stage, category: g.category })),
    ),
    videos: [],
  });

  docs.push({
    _id: "pages",
    _type: "pages",
    home: {
      image: await photo(home.image),
      badge: home.badge,
      slogan: home.slogan,
      intro: home.intro,
      whyUsImage: await photo(home.whyUsImage),
    },
    services: await pageHeading(pages.services),
    pricing: await pageHeading(pages.pricing),
    gallery: await pageHeading(pages.gallery),
    reviews: await pageHeading(pages.reviews),
    about: { ...(await pageHeading(pages.about)), ...about },
    contact: await pageHeading(pages.contact),
    areas: await pageHeading(pages.areas),
  });

  // Drop empty values so Sanity stores clean documents.
  const clean = JSON.parse(JSON.stringify(docs)) as typeof docs;
  const tx = client.transaction();
  clean.forEach((doc) => tx.createIfNotExists(doc as { _id: string; _type: string }));
  await tx.commit();
  console.log(`Done: ${clean.length} documents (existing ones were left unchanged), ${uploads.size} photos.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
