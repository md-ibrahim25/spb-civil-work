import { defineArrayMember, defineField, defineType, type Rule, type StringRule } from "sanity";

// What the client can edit at /admin. Every document here is created by the seed script
// (scripts/seed-sanity.mjs) and is fixed: the editor can change and publish, not add or
// delete documents. lib/content.ts reads these fields; keep the names in step with it.

const PRICE_WORDS =
  "You can write {from}, {sumpFrom}, {tankFrom}, {largestSump}, {largestTank}, {sumpPriceList} or {tankPriceList} and the website fills in the current price.";

const kannada = (name: string, title: string) =>
  defineField({ name, title: `${title} (Kannada)`, type: "string" });

const photo = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: "image",
    description: description ?? "Click the crop icon after uploading to choose the part of the photo that must always stay visible.",
    options: { hotspot: true },
  });

const lines = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: "array", of: [defineArrayMember({ type: "string" })], description });

const paragraphs = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: "array", of: [defineArrayMember({ type: "text", rows: 3 })], description });

const titleText = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: "array",
    description,
    of: [
      defineArrayMember({
        type: "object",
        fields: [
          defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
          defineField({ name: "text", title: "Text", type: "text", rows: 2 }),
        ],
        preview: { select: { title: "title", subtitle: "text" } },
      }),
    ],
  });

const faqList = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "array",
    description: PRICE_WORDS,
    of: [
      defineArrayMember({
        type: "object",
        fields: [
          defineField({ name: "q", title: "Question", type: "string", validation: (r) => r.required() }),
          defineField({ name: "a", title: "Answer", type: "text", rows: 3, validation: (r) => r.required() }),
        ],
        preview: { select: { title: "q", subtitle: "a" } },
      }),
    ],
  });

const priceList = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "array",
    description: "One row per size, smallest first. The last row is used as the largest size we have a price for.",
    validation: (r) => r.required().min(1),
    of: [
      defineArrayMember({
        type: "object",
        fields: [
          defineField({ name: "label", title: "Size", type: "string", description: "For example: 3,000 – 4,000 L", validation: (r) => r.required() }),
          defineField({ name: "price", title: "Price (₹)", type: "number", validation: (r) => r.required().integer().positive() }),
        ],
        preview: {
          select: { title: "label", price: "price" },
          prepare: ({ title, price }) => ({ title, subtitle: price ? `₹${Number(price).toLocaleString("en-IN")}` : "No price" }),
        },
      }),
    ],
  });

const tenDigits = (r: StringRule) =>
  r.custom((value: unknown) =>
    !value || String(value).replace(/\D/g, "").length === 10 ? true : "Enter a 10-digit mobile number",
  );

const time = (r: StringRule) =>
  r.custom((value: unknown) => (!value || /^\d{2}:\d{2}$/.test(String(value)) ? true : "Use 24-hour time, e.g. 08:00 or 19:00"));

// Banner and heading at the top of a page.
const headingFields = [
  photo("image", "Banner photo", "Wide photo at the top of the page. Click the crop icon to choose the part that must stay visible."),
  defineField({ name: "eyebrow", title: "Small label above the heading", type: "string" }),
  defineField({ name: "title", title: "Heading", type: "string" }),
  kannada("titleKn", "Heading"),
  defineField({ name: "intro", title: "Text under the heading", type: "text", rows: 2 }),
];

const pageHeading = (name: string, title: string) =>
  defineField({ name, title, type: "object", options: { collapsible: true, collapsed: true }, fields: headingFields });

export const schemaTypes = [
  defineType({
    name: "siteSettings",
    title: "Business details",
    type: "document",
    groups: [
      { name: "contact", title: "Contact", default: true },
      { name: "about", title: "About the business" },
      { name: "links", title: "Google & social links" },
      { name: "lists", title: "Lists on the home page" },
    ],
    fields: [
      { ...lines("phones", "Phone numbers", "10-digit mobile numbers. The first one is shown in the header and on the call buttons."), group: "contact" },
      defineField({ name: "whatsapp", title: "WhatsApp number", type: "string", group: "contact", description: "Receives booking requests from the website.", validation: tenDigits }),
      defineField({ name: "email", title: "Email", type: "string", group: "contact" }),
      { ...lines("address", "Address (one line per row)"), group: "contact" },
      defineField({ name: "addressKn", title: "Address (Kannada)", type: "string", group: "contact" }),
      defineField({ name: "hours", title: "Working hours (as shown on the website)", type: "string", group: "contact", description: "For example: Mon – Sun, 8:00 am – 7:00 pm" }),
      defineField({ name: "opens", title: "Opens at (for Google)", type: "string", group: "contact", description: "24-hour time, e.g. 08:00", validation: time }),
      defineField({ name: "closes", title: "Closes at (for Google)", type: "string", group: "contact", description: "24-hour time, e.g. 19:00", validation: time }),
      defineField({ name: "mapQuery", title: "Map search (for the map and directions)", type: "string", group: "contact" }),
      defineField({ name: "latitude", title: "Map pin latitude", type: "number", group: "contact", description: "Optional. In Google Maps, right-click the pin: the first number." }),
      defineField({ name: "longitude", title: "Map pin longitude", type: "number", group: "contact", description: "Optional. The second number." }),
      defineField({ name: "tagline", title: "Tagline", type: "string", group: "about" }),
      { ...kannada("taglineKn", "Tagline"), group: "about" },
      defineField({ name: "description", title: "Short description (footer and Google)", type: "text", rows: 3, group: "about" }),
      defineField({ name: "googleReviewUrl", title: "Google 'write a review' link", type: "url", group: "links", description: "Shows a 'Review us on Google' button." }),
      defineField({ name: "googleMapsUrl", title: "Google Maps / Business Profile page", type: "url", group: "links" }),
      defineField({ name: "facebookUrl", title: "Facebook page", type: "url", group: "links" }),
      defineField({ name: "instagramUrl", title: "Instagram page", type: "url", group: "links" }),
      defineField({ name: "youtubeUrl", title: "YouTube channel", type: "url", group: "links" }),
      { ...titleText("trustPoints", "Reasons to trust us (strip under the home banner)"), group: "lists" },
      { ...titleText("audiences", "Who we help"), group: "lists" },
      { ...titleText("bookingSteps", "How booking works"), group: "lists" },
    ],
    preview: { prepare: () => ({ title: "Business details" }) },
  }),

  defineType({
    name: "pricing",
    title: "Prices",
    type: "document",
    fields: [
      priceList("sumpPrices", "Sump cleaning prices"),
      priceList("tankPrices", "Tank cleaning prices"),
      lines("notes", "Notes under the price tables", PRICE_WORDS),
      lines("included", "What every cleaning includes"),
      defineField({ name: "sizeHelp", title: "Help text in the price checker", type: "text", rows: 2 }),
    ],
    preview: { prepare: () => ({ title: "Prices" }) },
  }),

  defineType({
    name: "service",
    title: "Service",
    type: "document",
    groups: [
      { name: "card", title: "Card & photo", default: true },
      { name: "page", title: "Service page" },
    ],
    fields: [
      defineField({ name: "slug", title: "Web address", type: "string", readOnly: true, group: "card", description: "Fixed: /services/<this>" }),
      defineField({ name: "title", title: "Name", type: "string", group: "card", validation: (r) => r.required() }),
      { ...kannada("titleKn", "Name"), group: "card" },
      { ...photo("image", "Photo"), group: "card" },
      defineField({ name: "summary", title: "Short description", type: "text", rows: 3, group: "card", description: PRICE_WORDS }),
      { ...lines("points", "Key points"), group: "card" },
      defineField({ name: "price", title: "Price label", type: "string", group: "card", description: `For example "From {sumpFrom}" or "Price on inspection". ${PRICE_WORDS}` }),
      defineField({ name: "heading", title: "Page heading", type: "string", group: "page" }),
      { ...paragraphs("intro", "Page introduction (one paragraph per row)", PRICE_WORDS), group: "page" },
      { ...lines("signs", "'When do you need this?' signs"), group: "page" },
      { ...faqList("faqs", "Questions & answers"), group: "page" },
      defineField({ name: "seoTitle", title: "Google title", type: "string", group: "page", description: `The title shown in Google results (about 60 characters). ${PRICE_WORDS}` }),
      defineField({ name: "metaDescription", title: "Google description", type: "text", rows: 3, group: "page", description: `The text under the title in Google results (about 155 characters). ${PRICE_WORDS}` }),
    ],
    preview: { select: { title: "title", subtitle: "price", media: "image" } },
  }),

  defineType({
    name: "process",
    title: "Cleaning steps & equipment",
    type: "document",
    fields: [
      defineField({
        name: "steps",
        title: "Cleaning steps",
        type: "array",
        of: [
          defineArrayMember({
            type: "object",
            fields: [
              defineField({ name: "title", title: "Step", type: "string", validation: (r) => r.required() }),
              kannada("titleKn", "Step"),
              defineField({ name: "text", title: "Description", type: "text", rows: 2 }),
            ],
            preview: { select: { title: "title", subtitle: "text" } },
          }),
        ],
      }),
      defineField({
        name: "equipment",
        title: "Equipment",
        type: "array",
        of: [
          defineArrayMember({
            type: "object",
            fields: [
              defineField({ name: "name", title: "Machine", type: "string", validation: (r) => r.required() }),
              defineField({ name: "text", title: "What it does", type: "string" }),
            ],
            preview: { select: { title: "name", subtitle: "text" } },
          }),
        ],
      }),
    ],
    preview: { prepare: () => ({ title: "Cleaning steps & equipment" }) },
  }),

  defineType({
    name: "faqs",
    title: "Questions & answers",
    type: "document",
    fields: [faqList("items", "Questions & answers (home and prices pages)")],
    preview: { prepare: () => ({ title: "Questions & answers" }) },
  }),

  defineType({
    name: "area",
    title: "Service area",
    type: "document",
    fields: [
      defineField({ name: "slug", title: "Web address", type: "string", readOnly: true, description: "Fixed: /areas/<this>" }),
      defineField({ name: "name", title: "Area name", type: "string", validation: (r) => r.required() }),
      kannada("nameKn", "Area name"),
      defineField({ name: "intro", title: "Text about this area", type: "text", rows: 4, description: "Write something specific to this area; Google ignores pages that all say the same thing." }),
    ],
    preview: { select: { title: "name", subtitle: "nameKn" } },
  }),

  defineType({
    name: "gallery",
    title: "Gallery & videos",
    type: "document",
    fields: [
      defineField({
        name: "pairs",
        title: "Before / after sliders",
        type: "array",
        description: "Both photos must be of the same tank or sump. The first slider is also shown on the home page.",
        of: [
          defineArrayMember({
            type: "object",
            fields: [
              defineField({ name: "label", title: "Label", type: "string", validation: (r) => r.required() }),
              { ...photo("before", "Before photo"), validation: (r: Rule) => r.required() },
              { ...photo("after", "After photo"), validation: (r: Rule) => r.required() },
            ],
            preview: { select: { title: "label", media: "after" } },
          }),
        ],
      }),
      defineField({
        name: "photos",
        title: "Photos",
        type: "array",
        description: "Real photos from jobs only. Drag to reorder.",
        options: { layout: "grid" },
        of: [
          defineArrayMember({
            type: "object",
            fields: [
              { ...photo("image", "Photo"), validation: (r: Rule) => r.required() },
              defineField({ name: "caption", title: "Caption", type: "string" }),
              defineField({ name: "alt", title: "Description for blind visitors and Google", type: "string", description: "Describe what's in the photo, e.g. 'Blue overhead tank with sludge before cleaning'." }),
              defineField({ name: "stage", title: "Before or after?", type: "string", options: { list: ["Before", "After"], layout: "radio", direction: "horizontal" }, initialValue: "After" }),
              defineField({ name: "category", title: "Tank or sump?", type: "string", options: { list: ["Tank", "Sump"], layout: "radio", direction: "horizontal" }, initialValue: "Tank" }),
            ],
            preview: { select: { title: "caption", subtitle: "stage", media: "image" } },
          }),
        ],
      }),
      defineField({
        name: "videos",
        title: "Videos",
        type: "array",
        description: "Upload the video to YouTube first, then paste its link here.",
        of: [
          defineArrayMember({
            type: "object",
            fields: [
              defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
              defineField({
                name: "url",
                title: "YouTube link",
                type: "url",
                validation: (r) =>
                  r.required().custom((value: unknown) =>
                    /(youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)[\w-]{11}/.test(String(value ?? "")) ? true : "Paste a YouTube video link",
                  ),
              }),
            ],
            preview: { select: { title: "title", subtitle: "url" } },
          }),
        ],
      }),
    ],
    preview: { prepare: () => ({ title: "Gallery & videos" }) },
  }),

  defineType({
    name: "pages",
    title: "Pages: banners & headings",
    type: "document",
    fields: [
      defineField({
        name: "home",
        title: "Home page",
        type: "object",
        options: { collapsible: true, collapsed: false },
        fields: [
          photo("image", "Banner photo"),
          defineField({ name: "badge", title: "Small heading above the slogan", type: "string", description: "Google reads this as the page's main heading: keep 'sump & tank cleaning' and the area in it." }),
          lines("slogan", "Slogan (one line per row; the last line is highlighted)"),
          defineField({ name: "intro", title: "Text under the slogan", type: "text", rows: 3, description: PRICE_WORDS }),
          photo("whyUsImage", "Photo in 'Why choose us'"),
        ],
      }),
      pageHeading("services", "Services page"),
      pageHeading("pricing", "Prices page"),
      pageHeading("gallery", "Our Work page"),
      pageHeading("reviews", "Reviews page"),
      defineField({
        name: "about",
        title: "About page",
        type: "object",
        options: { collapsible: true, collapsed: true },
        fields: [
          ...headingFields,
          paragraphs("story", "Our story (one paragraph per row)"),
          lines("values", "What we stand for"),
          lines("signs", "Signs your sump or tank needs cleaning"),
        ],
      }),
      pageHeading("contact", "Contact page"),
      pageHeading("areas", "Areas page (also used on each area's page)"),
    ],
    preview: { prepare: () => ({ title: "Pages: banners & headings" }) },
  }),
];

// Documents with one fixed copy each (id = type name).
export const singletonTypes = ["siteSettings", "pricing", "process", "faqs", "gallery", "pages"];
