/* Nexa Liquid Glass 4 — one shared look + motion layer for every Nexa website.
   Add it with: <script src="/glass4.js" data-lens=".card,.panel" data-light=".card,.btn" data-reveal=".card"></script>
   - smooth, calm motion (no wobbly squash, no bouncing modals)
   - light that follows the mouse across glass
   - real lens edges on glass (Chrome/Edge on computers), plain frosted glass everywhere else
   - things slide in softly as you scroll
   - faster backgrounds on every device */
(() => {
  if (window.NexaGlass4) return;
  const d = document, R = d.documentElement, me = d.currentScript;
  const mm = q => { try { return matchMedia(q).matches; } catch { return false; } };
  const reduce = mm('(prefers-reduced-motion: reduce)');
  const lite = (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
  const fine = mm('(hover: hover) and (pointer: fine)');
  R.classList.add('g4'); if (lite) R.classList.add('g4-lite'); if (reduce) R.classList.add('g4-still');

  const CSS = `
:root{--g4-out:cubic-bezier(.16,1,.3,1);--g4-soft:cubic-bezier(.33,1,.68,1);--g4-spring:cubic-bezier(.3,1.12,.5,1)}
@supports (transition-timing-function:linear(0,1)){:root{--g4-spring:linear(0,.006,.025 2.8%,.101 6.1%,.539 18.9%,.721 25.3%,.849 31.5%,.937 38.1%,.968 41.8%,.991 45.7%,1.006 50.1%,1.015 55%,1.017 63.9%,1.001 85.9%,1)}}
/* backgrounds: the colour blobs are already soft gradients, so no live blur (this was the main cause of lag) */
.g4 :is(.aurora i,.sx-bg i,.k-bg i:nth-child(-n+3),.g4-blob){filter:none!important;will-change:transform;animation-name:g4drift!important;animation-timing-function:ease-in-out!important;animation-iteration-count:infinite!important;animation-direction:alternate!important}
@keyframes g4drift{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(4vmax,3vmax,0) scale(1.08)}}
.g4-lite :is(.aurora i,.sx-bg i,.k-bg i,.k-bg b,.g4-blob),.g4-still :is(.aurora i,.sx-bg i,.k-bg i,.k-bg b,.g4-blob){animation:none!important}
/* buttons: lift a little on hover, press down evenly (no squash), settle with a soft spring */
.g4 :is(.btn,.k-btn,.chip,.pill,.k-pill,.k-navb,.sx-btn,.ibtn,.g4-press):not(:disabled){transition:transform .55s var(--g4-spring),background-color .25s var(--g4-soft),border-color .25s var(--g4-soft),color .25s var(--g4-soft),opacity .25s var(--g4-soft)}
@media (hover:hover){.g4 :is(.btn,.k-btn,.chip,.pill,.k-pill,.sx-btn):not(:disabled):hover{transform:translateY(-1px)}}
.g4 :is(.btn,.k-btn,.chip,.pill,.k-pill,.k-navb,.sx-btn,.ibtn,.g4-press):not(:disabled):active{transform:scale(.965)!important;transition:transform .12s var(--g4-out)!important}
/* cards: float up gently */
.g4 :is(.g4-card){transition:transform .6s var(--g4-spring)}
@media (hover:hover){.g4 .g4-card:hover{transform:translateY(-3px)}}
/* scroll-in */
.g4 .g4-r{opacity:0;transform:translateY(16px) scale(.985);transition:opacity .7s var(--g4-out),transform .9s var(--g4-out);transition-delay:calc(var(--g4-i,0) * 55ms)}
.g4 .g4-r.g4-in{opacity:1;transform:none}
.g4-still .g4-r{opacity:1!important;transform:none!important;transition:none!important}
/* glass rim: catches more light when you point at it */
.g4 .g4-rim{position:relative}
.g4 .g4-rim::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;background:linear-gradient(150deg,rgba(255,255,255,.75),rgba(255,255,255,.1) 28%,rgba(255,255,255,0) 52%,rgba(150,180,255,.35) 78%,rgba(255,150,210,.6));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:.7;transition:opacity .5s var(--g4-soft)}
@media (hover:hover){.g4 .g4-rim:hover::before{opacity:1}}
/* light that follows the mouse */
.g4 .g4-lit{background-image:radial-gradient(280px circle at var(--mx,-999px) var(--my,-999px),rgba(255,255,255,.10),rgba(255,255,255,.025) 45%,transparent 70%)}
/* focus rings that glow instead of a hard outline */
.g4 :focus-visible{outline:2px solid rgba(170,178,255,.95)!important;outline-offset:3px;transition:outline-offset .25s var(--g4-out)}
/* glassy scrollbars + selection */
.g4 ::selection{background:rgba(140,151,255,.4)}
.g4 *{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.22) transparent}
.g4 ::-webkit-scrollbar{width:10px;height:10px}.g4 ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:99px;border:3px solid transparent;background-clip:padding-box}.g4 ::-webkit-scrollbar-thumb:hover{background-color:rgba(255,255,255,.3)}.g4 ::-webkit-scrollbar-track{background:transparent}
/* real lens edges (Chrome/Edge on computers) */
.g4-lens [data-g4lens]{backdrop-filter:var(--g4lens,none) blur(var(--g4blur,16px)) saturate(180%) brightness(1.05)!important;-webkit-backdrop-filter:blur(var(--g4blur,16px)) saturate(180%)!important}
@media (prefers-reduced-motion:reduce){.g4 *{transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important}}
`;
  d.head.insertAdjacentHTML('beforeend', '<style id="g4css">' + CSS + '</style>');

  const cfg = { lens: '', light: '', reveal: '', card: '', rim: '' };
  const q = s => { try { return s ? [...d.querySelectorAll(s)] : []; } catch { return []; } };

  // ---- light that follows the mouse
  if (fine) {
    let el = null, raf = 0, x = 0, y = 0;
    addEventListener('pointermove', e => {
      const t = cfg.light && e.target.closest ? e.target.closest(cfg.light) : null;
      if (t !== el) { el && (el.style.removeProperty('--mx'), el.style.removeProperty('--my')); el = t; }
      x = e.clientX; y = e.clientY;
      if (el && !raf) raf = requestAnimationFrame(() => { raf = 0; if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (x - r.left) + 'px'); el.style.setProperty('--my', (y - r.top) + 'px'); });
    }, { passive: true });
  }

  // ---- scroll-in
  const io = !reduce && 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const el = e.target; el.classList.add('g4-in'); io.unobserve(el); setTimeout(() => { el.classList.remove('g4-r', 'g4-in'); el.style.removeProperty('--g4-i'); }, 1300); } }), { rootMargin: '0px 0px -6% 0px' }) : null;
  const seen = new WeakSet();
  const tag = () => {
    q(cfg.card).forEach(el => el.classList.add('g4-card'));
    q(cfg.rim).forEach(el => el.classList.add('g4-rim'));
    if (!io) return;
    const groups = new Map();
    q(cfg.reveal).forEach(el => {
      if (seen.has(el)) return; seen.add(el);
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * .92 && r.bottom > 0 && d.readyState !== 'loading' && performance.now() > 1500) return; // already on screen after load: don't hide it
      const p = el.parentElement, i = groups.get(p) || 0; groups.set(p, i + 1);
      el.style.setProperty('--g4-i', Math.min(i, 6)); el.classList.add('g4-r'); io.observe(el);
    });
  };

  // ---- real liquid-glass lens: the edges bend what's behind (same idea as Nexa Studio / Dev Hub)
  const lensOK = /Chrome|Edg\//.test(navigator.userAgent) && !/Mobile|Android/.test(navigator.userAgent) && fine && !reduce && !lite;
  let defs = null, n = 0; const cache = new Map(), done = new WeakMap(), ro = lensOK && 'ResizeObserver' in window ? new ResizeObserver(es => es.forEach(e => lens(e.target))) : null;
  function lens(el) {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (w < 60 || h < 40 || w * h > 2.2e6) return;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 20, h / 2, w / 2), band = Math.min(32, Math.max(12, Math.min(w, h) * .3));
    const key = w + 'x' + h + 'r' + Math.round(r); if (done.get(el) === key) return; done.set(el, key);
    const hit = cache.get(key); if (hit) { cache.delete(key); cache.set(key, hit); el.style.setProperty('--g4lens', `url(#${hit})`); return; }
    const c = d.createElement('canvas'), sc = .5; c.width = Math.ceil(w * sc); c.height = Math.ceil(h * sc);
    const x = c.getContext('2d'), im = x.createImageData(c.width, c.height), px = im.data;
    for (let jj = 0; jj < c.height; jj++) for (let ii = 0; ii < c.width; ii++) {
      const i2 = ii / sc, j2 = jj / sc, cx0 = Math.min(Math.max(i2, r), w - r), cy0 = Math.min(Math.max(j2, r), h - r); let nx = 0, ny = 0, dist;
      if ((i2 < r || i2 > w - r) && (j2 < r || j2 > h - r)) { const dx = i2 - cx0, dy = j2 - cy0, L = Math.hypot(dx, dy) || 1; dist = r - L; nx = dx / L; ny = dy / L; }
      else { const m = Math.min(i2, w - i2, j2, h - j2); dist = m; nx = m === i2 ? -1 : m === w - i2 ? 1 : 0; ny = m === j2 ? -1 : m === h - j2 ? 1 : 0; }
      const k = Math.max(0, 1 - dist / band), s3 = k * k * k, p = (jj * c.width + ii) * 4; px[p] = 128 + nx * s3 * 127; px[p + 1] = 128 + ny * s3 * 127; px[p + 2] = 128; px[p + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    if (!defs) { defs = d.createElementNS('http://www.w3.org/2000/svg', 'svg'); defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true'); defs.style.cssText = 'position:absolute;width:0;height:0'; d.body.append(defs); }
    const id = 'g4lens' + (n++), amt = Math.min(56, band * 2);
    const ch = (s, m, res) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${s}" xChannelSelector="R" yChannelSelector="G" result="${res}d"/><feColorMatrix in="${res}d" type="matrix" values="${m}" result="${res}"/>`;
    defs.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>${ch(amt, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0', 'R')}${ch(amt * 1.08, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0', 'G')}${ch(amt * 1.16, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0', 'B')}<feBlend in="R" in2="G" mode="screen" result="RG"/><feBlend in="RG" in2="B" mode="screen"/></filter>`);
    cache.set(key, id); if (cache.size > 48) { const [k0, id0] = cache.entries().next().value; cache.delete(k0); d.getElementById(id0)?.remove(); }
    el.style.setProperty('--g4lens', `url(#${id})`);
  }
  const watched = new Set();
  const scanLens = () => { if (!ro) return; watched.forEach(el => { if (!el.isConnected) { ro.unobserve(el); watched.delete(el); } }); q(cfg.lens).forEach(el => { if (!el.dataset.g4lens) { el.dataset.g4lens = 1; ro.observe(el); watched.add(el); } }); };

  let t = 0;
  const scan = () => { tag(); scanLens(); };
  const init = (o = {}) => {
    Object.assign(cfg, o); if (lensOK && cfg.lens) R.classList.add('g4-lens');
    const go = () => { scan(); new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 120); }).observe(d.body, { childList: true, subtree: true }); };
    d.body ? go() : d.addEventListener('DOMContentLoaded', go);
  };
  window.NexaGlass4 = { init, scan };
  if (me && me.dataset && (me.dataset.lens || me.dataset.light || me.dataset.reveal || me.dataset.card)) {
    const ds = me.dataset; const o = { lens: ds.lens || '', light: ds.light || '', reveal: ds.reveal || '', card: ds.card || '', rim: ds.rim || '' };
    d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', () => init(o)) : init(o);
  }
})();

/* ===== Nexa 2.10 look — the same deep liquid-glass style on every Nexa page =====
   - your own Nexa colours (from the app's background designer), or Nexa Night
   - a living background with slow light pools
   - a glass droplet that follows your mouse and stretches as it moves
   - liquid splashes when you tap, jelly buttons, glass cards that lift */
(() => {
  if (window.NexaLook210) return; window.NexaLook210 = 1;
  const d = document, R = d.documentElement;
  const mm = q => { try { return matchMedia(q).matches; } catch { return false; } };
  const reduce = mm('(prefers-reduced-motion: reduce)'), fine = mm('(hover: hover) and (pointer: fine)');
  const DEF = ['#3d5afe', '#7c4dff', '#00b8d9', '#ff4d8d'], hex = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v : '';
  const paint = () => { let b = null; try { b = JSON.parse(localStorage.getItem('nexa.nxBg') || 'null'); } catch {}
    const c = b && Array.isArray(b.c) && b.c.length === 4 ? b.c : DEF; c.forEach((v, k) => R.style.setProperty('--nxb' + (k + 1), hex(v) || DEF[k]));
    R.style.setProperty('--nxbase', hex(b && b.base) || '#04060f'); };
  paint(); addEventListener('storage', e => { if (e.key === 'nexa.nxBg') paint(); });
  R.classList.add('n210');
  const CSS = `
.n210 body{background:var(--nxbase,#04060f)!important}
.n210 :is(.aurora,.sx-bg,.k-bg){display:none!important}
.n210-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:var(--nxbase,#04060f)}
.n210-bg i{position:absolute;border-radius:50%;will-change:transform;animation:n210d 28s ease-in-out infinite alternate}
.n210-bg i:nth-child(1){width:75vmax;height:75vmax;left:-25vmax;top:-30vmax;background:radial-gradient(circle,color-mix(in srgb,var(--nxb1) 55%,transparent),transparent 62%)}
.n210-bg i:nth-child(2){width:62vmax;height:62vmax;right:-22vmax;top:-6vmax;background:radial-gradient(circle,color-mix(in srgb,var(--nxb2) 48%,transparent),transparent 62%);animation-duration:34s;animation-delay:-9s}
.n210-bg i:nth-child(3){width:70vmax;height:70vmax;left:20vmax;bottom:-40vmax;background:radial-gradient(circle,color-mix(in srgb,var(--nxb3) 40%,transparent),transparent 62%);animation-duration:40s;animation-delay:-16s}
.n210-bg i:nth-child(4){width:34vmax;height:34vmax;left:-8vmax;bottom:-10vmax;background:radial-gradient(circle,color-mix(in srgb,var(--nxb4) 30%,transparent),transparent 62%);animation-duration:30s;animation-delay:-4s}
.n210-bg b{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 0%,transparent 40%,rgba(0,0,0,.45));}
@keyframes n210d{to{transform:translate3d(6vmax,4vmax,0) scale(1.12)}}
/* the glass droplet that follows your mouse */
.n210-drop{position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;pointer-events:none;z-index:2147483000;
  background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.55),rgba(255,255,255,.08) 38%,rgba(255,255,255,0) 60%),radial-gradient(circle at 70% 78%,color-mix(in srgb,var(--nxb3) 45%,transparent),transparent 60%);
  border:1px solid rgba(255,255,255,.45);box-shadow:inset 0 -6px 12px rgba(255,255,255,.12),inset 0 4px 10px rgba(255,255,255,.25),0 10px 26px -10px rgba(0,0,0,.6);
  -webkit-backdrop-filter:blur(2px) saturate(190%) brightness(1.15);backdrop-filter:blur(2px) saturate(190%) brightness(1.15);opacity:0;transition:opacity .3s,width .35s cubic-bezier(.3,1.5,.5,1),height .35s cubic-bezier(.3,1.5,.5,1),margin .35s cubic-bezier(.3,1.5,.5,1)}
.n210-drop.on{opacity:1}.n210-drop.big{width:70px;height:70px;margin:-35px 0 0 -35px;opacity:.55}
.n210-splash{position:fixed;pointer-events:none;z-index:2147483001;border-radius:50%}
/* buttons: grow, glow and wobble like jelly */
.n210 :is(.btn,.k-btn,.sx-btn,.chip,.pill,.k-pill,button.b,a.b):not(:disabled){transition:transform .5s cubic-bezier(.34,1.56,.64,1),box-shadow .3s,filter .3s!important}
@media (hover:hover){.n210 :is(.btn,.k-btn,.sx-btn,.chip,.pill,.k-pill,button.b,a.b):not(:disabled):hover{transform:scale(1.12)!important;filter:brightness(1.1);box-shadow:0 14px 30px -12px color-mix(in srgb,var(--nxb1) 80%,transparent),inset 0 1px 0 rgba(255,255,255,.5)!important;position:relative;z-index:3}
  .n210 .n210-big:not(:disabled):hover{transform:scale(1.3)!important}}
/* glass gets a little more depth */
.n210 :is(.glass,.card,.k-card,.panel){border-color:rgba(255,255,255,.16)}
@media (prefers-reduced-motion:reduce){.n210-bg i{animation:none}.n210-drop{display:none}}
`;
  const go = () => {
    d.head.insertAdjacentHTML('beforeend', '<style id="n210css">' + CSS + '</style>');
    const bg = d.createElement('div'); bg.className = 'n210-bg'; bg.setAttribute('aria-hidden', 'true'); bg.innerHTML = '<i></i><i></i><i></i><i></i><b></b>'; d.body.prepend(bg);
    const marketing = !!d.querySelector('.aurora,.hero,header nav');
    const tagBig = () => { if (!marketing) return; d.querySelectorAll('.btn,.k-btn,a.b').forEach(b => { if (b.offsetHeight >= 42 && !b.closest('form')) b.classList.add('n210-big'); }); };
    tagBig(); setTimeout(tagBig, 1500);
    // the droplet
    if (fine && !reduce) {
      const dr = d.createElement('div'); dr.className = 'n210-drop'; d.body.append(dr);
      let x = -100, y = -100, cx = -100, cy = -100, vx = 0, vy = 0, raf = 0, idle = 0;
      const tick = () => { raf = 0; const ax = (x - cx) * 260, ay = (y - cy) * 260; vx = (vx + ax * .016) * .72; vy = (vy + ay * .016) * .72; cx += vx * .016; cy += vy * .016;
        const sp = Math.min(1, Math.hypot(vx, vy) / 2600), an = Math.atan2(vy, vx);
        dr.style.transform = `translate(${cx}px,${cy}px) rotate(${an}rad) scale(${1 + sp * .45},${1 - sp * .3})`;
        if (Math.abs(x - cx) + Math.abs(y - cy) > .3 || sp > .01) raf = requestAnimationFrame(tick); };
      addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (cx < -50) { cx = x; cy = y; } dr.classList.add('on');
        const t = e.target.closest && e.target.closest('a,button,.btn,input,textarea,select,[role=button]'); dr.classList.toggle('big', !!t);
        clearTimeout(idle); idle = setTimeout(() => dr.classList.remove('on'), 2500); if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
      d.addEventListener('pointerleave', () => dr.classList.remove('on'));
    }
    // liquid splash + jelly press
    addEventListener('pointerdown', e => {
      if (reduce) return; const X = e.clientX, Y = e.clientY;
      const ring = d.createElement('i'); ring.className = 'n210-splash'; ring.style.cssText = `left:${X - 30}px;top:${Y - 30}px;width:60px;height:60px;border:2px solid rgba(255,255,255,.7);box-shadow:0 0 18px color-mix(in srgb,var(--nxb3) 70%,transparent)`; d.body.append(ring);
      try { ring.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => ring.remove(); } catch { ring.remove(); }
      for (let i = 0; i < 6; i++) { const a = Math.random() * 6.283, s = 26 + Math.random() * 34, z = 5 + Math.random() * 6, p = d.createElement('i'); p.className = 'n210-splash';
        p.style.cssText = `left:${X - z / 2}px;top:${Y - z / 2}px;width:${z}px;height:${z}px;background:radial-gradient(circle at 35% 30%,#fff,var(--nxb${1 + (i % 4)}) 60%);box-shadow:inset 0 -1px 2px rgba(0,0,0,.3)`; d.body.append(p);
        try { p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * s}px,${Math.sin(a) * s + 14}px) scale(.3)`, opacity: 0 }], { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove(); } catch { p.remove(); } }
      const b = e.target.closest && e.target.closest('.btn,.k-btn,.sx-btn,.chip,.pill,.k-pill,button,a.b');
      if (b && !b.disabled) { try { b.animate([{ scale: '1' }, { scale: '.9 .84' }, { scale: '1.08 .94' }, { scale: '.97 1.04' }, { scale: '1' }], { duration: 560, easing: 'ease-out' }); } catch {} }
    }, { passive: true });
  };
  d.body ? go() : d.addEventListener('DOMContentLoaded', go);
})();
