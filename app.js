'use strict';

const el = id => document.getElementById(id);
const SVG_NS = 'http://www.w3.org/2000/svg';
const svgEl = (tag, attrs = {}) => {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  return node;
};

// Storage keys (only getItem / setItem / removeItem so history.mjs isolates cleanly).
const LANG_KEY = 'origami-fold-guide.language';
const STATE_KEY = 'origami-fold-guide.state';

const language = el('language');
const dialog = document.querySelector('dialog');
const catalogDialog = el('catalogDialog');
const toast = el('toast');
let toastTimer = 0;
let catalogCategory = 'all';
let catalogDiff = 0;

function showToast(message, durationMs = 1800) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

// Language resolution (template invariants preserved).
const initialParams = new URLSearchParams(location.search);
let choice = matchLanguage(initialParams.get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function t(key) {
  const lang = currentLang();
  return messages[lang]?.[key] ?? messages.en[key] ?? key;
}

function locText(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  const lang = currentLang();
  return obj[lang] || (lang === 'zh-CN' ? obj['zh-TW'] : '') || obj.en || '';
}

// App State (safe defaults + corrupt saved-data self-heal).
const defaultState = () => ({
  modelId: ORIGAMI_MODELS[0].id,
  stepsByModel: {},
  completed: [],
  paletteId: PAPER_PALETTES[0].id,
  cpMode: 'cumulative',
  cpFlipped: false,
  showV: true,
  showM: true,
  showC: true
});

function sanitizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const modelIds = new Set(ORIGAMI_MODELS.map(m => m.id));
  if (typeof raw.modelId === 'string' && modelIds.has(raw.modelId)) base.modelId = raw.modelId;
  if (raw.stepsByModel && typeof raw.stepsByModel === 'object' && !Array.isArray(raw.stepsByModel)) {
    for (const m of ORIGAMI_MODELS) {
      const n = Number(raw.stepsByModel[m.id]);
      if (Number.isInteger(n) && n >= 1 && n <= m.steps.length) base.stepsByModel[m.id] = n;
    }
  }
  if (Array.isArray(raw.completed)) {
    base.completed = [...new Set(raw.completed.filter(id => modelIds.has(id)))];
  }
  if (PAPER_PALETTES.some(p => p.id === raw.paletteId)) base.paletteId = raw.paletteId;
  if (['cumulative', 'current', 'full'].includes(raw.cpMode)) base.cpMode = raw.cpMode;
  base.cpFlipped = Boolean(raw.cpFlipped);
  if (typeof raw.showV === 'boolean') base.showV = raw.showV;
  if (typeof raw.showM === 'boolean') base.showM = raw.showM;
  if (typeof raw.showC === 'boolean') base.showC = raw.showC;
  return base;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return defaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {}
}

let state = loadState();
let selectedSegIndex = -1;
let cpZoom = 1;
let mobileView = 'step';
let isPlaying = false;
let playTimer = 0;
let resetArmedTimer = 0;
let resetArmed = false;

// Apply URL deep-link (?model=...&step=...) if provided.
const paramModel = initialParams.get('model');
if (paramModel && ORIGAMI_MODELS.some(m => m.id === paramModel)) {
  state.modelId = paramModel;
  const targetModel = ORIGAMI_MODELS.find(m => m.id === paramModel);
  const paramStep = Number(initialParams.get('step'));
  if (Number.isInteger(paramStep) && paramStep >= 1 && paramStep <= targetModel.steps.length) {
    state.stepsByModel[paramModel] = paramStep;
  }
}

function activeModel() {
  return ORIGAMI_MODELS.find(m => m.id === state.modelId) || ORIGAMI_MODELS[0];
}

function activeStepIndex() {
  const m = activeModel();
  const s = state.stepsByModel[m.id] || 1;
  return Math.max(0, Math.min(m.steps.length - 1, s - 1));
}

function activePalette() {
  return PAPER_PALETTES.find(p => p.id === state.paletteId) || PAPER_PALETTES[0];
}

function stopPlay() {
  isPlaying = false;
  clearInterval(playTimer);
  playTimer = 0;
  const btn = el('playBtn');
  if (btn) {
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', t('play'));
  }
  const icon = el('playIcon');
  if (icon) {
    icon.replaceChildren(svgEl('polygon', { points: '7,4 20,12 7,20' }));
  }
}

function startPlay() {
  const m = activeModel();
  if (activeStepIndex() >= m.steps.length - 1) setStep(1);
  isPlaying = true;
  const btn = el('playBtn');
  if (btn) {
    btn.setAttribute('aria-pressed', 'true');
    btn.setAttribute('aria-label', t('pause'));
  }
  const icon = el('playIcon');
  if (icon) {
    icon.replaceChildren(
      svgEl('rect', { x: 6, y: 4, width: 4, height: 16, rx: 1 }),
      svgEl('rect', { x: 14, y: 4, width: 4, height: 16, rx: 1 })
    );
  }
  playTimer = setInterval(() => {
    const model = activeModel();
    const cur = activeStepIndex() + 1;
    if (cur >= model.steps.length) {
      stopPlay();
      return;
    }
    setStep(cur + 1);
  }, 2400);
}

// Render model chips.
function renderModelList() {
  const host = el('modelList');
  const pal = activePalette();
  const frag = document.createDocumentFragment();
  for (const m of ORIGAMI_MODELS) {
    const selected = m.id === state.modelId;
    const isDone = state.completed.includes(m.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'model-chip';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(selected));
    btn.dataset.modelId = m.id;

    const mini = svgEl('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' });
    for (const f of m.icon) {
      const fill = selected
        ? (f.shade === 'dark' ? '#b8ccd9' : f.shade === 'mid' ? '#dde7ee' : '#fffef9')
        : (f.shade === 'dark' ? pal.frontDark : f.shade === 'mid' ? pal.frontLight : pal.front);
      mini.append(svgEl('polygon', {
        points: f.pts.map(p => p.join(',')).join(' '),
        fill,
        stroke: selected ? 'rgba(255,255,255,0.4)' : 'rgba(38,49,42,0.2)',
        'stroke-width': 2
      }));
    }
    btn.append(mini);

    const label = document.createElement('span');
    label.textContent = locText(m.name);
    btn.append(label);

    const dots = document.createElement('span');
    dots.className = 'diff-dots';
    dots.setAttribute('aria-hidden', 'true');
    for (let i = 1; i <= 3; i++) {
      const dot = document.createElement('i');
      if (i <= m.difficulty) dot.className = 'on';
      dots.append(dot);
    }
    btn.append(dots);

    if (isDone) {
      const chk = svgEl('svg', { viewBox: '0 0 24 24', class: 'done-check', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
      chk.append(svgEl('polyline', { points: '20 6 9 17 4 12' }));
      btn.append(chk);
    }

    btn.onclick = () => selectModel(m.id);
    frag.append(btn);
  }
  host.replaceChildren(frag);
  updateCatalogCounters();
}

function selectModel(modelId) {
  stopPlay();
  state.modelId = modelId;
  selectedSegIndex = -1;
  cpZoom = 1;
  saveState();
  renderAll();
  const activeChip = el('modelList')?.querySelector('[data-model-id="' + modelId + '"]');
  if (activeChip && typeof activeChip.scrollIntoView === 'function') {
    activeChip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}

function updateCatalogCounters() {
  const doneCount = state.completed.length;
  const totalCount = ORIGAMI_MODELS.length;
  const countNode = el('catalogCount');
  if (countNode) countNode.textContent = doneCount + '/' + totalCount;
  const sumNode = el('catalogSummary');
  if (sumNode) sumNode.textContent = doneCount + ' / ' + totalCount;
}

function renderCatalog() {
  const catHost = el('catFilterBar');
  const diffHost = el('diffFilterBar');
  const gridHost = el('catalogGrid');
  if (!catHost || !diffHost || !gridHost) return;
  updateCatalogCounters();

  const categories = [
    { id: 'all', key: 'catAll' },
    { id: 'animals', key: 'catAnimals' },
    { id: 'decor', key: 'catDecor' },
    { id: 'everyday', key: 'catEveryday' },
    { id: 'play', key: 'catPlay' }
  ];
  const catFrag = document.createDocumentFragment();
  for (const c of categories) {
    const count = c.id === 'all' ? ORIGAMI_MODELS.length : ORIGAMI_MODELS.filter(m => m.category === c.id).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-pill';
    btn.setAttribute('aria-pressed', String(catalogCategory === c.id));
    btn.textContent = t(c.key) + ' (' + count + ')';
    btn.onclick = () => {
      catalogCategory = c.id;
      renderCatalog();
    };
    catFrag.append(btn);
  }
  catHost.replaceChildren(catFrag);

  const diffs = [
    { val: 0, label: t('diffAll') },
    { val: 1, label: '★' },
    { val: 2, label: '★★' },
    { val: 3, label: '★★★' }
  ];
  const diffFrag = document.createDocumentFragment();
  for (const d of diffs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-pill';
    btn.setAttribute('aria-pressed', String(catalogDiff === d.val));
    btn.textContent = d.label;
    btn.onclick = () => {
      catalogDiff = d.val;
      renderCatalog();
    };
    diffFrag.append(btn);
  }
  diffHost.replaceChildren(diffFrag);

  const pal = activePalette();
  const filtered = ORIGAMI_MODELS.filter(m =>
    (catalogCategory === 'all' || m.category === catalogCategory) &&
    (catalogDiff === 0 || m.difficulty === catalogDiff)
  );
  const gridFrag = document.createDocumentFragment();
  for (const m of filtered) {
    const isSelected = m.id === state.modelId;
    const isDone = state.completed.includes(m.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'catalog-card';
    if (isSelected) card.setAttribute('aria-current', 'true');

    const top = document.createElement('div');
    top.className = 'catalog-card-top';
    const iconSvg = svgEl('svg', { viewBox: '0 0 100 100', class: 'card-icon', 'aria-hidden': 'true' });
    for (const f of m.icon) {
      const fill = f.shade === 'dark' ? pal.frontDark : f.shade === 'mid' ? pal.frontLight : pal.front;
      iconSvg.append(svgEl('polygon', {
        points: f.pts.map(p => p.join(',')).join(' '),
        fill,
        stroke: 'rgba(38,49,42,0.22)',
        'stroke-width': 2
      }));
    }
    top.append(iconSvg);

    if (isDone) {
      const chk = svgEl('svg', { viewBox: '0 0 24 24', class: 'done-check', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
      chk.append(svgEl('polyline', { points: '20 6 9 17 4 12' }));
      top.append(chk);
    } else {
      const dots = document.createElement('span');
      dots.className = 'diff-dots';
      dots.setAttribute('aria-hidden', 'true');
      for (let i = 1; i <= 3; i++) {
        const dot = document.createElement('i');
        if (i <= m.difficulty) dot.className = 'on';
        dots.append(dot);
      }
      top.append(dots);
    }
    card.append(top);

    const name = document.createElement('span');
    name.className = 'catalog-card-name';
    name.textContent = locText(m.name);
    card.append(name);

    const meta = document.createElement('div');
    meta.className = 'catalog-card-meta';
    const stepsEl = document.createElement('span');
    stepsEl.textContent = m.steps.length + ' ' + t('stepsUnit');
    const ratioEl = document.createElement('span');
    ratioEl.textContent = m.paper.ratio;
    meta.append(stepsEl, ratioEl);
    card.append(meta);

    card.onclick = () => {
      selectModel(m.id);
      if (catalogDialog?.open) catalogDialog.close();
    };
    gridFrag.append(card);
  }
  gridHost.replaceChildren(gridFrag);
}

// Render paper color swatch buttons.
function renderSwatches() {
  const host = el('swatchBar');
  const frag = document.createDocumentFragment();
  for (const p of PAPER_PALETTES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch-btn';
    btn.style.setProperty('--swatch', p.front);
    btn.setAttribute('aria-pressed', String(p.id === state.paletteId));
    btn.setAttribute('aria-label', locText({ en: p.en, 'zh-TW': p['zh-TW'] }));
    btn.title = locText({ en: p.en, 'zh-TW': p['zh-TW'] });
    btn.onclick = () => {
      state.paletteId = p.id;
      saveState();
      renderAll();
    };
    frag.append(btn);
  }
  host.replaceChildren(frag);
}

// Helper for crisp Yoshizawa-Randlett arrowheads.
function addArrowMarkers(svg, idPrefix) {
  const defs = svgEl('defs');
  const mk = (id, color, open = false) => {
    const marker = svgEl('marker', {
      id: idPrefix + '-' + id,
      viewBox: '0 0 10 10',
      refX: '7.5',
      refY: '5',
      markerWidth: '6.5',
      markerHeight: '6.5',
      orient: 'auto-start-reverse'
    });
    if (open) {
      marker.append(svgEl('path', {
        d: 'M1,2 L8,5 L1,8 Z',
        fill: '#fffef9',
        stroke: color,
        'stroke-width': '1.4',
        'stroke-linejoin': 'round'
      }));
    } else {
      marker.append(svgEl('path', {
        d: 'M1,1.8 L8.5,5 L1,8.2 Z',
        fill: color
      }));
    }
    defs.append(marker);
  };
  mk('valley', '#256099', false);
  mk('mountain', '#b84233', true);
  mk('push', '#2c4c62', false);
  mk('unfold', '#256099', true);
  mk('flip', '#4c5750', false);
  svg.append(defs);
}

// Render Step-by-Step Diagram SVG.
function renderStepDiagram() {
  const model = activeModel();
  const idx = activeStepIndex();
  const step = model.steps[idx];
  const pal = activePalette();
  const svg = el('stepSvg');
  svg.replaceChildren();
  addArrowMarkers(svg, 'st');

  const fillMap = {
    front: pal.front,
    mid: pal.frontLight,
    dark: pal.frontDark,
    back: pal.back,
    backShadow: pal.backShadow,
    active: pal.active
  };

  // Subtle drop shadow under paper polygons.
  const shadowGroup = svgEl('g', { transform: 'translate(2, 3.5)', opacity: '0.16' });
  for (const poly of step.svg.paper || []) {
    if (poly.side === 'active') continue;
    shadowGroup.append(svgEl('polygon', {
      points: poly.pts.map(p => p.join(',')).join(' '),
      fill: '#1e2822'
    }));
  }
  svg.append(shadowGroup);

  // Paper facets.
  for (const poly of step.svg.paper || []) {
    const isOverlay = poly.side === 'active';
    svg.append(svgEl('polygon', {
      points: poly.pts.map(p => p.join(',')).join(' '),
      fill: fillMap[poly.side] || pal.front,
      stroke: isOverlay ? '#256099' : '#2c382f',
      'stroke-width': isOverlay ? '1' : '1.4',
      'stroke-linejoin': 'round',
      'stroke-dasharray': isOverlay ? '3 2.5' : undefined
    }));
  }

  // Fold / guide lines.
  for (const ln of step.svg.lines || []) {
    const stroke = ln.type === 'V' ? '#256099' : ln.type === 'M' ? '#b84233' : '#4a534c';
    const dash = ln.type === 'V' ? '5 3.5' : ln.type === 'M' ? '6 2.5 1.5 2.5' : 'none';
    const width = ln.type === 'C' ? '1.15' : '2.2';
    const opacity = ln.type === 'C' ? '0.62' : '1';
    svg.append(svgEl('line', {
      x1: ln.x1, y1: ln.y1, x2: ln.x2, y2: ln.y2,
      stroke, 'stroke-width': width, 'stroke-dasharray': dash,
      'stroke-linecap': 'round', opacity
    }));
  }

  // Highlighted alignment dots.
  for (const pt of step.svg.dots || []) {
    svg.append(svgEl('circle', {
      cx: pt[0], cy: pt[1], r: '3.2',
      fill: '#fffef9', stroke: '#2c4c62', 'stroke-width': '1.6'
    }));
  }

  // Directional arrows.
  for (const ar of step.svg.arrows || []) {
    const color = ar.kind === 'mountain' ? '#b84233' : ar.kind === 'push' ? '#2c4c62' : ar.kind === 'flip' ? '#4c5750' : '#256099';
    svg.append(svgEl('path', {
      d: ar.d,
      fill: 'none',
      stroke: color,
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-dasharray': ar.kind === 'unfold' ? '3.5 3' : undefined,
      'marker-end': 'url(#st-' + (ar.kind || 'valley') + ')',
      'marker-start': ar.kind === 'unfold' ? 'url(#st-unfold)' : undefined
    }));
  }

  svg.setAttribute('aria-label', locText(model.name) + ' — ' + (idx + 1) + '/' + model.steps.length + ': ' + locText(step.title));

  // Action badge
  const badge = el('stepBadge');
  const badgeMap = {
    flip: 'badgeFlip',
    unfold: 'badgeUnfold',
    inflate: 'badgeInflate',
    reverse: 'badgeReverse',
    petal: 'badgePetal',
    rotate90: 'badgeRotate90',
    rotate180: 'badgeRotate180'
  };
  if (step.badge && badgeMap[step.badge]) {
    badge.textContent = t(badgeMap[step.badge]);
    badge.hidden = false;
  } else {
    badge.hidden = true;
  }

  // Copy
  el('stepTitle').textContent = (idx + 1) + '. ' + locText(step.title);
  el('stepDesc').textContent = locText(step.desc);
  const tipNode = el('stepTip');
  const tipText = locText(step.tip);
  if (tipText) {
    tipNode.textContent = tipText;
    tipNode.hidden = false;
  } else {
    tipNode.hidden = true;
  }

  // Meta badges
  el('paperBadge').textContent = locText(model.paper);
  const diffKey = model.difficulty === 1 ? 'diffEasy' : model.difficulty === 2 ? 'diffMedium' : 'diffClassic';
  el('diffBadge').textContent = t(diffKey) + ' · ~' + model.timeMin + ' ' + t('timeMin');
}

// Render Interactive 2D Crease Pattern SVG.
function renderCreasePattern() {
  const model = activeModel();
  const curStep = activeStepIndex() + 1;
  const pal = activePalette();
  const { w, h, segments } = model.cp;
  const svg = el('cpSvg');
  svg.replaceChildren();

  const pad = 10;
  const cx = w / 2;
  const cy = h / 2;
  const spanW = (w + pad * 2) / cpZoom;
  const spanH = (h + pad * 2) / cpZoom;
  svg.setAttribute('viewBox', [cx - spanW / 2, cy - spanH / 2, spanW, spanH].map(v => v.toFixed(2)).join(' '));
  el('cpZoomReset').textContent = Math.round(cpZoom * 100) + '%';

  // Paper boundary square/rectangle.
  const paperRect = svgEl('rect', {
    x: 0, y: 0, width: w, height: h, rx: 0.6,
    fill: state.cpFlipped ? pal.back : '#faf7f1',
    stroke: '#2c382f', 'stroke-width': 1.25
  });
  svg.append(paperRect);

  // Subtle corner coordinate grid marks (halves & quarters).
  const gGrid = svgEl('g', { stroke: '#d8d4c5', 'stroke-width': 0.35, opacity: '0.7' });
  for (const frac of [0.25, 0.5, 0.75]) {
    gGrid.append(svgEl('line', { x1: w * frac, y1: 0, x2: w * frac, y2: h }));
    gGrid.append(svgEl('line', { x1: 0, y1: h * frac, x2: w, y2: h * frac }));
  }
  svg.append(gGrid);

  let countV = 0, countM = 0, countC = 0, activeCount = 0;

  // Draw crease segments.
  const gLines = svgEl('g');
  if (state.cpFlipped) {
    gLines.setAttribute('transform', 'translate(' + w + ', 0) scale(-1, 1)');
  }

  segments.forEach((seg, idx) => {
    // Flipping paper swaps Mountain & Valley orientation visually!
    const effType = state.cpFlipped
      ? (seg.type === 'V' ? 'M' : seg.type === 'M' ? 'V' : 'C')
      : seg.type;

    if (effType === 'V') countV++;
    else if (effType === 'M') countM++;
    else countC++;

    const visibleByLayer =
      (effType === 'V' && state.showV) ||
      (effType === 'M' && state.showM) ||
      (effType === 'C' && state.showC);
    if (!visibleByLayer) return;

    const isCurrent = seg.step === curStep;
    const isPast = seg.step < curStep;
    const isSelected = idx === selectedSegIndex;

    let opacity = 1;
    let width = 1.2;
    if (state.cpMode === 'current') {
      if (isCurrent) { opacity = 1; width = 2.1; activeCount++; }
      else { opacity = 0.09; width = 0.7; }
    } else if (state.cpMode === 'cumulative') {
      if (isCurrent) { opacity = 1; width = 2.1; activeCount++; }
      else if (isPast) { opacity = 0.62; width = 1.0; }
      else { opacity = 0.14; width = 0.7; }
    } else {
      if (isCurrent) { opacity = 1; width = 2.0; activeCount++; }
      else { opacity = 0.85; width = 1.1; }
    }
    if (isSelected) { opacity = 1; width = 2.8; }

    const stroke = effType === 'V' ? '#256099' : effType === 'M' ? '#b84233' : '#73766c';
    const dash = effType === 'V' ? '4.5 2.5' : effType === 'M' ? '5 2 1.2 2' : 'none';

    const hit = svgEl('line', {
      x1: seg.x1, y1: seg.y1, x2: seg.x2, y2: seg.y2,
      class: 'cp-hit', tabindex: '0', role: 'button',
      'aria-label': (effType === 'V' ? t('valleyShort') : effType === 'M' ? t('mountainShort') : t('creaseShort')) + ' · ' + seg.step
    });
    const onPick = () => {
      selectedSegIndex = idx;
      renderCreasePattern();
    };
    hit.addEventListener('click', onPick);
    hit.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPick();
      }
    });

    if (isCurrent || isSelected) {
      gLines.append(svgEl('line', {
        x1: seg.x1, y1: seg.y1, x2: seg.x2, y2: seg.y2,
        stroke: effType === 'V' ? 'rgba(37,96,153,0.22)' : effType === 'M' ? 'rgba(184,66,51,0.22)' : 'rgba(44,76,98,0.16)',
        'stroke-width': isSelected ? 5.2 : 4.2,
        'stroke-linecap': 'round'
      }));
    }

    gLines.append(svgEl('line', {
      x1: seg.x1, y1: seg.y1, x2: seg.x2, y2: seg.y2,
      class: 'cp-line',
      stroke,
      'stroke-width': width,
      'stroke-dasharray': dash,
      opacity
    }));
    gLines.append(hit);
  });

  svg.append(gLines);

  // Sync filter buttons & stats.
  const setPill = (id, on) => {
    const b = el(id);
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  };
  setPill('toggleValley', state.showV);
  setPill('toggleMountain', state.showM);
  setPill('toggleCrease', state.showC);
  el('cpModeSelect').value = state.cpMode;
  el('cpFlipBtn').setAttribute('aria-pressed', String(state.cpFlipped));
  el('cpFlipBtn').textContent = state.cpFlipped ? t('cpFlipBack') : t('cpFlipFront');
  el('cpStats').textContent = 'V ' + countV + ' · M ' + countM + ' · C ' + countC;

  // Update inspector bar.
  const textEl = el('cpInspectText');
  const jumpBtn = el('cpJumpBtn');
  if (selectedSegIndex >= 0 && selectedSegIndex < segments.length) {
    const seg = segments[selectedSegIndex];
    const effType = state.cpFlipped
      ? (seg.type === 'V' ? 'M' : seg.type === 'M' ? 'V' : 'C')
      : seg.type;
    const typeLabel = effType === 'V' ? t('valley') : effType === 'M' ? t('mountain') : t('crease');
    textEl.textContent = typeLabel + ' · ' + locText(seg.note) + ' (#' + seg.step + ')';
    jumpBtn.textContent = t('cpJump') + ' ' + seg.step;
    jumpBtn.hidden = false;
    jumpBtn.onclick = () => {
      stopPlay();
      setStep(seg.step);
      if (matchMedia('(max-width: 900px)').matches) setMobileView('step');
    };
  } else {
    textEl.textContent = activeCount === 0 && state.cpMode === 'current' ? t('cpNoLines') : t('cpHint');
    jumpBtn.hidden = true;
  }
}

// Update bottom stepper bar.
function renderStepper() {
  const m = activeModel();
  const cur = activeStepIndex() + 1;
  const total = m.steps.length;
  el('prevBtn').disabled = cur <= 1;
  el('prevBtn').setAttribute('aria-label', t('prev'));
  const isLast = cur >= total;
  el('nextLabel').textContent = isLast ? t('done') : t('next');
  el('nextBtn').setAttribute('aria-label', isLast ? t('done') : t('next'));
  el('stepSlider').max = String(total);
  el('stepSlider').value = String(cur);
  el('stepCounter').textContent = cur + ' / ' + total;
}

function setStep(num) {
  const m = activeModel();
  const clamped = Math.max(1, Math.min(m.steps.length, Math.round(num)));
  state.stepsByModel[m.id] = clamped;
  saveState();
  renderStepDiagram();
  renderCreasePattern();
  renderStepper();
}

function setMobileView(view) {
  mobileView = view === 'cp' ? 'cp' : 'step';
  const ws = document.querySelector('.workspace');
  ws.dataset.mobileView = mobileView;
  el('tabStep').classList.toggle('active', mobileView === 'step');
  el('tabStep').setAttribute('aria-selected', String(mobileView === 'step'));
  el('tabCP').classList.toggle('active', mobileView === 'cp');
  el('tabCP').setAttribute('aria-selected', String(mobileView === 'cp'));
}

function translate() {
  const code = currentLang();
  const words = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = words.appTitle;
  language.options[0].textContent = words.auto;
  language.value = choice || 'auto';
  el('appTitle').textContent = words.appTitle;
  el('shareBtn').setAttribute('aria-label', words.share);
  el('shareBtn').setAttribute('title', words.share);
  el('language').setAttribute('aria-label', words.language);
  el('help').setAttribute('aria-label', words.help);
  el('close').setAttribute('aria-label', words.close);
  if (el('catalogClose')) el('catalogClose').setAttribute('aria-label', words.close);
  el('cpZoomIn').setAttribute('aria-label', words.cpZoomIn);
  el('cpZoomOut').setAttribute('aria-label', words.cpZoomOut);
  el('cpZoomReset').setAttribute('aria-label', words.cpZoomFit);
  el('playBtn').setAttribute('aria-label', isPlaying ? words.pause : words.play);
  for (const node of document.querySelectorAll('[data-text]')) {
    const k = node.dataset.text;
    if (words[k] !== undefined) node.textContent = words[k];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'origami-fold-guide', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
}

function renderAll() {
  renderModelList();
  renderSwatches();
  renderStepDiagram();
  renderCreasePattern();
  renderStepper();
  if (catalogDialog?.open) renderCatalog();
}

// Export standalone printable SVG Crease Pattern.
function downloadCreasePatternSvg() {
  const m = activeModel();
  const { w, h, segments } = m.cp;
  const pad = 12;
  const ns = 'http://www.w3.org/2000/svg';
  const lines = segments.map(s => {
    const stroke = s.type === 'V' ? '#256099' : s.type === 'M' ? '#b84233' : '#73766c';
    const dash = s.type === 'V' ? ' stroke-dasharray="4.5 2.5"' : s.type === 'M' ? ' stroke-dasharray="5 2 1.2 2"' : '';
    return '  <line x1="' + s.x1 + '" y1="' + s.y1 + '" x2="' + s.x2 + '" y2="' + s.y2 + '" stroke="' + stroke + '" stroke-width="0.9"' + dash + ' stroke-linecap="round"/>';
  }).join('\n');
  const title = (locText(m.name) + ' — Crease Pattern').replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const doc = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<svg xmlns="' + ns + '" viewBox="' + (-pad) + ' ' + (-pad) + ' ' + (w + pad * 2) + ' ' + (h + pad * 2 + 12) + '" width="800" height="900">\n' +
    '  <rect x="' + (-pad) + '" y="' + (-pad) + '" width="' + (w + pad * 2) + '" height="' + (h + pad * 2 + 12) + '" fill="#fffef9"/>\n' +
    '  <rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#faf7f1" stroke="#2c382f" stroke-width="1"/>\n' +
    lines + '\n' +
    '  <text x="' + (w / 2) + '" y="' + (h + 8.5) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="4.4" fill="#2c382f">' + title + '</text>\n' +
    '</svg>\n';
  const blob = new Blob([doc], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.download = 'origami-' + m.id + '-cp.svg';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t('svgSaved'));
}

// Progress JSON backup / import / reset.
function exportBackupJson() {
  const payload = { app: 'origami-fold-guide', version: RELEASE, exportedAt: new Date().toISOString(), state };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.download = 'origami-guide-backup.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t('jsonExported'));
}

// Share deep link (R053).
async function shareCurrentLink() {
  const m = activeModel();
  const step = activeStepIndex() + 1;
  let shareUrl = location.href;
  if (location.protocol !== 'file:') {
    const u = new URL(location.href);
    u.searchParams.set('model', m.id);
    u.searchParams.set('step', String(step));
    u.searchParams.set('lang', currentLang());
    shareUrl = u.toString();
  }
  const title = t('appTitle') + ' — ' + locText(m.name);
  if (navigator.share) {
    try {
      await navigator.share({ title, url: shareUrl });
      return;
    } catch (err) { if (err?.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast(t('shareCopied'));
  } catch {
    showToast(shareUrl, 2600);
  }
}

// Wire events.
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!choice) translate(); });

el('help').onclick = () => {
  resetArmed = false;
  clearTimeout(resetArmedTimer);
  el('resetProgressBtn').classList.remove('armed');
  el('resetProgressBtn').textContent = t('resetProgress');
  dialog.showModal();
};
el('catalogBtn').onclick = () => {
  renderCatalog();
  catalogDialog.showModal();
};
el('shareBtn').onclick = shareCurrentLink;

el('tabStep').onclick = () => setMobileView('step');
el('tabCP').onclick = () => setMobileView('cp');

el('cpModeSelect').onchange = e => {
  state.cpMode = e.target.value;
  saveState();
  renderCreasePattern();
};
el('cpFlipBtn').onclick = () => {
  state.cpFlipped = !state.cpFlipped;
  saveState();
  renderCreasePattern();
};
el('toggleValley').onclick = () => { state.showV = !state.showV; saveState(); renderCreasePattern(); };
el('toggleMountain').onclick = () => { state.showM = !state.showM; saveState(); renderCreasePattern(); };
el('toggleCrease').onclick = () => { state.showC = !state.showC; saveState(); renderCreasePattern(); };

el('cpZoomIn').onclick = () => { cpZoom = Math.min(2.6, Number((cpZoom + 0.25).toFixed(2))); renderCreasePattern(); };
el('cpZoomOut').onclick = () => { cpZoom = Math.max(0.8, Number((cpZoom - 0.25).toFixed(2))); renderCreasePattern(); };
el('cpZoomReset').onclick = () => { cpZoom = 1; renderCreasePattern(); };
el('cpDownloadBtn').onclick = downloadCreasePatternSvg;

el('prevBtn').onclick = () => { stopPlay(); setStep(activeStepIndex()); };
el('nextBtn').onclick = () => {
  stopPlay();
  const m = activeModel();
  const cur = activeStepIndex() + 1;
  if (cur >= m.steps.length) {
    if (!state.completed.includes(m.id)) {
      state.completed.push(m.id);
      saveState();
      renderModelList();
    }
    showToast(t('completedToast'));
  } else {
    setStep(cur + 1);
  }
};
el('stepSlider').oninput = e => {
  stopPlay();
  setStep(Number(e.target.value));
};
el('playBtn').onclick = () => {
  if (isPlaying) stopPlay();
  else startPlay();
};

el('exportJsonBtn').onclick = exportBackupJson;
el('importJsonBtn').onclick = () => el('importJsonInput').click();
el('importJsonInput').onchange = async e => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    state = sanitizeState(parsed.state || parsed);
    saveState();
    selectedSegIndex = -1;
    renderAll();
    showToast(t('jsonImported'));
  } catch {
    showToast(t('jsonInvalid'), 2400);
  }
};
el('resetProgressBtn').onclick = () => {
  const btn = el('resetProgressBtn');
  if (!resetArmed) {
    resetArmed = true;
    btn.classList.add('armed');
    btn.textContent = t('resetConfirm');
    clearTimeout(resetArmedTimer);
    resetArmedTimer = setTimeout(() => {
      resetArmed = false;
      btn.classList.remove('armed');
      btn.textContent = t('resetProgress');
    }, 3500);
    return;
  }
  stopPlay();
  clearTimeout(resetArmedTimer);
  resetArmed = false;
  btn.classList.remove('armed');
  btn.textContent = t('resetProgress');
  state = defaultState();
  selectedSegIndex = -1;
  cpZoom = 1;
  saveState();
  renderAll();
  showToast(t('progressReset'));
};

// Keyboard shortcuts.
document.addEventListener('keydown', e => {
  if (dialog.open || catalogDialog?.open) return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const key = e.key.toLowerCase();
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    stopPlay();
    setStep(activeStepIndex() + 2);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    stopPlay();
    setStep(activeStepIndex());
  } else if (e.key === ' ') {
    if (tag === 'BUTTON') return;
    e.preventDefault();
    if (isPlaying) stopPlay();
    else startPlay();
  } else if (key === 'r') {
    stopPlay();
    setStep(1);
  } else if (key === 'v') {
    state.showV = !state.showV;
    saveState();
    renderCreasePattern();
  } else if (key === 'm') {
    state.showM = !state.showM;
    saveState();
    renderCreasePattern();
  } else if (key === 'c') {
    if (matchMedia('(max-width: 900px)').matches) {
      setMobileView(mobileView === 'cp' ? 'step' : 'cp');
    } else {
      state.showC = !state.showC;
      saveState();
      renderCreasePattern();
    }
  }
});

// Boot!
translate();
