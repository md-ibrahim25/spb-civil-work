import type { ReactNode } from "react";

// The site's header, footer and contact buttons. The content editor (/admin) fills the whole
// screen, so globals.css hides these on any page containing [data-site-editor].
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div data-site-chrome className="contents">
      {children}
    </div>
  );
}
