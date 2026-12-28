import { z } from 'zod';

export const registerCustomerSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().optional(),
});

export const registerArtisanSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().optional(),
  craftTitle: z.string().min(2).optional().default('Artisan'),
  bio: z.string().min(5, 'Artisan bio must be at least 5 characters'),
  originalBio: z.string().optional(),
  originalLanguage: z.string().optional(),
  translatedBio: z.string().optional(),
  enhancedBio: z.string().optional(),
  region: z.string().min(2, 'Region or district is required (e.g. Channapatna)'),
  state: z.string().min(2, 'State is required (e.g. Karnataka)'),
  languagesSpoken: z.array(z.string()).default(['English']),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
  expectedRole: z.enum(['CUSTOMER', 'ARTISAN', 'ADMIN']).optional(),
});

export const updateArtisanProfileSchema = z.object({
  craftTitle: z.string().min(2).optional(),
  bio: z.string().min(5).optional(),
  originalBio: z.string().optional(),
  originalLanguage: z.string().optional(),
  translatedBio: z.string().optional(),
  enhancedBio: z.string().optional(),
  region: z.string().min(2).optional(),
  state: z.string().min(2).optional(),
  languagesSpoken: z.array(z.string()).optional(),
  avatarUrl: z.string().url().optional(),
});
