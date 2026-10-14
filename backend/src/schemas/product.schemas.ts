import { z } from 'zod';

export const createProductSchema = z.object({
  title: z.string().min(3, 'Product title must be at least 3 characters'),
  description: z.string().min(10, 'Product description must be at least 10 characters'),
  price: z.number().positive('Price must be greater than 0'),
  stockQuantity: z.number().int().min(0, 'Stock cannot be negative'),
  categoryId: z.string().uuid('Valid Category ID is required'),
  materials: z.array(z.string()).min(1, 'At least one material must be specified'),
  originState: z.string().min(2, 'Origin state is required'),
  dimensions: z.string().optional(),
  imageUrl: z.string().optional(),
});

export const updateProductSchema = createProductSchema.partial();
