import { z } from 'zod';

export const registerCustomerSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().optional(),
});

export const registerArtisanSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().optional(),
  craftTitle: z.string().min(2, 'Craft title is required (e.g. Master Woodcarver)'),
  bio: z.string().min(10, 'Artisan bio must be at least 10 characters'),
  region: z.string().min(2, 'Region or district is required (e.g. Channapatna)'),
  state: z.string().min(2, 'State is required (e.g. Karnataka)'),
  languagesSpoken: z.array(z.string()).default(['English']),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const updateArtisanProfileSchema = z.object({
  craftTitle: z.string().min(2).optional(),
  bio: z.string().min(10).optional(),
  region: z.string().min(2).optional(),
  state: z.string().min(2).optional(),
  languagesSpoken: z.array(z.string()).optional(),
  avatarUrl: z.string().url().optional(),
});
