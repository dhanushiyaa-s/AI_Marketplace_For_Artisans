import { getFloatSetting } from './settings.service.js';
import { PrismaClient, ModerationStatus, RiskLevel, ProductStatus } from '@prisma/client';
import { config } from '../config/index.js';
import { moderationConfig, detectOffPlatformContacts } from '../config/moderation.config.js';

const prisma = new PrismaClient();

export interface ContentModerationResult {
  riskScore: number;
  riskLevel: RiskLevel;
  moderationStatus: ModerationStatus;
  reasons: string[];
  isApproved: boolean;
}

export interface ProductModerationResult {
  riskScore: number;
  riskLevel: RiskLevel;
  moderationStatus: ModerationStatus;
  productStatus: ProductStatus;
  reasons: string[];
  autoApproved: boolean;
}

export interface ArtisanModerationResult {
  riskScore: number;
  riskLevel: RiskLevel;
  verificationStatus: ModerationStatus;
  isVerified: boolean;
  reasons: string[];
}

export class ModerationService {
  /**
   * Helper to execute HTTP request to ai-service with timeout protection.
   */
  private static async callAiService<T>(endpoint: string, body: any): Promise<T | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), moderationConfig.aiModerationTimeoutMs);

    try {
      const response = await fetch(`${config.aiServiceUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(config.internalApiKey ? { 'X-Internal-API-Key': config.internalApiKey } : {}),
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        return null;
      }

      return (await response.json()) as T;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Evaluates text content (reviews, comments, notes) for safety and policy compliance.
   */
  static async evaluateContent(
    content: string,
    contentType: 'review' | 'comment' | 'description' | 'note' = 'review',
    context: Record<string, any> = {}
  ): Promise<ContentModerationResult> {
    const reasons: string[] = [];

    // 1. Deterministic Rule Checks (Off-platform contact leaks, payment bypass)
    const contactCheck = detectOffPlatformContacts(content);
    if (contactCheck.hasContactLeak) {
      reasons.push(...contactCheck.matches);
    }

    // 2. AI Semantic Moderation
    const aiResult = await this.callAiService<{
      is_violating: boolean;
      risk_score: number;
      risk_level: string;
      categories: string[];
      reasons: string[];
    }>('/api/v1/moderate/content', {
      content,
      content_type: contentType,
      context,
    });

    let riskScore = 0.0;
    let riskLevel: RiskLevel = RiskLevel.LOW;

    if (contactCheck.hasContactLeak) {
      // Deterministic contact breach gets immediate high risk
      riskScore = 0.85;
      riskLevel = RiskLevel.HIGH;
    } else if (aiResult) {
      riskScore = aiResult.risk_score;
      reasons.push(...aiResult.reasons);
      const lowRisk = await getFloatSetting('AUTO_APPROVE_RISK_THRESHOLD', moderationConfig.lowRiskThreshold);
      const highRisk = await getFloatSetting('MODERATION_HIGH_RISK_THRESHOLD', moderationConfig.highRiskThreshold);
      if (riskScore < lowRisk) {
        riskLevel = RiskLevel.LOW;
      } else if (riskScore > highRisk) {
        riskLevel = RiskLevel.HIGH;
      } else {
        riskLevel = RiskLevel.MEDIUM;
      }
    } else {
      // If AI service is down and no contact leak, default to safe review or review queue
      riskScore = 0.50;
      riskLevel = RiskLevel.MEDIUM;
      reasons.push('AI moderation service unavailable; forwarded to admin review');
    }

    const isApproved = riskLevel === RiskLevel.LOW;
    const moderationStatus = isApproved
      ? ModerationStatus.APPROVED
      : riskLevel === RiskLevel.HIGH
      ? ModerationStatus.REJECTED
      : ModerationStatus.NEEDS_REVIEW;

    return {
      riskScore,
      riskLevel,
      moderationStatus,
      reasons: [...new Set(reasons)],
      isApproved,
    };
  }

  /**
   * Evaluates a product submission end-to-end (deterministic + vision/text AI).
   */
  static async evaluateProduct(params: {
    title: string;
    description: string;
    categoryName: string;
    materials: string[];
    originState: string;
    imageUrl?: string;
    imageBase64?: string;
    artisanId: string;
  }): Promise<ProductModerationResult> {
    const reasons: string[] = [];

    // 1. Deterministic Rule Checks
    // A. Contact leak in title or description
    const textToCheck = `${params.title}\n${params.description}`;
    const contactCheck = detectOffPlatformContacts(textToCheck);
    if (contactCheck.hasContactLeak) {
      reasons.push(...contactCheck.matches);
    }

    // B. Upload velocity check (burst detection)
    try {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recentCount = await prisma.product.count({
        where: {
          artisanId: params.artisanId,
          createdAt: { gte: oneHourAgo },
        },
      });

      if (recentCount >= moderationConfig.maxProductUploadsPerHour) {
        reasons.push(`Suspicious upload burst: ${recentCount} products uploaded in past hour`);
      }
    } catch {
      // Ignore DB read failure in check
    }

    // C. Duplicate product image check across different artisans
    if (params.imageUrl) {
      try {
        const existingImage = await prisma.productImage.findFirst({
          where: {
            imageUrl: params.imageUrl,
            product: {
              artisanId: { not: params.artisanId },
            },
          },
          include: { product: true },
        });

        if (existingImage) {
          reasons.push(`Duplicate image detected: Image is already used in product '${existingImage.product.title}' by another artisan`);
        }
      } catch {
        // Ignore check error
      }
    }

    // 2. AI Product Moderation (Vision & Semantic consistency)
    const aiResult = await this.callAiService<{
      risk_score: number;
      risk_level: string;
      categories: string[];
      reasons: string[];
      confidence: number;
    }>('/api/v1/moderate/product', {
      title: params.title,
      description: params.description,
      category: params.categoryName,
      materials: params.materials,
      origin_state: params.originState,
      image_base64: params.imageBase64 || null,
    });

    let riskScore = 0.10;
    let riskLevel: RiskLevel = RiskLevel.LOW;

    const hasDeterministicBreach = reasons.length > 0;

    if (hasDeterministicBreach) {
      riskScore = 0.85;
      riskLevel = RiskLevel.HIGH;
    } else if (aiResult) {
      riskScore = aiResult.risk_score;
      reasons.push(...aiResult.reasons);
      const lowRisk = await getFloatSetting('AUTO_APPROVE_RISK_THRESHOLD', moderationConfig.lowRiskThreshold);
      const highRisk = await getFloatSetting('MODERATION_HIGH_RISK_THRESHOLD', moderationConfig.highRiskThreshold);
      if (riskScore < lowRisk) {
        riskLevel = RiskLevel.LOW;
      } else if (riskScore > highRisk) {
        riskLevel = RiskLevel.HIGH;
      } else {
        riskLevel = RiskLevel.MEDIUM;
      }
    } else {
      // Fail safely to NEEDS_REVIEW when AI service is unavailable
      riskScore = 0.50;
      riskLevel = RiskLevel.MEDIUM;
      reasons.push('AI product moderation service unavailable; forwarded to admin exception queue');
    }

    const autoApproved = riskLevel === RiskLevel.LOW;
    const moderationStatus = autoApproved
      ? ModerationStatus.APPROVED
      : riskLevel === RiskLevel.HIGH
      ? ModerationStatus.REJECTED
      : ModerationStatus.NEEDS_REVIEW;

    // Public visibility: Only low risk auto-approved products are immediately PUBLISHED
    const productStatus = autoApproved ? ProductStatus.PUBLISHED : ProductStatus.DRAFT;

    return {
      riskScore,
      riskLevel,
      moderationStatus,
      productStatus,
      reasons: [...new Set(reasons)],
      autoApproved,
    };
  }

  /**
   * Evaluates artisan onboarding/profile consistency.
   */
  static async evaluateArtisan(params: {
    fullName: string;
    craftTitle?: string;
    bio: string;
    region: string;
    state: string;
    languagesSpoken: string[];
    phone?: string;
    email: string;
  }): Promise<ArtisanModerationResult> {
    const reasons: string[] = [];

    // 1. Deterministic Checks
    // Check contact leaks in bio
    const contactCheck = detectOffPlatformContacts(params.bio);
    if (contactCheck.hasContactLeak) {
      reasons.push(...contactCheck.matches);
    }

    // Check duplicate phone across other existing accounts
    if (params.phone) {
      try {
        const duplicatePhone = await prisma.user.findFirst({
          where: {
            phone: params.phone,
            email: { not: params.email },
          },
        });
        if (duplicatePhone) {
          reasons.push(`Duplicate identity indicator: Phone number ${params.phone} is already linked to another account`);
        }
      } catch {
        // Ignore check error
      }
    }

    // 2. AI Artisan Moderation
    const aiResult = await this.callAiService<{
      risk_score: number;
      risk_level: string;
      categories: string[];
      reasons: string[];
    }>('/api/v1/moderate/artisan', {
      full_name: params.fullName,
      craft_title: params.craftTitle || 'Artisan',
      bio: params.bio,
      region: params.region,
      state: params.state,
      languages: params.languagesSpoken,
    });

    let riskScore = 0.15;
    let riskLevel: RiskLevel = RiskLevel.LOW;

    const hasDeterministicBreach = reasons.length > 0;

    if (hasDeterministicBreach) {
      riskScore = 0.80;
      riskLevel = RiskLevel.HIGH;
    } else if (aiResult) {
      riskScore = aiResult.risk_score;
      reasons.push(...aiResult.reasons);
      const lowRisk = await getFloatSetting('AUTO_APPROVE_RISK_THRESHOLD', moderationConfig.lowRiskThreshold);
      const highRisk = await getFloatSetting('MODERATION_HIGH_RISK_THRESHOLD', moderationConfig.highRiskThreshold);
      if (riskScore < lowRisk) {
        riskLevel = RiskLevel.LOW;
      } else if (riskScore > highRisk) {
        riskLevel = RiskLevel.HIGH;
      } else {
        riskLevel = RiskLevel.MEDIUM;
      }
    } else {
      // Safe fallback
      riskScore = 0.40;
      riskLevel = RiskLevel.MEDIUM;
      reasons.push('AI artisan check unavailable; profile queued for manual verification');
    }

    const isVerified = riskLevel === RiskLevel.LOW;
    const verificationStatus = isVerified
      ? ModerationStatus.APPROVED
      : riskLevel === RiskLevel.HIGH
      ? ModerationStatus.REJECTED
      : ModerationStatus.NEEDS_REVIEW;

    return {
      riskScore,
      riskLevel,
      verificationStatus,
      isVerified,
      reasons: [...new Set(reasons)],
    };
  }

  /**
   * Persists an audit log entry for every automated or manual moderation decision.
   */
  static async recordModerationLog(data: {
    targetType: 'PRODUCT' | 'ARTISAN' | 'REVIEW';
    targetId: string;
    action: string;
    riskScore: number;
    riskLevel: RiskLevel;
    reasons?: string[];
    decisionBy: 'AI' | 'ADMIN' | 'RULE';
    adminUserId?: string;
    notes?: string;
  }): Promise<void> {
    try {
      await prisma.moderationLog.create({
        data: {
          targetType: data.targetType,
          targetId: data.targetId,
          action: data.action,
          riskScore: data.riskScore,
          riskLevel: data.riskLevel,
          reasons: data.reasons || [],
          decisionBy: data.decisionBy,
          adminUserId: data.adminUserId || null,
          notes: data.notes || null,
        },
      });
    } catch (err) {
      console.error('Failed to write ModerationLog:', err);
    }
  }
}
