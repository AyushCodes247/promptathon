import { z } from "zod";

export const createRequestSchema = z.object({
  body: z
    .object({
      taskType: z.string().trim().min(2).max(80),
      area: z.string().trim().min(2).max(160),
      privateAddress: z.string().trim().min(5).max(1000),
    })
    .strict(),
});

export const requestParamsSchema = z.object({
  params: z
    .object({
      requestId: z.uuid(),
    })
    .strict(),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>["body"];
