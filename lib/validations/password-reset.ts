import { z } from "zod";

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(254),
});

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i),
  password: z
    .string()
    .min(8, "Sandi minimal 8 karakter")
    .max(72, "Sandi maksimal 72 byte")
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72, {
      message: "Sandi maksimal 72 byte",
    }),
});
