import { z } from "zod";

export const createRequestSchema = z.object({
  taskType: z
    .string()
    .trim()
    .min(2, "Please enter the type of assistance.")
    .max(80, "Task type cannot exceed 80 characters."),

  area: z
    .string()
    .trim()
    .min(2, "Please enter your area.")
    .max(160, "Area cannot exceed 160 characters."),

  privateAddress: z
    .string()
    .trim()
    .min(5, "Please enter your complete address."),
});

export type CreateRequestValues = z.infer<typeof createRequestSchema>;
