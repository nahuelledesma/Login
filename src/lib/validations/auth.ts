import { z } from "zod";

const emailSchema = z.string().trim().max(100).email();
const fullNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(60)
  .regex(/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u);

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1),
  })
  .strict();

export const registrationSchema = z
  .object({
    full_name: fullNameSchema,
    email: emailSchema,
    password: z.string().min(8),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

export const updatePasswordSchema = z
  .object({
    password: z.string().min(8),
    confirmPassword: z.string().min(8),
  })
  .strict()
  .refine((input) => input.password === input.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const appRedirectPathSchema = z
  .object({
    path: z.enum([
      "/auth/callback",
      "/dashboard",
      "/forgot-password",
      "/login",
      "/register",
      "/reset-password",
    ]),
  })
  .strict();

export const googleSignInSchema = z.object({}).strict();

export const authCallbackQuerySchema = z
  .object({
    code: z.string().min(1).max(4096).optional(),
    error: z.string().max(256).optional(),
    error_code: z.string().max(256).optional(),
    error_description: z.string().max(512).optional(),
    next: z
      .enum(["/dashboard", "/reset-password"])
      .optional(),
    state: z.string().max(512).optional(),
    type: z
      .enum(["signup", "invite", "magiclink", "recovery", "email_change", "email"])
      .optional(),
  })
  .strict();

export type AppRedirectPath = z.infer<typeof appRedirectPathSchema>["path"];