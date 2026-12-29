import type { Metadata } from "next";
import { images } from "@/content/images";
import { formatRupees } from "@/content/pricing";
import { directionsUrl, site } from "@/content/site";
import type { Content } from "./content";

// Metadata for a page: title, description, canonical URL and social share tags.
// The share image comes from the nearest opengraph-image file.
export function pageMetadata({
  title,
  description,
  path,
  image = "/opengraph-image",
  exactTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  // Share image path; defaults to the site-wide one (app/opengraph-image.tsx).
  image?: string;
  // Skip the "| SPB Cleaning" suffix (for titles that already name the business).
  exactTitle?: boolean;
}): Metadata {
  return {
    title: exactTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: site.name,
      title,
      description,
      url: path,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const absoluteUrl = (path: string) => new URL(path, site.url).toString();

const businessId = () => absoluteUrl("/#business");

// The business itself. Rendered on every page from the root layout.
export function localBusinessSchema({ business, areas, services, prices, sumpPrices, tankPrices }: Content) {
  const { contact } = business;
  const { geo } = contact;
  const profiles = business.profiles.flatMap((p) => (p.url ? [p.url] : []));
  return {
    "@context": "https://schema.org",
    // The closest schema.org type for a cleaning and waterproofing business; a kind of LocalBusiness.
    "@type": "HomeAndConstructionBusiness",
    "@id": businessId(),
    name: site.name,
    alternateName: site.nameKn,
    description: business.description,
    url: site.url,
    image: absoluteUrl(images.hero.home),
    logo: absoluteUrl(images.emblem),
    telephone: contact.phones.map((p) => `+91${p}`),
    address: {
      "@type": "PostalAddress",
      streetAddress: `${contact.address[0]}, ${contact.address[1] ?? ""}`.replace(/, $/, ""),
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      postalCode: "560087",
      addressCountry: "IN",
    },
    hasMap: directionsUrl(contact.mapQuery),
    ...(geo ? { geo: { "@type": "GeoCoordinates", latitude: geo.latitude, longitude: geo.longitude } } : {}),
    ...(profiles.length ? { sameAs: profiles } : {}),
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: contact.opens,
      closes: contact.closes,
    },
    areaServed: areas.map((a) => ({ "@type": "Place", name: `${a.name}, Bengaluru` })),
    priceRange: `${formatRupees(prices.min)} – ${formatRupees(prices.max)}`,
    currenciesAccepted: "INR",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Cleaning and waterproofing services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, url: absoluteUrl(`/services/${s.slug}`) },
        ...(s.slug === "sump-cleaning" || s.slug === "tank-cleaning"
          ? {
              priceSpecification: {
                "@type": "PriceSpecification",
                priceCurrency: "INR",
                minPrice: Math.min(...(s.slug === "sump-cleaning" ? sumpPrices : tankPrices).map((r) => r.price)),
                maxPrice: Math.max(...(s.slug === "sump-cleaning" ? sumpPrices : tankPrices).map((r) => r.price)),
              },
            }
          : {}),
      })),
    },
  };
}

export function serviceSchema({
  name,
  description,
  path,
  areas,
}: {
  name: string;
  description: string;
  path: string;
  areas: { name: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: absoluteUrl(path),
    provider: { "@id": businessId() },
    areaServed: areas.map((a) => ({ "@type": "Place", name: `${a.name}, Bengaluru` })),
  };
}

export function faqSchema(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
