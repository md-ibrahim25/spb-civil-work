import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { cacheLife, cacheTag } from "next/cache";

// Customer reviews, stored in Upstash Redis (provisioned through the Vercel Marketplace).
//   review:<id>        hash with the review fields
//   reviews:approved   sorted set of ids shown on the site (score = submitted time)
// Reviews appear on the site as soon as they're sent. The client can delete spam or abuse at
// /admin/reviews. (The key keeps its old name from when reviews needed approval; an older
// version also used reviews:pending and reviews:hidden, which deleting still cleans up.)

export type Review = {
  id: string;
  name: string;
  area: string;
  service: string;
  rating: number;
  comment: string;
  // Private: shown only on the admin page, never on the public site.
  phone: string;
  createdAt: number;
};

export type PublicReview = Omit<Review, "phone">;

// Public pages read reviews through this tag; adding or deleting a review refreshes it.
export const REVIEWS_TAG = "reviews";

export function reviewsEnabled() {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL);
}

let client: Redis | null = null;
function redis() {
  client ??= Redis.fromEnv();
  return client;
}

const PUBLISHED = "reviews:approved";
const OLD_LISTS = ["reviews:pending", "reviews:hidden"];
const reviewKey = (id: string) => `review:${id}`;

function parse(raw: Record<string, unknown> | null): Review | null {
  if (!raw || !raw.id) return null;
  return {
    id: String(raw.id),
    name: String(raw.name ?? ""),
    area: String(raw.area ?? ""),
    service: String(raw.service ?? ""),
    rating: Number(raw.rating),
    comment: String(raw.comment ?? ""),
    phone: String(raw.phone ?? ""),
    createdAt: Number(raw.createdAt),
  };
}

async function load(ids: string[]): Promise<Review[]> {
  if (ids.length === 0) return [];
  const p = redis().pipeline();
  ids.forEach((id) => p.hgetall(reviewKey(id)));
  const rows = (await p.exec()) as (Record<string, unknown> | null)[];
  return rows.map(parse).filter((r): r is Review => r !== null);
}

export async function addReview(input: Omit<Review, "id" | "createdAt">) {
  const review: Review = { ...input, id: crypto.randomUUID(), createdAt: Date.now() };
  await redis()
    .multi()
    .hset(reviewKey(review.id), review)
    .zadd(PUBLISHED, { score: review.createdAt, member: review.id })
    .exec();
  return review.id;
}

// Reviews for the public site, newest first. Cached until the tag is updated.
export async function getPublishedReviews(): Promise<PublicReview[]> {
  "use cache";
  cacheTag(REVIEWS_TAG);
  cacheLife("hours");
  if (!reviewsEnabled()) return [];
  const reviews = await loadPublished();
  // Only public fields leave this function (no phone numbers).
  return reviews.map((r) => ({
    id: r.id,
    name: r.name,
    area: r.area,
    service: r.service,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
  }));
}

export function summarize(reviews: PublicReview[]) {
  const count = reviews.length;
  const average = count ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 0;
  return { count, average: Math.round(average * 10) / 10 };
}

async function loadPublished() {
  const ids = await redis().zrange<string[]>(PUBLISHED, 0, -1, { rev: true });
  return load(ids);
}

// Admin only (uncached, includes phone numbers).
export async function getAllReviews(): Promise<Review[]> {
  if (!reviewsEnabled()) return [];
  return loadPublished();
}

export async function deleteReview(id: string) {
  const tx = redis().multi();
  [PUBLISHED, ...OLD_LISTS].forEach((key) => tx.zrem(key, id));
  tx.del(reviewKey(id));
  await tx.exec();
}

// Spam protection: at most 3 reviews per IP address per day.
let limiter: Ratelimit | null = null;
export async function allowSubmission(ip: string) {
  limiter ??= new Ratelimit({ redis: redis(), limiter: Ratelimit.slidingWindow(3, "1 d"), prefix: "reviews:ratelimit" });
  const { success } = await limiter.limit(ip);
  return success;
}
