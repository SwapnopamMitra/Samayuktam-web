(() => {
  "use strict";
  const K = [], H0 = [];
  (function init() {
    let n = 0;
    for (let p = 2; n < 64; p++) {
      let prime = true;
      for (let d = 2; d * d <= p; d++) if (p % d === 0) { prime = false; break; }
      if (!prime) continue;
      if (n < 8) H0[n] = (Math.pow(p, 0.5) * 4294967296) | 0;
      K[n++] = (Math.pow(p, 1 / 3) * 4294967296) | 0;
    }
  })();
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  function sha256(str) {
    const b = [];
    for (let i = 0; i < str.length; i++) b.push(str.charCodeAt(i) & 255);
    const bits = b.length * 8;
    b.push(0x80);
    while (b.length % 64 !== 56) b.push(0);
    const hi = Math.floor(bits / 4294967296), lo = bits >>> 0;
    b.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    let h = H0.slice();
    for (let o = 0; o < b.length; o += 64) {
      const w = new Array(64);
      for (let t = 0; t < 16; t++) w[t] = (b[o + 4 * t] << 24) | (b[o + 4 * t + 1] << 16) | (b[o + 4 * t + 2] << 8) | b[o + 4 * t + 3];
      for (let t = 16; t < 64; t++) {
        const x = w[t - 15], y = w[t - 2];
        w[t] = (w[t - 16] + (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) + w[t - 7] + (rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10))) | 0;
      }
      let [a, bb, c, d, e, f, g, hh] = h;
      for (let t = 0; t < 64; t++) {
        const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      h = [h[0] + a | 0, h[1] + bb | 0, h[2] + c | 0, h[3] + d | 0, h[4] + e | 0, h[5] + f | 0, h[6] + g | 0, h[7] + hh | 0];
    }
    return h.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  window.__sha256 = sha256;

  function merkle(leaves) {
    let lvl = leaves.slice();
    while (lvl.length > 1) { const nx = []; for (let i = 0; i < lvl.length; i += 2) nx.push(sha256(lvl[i] + (lvl[i + 1] || lvl[i]))); lvl = nx; }
    return lvl[0];
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-fit-root]").forEach(box => {
      const chips = [...box.querySelectorAll(".fit__chip")];
      const panels = chips.map(c => document.getElementById(c.getAttribute("aria-controls")));
      const hash = location.hash.replace("#fit-", "");
      box.classList.add("fit-on");
      const pick = i => chips.forEach((c, k) => {
        const on = k === i;
        c.setAttribute("aria-pressed", String(on));
        panels[k].hidden = !on;
      });
      chips.forEach((c, i) => c.addEventListener("click", () => pick(i)));
      const start = chips.findIndex(c => c.dataset.fit === hash);
      pick(start < 0 ? 0 : start);
    });

    const root = document.getElementById("tamper");
    if (!root) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cells = [...root.querySelectorAll(".tamper__cell")];
    const out = { sealed: root.querySelector("[data-sealed]"), calc: root.querySelector("[data-calc]"), verdict: root.querySelector("[data-verdict]"), note: root.querySelector("[data-note]") };
    const btnV = root.querySelector('[data-act="verify"]'), btnT = root.querySelector('[data-act="tamper"]'), btnR = root.querySelector('[data-act="reset"]');
    [btnV, btnT, btnR].forEach(b => b.hidden = false);
    const N = cells.length, VALS = 6;
    let seed = 20261129;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const pristine = Array.from({ length: N }, () => Array.from({ length: VALS }, () => (rnd() * 2000 - 1000).toFixed(3)));
    const cur = pristine.map(r => r.slice());
    const text = (i, arr) => "block " + i + ":" + arr[i].join(",");
    const sealedLeaves = pristine.map((_, i) => text(i, pristine).replace(/^/, "")).map(sha256);
    const sealedRoot = merkle(sealedLeaves);
    const short = h => h.slice(0, 16);
    const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
    let busy = false, changes = {};

    function paintIdle() {
      cells.forEach((c, i) => { c.className = "tamper__cell" + (changes[i] ? " is-edited" : ""); c.setAttribute("aria-label", "Block " + (i + 1) + (changes[i] ? ", edited" : ", untouched")); });
    }
    function flip(i) {
      if (changes[i]) { cur[i] = pristine[i].slice(); delete changes[i]; }
      else {
        const k = Math.floor(rnd() * VALS), was = cur[i][k];
        const v = (parseFloat(was) + 0.001).toFixed(3);
        cur[i][k] = v; changes[i] = { k, was, v };
      }
      paintIdle();
      const e = changes[i];
      out.note.textContent = e ? "Block " + (i + 1) + ", value " + (e.k + 1) + ": " + e.was + " becomes " + e.v + ". One digit, nothing else touched." : "Block " + (i + 1) + " put back.";
    }
    async function verify() {
      if (busy) return; busy = true;
      out.verdict.className = "tamper__verdict"; out.verdict.textContent = "verifying...";
      out.calc.textContent = "..."; paintIdle();
      const leaves = [];
      for (let i = 0; i < N; i++) {
        cells[i].classList.add("is-scan"); await sleep(70);
        const h = sha256(text(i, cur)); leaves.push(h);
        cells[i].classList.remove("is-scan");
        cells[i].classList.add(h === sealedLeaves[i] ? "is-ok" : "is-bad");
      }
      const r = merkle(leaves), ok = r === sealedRoot;
      out.calc.textContent = short(r);
      out.calc.classList.toggle("is-bad", !ok);
      out.verdict.className = "tamper__verdict " + (ok ? "is-ok" : "is-bad");
      const bad = cells.map((c, i) => c.classList.contains("is-bad") ? i + 1 : 0).filter(Boolean);
      out.verdict.textContent = ok ? "ACCEPT   root=ok" : "REJECT   root=FAIL   block " + bad.join(", ") + " does not match";
      busy = false;
    }
    function reset() {
      if (busy) return;
      pristine.forEach((r, i) => cur[i] = r.slice()); changes = {};
      paintIdle(); out.calc.textContent = short(sealedRoot); out.calc.classList.remove("is-bad");
      out.verdict.className = "tamper__verdict"; out.verdict.textContent = "sealed, not yet verified";
      out.note.textContent = "Click any block to edit one value in it, then press Verify.";
    }
    out.sealed.textContent = short(sealedRoot);
    reset();
    cells.forEach((c, i) => c.addEventListener("click", () => { if (!busy) flip(i); }));
    btnV.addEventListener("click", verify);
    btnR.addEventListener("click", reset);
    btnT.addEventListener("click", () => { if (busy) return; reset(); flip(Math.floor(rnd() * N)); verify(); });

    if (!reduce && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(async es => {
        if (!es[0].isIntersecting) return; io.disconnect();
        await sleep(500); await verify(); await sleep(1100);
        if (!busy && !Object.keys(changes).length) { flip(Math.floor(rnd() * N)); await sleep(700); await verify(); }
      }, { threshold: 0.55 });
      io.observe(root);
    }
  });
})();
