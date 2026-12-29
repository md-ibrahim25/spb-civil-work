import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ConfirmSubmit } from "@/components/ConfirmSubmit";
import { Stars } from "@/components/Reviews";
import { Container } from "@/components/Section";
import { services } from "@/content/services";
import { getAllReviews, reviewsEnabled, type Review } from "@/lib/reviews";
import { removeReview } from "./actions";

export const metadata: Metadata = {
  title: "Manage reviews",
  robots: { index: false, follow: false },
};

const serviceTitle = (slug: string) => services.find((s) => s.slug === slug)?.title ?? "Other";
const when = (ms: number) =>
  new Date(ms).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

function AdminReview({ review }: { review: Review }) {
  return (
    <li className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Stars rating={review.rating} />
        <span className="text-sm text-muted">{when(review.createdAt)}</span>
      </div>
      <p className="mt-3 whitespace-pre-line text-ink">{review.comment}</p>
      <p className="mt-3 text-sm text-muted">
        <strong className="text-ink">{review.name}</strong>
        {review.area && ` · ${review.area}`} · {serviceTitle(review.service)}
        {review.phone && (
          <>
            {" · "}
            <a href={`tel:+91${review.phone}`} className="font-semibold text-brand">
              {review.phone}
            </a>
          </>
        )}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <form action={removeReview}>
          <input type="hidden" name="id" value={review.id} />
          <ConfirmSubmit
            message={`Delete ${review.name}'s review? It will be removed from the website permanently.`}
            className="rounded-xl px-4 py-2 text-sm font-bold text-alert hover:bg-alert/10"
          >
            Delete
          </ConfirmSubmit>
        </form>
      </div>
    </li>
  );
}

async function ReviewLists() {
  await connection(); // always read fresh data, never cache this page
  if (!reviewsEnabled()) {
    return <p className="rounded-2xl bg-white p-6 text-muted ring-1 ring-slate-200">The reviews database isn&apos;t connected yet.</p>;
  }
  const reviews = await getAllReviews();
  return (
    <section>
      <h2 className="font-display text-2xl font-extrabold text-ink">
        On the website <span className="text-muted">({reviews.length})</span>
      </h2>
      {reviews.length ? (
        <ul className="mt-4 space-y-4">
          {reviews.map((r) => (
            <AdminReview key={r.id} review={r} />
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-muted">No reviews yet.</p>
      )}
    </section>
  );
}

export default function AdminReviewsPage() {
  return (
    <section className="bg-surface py-16">
      <Container className="max-w-3xl">
        <h1 className="font-display text-4xl font-black text-ink">Manage reviews</h1>
        <p className="mt-2 text-muted">
          Reviews appear on the website as soon as customers send them. Delete any that are spam or abusive. Mobile
          numbers are private and shown only here.
        </p>
        <div className="mt-10">
          <Suspense fallback={<p className="text-muted">Loading reviews…</p>}>
            <ReviewLists />
          </Suspense>
        </div>
      </Container>
    </section>
  );
}
