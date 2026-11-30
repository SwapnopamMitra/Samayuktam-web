(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const nav = document.getElementById("site-nav");
  if (!nav) return;
  const toggle = nav.querySelector(".nav-toggle");
  const item = nav.querySelector(".nav-item--mega");
  const trig = item.querySelector(".nav-trigger");
  const mega = item.querySelector(".mega");
  const cols = [...mega.querySelectorAll(".mega__col")];
  const grid = cols.map(c => [...c.querySelectorAll(".mega__link")]);
  const wideMQ = matchMedia("(min-width: 901px)");
  const hoverMQ = matchMedia("(hover: hover) and (pointer: fine)");
  let openT, closeT, pinned = false, hoverLock = false;

  const isOpen = () => item.classList.contains("is-open");
  const setOpen = v => { item.classList.toggle("is-open", v); trig.setAttribute("aria-expanded", String(v)); };
  const open = () => { clearTimeout(closeT); setOpen(true); };
  const close = (refocus) => { clearTimeout(openT); clearTimeout(closeT); pinned = false; setOpen(false); if (refocus) trig.focus(); };
  const focusLink = (c, r) => { const col = grid[Math.max(0, Math.min(c, grid.length - 1))]; const l = col[Math.max(0, Math.min(r, col.length - 1))]; if (l) l.focus(); };

  item.addEventListener("mouseenter", () => {
    if (!wideMQ.matches || !hoverMQ.matches || hoverLock) return;
    clearTimeout(closeT); openT = setTimeout(open, 70);
  });
  item.addEventListener("mouseleave", () => {
    hoverLock = false;
    if (!wideMQ.matches || !hoverMQ.matches) return;
    clearTimeout(openT);
    if (!pinned) closeT = setTimeout(() => close(false), 240);
  });

  trig.addEventListener("click", e => {
    if (!wideMQ.matches) { setOpen(!isOpen()); return; }
    if (isOpen()) { close(false); hoverLock = true; return; }
    open(); pinned = true;
    if (e.detail === 0) focusLink(0, 0);
  });
  trig.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); open(); pinned = true; focusLink(0, 0); }
    else if (e.key === "Escape" && isOpen()) { e.preventDefault(); close(true); }
  });
  mega.addEventListener("keydown", e => {
    if (!wideMQ.matches) { if (e.key === "Escape") { close(true); } return; }
    const a = document.activeElement; if (!a || !a.classList.contains("mega__link")) return;
    let c = -1, r = -1;
    grid.forEach((col, ci) => { const ri = col.indexOf(a); if (ri > -1) { c = ci; r = ri; } });
    const k = e.key;
    if (k === "Escape") { e.preventDefault(); close(true); }
    else if (k === "ArrowDown") { e.preventDefault(); focusLink(c, (r + 1) % grid[c].length); }
    else if (k === "ArrowUp") { e.preventDefault(); if (r === 0) trig.focus(); else focusLink(c, r - 1); }
    else if (k === "ArrowRight") { e.preventDefault(); focusLink((c + 1) % grid.length, r); }
    else if (k === "ArrowLeft") { e.preventDefault(); focusLink((c - 1 + grid.length) % grid.length, r); }
    else if (k === "Home") { e.preventDefault(); focusLink(0, 0); }
    else if (k === "End") { e.preventDefault(); focusLink(grid.length - 1, 0); }
  });
  item.addEventListener("focusout", e => { if (pinned && wideMQ.matches && !item.contains(e.relatedTarget)) close(false); });
  document.addEventListener("click", e => { if (!item.contains(e.target) && isOpen() && wideMQ.matches) close(false); });
  mega.addEventListener("click", e => {
    if (e.target.closest(".mega__link, .mega__cta")) { close(false); if (!wideMQ.matches) { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); } }
  });

  toggle.addEventListener("click", () => {
    const v = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", v); toggle.setAttribute("aria-expanded", String(v));
    if (!v) setOpen(false);
  });
  cols.forEach(c => {
    const b = c.querySelector(".mega__acc");
    b.addEventListener("click", () => {
      if (wideMQ.matches) return;
      const v = !c.classList.contains("is-open");
      c.classList.toggle("is-open", v); b.setAttribute("aria-expanded", String(v));
    });
  });
  nav.addEventListener("keydown", e => {
    if (e.key === "Escape" && !wideMQ.matches && nav.classList.contains("is-open")) {
      nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); setOpen(false); toggle.focus();
    }
  });
  nav.querySelectorAll(".nav-link:not(.nav-trigger)").forEach(l => l.addEventListener("click", () => {
    nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false");
  }));

  const cagmLink = nav.querySelector('.nav-list > li > a.nav-link[href="specs.html#cagm"]');
  const specsMega = mega.querySelector('.mega__link[href="specs.html"][aria-current="page"]');
  if (cagmLink && specsMega) {
    const cagmMega = mega.querySelector('.mega__link[href="specs.html#cagm"]');
    const syncCagm = () => {
      const on = location.hash === "#cagm";
      cagmLink.classList.toggle("is-current", on);
      if (on) cagmLink.setAttribute("aria-current", "page"); else cagmLink.removeAttribute("aria-current");
      trig.classList.toggle("is-current", !on);
      if (on) specsMega.removeAttribute("aria-current"); else specsMega.setAttribute("aria-current", "page");
      if (cagmMega) { if (on) cagmMega.setAttribute("aria-current", "page"); else cagmMega.removeAttribute("aria-current"); }
    };
    window.addEventListener("hashchange", syncCagm);
    syncCagm();
  }

  function sync() {
    const wide = wideMQ.matches;
    cols.forEach(c => {
      const b = c.querySelector(".mega__acc");
      if (wide) { b.tabIndex = -1; b.removeAttribute("aria-expanded"); b.setAttribute("aria-disabled", "true"); c.classList.remove("is-open"); }
      else { b.tabIndex = 0; b.removeAttribute("aria-disabled"); b.setAttribute("aria-expanded", String(c.classList.contains("is-open"))); }
    });
    if (wide) { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    setOpen(false); pinned = false;
  }
  wideMQ.addEventListener("change", sync);
  sync();
})();
