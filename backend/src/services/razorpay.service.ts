import Razorpay from 'razorpay';
import crypto from 'crypto';
import { config } from '../config/index.js';

let razorpayClient: any = null;

if (config.razorpay.keyId && config.razorpay.keySecret) {
  razorpayClient = new (Razorpay as any)({
    key_id: config.razorpay.keyId,
    key_secret: config.razorpay.keySecret,
  });
}

export const getRazorpayClient = () => {
  if (!razorpayClient && config.razorpay.keyId && config.razorpay.keySecret) {
    razorpayClient = new (Razorpay as any)({
      key_id: config.razorpay.keyId,
      key_secret: config.razorpay.keySecret,
    });
  }
  return razorpayClient;
};

export const createRazorpayOrder = async (
  amountInRupees: number,
  receipt: string,
  notes: Record<string, string> = {}
) => {
  const client = getRazorpayClient();
  if (!client) {
    throw new Error('Razorpay client is not initialized. Please verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');
  }

  // Razorpay accepts amount in paise (1 INR = 100 paise) as an integer
  const amountInPaise = Math.round(amountInRupees * 100);

  // Ensure receipt is maximum 40 characters
  const sanitizedReceipt = receipt.substring(0, 40);

  const options = {
    amount: amountInPaise,
    currency: 'INR',
    receipt: sanitizedReceipt,
    notes,
  };

  const order = await client.orders.create(options);
  return order;
};

export const verifyPaymentSignature = (
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean => {
  if (!config.razorpay.keySecret) {
    return false;
  }

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const generatedSignature = crypto
    .createHmac('sha256', config.razorpay.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const genBuf = Buffer.from(generatedSignature, 'utf8');
  const sigBuf = Buffer.from(razorpaySignature, 'utf8');

  if (genBuf.length !== sigBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(genBuf, sigBuf);
};
