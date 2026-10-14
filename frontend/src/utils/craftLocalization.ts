import type { Product } from '../services/api';
import type { AppLanguage } from '../translations/i18n';

// Dictionary of craft categories across languages
export const CATEGORY_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  'channapatna-toys': {
    en: 'Channapatna Wooden Toys',
    kn: 'ಚನ್ನಪಟ್ಟಣ ಮರದ ಆಟಿಕೆಗಳು',
    hi: 'चन्नापटना लकड़ी के खिलौने',
  },
  'Channapatna Wooden Toys': {
    en: 'Channapatna Wooden Toys',
    kn: 'ಚನ್ನಪಟ್ಟಣ ಮರದ ಆಟಿಕೆಗಳು',
    hi: 'चन्नापटना लकड़ी के खिलौने',
  },
  'jaipur-blue-pottery': {
    en: 'Jaipur Blue Pottery',
    kn: 'ಜೈಪುರ ಬ್ಲೂ ಪಾಟರಿ',
    hi: 'जयपुर ब्लू पॉटरी',
  },
  'Jaipur Blue Pottery': {
    en: 'Jaipur Blue Pottery',
    kn: 'ಜೈಪುರ ಬ್ಲೂ ಪಾಟರಿ',
    hi: 'जयपुर ब्लू पॉटरी',
  },
  'bidriware': {
    en: 'Bidriware Metalcraft',
    kn: 'ಬಿದ್ರಿ ಕರಕುಶಲ',
    hi: 'बिदरी धातु शिल्प',
  },
  'Bidriware Metalcraft': {
    en: 'Bidriware Metalcraft',
    kn: 'ಬಿದ್ರಿ ಕರಕುಶಲ',
    hi: 'बिदरी धातु शिल्प',
  },
  'Bidriware Metalware': {
    en: 'Bidriware Metalcraft',
    kn: 'ಬಿದ್ರಿ ಕರಕುಶಲ',
    hi: 'बिदरी धातु शिल्प',
  },
  'kashmir-pashmina': {
    en: 'Kashmir Pashmina Shawls',
    kn: 'ಕಾಶ್ಮೀರ ಪಶ್ಮಿನಾ ಶಾಲುಗಳು',
    hi: 'कश्मीर पश्मीना शॉल',
  },
  'Kashmir Pashmina Shawls': {
    en: 'Kashmir Pashmina Shawls',
    kn: 'ಕಾಶ್ಮೀರ ಪಶ್ಮಿನಾ ಶಾಲುಗಳು',
    hi: 'कश्मीर पश्मीना शॉल',
  },
  'madhubani-paintings': {
    en: 'Madhubani Folk Paintings',
    kn: 'ಮಧುಬನಿ ಚಿತ್ರಕಲೆ',
    hi: 'मधुबनी लोक चित्रकला',
  },
  'Madhubani Folk Paintings': {
    en: 'Madhubani Folk Paintings',
    kn: 'ಮಧುಬನಿ ಚಿತ್ರಕಲೆ',
    hi: 'मधुबनी लोक चित्रकला',
  },
  'Madhubani Paintings': {
    en: 'Madhubani Folk Paintings',
    kn: 'ಮಧುಬನಿ ಚಿತ್ರಕಲೆ',
    hi: 'मधुबनी लोक चित्रकला',
  },
  'terracotta': {
    en: 'Terracotta & Clay Art',
    kn: 'ಟೆರಾಕೋಟಾ ಮಣ್ಣಿನ ಕಲೆ',
    hi: 'टेराकोटा मिट्टी कला',
  },
  'Terracotta & Clay Art': {
    en: 'Terracotta & Clay Art',
    kn: 'ಟೆರಾಕೋಟಾ ಮಣ್ಣಿನ ಕಲೆ',
    hi: 'टेराकोटा मिट्टी कला',
  },
};

export const STATE_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  Karnataka: {
    en: 'Karnataka',
    kn: 'ಕರ್ನಾಟಕ',
    hi: 'कर्नाटक',
  },
  Rajasthan: {
    en: 'Rajasthan',
    kn: 'ರಾಜಸ್ಥಾನ',
    hi: 'राजस्थान',
  },
  'Jammu & Kashmir': {
    en: 'Jammu & Kashmir',
    kn: 'ಜಮ್ಮು ಮತ್ತು ಕಾಶ್ಮೀರ',
    hi: 'जम्मू और कश्मीर',
  },
  Bihar: {
    en: 'Bihar',
    kn: 'ಬಿಹಾರ',
    hi: 'बिहार',
  },
  'West Bengal': {
    en: 'West Bengal',
    kn: 'ಪಶ್ಚಿಮ ಬಂಗಾಳ',
    hi: 'पश्चिम बंगाल',
  },
};

export const REGION_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  Channapatna: {
    en: 'Channapatna',
    kn: 'ಚನ್ನಪಟ್ಟಣ',
    hi: 'चन्नापटना',
  },
  Jaipur: {
    en: 'Jaipur',
    kn: 'ಜೈಪುರ',
    hi: 'जयपुर',
  },
  Bidar: {
    en: 'Bidar',
    kn: 'ಬಿದರ್',
    hi: 'बीदर',
  },
  Srinagar: {
    en: 'Srinagar',
    kn: 'ಶ್ರೀನಗರ',
    hi: 'श्रीनगर',
  },
  Madhubani: {
    en: 'Madhubani',
    kn: 'ಮಧುಬನಿ',
    hi: 'मधुबनी',
  },
};

export const ARTISAN_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  'Rameshwaram Gowda': {
    en: 'Rameshwaram Gowda',
    kn: 'ರಾಮೇಶ್ವರಂ ಗೌಡ',
    hi: 'रामेश्वरम गौड़ा',
  },
  'Mohammed Rashid': {
    en: 'Mohammed Rashid',
    kn: 'ಮೊಹಮ್ಮದ್ ರಶೀದ್',
    hi: 'मोहम्मद रशीद',
  },
  'Leela Devi Sharma': {
    en: 'Leela Devi Sharma',
    kn: 'ಲೀಲಾ ದೇವಿ ಶರ್ಮಾ',
    hi: 'लीला देवी शर्मा',
  },
  'Bashir Ahmed Mir': {
    en: 'Bashir Ahmed Mir',
    kn: 'ಬಶೀರ್ ಅಹ್ಮದ್ ಮೀರ್',
    hi: 'बशीर अहमद मीर',
  },
  'Malati Devi Jha': {
    en: 'Malati Devi Jha',
    kn: 'ಮಾಲತಿ ದೇವಿ ಝಾ',
    hi: 'मालती देवी झा',
  },
  'Devraj Toys': {
    en: 'Devraj Toys',
    kn: 'ದೇವ್‌ರಾಜ್ ಆಟಿಕೆಗಳು',
    hi: 'देवराज टॉय्स',
  },
};

export const TITLE_FALLBACK_TRANSLATIONS: Record<string, Record<AppLanguage, string>> = {
  'Authentic Channapatna Hand-Turned Rocking Horse': {
    en: 'Authentic Channapatna Hand-Turned Rocking Horse',
    kn: 'ಅಧಿಕೃತ ಚನ್ನಪಟ್ಟಣ ಕೈಯಿಂದ ತಿರುಗಿಸಿದ ಅಲುಗಾಡುವ ಕುದುರೆ',
    hi: 'प्रामाणिक चन्नापटना हाथ से निर्मित झूला घोड़ा',
  },
  'Authentic Channapatna Rocking Horse': {
    en: 'Authentic Channapatna Hand-Turned Rocking Horse',
    kn: 'ಅಧಿಕೃತ ಚನ್ನಪಟ್ಟಣ ಕೈಯಿಂದ ತಿರುಗಿಸಿದ ಅಲುಗಾಡುವ ಕುದುರೆ',
    hi: 'प्रामाणिक चन्नापटना हाथ से निर्मित झूला घोड़ा',
  },
  'Handcrafted Channapatna Lacquered Nesting Dolls (Gombe)': {
    en: 'Handcrafted Channapatna Lacquered Nesting Dolls (Gombe)',
    kn: 'ಕೈಯಿಂದ ಮಾಡಿದ ಚನ್ನಪಟ್ಟಣ ಲಾಕ್ ಮಾಡಿದ ಗೂಡು ಬೊಂಬೆಗಳು (ಗೊಂಬೆ)',
    hi: 'हस्तनिर्मित चन्नापटना लैकर्ड नेस्टिंग डॉल्स (गोम्बे)',
  },
  'Handcrafted Channapatna Lacquered Nesting Dolls': {
    en: 'Handcrafted Channapatna Lacquered Nesting Dolls (Gombe)',
    kn: 'ಕೈಯಿಂದ ಮಾಡಿದ ಚನ್ನಪಟ್ಟಣ ಲಾಕ್ ಮಾಡಿದ ಗೂಡು ಬೊಂಬೆಗಳು (ಗೊಂಬೆ)',
    hi: 'हस्तनिर्मित चन्नापटना लैकर्ड नेस्टिंग डॉल्स (गोम्बे)',
  },
  'Jaipur Blue Pottery Persian Floral Glazed Vase': {
    en: 'Jaipur Blue Pottery Persian Floral Glazed Vase',
    kn: 'ಜೈಪುರ ಬ್ಲೂ ಪಾಟರಿ ಪರ್ಷಿಯನ್ ಹೂವಿನ ವಿನ್ಯಾಸದ ಹೂಜಿ',
    hi: 'जयपुर ब्लू पॉटरी फ़ारसी पुष्प ग्लेज़्ड फूलदान',
  },
  'Bidriware Pure Silver Inlay Aftaba Decanter': {
    en: 'Bidriware Pure Silver Inlay Aftaba Decanter',
    kn: 'ಬಿದ್ರಿ ಕಲೆ ಶುದ್ಧ ಬೆಳ್ಳಿ ಕೆತ್ತನೆಯ ಆಫ್ತಾಬಾ ಹೂಜಿ',
    hi: 'बिदरी शिल्प शुद्ध चाँदी जड़ाई आफ़ताब सुराही',
  },
  'Kashmir Handloom Pashmina Sozni Embroidered Shawl': {
    en: 'Kashmir Handloom Pashmina Sozni Embroidered Shawl',
    kn: 'ಕಾಶ್ಮೀರ ಕೈಮಗ್ಗದ ಪಶ್ಮಿನಾ ಸೋಜನಿ ಕಸೂತಿ ಶಾಲು',
    hi: 'कश्मीर हथकरघा पश्मीना सोज़नी कशीदाकारी शॉल',
  },
  'Madhubani Hand-Painted Tree of Life Silk Stole': {
    en: 'Madhubani Hand-Painted Tree of Life Silk Stole',
    kn: 'ಮಧುಬನಿ ಕೈಯಿಂದ ಚಿತ್ರಿಸಿದ ಕಲ್ಪವೃಕ್ಷ ಸಿಲ್ಕ್ ಶಾಲು',
    hi: 'मधुबनी हस्त-चित्रित कल्पवृक्ष रेशमी दुपट्टा',
  },
};

export function getLocalizedProduct(product: Product, lang: AppLanguage = 'en') {
  // Title
  let title = product.title;
  if (product.titleTranslations?.[lang]) {
    title = product.titleTranslations[lang] as string;
  } else if (TITLE_FALLBACK_TRANSLATIONS[product.title]?.[lang]) {
    title = TITLE_FALLBACK_TRANSLATIONS[product.title][lang];
  }

  // Category
  const catKey = product.category?.slug || product.category?.name || '';
  const categoryName =
    CATEGORY_TRANSLATIONS[catKey]?.[lang] ||
    CATEGORY_TRANSLATIONS[product.category?.name || '']?.[lang] ||
    product.category?.name ||
    'Craft';

  // State
  const originState = STATE_TRANSLATIONS[product.originState]?.[lang] || product.originState;

  // Region
  const rawRegion = product.artisan?.region || '';
  const region = REGION_TRANSLATIONS[rawRegion]?.[lang] || rawRegion;

  // Artisan
  const rawArtisan = product.artisan?.user?.fullName || 'Master Artisan';
  const artisanName = ARTISAN_TRANSLATIONS[rawArtisan]?.[lang] || rawArtisan;

  // Description
  let description = product.description;
  if (product.descriptionTranslations?.[lang]) {
    description = product.descriptionTranslations[lang] as string;
  }

  return {
    title,
    description,
    categoryName,
    originState,
    region,
    artisanName,
  };
}
