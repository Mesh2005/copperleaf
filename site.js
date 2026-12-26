{
  const cfg = window.COPPER_LEAF;
  const $ = id => document.getElementById(id);
  let choice = null;
  try { choice = localStorage.getItem('motion'); } catch {}
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches && cfg.motion !== 'full';
  const still = choice ? choice === 'off' : calm;
  document.documentElement.classList.toggle('still', still);
  $('motion').textContent = still ? 'Turn motion on' : 'Turn motion off';
  $('motion').addEventListener('click', () => {
    try { localStorage.setItem('motion', still ? 'on' : 'off'); } catch {}
    location.reload();
  });

  // Header
  const top = $('top');
  const onScroll = () => top.classList.toggle('solid', scrollY > 80);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // The menu. A sheet drops over the page and the icons fly out of the button to their places.
  // Pointing at an icon shows a photo of that part of the hotel. Choosing one moves the page
  // behind the sheet, so the sheet lifts on the new place.
  const root = document.documentElement;
  const menu = $('menu'), dock = $('nav'), veil = $('veil'), cloud = $('cloud');
  const dots = [...dock.querySelectorAll('.dot')];
  const pics = dots.map(() => cloud.firstElementChild.appendChild(document.createElement('img')));
  let lenis = null;
  $('veilWa').href = 'https://wa.me/' + cfg.whatsapp;
  $('veilMail').href = 'mailto:' + cfg.email;
  $('veilMail').textContent = cfg.email;

  const tell = k => {
    dots.forEach((d, i) => d.classList.toggle('told', i === k));
    pics.forEach((p, i) => p.classList.toggle('on', i === k));
    root.classList.toggle('telling', k >= 0);
    if (k >= 0) cloud.lastElementChild.textContent = dots[k].dataset.line;
  };
  const isOpen = () => root.classList.contains('spread');
  const setMenu = open => {
    if (open === isOpen()) return;
    if (open) {
      const m = menu.getBoundingClientRect(), box = dock.getBoundingClientRect();
      const mid = scrollY + innerHeight / 2;
      let here = 0;
      dots.forEach((d, i) => {
        const icon = d.firstElementChild;
        d.style.setProperty('--fx', m.left + m.width / 2 - box.left - d.offsetLeft - icon.offsetLeft - icon.offsetWidth / 2 + 'px');
        d.style.setProperty('--fy', m.top + m.height / 2 - box.top - d.offsetTop - icon.offsetTop - icon.offsetHeight / 2 + 'px');
        if (i && $(d.hash.slice(1)).getBoundingClientRect().top + scrollY < mid) here = i;
        if (!pics[i].src) { pics[i].alt = ''; pics[i].src = d.dataset.pic; }
      });
      dots.forEach((d, i) => { if (i === here) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      lenis?.stop();
    } else {
      tell(-1);
      lenis?.start();
    }
    root.classList.toggle('spread', open);
    menu.setAttribute('aria-expanded', open);
    menu.firstElementChild.textContent = open ? 'Close' : 'Menu';
    dock.inert = veil.inert = !open;
  };
  dock.inert = veil.inert = true;
  menu.addEventListener('click', () => setMenu(!isOpen()));
  // The logo goes back to the top of the page
  document.querySelector('.brand').addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    setMenu(false);
    if (lenis) lenis.scrollTo(0, scrollY > 3 * innerHeight ? { immediate: true, force: true } : { duration: 1.4, force: true });
    else scrollTo({ top: 0, behavior: 'instant' });
  });
  veil.addEventListener('click', e => { if (!e.target.closest('a')) setMenu(false); });
  dots.forEach((d, k) => {
    d.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') tell(k); });
    d.addEventListener('focus', () => { if (d.matches(':focus-visible')) tell(k); });
    d.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const to = k ? $(d.hash.slice(1)) : document.body;
      const h = k && to.querySelector('h2');
      const y = k ? Math.min(to.getBoundingClientRect().top, h.getBoundingClientRect().top - 104) + scrollY : 0;
      setMenu(false);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else scrollTo({ top: y, behavior: 'instant' });
      history.replaceState(null, '', k ? d.hash : location.pathname + location.search);
      if (k) { to.tabIndex = -1; to.focus({ preventScroll: true }); } else menu.focus({ preventScroll: true });
    });
  });
  dock.addEventListener('pointerleave', () => tell(-1));
  for (const n of [dock, veil]) for (const t of ['wheel', 'touchmove']) n.addEventListener(t, e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { setMenu(false); menu.focus(); } });

  // Slow connections and small computers get photos instead of the film, and fewer leaves
  const net = navigator.connection || {};
  const slow = !!net.saveData || /(^|-)[23]g$/.test(net.effectiveType || '');
  const small = slow || (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2;

  // Opening film: a portrait cut for phones, a wide cut for everything else
  const film = $('film');
  const toggle = $('filmToggle');
  const tall = matchMedia('(max-aspect-ratio: 4/5)').matches;
  $('filmStill').src = tall ? 'assets/hero-poster-mobile.webp' : 'assets/hero-poster.webp';
  film.poster = tall ? 'assets/hero-poster-mobile.webp' : 'assets/hero-poster.webp';
  film.defaultPlaybackRate = film.playbackRate = 0.85; // a little slower and calmer
  if (slow) document.documentElement.classList.add('nofilm');
  else film.src = tall || small || innerWidth <= 760 ? 'assets/hero-mobile.mp4' : 'assets/hero.mp4';
  const label = () => { toggle.textContent = film.paused ? 'Play film' : 'Pause film'; };
  film.addEventListener('play', label);
  film.addEventListener('pause', label);
  let wanted = false, inView = true, resets = 0;
  const run = () => { if (wanted && inView && !document.hidden) film.play().catch(label); };
  toggle.addEventListener('click', () => {
    wanted = film.paused;
    if (wanted) run(); else film.pause();
  });
  label();
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    if (inView) run(); else film.pause();
  }).observe($('hero'));
  document.addEventListener('visibilitychange', run);

  // If the film cannot be shown, a photo of the hotel takes its place
  const giveUp = () => { document.documentElement.classList.add('nofilm'); wanted = false; film.pause(); };
  film.addEventListener('error', giveUp);
  // When the computer resets its graphics (after sleep, for example) the film can come back black: start it again
  const restartFilm = () => {
    if (++resets > 2) return giveUp();
    const at = film.currentTime;
    film.load();
    film.playbackRate = 0.85;
    film.addEventListener('loadedmetadata', () => { film.currentTime = at; run(); }, { once: true });
  };
  let lastAt = 0, stuck = 0;
  setInterval(() => {
    if (film.paused || document.hidden || !wanted) { stuck = 0; return; }
    stuck = film.currentTime === lastAt ? stuck + 1 : 0;
    lastAt = film.currentTime;
    if (stuck === 3) { stuck = 0; restartFilm(); }
  }, 2000);

  // Rooms
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const photos = [], rows = [];
  const pinned = () => !still && matchMedia('(min-width: 1001px) and (min-height: 760px)').matches;
  let shown = -1;
  const show = i => {
    if (i === shown) return;
    photos.forEach((p, k) => { p.classList.toggle('was', k === shown); p.classList.toggle('on', k === i); });
    rows.forEach((r, k) => {
      r.classList.toggle('on', k === i);
      r.querySelector('button').setAttribute('aria-expanded', k === i);
    });
    shown = i;
  };
  cfg.rooms.forEach((r, i) => {
    const pic = el('img');
    if (r.photo.includes('room-suite')) { pic.sizes = '(max-width:760px) 105vw, 60vw'; pic.srcset = 'assets/room-suite-1280.webp 1280w, assets/room-suite.webp 2200w'; }
    pic.src = r.photo;
    pic.alt = '';
    photos.push(pic);
    const li = el('li'), h = el('h3'), b = el('button', '', r.name);
    b.type = 'button';
    b.addEventListener('click', () => {
      const box = $('rooms'), spare = box.offsetHeight - innerHeight;
      if (pinned() && spare > 100) scrollTo({ top: box.offsetTop + spare * (i + 0.5) / cfg.rooms.length, behavior: 'smooth' });
      else show(i);
    });
    h.append(b);
    const more = el('div', 'more'), inner = el('div'), ask = el('a', 'btn', 'Ask about this room');
    ask.href = '#stay';
    ask.dataset.book = r.name;
    inner.append(el('p', '', r.text), el('p', '', `${r.size}, ${r.sleeps}, ${r.beds}`), ask);
    more.append(inner);
    li.append(h, more);
    rows.push(li);
    $('roomPhotos').append(pic);
    $('roomList').append(li);
    $('ask-room').append(new Option(r.name, r.name));
  });
  show(0);

  // Day into night
  $('hour').addEventListener('input', e => $('dusk').style.setProperty('--x', e.target.value + '%'));

  // Enquiry
  const fields = ['ask-in', 'ask-out', 'ask-guests', 'ask-room', 'ask-name', 'ask-note'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nice = s => new Date(s + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
  const today = iso(new Date());
  for (const id of ['ask-in', 'ask-out']) $(id).min = today;

  const message = () => {
    const v = id => $(id).value.trim();
    const lines = ['Hello Copper Leaf, I would like to ask about a stay.', ''];
    if (v('ask-in')) lines.push('Arrive: ' + nice(v('ask-in')));
    if (v('ask-out')) lines.push('Leave: ' + nice(v('ask-out')));
    lines.push('Guests: ' + v('ask-guests'), 'Room: ' + (v('ask-room') || 'please help me choose'));
    if (v('ask-note')) lines.push('', v('ask-note'));
    if (v('ask-name')) lines.push('', v('ask-name'));
    return lines.join('\n');
  };
  const problem = () => {
    const a = $('ask-in').value, b = $('ask-out').value;
    if (!a || !b) return 'Choose the day you arrive and the day you leave.';
    if (a < today) return 'The arrival date has passed. Choose a later one.';
    if (b <= a) return 'The leaving date needs to be after the arrival date.';
    return '';
  };
  const refresh = () => {
    const text = encodeURIComponent(message());
    $('viaWa').href = `https://wa.me/${cfg.whatsapp}?text=${text}`;
    $('viaMail').href = `mailto:${cfg.email}?subject=${encodeURIComponent('Stay at Copper Leaf')}&body=${text}`;
    if ($('err').textContent) $('err').textContent = problem();
    try { sessionStorage.setItem('stay', JSON.stringify(fields.map(f => $(f).value))); } catch {}
  };
  const guard = e => {
    const p = problem();
    $('err').textContent = p;
    if (p) { e.preventDefault(); $('ask-in').focus(); }
    return !p;
  };
  try { JSON.parse(sessionStorage.getItem('stay') || '[]').forEach((v, i) => { if (v) $(fields[i]).value = v; }); } catch {}
  $('ask').addEventListener('input', refresh);
  $('ask').addEventListener('submit', e => e.preventDefault());
  $('viaWa').addEventListener('click', guard);
  $('viaMail').addEventListener('click', guard);
  $('copy').addEventListener('click', async e => {
    if (!guard(e)) return;
    try { await navigator.clipboard.writeText(message()); $('copy').textContent = 'Message copied'; }
    catch { $('copy').textContent = 'Copy did not work'; }
    setTimeout(() => { $('copy').textContent = 'Copy message'; }, 2500);
  });
  refresh();

  // The leaf used by the loading page and between sections. grow: how far the leaf covers the screen
  // (2 is all of it). open: the size of the leaf-shaped opening inside it. The copper rim is an SVG;
  // the leaf itself is dark, or a photo when there is one.
  const bloom = (svg, photo) => {
    svg.innerHTML = '<path class="rim" fill-rule="evenodd"/>' + (photo ? '' : '<path class="body" fill-rule="evenodd"/>');
    const [rim, body] = svg.children;
    return (grow, open) => {
      const w = svg.clientWidth / 2, h = svg.clientHeight / 2;
      const at = (k, x, y) => `${(w + x * w * k).toFixed(1)} ${(h + y * h * k).toFixed(1)}`;
      const leaf = k => k <= 0 ? '' : `M${at(k, -1, -1)}C${at(k, .5, -1)} ${at(k, 1, -.5)} ${at(k, 1, 1)}C${at(k, -.5, 1)} ${at(k, -1, .5)} ${at(k, -1, -1)}Z`;
      const shape = leaf(grow) + leaf(open);
      rim.setAttribute('d', leaf(grow && grow + 0.035) + leaf(open - 0.035));
      if (photo) photo.style.clipPath = shape ? `path(evenodd, "${shape}")` : 'inset(50%)';
      else body.setAttribute('d', shape);
    };
  };

  // Motion: headings rise word by word, pictures open at a slant
  const words = h => {
    let i = 0;
    for (const node of [...h.childNodes]) {
      if (node.nodeType !== 3 && node.nodeName !== 'IMG') continue;
      const bits = node.nodeType === 3 ? node.data.split(/(\s+)/) : [node];
      const out = bits.map(b => {
        if (typeof b === 'string' && !b.trim()) return b ? ' ' : '';
        const o = el('span', 'word'), n = el('span');
        n.append(typeof b === 'string' ? b : b.cloneNode());
        n.style.setProperty('--i', i++);
        o.append(n);
        return o;
      });
      node.replaceWith(...out);
    }
    h.classList.add('rise');
  };
  const foot = $('footMark');
  let release = () => {};
  if (!still) {
    document.querySelectorAll('h2, .giant span').forEach(words);
    const each = (sel, cls) => document.querySelectorAll(sel).forEach(n => {
      n.classList.add(cls);
      n.style.setProperty('--i', [...n.parentNode.children].indexOf(n) % 6);
    });
    each('.c-main, .d-hall, .d-table', 'open');
    document.querySelector('.huge').classList.add('up');
    each('.head p, .c-text p, .c-small, .room-side > p, .room-list, .roof-text p, .roof-night, .dining p, .d-plate, .kandy p, .kandy li, .tag, .hero-btn', 'lift');
    foot.classList.add('wait');

    const reveal = (list, seen) => {
      for (const e of list) {
        if (!e.isIntersecting) continue;
        seen.unobserve(e.target);
        if (e.target === foot) { foot.classList.remove('wait'); foot.classList.add('draw'); }
        else e.target.classList.add('in');
        if (e.target.id === 'dusk') sweep();
      }
    };
    const seen = new IntersectionObserver(reveal, { rootMargin: '0px 0px -14% 0px' });
    // headings behind the leaf wait until it has opened
    const late = new IntersectionObserver(reveal, { rootMargin: '0px 0px -50% 0px' });
    const last = new IntersectionObserver(reveal);
    release = () => {
      last.observe(document.querySelector('.huge'));
      $('hero').classList.add('in');
      document.querySelectorAll('.hero .rise, .hero .lift').forEach(n => n.classList.add('in'));
      document.querySelectorAll('.rise:not(.in), .open, .lift:not(.in), #footMark, #dusk').forEach(n => (n.matches('.pass + section h2') ? late : seen).observe(n));
    };

    // Night falls across the house once, then the guest takes over
    const sweep = () => {
      const hour = $('hour'), start = performance.now() + 500;
      let held = false;
      hour.addEventListener('pointerdown', () => { held = true; }, { once: true });
      hour.addEventListener('keydown', () => { held = true; }, { once: true });
      const step = now => {
        if (held) return;
        const t = Math.min(1, Math.max(0, (now - start) / 2200)), k = 1 - (1 - t) ** 3;
        hour.value = 4 + 48 * k;
        $('dusk').style.setProperty('--x', 4 + 48 * k + '%');
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    // The rooftop view drifts as the page moves
    const wide = document.querySelector('.wide');
    const hero = $('hero'), floats = [...document.querySelectorAll('.c-small, .d-plate')];
    const clamp = v => Math.min(1, Math.max(0, v));
    const ring = document.querySelector('.badge .l-ring'), box = $('rooms'), dusk = $('dusk');
    const gate = $('gate'), gateIn = gate.firstElementChild, leaf = gate.querySelector('.l-leaf');
    const parts = ['.l-mandala', '.l-ring', '.l-name'].map(q => gate.querySelector(q));
    // Between sections a photo of the next part grows over the screen as a leaf, then opens onto it
    const passes = [...document.querySelectorAll('.pass')].map(n => {
      const inner = n.firstElementChild, [svg, pic] = inner.children;
      return { n, inner, pic, draw: bloom(svg, pic) };
    });
    // The walk: scrolling down moves the visitor sideways through the hotel, and a line draws itself ahead
    const walk = $('walk'), track = $('walkTrack'), line = track.querySelector('.walk-line');
    const stops = [...track.querySelectorAll('figure')];
    const pane = walk.firstElementChild;
    const measure = () => { walk.style.height = track.scrollWidth - innerWidth + pane.offsetHeight + 'px'; };
    measure();
    addEventListener('resize', measure);
    addEventListener('load', measure);
    // The film's leaf shape, drawn as a path so that every browser cuts it cleanly
    const shape = document.querySelector('.leaf'), veins = document.querySelector('.veins');
    let cut = null;
    const measureLeaf = () => {
      const a = shape.getBoundingClientRect(), b = veins.getBoundingClientRect(), css = getComputedStyle(veins);
      const [rx, ry = rx] = css.borderTopRightRadius.split(' ').map(parseFloat);
      cut = { W: a.width, H: a.height, l: b.left - a.left, t: b.top - a.top, r: a.right - b.right, b: a.bottom - b.bottom, rx: Math.min(rx, b.width), ry: Math.min(ry, b.height) };
    };
    measureLeaf();
    addEventListener('resize', measureLeaf);
    const cutLeaf = q => {
      if (q <= 0) { shape.style.clipPath = 'none'; return; }
      const x0 = cut.l * q, y0 = cut.t * q, x1 = cut.W - cut.r * q, y1 = cut.H - cut.b * q, rx = cut.rx * q, ry = cut.ry * q;
      shape.style.clipPath = `path("M${x0} ${y0}H${x1 - rx}A${rx} ${ry} 0 0 1 ${x1} ${y0 + ry}V${y1}H${x0 + rx}A${rx} ${ry} 0 0 1 ${x0} ${y1 - ry}Z")`;
    };
    let queued = false;
    const frame = () => {
      queued = false;
      const room = hero.offsetHeight - innerHeight;
      const t = Math.min(1, Math.max(0, scrollY / (room * 0.82)));
      const eased = t * t * (3 - 2 * t);
      hero.style.setProperty('--t', eased.toFixed(4));
      cutLeaf(1 - eased);
      const page = document.documentElement;
      ring.style.setProperty('--a', 360 * scrollY / Math.max(1, page.scrollHeight - innerHeight) + 'deg');

      if (pinned()) {
        const through = (scrollY - box.offsetTop) / (box.offsetHeight - innerHeight);
        show(Math.min(rows.length - 1, Math.max(0, Math.floor(through * rows.length))));
      }

      for (const { n, inner, pic, draw } of passes) {
        const p = clamp(-n.getBoundingClientRect().top / (n.offsetHeight - inner.offsetHeight));
        const moving = p > 0 && p < 1;
        inner.classList.toggle('live', moving);
        if (!moving) continue;
        const open = clamp((p - 0.55) / 0.41);
        draw(2 * clamp((p - 0.06) / 0.42) ** 1.5, 2 * open ** 1.7);
        pic.style.transform = `scale(${(1.16 - 0.16 * Math.min(1, p / 0.55)).toFixed(4)})`;
      }

      const span = Math.max(1, walk.offsetHeight - pane.offsetHeight), along = clamp((scrollY - walk.offsetTop) / span);
      track.style.transform = `translate3d(${-span * along}px,0,0)`;
      line.style.clipPath = `inset(-20% ${100 - 100 * (span * along + innerWidth * (0.3 + 0.7 * along)) / track.offsetWidth}% -20% 0)`;
      stops.forEach(n => n.style.setProperty('--pan', ((n.offsetLeft - span * along) / innerWidth - 0.3).toFixed(3)));

      const g = clamp((scrollY - gate.offsetTop + innerHeight * 0.75) / (gate.offsetHeight - innerHeight * 0.25));
      const part = (from, to) => clamp((g - from) / (to - from));
      const away = part(0.68, 1);
      gateIn.style.setProperty('--g', g.toFixed(4));
      gateIn.style.setProperty('--s', 1 + 5 * away * away);
      gateIn.style.setProperty('--o', 1 - away);
      leaf.style.setProperty('--p', 114 * part(0.08, 0.4) + '%');
      parts.forEach((n, i) => n.style.setProperty('--a', 360 * part(0.18 + i * 0.1, 0.42 + i * 0.1) + 'deg'));

      const d = dusk.getBoundingClientRect();
      dusk.style.setProperty('--k', (1 - clamp((innerHeight - d.top) / (innerHeight * 0.8))).toFixed(4));

      floats.forEach(n => {
        const r = n.parentNode.getBoundingClientRect();
        n.style.setProperty('--shift', Math.max(-60, Math.min(60, (r.top + r.height / 2 - innerHeight / 2) / 9)) + 'px');
      });
      const b = wide.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - b.top) / (innerHeight + b.height)));
      wide.style.setProperty('--drift', 15 + 70 * p + '%');
    };
    addEventListener('resize', frame);

    // Nobody is left halfway: when the scrolling stops inside a transition, it finishes by itself
    let before = scrollY, down = true, rest = 0, touching = false;
    const settle = () => {
      if (touching || isOpen() || $('big').open || root.classList.contains('loading')) return;
      for (const { n, inner } of passes) {
        const from = n.getBoundingClientRect().top + scrollY, way = n.offsetHeight - inner.offsetHeight, p = (scrollY - from) / way;
        if (p <= 0.07 || p >= 0.965) continue;
        const to = Math.round(down ? from + way : from + way * 0.04), time = 0.5 + 0.9 * Math.abs(to - scrollY) / way;
        if (lenis) lenis.scrollTo(to, { duration: time, easing: t => 1 - (1 - t) ** 3 });
        else scrollTo({ top: to, behavior: 'smooth' });
        return;
      }
    };
    const wait = () => { clearTimeout(rest); rest = setTimeout(settle, 220); };
    addEventListener('scroll', () => {
      if (Math.abs(scrollY - before) > 1) down = scrollY > before;
      before = scrollY;
      wait();
    }, { passive: true });
    addEventListener('touchstart', () => { touching = true; }, { passive: true });
    for (const t of ['touchend', 'touchcancel']) addEventListener(t, () => { touching = false; wait(); }, { passive: true });
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
  }

  // Smooth scrolling, so a mouse wheel glides through the transitions
  if (!still && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, anchors: true });
    const tick = t => { requestAnimationFrame(tick); lenis.raf(t); };
    requestAnimationFrame(tick);
  }

  // Copper leaves drifting down the first screen
  if (!still) {
    const cv = $('fall'), g = cv.getContext('2d'), hero = $('hero');
    let W = 0, H = 0, dpr = 1, live = true;
    const size = () => {
      if (cv.clientWidth === W && cv.clientHeight === H) return;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
    };
    size();
    addEventListener('resize', size);
    cv.addEventListener('contextrestored', () => { W = 0; size(); setTimeout(restartFilm, 300); });
    const rnd = (a, b) => a + Math.random() * (b - a);
    const leaves = Array.from({ length: small ? 6 : innerWidth < 760 ? 10 : 22 }, () => {
      const z = rnd(0.35, 1);
      return { x: Math.random(), y: rnd(-0.1, 1.1), z, r: 9 + 22 * z * z, a: rnd(0, 6.3), s: rnd(-0.35, 0.35), t: rnd(0, 6.3), v: rnd(0.022, 0.05) * z };
    });
    const draw = (l, time) => {
      const flip = Math.cos(time * 0.9 + l.t), r = l.r;
      g.save();
      g.translate(l.x * W + Math.sin(time * 0.6 + l.t) * 34 * l.z, l.y * H);
      g.rotate(l.a + time * l.s);
      g.scale(0.25 + 0.75 * Math.abs(flip), 1);
      g.globalAlpha = 0.25 + 0.6 * l.z;
      const fill = g.createLinearGradient(-r, -r, r, r);
      fill.addColorStop(0, flip > 0 ? '#f0b27c' : '#c67a41');
      fill.addColorStop(1, flip > 0 ? '#b56a35' : '#7d421d');
      g.fillStyle = fill;
      g.beginPath();
      g.moveTo(-r, -r);
      g.bezierCurveTo(r * 0.5, -r, r, -r * 0.5, r, r);
      g.bezierCurveTo(-r * 0.5, r, -r, r * 0.5, -r, -r);
      g.fill();
      g.strokeStyle = 'rgba(4,20,22,.45)';
      g.lineWidth = Math.max(0.6, r / 22);
      g.beginPath();
      g.moveTo(-r, -r);
      g.lineTo(r * 1.25, r * 1.25);
      for (const k of [-0.5, -0.1, 0.3]) {
        g.moveTo(k * r, k * r); g.lineTo((k + 0.42) * r, (k - 0.12) * r);
        g.moveTo(k * r, k * r); g.lineTo((k - 0.12) * r, (k + 0.42) * r);
      }
      g.stroke();
      g.restore();
    };
    let last = 0;
    const loop = now => {
      if (live) requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const l of leaves) {
        l.y += l.v * dt * 1.6;
        l.x += 0.008 * dt * l.z;
        if (l.y > 1.12) { l.y = -0.12; l.x = Math.random(); }
        draw(l, now / 1000);
      }
    };
    requestAnimationFrame(loop);
    new IntersectionObserver(([e]) => {
      const was = live;
      live = e.isIntersecting;
      if (live && !was) requestAnimationFrame(loop);
    }).observe(hero);
  }

  // Opening screen: the logo draws itself on every visit while the first pictures load
  {
    const root = document.documentElement, load = $('load'), mark = $('loadMark');
    const draw = bloom($('loadBloom'));
    draw(2, 0);
    addEventListener('resize', () => { if (!opened) draw(2, 0); });
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      load.classList.add('go');
      root.classList.remove('loading');
      if (!still) {
        const start = performance.now() + 250;
        const part = now => {
          const t = Math.min(1, Math.max(0, (now - start) / 1500));
          draw(2, 2 * (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2));
          if (t < 1) requestAnimationFrame(part);
        };
        requestAnimationFrame(part);
      }
      if (!still && !slow) { wanted = true; run(); }
      setTimeout(release, still ? 0 : 850);
      setTimeout(() => load.classList.add('done'), still ? 450 : 1800);
    };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const got = src => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src; });
    const first = [...mark.querySelectorAll('img')].map(i => i.src);
    if (!still) mark.classList.add('wait');
    const shown = n => n.complete ? Promise.resolve() : new Promise(r => { n.onload = n.onerror = r; });
    const jobs = [film.poster, 'assets/mandala.webp'].map(got).concat(shown(document.querySelector('.c-main')), shown(photos[0]));
    jobs.push(document.fonts.ready, Promise.all(first.map(got)));
    let ready = 0;
    jobs.forEach(j => j.then(() => { $('loadBar').style.transform = `scaleX(${++ready / jobs.length})`; }));
    const began = performance.now();
    const tally = () => {
      const time = Math.min(1, (performance.now() - began) / 3400), at = opened ? 1 : Math.min(ready / jobs.length, time * (2 - time));
      $('loadCount').textContent = Math.round(100 * at);
      if (at < 1) requestAnimationFrame(tally);
    };
    tally();
    const drawn = jobs.at(-1).then(() => {
      if (still) return wait(900);
      mark.classList.replace('wait', 'draw');
      return wait(3300);
    });
    Promise.race([Promise.all([...jobs, drawn]), wait(7500)]).then(open);
    $('loadSkip').addEventListener('click', open);
  }

  // The time in Kandy, on the first screen
  const clock = $('clock');
  const tellTime = () => { clock.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Colombo' }); };
  tellTime();
  setInterval(tellTime, 5000);

  // Photos open large
  const big = $('big'), bigPic = big.querySelector('img');
  let from = null;
  const enlarge = pic => {
    from = pic;
    bigPic.src = pic.currentSrc || pic.src;
    bigPic.alt = big.querySelector('p').textContent = pic.alt;
    big.showModal();
    lenis?.stop();
    if (still) return;
    const a = pic.getBoundingClientRect();
    bigPic.decode().catch(() => {}).then(() => {
      const b = bigPic.getBoundingClientRect();
      bigPic.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`, clipPath: 'inset(0 round 0 40% 0 40%)' }, { transform: 'none', clipPath: 'inset(0 round 0)' }], { duration: 750, easing: 'cubic-bezier(.7,0,.15,1)' });
    });
  };
  document.querySelectorAll('[data-big]').forEach(n => {
    n.tabIndex = 0;
    n.setAttribute('role', 'button');
    n.setAttribute('aria-label', n.alt + '. Open large');
    n.addEventListener('click', () => enlarge(n));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enlarge(n); } });
  });
  big.addEventListener('click', () => big.close());
  big.addEventListener('close', () => { lenis?.start(); from?.focus({ preventScroll: true }); });

  // Buttons roll their words over, and lean towards the mouse
  document.querySelectorAll('.btn').forEach(b => {
    const text = b.textContent, roll = el('span', 'roll', text);
    if (b.id === 'copy') return;
    roll.dataset.text = text;
    b.replaceChildren(roll);
  });
  if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.top .btn, .menu, .hero-btn, .film-toggle').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px,${(e.clientY - r.top - r.height / 2) * 0.26}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    // A copper ring follows the mouse and says what a picture does
    const ringEl = $('ring'), word = ringEl.firstElementChild;
    const at = { x: 0, y: 0, tx: 0, ty: 0 };
    let moving = false;
    const follow = () => {
      at.x += (at.tx - at.x) * 0.2;
      at.y += (at.ty - at.y) * 0.2;
      ringEl.style.transform = `translate3d(${at.x}px,${at.y}px,0)`;
      moving = Math.abs(at.tx - at.x) + Math.abs(at.ty - at.y) > 0.2;
      if (moving) requestAnimationFrame(follow);
    };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      if (!ringEl.classList.contains('on')) { at.x = e.clientX; at.y = e.clientY; ringEl.classList.add('on'); }
      at.tx = e.clientX; at.ty = e.clientY;
      const on = e.target.closest?.('[data-big], .dusk, a, button, input, select, textarea, label, dialog');
      const say = on?.matches('[data-big]') ? 'Open' : on?.matches('.dusk') || on?.id === 'hour' ? 'Drag' : '';
      ringEl.classList.toggle('says', !!say);
      ringEl.classList.toggle('hide', !!on && !say);
      if (say) word.textContent = say;
      if (!moving) { moving = true; requestAnimationFrame(follow); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => ringEl.classList.remove('on'));
  }

  // Every booking button follows config.js
  const external = cfg.bookingMode === 'link' && cfg.bookingUrl;
  document.querySelectorAll('[data-book]').forEach(b => {
    if (external) { b.href = cfg.bookingUrl; return; }
    b.addEventListener('click', () => { if (b.dataset.book) { $('ask-room').value = b.dataset.book; refresh(); } });
  });
}
