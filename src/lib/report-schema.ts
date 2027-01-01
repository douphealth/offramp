import { z } from "zod";

/** What the message forms may send. The texts are shown to the visitor. */
export const reportSchema = z
  .object({
    kind: z.enum(["issue", "request"]),
    page: z.string().regex(/^\/[^\s?#]{0,299}$/),
    message: z
      .string()
      .trim()
      .min(5, "Please write at least five characters.")
      .max(2000, "Please keep the message to 2,000 characters."),
    // A field that people cannot see. Only robots fill it in.
    website: z.string().max(0, "This message was not accepted.").default(""),
  })
  .transform(({ kind, page, message }) => ({ kind, page, message }));
