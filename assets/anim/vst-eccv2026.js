/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* Scene 1: the spatial blind spot */
step("VLMs recognize objects but miss 3D space: GPT-4o scores 30.3 on MMSI and 34.0 on VSI.", "VST closes the gap with data alone", function (g) {
  var base = 400, bars = [];
  TX(g, 480, 130, "The spatial blind spot", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g, 480, 158, "benchmark accuracy (%) | higher is better", { "text-anchor": "middle", fill: C.dim });
  var groups = [
    { name: "MMSI-Bench", x: 190, vals: [["GPT-4o", 30.3, C.slate], ["Qwen2.5-VL-3B", 26.5, C.slate], ["VST-7B-RL", 34.8, C.teal]] },
    { name: "VSI-Bench", x: 590, vals: [["GPT-4o", 34.0, C.slate], ["Qwen2.5-VL-3B", 29.6, C.slate], ["VST-7B-RL", 61.2, C.teal]] }
  ];
  groups.forEach(function (gr) {
    TX(g, gr.x + 81, 196, gr.name, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    gr.vals.forEach(function (v, i) {
      var x = gr.x + i * 66;
      var r = S("rect", { x: x, y: base, width: 54, height: 0, rx: 3, fill: v[2], opacity: i === 2 ? 1 : 0.75 }, g);
      var vt = TX(g, x + 27, base - 8, String(v[1]), { "font-size": 15, "font-weight": 700, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
      var lt = TX(g, x + 27, base + 22, v[0].replace("Qwen2.5-VL-3B", "Qwen2.5-3B"), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      bars.push([r, vt, lt, v[1], x]);
    });
  });
  S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 2 }, g);
  TX(g, 480, 452, "pixels are not 3D space - the gap doubles on video", { "font-size": 15, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return {
    update: function (t) {
      bars.forEach(function (b, i) {
        var e = ease(clamp((t - 0.1 - i * 0.05) / 0.5, 0, 1));
        var h = b[3] * 3.4 * e;
        b[0].setAttribute("y", base - h); b[0].setAttribute("height", h);
        b[1].setAttribute("y", base - h - 8); b[1].setAttribute("opacity", e > 0.85 ? 1 : 0);
        b[2].setAttribute("opacity", e);
      });
    }
  };
});

/* Scene 2: framework overview */
step("VST feeds a VST dataset into a plain VLM: no 3D encoder, same backbone, spatial state-of-the-art.", "VST framework", function (g) {
  var g1 = S("g", { opacity: 0 }, g), g2 = S("g", { opacity: 0 }, g), g3 = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 150, width: 200, height: 190, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g1);
  TX(g1, 160, 180, "plain VLM", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 90, y: 200, width: 140, height: 30, rx: 6, fill: C.blue, opacity: 0.25, stroke: C.blue }, g1);
  TX(g1, 160, 220, "ViT encoder", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 90, y: 240, width: 140, height: 30, rx: 6, fill: C.violet, opacity: 0.25, stroke: C.violet }, g1);
  TX(g1, 160, 260, "MLP merger", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 90, y: 280, width: 140, height: 34, rx: 6, fill: C.teal, opacity: 0.2, stroke: C.teal }, g1);
  TX(g1, 160, 302, "language model", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  arrow(g1, 268, 245, 350, 245, C.dim);
  S("rect", { x: 358, y: 140, width: 240, height: 210, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g2);
  TX(g2, 478, 172, "VST dataset", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 380, y: 192, width: 196, height: 56, rx: 8, fill: C.slate, opacity: 0.5 }, g2);
  TX(g2, 478, 216, "VST-P  4.1M", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 478, 236, "19 perception skills", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 380, y: 260, width: 196, height: 56, rx: 8, fill: C.slate, opacity: 0.5 }, g2);
  TX(g2, 478, 284, "VST-R  135K", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 478, 304, "CoT + rule-checked RL", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  arrow(g2, 606, 245, 688, 245, C.teal);
  S("rect", { x: 696, y: 150, width: 204, height: 86, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g3);
  TX(g3, 798, 180, "spatial SOTA", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g3, 798, 206, "VSI 61.2 | MMSI 34.8", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 696, y: 254, width: 204, height: 86, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g3);
  TX(g3, 798, 284, "general intact", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g3, 798, 310, "MM-AVG kept + LIBERO +8.6%", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
  TX(g, 480, 420, "same ViT-MLP-LLM backbone - the 3D prior lives in the data", { "font-size": 15, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return {
    update: function (t) {
      fade([g1, g2, g3], t);
    }
  };
});
/* Scene 3: the data mix */
step("VST-P spans 4.1M perception samples (64.8% single-image, 33.1% multi-image, 2.1% video); VST-R adds 135K reasoning samples.", "VST data composition", function (g) {
  var g1 = S("g", { opacity: 0 }, g), g2 = S("g", { opacity: 0 }, g);
  TX(g1, 120, 150, "VST-P  4.1M (SFT)", { "font-size": 16, "font-weight": 800, fill: C.ink });
  var segs = [[64.8, C.teal, "single 64.8%"], [33.1, C.orange, "multi 33.1%"], [2.1, C.violet, ""]];
  var x = 120, seg = [];
  segs.forEach(function (s) {
    var w = s[0] * 7.2;
    var r = S("rect", { x: x, y: 170, width: 0, height: 40, fill: s[1], opacity: 0.8 }, g1);
    var t = TX(g1, x + w / 2, 196, s[2], { "font-size": 13, "font-weight": 700, fill: C.bg, "text-anchor": "middle", opacity: 0 });
    seg.push([r, t, w, x]); x += w + 3;
  });
  TX(g1, x + 62, 196, "video 2.1%", { "font-size": 12, fill: C.violet, "text-anchor": "middle", opacity: 0.9 });
  TX(g2, 120, 260, "VST-R  135K (reasoning)", { "font-size": 16, "font-weight": 800, fill: C.ink });
  var seg2 = [[77.8, C.blue, "CoT 77.8%"], [22.2, C.red, "RL 22.2%"]];
  x = 120; var segb = [];
  seg2.forEach(function (s) {
    var w = s[0] * 5.4;
    var r = S("rect", { x: x, y: 280, width: 0, height: 40, fill: s[1], opacity: 0.8 }, g2);
    var t = TX(g2, x + w / 2, 306, s[2], { "font-size": 13, "font-weight": 700, fill: C.bg, "text-anchor": "middle", opacity: 0 });
    segb.push([r, t, w, x]); x += w + 3;
  });
  var chips = ["3D det 1586K", "depth 412K", "corr. 361K", "dist. 251K", "measure 175K", "3D grnd 170K"];
  var ch = [];
  chips.forEach(function (c, i) {
    var cx = 120 + (i % 3) * 250, cy = 360 + Math.floor(i / 3) * 38;
    var r = S("rect", { x: cx, y: cy - 18, width: 220, height: 28, rx: 14, fill: C.slate, opacity: 0 }, g2);
    var t = TX(g2, cx + 110, cy + 1, c, { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    ch.push([r, t]);
  });
  TX(g, 480, 452, "19 skills, 3 input types, general data mixed in to prevent forgetting", { "font-size": 15, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return {
    update: function (t) {
      fade([g1, g2], t);
      var e = ease(clamp((t - 0.2) / 0.5, 0, 1));
      seg.forEach(function (s) { s[0].setAttribute("width", s[2] * e); s[1].setAttribute("opacity", e > 0.8 ? 1 : 0); });
      segb.forEach(function (s) { s[0].setAttribute("width", s[2] * e); s[1].setAttribute("opacity", e > 0.8 ? 1 : 0); });
      ch.forEach(function (c, i) { var e2 = ease(clamp((t - 0.4 - i * 0.05) / 0.4, 0, 1)); c[0].setAttribute("opacity", 0.5 * e2); c[1].setAttribute("opacity", e2); });
    }
  };
});

/* Scene 4: BEV-prompted CoT + three stages */
step("Stage 2 trick: the teacher writes CoT while shown a bird's-eye-view floor plan, so chains of thought are spatially coherent.", "BEV prompting", function (g) {
  var g1 = S("g", { opacity: 0 }, g), g2 = S("g", { opacity: 0 }, g), g3 = S("g", { opacity: 0 }, g);
  TX(g1, 130, 140, "RGB views", { "font-size": 13, fill: C.sub });
  [0, 1, 2].forEach(function (i) {
    S("rect", { x: 70 + i * 66, y: 152, width: 56, height: 42, rx: 4, fill: C.slate, opacity: 0.7, stroke: C.line }, g1);
    S("rect", { x: 82 + i * 66, y: 164, width: 14, height: 10, fill: C.orange, opacity: 0.8 }, g1);
    S("rect", { x: 100 + i * 66, y: 176, width: 10, height: 8, fill: C.blue, opacity: 0.8 }, g1);
  });
  TX(g1, 130, 226, "BEV render (from GT 3D boxes)", { "font-size": 13, fill: C.teal });
  S("rect", { x: 70, y: 238, width: 150, height: 110, rx: 6, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  S("rect", { x: 88, y: 254, width: 40, height: 26, fill: C.orange, opacity: 0.55 }, g1);
  S("rect", { x: 148, y: 262, width: 28, height: 40, fill: C.blue, opacity: 0.55 }, g1);
  S("rect", { x: 100, y: 306, width: 60, height: 18, fill: C.teal, opacity: 0.45 }, g1);
  arrow(g1, 232, 250, 300, 250, C.dim);
  S("rect", { x: 308, y: 216, width: 150, height: 70, rx: 8, fill: C.violet, opacity: 0.25, stroke: C.violet, "stroke-width": 2 }, g1);
  TX(g1, 383, 244, "teacher VLM", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 383, 266, "sees top-down sketch", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  arrow(g1, 466, 250, 534, 250, C.teal);
  S("rect", { x: 542, y: 200, width: 350, height: 104, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g1);
  TX(g1, 560, 226, "CoT:  \"First, the desk is left of the cabinet...", { "font-size": 13, fill: C.sub });
  TX(g1, 560, 250, "...the trash can sits between them. Combining...", { "font-size": 13, fill: C.sub });
  TX(g1, 560, 274, "...these, the bottle is northwest. -> D\"", { "font-size": 13, fill: C.teal });
  TX(g2, 70, 360, "Stage 1  SFT", { "font-size": 14, "font-weight": 700, fill: C.ink });
  TX(g2, 70, 382, "VST-P 4.1M", { "font-size": 12, fill: C.dim });
  arrow(g2, 220, 368, 320, 368, C.dim);
  TX(g2, 340, 360, "Stage 2  cold start", { "font-size": 14, "font-weight": 700, fill: C.ink });
  TX(g2, 340, 382, "CoT half of VST-R", { "font-size": 12, fill: C.dim });
  arrow(g2, 520, 368, 620, 368, C.dim);
  TX(g2, 640, 360, "Stage 3  GRPO RL", { "font-size": 14, "font-weight": 700, fill: C.teal });
  TX(g2, 640, 382, "RL half of VST-R", { "font-size": 12, fill: C.dim });
  TX(g3, 480, 436, "layout first, answer second - a textual CoT stays general", { "font-size": 15, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2, g3], t); } };
});

/* Scene 5: verifiable rewards lift reasoning */
step("GRPO scores every response with rules: accuracy + format, and for 3D boxes IoU+F1. MMSI climbs 31.7 -> 35.3.", "verifiable rewards", function (g) {
  var g1 = S("g", { opacity: 0 }, g), g2 = S("g", { opacity: 0 }, g);
  TX(g1, 120, 150, "R(y, y-hat)  =  R-acc  +  R-format      (Eq. 2)", { "font-size": 17, "font-weight": 700, fill: C.ink });
  TX(g1, 120, 180, "R-3d  =  0.5 x R-IoU  +  0.5 x R-F1    (Eq. 3, boxes matched by IoU > 0.25)", { "font-size": 15, fill: C.sub });
  TX(g1, 120, 210, "GRPO: no value model - each answer is scored against its group", { "font-size": 14, fill: C.dim });
  var base = 400, data = [["cold + CoT", 31.7, C.slate], ["cold, no CoT", 33.6, C.blue], ["RL + CoT", 35.3, C.teal]], bars = [];
  data.forEach(function (d, i) {
    var x = 200 + i * 210;
    var r = S("rect", { x: x, y: base, width: 120, height: 0, rx: 4, fill: d[2], opacity: i === 2 ? 1 : 0.75 }, g2);
    var vt = TX(g2, x + 60, base - 8, String(d[1]), { "font-size": 16, "font-weight": 800, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
    var lt = TX(g2, x + 60, base + 22, d[0], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    bars.push([r, vt, lt, d[1]]);
  });
  S("line", { x1: 140, y1: base, x2: 830, y2: base, stroke: C.line, "stroke-width": 2 }, g2);
  TX(g2, 120, 262, "MMSI-Bench", { "font-size": 14, "font-weight": 700, fill: C.ink });
  TX(g2, 120, 284, "cold-start CoT hurts", { "font-size": 12, fill: C.red });
  TX(g2, 120, 304, "(31.7 < 33.6);", { "font-size": 12, fill: C.dim });
  TX(g2, 120, 324, "RL fixes it: +8.9%", { "font-size": 12, fill: C.teal });
  TX(g, 480, 452, "correctness is checkable by rules - no learned reward model to hack", { "font-size": 15, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return {
    update: function (t) {
      fade([g1, g2], t);
      bars.forEach(function (b, i) {
        var e = ease(clamp((t - 0.25 - i * 0.08) / 0.5, 0, 1));
        var h = (b[3] - 28) * 6.5 * e;
        b[0].setAttribute("y", base - h); b[0].setAttribute("height", h);
        b[1].setAttribute("y", base - h - 8); b[1].setAttribute("opacity", e > 0.85 ? 1 : 0);
      });
    }
  };
});

/* Scene 6: headline results */
step("Headline: VST-7B-RL beats every open and closed baseline on spatial benchmarks - and the skills transfer to 3D detection and robot manipulation.", "results", function (g) {
  var g1 = g;
  var cards = [
    ["VSI-Bench", "61.2", "+27 vs GPT-4o", C.teal],
    ["MMSI-Bench", "34.8", "best open-source", C.blue],
    ["SUN RGB-D AP@15", "44.2", "vs 33.5 Seed1.5-VL", C.orange],
    ["LIBERO (2.5K)", "+8.6", "61.7 vs 53.1 Qwen", C.violet]
  ];
  var els = [];
  cards.forEach(function (c, i) {
    var x = 60 + (i % 2) * 430, y = 120 + Math.floor(i / 2) * 145;
    var card = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: 400, height: 125, rx: 10, fill: "#131a22", stroke: C.line }, card);
    S("rect", { x: x, y: y, width: 6, height: 125, rx: 3, fill: c[3] }, card);
    TX(card, x + 24, y + 30, c[0], { "font-size": 15, "font-weight": 700, fill: C.sub });
    TX(card, x + 24, y + 82, c[1], { "font-size": 40, "font-weight": 800, fill: c[3] });
    TX(card, x + 24, y + 108, c[2], { "font-size": 13, fill: C.dim });
    els.push([card, i]);
  });
  TX(g, 480, 452, "No 3D encoder: data + three training stages = spatial SOTA and better robots.", { "font-size": 15, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return {
    update: function (t) {
      els.forEach(function (e) {
        var o = ease(clamp((t - 0.1 - e[1] * 0.14) / 0.3, 0, 1));
        e[0].setAttribute("opacity", o);
      });
    }
  };
});
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Visual Spatial Tuning: Teaching VLMs 3D Space with Data Alone", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "R. Yang et al. (ECCV 2026) | Qwen2.5-VL 3B/7B/32B | perception, reasoning, VLA transfer", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
