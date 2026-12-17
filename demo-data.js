(() => {
  let nextPid = 1001;
  let nextVid = 5001;
  let nextImgId = 9001;

  const fmt = (cents) => {
    const val = (cents / 100).toFixed(2).replace(/\.00$/, '');
    return '$' + val;
  };

  function makeClothing({ title, kind, collection, styles, colorFamily, material, fit, origin, care, badge = '', rating = 4.8, reviews = 18, description, priceCents, wasCents = 0, colors, sizes = ['S', 'M', 'L', 'XL'], outMap = {}, plans = [] }) {
    const pid = nextPid++;
    const sku = `VT-26-${String(pid - 1000).padStart(3, '0')}`;
    const images = colors.map((c) => ({
      id: nextImgId++,
      src: './assets/products/' + c.img,
      thumb: './assets/products/' + c.img,
      alt: `${title} — ${c.name}`,
    }));
    const variants = [];
    for (let ci = 0; ci < colors.length; ci++) {
      const c = colors[ci];
      for (const sz of sizes) {
        const key = `${c.name}:${sz}`;
        variants.push({
          id: nextVid++,
          options: [c.name, sz],
          available: !outMap[key],
          price: fmt(priceCents),
          was: wasCents > priceCents ? fmt(wasCents) : '',
          min: 1,
          step: 1,
          max: 10,
          img: images[ci].id,
          cut: './assets/products/' + c.img,
          cpx: c.px,
        });
      }
    }
    const firstAvail = variants.find((v) => v.available) || variants[0];
    return {
      block: null,
      cat: 'clothing',
      title,
      kind,
      swap: true,
      image: './assets/products/' + colors[0].img,
      thumb: './assets/products/' + colors[0].img,
      px: colors[0].px,
      meta: {
        collection,
        styles,
        colorFamily,
        material,
        fit,
        origin,
        care,
        badge,
        rating,
        reviews,
        sku,
        description,
        priceCents,
        wasCents,
        inStock: variants.some((v) => v.available),
      },
      product: {
        id: pid,
        url: `#product-${pid}`,
        price: fmt(priceCents),
        options: ['Color', 'Size'],
        values: [colors.map((c) => c.name), sizes],
        swatches: [colors.map((c) => ({ color: c.hex })), sizes.map(() => null)],
        images,
        single: false,
        plans,
        needsPlan: false,
        selected: firstAvail.id,
        variants,
      },
    };
  }

  function makeAccessory({ cat, title, kind, collection, styles, colorFamily, material, fit, origin, care, badge = '', rating = 4.8, reviews = 14, description, priceCents, wasCents = 0, img, px, sizes = ['One Size'], extraImgs = [], colors = null }) {
    const pid = nextPid++;
    const sku = `VT-26-${String(pid - 1000).padStart(3, '0')}`;
    const mainId = nextImgId++;
    const images = [
      { id: mainId, src: './assets/products/' + img, thumb: './assets/products/' + img, alt: title },
      ...(colors ? colors.slice(1).map((c) => ({ id: nextImgId++, src: './assets/products/' + c.img, thumb: './assets/products/' + c.img, alt: `${title} — ${c.name}` })) : []),
      ...extraImgs.map((e) => ({ id: nextImgId++, src: e, thumb: e, alt: title })),
    ];

    const hasColors = Boolean(colors && colors.length > 1);
    const hasSizes = sizes.length > 1;
    let options = ['Title'];
    let values = [sizes];
    let swatches = [[]];
    const variants = [];

    if (hasColors && hasSizes) {
      options = ['Color', 'Size'];
      values = [colors.map((c) => c.name), sizes];
      swatches = [colors.map((c) => ({ color: c.hex })), sizes.map(() => null)];
      colors.forEach((c, ci) => {
        sizes.forEach((sz, si) => {
          variants.push({
            id: nextVid++,
            options: [c.name, sz],
            available: !(ci === colors.length - 1 && si === sizes.length - 1),
            price: fmt(priceCents),
            was: wasCents > priceCents ? fmt(wasCents) : '',
            min: 1,
            step: 1,
            max: 8,
            img: images[ci].id,
            cut: './assets/products/' + c.img,
            cpx: c.px || px,
          });
        });
      });
    } else if (hasColors) {
      options = ['Color'];
      values = [colors.map((c) => c.name)];
      swatches = [colors.map((c) => ({ color: c.hex }))];
      colors.forEach((c, ci) => {
        variants.push({
          id: nextVid++,
          options: [c.name],
          available: true,
          price: fmt(priceCents),
          was: wasCents > priceCents ? fmt(wasCents) : '',
          min: 1,
          step: 1,
          max: 8,
          img: images[ci].id,
          cut: './assets/products/' + c.img,
          cpx: c.px || px,
        });
      });
    } else {
      options = hasSizes ? ['Size'] : ['Title'];
      values = [sizes];
      sizes.forEach((sz, idx) => {
        variants.push({
          id: nextVid++,
          options: [sz],
          available: !(hasSizes && idx === sizes.length - 1),
          price: fmt(priceCents),
          was: wasCents > priceCents ? fmt(wasCents) : '',
          min: 1,
          step: 1,
          max: 8,
          img: mainId,
          cut: './assets/products/' + img,
          cpx: px,
        });
      });
    }

    return {
      block: null,
      cat,
      title,
      kind,
      swap: hasColors,
      image: './assets/products/' + img,
      thumb: './assets/products/' + img,
      px,
      meta: {
        collection,
        styles,
        colorFamily,
        material,
        fit,
        origin,
        care,
        badge,
        rating,
        reviews,
        sku,
        description,
        priceCents,
        wasCents,
        inStock: variants.some((v) => v.available),
      },
      product: {
        id: pid,
        url: `#product-${pid}`,
        price: fmt(priceCents),
        options,
        values,
        swatches,
        images,
        single: !hasSizes && !hasColors,
        plans: [],
        needsPlan: false,
        selected: variants[0].id,
        variants,
      },
    };
  }

  const ITEMS = [
    // ── CLOTHING RAIL (10 detailed garments) ──
    makeClothing({
      title: 'Tailored Wool Overcoat',
      kind: 'Italian virgin wool · 540gsm',
      collection: 'Outerwear',
      styles: ['Tailored', 'Minimalist'],
      colorFamily: 'Olive & Sage',
      material: '100% Virgin Wool (540gsm) · Cupro lining',
      fit: 'Structured shoulder, tailored knee-length drape',
      origin: 'Woven in Biella, Italy',
      care: 'Specialist dry clean only',
      badge: 'Bestseller',
      rating: 4.9,
      reviews: 64,
      description: 'Cut from dense brushed Italian virgin wool with hand-finished notched lapels, natural horn buttons, and internal welt pockets built to layer cleanly over knitwear.',
      priceCents: 42000,
      wasCents: 49500,
      colors: [
        { name: 'Olive', hex: '#4b553a', img: 'coat-olive.png', px: [572, 1040] },
        { name: 'Camel', hex: '#b58d63', img: 'coat-camel.png', px: [607, 1040] },
        { name: 'Charcoal', hex: '#303234', img: 'coat-charcoal.png', px: [572, 1040] },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      outMap: { 'Camel:XS': true, 'Charcoal:XL': true },
    }),
    makeClothing({
      title: 'Double-Faced Camel Coat',
      kind: 'Brushed double-weave wool',
      collection: 'Outerwear',
      styles: ['Tailored', 'Heritage'],
      colorFamily: 'Sand & Camel',
      material: '90% Virgin Wool, 10% Cashmere',
      fit: 'Relaxed over-suit fit',
      origin: 'Crafted in Milan, Italy',
      care: 'Dry clean only; brush gently with wool brush',
      badge: 'New Arrival',
      rating: 4.9,
      reviews: 31,
      description: 'An unlined double-faced overcoat offering supple movement and warmth without bulk. Finished with corozo nut buttons and deep slanted pockets.',
      priceCents: 46000,
      colors: [
        { name: 'Camel', hex: '#b58d63', img: 'coat-camel.png', px: [607, 1040] },
        { name: 'Espresso', hex: '#483026', img: 'coat-espresso.png', px: [572, 1040] },
        { name: 'Navy', hex: '#243044', img: 'coat-navy.png', px: [572, 1040] },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      plans: [{ id: 701, name: 'Atelier Garment Care Plan (Quarterly)' }],
    }),
    makeClothing({
      title: 'Washed Twill Chore Jacket',
      kind: 'Heavy organic cotton twill',
      collection: 'Atelier Essentials',
      styles: ['Workwear', 'Streetwear'],
      colorFamily: 'Sand & Camel',
      material: '100% Organic Cotton Canvas (410gsm)',
      fit: 'Boxy workwear cut, true to size',
      origin: 'Garment-dyed in Portugal',
      care: 'Cold gentle wash, hang dry',
      badge: 'Bestseller',
      rating: 4.8,
      reviews: 49,
      description: 'Inspired by French archival atelier jackets, enzyme-washed for an immediate lived-in handfeel with three reinforced utility patch pockets.',
      priceCents: 24500,
      colors: [
        { name: 'Sand', hex: '#c8b69d', img: 'jacket-sand.png', px: [668, 780] },
        { name: 'Terracotta', hex: '#a8563a', img: 'jacket-terracotta.png', px: [668, 780] },
        { name: 'Navy', hex: '#28364a', img: 'jacket-navy.png', px: [668, 780] },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      outMap: { 'Terracotta:XL': true },
    }),
    makeClothing({
      title: 'Terracotta Atelier Overshirt',
      kind: 'Garment-dyed heavy twill',
      collection: 'Outerwear',
      styles: ['Workwear', 'Heritage'],
      colorFamily: 'Terracotta & Clay',
      material: '100% Brushed Cotton Moleskin (380gsm)',
      fit: 'Easy boxy mid-layer fit',
      origin: 'Cut & sewn in Porto, Portugal',
      care: 'Machine wash 30°C inside out',
      badge: 'Limited',
      rating: 4.7,
      reviews: 22,
      description: 'Rich mineral-dyed terracotta workwear overshirt featuring twin lower pockets, chest utility pocket, and matte horn buttons.',
      priceCents: 22500,
      colors: [
        { name: 'Terracotta', hex: '#a8563a', img: 'jacket-terracotta.png', px: [668, 780] },
        { name: 'Olive', hex: '#4e5c44', img: 'jacket-olive.png', px: [668, 780] },
        { name: 'Charcoal', hex: '#383a3e', img: 'jacket-charcoal.png', px: [668, 780] },
      ],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
    }),
    makeClothing({
      title: 'Merino Ribbed Knit Polo',
      kind: 'Extra-fine Australian merino',
      collection: 'Knitwear & Shirting',
      styles: ['Minimalist', 'Tailored'],
      colorFamily: 'Cream & Stone',
      material: '100% Extra-Fine Merino Wool (12-gauge)',
      fit: 'Slim-relaxed knit drape',
      origin: 'Knitted in Modena, Italy',
      care: 'Hand wash cold, dry flat',
      badge: 'Bestseller',
      rating: 4.9,
      reviews: 57,
      description: 'Full-cardigan ribbed knit polo crafted from ultra-soft 19.5-micron merino wool with mother-of-pearl buttons and sculpted collar.',
      priceCents: 19000,
      wasCents: 22500,
      colors: [
        { name: 'Oatmeal', hex: '#d8ceb9', img: 'knit-oatmeal.png', px: [492, 740] },
        { name: 'Slate', hex: '#58646e', img: 'knit-slate.png', px: [527, 740] },
        { name: 'Forest', hex: '#283e30', img: 'knit-forest.png', px: [527, 740] },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    }),
    makeClothing({
      title: 'Fine Gauge Studio Knit',
      kind: '12-gauge combed merino',
      collection: 'Knitwear & Shirting',
      styles: ['Minimalist', 'Heritage'],
      colorFamily: 'Navy & Slate',
      material: '100% Combed Merino Wool',
      fit: 'Classic tailored rib fit',
      origin: 'Knitted in Modena, Italy',
      care: 'Hand wash cold, dry flat',
      badge: '',
      rating: 4.8,
      reviews: 19,
      description: 'Architectural slate blue-grey polo sweater designed to transition seamlessly from gallery floor to evening layering.',
      priceCents: 19500,
      colors: [
        { name: 'Slate', hex: '#58646e', img: 'knit-slate.png', px: [527, 740] },
        { name: 'Camel', hex: '#a67e56', img: 'knit-camel.png', px: [527, 740] },
        { name: 'Espresso', hex: '#48342a', img: 'knit-espresso.png', px: [527, 740] },
      ],
      sizes: ['XS', 'S', 'M', 'L'],
    }),
    makeClothing({
      title: 'Belgian Linen Camp Shirt',
      kind: 'Pure long-staple flax linen',
      collection: 'Knitwear & Shirting',
      styles: ['Minimalist', 'Streetwear'],
      colorFamily: 'Navy & Slate',
      material: '100% Belgian Flax Linen (185gsm)',
      fit: 'Relaxed straight hem',
      origin: 'Woven in Flanders, Belgium',
      care: 'Gentle wash cold, steam while damp',
      badge: 'New Arrival',
      rating: 4.8,
      reviews: 38,
      description: 'Breathable open camp-collar short sleeve shirt cut from washed Belgian linen with tonal matte buttons and single chest pocket.',
      priceCents: 15500,
      colors: [
        { name: 'Ink', hex: '#222b3a', img: 'shirt-ink.png', px: [608, 730] },
        { name: 'Sage', hex: '#6c7e66', img: 'shirt-sage.png', px: [608, 730] },
        { name: 'Clay', hex: '#98563e', img: 'shirt-clay.png', px: [608, 730] },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    }),
    makeClothing({
      title: 'Midnight Town Coat',
      kind: 'Structured Melton wool',
      collection: 'Outerwear',
      styles: ['Tailored', 'Minimalist'],
      colorFamily: 'Charcoal & Noir',
      material: '100% Double-Milled Melton Wool',
      fit: 'Sharp architectural shoulder',
      origin: 'Tailored in Milan, Italy',
      care: 'Specialist dry clean only',
      badge: 'Archive',
      rating: 4.9,
      reviews: 27,
      description: 'Deep charcoal-noir three-button town coat offering windproof density, sharp lapel roll, and clean concealed placket stitching.',
      priceCents: 44000,
      colors: [
        { name: 'Charcoal', hex: '#303234', img: 'coat-charcoal.png', px: [572, 1040] },
        { name: 'Navy', hex: '#243044', img: 'coat-navy.png', px: [572, 1040] },
        { name: 'Olive', hex: '#4b553a', img: 'coat-olive.png', px: [572, 1040] },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    }),
    makeClothing({
      title: 'Olive Field Work Jacket',
      kind: 'Washed ripstop cotton twill',
      collection: 'Atelier Essentials',
      styles: ['Workwear', 'Streetwear'],
      colorFamily: 'Olive & Sage',
      material: '100% High-Density Cotton Twill',
      fit: 'Relaxed boxy utility cut',
      origin: 'Garment-dyed in Portugal',
      care: 'Cold machine wash',
      badge: '',
      rating: 4.7,
      reviews: 16,
      description: 'Everyday olive field jacket built with triple-stitched seams, gusseted cuffs, and deep bellows pockets.',
      priceCents: 25000,
      colors: [
        { name: 'Olive', hex: '#4e5c44', img: 'jacket-olive.png', px: [668, 780] },
        { name: 'Charcoal', hex: '#383a3e', img: 'jacket-charcoal.png', px: [668, 780] },
        { name: 'Sand', hex: '#c8b69d', img: 'jacket-sand.png', px: [668, 780] },
      ],
      sizes: ['S', 'M', 'L', 'XL'],
    }),
    makeClothing({
      title: 'Washed Sage Linen Shirt',
      kind: 'Enzyme-washed flax weave',
      collection: 'Knitwear & Shirting',
      styles: ['Minimalist', 'Workwear'],
      colorFamily: 'Olive & Sage',
      material: '100% Belgian Flax Linen',
      fit: 'Airy boxy summer drape',
      origin: 'Made in Portugal',
      care: 'Gentle cold wash',
      badge: '',
      rating: 4.8,
      reviews: 21,
      description: 'Soft sage camp shirt garment-washed for effortless drape with side-seam vents and corozo buttons.',
      priceCents: 15500,
      colors: [
        { name: 'Sage', hex: '#6c7e66', img: 'shirt-sage.png', px: [608, 730] },
        { name: 'Charcoal', hex: '#3a3c40', img: 'shirt-charcoal.png', px: [608, 730] },
        { name: 'Olive', hex: '#48543e', img: 'shirt-olive.png', px: [608, 730] },
      ],
      sizes: ['XS', 'S', 'M', 'L'],
    }),

    // ── CAPS PEGBOARD (9 items = clean 3x3 pegboard) ──
    makeAccessory({
      cat: 'caps', title: '6-Panel Wool Cap', kind: 'Brushed Melton wool · Forest',
      collection: 'Headwear', styles: ['Minimalist', 'Heritage'], colorFamily: 'Olive & Sage',
      material: '100% Brushed Wool · Cotton sweatband', fit: 'Adjustable brass slider (55–61cm)',
      origin: 'Made in Italy', care: 'Spot clean only', badge: 'Bestseller', rating: 4.9, reviews: 44,
      description: 'Unstructured six-panel silhouette crafted from soft brushed forest wool with tonal stitched eyelets and curved brim.',
      priceCents: 6800, img: 'cap-forest.png', px: [553, 420],
      colors: [
        { name: 'Forest', hex: '#283e30', img: 'cap-forest.png' },
        { name: 'Clay', hex: '#a4583e', img: 'cap-clay.png' },
        { name: 'Charcoal', hex: '#34363a', img: 'cap-charcoal.png' },
      ],
    }),
    makeAccessory({
      cat: 'caps', title: 'Sun-Washed Clay Cap', kind: 'Terracotta wool twill',
      collection: 'Headwear', styles: ['Streetwear', 'Workwear'], colorFamily: 'Terracotta & Clay',
      material: '100% Brushed Wool Twill', fit: 'Low-profile 6-panel crown',
      origin: 'Made in Portugal', care: 'Spot clean with damp cloth', badge: 'New Arrival', rating: 4.8, reviews: 18,
      description: 'Warm sun-washed terracotta crown with reinforced six-row stitched visor and antique brass buckle.',
      priceCents: 6400, img: 'cap-clay.png', px: [553, 420],
    }),
    makeAccessory({
      cat: 'caps', title: 'Camel Brushed Cap', kind: 'Soft camel wool felt',
      collection: 'Headwear', styles: ['Minimalist', 'Tailored'], colorFamily: 'Sand & Camel',
      material: '95% Wool, 5% Cashmere', fit: 'One size adjustable',
      origin: 'Made in Italy', care: 'Dry clean / spot clean', badge: '', rating: 4.8, reviews: 25,
      description: 'Supple camel-toned wool felt cap pairing effortlessly with tonal trench coats and neutral knitwear.',
      priceCents: 7200, wasCents: 8500, img: 'cap-camel.png', px: [553, 420],
    }),
    makeAccessory({
      cat: 'caps', title: 'Charcoal Studio Cap', kind: 'Heathered charcoal wool',
      collection: 'Headwear', styles: ['Minimalist', 'Streetwear'], colorFamily: 'Charcoal & Noir',
      material: '100% Heathered Wool', fit: 'Adjustable leather back strap',
      origin: 'Made in Italy', care: 'Spot clean only', badge: '', rating: 4.7, reviews: 15,
      description: 'Clean monochromatic studio cap in deep charcoal wool with breathable interior cotton taping.',
      priceCents: 6800, img: 'cap-charcoal.png', px: [553, 420],
    }),
    makeAccessory({
      cat: 'caps', title: 'Midnight Navy Cap', kind: 'Deep marine wool',
      collection: 'Headwear', styles: ['Heritage', 'Minimalist'], colorFamily: 'Navy & Slate',
      material: '100% Virgin Wool', fit: 'Relaxed mid-crown',
      origin: 'Made in Italy', care: 'Spot clean only', badge: '', rating: 4.8, reviews: 29,
      description: 'Classic midnight navy wool cap finished with subtle stitched ventilation eyelets and soft buckram front.',
      priceCents: 6800, img: 'cap-navy.png', px: [553, 420],
    }),
    makeAccessory({
      cat: 'caps', title: 'Warm Stone Cap', kind: 'Undyed stone wool',
      collection: 'Headwear', styles: ['Minimalist', 'Atelier Essentials'], colorFamily: 'Cream & Stone',
      material: '100% Undyed Wool Blend', fit: 'Adjustable brass clasp',
      origin: 'Made in Portugal', care: 'Spot clean only', badge: 'Limited', rating: 4.9, reviews: 19,
      description: 'Light natural stone cap highlighting raw textile grain and clean six-panel geometry.',
      priceCents: 7000, img: 'cap-stone.png', px: [553, 420],
    }),
    makeAccessory({
      cat: 'caps', title: 'Sage Olive Field Cap', kind: 'Muted sage wool felt',
      collection: 'Headwear', styles: ['Workwear', 'Heritage'], colorFamily: 'Olive & Sage',
      material: '100% Melton Wool', fit: 'Adjustable 55–61cm',
      origin: 'Made in Portugal', care: 'Spot clean only', badge: '', rating: 4.7, reviews: 12,
      description: 'Earthy sage-olive field cap designed for tonal pairing with chore jackets and waxed canvas bags.',
      priceCents: 6600, img: 'cap-olive.png', px: [553, 420],
    }),
    makeAccessory({
      cat: 'caps', title: 'Espresso Wool Cap', kind: 'Deep roasted brown wool',
      collection: 'Headwear', styles: ['Heritage', 'Minimalist'], colorFamily: 'Espresso & Cognac',
      material: '100% Brushed Wool', fit: 'Relaxed 6-panel fit',
      origin: 'Made in Italy', care: 'Spot clean only', badge: '', rating: 4.8, reviews: 14,
      description: 'Rich dark espresso wool cap with tonal top button and pre-curved memory visor.',
      priceCents: 6800, img: 'cap-espresso.png', px: [553, 420],
    }),
    makeAccessory({
      cat: 'caps', title: 'Oxblood Heritage Cap', kind: 'Burgundy brushed wool',
      collection: 'Headwear', styles: ['Heritage', 'Streetwear'], colorFamily: 'Terracotta & Clay',
      material: '100% Italian Wool', fit: 'Adjustable strap',
      origin: 'Made in Italy', care: 'Spot clean only', badge: 'Limited', rating: 4.9, reviews: 11,
      description: 'Deep oxblood wool cap bringing a subtle archival accent to neutral monochrome outfits.',
      priceCents: 7200, img: 'cap-burgundy.png', px: [553, 420],
    }),

    // ── BAG WALL (8 items = 4x2 floating shelves) ──
    makeAccessory({
      cat: 'bags', title: 'Structured Leather Tote', kind: 'Vegetable-tanned cognac',
      collection: 'Leather & Travel', styles: ['Minimalist', 'Tailored'], colorFamily: 'Espresso & Cognac',
      material: 'Full-Grain Vegetable-Tanned Calfskin', fit: 'Fits 16" laptop · 40 × 32 × 14 cm',
      origin: 'Handcrafted in Ubrique, Spain', care: 'Condition every 6 months with neutral balm', badge: 'Bestseller', rating: 5.0, reviews: 53,
      description: 'Architectural standing tote stitched from full-grain cognac saddle leather with solid brass rivets and suede-lined interior zip pocket.',
      priceCents: 38000, img: 'bag-cognac-tote.png', px: [575, 680], extraImgs: ['./assets/posters/poster-4.jpg'],
      colors: [
        { name: 'Cognac', hex: '#8f4f2b', img: 'bag-cognac-tote.png' },
        { name: 'Obsidian', hex: '#222226', img: 'bag-noir-tote.png' },
        { name: 'Espresso', hex: '#482e24', img: 'bag-espresso-tote.png' },
      ],
    }),
    makeAccessory({
      cat: 'bags', title: 'Waxed Canvas Weekender', kind: 'Olive canvas & saddle leather',
      collection: 'Leather & Travel', styles: ['Heritage', 'Workwear'], colorFamily: 'Olive & Sage',
      material: '18oz Scottish Waxed Cotton · Bridle Leather', fit: 'Cabin carry-on · 52 × 28 × 24 cm',
      origin: 'Made in Scotland & Spain', care: 'Sponge clean cold water; re-wax annually', badge: 'Bestseller', rating: 4.9, reviews: 39,
      description: 'Weatherproof overnight duffel combining dry-waxed olive cotton canvas, hand-riveted cognac leather straps, and detachable luggage tag.',
      priceCents: 34000, img: 'bag-olive-duffel.png', px: [863, 680],
      colors: [
        { name: 'Olive', hex: '#4a5440', img: 'bag-olive-duffel.png' },
        { name: 'Charcoal', hex: '#363a3e', img: 'bag-charcoal-duffel.png' },
        { name: 'Navy', hex: '#2a384c', img: 'bag-navy-duffel.png' },
      ],
    }),
    makeAccessory({
      cat: 'bags', title: 'Obsidian Leather Tote', kind: 'Full-grain matte black',
      collection: 'Leather & Travel', styles: ['Minimalist', 'Tailored'], colorFamily: 'Charcoal & Noir',
      material: 'Full-Grain Drum-Dyed Calfskin', fit: 'Fits 16" laptop · 40 × 32 × 14 cm',
      origin: 'Handcrafted in Ubrique, Spain', care: 'Wipe with soft dry cloth', badge: 'New Arrival', rating: 4.9, reviews: 24,
      description: 'Stealth matte-black edition of our signature Atelier tote with brushed brass hardware and reinforced base gusset.',
      priceCents: 38000, img: 'bag-noir-tote.png', px: [575, 680],
    }),
    makeAccessory({
      cat: 'bags', title: 'Charcoal Canvas Weekender', kind: 'Waxed charcoal & cognac trim',
      collection: 'Leather & Travel', styles: ['Workwear', 'Minimalist'], colorFamily: 'Charcoal & Noir',
      material: '18oz Waxed Canvas · Saddle Leather', fit: '40L Cabin Size',
      origin: 'Crafted in Europe', care: 'Brush clean dry', badge: '', rating: 4.8, reviews: 17,
      description: 'Slate charcoal heavy canvas weekender balanced with warm vegetable-tanned leather handles and solid brass two-way zip.',
      priceCents: 34000, wasCents: 39000, img: 'bag-charcoal-duffel.png', px: [863, 680],
    }),
    makeAccessory({
      cat: 'bags', title: 'Espresso Calfskin Tote', kind: 'Deep espresso smooth leather',
      collection: 'Atelier Essentials', styles: ['Tailored', 'Heritage'], colorFamily: 'Espresso & Cognac',
      material: 'Smooth Italian Calfskin', fit: '40 × 32 × 14 cm',
      origin: 'Handcrafted in Spain', care: 'Store in dustbag away from direct sun', badge: '', rating: 4.9, reviews: 20,
      description: 'Dark roasted espresso leather tote featuring rolled shoulder handles and edge-painted seams.',
      priceCents: 39500, img: 'bag-espresso-tote.png', px: [575, 680],
    }),
    makeAccessory({
      cat: 'bags', title: 'Navy Waxed Weekender', kind: 'Marine waxed canvas duffel',
      collection: 'Leather & Travel', styles: ['Heritage', 'Streetwear'], colorFamily: 'Navy & Slate',
      material: '18oz Waxed Canvas & Bridle Trim', fit: '40L Cabin Size',
      origin: 'Crafted in Europe', care: 'Cold damp cloth clean', badge: '', rating: 4.8, reviews: 13,
      description: 'Marine-navy waxed travel holdall with cognac corner reinforcements and interior padded laptop sleeve.',
      priceCents: 34000, img: 'bag-navy-duffel.png', px: [863, 680],
    }),
    makeAccessory({
      cat: 'bags', title: 'Olive Atelier Tote', kind: 'Muted olive grained calfskin',
      collection: 'Atelier Essentials', styles: ['Minimalist', 'Workwear'], colorFamily: 'Olive & Sage',
      material: 'Pebbled Calfskin Leather', fit: '40 × 32 × 14 cm',
      origin: 'Handcrafted in Spain', care: 'Neutral leather balm', badge: 'Limited', rating: 4.9, reviews: 15,
      description: 'Deep olive-toned leather carryall engineered to stand upright on its own with solid brass hardware.',
      priceCents: 38500, img: 'bag-olive-tote.png', px: [575, 680],
    }),
    makeAccessory({
      cat: 'bags', title: 'Espresso Expedition Duffel', kind: 'Roast brown canvas & leather',
      collection: 'Leather & Travel', styles: ['Heritage', 'Workwear'], colorFamily: 'Espresso & Cognac',
      material: '18oz Waxed Cotton & Saddle Leather', fit: '40L Cabin Size',
      origin: 'Crafted in Europe', care: 'Re-wax as needed', badge: '', rating: 4.8, reviews: 11,
      description: 'Tonal espresso canvas weekend bag paired with cognac leather handles, side cinch buckles, and brass D-rings.',
      priceCents: 35000, img: 'bag-espresso-duffel.png', px: [863, 680],
    }),

    // ── SHOE WALL (8 items = 4x2 floating shelves) ──
    makeAccessory({
      cat: 'shoes', title: 'Cream Suede Court Low', kind: 'Cream suede · Gum sole',
      collection: 'Footwear', styles: ['Minimalist', 'Streetwear'], colorFamily: 'Cream & Stone',
      material: 'Italian Reverse Calf Suede · Natural Gum Cupsole', fit: 'True to EU size · Calfskin lined',
      origin: 'Hand-lasted in Marche, Italy', care: 'Protect with suede spray; crepe brush', badge: 'Bestseller', rating: 4.9, reviews: 72,
      description: 'Low-profile court sneaker crafted in plush cream suede with tonal waxed cotton laces and a stitched honey-gum cupsole.',
      priceCents: 23000, img: 'shoe-sneaker-cream.png', px: [842, 420], sizes: ['40', '41', '42', '43', '44', '45'],
      colors: [
        { name: 'Cream', hex: '#e4dccb', img: 'shoe-sneaker-cream.png' },
        { name: 'Olive', hex: '#485642', img: 'shoe-sneaker-olive.png' },
        { name: 'Navy', hex: '#2c384c', img: 'shoe-sneaker-navy.png' },
        { name: 'Clay', hex: '#9e563e', img: 'shoe-sneaker-clay.png' },
      ],
    }),
    makeAccessory({
      cat: 'shoes', title: 'Atelier Chelsea Boot', kind: 'Espresso calfskin · Vibram',
      collection: 'Footwear', styles: ['Tailored', 'Heritage'], colorFamily: 'Espresso & Cognac',
      material: 'Full-Grain French Calfskin · Vibram Commando Sole', fit: 'Standard D width · Goodyear welted',
      origin: 'Benchmade in Northampton & Marche', care: 'Polish with espresso cream wax', badge: 'Bestseller', rating: 5.0, reviews: 48,
      description: 'Storm-welted Chelsea boot shaped from rich espresso calfskin with woven elastic side gussets and rugged lugged outsole.',
      priceCents: 39000, img: 'shoe-chelsea-espresso.png', px: [624, 460], sizes: ['40', '41', '42', '43', '44'],
      colors: [
        { name: 'Espresso', hex: '#483124', img: 'shoe-chelsea-espresso.png' },
        { name: 'Black', hex: '#1e1e20', img: 'shoe-chelsea-noir.png' },
        { name: 'Oxblood', hex: '#602422', img: 'shoe-chelsea-oxblood.png' },
      ],
    }),
    makeAccessory({
      cat: 'shoes', title: 'Olive Suede Court Low', kind: 'Olive nubuck · Gum sole',
      collection: 'Footwear', styles: ['Streetwear', 'Workwear'], colorFamily: 'Olive & Sage',
      material: 'Water-Repellent Olive Suede · Gum Sole', fit: 'True to EU size',
      origin: 'Made in Italy', care: 'Brush suede nap gently', badge: 'New Arrival', rating: 4.8, reviews: 26,
      description: 'Deep olive court trainer pairing velvety nubuck overlays with contrast honey-gum sidewall stitching.',
      priceCents: 23500, img: 'shoe-sneaker-olive.png', px: [842, 420], sizes: ['40', '41', '42', '43', '44', '45'],
    }),
    makeAccessory({
      cat: 'shoes', title: 'Boxcalf Black Chelsea', kind: 'Black leather · Lug sole',
      collection: 'Footwear', styles: ['Minimalist', 'Tailored'], colorFamily: 'Charcoal & Noir',
      material: 'Aniline Black Boxcalf · Lug Outsole', fit: 'True to EU size',
      origin: 'Benchmade in Italy', care: 'Black shoe cream polish', badge: '', rating: 4.9, reviews: 34,
      description: 'Sleek all-black winter Chelsea boot built on an anatomical last with cushioned leather footbed.',
      priceCents: 39000, img: 'shoe-chelsea-noir.png', px: [624, 460], sizes: ['40', '41', '42', '43', '44'],
    }),
    makeAccessory({
      cat: 'shoes', title: 'Terracotta Suede Low', kind: 'Clay suede · Gum sole',
      collection: 'Footwear', styles: ['Streetwear', 'Minimalist'], colorFamily: 'Terracotta & Clay',
      material: 'Calf Suede · Natural Rubber Sole', fit: 'True to EU size',
      origin: 'Made in Italy', care: 'Suede protector spray recommended', badge: '', rating: 4.7, reviews: 19,
      description: 'Earthy terracotta court sneaker finished with tonal suede tongue and breathable leather lining.',
      priceCents: 23000, wasCents: 26500, img: 'shoe-sneaker-clay.png', px: [842, 420], sizes: ['40', '41', '42', '43', '44'],
    }),
    makeAccessory({
      cat: 'shoes', title: 'Oxblood Lug Chelsea', kind: 'Burnished burgundy calfskin',
      collection: 'Footwear', styles: ['Heritage', 'Tailored'], colorFamily: 'Terracotta & Clay',
      material: 'Hand-Burnished Oxblood Calfskin', fit: 'Goodyear storm-welted',
      origin: 'Benchmade in Italy', care: 'Burgundy cream polish', badge: 'Limited', rating: 4.9, reviews: 23,
      description: 'Deep oxblood dress-utility boot featuring subtle toe burnishing and all-weather traction lug sole.',
      priceCents: 41000, img: 'shoe-chelsea-oxblood.png', px: [624, 460], sizes: ['40', '41', '42', '43', '44'],
    }),
    makeAccessory({
      cat: 'shoes', title: 'Navy Suede Court Low', kind: 'Midnight navy · Gum sole',
      collection: 'Footwear', styles: ['Minimalist', 'Streetwear'], colorFamily: 'Navy & Slate',
      material: 'Midnight Navy Suede · Gum Cupsole', fit: 'True to EU size',
      origin: 'Made in Italy', care: 'Suede brush clean', badge: '', rating: 4.8, reviews: 15,
      description: 'Rich navy suede sneaker that anchors wide-leg wool trousers and casual denim alike.',
      priceCents: 23000, img: 'shoe-sneaker-navy.png', px: [842, 420], sizes: ['40', '41', '42', '43', '44', '45'],
    }),
    makeAccessory({
      cat: 'shoes', title: 'Camel Suede Chelsea', kind: 'Warm tan · Contrast lug sole',
      collection: 'Footwear', styles: ['Heritage', 'Workwear'], colorFamily: 'Sand & Camel',
      material: 'Oiled Camel Leather · Black Lug Sole', fit: 'True to EU size',
      origin: 'Benchmade in Italy', care: 'Neutral conditioning balm', badge: '', rating: 4.8, reviews: 21,
      description: 'Warm tan Chelsea boot balanced by a bold black welt and treaded Vibram outsole.',
      priceCents: 37500, img: 'shoe-chelsea-camel.png', px: [624, 460], sizes: ['40', '41', '42', '43', '44'],
    }),
  ];

  const itemsEl = document.querySelector('#vs-demo [data-items]');
  if (itemsEl) {
    itemsEl.textContent = JSON.stringify(ITEMS);
  }
  window.__VITRINE_ITEMS__ = ITEMS;

  // ── Demo Cart & Promo Code Interceptor (/cart/add.js, /cart.js) ──
  const CART_KEY = 'vitrine_demo_cart_v2';
  const WISH_KEY = 'vitrine_demo_wish_v1';
  const PROMOS = { VITRINE10: 0.10, ATELIER15: 0.15 };

  const loadCart = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY));
      if (saved && Array.isArray(saved.items)) return saved;
    } catch (_) {}
    return { items: [], promo: '', note: '' };
  };
  const saveCart = (cart) => {
    cart.item_count = cart.items.reduce((s, it) => s + it.quantity, 0);
    cart.subtotal_cents = cart.items.reduce((s, it) => s + it.price_cents * it.quantity, 0);
    const rate = PROMOS[(cart.promo || '').toUpperCase()] || 0;
    cart.discount_cents = Math.round(cart.subtotal_cents * rate);
    cart.total_price = Math.max(0, cart.subtotal_cents - cart.discount_cents);
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    return cart;
  };

  const variantLookup = new Map();
  ITEMS.forEach((it, itemIndex) => {
    it.product.variants.forEach((v) => {
      variantLookup.set(v.id, {
        itemIndex,
        title: it.title,
        variantTitle: v.options.join(' / '),
        priceText: v.price,
        priceCents: Math.round(parseFloat(v.price.replace(/[^0-9.]/g, '')) * 100),
        image: v.cut || it.image,
      });
    });
  });

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('/cart/add.js')) {
      const body = init && init.body ? JSON.parse(init.body) : { items: [] };
      const cart = loadCart();
      for (const line of body.items || []) {
        const meta = variantLookup.get(Number(line.id));
        if (!meta) continue;
        const existing = cart.items.find((x) => x.id === Number(line.id) && (x.plan || '') === (line.selling_plan || ''));
        if (existing) existing.quantity += Number(line.quantity || 1);
        else {
          cart.items.push({
            id: Number(line.id),
            itemIndex: meta.itemIndex,
            title: meta.title,
            variant_title: meta.variantTitle === 'One Size' ? '' : meta.variantTitle,
            price: meta.priceText,
            price_cents: meta.priceCents,
            image: meta.image,
            quantity: Number(line.quantity || 1),
            plan: line.selling_plan || null,
          });
        }
      }
      saveCart(cart);
      return new Response(JSON.stringify({ items: cart.items, sections: {} }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.endsWith('/cart.js') || url === '/cart.js') {
      const cart = saveCart(loadCart());
      return new Response(JSON.stringify(cart), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return realFetch(input, init);
  };

  window.__VITRINE_CART__ = {
    get: () => saveCart(loadCart()),
    updateQty: (idx, delta) => {
      const cart = loadCart();
      if (!cart.items[idx]) return cart;
      cart.items[idx].quantity += delta;
      if (cart.items[idx].quantity <= 0) cart.items.splice(idx, 1);
      return saveCart(cart);
    },
    remove: (idx) => {
      const cart = loadCart();
      cart.items.splice(idx, 1);
      return saveCart(cart);
    },
    applyPromo: (code) => {
      const cart = loadCart();
      const norm = (code || '').trim().toUpperCase();
      if (!norm) { cart.promo = ''; return { ok: true, cart: saveCart(cart) }; }
      if (!PROMOS[norm]) return { ok: false, cart: saveCart(cart) };
      cart.promo = norm;
      return { ok: true, cart: saveCart(cart) };
    },
    setNote: (note) => {
      const cart = loadCart();
      cart.note = note || '';
      return saveCart(cart);
    },
    clear: () => saveCart({ items: [], promo: '', note: '' }),
  };

  // ── Demo Wishlist State ──
  const loadWish = () => {
    try {
      const arr = JSON.parse(localStorage.getItem(WISH_KEY));
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  };
  window.__VITRINE_WISH__ = {
    get: loadWish,
    has: (itemIdx) => loadWish().includes(itemIdx),
    toggle: (itemIdx) => {
      const arr = loadWish();
      const pos = arr.indexOf(itemIdx);
      if (pos >= 0) arr.splice(pos, 1);
      else arr.push(itemIdx);
      localStorage.setItem(WISH_KEY, JSON.stringify(arr));
      return arr;
    },
  };
})();
