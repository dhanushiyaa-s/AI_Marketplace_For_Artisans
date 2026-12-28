export type AppLanguage = 'en' | 'kn' | 'hi';

export interface TranslationDictionary {
  brand: {
    title: string;
    tagline: string;
    subtagline: string;
  };
  nav: {
    home: string;
    explore: string;
    marketplace: string;
    artisanStudio: string;
    myOrders: string;
    adminPortal: string;
    adminLogin: string;
    askSahayak: string;
    login: string;
    register: string;
    aboutGuilds: string;
    logout: string;
    patron: string;
    craftArtisan: string;
    admin: string;
    wishlist?: string;
    artisanDashboard?: string;
  };
  hero: {
    badge: string;
    heading: string;
    subheading: string;
    tryAssistant: string;
    listAsArtisan: string;
    giBadgeTitle: string;
    giBadgeDesc: string;
    fairTradeTitle: string;
    fairTradeDesc: string;
  };
  heritageShowcase: {
    title: string;
    subtitle: string;
    channapatnaDesc: string;
    jaipurDesc: string;
    bidriwareDesc: string;
    pashminaDesc: string;
    madhubaniDesc: string;
  };
  catalog: {
    searchPlaceholder: string;
    semanticPlaceholder: string;
    semanticToggle: string;
    embeddingActive: string;
    rankBtn: string;
    giOnly: string;
    allCrafts: string;
    loading: string;
    noResultsTitle: string;
    noResultsDesc: string;
    relevanceScore: string;
    noUnderBudget: string;
    tryAdjustingFilter: string;
    detectedFilters: string;
    price: string;
    byArtisan: string;
    addToCart: string;
    viewDetails: string;
    outOfStock: string;
    inStock: string;
    giCertified: string;
    sampleBadge: string;
  };
  studio: {
    title: string;
    subtitle: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    uploadPhotoTitle: string;
    uploadPhotoDesc: string;
    chooseFile: string;
    orPasteUrl: string;
    detailsTitle: string;
    productTitleLabel: string;
    categoryLabel: string;
    materialsLabel: string;
    rawNotesLabel: string;
    speakNotesBtn: string;
    aiEnhanceBtn: string;
    aiStoryTitle: string;
    fairPricingTitle: string;
    fairPricingDesc: string;
    materialCostLabel: string;
    laborHoursLabel: string;
    hourlyWageLabel: string;
    heritagePremiumLabel: string;
    calculatedPrice: string;
    applyPriceBtn: string;
    publishBtn: string;
    publishing: string;
    publishSuccess: string;
    // Phase 2 7-step wizard keys
    step1Photo: string;
    step2Quality: string;
    step3Category: string;
    step4Voice: string;
    step5Story: string;
    step6Pricing: string;
    step7Publish: string;
    takePhoto: string;
    galleryUpload: string;
    cameraPrompt: string;
    qualityCheckTitle: string;
    analyzingImage: string;
    photoClearBadge: string;
    photoIssueBadge: string;
    titleMismatchWarning: string;
    titleMismatchNote: string;
    retakeButton: string;
    continueAnyway: string;
    categoryQuestion: string;
    yesButton: string;
    noButton: string;
    pickCategoryTitle: string;
    voiceTitle: string;
    voiceSubtitle: string;
    speakButton: string;
    stopListening: string;
    listeningActive: string;
    speechFallbackNote: string;
    transcriptLabel: string;
    orTypeNotes: string;
    descriptionTitle: string;
    elevateWithGemini: string;
    multilingualReady: string;
    pricingTitle: string;
    pricingSubtitle: string;
    quickInputsTitle: string;
    hoursSpentLabel: string;
    sizeLabel: string;
    sizeSmall: string;
    sizeMedium: string;
    sizeLarge: string;
    costPlusBreakdown: string;
    materialBaseCost: string;
    laborWage: string;
    packagingBuffer: string;
    marginPercent: string;
    estimatedRangeLabel: string;
    acceptRangeBtn: string;
    customPriceLabel: string;
    reviewTitle: string;
    reviewSubtitle: string;
    publishCraftBtn: string;
    sendingToAI: string;
    extractedFacts: string;
    missingFactsPrompt: string;
    recordingTimer: string;
    factsConfirmed: string;
    regenerateStory: string;
    // Phase 1 Product Creation Sections & Taxonomy
    sectionPhotos: string;
    sectionInfo: string;
    sectionStory: string;
    sectionPricing: string;
    sectionReview: string;
    broadCategory: string;
    craftTradition: string;
    originRegion: string;
    technique: string;
    validationIssuesNotice: string;
    readyToSubmit: string;
    submittedUnderReview: string;
    submittedApproved: string;
    submittedNeedsChanges: string;
    noPhotoUploaded: string;
    removePhoto: string;
    replacePhoto: string;
    useCamera: string;
    cameraInstruction: string;
    pricingNotice: string;
    translateToEnglish?: string;
    translating?: string;
    translateAndEnhance?: string;
    enhancing?: string;
    speakTitle?: string;
    speakTechnique?: string;
    speakNotes?: string;
    typeNotes?: string;
    speakPrompt?: string;
    listening?: string;
    clear?: string;
    retry?: string;
    unableToEnhance?: string;
    backToDashboard?: string;
    originalTranscript?: string;
    faithfulTranslation?: string;
    enhancedVersion?: string;
    draftSaved?: string;
    draftFound?: string;
    resumeDraft?: string;
    discardDraft?: string;
    clearDraft?: string;
  };
  artisanDashboard: {
    title: string;
    welcomeMessage: string;
    todaySales: string;
    ordersToPack: string;
    readAloudSummary: string;
    listeningSummary: string;
    listNewCraftBtn: string;
    summarySpoken: string;
    weeklyInsight: string;
  };
  wishlist: {
    title: string;
    emptyTitle: string;
    emptySubtitle: string;
    exploreCrafts: string;
    addedToast: string;
    removedToast: string;
    itemCount: string;
    remove: string;
    moveToCart: string;
  };
  cart: {
    title: string;
    itemsCount: string;
    emptyTitle: string;
    emptyDesc: string;
    deliveryAddress: string;
    subtotal: string;
    tax: string;
    shipping: string;
    freeShipping: string;
    grandTotal: string;
    signInPrompt: string;
    signInToCheckout: string;
    confirmOrder: string;
    orderSuccessTitle: string;
    orderSuccessDesc: string;
    continueExploring: string;
    paymentCancelled: string;
    paymentFailed: string;
    demoPaymentNotice: string;
    verifyingPayment: string;
  };
  productModal: {
    giOrigin: string;
    inStock: string;
    soldOut: string;
    sampleBadge: string;
    illustrativeNotice: string;
    origin: string;
    materials: string;
    dimensions: string;
    craftStoryTitle: string;
    addCartBtn: string;
    reviewsTitle: string;
    noReviews: string;
    submitReviewBtn: string;
    yourRating: string;
    languageToggle: string;
  };
  auth: {
    welcome: string;
    customerRole: string;
    artisanRole: string;
    signInTab: string;
    registerCustomerTab: string;
    registerArtisanTab: string;
    voiceHelpBanner: string;
    welcomeCustomer: string;
    welcomeArtisan: string;
    welcomeAdmin: string;
    logoutMessage: string;
  };
  landing: {
    chooseLanguage: string;
    trustGi: string;
    trustPayments: string;
    trustDirect: string;
    categoryTilesTitle: string;
    categoryTilesSubtitle: string;
    featuredArtisansTitle: string;
    featuredArtisansSubtitle: string;
    mostSoldTitle: string;
    mostSoldSubtitle: string;
    viewArtisanShop: string;
    verifiedMaster: string;
  };
  footer: {
    tagline: string;
    craftLineages: string;
    techStack?: string;
  };
}

export const translations: Record<AppLanguage, TranslationDictionary> = {
  en: {
    brand: {
      title: 'KalaKrit',
      tagline: 'Indian Artisan Marketplace',
      subtagline: 'Direct from Indian Hands to Global Homes',
    },
    nav: {
      home: 'Home',
      explore: 'Explore Crafts',
      marketplace: 'Crafts Marketplace',
      artisanStudio: 'Artisan Studio',
      myOrders: 'My Orders',
      adminPortal: 'Admin Portal',
      adminLogin: 'Admin Sign In',
      askSahayak: 'Ask Sahayak',
      login: 'Login',
      register: 'Register',
      aboutGuilds: 'Heritage Guilds',
      logout: 'Logout',
      patron: 'Patron',
      craftArtisan: 'Craft Artisan',
      admin: 'Marketplace Admin',
      wishlist: 'Wishlist',
    },
    hero: {
      badge: 'Fair Trade • Authentic Craft • Direct Artisan Empowerment',
      heading: 'Direct from Indian Hands to Global Homes',
      subheading:
        'Empowering generational craft communities with AI-assisted cataloging, honest pricing, and multilingual voice access in English, ಕನ್ನಡ, and हिन्दी.',
      tryAssistant: 'Try Multilingual Voice Assistant',
      listAsArtisan: 'List as an Artisan',
      giBadgeTitle: '100% Certified',
      giBadgeDesc: 'Authentic Artisan Lineage',
      fairTradeTitle: '0% Commission',
      fairTradeDesc: 'Direct to Master Artisan Guilds',
    },
    heritageShowcase: {
      title: 'Protected Indian Craft Lineages',
      subtitle: 'Preserving millennia of living cultural knowledge without exploitative intermediaries',
      channapatnaDesc: 'Karnataka — Lathe-turned ivory-wood toys bathed in natural vegetable lacquer and turmeric.',
      jaipurDesc: 'Rajasthan — Egyptian quartz paste ceramics glazed in vibrant Persian cobalt and turquoise.',
      bidriwareDesc: 'Karnataka — Pure silver wire inlay set into velvet-black soil-oxidized zinc alloy.',
      pashminaDesc: 'Kashmir — Hand-spun nomadic Changthangi cashmere woven with needlework Sozni embroidery.',
      madhubaniDesc: 'Bihar — Timeless Mithila folklore rendered with bamboo nibs, soot, and mineral pigments.',
    },
    catalog: {
      searchPlaceholder: "Search by craft, material, state (e.g., 'wood', 'Karnataka', 'silver')...",
      semanticPlaceholder: "Enter query in English, ಕನ್ನಡ, or हिन्दी (e.g. 'ಮಕ್ಕಳ ಆಟಿಕೆಗಳು', 'silver inlay')...",
      semanticToggle: 'AI Multilingual Search',
      embeddingActive: 'AI-Powered Multilingual Search',
      rankBtn: 'Rank',
      giOnly: 'Verified Artisans Only',
      allCrafts: 'All Crafts',
      loading: 'Loading handcrafted treasures from database...',
      noResultsTitle: 'No artisan creations match your search',
      noResultsDesc: 'Try adjusting your search terms or clearing the category filters.',
      relevanceScore: 'Relevance Score',
      noUnderBudget: 'No handcrafted products found under ₹',
      tryAdjustingFilter: 'Try increasing your budget or clearing category filters.',
      detectedFilters: 'Intent & Constraints Detected',
      price: 'Price',
      byArtisan: 'By',
      addToCart: 'Add',
      viewDetails: 'View',
      outOfStock: 'Out of Stock',
      inStock: 'In Stock',
      giCertified: 'Verified Artisan',
      sampleBadge: 'Sample image',
    },
    studio: {
      title: 'Artisan Studio — Craft Cataloging Portal',
      subtitle: 'Catalog your handcrafted treasures with honest pricing, artisan verification, and AI-assisted storytelling.',
      step1: '1. Craft Photograph',
      step2: '2. Craft Details & Voice',
      step3: '3. Gemini AI Story',
      step4: '4. Evidence-Based Pricing',
      step5: '5. Review & Publish',
      uploadPhotoTitle: 'Authentic Craft Photography',
      uploadPhotoDesc: 'Upload genuine photographs of your handcrafted item. No stock images or digital renders.',
      chooseFile: 'Choose Image File (JPG, PNG, WEBP)',
      orPasteUrl: 'Or paste authentic image URL (optional)',
      detailsTitle: 'Product Details & Cultural Lineage',
      productTitleLabel: 'Product Title',
      categoryLabel: 'Craft Category',
      materialsLabel: 'Authentic Materials',
      rawNotesLabel: 'Artisan Craft Notes (Spoken or Typed)',
      speakNotesBtn: 'Speak Notes',
      aiEnhanceBtn: 'Elevate Story with AI',
      aiStoryTitle: 'Official Craft Story (Displayed to Customers)',
      fairPricingTitle: 'Evidence-Based Fair Pricing Calculator',
      fairPricingDesc: 'Ensure your work is fairly valued based on transparent material costs, master artisan labor hours, and generational craft heritage.',
      materialCostLabel: 'Raw Material Cost (₹)',
      laborHoursLabel: 'Crafting Time (Hours)',
      hourlyWageLabel: 'Master Labor Rate (₹/Hour)',
      heritagePremiumLabel: 'Craft Heritage & Skill Premium (₹)',
      calculatedPrice: 'Recommended Fair Artisan Price',
      applyPriceBtn: 'Apply Recommended Price',
      publishBtn: 'Publish Craft to KalaKrit Marketplace',
      publishing: 'Publishing Craft Listing...',
      publishSuccess: 'Product successfully published with authentic craft photography!',
      // Phase 2 7-step wizard keys
      step1Photo: '1. Photo Capture',
      step2Quality: '2. Quality Check',
      step3Category: '3. Category Confirm',
      step4Voice: '4. Voice Details',
      step5Story: '5. AI Story & Tags',
      step6Pricing: '6. Fair Pricing',
      step7Publish: '7. Review & Publish',
      takePhoto: 'Take Photo with Camera',
      galleryUpload: 'Upload from Gallery',
      cameraPrompt: 'Allow camera access to capture your craft in high resolution.',
      qualityCheckTitle: 'Craft Photography Quality Inspection',
      analyzingImage: 'Analyzing image clarity, illumination, and focus with Gemini...',
      photoClearBadge: 'Crystal Clear & Well Lit',
      photoIssueBadge: 'Photo Needs Adjustment',
      titleMismatchWarning: 'Photo may not match the entered title',
      titleMismatchNote: 'The image appears to show something different from your title. You can retake the photo or continue.',
      retakeButton: 'Retake Photo',
      continueAnyway: 'Continue Anyway',
      categoryQuestion: 'Is this',
      yesButton: 'Yes, Exactly',
      noButton: 'No, Pick Category',
      pickCategoryTitle: 'Choose Your Authentic Craft Tradition',
      voiceTitle: 'Voice Craft Narration',
      voiceSubtitle: 'Speak naturally in your mother tongue. We capture materials, generational lineage, and techniques.',
      speakButton: 'Start Recording Voice',
      stopListening: 'Stop Recording',
      listeningActive: 'Listening carefully... Speak now',
      speechFallbackNote: 'Live waveform active. If speech recognition is unsupported, recording is sent directly to Gemini.',
      transcriptLabel: 'Spoken Transcript (Tap to Edit)',
      orTypeNotes: 'Or type your craft notes here if you prefer typing',
      descriptionTitle: 'Gemini Multilingual Storytelling',
      elevateWithGemini: 'Generate Multilingual Craft Narrative',
      multilingualReady: 'Generated simultaneously in English, ಕನ್ನಡ, and हिन्दी',
      pricingTitle: 'Explainable Fair Trade Pricing Calculator',
      pricingSubtitle: 'Transparent cost-plus calculation combined with 5 embedding comparables for ethical earnings.',
      quickInputsTitle: '3 Quick Inputs (Voice or Tap)',
      hoursSpentLabel: 'Hours Spent Crafting',
      sizeLabel: 'Craft Size',
      sizeSmall: 'Small (< 15 cm)',
      sizeMedium: 'Medium (15 - 30 cm)',
      sizeLarge: 'Large (> 30 cm)',
      costPlusBreakdown: 'Cost-Plus Foundation Breakdown',
      materialBaseCost: 'Material Cost Baseline',
      laborWage: 'Artisan Living Wage (₹150/hr)',
      packagingBuffer: 'Safe Packing Buffer',
      marginPercent: 'Artisan Fair Margin',
      estimatedRangeLabel: 'Estimated Fair Market Range',
      acceptRangeBtn: 'Accept Recommended Range',
      customPriceLabel: 'Final Listing Price (₹)',
      reviewTitle: 'Final Review & Regional Preview',
      reviewSubtitle: 'Preview how your craft listing appears to collectors and customers.',
      publishCraftBtn: 'Publish Craft to Marketplace',
      sendingToAI: 'Analyzing voice & extracting craft details with Gemini...',
      extractedFacts: 'Extracted Craft Facts',
      missingFactsPrompt: 'Missing details — could you tell us:',
      recordingTimer: 'Recording ({s}s / 60s limit)',
      factsConfirmed: 'Facts confirmed — Generating story',
      regenerateStory: 'Regenerate Story',
      sectionPhotos: 'Product Photos',
      sectionInfo: 'Product Information',
      sectionStory: 'AI Craft Story',
      sectionPricing: 'Fair Pricing',
      sectionReview: 'Review & Submit',
      broadCategory: 'Product Category',
      craftTradition: 'Craft Tradition',
      originRegion: 'Region / State',
      technique: 'Crafting Technique',
      validationIssuesNotice: 'issues need attention before submission',
      readyToSubmit: 'All mandatory details complete and ready for submission.',
      submittedUnderReview: 'Submitted for review. Our trust & safety team will verify your listing.',
      submittedApproved: 'Craft published directly to the live marketplace!',
      submittedNeedsChanges: 'Changes requested by moderation team.',
      noPhotoUploaded: 'No product photo uploaded yet',
      removePhoto: 'Remove photo',
      replacePhoto: 'Replace photo',
      useCamera: 'Use Camera',
      cameraInstruction: 'Take an authentic, well-lit photo of your craft creation',
      pricingNotice: 'Production-cost foundation based on your supplied inputs. External market-aware pricing will be available in an upcoming update.',
      translateToEnglish: 'Translate to English',
      translating: 'Translating...',
      translateAndEnhance: 'Translate & Enhance',
      enhancing: 'Translating & Enhancing...',
      speakTitle: 'Speak Title',
      speakTechnique: 'Speak Technique',
      speakNotes: 'Speak Notes',
      typeNotes: 'Type Notes',
      speakPrompt: 'Speak in your preferred language or type your notes.',
      listening: 'Listening...',
      clear: 'Clear',
      retry: 'Retry',
      unableToEnhance: 'Unable to translate or enhance this content right now.',
      backToDashboard: 'Back to Dashboard',
      originalTranscript: 'Original Transcript',
      faithfulTranslation: 'Faithful Translation (English)',
      enhancedVersion: 'Enhanced Marketplace Description',
      draftSaved: 'Draft saved locally',
      draftFound: 'Unsaved craft listing draft found',
      resumeDraft: 'Resume Draft',
      discardDraft: 'Discard Draft',
      clearDraft: 'Start Fresh',
    },
    artisanDashboard: {
      title: 'Artisan Heritage Dashboard',
      welcomeMessage: 'Namaskara! Welcome back to your master craft studio.',
      todaySales: "Today's Sales",
      ordersToPack: 'Orders to Pack',
      readAloudSummary: 'Read Weekly Summary Aloud',
      listeningSummary: 'Playing audio summary in your language...',
      listNewCraftBtn: '+ List New Craft in Studio',
      summarySpoken: 'This week you received 2 new orders with total earnings of ₹2,900. 1 order is ready to pack for Channapatna Toys.',
      weeklyInsight: 'Your authentic Channapatna lathe craft has received 98% positive patron feedback this week.',
    },
    wishlist: {
      title: 'My Saved Crafts',
      emptyTitle: 'Your wishlist is empty',
      emptySubtitle: 'Save your favorite authentic handcrafted items to purchase later.',
      exploreCrafts: 'Explore Marketplace',
      addedToast: 'Added to wishlist',
      removedToast: 'Removed from wishlist',
      itemCount: 'saved items',
      remove: 'Remove',
      moveToCart: 'Move to Cart',
    },
  cart: {
      title: 'Artisan Shopping Cart',
      itemsCount: 'items',
      emptyTitle: 'Your craft basket is empty.',
      emptyDesc: 'Explore authentic handcrafted treasures to add.',
      deliveryAddress: 'Delivery Address',
      subtotal: 'Subtotal',
      tax: 'GST (5% Craft Tax)',
      shipping: 'Shipping',
      freeShipping: 'FREE',
      grandTotal: 'Grand Total',
      signInPrompt: 'Please sign in as a patron or register to complete your order directly with Indian artisans.',
      signInToCheckout: 'Sign In as Patron to Checkout',
      confirmOrder: 'Confirm & Place Order',
      orderSuccessTitle: 'Order Placed Successfully!',
      orderSuccessDesc: 'Thank you for empowering Indian artisans directly. Your verified order ID is:',
      continueExploring: 'Continue Exploring Crafts',
      paymentCancelled: 'Payment was cancelled. You can retry payment anytime.',
      paymentFailed: 'Payment processing failed. Please check your account or try another payment method.',
      demoPaymentNotice: 'Demo payment mode active (No live gateway credentials configured).',
      verifyingPayment: 'Verifying payment with secure gateway...',
    },
    productModal: {
      giOrigin: 'Authentic Heritage Origin',
      inStock: 'In Stock',
      soldOut: 'Sold Out',
      sampleBadge: 'Sample image',
      illustrativeNotice: 'Illustrative demonstration photograph (Wikimedia Commons open license)',
      origin: 'Origin',
      materials: 'Materials',
      dimensions: 'Dimensions',
      craftStoryTitle: 'Artisan Craft Story',
      addCartBtn: 'Add to Shopping Cart',
      reviewsTitle: 'Customer Reviews & Cultural Verification',
      noReviews: 'No customer reviews yet. Be the first to verify this artisan’s work!',
      submitReviewBtn: 'Submit Verified Review',
      yourRating: 'Your Rating',
      languageToggle: 'Story Language',
    },
    auth: {
      welcome: 'Welcome to KalaKrit',
      customerRole: 'Customer',
      artisanRole: 'Artisan / शिल्पी',
      signInTab: 'Sign In',
      registerCustomerTab: 'Create Customer Account',
      registerArtisanTab: 'Register as Artisan',
      voiceHelpBanner: 'Need help logging in? Speak in ಕನ್ನಡ, हिन्दी or English',
      welcomeCustomer: 'Welcome, {{name}}',
      welcomeArtisan: 'Welcome back, {{name}} – your workshop is ready',
      welcomeAdmin: 'Welcome, Administrator',
      logoutMessage: 'Logging out of KalaKrit...',
    },
    landing: {
      chooseLanguage: 'Choose your language',
      trustGi: '100% Verified Artisan Origin',
      trustPayments: 'Zero-Middleman Secure Payouts',
      trustDirect: 'Direct from Generational Artisans',
      categoryTilesTitle: 'Protected Craft Traditions',
      categoryTilesSubtitle: 'Explore authentic hand-turned lacquer, glazed quartz ceramics, and handwoven royal textiles',
      featuredArtisansTitle: 'Featured Master Artisans',
      featuredArtisansSubtitle: 'Meet the generational families keeping India’s cultural heritage alive',
      mostSoldTitle: 'Most Sold Handcrafted Creations',
      mostSoldSubtitle: 'Timeless heirlooms cherished by craft connoisseurs across the nation',
      viewArtisanShop: 'View Artisan Lineage',
      verifiedMaster: 'Verified Master Artisan',
    },
    footer: {
      tagline: 'KalaKrit — AI-Powered Multilingual Marketplace for Local Artisans',
      craftLineages: "Celebrating India's rich heritage of traditional art, crafts, and cultural expressions.\nEmpowering artisans and preserving timeless craftsmanship for generations to come.",
      techStack: '',
    },
  },

  kn: {
    brand: {
      title: 'ಕಲಾಕೃತ್',
      tagline: 'ಭಾರತೀಯ ಕುಶಲಕರ್ಮಿಗಳ ಮಾರುಕಟ್ಟೆ',
      subtagline: 'ಭಾರತೀಯ ಕರಕುಶಲಕರ್ಮಿಗಳ ಕೈಗಳಿಂದ ಜಾಗತಿಕ ಮನೆಗಳಿಗೆ',
    },
    nav: {
      home: 'ಮುಖಪುಟ',
      explore: 'ಕರಕುಶಲ ವಸ್ತುಗಳು',
      marketplace: 'ಕರಕುಶಲ ಮಾರುಕಟ್ಟೆ',
      artisanStudio: 'ಕುಶಲಕರ್ಮಿ ಸ್ಟುಡಿಯೋ',
      myOrders: 'ನನ್ನ ಆದೇಶಗಳು',
      adminPortal: 'ನಿರ್ವಾಹಕ ಪೋರ್ಟಲ್',
      adminLogin: 'ನಿರ್ವಾಹಕ ಲಾಗಿನ್',
      askSahayak: 'ಸಹಾಯಕನಿಗೆ ಕೇಳಿ',
      login: 'ಲಾಗಿನ್',
      register: 'ನೋಂದಣಿ',
      aboutGuilds: 'ಪರಂಪರೆ ಸಂಘಗಳು',
      logout: 'ಲಾಗ್ ಔಟ್',
      patron: 'ಗ್ರಾಹಕರು',
      craftArtisan: 'ಕುಶಲಕರ್ಮಿ',
      admin: 'ಮಾರುಕಟ್ಟೆ ನಿರ್ವಾಹಕ',
    },
    hero: {
      badge: 'ನ್ಯಾಯಯುತ ವ್ಯಾಪಾರ • ಅಧಿಕೃತ ಕರಕುಶಲ • ನೇರ ಕುಶಲಕರ್ಮಿ ಸಬಲೀಕರಣ',
      heading: 'ಭಾರತೀಯ ಕರಕುಶಲಕರ್ಮಿಗಳ ಕೈಗಳಿಂದ ಜಾಗತಿಕ ಮನೆಗಳಿಗೆ',
      subheading:
        'ಪೀಳಿಗೆಯ ಕರಕುಶಲ ಸಮುದಾಯಗಳಿಗೆ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಆಧಾರಿತ ಕ್ಯಾಟಲಾಗ್, ನ್ಯಾಯಯುತ ಬೆಲೆ ಮತ್ತು ಕನ್ನಡ, ಹಿಂದಿ, ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸೌಲಭ್ಯ.',
      tryAssistant: 'ಬಹುಭಾಷಾ ಧ್ವನಿ ಸಹಾಯಕವನ್ನು ಪ್ರಯತ್ನಿಸಿ',
      listAsArtisan: 'ಕುಶಲಕರ್ಮಿಯಾಗಿ ನೋಂದಾಯಿಸಿ',
      giBadgeTitle: '೧೦೦% ಪ್ರಮಾಣೀಕೃತ',
      giBadgeDesc: 'ಅಧಿಕೃತ ಕುಶಲಕರ್ಮಿ ಪರಂಪರೆ',
      fairTradeTitle: '೦% ಕಮಿಷನ್',
      fairTradeDesc: 'ನೇರವಾಗಿ ಕುಶಲಕರ್ಮಿಗಳಿಗೆ ಪಾವತಿ',
    },
    heritageShowcase: {
      title: 'ಭಾರತೀಯ ಪರಂಪರೆಯ ಸಂರಕ್ಷಿತ ಕರಕುಶಲ ಕಲೆಗಳು',
      subtitle: 'ಮಧ್ಯವರ್ತಿಗಳ ಶೋಷಣೆಯಿಲ್ಲದೆ ಸಹಸ್ರಾರು ವರ್ಷಗಳ ಸಾಂಪ್ರದಾಯಿಕ ಕಲೆಗಳನ್ನು ಉಳಿಸುವುದು',
      channapatnaDesc: 'ಕರ್ನಾಟಕ — ನೈಸರ್ಗಿಕ ತರಕಾರಿ ಬಣ್ಣ ಮತ್ತು ಅರಗಿನಿಂದ ತಯಾರಾದ ಸಾಂಪ್ರದಾಯಿಕ ಚನ್ನಪಟ್ಟಣ ಆಟಿಕೆಗಳು.',
      jaipurDesc: 'ರಾಜಸ್ಥಾನ — ಪರ್ಷಿಯನ್ ನೀಲಿ ಮತ್ತು ಹಸಿರು ಹೊಳಪಿನ ವಿಶಿಷ್ಟ ಜೈಪುರ ಬ್ಲೂ ಪಾಟರಿ.',
      bidriwareDesc: 'ಕರ್ನಾಟಕ — ಬಿದಿರಿನ ಕಪ್ಪು ಲೋಹದ ಮೇಲೆ ಶುದ್ಧ ಬೆಳ್ಳಿಯ ಚಿತ್ತಾರ ಕೆತ್ತನೆ (ಬಿದ್ರಿ ಕಲೆ).',
      pashminaDesc: 'ಕಾಶ್ಮೀರ — ಲಡಾಖ್‌ನ ಚಾಂಗ್‌ಥಾಂಗಿ ಉಣ್ಣೆಯಿಂದ ಕೈಮಗ್ಗದಲ್ಲಿ ನೇಯ್ದ ಪಶ್ಮಿನಾ ಶಾಲುಗಳು.',
      madhubaniDesc: 'ಬಿಹಾರ — ನೈಸರ್ಗಿಕ ಖನಿಜ ಬಣ್ಣಗಳು ಮತ್ತು ಬಿದಿರಿನ ಕಡ್ಡಿಯಿಂದ ರಚಿಸಿದ ಮಧುಬನಿ ಜಾನಪದ ಚಿತ್ರಕಲೆ.',
    },
    catalog: {
      searchPlaceholder: "ಕಲೆ, ವಸ್ತು ಅಥವಾ ರಾಜ್ಯದ ಮೂಲಕ ಹುಡುಕಿ (ಉದಾ: 'ಮರ', 'ಕರ್ನಾಟಕ', 'ಬೆಳ್ಳಿ')...",
      semanticPlaceholder: "ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹುಡುಕಿ (ಉದಾ: 'ಮಕ್ಕಳ ಆಟಿಕೆಗಳು', 'ಬೆಳ್ಳಿ ಹೂಜಿ')...",
      semanticToggle: 'AI ಬಹುಭಾಷಾ ಹುಡುಕಾಟ',
      embeddingActive: 'AI-ಚಾಲಿತ ಬಹುಭಾಷಾ ಹುಡುಕಾಟ ಸಕ್ರಿಯವಾಗಿದೆ',
      rankBtn: 'ಶ್ರೇಯಾಂಕ',
      giOnly: 'ಪರಿಶೀಲಿಸಿದ ಕುಶಲಕರ್ಮಿಗಳು ಮಾತ್ರ',
      allCrafts: 'ಎಲ್ಲಾ ಕರಕುಶಲಗಳು',
      loading: 'ಡೇಟಾಬೇಸ್‌ನಿಂದ ಕರಕುಶಲ ಉತ್ಪನ್ನಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
      noResultsTitle: 'ಯಾವುದೇ ಕರಕುಶಲ ಉತ್ಪನ್ನಗಳು ದೊರೆತಿಲ್ಲ',
      noResultsDesc: 'ಹುಡುಕಾಟ ಪದಗಳನ್ನು ಬದಲಿಸಿ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ.',
      relevanceScore: 'ಹೊಂದಾಣಿಕೆ ಅಂಕ',
      noUnderBudget: '₹ ಮೊತ್ತಕ್ಕಿಂತ ಕಡಿಮೆ ಯಾವುದೇ ಕರಕುಶಲ ಉತ್ಪನ್ನಗಳು ದೊರೆತಿಲ್ಲ: ₹',
      tryAdjustingFilter: 'ದಯವಿಟ್ಟು ಬಜೆಟ್ ಮಿತಿ ಹೆಚ್ಚಿಸಿ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಿಸಿ.',
      detectedFilters: 'ಗುರುತಿಸಲಾದ ಶೋಧನಾ ಮಾನದಂಡಗಳು',
      price: 'ಬೆಲೆ',
      byArtisan: 'ಕುಶಲಕರ್ಮಿ',
      addToCart: 'ಸೇರಿಸಿ',
      viewDetails: 'ವಿವರ',
      outOfStock: 'ಖಾಲಿಯಾಗಿದೆ',
      inStock: 'ಲಭ್ಯವಿದೆ',
      giCertified: 'ಪರಿಶೀಲಿಸಿದ ಕುಶಲಕರ್ಮಿ',
      sampleBadge: 'ಮಾದರಿ ಚಿತ್ರ',
    },
    studio: {
      title: 'ಕುಶಲಕರ್ಮಿ ಸ್ಟುಡಿಯೋ — ಉತ್ಪನ್ನ ಕ್ಯಾಟಲಾಗ್ ಪೋರ್ಟಲ್',
      subtitle: 'ನ್ಯಾಯಯುತ ಬೆಲೆ, ಕುಶಲಕರ್ಮಿ ಪರಿಶೀಲನೆ ಮತ್ತು ಎಐ ಕಥೆಯೊಂದಿಗೆ ನಿಮ್ಮ ಕರಕುಶಲ ವಸ್ತುಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡಿ.',
      step1: '೧. ಕಲಾಕೃತಿಯ ಛಾಯಾಚಿತ್ರ',
      step2: '೨. ವಿವರಗಳು ಮತ್ತು ಧ್ವನಿ ಟಿಪ್ಪಣಿ',
      step3: '೩. ಜೆಮಿನಿ ಎಐ ಕಥೆ',
      step4: '೪. ನ್ಯಾಯಯುತ ಬೆಲೆ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
      step5: '೫. ಪರಿಶೀಲಿಸಿ ಪ್ರಕಟಿಸಿ',
      uploadPhotoTitle: 'ಅಧಿಕೃತ ಕರಕುಶಲ ಛಾಯಾಚಿತ್ರ',
      uploadPhotoDesc: 'ನಿಮ್ಮ ಕೈಯಿಂದ ತಯಾರಿಸಿದ ನೈಜ ಛಾಯಾಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಸ್ಟಾಕ್ ಫೋಟೋಗಳನ್ನು ಬಳಸಬೇಡಿ.',
      chooseFile: 'ಚಿತ್ರದ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ (JPG, PNG, WEBP)',
      orPasteUrl: 'ಅಥವಾ ಚಿತ್ರದ URL ನಮೂದಿಸಿ (ಐಚ್ಛಿಕ)',
      detailsTitle: 'ಉತ್ಪನ್ನ ವಿವರಗಳು ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಪರಂಪರೆ',
      productTitleLabel: 'ಉತ್ಪನ್ನದ ಹೆಸರು',
      categoryLabel: 'ಕರಕುಶಲ ವಿಭಾಗ',
      materialsLabel: 'ನೈಸರ್ಗಿಕ ಸಾಮಗ್ರಿಗಳು',
      rawNotesLabel: 'ಕುಶಲಕರ್ಮಿ ಟಿಪ್ಪಣಿಗಳು (ಧ್ವನಿ ಅಥವಾ ಟೈಪಿಂಗ್)',
      speakNotesBtn: 'ಮಾತನಾಡಿ ಹೇಳಿ',
      aiEnhanceBtn: 'ಎಐ ಮೂಲಕ ಕಥೆ ರಚಿಸಿ',
      aiStoryTitle: 'ಅಧಿಕೃತ ಕರಕುಶಲ ಕಥೆ (ಗ್ರಾಹಕರಿಗೆ ತೋರಿಸಲು)',
      fairPricingTitle: 'ಸಾಕ್ಷ್ಯಾಧಾರಿತ ನ್ಯಾಯಯುತ ಬೆಲೆ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
      fairPricingDesc: 'ಕಚ್ಚಾ ವಸ್ತುಗಳು, ಕುಶಲಕರ್ಮಿಗಳ ಕೆಲಸದ ಸಮಯ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಕರಕುಶಲ ಕಲೆಯ ಆಧಾರದಲ್ಲಿ ನ್ಯಾಯಯುತ ಬೆಲೆ ನಿರ್ಧರಿಸಿ.',
      materialCostLabel: 'ಕಚ್ಚಾ ಸಾಮಗ್ರಿಗಳ ವೆಚ್ಚ (₹)',
      laborHoursLabel: 'ಕೆಲಸದ ಸಮಯ (ಗಂಟೆಗಳು)',
      hourlyWageLabel: 'ಗಂಟೆಯ ಕೂಲಿ ದರ (₹/ಗಂಟೆ)',
      heritagePremiumLabel: 'ಕರಕುಶಲ ಪರಂಪರೆ ಮತ್ತು ಕೌಶಲ್ಯ ಮೌಲ್ಯ (₹)',
      calculatedPrice: 'ಶಿಫಾರಸು ಮಾಡಿದ ನ್ಯಾಯಯುತ ಬೆಲೆ',
      applyPriceBtn: 'ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಲೆ ಅನ್ವಯಿಸಿ',
      publishBtn: 'ಕಲಾಕೃತ್ ಮಾರುಕಟ್ಟೆಗೆ ಪ್ರಕಟಿಸಿ',
      publishing: 'ಉತ್ಪನ್ನ ಪ್ರಕಟಿಸಲಾಗುತ್ತಿದೆ...',
      publishSuccess: 'ಅಧಿಕೃತ ಛಾಯಾಚಿತ್ರದೊಂದಿಗೆ ಉತ್ಪನ್ನ ಯಶಸ್ವಿಯಾಗಿ ಪ್ರಕಟವಾಗಿದೆ!',
      // Phase 2 7-step wizard keys
      step1Photo: '೧. ಛಾಯಾಚಿತ್ರ',
      step2Quality: '೨. ಗುಣಮಟ್ಟ ಪರೀಕ್ಷೆ',
      step3Category: '೩. ವಿಭಾಗ ದೃಢೀಕರಣ',
      step4Voice: '೪. ಧ್ವನಿ ವಿವರಗಳು',
      step5Story: '೫. ಎಐ ಕಥೆ ಮತ್ತು ಟ್ಯಾಗ್‌ಗಳು',
      step6Pricing: '೬. ನ್ಯಾಯಯುತ ಬೆಲೆ',
      step7Publish: '೭. ಪರಿಶೀಲನೆ ಮತ್ತು ಪ್ರಕಟಣೆ',
      takePhoto: 'ಕ್ಯಾಮೆರಾದಿಂದ ಫೋಟೋ ತೆಗೆಯಿರಿ',
      galleryUpload: 'ಗ್ಯಾಲರಿಯಿಂದ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
      cameraPrompt: 'ಉನ್ನತ ಗುಣಮಟ್ಟದ ಫೋಟೋ ತೆಗೆಯಲು ಕ್ಯಾಮೆರಾ ಅನುಮತಿ ನೀಡಿ.',
      qualityCheckTitle: 'ಕರಕುಶಲ ಛಾಯಾಚಿತ್ರ ಗುಣಮಟ್ಟ ಪರಿಶೀಲನೆ',
      analyzingImage: 'ಜೆಮಿನಿ ಮೂಲಕ ಬೆಳಕು, ಸ್ಪಷ್ಟತೆ ಮತ್ತು ವಿಭಾಗವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
      photoClearBadge: 'ಸ್ಪಷ್ಟ ಮತ್ತು ಉತ್ತಮ ಬೆಳಕು ಇದೆ',
      photoIssueBadge: 'ಫೋಟೋ ಸುಧಾರಣೆ ಅಗತ್ಯವಿದೆ',
      titleMismatchWarning: 'ಫೋಟೋ ನಮೂದಿಸಿದ ಶೀರ್ಷಿಕೆಗೆ ಹೊಂದಿಕೆಯಾಗದಿರಬಹುದು',
      titleMismatchNote: 'ಚಿತ್ರವು ನಿಮ್ಮ ಶೀರ್ಷಿಕೆಗಿಂತ ಭಿನ್ನವಾದ ವಸ್ತುವನ್ನು ತೋರಿಸುತ್ತಿರುವಂತೆ ತೋರುತ್ತದೆ. ನೀವು ಮತ್ತೆ ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಬಹುದು ಅಥವಾ ಮುಂದುವರಿಯಬಹುದು.',
      retakeButton: 'ಮತ್ತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ',
      continueAnyway: 'ಹಾಗೆಯೇ ಮುಂದುವರಿಯಿರಿ',
      categoryQuestion: 'ಇದು',
      yesButton: 'ಹೌದು, ಸರಿಯಾಗಿದೆ',
      noButton: 'ಇಲ್ಲ, ಬೇರೆ ವಿಭಾಗ ಆರಿಸಿ',
      pickCategoryTitle: 'ನಿಮ್ಮ ಸಾಂಪ್ರದಾಯಿಕ ಕರಕುಶಲ ವಿಭಾಗವನ್ನು ಆರಿಸಿ',
      voiceTitle: 'ಧ್ವನಿ ಮೂಲಕ ಕಲಾಕೃತಿ ವಿವರಣೆ',
      voiceSubtitle: 'ನಿಮ್ಮ ಮಾತೃಭಾಷೆಯಲ್ಲಿ ಮುಕ್ತವಾಗಿ ಮಾತನಾಡಿ. ನೈಸರ್ಗಿಕ ವಸ್ತುಗಳು ಮತ್ತು ಕಲೆಯ ಪರಂಪರೆಯನ್ನು ನಾವು ದಾಖಲಿಸುತ್ತೇವೆ.',
      speakButton: 'ಧ್ವನಿ ರೆಕಾರ್ಡಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ',
      stopListening: 'ರೆಕಾರ್ಡಿಂಗ್ ನಿಲ್ಲಿಸಿ',
      listeningActive: 'ಗಮನವಿಟ್ಟು ಆಲಿಸಲಾಗುತ್ತಿದೆ... ಮಾತನಾಡಿ',
      speechFallbackNote: 'ಲೈವ್ ತರಂಗಾಂತರ ಸಕ್ರಿಯವಾಗಿದೆ. ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿಸದಿದ್ದರೆ ರೆಕಾರ್ಡಿಂಗ್ ನೇರವಾಗಿ ಜೆಮಿನಿಗೆ ತಲುಪುತ್ತದೆ.',
      transcriptLabel: 'ದಾಖಲಾದ ಧ್ವನಿ ಪಠ್ಯ (ತಿದ್ದಲು ಸ್ಪರ್ಶಿಸಿ)',
      orTypeNotes: 'ಅಥವಾ ಟೈಪ್ ಮಾಡಲು ಬಯಸಿದರೆ ಇಲ್ಲಿ ಬರೆಯಿರಿ',
      descriptionTitle: 'ಜೆಮಿನಿ ಬಹುಭಾಷಾ ಸಾಂಸ್ಕೃತಿಕ ಕಥೆ',
      elevateWithGemini: 'ಬಹುಭಾಷಾ ಕರಕುಶಲ ಕಥೆಯನ್ನು ರಚಿಸಿ',
      multilingualReady: 'ಕನ್ನಡ, ಹಿಂದಿ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಒಟ್ಟಿಗೆ ಸಿದ್ಧವಾಗಿದೆ',
      pricingTitle: 'ವಿವರಣಾತ್ಮಕ ನ್ಯಾಯಯುತ ಬೆಲೆ ಕ್ಯಾಲ್ಕುಲೇಟರ್',
      pricingSubtitle: 'ಪಾರದರ್ಶಕ ವೆಚ್ಚ, ಕಾರ್ಮಿಕ ಕೂಲಿ ಮತ್ತು ವೆಕ್ಟರ್ ಹೋಲಿಕೆಗಳ ಆಧಾರದಲ್ಲಿ ನ್ಯಾಯಯುತ ಗಳಿಕೆ.',
      quickInputsTitle: '೩ ತ್ವರಿತ ವಿವರಗಳು (ಧ್ವನಿ ಅಥವಾ ಸ್ಪರ್ಶ)',
      hoursSpentLabel: 'ಕೆಲಸ ಮಾಡಿದ ಸಮಯ (ಗಂಟೆಗಳು)',
      sizeLabel: 'ಕಲಾಕೃತಿಯ ಗಾತ್ರ',
      sizeSmall: 'ಸಣ್ಣದು (< ೧೫ ಸೆಂ.ಮೀ)',
      sizeMedium: 'ಮಧ್ಯಮ (೧೫ - ೩೦ ಸೆಂ.ಮೀ)',
      sizeLarge: 'ದೊಡ್ಡದು (> ೩೦ ಸೆಂ.ಮೀ)',
      costPlusBreakdown: 'ವೆಚ್ಚದ ಆಧಾರದ ವಿವರಣೆ',
      materialBaseCost: 'ಮೂಲ ಕಚ್ಚಾ ಸಾಮಗ್ರಿಗಳ ವೆಚ್ಚ',
      laborWage: 'ಕುಶಲಕರ್ಮಿ ಕೂಲಿ (₹೧೫೦/ಗಂಟೆ)',
      packagingBuffer: 'ಸುರಕ್ಷಿತ ಪ್ಯಾಕಿಂಗ್ ವೆಚ್ಚ',
      marginPercent: 'ನ್ಯಾಯಯುತ ಲಾಭದ ಪಾಲು',
      estimatedRangeLabel: 'ಅಂದಾಜು ನ್ಯಾಯಯುತ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಶ್ರೇಣಿ',
      acceptRangeBtn: 'ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಲೆಯನ್ನು ಸ್ವೀಕರಿಸಿ',
      customPriceLabel: 'ಅಂತಿಮ ಮಾರಾಟ ಬೆಲೆ (₹)',
      reviewTitle: 'ಅಂತಿಮ ಪರಿಶೀಲನೆ ಮತ್ತು ಪ್ರಾದೇಶಿಕ ಮುನ್ನೋಟ',
      reviewSubtitle: 'ಗ್ರಾಹಕರಿಗೆ ನಿಮ್ಮ ಕಲಾಕೃತಿ ಹೇಗೆ ಕಾಣಿಸುತ್ತದೆ ಎಂಬುದನ್ನು ವೀಕ್ಷಿಸಿ.',
      publishCraftBtn: 'ಮಾರುಕಟ್ಟೆಗೆ ಉತ್ಪನ್ನ ಪ್ರಕಟಿಸಿ',
      sendingToAI: 'ಧ್ವನಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಿ ಜೆಮಿನಿ ಮೂಲಕ ವಿವರಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
      extractedFacts: 'ಅರಿತ ಕರಕುಶಲ ವಿವರಗಳು',
      missingFactsPrompt: 'ಹೆಚ್ಚಿನ ವಿವರ ಬೇಕಾಗಿದೆ — ದಯವಿಟ್ಟು ತಿಳಿಸಿ:',
      recordingTimer: 'ರೆಕಾರ್ಡಿಂಗ್ ({s}s / ೬೦s ಮಿತಿ)',
      factsConfirmed: 'ವಿವರಗಳು ದೃಢಪಟ್ಟಿವೆ — ಕಥೆ ರಚಿಸಲಾಗುತ್ತಿದೆ',
      regenerateStory: 'ಮರುರಚಿಸಿ',
      sectionPhotos: 'ಉತ್ಪನ್ನದ ಛಾಯಾಚಿತ್ರಗಳು',
      sectionInfo: 'ಉತ್ಪನ್ನ ಮಾಹಿತಿ',
      sectionStory: 'ಎಐ ಕರಕುಶಲ ಕಥೆ',
      sectionPricing: 'ನ್ಯಾಯಯುತ ಬೆಲೆ',
      sectionReview: 'ಪರಿಶೀಲಿಸಿ ಸಲ್ಲಿಸಿ',
      broadCategory: 'ಮುಖ್ಯ ವಿಭಾಗ',
      craftTradition: 'ಕರಕುಶಲ ಪರಂಪರೆ',
      originRegion: 'ಪ್ರದೇಶ / ರಾಜ್ಯ',
      technique: 'ಕರಕುಶಲ ತಂತ್ರ',
      validationIssuesNotice: 'ಸಲ್ಲಿಸುವ ಮೊದಲು ಪರಿಹರಿಸಬೇಕಾದ ಸಮಸ್ಯೆಗಳಿವೆ',
      readyToSubmit: 'ಎಲ್ಲಾ ಕಡ್ಡಾಯ ವಿವರಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ ಮತ್ತು ಸಲ್ಲಿಸಲು ಸಿದ್ಧವಾಗಿವೆ.',
      submittedUnderReview: 'ಪರಿಶೀಲನೆಗಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ. ನಮ್ಮ ತಂಡವು ನಿಮ್ಮ ಪಟ್ಟಿಯನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.',
      submittedApproved: 'ಕರಕುಶಲ ವಸ್ತು ನೇರವಾಗಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಪ್ರಕಟವಾಗಿದೆ!',
      submittedNeedsChanges: 'ಮಧ್ಯಸ್ಥಿಕೆ ತಂಡದಿಂದ ಬದಲಾವಣೆಗಳನ್ನು ವಿನಂತಿಸಲಾಗಿದೆ.',
      noPhotoUploaded: 'ಇನ್ನೂ ಯಾವುದೇ ಛಾಯಾಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿಲ್ಲ',
      removePhoto: 'ಚಿತ್ರವನ್ನು ತೆಗೆದುಹಾಕಿ',
      replacePhoto: 'ಬೇರೆ ಚಿತ್ರ ಹಾಕಿ',
      useCamera: 'ಕ್ಯಾಮೆರಾ ಬಳಸಿ',
      cameraInstruction: 'ನಿಮ್ಮ ಕಲಾಕೃತಿಯ ನೈಜ, ಸ್ಪಷ್ಟ ಛಾಯಾಚಿತ್ರವನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ',
      pricingNotice: 'ನೀವು ನೀಡಿದ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ಉತ್ಪಾದನಾ ವೆಚ್ಚ ಲೆಕ್ಕಾಚಾರ. ಬಾಹ್ಯ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಶೀಘ್ರದಲ್ಲೇ ಲಭ್ಯವಾಗಲಿದೆ.',
      translateToEnglish: 'ಇಂಗ್ಲಿಷ್‌ಗೆ ಅನುವಾದಿಸಿ',
      translating: 'ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...',
      translateAndEnhance: 'ಅನುವಾದಿಸಿ ಮತ್ತು ಸುಧಾರಿಸಿ',
      enhancing: 'ಅನುವಾದ ಮತ್ತು ಸುಧಾರಣೆ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ...',
      speakTitle: 'ಶೀರ್ಷಿಕೆ ಮಾತನಾಡಿ',
      speakTechnique: 'ತಂತ್ರಜ್ಞಾನ ಮಾತನಾಡಿ',
      speakNotes: 'ಟಿಪ್ಪಣಿಗಳನ್ನು ಮಾತನಾಡಿ',
      typeNotes: 'ಟೈಪ್ ಮಾಡಿ',
      speakPrompt: 'ನಿಮ್ಮ ಮಾತೃಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
      listening: 'ಕೇಳಿಸಿಕೊಳ್ಳಲಾಗುತ್ತಿದೆ...',
      clear: 'ತೆರವುಗೊಳಿಸಿ',
      retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
      unableToEnhance: 'ಈಗ ಅನುವಾದಿಸಲು ಅಥವಾ ಸುಧಾರಿಸಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ.',
      backToDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ',
      originalTranscript: 'ಮೂಲ ಮಾತು (ಕನ್ನಡ)',
      faithfulTranslation: 'ನಿಖರ ಇಂಗ್ಲಿಷ್ ಅನುವಾದ',
      enhancedVersion: 'ಸುಧಾರಿತ ಮಾರುಕಟ್ಟೆ ವಿವರಣೆ',
      draftSaved: 'ಕರಡು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ',
      draftFound: 'ಉಳಿಸದ ಕರಡು ಪಟ್ಟಿ ಕಂಡುಬಂದಿದೆ',
      resumeDraft: 'ಕರಡನ್ನು ಮುಂದುವರಿಸಿ',
      discardDraft: 'ಕರಡು ಅಳಿಸಿ',
      clearDraft: 'ಹೊಸದಾಗಿ ಪ್ರಾರಂಭಿಸಿ',
    },
    artisanDashboard: {
      title: 'ಕುಶಲಕರ್ಮಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      welcomeMessage: 'ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಕರಕುಶಲ ಸ್ಟುಡಿಯೋಗೆ ಪುನಃ ಸುಸ್ವಾಗತ.',
      todaySales: 'ಇಂದಿನ ಮಾರಾಟ',
      ordersToPack: 'ಪ್ಯಾಕ್ ಮಾಡಬೇಕಾದ ಆದೇಶಗಳು',
      readAloudSummary: 'ವಾರದ ಸಾರಾಂಶವನ್ನು ಓದಿ ಕೇಳಿ',
      listeningSummary: 'ಕನ್ನಡದಲ್ಲಿ ಆಡಿಯೋ ಸಾರಾಂಶ ನುಡಿಸಲಾಗುತ್ತಿದೆ...',
      listNewCraftBtn: '+ ಹೊಸ ಕಲಾಕೃತಿಯನ್ನು ಪಟ್ಟಿ ಮಾಡಿ',
      summarySpoken: 'ಈ ವಾರ ನಿಮಗೆ ₹೨,೯೦೦ ಮೊತ್ತದ ೨ ಹೊಸ ಆದೇಶಗಳು ಬಂದಿವೆ. ಚನ್ನಪಟ್ಟಣ ಆಟಿಕೆಗಳ ೧ ಆದೇಶ ಪ್ಯಾಕಿಂಗ್‌ಗೆ ಸಿದ್ಧವಾಗಿದೆ.',
      weeklyInsight: 'ನಿಮ್ಮ ನೈಸರ್ಗಿಕ ಚನ್ನಪಟ್ಟಣ ಮರದ ಆಟಿಕೆಗಳಿಗೆ ಈ ವಾರ ಶೇ ೯೮ ಧನಾತ್ಮಕ ಗ್ರಾಹಕ ಪ್ರತಿಕ್ರಿಯೆ ಲಭಿಸಿದೆ.',
    },
    wishlist: {
      title: 'ನನ್ನ ಮೆಚ್ಚಿನ ಕಲಾಕೃತಿಗಳು',
      emptyTitle: 'ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಪಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ',
      emptySubtitle: 'ನಂತರ ಖರೀದಿಸಲು ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಸಾಂಪ್ರದಾಯಿಕ ಕರಕುಶಲ ವಸ್ತುಗಳನ್ನು ಉಳಿಸಿ.',
      exploreCrafts: 'ಮಾರುಕಟ್ಟೆ ಅನ್ವೇಷಿಸಿ',
      addedToast: 'ಮೆಚ್ಚಿನ ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ',
      removedToast: 'ಮೆಚ್ಚಿನ ಪಟ್ಟಿಯಿಂದ ತೆಗೆದುಹಾಕಲಾಗಿದೆ',
      itemCount: 'ಉಳಿಸಿದ ವಸ್ತುಗಳು',
      remove: 'ತೆಗೆದುಹಾಕಿ',
      moveToCart: 'ಬುಟ್ಟಿಗೆ ಸರಿಸಿ',
    },
  cart: {
      title: 'ಕರಕುಶಲ ಖರೀದಿ ಬುಟ್ಟಿ',
      itemsCount: 'ವಸ್ತುಗಳು',
      emptyTitle: 'ನಿಮ್ಮ ಖರೀದಿ ಬುಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ.',
      emptyDesc: 'ಅಧಿಕೃತ ಕರಕುಶಲ ವಸ್ತುಗಳನ್ನು ಸೇರಿಸಿ.',
      deliveryAddress: 'ತಲುಪಿಸುವ ವಿಳಾಸ',
      subtotal: 'ಉಪಮೊತ್ತ',
      tax: 'ಜಿಎಸ್‌ಟಿ (೫% ಕರಕುಶಲ ತೆರಿಗೆ)',
      shipping: 'ರವಾನೆ ಶುಲ್ಕ',
      freeShipping: 'ಉಚಿತ',
      grandTotal: 'ಒಟ್ಟು ಮೊತ್ತ',
      signInPrompt: 'ಭಾರತೀಯ ಕುಶಲಕರ್ಮಿಗಳಿಂದ ನೇರವಾಗಿ ಖರೀದಿಸಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ.',
      signInToCheckout: 'ಖರೀದಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ',
      confirmOrder: 'ಖರೀದಿಯನ್ನು ದೃಢೀಕರಿಸಿ',
      orderSuccessTitle: 'ಆದೇಶ ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಾಗಿದೆ!',
      orderSuccessDesc: 'ಭಾರತೀಯ ಕುಶಲಕರ್ಮಿಗಳಿಗೆ ನೇರವಾಗಿ ಬೆಂಬಲ ನೀಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಆದೇಶ ಸಂಖ್ಯೆ:',
      continueExploring: 'ಇನ್ನಷ್ಟು ಕರಕುಶಲಗಳನ್ನು ನೋಡಿ',
      paymentCancelled: 'ಪಾವತಿಯನ್ನು ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ. ನೀವು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು.',
      paymentFailed: 'ಪಾವತಿ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಇನ್ನೊಂದು ವಿಧಾನವನ್ನು ಪ್ರಯತ್ನಿಸಿ.',
      demoPaymentNotice: 'ಡೆಮೊ ಪಾವತಿ ವಿಧಾನ ಸಕ್ರಿಯವಾಗಿದೆ (ಗೇಟ್‌ವೇ ಕೀಗಳನ್ನು ಸಂರಚಿಸಲಾಗಿಲ್ಲ).',
      verifyingPayment: 'ಸುರಕ್ಷಿತ ಗೇಟ್‌ವೇ ಮೂಲಕ ಪಾವತಿಯನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    },
    productModal: {
      giOrigin: 'ಅಧಿಕೃತ ಕರಕುಶಲ ಮೂಲ',
      inStock: 'ದಾಸ್ತಾನು ಲಭ್ಯವಿದೆ',
      soldOut: 'ಖಾಲಿಯಾಗಿದೆ',
      sampleBadge: 'ಮಾದರಿ ಚಿತ್ರ',
      illustrativeNotice: 'ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ಛಾಯಾಚಿತ್ರ (ವಿಕಿಮೀಡಿಯ ಕಾಮನ್ಸ್ ಮುಕ್ತ ಪರವಾನಗಿ)',
      origin: 'ಮೂಲ ರಾಜ್ಯ',
      materials: 'ಸಾಮಗ್ರಿಗಳು',
      dimensions: 'ಅಳತೆಗಳು',
      craftStoryTitle: 'ಕುಶಲಕರ್ಮಿಯ ಕಥೆ',
      addCartBtn: 'ಬುಟ್ಟಿಗೆ ಸೇರಿಸಿ',
      reviewsTitle: 'ಗ್ರಾಹಕರ ವಿಮರ್ಶೆಗಳು ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ದೃಢೀಕರಣ',
      noReviews: 'ಇನ್ನೂ ಯಾವುದೇ ವಿಮರ್ಶೆಗಳಿಲ್ಲ. ಈ ಕುಶಲಕರ್ಮಿಯನ್ನು ಮೊದಲು ಪ್ರಶಂಸಿಸಿ!',
      submitReviewBtn: 'ವಿಮರ್ಶೆಯನ್ನು ಸಲ್ಲಿಸಿ',
      yourRating: 'ನಿಮ್ಮ ರೇಟಿಂಗ್',
      languageToggle: 'ವಿವರಣೆಯ ಭಾಷೆ',
    },
    auth: {
      welcome: 'ಕಲಾಕೃತ್‌ಗೆ ಸುಸ್ವಾಗತ',
      customerRole: 'ಗ್ರಾಹಕರು',
      artisanRole: 'ಕುಶಲಕರ್ಮಿ / शिल्पी',
      signInTab: 'ಲಾಗಿನ್',
      registerCustomerTab: 'ಗ್ರಾಹಕರ ಖಾತೆ ತೆರೆಯಿರಿ',
      registerArtisanTab: 'ಕುಶಲಕರ್ಮಿ ನೋಂದಣಿ',
      voiceHelpBanner: 'ಲಾಗಿನ್ ಮಾಡಲು ಸಹಾಯ ಬೇಕೇ? ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ',
      welcomeCustomer: 'ಸುಸ್ವಾಗತ, {{name}}',
      welcomeArtisan: 'ಮರಳಿ ಸುಸ್ವಾಗತ, {{name}} – ನಿಮ್ಮ ಕಲಾ ಕಾರ್ಯಾಗಾರ ಸಿದ್ಧವಾಗಿದೆ',
      welcomeAdmin: 'ಸುಸ್ವಾಗತ, ಆಡಳಿತಾಧಿಕಾರಿಗಳೇ',
      logoutMessage: 'ಕಲಾಕೃತ್‌ನಿಂದ ಲಾಗ್‌ಔಟ್ ಆಗಲಾಗುತ್ತಿದೆ...',
    },
    landing: {
      chooseLanguage: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
      trustGi: '೧೦೦% ಪರಿಶೀಲಿತ ಕುಶಲಕರ್ಮಿ ಅಧಿಕೃತತೆ',
      trustPayments: 'ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದ ನೇರ ಪಾವತಿ',
      trustDirect: 'ಪರಂಪರೆಯ ಕುಶಲಕರ್ಮಿಗಳಿಂದ ನೇರವಾಗಿ',
      categoryTilesTitle: 'ಸಂರಕ್ಷಿತ ಕರಕುಶಲ ಪರಂಪರೆಗಳು',
      categoryTilesSubtitle: 'ಚನ್ನಪಟ್ಟಣ ಮರಗೆಲಸ, ಜೈಪುರ ಪಾಟರಿ, ಬಿದ್ರಿ ಕಲೆ ಮತ್ತು ಕಾಶ್ಮೀರಿ ಕೈಮಗ್ಗದ ಅಧಿಕೃತ ಸೃಷ್ಟಿಗಳು',
      featuredArtisansTitle: 'ಪ್ರಮುಖ ಮಾಸ್ಟರ್ ಕುಶಲಕರ್ಮಿಗಳು',
      featuredArtisansSubtitle: 'ಭಾರತದ ಜೀವಂತ ಸಾಂಸ್ಕೃತಿಕ ಪರಂಪರೆಯನ್ನು ಜೀವಂತವಾಗಿಟ್ಟಿರುವ ಪೀಳಿಗೆಯ ಕುಟುಂಬಗಳು',
      mostSoldTitle: 'ಹೆಚ್ಚು ಮಾರಾಟವಾದ ಕಲಾಕೃತಿಗಳು',
      mostSoldSubtitle: 'ದೇಶಾದ್ಯಂತ ಕಲಾಪ್ರೇಮಿಗಳಿಂದ ಮೆಚ್ಚುಗೆ ಪಡೆದ ಸಾಂಪ್ರದಾಯಿಕ ಕಲಾಕೃತಿಗಳು',
      viewArtisanShop: 'ಕುಶಲಕರ್ಮಿಯ ಪರಂಪರೆ ವೀಕ್ಷಿಸಿ',
      verifiedMaster: 'ದೃಢೀಕೃತ ಮಾಸ್ಟರ್ ಕುಶಲಕರ್ಮಿ',
    },
    footer: {
      tagline: 'ಕಲಾಕೃತ್ — ಸ್ಥಳೀಯ ಕುಶಲಕರ್ಮಿಗಳಿಗೆ ಎಐ ಆಧಾರಿತ ಬಹುಭಾಷಾ ಮಾರುಕಟ್ಟೆ',
      craftLineages: 'ಭಾರತದ ಸಾಂಪ್ರದಾಯಿಕ ಕಲೆ, ಕರಕುಶಲ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಅಭಿವ್ಯಕ್ತಿಗಳ ಶ್ರೀಮಂತ ಪರಂಪರೆಯನ್ನು ಸಂಭ್ರಮಿಸುತ್ತಿದೆ.\nಕುಶಲಕರ್ಮಿಗಳನ್ನು ಸಬಲೀಕರಣಗೊಳಿಸುವುದು ಮತ್ತು ಮುಂದಿನ ಪೀಳಿಗೆಗೆ ಕಾಲಾತೀತ ಕರಕುಶಲತೆಯನ್ನು ಸಂರಕ್ಷಿಸುವುದು.',
      techStack: '',
    },
  },

  hi: {
    brand: {
      title: 'कलाकृत',
      tagline: 'भारतीय कारीगर बाज़ार',
      subtagline: 'भारतीय कारीगरों के हाथों से सीधे वैश्विक घरों तक',
    },
    nav: {
      home: 'होम',
      explore: 'शिल्पकारी देखें',
      marketplace: 'शिल्प बाज़ार',
      artisanStudio: 'कारीगर स्टूडियो',
      myOrders: 'मेरे ऑर्डर',
      adminPortal: 'प्रशासक पोर्टल',
      adminLogin: 'प्रशासक लॉगिन',
      askSahayak: 'सहायक से पूछें',
      login: 'लॉग इन',
      register: 'पंजीकरण',
      aboutGuilds: 'विरासत संघ',
      logout: 'लॉग आउट',
      patron: 'ग्राहक',
      craftArtisan: 'शिल्पी / कारीगर',
      admin: 'बाज़ार प्रशासक',
    },
    hero: {
      badge: 'उचित व्यापार • प्रामाणिक शिल्प • सीधा कारीगर सशक्तिकरण',
      heading: 'भारतीय कारीगरों के हाथों से सीधे वैश्विक घरों तक',
      subheading:
        'पीढ़ी-दर-पीढ़ी चली आ रही शिल्प परंपराओं को एआई सहायता, निष्पक्ष मूल्य निर्धारण और हिंदी, कन्नड़ व अंग्रेजी में बहुभाषी आवाज सुविधा द्वारा सशक्त बनाना।',
      tryAssistant: 'बहुभाषी आवाज सहायक आज़माएँ',
      listAsArtisan: 'कारीगर के रूप में जुड़ें',
      giBadgeTitle: '१००% प्रमाणित',
      giBadgeDesc: 'प्रामाणिक कारीगर परंपरा',
      fairTradeTitle: '०% बिचौलिया कमीशन',
      fairTradeDesc: 'कारीगरों को सीधा पूर्ण भुगतान',
    },
    heritageShowcase: {
      title: 'संरक्षित भारतीय शिल्प परंपराएँ',
      subtitle: 'बिचौलियों के बिना सदियों पुरानी जीवित सांस्कृतिक धरोहर को संजोना',
      channapatnaDesc: 'कर्नाटक — प्राकृतिक वनस्पति लाख और हल्दी से रंगे पारंपरिक चन्नापटना लकड़ी के खिलौने।',
      jaipurDesc: 'राजस्थान — क्वार्ट्ज पेस्ट और फ़िरोज़ी कोबाल्ट से सजी विशिष्ट जयपुर ब्लू पॉटरी।',
      bidriwareDesc: 'कर्नाटक — बीदर की काली धातु पर शुद्ध चाँदी के तारों की महीन जड़ाई (बिदरी शिल्प)।',
      pashminaDesc: 'कश्मीर — लद्दाख की चांगथांगी बकरियों की महीन पश्मीना पर की गई सोज़नी कढ़ाई।',
      madhubaniDesc: 'बिहार — बाँस की निब और प्राकृतिक खनिजों से रची गई मधुबनी लोक कला।',
    },
    catalog: {
      searchPlaceholder: "शिल्प, सामग्री या राज्य से खोजें (उदा: 'लकड़ी', 'कर्नाटक', 'चाँदी')...",
      semanticPlaceholder: "हिंदी, कन्नड़ या अंग्रेजी में खोजें (उदा: 'लकड़ी के खिलौने', 'चाँदी का सुराही')...",
      semanticToggle: 'AI बहुभाषी खोज',
      embeddingActive: 'AI-संचालित बहुभाषी खोज सक्रिय',
      rankBtn: 'रैंक करें',
      giOnly: 'केवल सत्यापित कारीगर',
      allCrafts: 'सभी हस्तशिल्प',
      loading: 'डेटाबेस से हस्तनिर्मित वस्तुएँ लोड हो रही हैं...',
      noResultsTitle: 'कोई शिल्प वस्तु नहीं मिली',
      noResultsDesc: 'कृपया अलग शब्दों से खोजें या फ़िल्टर हटाएँ।',
      relevanceScore: 'प्रासंगिकता स्कोर',
      noUnderBudget: '₹ से कम मूल्य में कोई हस्तशिल्प उत्पाद नहीं मिला: ₹',
      tryAdjustingFilter: 'कृपया अपना बजट बढ़ाएँ या श्रेणी फ़िल्टर हटाएँ।',
      detectedFilters: 'पहचाने गए फ़िल्टर व उद्देश्य',
      price: 'मूल्य',
      byArtisan: 'शिल्पी',
      addToCart: 'जोड़ें',
      viewDetails: 'विवरण',
      outOfStock: 'स्टॉक समाप्त',
      inStock: 'उपलब्ध',
      giCertified: 'सत्यापित कारीगर',
      sampleBadge: 'नमूना चित्र',
    },
    studio: {
      title: 'कारीगर स्टूडियो — हस्तशिल्प कैटलॉग पोर्टल',
      subtitle: 'पारदर्शी मूल्य, कारीगर सत्यापन और एआई कथा के साथ अपनी कलाकृतियों को सूचीबद्ध करें।',
      step1: '१. शिल्प फ़ोटो',
      step2: '२. विवरण और आवाज़',
      step3: '३. जेमिनी एआई कथा',
      step4: '४. साक्ष्य-आधारित उचित मूल्य',
      step5: '५. समीक्षा और प्रकाशन',
      uploadPhotoTitle: 'प्रामाणिक शिल्प फ़ोटोग्राफ़ी',
      uploadPhotoDesc: 'अपने हस्तनिर्मित उत्पाद की असली फ़ोटो अपलोड करें। स्टॉक फ़ोटो का प्रयोग न करें।',
      chooseFile: 'फ़ोटो फ़ाइल चुनें (JPG, PNG, WEBP)',
      orPasteUrl: 'या फ़ोटो का लिंक दर्ज करें (वैकल्पिक)',
      detailsTitle: 'उत्पाद विवरण एवं सांस्कृतिक विरासत',
      productTitleLabel: 'उत्पाद का नाम',
      categoryLabel: 'शिल्प श्रेणी',
      materialsLabel: 'प्राकृतिक सामग्रियाँ',
      rawNotesLabel: 'कारीगर के बोल या नोट्स',
      speakNotesBtn: 'बोलकर दर्ज करें',
      aiEnhanceBtn: 'एआई से कथा निखारें',
      aiStoryTitle: 'आधिकारिक शिल्प कथा (ग्राहकों के लिए)',
      fairPricingTitle: 'साक्ष्य-आधारित उचित मूल्य कैलकुलेटर',
      fairPricingDesc: 'कच्चे माल की लागत, कारीगर के श्रम के घंटे और शिल्प परंपरा के आधार पर अपनी कला का उचित मूल्य तय करें।',
      materialCostLabel: 'कच्चे माल की लागत (₹)',
      laborHoursLabel: 'शिल्प निर्माण का समय (घंटे)',
      hourlyWageLabel: 'कारीगर मजदूरी दर (₹/घंटा)',
      heritagePremiumLabel: 'शिल्प परंपरा एवं कला प्रीमियम (₹)',
      calculatedPrice: 'सुझाया गया निष्पक्ष मूल्य',
      applyPriceBtn: 'यह मूल्य लागू करें',
      publishBtn: 'कलाकृत बाज़ार में प्रकाशित करें',
      publishing: 'उत्पाद प्रकाशित हो रहा है...',
      publishSuccess: 'असली फ़ोटो के साथ उत्पाद सफलतापूर्वक प्रकाशित हो गया!',
      // Phase 2 7-step wizard keys
      step1Photo: '१. शिल्प फ़ोटो',
      step2Quality: '२. गुणवत्ता जाँच',
      step3Category: '३. श्रेणी पुष्टि',
      step4Voice: '४. आवाज़ से विवरण',
      step5Story: '५. एआई कथा एवं टैग',
      step6Pricing: '६. निष्पक्ष मूल्य',
      step7Publish: '७. समीक्षा एवं प्रकाशन',
      takePhoto: 'कैमरे से फ़ोटो खींचें',
      galleryUpload: 'गैलरी से अपलोड करें',
      cameraPrompt: 'शिल्प की साफ़ फ़ोटो लेने के लिए कैमरा एक्सेस की अनुमति दें।',
      qualityCheckTitle: 'शिल्प फ़ोटोग्राफ़ी गुणवत्ता जाँच',
      analyzingImage: 'जेमिनी द्वारा प्रकाश, स्पष्टता और शिल्प श्रेणी का विश्लेषण हो रहा है...',
      photoClearBadge: 'स्पष्ट और उत्तम प्रकाश',
      photoIssueBadge: 'फ़ोटो में सुधार की आवश्यकता',
      titleMismatchWarning: 'फ़ोटो दर्ज किए गए शीर्षक से मेल नहीं खाती प्रतीत होती है',
      titleMismatchNote: 'चित्र आपके शीर्षक से कुछ अलग दिखाता प्रतीत होता है। आप दोबारा फ़ोटो ले सकते हैं या जारी रख सकते हैं।',
      retakeButton: 'दोबारा फ़ोटो लें',
      continueAnyway: 'फिर भी आगे बढ़ें',
      categoryQuestion: 'क्या यह',
      yesButton: 'हाँ, बिल्कुल सही',
      noButton: 'नहीं, दूसरी श्रेणी चुनें',
      pickCategoryTitle: 'अपनी प्रामाणिक हस्तशिल्प श्रेणी चुनें',
      voiceTitle: 'आवाज़ से शिल्प कथा',
      voiceSubtitle: 'अपनी मातृभाषा में बोलें। हम आपकी पीढ़ियों पुरानी कला, तकनीक और सामग्रियों को दर्ज करेंगे।',
      speakButton: 'बोलना शुरू करें',
      stopListening: 'रिकॉर्डिंग बंद करें',
      listeningActive: 'ध्यान से सुन रहे हैं... कृपया बोलें',
      speechFallbackNote: 'लाइव वेवफ़ॉर्म सक्रिय है। आवाज़ पहचान न होने पर रिकॉर्डिंग सीधे जेमिनी को भेजी जाएगी।',
      transcriptLabel: 'रिकॉर्ड किया गया पाठ (बदलने के लिए छुएँ)',
      orTypeNotes: 'या यदि चाहें तो यहाँ अपने शिल्प के बारे में टाइप करें',
      descriptionTitle: 'जेमिनी बहुभाषी सांस्कृतिक कथा',
      elevateWithGemini: 'बहुभाषी शिल्प कथा तैयार करें',
      multilingualReady: 'हिंदी, कन्नड़ और अंग्रेज़ी में एक साथ तैयार',
      pricingTitle: 'व्याख्या-योग्य निष्पक्ष मूल्य कैलकुलेटर',
      pricingSubtitle: 'पारदर्शी लागत-प्लस और 5 बाज़ार संदर्भों के आधार पर आपकी मेहनत का सही मूल्य।',
      quickInputsTitle: '३ त्वरित इनपुट (बोलें या छुएँ)',
      hoursSpentLabel: 'शिल्प निर्माण के घंटे',
      sizeLabel: 'शिल्प का आकार',
      sizeSmall: 'छोटा (< १५ सेमी)',
      sizeMedium: 'मध्यम (१५ - ३० सेमी)',
      sizeLarge: 'बड़ा (> ३० सेमी)',
      costPlusBreakdown: 'लागत आधार विवरण',
      materialBaseCost: 'कच्चे माल का आधार मूल्य',
      laborWage: 'कारीगर मजदूरी (₹१५०/घंटा)',
      packagingBuffer: 'सुरक्षित पैकिंग खर्च',
      marginPercent: 'कारीगर निष्पक्ष मार्जिन',
      estimatedRangeLabel: 'अनुमानित निष्पक्ष बाज़ार मूल्य सीमा',
      acceptRangeBtn: 'अनुशंसित मूल्य स्वीकार करें',
      customPriceLabel: 'अंतिम विक्रय मूल्य (₹)',
      reviewTitle: 'अंतिम समीक्षा एवं क्षेत्रीय पूर्वावलोकन',
      reviewSubtitle: 'देखें कि ग्राहकों को आपकी कलाकृति कैसी दिखाई देगी।',
      publishCraftBtn: 'बाज़ार में शिल्प प्रकाशित करें',
      sendingToAI: 'आवाज़ का विश्लेषण कर जेमिनी द्वारा शिल्प विवरण निकाला जा रहा है...',
      extractedFacts: 'निकाले गए शिल्प तथ्य',
      missingFactsPrompt: 'अधूरी जानकारी — कृपया बताएं:',
      recordingTimer: 'रिकॉर्डिंग ({s}s / ६०s सीमा)',
      factsConfirmed: 'तथ्य पुष्ट हुए — कथा बनाई जा रही है',
      regenerateStory: 'पुनः बनाएं',
      sectionPhotos: 'उत्पाद फ़ोटोग्राफ़ी',
      sectionInfo: 'उत्पाद जानकारी',
      sectionStory: 'एआई शिल्प कथा',
      sectionPricing: 'निष्पक्ष मूल्य',
      sectionReview: 'समीक्षा और सबमिट',
      broadCategory: 'मुख्य श्रेणी',
      craftTradition: 'शिल्प परंपरा',
      originRegion: 'क्षेत्र / राज्य',
      technique: 'निर्माण तकनीक',
      validationIssuesNotice: 'सबमिट करने से पहले इन बातों पर ध्यान दें',
      readyToSubmit: 'सभी आवश्यक विवरण पूर्ण हैं और सबमिट करने के लिए तैयार हैं।',
      submittedUnderReview: 'समीक्षा के लिए सबमिट किया गया। हमारी टीम इसकी पुष्टि करेगी।',
      submittedApproved: 'शिल्प सीधे बाज़ार में प्रकाशित हो गया!',
      submittedNeedsChanges: 'समीक्षा टीम द्वारा बदलाव का अनुरोध किया गया है।',
      noPhotoUploaded: 'अभी कोई फ़ोटो अपलोड नहीं की गई',
      removePhoto: 'फ़ोटो हटाएँ',
      replacePhoto: 'फ़ोटो बदलें',
      useCamera: 'कैमरा इस्तेमाल करें',
      cameraInstruction: 'अपनी हस्तकला की साफ़ और स्पष्ट फ़ोटो लें',
      pricingNotice: 'आपकी लागत के आधार पर तैयार न्यूनतम मूल्य। विस्तृत बाज़ार तुलना आगामी अपडेट में उपलब्ध होगी।',
      translateToEnglish: 'अंग्रेजी में अनुवाद करें',
      translating: 'अनुवाद हो रहा है...',
      translateAndEnhance: 'अनुवाद और संवर्धित करें',
      enhancing: 'अनुवाद और संवर्धन जारी है...',
      speakTitle: 'शीर्षक बोलें',
      speakTechnique: 'तकनीक बोलें',
      speakNotes: 'विवरण बोलें',
      typeNotes: 'टाइप करें',
      speakPrompt: 'अपनी पसंदीदा भाषा में बोलें या टाइप करें।',
      listening: 'सुन रहा है...',
      clear: 'साफ़ करें',
      retry: 'पुनः प्रयास करें',
      unableToEnhance: 'वर्तमान में इस सामग्री का अनुवाद या संवर्धन नहीं किया जा सका।',
      backToDashboard: 'डैशबोर्ड पर वापस जाएँ',
      originalTranscript: 'मूल शब्द (हिंदी)',
      faithfulTranslation: 'सटीक अंग्रेजी अनुवाद',
      enhancedVersion: 'संवर्धित बाज़ार विवरण',
      draftSaved: 'ड्राफ्ट स्थानीय रूप से सहेजा गया',
      draftFound: 'सहेजा नहीं गया लिस्टिंग ड्राफ्ट मिला',
      resumeDraft: 'ड्राफ्ट फिर से शुरू करें',
      discardDraft: 'ड्राफ्ट हटाएं',
      clearDraft: 'नया शुरू करें',
    },
    artisanDashboard: {
      title: 'कारीगर हेरिटेज डैशबोर्ड',
      welcomeMessage: 'नमस्ते! अपने मास्टर क्राफ्ट स्टूडियो में पुनः स्वागत है।',
      todaySales: 'आज की कुल बिक्री',
      ordersToPack: 'पैक करने हेतु ऑर्डर',
      readAloudSummary: 'साप्ताहिक सारांश सुनें',
      listeningSummary: 'हिंदी में ऑडियो सारांश चल रहा है...',
      listNewCraftBtn: '+ नया शिल्प सूचीबद्ध करें',
      summarySpoken: 'इस सप्ताह आपको ₹२,९०० मूल्य के २ नए ऑर्डर मिले हैं। चन्नापट्टना खिलौनों का १ ऑर्डर पैक करने के लिए तैयार है।',
      weeklyInsight: 'आपके प्रामाणिक हस्तशिल्प को इस सप्ताह ९८% सकारात्मक ग्राहक रेटिंग मिली है।',
    },
    wishlist: {
      title: 'मेरी पसंदीदा कलाकृतियाँ',
      emptyTitle: 'आपकी पसंद सूची खाली है',
      emptySubtitle: 'बाद में खरीदने के लिए अपनी पसंदीदा प्रामाणिक हस्तशिल्प वस्तुएं सहेजें।',
      exploreCrafts: 'बाज़ार देखें',
      addedToast: 'पसंद सूची में जोड़ा गया',
      removedToast: 'पसंद सूची से हटाया गया',
      itemCount: 'सहेजे गए उत्पाद',
      remove: 'हटाएं',
      moveToCart: 'कार्ट में ले जाएं',
    },
  cart: {
      title: 'कारीगर शॉपिंग कार्ट',
      itemsCount: 'वस्तुएँ',
      emptyTitle: 'आपकी कार्ट खाली है।',
      emptyDesc: 'भारतीय कारीगरों द्वारा निर्मित प्रामाणिक हस्तशिल्प वस्तुएँ जोड़ें।',
      deliveryAddress: 'डिलीवरी का पता',
      subtotal: 'उप-योग',
      tax: 'जीएसटी (५% शिल्प कर)',
      shipping: 'शिपिंग',
      freeShipping: 'निःशुल्क',
      grandTotal: 'कुल योग',
      signInPrompt: 'कारीगरों से सीधे ख़रीदारी करने के लिए कृपया साइन इन करें।',
      signInToCheckout: 'ऑर्डर के लिए साइन इन करें',
      confirmOrder: 'ऑर्डर की पुष्टि करें',
      orderSuccessTitle: 'ऑर्डर सफलतापूर्वक पूरा हुआ!',
      orderSuccessDesc: 'भारतीय कारीगरों को सशक्त बनाने के लिए धन्यवाद। आपका ऑर्डर नंबर:',
      continueExploring: 'अन्य शिल्प उत्पाद देखें',
      paymentCancelled: 'भुगतान रद्द कर दिया गया। आप किसी भी समय पुनः प्रयास कर सकते हैं।',
      paymentFailed: 'भुगतान प्रक्रिया विफल रही। कृपया अपना खाता जांचें या अन्य माध्यम चुनें।',
      demoPaymentNotice: 'डेमो भुगतान मोड सक्रिय (गेटवे क्रेडेंशियल कॉन्फ़िगर नहीं हैं)।',
      verifyingPayment: 'सुरक्षित गेटवे से भुगतान सत्यापित किया जा रहा है...',
    },
    productModal: {
      giOrigin: 'प्रामाणिक शिल्प मूल',
      inStock: 'स्टॉक उपलब्ध',
      soldOut: 'बिक चुका है',
      sampleBadge: 'नमूना चित्र',
      illustrativeNotice: 'प्रदर्शन हेतु फ़ोटो (विकिमीडिया कॉमन्स मुक्त लाइसेंस)',
      origin: 'उत्पत्ति राज्य',
      materials: 'सामग्री',
      dimensions: 'आकार/माप',
      craftStoryTitle: 'शिल्पकार की कहानी',
      addCartBtn: 'शॉपिंग कार्ट में जोड़ें',
      reviewsTitle: 'ग्राहक समीक्षाएँ एवं प्रामाणिकता',
      noReviews: 'अभी कोई समीक्षा नहीं है। इस शिल्प की पहली समीक्षा लिखें!',
      submitReviewBtn: 'समीक्षा भेजें',
      yourRating: 'आपकी रेटिंग',
      languageToggle: 'विवरण भाषा',
    },
    auth: {
      welcome: 'कलाकृत में आपका स्वागत है',
      customerRole: 'ग्राहक',
      artisanRole: 'कारीगर / शिल्पी',
      signInTab: 'साइन इन',
      registerCustomerTab: 'ग्राहक खाता बनाएँ',
      registerArtisanTab: 'कारीगर पंजीकरण',
      voiceHelpBanner: 'लॉग इन में मदद चाहिए? हिंदी, कन्नड़ या अंग्रेजी में बोलें',
      welcomeCustomer: 'स्वागत है, {{name}}',
      welcomeArtisan: 'पुनः स्वागत है, {{name}} – आपकी कार्यशाला तैयार है',
      welcomeAdmin: 'स्वागत है, व्यवस्थापक',
      logoutMessage: 'कलाकृत से लॉग आउट हो रहे हैं...',
    },
    landing: {
      chooseLanguage: 'अपनी भाषा चुनें',
      trustGi: '100% सत्यापित कारीगर प्रमाणिकता',
      trustPayments: 'बिचौलिया-मुक्त सुरक्षित भुगतान',
      trustDirect: 'पीढ़ी-दर-पीढ़ी सिद्धहस्त कारीगरों से सीधा',
      categoryTilesTitle: 'संरक्षित पारंपरिक शिल्प शैलियाँ',
      categoryTilesSubtitle: 'चन्नापटना लाख-काष्ठ, जयपुर ब्लू पॉटरी, बिदरी शिल्पकला और कश्मीरी हथकरघा की प्रामाणिक कृतियाँ',
      featuredArtisansTitle: 'प्रमुख सिद्धहस्त कारीगर',
      featuredArtisansSubtitle: 'भारत की जीवंत सांस्कृतिक धरोहर को संजोने वाले पारंपरिक शिल्पी परिवार',
      mostSoldTitle: 'सर्वाधिक लोकप्रिय हस्तशिल्प कृतियाँ',
      mostSoldSubtitle: 'देशभर के कला प्रेमियों द्वारा सराही गई कालजयी धरोहरें',
      viewArtisanShop: 'कारीगर परंपरा देखें',
      verifiedMaster: 'प्रमाणित मास्टर शिल्पी',
    },
    footer: {
      tagline: 'कलाकृत — स्थानीय कारीगरों के लिए एआई-संचालित बहुभाषी बाज़ार',
      craftLineages: 'पारंपरिक कला, शिल्प और सांस्कृतिक अभिव्यक्तियों की भारत की समृद्ध विरासत का उत्सव।\nकारीगरों को सशक्त बनाना और आने वाली पीढ़ियों के लिए कालजयी शिल्पकला को संरक्षित करना।',
      techStack: '',
    },
  },
};
