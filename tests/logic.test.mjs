import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SITE_CONFIG, I18N, SERVICES, PRODUCTS, GUIDES } from '../js/data.js';
import {
  filterProducts,
  findItemById,
  validateInquiryForm,
  buildInquiryLinks,
  getTranslationCompleteness,
  computeScrollProgress,
  computeParallaxOffset,
} from '../js/logic.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('filterProducts handles all, export-tuna, import-salmon, and unknown categories', () => {
  assert.equal(filterProducts(PRODUCTS, 'all').length, 4);
  assert.equal(filterProducts(PRODUCTS, 'export-tuna').length, 2);
  assert.equal(filterProducts(PRODUCTS, 'import-salmon').length, 2);
  assert.deepEqual(filterProducts(PRODUCTS, 'unknown-cat'), []);
});

test('findItemById returns matching record or null', () => {
  assert.equal(findItemById(PRODUCTS, 'yellowfin-loin')?.id, 'yellowfin-loin');
  assert.equal(findItemById(GUIDES, 'export-import-compliance-guide')?.id, 'export-import-compliance-guide');
  assert.equal(findItemById(PRODUCTS, 'missing-id'), null);
});

test('validateInquiryForm accepts valid email and valid Indonesian WhatsApp numbers', () => {
  const emailRes = validateInquiryForm(
    {
      name: 'PT Samudra Nusantara',
      contact: 'procurement@samudra.co.id',
      topic: 'export-tuna',
      message: 'Need 2 MT Yellowfin Loin Grade AAA monthly FOB Jakarta.',
    },
    'en',
  );
  assert.equal(emailRes.valid, true);
  assert.deepEqual(emailRes.errors, {});

  const waRes = validateInquiryForm(
    {
      name: 'Andi Wijaya',
      contact: '+62 811-2890-4410',
      topic: 'import-salmon',
      message: 'Butuh suplai salmon segar 300 kg per minggu ke Denpasar.',
    },
    'id',
  );
  assert.equal(waRes.valid, true);
  assert.deepEqual(waRes.errors, {});
});

test('validateInquiryForm returns localized errors for invalid inputs', () => {
  const invalidId = validateInquiryForm(
    {
      name: 'A',
      contact: 'abc',
      topic: 'other',
      message: 'pendek',
    },
    'id',
  );
  assert.equal(invalidId.valid, false);
  assert.ok(invalidId.errors.name.includes('Masukkan'));
  assert.ok(invalidId.errors.contact.includes('WhatsApp'));
  assert.ok(invalidId.errors.topic.includes('Pilih'));
  assert.ok(invalidId.errors.message.includes('10'));

  const invalidEn = validateInquiryForm(
    {
      name: '',
      contact: '123',
      topic: '',
      message: 'short',
    },
    'en',
  );
  assert.equal(invalidEn.valid, false);
  assert.ok(invalidEn.errors.name.includes('Please'));
  assert.ok(invalidEn.errors.contact.includes('valid email'));
  assert.ok(invalidEn.errors.topic.includes('select'));
  assert.ok(invalidEn.errors.message.includes('10'));
});

test('buildInquiryLinks encodes newlines and special characters safely', () => {
  const links = buildInquiryLinks(
    {
      name: 'Budi & Partners',
      contact: '+62 811-2890-4410',
      topic: 'both',
      message: 'Yellowfin Loin 100% Natural\nSalmon HOG 5-6 kg',
    },
    'id',
    SITE_CONFIG,
  );

  assert.ok(links.mailtoUrl.startsWith(`mailto:${SITE_CONFIG.email}?subject=`));
  assert.ok(links.mailtoUrl.includes('&body='));
  assert.ok(links.whatsappUrl.startsWith(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=`));
  assert.ok(links.whatsappUrl.includes('%0A'));
  assert.ok(links.summaryText.includes('Budi & Partners'));
});

test('getTranslationCompleteness verifies full ID and EN parity', () => {
  const report = getTranslationCompleteness(I18N, PRODUCTS, SERVICES, GUIDES);
  assert.equal(report.ok, true);
  assert.deepEqual(report.missingKeys, []);
  assert.deepEqual(report.invalidItems, []);
});

test('asset & relative path integrity across HTML and data modules', () => {
  const indexHtmlPath = path.join(ROOT_DIR, 'index.html');
  assert.ok(fs.existsSync(indexHtmlPath), 'index.html must exist');
  const html = fs.readFileSync(indexHtmlPath, 'utf8');

  // Ensure no root-absolute paths break GitHub Pages subpath hosting
  assert.equal(/(?:src|href)=["']\/(?:assets|css|js)\//i.test(html), false, 'index.html must use relative ./ paths, not root-absolute / paths');

  // Verify every ./assets/... referenced in index.html exists and is non-empty
  const htmlAssetMatches = [...html.matchAll(/(?:\.\/)?(assets\/[^"'\s)]+)/g)].map((m) => m[1]);
  assert.ok(htmlAssetMatches.length >= 6, 'index.html should reference local image/favicon assets');
  for (const rel of htmlAssetMatches) {
    const abs = path.join(ROOT_DIR, rel);
    assert.ok(fs.existsSync(abs), `Missing HTML asset: ${rel}`);
    assert.ok(fs.statSync(abs).size > 0, `Empty HTML asset: ${rel}`);
  }

  // Verify every product image path is relative and non-empty
  for (const product of PRODUCTS) {
    assert.ok(product.image.startsWith('./assets/images/'), `Product image must be relative: ${product.image}`);
    const abs = path.join(ROOT_DIR, product.image);
    assert.ok(fs.existsSync(abs), `Missing product image: ${product.image}`);
    assert.ok(fs.statSync(abs).size > 0, `Empty product image: ${product.image}`);
  }

  // Verify Ice Frozen Salmon hero video + poster + ocean banner video via relative ./ paths
  assert.ok(html.includes('./assets/video/hero-ice-salmon.mp4'), 'index.html must reference ./assets/video/hero-ice-salmon.mp4');
  assert.ok(html.includes('./assets/images/hero-ice-salmon-poster.webp'), 'index.html must reference ./assets/images/hero-ice-salmon-poster.webp');
  assert.ok(html.includes('./assets/video/banner-ocean.webm'), 'index.html must reference ./assets/video/banner-ocean.webm');
  assert.ok(html.includes('./assets/video/banner-ocean.mp4'), 'index.html must reference ./assets/video/banner-ocean.mp4');
  assert.equal(html.includes('tuna-cut-stage'), false, 'index.html must not contain removed tuna-cut-stage');
  assert.equal(html.includes('hero-tuna-slicing'), false, 'index.html must not contain removed hero-tuna-slicing');
});

test('computeScrollProgress returns clamped [0, 1] progress and handles non-scrollable pages', () => {
  assert.equal(computeScrollProgress(0, 1000, 1000), 0);
  assert.equal(computeScrollProgress(200, 900, 1000), 0);
  assert.equal(computeScrollProgress(0, 3000, 1000), 0);
  assert.equal(computeScrollProgress(1000, 3000, 1000), 0.5);
  assert.equal(computeScrollProgress(2000, 3000, 1000), 1);
  assert.equal(computeScrollProgress(2500, 3000, 1000), 1);
  assert.equal(computeScrollProgress(-50, 3000, 1000), 0);
});

test('computeParallaxOffset computes bounded centered viewport offset', () => {
  assert.equal(computeParallaxOffset(500, 1000, 28), 0);
  assert.equal(computeParallaxOffset(0, 1000, 28), 14);
  assert.equal(computeParallaxOffset(1000, 1000, 28), -14);
  assert.equal(computeParallaxOffset(-1000, 1000, 28), 28);
  assert.equal(computeParallaxOffset(2500, 1000, 28), -28);
  assert.equal(computeParallaxOffset(100, 0, 28), 0);
});
