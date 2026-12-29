import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Check,
  LayoutDashboard,
  Sparkles,
  Camera,
  Package,
  IndianRupee,
  Eye,
  RotateCcw,
  Trash2,
  Save,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { api, getStoredUser } from '../../services/api';
import { ArtisanDashboard } from '../studio/ArtisanDashboard';
import { ProductPhotosSection } from '../studio/ProductPhotosSection';
import { ProductInfoSection } from '../studio/ProductInfoSection';
import { AiCraftStorySection } from '../studio/AiCraftStorySection';
import type { MultilingualTranslationSet } from '../studio/AiCraftStorySection';
import { PricingSection } from '../studio/PricingSection';
import { ReviewSubmitSection } from '../studio/ReviewSubmitSection';
import type { ValidationIssue } from '../studio/ReviewSubmitSection';
import {
  analyzeImageQualityClientSide,
  type QualityAnalysisResult,
} from '../../utils/imageQuality';
import {
  loadStudioDraft,
  saveStudioDraft,
  clearStudioDraft,
  formatDraftTime,
} from '../../utils/draftStorage';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';
import logoIcon from '../brand/logo-icon.png';

interface ArtisanStudioProps {
  onProductCreated: () => void;
  currentLanguage?: AppLanguage;
  initialViewMode?: 'dashboard' | 'wizard';
  onViewModeChange?: (mode: 'dashboard' | 'wizard') => void;
}

export type ProductCreationSection = 'photos' | 'info' | 'story' | 'pricing' | 'review';

export const ArtisanStudio: React.FC<ArtisanStudioProps> = ({
  onProductCreated,
  currentLanguage = 'en',
  initialViewMode = 'dashboard',
  onViewModeChange,
}) => {
  const t = translations[currentLanguage] || translations.en;

  // View mode: 'dashboard' | 'wizard' (product creation) - Defaults to dashboard
  const [viewMode, setViewMode] = useState<'dashboard' | 'wizard'>(initialViewMode);
  const [activeSection, setActiveSection] = useState<ProductCreationSection>('photos');

  useEffect(() => {
    if (initialViewMode) {
      setViewMode(initialViewMode);
    }
  }, [initialViewMode]);

  const handleSwitchViewMode = (mode: 'dashboard' | 'wizard') => {
    setViewMode(mode);
    onViewModeChange?.(mode);
  };

  // Backend categories
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [categoryId, setCategoryId] = useState('');

  // 1. Photos state
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [qualityResult, setQualityResult] = useState<QualityAnalysisResult | null>(null);
  const [qualityStatus, setQualityStatus] = useState<
    'not_checked' | 'checking' | 'passed' | 'needs_attention' | 'failed'
  >('not_checked');

  // 2. Product Information state (starts clean unless resumed from draft)
  const [title, setTitle] = useState('');
  const [broadCategory, setBroadCategory] = useState<string>('Toys & Games');
  const [craftTradition, setCraftTradition] = useState<string>('');
  const [originState, setOriginState] = useState<string>('Karnataka');
  const [materials, setMaterials] = useState<string[]>([]);
  const [technique, setTechnique] = useState<string>('');
  const [description, setDescription] = useState('');

  // 3. AI Story state
  const [translationsState, setTranslationsState] = useState<MultilingualTranslationSet | null>(null);
  const [tags, setTags] = useState<string[]>([]);

  // 4. Pricing & Inventory state
  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [dimensions, setDimensions] = useState('');

  // Draft persistence state
  const artisanId = useMemo(() => getStoredUser()?.id, []);
  const [hasUnsavedDraft, setHasUnsavedDraft] = useState(false);
  const [draftTimestamp, setDraftTimestamp] = useState<number | null>(null);
  const [lastSavedTime, setLastSavedTime] = useState<number | null>(null);

  // Check for unsaved draft on mount
  useEffect(() => {
    const existingDraft = loadStudioDraft(artisanId);
    if (
      existingDraft &&
      (existingDraft.title ||
        existingDraft.description ||
        existingDraft.materials?.length > 0 ||
        existingDraft.imagePreviewUrl ||
        existingDraft.price)
    ) {
      setHasUnsavedDraft(true);
      setDraftTimestamp(existingDraft.savedAt);
    }
  }, [artisanId]);

  const handleResumeDraft = useCallback(() => {
    const draft = loadStudioDraft(artisanId);
    if (!draft) return;
    setTitle(draft.title || '');
    setBroadCategory(draft.broadCategory || 'Toys & Games');
    setCraftTradition(draft.craftTradition || '');
    setOriginState(draft.originState || 'Karnataka');
    setMaterials(draft.materials || []);
    setTechnique(draft.technique || '');
    setDescription(draft.description || '');
    setTranslationsState(draft.translationsState || null);
    setTags(draft.tags || []);
    setPrice(draft.price || '');
    setStockQuantity(draft.stockQuantity || '');
    setDimensions(draft.dimensions || '');
    if (draft.imagePreviewUrl) {
      setImagePreviewUrl(draft.imagePreviewUrl);
      setQualityStatus('passed');
    }
    setActiveSection(draft.activeSection || 'photos');
    setHasUnsavedDraft(false);
    setLastSavedTime(draft.savedAt);
  }, [artisanId]);

  const handleDiscardDraft = useCallback(() => {
    clearStudioDraft(artisanId);
    setHasUnsavedDraft(false);
    setDraftTimestamp(null);
    setLastSavedTime(null);
    setTitle('');
    setDescription('');
    setCraftTradition('');
    setMaterials([]);
    setTechnique('');
    setTags([]);
    setPrice('');
    setStockQuantity('');
    setDimensions('');
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setSelectedImageFile(null);
    setImagePreviewUrl(null);
    setQualityResult(null);
    setQualityStatus('not_checked');
    setTranslationsState(null);
    setActiveSection('photos');
  }, [artisanId, imagePreviewUrl]);

  // Debounced auto-save when editing wizard fields
  useEffect(() => {
    if (viewMode !== 'wizard') return;
    const hasContent = Boolean(
      title.trim() ||
        description.trim() ||
        materials.length > 0 ||
        imagePreviewUrl ||
        price ||
        craftTradition.trim()
    );
    if (!hasContent) return;

    const timer = setTimeout(() => {
      saveStudioDraft(artisanId, {
        title,
        broadCategory,
        craftTradition,
        originState,
        materials,
        technique,
        description,
        translationsState,
        tags,
        price,
        stockQuantity,
        dimensions,
        activeSection,
        imagePreviewUrl: imagePreviewUrl && imagePreviewUrl.startsWith('data:') ? imagePreviewUrl : undefined,
      });
      setLastSavedTime(Date.now());
    }, 600);

    return () => clearTimeout(timer);
  }, [
    artisanId,
    viewMode,
    title,
    broadCategory,
    craftTradition,
    originState,
    materials,
    technique,
    description,
    translationsState,
    tags,
    price,
    stockQuantity,
    dimensions,
    activeSection,
    imagePreviewUrl,
  ]);

  // 5. Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    status: 'draft' | 'under_review' | 'approved' | 'rejected' | 'failed' | null;
    message?: string;
    reasons?: string[];
  } | null>(null);

  // Load existing categories from backend
  useEffect(() => {
    api.getCategories().then((cats) => {
      setCategories(cats);
      if (cats.length > 0 && !categoryId) {
        setCategoryId(cats[0].id);
      }
    });
  }, []);

  // Run local quality check whenever an image is selected
  const runQualityInspection = useCallback(async (source: File | string) => {
    setQualityStatus('checking');
    try {
      const res = await analyzeImageQualityClientSide(source);
      setQualityResult(res);
      setQualityStatus(res.status);
    } catch {
      setQualityStatus('failed');
      setQualityResult({
        status: 'failed',
        isClear: false,
        isBlurry: false,
        isTooDark: false,
        isOverexposed: false,
        isLowResolution: false,
        isInvalidFormat: false,
        isError: true,
        width: 0,
        height: 0,
        brightness: 0,
        laplacianVariance: 0,
        issues: ['analysis_exception'],
        errorMessage: 'Image could not be inspected. Please try uploading another image.',
      });
    }
  }, []);

  const [visionSuggestion, setVisionSuggestion] = useState<{
    categoryGuess?: string;
    suggestedTitle?: string;
    tip?: string;
    suggestedMaterials?: string[];
    suggestedTechnique?: string;
    status: 'idle' | 'analyzing' | 'ready' | 'approved' | 'rejected' | 'error';
    error?: string;
  }>({ status: 'idle' });

  const triggerAiVisionAnalysis = (file: File) => {
    setVisionSuggestion({ status: 'analyzing' });
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const res = await api.qualityCheck(base64, currentLanguage, title);
        if (res && res.success && res.category_guess) {
          setVisionSuggestion({
            categoryGuess: res.category_guess,
            suggestedTitle: res.suggested_title || `Authentic Handcrafted ${res.category_guess.replace('-', ' ')}`,
            tip: res.tip || '',
            suggestedMaterials: Array.isArray(res.suggested_materials) ? res.suggested_materials : [],
            suggestedTechnique: res.suggested_technique || '',
            status: 'ready',
          });
        } else {
          setVisionSuggestion({ status: 'idle' });
        }
      } catch (err: any) {
        setVisionSuggestion({ status: 'error', error: err?.message || 'Vision inspection unavailable.' });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApproveVisionSuggestion = async () => {
    if (visionSuggestion.categoryGuess) {
      const guess = visionSuggestion.categoryGuess.toLowerCase();
      const categoryMap: Array<{ match: string[]; value: string }> = [
        { match: ['figurine', 'sculpture', 'statue', 'idol', 'tribal figure'], value: 'Sculptures & Figurines' },
        { match: ['resin decor', 'decorative', 'wall hanging', 'showpiece'], value: 'Home Decor' },
        { match: ['toy', 'doll', 'plaything'], value: 'Toys & Games' },
        { match: ['painting', 'folk art', 'tribal art'], value: 'Paintings & Art' },
        { match: ['jewellery', 'jewelry', 'ornament'], value: 'Jewellery & Accessories' },
        { match: ['pottery', 'ceramic', 'terracotta'], value: 'Pottery & Ceramics' },
        { match: ['textile', 'embroidery', 'weaving', 'fabric'], value: 'Textiles & Embroidery' },
        { match: ['wood', 'woodcraft', 'lacquer'], value: 'Woodcraft' },
        { match: ['bag', 'pouch', 'leather', 'jute'], value: 'Bags & Accessories' },
        { match: ['kitchen', 'dining', 'vessel', 'cookware'], value: 'Kitchen & Dining' },
      ];
      const suggestedTitle = (visionSuggestion.suggestedTitle || '').toLowerCase();
      const mapped = categoryMap.find((entry) =>
        entry.match.some((term) => guess.includes(term) || suggestedTitle.includes(term))
      );
      // Resin figurines and similar sculptural objects belong in Sculptures & Figurines,
      // while the AI's more specific material/craft label remains the craft tradition.
      if (mapped) setBroadCategory(mapped.value);
      else if (guess.includes('resin')) setBroadCategory('Home Decor');
      if (!craftTradition.trim()) setCraftTradition(visionSuggestion.categoryGuess);
      const normalizedGuess = guess.replace(/[-_]/g, ' ').trim();
      const matched = categories.find((item: any) =>
        item.slug === guess ||
        item.name.toLowerCase() === normalizedGuess ||
        item.name.toLowerCase().includes(normalizedGuess) ||
        normalizedGuess.includes(item.name.toLowerCase())
      );
      if (matched) setCategoryId(matched.id);
    }
    if (visionSuggestion.suggestedMaterials?.length) {
      const confirmedMaterials = visionSuggestion.suggestedMaterials
        .map((material) => material.trim())
        .filter((material) => material && !materials.some((existing) => existing.toLowerCase() === material.toLowerCase()));
      if (confirmedMaterials.length) setMaterials((current) => [...current, ...confirmedMaterials]);
    }
    if (visionSuggestion.suggestedTechnique?.trim() && !technique.trim()) {
      setTechnique(visionSuggestion.suggestedTechnique.trim());
    }
    if (visionSuggestion.suggestedTitle && !title) {
      setTitle(visionSuggestion.suggestedTitle);
    }
    setVisionSuggestion((prev) => ({ ...prev, status: 'approved' }));

    // Fill the listing description immediately so the field is never left blank
    // after the artisan approves Gemini's product identification.
    if (!description.trim()) {
      const approvedTitle = (title || visionSuggestion.suggestedTitle || '').trim();
      const approvedCategory = (
        categoryMap.find((entry) =>
          entry.match.some((term) => (visionSuggestion.categoryGuess || '').toLowerCase().includes(term))
        )?.value || visionSuggestion.categoryGuess || broadCategory || 'Handicrafts'
      );
      if (approvedTitle) {
        const approvedMaterials = Array.from(new Set([...materials, ...(visionSuggestion.suggestedMaterials || [])]));
        const materialText = approvedMaterials.length ? ` Materials suggested from the photo: ${approvedMaterials.join(', ')}.` : '';
        const safeStarter = `${approvedTitle} is a ${approvedCategory.toLowerCase()} piece. Add the artisan's process, material details and unique features here.${materialText}`;
        setDescription(safeStarter);

        // Replace the starter with Gemini's polished copy only when a valid result arrives.
        try {
          const generated = await api.enhanceDescription({
            raw_notes: '',
            craft_title: approvedTitle,
            category: approvedCategory,
            materials: approvedMaterials,
            origin_state: originState,
            language: currentLanguage,
          });
          if (generated?.description?.trim()) {
            setDescription((current) => current === safeStarter ? generated.description : current);
          }
        } catch (error) {
          console.warn('Gemini description enhancement unavailable; keeping editable starter copy.', error);
        }
      }
    }
  };

  const handlePhotoSelected = (file: File) => {
    setSelectedImageFile(file);
    const preview = URL.createObjectURL(file);
    setImagePreviewUrl(preview);
    runQualityInspection(file);
    triggerAiVisionAnalysis(file);
  };

  const handleClearPhoto = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setSelectedImageFile(null);
    setImagePreviewUrl(null);
    setQualityResult(null);
    setQualityStatus('not_checked');
  };

  const handleRetryQualityCheck = () => {
    if (selectedImageFile) {
      runQualityInspection(selectedImageFile);
    } else if (imagePreviewUrl) {
      runQualityInspection(imagePreviewUrl);
    }
  };

  const handleAddMaterial = (mat: string) => {
    if (!materials.includes(mat)) {
      setMaterials([...materials, mat]);
    }
  };

  const handleRemoveMaterial = (m: string) => {
    setMaterials(materials.filter((item) => item !== m));
  };

  // Compute REAL application state completion (never mark complete just on click)
  const isPhotosComplete = Boolean(
    (selectedImageFile || imagePreviewUrl) && qualityStatus !== 'failed'
  );

  const isInfoComplete = Boolean(
    title.trim().length >= 3 &&
      broadCategory &&
      craftTradition.trim() &&
      originState &&
      materials.length > 0 &&
      description.trim().length > 0
  );

  const isStoryComplete = Boolean(translationsState !== null);

  const isPricingComplete = Boolean(
    parseFloat(price) > 0 && parseInt(stockQuantity, 10) > 0
  );

  // Compute validation issues checklist for review
  const validationIssues = useMemo<ValidationIssue[]>(() => {
    const issues: ValidationIssue[] = [];

    if (!selectedImageFile && !imagePreviewUrl) {
      issues.push({
        sectionId: 'photos',
        message: 'A clear photograph of the handcrafted product is required',
      });
    } else if (qualityStatus === 'failed') {
      issues.push({
        sectionId: 'photos',
        message: 'The selected photo failed image validation and must be replaced',
      });
    }

    if (title.trim().length < 3) {
      issues.push({
        sectionId: 'info',
        message: 'Product name must be at least 3 characters long',
      });
    }
    if (!broadCategory) {
      issues.push({
        sectionId: 'info',
        message: 'Product category must be selected',
      });
    }
    if (!craftTradition.trim()) {
      issues.push({
        sectionId: 'info',
        message: 'Craft tradition must be specified',
      });
    }
    if (!originState) {
      issues.push({
        sectionId: 'info',
        message: 'Region / State of origin must be selected',
      });
    }
    if (materials.length === 0) {
      issues.push({
        sectionId: 'info',
        message: 'At least one authentic crafting material must be added',
      });
    }
    if (!description.trim()) {
      issues.push({
        sectionId: 'info',
        message: 'Product description or craft notes are required',
      });
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      issues.push({
        sectionId: 'pricing',
        message: 'Product price must be a valid positive amount',
      });
    }

    const parsedStock = parseInt(stockQuantity, 10);
    if (isNaN(parsedStock) || parsedStock <= 0) {
      issues.push({
        sectionId: 'pricing',
        message: 'Initial stock quantity must be at least 1 unit',
      });
    }

    return issues;
  }, [
    selectedImageFile,
    imagePreviewUrl,
    qualityStatus,
    title,
    broadCategory,
    craftTradition,
    originState,
    materials,
    description,
    price,
    stockQuantity,
  ]);

  // Section items for realistic navigation
  const sectionsConfig: {
    id: ProductCreationSection;
    label: string;
    isComplete: boolean;
    isOptional?: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'photos',
      label: t.studio.sectionPhotos || 'Product Photos',
      isComplete: isPhotosComplete,
      icon: <Camera className="w-4 h-4" />,
    },
    {
      id: 'info',
      label: t.studio.sectionInfo || 'Product Information',
      isComplete: isInfoComplete,
      icon: <Package className="w-4 h-4" />,
    },
    {
      id: 'story',
      label: t.studio.sectionStory || 'AI Craft Story',
      isComplete: isStoryComplete,
      isOptional: true,
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      id: 'pricing',
      label: t.studio.sectionPricing || 'Fair Pricing',
      isComplete: isPricingComplete,
      icon: <IndianRupee className="w-4 h-4" />,
    },
    {
      id: 'review',
      label: t.studio.sectionReview || 'Review & Submit',
      isComplete: validationIssues.length === 0,
      icon: <Eye className="w-4 h-4" />,
    },
  ];

  // Handle final submission with REAL backend response tracking
  const handlePublishSubmit = async () => {
    if (validationIssues.length > 0) {
      setActiveSection('review');
      return;
    }

    setIsSubmitting(true);
    setSubmissionResult(null);

    try {
      // Find matching category ID in backend categories
      const matchedCat = categories.find((c) =>
        c.name.toLowerCase().includes(broadCategory.toLowerCase().split(' ')[0])
      );
      const targetCategoryId = matchedCat?.id || categoryId || categories[0]?.id;

      // Prepare multilingual description payload
      const finalDesc = translationsState
        ? JSON.stringify({
            en: translationsState.en.description || description,
            kn: translationsState.kn.description || description,
            hi: translationsState.hi.description || description,
          })
        : description;

      const finalTitle =
        (translationsState && translationsState[currentLanguage]?.title) ||
        title ||
        'Handcrafted Artisan Creation';

      // Capture base64 image data if present
      let imageBase64ToSend: string | undefined = undefined;
      if (imagePreviewUrl && imagePreviewUrl.startsWith('data:')) {
        imageBase64ToSend = imagePreviewUrl;
      }

      const res = await api.createProduct({
        title: finalTitle,
        description: finalDesc,
        price: parseFloat(price) || 1450,
        stockQuantity: parseInt(stockQuantity, 10) || 5,
        categoryId: targetCategoryId,
        materials,
        originState,
        dimensions: dimensions.trim() || undefined,
        imageUrl: imagePreviewUrl && imagePreviewUrl.startsWith('http') && !imagePreviewUrl.startsWith('blob:') ? imagePreviewUrl : undefined,
        imageBase64: imageBase64ToSend,
      });

      if (res.success && res.data) {
        const product = res.data;

        // If an actual image file was chosen, upload it to the created product
        if (selectedImageFile && product.id) {
          try {
            await api.uploadProductImage(product.id, selectedImageFile);
          } catch (uploadErr) {
            console.warn('Image file upload notice:', uploadErr);
          }
        }

        // INSPECT REAL BACKEND STATUS (Do NOT blindly claim published)
        const isApproved =
          product.status === 'PUBLISHED' || product.moderationStatus === 'APPROVED';
        const isUnderReview = product.moderationStatus === 'NEEDS_REVIEW';
        const isRejected = product.moderationStatus === 'REJECTED';

        // Clean up persisted draft upon submission
        clearStudioDraft(artisanId);
        setLastSavedTime(null);
        setHasUnsavedDraft(false);

        if (isApproved) {
          setSubmissionResult({
            status: 'approved',
            message: t.studio.submittedApproved || 'Craft published directly to the live marketplace!',
          });
          onProductCreated();
        } else if (isUnderReview) {
          setSubmissionResult({
            status: 'under_review',
            message:
              t.studio.submittedUnderReview ||
              'Listing submitted successfully and forwarded to the trust & safety verification queue.',
            reasons: product.moderationReasons,
          });
          onProductCreated();
        } else if (isRejected) {
          setSubmissionResult({
            status: 'rejected',
            message:
              t.studio.submittedNeedsChanges ||
              'Automated policy check flagged issues with this submission. Please review and update.',
            reasons: product.moderationReasons,
          });
        } else {
          setSubmissionResult({
            status: 'draft',
            message: 'Listing saved as draft.',
          });
        }
      } else {
        setSubmissionResult({
          status: 'failed',
          message: res.error?.message || 'Failed to submit product listing. Please try again.',
        });
      }
    } catch (err: any) {
      setSubmissionResult({
        status: 'failed',
        message: err?.message || 'Network error occurred while submitting listing. Please retry.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForNewProduct = () => {
    clearStudioDraft(artisanId);
    setHasUnsavedDraft(false);
    setLastSavedTime(null);
    setTitle('');
    setDescription('');
    setCraftTradition('');
    setMaterials([]);
    setTechnique('');
    setTags([]);
    setPrice('');
    setStockQuantity('');
    setDimensions('');
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setSelectedImageFile(null);
    setImagePreviewUrl(null);
    setQualityResult(null);
    setQualityStatus('not_checked');
    setTranslationsState(null);
    setSubmissionResult(null);
    setActiveSection('photos');
    handleSwitchViewMode('wizard');
  };

  return (
    <Card variant="elevated" className="relative overflow-hidden max-w-4xl mx-auto p-6 sm:p-8 space-y-6">
      {/* Subtle Logo Icon Watermark */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none z-0"
        style={{
          backgroundImage: `url(${logoIcon})`,
          backgroundPosition: 'center 35%',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '380px auto',
          opacity: 0.05,
        }}
      />

      <div className="relative z-10 space-y-6">
        {/* Studio Header & View Mode Switcher */}
      <div className="border-b border-craft-border pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-craft-primary-light text-craft-primary text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>KalaKrit Artisan Studio • Fair Trade</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-craft-text">
            {viewMode === 'dashboard' ? (t.artisanDashboard?.title || 'Artisan Dashboard') : t.studio.title}
          </h2>
          <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
            {viewMode === 'dashboard' ? (t.artisanDashboard?.welcomeMessage || 'Manage your craft studio and sales.') : t.studio.subtitle}
          </p>
        </div>

        {/* View Mode Toggle: Dashboard <-> Product Creator */}
        <div className="flex items-center gap-2">
          {viewMode === 'wizard' && (
            <button
              type="button"
              onClick={() => handleSwitchViewMode('dashboard')}
              className="px-3 py-1.5 rounded-craft border border-craft-border bg-white text-craft-text hover:bg-craft-subtle text-xs font-semibold flex items-center gap-1 transition-all"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{t.studio.backToDashboard || 'Back to Dashboard'}</span>
            </button>
          )}
          <div className="inline-flex rounded-craft bg-craft-bg p-1 border border-craft-border">
            <button
              type="button"
              onClick={() => handleSwitchViewMode('dashboard')}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'dashboard'
                  ? 'bg-white text-craft-primary shadow-craft-xs'
                  : 'text-craft-text-muted hover:text-craft-text'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchViewMode('wizard')}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'wizard'
                  ? 'bg-white text-craft-primary shadow-craft-xs'
                  : 'text-craft-text-muted hover:text-craft-text'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
              <span>Create Product</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode 1: Artisan Dashboard Overview */}
      {viewMode === 'dashboard' ? (
        <ArtisanDashboard
          currentLanguage={currentLanguage}
          onStartNewListing={handleResetForNewProduct}
        />
      ) : (
        /* Mode 2: Professional Product-Creation Workflow */
        <div className="space-y-6">
          {/* Unsaved Draft Recovery Notification */}
          {hasUnsavedDraft && (
            <div className="p-3.5 bg-craft-gold/10 border border-craft-gold/30 rounded-craft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fadeIn">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-full bg-craft-gold/20 text-craft-gold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-craft-text">
                    {t.studio.draftFound || 'Unsaved craft listing draft found'}
                    {draftTimestamp ? ` (${formatDraftTime(draftTimestamp, currentLanguage)})` : ''}
                  </p>
                  <p className="text-[11px] text-craft-text-muted mt-0.5">
                    Resume your previous draft or discard it to start fresh.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDiscardDraft}
                  className="text-xs py-1 px-2.5 border-craft-border text-craft-text-muted hover:text-craft-accent"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  {t.studio.discardDraft || 'Discard'}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleResumeDraft}
                  className="text-xs py-1 px-3 bg-craft-primary hover:bg-craft-primary-dark text-white font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  {t.studio.resumeDraft || 'Resume Draft'}
                </Button>
              </div>
            </div>
          )}

          {/* Section Navigation Tabs with REAL State Completion Badges */}
          <nav aria-label="Product Creation Sections" className="border-b border-craft-border pb-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {sectionsConfig.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    className={`p-2.5 rounded-craft border text-left transition-all flex flex-col justify-between focus-ring ${
                      isActive
                        ? 'bg-craft-primary text-white border-craft-primary shadow-craft-sm ring-2 ring-craft-primary/20'
                        : sec.isComplete
                        ? 'bg-craft-secondary-light/60 text-craft-secondary border-craft-secondary/30 hover:border-craft-secondary'
                        : 'bg-white text-craft-text border-craft-border hover:bg-craft-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className={`p-1 rounded ${isActive ? 'text-craft-gold' : 'text-craft-primary'}`}>
                        {sec.icon}
                      </div>
                      {sec.isComplete ? (
                        <span className="w-4 h-4 rounded-full bg-craft-secondary text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      ) : sec.isOptional ? (
                        <span className={`text-[9px] uppercase tracking-wider font-semibold ${isActive ? 'text-craft-gold-light' : 'text-craft-text-muted'}`}>
                          Optional
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1">
                      <span className="block text-xs font-bold truncate">
                        {sec.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Auto-save status indicator */}
            {lastSavedTime && (
              <div className="flex items-center justify-between text-[11px] text-craft-text-muted px-1 mt-2">
                <span className="flex items-center gap-1">
                  <Save className="w-3 h-3 text-craft-secondary" />
                  <span>
                    {t.studio.draftSaved || 'Draft saved locally'} ({formatDraftTime(lastSavedTime, currentLanguage)})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleDiscardDraft}
                  className="hover:text-craft-accent underline transition-colors cursor-pointer"
                >
                  {t.studio.clearDraft || 'Start Fresh'}
                </button>
              </div>
            )}
          </nav>

          {/* Section 1: Product Photos */}
          {activeSection === 'photos' && (
            <div className="space-y-6">
              <ProductPhotosSection
                selectedFile={selectedImageFile}
                previewUrl={imagePreviewUrl}
                qualityResult={qualityResult}
                qualityStatus={qualityStatus}
                onPhotoSelected={handlePhotoSelected}
                onClear={handleClearPhoto}
                onRetryQualityCheck={handleRetryQualityCheck}
                t={t}
              />

              {/* AI Vision Product Suggestions Card with Explicit Artisan Confirmation */}
              {selectedImageFile && visionSuggestion.status === 'analyzing' && (
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-craft flex items-center gap-3 text-xs text-amber-950 animate-fadeIn">
                  <Sparkles className="w-4 h-4 text-craft-gold animate-spin flex-shrink-0" />
                  <span>Gemini Vision AI is identifying craft category and generating listing suggestions...</span>
                </div>
              )}

              {selectedImageFile && visionSuggestion.status === 'ready' && (
                <div className="p-4 bg-amber-50 border border-amber-300 rounded-craft space-y-3 shadow-craft-sm animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-amber-200/80 pb-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-950 font-serif">
                      <Sparkles className="w-4 h-4 text-craft-gold" />
                      <span>AI Vision Identified Suggestions</span>
                    </div>
                    <span className="text-[10px] font-semibold bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded-full">
                      Artisan Approval Required
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-amber-950">
                    <div>
                      <span className="text-[11px] text-amber-900/80 block font-semibold">Identified Craft Category:</span>
                      <strong className="text-craft-primary capitalize font-bold text-sm">
                        {visionSuggestion.categoryGuess ? visionSuggestion.categoryGuess.replace('-', ' ') : 'General Craft'}
                      </strong>
                    </div>
                    {visionSuggestion.suggestedTitle && (
                      <div>
                        <span className="text-[11px] text-amber-900/80 block font-semibold">Suggested Name:</span>
                        <span className="font-medium text-craft-text">{visionSuggestion.suggestedTitle}</span>
                      </div>
                    )}
                  </div>

                  {visionSuggestion.tip && (
                    <p className="text-[11px] text-amber-900/90 italic bg-white/70 p-2 rounded border border-amber-200/60">
                      💡 {visionSuggestion.tip}
                    </p>
                  )}

                  {(visionSuggestion.suggestedMaterials?.length || visionSuggestion.suggestedTechnique) ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {visionSuggestion.suggestedMaterials && visionSuggestion.suggestedMaterials.length > 0 && (
                        <div className="bg-white/80 border border-amber-200 rounded p-3">
                          <span className="block text-[11px] font-semibold text-amber-900 mb-1">Possible visible materials</span>
                          <div className="flex flex-wrap gap-1">
                            {visionSuggestion.suggestedMaterials.map((material) => (
                              <span key={material} className="px-2 py-1 rounded-full bg-amber-100 text-amber-950">{material}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {visionSuggestion.suggestedTechnique && (
                        <div className="bg-white/80 border border-amber-200 rounded p-3">
                          <span className="block text-[11px] font-semibold text-amber-900 mb-1">Possible visible technique</span>
                          <span className="text-craft-text">{visionSuggestion.suggestedTechnique}</span>
                        </div>
                      )}
                      <p className="sm:col-span-2 text-[10px] text-amber-900/80 italic">
                        These are image-based suggestions, not verified facts. Review and edit the materials and technique after approval.
                      </p>
                    </div>
                  ) : (
                    <p className="text-[10px] text-amber-900/80 italic">
                      Gemini could not confidently identify materials or technique from this photo. Please enter them yourself.
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleApproveVisionSuggestion}
                      className="text-xs"
                    >
                      <Check className="w-3.5 h-3.5 mr-1" />
                      Approve & Pre-fill Form
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setVisionSuggestion((prev) => ({ ...prev, status: 'rejected' }))}
                      className="text-xs border-amber-300 text-amber-900 hover:bg-amber-100"
                    >
                      Fill Manually
                    </Button>
                  </div>
                </div>
              )}

              {selectedImageFile && visionSuggestion.status === 'approved' && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-craft flex items-center justify-between text-xs text-emerald-900">
                  <span className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>AI suggestions confirmed and applied to product details form.</span>
                  </span>
                  <span className="text-[11px] font-medium text-emerald-700">Ready to edit in Next step</span>
                </div>
              )}
              <div className="flex justify-end pt-3 border-t border-craft-border">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setActiveSection('info')}
                  className="flex items-center gap-1.5 text-xs shadow-craft-sm"
                >
                  <span>Next: {t.studio.sectionInfo || 'Product Information'}</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Section 2: Product Information */}
          {activeSection === 'info' && (
            <div className="space-y-6">
              <ProductInfoSection
                title={title}
                setTitle={setTitle}
                broadCategory={broadCategory}
                setBroadCategory={setBroadCategory}
                craftTradition={craftTradition}
                setCraftTradition={setCraftTradition}
                originState={originState}
                setOriginState={setOriginState}
                materials={materials}
                onAddMaterial={handleAddMaterial}
                onRemoveMaterial={handleRemoveMaterial}
                technique={technique}
                setTechnique={setTechnique}
                description={description}
                setDescription={setDescription}
                currentLanguage={currentLanguage}
                t={t}
              />
              <div className="flex items-center justify-between pt-3 border-t border-craft-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveSection('photos')}
                  className="text-xs"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back to Photos
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setActiveSection('story')}
                  className="flex items-center gap-1.5 text-xs shadow-craft-sm"
                >
                  <span>Next: {t.studio.sectionStory || 'AI Craft Story'}</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Section 3: AI Craft Story */}
          {activeSection === 'story' && (
            <div className="space-y-6">
              <AiCraftStorySection
                title={title}
                category={broadCategory}
                craftTradition={craftTradition}
                originState={originState}
                materials={materials}
                description={description}
                translationsState={translationsState}
                setTranslationsState={setTranslationsState}
                tags={tags}
                setTags={setTags}
                currentLanguage={currentLanguage}
                t={t}
              />
              <div className="flex items-center justify-between pt-3 border-t border-craft-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveSection('info')}
                  className="text-xs"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back to Info
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setActiveSection('pricing')}
                  className="flex items-center gap-1.5 text-xs shadow-craft-sm"
                >
                  <span>Next: {t.studio.sectionPricing || 'Fair Pricing'}</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Section 4: Fair Pricing */}
          {activeSection === 'pricing' && (
            <div className="space-y-6">
              <PricingSection
                price={price}
                setPrice={setPrice}
                stockQuantity={stockQuantity}
                setStockQuantity={setStockQuantity}
                dimensions={dimensions}
                setDimensions={setDimensions}
                category={broadCategory}
                materials={materials}
                currentLanguage={currentLanguage}
                t={t}
              />
              <div className="flex items-center justify-between pt-3 border-t border-craft-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveSection('story')}
                  className="text-xs"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back to Story
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setActiveSection('review')}
                  className="flex items-center gap-1.5 text-xs shadow-craft-sm"
                >
                  <span>Next: {t.studio.sectionReview || 'Review & Submit'}</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Section 5: Review & Submit */}
          {activeSection === 'review' && (
            <div className="space-y-6">
              <ReviewSubmitSection
                title={title}
                broadCategory={broadCategory}
                craftTradition={craftTradition}
                originState={originState}
                materials={materials}
                technique={technique}
                description={description}
                price={price}
                stockQuantity={stockQuantity}
                dimensions={dimensions}
                tags={tags}
                previewUrl={imagePreviewUrl}
                qualityStatus={qualityStatus}
                translationsState={translationsState}
                currentLanguage={currentLanguage}
                validationIssues={validationIssues}
                onNavigateSection={(sec) => setActiveSection(sec)}
                onSubmit={handlePublishSubmit}
                isSubmitting={isSubmitting}
                submissionResult={submissionResult}
                t={t}
              />
            </div>
          )}
        </div>
      )}
      </div>
    </Card>
  );
};
