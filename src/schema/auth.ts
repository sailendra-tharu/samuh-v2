import { z } from "zod";

export const userSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Email is required")
        .email("Invalid email address"),
    password: z
        .string()
        .min(1, "Password is required"),
});

export type User = z.infer<typeof userSchema>;