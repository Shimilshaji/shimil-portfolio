// Scroll motion modelled on the reference video:
//  • smooth, inertial wheel scrolling (desktop pointers only)
//  • [data-lag="i"]      — the element trails the scroll; a higher i trails more, so a row of
//                          cards moves as a staggered wave both entering and leaving
//  • [data-parallax="s"] — moves at a different speed from the page (s > 0 = faster upward)
//  • [data-tilt="a,b"]   — rotates from a° to b° as it crosses the viewport
//  • [data-grow]         — scales from 0.9 to 1 as it enters
//  • .reveal             — fades and rises in once, staggered by --d
// Everything is off under prefers-reduced-motion.

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;

// ── one-shot reveals ────────────────────────────────────────────────────────
const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
);
const watch = () => document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
watch();
new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
requestAnimationFrame(() => document.documentElement.classList.add("loaded"));

if (!reduce) {
  // ── smooth scroll ─────────────────────────────────────────────────────────
  let target = window.scrollY;
  let current = window.scrollY;
  let smoothing = false;
  let lastSet = window.scrollY;
  const startSmooth = () => { if (!smoothing) { target = current = lastSet = window.scrollY; } smoothing = true; };
  for (const ev of ["keydown", "mousedown", "touchstart"]) window.addEventListener(ev, () => { smoothing = false; }, { passive: true });
  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
  const clamp = (v: number) => Math.max(0, Math.min(maxScroll(), v));

  const scrollsItself = (el: EventTarget | null, dy: number) => {
    if (!(el instanceof Element)) return false;
    for (let n = el as HTMLElement | null; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight) {
        if ((dy < 0 && n.scrollTop > 0) || (dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight)) return true;
      }
    }
    return false;
  };

  if (finePointer) {
    document.documentElement.style.scrollBehavior = "auto";
    window.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrollsItself(e.target, e.deltaY)) return;
        e.preventDefault();
        startSmooth();
        target = clamp(target + e.deltaY * (e.deltaMode === 1 ? 40 : 1));
      },
      { passive: false },
    );
    // In-page links glide too.
    document.addEventListener("click", (e) => {
      const a = (e.target as HTMLElement).closest('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a || a.pathname !== location.pathname || !a.hash) return;
      const dest = a.hash === "#top" ? document.body : document.querySelector(decodeURIComponent(a.hash));
      if (!dest) return;
      e.preventDefault();
      startSmooth();
      target = clamp(a.hash === "#top" ? 0 : dest.getBoundingClientRect().top + window.scrollY - 88);
      history.pushState(null, "", a.hash);
    });
    window.addEventListener("scroll", () => { if (!smoothing) target = current = window.scrollY; }, { passive: true });
  }

  // ── scroll-linked effects ─────────────────────────────────────────────────
  type Lag = { el: HTMLElement; k: number };
  let lags: Lag[] = [];
  let paras: { el: HTMLElement; s: number }[] = [];
  let tilts: { el: HTMLElement; a: number; b: number }[] = [];
  let grows: HTMLElement[] = [];
  const collect = () => {
    const small = window.innerWidth < 768;
    lags = [...document.querySelectorAll<HTMLElement>("[data-lag]")].map((el) => {
      const i = Number(el.dataset.lag) || 0;
      return { el, k: (0.3 + 0.32 * i) * (small ? 0.6 : 1) };
    });
    paras = [...document.querySelectorAll<HTMLElement>("[data-parallax]")].map((el) => ({ el, s: Number(el.dataset.parallax) * (small ? 0.5 : 1) }));
    tilts = [...document.querySelectorAll<HTMLElement>("[data-tilt]")].map((el) => {
      const [a, b] = (el.dataset.tilt ?? "0,0").split(",").map(Number);
      return { el, a, b };
    });
    grows = [...document.querySelectorAll<HTMLElement>("[data-grow]")];
  };
  collect();
  window.addEventListener("resize", collect);
  // Islands (the blog cards) render after load: pick up their elements too.
  let recollect = 0;
  new MutationObserver(() => { clearTimeout(recollect); recollect = window.setTimeout(collect, 120); }).observe(document.body, { childList: true, subtree: true });

  let lastY = window.scrollY;
  let v = 0; // smoothed scroll velocity, px/frame
  const frame = () => {
    if (smoothing && Math.abs(window.scrollY - lastSet) > 4) {
      // Something else moved the page (scrollbar, keyboard, scroll restore): hand it back.
      smoothing = false;
      target = current = window.scrollY;
    }
    if (smoothing) {
      current += (target - current) * 0.1;
      if (Math.abs(target - current) < 0.4) { current = target; smoothing = false; }
      window.scrollTo(0, current);
      lastSet = window.scrollY;
    }
    const y = window.scrollY;
    const dy = Math.max(-120, Math.min(120, y - lastY));
    lastY = y;
    const vh = window.innerHeight;

    v += (dy - v) * 0.1;
    if (Math.abs(v) < 0.02) v = 0;
    for (const l of lags) {
      // Later items trail further; tanh keeps the stagger even on a fast flick.
      const y = 110 * Math.tanh((v * l.k) / 110);
      l.el.style.transform = Math.abs(y) < 0.1 ? "" : `translate3d(0, ${y.toFixed(2)}px, 0)`;
    }
    for (const p of paras) {
      const r = p.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const off = (r.top + r.height / 2 - vh / 2) * p.s;
      p.el.style.translate = `0 ${off.toFixed(2)}px`;
    }
    for (const t of tilts) {
      const r = t.el.getBoundingClientRect();
      const prog = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      t.el.style.rotate = `${(t.a + (t.b - t.a) * prog).toFixed(2)}deg`;
    }
    for (const g of grows) {
      const r = g.getBoundingClientRect();
      const prog = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.7)));
      g.style.scale = String((0.9 + 0.1 * prog).toFixed(4));
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
