import  z  from "zod/v3";

export const LoginSchema = z.object({
  email: z
    .string()
    .min(1, "Please enter your email")
    .email("Please enter a valid email address"),

  password: z
    .string()
    .min(1, "Please enter your password")
    .min(8, "Password must be at least 8 characters"),
});

export const UserSchema = z.object({
  id: z.union([z.string(), z.number()]),
  email: z.string().email(),
  name: z.string(),
  role: z.string().optional(),
});

export const AuthResponseSchema = z.object({
  message: z.string().optional(),
  accessToken: z.string().optional(),
  access_token: z.string().optional(),
  token: z.string().optional(),
  user: UserSchema,
});

export type LoginFormValues = z.infer<typeof LoginSchema>;
export type User = z.infer<typeof UserSchema>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;