import { z } from "zod";

export const MAX_TITLE = 200;
export const MAX_CONTENT_BYTES = 1_000_000; // ~1 MB of editor JSON

export const titleSchema = z
  .string()
  .trim()
  .min(1, "Title can't be empty.")
  .max(MAX_TITLE, `Title must be ${MAX_TITLE} characters or fewer.`);

export const createDocSchema = z.object({ title: titleSchema.optional() });

export const updateDocSchema = z
  .object({
    title: titleSchema.optional(),
    content: z
      .object({ type: z.literal("doc") })
      .passthrough()
      .optional(),
  })
  .refine((v) => v.title !== undefined || v.content !== undefined, "Nothing to update.")
  .refine(
    (v) => v.content === undefined || JSON.stringify(v.content).length <= MAX_CONTENT_BYTES,
    "Document is too large to save (1 MB limit)."
  );

export const shareSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  role: z.enum(["VIEW", "EDIT"]).default("EDIT"),
});
