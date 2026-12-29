import type { Metadata } from "next";
import { Container, PageHero } from "@/components/Section";

// Staff entry point (linked as "Staff login" in the footer). The two admin areas have
// separate logins, so this page explains which is which. Plain <a> links, not <Link>:
// the editor is a separate app and /admin/reviews asks for a password, so neither
// should be prefetched.

export const metadata: Metadata = {
  title: "Staff login",
  robots: { index: false, follow: false },
};

const areas = [
  {
    href: "/admin",
    title: "Edit website",
    text: "Change prices, text, photos, videos, phone numbers and page banners.",
    login: "Sign in with your editor account (Google or email), as invited.",
    icon: (
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    ),
  },
  {
    href: "/admin/reviews",
    title: "Approve reviews",
    text: "Approve, hide or delete customer reviews before they appear on the website.",
    login: "Use the admin username and password.",
    icon: (
      <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z" />
    ),
  },
];

export default function LoginPage() {
  return (
    <>
      <PageHero eyebrow="Staff" title="Staff login" intro="For the SPB team. Choose what you'd like to do." />
      <section className="py-16">
        <Container>
          <ul className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
            {areas.map((a) => (
              <li key={a.href}>
                <a
                  href={a.href}
                  className="group flex h-full flex-col rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-brand"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      {a.icon}
                    </svg>
                  </span>
                  <span className="mt-5 font-display text-2xl font-bold text-ink">{a.title}</span>
                  <span className="mt-2 text-muted">{a.text}</span>
                  <span className="mt-4 text-sm text-muted">{a.login}</span>
                  <span className="mt-auto pt-6 font-semibold text-brand group-hover:underline">Open →</span>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
