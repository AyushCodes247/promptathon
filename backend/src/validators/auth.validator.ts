import { z } from "zod";

const profileRoleSchema = z.enum(["elderly", "caregiver", "volunteer"]);

export const registerSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(120),
      email: z
        .string()
        .trim()
        .email()
        .max(255)
        .transform((value) => value.toLowerCase()),
      password: z.string().min(8).max(128),
      role: profileRoleSchema,
    })
    .strict(),
});

export const loginSchema = z.object({
  body: z
    .object({
      email: z
        .string()
        .trim()
        .email()
        .max(255)
        .transform((value) => value.toLowerCase()),
      password: z.string().min(1).max(128),
    })
    .strict(),
});

export const refreshSchema = z.object({
  body: z.object({}).strict(),
});

export type RegisterInput = z.infer<typeof registerSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
