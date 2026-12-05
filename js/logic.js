const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_TOPICS = new Set(['export-tuna', 'import-salmon', 'both']);

export function filterProducts(products, category) {
  if (!Array.isArray(products)) return [];
  if (!category || category === 'all') return products.slice();
  return products.filter((item) => item.category === category);
}

export function findItemById(items, id) {
  if (!Array.isArray(items) || !id) return null;
  return items.find((item) => item.id === id) || null;
}

function isValidPhone(value) {
  if (!/^[+\d\s()-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function validateInquiryForm(input, lang = 'id') {
  const safeLang = lang === 'en' ? 'en' : 'id';
  const messages = {
    id: {
      name: 'Masukkan nama lengkap atau nama perusahaan (min. 2 karakter).',
      contact: 'Masukkan email valid atau nomor WhatsApp aktif (8–15 digit).',
      topic: 'Pilih jenis kebutuhan perdagangan.',
      message: 'Jelaskan spesifikasi produk atau volume minimal 10 karakter.',
    },
    en: {
      name: 'Please enter your full name or company name (min. 2 characters).',
      contact: 'Please enter a valid email or active WhatsApp number (8–15 digits).',
      topic: 'Please select a trade requirement.',
      message: 'Please describe product specs or volume (at least 10 characters).',
    },
  }[safeLang];

  const normalized = {
    name: String(input?.name ?? '').trim(),
    contact: String(input?.contact ?? '').trim(),
    topic: String(input?.topic ?? '').trim(),
    message: String(input?.message ?? '').trim(),
  };

  const errors = {};
  if (normalized.name.length < 2) {
    errors.name = messages.name;
  }

  const contactValid = EMAIL_REGEX.test(normalized.contact) || isValidPhone(normalized.contact);
  if (!contactValid) {
    errors.contact = messages.contact;
  }

  if (!VALID_TOPICS.has(normalized.topic)) {
    errors.topic = messages.topic;
  }

  if (normalized.message.length < 10) {
    errors.message = messages.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized,
  };
}

export function buildInquiryLinks(input, lang = 'id', config) {
  const safeLang = lang === 'en' ? 'en' : 'id';
  const topicLabels = {
    id: {
      'export-tuna': 'Ekspor Tuna Indonesia',
      'import-salmon': 'Impor Salmon Atlantik',
      both: 'Ekspor Tuna & Impor Salmon',
    },
    en: {
      'export-tuna': 'Indonesian Tuna Export',
      'import-salmon': 'Atlantic Salmon Import',
      both: 'Tuna Export & Salmon Import',
    },
  }[safeLang];

  const name = String(input?.name ?? '').trim();
  const contact = String(input?.contact ?? '').trim();
  const topic = topicLabels[input?.topic] || String(input?.topic ?? '').trim();
  const message = String(input?.message ?? '').trim();

  const summaryText =
    safeLang === 'en'
      ? [
          `Hello ${config.brand} team,`,
          '',
          `Trade Inquiry: ${topic}`,
          `Name / Company: ${name}`,
          `Contact: ${contact}`,
          `Details: ${message}`,
        ].join('\n')
      : [
          `Halo tim ${config.brand},`,
          '',
          `Kebutuhan: ${topic}`,
          `Nama / Perusahaan: ${name}`,
          `Kontak: ${contact}`,
          `Detail Kebutuhan: ${message}`,
        ].join('\n');

  const subject =
    safeLang === 'en'
      ? `[RFQ ${config.brand}] ${topic} — ${name}`
      : `[Penawaran ${config.brand}] ${topic} — ${name}`;

  const mailtoUrl = `mailto:${config.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summaryText)}`;
  const whatsappUrl = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(summaryText)}`;

  return { mailtoUrl, whatsappUrl, summaryText };
}

export function getTranslationCompleteness(i18n, products, services, guides) {
  const missingKeys = [];
  const invalidItems = [];

  const idKeys = Object.keys(i18n?.id || {});
  const enKeys = Object.keys(i18n?.en || {});

  for (const key of idKeys) {
    if (!Object.prototype.hasOwnProperty.call(i18n.en || {}, key) || !String(i18n.en[key]).trim()) {
      missingKeys.push(`en.${key}`);
    }
  }
  for (const key of enKeys) {
    if (!Object.prototype.hasOwnProperty.call(i18n.id || {}, key) || !String(i18n.id[key]).trim()) {
      missingKeys.push(`id.${key}`);
    }
  }

  for (const svc of services || []) {
    if (!svc.id || !svc.number || !svc.idContent?.title || !svc.enContent?.title) {
      invalidItems.push(`service:${svc.id || 'unknown'}`);
    }
  }

  const productRequired = ['name', 'tagline', 'origin', 'grade', 'cuts', 'packaging', 'shelfLife', 'ports', 'certifications', 'description'];
  for (const prod of products || []) {
    if (!prod.id || !prod.category || !prod.image || !prod.species || !prod.hsCode || !prod.temp || !prod.moq) {
      invalidItems.push(`product:${prod.id || 'unknown'}:base`);
      continue;
    }
    for (const field of productRequired) {
      if (!prod.idContent?.[field] || !prod.enContent?.[field]) {
        invalidItems.push(`product:${prod.id}:${field}`);
      }
    }
  }

  for (const guide of guides || []) {
    if (
      !guide.id ||
      !guide.idContent?.title ||
      !guide.enContent?.title ||
      !Array.isArray(guide.idContent?.sections) ||
      guide.idContent.sections.length === 0 ||
      !Array.isArray(guide.enContent?.sections) ||
      guide.enContent.sections.length === 0
    ) {
      invalidItems.push(`guide:${guide.id || 'unknown'}`);
    }
  }

  return {
    ok: missingKeys.length === 0 && invalidItems.length === 0,
    missingKeys,
    invalidItems,
  };
}

export function computeScrollProgress(scrollY, scrollHeight, innerHeight) {
  const maxScroll = Number(scrollHeight) - Number(innerHeight);
  if (!Number.isFinite(maxScroll) || maxScroll <= 0) return 0;
  const raw = Number(scrollY) / maxScroll;
  if (!Number.isFinite(raw)) return 0;
  return Math.min(1, Math.max(0, raw));
}

export function computeParallaxOffset(rectTop, viewportHeight, maxShift = 28) {
  const vh = Number(viewportHeight);
  const top = Number(rectTop);
  const shift = Number(maxShift);
  if (!Number.isFinite(vh) || vh <= 0 || !Number.isFinite(top) || !Number.isFinite(shift)) {
    return 0;
  }
  const progress = (vh / 2 - top) / vh;
  const clamped = Math.min(1, Math.max(-1, progress));
  return Math.round(clamped * shift * 100) / 100;
}
