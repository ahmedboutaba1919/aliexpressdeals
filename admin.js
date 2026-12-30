/**
 * admin.js — Interface d'administration : CRUD produits, validation, import/export JSON et personnalisation.
 */

(function () {
  'use strict';

  const Store = window.BoutiqueStore;

  const state = {
    config: Store.loadConfig(),
    workingCategories: [],
    products: [],
    editingId: null,
    searchQuery: '',
    statusFilter: 'all',
  };

  const els = {
    authGate: document.getElementById('auth-gate'),
    authLogo: document.getElementById('auth-logo'),
    authForm: document.getElementById('auth-form'),
    authUsername: document.getElementById('auth-username'),
    authPassword: document.getElementById('auth-password'),
    authTogglePw: document.getElementById('auth-toggle-pw'),
    authSubmitBtn: document.getElementById('auth-submit-btn'),
    authError: document.getElementById('auth-error'),
    adminApp: document.getElementById('admin-app'),
    adminUserPill: document.getElementById('admin-user-pill'),
    logoutBtn: document.getElementById('logout-btn'),
    brandMark: document.getElementById('admin-brand-mark'),
    brandName: document.getElementById('admin-brand-name'),
    statTotal: document.getElementById('stat-total'),
    statPublished: document.getElementById('stat-published'),
    statDraft: document.getElementById('stat-draft'),
    statDemo: document.getElementById('stat-demo'),
    tabs: document.querySelectorAll('.admin-tab'),
    panels: document.querySelectorAll('.admin-panel'),
    exportVercelBtn: document.getElementById('export-vercel-btn'),
    exportBtn: document.getElementById('export-json-btn'),
    importTrigger: document.getElementById('import-json-trigger'),
    importInput: document.getElementById('import-json-input'),
    clearDemosBtn: document.getElementById('clear-demos-btn'),
    restoreDemosBtn: document.getElementById('restore-demos-btn'),
    formTitle: document.getElementById('form-title'),
    editingPill: document.getElementById('editing-pill'),
    productForm: document.getElementById('product-form'),
    prodId: document.getElementById('prod-id'),
    prodName: document.getElementById('prod-name'),
    prodImage: document.getElementById('prod-image'),
    prodImageFile: document.getElementById('prod-image-file'),
    imageDropzone: document.getElementById('image-dropzone'),
    imageModeBtns: document.querySelectorAll('[data-image-mode]'),
    paneImagePc: document.getElementById('pane-image-pc'),
    paneImageUrl: document.getElementById('pane-image-url'),
    clearImageBtn: document.getElementById('clear-image-btn'),
    prodUrl: document.getElementById('prod-url'),
    prodCategory: document.getElementById('prod-category'),
    prodStatus: document.getElementById('prod-status'),
    prodDescription: document.getElementById('prod-description'),
    prodPrice: document.getElementById('prod-price'),
    prodCurrency: document.getElementById('prod-currency'),
    prodBadge: document.getElementById('prod-badge'),
    submitBtn: document.getElementById('submit-product-btn'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    previewThumb: document.getElementById('image-preview-thumb'),
    previewMeta: document.getElementById('image-preview-meta'),
    adminSearch: document.getElementById('admin-search'),
    adminStatusFilter: document.getElementById('admin-status-filter'),
    adminListCount: document.getElementById('admin-list-count'),
    adminProductsList: document.getElementById('admin-products-list'),
    adminEmptyState: document.getElementById('admin-empty-state'),
    settingsForm: document.getElementById('settings-form'),
    cfgAnnouncement: document.getElementById('cfg-announcement'),
    cfgStoreName: document.getElementById('cfg-store-name'),
    cfgStoreHandle: document.getElementById('cfg-store-handle'),
    cfgStoreAvatar: document.getElementById('cfg-store-avatar'),
    cfgAvatarFile: document.getElementById('cfg-avatar-file'),
    cfgAvatarUploadBtn: document.getElementById('cfg-avatar-upload-btn'),
    cfgAvatarClearBtn: document.getElementById('cfg-avatar-clear-btn'),
    cfgAvatarInfo: document.getElementById('cfg-avatar-info'),
    cfgTagline: document.getElementById('cfg-tagline'),
    cfgHeroEyebrow: document.getElementById('cfg-hero-eyebrow'),
    cfgHeroTitle: document.getElementById('cfg-hero-title'),
    cfgHeroSubtitle: document.getElementById('cfg-hero-subtitle'),
    cfgHeroBtn: document.getElementById('cfg-hero-btn'),
    cfgCurrency: document.getElementById('cfg-currency'),
    cfgHeroImage: document.getElementById('cfg-hero-image'),
    cfgHeroImageFile: document.getElementById('cfg-hero-image-file'),
    cfgHeroUploadBtn: document.getElementById('cfg-hero-upload-btn'),
    cfgHeroUploadInfo: document.getElementById('cfg-hero-upload-info'),
    cfgEmail: document.getElementById('cfg-email'),
    cfgInstagram: document.getElementById('cfg-instagram'),
    cfgTiktok: document.getElementById('cfg-tiktok'),
    cfgPinterest: document.getElementById('cfg-pinterest'),
    cfgX: document.getElementById('cfg-x'),
    cfgAboutTitle: document.getElementById('cfg-about-title'),
    cfgAboutText: document.getElementById('cfg-about-text'),
    categoriesManager: document.getElementById('categories-manager'),
    newCategoryInput: document.getElementById('new-category-input'),
    addCategoryBtn: document.getElementById('add-category-btn'),
    resetSettingsBtn: document.getElementById('reset-settings-btn'),
    confirmModal: document.getElementById('confirm-modal'),
    confirmTitle: document.getElementById('confirm-modal-title'),
    confirmBody: document.getElementById('confirm-modal-body'),
    confirmActions: document.getElementById('confirm-modal-actions'),
    confirmCloseBtn: document.getElementById('confirm-close-btn'),
    toastContainer: document.getElementById('toast-container'),
  };

  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast ${type !== 'default' ? `toast-${type}` : ''}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  }

  function closeConfirmModal() {
    els.confirmModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  function openConfirmDialog({ title, bodyHtml, buttons }) {
    els.confirmTitle.textContent = title;
    els.confirmBody.innerHTML = bodyHtml;
    els.confirmActions.innerHTML = '';

    buttons.forEach((btnConfig) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = btnConfig.className || 'btn btn-secondary';
      btn.textContent = btnConfig.label;
      btn.addEventListener('click', () => {
        closeConfirmModal();
        if (typeof btnConfig.onClick === 'function') btnConfig.onClick();
      });
      els.confirmActions.appendChild(btn);
    });

    els.confirmModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function updateHeaderBrand() {
    els.brandMark.textContent = Store.getMonogram(state.config.storeName);
    els.brandName.textContent = state.config.storeName;
    document.title = `Administration — ${state.config.storeName}`;
  }

  function populateCategorySelect(selectedValue = '') {
    const categories = [...state.config.categories];
    if (
      selectedValue &&
      !categories.some((c) => c.toLocaleLowerCase('fr-FR') === selectedValue.toLocaleLowerCase('fr-FR'))
    ) {
      categories.push(selectedValue);
    }

    els.prodCategory.innerHTML = [
      '<option value="">Sélectionner une catégorie</option>',
      ...categories.map(
        (cat) => `<option value="${Store.escapeHtml(cat)}">${Store.escapeHtml(cat)}</option>`
      ),
    ].join('');

    if (selectedValue) {
      els.prodCategory.value = selectedValue;
    }
  }

  function updateStats() {
    const total = state.products.length;
    const published = state.products.filter((p) => p.status !== 'draft').length;
    const draft = state.products.filter((p) => p.status === 'draft').length;
    const demo = state.products.filter((p) => p.isDemo).length;

    els.statTotal.textContent = String(total);
    els.statPublished.textContent = String(published);
    els.statDraft.textContent = String(draft);
    els.statDemo.textContent = String(demo);
    els.clearDemosBtn.hidden = demo === 0;
  }

  function setImageMode(mode) {
    const isPc = mode !== 'url';
    els.imageModeBtns.forEach((btn) => {
      const active = (btn.dataset.imageMode === 'pc') === isPc;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    els.paneImagePc.hidden = !isPc;
    els.paneImageUrl.hidden = isPc;
  }

  function safeSaveProducts(list) {
    try {
      state.products = Store.saveProducts(list);
      return true;
    } catch (err) {
      if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        showToast(
          'Espace local plein (localStorage ~5 Mo). Exportez products.json ou utilisez des URLs d’images pour libérer de la place.',
          'error'
        );
      } else {
        showToast('Erreur lors de la sauvegarde locale.', 'error');
      }
      return false;
    }
  }

  function updateImagePreview(customNote = '') {
    const raw = els.prodImage.value.trim();
    els.clearImageBtn.hidden = !raw;

    if (!raw) {
      els.previewThumb.onerror = null;
      els.previewThumb.onload = null;
      els.previewThumb.src = Store.PLACEHOLDER_IMAGE;
      els.previewMeta.textContent =
        "Choisissez une photo depuis votre PC ou collez une URL pour voir l'aperçu.";
      return;
    }

    const safe = Store.sanitizeImageUrl(raw);
    if (!safe) {
      els.previewThumb.onerror = null;
      els.previewThumb.onload = null;
      els.previewThumb.src = Store.PLACEHOLDER_IMAGE;
      els.previewMeta.textContent =
        'Image invalide. Importez une photo depuis votre PC ou utilisez un lien https:// valide.';
      return;
    }

    els.previewThumb.onerror = () => {
      els.previewThumb.src = Store.PLACEHOLDER_IMAGE;
      els.previewMeta.textContent = "Impossible de charger l'image à cette adresse.";
    };
    els.previewThumb.onload = () => {
      if (customNote) {
        els.previewMeta.textContent = customNote;
      } else if (safe.startsWith('data:image/')) {
        const approxBytes = Math.round((safe.length * 3) / 4);
        els.previewMeta.textContent = `Photo chargée depuis votre PC (${Store.formatBytes(approxBytes)}).`;
      } else {
        els.previewMeta.textContent = 'Aperçu chargé avec succès.';
      }
    };
    els.previewThumb.src = safe;
  }

  async function handleProductFileSelected(file) {
    if (!file) return;
    clearValidationErrors();
    els.previewMeta.textContent = 'Optimisation de la photo en cours...';
    try {
      const result = await Store.compressImageFile(file, { maxDimension: 900, quality: 0.8 });
      els.prodImage.value = result.dataUrl;
      updateImagePreview(
        `Photo prête : ${file.name} (${result.width}×${result.height}px • ${Store.formatBytes(result.approxBytes)})`
      );
      showToast('Photo importée et optimisée.', 'success');
    } catch (err) {
      setFieldError('image', err.message || 'Impossible de charger cette photo.');
      updateImagePreview();
      showToast(err.message || 'Image refusée.', 'error');
    } finally {
      els.prodImageFile.value = '';
    }
  }

  async function handleAvatarFileSelected(file) {
    if (!file) return;
    els.cfgAvatarInfo.textContent = 'Optimisation...';
    try {
      const result = await Store.compressImageFile(file, { maxDimension: 420, quality: 0.84 });
      els.cfgStoreAvatar.value = result.dataUrl;
      els.cfgAvatarInfo.textContent = `${file.name} (${Store.formatBytes(result.approxBytes)})`;
      showToast('Photo de profil importée. Pensez à enregistrer.', 'success');
    } catch (err) {
      els.cfgAvatarInfo.textContent = '';
      showToast(err.message || 'Image refusée.', 'error');
    } finally {
      els.cfgAvatarFile.value = '';
    }
  }

  async function handleHeroFileSelected(file) {
    if (!file) return;
    els.cfgHeroUploadInfo.textContent = 'Optimisation...';
    try {
      const result = await Store.compressImageFile(file, { maxDimension: 1280, quality: 0.82 });
      els.cfgHeroImage.value = result.dataUrl;
      els.cfgHeroUploadInfo.textContent = `${file.name} (${Store.formatBytes(result.approxBytes)})`;
      showToast('Image Hero importée. Pensez à enregistrer les paramètres.', 'success');
    } catch (err) {
      els.cfgHeroUploadInfo.textContent = '';
      showToast(err.message || 'Image Hero refusée.', 'error');
    } finally {
      els.cfgHeroImageFile.value = '';
    }
  }

  function clearValidationErrors() {
    ['name', 'image', 'url', 'category', 'price'].forEach((key) => {
      const errEl = document.getElementById(`err-${key}`);
      const inputEl = document.getElementById(`prod-${key}`);
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.remove('visible');
      }
      if (inputEl) inputEl.classList.remove('is-invalid');
    });
  }

  function setFieldError(key, message) {
    const errEl = document.getElementById(`err-${key}`);
    const inputEl = document.getElementById(`prod-${key}`);
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.add('visible');
    }
    if (inputEl) inputEl.classList.add('is-invalid');
  }

  function resetProductForm() {
    state.editingId = null;
    els.productForm.reset();
    els.prodId.value = '';
    els.prodImage.value = '';
    els.prodImageFile.value = '';
    els.prodStatus.value = 'published';
    els.prodCurrency.value = state.config.defaultCurrency || 'TND';
    populateCategorySelect('');
    setImageMode('pc');
    els.formTitle.textContent = 'Ajouter un produit';
    els.submitBtn.textContent = 'Ajouter au catalogue';
    els.editingPill.hidden = true;
    els.cancelEditBtn.hidden = true;
    clearValidationErrors();
    updateImagePreview();
  }

  function startEditProduct(id) {
    const product = state.products.find((p) => p.id === id);
    if (!product) return;

    state.editingId = product.id;
    els.prodId.value = product.id;
    els.prodName.value = product.name;
    els.prodImage.value = product.image;
    setImageMode(String(product.image || '').startsWith('data:image/') ? 'pc' : 'url');
    els.prodUrl.value = product.url;
    populateCategorySelect(product.category);
    els.prodStatus.value = product.status === 'draft' ? 'draft' : 'published';
    els.prodDescription.value = product.description || '';
    els.prodPrice.value = product.price !== null && product.price !== undefined ? String(product.price) : '';
    els.prodCurrency.value = product.currency || state.config.defaultCurrency || 'TND';
    els.prodBadge.value = product.badge || '';

    els.formTitle.textContent = 'Modifier le produit';
    els.submitBtn.textContent = 'Enregistrer les modifications';
    els.editingPill.hidden = false;
    els.cancelEditBtn.hidden = false;
    clearValidationErrors();
    updateImagePreview();

    els.productForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => els.prodName.focus(), 200);
  }

  function handleProductSubmit(e) {
    e.preventDefault();
    clearValidationErrors();

    const name = els.prodName.value.trim();
    const rawImage = els.prodImage.value.trim();
    const rawUrl = els.prodUrl.value.trim();
    const category = els.prodCategory.value.trim();
    const status = els.prodStatus.value === 'draft' ? 'draft' : 'published';
    const description = els.prodDescription.value.trim();
    const rawPrice = els.prodPrice.value.trim();
    const rawCurrency = els.prodCurrency.value.trim().toUpperCase();
    const badge = els.prodBadge.value;

    let firstInvalid = null;

    if (!name) {
      setFieldError('name', 'Le nom du produit est obligatoire.');
      firstInvalid = firstInvalid || els.prodName;
    }

    const safeImage = Store.sanitizeImageUrl(rawImage);
    if (!rawImage) {
      setFieldError('image', 'Ajoutez une photo depuis votre PC ou collez une URL d’image.');
      firstInvalid = firstInvalid || els.imageDropzone;
    } else if (!safeImage) {
      setFieldError('image', 'Veuillez choisir une image valide (JPG/PNG/WebP) ou une URL https://.');
      firstInvalid = firstInvalid || els.prodImage;
    }

    const safeUrl = Store.sanitizeHttpUrl(rawUrl);
    if (!rawUrl) {
      setFieldError('url', 'Le lien AliExpress ou affilié est obligatoire.');
      firstInvalid = firstInvalid || els.prodUrl;
    } else if (!safeUrl) {
      setFieldError('url', 'Veuillez saisir une URL complète commençant par https:// ou http://.');
      firstInvalid = firstInvalid || els.prodUrl;
    }

    if (!category) {
      setFieldError('category', 'Veuillez choisir une catégorie.');
      firstInvalid = firstInvalid || els.prodCategory;
    }

    let parsedPrice = null;
    if (rawPrice !== '') {
      const candidate = Number(rawPrice.replace(',', '.'));
      if (!Number.isFinite(candidate) || candidate < 0) {
        setFieldError('price', 'Le prix doit être un nombre positif valide.');
        firstInvalid = firstInvalid || els.prodPrice;
      } else {
        parsedPrice = Math.round(candidate * 100) / 100;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      showToast('Veuillez corriger les champs signalés.', 'error');
      return;
    }

    if (state.editingId) {
      const nextList = [...state.products];
      const index = nextList.findIndex((p) => p.id === state.editingId);
      if (index !== -1) {
        const previous = nextList[index];
        nextList[index] = {
          ...previous,
          name,
          image: safeImage,
          url: safeUrl,
          category,
          description,
          price: parsedPrice,
          currency: parsedPrice !== null ? (rawCurrency || state.config.defaultCurrency || 'TND') : rawCurrency,
          badge,
          status,
          isDemo: false,
        };
        if (!safeSaveProducts(nextList)) return;
        showToast('Produit mis à jour avec succès.', 'success');
      }
    } else {
      const created = {
        id: Store.generateId('prod'),
        name,
        image: safeImage,
        url: safeUrl,
        category,
        description,
        price: parsedPrice,
        currency: parsedPrice !== null ? (rawCurrency || state.config.defaultCurrency || 'TND') : '',
        badge,
        status,
        isDemo: false,
        createdAt: new Date().toISOString(),
      };
      if (!safeSaveProducts([created, ...state.products])) return;
      showToast(
        status === 'published'
          ? 'Produit ajouté et publié dans la boutique.'
          : 'Produit enregistré en brouillon.',
        'success'
      );
    }

    resetProductForm();
    updateStats();
    renderProductList();
  }

  function toggleProductStatus(id) {
    const product = state.products.find((p) => p.id === id);
    if (!product) return;
    product.status = product.status === 'draft' ? 'published' : 'draft';
    state.products = Store.saveProducts(state.products);
    updateStats();
    renderProductList();
    showToast(
      product.status === 'published'
        ? `« ${product.name} » est maintenant publié.`
        : `« ${product.name} » est masqué (brouillon).`,
      'success'
    );
  }

  function confirmDeleteProduct(id) {
    const product = state.products.find((p) => p.id === id);
    if (!product) return;

    openConfirmDialog({
      title: 'Supprimer ce produit ?',
      bodyHtml: `<p>Êtes-vous sûr de vouloir supprimer définitivement <strong>${Store.escapeHtml(product.name)}</strong> ? Cette action ne peut pas être annulée.</p>`,
      buttons: [
        { label: 'Annuler', className: 'btn btn-secondary' },
        {
          label: 'Supprimer',
          className: 'btn btn-danger',
          onClick: () => {
            state.products = Store.saveProducts(state.products.filter((p) => p.id !== id));
            if (state.editingId === id) resetProductForm();
            updateStats();
            renderProductList();
            showToast('Produit supprimé.', 'success');
          },
        },
      ],
    });
  }

  function getFilteredAdminProducts() {
    const query = state.searchQuery.trim().toLocaleLowerCase('fr-FR');
    return state.products.filter((product) => {
      if (state.statusFilter === 'published' && product.status === 'draft') return false;
      if (state.statusFilter === 'draft' && product.status !== 'draft') return false;
      if (state.statusFilter === 'demo' && !product.isDemo) return false;
      if (!query) return true;
      const hay = `${product.name} ${product.category} ${product.description || ''}`.toLocaleLowerCase('fr-FR');
      return hay.includes(query);
    });
  }

  function renderProductList() {
    const list = getFilteredAdminProducts();
    els.adminListCount.textContent = `${list.length} ${list.length > 1 ? 'produits' : 'produit'}`;

    if (list.length === 0) {
      els.adminProductsList.innerHTML = '';
      els.adminEmptyState.hidden = false;
      return;
    }

    els.adminEmptyState.hidden = true;
    els.adminProductsList.innerHTML = list
      .map((product) => {
        const isDraft = product.status === 'draft';
        const safeImg = Store.sanitizeImageUrl(product.image) || Store.PLACEHOLDER_IMAGE;
        const safeUrl = Store.sanitizeHttpUrl(product.url);
        const formattedPrice = Store.formatPrice(
          product.price,
          product.currency || state.config.defaultCurrency
        );
        let shortHost = safeUrl;
        try {
          shortHost = new URL(safeUrl).hostname.replace(/^www\./, '');
        } catch {
          // Keep raw string
        }

        return `
          <article class="admin-product-row ${isDraft ? 'is-draft' : ''}" data-id="${Store.escapeHtml(product.id)}">
            <img
              src="${Store.escapeHtml(safeImg)}"
              alt="${Store.escapeHtml(product.name)}"
              class="admin-row-thumb"
              loading="lazy"
              onerror="window.BoutiqueStore.handleImgError(this)"
            />
            <div class="admin-row-info">
              <div class="admin-row-meta">
                <span class="status-pill ${isDraft ? 'draft' : 'published'}">
                  ${isDraft ? 'Brouillon' : 'Publié'}
                </span>
                ${product.isDemo ? '<span class="status-pill demo">Exemple</span>' : ''}
                ${product.badge ? `<span class="admin-row-category">• ${Store.escapeHtml(product.badge)}</span>` : ''}
                <span class="admin-row-category">${Store.escapeHtml(product.category)}</span>
              </div>
              <h3 class="admin-row-title">${Store.escapeHtml(product.name)}</h3>
              <div class="admin-row-sub">
                ${formattedPrice ? `<span class="admin-row-price">${Store.escapeHtml(formattedPrice)}</span>` : '<span>Prix non affiché</span>'}
                <a
                  href="${Store.escapeHtml(safeUrl)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="admin-row-link"
                  title="${Store.escapeHtml(safeUrl)}"
                >
                  ${Store.escapeHtml(shortHost)} ↗
                </a>
              </div>
            </div>
            <div class="admin-row-actions">
              <button
                type="button"
                class="row-btn order-btn"
                data-action="move-up"
                data-id="${Store.escapeHtml(product.id)}"
                title="Monter dans le catalogue"
                aria-label="Monter ${Store.escapeHtml(product.name)}"
                ${state.products.findIndex((p) => p.id === product.id) === 0 ? 'disabled' : ''}
              >↑</button>
              <button
                type="button"
                class="row-btn order-btn"
                data-action="move-down"
                data-id="${Store.escapeHtml(product.id)}"
                title="Descendre dans le catalogue"
                aria-label="Descendre ${Store.escapeHtml(product.name)}"
                ${state.products.findIndex((p) => p.id === product.id) === state.products.length - 1 ? 'disabled' : ''}
              >↓</button>
              <button type="button" class="row-btn" data-action="edit" data-id="${Store.escapeHtml(product.id)}">
                Modifier
              </button>
              <button type="button" class="row-btn" data-action="toggle" data-id="${Store.escapeHtml(product.id)}">
                ${isDraft ? 'Publier' : 'Masquer'}
              </button>
              <button type="button" class="row-btn danger" data-action="delete" data-id="${Store.escapeHtml(product.id)}">
                Supprimer
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function downloadJsonFile(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function exportForVercel() {
    downloadJsonFile('products.json', state.products);
    showToast(
      `products.json téléchargé (${state.products.length} produits). Remplacez le fichier dans votre dossier puis redéployez sur Vercel.`,
      'success'
    );
  }

  function exportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      storeName: state.config.storeName,
      products: state.products,
    };
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`catalogue-produits-${dateSlug}.json`, payload);
    showToast(`Export réussi (${state.products.length} produits).`, 'success');
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        const list = Array.isArray(parsed)
          ? parsed
          : parsed && Array.isArray(parsed.products)
            ? parsed.products
            : null;

        if (!list) {
          showToast('Format JSON non reconnu. Attendu : une liste de produits.', 'error');
          return;
        }

        const normalized = list
          .map((item) => Store.normalizeProduct(item, state.config.defaultCurrency))
          .filter(Boolean);

        if (normalized.length === 0) {
          showToast('Aucun produit valide trouvé dans ce fichier JSON.', 'error');
          return;
        }

        const skipped = list.length - normalized.length;
        const skippedNote =
          skipped > 0
            ? `<p>${skipped} entrée(s) invalide(s) seront ignorées.</p>`
            : '';

        openConfirmDialog({
          title: 'Importer les produits',
          bodyHtml: `<p><strong>${normalized.length} produit(s) valide(s)</strong> détecté(s) dans <code>${Store.escapeHtml(file.name)}</code>.</p>${skippedNote}<p>Souhaitez-vous remplacer le catalogue actuel ou fusionner ces produits ?</p>`,
          buttons: [
            { label: 'Annuler', className: 'btn btn-secondary' },
            {
              label: 'Fusionner',
              className: 'btn btn-secondary',
              onClick: () => {
                const byId = new Map(state.products.map((p) => [p.id, p]));
                normalized.forEach((p) => byId.set(p.id, p));
                if (!safeSaveProducts(Array.from(byId.values()))) return;
                updateStats();
                renderProductList();
                showToast(`${normalized.length} produit(s) fusionné(s).`, 'success');
              },
            },
            {
              label: 'Remplacer',
              className: 'btn btn-primary',
              onClick: () => {
                if (!safeSaveProducts(normalized)) return;
                resetProductForm();
                updateStats();
                renderProductList();
                showToast(`Catalogue remplacé (${normalized.length} produits).`, 'success');
              },
            },
          ],
        });
      } catch {
        showToast('Impossible de lire le fichier JSON. Vérifiez sa syntaxe.', 'error');
      } finally {
        els.importInput.value = '';
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  function populateSettingsForm() {
    const cfg = state.config;
    els.cfgAnnouncement.value = cfg.announcementText || '';
    els.cfgStoreName.value = cfg.storeName;
    els.cfgStoreHandle.value = cfg.storeHandle || '';
    els.cfgStoreAvatar.value = cfg.storeAvatar || '';
    els.cfgAvatarInfo.textContent = String(cfg.storeAvatar || '').startsWith('data:image/')
      ? 'Photo locale importée'
      : '';
    els.cfgTagline.value = cfg.storeTagline;
    els.cfgHeroEyebrow.value = cfg.heroEyebrow;
    els.cfgHeroTitle.value = cfg.heroTitle;
    els.cfgHeroSubtitle.value = cfg.heroSubtitle;
    els.cfgHeroBtn.value = cfg.heroButtonText;
    els.cfgCurrency.value = cfg.defaultCurrency;
    els.cfgHeroImage.value = cfg.heroImage;
    els.cfgHeroUploadInfo.textContent = String(cfg.heroImage || '').startsWith('data:image/')
      ? 'Image locale importée depuis votre PC'
      : '';
    els.cfgEmail.value = cfg.contactEmail;
    els.cfgInstagram.value = cfg.social.instagram || '';
    els.cfgTiktok.value = cfg.social.tiktok || '';
    els.cfgPinterest.value = cfg.social.pinterest || '';
    els.cfgX.value = cfg.social.x || '';
    els.cfgAboutTitle.value = cfg.aboutTitle;
    els.cfgAboutText.value = cfg.aboutText;

    state.workingCategories = [...cfg.categories];
    renderCategoriesManager();
  }

  function renderCategoriesManager() {
    els.categoriesManager.innerHTML = state.workingCategories
      .map(
        (cat, idx) => `
          <span class="category-tag">
            <span>${Store.escapeHtml(cat)}</span>
            <button
              type="button"
              data-remove-cat="${idx}"
              aria-label="Retirer ${Store.escapeHtml(cat)}"
              title="Retirer cette catégorie"
            >×</button>
          </span>
        `
      )
      .join('');
  }

  function handleAddCategory() {
    const value = els.newCategoryInput.value.trim();
    if (!value) return;
    if (
      state.workingCategories.some(
        (c) => c.toLocaleLowerCase('fr-FR') === value.toLocaleLowerCase('fr-FR')
      )
    ) {
      showToast('Cette catégorie existe déjà.', 'error');
      return;
    }
    state.workingCategories.push(value);
    els.newCategoryInput.value = '';
    renderCategoriesManager();
  }

  function handleSettingsSubmit(e) {
    e.preventDefault();

    try {
      const updated = Store.saveConfig({
        announcementText: els.cfgAnnouncement.value,
        storeName: els.cfgStoreName.value,
        storeHandle: els.cfgStoreHandle.value,
        storeAvatar: els.cfgStoreAvatar.value,
        storeTagline: els.cfgTagline.value,
        heroEyebrow: els.cfgHeroEyebrow.value,
        heroTitle: els.cfgHeroTitle.value,
        heroSubtitle: els.cfgHeroSubtitle.value,
        heroButtonText: els.cfgHeroBtn.value,
        defaultCurrency: els.cfgCurrency.value || 'TND',
        heroImage: els.cfgHeroImage.value,
        contactEmail: els.cfgEmail.value,
        aboutTitle: els.cfgAboutTitle.value,
        aboutText: els.cfgAboutText.value,
        categories: state.workingCategories,
        social: {
          instagram: els.cfgInstagram.value,
          tiktok: els.cfgTiktok.value,
          pinterest: els.cfgPinterest.value,
          x: els.cfgX.value,
        },
      });

      state.config = updated;
      updateHeaderBrand();
      populateSettingsForm();
      populateCategorySelect(els.prodCategory.value);
      if (!state.editingId) {
        els.prodCurrency.value = updated.defaultCurrency;
      }
      showToast('Paramètres de la boutique enregistrés.', 'success');
    } catch (err) {
      if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        showToast(
          'Espace local insuffisant pour enregistrer cette image Hero. Essayez une image plus légère ou une URL.',
          'error'
        );
      } else {
        showToast('Impossible d’enregistrer les paramètres.', 'error');
      }
    }
  }

  function bindEvents() {
    // Tabs
    els.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const targetId = tab.dataset.tab;
        els.tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        els.panels.forEach((panel) => {
          panel.classList.toggle('active', panel.id === targetId);
        });
      });
    });

    // Product form
    els.productForm.addEventListener('submit', handleProductSubmit);
    els.cancelEditBtn.addEventListener('click', resetProductForm);
    els.prodImage.addEventListener('input', () => updateImagePreview());

    // Image source switcher (PC vs URL)
    els.imageModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => setImageMode(btn.dataset.imageMode));
    });

    // PC image picker + Drag & Drop
    els.imageDropzone.addEventListener('click', () => els.prodImageFile.click());
    els.imageDropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        els.prodImageFile.click();
      }
    });
    els.prodImageFile.addEventListener('change', (e) => {
      handleProductFileSelected(e.target.files[0]);
    });
    ['dragenter', 'dragover'].forEach((evtName) => {
      els.imageDropzone.addEventListener(evtName, (e) => {
        e.preventDefault();
        els.imageDropzone.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evtName) => {
      els.imageDropzone.addEventListener(evtName, (e) => {
        e.preventDefault();
        els.imageDropzone.classList.remove('dragover');
      });
    });
    els.imageDropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleProductFileSelected(file);
    });
    els.clearImageBtn.addEventListener('click', () => {
      els.prodImage.value = '';
      els.prodImageFile.value = '';
      updateImagePreview();
    });

    // Avatar & Hero image upload from PC
    els.cfgAvatarUploadBtn.addEventListener('click', () => els.cfgAvatarFile.click());
    els.cfgAvatarFile.addEventListener('change', (e) => {
      handleAvatarFileSelected(e.target.files[0]);
    });
    els.cfgAvatarClearBtn.addEventListener('click', () => {
      els.cfgStoreAvatar.value = '';
      els.cfgAvatarInfo.textContent = '';
    });

    els.cfgHeroUploadBtn.addEventListener('click', () => els.cfgHeroImageFile.click());
    els.cfgHeroImageFile.addEventListener('change', (e) => {
      handleHeroFileSelected(e.target.files[0]);
    });

    // Search & filter list
    els.adminSearch.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderProductList();
    });
    els.adminStatusFilter.addEventListener('change', (e) => {
      state.statusFilter = e.target.value;
      renderProductList();
    });

    // Row actions delegation
    els.adminProductsList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'move-up' || action === 'move-down') {
        const idx = state.products.findIndex((p) => p.id === id);
        if (idx === -1) return;
        const swapIdx = action === 'move-up' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= state.products.length) return;
        const nextList = [...state.products];
        const temp = nextList[idx];
        nextList[idx] = nextList[swapIdx];
        nextList[swapIdx] = temp;
        if (safeSaveProducts(nextList)) {
          renderProductList();
          showToast('Ordre mis à jour en direct.', 'success');
        }
        return;
      }
      if (action === 'edit') startEditProduct(id);
      if (action === 'toggle') toggleProductStatus(id);
      if (action === 'delete') confirmDeleteProduct(id);
    });

    // JSON Export / Import / Vercel
    els.exportVercelBtn.addEventListener('click', exportForVercel);
    els.exportBtn.addEventListener('click', exportJson);
    els.importTrigger.addEventListener('click', () => els.importInput.click());
    els.importInput.addEventListener('change', (e) => handleImportFile(e.target.files[0]));

    // Demo controls
    els.clearDemosBtn.addEventListener('click', () => {
      openConfirmDialog({
        title: 'Retirer tous les produits d’exemple ?',
        bodyHtml: '<p>Seuls les articles marqués <strong>Exemple</strong> seront supprimés. Vos propres produits seront conservés.</p>',
        buttons: [
          { label: 'Annuler', className: 'btn btn-secondary' },
          {
            label: 'Retirer les exemples',
            className: 'btn btn-danger',
            onClick: () => {
              state.products = Store.saveProducts(state.products.filter((p) => !p.isDemo));
              if (state.editingId && !state.products.some((p) => p.id === state.editingId)) {
                resetProductForm();
              }
              updateStats();
              renderProductList();
              showToast('Produits de démonstration retirés.', 'success');
            },
          },
        ],
      });
    });

    els.restoreDemosBtn.addEventListener('click', () => {
      openConfirmDialog({
        title: 'Charger les produits de démonstration ?',
        bodyHtml: '<p>Cette action remplace le catalogue actuel par les 6 exemples de démonstration.</p>',
        buttons: [
          { label: 'Annuler', className: 'btn btn-secondary' },
          {
            label: 'Charger les exemples',
            className: 'btn btn-primary',
            onClick: async () => {
              state.products = await Store.resetDemoProducts();
              resetProductForm();
              updateStats();
              renderProductList();
              showToast('Exemples de démonstration chargés.', 'success');
            },
          },
        ],
      });
    });

    // Settings
    els.addCategoryBtn.addEventListener('click', handleAddCategory);
    els.newCategoryInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddCategory();
      }
    });
    els.categoriesManager.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-cat]');
      if (!btn) return;
      if (state.workingCategories.length <= 1) {
        showToast('Conservez au moins une catégorie.', 'error');
        return;
      }
      const index = Number(btn.dataset.removeCat);
      state.workingCategories.splice(index, 1);
      renderCategoriesManager();
    });

    els.settingsForm.addEventListener('submit', handleSettingsSubmit);
    els.resetSettingsBtn.addEventListener('click', () => {
      openConfirmDialog({
        title: "Réinitialiser l'apparence par défaut ?",
        bodyHtml: '<p>Le nom, les textes, l’image Hero, les catégories et les liens sociaux reviendront à leurs valeurs d’origine. Vos produits ne seront pas supprimés.</p>',
        buttons: [
          { label: 'Annuler', className: 'btn btn-secondary' },
          {
            label: 'Réinitialiser',
            className: 'btn btn-danger',
            onClick: () => {
              state.config = Store.resetConfig();
              updateHeaderBrand();
              populateSettingsForm();
              populateCategorySelect(els.prodCategory.value);
              showToast('Apparence réinitialisée.', 'success');
            },
          },
        ],
      });
    });

    // Modal closing
    els.confirmCloseBtn.addEventListener('click', closeConfirmModal);
    els.confirmModal.addEventListener('click', (e) => {
      if (e.target === els.confirmModal) closeConfirmModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeConfirmModal();
    });
  }

  let adminBooted = false;

  function showAuthGate(message = '') {
    els.adminApp.hidden = true;
    els.authGate.hidden = false;
    els.authLogo.textContent = Store.getMonogram(state.config.storeName);
    if (message) {
      els.authError.textContent = message;
      els.authError.hidden = false;
    } else {
      els.authError.hidden = true;
    }
    setTimeout(() => els.authUsername.focus(), 60);
  }

  async function revealAdminApp(username = '') {
    els.authGate.hidden = true;
    els.adminApp.hidden = false;

    if (username) {
      els.adminUserPill.textContent = `@${username.replace(/^@/, '')}`;
      els.adminUserPill.hidden = false;
      els.logoutBtn.hidden = false;
    }

    if (!adminBooted) {
      adminBooted = true;
      updateHeaderBrand();
      populateSettingsForm();
      populateCategorySelect('');
      els.prodCurrency.value = state.config.defaultCurrency || 'TND';
      updateImagePreview();
      state.products = await Store.loadProducts();
      updateStats();
      renderProductList();
      bindEvents();
    }
  }

  function bindAuthEvents() {
    els.authTogglePw.addEventListener('click', () => {
      const showing = els.authPassword.type === 'text';
      els.authPassword.type = showing ? 'password' : 'text';
      els.authTogglePw.textContent = showing ? 'Voir' : 'Masquer';
    });

    els.authForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = els.authUsername.value.trim();
      const password = els.authPassword.value;
      if (!username || !password) {
        els.authError.textContent = 'Veuillez saisir votre pseudo et votre mot de passe.';
        els.authError.hidden = false;
        return;
      }

      els.authSubmitBtn.disabled = true;
      els.authSubmitBtn.textContent = 'Vérification...';
      els.authError.hidden = true;

      try {
        const res = await fetch('/api/auth?action=login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.authenticated) {
          els.authError.textContent = data.error || 'Pseudo ou mot de passe incorrect.';
          els.authError.hidden = false;
          els.authPassword.value = '';
          els.authPassword.focus();
          return;
        }
        els.authPassword.value = '';
        await revealAdminApp(data.username || username);
      } catch {
        els.authError.textContent = 'Impossible de joindre le serveur d’authentification.';
        els.authError.hidden = false;
      } finally {
        els.authSubmitBtn.disabled = false;
        els.authSubmitBtn.textContent = 'Se connecter';
      }
    });

    els.logoutBtn.addEventListener('click', async () => {
      try {
        await fetch('/api/auth?action=logout', {
          method: 'POST',
          credentials: 'same-origin',
        });
      } catch {
        // Ignore network error during logout
      }
      els.adminUserPill.hidden = true;
      els.logoutBtn.hidden = true;
      showAuthGate('');
    });
  }

  async function init() {
    bindAuthEvents();

    // En ouverture directe locale file://, aucun serveur API n'est présent
    if (window.location.protocol === 'file:') {
      await revealAdminApp('');
      return;
    }

    try {
      const res = await fetch('/api/auth', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.authenticated) {
        await revealAdminApp(data.username || '');
        return;
      }
      if (res.status === 503) {
        showAuthGate(
          data.error ||
            'Configurez ADMIN_USERNAME, ADMIN_PASSWORD_HASH et SESSION_SECRET dans les variables d’environnement Vercel.'
        );
        return;
      }
      showAuthGate('');
    } catch {
      showAuthGate(
        'Le serveur d’authentification /api/auth est inaccessible. Déployez le site sur Vercel pour activer la connexion sécurisée.'
      );
    }
  }

  init();
})();
