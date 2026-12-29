/* DreamBooth (CVPR 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dreambooth-cvpr2023.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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

  /* ============ scene 1 — the photo booth ============ */
  step("Give a text-to-image diffusion model 3-5 photos of one subject plus a rare token, fine-tune briefly, and the token names the subject in any prompt.",
    "Fine-tuning binds the identifier to the subject; prompts then re-render it anywhere.",
    function (g) {
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "dbArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      function panel(x, y, w, h, color, l1, l2) {
        var grp = S("g", null, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: color, "stroke-width": 2 }, grp);
        TX(grp, x + w / 2, y + h / 2 + (l2 ? -4 : 5), l1, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(grp, x + w / 2, y + h / 2 + 15, l2, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        return grp;
      }
      TX(g, 145, 128, "3-5 photos of your subject", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var photos = [];
      for (var i = 0; i < 4; i++) photos.push(panel(60 + (i % 2) * 100, 145 + Math.floor(i / 2) * 85, 88, 72, C.blue, "photo " + (i + 1), null));
      var chip = S("g", null, g);
      S("rect", { x: 330, y: 108, width: 220, height: 40, rx: 20, fill: "#1a222c", stroke: C.orange, "stroke-width": 2 }, chip);
      TX(chip, 440, 133, "prompt: \"a [V] dog\"", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var ft = panel(355, 195, 170, 90, C.teal, "Fine-tune", "all layers · ~1000 steps");
      var a1 = S("path", { d: "M258 220 L 348 230", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#dbArrow)", opacity: 0 }, g);
      var a2 = S("path", { d: "M440 150 L 440 188", fill: "none", stroke: C.orange, "stroke-width": 2, "marker-end": "url(#dbArrow)", opacity: 0 }, g);
      var gens = [];
      var gtxt = ["on the beach", "in the snow", "wearing a hat"];
      for (i = 0; i < 3; i++) {
        var gp = panel(700, 135 + i * 88, 175, 74, C.teal, "[V] " + gtxt[i], "generated");
        gp.setAttribute("opacity", 0);
        gens.push(gp);
        var ag = S("path", { d: "M532 240 C 610 240 " + (660) + " " + (172 + i * 88) + " 692 " + (172 + i * 88), fill: "none", stroke: C.line, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
        gens.push(ag);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "input images" },
        { x: 480, c: C.orange, label: "rare-token identifier" },
        { x: 760, c: C.teal, label: "fine-tune steps" }
      ]);
      ctr.set(["0", "0", "0"]);
      return {
        update: function (t) {
          var e0 = ease(clamp(t / 0.18, 0, 1));
          for (var i = 0; i < 4; i++) photos[i].setAttribute("opacity", clamp(e0 * 1.3 - i * 0.08, 0, 1));
          var e1 = ease(clamp((t - 0.2) / 0.15, 0, 1));
          chip.setAttribute("opacity", e1);
          a2.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.35) / 0.15, 0, 1));
          a1.setAttribute("opacity", e2);
          ft.setAttribute("opacity", clamp(e2 * 1.2, 0, 1));
          for (i = 0; i < 3; i++) {
            var e3 = ease(clamp((t - 0.5 - i * 0.1) / 0.15, 0, 1));
            gens[i * 2].setAttribute("opacity", e3);
            gens[i * 2 + 1].setAttribute("opacity", e3);
          }
          ctr.set([t < 0.28 ? String(Math.round(lerp(0, 4, ease(clamp((t - 0.05) / 0.2, 0, 1))))) : "3-5",
            t > 0.35 ? "1" : "0",
            t > 0.85 ? "~1000" : String(Math.round(lerp(0, 1000, ease(clamp((t - 0.55) / 0.28, 0, 1))))) ] );
        }
      };
    });

  /* ============ scene 2 — the class noun matters ============ */
  step("Prompt design is load-bearing: the class noun tethers the pretrained class prior to the identifier; wrong or missing class shapes the subject worse.",
    "DINO subject fidelity, 5 subjects (Table 4): correct class 0.744, wrong class 0.454, no class 0.303.",
    function (g) {
      var base = 375, maxH = 210, vals = [0.744, 0.454, 0.303], cols = [C.teal, C.orange, C.red];
      var names = ["correct class", "wrong class", "no class"], centers = [240, 460, 680];
      TX(g, 120, 140, "Subject fidelity (DINO) by prompt class noun", { "font-size": 15, fill: C.sub });
      S("line", { x1: 120, y1: base, x2: 800, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], vls = [], i;
      for (i = 0; i < 3; i++) {
        bars.push(S("rect", { x: centers[i] - 45, y: base, width: 90, height: 0, rx: 4, fill: cols[i] }, g));
        vls.push(TX(g, centers[i], base - 10, "0.000", { "font-size": 18, "font-weight": 800, fill: cols[i], "text-anchor": "middle", opacity: 0 }));
        TX(g, centers[i], 398, names[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "correct class DINO" },
        { x: 480, c: C.orange, label: "wrong class DINO" },
        { x: 760, c: C.red, label: "no class DINO" }
      ]);
      ctr.set(["0.000", "0.000", "0.000"]);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var e = ease(clamp((t - 0.1 - i * 0.18) / 0.25, 0, 1));
            var h = vals[i] * maxH * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vls[i].setAttribute("opacity", e);
            vls[i].setAttribute("y", base - h - 10);
            vls[i].textContent = (vals[i] * e).toFixed(3);
          }
          ctr.set([(0.744 * ease(clamp((t - 0.15) / 0.25, 0, 1))).toFixed(3),
            (0.454 * ease(clamp((t - 0.33) / 0.25, 0, 1))).toFixed(3),
            (0.303 * ease(clamp((t - 0.51) / 0.25, 0, 1))).toFixed(3)]);
          if (t > 0.85) ctr.set(["0.744", "0.454", "0.303"]);
        }
      };
    });

  /* ============ scene 3 — prior-preservation loss ============ */
  step("Two supervision streams share the weights: reconstruct the subject pair, and re-denoise self-generated class priors from the frozen model (weight lambda).",
    "The prior term is autogenous: the frozen model's own 'a dog' samples, ~1000 of them during training.",
    function (g) {
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "dbArrow2", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.dim }, mk);
      function panel(x, y, w, h, color, l1, l2) {
        var grp = S("g", null, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: color, "stroke-width": 2 }, grp);
        TX(grp, x + w / 2, y + h / 2 + (l2 ? -4 : 5), l1, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(grp, x + w / 2, y + h / 2 + 15, l2, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        return grp;
      }
      var rec = S("g", null, g);
      panel(60, 130, 140, 64, C.blue, "subject photos", "3-5 images");
      panel(60, 210, 140, 36, C.orange, "\"a [V] dog\"", null);
      var pri = S("g", null, g);
      panel(60, 300, 140, 64, C.dim, "frozen model", "never updated");
      panel(225, 312, 105, 40, C.dim, "\"a dog\"", null);
      var xpr = panel(355, 306, 130, 52, C.blue, "x_pr priors", "~1000 samples");
      var lrec = panel(340, 150, 180, 60, C.teal, "reconstruction loss", "denoise subject pair");
      var lppl = panel(510, 300, 200, 60, C.teal, "prior loss · λ = 1", "denoise x_pr vs itself");
      var out = panel(760, 210, 150, 84, C.teal, "fine-tuned model", "all layers updated");
      var arrows = [
        S("path", { d: "M200 162 C 260 162 280 175 333 178", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#dbArrow2)", opacity: 0 }, g),
        S("path", { d: "M200 228 C 260 228 280 195 333 188", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#dbArrow2)", opacity: 0 }, g),
        S("path", { d: "M200 332 L 218 332", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#dbArrow2)", opacity: 0 }, g),
        S("path", { d: "M330 332 L 348 332", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#dbArrow2)", opacity: 0 }, g),
        S("path", { d: "M485 330 C 495 330 495 330 503 330", fill: "none", stroke: C.dim, "stroke-width": 2, "marker-end": "url(#dbArrow2)", opacity: 0 }, g),
        S("path", { d: "M520 180 C 640 180 700 235 753 245", fill: "none", stroke: C.teal, "stroke-width": 2, "marker-end": "url(#dbArrow2)", opacity: 0 }, g),
        S("path", { d: "M710 330 C 735 330 735 280 753 262", fill: "none", stroke: C.teal, "stroke-width": 2, "marker-end": "url(#dbArrow2)", opacity: 0 }, g)
      ];
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "prior weight lambda" },
        { x: 500, c: C.blue, label: "prior samples during training" },
        { x: 760, c: C.orange, label: "personalization time" }
      ]);
      ctr.set(["0", "0", "0"]);
      return {
        update: function (t) {
          var e1 = ease(clamp((t - 0.05) / 0.2, 0, 1));
          rec.setAttribute("opacity", e1);
          arrows[0].setAttribute("opacity", e1); arrows[1].setAttribute("opacity", e1);
          lrec.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.3) / 0.2, 0, 1));
          pri.setAttribute("opacity", e2);
          xpr.setAttribute("opacity", e2);
          arrows[2].setAttribute("opacity", e2); arrows[3].setAttribute("opacity", e2); arrows[4].setAttribute("opacity", e2);
          lppl.setAttribute("opacity", e2);
          var e3 = ease(clamp((t - 0.55) / 0.2, 0, 1));
          out.setAttribute("opacity", e3);
          arrows[5].setAttribute("opacity", e3); arrows[6].setAttribute("opacity", e3);
          ctr.set([t > 0.3 ? "1" : "0",
            String(Math.round(lerp(0, 1000, ease(clamp((t - 0.35) / 0.25, 0, 1))))),
            t > 0.6 ? "~5 min" : "0"]);
          if (t > 0.85) ctr.set(["1", "~1000", "~5 min"]);
        }
      };
    });

  /* ============ scene 4 — what the prior term buys ============ */
  step("Without the prior term the model drifts: 'dog' collapses onto the trained dog. The prior term cuts prior collapse (PRES) and restores pose diversity (DIV).",
    "Imagen ablation over 15 subjects (Table 3): PRES 0.664 to 0.493, DIV 0.371 to 0.391.",
    function (g) {
      var base = 375, groups = [
        { cx: 290, title: "PRES  (lower = less collapse)", scale: 0.7, a: 0.664, b: 0.493 },
        { cx: 660, title: "DIV  (higher = more diversity)", scale: 0.45, a: 0.371, b: 0.391 }
      ];
      var i, j, bars = [], vls = [];
      for (i = 0; i < 2; i++) {
        TX(g, groups[i].cx, 140, groups[i].title, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        S("line", { x1: groups[i].cx - 130, y1: base, x2: groups[i].cx + 130, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        for (j = 0; j < 2; j++) {
          var bx = groups[i].cx + (j === 0 ? -85 : 15), col = j === 0 ? C.red : C.teal;
          bars.push({ r: S("rect", { x: bx, y: base, width: 70, height: 0, rx: 4, fill: col }, g), v: groups[i][j === 0 ? "a" : "b"], sc: groups[i].scale, cx: bx + 35 });
          TX(g, bx + 35, 398, j === 0 ? "w/o PPL" : "w/ PPL", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
          vls.push(TX(g, bx + 35, base - 10, "", { "font-size": 16, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 }));
        }
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "PRES without PPL" },
        { x: 480, c: C.teal, label: "PRES with PPL" },
        { x: 760, c: C.teal, label: "DIV with PPL" }
      ]);
      ctr.set(["0.000", "0.000", "0.000"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - 0.08 - i * 0.12) / 0.25, 0, 1));
            var h = bars[i].v / bars[i].sc * 200 * e;
            bars[i].r.setAttribute("height", h);
            bars[i].r.setAttribute("y", base - h);
            vls[i].setAttribute("opacity", e);
            vls[i].setAttribute("y", base - h - 8);
            vls[i].textContent = (bars[i].v * e).toFixed(3);
          }
          ctr.set([(0.664 * ease(clamp((t - 0.12) / 0.25, 0, 1))).toFixed(3),
            (0.493 * ease(clamp((t - 0.3) / 0.25, 0, 1))).toFixed(3),
            (0.391 * ease(clamp((t - 0.48) / 0.25, 0, 1))).toFixed(3)]);
          if (t > 0.8) ctr.set(["0.664", "0.493", "0.391"]);
        }
      };
    });

  /* ============ scene 5 — fine-tuning vs textual inversion ============ */
  step("Against concurrent Textual Inversion, DreamBooth wins every axis: subject fidelity (DINO, CLIP-I) and prompt fidelity (CLIP-T), Table 1.",
    "DreamBooth (Imagen) vs Textual Inversion (Stable Diffusion); real-image ceiling DINO 0.774.",
    function (g) {
      var base = 375, sc = 0.85, maxH = 205;
      var groups = [
        { cx: 200, name: "DINO", a: 0.696, b: 0.569 },
        { cx: 480, name: "CLIP-I", a: 0.812, b: 0.780 },
        { cx: 760, name: "CLIP-T", a: 0.306, b: 0.255 }
      ];
      var i, j, bars = [], vls = [];
      S("rect", { x: 300, y: 112, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 319, 124, "DreamBooth", { "font-size": 15 });
      S("rect", { x: 470, y: 112, width: 13, height: 13, rx: 3, fill: C.red }, g);
      TX(g, 489, 124, "Textual Inversion", { "font-size": 15 });
      for (i = 0; i < 3; i++) {
        TX(g, groups[i].cx, 152, groups[i].name, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        S("line", { x1: groups[i].cx - 120, y1: base, x2: groups[i].cx + 120, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        for (j = 0; j < 2; j++) {
          var bx = groups[i].cx + (j === 0 ? -82 : 12), col = j === 0 ? C.teal : C.red, v = groups[i][j === 0 ? "a" : "b"];
          bars.push({ r: S("rect", { x: bx, y: base, width: 70, height: 0, rx: 4, fill: col }, g), v: v, cx: bx + 35 });
          vls.push(TX(g, bx + 35, base - 10, "", { "font-size": 15, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 }));
        }
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "DreamBooth DINO" },
        { x: 480, c: C.teal, label: "DreamBooth CLIP-I" },
        { x: 760, c: C.teal, label: "DreamBooth CLIP-T" }
      ]);
      ctr.set(["0.000", "0.000", "0.000"]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - 0.06 - i * 0.07) / 0.22, 0, 1));
            var h = bars[i].v / sc * maxH * e;
            bars[i].r.setAttribute("height", h);
            bars[i].r.setAttribute("y", base - h);
            vls[i].setAttribute("opacity", e);
            vls[i].setAttribute("y", base - h - 8);
            vls[i].textContent = (bars[i].v * e).toFixed(3);
          }
          ctr.set([(0.696 * ease(clamp((t - 0.12) / 0.25, 0, 1))).toFixed(3),
            (0.812 * ease(clamp((t - 0.24) / 0.25, 0, 1))).toFixed(3),
            (0.306 * ease(clamp((t - 0.36) / 0.25, 0, 1))).toFixed(3)]);
          if (t > 0.7) ctr.set(["0.696", "0.812", "0.306"]);
        }
      };
    });

  /* ============ scene 6 — headline: users agree ============ */
  step("In a user study of 72 people, fine-tuned DreamBooth beats Textual Inversion 68% to 22% on subject fidelity and 81% to 12% on prompt fidelity.",
    "Table 1 + Table 2: DINO 0.696 vs 0.569; 1800 comparative answers; personalization takes ~5 minutes.",
    function (g) {
      function stack(y, h, parts, label) {
        TX(g, 80, y - 14, label, { "font-size": 15, fill: C.sub });
        var x = 80, rects = [], i;
        for (i = 0; i < parts.length; i++) {
          rects.push(S("rect", { x: x, y: y, width: 0, height: h, fill: parts[i].c }, g));
          x += parts[i].w;
        }
        return rects;
      }
      var s1 = stack(160, 54, [
        { w: 800 * 0.68, c: C.teal }, { w: 800 * 0.22, c: C.red }, { w: 800 * 0.10, c: "#3a4653" }
      ], "Subject fidelity — who looks more like the real subject?");
      var s2 = stack(288, 46, [
        { w: 800 * 0.81, c: C.teal }, { w: 800 * 0.12, c: C.red }, { w: 800 * 0.07, c: "#3a4653" }
      ], "Prompt fidelity — who followed the scene prompt?");
      var l1 = TX(g, 80 + 800 * 0.34, 193, "DreamBooth 68%", { "font-size": 16, "font-weight": 800, fill: C.bg, "text-anchor": "middle", opacity: 0 });
      var l2 = TX(g, 80 + 800 * 0.79, 193, "TI 22%", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var l3 = TX(g, 80 + 800 * 0.405, 317, "DreamBooth 81%", { "font-size": 16, "font-weight": 800, fill: C.bg, "text-anchor": "middle", opacity: 0 });
      var l4 = TX(g, 80 + 800 * 0.87, 317, "TI 12%", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      TX(g, 80, 402, "10% undecided / 7% undecided — 72 users, 1800 answers (Table 2)", { "font-size": 13.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "users prefer DreamBooth" },
        { x: 480, c: C.teal, label: "DINO subject fidelity" },
        { x: 760, c: C.orange, label: "to personalize one subject" }
      ]);
      ctr.set(["0%", "0.000", "0"]);
      return {
        update: function (t) {
          var e1 = ease(clamp((t - 0.05) / 0.3, 0, 1));
          for (var i = 0; i < 3; i++) s1[i].setAttribute("width", [800 * 0.68, 800 * 0.22, 800 * 0.10][i] * e1);
          var e2 = ease(clamp((t - 0.3) / 0.3, 0, 1));
          for (i = 0; i < 3; i++) s2[i].setAttribute("width", [800 * 0.81, 800 * 0.12, 800 * 0.07][i] * e2);
          l1.setAttribute("opacity", e1); l2.setAttribute("opacity", clamp(e1 * 1.4 - 0.4, 0, 1));
          l3.setAttribute("opacity", e2); l4.setAttribute("opacity", clamp(e2 * 1.4 - 0.4, 0, 1));
          ctr.set([Math.round(68 * ease(clamp((t - 0.15) / 0.3, 0, 1))) + "%",
            (0.696 * ease(clamp((t - 0.4) / 0.3, 0, 1))).toFixed(3),
            t > 0.75 ? "3-5 photos" : String(Math.round(lerp(0, 5, ease(clamp((t - 0.6) / 0.15, 0, 1))))) + " min"]);
          if (t > 0.85) ctr.set(["68%", "0.696", "3-5 photos"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DreamBooth: one subject from 3-5 photos", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rare token + class noun + prior-preservation loss; DINO 0.696 vs 0.569, 68% user preference.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();