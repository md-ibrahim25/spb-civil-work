import type { Metadata } from "next";
import { NextStudio, metadata as studioMetadata } from "next-sanity/studio";
import config from "@/sanity.config";

// The content editor. Sign-in is handled by Sanity: only people invited to the Sanity
// project can open it. `data-site-editor` hides the site's header and footer (globals.css).

export { viewport } from "next-sanity/studio";
export const metadata: Metadata = { ...studioMetadata, title: "Website editor", robots: { index: false, follow: false } };

// Prerender /admin itself; the editor's inner addresses (/admin/structure/…) are handled in the browser.
export function generateStaticParams() {
  return [{ tool: [] }];
}

export default function AdminPage() {
  return (
    <div data-site-editor className="h-dvh">
      <NextStudio config={config} />
    </div>
  );
}
