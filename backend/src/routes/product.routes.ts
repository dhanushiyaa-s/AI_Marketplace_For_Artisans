import { Router } from 'express';
import multer from 'multer';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  proxyProductVisionCheck,
} from '../controllers/product.controller.js';
import {
  createProductReview,
  getProductReviews,
} from '../controllers/review.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { createProductSchema, updateProductSchema } from '../schemas/product.schemas.js';
import { createReviewSchema } from '../schemas/review.schemas.js';
import { Role } from '@prisma/client';

const router = Router();

// Configure Multer for memory buffer uploads (max 10MB, images only)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, WEBP) are allowed.'));
    }
  },
});

router.get('/', getProducts);
router.get('/:id', getProductById);

// Artisan product management
router.post('/vision-check', authenticate, requireRole(Role.ARTISAN), proxyProductVisionCheck);

router.post(
  '/',
  authenticate,
  requireRole(Role.ARTISAN),
  validateRequest(createProductSchema),
  createProduct
);

router.put(
  '/:id',
  authenticate,
  requireRole([Role.ARTISAN, Role.ADMIN]),
  validateRequest(updateProductSchema),
  updateProduct
);

router.delete(
  '/:id',
  authenticate,
  requireRole([Role.ARTISAN, Role.ADMIN]),
  deleteProduct
);

router.post(
  '/:id/images',
  authenticate,
  requireRole([Role.ARTISAN, Role.ADMIN]),
  upload.single('image'),
  uploadProductImage
);

// Review routes - ONLY CUSTOMERS can write reviews
router.get('/:id/reviews', getProductReviews);
router.post(
  '/:id/reviews',
  authenticate,
  requireRole(Role.CUSTOMER),
  validateRequest(createReviewSchema),
  createProductReview
);

export default router;
