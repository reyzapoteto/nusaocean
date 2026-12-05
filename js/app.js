import { SITE_CONFIG, I18N, SERVICES, PRODUCTS, GUIDES } from './data.js';
import { filterProducts, findItemById, validateInquiryForm, buildInquiryLinks } from './logic.js';

const STORAGE_LANG_KEY = 'nusaocean_lang';

const state = {
  lang: 'id',
  filter: 'all',
  matrixOpen: false,
  lastInquirySummary: '',
};

function getInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // Ignore storage restriction
  }
  return 'id';
}

function saveLang(lang) {
  try {
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  } catch {
    // Ignore storage restriction
  }
}

function applyStaticTranslations(lang) {
  const dict = I18N[lang];
  document.documentElement.lang = lang;
  document.title = dict.pageTitle;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', dict.metaDescription);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (dict[key]) el.setAttribute('placeholder', dict[key]);
  });

  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.dataset.i18nAria;
    if (dict[key]) el.setAttribute('aria-label', dict[key]);
  });

  const drawerLoc = document.getElementById('drawer-location');
  if (drawerLoc) drawerLoc.textContent = SITE_CONFIG.locations[lang];
  const footerLoc = document.getElementById('footer-location-text');
  if (footerLoc) footerLoc.textContent = SITE_CONFIG.locations[lang];

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  updateMatrixButtonLabel();
}

function updateMatrixButtonLabel() {
  const dict = I18N[state.lang];
  const btn = document.getElementById('toggle-matrix-btn');
  if (!btn) return;
  const label = btn.querySelector('span:first-child');
  if (label) {
    label.textContent = state.matrixOpen ? dict.productsHideAll : dict.productsViewAll;
  }
  btn.setAttribute('aria-expanded', String(state.matrixOpen));
}

function renderServices() {
  const container = document.getElementById('services-grid');
  if (!container) return;
  const dict = I18N[state.lang];
  const key = state.lang === 'en' ? 'enContent' : 'idContent';

  container.innerHTML = '';
  SERVICES.forEach((svc) => {
    const content = svc[key];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'service-card';
    btn.dataset.serviceId = svc.id;
    btn.innerHTML = `
      <div>
        <span class="service-num">${svc.number}</span>
        <h3 class="service-title"></h3>
        <p class="service-summary"></p>
      </div>
      <div class="service-foot">
        <span></span>
        <span class="service-arrow" aria-hidden="true">→</span>
      </div>
    `;
    btn.querySelector('.service-title').textContent = content.title;
    btn.querySelector('.service-summary').textContent = content.summary;
    btn.querySelector('.service-foot span:first-child').textContent = dict.servicesStepSuffix;

    btn.addEventListener('click', () => openServiceModal(svc));
    container.appendChild(btn);
  });
}

function renderProducts() {
  const container = document.getElementById('products-list');
  if (!container) return;
  const key = state.lang === 'en' ? 'enContent' : 'idContent';
  const filtered = filterProducts(PRODUCTS, state.filter);

  container.innerHTML = '';
  filtered.forEach((prod, index) => {
    const content = prod[key];
    const row = document.createElement('article');
    row.className = 'product-row';

    const thumbBtn = document.createElement('button');
    thumbBtn.type = 'button';
    thumbBtn.className = 'product-thumb-btn';
    thumbBtn.setAttribute('aria-label', `${content.name} — ${content.tagline}`);

    const img = document.createElement('img');
    img.src = prod.image;
    img.alt = `${content.name} (${prod.species})`;
    img.loading = index === 0 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.width = 440;
    img.height = 275;
    thumbBtn.appendChild(img);

    if (prod.featuredArrow) {
      const corner = document.createElement('span');
      corner.className = 'product-thumb-corner-arrow';
      corner.setAttribute('aria-hidden', 'true');
      corner.textContent = '→';
      thumbBtn.appendChild(corner);
    }

    const infoBtn = document.createElement('button');
    infoBtn.type = 'button';
    infoBtn.className = 'product-info-btn';
    infoBtn.innerHTML = `
      <h3 class="product-name"></h3>
      <p class="product-tagline"></p>
      <p class="product-meta-line"><span></span><span aria-hidden="true">→</span></p>
    `;
    infoBtn.querySelector('.product-name').textContent = content.name;
    infoBtn.querySelector('.product-tagline').textContent = content.tagline;
    infoBtn.querySelector('.product-meta-line span:first-child').textContent = `${prod.species} · ${prod.temp}`;

    const openHandler = () => openProductModal(prod);
    thumbBtn.addEventListener('click', openHandler);
    infoBtn.addEventListener('click', openHandler);

    row.appendChild(thumbBtn);
    row.appendChild(infoBtn);
    container.appendChild(row);
  });

  renderSpecMatrix();
}

function renderSpecMatrix() {
  const tbody = document.getElementById('spec-matrix-body');
  if (!tbody) return;
  const dict = I18N[state.lang];
  const key = state.lang === 'en' ? 'enContent' : 'idContent';

  tbody.innerHTML = '';
  PRODUCTS.forEach((prod) => {
    const content = prod[key];
    const tr = document.createElement('tr');
    const cells = [
      content.name,
      prod.species,
      prod.category === 'export-tuna' ? dict.flowExport : dict.flowImport,
      content.grade,
      prod.temp,
      prod.moq,
      prod.hsCode,
    ];
    cells.forEach((val) => {
      const td = document.createElement('td');
      td.textContent = val;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

function renderGuides() {
  const container = document.getElementById('guides-grid');
  if (!container) return;
  const dict = I18N[state.lang];
  const key = state.lang === 'en' ? 'enContent' : 'idContent';

  container.innerHTML = '';
  GUIDES.forEach((guide) => {
    const content = guide[key];
    const card = document.createElement('article');
    card.className = 'guide-card';
    card.innerHTML = `
      <span class="guide-category"></span>
      <div class="guide-body-top">
        <p class="guide-meta"></p>
        <h3 class="guide-title"></h3>
        <p class="guide-excerpt"></p>
      </div>
      <button type="button" class="guide-read-btn">
        <span></span>
        <span aria-hidden="true">→</span>
      </button>
    `;
    card.querySelector('.guide-category').textContent = content.category;
    card.querySelector('.guide-meta').textContent = content.meta;
    card.querySelector('.guide-title').textContent = content.title;
    card.querySelector('.guide-excerpt').textContent = content.excerpt;
    card.querySelector('.guide-read-btn span:first-child').textContent = dict.insightsReadMore;
    card.querySelector('.guide-read-btn').addEventListener('click', () => openGuideModal(guide));
    container.appendChild(card);
  });
}

function prefillInquiry(topic, note) {
  const topicSelect = document.getElementById('rfq-topic');
  const messageInput = document.getElementById('rfq-message');
  const contactSection = document.getElementById('contact');
  if (topicSelect && topic) topicSelect.value = topic;
  if (messageInput && note) messageInput.value = note;
  if (contactSection) contactSection.scrollIntoView({ behavior: 'smooth' });
  const nameInput = document.getElementById('rfq-name');
  if (nameInput) {
    setTimeout(() => nameInput.focus({ preventScroll: true }), 350);
  }
}

function openProductModal(product) {
  const modal = document.getElementById('detail-modal');
  const eyebrow = document.getElementById('modal-eyebrow');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  if (!modal || !eyebrow || !title || !body) return;

  const dict = I18N[state.lang];
  const content = product[state.lang === 'en' ? 'enContent' : 'idContent'];

  eyebrow.textContent = content.tagline;
  title.textContent = content.name;
  body.innerHTML = '';

  const img = document.createElement('img');
  img.className = 'modal-image';
  img.src = product.image;
  img.alt = content.name;
  body.appendChild(img);

  const desc = document.createElement('p');
  desc.className = 'modal-desc';
  desc.textContent = content.description;
  body.appendChild(desc);

  const dl = document.createElement('dl');
  dl.className = 'modal-spec-list';
  const rows = [
    [dict.specLabelSpecies, product.species],
    [dict.specLabelOrigin, content.origin],
    [dict.specLabelGrade, content.grade],
    [dict.specLabelCuts, content.cuts],
    [dict.specLabelTemp, product.temp],
    [dict.specLabelPackaging, content.packaging],
    [dict.specLabelShelfLife, content.shelfLife],
    [dict.specLabelMoq, product.moq],
    [dict.specLabelHsCode, product.hsCode],
    [dict.specLabelPorts, content.ports],
    [dict.specLabelCerts, content.certifications],
  ];
  rows.forEach(([label, val]) => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-spec-row';
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = val;
    wrap.appendChild(dt);
    wrap.appendChild(dd);
    dl.appendChild(wrap);
  });
  body.appendChild(dl);

  const cta = document.createElement('button');
  cta.type = 'button';
  cta.className = 'primary-btn';
  cta.textContent = `${dict.modalRequestQuote} →`;
  cta.addEventListener('click', () => {
    modal.close();
    const note =
      state.lang === 'en'
        ? `Inquiry for ${content.name} (${content.grade}) — please send FOB/CIF pricing and lead time.`
        : `Permintaan penawaran untuk ${content.name} (${content.grade}) — mohon info harga & jadwal pengiriman.`;
    prefillInquiry(product.category, note);
  });
  body.appendChild(cta);

  modal.showModal();
}

function openServiceModal(service) {
  const modal = document.getElementById('detail-modal');
  const eyebrow = document.getElementById('modal-eyebrow');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  if (!modal || !eyebrow || !title || !body) return;

  const dict = I18N[state.lang];
  const content = service[state.lang === 'en' ? 'enContent' : 'idContent'];

  eyebrow.textContent = `${dict.servicesEyebrow} · ${service.number}`;
  title.textContent = content.title;
  body.innerHTML = '';

  const p1 = document.createElement('p');
  p1.className = 'modal-desc';
  p1.textContent = content.summary;
  body.appendChild(p1);

  const p2 = document.createElement('p');
  p2.className = 'modal-desc';
  p2.textContent = content.details;
  body.appendChild(p2);

  const btnRow = document.createElement('div');
  btnRow.className = 'rfq-actions';

  const cta = document.createElement('button');
  cta.type = 'button';
  cta.className = 'primary-btn';
  cta.textContent = `${dict.modalRequestQuote} →`;
  cta.addEventListener('click', () => {
    modal.close();
    const note =
      state.lang === 'en'
        ? `Request consultation for ${content.title}.`
        : `Konsultasi layanan ${content.title}.`;
    prefillInquiry(service.inquiryTopic, note);
  });
  btnRow.appendChild(cta);

  const linkedGuide = findItemById(GUIDES, service.guideId);
  if (linkedGuide) {
    const guideBtn = document.createElement('button');
    guideBtn.type = 'button';
    guideBtn.className = 'rfq-action-secondary';
    guideBtn.textContent = `${dict.insightsReadMore} →`;
    guideBtn.addEventListener('click', () => openGuideModal(linkedGuide));
    btnRow.appendChild(guideBtn);
  }

  body.appendChild(btnRow);
  modal.showModal();
}

function openGuideModal(guide) {
  const modal = document.getElementById('detail-modal');
  const eyebrow = document.getElementById('modal-eyebrow');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  if (!modal || !eyebrow || !title || !body) return;

  const dict = I18N[state.lang];
  const content = guide[state.lang === 'en' ? 'enContent' : 'idContent'];

  eyebrow.textContent = `${content.category} · ${content.readTime}`;
  title.textContent = content.title;
  body.innerHTML = '';

  content.sections.forEach((sec) => {
    const sectionEl = document.createElement('section');
    sectionEl.className = 'guide-modal-section';
    const h3 = document.createElement('h3');
    h3.textContent = sec.heading;
    const p = document.createElement('p');
    p.textContent = sec.body;
    sectionEl.appendChild(h3);
    sectionEl.appendChild(p);

    if (Array.isArray(sec.bullets) && sec.bullets.length > 0) {
      const ul = document.createElement('ul');
      sec.bullets.forEach((b) => {
        const li = document.createElement('li');
        li.textContent = b;
        ul.appendChild(li);
      });
      sectionEl.appendChild(ul);
    }
    body.appendChild(sectionEl);
  });

  const cta = document.createElement('button');
  cta.type = 'button';
  cta.className = 'primary-btn';
  cta.textContent = `${dict.modalRequestQuote} →`;
  cta.addEventListener('click', () => {
    modal.close();
    prefillInquiry('both', '');
  });
  body.appendChild(cta);

  modal.showModal();
}

function setupDrawer() {
  const toggleBtn = document.getElementById('menu-toggle');
  const closeBtn = document.getElementById('drawer-close');
  const drawer = document.getElementById('nav-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  if (!toggleBtn || !closeBtn || !drawer || !backdrop) return;

  const setOpen = (isOpen) => {
    drawer.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    backdrop.hidden = !isOpen;
    if (isOpen) closeBtn.focus();
  };

  toggleBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

function setupModalControls() {
  const modal = document.getElementById('detail-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  if (!modal || !closeBtn) return;

  closeBtn.addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
}

function setupFiltersAndMatrix() {
  document.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.filter = tab.dataset.filter || 'all';
      document.querySelectorAll('.filter-tab').forEach((other) => {
        const active = other === tab;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      });
      renderProducts();
    });
  });

  const matrixBtn = document.getElementById('toggle-matrix-btn');
  const matrixPanel = document.getElementById('spec-matrix-panel');
  if (matrixBtn && matrixPanel) {
    matrixBtn.addEventListener('click', () => {
      state.matrixOpen = !state.matrixOpen;
      matrixPanel.hidden = !state.matrixOpen;
      updateMatrixButtonLabel();
    });
  }

  document.querySelectorAll('.open-compliance-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const guide = findItemById(GUIDES, 'export-import-compliance-guide');
      if (guide) openGuideModal(guide);
    });
  });
}

function setupRfqForm() {
  const form = document.getElementById('rfq-form');
  const resultBox = document.getElementById('rfq-result');
  const waLink = document.getElementById('rfq-whatsapp-link');
  const emailLink = document.getElementById('rfq-email-link');
  const copyBtn = document.getElementById('rfq-copy-btn');
  if (!form || !resultBox || !waLink || !emailLink || !copyBtn) return;

  const errEls = {
    name: document.getElementById('err-name'),
    contact: document.getElementById('err-contact'),
    topic: document.getElementById('err-topic'),
    message: document.getElementById('err-message'),
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      contact: formData.get('contact'),
      topic: formData.get('topic'),
      message: formData.get('message'),
    };

    const validation = validateInquiryForm(payload, state.lang);
    Object.entries(errEls).forEach(([field, el]) => {
      if (el) el.textContent = validation.errors[field] || '';
    });

    if (!validation.valid) {
      resultBox.hidden = true;
      return;
    }

    const links = buildInquiryLinks(validation.normalized, state.lang, SITE_CONFIG);
    state.lastInquirySummary = links.summaryText;
    waLink.href = links.whatsappUrl;
    emailLink.href = links.mailtoUrl;
    copyBtn.textContent = I18N[state.lang].formCopySummary;
    resultBox.hidden = false;
  });

  copyBtn.addEventListener('click', async () => {
    if (!state.lastInquirySummary) return;
    try {
      await navigator.clipboard.writeText(state.lastInquirySummary);
      copyBtn.textContent = `${I18N[state.lang].formCopied} ✓`;
      setTimeout(() => {
        copyBtn.textContent = I18N[state.lang].formCopySummary;
      }, 2000);
    } catch {
      // Clipboard unsupported
    }
  });
}

function setLanguage(lang) {
  state.lang = lang === 'en' ? 'en' : 'id';
  saveLang(state.lang);
  applyStaticTranslations(state.lang);
  renderServices();
  renderProducts();
  renderGuides();
}

function init() {
  state.lang = getInitialLang();
  applyStaticTranslations(state.lang);
  renderServices();
  renderProducts();
  renderGuides();
  setupDrawer();
  setupModalControls();
  setupFiltersAndMatrix();
  setupRfqForm();

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetLang = btn.dataset.lang;
      if (targetLang && targetLang !== state.lang) {
        setLanguage(targetLang);
      }
    });
  });
}

init();
