/* Stable Virtual Camera: Generative View Synthesis with Diffusion Models
 * (Zhou et al. - ICCV 2025):
 * a camera-conditioned multi-view diffusion model (M-in N-out at training,
 * P-in Q-out at sampling) that renders novel views as an image set or a
 * trajectory video; procedural two-pass sampling and a spatial-neighbor
 * memory bank keep long camera paths 3D-consistent and flicker-free.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/stablecam-iccv2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* ---------- scene 1: training window ---------- */
  step("Fixed training window: M-in N-out multi-view diffusion",
    "Training window T = M + N: pink inputs, blue targets; curriculum trains T = 8 then T = 21",
    function (g) {
      var i, fx, fr = [];
      TX(g, 60, 118, "T = M + N = 21 frames per denoising window", { "font-size": 15, fill: C.ink });
      for (i = 0; i < 21; i++) {
        fx = 60 + i * 38;
        fr.push(S("rect", { x: fx, y: 140, width: 34, height: 46, rx: 4,
          fill: i < 6 ? C.red : C.blue, opacity: 0.32,
          stroke: i < 6 ? C.red : C.blue, "stroke-width": 1.2 }, g));
      }
      TX(g, 60 + 3 * 38, 212, "M = 6 input views (clean latents)", { "font-size": 14, fill: C.red });
      TX(g, 60 + 13 * 38, 212, "N = 15 target views (noisy latents)", { "font-size": 14, fill: C.blue });
      var hl = S("rect", { x: 60, y: 136, width: 42, height: 54, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2.4 }, g);
      TX(g, 60, 262, "stage 1: T = 8, batch 1472, 100K iters", { "font-size": 14, fill: C.sub });
      for (i = 0; i < 8; i++) {
        S("rect", { x: 330 + i * 24, y: 248, width: 20, height: 26, rx: 3, fill: C.blue, opacity: 0.3, stroke: C.blue, "stroke-width": 1 }, g);
      }
      TX(g, 60, 330, "stage 2: T = 21, batch 512, 600K iters", { "font-size": 14, fill: C.sub });
      for (i = 0; i < 21; i++) {
        S("rect", { x: 330 + i * 24, y: 316, width: 20, height: 26, rx: 3, fill: C.blue, opacity: 0.3, stroke: C.blue, "stroke-width": 1 }, g);
      }
      TX(g, 60, 396, "M drawn at random in [1, T-1]; video stage trains temporal path only (200K iters)", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        var h = Math.min(20, Math.floor(t * 21));
        hl.setAttribute("x", 56 + h * 38);
      } };
    });

  /* ---------- scene 2: conditioning + inflation ---------- */
  step("Conditioning by concatenation, architecture inflation",
    "Frame token = VAE latent + Pluecker rays + mask; CLIP via adaLN; 870M to 1.5B parameters",
    function (g) {
      S("rect", { x: 50, y: 120, width: 92, height: 66, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 96, 158, "input view", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var chips = ["VAE latent (frozen)", "Pluecker rays", "mask 0 / 1"];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 190, y: 108 + i * 32, width: 148, height: 26, rx: 5, fill: "#182029", stroke: C.teal, "stroke-width": 1.2 }, g);
        TX(g, 264, 126 + i * 32, chips[i], { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
        S("line", { x1: 142, y1: 153, x2: 186, y2: 121 + i * 32, stroke: C.dim, "stroke-width": 1.2 }, g);
      }
      S("line", { x1: 342, y1: 121, x2: 386, y2: 150, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("line", { x1: 342, y1: 185, x2: 386, y2: 156, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("rect", { x: 390, y: 122, width: 96, height: 62, rx: 6, fill: "#182029", stroke: C.ink, "stroke-width": 1.4 }, g);
      TX(g, 438, 148, "token", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 438, 168, "per frame", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 390, y: 226, width: 130, height: 32, rx: 6, fill: "#182029", stroke: C.orange, "stroke-width": 1.2 }, g);
      TX(g, 455, 247, "CLIP (avg inputs)", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      S("line", { x1: 455, y1: 222, x2: 440, y2: 190, stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 528, 214, "adaLN", { "font-size": 13, fill: C.orange });
      var bars = [
        { y: 116, w: 130, c: C.dim, lab: "SD 2.1 backbone: 870M" },
        { y: 176, w: 200, c: C.teal, lab: "+ 3D attn, view skip: 1.3B" },
        { y: 236, w: 236, c: C.blue, lab: "+ gated temporal path: 1.5B" }
      ];
      var br = [];
      for (var b = 0; b < 3; b++) {
        br.push(S("rect", { x: 560, y: bars[b].y, width: 0, height: 30, rx: 5, fill: bars[b].c, opacity: 0.45, stroke: bars[b].c, "stroke-width": 1.2 }, g));
        TX(g, 560, bars[b].y + 48, bars[b].lab, { "font-size": 13, fill: C.sub });
      }
      TX(g, 560, 100, "parameters", { "font-size": 14, fill: C.ink });
      TX(g, 60, 320, "New channels zero-initialized: adapts in ~5K iterations", { "font-size": 14, fill: C.dim });
      TX(g, 60, 372, "Square 576 x 576 training; portrait / landscape generalize zero-shot", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        for (var b = 0; b < 3; b++) {
          br[b].setAttribute("width", bars[b].w * ease(clamp(t * 2.4 - b * 0.55, 0, 1)));
        }
      } };
    });

  /* ---------- scene 3: one pass vs overflow ---------- */
  step("One pass when P + Q fits in T",
    "P + Q <= T: pad by repeating the first input, one pass; P + Q > T overflows to two-pass",
    function (g) {
      var i, pads = [];
      TX(g, 60, 112, "request fits: P = 4 inputs, Q = 10 targets", { "font-size": 15, fill: C.ink });
      for (i = 0; i < 4; i++) {
        S("rect", { x: 60 + i * 34, y: 130, width: 30, height: 42, rx: 4, fill: C.red, opacity: 0.35, stroke: C.red, "stroke-width": 1.2 }, g);
      }
      for (i = 0; i < 10; i++) {
        S("rect", { x: 60 + (4 + i) * 34, y: 130, width: 30, height: 42, rx: 4, fill: C.blue, opacity: 0.32, stroke: C.blue, "stroke-width": 1.2 }, g);
      }
      for (i = 0; i < 7; i++) {
        pads.push(S("rect", { x: 60 + (14 + i) * 34, y: 130, width: 30, height: 42, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "4 3" }, g));
      }
      TX(g, 60 + 17 * 34 - 15, 196, "pad = repeat first input", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      TX(g, 60, 240, "window padded to exactly T = 21, single denoising pass", { "font-size": 14, fill: C.sub });
      TX(g, 60, 300, "request overflows: P = 4, Q = 40", { "font-size": 15, fill: C.ink });
      var ticks = [];
      for (i = 0; i < 40; i++) {
        ticks.push(S("rect", { x: 60 + i * 19, y: 318, width: 15, height: 30, rx: 3, fill: C.blue, opacity: 0.32, stroke: C.blue, "stroke-width": 1 }, g));
      }
      var ov = S("line", { x1: 60 + 21 * 19, y1: 310, x2: 60 + 21 * 19, y2: 356, stroke: C.red, "stroke-width": 2.4 }, g);
      TX(g, 60 + 21 * 19 + 8, 306, "T = 21", { "font-size": 13, fill: C.red });
      S("line", { x1: 440, y1: 372, x2: 500, y2: 372, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "500,372 488,366 488,378", fill: C.sub }, g);
      TX(g, 510, 377, "two-pass sampling (scene 4)", { "font-size": 14, fill: C.sub });
      return { update: function (t) {
        var k = clamp(t * 2.2, 0, 1);
        for (var i = 0; i < pads.length; i++) {
          pads[i].setAttribute("opacity", clamp(k * 7 - i, 0, 1));
        }
        var over = clamp((t - 0.55) * 3, 0, 1);
        for (var j = 0; j < ticks.length; j++) {
          ticks[j].setAttribute("stroke", j >= 21 && over > 0 ? C.red : C.blue);
        }
        ov.setAttribute("opacity", 0.4 + 0.6 * over);
      } };
    });

  /* ---------- scene 4: two-pass sampling ---------- */
  step("Two-pass procedural sampling for long requests",
    "Pass 1 anchors on an orbit prior; pass 2 denoises chunks bracketed by anchors, gt+interp",
    function (g) {
      var i, an = [];
      TX(g, 60, 108, "pass 1: anchors on a trajectory prior (360-degree orbit)", { "font-size": 15, fill: C.ink });
      S("ellipse", { cx: 200, cy: 210, rx: 120, ry: 58, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      for (i = 0; i < 5; i++) {
        var a = i * 1.256 - 1.2;
        an.push(S("circle", { cx: 200 + 120 * Math.cos(a), cy: 210 + 58 * Math.sin(a), r: 7, fill: C.red, opacity: 0 }, g));
      }
      TX(g, 60, 300, "pass 2: chunk = anchor + targets + anchor", { "font-size": 15, fill: C.ink });
      var gx = 60, gr = [];
      for (i = 0; i < 5; i++) {
        var r0 = S("rect", { x: gx, y: 316, width: 26, height: 34, rx: 4, fill: C.red, opacity: 0.35, stroke: C.red, "stroke-width": 1.2 }, g);
        var t1 = S("rect", { x: gx + 30, y: 316, width: 26, height: 34, rx: 4, fill: C.blue, opacity: 0.32, stroke: C.blue, "stroke-width": 1.2 }, g);
        var t2 = S("rect", { x: gx + 60, y: 316, width: 26, height: 34, rx: 4, fill: C.blue, opacity: 0.32, stroke: C.blue, "stroke-width": 1.2 }, g);
        var r1 = S("rect", { x: gx + 90, y: 316, width: 26, height: 34, rx: 4, fill: C.red, opacity: 0.35, stroke: C.red, "stroke-width": 1.2 }, g);
        gr.push([r0, t1, t2, r1]);
        gx += 128;
      }
      TX(g, gx, 340, "...", { "font-size": 18, fill: C.dim });
      var sweep = S("rect", { x: 60, y: 310, width: 122, height: 46, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2.2 }, g);
      TX(g, 60, 402, "Delta = floor(Q / (T - 2)) = floor(40 / 19) = 2; gt+interp: floor(40 / 15) = 2", { "font-size": 14, fill: C.sub });
      TX(g, 60, 440, "interp beats nearest / one-pass on temporal smoothness (Table 6)", { "font-size": 14, fill: C.dim });
      return { update: function (t) {
        for (var i = 0; i < an.length; i++) {
          an[i].setAttribute("opacity", clamp(t * 6 - i, 0, 1));
        }
        var c = Math.min(4, Math.floor(t * 5));
        sweep.setAttribute("x", 56 + c * 128);
      } };
    });

  /* ---------- scene 5: memory bank ---------- */
  step("Memory bank keeps revisits consistent",
    "Q much larger than T: memory bank retrieves spatial-neighbor anchors, not temporal ones",
    function (g) {
      var i, pts = [];
      for (i = 0; i <= 120; i++) {
        var u = i / 120 * 3 * 2 * Math.PI;
        pts.push((140 + i * 5.6) + "," + (165 + 40 * Math.sin(u) + 14 * Math.sin(2 * u)));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 96, "path looping 3x around the scene (up to 1000 frames)", { "font-size": 15, fill: C.ink });
      var loopx = [140 + 40 * 2 * Math.PI * 1 + 26, 140 + 40 * 2 * Math.PI * 1 + 26 + 340];
      var bank = [];
      for (i = 0; i < 3; i++) {
        bank.push(S("rect", { x: 90 + i * 250, y: 268, width: 150, height: 44, rx: 6, fill: "#182029", stroke: C.teal, "stroke-width": 1.3 }, g));
        TX(g, 165 + i * 250, 295, "anchor " + (i + 1) + " + pose", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      }
      var q = S("circle", { cx: 140, cy: 150, r: 8, fill: C.orange }, g);
      var sa = S("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: C.teal, "stroke-width": 2.2 }, g);
      var ta = S("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: C.dim, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g);
      var sl = TX(g, 420, 350, "spatial NN (ours): same place in scene", { "font-size": 14, fill: C.teal });
      var tl = TX(g, 420, 384, "temporal NN (baseline): same time on path", { "font-size": 14, fill: C.dim });
      TX(g, 60, 424, "Loop 3 revisits Loop 1 geometry: spatial lookup reuses it, temporal lookup drifts (Fig. 8)", { "font-size": 14, fill: C.sub });
      return { update: function (t) {
        var u = t * 3 * 2 * Math.PI;
        var x = 140 + t * 672, y = 165 + 40 * Math.sin(u) + 14 * Math.sin(2 * u);
        q.setAttribute("cx", x); q.setAttribute("cy", y);
        var near = t < 0.5 ? 0 : (t < 0.85 ? 1 : 2);
        sa.setAttribute("x1", x); sa.setAttribute("y1", y);
        sa.setAttribute("x2", 165 + near * 250); sa.setAttribute("y2", 268);
        ta.setAttribute("x1", x); ta.setAttribute("y1", y);
        ta.setAttribute("x2", 165 + Math.max(0, near - 1) * 250); ta.setAttribute("y2", 268);
      } };
    });

  /* ---------- scene 6: headline results ---------- */
  step("Headline: set NVS PSNR vs best baseline",
    "Table 2 PSNR (dB): Seva vs best baseline; on T&T-L Long-LRM still leads by 1.70",
    function (g) {
      var data = [
        { lab: "OO3D-O (P=3)", s: 30.30, b: 25.64, bn: "MVSplat" },
        { lab: "GSO-O (P=3)", s: 31.53, b: 27.44, bn: "DepthSplat" },
        { lab: "LLFF-R (P=3)", s: 19.48, b: 13.52, bn: "ViewCrafter" },
        { lab: "T&T-L (P=32)", s: 16.50, b: 18.20, bn: "Long-LRM" }
      ];
      var base = 408, sc = 6.5, bars = [], labs = [];
      TX(g, 60, 100, "PSNR (dB), small-viewpoint set NVS and long-input split (Table 2)", { "font-size": 15, fill: C.ink });
      for (var i = 0; i < 4; i++) {
        var x0 = 90 + i * 190;
        bars.push([
          S("rect", { x: x0, y: base, width: 44, height: 0, rx: 3, fill: C.teal, opacity: 0.5, stroke: C.teal, "stroke-width": 1.3 }, g),
          S("rect", { x: x0 + 52, y: base, width: 44, height: 0, rx: 3, fill: C.blue, opacity: 0.4, stroke: C.blue, "stroke-width": 1.3 }, g)
        ]);
        labs.push([
          TX(g, x0 + 22, base - 6, "", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 }),
          TX(g, x0 + 74, base - 6, "", { "font-size": 14, fill: C.blue, "text-anchor": "middle" })
        ]);
        TX(g, x0 + 48, 436, data[i].lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, x0 + 48, 458, "vs " + data[i].bn, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      var note = TX(g, 60, 162, "", { "font-size": 14, fill: C.orange });
      legend(g, [{ c: C.teal, label: "Seva" }, { c: C.blue, label: "best baseline" }], 132, 90);
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          var hs = data[i].s * sc * ease(clamp(t * 2 - i * 0.22, 0, 1));
          var hb = data[i].b * sc * ease(clamp(t * 2 - i * 0.22, 0, 1));
          bars[i][0].setAttribute("height", hs); bars[i][0].setAttribute("y", base - hs);
          bars[i][1].setAttribute("height", hb); bars[i][1].setAttribute("y", base - hb);
          labs[i][0].setAttribute("y", base - hs - 6);
          labs[i][1].setAttribute("y", base - hb - 6);
          labs[i][0].textContent = t > 0.55 ? data[i].s.toFixed(2) : "";
          labs[i][1].textContent = t > 0.55 ? data[i].b.toFixed(2) : "";
        }
        note.textContent = t > 0.8 ? "T&T-L: Long-LRM 18.20 still ahead of Seva 16.50 (-1.70 dB)" : "";
      } };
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
TX(svg, 40, 54, "Stable Virtual Camera: Generative View Synthesis with Diffusion Models", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Zhou et al. - ICCV 2025 - multi-view diffusion with two-pass sampling for long camera paths", { "font-size": 15, fill: C.sub });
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
