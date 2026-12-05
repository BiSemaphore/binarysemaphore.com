"use server";

import { redirect } from "next/navigation";
import { createDocument, type CreateResult } from "@/lib/admin/documents";
import { adminBase } from "@/lib/admin/paths";

export type CreateState = CreateResult | { ok: null };

/**
 * Create from the list pages, then go straight to the editor.
 *
 * The redirect is the point: a created page with no body is a draft that does
 * nothing, so the useful next step is always writing it.
 */
export async function createAction(
  _prev: CreateState,
  formData: FormData,
): Promise<CreateState> {
  const collection = String(formData.get("collection") ?? "") as
    | "thread"
    | "channel"
    | "chapter";
  if (collection !== "thread" && collection !== "channel" && collection !== "chapter") {
    return { ok: false, error: "Unknown kind." };
  }

  // The subject picker is a listbox submitting through a hidden input, so the
  // browser's own required check no longer applies; check it here.
  if (collection === "channel" && !formData.get("scope")) {
    return { ok: false, error: "Pick a subject first." };
  }

  const result = await createDocument({
    collection,
    scope: (formData.get("scope") as string) || null,
    slug: String(formData.get("slug") ?? ""),
    title: String(formData.get("title") ?? ""),
  });

  if (!result.ok) return result;
  // adminBase, never a hard-coded /admin: on root.binarysemaphore.com the
  // proxy already maps / to /admin, and /admin/... would land on a 404.
  redirect(`${await adminBase()}/documents/${result.id}`);
}
