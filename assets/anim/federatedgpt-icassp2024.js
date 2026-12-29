/* Federated Instruction Tuning (ICASSP 2024) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/federatedgpt-icassp2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: the problem ---------- */
  step("Private instructions stay on devices; only adapters travel",
    "Zhang et al. · ICASSP 2024 · Databricks-dolly-15k split into 100 shards", function (g) {
    S("rect", { x: 370, y: 110, width: 220, height: 54, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 480, 133, "Server", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 152, "LLaMA-7B frozen · w", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var clients = [
      ["Client 0", "1493 rec · 3/8 cats"],
      ["Client 1", "1514 rec · 2/8 cats"],
      ["Client 2", "1494 rec · 3/8 cats"],
      ["Client 3", "1492 rec · 2/8 cats"],
      ["Client 4", "1504 rec · 2/8 cats"]
    ];
    var i, cx;
    for (i = 0; i < 5; i++) {
      cx = 100 + i * 190;
      S("rect", { x: cx - 78, y: 280, width: 156, height: 62, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, cx, 302, clients[i][0], { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, cx, 322, clients[i][1], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: cx, y1: 280, x2: 480, y2: 168, stroke: C.line, "stroke-width": 1 }, g);
    }
    TX(g, 480, 210, "raw instructions never leave", { "font-size": 12, fill: C.red, "text-anchor": "middle" });
    TX(g, 700, 236, "A, B up", { "font-size": 12, fill: C.teal });
    var dot = S("circle", { cx: 100, cy: 280, r: 4, fill: C.teal }, g);
    var cnt = makeCounters(g, [
      { x: 180, c: C.blue, label: "clients" },
      { x: 480, c: C.orange, label: "categories per shard" },
      { x: 760, c: C.teal, label: "uploaded per round" }
    ]);
    cnt.set(["100", "2-3 of 8", "17.9M"]);
    return {
      update: function (t) {
        dot.setAttribute("cx", String(lerp(100, 470, ease(t))));
        dot.setAttribute("cy", String(lerp(280, 172, ease(t))));
      }
    };
  });

  /* ---------- scene 2: LoRA ---------- */
  step("LoRA: freeze W0, train thin factors B and A (r = 8)",
    "h = W0 x + B A x · B starts at zero, A random Gaussian · 17.9M of 7B", function (g) {
    TX(g, 480, 128, "h = W0 x + B A x", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("circle", { cx: 110, cy: 250, r: 6, fill: C.teal }, g);
    TX(g, 92, 255, "x", { "font-size": 14, fill: C.ink });
    S("line", { x1: 116, y1: 250, x2: 240, y2: 250, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: 116, y1: 250, x2: 170, y2: 330, stroke: C.orange, "stroke-width": 1.5 }, g);
    S("rect", { x: 240, y: 190, width: 170, height: 120, rx: 8, fill: "#141b23", stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, 325, 240, "W0 frozen", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    TX(g, 325, 262, "d × k", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 160, y: 318, width: 26, height: 64, rx: 4, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 173, 355, "A", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 173, 398, "r × k", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    var bRect = S("rect", { x: 250, y: 350, width: 26, height: 0, rx: 4, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 263, 340, "B", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 263, 398, "d × r", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 186, y1: 350, x2: 250, y2: 350, stroke: C.orange, "stroke-width": 1.5 }, g);
    S("line", { x1: 276, y1: 350, x2: 420, y2: 350, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("line", { x1: 420, y1: 350, x2: 420, y2: 262, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("line", { x1: 410, y1: 250, x2: 560, y2: 250, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: 420, y1: 262, x2: 560, y2: 250, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("circle", { cx: 574, cy: 250, r: 14, fill: "#141b23", stroke: C.ink, "stroke-width": 1.5 }, g);
    TX(g, 574, 256, "+", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 588, y1: 250, x2: 760, y2: 250, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 800, 255, "h", { "font-size": 14, fill: C.ink });
    TX(g, 620, 180, "B = 0 at start:", { "font-size": 12, fill: C.sub });
    TX(g, 620, 198, "adapter changes nothing", { "font-size": 12, fill: C.sub });
    TX(g, 620, 330, "r = 8 on every linear layer", { "font-size": 12, fill: C.orange });
    TX(g, 620, 348, "17.9M trainable = 0.26%", { "font-size": 12, fill: C.orange });
    var pulse = S("circle", { cx: 116, cy: 250, r: 4, fill: C.teal }, g);
    var cnt = makeCounters(g, [
      { x: 220, c: C.dim, label: "frozen params" },
      { x: 480, c: C.orange, label: "rank r" },
      { x: 740, c: C.teal, label: "trainable" }
    ]);
    cnt.set(["7B", "8", "17.9M"]);
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.4, 0, 1));
        bRect.setAttribute("height", String(64 * e));
        bRect.setAttribute("y", String(382 - 64 * e));
        pulse.setAttribute("cx", String(lerp(116, 560, ease(t))));
        pulse.setAttribute("cy", String(t < 0.5 ? 250 : 350 - (t - 0.5) * 200));
      }
    };
  });

  /* ---------- scene 3: one round ---------- */
  step("One round: pick 5 of 100 clients, tune adapters locally",
    "Algorithm 1 · K = 20 rounds · 1 local epoch each · Titan RTX 24GB", function (g) {
    var sel = [7, 23, 41, 58, 86], i, j;
    var dots = [], arrows = [], movers = [];
    for (i = 0; i < 100; i++) {
      var on = sel.indexOf(i) >= 0;
      dots.push(S("circle", {
        cx: 60 + (i % 10) * 24, cy: 140 + Math.floor(i / 10) * 24, r: 5,
        fill: on ? C.teal : C.dim, opacity: on ? 0 : 0.5
      }, g));
    }
    S("rect", { x: 560, y: 170, width: 300, height: 130, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 710, 200, "Server · round k", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 710, 222, "aggregate adapters", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 710, 244, "w + Δw stays global", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    for (j = 0; j < 5; j++) {
      arrows.push(S("line", {
        x1: 60 + (sel[j] % 10) * 24 + 6, y1: 140 + Math.floor(sel[j] / 10) * 24,
        x2: 560, y2: 200 + j * 12, stroke: C.teal, "stroke-width": 1, opacity: 0
      }, g));
      movers.push(S("rect", {
        x: 60 + (sel[j] % 10) * 24, y: 140 + Math.floor(sel[j] / 10) * 24 - 5,
        width: 10, height: 10, fill: C.orange, opacity: 0
      }, g));
    }
    TX(g, 60, 382, "■ selected client   □ idle this round", { "font-size": 12, fill: C.sub });
    var cnt = makeCounters(g, [
      { x: 250, c: C.teal, label: "round" },
      { x: 500, c: C.orange, label: "clients per round" },
      { x: 750, c: C.blue, label: "local epochs" }
    ]);
    cnt.set(["k of 20", "5", "1"]);
    return {
      update: function (t) {
        var j2;
        for (j2 = 0; j2 < 5; j2++) {
          var a = clamp((t - 0.15 - j2 * 0.08) * 5, 0, 1);
          dots[sel[j2]].setAttribute("opacity", String(a));
          arrows[j2].setAttribute("opacity", String(a * 0.8));
          movers[j2].setAttribute("opacity", String(a));
          var mv = ease(clamp((t - 0.3 - j2 * 0.1) * 2, 0, 1));
          movers[j2].setAttribute("x", String(lerp(66, 550, mv)));
          movers[j2].setAttribute("y", String(lerp(140 + Math.floor(sel[j2] / 10) * 24 - 5, 196 + j2 * 12, mv)));
        }
      }
    };
  });
  /* ---------- scene 4: FedAvg ---------- */
  step("FedAvg: the server averages the uploaded adapters",
    "Only the A, B matrices cross the wire · fold W0 + BA once at deploy", function (g) {
    TX(g, 480, 128, "Δw ← (1/|M|) Σ Δw_n", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var cols = [C.blue, C.teal, C.orange, C.red, C.sub];
    var i, sq, lnk;
    for (i = 0; i < 5; i++) {
      sq = S("rect", { x: 110, y: 160 + i * 48, width: 26, height: 26, rx: 4, fill: "#141b23", stroke: cols[i], "stroke-width": 1.5 }, g);
      TX(g, 92, 178 + i * 48, "Δw" + (i + 1), { "font-size": 12, fill: cols[i], "text-anchor": "end" });
      S("line", { x1: 140, y1: 173 + i * 48, x2: 430, y2: 250, stroke: C.line, "stroke-width": 1 }, g);
    }
    S("circle", { cx: 452, cy: 250, r: 18, fill: "#141b23", stroke: C.ink, "stroke-width": 1.5 }, g);
    TX(g, 452, 256, "μ", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 470, y1: 250, x2: 640, y2: 250, stroke: C.line, "stroke-width": 1.5 }, g);
    var out = S("rect", { x: 660, y: 226, width: 48, height: 48, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 684, 300, "global adapter", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    TX(g, 684, 318, "next round down", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 480, 372, "100 shards, 5 uploads per round, 20 rounds", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "adapters in" },
      { x: 480, c: C.teal, label: "merged out" },
      { x: 720, c: C.orange, label: "rounds" }
    ]);
    cnt.set(["5", "1", "20"]);
    return {
      update: function (t) {
        var e = ease(t);
        out.setAttribute("width", String(lerp(10, 48, e)));
        out.setAttribute("height", String(lerp(10, 48, e)));
        out.setAttribute("x", String(684 - lerp(5, 24, e)));
        out.setAttribute("y", String(250 - lerp(5, 24, e)));
      }
    };
  });

  /* ---------- scene 5: heterogeneity pays ---------- */
  step("Heterogeneity pays: the union covers all 8 categories",
    "Figure 2 · each shard misses whole categories · pooling restores them", function (g) {
    TX(g, 210, 132, "one shard", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 700, 132, "pooled by FedIT", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var cats = ["OQA", "GQA", "C", "CQA", "B", "IE", "S", "CW"];
    var pool = [3611, 2191, 2136, 1823, 1768, 1512, 1263, 711];
    var shards = [
      { n: "Client 0", cats: { 2: 149, 3: 598, 7: 746 } },
      { n: "Client 3", cats: { 0: 985, 7: 507 } }
    ];
    var r, i, x;
    for (r = 0; r < 2; r++) {
      TX(g, 60, 176 + r * 96, shards[r].n, { "font-size": 12, fill: C.sub });
      for (i = 0; i < 8; i++) {
        x = 150 + i * 30;
        var present = shards[r].cats[i] !== undefined;
        S("rect", { x: x, y: 160 + r * 96, width: 24, height: 24, rx: 3, fill: present ? C.teal : "none", stroke: present ? C.teal : C.dim, "stroke-width": 1, "stroke-dasharray": present ? "none" : "3 3", opacity: present ? 1 : 0.6 }, g);
        if (present) TX(g, x + 12, 200 + r * 96, String(shards[r].cats[i]), { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      }
    }
    TX(g, 60, 368, "cats present: 3 and 2 of 8", { "font-size": 11, fill: C.dim });
    for (i = 0; i < 8; i++) {
      x = 470 + i * 58;
      var h = pool[i] / 3611 * 170;
      var bar = S("rect", { x: x, y: 360, width: 40, height: 0, rx: 3, fill: C.blue, opacity: 0.85 }, g);
      TX(g, x + 20, 378, cats[i], { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      var vt = TX(g, x + 20, 352 - h, String(pool[i]), { "font-size": 10, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      bar.__h = h; bar.__vt = vt;
    }
    var bars = [];
    var kids = g.childNodes;
    for (i = kids.length - 1; i >= 0; i--) {
      if (kids[i].__h !== undefined) bars.unshift(kids[i]);
      if (bars.length === 8) break;
    }
    var cnt = makeCounters(g, [
      { x: 200, c: C.teal, label: "cats · client 0" },
      { x: 480, c: C.orange, label: "cats · client 9" },
      { x: 760, c: C.blue, label: "cats pooled" }
    ]);
    cnt.set(["3", "2", "8"]);
    return {
      update: function (t) {
        var i2;
        for (i2 = 0; i2 < 8; i2++) {
          var e = ease(clamp((t - i2 * 0.06) * 1.8, 0, 1));
          bars[i2].setAttribute("height", String(bars[i2].__h * e));
          bars[i2].setAttribute("y", String(360 - bars[i2].__h * e));
          bars[i2].__vt.setAttribute("y", String(352 - bars[i2].__h * e));
          bars[i2].__vt.setAttribute("opacity", String(e));
        }
      }
    };
  });

  /* ---------- scene 6: results ---------- */
  step("Shepherd-7B: 76% of ChatGPT, above every local baseline",
    "GPT-4 auto-eval on 20 unseen questions · Figure 3 · relative to GPT-3.5-turbo", function (g) {
    var rows = [
      ["CentralizedModel", 81, "139.0/172.7", C.blue],
      ["Shepherd-7B (ours)", 76, "133.3/175.7", C.orange],
      ["Local-1", 72, "125.3/173.7", C.sub],
      ["Local-3", 72, "125.3/173.3", C.sub],
      ["Local-2", 71, "123.7/173.7", C.sub],
      ["LLaMA", 67, "118.3/176.0", C.teal]
    ];
    var i, y, bar, vt;
    var bars = [], vts = [];
    S("line", { x1: 820, y1: 118, x2: 820, y2: 400, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
    TX(g, 820, 110, "ChatGPT = 100%", { "font-size": 12, fill: C.red, "text-anchor": "middle" });
    for (i = 0; i < 6; i++) {
      y = 146 + i * 44;
      TX(g, 250, y + 12, rows[i][0], { "font-size": 13, fill: C.ink, "text-anchor": "end" });
      bar = S("rect", { x: 260, y: y, width: 0, height: 20, rx: 4, fill: rows[i][3], opacity: 0.9 }, g);
      vt = TX(g, 268, y + 14, rows[i][1] + "% · " + rows[i][2], { "font-size": 12, "font-weight": 700, fill: "#10151c", opacity: 0 });
      bars.push(bar); vts.push(vt);
    }
    var cnt = makeCounters(g, [
      { x: 220, c: C.orange, label: "vs ChatGPT" },
      { x: 480, c: C.teal, label: "vs LLaMA (Table 3)" },
      { x: 740, c: C.blue, label: "trainable share" }
    ]);
    cnt.set(["76%", "1.155×", "0.26%"]);
    return {
      update: function (t) {
        var i2;
        for (i2 = 0; i2 < 6; i2++) {
          var e = ease(clamp((t - i2 * 0.08) * 1.6, 0, 1));
          bars[i2].setAttribute("width", String(rows[i2][1] * 5.6 * e));
          vts[i2].setAttribute("opacity", String(e));
        }
      }
    };
  });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Federated Instruction Tuning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang et al. · ICASSP 2024 · 100 private clients, one averaged LoRA adapter",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();