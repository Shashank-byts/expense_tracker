import { z } from "zod";

export const LoginSchema = z.object({
  email: z.email(),
  name: z.string().min(2).max(100).optional(), // only needed for first-time create
  password: z.string().min(8).max(100),
});

export type LoginInput = z.infer<typeof LoginSchema>;
