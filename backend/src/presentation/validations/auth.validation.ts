import { z } from 'zod';
import { UserRole } from '../../domain/enums';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(64),
  role: z.enum([UserRole.USER, UserRole.NODE_OWNER])
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8)
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1)
});
