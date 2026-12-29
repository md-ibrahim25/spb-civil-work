import type { ImageSource } from "@/components/Picture";
import { images } from "./images";

// Banner photo and heading at the top of each page, plus the home page hero and the
// About page story. Built-in defaults: the client edits these in the admin
// ("Pages: banners & headings"). Section headings further down each page stay in code.

export type PageHeading = {
  image: ImageSource;
  eyebrow: string;
  title: string;
  titleKn: string;
  intro: string;
};

export type PageKey = "services" | "pricing" | "gallery" | "about" | "contact" | "areas" | "reviews";

export const pages: Record<PageKey, PageHeading> = {
  services: {
    image: images.hero.services,
    eyebrow: "Our services",
    title: "Cleaning, disinfection & waterproofing",
    titleKn: "ನಮ್ಮ ಸೇವೆಗಳು",
    intro: "For homes, apartments and commercial buildings across Varthur and east Bengaluru.",
  },
  pricing: {
    image: images.hero.pricing,
    eyebrow: "Prices",
    title: "Simple, fixed prices",
    titleKn: "ಶುಚಿಗೊಳಿಸುವಿಕೆ ದರಗಳು",
    intro: "Know the price before we arrive. No hidden charges.",
  },
  gallery: {
    image: images.hero.gallery,
    eyebrow: "Our work",
    title: "See the difference",
    titleKn: "ನಮ್ಮ ಕೆಲಸ",
    intro: "Real photos from our sump and tank cleaning jobs. Drag the sliders to compare before and after.",
  },
  about: {
    image: images.hero.about,
    eyebrow: "About us",
    title: "A local team that cares about your water",
    titleKn: "ನಮ್ಮ ಬಗ್ಗೆ",
    intro: "Water sump & tank cleaning in Bengaluru",
  },
  contact: {
    image: images.hero.contact,
    eyebrow: "Book & contact",
    title: "Book a cleaning",
    titleKn: "ನಿಮ್ಮ ಸ್ಥಳ, ದಿನಾಂಕ ಮತ್ತು ಸಮಯ ಹಂಚಿಕೊಳ್ಳಿ",
    intro: "Share your location and preferred date & time. We'll confirm on WhatsApp or by phone.",
  },
  areas: {
    image: images.hero.areas,
    eyebrow: "Service areas",
    title: "Areas we serve",
    titleKn: "ನಾವು ಸೇವೆ ನೀಡುವ ಪ್ರದೇಶಗಳು",
    intro: "Based in Muthsandra near Varthur, we cover homes, apartments and businesses across east Bengaluru.",
  },
  reviews: {
    image: images.hero.reviews,
    eyebrow: "Reviews",
    title: "What our customers say",
    titleKn: "ಗ್ರಾಹಕರ ಅಭಿಪ್ರಾಯ",
    intro: "Honest feedback from homes and businesses we've cleaned for. Had a cleaning done? Tell us how it went.",
  },
};

export const home = {
  // Full-width photo behind the home page hero.
  image: images.hero.home as ImageSource,
  // Small label above the slogan. It is the page's main heading (h1), so keep the search phrase.
  badge: "Sump & tank cleaning in Varthur, Bengaluru",
  // One line per row; the last line is highlighted.
  slogan: ["Clean sumps.", "Safe tanks.", "Healthy water."],
  intro:
    "Professional water sump and overhead tank cleaning for homes, apartments and businesses in Varthur, Whitefield and east Bengaluru (Bangalore). We remove the sludge, disinfect, pressure wash and dry, so your family gets clean, safe water. Fixed prices, from {from}.",
  // Photo in the "Why choose us" section.
  whyUsImage: images.services.whyUs as ImageSource,
};

// Placeholder copy: confirm the story, years in business and team details with the client.
export const about = {
  story: [
    "SPB Civil Work Cleaning Service serves homes, apartments and businesses across Varthur, Whitefield and nearby areas.",
    "Dirty sumps and tanks collect sludge, algae and bacteria that end up in the water you drink, cook and bathe with. We clean them properly, with a tested {steps}-step process and professional machines, so your family gets clean, safe water.",
    "Besides cleaning, we also handle pipe acid wash, waterproof grouting, waterproof paint and toilet cleaning, so one call takes care of your water and leak problems.",
  ],
  values: [
    "Clean, safe drinking water for every family",
    "Honest, fixed prices with no surprises",
    "Proper equipment and safe disinfectants",
    "On time, and we leave the site tidy",
  ],
  signs: [
    "Water smells or tastes odd",
    "Water looks cloudy or yellowish",
    "Sludge or particles in buckets",
    "It's been 6 months since the last clean",
  ],
};
