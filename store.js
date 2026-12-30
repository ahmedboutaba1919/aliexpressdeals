/**
 * store.js — Configuration par défaut, données de démonstration et utilitaires partagés.
 *
 * Astuce : pour personnaliser rapidement la boutique sans passer par l'interface
 * d'administration, modifiez l'objet DEFAULT_CONFIG ci-dessous.
 * Les modifications effectuées depuis admin.html sont stockées dans localStorage
 * sur le navigateur courant et prennent priorité sur ces valeurs par défaut.
 */

(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    PRODUCTS: 'maison_lume_products_v1',
    CONFIG: 'maison_lume_config_v1',
    INITIALIZED: 'maison_lume_initialized_v1',
    FAVORITES: 'maison_lume_favorites_v1',
  };

  const SYNC_CHANNEL_NAME = 'maison_lume_live_sync_v1';
  let syncChannel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    }
  } catch {
    syncChannel = null;
  }

  function notifyChange(scope = 'all') {
    if (!syncChannel) return;
    try {
      syncChannel.postMessage({ scope, ts: Date.now() });
    } catch {
      // Ignore postMessage failures
    }
  }

  function onExternalChange(callback) {
    if (typeof callback !== 'function') return;
    global.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.PRODUCTS) callback('products');
      else if (e.key === STORAGE_KEYS.CONFIG) callback('config');
      else if (e.key === STORAGE_KEYS.FAVORITES) callback('favorites');
    });
    if (syncChannel) {
      syncChannel.addEventListener('message', (e) => {
        callback((e.data && e.data.scope) || 'all');
      });
    }
    global.addEventListener('pageshow', () => callback('all'));
    global.addEventListener('focus', () => callback('all'));
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) callback('all');
      });
    }
  }

  const DEFAULT_CATEGORIES = [
    'Tech & Gadgets',
    'Maison & Décoration',
    'Accessoires',
    'Lifestyle',
    'Outdoor & Camping',
    'Autres',
  ];

  const BADGE_OPTIONS = ['Tendance', 'Nouveau', 'Coup de cœur'];

  const DEFAULT_CONFIG = {
    announcementText: '',
    storeName: 'Maison Lume',
    storeHandle: '@maisonlume',
    storeAvatar: '',
    storeTagline: 'Mes meilleures trouvailles design, tech & lifestyle — classées au même endroit.',
    heroEyebrow: 'Sélection vérifiée',
    heroTitle: 'Maison Lume',
    heroSubtitle:
      'Mes meilleures trouvailles design, tech & lifestyle — classées au même endroit.',
    heroButtonText: 'Voir le catalogue',
    heroImage: 'assets/hero-ambiance.svg',
    aboutTitle: 'À propos de cette sélection',
    aboutText:
      'Toutes les trouvailles réunies ici sont sélectionnées et classées par catégorie pour vous faire gagner du temps.',
    defaultCurrency: 'TND',
    contactEmail: '',
    categories: [...DEFAULT_CATEGORIES],
    social: {
      instagram: '',
      tiktok: '',
      pinterest: '',
      x: '',
    },
  };

  /**
   * Données d'exemple synchronisées avec products.json.
   * Servent de solution de repli lorsque la page est ouverte directement via file://
   * (où les navigateurs bloquent fetch('products.json')).
   */
  const DEFAULT_PRODUCTS = [
    { id: 'demo-tech-01', name: 'Station de charge sans fil minimaliste', image: 'assets/demo-tech.svg', url: 'https://example.com/exemple-produit-tech-01', category: 'Tech & Gadgets', description: 'Support de charge épuré pensé pour un bureau ordonné.', price: null, currency: 'TND', badge: 'Tendance', status: 'published', isDemo: true, createdAt: '2026-12-29T10:00:00.000Z' },
    { id: 'demo-maison-01', name: 'Vase sculptural en céramique mate', image: 'assets/demo-maison.svg', url: 'https://example.com/exemple-produit-maison-01', category: 'Maison & Décoration', description: 'Silhouette organique lumineuse idéale pour un salon minimaliste.', price: null, currency: 'TND', badge: 'Coup de cœur', status: 'published', isDemo: true, createdAt: '2026-12-28T18:00:00.000Z' },
    { id: 'demo-accessoires-01', name: 'Lunettes de soleil écaille & métal doré', image: 'assets/demo-accessoires.svg', url: 'https://example.com/exemple-produit-accessoires-01', category: 'Accessoires', description: 'Monture géométrique fine aux finitions soignées.', price: null, currency: 'TND', badge: 'Nouveau', status: 'published', isDemo: true, createdAt: '2026-12-28T12:00:00.000Z' },
    { id: 'demo-tech-02', name: 'Écouteurs sans fil boîtier mat', image: 'assets/demo-earbuds.svg', url: 'https://example.com/exemple-produit-tech-02', category: 'Tech & Gadgets', description: 'Format poche compact avec boîtier finition mate.', price: null, currency: 'TND', badge: 'Tendance', status: 'published', isDemo: true, createdAt: '2026-12-27T16:00:00.000Z' },
    { id: 'demo-lifestyle-01', name: 'Mug isotherme sable & laiton', image: 'assets/demo-lifestyle.svg', url: 'https://example.com/exemple-produit-lifestyle-01', category: 'Lifestyle', description: 'Tasse nomade élégante pour vos trajets quotidiens.', price: null, currency: 'TND', badge: '', status: 'published', isDemo: true, createdAt: '2026-12-27T09:00:00.000Z' },
    { id: 'demo-outdoor-01', name: 'Lanterne nomade olive & bronze', image: 'assets/demo-outdoor.svg', url: 'https://example.com/exemple-produit-outdoor-01', category: 'Outdoor & Camping', description: 'Lumière d’ambiance portable au style rétro moderne.', price: null, currency: 'TND', badge: 'Coup de cœur', status: 'published', isDemo: true, createdAt: '2026-12-26T20:00:00.000Z' },
    { id: 'demo-maison-02', name: 'Diffuseur d’arômes minimaliste', image: 'assets/demo-diffuser.svg', url: 'https://example.com/exemple-produit-maison-02', category: 'Maison & Décoration', description: 'Objet décoratif épuré pour parfumer votre intérieur.', price: null, currency: 'TND', badge: 'Nouveau', status: 'published', isDemo: true, createdAt: '2026-12-26T14:00:00.000Z' },
    { id: 'demo-accessoires-02', name: 'Montre minimaliste acier & cadran noir', image: 'assets/demo-watch.svg', url: 'https://example.com/exemple-produit-accessoires-02', category: 'Accessoires', description: 'Cadran sobre sans chiffres pour une allure intemporelle.', price: null, currency: 'TND', badge: 'Tendance', status: 'published', isDemo: true, createdAt: '2026-12-25T17:30:00.000Z' },
    { id: 'demo-autres-01', name: 'Carnet relié en lin & stylo laiton', image: 'assets/demo-autres.svg', url: 'https://example.com/exemple-produit-autres-01', category: 'Autres', description: 'Papeterie sobre et raffinée pour notes et idées.', price: null, currency: 'TND', badge: '', status: 'published', isDemo: true, createdAt: '2026-12-25T10:00:00.000Z' },
    { id: 'demo-tech-03', name: 'Barre lumineuse de bureau LED', image: 'assets/demo-desklamp.svg', url: 'https://example.com/exemple-produit-tech-03', category: 'Tech & Gadgets', description: 'Éclairage directionnel doux au design architectural.', price: null, currency: 'TND', badge: 'Nouveau', status: 'published', isDemo: true, createdAt: '2026-12-24T19:00:00.000Z' },
    { id: 'demo-lifestyle-02', name: 'Gourde isotherme vert émeraude', image: 'assets/demo-bottle.svg', url: 'https://example.com/exemple-produit-lifestyle-02', category: 'Lifestyle', description: 'Bouteille réutilisable à poignée intégrée.', price: null, currency: 'TND', badge: 'Nouveau', status: 'published', isDemo: true, createdAt: '2026-12-24T12:00:00.000Z' },
    { id: 'demo-maison-03', name: 'Miroir de table arche moderne', image: 'assets/demo-mirror.svg', url: 'https://example.com/exemple-produit-maison-03', category: 'Maison & Décoration', description: 'Cadre indigo élancé posé sur socle noir stable.', price: null, currency: 'TND', badge: '', status: 'published', isDemo: true, createdAt: '2026-12-23T18:00:00.000Z' },
    { id: 'demo-accessoires-03', name: 'Porte-cartes slim cuir noir', image: 'assets/demo-wallet.svg', url: 'https://example.com/exemple-produit-accessoires-03', category: 'Accessoires', description: 'Format ultra-fin avec poche avant incurvée.', price: null, currency: 'TND', badge: 'Coup de cœur', status: 'published', isDemo: true, createdAt: '2026-12-23T10:30:00.000Z' },
    { id: 'demo-outdoor-02', name: 'Sac à dos urbain imperméable', image: 'assets/demo-backpack.svg', url: 'https://example.com/exemple-produit-outdoor-02', category: 'Outdoor & Camping', description: 'Volume organisé pour week-end, voyage ou bureau.', price: null, currency: 'TND', badge: 'Tendance', status: 'published', isDemo: true, createdAt: '2026-12-22T15:00:00.000Z' },
    { id: 'demo-lifestyle-03', name: 'Pochette d’organisation minimaliste', image: 'assets/demo-pouch.svg', url: 'https://example.com/exemple-produit-lifestyle-03', category: 'Lifestyle', description: 'Sac compact pour câbles, accessoires et essentiels.', price: null, currency: 'TND', badge: '', status: 'published', isDemo: true, createdAt: '2026-12-22T09:00:00.000Z' },
    { id: 'demo-outdoor-03', name: 'Mug de camping en acier brossé', image: 'assets/demo-campmug.svg', url: 'https://example.com/exemple-produit-outdoor-03', category: 'Outdoor & Camping', description: 'Tasse robuste et légère pour les sorties en plein air.', price: null, currency: 'TND', badge: '', status: 'published', isDemo: true, createdAt: '2026-12-21T16:00:00.000Z' },
    { id: 'demo-autres-02', name: 'Plateau organiseur de bureau', image: 'assets/demo-organizer.svg', url: 'https://example.com/exemple-produit-autres-02', category: 'Autres', description: 'Compartiments géométriques pour garder tout à portée.', price: null, currency: 'TND', badge: 'Nouveau', status: 'published', isDemo: true, createdAt: '2026-12-21T10:00:00.000Z' },
    { id: 'demo-autres-03', name: 'Coffret cadeau ruban minimaliste', image: 'assets/demo-giftbox.svg', url: 'https://example.com/exemple-produit-autres-03', category: 'Autres', description: 'Boîte rigide élégante prête pour offrir.', price: null, currency: 'TND', badge: 'Coup de cœur', status: 'published', isDemo: true, createdAt: '2026-12-20T14:00:00.000Z' },
  ];

  // Image de remplacement neutre SVG (utilisée si une photo externe ne charge pas)
  const PLACEHOLDER_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='800' viewBox='0 0 640 800'%3E%3Crect width='640' height='800' fill='%23EFEDE8'/%3E%3Crect x='220' y='310' width='200' height='150' rx='10' fill='none' stroke='%23B58A55' stroke-width='2.5' opacity='0.55'/%3E%3Ccircle cx='280' cy='360' r='16' fill='%23B58A55' opacity='0.45'/%3E%3Cpath d='M238 442l58-56 42 40 34-30 30 46z' fill='%23B58A55' opacity='0.35'/%3E%3Ctext x='320' y='505' text-anchor='middle' font-family='Georgia, serif' font-size='18' fill='%23777777'%3EImage indisponible%3C/text%3E%3C/svg%3E";

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Valide une URL externe (http ou https uniquement).
   * Refuse javascript:, vbscript:, data:, etc.
   */
  function sanitizeHttpUrl(raw) {
    const trimmed = String(raw ?? '').trim();
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch {
      return '';
    }
    return '';
  }

  /**
   * Valide une URL d'image :
   * - accepte http(s)://
   * - accepte un chemin relatif sûr (ex: assets/photo.svg)
   * - accepte une image importée depuis le PC encodée en data:image/(jpeg|jpg|png|webp|gif);base64,...
   * Refuse javascript:, data:text/html, data:image/svg+xml, etc.
   */
  function sanitizeImageUrl(raw) {
    const trimmed = String(raw ?? '').trim();
    if (!trimmed) return '';
    if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
      return trimmed;
    }
    if (/^[a-zA-Z0-9._/-]+$/.test(trimmed) && !trimmed.includes('..') && !trimmed.startsWith('//')) {
      return trimmed;
    }
    return sanitizeHttpUrl(trimmed);
  }

  /**
   * Redimensionne et compresse une image choisie depuis le PC pour éviter
   * de saturer le quota localStorage (~5 Mo).
   */
  function compressImageFile(file, options = {}) {
    const maxDimension = options.maxDimension || 900;
    const quality = options.quality || 0.8;

    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        reject(new Error('Veuillez sélectionner un fichier image valide (JPG, PNG, WebP ou GIF).'));
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Impossible de lire le fichier sélectionné.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format image non pris en charge par le navigateur.'));
        img.onload = () => {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;

          if (width > maxDimension || height > maxDimension) {
            const ratio = Math.min(maxDimension / width, maxDimension / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Impossible de traiter cette image dans ce navigateur.'));
            return;
          }

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          let dataUrl = '';
          try {
            dataUrl = canvas.toDataURL('image/webp', quality);
            if (!dataUrl.startsWith('data:image/webp')) {
              dataUrl = canvas.toDataURL('image/jpeg', quality);
            }
          } catch {
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          const approxBytes = Math.round((dataUrl.length * 3) / 4);
          resolve({ dataUrl, width, height, approxBytes });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 Ko';
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
  }

  function getCategoryIconSvg(categoryName = '') {
    const key = String(categoryName).toLocaleLowerCase('fr-FR');
    if (key.includes('tech') || key.includes('gadget')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2"/></svg>';
    }
    if (key.includes('maison') || key.includes('déco') || key.includes('deco')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/></svg>';
    }
    if (key.includes('accessoire') || key.includes('mode')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V6a3 3 0 0 1 6 0v1"/></svg>';
    }
    if (key.includes('lifestyle') || key.includes('vie')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>';
    }
    if (key.includes('outdoor') || key.includes('camping') || key.includes('voyage')) {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L3 19h18L12 3z"/><path d="M12 12l-3.5 7h7L12 12z"/></svg>';
    }
    if (key === 'all' || key === 'tous') {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.2 5.3L20 9l-4.2 3.8 1.2 5.7L12 15.5 7 18.5l1.2-5.7L4 9l5.8-.7L12 3z"/></svg>';
  }

  function sanitizePrice(raw) {
    if (raw === null || raw === undefined || String(raw).trim() === '') {
      return null;
    }
    const normalized = String(raw).trim().replace(',', '.');
    const num = Number(normalized);
    if (!Number.isFinite(num) || num < 0) return null;
    return Math.round(num * 100) / 100;
  }

  function formatPrice(price, currency) {
    const num = sanitizePrice(price);
    if (num === null) return '';
    const curr = String(currency || DEFAULT_CONFIG.defaultCurrency).trim() || 'TND';
    const hasDecimals = Math.abs(num % 1) > 0.001;
    const formatted = num.toLocaleString('fr-FR', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    });
    return `${formatted} ${curr}`;
  }

  function generateId(prefix = 'prod') {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return `${prefix}-${global.crypto.randomUUID().slice(0, 8)}`;
    }
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function normalizeProduct(raw, fallbackCurrency = DEFAULT_CONFIG.defaultCurrency) {
    if (!raw || typeof raw !== 'object') return null;

    const name = String(raw.name ?? '').trim();
    const image = sanitizeImageUrl(raw.image);
    const url = sanitizeHttpUrl(raw.url);
    const category = String(raw.category ?? '').trim();

    if (!name || !image || !url || !category) {
      return null;
    }

    const rawPrice = sanitizePrice(raw.price);
    const rawCurrency = String(raw.currency ?? '').trim().toUpperCase().slice(0, 8);
    const badge = BADGE_OPTIONS.includes(raw.badge) ? raw.badge : '';
    const status = raw.status === 'draft' ? 'draft' : 'published';
    const createdAt = raw.createdAt && !Number.isNaN(Date.parse(raw.createdAt))
      ? new Date(raw.createdAt).toISOString()
      : new Date().toISOString();

    const rawSortOrder = Number(raw.sortOrder);
    const sortOrder = Number.isFinite(rawSortOrder) ? rawSortOrder : null;

    return {
      id: String(raw.id || generateId('prod')).trim(),
      name: name.slice(0, 120),
      image,
      url,
      category: category.slice(0, 60),
      description: String(raw.description ?? '').trim().slice(0, 320),
      price: rawPrice,
      currency: rawPrice !== null ? (rawCurrency || fallbackCurrency || 'TND') : (rawCurrency || ''),
      badge,
      status,
      isDemo: Boolean(raw.isDemo),
      sortOrder,
      createdAt,
    };
  }

  function normalizeConfig(raw) {
    const merged = {
      ...DEFAULT_CONFIG,
      ...(raw && typeof raw === 'object' ? raw : {}),
      social: {
        ...DEFAULT_CONFIG.social,
        ...(raw && typeof raw === 'object' && raw.social && typeof raw.social === 'object' ? raw.social : {}),
      },
    };

    merged.announcementText = String(merged.announcementText ?? DEFAULT_CONFIG.announcementText).trim().slice(0, 140);
    merged.storeName = String(merged.storeName || DEFAULT_CONFIG.storeName).trim().slice(0, 60);
    const rawHandle = String(merged.storeHandle ?? DEFAULT_CONFIG.storeHandle).trim().slice(0, 40);
    merged.storeHandle = rawHandle
      ? rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`
      : '';
    merged.storeAvatar = merged.storeAvatar ? sanitizeImageUrl(merged.storeAvatar) : '';
    merged.storeTagline = String(merged.storeTagline ?? DEFAULT_CONFIG.storeTagline).trim().slice(0, 200);
    merged.heroEyebrow = String(merged.heroEyebrow ?? DEFAULT_CONFIG.heroEyebrow).trim().slice(0, 60);
    merged.heroTitle = String(merged.heroTitle || DEFAULT_CONFIG.heroTitle).trim().slice(0, 140);
    merged.heroSubtitle = String(merged.heroSubtitle ?? DEFAULT_CONFIG.heroSubtitle).trim().slice(0, 260);
    merged.heroButtonText = String(merged.heroButtonText || DEFAULT_CONFIG.heroButtonText).trim().slice(0, 50);
    merged.heroImage = sanitizeImageUrl(merged.heroImage) || DEFAULT_CONFIG.heroImage;
    merged.aboutTitle = String(merged.aboutTitle || DEFAULT_CONFIG.aboutTitle).trim().slice(0, 120);
    merged.aboutText = String(merged.aboutText ?? DEFAULT_CONFIG.aboutText).trim().slice(0, 600);
    merged.defaultCurrency = String(merged.defaultCurrency || 'TND').trim().toUpperCase().slice(0, 8) || 'TND';
    merged.contactEmail = String(merged.contactEmail ?? '').trim().slice(0, 120);

    if (Array.isArray(merged.categories)) {
      const cleaned = [];
      const seen = new Set();
      for (const item of merged.categories) {
        const label = String(item ?? '').trim().slice(0, 60);
        const key = label.toLocaleLowerCase('fr-FR');
        if (label && !seen.has(key)) {
          seen.add(key);
          cleaned.push(label);
        }
      }
      merged.categories = cleaned.length > 0 ? cleaned : [...DEFAULT_CATEGORIES];
    } else {
      merged.categories = [...DEFAULT_CATEGORIES];
    }

    ['instagram', 'tiktok', 'pinterest', 'x'].forEach((network) => {
      const candidate = String(merged.social[network] ?? '').trim();
      merged.social[network] = candidate ? sanitizeHttpUrl(candidate) : '';
    });

    return merged;
  }

  function loadConfig() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (!raw) return normalizeConfig(DEFAULT_CONFIG);
      return normalizeConfig(JSON.parse(raw));
    } catch {
      return normalizeConfig(DEFAULT_CONFIG);
    }
  }

  function saveConfig(config) {
    const clean = normalizeConfig(config);
    global.localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(clean));
    notifyChange('config');
    return clean;
  }

  function resetConfig() {
    global.localStorage.removeItem(STORAGE_KEYS.CONFIG);
    notifyChange('config');
    return normalizeConfig(DEFAULT_CONFIG);
  }

  function loadFavorites() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEYS.FAVORITES);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map((id) => String(id)).filter(Boolean) : [];
    } catch {
      return [];
    }
  }

  function saveFavorites(ids) {
    const clean = Array.from(new Set((Array.isArray(ids) ? ids : []).map(String).filter(Boolean)));
    try {
      global.localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(clean));
      notifyChange('favorites');
    } catch {
      // Ignore storage errors
    }
    return clean;
  }

  function toggleFavorite(productId) {
    const id = String(productId || '').trim();
    if (!id) return loadFavorites();
    const list = loadFavorites();
    const idx = list.indexOf(id);
    if (idx === -1) list.push(id);
    else list.splice(idx, 1);
    return saveFavorites(list);
  }

  function loadProductsSync() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const cfg = loadConfig();
          return parsed
            .map((p) => normalizeProduct(p, cfg.defaultCurrency))
            .filter(Boolean);
        }
      }
    } catch {
      // Ignore storage errors and return null to trigger initial seed
    }
    return null;
  }

  function saveProducts(products) {
    const cfg = loadConfig();
    const clean = (Array.isArray(products) ? products : [])
      .map((p) => normalizeProduct(p, cfg.defaultCurrency))
      .filter(Boolean)
      .map((p, idx) => ({ ...p, sortOrder: idx }));
    global.localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(clean));
    global.localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
    notifyChange('products');
    return clean;
  }

  async function fetchSeedProducts() {
    if (global.location && global.location.protocol !== 'file:') {
      try {
        const response = await fetch('products.json', { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          const list = Array.isArray(data)
            ? data
            : data && Array.isArray(data.products)
              ? data.products
              : null;
          if (list) {
            const cfg = loadConfig();
            const normalized = list
              .map((p) => normalizeProduct(p, cfg.defaultCurrency))
              .filter(Boolean);
            if (normalized.length > 0) {
              return normalized;
            }
          }
        }
      } catch {
        // Fallback below
      }
    }
    return DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  }

  async function loadProducts() {
    const existing = loadProductsSync();
    if (existing !== null) {
      // Auto-upgrade ONLY untouched old 6-item demo catalogs to the richer 18-item catalog
      const onlyOldDemo =
        existing.length > 0 &&
        existing.length <= 6 &&
        existing.every((p) => p.isDemo);
      if (!onlyOldDemo) {
        return existing;
      }
    }

    const seeded = await fetchSeedProducts();
    try {
      saveProducts(seeded);
    } catch {
      // If localStorage is unavailable, still return the seeded data for display
    }
    return seeded;
  }

  async function resetDemoProducts() {
    const seeded = await fetchSeedProducts();
    return saveProducts(seeded);
  }

  function handleImgError(img) {
    if (!img || img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = '1';
    img.src = PLACEHOLDER_IMAGE;
  }

  function getMonogram(name) {
    const words = String(name || 'M')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return (words[0] || 'M').slice(0, 2).toUpperCase();
  }

  function renderSocialIcons(social = {}, className = 'social-links') {
    const definitions = [
      {
        key: 'instagram',
        label: 'Instagram',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
      },
      {
        key: 'tiktok',
        label: 'TikTok',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4v9.5a3.5 3.5 0 1 1-3-3.46V7.5a6.5 6.5 0 1 0 5.5 6.42V8.8a6.8 6.8 0 0 0 4 1.3V7.3a4.2 4.2 0 0 1-4-3.3z"/></svg>',
      },
      {
        key: 'pinterest',
        label: 'Pinterest',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-3.3 17.38c-.05-.75-.1-1.9.02-2.72l.82-3.48s-.2-.41-.2-1.02c0-.96.56-1.67 1.25-1.67.59 0 .87.44.87.97 0 .6-.38 1.48-.58 2.3-.16.7.35 1.26 1.03 1.26 1.24 0 2.2-1.31 2.2-3.2 0-1.67-1.2-2.84-2.92-2.84-1.99 0-3.15 1.49-3.15 3.03 0 .6.23 1.24.52 1.6.06.06.06.12.04.19l-.2.78c-.03.13-.1.16-.23.1-.88-.41-1.43-1.7-1.43-2.73 0-2.22 1.61-4.26 4.66-4.26 2.45 0 4.35 1.75 4.35 4.08 0 2.43-1.53 4.39-3.66 4.39-.71 0-1.38-.37-1.61-.81l-.44 1.67c-.16.61-.59 1.38-.88 1.85A9 9 0 1 0 12 3z"/></svg>',
      },
      {
        key: 'x',
        label: 'X',
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 4h3.6l4.2 5.9L17.3 4h2.2l-6.1 7.1L20 20h-3.6l-4.5-6.3L6.6 20H4.4l6.4-7.5z"/></svg>',
      },
    ];

    const active = definitions.filter((def) => Boolean(sanitizeHttpUrl(social[def.key])));
    if (active.length === 0) return '';

    return `<div class="${className}">${active
      .map(
        (def) =>
          `<a href="${escapeHtml(sanitizeHttpUrl(social[def.key]))}" target="_blank" rel="noopener noreferrer" class="social-icon" aria-label="${def.label}" title="${def.label}">${def.svg}</a>`
      )
      .join('')}</div>`;
  }

  global.BoutiqueStore = {
    STORAGE_KEYS,
    DEFAULT_CATEGORIES,
    BADGE_OPTIONS,
    DEFAULT_CONFIG,
    DEFAULT_PRODUCTS,
    PLACEHOLDER_IMAGE,
    escapeHtml,
    sanitizeHttpUrl,
    sanitizeImageUrl,
    compressImageFile,
    formatBytes,
    getCategoryIconSvg,
    sanitizePrice,
    formatPrice,
    generateId,
    normalizeProduct,
    normalizeConfig,
    loadConfig,
    saveConfig,
    resetConfig,
    loadProducts,
    loadProductsSync,
    saveProducts,
    loadFavorites,
    toggleFavorite,
    notifyChange,
    onExternalChange,
    resetDemoProducts,
    handleImgError,
    getMonogram,
    renderSocialIcons,
  };
})(window);
