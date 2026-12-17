(function () {
  const ITEMS = window.__VITRINE_ITEMS__ || [];
  const store = document.getElementById('vs-demo');

  // State for Catalog Multi-Filtering
  const state = {
    cat: 'all',
    collections: new Set(),
    styles: new Set(),
    colors: new Set(),
    search: '',
    sort: 'featured',
    inStockOnly: false,
    onSaleOnly: false,
    cardSelectedColor: new Map(), // itemIdx -> colorIndex
  };

  // DOM References
  const grid = document.getElementById('catalog-grid');
  const resultsCount = document.getElementById('results-count');
  const activeBar = document.getElementById('active-filters-bar');
  const searchInput = document.getElementById('catalog-search');
  const sortSelect = document.getElementById('catalog-sort');
  const stockToggle = document.getElementById('filter-instock');
  const saleToggle = document.getElementById('filter-sale');

  const cartDrawer = document.getElementById('cart-drawer');
  const wishDrawer = document.getElementById('wish-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const cdItems = document.getElementById('cd-items');
  const cdSubtotal = document.getElementById('cd-subtotal');
  const cdDiscountRow = document.getElementById('cd-discount-row');
  const cdDiscountVal = document.getElementById('cd-discount-val');
  const cdTotal = document.getElementById('cd-total');
  const cdShipBar = document.getElementById('cd-ship-bar');
  const cdShipText = document.getElementById('cd-ship-text');
  const cdCheckoutBtn = document.getElementById('cd-checkout');
  const promoInput = document.getElementById('promo-input');
  const promoMsg = document.getElementById('promo-msg');
  const orderNoteInput = document.getElementById('order-note');

  const productModal = document.getElementById('product-modal');
  const checkoutModal = document.getElementById('checkout-modal');
  const guideModal = document.getElementById('guide-modal');

  const fmt = (cents) => '$' + (cents / 100).toFixed(2).replace(/\.00$/, '');

  // ── 3D Room Helpers ──
  function openIn3D(idx, colorName) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!store || !store.open) return;
    store.open(idx);
    if (colorName) {
      setTimeout(() => {
        const btn = store.querySelector(`.vs-vals.is-sw button[data-v="${CSS.escape(colorName)}"]`);
        if (btn) btn.click();
      }, 40);
    }
  }

  // ── Populate Dynamic Filter Options ──
  const allCollections = [...new Set(ITEMS.map((x) => x.meta.collection))];
  const allStyles = [...new Set(ITEMS.flatMap((x) => x.meta.styles))];
  const COLOR_FAMILIES = [
    { name: 'Olive & Sage', hex: '#4f5d42' },
    { name: 'Sand & Camel', hex: '#c09c6e' },
    { name: 'Cream & Stone', hex: '#dfd7c6' },
    { name: 'Navy & Slate', hex: '#2f3f54' },
    { name: 'Terracotta & Clay', hex: '#a4563c' },
    { name: 'Charcoal & Noir', hex: '#28292c' },
    { name: 'Espresso & Cognac', hex: '#6d412a' },
  ];

  function buildFilterPills() {
    const colBox = document.getElementById('filter-collections');
    const styBox = document.getElementById('filter-styles');
    const clrBox = document.getElementById('filter-colors');

    allCollections.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn';
      b.textContent = c;
      b.dataset.collection = c;
      b.addEventListener('click', () => {
        if (state.collections.has(c)) state.collections.delete(c);
        else state.collections.add(c);
        b.classList.toggle('is-active', state.collections.has(c));
        renderCatalog();
      });
      colBox.appendChild(b);
    });

    allStyles.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill-btn';
      b.textContent = s;
      b.dataset.style = s;
      b.addEventListener('click', () => {
        if (state.styles.has(s)) state.styles.delete(s);
        else state.styles.add(s);
        b.classList.toggle('is-active', state.styles.has(s));
        renderCatalog();
      });
      styBox.appendChild(b);
    });

    COLOR_FAMILIES.forEach((cf) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'color-pill';
      b.title = cf.name;
      b.dataset.color = cf.name;
      b.innerHTML = `<span class="cp-dot" style="background:${cf.hex}"></span><span>${cf.name}</span>`;
      b.addEventListener('click', () => {
        if (state.colors.has(cf.name)) state.colors.delete(cf.name);
        else state.colors.add(cf.name);
        b.classList.toggle('is-active', state.colors.has(cf.name));
        renderCatalog();
      });
      clrBox.appendChild(b);
    });
  }

  function renderActiveChips() {
    activeBar.innerHTML = '';
    const chips = [];
    if (state.cat !== 'all') chips.push({ label: `Category: ${state.cat}`, clear: () => setCategory('all') });
    state.collections.forEach((c) => chips.push({
      label: `Collection: ${c}`,
      clear: () => {
        state.collections.delete(c);
        document.querySelector(`[data-collection="${CSS.escape(c)}"]`)?.classList.remove('is-active');
      },
    }));
    state.styles.forEach((s) => chips.push({
      label: `Style: ${s}`,
      clear: () => {
        state.styles.delete(s);
        document.querySelector(`[data-style="${CSS.escape(s)}"]`)?.classList.remove('is-active');
      },
    }));
    state.colors.forEach((cl) => chips.push({
      label: `Palette: ${cl}`,
      clear: () => {
        state.colors.delete(cl);
        document.querySelector(`[data-color="${CSS.escape(cl)}"]`)?.classList.remove('is-active');
      },
    }));
    if (state.inStockOnly) chips.push({ label: 'In Stock Only', clear: () => { state.inStockOnly = false; stockToggle.checked = false; } });
    if (state.onSaleOnly) chips.push({ label: 'Special Offer', clear: () => { state.onSaleOnly = false; saleToggle.checked = false; } });
    if (state.search.trim()) chips.push({ label: `Search: "${state.search.trim()}"`, clear: () => { state.search = ''; searchInput.value = ''; } });

    activeBar.hidden = chips.length === 0;
    chips.forEach((ch) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'active-chip';
      b.innerHTML = `${ch.label} <span aria-hidden="true">×</span>`;
      b.addEventListener('click', () => { ch.clear(); renderCatalog(); });
      activeBar.appendChild(b);
    });
    if (chips.length > 0) {
      const rst = document.createElement('button');
      rst.type = 'button';
      rst.className = 'clear-all-btn';
      rst.textContent = 'Clear all';
      rst.addEventListener('click', resetAllFilters);
      activeBar.appendChild(rst);
    }
  }

  function resetAllFilters() {
    state.cat = 'all';
    state.collections.clear();
    state.styles.clear();
    state.colors.clear();
    state.search = '';
    state.inStockOnly = false;
    state.onSaleOnly = false;
    searchInput.value = '';
    stockToggle.checked = false;
    saleToggle.checked = false;
    document.querySelectorAll('.pill-btn, .color-pill').forEach((el) => el.classList.remove('is-active'));
    setCategory('all');
  }

  function setCategory(cat) {
    state.cat = cat;
    document.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('is-active', b.dataset.filter === cat));
    renderCatalog();
  }

  function getFilteredItems() {
    const q = state.search.trim().toLowerCase();
    let list = ITEMS.map((it, idx) => ({ it, idx })).filter(({ it }) => {
      if (state.cat !== 'all' && it.cat !== state.cat) return false;
      if (state.collections.size > 0 && !state.collections.has(it.meta.collection)) return false;
      if (state.styles.size > 0 && !it.meta.styles.some((s) => state.styles.has(s))) return false;
      if (state.colors.size > 0 && !state.colors.has(it.meta.colorFamily)) return false;
      if (state.inStockOnly && !it.meta.inStock) return false;
      if (state.onSaleOnly && !(it.meta.wasCents > it.meta.priceCents)) return false;
      if (q) {
        const hay = `${it.title} ${it.kind} ${it.meta.collection} ${it.meta.styles.join(' ')} ${it.meta.material} ${it.meta.description} ${it.meta.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') list.sort((a, b) => a.it.meta.priceCents - b.it.meta.priceCents);
    else if (state.sort === 'price-desc') list.sort((a, b) => b.it.meta.priceCents - a.it.meta.priceCents);
    else if (state.sort === 'rating') list.sort((a, b) => b.it.meta.rating - a.it.meta.rating || b.it.meta.reviews - a.it.meta.reviews);

    return list;
  }

  function renderCatalog() {
    renderActiveChips();
    const list = getFilteredItems();
    resultsCount.textContent = `Showing ${list.length} of ${ITEMS.length} pieces`;
    grid.innerHTML = '';

    if (!list.length) {
      grid.innerHTML = `
        <div class="catalog-empty">
          <p>No pieces match your current filter combination.</p>
          <button type="button" class="btn-3d" id="empty-reset-btn">Reset all filters</button>
        </div>
      `;
      document.getElementById('empty-reset-btn').addEventListener('click', resetAllFilters);
      return;
    }

    const wished = new Set(window.__VITRINE_WISH__.get());

    list.forEach(({ it, idx }) => {
      const m = it.meta;
      const p = it.product;
      const ci = state.cardSelectedColor.get(idx) || 0;
      const colorSw = p.swatches && p.swatches[0] && p.swatches[0].some(Boolean) ? p.swatches[0] : null;
      const colorNames = colorSw ? p.values[0] : null;
      const activeImg = colorSw && p.images[ci] ? p.images[ci].src : it.image;
      const isWished = wished.has(idx);

      const card = document.createElement('article');
      card.className = 'p-card';
      card.id = `product-${p.id}`;
      card.innerHTML = `
        <div class="p-card-img">
          <span class="p-card-cat">${it.cat}</span>
          ${m.badge ? `<span class="p-card-badge">${m.badge}</span>` : ''}
          <button type="button" class="p-card-wish ${isWished ? 'is-saved' : ''}" aria-label="Save ${it.title}">${isWished ? '♥' : '♡'}</button>
          <img src="${activeImg}" alt="${it.title}" loading="lazy">
        </div>
        <div class="p-card-topmeta">
          <span class="p-card-col">${m.collection}</span>
          <span class="p-card-rating">★ ${m.rating.toFixed(1)} <em>(${m.reviews})</em></span>
        </div>
        <div class="p-card-meta">
          <h3>${it.title}</h3>
          <span class="p-card-prices">
            ${m.wasCents > m.priceCents ? `<s>${fmt(m.wasCents)}</s>` : ''}
            <strong>${p.price}</strong>
          </span>
        </div>
        <p class="p-card-sub">${m.styles.join(' · ')} — ${it.kind}</p>
        ${colorSw ? `<div class="p-card-swatches">${colorSw.map((sw, k) => `<button type="button" class="pc-sw ${k === ci ? 'is-on' : ''}" data-ci="${k}" title="${colorNames[k]}" aria-label="${colorNames[k]}" style="background:${sw.color}"></button>`).join('')}</div>` : '<div class="p-card-swatches-spacer"></div>'}
        <div class="p-card-actions">
          <button type="button" class="btn-3d" data-act="3d">Inspect in 3D</button>
          <button type="button" class="btn-detail" data-act="detail">Details</button>
          <button type="button" class="btn-quick" data-act="add">Quick Add</button>
        </div>
      `;

      // Wishlist toggle
      card.querySelector('.p-card-wish').addEventListener('click', (e) => {
        e.stopPropagation();
        const saved = window.__VITRINE_WISH__.toggle(idx);
        const nowOn = saved.includes(idx);
        e.currentTarget.classList.toggle('is-saved', nowOn);
        e.currentTarget.textContent = nowOn ? '♥' : '♡';
        refreshWishUI();
      });

      // Swatch preview on card
      card.querySelectorAll('.pc-sw').forEach((swBtn) => {
        swBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const k = Number(swBtn.dataset.ci);
          state.cardSelectedColor.set(idx, k);
          card.querySelectorAll('.pc-sw').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.ci) === k));
          const im = card.querySelector('.p-card-img img');
          if (p.images[k]) im.src = p.images[k].src;
        });
      });

      // Open detail modal when clicking image or Details button
      card.querySelector('.p-card-img').addEventListener('click', () => openProductModal(idx));
      card.querySelector('[data-act="detail"]').addEventListener('click', () => openProductModal(idx));

      // Open in 3D room
      card.querySelector('[data-act="3d"]').addEventListener('click', () => {
        const selColor = colorNames ? colorNames[state.cardSelectedColor.get(idx) || 0] : null;
        openIn3D(idx, selColor);
      });

      // Quick add selected colorway's first available variant
      card.querySelector('[data-act="add"]').addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        const selColor = colorNames ? colorNames[state.cardSelectedColor.get(idx) || 0] : null;
        const v = p.variants.find((x) => x.available && (!selColor || x.options[0] === selColor)) || p.variants.find((x) => x.available) || p.variants[0];
        await fetch('/cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: [{ id: v.id, quantity: 1 }] }),
        });
        refreshCartUI();
        btn.textContent = 'Added ✓';
        setTimeout(() => { btn.textContent = 'Quick Add'; }, 1200);
      });

      grid.appendChild(card);
    });
  }

  // ── Full Product Detail Modal ──
  let modalIdx = -1;
  let modalChosen = [];
  let modalQty = 1;

  function openProductModal(idx) {
    modalIdx = idx;
    const it = ITEMS[idx];
    const p = it.product;
    const m = it.meta;
    modalQty = 1;

    const firstColorIdx = state.cardSelectedColor.get(idx) || 0;
    const defVariant = (p.swatches[0]?.some(Boolean) && p.variants.find((v) => v.available && v.options[0] === p.values[0][firstColorIdx]))
      || p.variants.find((v) => v.id === p.selected)
      || p.variants[0];
    modalChosen = defVariant.options.slice();

    document.getElementById('pm-sku').textContent = `${m.collection} · ${m.sku}`;
    document.getElementById('pm-badge').textContent = m.badge || it.cat.toUpperCase();
    document.getElementById('pm-title').textContent = it.title;
    document.getElementById('pm-rating').textContent = `★ ${m.rating.toFixed(1)} (${m.reviews} reviews)`;
    document.getElementById('pm-desc').textContent = m.description;
    document.getElementById('pm-styles').innerHTML = m.styles.map((s) => `<span class="pm-tag">${s}</span>`).join('');
    document.getElementById('pm-material').textContent = m.material;
    document.getElementById('pm-fit').textContent = m.fit;
    document.getElementById('pm-origin').textContent = m.origin;
    document.getElementById('pm-care').textContent = m.care;
    document.getElementById('pm-qty-val').textContent = '1';

    // Gallery thumbnails
    const gal = document.getElementById('pm-thumbs');
    gal.innerHTML = '';
    p.images.forEach((im, k) => {
      const tb = document.createElement('button');
      tb.type = 'button';
      tb.className = 'pm-thumb';
      tb.dataset.imgId = im.id;
      tb.innerHTML = `<img src="${im.thumb}" alt="${im.alt}">`;
      tb.addEventListener('click', () => {
        document.getElementById('pm-main-img').src = im.src;
        gal.querySelectorAll('.pm-thumb').forEach((x) => x.classList.toggle('is-on', x === tb));
      });
      gal.appendChild(tb);
    });

    // Options
    const optsBox = document.getElementById('pm-opts');
    optsBox.innerHTML = '';
    if (!p.single) {
      p.options.forEach((optName, k) => {
        const sw = p.swatches[k] || [];
        const isColor = sw.some(Boolean);
        const wrap = document.createElement('div');
        wrap.className = 'pm-opt';
        wrap.innerHTML = `<div class="pm-opt-head"><span>${optName}</span><strong data-opt-val="${k}">${modalChosen[k]}</strong></div>`;
        const row = document.createElement('div');
        row.className = isColor ? 'pm-sw-row' : 'pm-sz-row';
        p.values[k].forEach((val, n) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.dataset.k = k;
          b.dataset.v = val;
          if (isColor) {
            b.className = 'pm-sw-btn';
            b.style.background = sw[n].color;
            b.title = val;
            b.setAttribute('aria-label', val);
          } else {
            b.className = 'pm-sz-btn';
            b.textContent = val;
          }
          b.addEventListener('click', () => {
            modalChosen[k] = val;
            syncModalVariant();
          });
          row.appendChild(b);
        });
        wrap.appendChild(row);
        optsBox.appendChild(wrap);
      });
    }

    syncModalWishlist();
    syncModalVariant();
    productModal.classList.add('is-open');
    productModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function syncModalVariant() {
    const it = ITEMS[modalIdx];
    const p = it.product;
    const v = p.variants.find((x) => x.options.every((o, n) => o === modalChosen[n]));
    document.querySelectorAll('#pm-opts [data-opt-val]').forEach((el) => {
      el.textContent = modalChosen[Number(el.dataset.optVal)] || '';
    });
    document.querySelectorAll('#pm-opts button').forEach((b) => {
      const k = Number(b.dataset.k);
      const val = b.dataset.v;
      b.classList.toggle('is-on', modalChosen[k] === val);
      const avail = p.variants.some((x) => x.available && x.options[k] === val && x.options.every((o, n) => n === k || o === modalChosen[n]));
      b.classList.toggle('is-out', !avail);
    });

    const imgObj = v && p.images.find((m) => m.id === v.img) || p.images[0];
    if (imgObj) {
      document.getElementById('pm-main-img').src = imgObj.src;
      document.querySelectorAll('#pm-thumbs .pm-thumb').forEach((t) => t.classList.toggle('is-on', Number(t.dataset.imgId) === imgObj.id));
    }

    document.getElementById('pm-price').textContent = v ? v.price : p.price;
    const wasEl = document.getElementById('pm-was');
    wasEl.textContent = v && v.was ? v.was : '';
    wasEl.hidden = !(v && v.was);

    const addBtn = document.getElementById('pm-add');
    addBtn.disabled = !v || !v.available;
    addBtn.textContent = !v ? 'Unavailable' : v.available ? `Add to Bag — ${v.price}` : 'Sold Out';
  }

  function syncModalWishlist() {
    const btn = document.getElementById('pm-wish');
    const saved = window.__VITRINE_WISH__.has(modalIdx);
    btn.classList.toggle('is-saved', saved);
    btn.textContent = saved ? '♥ Saved in Wishlist' : '♡ Save to Wishlist';
  }

  function closeProductModal() {
    productModal.classList.remove('is-open');
    productModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.getElementById('pm-close').addEventListener('click', closeProductModal);
  productModal.addEventListener('click', (e) => { if (e.target === productModal) closeProductModal(); });
  document.getElementById('pm-qty-minus').addEventListener('click', () => {
    modalQty = Math.max(1, modalQty - 1);
    document.getElementById('pm-qty-val').textContent = String(modalQty);
  });
  document.getElementById('pm-qty-plus').addEventListener('click', () => {
    modalQty = Math.min(8, modalQty + 1);
    document.getElementById('pm-qty-val').textContent = String(modalQty);
  });
  document.getElementById('pm-wish').addEventListener('click', () => {
    window.__VITRINE_WISH__.toggle(modalIdx);
    syncModalWishlist();
    refreshWishUI();
    renderCatalog();
  });
  document.getElementById('pm-3d').addEventListener('click', () => {
    const it = ITEMS[modalIdx];
    const col = it.product.swatches[0]?.some(Boolean) ? modalChosen[0] : null;
    closeProductModal();
    openIn3D(modalIdx, col);
  });
  document.getElementById('pm-add').addEventListener('click', async () => {
    const it = ITEMS[modalIdx];
    const v = it.product.variants.find((x) => x.options.every((o, n) => o === modalChosen[n]));
    if (!v || !v.available) return;
    await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ id: v.id, quantity: modalQty }] }),
    });
    closeProductModal();
    openCartDrawer();
  });

  // ── Drawers (Cart & Wishlist) ──
  function closeDrawers() {
    cartDrawer.classList.remove('is-open');
    wishDrawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
  }
  function openCartDrawer() {
    closeDrawers();
    refreshCartUI();
    cartDrawer.classList.add('is-open');
    backdrop.classList.add('is-open');
  }
  function openWishDrawer() {
    closeDrawers();
    refreshWishUI();
    wishDrawer.classList.add('is-open');
    backdrop.classList.add('is-open');
  }

  document.getElementById('cart-icon-bubble').addEventListener('click', openCartDrawer);
  document.getElementById('cd-close').addEventListener('click', closeDrawers);
  document.getElementById('wish-header-btn').addEventListener('click', openWishDrawer);
  document.getElementById('wd-close').addEventListener('click', closeDrawers);
  backdrop.addEventListener('click', closeDrawers);

  store.querySelector('[data-p-view]').addEventListener('click', (e) => {
    e.preventDefault();
    openCartDrawer();
  });
  store.querySelector('[data-p-link]').addEventListener('click', (e) => {
    e.preventDefault();
    if (store.st && store.st.open >= 0) {
      const idx = store.st.open;
      openProductModal(idx);
    }
  });

  function refreshCartUI() {
    const cart = window.__VITRINE_CART__.get();
    const badge = document.querySelector('[data-cart-count]');
    if (badge) {
      badge.textContent = cart.item_count;
      badge.parentElement.hidden = cart.item_count === 0;
    }

    // Free Shipping Bar ($250 threshold)
    const FREE_SHIP = 25000;
    const pct = Math.min(100, Math.round((cart.subtotal_cents / FREE_SHIP) * 100));
    cdShipBar.style.width = `${pct}%`;
    if (cart.subtotal_cents >= FREE_SHIP) {
      cdShipText.textContent = 'Complimentary Express Shipping unlocked ✓';
    } else if (cart.subtotal_cents === 0) {
      cdShipText.textContent = 'Complimentary Express Shipping on orders over $250';
    } else {
      cdShipText.textContent = `Add ${fmt(FREE_SHIP - cart.subtotal_cents)} more for Complimentary Express Shipping`;
    }

    cdSubtotal.textContent = fmt(cart.subtotal_cents);
    if (cart.discount_cents > 0) {
      cdDiscountRow.hidden = false;
      cdDiscountVal.textContent = `−${fmt(cart.discount_cents)} (${cart.promo})`;
    } else {
      cdDiscountRow.hidden = true;
    }
    cdTotal.textContent = fmt(cart.total_price);
    cdCheckoutBtn.disabled = cart.items.length === 0;

    if (promoInput && document.activeElement !== promoInput) promoInput.value = cart.promo || '';
    if (orderNoteInput && document.activeElement !== orderNoteInput) orderNoteInput.value = cart.note || '';

    cdItems.innerHTML = '';
    if (!cart.items.length) {
      cdItems.innerHTML = '<p class="cd-empty">Your bag is empty.<br>Explore the 3D room or filter the collection below.</p>';
      return;
    }

    cart.items.forEach((it, idx) => {
      const row = document.createElement('div');
      row.className = 'cd-item';
      row.innerHTML = `
        <div class="cd-thumb"><img src="${it.image}" alt="${it.title}"></div>
        <div class="cd-info">
          <div class="cd-title-row">
            <span class="cd-title">${it.title}</span>
            <button type="button" class="cd-rm" aria-label="Remove ${it.title}">Remove</button>
          </div>
          ${it.variant_title ? `<div class="cd-var">${it.variant_title}</div>` : ''}
          <div class="cd-row">
            <div class="cd-qty">
              <button type="button" data-d="-1" aria-label="Decrease">−</button>
              <span>${it.quantity}</span>
              <button type="button" data-d="1" aria-label="Increase">+</button>
            </div>
            <strong>${fmt(it.price_cents * it.quantity)}</strong>
          </div>
        </div>
      `;
      row.querySelector('.cd-rm').addEventListener('click', () => {
        window.__VITRINE_CART__.remove(idx);
        refreshCartUI();
      });
      row.querySelectorAll('[data-d]').forEach((b) => {
        b.addEventListener('click', () => {
          window.__VITRINE_CART__.updateQty(idx, Number(b.dataset.d));
          refreshCartUI();
        });
      });
      cdItems.appendChild(row);
    });
  }

  document.getElementById('promo-apply').addEventListener('click', () => {
    const res = window.__VITRINE_CART__.applyPromo(promoInput.value);
    if (!res.ok) {
      promoMsg.textContent = 'Invalid code. Try VITRINE10 or ATELIER15.';
      promoMsg.className = 'promo-msg is-err';
    } else if (res.cart.promo) {
      promoMsg.textContent = `Code ${res.cart.promo} applied!`;
      promoMsg.className = 'promo-msg is-ok';
    } else {
      promoMsg.textContent = '';
    }
    refreshCartUI();
  });

  orderNoteInput.addEventListener('input', () => {
    window.__VITRINE_CART__.setNote(orderNoteInput.value);
  });

  function refreshWishUI() {
    const arr = window.__VITRINE_WISH__.get();
    const badge = document.getElementById('wish-count');
    badge.textContent = arr.length;
    badge.hidden = arr.length === 0;

    const listBox = document.getElementById('wd-items');
    listBox.innerHTML = '';
    if (!arr.length) {
      listBox.innerHTML = '<p class="cd-empty">No saved pieces yet.<br>Tap ♡ on any piece to shortlist it here.</p>';
      return;
    }
    arr.forEach((idx) => {
      const it = ITEMS[idx];
      if (!it) return;
      const row = document.createElement('div');
      row.className = 'cd-item';
      row.innerHTML = `
        <div class="cd-thumb"><img src="${it.image}" alt="${it.title}"></div>
        <div class="cd-info">
          <div class="cd-title-row">
            <span class="cd-title">${it.title}</span>
            <button type="button" class="cd-rm">Remove</button>
          </div>
          <div class="cd-var">${it.meta.collection} · ${it.product.price}</div>
          <div class="cd-row">
            <button type="button" class="btn-3d" style="height:30px;padding:0 12px;font-size:11px;">View in 3D</button>
            <button type="button" class="btn-quick" style="height:30px;padding:0 12px;font-size:11px;">Details</button>
          </div>
        </div>
      `;
      row.querySelector('.cd-rm').addEventListener('click', () => {
        window.__VITRINE_WISH__.toggle(idx);
        refreshWishUI();
        renderCatalog();
      });
      row.querySelector('.btn-3d').addEventListener('click', () => {
        closeDrawers();
        openIn3D(idx);
      });
      row.querySelector('.btn-quick').addEventListener('click', () => {
        closeDrawers();
        openProductModal(idx);
      });
      listBox.appendChild(row);
    });
  }

  // ── 2-Step Checkout Modal Workflow ──
  cdCheckoutBtn.addEventListener('click', () => {
    const cart = window.__VITRINE_CART__.get();
    if (!cart.items.length) return;
    closeDrawers();
    document.getElementById('co-form-view').hidden = false;
    document.getElementById('co-success-view').hidden = true;
    document.getElementById('co-summary-items').innerHTML = cart.items.map((x) =>
      `<div class="co-line"><span>${x.quantity}× ${x.title}${x.variant_title ? ` (${x.variant_title})` : ''}</span><strong>${fmt(x.price_cents * x.quantity)}</strong></div>`
    ).join('');
    document.getElementById('co-total').textContent = fmt(cart.total_price);
    checkoutModal.classList.add('is-open');
    checkoutModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });

  function closeCheckoutModal() {
    checkoutModal.classList.remove('is-open');
    checkoutModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.getElementById('co-close').addEventListener('click', closeCheckoutModal);
  checkoutModal.addEventListener('click', (e) => { if (e.target === checkoutModal) closeCheckoutModal(); });

  document.getElementById('co-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const cart = window.__VITRINE_CART__.get();
    const orderNum = 'VT-2026-' + Math.floor(1000 + Math.random() * 9000);
    const name = document.getElementById('co-name').value || 'Guest';
    document.getElementById('co-order-id').textContent = orderNum;
    document.getElementById('co-order-meta').textContent = `Confirmation prepared for ${name} · ${cart.item_count} piece(s) · Total ${fmt(cart.total_price)}`;
    window.__VITRINE_CART__.clear();
    refreshCartUI();
    document.getElementById('co-form-view').hidden = true;
    document.getElementById('co-success-view').hidden = false;
  });

  document.getElementById('co-done-btn').addEventListener('click', closeCheckoutModal);

  // ── Room Controls Guide Modal & Lookbook Jump ──
  document.getElementById('open-guide-btn').addEventListener('click', () => {
    guideModal.classList.add('is-open');
    guideModal.setAttribute('aria-hidden', 'false');
  });
  document.getElementById('guide-close').addEventListener('click', () => {
    guideModal.classList.remove('is-open');
    guideModal.setAttribute('aria-hidden', 'true');
  });
  guideModal.addEventListener('click', (e) => {
    if (e.target === guideModal) {
      guideModal.classList.remove('is-open');
      guideModal.setAttribute('aria-hidden', 'true');
    }
  });

  document.querySelectorAll('[data-look-idx]').forEach((card) => {
    card.addEventListener('click', () => {
      openIn3D(Number(card.dataset.lookIdx), card.dataset.lookColor || null);
    });
  });

  // Wire Filter Controls
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => setCategory(btn.dataset.filter));
  });
  searchInput.addEventListener('input', () => { state.search = searchInput.value; renderCatalog(); });
  sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; renderCatalog(); });
  stockToggle.addEventListener('change', () => { state.inStockOnly = stockToggle.checked; renderCatalog(); });
  saleToggle.addEventListener('change', () => { state.onSaleOnly = saleToggle.checked; renderCatalog(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawers();
      closeProductModal();
      closeCheckoutModal();
      guideModal.classList.remove('is-open');
    }
  });

  document.addEventListener('vs:cart-added', refreshCartUI);

  // Init
  buildFilterPills();
  renderCatalog();
  refreshCartUI();
  refreshWishUI();
})();
