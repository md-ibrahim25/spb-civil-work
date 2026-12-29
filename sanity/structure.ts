import type { StructureResolver } from "sanity/structure";

// The editor's left-hand menu, in the order the client is most likely to need it.
export const structure: StructureResolver = (S) => {
  const single = (id: string, title: string) =>
    S.listItem().title(title).id(id).child(S.document().schemaType(id).documentId(id).title(title));

  return S.list()
    .title("Website")
    .items([
      single("pricing", "Prices"),
      single("gallery", "Gallery & videos"),
      single("siteSettings", "Business details"),
      S.divider(),
      S.listItem()
        .title("Services")
        .id("services")
        .child(S.documentTypeList("service").title("Services").defaultOrdering([{ field: "_createdAt", direction: "asc" }])),
      single("pages", "Pages: banners & headings"),
      single("faqs", "Questions & answers"),
      single("process", "Cleaning steps & equipment"),
      S.listItem()
        .title("Service areas")
        .id("areas")
        .child(S.documentTypeList("area").title("Service areas").defaultOrdering([{ field: "_createdAt", direction: "asc" }])),
    ]);
};
