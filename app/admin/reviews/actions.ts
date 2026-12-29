"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { deleteReview, REVIEWS_TAG } from "@/lib/reviews";

// Server actions can be called directly, so check the login again here
// (the proxy already checked it for the page itself).
async function requireAdmin() {
  if (!isAdminAuthorized((await headers()).get("authorization"))) throw new Error("Not authorised");
}

export async function removeReview(formData: FormData) {
  await requireAdmin();
  await deleteReview(String(formData.get("id")));
  // Take it off the public pages right away.
  updateTag(REVIEWS_TAG);
}
