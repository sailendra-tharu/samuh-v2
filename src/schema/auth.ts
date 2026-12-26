import z from "zod/v3";


export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const AuthResponseSchema = z.object({
  user: z.object({
    id: z.string(),
    email: z.string().email(),
    name: z.string(),
    role: z.string(),
  }),
  accessToken: z.string().optional(),
});

export type User = z.infer<typeof LoginSchema>;

export type AuthResponse = z.infer<typeof AuthResponseSchema>;