(function () {
  var root = document.getElementById("fx");
  if (!root) return;
  var NS = "http://www.w3.org/2000/svg";
  var svg = root.querySelector(".fx-svg");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var P = [[80, 185], [245, 185], [410, 185], [590, 185], [765, 185], [920, 185], [510, 382], [690, 382]];
  var TOP = [64, 64, 62, 102, 68, 58, 82, 64];
  var EX = [
    { t: "Where It Fits", h: ["One verifier between producer and consumer, ", "with a checkable seal."], f: "Any pipeline that moves a sealed float32 file can put the verifier at the gate. Exit code 0 lets the file through. Anything else stops it.", n: ["Producer", "Signing (KMS or HSM)", "Storage", "Verifier", "Ingestion gate", "Consumer"] },
    { t: "ML Model Release", h: ["From training to deployment, ", "with verifiable integrity."], f: "The verifier is one step in the gate that promotes a model from the registry to serving. Exit code 0 lets the model through. Anything else stops the deploy.", n: ["Training run", "Signing (KMS)", "Model registry", "Verifier", "Ingestion gate", "Serving cluster"] },
    { t: "Data Lake Ingestion", h: ["From partner feed to data lake, ", "nothing goes in unchecked."], f: "The verifier runs on each file in the landing bucket before the ingestion job reads it. Failed files stay in quarantine and the job moves on.", n: ["Partner feed", "Signing (HSM)", "Landing bucket", "Verifier", "Ingestion gate", "Data lake"] },
    { t: "CI/CD Release", h: ["From build server to production, ", "one stage decides."], f: "The verifier runs as a pipeline stage after the artifact is fetched and before deploy. A non-zero exit fails the stage.", n: ["Build server", "Signing (KMS)", "Artifact repo", "Verifier", "Deploy gate", "Production"] },
    { t: "Float32 Database Export", p: 1, h: ["Out of your database and back, ", "checked at the gate."], f: "Export the float32 columns to float32.bin, run spcmp, sign the manifest, then encrypt and store. On retrieval, decrypt, run verify_v2, unsort to restore float32.bin, apart from collapsed signed zeros and NaN payloads, and load it back. Encryption and key management stay with you.", n: ["Your database", "SPCMP + signing", "Encrypted store", "Verifier", "Unsort", "Your database"] },
    { t: "Regulated Archive", h: ["From records system to auditor, ", "sealed at write time."], f: "The verifier runs on retrieval, so an auditor receives data checked against the commitment sealed at write time.", n: ["Records system", "Signing (HSM)", "Archive store", "Verifier", "Intake gate", "Auditor access"] }
  ];
  var A = "The company's system produces a float32 file and seals it with a Layer 1 content commitment.";
  var SIGN = "The file is sealed and its manifest is signed as usual.";
  var KIND = { c: ["Control run", "ok"], t: ["Attack tested", "ok"], n: ["Not stopped", "warn"] };
  var S = [
    { t: "Valid file", k: "c", steps: [
      { n: 0, s: "", x: A },
      { n: 1, s: "ok", x: "The signing service signs a manifest with the company's private key." },
      { n: 2, s: "", x: "The file and manifest travel to storage or across the network." },
      { n: 3, s: "ok", x: "Layer 2 checks the signature, key ID, SHA-256 digest and size. All match." },
      { n: 3, s: "ok", x: "Layer 1 checks ordering, permutation and the commitment. All pass." },
      { n: 5, s: "ok", m: [7], x: "Accepted. Exit code 0. The gate lets the file through and the decision is logged." } ] },
    { t: "Altered in transit", k: "t", steps: [
      { n: 1, s: "ok", x: SIGN },
      { n: 2, s: "bad", a: 2, x: "An attacker changes bytes in the file and leaves the signed manifest as it was." },
      { n: 3, s: "bad", x: "The manifest signature is still valid, but the file's SHA-256 digest no longer matches it." },
      { n: 6, s: "bad", m: [7], x: "Rejected at Layer 2. Layer 1 never runs. Exit code 1." } ] },
    { t: "Manifest edited", k: "t", steps: [
      { n: 1, s: "ok", x: SIGN },
      { n: 2, s: "bad", a: 2, x: "An attacker edits the manifest, such as the file name, size or key ID, to fit a different file." },
      { n: 3, s: "bad", x: "The signature covers the original manifest, so signature verification fails." },
      { n: 6, s: "bad", m: [7], x: "Rejected at Layer 2. Exit code 1." } ] },
    { t: "Wrong key", k: "t", steps: [
      { n: 1, s: "ok", x: "The company signs with its own key. The verifier trusts only that public key and expects its key ID." },
      { n: 2, s: "bad", a: 2, x: "An attacker signs a manifest with a different key, or the manifest names a different key ID." },
      { n: 3, s: "bad", x: "The signature does not verify against the trusted key, or the key ID does not match. Layer 1 never runs." },
      { n: 6, s: "bad", m: [7], x: "Rejected at Layer 2. Exit code 1." } ] },
    { t: "Broken manifest", k: "t", steps: [
      { n: 1, s: "ok", x: SIGN },
      { n: 2, s: "bad", a: 2, x: "An attacker sends a damaged manifest or signature: invalid Base64, a wrong signature length, or missing, unknown or duplicate fields." },
      { n: 3, s: "bad", x: "The verifier parses the manifest strictly and rejects it before checking anything else." },
      { n: 6, s: "bad", m: [7], x: "Rejected at Layer 2. Exit code 1." } ] },
    { t: "Signed but invalid", k: "t", steps: [
      { n: 1, s: "warn", x: "A correctly signed file is produced, but its stored commitment root is wrong." },
      { n: 3, s: "ok", x: "Layer 2 passes. The signature, digest and size are genuine." },
      { n: 3, s: "bad", x: "Layer 1 recomputes the commitment and finds it differs from the stored root." },
      { n: 6, s: "bad", m: [7], x: "Rejected. Exit code 1. A valid signature alone cannot make a bad file acceptable." } ] },
    { t: "Permutation tampered", k: "t", steps: [
      { n: 1, s: "ok", x: SIGN },
      { n: 2, s: "bad", a: 2, x: "An attacker swaps or duplicates entries in the stored permutation, so unsorting would restore a different original order. Every index still looks valid on its own." },
      { n: 3, s: "bad", x: "Layer 1 recomputes the commitment and it no longer matches. Duplicate entries are also rejected directly." },
      { n: 6, s: "bad", m: [7], x: "Rejected. Exit code 1." } ] },
    { t: "Size bomb", k: "t", steps: [
      { n: 1, s: "ok", x: SIGN },
      { n: 2, s: "bad", a: 2, b: 1, l: "4 KB", x: "An attacker sends a tiny file built to expand into gigabytes when decompressed." },
      { n: 3, s: "bad", b: 1, l: "LIMIT", x: "The verifier hits its size limit and stops decompressing. In testing, oversize float and permutation payloads were rejected at the limit, and a huge declared element count was rejected on the count." },
      { n: 6, s: "bad", m: [7], x: "Rejected. Exit code 1." } ] },
    { t: "Malformed input", k: "t", steps: [
      { n: 1, s: "ok", x: SIGN },
      { n: 2, s: "bad", a: 2, x: "An attacker sends a malformed file: a bad header, a truncated body, or forged chunk metadata." },
      { n: 3, s: "bad", x: "Header, version, reserved bytes, element count and chunk metadata are validated. The tested malformed cases, including a forged 10,000 chunk block, were rejected." },
      { n: 6, s: "bad", m: [7], x: "Rejected. Exit code 1." } ] },
    { t: "Root mismatch", k: "t", steps: [
      { n: 0, s: "warn", x: "A file arrives whose footer holds a Merkle root that the current build does not compute for its contents. The data inside still decodes to the original bytes." },
      { n: 2, s: "", x: "It reaches the receiving pipeline like any other file." },
      { n: 3, s: "bad", x: "Ordering, permutation and metadata checks pass. The verifier recomputes the commitment from the contents and it differs from the stored root." },
      { n: 6, s: "bad", m: [7], x: "Rejected. Exit code 1. The verifier fails closed even though the data decodes correctly. This catches tampered footers, and it also rejects older files whose stored root the current build cannot reproduce." } ] },
    { t: "Old file replayed", k: "n", steps: [
      { n: 1, s: "ok", x: "The company has signed several releases over time." },
      { n: 2, s: "warn", a: 2, x: "An attacker puts back a valid, signed file from an older release." },
      { n: 3, s: "warn", x: "This is a valid, signed file from an older release. The verifier does not check timestamps or sequence numbers. Replay protection must be handled by your ingestion pipeline checking a release ID." } ] },
    { t: "Stolen signing key", k: "n", steps: [
      { n: 1, s: "warn", a: 1, x: "An attacker gets hold of the company's private signing key." },
      { n: 3, s: "warn", x: "The attacker used the company's actual private key to forge this file. The signature is mathematically valid. Key theft must be prevented by HSM and KMS policies." } ] }
  ];

  function el(t, a, par) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; }
  function pts(l) { return l.map(function (q) { return q.join(","); }).join(" "); }
  function gdef(parent, tag, id, attrs, stops) {
    var g = el(tag, Object.assign({ id: id }, attrs), parent);
    stops.forEach(function (s) { el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] === undefined ? 1 : s[2] }, g); });
  }

  var defs = el("defs", {}, svg);
  gdef(defs, "linearGradient", "fxTop", { x1: 0, y1: 0, x2: 1, y2: 1 }, [[0, "#fff1cf", .34], [1, "#C5A059", .07]]);
  gdef(defs, "linearGradient", "fxL", { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, "#C5A059", .26], [1, "#2a1c0e", .7]]);
  gdef(defs, "linearGradient", "fxR", { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, "#8a6a30", .3], [1, "#120b06", .85]]);
  gdef(defs, "linearGradient", "fxEdge", { x1: 0, y1: 0, x2: 1, y2: 1 }, [[0, "#f6dca0"], [1, "#8a6a30"]]);
  gdef(defs, "linearGradient", "fxGlass", { x1: 0, y1: 0, x2: 1, y2: 1 }, [[0, "#fff1cf", .3], [.5, "#C5A059", .1], [1, "#fff1cf", .04]]);
  gdef(defs, "linearGradient", "fxRedTop", { x1: 0, y1: 0, x2: 1, y2: 1 }, [[0, "#ff9a86", .42], [1, "#b3202a", .1]]);
  gdef(defs, "linearGradient", "fxRedL", { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, "#e0705a", .34], [1, "#2a0d0d", .75]]);
  gdef(defs, "linearGradient", "fxRedR", { x1: 0, y1: 0, x2: 0, y2: 1 }, [[0, "#9c2a22", .38], [1, "#140706", .85]]);
  gdef(defs, "radialGradient", "fxHalo", { cx: .5, cy: .5, r: .5 }, [[0, "#F2B04A", .5], [1, "#F2B04A", 0]]);
  gdef(defs, "radialGradient", "fxHaloOk", { cx: .5, cy: .5, r: .5 }, [[0, "#7fbf92", .5], [1, "#7fbf92", 0]]);
  gdef(defs, "radialGradient", "fxHaloBad", { cx: .5, cy: .5, r: .5 }, [[0, "#e0705a", .55], [1, "#e0705a", 0]]);
  var gf = el("filter", { id: "fxBlur", x: "-60%", y: "-60%", width: "220%", height: "220%" }, defs);
  el("feGaussianBlur", { stdDeviation: "3.2", result: "b" }, gf);
  var fm = el("feMerge", {}, gf); el("feMergeNode", { "in": "b" }, fm); el("feMergeNode", { "in": "SourceGraphic" }, fm);
  var gf2 = el("filter", { id: "fxBlur2", x: "-100%", y: "-100%", width: "300%", height: "300%" }, defs);
  el("feGaussianBlur", { stdDeviation: "9" }, gf2);

  var floor = el("g", { "class": "fx-floor" }, svg), i;
  for (i = -500; i < 1100; i += 70) el("line", { x1: i, y1: 40, x2: i + 760, y2: 480 }, floor);
  for (i = 0; i < 1600; i += 70) el("line", { x1: i, y1: 40, x2: i - 760, y2: 480 }, floor);

  var spark = el("g", { "class": "fx-spark" }, svg), sd = 7;
  for (i = 0; i < 26; i++) {
    sd = (sd * 9301 + 49297) % 233280;
    var sx = sd / 233280 * 1000; sd = (sd * 9301 + 49297) % 233280;
    var sy = sd / 233280 * 470;
    var c = el("circle", { cx: sx.toFixed(1), cy: sy.toFixed(1), r: (0.8 + (i % 3) * 0.5).toFixed(1) }, spark);
    c.style.animationDelay = (i * 0.37 % 5).toFixed(2) + "s";
  }

  var edges = [];
  function arrow(g, x, y, dir) {
    var pl = dir === "r" ? [[x - 11, y - 6], [x, y], [x - 11, y + 6]] : [[x - 6, y - 11], [x, y], [x + 6, y - 11]];
    el("polyline", { points: pts(pl), "class": "fx-ah" }, g);
  }
  function hedge(a, b, cls) {
    var wa = a === 3 ? 70 : 54, wb = b === 3 ? 70 : 54, y = P[a][1];
    var x1 = P[a][0] + wa + 8, x2 = P[b][0] - wb - 8;
    var g = el("g", { "class": "fx-edge " + cls }, svg);
    el("line", { x1: x1, y1: y, x2: x2, y2: y, "class": "fx-bed" }, g);
    el("line", { x1: x1, y1: y, x2: x2 - 8, y2: y, "class": "fx-flow", filter: "url(#fxBlur)" }, g);
    arrow(g, x2, y, "r");
    edges.push(g); return g;
  }
  function belbow(tx, cls) {
    var g = el("g", { "class": "fx-edge " + cls }, svg);
    var d = "M590,278 V291 H" + tx + " V295";
    el("path", { d: d, "class": "fx-bed" }, g);
    el("path", { d: d, "class": "fx-flow", filter: "url(#fxBlur)" }, g);
    arrow(g, tx, 301, "d");
    edges.push(g); return g;
  }
  hedge(0, 1, "o"); hedge(1, 2, "o"); hedge(2, 3, "o"); hedge(3, 4, "g"); hedge(4, 5, "g");
  var eAcc = [edges[3], edges[4]];
  var eRej = belbow(510, "r"), eAud = belbow(690, "a");

  function cube(g, cx, cy, s, red, cls) {
    var h = s, k = red ? "Red" : "";
    var gg = el("g", { "class": "fx-cube " + (cls || "") }, g);
    el("polygon", { points: pts([[cx - s, cy - h], [cx, cy + s / 2 - h], [cx, cy + s / 2], [cx - s, cy]]), fill: "url(#fx" + (red ? "RedL" : "L") + ")", "class": "fx-face" }, gg);
    el("polygon", { points: pts([[cx + s, cy - h], [cx, cy + s / 2 - h], [cx, cy + s / 2], [cx + s, cy]]), fill: "url(#fx" + (red ? "RedR" : "R") + ")", "class": "fx-face" }, gg);
    el("polygon", { points: pts([[cx, cy - s / 2 - h], [cx + s, cy - h], [cx, cy + s / 2 - h], [cx - s, cy - h]]), fill: "url(#fx" + (red ? "RedTop" : "Top") + ")", "class": "fx-face top" }, gg);
    return gg;
  }
  function page(g, sc) {
    var q = el("g", { transform: "scale(" + sc + ")" }, g);
    el("polygon", { points: "-18,-6 16,0 16,-50 -18,-56", fill: "url(#fxGlass)", "class": "fx-face top" }, q);
    el("polygon", { points: "6,-48.2 16,-50 16,-38", "class": "fx-fold" }, q);
    [16, 25, 34].forEach(function (dy) {
      var y1 = -56 + 0.1765 * 6 + dy, y2 = -56 + 0.1765 * 26 + dy;
      el("line", { x1: -12, y1: y1, x2: 8, y2: y2, "class": "fx-ln" }, q);
    });
  }
  function trefoil(g, cy) {
    var q = el("g", { transform: "translate(0," + cy + ")", "class": "fx-tre" }, g);
    el("circle", { r: 17, "class": "fx-tre-ring" }, q);
    [0, 120, 240].forEach(function (a) {
      var r = a * Math.PI / 180, ox = Math.sin(r), oy = -Math.cos(r);
      var a1 = (a - 30) * Math.PI / 180, a2 = (a + 30) * Math.PI / 180;
      var R = 12, ri = 4;
      var p = "M" + (ri * Math.sin(a1)).toFixed(2) + "," + (-ri * Math.cos(a1)).toFixed(2) + " L" + (R * Math.sin(a1)).toFixed(2) + "," + (-R * Math.cos(a1)).toFixed(2) + " A" + R + "," + R + " 0 0 1 " + (R * Math.sin(a2)).toFixed(2) + "," + (-R * Math.cos(a2)).toFixed(2) + " L" + (ri * Math.sin(a2)).toFixed(2) + "," + (-ri * Math.cos(a2)).toFixed(2) + " A" + ri + "," + ri + " 0 0 0 " + (ri * Math.sin(a1)).toFixed(2) + "," + (-ri * Math.cos(a1)).toFixed(2) + "Z";
      el("path", { d: p }, q);
    });
    el("circle", { r: 2.6 }, q);
  }
  function icon(n, g) {
    if (n === 0) page(g, 1);
    if (n === 7) page(g, .88);
    if (n === 1) {
      el("polygon", { points: "-24,-8 16,2 16,-54 -24,-64", fill: "url(#fxGlass)", "class": "fx-face top" }, g);
      el("path", { d: "M-15,-26 C-12,-44 -7,-40 -5,-30 S2,-22 6,-34", "class": "fx-pen" }, g);
      el("line", { x1: 8, y1: -44, x2: -4, y2: -22, "class": "fx-nib" }, g);
    }
    if (n === 2) {
      cube(g, 0, -14, 17); cube(g, -18, 0, 17); cube(g, 18, 0, 17);
    }
    if (n === 3) {
      el("path", { d: "M5,-98 L35,-84 L35,-52 Q35,-28 5,-12 Q-25,-28 -25,-52 L-25,-84 Z", "class": "fx-shield-back" }, g);
      el("path", { d: "M0,-102 L30,-88 L30,-56 Q30,-32 0,-16 Q-30,-32 -30,-56 L-30,-88 Z", fill: "url(#fxGlass)", "class": "fx-shield" }, g);
      el("polyline", { points: "-13,-58 -3,-47 15,-71", "class": "fx-check" }, g);
    }
    if (n === 4) {
      el("polygon", { points: "-34,-4 -20,3 -20,-56 -34,-63", fill: "url(#fxL)", "class": "fx-face" }, g);
      el("polygon", { points: "-20,3 -12,-1 -12,-60 -20,-56", fill: "url(#fxR)", "class": "fx-face" }, g);
      el("polygon", { points: "34,-4 20,3 20,-56 34,-63", fill: "url(#fxL)", "class": "fx-face" }, g);
      el("polygon", { points: "20,3 12,-1 12,-60 20,-56", fill: "url(#fxR)", "class": "fx-face" }, g);
      el("polygon", { points: "-34,-63 -20,-56 20,-56 34,-63 20,-70 -20,-70", fill: "url(#fxTop)", "class": "fx-face top" }, g);
      [-6, 0, 6].forEach(function (x) { el("line", { x1: x, y1: -52, x2: x, y2: -2, "class": "fx-bar" }, g); });
    }
    if (n === 5) {
      [[-17, 0], [17, -2]].forEach(function (c) {
        cube(g, c[0], c[1], 14); cube(g, c[0], c[1] - 14, 14); cube(g, c[0], c[1] - 28, 14);
      });
    }
    if (n === 6) { cube(g, 0, 0, 24, 1); trefoil(g, -62); }
  }

  var nodes = [], names = [], pills = [];
  P.forEach(function (c, n) {
    var big = n === 3, w = big ? 70 : 54, d = w / 2, t = big ? 14 : 12;
    var g = el("g", { "class": "fx-node" + (n === 6 ? " is-q" : ""), transform: "translate(" + c[0] + "," + c[1] + ")" }, svg);
    el("ellipse", { cx: 0, cy: 6, rx: w * 1.7, ry: d * 1.9, fill: "url(#fxHalo)", "class": "fx-halo" }, g);
    if (n === 0 || n === 3) {
      var o1 = el("ellipse", { cx: 0, cy: 0, rx: w * 1.5, ry: d * 1.5, "class": "fx-orbit o1" }, g);
      var o2 = el("ellipse", { cx: 0, cy: 0, rx: w * 1.9, ry: d * 1.9, "class": "fx-orbit o2" }, g);
    }
    if (n === 3) { el("ellipse", { cx: 0, cy: 0, rx: w * 1.2, ry: d * 1.2, "class": "fx-scan" }, g); el("ellipse", { cx: 0, cy: 0, rx: w * 1.2, ry: d * 1.2, "class": "fx-scan s2" }, g); }
    el("polygon", { points: pts([[-w, 0], [0, d], [0, d + t], [-w, t]]), fill: "url(#fxL)", "class": "fx-side" }, g);
    el("polygon", { points: pts([[w, 0], [0, d], [0, d + t], [w, t]]), fill: "url(#fxR)", "class": "fx-side" }, g);
    el("polygon", { points: pts([[0, -d], [w, 0], [0, d], [-w, 0]]), fill: "url(#fx" + (n === 6 ? "RedTop" : "Top") + ")", "class": "fx-top" }, g);
    el("polygon", { points: pts([[0, -d * .66], [w * .66, 0], [0, d * .66], [-w * .66, 0]]), "class": "fx-inner" }, g);
    var ig = el("g", { "class": "fx-ico", style: "animation-delay:" + (n * -0.7).toFixed(1) + "s" }, g);
    icon(n, ig);
    var lg = el("g", { transform: "translate(0," + (d + t + 26) + ")", "class": "fx-lab" }, g);
    pills[n] = el("rect", { x: -40, y: -15, width: 80, height: 30, rx: 8, "class": "fx-pill-bg" }, lg);
    el("path", { d: "M-5,15 L0,20 L5,15", "class": "fx-pill-nub" }, lg);
    names[n] = el("text", { x: 0, y: 5.5 }, lg);
    nodes.push(g);
  });
  function setName(n, s) {
    names[n].textContent = s;
    var w = Math.max(76, s.length * 8.6 + 30);
    pills[n].setAttribute("x", -w / 2); pills[n].setAttribute("width", w);
  }
  setName(3, "Verifier"); setName(6, "Quarantine"); setName(7, "Audit log");

  var atk = el("g", { "class": "fx-atk" }, svg);
  el("line", { x1: 0, y1: 14, x2: 0, y2: 44, "class": "fx-atk-line" }, atk);
  el("circle", { r: 24, "class": "ring" }, atk); el("circle", { r: 24, "class": "ring r2" }, atk);
  el("polygon", { points: "0,-13 12,0 0,13 -12,0" }, atk);
  el("text", { y: -32 }, atk).textContent = "ATTACKER";
  var tok = el("g", { "class": "fx-tok" }, svg), ti = el("g", { "class": "fx-tokin" }, tok);
  el("circle", { r: 22, fill: "url(#fxHalo)", "class": "fx-tok-halo" }, ti);
  cube(ti, 0, 7, 9, 0, "fx-tokc");
  var tl = el("text", { y: -24, "class": "tl" }, tok);

  var q = function (s) { return root.querySelector(s); };
  var tabs = q(".fx-tabs"), scenes = q(".fx-scenes"), title = q(".fx-title"), sub = q(".fx-sub"), pill = q(".fx-pill"), pillT = q(".fx-pill b");
  var cap = q(".fx-adv"), advT = q(".fx-adv-t"), advX = q(".fx-adv-x"), extra = q(".fx-extra");
  var cnt = q(".fx-count"), play = q(".fx-play"), prev = q(".fx-prev"), next = q(".fx-next");
  var si = 0, st = 0, ei = 0, timer = null;

  EX.forEach(function (e, j) {
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.id = "fx-tab-" + j;
    if (j === 0) b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5 17.5 10 10 17.5 2.5 10Z"/><path d="M10 6.5 13.5 10 10 13.5 6.5 10Z"/></svg>';
    b.appendChild(document.createTextNode(e.t));
    b.addEventListener("click", function () { stop(); pick(j); go(si, st); });
    b.addEventListener("keydown", function (ev) {
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
      ev.preventDefault();
      var n = (j + (ev.key === "ArrowRight" ? 1 : -1) + EX.length) % EX.length;
      stop(); pick(n); go(si, st); tabs.children[n].focus();
    });
    tabs.appendChild(b);
  });
  S.forEach(function (sc, j) {
    var b = document.createElement("button"); b.type = "button"; b.className = "fx-sc k-" + sc.k;
    b.innerHTML = '<span class="in"><i>' + (j + 1) + '</i><span></span></span>';
    b.querySelector("span span").textContent = sc.t;
    b.addEventListener("click", function () { stop(); go(j, 0); });
    scenes.appendChild(b);
  });

  function pick(j) {
    ei = j; var e = EX[j];
    for (var n = 0; n < 6; n++) if (n !== 3) setName(n, e.n[n]);
    title.innerHTML = "";
    title.appendChild(document.createTextNode(e.h[0]));
    var em = document.createElement("span"); em.textContent = e.h[1]; title.appendChild(em);
    sub.textContent = e.f;
    extra.hidden = !e.p;
    Array.prototype.forEach.call(tabs.children, function (b, k) {
      b.setAttribute("aria-selected", String(k === j)); b.tabIndex = k === j ? 0 : -1; b.className = k === j ? "on" : "";
    });
    var h = root.querySelector(".fx-head"); h.classList.remove("swap"); void h.offsetWidth; h.classList.add("swap");
  }

  function go(a, k) {
    si = a; st = k;
    var sc = S[si], p = sc.steps[st], c = P[p.n];
    var last = sc.steps[sc.steps.length - 1].n;
    root.classList.toggle("o-acc", last === 5);
    root.classList.toggle("o-rej", last === 6);
    Array.prototype.forEach.call(scenes.children, function (b, j) {
      b.classList.toggle("on", j === si); b.setAttribute("aria-pressed", String(j === si));
    });
    var kd = KIND[sc.k];
    pill.className = "fx-pill " + kd[1]; pillT.textContent = kd[0];
    tok.style.transform = "translate(" + c[0] + "px," + (c[1] - TOP[p.n] - 22) + "px)";
    ti.setAttribute("class", "fx-tokin" + (p.b ? " big" : "") + (p.s === "bad" ? " bad" : p.s === "warn" ? " warn" : ""));
    tl.textContent = p.l || "";
    root.classList.toggle("at-v", p.n === 3);
    nodes.forEach(function (g, j) {
      var cls = "fx-node" + (j === 6 ? " is-q" : "");
      if (j === p.n && p.s) cls += " " + p.s;
      else if (j === p.n || (p.m && p.m.indexOf(j) > -1)) cls += " cur";
      g.setAttribute("class", cls);
    });
    if (p.a !== undefined) {
      atk.style.transform = "translate(" + P[p.a][0] + "px,52px)"; atk.style.opacity = 1;
    } else atk.style.opacity = 0;
    cap.className = "fx-adv " + (p.s || "plain");
    advT.textContent = p.s === "bad" ? "The verifier stops this" : p.s === "warn" ? "Outside the verifier's scope" : "The SPCMP advantage";
    advX.textContent = p.x;
    cnt.textContent = "Step " + (st + 1) + " of " + sc.steps.length;
    prev.disabled = st === 0; next.disabled = st === sc.steps.length - 1;
  }
  function step(d) { var n = st + d; if (n >= 0 && n < S[si].steps.length) go(si, n); else stop(); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } play.textContent = "Play"; play.classList.remove("on"); }
  function start() {
    if (timer) return;
    if (st === S[si].steps.length - 1) go(si, 0);
    play.textContent = "Pause"; play.classList.add("on");
    timer = setInterval(function () { if (st >= S[si].steps.length - 1) stop(); else step(1); }, 2800);
  }
  play.addEventListener("click", function () { if (timer) stop(); else start(); });
  prev.addEventListener("click", function () { stop(); step(-1); });
  next.addEventListener("click", function () { stop(); step(1); });
  root.className += " fx--js";
  pick(0); go(0, 0);
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      go(0, 0); start();
    }, { threshold: 0.45 });
    io.observe(root);
  }
})();
