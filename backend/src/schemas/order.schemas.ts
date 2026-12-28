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
  paymentMethod: z.enum(['COD', 'cod', 'RAZORPAY', 'razorpay']).optional(),
});

export const verifyRazorpayPaymentSchema = z.object({
  orderId: z.string().uuid('Valid order ID is required'),
  razorpayOrderId: z.string().min(1, 'Razorpay order ID is required'),
  razorpayPaymentId: z.string().min(1, 'Razorpay payment ID is required'),
  razorpaySignature: z.string().min(1, 'Razorpay signature is required'),
});
