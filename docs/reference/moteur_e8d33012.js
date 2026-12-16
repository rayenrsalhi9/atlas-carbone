/* =============================================================================
   Atlas Carbone — moteur de rendu.

   Aucune dépendance, aucun build. Lit window.COURS (data/cours.js) et projette
   chaque leçon dans une seule <svg> isométrique, comme le site de référence
   décrit dans rea.md.

   Contrat de données (voir l'en-tête de data/cours.js) :
     leçon.cast   -> objets déclarés une fois, positions fixes
     étape.scene  -> { on: [noms du cast], flux: [{from,to,kind}] }
   Le moteur ne décide de rien : il affiche ce que la donnée dit.
   ============================================================================= */

(() => {
  'use strict';

  const COURS = window.COURS;
  const LESSONS = COURS.lessons;
  const MODULES = COURS.modules;

  const CHAPTERS = {
    setup: { label: 'Décor', cls: 'setup' },
    problem: { label: 'Problème', cls: 'problem' },
    insight: { label: 'Résultat', cls: 'insight' },
    technique: { label: 'Méthode', cls: 'technique' },
    tradeoff: { label: 'Arbitrage', cls: 'tradeoff' },
    recap: { label: 'Récapitulatif', cls: 'recap' }
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  const fmt = v => (typeof v === 'number' ? nf.format(v) : v == null ? '—' : String(v));
  const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  const r2 = v => Math.round(v * 100) / 100;

  /* ---------------------------------------------------------------- projection */

  // 2:1, reprise telle quelle de la référence : 14 px par unité en x et y,
  // 7 px de décalage vertical, z retiré directement à l'ordonnée.
  const W = (x, y, z = 0) => [r2(14 * (x + y)), r2(7 * (x - y) - z)];

  const TONES = {
    green:  { t: '#e8f2d9', l: '#cfe3b2', r: '#b3d194' },
    amber:  { t: '#fdf0cf', l: '#f6cd82', r: '#e6b45c' },
    blue:   { t: '#e3edfa', l: '#cfe0f5', r: '#b0c9e6' },
    violet: { t: '#f2ecf9', l: '#e7ddf5', r: '#d0c1e8' },
    rust:   { t: '#fbe2d2', l: '#f3c1a5', r: '#e2a184' },
    slate:  { t: '#efece6', l: '#e2dfd8', r: '#c9c4ba' },
    ink:    { t: '#3a3733', l: '#2a2723', r: '#1d1b18' }
  };

  const FLOW_INK = { power: '#a8801f', goods: '#476a97', data: '#6b4f96', co2: '#4b4740' };

  // icônes 24x24, trait seul — pas d'assets, pas de police d'icônes
  const GLYPHS = {
    factory: '<path d="M3 21V12l5 3V12l5 3V7l8 5v9"/><path d="M3 21h18"/>',
    flame: '<path d="M12 21c3.4 0 5.5-2.2 5.5-5.2C17.5 11 12 3 12 3c-1 3.2-2.2 5.2-3.4 7.4C7.3 12.6 6.5 13.8 6.5 16c0 3 2.1 5 5.5 5z"/>',
    furnace: '<path d="M4 21V9h16v12"/><path d="M4 9l4-4h8l4 4"/><path d="M9 21v-5h6v5"/>',
    truck: '<path d="M2 17V7h11v10"/><path d="M13 10h4l4 4v3h-8"/><circle cx="6.5" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/>',
    snow: '<path d="M12 2v20"/><path d="M3.5 7l17 10"/><path d="M20.5 7l-17 10"/>',
    bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
    pylon: '<path d="M12 2 4 22"/><path d="M12 2l8 20"/><path d="M6 16h12"/><path d="M8.5 9h7"/>',
    contract: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 8h3"/><path d="M9 13h6"/><path d="M9 17h6"/>',
    steam: '<path d="M6 19c0-2 3-2 3-4s-3-2-3-4"/><path d="M12 21c0-2.5 3-2.5 3-5s-3-2.5-3-5"/><path d="M18 19c0-2 3-2 3-4"/>',
    supplier: '<path d="M4 8h16v12H4z"/><path d="M4 8l2-4h12l2 4"/><path d="M9 12h6"/>',
    box: '<path d="M12 3 3 8v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/>',
    client: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
    bin: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 14h10l1-14"/>',
    border: '<path d="M12 2v20" stroke-dasharray="3 4"/><path d="M5 6h4M15 6h4M5 12h4M15 12h4M5 18h4M15 18h4"/>',
    stamp: '<path d="M4 21h16"/><path d="M7 21V12h10v9"/><path d="M9 12V8a3 3 0 0 1 6 0v4"/>',
    file: '<path d="M6 3h8l4 4v14H6z"/><path d="M9 13h6"/><path d="M9 17h6"/>',
    gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4-5"/>',
    bank: '<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M9 21v-6h6v6"/>',
    cloud: '<path d="M6 18a4 4 0 0 1 0-8 5 5 0 0 1 9.5-1.5A4 4 0 0 1 18 18z"/>',
    _: '<rect x="4" y="4" width="16" height="16" rx="3"/>'
  };

  const glyphSvg = (name, cx, cy, size) => {
    const s = r2(size / 24);
    return `<g class="glyph" transform="translate(${r2(cx - size / 2)} ${r2(cy - size / 2)}) scale(${s})">${GLYPHS[name] || GLYPHS._}</g>`;
  };

  function labelSvg(label, x, y, cls = 'label') {
    const lines = (Array.isArray(label) ? label : [label]).filter(Boolean);
    if (!lines.length) return '';
    const spans = lines.map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : 11}">${esc(l)}</tspan>`).join('');
    return `<text class="${cls}" x="${x}" y="${y}">${spans}</text>`;
  }

  /* ------------------------------------------------- primitives d'acteur */

  // Repris de la référence (voir rea.md § acteurs) : un acteur est une fonction
  // qui rend du SVG en coordonnées locales (cellules), avec des détails sur les
  // faces. Le moteur ne connaît aucun acteur.
  const INK = '#1d1b18';
  const VK = Math.SQRT2 * 14;             // px par cellule pour les volumes ronds

  // Repère local d'une face verticale : u en px le long de la face, v en px
  // vers le bas depuis z. fx = face +x, fy = face −y.
  const fx = (x, y, z) => { const [a, b] = W(x, y, z); return `matrix(1 -0.5 0 1 ${a} ${b})`; };
  const fy = (x, y, z) => { const [a, b] = W(x, y, z); return `matrix(1 0.5 0 1 ${a} ${b})`; };

  const poly = list => 'M' + list.map(pt).join(' L ');

  // Contour arrondi d'un polygone. Le rayon est borné à la moitié de l'arête,
  // sinon la courbe dépasse le sommet.
  function round(points, rad = 2) {
    const n = points.length;
    const cut = (from, to) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy) || 1;
      const k = Math.min(rad, len / 2) / len;
      return [from[0] + dx * k, from[1] + dy * k];
    };
    let d = '';
    for (let i = 0; i < n; i++) {
      const prev = points[(i - 1 + n) % n], cur = points[i], next = points[(i + 1) % n];
      const a = cut(cur, prev), b = cut(cur, next);
      d += `${i ? 'L' : 'M'}${r2(a[0])},${r2(a[1])} Q${r2(cur[0])},${r2(cur[1])} ${r2(b[0])},${r2(b[1])} `;
    }
    return d + 'Z';
  }

  // Boîte extrudée : 3 faces + contour. rampe = [dessus, avant, gauche].
  function box(x0, x1, y0, y1, z0, z1, ramp, sw = 1.4, rad = 2) {
    const top = [W(x0, y0, z1), W(x0, y1, z1), W(x1, y1, z1), W(x1, y0, z1)];
    const front = [W(x1, y0, z1), W(x1, y1, z1), W(x1, y1, z0), W(x1, y0, z0)];
    const left = [W(x0, y0, z1), W(x1, y0, z1), W(x1, y0, z0), W(x0, y0, z0)];
    const outline = [W(x0, y0, z1), W(x0, y1, z1), W(x1, y1, z1), W(x1, y1, z0), W(x1, y0, z0), W(x0, y0, z0)];
    return `<path d="${round(left, rad)}" fill="${ramp[2]}"/>
      <path d="${round(front, rad)}" fill="${ramp[1]}"/>
      <path d="${round(top, rad)}" fill="${ramp[0]}"/>
      <path d="${round(outline, rad)}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }

  // Cylindre vertical : corps, chapeau, ombre portée incluse.
  function cyl(x, y, rad, z0, z1, body, cap, sw = 1.4) {
    const w = VK * rad, h = w / 2, [cx, cy] = W(x, y, z0), top = r2(cy - (z1 - z0));
    return `<path d="M${r2(cx - w)},${top} V${r2(cy)} A${r2(w)},${r2(h)} 0 0 0 ${r2(cx + w)},${r2(cy)} V${top} Z" fill="${body}"/>
      <path d="M${r2(cx - w)},${top} V${r2(cy)} A${r2(w)},${r2(h)} 0 0 0 ${r2(cx + w)},${r2(cy)} V${top}" fill="none" stroke="${INK}" stroke-width="${sw}"/>
      <ellipse cx="${r2(cx)}" cy="${top}" rx="${r2(w)}" ry="${r2(h)}" fill="${cap}" stroke="${INK}" stroke-width="${sw}"/>`;
  }

  function shadow(x, y, rx) {
    const [cx, cy] = W(x, y, 0);
    return `<ellipse cx="${r2(cx)}" cy="${r2(cy + 3)}" rx="${r2(rx)}" ry="${r2(rx / 2)}" fill="#6b5236" opacity=".2" filter="url(#blur-s)"/>`;
  }

  // Étiquette aux pieds : pastille papier, trait d'encre, ombre dure, icône.
  function pillSvg(label, x, y, icon) {
    const text = String(label);
    const w = r2(18 + text.length * 6.3 + (icon ? 16 : 0));
    const x0 = r2(x - w / 2), y0 = r2(y - 6.5);
    return `<rect x="${r2(x0 + 1.5)}" y="${r2(y0 + 2)}" width="${w}" height="21" rx="10.5" class="pill-shadow"/>
      <rect x="${x0}" y="${y0}" width="${w}" height="21" rx="10.5" class="pill-body"/>
      ${icon ? glyphSvg(icon, r2(x0 + 11), r2(y0 + 10.5), 12) : ''}
      <text class="pill-text" x="${r2(icon ? x + 7.5 : x)}" y="${r2(y0 + 14.6)}">${esc(text)}</text>`;
  }

  /* ------------------------------------------------------ registre d'acteurs */

  const MODELS = {
    // Halle 4,1 × 2,8 cellules, murs 30 px, cheminée 68 px, toit plat meublé.
    // Coordonnées locales : origine au (x, y) de l'acteur.
    // Une pente de toit fuit l'axe de la caméra (y_screen = 7(x−y) − z) : on
    // reste sur du plat + volumes, comme la référence.
    usine(it) {
      const X0 = 0.2, X1 = 4.3, Y0 = 0.35, Y1 = 3.15, H = 30;
      const CX = 0.95, CY = 0.95;                     // cheminée, premier plan gauche
      const win = it.state === 'off' ? '#d9d3c9' : '#f6d27a';
      const plaster = ['#eae4d9', '#e3d9cb', '#d2c6b5'];
      const glass = '#c3d4da';
      let s = shadow((X0 + X1) / 2, (Y0 + Y1) / 2, 48);

      // cheminée, deux bagues
      s += cyl(CX, CY, 0.34, 0, 68, '#e6ddd0', '#cfc7b9');
      for (const z of [48, 58]) {
        const w = VK * 0.34, [cx, cy] = W(CX, CY, z);
        s += `<path d="M${r2(cx - w)},${r2(cy)} A${r2(w)},${r2(w / 2)} 0 0 0 ${r2(cx + w)},${r2(cy)}" fill="none" stroke="${INK}" stroke-width="1.1"/>`;
      }

      s += box(X0, X1, Y0, Y1, 0, H, plaster);

      // toit : deux lanterneaux vitrés + une gaine d'extraction
      s += box(1.55, 3.15, 0.7, 1.25, H, H + 3, [glass, '#b6c9d1', '#9fb5bf'], 1.1, 0.8);
      s += box(1.55, 3.15, 1.55, 2.1, H, H + 3, [glass, '#b6c9d1', '#9fb5bf'], 1.1, 0.8);
      s += box(2.75, 3.35, 2.35, 2.9, H, H + 9, ['#4a5160', '#3b4252', '#2e3440'], 1.2, 0.8);

      // façade +x : trois fenêtres + grille
      s += `<g transform="${fx(X1, Y0, H)}">`;
      for (let i = 0; i < 3; i++) {
        const u = 4 + i * 11;
        s += `<rect x="${u}" y="9" width="7" height="9" rx="1" fill="${win}" stroke="${INK}" stroke-width=".8"/>
          <path d="M${u + 3.5},9 V18" stroke="${INK}" stroke-width=".6" opacity=".5"/>`;
      }
      s += `<rect x="4" y="22" width="9" height="5" rx="1" fill="#d2c6b5" stroke="${INK}" stroke-width=".8"/>
        <path d="M4,24.5 H13 M4,26.5 H13" stroke="${INK}" stroke-width=".6" opacity=".45"/></g>`;

      // façade −y : bandeau, 3 fenêtres, enseigne, rideau métallique
      s += `<g transform="${fy(X0, Y0, H)}">`;
      s += `<rect x="0" y="0" width="57.4" height="4" fill="#d2c6b5" opacity=".8"/>`;
      for (let i = 0; i < 3; i++) {
        const u = 5 + i * 11;
        s += `<rect x="${u}" y="9" width="7" height="9" rx="1" fill="${win}" stroke="${INK}" stroke-width=".8"/>
          <path d="M${u + 3.5},9 V18" stroke="${INK}" stroke-width=".6" opacity=".5"/>`;
      }
      s += `<rect x="5" y="22.5" width="18" height="5" rx="1.2" fill="#e9e3d8" stroke="${INK}" stroke-width=".8"/>
        <path d="M7,25 H14 M16,25 H21" stroke="${INK}" stroke-width="1.2" opacity=".55"/>`;
      s += `<rect x="43" y="12" width="12" height="18" rx="1" fill="#c9bfae" stroke="${INK}" stroke-width=".9"/>`;
      for (let i = 1; i < 6; i++) s += `<path d="M43,${r2(12 + i * 3)} H55" stroke="${INK}" stroke-width=".5" opacity=".45"/>`;
      s += `</g>`;

      return {
        svg: s,
        icon: 'factory',
        top: W(2.25, 1.4, 40),
        cx: (X0 + X1) / 2,
        cy: (Y0 + Y1) / 2,
        bounds: [14 * (X0 + Y0) - 14, -84, 14 * (X1 + Y1) + 14, 7 * (X1 - Y0) + 34]
      };
    }
  };

  /* ------------------------------------------------------------ boîte isométrique */

  function boxPoints(it) {
    const { x, y, s, h } = it;
    return {
      A: W(x, y, h), B: W(x + s, y, h), C: W(x + s, y + s, h), D: W(x, y + s, h),
      A0: W(x, y, 0), D0: W(x, y + s, 0), C0: W(x + s, y + s, 0)
    };
  }

  const pt = p => `${p[0]},${p[1]}`;

  // point d'accroche d'un objet : dessus d'une boîte, pastille d'une figurine…
  function anchorOf(it) {
    if (it.kind === 'block') return W(it.x + it.s / 2, it.y + it.s / 2, it.h);
    if (it.kind === 'figure') return W(it.x, it.y, 30);
    if (it.kind === 'prop') {
      const m = (MODELS[it.model] || MODELS.usine)(it);
      const [ox, oy] = W(it.x, it.y, 0);
      return [r2(ox + m.top[0]), r2(oy + m.top[1])];
    }
    return W(it.x, it.y, it.z ?? 26);
  }

  const depthOf = it => it.x - it.y;

  function drawBlock(name, it, labels) {
    const tone = TONES[it.tone] || TONES.slate;
    const { A, B, C, D, A0, D0, C0 } = boxPoints(it);
    const [gx, gy] = W(it.x + it.s / 2, it.y + it.s / 2, it.h);
    const [bx, by] = W(it.x + it.s / 2, it.y + it.s / 2, 0);
    const size = Math.max(13, Math.min(26, it.s * 6));
    if (it.label) labels.push([name, labelSvg(it.label, bx, by + 15)]);
    return `<g class="cast" data-cast="${name}">
      <ellipse class="spot" cx="${bx}" cy="${r2(by + 1)}" rx="${r2(it.s * 11)}" ry="${r2(it.s * 3.6)}"></ellipse>
      <polygon class="face" points="${pt(A)} ${pt(D)} ${pt(D0)} ${pt(A0)}" fill="${tone.l}"></polygon>
      <polygon class="face" points="${pt(D)} ${pt(C)} ${pt(C0)} ${pt(D0)}" fill="${tone.r}"></polygon>
      <polygon class="face" points="${pt(A)} ${pt(B)} ${pt(C)} ${pt(D)}" fill="${tone.t}"></polygon>
      ${glyphSvg(it.glyph, gx, gy, size)}
    </g>`;
  }

  function drawFigure(name, it, labels) {
    const tone = TONES[it.tone] || TONES.slate;
    const [gx, gy] = W(it.x, it.y, 0);
    const top = r2(gy - 32);
    if (it.label) labels.push([name, labelSvg(it.label, gx, gy + 17, 'label label--sm')]);
    return `<g class="cast" data-cast="${name}">
      <ellipse class="spot" cx="${gx}" cy="${r2(gy + 2)}" rx="12" ry="4.5"></ellipse>
      <line class="edge" x1="${gx}" y1="${r2(gy - 1)}" x2="${gx}" y2="${r2(top + 10)}"></line>
      <circle cx="${gx}" cy="${top}" r="12.5" fill="${tone.t}" stroke="var(--ink)" stroke-width="1"></circle>
      ${glyphSvg(it.glyph, gx, top, 15)}
    </g>`;
  }

  function drawPlume(name, it, labels) {
    const [bx, by] = W(it.x, it.y, it.z ?? 26);
    let d = `M ${bx} ${by}`;
    for (let i = 1; i <= 4; i++) {
      const y = by - i * 19;
      d += ` C ${r2(bx + 9)} ${r2(y + 12)}, ${r2(bx - 9)} ${r2(y + 4)}, ${r2(bx + 2)} ${r2(y - 3)}`;
    }
    const top = by - 76;
    if (it.label) labels.push([name, labelSvg(it.label, r2(bx + 2), r2(top - 10), 'label label--sm')]);
    return `<g class="cast" data-cast="${name}">
      <path class="plume" d="${d}"></path>
      <circle cx="${r2(bx + 8)}" cy="${r2(top)}" r="4.6" fill="#d9d3c9"></circle>
      <circle cx="${r2(bx - 8)}" cy="${r2(top + 12)}" r="3.2" fill="#d9d3c9"></circle>
    </g>`;
  }

  function drawTag(name, it) {
    const [tx, ty] = W(it.x, it.y, it.z ?? 6);
    const tone = TONES[it.tone] || TONES.slate;
    const text = String(it.label || '');
    const w = 16 + text.length * 6.1;
    const fg = it.tone === 'ink' ? 'var(--paper)' : 'var(--ink)';
    return `<g class="cast" data-cast="${name}">
      <rect x="${r2(tx - w / 2)}" y="${r2(ty - 10)}" width="${r2(w)}" height="19" rx="9.5"
            fill="${tone.t}" stroke="var(--ink)" stroke-width="1"></rect>
      <text class="tagtext" x="${tx}" y="${r2(ty + 3.5)}" style="fill:${fg}">${esc(text)}</text>
    </g>`;
  }

  function drawProp(name, it, labels) {
    const m = (MODELS[it.model] || MODELS.usine)(it);
    const [ox, oy] = W(it.x, it.y, 0);
    if (it.label) {
      const [lx, ly] = W(m.cx, m.cy, 0);
      labels.push([name, pillSvg(it.label, r2(ox + lx), r2(oy + ly + 14), m.icon)]);
    }
    return `<g class="cast" data-cast="${name}"><g transform="translate(${ox} ${oy})">${m.svg}</g></g>`;
  }

  function draw(name, it, labels) {
    if (it.kind === 'figure') return drawFigure(name, it, labels);
    if (it.kind === 'plume') return drawPlume(name, it, labels);
    if (it.kind === 'tag') return drawTag(name, it);
    if (it.kind === 'prop') return drawProp(name, it, labels);
    return drawBlock(name, it, labels);
  }

  /* ------------------------------------------------------------------- flux */

  const flowKey = f => `${f.from}>${f.to}>${f.kind || 'power'}`;

  function drawFlow(key, f, lesson) {
    const a = lesson.cast[f.from], b = lesson.cast[f.to];
    if (!a || !b) return '';
    const [ax, ay] = anchorOf(a), [bx, by] = anchorOf(b);
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.min(72, len * 0.2);
    const mx = r2((ax + bx) / 2 - (dy / len) * k);
    const my = r2((ay + by) / 2 + (dx / len) * k);
    const kind = f.kind || 'power';
    return `<path class="flow flow--${kind}" data-flow="${key}" marker-end="url(#arrow-${kind})"
      d="M ${ax} ${ay} Q ${mx} ${my} ${bx} ${by}"></path>`;
  }

  /* ------------------------------------------------------------------- scène */

  function bounds(lesson) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const add = (x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
    for (const it of Object.values(lesson.cast)) {
      if (it.kind === 'block') {
        for (const p of Object.values(boxPoints(it))) add(p[0], p[1] + 22);
      } else if (it.kind === 'prop') {
        const m = (MODELS[it.model] || MODELS.usine)(it);
        const [ox, oy] = W(it.x, it.y, 0);
        add(ox + m.bounds[0], oy + m.bounds[1]);
        add(ox + m.bounds[2], oy + m.bounds[3]);
      } else if (it.kind === 'tag') {
        const [x, y] = W(it.x, it.y, it.z ?? 6);
        add(x - 30, y + 16);
        add(x + 30, y - 16);
      } else {
        const [x, y] = W(it.x, it.y, 0);
        add(x - 26, y + 22);
        add(x + 26, y - 100);
      }
    }
    if (!isFinite(x0)) return [-260, -180, 520, 360];

    x0 -= 40; x1 += 40; y0 -= 50; y1 += 32;
    let w = x1 - x0, h = y1 - y0;
    if (w < 330) { x0 -= (330 - w) / 2; w = 330; }
    if (h < 230) { y0 -= (230 - h) / 2; h = 230; }
    return [r2(x0), r2(y0), r2(w), r2(h)];
  }

  function buildStage(lesson) {
    const items = Object.entries(lesson.cast)
      .map(([name, it]) => ({ name, it }))
      .sort((a, b) => depthOf(a.it) - depthOf(b.it));

    const labels = [];
    const props = items.map(({ name, it }) => draw(name, it, labels)).join('');

    const flows = new Map();
    for (const s of lesson.steps) for (const f of s.scene.flux || []) {
      const k = flowKey(f);
      if (!flows.has(k)) flows.set(k, drawFlow(k, f, lesson));
    }

    const [vx, vy, vw, vh] = bounds(lesson);
    const cx = r2(vx + vw / 2), cy = r2(vy + vh / 2);
    const rad = r2(Math.hypot(vw, vh) / 2);

    const defs = `<defs>
      <filter id="blur-s" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.2"></feGaussianBlur>
      </filter>
      <pattern id="iso" width="28" height="14" patternUnits="userSpaceOnUse">
        <path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="rgba(29,27,24,.10)" stroke-width=".7"></path>
      </pattern>
      <radialGradient id="fade" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${rad}">
        <stop offset=".45" stop-color="#fff"></stop>
        <stop offset="1" stop-color="#fff" stop-opacity="0"></stop>
      </radialGradient>
      <mask id="fademask">
        <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="url(#fade)"></rect>
      </mask>
      ${Object.entries(FLOW_INK).map(([k, c]) =>
        `<marker id="arrow-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
           <path d="M0 1 L9 5 L0 9" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path>
         </marker>`).join('')}
    </defs>`;

    return `<svg viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label="Schéma isométrique : ${esc(lesson.title)}">
      ${defs}
      <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="url(#iso)" mask="url(#fademask)"></rect>
      ${props}
      ${[...flows.values()].join('')}
      ${labels.map(([n, svg]) => `<g class="cast" data-cast="${n}">${svg}</g>`).join('')}
    </svg>`;
  }

  /* ------------------------------------------------------------------ état */

  const STORE_KEY = 'atlas-carbone.v1';
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { seen = {}; }
  const saveSeen = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(seen)); } catch (e) { /* stockage indisponible */ } };

  let li = 0, si = 0, playing = true;
  const cache = new Map();

  const lessonAt = i => LESSONS[i];
  const totalSteps = LESSONS.reduce((a, l) => a + l.steps.length, 0);
  const totalSeen = () => LESSONS.reduce((a, l) => a + Math.min(seen[l.id] || 0, l.steps.length), 0);
  const moduleOf = l => MODULES.find(m => m.lessons.includes(l.id)) || MODULES[0];

  /* --------------------------------------------------------------- sommaire */

  function renderSide() {
    const activeId = LESSONS[li].id;
    const activeMod = moduleOf(LESSONS[li]).id;

    let html = `<div class="side__head"><span>Cours</span><span class="count">${totalSeen()}/${totalSteps}</span></div><nav class="mods">`;

    for (const m of MODULES) {
      const ls = m.lessons.map(id => LESSONS.find(l => l.id === id)).filter(Boolean);
      const done = ls.reduce((a, l) => a + Math.min(seen[l.id] || 0, l.steps.length), 0);
      const total = ls.reduce((a, l) => a + l.steps.length, 0);
      const open = m.id === activeMod;

      html += `<button class="mod" type="button" data-mod aria-expanded="${open}">
        <span class="mod__num">${m.num}</span>
        <span class="mod__t">${esc(m.title)}</span>
        <span class="mod__n">${done}/${total}</span>
      </button>`;

      html += `<ul class="lessons"${open ? '' : ' hidden'}>`;
      for (const l of ls) {
        const s = Math.min(seen[l.id] || 0, l.steps.length);
        const on = l.id === activeId ? ' is-active' : '';
        html += `<li><a class="lesson${on}" href="#/${l.id}/1">
          <span class="lesson__t">${esc(l.title)}</span>
          <span class="lesson__m">${s}/${l.steps.length}</span>
        </a></li>`;
      }
      html += `</ul>`;
    }

    html += `</nav>`;
    const side = $('#side');
    side.innerHTML = html;

    side.querySelectorAll('[data-mod]').forEach(btn => {
      btn.addEventListener('click', () => {
        const list = btn.nextElementSibling;
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        list.hidden = open;
      });
    });
  }

  /* ------------------------------------------------------------------- rail */

  function railHtml(lesson, step, idx) {
    const ch = CHAPTERS[step.chapter] || CHAPTERS.technique;
    const last = idx === lesson.steps.length - 1;

    const goals = (lesson.goals || []).map(g => {
      const done = idx + 1 >= g.step;
      return `<li class="${done ? 'done' : ''}"><span class="box">${done ? '✓' : ''}</span><span>${esc(g.text)}</span></li>`;
    }).join('');

    return `
      <div class="rail__top">
        <span class="badge badge--${ch.cls}">${ch.label}</span>
        <span class="rail__count">Étape ${idx + 1} / ${lesson.steps.length}</span>
      </div>

      <h2>${esc(step.title)}</h2>

      <div class="rail__body">
        ${step.body.map(p => `<p>${esc(p)}</p>`).join('')}
      </div>

      ${step.callout ? `<div class="callout callout--${esc(step.callout.kind)}">${esc(step.callout.text)}</div>` : ''}

      ${step.changes && step.changes.length
        ? `<ul class="changes">${step.changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`
        : ''}

      <div class="railnav">
        <a class="btn" href="#/${lesson.id}/${Math.max(1, idx)}" ${idx === 0 ? 'aria-disabled="true"' : ''}>← Précédent</a>
        ${last
          ? `<span class="btn" aria-disabled="true">Fin de la leçon</span>`
          : `<a class="btn" href="#/${lesson.id}/${idx + 2}">Suivant →</a>`}
      </div>

      <p class="keys"><kbd>←</kbd> <kbd>→</kbd> étape · <kbd>espace</kbd> pause · <kbd>↵</kbd> rejouer</p>

      ${last ? `
        <div class="quiz" data-quiz>
          <p class="quiz__q">${esc(lesson.quiz.question)}</p>
          <div class="quiz__opts">
            ${lesson.quiz.options.map((o, i) => `<button type="button" data-opt="${i}">${esc(o)}</button>`).join('')}
          </div>
          <p class="quiz__fb" hidden></p>
        </div>` : ''}

      ${goals ? `<div class="goals"><div class="goals__t">Objectifs</div><ul>${goals}</ul></div>` : ''}
    `;
  }

  function wireQuiz(lesson) {
    const quiz = $('[data-quiz]');
    if (!quiz) return;
    const fb = $('.quiz__fb', quiz);
    quiz.querySelectorAll('[data-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = Number(btn.dataset.opt);
        const ok = picked === lesson.quiz.answer;
        quiz.querySelectorAll('[data-opt]').forEach(b => {
          const i = Number(b.dataset.opt);
          b.classList.toggle('is-right', i === lesson.quiz.answer);
          b.classList.toggle('is-wrong', i === picked && !ok);
        });
        fb.hidden = false;
        fb.textContent = ok
          ? 'Exact.'
          : `Pas tout à fait — la réponse est « ${lesson.quiz.options[lesson.quiz.answer]} ».`;
      });
    });
  }

  /* ------------------------------------------------------------------ rendu */

  function applyStep(lesson, step) {
    const on = new Set(step.scene.on || []);
    document.querySelectorAll('[data-cast]').forEach(n => n.classList.toggle('on', on.has(n.dataset.cast)));

    const flows = new Set((step.scene.flux || []).map(flowKey));
    document.querySelectorAll('[data-flow]').forEach(n => n.classList.toggle('on', flows.has(n.dataset.flow)));

    // indicateurs : mêmes chiffres que le texte et le schéma
    $('#metrics').innerHTML = lesson.metrics.map(m => {
      const v = step.values ? step.values[m.key] : undefined;
      return `<div class="chip"><span class="chip__v">${esc(fmt(v))}${m.unit ? ' ' + esc(m.unit) : ''}</span>
        <span class="chip__l">${esc(m.label)}</span></div>`;
    }).join('');
  }

  function renderFrame(lesson) {
    if (!cache.has(lesson.id)) cache.set(lesson.id, buildStage(lesson));
    const frame = $('#frame');
    if (frame.dataset.lesson !== lesson.id) {
      frame.innerHTML = cache.get(lesson.id);
      frame.dataset.lesson = lesson.id;
    }
  }

  function renderStepBar(lesson) {
    const bar = $('#stepbar');
    bar.innerHTML = lesson.steps.map((s, i) => {
      const cls = i === si ? ' is-active' : i < si ? ' is-done' : '';
      return `<li><button type="button" class="step${cls}" data-step="${i}">
        <span class="step__n">${i + 1}</span><span>${esc(s.short || i + 1)}</span>
      </button></li>`;
    }).join('');

    bar.querySelectorAll('[data-step]').forEach(b => {
      b.addEventListener('click', () => goto(li, Number(b.dataset.step)));
    });

    const act = $('.step.is-active', bar);
    if (act) {
      const b = bar.getBoundingClientRect(), a = act.getBoundingClientRect();
      bar.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
    }
  }

  function render(i, j) {
    li = Math.max(0, Math.min(LESSONS.length - 1, i));
    const lesson = lessonAt(li);
    si = Math.max(0, Math.min(lesson.steps.length - 1, j));
    const step = lesson.steps[si];
    const mod = moduleOf(lesson);
    const modLessons = mod.lessons.map(id => LESSONS.find(l => l.id === id)).filter(Boolean);
    const nInMod = modLessons.findIndex(l => l.id === lesson.id) + 1;

    $('#crumbs').innerHTML = `<b>${mod.num}. ${esc(mod.title)}</b> · Leçon ${nInMod} sur ${modLessons.length}`;
    $('#lessonTitle').textContent = lesson.title;
    $('#lessonSummary').textContent = lesson.summary;

    $('#legend').innerHTML = (lesson.legend || []).map(([g, label]) =>
      `<span class="legend__i"><svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">${glyphSvg(g, 6.5, 6.5, 13)}</svg>${esc(label)}</span>`).join('');

    seen[lesson.id] = Math.max(seen[lesson.id] || 0, si + 1);
    saveSeen();

    renderSide();
    renderFrame(lesson);
    applyStep(lesson, step);
    renderStepBar(lesson);

    $('#rail').innerHTML = railHtml(lesson, step, si);
    wireQuiz(lesson);

    document.title = `${step.title} · Atlas Carbone`;
  }

  /* ------------------------------------------------------------- navigation */

  function goto(i, j) {
    const lesson = lessonAt(Math.max(0, Math.min(LESSONS.length - 1, i)));
    const step = Math.max(0, Math.min(lesson.steps.length - 1, j));
    const url = `#/${lesson.id}/${step + 1}`;
    if (location.hash === url) render(i, step);
    else location.hash = url;
  }

  function readHash() {
    const m = /^#\/([a-z0-9-]+)(?:\/(\d+))?/i.exec(location.hash);
    if (!m) return [0, 0];
    const i = LESSONS.findIndex(l => l.id === m[1]);
    if (i < 0) return [0, 0];
    return [i, m[2] ? Number(m[2]) - 1 : 0];
  }

  function setPlaying(v) {
    playing = v;
    document.body.classList.toggle('paused', !playing);
    const btn = $('#play');
    btn.textContent = playing ? 'Pause' : 'Lecture';
    btn.setAttribute('aria-pressed', String(!playing));
  }

  document.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goto(li, si + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goto(li, si - 1); }
    else if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
    else if (e.key === 'Enter') { replay(); }
    else if (e.key === 'Home') { goto(li, 0); }
    else if (e.key === 'End') { goto(li, lessonAt(li).steps.length - 1); }
  });

  function replay() {
    document.querySelectorAll('#frame .flow, #frame .plume').forEach(n => {
      n.style.animation = 'none';
      void n.getBoundingClientRect();
      n.style.animation = '';
    });
    setPlaying(true);
  }

  $('#play').addEventListener('click', () => setPlaying(!playing));
  $('#replay').addEventListener('click', replay);

  window.addEventListener('hashchange', () => {
    const [i, j] = readHash();
    render(i, j);
  });

  /* ------------------------------------------------------------------ départ */

  if (!/^#\//.test(location.hash)) {
    history.replaceState(null, '', `#/${LESSONS[0].id}/1`);
  }
  const [i0, j0] = readHash();
  setPlaying(true);
  render(i0, j0);

  $('#topMeta').textContent =
    `${LESSONS.length} leçons · ${totalSteps} étapes${COURS.factors ? ` · ${COURS.factors.length} facteurs` : ''}`;
})();
