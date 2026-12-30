/**
 * app.js — Boutique Link-in-Bio moderne inspirée de Beacons.ai :
 * profil créateur, onglets Boutique / À propos, reel animé des produits,
 * mode Grille / Liste, filtres ordonnés, favoris, partage,
 * VUE DÉDIÉE PAR PRODUIT (#produit/<id>) et synchro temps réel.
 */

(function () {
  'use strict';

  const Store = window.BoutiqueStore;

  const state = {
    config: Store.loadConfig(),
    products: [],
    favorites: Store.loadFavorites(),
    selectedCategory: 'all',
    searchQuery: '',
    sortBy: 'order',
    viewMode: 'grid',
    activeTab: 'shop-view',
    soloProductId: null,
    soloZoomed: false,
    savedScrollY: 0,
  };

  const els = {
    profileAvatar: document.getElementById('profile-avatar'),
    profileName: document.getElementById('profile-name'),
    profileHandle: document.getElementById('profile-handle'),
    profileBio: document.getElementById('profile-bio'),
    profileSocial: document.getElementById('profile-social'),
    metaProductsCount: document.getElementById('meta-products-count'),
    metaCatsCount: document.getElementById('meta-cats-count'),
    headerFavBtn: document.getElementById('header-favorites-btn'),
    headerFavCount: document.getElementById('header-fav-count'),
    mobileFavCount: document.getElementById('mobile-fav-count'),
    shareProfileBtn: document.getElementById('share-profile-btn'),
    bioTabs: document.querySelectorAll('[data-bio-tab]'),
    bioViews: document.querySelectorAll('.bio-view'),
    featuredReelCard: document.getElementById('featured-reel-card'),
    reelTrack: document.getElementById('reel-track'),
    categoriesGrid: document.getElementById('categories-grid'),
    catalogueSearch: document.getElementById('catalogue-search'),
    searchClearBtn: document.getElementById('search-clear-btn'),
    sortSelect: document.getElementById('sort-select'),
    viewToggleBtns: document.querySelectorAll('[data-view-mode]'),
    productsGrid: document.getElementById('products-grid'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyMessage: document.getElementById('empty-message'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    aboutTitle: document.getElementById('about-title'),
    aboutText: document.getElementById('about-text'),
    aboutLinksList: document.getElementById('about-links-list'),
    footerCopyright: document.getElementById('footer-copyright'),
    bottomNavItems: document.querySelectorAll('[data-bottom-nav]'),
    // In-Place Floating Product Popup Modal
    soloView: document.getElementById('product-modal'),
    soloBackBtn: document.getElementById('solo-back-btn'),
    soloFavBtn: document.getElementById('solo-fav-btn'),
    soloShareBtn: document.getElementById('solo-share-btn'),
    soloMediaFrame: document.getElementById('solo-media-frame'),
    soloImg: document.getElementById('solo-img'),
    soloZoomBtn: document.getElementById('solo-zoom-btn'),
    soloCategory: document.getElementById('solo-category'),
    soloBadges: document.getElementById('solo-badges'),
    soloTitle: document.getElementById('solo-title'),
    soloPriceWrap: document.getElementById('solo-price-wrap'),
    soloPrice: document.getElementById('solo-price'),
    soloDescription: document.getElementById('solo-description'),
    soloCta: document.getElementById('solo-cta'),
    soloCtaLabel: document.getElementById('solo-cta-label'),
    soloCopyBtn: document.getElementById('solo-copy-btn'),
    toastContainer: document.getElementById('toast-container'),
  };

  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast ${type !== 'default' ? `toast-${type}` : ''}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.22s ease';
      setTimeout(() => toast.remove(), 240);
    }, 2400);
  }

  function getBadgeClass(badge) {
    switch (badge) {
      case 'Tendance': return 'badge-trend';
      case 'Nouveau': return 'badge-new';
      case 'Coup de cœur': return 'badge-favorite';
      default: return '';
    }
  }

  function getPublishedProducts() {
    return state.products.filter((p) => p.status !== 'draft');
  }

  function isFavorite(id) {
    return state.favorites.includes(String(id));
  }

  function getAllCategories() {
    const base = [...state.config.categories];
    const seen = new Set(base.map((c) => c.toLocaleLowerCase('fr-FR')));
    getPublishedProducts().forEach((product) => {
      const key = product.category.toLocaleLowerCase('fr-FR');
      if (product.category && !seen.has(key)) {
        seen.add(key);
        base.push(product.category);
      }
    });
    return base;
  }

  function updateCounts() {
    const published = getPublishedProducts();
    const validIds = new Set(published.map((p) => String(p.id)));
    const favCount = state.favorites.filter((id) => validIds.has(String(id))).length;
    const activeCats = new Set(published.map((p) => p.category.toLocaleLowerCase('fr-FR'))).size;

    els.metaProductsCount.textContent = String(published.length);
    els.metaCatsCount.textContent = String(activeCats);

    [els.headerFavCount, els.mobileFavCount].forEach((badge) => {
      if (!badge) return;
      badge.textContent = String(favCount);
      badge.hidden = favCount === 0;
    });
  }

  function applyConfig() {
    const cfg = state.config;
    if (!state.soloProductId) {
      document.title = `${cfg.storeName} — Sélection & Boutique`;
    }
    els.profileName.textContent = cfg.storeName;

    if (cfg.storeHandle) {
      els.profileHandle.textContent = cfg.storeHandle;
      els.profileHandle.hidden = false;
    } else {
      els.profileHandle.hidden = true;
    }

    els.profileBio.textContent = cfg.storeTagline || cfg.heroSubtitle || '';

    const safeAvatar = Store.sanitizeImageUrl(cfg.storeAvatar || '');
    if (safeAvatar) {
      els.profileAvatar.innerHTML = `<img src="${Store.escapeHtml(safeAvatar)}" alt="${Store.escapeHtml(cfg.storeName)}" onerror="window.BoutiqueStore.handleImgError(this)" />`;
    } else {
      els.profileAvatar.textContent = Store.getMonogram(cfg.storeName);
    }

    els.profileSocial.innerHTML = Store.renderSocialIcons(cfg.social) || '';
    els.aboutTitle.textContent = cfg.aboutTitle;
    els.aboutText.textContent = cfg.aboutText;
    els.footerCopyright.textContent = `© ${new Date().getFullYear()} ${cfg.storeName}`;

    const links = [];
    if (cfg.contactEmail) {
      links.push(`
        <a href="mailto:${Store.escapeHtml(cfg.contactEmail)}" class="bio-link-row">
          <span>E-mail — ${Store.escapeHtml(cfg.contactEmail)}</span>
          <span>↗</span>
        </a>
      `);
    }
    const labels = {
      instagram: 'Instagram',
      tiktok: 'TikTok',
      pinterest: 'Pinterest',
      x: 'X (Twitter)',
    };
    Object.keys(labels).forEach((key) => {
      const url = Store.sanitizeHttpUrl(cfg.social[key]);
      if (url) {
        links.push(`
          <a href="${Store.escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="bio-link-row">
            <span>${labels[key]}</span>
            <span>↗</span>
          </a>
        `);
      }
    });
    els.aboutLinksList.innerHTML = links.join('');
    els.aboutLinksList.hidden = links.length === 0;
  }

  function renderFeaturedReel() {
    const published = getPublishedProducts();
    if (published.length < 2) {
      els.featuredReelCard.hidden = true;
      return;
    }

    els.featuredReelCard.hidden = false;
    const pool = [...published];
    while (pool.length < 6) {
      pool.push(...published);
    }

    const html = pool
      .map((product) => {
        const safeImg = Store.sanitizeImageUrl(product.image) || Store.PLACEHOLDER_IMAGE;
        const price = Store.formatPrice(
          product.price,
          product.currency || state.config.defaultCurrency
        );
        return `
          <button
            type="button"
            class="reel-chip"
            data-open-product="${Store.escapeHtml(product.id)}"
            aria-label="${Store.escapeHtml(product.name)}"
          >
            <img
              src="${Store.escapeHtml(safeImg)}"
              alt="${Store.escapeHtml(product.name)}"
              onerror="window.BoutiqueStore.handleImgError(this)"
            />
            <div class="reel-chip-info">
              <div class="reel-chip-name">${Store.escapeHtml(product.name)}</div>
              <div class="reel-chip-sub">${Store.escapeHtml(price || product.category)}</div>
            </div>
          </button>
        `;
      })
      .join('');

    els.reelTrack.innerHTML = html + html;
  }

  function renderCategories() {
    const published = getPublishedProducts();
    const categories = getAllCategories();
    const favCount = state.favorites.filter((id) =>
      published.some((p) => String(p.id) === String(id))
    ).length;

    const countByCat = new Map();
    published.forEach((p) => {
      const key = p.category.toLocaleLowerCase('fr-FR');
      countByCat.set(key, (countByCat.get(key) || 0) + 1);
    });

    const items = [
      { key: 'all', label: 'Tous', count: published.length },
      ...(favCount > 0 ? [{ key: '__favorites', label: 'Favoris', count: favCount }] : []),
      ...categories.map((cat) => ({
        key: cat,
        label: cat,
        count: countByCat.get(cat.toLocaleLowerCase('fr-FR')) || 0,
      })),
    ];

    els.categoriesGrid.innerHTML = items
      .map((item) => {
        const isActive =
          item.key === 'all' || item.key === '__favorites'
            ? state.selectedCategory === item.key
            : state.selectedCategory.toLocaleLowerCase('fr-FR') === item.key.toLocaleLowerCase('fr-FR');
        const iconKey = item.key === '__favorites' ? 'lifestyle' : item.key;
        return `
          <button
            type="button"
            class="category-chip ${isActive ? 'active' : ''}"
            data-category="${Store.escapeHtml(item.key)}"
            role="tab"
            aria-selected="${isActive ? 'true' : 'false'}"
          >
            ${Store.getCategoryIconSvg(iconKey)}
            <span>${Store.escapeHtml(item.label)}</span>
            <span class="category-count">${item.count}</span>
          </button>
        `;
      })
      .join('');
  }

  function getFilteredProducts() {
    const query = state.searchQuery.trim().toLocaleLowerCase('fr-FR');
    const selectedCat = state.selectedCategory.toLocaleLowerCase('fr-FR');

    const filtered = getPublishedProducts().filter((product) => {
      if (state.selectedCategory === '__favorites' && !isFavorite(product.id)) return false;
      if (
        state.selectedCategory !== 'all' &&
        state.selectedCategory !== '__favorites' &&
        product.category.toLocaleLowerCase('fr-FR') !== selectedCat
      ) {
        return false;
      }
      if (!query) return true;
      const hay = `${product.name} ${product.description || ''} ${product.category}`.toLocaleLowerCase('fr-FR');
      return hay.includes(query);
    });

    const sorted = [...filtered];
    switch (state.sortBy) {
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
        break;
      case 'price-asc':
        sorted.sort((a, b) => {
          const ap = Store.sanitizePrice(a.price);
          const bp = Store.sanitizePrice(b.price);
          if (ap === null && bp === null) return 0;
          if (ap === null) return 1;
          if (bp === null) return -1;
          return ap - bp;
        });
        break;
      case 'price-desc':
        sorted.sort((a, b) => {
          const ap = Store.sanitizePrice(a.price);
          const bp = Store.sanitizePrice(b.price);
          if (ap === null && bp === null) return 0;
          if (ap === null) return 1;
          if (bp === null) return -1;
          return bp - ap;
        });
        break;
      case 'newest':
        sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        break;
      case 'order':
      default:
        break;
    }
    return sorted;
  }

  function renderProducts() {
    const published = getPublishedProducts();
    const filtered = getFilteredProducts();

    els.productsGrid.classList.toggle('is-list', state.viewMode === 'list');
    els.searchClearBtn.classList.toggle('visible', state.searchQuery.length > 0);

    if (published.length === 0) {
      els.productsGrid.innerHTML = '';
      els.emptyState.hidden = false;
      els.emptyTitle.textContent = 'Catalogue bientôt disponible';
      els.emptyMessage.textContent = 'De nouvelles sélections seront ajoutées prochainement.';
      els.resetFiltersBtn.hidden = true;
      return;
    }

    els.resetFiltersBtn.hidden = false;

    if (filtered.length === 0) {
      els.productsGrid.innerHTML = '';
      els.emptyState.hidden = false;
      els.emptyTitle.textContent =
        state.selectedCategory === '__favorites' ? 'Aucun favori' : 'Aucun produit trouvé';
      els.emptyMessage.textContent =
        state.selectedCategory === '__favorites'
          ? 'Touchez le cœur sur un produit pour le sauvegarder ici.'
          : state.searchQuery
            ? `Aucun résultat pour « ${state.searchQuery} ».`
            : 'Aucun produit dans cette catégorie.';
      return;
    }

    els.emptyState.hidden = true;

    els.productsGrid.innerHTML = filtered
      .map((product) => {
        const safeImg = Store.sanitizeImageUrl(product.image) || Store.PLACEHOLDER_IMAGE;
        const safeUrl = Store.sanitizeHttpUrl(product.url);
        const formattedPrice = Store.formatPrice(
          product.price,
          product.currency || state.config.defaultCurrency
        );
        const fav = isFavorite(product.id);
        const badgeHtml = product.badge
          ? `<span class="badge ${getBadgeClass(product.badge)}">${Store.escapeHtml(product.badge)}</span>`
          : '';
        const descLineHtml = product.description
          ? `<p class="product-desc-list">${Store.escapeHtml(product.description)}</p>`
          : '';
        const priceHtml = formattedPrice
          ? `<span class="product-price">${Store.escapeHtml(formattedPrice)}</span>`
          : '';

        return `
          <article class="product-card" data-product-id="${Store.escapeHtml(product.id)}">
            <div class="product-media" data-open-product="${Store.escapeHtml(product.id)}">
              <img
                src="${Store.escapeHtml(safeImg)}"
                alt="${Store.escapeHtml(product.name)}"
                loading="lazy"
                decoding="async"
                onerror="window.BoutiqueStore.handleImgError(this)"
              />
              <div class="product-media-top">
                <div class="product-badges-stack">${badgeHtml}</div>
                <button
                  type="button"
                  class="fav-btn ${fav ? 'is-fav' : ''}"
                  data-toggle-fav="${Store.escapeHtml(product.id)}"
                  aria-label="${fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}"
                  aria-pressed="${fav ? 'true' : 'false'}"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 20.5s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.9c0 5.5-7.5 10.2-7.5 10.2z"></path>
                  </svg>
                </button>
              </div>
            </div>

            <div class="product-body">
              <div class="product-info-col">
                <span class="product-cat-label">${Store.escapeHtml(product.category)}</span>
                <h3 class="product-title" data-open-product="${Store.escapeHtml(product.id)}">
                  ${Store.escapeHtml(product.name)}
                </h3>
                ${descLineHtml}
              </div>
              <div class="product-card-bottom">
                ${priceHtml}
                <a
                  href="${Store.escapeHtml(safeUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="product-cta"
                  aria-label="Voir ${Store.escapeHtml(product.name)}"
                >
                  <span>Voir</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8"></path>
                  </svg>
                </a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* ======================================================================
     Dedicated Single-Product View (#produit/<id>)
     Each product can be viewed & shared completely ALONE.
     ====================================================================== */

  function setSoloZoom(enabled, originX = 50, originY = 50) {
    state.soloZoomed = Boolean(enabled);
    els.soloMediaFrame.classList.toggle('is-zoomed', state.soloZoomed);
    els.soloZoomBtn.setAttribute('aria-pressed', String(state.soloZoomed));
    if (state.soloZoomed) {
      els.soloImg.style.transformOrigin = `${originX}% ${originY}%`;
      els.soloImg.style.transform = 'scale(1.85)';
    } else {
      els.soloImg.style.transformOrigin = 'center center';
      els.soloImg.style.transform = 'scale(1)';
    }
  }

  function formatHostLabel(safeUrl) {
    try {
      return new URL(safeUrl).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }

  function getSoloShareUrl(productId) {
    const base = window.location.href.split('#')[0];
    return `${base}#produit/${encodeURIComponent(String(productId))}`;
  }

  function renderSoloFavState(productId) {
    const fav = isFavorite(productId);
    els.soloFavBtn.classList.toggle('is-fav', fav);
    els.soloFavBtn.setAttribute('aria-pressed', String(fav));
    els.soloFavBtn.setAttribute('aria-label', fav ? 'Retirer des favoris' : 'Ajouter aux favoris');
  }

  function openSoloProduct(productId) {
    const product = getPublishedProducts().find((p) => String(p.id) === String(productId));
    if (!product) return;

    state.soloProductId = product.id;
    setSoloZoom(false);

    const safeImg = Store.sanitizeImageUrl(product.image) || Store.PLACEHOLDER_IMAGE;
    const safeUrl = Store.sanitizeHttpUrl(product.url);
    const hostLabel = formatHostLabel(safeUrl);
    const formattedPrice = Store.formatPrice(
      product.price,
      product.currency || state.config.defaultCurrency
    );

    els.soloImg.src = safeImg;
    els.soloImg.alt = product.name;
    els.soloImg.onerror = () => Store.handleImgError(els.soloImg);
    els.soloCategory.textContent = product.category;
    els.soloBadges.innerHTML = product.badge
      ? `<span class="badge ${getBadgeClass(product.badge)}">${Store.escapeHtml(product.badge)}</span>`
      : '';
    els.soloTitle.textContent = product.name;

    if (formattedPrice) {
      els.soloPrice.textContent = formattedPrice;
      els.soloPriceWrap.hidden = false;
    } else {
      els.soloPriceWrap.hidden = true;
    }

    if (product.description && product.description.trim()) {
      els.soloDescription.textContent = product.description.trim();
      els.soloDescription.hidden = false;
    } else {
      els.soloDescription.textContent = '';
      els.soloDescription.hidden = true;
    }

    els.soloCta.href = safeUrl;
    els.soloCtaLabel.textContent = hostLabel.includes('aliexpress')
      ? 'Voir sur AliExpress'
      : 'Voir le produit';

    renderSoloFavState(product.id);

    els.soloView.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeSoloProduct() {
    if (!state.soloProductId && !els.soloView.classList.contains('open')) return;
    state.soloProductId = null;
    setSoloZoom(false);
    els.soloView.classList.remove('open');
    document.body.style.overflow = '';
  }

  function syncRouteFromHash() {
    const hash = window.location.hash || '';
    if (hash.startsWith('#produit/')) {
      let decodedId = hash.slice('#produit/'.length);
      try {
        decodedId = decodeURIComponent(decodedId);
      } catch {
        // keep raw
      }
      if (decodedId) openSoloProduct(decodedId);
    }
  }

  function switchBioTab(tabId) {
    state.activeTab = tabId;
    els.bioTabs.forEach((t) => {
      const active = t.dataset.bioTab === tabId;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    els.bioViews.forEach((v) => {
      v.classList.toggle('active', v.id === tabId);
    });
  }

  function setViewMode(mode) {
    state.viewMode = mode === 'list' ? 'list' : 'grid';
    els.viewToggleBtns.forEach((btn) => {
      const active = btn.dataset.viewMode === state.viewMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    renderProducts();
  }

  function setActiveBottomNav(name) {
    els.bottomNavItems.forEach((item) => {
      item.classList.toggle('active', item.dataset.bottomNav === name);
    });
  }

  function handleFavoriteToggle(productId) {
    state.favorites = Store.toggleFavorite(productId);
    const fav = isFavorite(productId);
    updateCounts();
    renderCategories();
    renderProducts();
    if (state.soloProductId && String(state.soloProductId) === String(productId)) {
      renderSoloFavState(productId);
    }
    showToast(fav ? 'Ajouté aux favoris.' : 'Retiré des favoris.');
  }

  function resetFilters() {
    state.selectedCategory = 'all';
    state.searchQuery = '';
    state.sortBy = 'order';
    els.catalogueSearch.value = '';
    els.sortSelect.value = 'order';
    renderCategories();
    renderProducts();
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    state.soloProductId = null;
    setSoloZoom(false);
    document.body.style.overflow = '';
  }

  function refreshFromStorage(scope = 'all') {
    if (scope === 'config' || scope === 'all') {
      state.config = Store.loadConfig();
      applyConfig();
    }
    if (scope === 'products' || scope === 'all') {
      const updated = Store.loadProductsSync();
      if (updated !== null) state.products = updated;
    }
    if (scope === 'favorites' || scope === 'all') {
      state.favorites = Store.loadFavorites();
    }
    updateCounts();
    renderFeaturedReel();
    renderCategories();
    renderProducts();

    if (state.soloProductId) {
      const stillExists = getPublishedProducts().find(
        (p) => String(p.id) === String(state.soloProductId)
      );
      if (stillExists) openSoloProduct(stillExists.id);
      else closeSoloProduct();
    }
  }

  function bindEvents() {
    // Share entire store button
    els.shareProfileBtn.addEventListener('click', async () => {
      const url = window.location.href.split('#')[0];
      if (navigator.share) {
        try {
          await navigator.share({ title: state.config.storeName, text: state.config.storeTagline, url });
          return;
        } catch {
          // fallback below
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        showToast('Lien de la boutique copié.', 'success');
      } catch {
        showToast('Copie impossible.', 'error');
      }
    });

    // Main Beacons tabs
    els.bioTabs.forEach((tab) => {
      tab.addEventListener('click', () => switchBioTab(tab.dataset.bioTab));
    });

    // Categories
    els.categoriesGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      state.selectedCategory = btn.dataset.category;
      renderCategories();
      renderProducts();
      if (state.selectedCategory === '__favorites') setActiveBottomNav('favorites');
      else setActiveBottomNav('shop');
    });

    const showFavorites = () => {
      switchBioTab('shop-view');
      state.selectedCategory = '__favorites';
      renderCategories();
      renderProducts();
      setActiveBottomNav('favorites');
      document.getElementById('categories').scrollIntoView({ behavior: 'smooth' });
    };
    els.headerFavBtn.addEventListener('click', showFavorites);

    // Search & sort
    els.catalogueSearch.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderProducts();
    });
    els.searchClearBtn.addEventListener('click', () => {
      state.searchQuery = '';
      els.catalogueSearch.value = '';
      renderProducts();
      els.catalogueSearch.focus();
    });
    els.sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderProducts();
    });

    // View mode toggle
    els.viewToggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => setViewMode(btn.dataset.viewMode));
    });

    els.resetFiltersBtn.addEventListener('click', resetFilters);

    // Open standalone product view or toggle favorite
    document.addEventListener('click', (e) => {
      const favBtn = e.target.closest('[data-toggle-fav]');
      if (favBtn) {
        e.preventDefault();
        e.stopPropagation();
        handleFavoriteToggle(favBtn.dataset.toggleFav);
        return;
      }
      const openBtn = e.target.closest('[data-open-product]');
      if (openBtn) {
        openSoloProduct(openBtn.dataset.openProduct, true);
      }
    });

    // Standalone Solo Product View controls
    els.soloBackBtn.addEventListener('click', () => closeSoloProduct(true));
    els.soloFavBtn.addEventListener('click', () => {
      if (state.soloProductId) handleFavoriteToggle(state.soloProductId);
    });
    els.soloShareBtn.addEventListener('click', async () => {
      if (!state.soloProductId) return;
      const shareUrl = getSoloShareUrl(state.soloProductId);
      const product = getPublishedProducts().find((p) => String(p.id) === String(state.soloProductId));
      if (navigator.share && product) {
        try {
          await navigator.share({ title: product.name, url: shareUrl });
          return;
        } catch {
          // fallback below
        }
      }
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Lien du produit copié.', 'success');
      } catch {
        showToast('Copie impossible.', 'error');
      }
    });
    els.soloCopyBtn.addEventListener('click', async () => {
      if (!state.soloProductId) return;
      try {
        await navigator.clipboard.writeText(getSoloShareUrl(state.soloProductId));
        showToast('Lien du produit copié.', 'success');
      } catch {
        showToast('Copie impossible.', 'error');
      }
    });

    // Zoom on solo product photo
    els.soloZoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setSoloZoom(!state.soloZoomed);
    });
    els.soloMediaFrame.addEventListener('click', (e) => {
      if (e.target.closest('#solo-zoom-btn')) return;
      const rect = els.soloMediaFrame.getBoundingClientRect();
      const ox = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const oy = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      setSoloZoom(!state.soloZoomed, ox, oy);
    });
    els.soloMediaFrame.addEventListener('mousemove', (e) => {
      if (!state.soloZoomed) return;
      const rect = els.soloMediaFrame.getBoundingClientRect();
      const ox = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const oy = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      els.soloImg.style.transformOrigin = `${ox}% ${oy}%`;
    });

    // Browser back / forward & direct link support
    window.addEventListener('hashchange', syncRouteFromHash);
    window.addEventListener('popstate', syncRouteFromHash);

    // Mobile bottom navigation
    els.bottomNavItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nav = btn.dataset.bottomNav;
        if (nav === 'home') {
          setActiveBottomNav('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (nav === 'shop') {
          switchBioTab('shop-view');
          state.selectedCategory = 'all';
          renderCategories();
          renderProducts();
          setActiveBottomNav('shop');
          document.getElementById('categories').scrollIntoView({ behavior: 'smooth' });
        } else if (nav === 'search') {
          switchBioTab('shop-view');
          setActiveBottomNav('search');
          document.getElementById('categories').scrollIntoView({ behavior: 'smooth' });
          setTimeout(() => els.catalogueSearch.focus(), 220);
        } else if (nav === 'favorites') {
          showFavorites();
        }
      });
    });

    // Modals & Escape
    document.querySelectorAll('[data-open-modal]').forEach((t) => {
      t.addEventListener('click', () => {
        const modal = document.getElementById(t.dataset.openModal);
        if (modal) {
          modal.classList.add('open');
          document.body.style.overflow = 'hidden';
        }
      });
    });
    document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeAllModals));
    document.querySelectorAll('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) closeAllModals();
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (document.querySelector('.modal-backdrop.open')) closeAllModals();
        else if (state.soloProductId) closeSoloProduct(true);
      }
    });

    // Instant live sync across tabs & storage updates
    Store.onExternalChange((scope) => refreshFromStorage(scope));
  }

  async function init() {
    applyConfig();
    state.products = await Store.loadProducts();
    updateCounts();
    renderFeaturedReel();
    renderCategories();
    renderProducts();
    bindEvents();
    syncRouteFromHash();
  }

  init();
})();
