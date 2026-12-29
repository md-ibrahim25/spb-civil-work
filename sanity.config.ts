"use client";

// The content editor at /admin (Sanity Studio, embedded in the site).
// Everyone who should edit the website needs a Sanity account invited to the project
// (sanity.io/manage → the project → Members).

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

// Every document already exists (created by scripts/seed-sanity.mjs) and is fixed:
// the editor changes and publishes them, but can't add, duplicate or delete them.
const allowedActions = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name: "spb-website",
  title: "SPB Cleaning: website editor",
  basePath: "/admin",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    templates: () => [],
  },
  plugins: [structureTool({ structure, title: "Website" })],
  document: {
    actions: (prev) => prev.filter(({ action }) => action !== undefined && allowedActions.has(action)),
    newDocumentOptions: () => [],
  },
});
