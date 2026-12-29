import { BeforeAfter } from "@/components/BeforeAfter";
import { CTABanner } from "@/components/Blocks";
import { JsonLd } from "@/components/JsonLd";
import { Picture, imageKey } from "@/components/Picture";
import { Container, PageHero, SectionHeading } from "@/components/Section";
import { getContent } from "@/lib/content";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Our Work: Sump & Tank Cleaning Photos",
  description:
    "Real before and after photos of water sump and overhead tank cleaning jobs in Varthur and east Bengaluru.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const { pages, beforeAfterPairs, gallery, videos } = await getContent();
  return (
    <>
      <PageHero {...pages.gallery} />

      {beforeAfterPairs.length > 0 && (
      <section className="py-20 sm:py-24">
        <Container>
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {beforeAfterPairs.map((pair, i) => (
              <li key={`${imageKey(pair.before)}-${i}`} className="reveal">
                <BeforeAfter before={pair.before} after={pair.after} alt={pair.label} eager={i < 3} />
                <p className="mt-3 text-center font-semibold text-ink">{pair.label}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      )}

      {videos.length > 0 && (
        <section className="py-20 sm:py-24">
          <Container>
            <SectionHeading eyebrow="Videos" title="Watch us at work" />
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {videos.map((v) => (
                <li key={v.youtubeId} className="reveal">
                  <div className="relative aspect-video overflow-hidden rounded-3xl bg-night shadow-sm ring-1 ring-slate-200">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`}
                      title={v.title}
                      loading="lazy"
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  </div>
                  <p className="mt-3 text-center font-semibold text-ink">{v.title}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {gallery.length > 0 && (
      <section className="bg-surface py-20 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Gallery" title="More from our jobs" />
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {gallery.map((g, i) => (
              <li key={`${imageKey(g.src)}-${i}`} className="reveal">
                <figure className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <Picture
                      src={g.src}
                      alt={g.alt}
                      fill
                      sizes="(min-width: 1024px) 280px, 50vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-white ${
                        g.stage === "Before" ? "bg-night/80 backdrop-blur" : "bg-whatsapp"
                      }`}
                    >
                      {g.stage}
                    </span>
                  </div>
                  <figcaption className="flex items-center justify-between gap-2 px-4 py-3">
                    <span className="text-sm font-semibold text-ink">{g.caption}</span>
                    <span className="hidden rounded-full bg-water-light px-2.5 py-0.5 text-xs font-bold text-brand sm:inline">
                      {g.category}
                    </span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      )}

      <CTABanner />
      <JsonLd data={breadcrumbSchema([{ name: "Our Work", path: "/gallery" }])} />
    </>
  );
}
