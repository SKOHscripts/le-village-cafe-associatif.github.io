/* =============================================
   LE VILLAGE — saisons.js
   Ambiance de saison : teinte des en-têtes, décor et animation
   =============================================

   La saison est déduite de la date du jour (saisons météorologiques) :
     hiver      décembre, janvier, février
     printemps  mars, avril, mai
     ete        juin, juillet, août
     automne    septembre, octobre, novembre

   Certains jours, un « moment » remplace la saison (voir MOMENTS plus bas).
   Pour ajouter ou décaler un moment, il suffit de modifier ce tableau.

   APERÇU : ajouter ?saison=automne (ou printemps, ete, hiver, lumieres,
   noel, nouvel-an, terre, musique) à l'adresse d'une page pour voir
   l'ambiance correspondante, quelle que soit la date.

   Ce que fait le script :
   - pose html[data-season="…"] : les couleurs sont dans village-shared.css ;
   - ajoute un petit décor dans l'en-tête des pages (.page-hd) ;
   - sur la page d'accueil ([data-season-scene]), anime des particules
     (neige, pétales, lucioles, feuilles…), affiche une pastille de saison
     et un bouton pour mettre l'animation en pause.

   L'animation ne tourne pas si la personne a demandé à réduire les
   mouvements (prefers-reduced-motion), ni quand l'onglet ou le bandeau
   ne sont pas visibles.
   ============================================= */

(function () {

  // ── Moments de l'année (mois 1-12, jour) ─────────────────────
  // Chaque moment dure une à trois semaines autour de la date de la fête,
  // pour que les visiteurs aient le temps de le voir.
  // Les dates de la Fête des Lumières changent un peu chaque année
  // (vers le 8 décembre) : vérifier sur fetedeslumieres.lyon.fr.
  const MOMENTS = [
    { id: 'nouvel-an', from: [12, 31], to: [1, 10] },
    { id: 'lumieres',  from: [11, 28], to: [12, 10] },
    { id: 'noel',      from: [12, 11], to: [12, 30] },
    { id: 'terre',     from: [4, 12],  to: [4, 26] },
    { id: 'musique',   from: [6, 10],  to: [6, 24] },
  ];

  const SEASONS = ['hiver', 'printemps', 'ete', 'automne'];

  const LABELS = new Map([
    ['hiver', { fr: 'L’hiver au Village',            en: 'Winter at Le Village' }],
    ['printemps', { fr: 'Le printemps au Village',            en: 'Spring at Le Village' }],
    ['ete', { fr: 'L’été au Village',              en: 'Summer at Le Village' }],
    ['automne', { fr: 'L’automne au Village',          en: 'Autumn at Le Village' }],
    ['lumieres', { fr: 'Fête des Lumières · Lyon s’illumine', en: 'Festival of Lights · Lyon is glowing' }],
    ['noel', { fr: 'Belles fêtes de fin d’année',   en: 'Happy holidays' }],
    ['nouvel-an', { fr: 'Bonne année au Village !',      en: 'Happy New Year from Le Village!' }],
    ['terre', { fr: 'Jour de la Terre · 22 avril',       en: 'Earth Day · 22 April' }],
    ['musique', { fr: 'Fête de la musique · 21 juin',      en: 'Fête de la Musique · 21 June' }],
  ]);

  const PAUSE_KEY = 'village-season-anim';

  // ── Calcul de l'ambiance ─────────────────────────────────────
  function seasonOf(date) {
    const m = date.getMonth() + 1;
    if (m === 12 || m <= 2) return 'hiver';
    if (m <= 5) return 'printemps';
    if (m <= 8) return 'ete';
    return 'automne';
  }

  function inRange(date, from, to) {
    const v = (date.getMonth() + 1) * 100 + date.getDate();
    const a = from[0] * 100 + from[1];
    const b = to[0] * 100 + to[1];
    return a <= b ? (v >= a && v <= b) : (v >= a || v <= b); // passage d'année
  }

  function momentOf(date) {
    for (const m of MOMENTS) if (inRange(date, m.from, m.to)) return m.id;
    return null;
  }

  function pickAmbiance() {
    try {
      const forced = new URLSearchParams(window.location.search).get('saison');
      if (forced && LABELS.has(forced)) return forced;
    } catch (_) {}
    const now = new Date();
    return momentOf(now) || seasonOf(now);
  }

  const ambiance = pickAmbiance();
  const root = document.documentElement;
  root.dataset.season = ambiance;
  root.dataset.seasonBase = SEASONS.includes(ambiance) ? ambiance : seasonOf(new Date());

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function locale() {
    return window.i18n && window.i18n.locale === 'en' ? 'en' : 'fr';
  }

  function localized(txt) {
    return locale() === 'en' ? txt.en : txt.fr;
  }

  // ── Décor des en-têtes ───────────────────────────────────────
  // Le dessin (flocon, fleur, soleil…) vient de village-shared.css,
  // selon html[data-season] : le script ne pose qu'un conteneur.
  function addOrnaments() {
    document.querySelectorAll('.page-hd').forEach(hd => {
      if (hd.querySelector('.season-ornament')) return;
      const el = document.createElement('span');
      el.className = 'season-ornament';
      el.setAttribute('aria-hidden', 'true');
      hd.prepend(el);
    });
  }

  // ── Particules ───────────────────────────────────────────────
  const randomPool = new Uint32Array(256);
  let randomIndex = randomPool.length;
  function random() {
    if (randomIndex >= randomPool.length) {
      window.crypto.getRandomValues(randomPool);
      randomIndex = 0;
    }
    randomIndex += 1;
    return randomPool[randomIndex - 1] / 4294967296;
  }
  function rand(a, b) { return a + random() * (b - a); }
  function pick(arr) { return arr[Math.floor(random() * arr.length)]; }

  // Halo lumineux pré-dessiné : plus rapide que shadowBlur à chaque image.
  const glowCache = new Map();
  function glowSprite(color) {
    if (glowCache.has(color)) return glowCache.get(color);
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, color);
    grad.addColorStop(0.25, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    glowCache.set(color, c);
    return c;
  }

  function leafPath(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s);
    ctx.closePath();
  }

  // Chaque type : init(p, w, h, first) place la particule ; step(p, dt, t, w, h)
  // la déplace et renvoie false quand elle sort ; draw(ctx, p, t) la dessine.
  const TYPES = {
    snow: {
      init(p, w, h, first) {
        p.x = rand(0, w); p.y = first ? rand(0, h) : rand(-40, -5);
        p.r = rand(1.2, 3.8); p.vy = 14 + p.r * 9; p.amp = rand(8, 28);
        p.f = rand(0.3, 0.9); p.ph = rand(0, 6.28); p.a = rand(0.45, 0.95); p.x0 = p.x;
      },
      step(p, dt, t, w, h) { p.y += p.vy * dt; p.x = p.x0 + Math.sin(t * p.f + p.ph) * p.amp; return p.y < h + 10; },
      draw(ctx, p) {
        ctx.globalAlpha = p.a; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        // Léger contour : la neige reste visible sur le blanc de l'aquarelle.
        ctx.globalAlpha = p.a * 0.35; ctx.strokeStyle = '#14302C'; ctx.lineWidth = 0.8; ctx.stroke();
      },
    },
    sparkle: {
      init(p, w, h) { p.x = rand(0, w); p.y = rand(0, h * 0.75); p.s = rand(2, 4.5); p.ph = rand(0, 6.28); p.f = rand(1, 2.4); p.life = rand(3, 7); p.c = pick(['#FFE7A3', '#F4D27A', '#FFFFFF']); },
      step(p, dt) { p.life -= dt; return p.life > 0; },
      draw(ctx, p, t) {
        const k = Math.max(0, Math.sin(t * p.f + p.ph));
        ctx.globalAlpha = k * 0.9; ctx.fillStyle = p.c;
        const s = p.s * (0.6 + k * 0.6);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s * 2); ctx.lineTo(p.x + s * 0.4, p.y - s * 0.4); ctx.lineTo(p.x + s * 2, p.y);
        ctx.lineTo(p.x + s * 0.4, p.y + s * 0.4); ctx.lineTo(p.x, p.y + s * 2); ctx.lineTo(p.x - s * 0.4, p.y + s * 0.4);
        ctx.lineTo(p.x - s * 2, p.y); ctx.lineTo(p.x - s * 0.4, p.y - s * 0.4); ctx.closePath(); ctx.fill();
      },
    },
    petals: {
      init(p, w, h, first) {
        p.x0 = rand(-40, w); p.y = first ? rand(0, h) : rand(-40, -10);
        p.s = rand(4, 8); p.vy = rand(22, 42); p.vx = rand(8, 22); p.amp = rand(14, 36); p.f = rand(0.5, 1.1); p.ph = rand(0, 6.28);
        p.rot = rand(0, 6.28); p.vr = rand(-1.6, 1.6); p.c = pick(['#F7B8C8', '#FBD3DE', '#FFFFFF', '#F49DB4', '#FCE4EC']); p.a = rand(0.7, 0.95);
      },
      step(p, dt, t, w, h) { p.y += p.vy * dt; p.x0 += p.vx * dt; p.x = p.x0 + Math.sin(t * p.f + p.ph) * p.amp; p.rot += p.vr * dt; return p.y < h + 20 && p.x < w + 30; },
      draw(ctx, p, t) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(t * 1.3 + p.ph)));
        ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.62, 0, 0, 6.283); ctx.fill(); ctx.restore();
      },
    },
    fireflies: {
      init(p, w, h, first) {
        p.x = rand(0, w); p.y = first ? rand(h * 0.15, h) : h + 10; p.vx = rand(-8, 8); p.vy = rand(-16, -5);
        p.r = rand(6, 13); p.ph = rand(0, 6.28); p.f = rand(0.8, 2); p.c = pick(['rgba(255,214,102,1)', 'rgba(255,236,160,1)', 'rgba(214,240,140,1)']);
      },
      step(p, dt, t, w, h) {
        p.vx += rand(-14, 14) * dt; p.vx = Math.max(-14, Math.min(14, p.vx));
        p.x += p.vx * dt; p.y += p.vy * dt; return p.y > -20 && p.x > -20 && p.x < w + 20;
      },
      draw(ctx, p, t) { ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * p.f + p.ph)); const s = p.r * 2; ctx.drawImage(glowSprite(p.c), p.x - s / 2, p.y - s / 2, s, s); },
    },
    leaves: {
      init(p, w, h, first) {
        p.x0 = rand(-20, w); p.y = first ? rand(0, h) : rand(-40, -10);
        p.s = rand(6, 12); p.vy = rand(30, 58); p.amp = rand(20, 50); p.f = rand(0.4, 0.9); p.ph = rand(0, 6.28);
        p.rot = rand(0, 6.28); p.vr = rand(-2, 2); p.c = pick(['#D9822B', '#C4693F', '#E0A030', '#B5452B', '#8A5A2B', '#E8B94A']); p.a = rand(0.75, 0.95);
      },
      step(p, dt, t, w, h) { p.y += p.vy * dt; p.x = p.x0 + Math.sin(t * p.f + p.ph) * p.amp; p.rot += p.vr * dt; return p.y < h + 20; },
      draw(ctx, p) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
        leafPath(ctx, p.s); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -p.s * 0.85); ctx.lineTo(0, p.s * 1.25); ctx.stroke();
        ctx.restore();
      },
    },
    greenleaves: {
      init(p, w, h, first) { TYPES.leaves.init(p, w, h, first); p.c = pick(['#6E9F4B', '#8DBF5A', '#4E7D3A', '#A6D98A']); p.vy *= 0.7; },
      step(p, dt, t, w, h) { return TYPES.leaves.step(p, dt, t, w, h); },
      draw(ctx, p) { TYPES.leaves.draw(ctx, p); },
    },
    lanterns: {
      init(p, w, h, first) {
        p.x0 = rand(0, w); p.y = first ? rand(0, h) : h + rand(5, 40); p.vy = rand(10, 24); p.amp = rand(4, 14); p.f = rand(0.3, 0.7);
        p.ph = rand(0, 6.28); p.r = rand(8, 20); p.c = pick(['rgba(255,190,90,1)', 'rgba(255,214,140,1)', 'rgba(255,160,80,1)', 'rgba(255,236,190,1)']);
      },
      step(p, dt, t) { p.y -= p.vy * dt; p.x = p.x0 + Math.sin(t * p.f + p.ph) * p.amp; return p.y > -30; },
      draw(ctx, p, t) {
        const flick = 0.7 + 0.3 * Math.sin(t * 6 + p.ph) * Math.sin(t * 2.3 + p.ph);
        ctx.globalAlpha = flick; const s = p.r * 2; ctx.drawImage(glowSprite(p.c), p.x - s / 2, p.y - s / 2, s, s);
      },
    },
    confetti: {
      init(p, w, h, first) {
        p.x0 = rand(0, w); p.y = first ? rand(-h * 0.2, h) : rand(-40, -5); p.vy = rand(40, 85); p.amp = rand(10, 30); p.f = rand(0.8, 1.8);
        p.ph = rand(0, 6.28); p.rot = rand(0, 6.28); p.vr = rand(-4, 4); p.w = rand(5, 9); p.h = rand(3, 5);
        p.c = pick(['#F4B63F', '#F9D27A', '#6E9F4B', '#00A3AD', '#C4693F', '#FFFFFF', '#F49DB4']);
      },
      step(p, dt, t, w, h) { p.y += p.vy * dt; p.x = p.x0 + Math.sin(t * p.f + p.ph) * p.amp; p.rot += p.vr * dt; return p.y < h + 10; },
      draw(ctx, p, t) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(t * 4 + p.ph));
        ctx.globalAlpha = 0.9; ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      },
    },
    notes: {
      init(p, w, h, first) {
        p.x0 = rand(0, w); p.y = first ? rand(0, h) : h + 20; p.vy = rand(18, 34); p.amp = rand(10, 26); p.f = rand(0.6, 1.2);
        p.ph = rand(0, 6.28); p.s = rand(16, 28); p.g = pick(['♪', '♫', '♩', '♬']); p.c = pick(['#FFD36B', '#FFFFFF', '#F9D27A', '#F7B8C8']); p.h = h;
      },
      step(p, dt, t) { p.y -= p.vy * dt; p.x = p.x0 + Math.sin(t * p.f + p.ph) * p.amp; return p.y > -30; },
      draw(ctx, p, t) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(t * p.f + p.ph) * 0.3);
        ctx.globalAlpha = Math.min(1, Math.max(0, p.y / (p.h * 0.5))) * 0.85; ctx.fillStyle = p.c;
        ctx.font = p.s + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(p.g, 0, 0); ctx.restore();
      },
    },
    seeds: {
      init(p, w, h, first) {
        p.x = first ? rand(0, w) : rand(-30, w * 0.6); p.y = first ? rand(0, h) : h + 15; p.vx = rand(10, 26); p.vy = rand(-22, -10);
        p.s = rand(5, 9); p.ph = rand(0, 6.28); p.a = rand(0.6, 0.9);
      },
      step(p, dt, t, w) { p.x += p.vx * dt; p.y += p.vy * dt + Math.sin(t + p.ph) * 0.3; return p.y > -20 && p.x < w + 20; },
      draw(ctx, p, t) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(t * 0.8 + p.ph) * 0.4);
        ctx.globalAlpha = p.a; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, p.s * 1.4); ctx.stroke();
        for (let i = 0; i < 7; i++) {
          const ang = -Math.PI / 2 + (i - 3) * 0.32;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * p.s, Math.sin(ang) * p.s); ctx.stroke();
        }
        ctx.fillStyle = '#E7F0DA'; ctx.beginPath(); ctx.arc(0, p.s * 1.4, 1.4, 0, 6.283); ctx.fill(); ctx.restore();
      },
    },
  };

  // Mélange de particules par ambiance : [type, part du total]
  const LAYERS = new Map([
    ['hiver', [[TYPES.snow, 1]]],
    ['noel', [[TYPES.snow, 0.8], [TYPES.sparkle, 0.2]]],
    ['printemps', [[TYPES.petals, 0.85], [TYPES.greenleaves, 0.15]]],
    ['ete', [[TYPES.fireflies, 1]]],
    ['automne', [[TYPES.leaves, 1]]],
    ['lumieres', [[TYPES.lanterns, 0.85], [TYPES.sparkle, 0.15]]],
    ['nouvel-an', [[TYPES.confetti, 0.8], [TYPES.sparkle, 0.2]]],
    ['musique', [[TYPES.notes, 0.55], [TYPES.fireflies, 0.45]]],
    ['terre', [[TYPES.seeds, 0.65], [TYPES.greenleaves, 0.35]]],
  ]);

  function createScene(host) {
    const canvas = document.createElement('canvas');
    canvas.className = 'season-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const overlay = host.querySelector('.hero-overlay');
    if (overlay) overlay.after(canvas); else host.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let w = 0, h = 0, particles = [], raf = 0, last = 0, t = 0;
    let visible = true, paused = false;

    function populate() {
      // Densité : environ une particule pour 7 000 px², entre 50 et 160.
      const total = Math.round(Math.max(50, Math.min(160, (w * h) / 7000)));
      particles = [];
      (LAYERS.get(ambiance) || LAYERS.get('hiver')).forEach(([type, share]) => {
        const n = Math.max(1, Math.round(total * share));
        for (let i = 0; i < n; i++) {
          const p = { type };
          type.init(p, w, h, true);
          particles.push(p);
        }
      });
    }

    function resize() {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      populate();
    }

    function frame(dt) {
      t += dt;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        const T = p.type;
        if (!T.step(p, dt, t, w, h)) T.init(p, w, h, false);
        T.draw(ctx, p, t);
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      frame(dt);
      raf = requestAnimationFrame(loop);
    }

    function sync() {
      const run = visible && !paused && !document.hidden;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
      canvas.classList.toggle('is-paused', paused);
    }

    resize();

    if (reduceMotion) {
      // Une image fixe : le décor reste, sans mouvement.
      frame(0);
      return { setPaused() {}, static: true };
    }

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 200);
    }, { passive: true });

    document.addEventListener('visibilitychange', sync);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        sync();
      }).observe(host);
    }

    sync();

    return {
      setPaused(v) { paused = v; sync(); },
      static: false,
    };
  }

  // ── Pastille et bouton pause (page d'accueil) ────────────────
  function addChip(host) {
    const body = host.querySelector('.hero-body');
    if (!body || body.querySelector('.season-chip')) return;
    const label = LABELS.get(ambiance);
    const chip = document.createElement('p');
    chip.className = 'hero-chip season-chip fin fin-1';
    const dot = document.createElement('span');
    dot.className = 'hero-chip-dot';
    dot.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.dataset.fr = label.fr;
    text.dataset.en = label.en;
    text.textContent = localized(label);
    chip.append(dot, text);
    body.prepend(chip);
  }

  const TOGGLE_TEXT = {
    pause: { fr: 'Mettre en pause l’animation de saison', en: 'Pause the seasonal animation' },
    play:  { fr: 'Relancer l’animation de saison',        en: 'Play the seasonal animation' },
  };
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ICON_PAUSE = [
    ['rect', { x: '6', y: '5', width: '4', height: '14', rx: '1.2' }],
    ['rect', { x: '14', y: '5', width: '4', height: '14', rx: '1.2' }],
  ];
  const ICON_PLAY = [
    ['path', { d: 'M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z' }],
  ];

  function buildIcon(shapes) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    shapes.forEach(([tag, attrs]) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([name, value]) => { node.setAttribute(name, value); });
      svg.appendChild(node);
    });
    return svg;
  }

  function addToggle(host, scene) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'season-toggle';

    function render(paused) {
      const txt = paused ? TOGGLE_TEXT.play : TOGGLE_TEXT.pause;
      btn.replaceChildren(buildIcon(paused ? ICON_PLAY : ICON_PAUSE));
      btn.dataset.frAriaLabel = txt.fr;
      btn.dataset.enAriaLabel = txt.en;
      btn.dataset.frTitle = txt.fr;
      btn.dataset.enTitle = txt.en;
      btn.setAttribute('aria-label', localized(txt));
      btn.setAttribute('title', localized(txt));
      btn.setAttribute('aria-pressed', String(paused));
    }

    let paused = false;
    try { paused = localStorage.getItem(PAUSE_KEY) === 'off'; } catch (_) {}
    render(paused);
    scene.setPaused(paused);

    btn.addEventListener('click', () => {
      paused = !paused;
      try { localStorage.setItem(PAUSE_KEY, paused ? 'off' : 'on'); } catch (_) {}
      render(paused);
      scene.setPaused(paused);
    });

    host.appendChild(btn);
  }

  function init() {
    addOrnaments();
    const host = document.querySelector('[data-season-scene]');
    if (!host) return;
    addChip(host);
    const scene = createScene(host);
    if (scene && !scene.static) addToggle(host, scene);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
