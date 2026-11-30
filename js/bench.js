(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const NS = [1000, 10000, 100000, 1000000, 10000000, 100000000];
  const ALGOS = [
    { k: 0, name: "SPCMP sort step", cls: "lane--spcmp" },
    { k: 1, name: "SPCMP full pipeline", cls: "lane--full" },
    { k: 2, name: "numpy quicksort", cls: "" },
    { k: 3, name: "numpy mergesort", cls: "" }
  ];
  const fmt = (s) => {
    if (s == null) return "n/a";
    if (s < 1e-6) return "<1 \u00b5s";
    if (s < 1e-3) return (s * 1e6).toFixed(s < 1e-4 ? 1 : 0) + " \u00b5s";
    if (s < 1) return (s * 1e3).toFixed(s < 1e-2 ? 2 : 1) + " ms";
    return s.toFixed(3) + " s";
  };
  const nfmt = (n) => n.toLocaleString("en-US");
  const xfmt = (v) => (v < 0.01 ? "<0.01" : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + "x";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initSim() {
    const root = $("#sim");
    if (!root || !window.SPEED) return;
    const selT = $("#sim-type"), rng = $("#sim-n"), nOut = $("#sim-n-out"), go = $("#sim-go");
    const lanes = $("#sim-lanes"), verdict = $("#sim-verdict"), ladder = $("#sim-ladder");
    const types = Object.keys(window.SPEED.d).sort();
    selT.innerHTML = types.map((t) => `<option value="${t}"${t === "uniform_random" ? " selected" : ""}>${t}</option>`).join("");
    lanes.innerHTML = ALGOS.map((a, i) =>
      `<div class="lane ${a.cls}" data-i="${i}"><span class="lane__name">${a.name}</span>` +
      `<div class="lane__track"><div class="lane__bar"></div></div><span class="lane__t">&nbsp;</span></div>`).join("");
    let token = 0;

    const cur = () => ({ t: selT.value, n: NS[+rng.value] });
    const row = (t, n) => window.SPEED.d[t][n];

    function drawLadder() {
      const { t, n } = cur();
      ladder.innerHTML = NS.map((nn) => {
        const r = row(t, nn);
        const a = r[2] / Math.max(r[0], 5e-7), b = r[2] / Math.max(r[1], 5e-7);
        return `<div class="ladder__cell${nn === n ? " on" : ""}"><b>${nn >= 1e6 ? nn / 1e6 + "M" : nn / 1e3 + "K"}</b>` +
          `<span class="${a < 1 ? "lose" : ""}">${xfmt(a)}</span><span class="ladder__e ${b < 1 ? "lose" : ""}">${xfmt(b)}</span></div>`;
      }).join("");
    }

    function reset() {
      token++;
      const { t, n } = cur();
      nOut.textContent = nfmt(n);
      const r = row(t, n);
      $$(".lane", lanes).forEach((ln, i) => {
        $(".lane__bar", ln).style.width = "0%";
        ln.classList.remove("done", "winner");
        $(".lane__t", ln).textContent = r[ALGOS[i].k] == null ? "n/a" : "\u00a0";
      });
      verdict.innerHTML = "Press <b>Run the race</b>.";
      drawLadder();
    }

    function verdictText(r) {
      const q = r[2], a = q / Math.max(r[0], 5e-7), b = q / Math.max(r[1], 5e-7);
      const part1 = a >= 1
        ? `<span class="ok">Sort step: ${xfmt(a)} faster than numpy quicksort</span> (${fmt(r[0])} vs ${fmt(q)}).`
        : `<span class="new">Sort step: ${xfmt(a)} of numpy quicksort</span> (${fmt(r[0])} vs ${fmt(q)}).`;
      const part2 = b >= 1
        ? `<span class="ok">Full pipeline: ${xfmt(b)} faster</span> (${fmt(r[1])}), while also compressing and committing.`
        : `<span class="new">Full pipeline: ${xfmt(b)} of numpy quicksort</span> (${fmt(r[1])}). It also compresses and commits, which numpy does not.`;
      return `${part1} ${part2}`;
    }

    function run() {
      const my = ++token; const { t, n } = cur(); const r = row(t, n);
      const times = ALGOS.map((a) => (r[a.k] == null ? null : Math.max(r[a.k], 5e-7)));
      const slow = Math.max(...times.filter((x) => x != null));
      const DUR = reduce ? 0.01 : 7000;
      const start = performance.now();
      const L = $$(".lane", lanes);
      L.forEach((ln) => ln.classList.remove("done", "winner"));
      function frame(now) {
        if (my !== token) return;
        const el = now - start; let all = true;
        L.forEach((ln, i) => {
          if (times[i] == null) return;
          const fin = (times[i] / slow) * DUR;
          const p = Math.min(1, el / fin);
          $(".lane__bar", ln).style.width = (p * 100).toFixed(2) + "%";
          const simT = Math.min(times[i], (el / DUR) * slow);
          $(".lane__t", ln).textContent = p >= 1 ? fmt(r[ALGOS[i].k]) : fmt(simT);
          if (p >= 1) ln.classList.add("done"); else all = false;
        });
        if (!all) { requestAnimationFrame(frame); return; }
        const best = Math.min(...times.filter((x) => x != null));
        L.forEach((ln, i) => { if (times[i] === best) ln.classList.add("winner"); });
        verdict.innerHTML = verdictText(r);
      }
      requestAnimationFrame(frame);
    }
    rng.addEventListener("input", reset); selT.addEventListener("change", reset);
    go.addEventListener("click", () => { reset(); run(); });
    reset();
  }

  function initDeck() {
    const deck = $("#deck"); if (!deck) return;
    const open = () => deck.classList.add("is-open"), shut = () => deck.classList.remove("is-open");
    deck.addEventListener("mouseenter", open);
    deck.addEventListener("mouseleave", shut);
    deck.addEventListener("focusin", open);
    deck.addEventListener("focusout", (e) => { if (!deck.contains(e.relatedTarget)) shut(); });
    deck.addEventListener("click", (e) => { if (!deck.classList.contains("is-open")) { open(); e.stopPropagation(); } });
    deck.addEventListener("keydown", (e) => { if (e.target === deck && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); deck.classList.toggle("is-open"); } });
    new IntersectionObserver((es, o) => es.forEach((e) => {
      if (e.isIntersecting) { setTimeout(() => { if (!deck.matches(":hover")) { open(); setTimeout(() => { if (!deck.matches(":hover") && !deck.contains(document.activeElement)) shut(); }, 1700); } }, 400); o.disconnect(); }
    }), { threshold: 0.6 }).observe(deck);
  }

  function initScale() {
    const root = $("#sr"); if (!root || !window.SPEED) return;
    const ALG = [
      { k: 0, name: "SPCMP sort step", c: "#E8553D" },
      { k: 1, name: "SPCMP full pipeline", c: "#F2A488" },
      { k: 2, name: "numpy quicksort", c: "#2a9d8f" },
      { k: 3, name: "numpy mergesort", c: "#E9C46A" }
    ];
    const LH = 46, W = 640, H = 250, ML = 50, MR = 14, MT = 14, MB = 30;
    const nOut = $("#sr-n"), head = $("#sr-head"), lanesEl = $("#sr-lanes"), svg = $("#sr-svg"), play = $("#sr-play"), slider = $("#sr-t"), typeSel = $("#sr-type");
    const types = Object.keys(window.SPEED.d).sort();
    typeSel.innerHTML = '<option value="all">All dataset types</option>' + types.map((t) => `<option value="${t}">${t}</option>`).join("");
    lanesEl.style.height = ALG.length * LH + "px";
    lanesEl.innerHTML = ALG.map((a) => `<div class="sr-lane" style="--c:${a.c}"><span class="sr-lane__n">${a.name}</span><div class="sr-lane__track"><i></i></div><span class="sr-lane__v"></span><span class="sr-lane__t"></span></div>`).join("");
    const L = $$(".sr-lane", lanesEl);
    const rate = (v) => (v >= 1e9 ? (v / 1e9).toFixed(2) + " G" : v >= 1e6 ? (v >= 1e8 ? (v / 1e6).toFixed(0) : (v / 1e6).toFixed(1)) + " M" : (v / 1e3).toFixed(0) + " K");
    let logs = [], lo = 0, hi = 1, p = 0, playing = false, raf = 0, last = 0;

    function compute() {
      const t = typeSel.value, set = window.SPEED.d;
      logs = ALG.map((a) => NS.map((n) => {
        if (t !== "all") { const r = set[t][n]; return r[a.k] == null ? null : Math.log10(n / Math.max(r[a.k], 5e-7)); }
        let sn = 0, st = 0;
        Object.keys(set).forEach((ty) => { const r = set[ty][n]; if (r[a.k] != null) { sn += n; st += Math.max(r[a.k], 5e-7); } });
        return st ? Math.log10(sn / st) : null;
      }));
      const all = logs.flat().filter((v) => v != null);
      lo = Math.min(...all) - 0.15; hi = Math.max(...all) + 0.15;
    }
    function at(ai, x) {
      const row = logs[ai], i = Math.min(4, Math.max(0, Math.floor(x - 3))), f = Math.min(1, Math.max(0, x - 3 - i));
      if (row[i] == null || row[i + 1] == null) return row[i] != null ? row[i] : row[i + 1];
      return row[i] + (row[i + 1] - row[i]) * f;
    }
    const X = (x) => ML + ((x - 3) / 5) * (W - ML - MR), Y = (v) => MT + (1 - (v - lo) / (hi - lo)) * (H - MT - MB);
    function drawStatic() {
      let g = "";
      for (let e = 3; e <= 8; e++) g += `<line x1="${X(e)}" y1="${MT}" x2="${X(e)}" y2="${H - MB}" class="sr-grid"/><text x="${X(e)}" y="${H - 10}" class="sr-tick" text-anchor="middle">${e === 3 ? "1K" : e === 4 ? "10K" : e === 5 ? "100K" : e === 6 ? "1M" : e === 7 ? "10M" : "100M"}</text>`;
      for (let v = Math.ceil(lo); v <= Math.floor(hi); v++) g += `<line x1="${ML}" y1="${Y(v)}" x2="${W - MR}" y2="${Y(v)}" class="sr-grid"/><text x="${ML - 6}" y="${Y(v) + 3}" class="sr-tick" text-anchor="end">${v >= 9 ? "1G" : "1e" + v}</text>`;
      g += `<text x="${ML + 8}" y="${MT + 9}" class="sr-tick">elements / s</text>`;
      ALG.forEach((a, i) => {
        let d = ""; for (let s = 0; s <= 100; s++) { const x = 3 + (s / 100) * 5, v = at(i, x); if (v == null) continue; d += (d ? "L" : "M") + X(x).toFixed(1) + " " + Y(v).toFixed(1); }
        g += `<path d="${d}" class="sr-ghost" stroke="${a.c}"/><path id="sr-p${i}" class="sr-live" stroke="${a.c}" ${i < 2 ? 'stroke-width="3"' : ""}/>`;
        NS.forEach((n, j) => { if (logs[i][j] != null) g += `<circle cx="${X(j + 3)}" cy="${Y(logs[i][j])}" r="2.6" fill="#151210" stroke="${a.c}" stroke-width="1.2"/>`; });
      });
      g += `<line id="sr-cur" y1="${MT}" y2="${H - MB}" class="sr-cur"/>` + ALG.map((a, i) => `<circle id="sr-d${i}" r="4.6" fill="${a.c}" class="sr-dot"/>`).join("");
      svg.innerHTML = g;
    }
    function frame() {
      const x = 3 + p * 5, n = Math.round(Math.pow(10, x));
      nOut.textContent = n >= 1e6 ? (n / 1e6 >= 100 ? (n / 1e6).toFixed(0) : (n / 1e6).toFixed(1)) + " M" : nfmt(n);
      const cur = ALG.map((a, i) => ({ i, v: at(i, x) }));
      const ranked = cur.slice().sort((a, b) => (b.v == null ? -1e9 : b.v) - (a.v == null ? -1e9 : a.v));
      ranked.forEach((r, pos) => {
        const ln = L[r.i], thr = r.v == null ? null : Math.pow(10, r.v);
        ln.style.transform = `translateY(${pos * LH}px)`; ln.classList.toggle("lead", pos === 0);
        $(".sr-lane__track i", ln).style.width = (r.v == null ? 0 : Math.max(2, ((r.v - lo) / (hi - lo)) * 100)) + "%";
        $(".sr-lane__v", ln).textContent = thr == null ? "n/a" : rate(thr) + " /s";
        $(".sr-lane__t", ln).textContent = thr == null ? "" : fmt(n / thr);
      });
      const q = Math.pow(10, cur[2].v), a = Math.pow(10, cur[0].v) / q, b = Math.pow(10, cur[1].v) / q;
      const cls = (v) => (v >= 1 ? "" : ' class="trail"');
      head.innerHTML = `Sort step <b${cls(a)}>${xfmt(a)}</b> numpy quicksort<br>Full pipeline <b${cls(b)}>${xfmt(b)}</b> numpy quicksort`;
      ALG.forEach((al, i) => {
        let d = ""; for (let st = 0; st <= Math.round(p * 100); st++) { const xx = 3 + (st / 100) * 5, v = at(i, xx); if (v == null) continue; d += (d ? "L" : "M") + X(xx).toFixed(1) + " " + Y(v).toFixed(1); }
        const pe = $("#sr-p" + i); if (pe) pe.setAttribute("d", d);
        const dot = $("#sr-d" + i), v = at(i, x); if (dot) { dot.setAttribute("cx", X(x)); dot.setAttribute("cy", v == null ? -10 : Y(v)); }
      });
      const cu = $("#sr-cur"); if (cu) { cu.setAttribute("x1", X(x)); cu.setAttribute("x2", X(x)); }
      slider.value = Math.round(p * 1000);
    }
    function tick(now) {
      if (!playing) return;
      p = Math.min(1, p + (now - last) / 15000); last = now; frame();
      if (p >= 1) { playing = false; play.innerHTML = "&#8635; Replay"; return; }
      raf = requestAnimationFrame(tick);
    }
    function start() { if (p >= 1) p = 0; playing = true; play.innerHTML = "&#10074;&#10074; Pause"; last = performance.now(); raf = requestAnimationFrame(tick); }
    function stop() { playing = false; cancelAnimationFrame(raf); play.innerHTML = p >= 1 ? "&#8635; Replay" : "&#9654; Play"; }
    function rebuild() { compute(); drawStatic(); frame(); }
    play.addEventListener("click", () => (playing ? stop() : start()));
    slider.addEventListener("input", () => { stop(); p = slider.value / 1000; frame(); });
    typeSel.addEventListener("change", rebuild);
    rebuild();
    if (reduce) { p = 1; frame(); return; }
    new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { start(); o.disconnect(); } }), { threshold: 0.5 }).observe(root);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initSim(); initDeck(); initScale();
  });
})();
