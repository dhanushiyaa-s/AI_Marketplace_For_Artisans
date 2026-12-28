export const moderationConfig = {
  // Risk thresholds
  lowRiskThreshold: 0.30,
  highRiskThreshold: 0.70,

  // Velocity throttling
  maxProductUploadsPerHour: 15,

  // Timeout for AI moderation service calls (in ms)
  aiModerationTimeoutMs: 10000,

  // Regex patterns for deterministic checks
  patterns: {
    // Indian 10-digit mobile numbers with optional +91 or 0 prefix, spaces, dashes
    phone: /(?:\+?91[\s-]?)?[6789]\d{9}\b|(?:\b\d{5}[\s-]?\d{5}\b)/i,

    // UPI handles (e.g. name@okhdfcbank, user@upi, 9876543210@paytm)
    upi: /[\w.-]+@(upi|okaxis|okhdfcbank|okicici|oksbi|paytm|ybl|ibl|barodampay|axl)/i,

    // WhatsApp references accompanied by numbers or direct invite links
    whatsapp: /(?:wa\.me\/\d+|whatsapp\s*(?:me|us|at|no|number|on)?[\s:]*\+?\d{10,})/i,

    // Direct payment / bypass phrases
    paymentBypass: /\b(pay\s*directly|direct\s*gpay|send\s*money\s*to|bypass\s*platform|off-platform|call\s*me\s*to\s*buy|discount\s*if\s*you\s*call)\b/i,
  },
};

export interface OffPlatformCheckResult {
  hasContactLeak: boolean;
  matches: string[];
}

export function detectOffPlatformContacts(text: string): OffPlatformCheckResult {
  if (!text) {
    return { hasContactLeak: false, matches: [] };
  }

  const matches: string[] = [];

  if (moderationConfig.patterns.phone.test(text)) {
    matches.push('Phone number detected');
  }
  if (moderationConfig.patterns.upi.test(text)) {
    matches.push('UPI payment identifier detected');
  }
  if (moderationConfig.patterns.whatsapp.test(text)) {
    matches.push('WhatsApp direct contact solicitation detected');
  }
  if (moderationConfig.patterns.paymentBypass.test(text)) {
    matches.push('Off-platform payment bypass instructions detected');
  }

  return {
    hasContactLeak: matches.length > 0,
    matches,
  };
}
