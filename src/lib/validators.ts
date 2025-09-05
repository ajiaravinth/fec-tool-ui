import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).optional(),
  displayName: z.string().min(1).max(255).optional(),
  role: z.string().min(1).max(8).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const updateUserSchema = z.object({
  displayName: z.string().min(1).max(255).optional(),
  isActive: z.boolean().optional(),
  roles: z.array(z.string()).optional(), // admin can set roles
});
