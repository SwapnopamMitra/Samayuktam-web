(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  const shield = (id) => `
<svg class="aur-shield aur-shield--${id}" viewBox="0 0 240 280" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="aur-sg-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ddbb7a" stop-opacity=".9"/>
      <stop offset=".6" stop-color="#C5A059" stop-opacity=".35"/>
      <stop offset="1" stop-color="#ddbb7a" stop-opacity=".7"/>
    </linearGradient>
  </defs>
  <path class="aur-shield__edge" d="M120 8 L222 44 V138 C222 206 178 248 120 272 C62 248 18 206 18 138 V44 Z" stroke="url(#aur-sg-${id})"/>
  <path class="aur-shield__edge aur-shield__edge--in" d="M120 24 L206 55 V138 C206 196 169 233 120 254 C71 233 34 196 34 138 V55 Z" stroke="url(#aur-sg-${id})"/>
  <path class="aur-shield__fill" d="M120 24 L206 55 V138 C206 196 169 233 120 254 C71 233 34 196 34 138 V55 Z"/>
  <g class="aur-lock" stroke="url(#aur-sg-${id})">
    <path d="M92 118 V98 C92 82 103 72 120 72 C137 72 148 82 148 98 V118"/>
    <rect x="76" y="116" width="88" height="68" rx="9"/>
    <circle cx="120" cy="146" r="8"/>
    <path d="M120 154 V168"/>
  </g>
  <g class="aur-ticks" stroke="url(#aur-sg-${id})">
    <path d="M18 100 H4 M222 100 H236 M18 180 H8 M222 180 H232"/>
  </g>
</svg>`;

  const arcs = `
<svg class="aur-arcs" viewBox="0 0 900 900" aria-hidden="true" focusable="false">
  <defs>
    <radialGradient id="aur-dot">
      <stop offset="0" stop-color="#fff1c9"/>
      <stop offset=".35" stop-color="#ddbb7a"/>
      <stop offset="1" stop-color="#C5A059" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="aur-arc" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#C5A059" stop-opacity="0"/>
      <stop offset=".5" stop-color="#ddbb7a" stop-opacity=".75"/>
      <stop offset="1" stop-color="#C5A059" stop-opacity=".1"/>
    </linearGradient>
  </defs>
  <g class="aur-arcs__spin aur-arcs__spin--a"><circle cx="450" cy="450" r="430" stroke="url(#aur-arc)"/><circle cx="450" cy="20" r="9" fill="url(#aur-dot)"/></g>
  <g class="aur-arcs__spin aur-arcs__spin--b"><circle cx="450" cy="450" r="350" stroke="url(#aur-arc)"/><circle cx="800" cy="450" r="7" fill="url(#aur-dot)"/></g>
  <g class="aur-arcs__spin aur-arcs__spin--c"><circle cx="450" cy="450" r="270" stroke="url(#aur-arc)"/><circle cx="180" cy="450" r="6" fill="url(#aur-dot)"/></g>
</svg>`;

  const layer = document.createElement("div");
  layer.className = "aur-ghosts";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `<div class="aur-ghosts__a">${shield("a")}</div><div class="aur-ghosts__b">${shield("b")}</div><div class="aur-ghosts__c">${arcs}</div>`;
  document.body.insertBefore(layer, document.body.firstChild);

  document.querySelectorAll(".proofbar-wrap").forEach((el) => el.classList.add("aur-traced"));

  if (reduceMotion) return;

  const a = layer.querySelector(".aur-ghosts__a");
  const b = layer.querySelector(".aur-ghosts__b");
  const c = layer.querySelector(".aur-ghosts__c");
  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  let queued = false;

  if (finePointer) {
    addEventListener("pointermove", (e) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }

  function tick() {
    queued = false;
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;
    const s = scrollY;
    a.style.transform = `translate3d(${mx * -26}px, ${s * -0.09 + my * -18}px, 0)`;
    b.style.transform = `translate3d(${mx * -14}px, ${s * -0.05 + my * -10}px, 0)`;
    c.style.transform = `translate3d(${mx * 22}px, ${s * -0.12 + my * 16}px, 0)`;
    if (Math.abs(tx - mx) > 0.001 || Math.abs(ty - my) > 0.001) schedule();
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(tick);
  }

  addEventListener("scroll", schedule, { passive: true });
  addEventListener("pointermove", schedule, { passive: true });
  schedule();
})();
