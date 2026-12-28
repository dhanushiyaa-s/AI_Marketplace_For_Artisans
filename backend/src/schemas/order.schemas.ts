import { z } from 'zod';

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid('Valid product ID required'),
        quantity: z.number().int().positive('Quantity must be at least 1'),
      })
    )
    .min(1, 'Order must contain at least one item'),
  shippingAddress: z.string().min(5, 'Valid shipping address is required'),
  paymentMethod: z.enum(['COD', 'cod', 'CASHFREE', 'cashfree']).optional(),
});

export const verifyCashfreePaymentSchema = z.object({
  orderId: z.string().uuid('Valid order ID is required'),
  cashfreeOrderId: z.string().min(1, 'Cashfree order ID is required'),
});
