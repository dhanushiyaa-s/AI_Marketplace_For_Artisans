import { z } from 'zod';

export const wishlistParamsSchema = z.object({
  productId: z.string().uuid({ message: 'Valid product UUID is required' }),
});

export type WishlistParamsInput = z.infer<typeof wishlistParamsSchema>;
