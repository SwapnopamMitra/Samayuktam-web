document.addEventListener("DOMContentLoaded", () => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (v, d) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

  const SCREEN_S = 9;
  function race(root) {
    const lanes = [...root.querySelectorAll(".lane")].map(el => ({
      el, bar: el.querySelector(".lane__bar"), t: el.querySelector(".lane__t"),
      secs: parseFloat(el.querySelector(".lane__t").textContent), done: false
    }));
    const clock = root.querySelector("[data-clock]");
    const max = Math.max(...lanes.map(l => l.secs));
    let tween = null;
    function paint(c) {
      if (clock) clock.textContent = fmt(c, 1) + " s";
      lanes.forEach(l => {
        const v = Math.min(c, l.secs);
        l.bar.style.width = (v / max * 100).toFixed(3) + "%";
        l.t.textContent = fmt(v, 1) + " s";
        if (!l.done && c >= l.secs) { l.done = true; l.el.classList.add("done"); }
      });
    }
    function run() {
      if (tween) tween.kill();
      lanes.forEach(l => { l.done = false; l.el.classList.remove("done"); });
      root.classList.remove("is-finished");
      const o = { c: 0 }; paint(0);
      tween = gsap.to(o, { c: max, duration: SCREEN_S, ease: "none", onUpdate: () => paint(o.c),
        onComplete: () => { paint(max); root.classList.add("is-finished"); } });
    }
    const btn = root.querySelector("[data-replay]");
    if (btn) { btn.hidden = false; btn.addEventListener("click", run); }
    return run;
  }

  function play(root) {
    root.classList.add("is-playing");
    root.querySelectorAll("[data-count]").forEach(el => {
      const to = parseFloat(el.dataset.count), d = parseInt(el.dataset.dec || "0", 10);
      const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
      if (reduce || !window.gsap) { el.textContent = pre + fmt(to, d) + suf; return; }
      const o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.4, ease: "power3.out",
        onUpdate: () => { el.textContent = pre + fmt(o.v, d) + suf; },
        onComplete: () => { el.textContent = pre + fmt(to, d) + suf; } });
    });
    if (root.classList.contains("race") && !reduce && window.gsap && root._race) root._race();
  }

  document.querySelectorAll("[data-showcase]").forEach(root => {
    if (root.classList.contains("race") && !reduce && window.gsap) root._race = race(root);
    if (reduce || !window.ScrollTrigger) { play(root); return; }
    ScrollTrigger.create({ trigger: root, start: "top 78%", once: true, onEnter: () => play(root) });
  });
});
