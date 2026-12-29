/* attribute-simile-iccv2009 — animated explainer for Kumar, Berg, Belhumeur,
 * Nayar 2009, "Attribute and Simile Classifiers for Face Verification".
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/high-level-features-icml2012.js.
 * Usage: <script src="assets/anim/attribute-simile-iccv2009.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  /* a simple face glyph: circle head + eyes + mouth */
  function faceGlyph(parent, cx, cy, r, col, flash) {
    var g = S("g", null, parent);
    S("circle", { cx: cx, cy: cy, r: r, fill: flash ? "#3a2f33" : "#232c37", stroke: col, "stroke-width": 2.2 }, g);
    S("circle", { cx: cx - r * 0.35, cy: cy - r * 0.25, r: r * 0.13, fill: col }, g);
    S("circle", { cx: cx + r * 0.35, cy: cy - r * 0.25, r: r * 0.13, fill: col }, g);
    S("path", { d: "M" + (cx - r * 0.4) + " " + (cy + r * 0.35) + " q " + (r * 0.4) + " " + (flash ? r * 0.45 : r * 0.3) + " " + (r * 0.8) + " 0", fill: "none", stroke: col, "stroke-width": 2 }, g);
    return g;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the problem: pixels don't survive the wild ============ */
  step("Scene 1: The problem — flash, pose, and lighting change every pixel, so matching photos directly fails.",
    "LFW: 13,233 uncontrolled web photos of 5,749 people; the previous best reached only 78.47%",
    function (g) {
      TX(g, 40, 122, "two photos of the SAME person — one with flash, one without, different pose:",
        { "font-size": 16, fill: C.sub });
      /* left card */
      S("rect", { x: 70, y: 145, width: 190, height: 190, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, g);
      faceGlyph(g, 165, 235, 62, C.blue, true);
      TX(g, 165, 360, "flash photo", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      /* right card */
      S("rect", { x: 640, y: 145, width: 190, height: 190, rx: 10, fill: "#141b23", stroke: C.purple, "stroke-width": 2 }, g);
      faceGlyph(g, 745, 240, 58, C.purple, false);
      TX(g, 735, 360, "no flash, head tilted", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      /* pixel-diff panel in the middle */
      TX(g, 400, 140, "pixel diff:", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var rnd = mulberry32(20091011), dots = [], i;
      for (i = 0; i < 90; i++) {
        dots.push(S("rect", {
          x: 315 + rnd() * 170, y: 155 + rnd() * 180, width: 5, height: 5,
          fill: rnd() > 0.5 ? C.red : C.orange, opacity: 0
        }, g));
      }
      S("path", { d: "M 270 240 l 38 0 m -7 -5 l 7 5 l -7 5", fill: "none", stroke: C.dim, "stroke-width": 1.8 }, g);
      S("path", { d: "M 560 240 l 38 0 m -7 -5 l 7 5 l -7 5", fill: "none", stroke: C.dim, "stroke-width": 1.8 }, g);
      var verdict = TX(g, 400, 375, "differs everywhere → 'different person'?", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
      TX(g, 40, 398, "Aligning first helps a little — but alignment itself breaks on pose, and dense descriptors stay brittle.",
        { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "LFW images" },
        { x: 480, c: C.purple, label: "LFW people" },
        { x: 780, c: C.red, label: "previous best accuracy" }
      ]);
      return {
        update: function (t) {
          var on = ease(clamp((t - 0.2) * 2, 0, 1));
          for (var i = 0; i < dots.length; i++) {
            dots[i].setAttribute("opacity", (i / dots.length < on) ? 0.85 : 0);
          }
          verdict.setAttribute("opacity", on > 0.9 ? 1 : 0);
          ctr.set([String(Math.round(13233 * ease(clamp(t * 1.7, 0, 1)))),
            String(Math.round(5749 * ease(clamp(t * 1.7, 0, 1)))),
            (78.47 * ease(clamp(t * 1.7, 0, 1))).toFixed(2) + "%"]);
        }
      };
    });

  /* ============ scene 2 — attributes: learned yes/no questions ============ */
  step("Scene 2: Attributes — 65 trained yes/no questions; most answers agree even when flash flips one.",
    "Each attribute = RBF SVM over ≤6 greedy-selected region features; answers agree across pose and lighting",
    function (g) {
      TX(g, 40, 122, "describe each face by answering fixed questions — the two photos below get their own answers:",
        { "font-size": 16, fill: C.sub });
      var attrs = [
        { name: "Male", a: 0.7, b: 0.7 }, { name: "Smiling", a: 0.8, b: 0.7 },
        { name: "Chubby", a: -0.6, b: -0.5 }, { name: "Flash", a: 0.9, b: -0.8 },
        { name: "Shiny Skin", a: 0.8, b: -0.6 }, { name: "Color Photo", a: 0.9, b: 0.9 }
      ];
      var x0 = 210, wFull = 560, i;
      S("rect", { x: 430, y: 150, width: 12, height: 12, rx: 2, fill: C.teal }, g);
      TX(g, 448, 161, "photo A", { "font-size": 14, fill: C.sub });
      S("rect", { x: 540, y: 150, width: 12, height: 12, rx: 2, fill: C.teal, opacity: 0.45 }, g);
      TX(g, 558, 161, "photo B", { "font-size": 14, fill: C.sub });
      for (i = 0; i < attrs.length; i++) {
        var y = 190 + i * 33;
        TX(g, 195, y + 15, attrs[i].name, { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        var agree = (attrs[i].a * attrs[i].b) > 0;
        var colA = agree ? C.teal : C.red;
        /* bar for A (top) and B (bottom), sign = color side */
        var wA = Math.abs(attrs[i].a) * 260;
        S("rect", { x: x0, y: y, width: wA, height: 11, rx: 3, fill: colA, opacity: 0.9 }, g);
        var wB = Math.abs(attrs[i].b) * 260;
        S("rect", { x: x0, y: y + 14, width: wB, height: 11, rx: 3, fill: agree ? C.teal : C.red, opacity: 0.45 }, g);
      }
      var note = TX(g, 40, 398, "'Flash' and 'Shiny Skin' flip between photos — everything else agrees. Compare the agreements.",
        { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "describable attributes" },
        { x: 480, c: C.blue, label: "crowd labels per attribute" },
        { x: 780, c: C.purple, label: "features per SVM (max)" }
      ]);
      return {
        update: function (t) {
          note.setAttribute("opacity", ease(clamp((t - 0.55) * 2.4, 0, 1)));
          ctr.set([String(Math.round(65 * ease(clamp(t * 1.7, 0, 1)))),
            "1,000+", String(Math.round(6 * ease(clamp(t * 1.7 - 0.3, 0, 1)))) + (t > 0.9 ? "" : "…")]);
        }
      };
    });

  /* ============ scene 3 — similes: resemblance to reference people ============ */
  step("Scene 3: Similes — 'does this region resemble reference person j?' needs identity photos only.",
    "60 reference people × 8 regions · ≤600 positives + ≤6,000 negatives each — no attribute labels at all",
    function (g) {
      TX(g, 40, 122, "a face as 'a mouth like Obama's, a nose like Owen Wilson's' —",
        { "font-size": 16, fill: C.sub });
      TX(g, 40, 148, "train one classifier per (reference person, face region): theirs vs everyone else's.",
        { "font-size": 16, fill: C.sub });
      /* region rows with agreement bars for photo A and B */
      var rows = [
        { name: "eyes → R1", agree: true }, { name: "nose → R1", agree: true },
        { name: "mouth → R2", agree: true }, { name: "eyebrows → R2", agree: false }
      ];
      var x0 = 240, i;
      S("rect", { x: 400, y: 176, width: 12, height: 12, rx: 2, fill: C.teal }, g);
      TX(g, 418, 187, "photo A", { "font-size": 14, fill: C.sub });
      S("rect", { x: 510, y: 176, width: 12, height: 12, rx: 2, fill: C.teal, opacity: 0.45 }, g);
      TX(g, 528, 187, "photo B", { "font-size": 14, fill: C.sub });
      for (i = 0; i < rows.length; i++) {
        var y = 212 + i * 42;
        TX(g, 225, y + 20, rows[i].name, { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        var col = rows[i].agree ? C.teal : C.red;
        var hA = rows[i].agree ? 0.85 : 0.3;
        var hB = rows[i].agree ? 0.8 : -0.5;
        S("rect", { x: x0, y: y, width: Math.abs(hA) * 240, height: 13, rx: 3, fill: col, opacity: 0.9 }, g);
        S("rect", { x: x0, y: y + 17, width: Math.abs(hB) * 240, height: 13, rx: 3, fill: col, opacity: 0.45 }, g);
      }
      var note = TX(g, 40, 398, "Most answers agree across pose, illumination, and expression — and nobody labeled a single attribute.",
        { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "reference people" },
        { x: 480, c: C.blue, label: "face regions each" },
        { x: 780, c: C.orange, label: "attribute labels needed" }
      ]);
      return {
        update: function (t) {
          note.setAttribute("opacity", ease(clamp((t - 0.55) * 2.4, 0, 1)));
          ctr.set([String(Math.round(60 * ease(clamp(t * 1.7, 0, 1)))), "8",
            ease(clamp(t * 1.7, 0, 1)) >= 1 ? "0" : "…"]);
        }
      };
    });
/* ============ scene 4 — the verification feature ============ */
  step("Scene 4: Verification — per trait, compare answer difference and product, weighted near the boundary.",
    "p_i = (|a−b|, a·b) · g(mean) with a Gaussian g; 2n numbers per pair feed one SVM D",
    function (g) {
      TX(g, 40, 122, "each trait i turns the two answers a, b into a comparison feature:",
        { "font-size": 16, fill: C.sub });
      /* equation card */
      S("rect", { x: 40, y: 145, width: 500, height: 64, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 185, "pᵢ = ( |aᵢ − bᵢ| , aᵢ·bᵢ ) · g( ½(aᵢ + bᵢ) )",
        { "font-size": 19, fill: C.ink });
      TX(g, 40, 240, "g = Gaussian (mean 0, var 1) — confident agreements weigh more.",
        { "font-size": 15, fill: C.sub });
      /* gaussian curve */
      var gx = 580, gy = 265, gw = 320, gh = 130, i, pts = [];
      S("rect", { x: gx, y: gy - gh, width: gw, height: gh, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i <= 40; i++) {
        var u = -3 + 6 * i / 40, yv = Math.exp(-u * u / 2);
        pts.push((gx + 10 + (u + 3) / 6 * (gw - 20)) + "," + (gy - 12 - yv * (gh - 30)));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("line", { x1: gx + 10, y1: gy - 12, x2: gx + gw - 10, y2: gy - 12, stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, gx + gw / 2, gy + 20, "g(mean) — peak when both agree near 0", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* worked trait example */
      var ex = [
        { name: "Smiling", a: 0.8, b: 0.7 }, { name: "Flash", a: 0.9, b: -0.8 },
        { name: "Male", a: 0.7, b: 0.7 }
      ];
      TX(g, 40, 300, "example trait 'Flash': a=0.9, b=−0.8 →", { "font-size": 15, fill: C.ink });
      TX(g, 40, 326, "|a−b| = 1.7 (big disagreement)", { "font-size": 15, fill: C.red });
      TX(g, 40, 350, "a·b = −0.72 (opposite signs)", { "font-size": 15, fill: C.red });
      TX(g, 40, 374, "g(0.05) ≈ 1.0 (weight ≈ full)", { "font-size": 15, fill: C.orange });
      TX(g, 40, 398, "All 2n numbers per pair go into one SVM D — same D works for every trait type.",
        { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "numbers per pair per trait" },
        { x: 480, c: C.blue, label: "SVMs needed for comparison" },
        { x: 780, c: C.red, label: "accuracy change from tuning D" }
      ]);
      return {
        update: function (t) {
          ctr.set(["2", "1", "<1%"]);
          ctr.hide(t > 0.3 ? 1 : 0.15);
        }
      };
    });

  /* ============ scene 5 — labels at Mechanical Turk scale ============ */
  step("Scene 5: Labels at scale — Mechanical Turk: 3 workers per image, keep only unanimous answers.",
    "73,000 jobs × 30 images × 3 workers ≈ 6.5M inputs → >125,000 confirmed labels/month for <$5,000",
    function (g) {
      TX(g, 40, 122, "every image is judged by 3 workers; a label counts only if all three agree:",
        { "font-size": 16, fill: C.sub });
      var rnd = mulberry32(1971), rows = [], i, j;
      for (i = 0; i < 5; i++) {
        var y = 160 + i * 46;
        S("rect", { x: 60, y: y, width: 60, height: 36, rx: 4, fill: "#232c37", stroke: C.line, "stroke-width": 1 }, g);
        faceGlyph(g, 90, y + 18, 11, C.sub, rnd() > 0.5);
        var votes = [];
        for (j = 0; j < 3; j++) {
          votes.push(S("circle", { cx: 160 + j * 30, cy: y + 18, r: 8, fill: C.grey }, g));
        }
        var stamp = TX(g, 270, y + 24, "", { "font-size": 16, fill: C.teal, opacity: 0 });
        rows.push({ votes: votes, stamp: stamp, keep: rnd() > 0.35 });
      }
      var drop = TX(g, 40, 398, "Ties and dissents are thrown away — quality over volume, and cheap.",
        { "font-size": 15, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "confirmed labels / month" },
        { x: 480, c: C.blue, label: "crowd inputs processed" },
        { x: 780, c: C.orange, label: "cost per month (under)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var r = rows[i], p = clamp(t * 2.2 - i * 0.22, 0, 1);
            for (var j = 0; j < 3; j++) {
              var lit = p > (j + 1) / 4;
              r.votes[j].setAttribute("fill", lit ? (r.keep ? C.teal : C.red) : C.grey);
            }
            r.stamp.setAttribute("opacity", p >= 0.99 ? 1 : 0);
            r.stamp.textContent = r.keep ? "✓ kept" : "✗ dropped";
          }
          drop.setAttribute("opacity", ease(clamp((t - 0.6) * 2.5, 0, 1)));
          var q = ease(clamp(t * 1.6, 0, 1));
          ctr.set([Math.round(125000 * q).toLocaleString("en-US"),
            (6.5 * q).toFixed(1) + "M",
            q >= 1 ? "<$5,000" : "…"]);
        }
      };
    });

  /* ============ scene 6 — headline: LFW ============ */
  step("Scene 6: Headline — attribute + simile + hybrid all beat every prior result on LFW View 2.",
    "Hybrid descriptor: 85.29% ± 1.23 — a 31.68% cut in verification error vs the previous 78.47%",
    function (g) {
      var base = 404, rows = [
        { name: "Nowak", v: 73.93, c: C.grey },
        { name: "MERL + Nowak", v: 76.18, c: C.grey },
        { name: "funneled hybrid descriptor", v: 78.47, c: C.orange },
        { name: "attributes", v: 83.62, c: C.blue },
        { name: "similes", v: 84.14, c: C.purple },
        { name: "hybrid (this paper)", v: 85.29, c: C.teal }
      ];
      TX(g, 40, 118, "LFW View 2 accuracy — trait methods vs prior state of the art:",
        { "font-size": 16, fill: C.sub });
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = base - (i + 1) * 44;
        TX(g, 260, y + 26, rows[i].name, { "font-size": 14, fill: i === 5 ? C.ink : C.sub, "text-anchor": "end" });
        var w = (rows[i].v - 60) / 30 * 560;
        bars.push(S("rect", { x: 272, y: y + 8, width: 0, height: 26, rx: 4, fill: rows[i].c, opacity: i === 5 ? 1 : 0.85 }, g));
        vals.push({ txt: TX(g, 280, y + 26, "", { "font-size": 15, fill: rows[i].c, opacity: 0 }), w: w });
      }
      var errA = TX(g, 775, 350, "error  17.41% → 11.71%", { "font-size": 17, fill: C.teal, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var errB = TX(g, 775, 382, "= 31.68% lower", { "font-size": 22, fill: C.teal, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp((t - i * 0.07) * 1.9, 0, 1));
            bars[i].setAttribute("width", vals[i].w * p);
            vals[i].txt.setAttribute("opacity", p > 0.99 ? 1 : 0);
            vals[i].txt.setAttribute("x", 282 + vals[i].w * p);
            vals[i].txt.textContent = rows[i].v.toFixed(2) + "%";
          }
          var q = ease(clamp((t - 0.6) * 2.2, 0, 1));
          errA.setAttribute("opacity", q);
          errB.setAttribute("opacity", q);
        }
      };
    });

  /* ============ mount — same engine as high-level-features-icml2012.js ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Attribute and Simile Classifiers", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kumar, Berg, Belhumeur, Nayar · ICCV 2009 · Helmholtz Prize 2019 — face verification without aligning pixels",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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