(() => {
  'use strict';

  /* ------------------------------------------------------------------
     DATA (from the Fuelora menus). Meal-prep kcal is intentionally left
     out: the source menu shows weights ("185g") in that column.
  ------------------------------------------------------------------ */
  const ITEMS = [
    { id: 'caramel',       name: 'Salted Caramel',        cat: 'Iced Caffeine',   tab: 'iced',  price: '₱199',        kcal: 245, p: '27g', c: '22g',   f: '6g' },
    { id: 'matcha',        name: 'Matcha Latte',          cat: 'Protein Blends',  tab: 'blends',price: '₱210',        kcal: 207, p: '23g', c: '14g',   f: '6g' },
    { id: 'honeygarlic',   name: 'Buttered Honey Garlic', cat: 'Meal Prep',       tab: 'prep',  price: '₱269 – ₱289', kcal: null,p: '34g', c: '4g',    f: '3–4g' },
    { id: 'mocha',         name: 'Mocha',                 cat: 'Iced Caffeine',   tab: 'iced',  price: '₱210',        kcal: 265, p: '27g', c: '27g',   f: '6g' },
    { id: 'chickenwaffle', name: 'Chicken Waffle',        cat: 'Healthy Meals',   tab: 'meals', price: '₱249',        kcal: 575, p: '70.2g', c: '32.3g', f: '16.5g' },
    { id: 'vanilla',       name: 'Vanilla Milk Whey',     cat: 'Protein Blends',  tab: 'blends',price: '₱169',        kcal: 293, p: '27g', c: '32g',   f: '7g' },
    { id: 'beef',          name: 'Korean Ground Beef',    cat: 'Meal Prep',       tab: 'prep',  price: '₱279 – ₱329', kcal: null,p: '34–37g', c: '27.5–30g', f: '3–4g' },
    { id: 'latte',         name: 'Cafe Latte',            cat: 'Iced Caffeine',   tab: 'iced',  price: '₱199',        kcal: 210, p: '27g', c: '14g',   f: '6g' },
    { id: 'tunawaffle',    name: 'Tuna Waffle',           cat: 'Healthy Meals',   tab: 'meals', price: '₱229',        kcal: 461, p: '46g', c: '15g',   f: '5.7g' }
  ];

  // [name, price, kcal, protein, carbs, fat, featured]
  const MENU = {
    iced: { label: 'Iced caffeine', groups: [
      { rows: [
        ['Salted Caramel', 199, 245, '27g', '22g', '6g', 1],
        ['Cafe Latte', 199, 210, '27g', '14g', '6g'],
        ['Mocha', 210, 265, '27g', '27g', '6g'],
        ['Butterscotch Latte', 210, 221, '26g', '14g', '6.8g']
      ]}
    ]},
    blends: { label: 'Protein blends', note: 'Available as a drink or a frappe', groups: [
      { title: 'Whey', cls: '', rows: [
        ['Vanilla Milk Whey', 169, 293, '27g', '32g', '7g'],
        ['Strawberry Milk', 179, 223, '26g', '16g', '7g', 1],
        ['Choco Butter Hazelnut', 189, 419, '31g', '40g', '15g', 1],
        ['Biscoff Protein', 199, 336, '26g', '25.6g', '14.4g', 1],
        ['Butterscotch Protein', 199, 221, '26g', '14g', '6g'],
        ['Matcha Latte', 210, 207, '23g', '14g', '6g']
      ]},
      { title: 'Vegan', cls: 'vegan', rows: [
        ['Dark Choco Hazelnut', 169, 291, '24g', '33g', '7g', 1],
        ['Vanilla Nougat Vegan', 169, 291, '24g', '33g', '7g']
      ]}
    ], adds: [['Creatine', 30, 1], ['Chia Seeds', 20], ['Oats', 20], ['Flax Seeds', 20]] },
    meals: { label: 'Healthy meals', groups: [
      { rows: [
        ['Tuna Waffle', 229, 461, '46g', '15g', '5.7g'],
        ['Chicken Waffle', 249, 575, '70.2g', '32.3g', '16.5g', 1],
        ['Blueberry Waffle', 189, 373, '32.4g', '37g', '8.6g'],
        ['Chocolate Waffle', 179, 410, '33g', '45g', '9g']
      ]}
    ], addsText: '₱20 each: Chia Seeds, Honey, Blueberry, Flax Seeds, Almonds' },
    prep: { label: 'Meal prep', nokcal: true, groups: [
      { title: 'Buttered honey garlic', cls: '', rows: [
        ['A1', 269, '150g chicken breast & 150g shirataki rice', '34g', '4g', '3g'],
        ['A2', 289, '150g chicken breast & 200g shirataki rice', '34g', '4g', '4g']
      ]},
      { title: 'Korean ground beef', cls: 'vegan', rows: [
        ['B1', 279, '150g ground beef & 150g shirataki rice', '34g', '27.5g', '3g'],
        ['B2', 329, '200g ground beef & 200g shirataki rice', '37g', '30g', '4g']
      ]}
    ], addsText: '₱10 each: Sliced Cucumber, String Beans, Sliced Tomatoes, Lettuce' }
  };

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const TOTAL = ITEMS.length;

  if (!window.gsap) { document.body.classList.remove('is-loading'); const p = $('#preloader'); if (p) p.remove(); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ------------------------------------------------------------------
     MENU (tabs + rows)
  ------------------------------------------------------------------ */
  const ribbon = $('#ribbon');
  const peso = (n) => '₱' + n;
  const keys = Object.keys(MENU);

  const macroLine = (parts) => parts.filter(Boolean).join('<i aria-hidden="true">&middot;</i>');
  function rowHtml(m, g, r) {
    if (m.nokcal) {
      const [code, price, desc, pr, ca, fa] = r;
      const nm = g.title ? g.title.replace(/^./, (c) => c.toUpperCase()) : '';
      return `<li class="rb-row rb-row-prep"><span class="rb-rn"><span class="rb-title">${code} &middot; ${nm}</span></span><span class="rb-rp">${peso(price)}</span><span class="rb-rd">${desc}</span><span class="rb-rm">${macroLine([pr + ' protein', ca + ' carbs', fa + ' fat'])}</span></li>`;
    }
    const [name, price, kcal, pr, ca, fa, star] = r;
    return `<li class="rb-row"><span class="rb-rn">${star ? '<span class="spark" aria-label="featured">&#10022;</span> ' : ''}${name}</span><span class="rb-rp">${peso(price)}</span><span class="rb-rm">${macroLine([kcal + ' kcal', pr + ' protein'])}<br>${macroLine([ca + ' carbs', fa + ' fat'])}</span></li>`;
  }
  const addRows = (items) => { const k = Math.ceil(items.length / 2); return [items.slice(0, k), items.slice(k)]; };
  function listHtml(m) {
    let html = '';
    m.groups.forEach((g) => {
      if (g.title) html += `<p class="rb-grp mono">${g.title}</p>`;
      html += `<ul class="rb-rows">${[...g.rows].sort((x, y) => x[1] - y[1]).map((r) => rowHtml(m, g, r)).join('')}</ul>`;
    });
    if (m.adds) html += `<p class="rb-grp mono">Adds</p><ul class="rb-addlist">${m.adds.map((a) => `<li${a[2] ? ' class="has-star"' : ''}><span>${a[2] ? '<span class="spark">&#10022;</span> ' : ''}${a[0]}</span><b>${peso(a[1])}</b></li>`).join('')}</ul>`;
    if (m.addsText) {
      const [lead, rest] = m.addsText.split(/:\s*/);
      html += `<p class="rb-grp mono">Adds</p><p class="rb-note rb-addnote">${lead}</p><div class="rb-addinline">${addRows(rest.split(/,\s*/)).map((r) => `<p>${r.join('<i>|</i>')}</p>`).join('')}</div>`;
    }
    return html;
  }

  ribbon.innerHTML = `<div class="rb-stage" id="rbStage"><div class="rb-folds" id="rbFolds">${keys.map((k, i) => {
    const m = MENU[k];
    const count = m.groups.reduce((n, g) => n + g.rows.length, 0);
    return `<section class="rb-panel" aria-labelledby="rbh-${k}"><div class="rb-shade" aria-hidden="true"></div><div class="rb-in"><p class="mono rb-count">${String(i + 1).padStart(2, '0')} &middot; ${count} items</p><h3 class="rb-name" id="rbh-${k}">${m.label}</h3><div class="rb-list">${listHtml(m)}</div></div></section>`;
  }).join('')}</div><button class="rb-tab" id="rbTab" type="button" aria-expanded="false" aria-controls="rbFolds"><span class="rb-bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="rb-tabtxt" id="rbTabTxt">Pull to open</span><span class="rb-arrow" aria-hidden="true">&rarr;</span></button><div class="rb-hint" id="rbHint" aria-hidden="true"><p class="rb-hint-txt">Pull the tab to open the menu</p><svg class="rb-hint-arrow" viewBox="0 0 120 24" width="120" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h112M102 3l12 9-12 9"/></svg></div></div>`;

  const rbStage = $('#rbStage'), rbTab = $('#rbTab'), rbTabTxt = $('#rbTabTxt'), rbHint = $('#rbHint');
  const rbPanels = $$('.rb-panel', ribbon);
  const RB = { p: 0, closedDeg: 76, openDeg: 5, tabW: 84, h: 0, wo: 0, fixed: false, closedH: 470 };
  const mqStatic = window.matchMedia('(max-width: 819px)');
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  function rbMeasure() {
    RB.fixed = !mqStatic.matches;
    ribbon.classList.toggle('is-static', !RB.fixed);
    if (!RB.fixed) { rbStage.style.height = ''; rbPanels.forEach((el) => { el.style.cssText = ''; }); rbTab.hidden = true; $$('.rb-list', ribbon).forEach((l) => { l.style.opacity = ''; l.inert = false; }); return; }
    rbTab.hidden = false;
    RB.tabW = window.innerWidth < 1000 ? 64 : 84;
    RB.wo = (rbStage.clientWidth - RB.tabW) / 4;
    rbPanels.forEach((el) => { el.style.width = RB.wo + 'px'; el.style.height = 'auto'; });
    RB.h = Math.max(...rbPanels.map((el) => el.scrollHeight));
    RB.closedH = Math.min(RB.h, 470);
    rbRender(RB.p);
  }
  function rbRender(p) {
    RB.p = p;
    if (!RB.fixed) return;
    const hh = Math.round(RB.closedH + (RB.h - RB.closedH) * smooth(0, 1, p));
    rbStage.style.height = hh + 'px';
    const deg = RB.closedDeg + (RB.openDeg - RB.closedDeg) * p;
    const rad = deg * Math.PI / 180;
    const pw = RB.wo * Math.cos(rad), total = pw * 4;
    const off = (rbStage.clientWidth - (total + RB.tabW)) / 2;
    const k = (deg - RB.openDeg) / (RB.closedDeg - RB.openDeg);
    rbPanels.forEach((el, i) => {
      const s = i % 2 === 0 ? 1 : -1;
      el.style.transformOrigin = s > 0 ? 'left center' : 'right center';
      el.style.left = (s > 0 ? off + i * pw : off + (i + 1) * pw - RB.wo) + 'px';
      el.style.transform = `rotateY(${s * deg}deg)`;
      el.style.height = hh + 'px';
      el.firstElementChild.style.opacity = s > 0 ? 0.03 + 0.12 * k : 0.08 + 0.4 * k;
    });
    const list = smooth(0.4, 0.92, p);
    $$('.rb-list', ribbon).forEach((l) => { l.style.opacity = list; l.inert = list < 0.5; });
    rbTab.style.left = (off + total) + 'px';
    const hv = 1 - smooth(0, 0.18, p);
    rbHint.style.left = (off + total + RB.tabW + 22) + 'px';
    rbHint.style.opacity = hv;
    rbHint.style.transform = `translateX(${(1 - hv) * 60}px)`;
    rbHint.style.visibility = hv < 0.01 ? 'hidden' : 'visible';
    const open = p > 0.5;
    rbTab.setAttribute('aria-expanded', String(open));
    rbTabTxt.textContent = open ? 'Fold away' : 'Pull to open';
  }
  function rbGo(target, dur) {
    gsap.killTweensOf(RB);
    if (reduce) { rbRender(target); return; }
    gsap.to(RB, { p: target, duration: dur || 1.1, ease: 'power3.out', onUpdate: () => rbRender(RB.p), onComplete: () => ScrollTrigger.refresh() });
  }

  let drag = null;
  rbTab.addEventListener('pointerdown', (e) => {
    if (!RB.fixed) return;
    gsap.killTweensOf(RB);
    drag = { x: e.clientX, p0: RB.p, moved: 0, lastX: e.clientX, lastT: performance.now(), v: 0 };
    rbTab.setPointerCapture(e.pointerId);
    ribbon.classList.add('is-dragging');
  });
  rbTab.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    const now = performance.now();
    drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
    drag.lastX = e.clientX; drag.lastT = now;
    rbRender(clamp(drag.p0 + dx / (rbStage.clientWidth * 0.42), 0, 1));
  });
  const rbRelease = () => {
    if (!drag) return;
    const d = drag; drag = null;
    ribbon.classList.remove('is-dragging');
    if (d.moved < 6) { rbGo(d.p0 > 0.5 ? 0 : 1); return; }
    rbGo(RB.p + d.v * 220 > 0.5 ? 1 : 0, 0.9);
  };
  rbTab.addEventListener('pointerup', rbRelease);
  rbTab.addEventListener('pointercancel', rbRelease);
  rbTab.addEventListener('click', (e) => { if (e.detail === 0 && RB.fixed) rbGo(RB.p > 0.5 ? 0 : 1); });
  rbTab.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); rbGo(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); rbGo(0); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rbGo(RB.p > 0.5 ? 0 : 1); }
  });
  mqStatic.addEventListener('change', rbMeasure);
  window.addEventListener('resize', rbMeasure);
  rbMeasure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { rbMeasure(); ScrollTrigger.refresh(); });

  /* ------------------------------------------------------------------
     NAV + anchors
  ------------------------------------------------------------------ */
  const nav = $('#nav');
  const onScrollNav = () => nav.classList.toggle('solid', window.scrollY > 80);
  window.addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();

  function goTo(sel) {
    const el = $(sel); if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    e.preventDefault(); goTo(h);
  }));

  /* ------------------------------------------------------------------
     HERO RING  (CSS-3D drum made of thin vertical slices)
  ------------------------------------------------------------------ */
  const ringEl = $('#ring'), ringWrap = $('#ringWrap');
  const SLICES = 12;
  const ring = { rot: 0, vel: 0 };
  function buildRing() {
    const vw = window.innerWidth;
    const D = vw < 760 ? Math.min(vw * 0.86, 440) : clamp(vw * 0.46, 420, 720);
    const n = TOTAL * SLICES, R = D / 2, circ = 2 * Math.PI * R, w = circ / n;
    const faceW = SLICES * w, H = Math.round(faceW * 1.18);
    const bw = Math.max(H, faceW), off = (faceW - bw) / 2;
    ringEl.innerHTML = '';
    ringEl.style.width = '0'; ringEl.style.height = '0';
    ringEl.dataset.h = H;
    for (let i = 0; i < n; i++) {
      const prod = Math.floor(i / SLICES), k = i % SLICES;
      const s = document.createElement('div');
      s.className = 'slice';
      s.style.width = (w + 0.7) + 'px'; s.style.height = H + 'px';
      s.style.marginLeft = (-w / 2) + 'px'; s.style.marginTop = (-H / 2) + 'px';
      s.style.transform = `rotateY(${(i * 360) / n}deg) translateZ(${R}px)`;
      const bg = `url(assets/${ITEMS[prod].id}.webp)`;
      const pos = `${-k * w + off}px 0`;
      const size = `${bw}px ${bw}px`;
      s.innerHTML = `<div class="f" style="background-image:${bg};background-size:${size};background-position:${pos}"></div><div class="b" style="background-image:${bg};background-size:${size};background-position:${pos}"></div>`;
      ringEl.appendChild(s);
    }
    renderRing();
  }
  function renderRing() {
    ringEl.style.transform = `translateY(${ringEl.dataset.h * 0.18}px) rotateX(-13deg) rotateY(${ring.rot}deg)`;
  }
  buildRing();
  let rto; window.addEventListener('resize', () => { clearTimeout(rto); rto = setTimeout(buildRing, 150); });

  let lastT = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    ring.vel *= 0.93;
    ring.rot += (reduce ? 0 : 9) * dt + ring.vel * dt;
    renderRing();
  });
  ScrollTrigger.create({ trigger: document.body, start: 0, end: 'max', onUpdate: (s) => { ring.vel = clamp(s.getVelocity() / 14, -140, 140); } });

  if (!reduce) {
    gsap.to(ringWrap, { y: -170, scale: 0.82, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('#heroTitle', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ------------------------------------------------------------------
     LINEUP STRIP  (pinned, scroll-driven, looping, bending cards)
  ------------------------------------------------------------------ */
  const strip = $('#strip'), track = $('#track');
  const cards = ITEMS.map((it, i) => {
    const b = document.createElement('button');
    b.className = 'card'; b.type = 'button';
    b.setAttribute('aria-label', `${it.name} ${it.cat} Open, ${it.price}. Goes to the menu`);
    b.innerHTML = `<span class="card-top"><span>${it.name}</span><span>${it.cat}</span></span><span class="card-media"><img src="assets/${it.id}.webp" alt="${it.name}" width="800" height="800" decoding="async" draggable="false" ${i > 1 ? 'loading="lazy"' : ''}></span><span class="card-open">Open</span>`;
    track.appendChild(b);
    return b;
  });

  const infoEls = { idx: $('#infoIdx'), cat: $('#infoCat'), name: $('#infoName'), price: $('#infoPrice'), macros: $('#infoMacros') };
  $('#infoTotal').textContent = String(TOTAL).padStart(2, '0');
  let activeIdx = -1;
  function fitName() {
    const el = infoEls.name, box = el.closest('.strip-info');
    el.style.fontSize = '';
    const avail = Math.min(940, strip.clientWidth - 2 * parseFloat(getComputedStyle(box).left));
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > avail && size > 14) { size -= 1; el.style.fontSize = size + 'px'; }
  }
  window.addEventListener('resize', () => fitName());
  function setInfo(i, animate) {
    const it = ITEMS[i];
    const macros = [it.kcal ? it.kcal + ' kcal' : null, it.p + ' protein', it.c + ' carbs', it.f + ' fat'].filter(Boolean).join('  ·  ');
    const apply = () => {
      infoEls.idx.textContent = String(i + 1).padStart(2, '0');
      infoEls.cat.textContent = it.cat;
      infoEls.name.textContent = it.name;
      infoEls.price.innerHTML = it.price.replace(' – ', ' <span class="dash">&ndash;</span> ');
      infoEls.macros.textContent = macros;
    };
    apply();
    fitName();
    if (animate && !reduce) {
      gsap.fromTo(infoEls.name, { yPercent: 110 }, { yPercent: 0, duration: 0.55, ease: 'expo.out', overwrite: true });
      gsap.fromTo([infoEls.macros, infoEls.price], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out', overwrite: true });
    }
  }
  setInfo(0, false);

  function openItem(i) {
    rbGo(1, 0.9);
    goTo('#menu');
  }

  if (reduce) {
    strip.classList.add('is-static');
    cards.forEach((c, i) => c.addEventListener('click', () => openItem(i)));
    cards.forEach((c, i) => c.addEventListener('focus', () => setInfo(i, false)));
  } else {
    let vw, vh, cw, ch, step, total, target = 0, cur = 0;
    const measure = () => {
      vw = strip.clientWidth; vh = strip.clientHeight;
      cw = clamp(Math.min(vw * (vw < 760 ? 0.62 : 0.22), vh * (vw < 760 ? 0.34 : 0.36)), 190, 360);
      ch = cw * 1.12; step = cw + vw * 0.02; total = step * TOTAL;
      cards.forEach((c) => {
        c.style.width = cw + 'px'; c.style.height = ch + 'px';
        c.style.marginLeft = (-cw / 2) + 'px'; c.style.marginTop = (-ch / 2) + 'px';
      });
    };
    measure();

    const st = ScrollTrigger.create({
      trigger: strip, start: 'top top',
      end: () => '+=' + Math.round(window.innerHeight * TOTAL * (window.innerWidth < 760 ? 0.55 : 0.7)),
      pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onRefreshInit: measure,
      onUpdate: (s) => { target = s.progress * (TOTAL - 1) * step; }
    });

    const half = () => vw / 2;
    function render(off) {
      let best = 0, bestAbs = 1e9;
      for (let i = 0; i < TOTAL; i++) {
        let x = i * step - off;
        x = ((x + total / 2) % total + total) % total - total / 2;
        const d = x / half(), a = Math.abs(d);
        if (Math.abs(x) < bestAbs) { bestAbs = Math.abs(x); best = i; }
        const ry = -d * 34;                // turn away toward the edges (drum feel)
        const z = -Math.pow(a, 1.5) * 240;
        const y = -a * a * 46;             // edges rise like a ribbon
        const rz = d * 3.2;
        const c = cards[i];
        c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        const blur = Math.max(0, a - 0.5) * 9, ca = Math.max(0, a - 0.4) * 9;
        c.style.filter = a > 0.4
          ? `blur(${blur.toFixed(1)}px) drop-shadow(${ca.toFixed(1)}px 0 0 rgba(255,40,90,.55)) drop-shadow(${(-ca).toFixed(1)}px 0 0 rgba(70,130,255,.5))`
          : 'none';
        c.style.opacity = a > 1.25 ? 0 : (a > 0.9 ? (1.25 - a) / 0.35 : 1);
        c.style.zIndex = String(100 - Math.round(a * 20));
        c.style.pointerEvents = a > 1.1 ? 'none' : 'auto';
        c.dataset.x = x;
      }
      if (best !== activeIdx) { activeIdx = best; setInfo(best, true); }
    }
    gsap.ticker.add(() => {
      const diff = target - cur;
      if (Math.abs(diff) > 0.05) cur += diff * 0.1; else cur = target;
      render(cur);
    });

    cards.forEach((c, i) => c.addEventListener('click', () => {
      const x = parseFloat(c.dataset.x || '0');
      if (Math.abs(x) < cw * 0.6) { openItem(i); return; }
      // bring the clicked card to the centre by scrolling the pinned range
      const span = st.end - st.start;
      const wantOff = i * step; // card i centred when off === i*step (mod total)
      const frac = clamp(wantOff / ((TOTAL - 1) * step), 0, 1);
      window.scrollTo({ top: st.start + frac * span, behavior: 'smooth' });
    }));

    window.addEventListener('resize', () => { measure(); ScrollTrigger.refresh(); });
  }

  /* ------------------------------------------------------------------
     WATER FOOTER (logo reflection + ripple height field)
  ------------------------------------------------------------------ */
  (function initWater() {
    const foot = $('#foot'), wrap = $('#water'), img = $('#waterLogo'), cv = $('#waterCanvas');
    if (!wrap || !cv || !img) return;
    const ctx = cv.getContext('2d');
    const SCALE = 0.55, DAMP = 0.984, REFRACT = 0.32;
    const ROSE = [227, 166, 171];
    let cw = 0, ch = 0, src = null, out = null, cur = null, prev = null;
    let visible = false, raf = 0, nextAmbient = 0, logoH = 1, last = null;

    function build() {
      const w = wrap.getBoundingClientRect().width;
      logoH = img.getBoundingClientRect().height;
      if (!w || !logoH || !img.naturalWidth) return;
      const cssH = Math.round(logoH * 0.9);
      cv.style.height = cssH + 'px';
      wrap.style.setProperty('--wh', cssH + 'px');
      cw = Math.max(240, Math.round(w * SCALE));
      ch = Math.max(48, Math.round(cssH * SCALE));
      cv.width = cw; cv.height = ch;
      const o = document.createElement('canvas'); o.width = cw; o.height = ch;
      const c = o.getContext('2d');
      const dh = cw * img.naturalHeight / img.naturalWidth;
      c.save(); c.scale(1, -1);
      if ('filter' in c) c.filter = 'blur(0.8px)';
      c.drawImage(img, 0, -dh, cw, dh);
      c.restore();
      c.globalCompositeOperation = 'destination-in';
      const g = c.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(0.55, 'rgba(0,0,0,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, cw, ch);
      src = c.getImageData(0, 0, cw, ch).data;
      out = ctx.createImageData(cw, ch);
      cur = new Float32Array(cw * ch); prev = new Float32Array(cw * ch);
      draw(true);
    }

    function drop(x, y, s) {
      const R = 5;
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const d = Math.sqrt(i * i + j * j); if (d > R) continue;
        const px = (x | 0) + i, py = (y | 0) + j;
        if (px < 1 || py < 1 || px >= cw - 1 || py >= ch - 1) continue;
        cur[py * cw + px] -= s * (0.5 + 0.5 * Math.cos(Math.PI * d / R));
      }
    }
    function step() {
      for (let y = 1; y < ch - 1; y++) {
        let i = y * cw + 1;
        for (let x = 1; x < cw - 1; x++, i++) {
          prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - cw] + cur[i + cw]) * 0.5 - prev[i]) * DAMP;
        }
      }
      const t = cur; cur = prev; prev = t;
    }
    function draw(still) {
      const d = out.data;
      if (still) { d.set(src); ctx.putImageData(out, 0, 0); return; }
      for (let y = 0; y < ch; y++) {
        const vf = Math.pow(1 - y / ch, 1.25);
        for (let x = 0; x < cw; x++) {
          const i = y * cw + x, p = i * 4;
          let dx = 0, dy = 0;
          if (x > 0 && y > 0 && x < cw - 1 && y < ch - 1) { dx = cur[i + 1] - cur[i - 1]; dy = cur[i + cw] - cur[i - cw]; }
          const mag = Math.abs(dx) + Math.abs(dy);
          if (mag < 0.02) { d[p] = src[p]; d[p + 1] = src[p + 1]; d[p + 2] = src[p + 2]; d[p + 3] = src[p + 3]; continue; }
          let sx = (x + dx * REFRACT) | 0, sy = (y + dy * REFRACT) | 0;
          sx = sx < 0 ? 0 : sx >= cw ? cw - 1 : sx; sy = sy < 0 ? 0 : sy >= ch ? ch - 1 : sy;
          const q = (sy * cw + sx) * 4, a = src[q + 3];
          const glow = Math.min(1, mag * 0.016) * vf * 0.7;
          const A = Math.min(255, a + glow * 255);
          if (A < 1) { d[p + 3] = 0; continue; }
          d[p] = (src[q] * a / 255 + ROSE[0] * glow) * 255 / A;
          d[p + 1] = (src[q + 1] * a / 255 + ROSE[1] * glow) * 255 / A;
          d[p + 2] = (src[q + 2] * a / 255 + ROSE[2] * glow) * 255 / A;
          d[p + 3] = A;
        }
      }
      ctx.putImageData(out, 0, 0);
    }
    function tick(t) {
      raf = 0; if (!visible) return;
      if (t > nextAmbient) { drop(cw * (0.08 + Math.random() * 0.84), 2 + Math.random() * ch * 0.2, 40 + Math.random() * 50); nextAmbient = t + 1400 + Math.random() * 1800; }
      step(); draw(false);
      raf = requestAnimationFrame(tick);
    }
    const start = () => { if (!raf && visible && !reduce) raf = requestAnimationFrame(tick); };

    function poke(e, strength) {
      if (!cur) return;
      const r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right) return;
      if (e.clientY < r.top - logoH * 0.45 || e.clientY > r.bottom) return;
      const x = (e.clientX - r.left) / r.width * cw;
      const y = Math.max(3, (e.clientY - r.top) / r.height * ch);
      drop(x, Math.min(y, ch - 4), strength);
    }
    foot.addEventListener('pointermove', (e) => {
      const sp = last ? Math.hypot(e.clientX - last.x, e.clientY - last.y) : 0;
      last = { x: e.clientX, y: e.clientY };
      if (reduce || sp < 1.5) return;
      poke(e, Math.min(110, 20 + sp * 3));
    });
    foot.addEventListener('pointerdown', (e) => { if (!reduce) poke(e, 320); });
    foot.addEventListener('pointerleave', () => { last = null; });

    new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) start(); }, { threshold: 0.05 }).observe(foot);
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });
    if (img.complete && img.naturalWidth) build(); else img.addEventListener('load', build);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  })();

  /* ------------------------------------------------------------------
     HOVER FAN BUTTONS (cards spring out above the button)
  ------------------------------------------------------------------ */
  (function initFans() {
    const ico = (inner) => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
    const SETS = {
      photos: ['honeygarlic', 'caramel', 'tunawaffle'].map((id) => `<img src="assets/${id}.webp" alt="" draggable="false" loading="lazy">`),
      social: [
        ico('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/>'),
        ico('<path d="M14 8.5h2.6V5.2H14c-2.3 0-3.7 1.6-3.7 3.8v2H7.8v3.3h2.5V21h3.3v-6.7h2.7l.5-3.3h-3.2V9.3c0-.5.3-.8.9-.8z" fill="currentColor" stroke="none"/>'),
        ico('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7.5 12 13.5l8.5-6"/>')
      ]
    };
    $$('.fan-host[data-fan]').forEach((host) => {
      const kind = host.dataset.fan;
      const fan = document.createElement('span');
      fan.className = 'fan fan-' + kind; fan.setAttribute('aria-hidden', 'true');
      fan.innerHTML = SETS[kind].map((h, i) => `<span class="fan-card" style="--i:${i}">${h}</span>`).join('');
      host.appendChild(fan);
    });
  })();

  /* ------------------------------------------------------------------
     TEXT ANIMATIONS (word mask reveals, scroll triggered)
  ------------------------------------------------------------------ */
  function splitWords(el) {
    if (el.dataset.split) return el.querySelectorAll('.wi');
    const text = el.textContent.trim();
    el.innerHTML = `<span class="sr">${text}</span>` + text.split(/\s+/).map(w => `<span class="w" aria-hidden="true"><span class="wi">${w}</span></span>`).join(' ');
    el.dataset.split = '1';
    return el.querySelectorAll('.wi');
  }
  const textAnim = reduce ? { heroTag() {} } : (() => {
    const headings = ['.menu-title'];
    headings.forEach(sel => {
      const el = $(sel); if (!el) return;
      const words = splitWords(el);
      gsap.set(words, { yPercent: 115, rotate: 4 });
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () =>
        gsap.to(words, { yPercent: 0, rotate: 0, duration: 1, ease: 'expo.out', stagger: 0.07 }) });
    });
    const fades = ['.menu-eyebrow', '.menu-sub', '.strip-head p'];
    fades.forEach(sel => $$(sel).forEach((el, i) => {
      gsap.set(el, { opacity: 0, y: 22 });
      ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () =>
        gsap.to(el, { opacity: 1, y: 0, duration: 0.9, delay: (i % 4) * 0.08, ease: 'power3.out' }) });
    }));
    const tag = $('.hero-tag');
    const tagWords = tag ? splitWords(tag) : [];
    if (tagWords.length) gsap.set(tagWords, { yPercent: 115 });
    return { heroTag() { if (tagWords.length) gsap.to(tagWords, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.35 }); } };
  })();

  /* ------------------------------------------------------------------
     PRELOADER (UNFOLD-style ring -> soft sheet -> hero)
  ------------------------------------------------------------------ */
  const pl = $('#preloader');
  function heroIntro() {
    if (reduce) return;
    gsap.from('#heroTitle', { yPercent: 28, opacity: 0, duration: 1.5, ease: 'expo.out' });
    gsap.from(ringWrap, { opacity: 0, duration: 1.2, ease: 'power2.out', delay: 0.15 });
    textAnim.heroTag();
    gsap.from('.hero-side', { y: 36, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, delay: 0.35 });
    gsap.from('#nav', { y: -30, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.5 });
  }
  function finish() {
    heroIntro();
    document.body.classList.remove('is-loading');
    if (pl) pl.remove();
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }

  if (!pl || reduce) { finish(); return; }

  const plRing = $('#plRing'), sheet = $('#plSheet'), logo = $('.pl-logo'), count = $('.pl-count'), pct = $('#plPct');
  const vw = window.innerWidth, vh = window.innerHeight, small = vw < 700;
  const tw = small ? Math.round(vw * 0.2) : clamp(Math.round(vw * 0.085), 84, 150);
  const R = small ? vw * 0.34 : Math.min(vw, vh) * 0.34;
  const tiles = ITEMS.map((it) => {
    const im = new Image(); im.src = `assets/${it.id}.webp`; im.alt = ''; im.className = 'pl-tile';
    im.style.width = tw + 'px'; im.style.height = Math.round(tw * 1.12) + 'px';
    plRing.appendChild(im); return im;
  });
  const N = tiles.length;
  const prox = { ang: 0, r: R };
  const place = () => tiles.forEach((t, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2 + prox.ang;
    gsap.set(t, { x: Math.cos(a) * prox.r, y: Math.sin(a) * prox.r });
  });
  gsap.set(tiles, { xPercent: -50, yPercent: -50, scale: 0, rotation: () => gsap.utils.random(-22, 22), x: 0, y: 0 });
  const sw = small ? vw * 0.4 : Math.min(vw, vh) * 0.3, sh = sw * 1.25;
  gsap.set(sheet, { xPercent: -50, yPercent: -50, width: sw, height: sh, borderRadius: 26, scale: 0.2, opacity: 0, filter: 'url(#warp)' });
  gsap.set('#warpMap', { attr: { scale: 90 } });

  const decodes = tiles.map((t) => t.decode ? t.decode().catch(() => {}) : Promise.resolve());
  const timeout = new Promise((r) => setTimeout(r, 4000));
  Promise.race([Promise.all(decodes), timeout]).then(() => {
    const cnt = { v: 0 };
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onComplete: finish });
    tl.timeScale(2.4);
    tl.fromTo(logo, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9 }, 0);
    tl.to(cnt, { v: 100, duration: 4.2, ease: 'power1.inOut', onUpdate: () => { pct.textContent = Math.round(cnt.v) + '%'; } }, 0);
    // fan out
    tiles.forEach((t, i) => {
      const a = (i / N) * Math.PI * 2 - Math.PI / 2;
      tl.to(t, { x: Math.cos(a) * R, y: Math.sin(a) * R, scale: 1, duration: 1, ease: 'back.out(1.6)' }, 0.7 + i * 0.07);
    });
    tl.to(logo, { scale: 0.6, duration: 1.2, ease: 'power2.inOut' }, 1.1);
    // ring turns, then tightens
    tl.to(prox, { ang: Math.PI * 0.8, duration: 1.8, ease: 'power2.inOut', onUpdate: place }, 2.0);
    tl.to(prox, { r: 0, ang: Math.PI * 1.4, duration: 1.1, ease: 'power3.in', onUpdate: place }, 3.7);
    tl.to(tiles, { scale: 0.55, duration: 1.0, ease: 'power3.in', stagger: 0.02 }, 3.7);
    tl.to(logo, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 3.9);
    tl.to(count, { opacity: 0, duration: 0.4 }, 4.3);
    // merge into one soft sheet
    tl.to(tiles, { opacity: 0, duration: 0.25, ease: 'none' }, 4.7);
    tl.to(sheet, { scale: 1, opacity: 1, duration: 0.6, ease: 'power3.out' }, 4.55);
    tl.to('#warpTurb', { attr: { baseFrequency: '0.003 0.01' }, duration: 2.4, ease: 'sine.inOut' }, 4.55);
    tl.to('#warpMap', { attr: { scale: 0 }, duration: 1.9, ease: 'power2.out' }, 4.75);
    // unfold to full screen
    tl.to(sheet, { width: vw * 1.12, height: vh * 1.12, borderRadius: 0, duration: 1.5, ease: 'expo.inOut' }, 5.2);
  });
})();
