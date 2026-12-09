import { z } from "zod";

export const createCareLinkSchema = z.object({
  body: z
    .object({
      caregiverId: z.uuid(),
    })
    .strict(),
});

export const careLinkParamsSchema = z.object({
  params: z
    .object({
      elderId: z.uuid(),
    })
    .strict(),
});

export const removeCareLinkParamsSchema = z.object({
  params: z
    .object({
      otherUserId: z.uuid(),
    })
    .strict(),
});

export type CreateCareLinkInput = z.infer<typeof createCareLinkSchema>["body"];
