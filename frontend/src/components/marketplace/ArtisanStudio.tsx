import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Check,
  AlertCircle,
  CheckCircle2,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Stepper } from '../ui/Stepper';
import { api } from '../../services/api';
import { Step1PhotoCapture } from '../studio/Step1PhotoCapture';
import { Step2QualityCheck } from '../studio/Step2QualityCheck';
import { Step3CategoryConfirm } from '../studio/Step3CategoryConfirm';
import { Step4VoiceNarration } from '../studio/Step4VoiceNarration';
import type { VoiceListingResult } from '../studio/Step4VoiceNarration';
import { Step5MultilingualStory } from '../studio/Step5MultilingualStory';
import { Step6ExplainablePricing } from '../studio/Step6ExplainablePricing';
import { Step7ReviewPublish } from '../studio/Step7ReviewPublish';
import { ArtisanDashboard } from '../studio/ArtisanDashboard';
import { translations } from '../../translations/i18n';
import type { AppLanguage } from '../../translations/i18n';

interface ArtisanStudioProps {
  onProductCreated: () => void;
  currentLanguage?: AppLanguage;
}

interface MultilingualTranslationSet {
  en: { title: string; story: string; description: string; highlights?: string[] };
  kn: { title: string; story: string; description: string; highlights?: string[] };
  hi: { title: string; story: string; description: string; highlights?: string[] };
}

export const ArtisanStudio: React.FC<ArtisanStudioProps> = ({
  onProductCreated,
  currentLanguage = 'en',
}) => {
  const t = translations[currentLanguage] || translations.en;

  // View mode: 'dashboard' or 'wizard'
  const [viewMode, setViewMode] = useState<'dashboard' | 'wizard'>('wizard');
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1);

  // Categories from backend
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [categoryId, setCategoryId] = useState('');

  // Step 1 & 2: Image state
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [categoryGuess, setCategoryGuess] = useState<string>('Channapatna Wooden Toys');

  // Step 3: Confirmed category & origin state
  const [confirmedCategory, setConfirmedCategory] = useState<string>('Channapatna Wooden Toys');
  const [originState, setOriginState] = useState<string>('Karnataka');

  // Step 4: Voice dictation & raw notes
  const [title, setTitle] = useState('');
  const [rawNotes, setRawNotes] = useState('');
  const [materials, setMaterials] = useState<string[]>(['Ivory Wood', 'Natural Lacquer', 'Organic Vegetable Dyes']);
  const [voiceResult, setVoiceResult] = useState<VoiceListingResult | null>(null);
  const [extractedCraftingHours, setExtractedCraftingHours] = useState<number | undefined>(undefined);
  const [extractedSize, setExtractedSize] = useState<'Small' | 'Medium' | 'Large' | undefined>(undefined);

  // Step 5: Description & Multilingual elevation
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>(['Handmade', 'Authentic Craft', 'Karnataka Craft']);
  const [translationsState, setTranslationsState] = useState<MultilingualTranslationSet | null>(null);

  // Step 6: Pricing
  const [price, setPrice] = useState('1450');
  const [stockQuantity, setStockQuantity] = useState('8');
  const [dimensions, setDimensions] = useState('18 x 12 x 8 cm');

  // Publish submission state
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    api.getCategories().then((cats) => {
      setCategories(cats);
      if (cats.length > 0 && !categoryId) {
        setCategoryId(cats[0].id);
      }
    });
  }, []);

  const handleAddMaterial = (mat: string) => {
    if (!materials.includes(mat)) {
      setMaterials([...materials, mat]);
    }
  };

  const handleRemoveMaterial = (m: string) => {
    setMaterials(materials.filter((item) => item !== m));
  };

  const handleCategoryConfirmed = (catName: string, state: string) => {
    setConfirmedCategory(catName);
    setOriginState(state);
    // Find matching category ID if present
    const matched = categories.find((c) => c.name.toLowerCase().includes(catName.toLowerCase().split(' ')[0]));
    if (matched) {
      setCategoryId(matched.id);
    }
    setCurrentStep(4);
  };

  const handleVoiceResult = (res: VoiceListingResult) => {
    setVoiceResult(res);
    if (res.title && res.title[currentLanguage]) {
      setTitle(res.title[currentLanguage]);
    }
    if (res.description && res.description[currentLanguage]) {
      setDescription(res.description[currentLanguage]);
    }
    if (res.tags && res.tags.length) {
      setTags(res.tags);
    }
    if (res.title && res.description) {
      setTranslationsState({
        en: {
          title: res.title.en,
          description: res.description.en,
          story: res.description.en,
        },
        kn: {
          title: res.title.kn,
          description: res.description.kn,
          story: res.description.kn,
        },
        hi: {
          title: res.title.hi,
          description: res.description.hi,
          story: res.description.hi,
        },
      });
    }
    // Feed confirmed facts into pricing step
    if (res.facts.time_taken_hours !== null && res.facts.time_taken_hours !== undefined) {
      setExtractedCraftingHours(res.facts.time_taken_hours);
    }
    if (res.facts.size) {
      const s = res.facts.size.toLowerCase();
      if (s.includes('small') || s.includes('ಸಣ್ಣ') || s.includes('छोटा')) {
        setExtractedSize('Small');
      } else if (s.includes('large') || s.includes('ದೊಡ್ಡ') || s.includes('बड़ा')) {
        setExtractedSize('Large');
      } else {
        setExtractedSize('Medium');
      }
    }
    if (res.facts.material && !materials.includes(res.facts.material)) {
      handleAddMaterial(res.facts.material);
    }
  };

  const handlePublishSubmit = async () => {
    if (!title && !translationsState) {
      setStatusMessage({ type: 'error', text: 'Please complete your craft details before publishing.' });
      return;
    }
    setSubmitting(true);
    setStatusMessage(null);
    try {
      // Package multilingual translations into description
      const activeDesc = translationsState
        ? JSON.stringify({
            en: translationsState.en.description || description,
            kn: translationsState.kn.description || description,
            hi: translationsState.hi.description || description,
          })
        : description;

      const finalTitle = (translationsState && translationsState[currentLanguage]?.title) || title || 'Handcrafted Artisan Creation';

      const res = await api.createProduct({
        title: finalTitle,
        description: activeDesc,
        price: parseFloat(price) || 1450,
        stockQuantity: parseInt(stockQuantity, 10) || 5,
        categoryId: categoryId || (categories[0]?.id ?? 'default-category'),
        materials,
        originState,
        dimensions,
        imageUrl: imageUrlInput.trim() || undefined,
      });

      if (res.success && res.data?.id) {
        if (selectedImageFile) {
          try {
            await api.uploadProductImage(res.data.id, selectedImageFile);
          } catch (uploadErr) {
            console.warn('Image upload notice:', uploadErr);
          }
        }
        setStatusMessage({ type: 'success', text: t.studio.publishSuccess });

        // Reset wizard state
        setTitle('');
        setRawNotes('');
        setDescription('');
        setSelectedImageFile(null);
        setImagePreviewUrl(null);
        setImageUrlInput('');
        setTranslationsState(null);
        setCurrentStep(1);
        setViewMode('dashboard');

        onProductCreated();
      } else {
        setStatusMessage({ type: 'error', text: res.error?.message || 'Failed to publish craft.' });
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'Network error while publishing product.' });
    } finally {
      setSubmitting(false);
    }
  };

  const stepsList = [
    { num: 1, title: t.studio.step1Photo || 'Photo' },
    { num: 2, title: t.studio.step2Quality || 'Quality' },
    { num: 3, title: t.studio.step3Category || 'Category' },
    { num: 4, title: t.studio.step4Voice || 'Voice' },
    { num: 5, title: t.studio.step5Story || 'Story' },
    { num: 6, title: t.studio.step6Pricing || 'Pricing' },
    { num: 7, title: t.studio.step7Publish || 'Publish' },
  ];

  return (
    <Card variant="elevated" className="max-w-4xl mx-auto p-6 sm:p-8 space-y-6">
      {/* Header and Mode Navigation */}
      <div className="border-b border-craft-border pb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-craft-primary-light text-craft-primary text-xs font-semibold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>KalaKrit Artisan Studio • Fair Trade</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-craft-text">
            {t.studio.title}
          </h2>
          <p className="text-xs text-craft-text-muted mt-0.5 leading-relaxed">
            {t.studio.subtitle}
          </p>
        </div>

        {/* View Mode Toggle: Dashboard <-> Wizard */}
        <div className="inline-flex rounded-craft bg-craft-bg p-1 border border-craft-border">
          <button
            type="button"
            onClick={() => setViewMode('dashboard')}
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
            onClick={() => setViewMode('wizard')}
            className={`px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewMode === 'wizard'
                ? 'bg-white text-craft-primary shadow-craft-xs'
                : 'text-craft-text-muted hover:text-craft-text'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-craft-gold" />
            <span>Listing Wizard</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-craft text-xs flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Mode 1: Artisan Dashboard */}
      {viewMode === 'dashboard' ? (
        <ArtisanDashboard
          currentLanguage={currentLanguage}
          onStartNewListing={() => {
            setViewMode('wizard');
            setCurrentStep(1);
          }}
        />
      ) : (
        /* Mode 2: 7-Step Hero Wizard */
        <div className="space-y-6">
          {/* 7-Step Progress Stepper */}
          <Stepper
            steps={stepsList.map((s) => ({
              number: s.num,
              title: s.title.split(': ')[1] || s.title,
            }))}
            currentStep={currentStep}
            onStepClick={(stepNum) => setCurrentStep(stepNum as any)}
            className="border-b border-craft-border pb-4"
          />

          {/* STEP 1: Photo Capture & Gallery Upload */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <Step1PhotoCapture
                selectedFile={selectedImageFile}
                previewUrl={imagePreviewUrl}
                onPhotoSelected={(file: File) => {
                  setSelectedImageFile(file);
                  setImagePreviewUrl(URL.createObjectURL(file));
                }}
                onClear={() => {
                  setSelectedImageFile(null);
                  setImagePreviewUrl(null);
                }}
                t={t}
              />
              <div className="flex justify-end pt-2 border-t border-craft-border">
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setCurrentStep(2)}
                >
                  Next: {t.studio.step2Quality || 'Quality Check'} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: Client & Gemini Vision Quality Check */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <Step2QualityCheck
                imageFile={selectedImageFile}
                imagePreviewUrl={imagePreviewUrl || ''}
                title={title}
                currentLanguage={currentLanguage}
                onRetake={() => setCurrentStep(1)}
                onProceed={(guess: string) => {
                  if (guess) setCategoryGuess(guess);
                  setCurrentStep(3);
                }}
                t={t}
              />
              <div className="flex justify-between pt-2 border-t border-craft-border">
                <Button type="button" variant="outline" onClick={() => setCurrentStep(1)}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button type="button" variant="primary" onClick={() => setCurrentStep(3)}>
                  Next: {t.studio.step3Category || 'Confirm Category'} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Category Confirmation & Grid Picker */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <Step3CategoryConfirm
                categoryGuess={categoryGuess}
                confirmedCategory={confirmedCategory}
                onConfirm={handleCategoryConfirmed}
                t={t}
              />
              <div className="flex justify-between pt-2 border-t border-craft-border">
                <Button type="button" variant="outline" onClick={() => setCurrentStep(2)}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button type="button" variant="primary" onClick={() => setCurrentStep(4)}>
                  Next: {t.studio.step4Voice || 'Voice Details'} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: Voice Narration & Audio Fallback */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <Step4VoiceNarration
                rawNotes={rawNotes}
                setRawNotes={setRawNotes}
                title={title}
                setTitle={setTitle}
                materials={materials}
                onAddMaterial={handleAddMaterial}
                onRemoveMaterial={handleRemoveMaterial}
                originState={originState}
                setOriginState={setOriginState}
                currentLanguage={currentLanguage}
                category={confirmedCategory}
                imageBase64={imagePreviewUrl || undefined}
                onVoiceResult={handleVoiceResult}
                t={t}
              />
              <div className="flex justify-between pt-2 border-t border-craft-border">
                <Button type="button" variant="outline" onClick={() => setCurrentStep(3)}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button type="button" variant="primary" onClick={() => setCurrentStep(5)}>
                  Next: {t.studio.step5Story || 'Craft Story'} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 5: Gemini Multilingual Elevation */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <Step5MultilingualStory
                rawNotes={rawNotes}
                title={title}
                setTitle={setTitle}
                category={confirmedCategory}
                materials={materials}
                originState={originState}
                description={description}
                setDescription={setDescription}
                tags={tags}
                setTags={setTags}
                translationsState={translationsState}
                setTranslationsState={setTranslationsState}
                currentLanguage={currentLanguage}
                voiceTranslations={translationsState}
                t={t}
              />
              <div className="flex justify-between pt-2 border-t border-craft-border">
                <Button type="button" variant="outline" onClick={() => setCurrentStep(4)}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button type="button" variant="primary" onClick={() => setCurrentStep(6)}>
                  Next: {t.studio.step6Pricing || 'Explainable Pricing'} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 6: Explainable Cost-Plus & Comparable Pricing */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <Step6ExplainablePricing
                category={confirmedCategory}
                materials={materials}
                price={price}
                setPrice={setPrice}
                stockQuantity={stockQuantity}
                setStockQuantity={setStockQuantity}
                dimensions={dimensions}
                setDimensions={setDimensions}
                currentLanguage={currentLanguage}
                initialHours={extractedCraftingHours}
                initialSize={extractedSize}
                t={t}
              />
              <div className="flex justify-between pt-2 border-t border-craft-border">
                <Button type="button" variant="outline" onClick={() => setCurrentStep(5)}>
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button type="button" variant="primary" onClick={() => setCurrentStep(7)}>
                  Next: {t.studio.step7Publish || 'Review & Publish'} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 7: Review & Publish Preview */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <Step7ReviewPublish
                title={title}
                categoryName={confirmedCategory}
                originState={originState}
                materials={materials}
                dimensions={dimensions}
                price={price}
                stockQuantity={stockQuantity}
                description={description}
                tags={tags}
                imagePreviewUrl={imagePreviewUrl}
                imageUrlInput={imageUrlInput}
                translationsState={translationsState}
                currentLanguage={currentLanguage}
                submitting={submitting}
                onPublish={handlePublishSubmit}
                onBack={() => setCurrentStep(6)}
                labels={{
                  publishBtn: t.studio.publishCraftBtn || t.studio.publishBtn,
                  publishing: t.studio.publishing,
                }}
                t={t}
              />
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
