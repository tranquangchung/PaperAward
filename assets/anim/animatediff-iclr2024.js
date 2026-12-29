/* assets/anim/animatediff-iclr2024.js - animated explainer for
   AnimateDiff: Animate Your Personalized T2I Diffusion Models without Specific Tuning (ICLR 2024, Guo et al.)
   Shared engine lineage.
 * Usage: <script src="assets/anim/animatediff-iclr2024.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

/* scenes for assets/anim/animatediff-iclr2024.js - 5 scenes */

function adCard(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a21",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function adChip(g, x, y, w, txt, col, size) {
  S("rect", { x: x, y: y, width: w, height: 26, rx: 13, fill: col, opacity: 0.16 }, g);
  return TX(g, x + w / 2, y + 18, txt, { "font-size": size || 13, "font-weight": 700,
    fill: col, "text-anchor": "middle" });
}
function adBar(g, x, base, w, hMax, col) {
  return S("rect", { x: x, y: base, width: w, height: 0, rx: 3, fill: col }, g);
}

/* ============ scene 1 — personalized, but frozen ============ */
step(
  "DreamBooth and LoRA turn Stable Diffusion into thousands of community models - cartoon, oil painting, photoreal - but every one only makes still images. Training a video model per style is unaffordable, and training-free tricks like Text2Video-Zero only warp the frame with affine transforms.",
  "The gap: rich personalized styles x zero motion - AnimateDiff closes it with one shared module",
  function (g) {
    var styles = [
      { n: "cartoon", p: "1boy, guitar, concert", c: C.purple },
      { n: "oil painting", p: "pirate ship, night sea", c: C.orange },
      { n: "realistic", p: "Lamborghini, fireworks", c: C.blue }
    ];
    var stills = [];
    for (var i = 0; i < 3; i++) {
      var x = 40 + i * 200;
      adCard(g, x, 108, 184, 128, styles[i].c);
      TX(g, x + 14, 136, styles[i].n, { "font-size": 16, "font-weight": 800, fill: styles[i].c });
      var ps = TX(g, x + 14, 160, styles[i].p, { "font-size": 12, fill: C.sub });
      TX(g, x + 14, 180, "(static images only)", { "font-size": 12, fill: C.dim });
      var st = TX(g, x + 14, 214, "STILL", { "font-size": 20, "font-weight": 800, fill: C.red });
      stills.push([ps, st]);
    }
    adCard(g, 660, 108, 260, 128, C.line);
    TX(g, 676, 136, "video model per style?", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 676, 160, "full video fine-tuning", { "font-size": 13, fill: C.sub });
    TX(g, 676, 180, "erases the domain style", { "font-size": 13, fill: C.red });
    TX(g, 676, 204, "T2V-Zero: pans, no motion", { "font-size": 13, fill: C.sub });
    var big = TX(g, 480, 300, "STYLED  x  FROZEN", { "font-size": 30, "font-weight": 800,
      fill: C.ink, "text-anchor": "middle" });
    var sub = TX(g, 480, 336, "we want motion without touching a single base weight",
      { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    var arrows = [arrow(g, 630, 172, 656, 172, C.gray)];
    return {
      update: function (t) {
        var e = ease(t);
        stills.forEach(function (s, i) {
          s[0].setAttribute("opacity", 0.4 + 0.6 * clamp(e * 3 - i * 0.5, 0, 1));
        });
        big.setAttribute("opacity", clamp(e * 2.2 - 0.6, 0, 1));
        sub.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
        arrows.forEach(function (a) { a.forEach(function (n) { n.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1) * 0.8); }); });
      }
    };
  });

/* ============ scene 2 — train once: three stages ============ */
step(
  "AnimateDiff trains once on WebVid-10M. Stage 1 fits a LoRA domain adapter to the frozen base so video blur and watermarks never enter the module. Stage 2 trains the temporal Transformer while base and adapter stay frozen. Stage 3 (optional) is MotionLoRA: 20-50 augmented reference videos, ~2,000 iterations.",
  "Three stages, each freezing everything else - the motion prior is what transfers",
  function (g) {
    var stages = [
      { t: "Stage 1: domain adapter", d: ["LoRA in frozen SD attention", "trained on static video frames", "absorbs quality gap"], c: C.orange },
      { t: "Stage 2: motion module", d: ["inflate + temporal Transformer", "base + adapter frozen", "learns motion priors"], c: C.blue },
      { t: "Stage 3: MotionLoRA", d: ["optional, per shot type", "20-50 ref. videos", "~2,000 iters, ~30M"], c: C.teal }
    ];
    var cards = [], boxes = [];
    for (var i = 0; i < 3; i++) {
      var x = 40 + i * 300;
      var b = adCard(g, x, 116, 280, 168);
      boxes.push(b);
      TX(g, x + 16, 146, stages[i].t, { "font-size": 16, "font-weight": 800, fill: stages[i].c });
      for (var j = 0; j < 3; j++) TX(g, x + 16, 176 + j * 26, "- " + stages[i].d[j], { "font-size": 13, fill: C.sub });
      if (i < 2) arrow(g, x + 284, 200, x + 298, 200, C.gray);
    }
    var frz = adChip(g, 40, 316, 190, "everything else: FROZEN", C.purple);
    var tra = adChip(g, 250, 316, 220, "only current stage: TRAINED", C.teal);
    var note = TX(g, 40, 380, "the domain adapter is dropped (or scaled by alpha) at inference",
      { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        var ph = t * 3.4;
        for (var i = 0; i < 3; i++) {
          var on = clamp(ph - i, 0, 1);
          boxes[i].setAttribute("stroke", on > 0 ? stages[i].c : C.line);
          boxes[i].setAttribute("stroke-width", on > 0 ? 2.5 : 1.5);
        }
        frz.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
        tra.setAttribute("opacity", clamp(t * 3 - 1.0, 0, 1));
        note.setAttribute("opacity", clamp(t * 3 - 2.0, 0, 1));
      }
    };
  });

/* ============ scene 3 — inflation + temporal attention ============ */
step(
  "Inflation folds the frame axis f into the batch, so the frozen image layers see plain images and style survives untouched. The motion module then reshapes space into the batch and runs self-attention over frames: every frame reads every other frame, with sinusoidal positions and a zero-initialized residual - an identity mapping at start.",
  "z_out = Softmax(QK^T / sqrt(c)) * V  over the temporal axis - motion planned across the clip",
  function (g) {
    TX(g, 40, 124, "1. frozen image layers: each frame alone", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var frames = [];
    for (var i = 0; i < 5; i++) {
      var x = 40 + i * 88;
      var r = S("rect", { x: x, y: 140, width: 64, height: 84, rx: 6, fill: "#1a222c", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, x + 32, 188, "f" + (i + 1), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      frames.push(r);
    }
    var u = adCard(g, 500, 140, 180, 84, C.purple);
    TX(g, 590, 176, "FROZEN SD", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    TX(g, 590, 198, "image layers", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 492, 182, 498, 182, C.gray);
    TX(g, 704, 168, "5D tensor:", { "font-size": 13, fill: C.sub });
    TX(g, 704, 188, "b x c x f x h x w", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 704, 210, "f folded into b", { "font-size": 13, fill: C.teal });

    TX(g, 40, 268, "2. motion module: frames talk", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var dots = [], links = [];
    for (var k = 0; k < 5; k++) dots.push(dot(g, 90 + k * 90, 330, 12, C.blue));
    for (var a = 0; a < 5; a++) for (var b2 = a + 1; b2 < 5; b2++) {
      links.push(S("line", { x1: 90 + a * 90, y1: 330, x2: 90 + b2 * 90, y2: 330,
        stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
    }
    var traj = S("path", { d: "", fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    var idn = adChip(g, 560, 300, 360, "zero-init output -> identity at start", C.teal);
    var pos = adChip(g, 560, 336, 360, "sinusoidal position encoding = frame order", C.purple);
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < 5; i++) frames[i].setAttribute("opacity", 0.3 + 0.7 * clamp(e * 5 - i, 0, 1));
        links.forEach(function (l, i) { l.setAttribute("opacity", clamp(e * 2.4 - 0.6, 0, 1) * 0.5); });
        var d = "";
        for (var s = 0; s <= 40; s++) {
          var px = 90 + (s / 40) * 360;
          var py = 330 - 26 * Math.sin((s / 40) * Math.PI * 1.5 + t * 2.5);
          d += (s ? " L " : "M ") + px.toFixed(1) + " " + py.toFixed(1);
        }
        traj.setAttribute("d", d);
        traj.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
        for (var k = 0; k < 5; k++) {
          dots[k].setAttribute("cy", 330 - 26 * Math.sin((k / 4) * Math.PI * 1.5 + t * 2.5));
        }
        idn.setAttribute("opacity", clamp(e * 2.5 - 0.8, 0, 1));
        pos.setAttribute("opacity", clamp(e * 2.5 - 1.4, 0, 1));
      }
    };
  });

/* ============ scene 4 — MotionLoRA is nearly free ============ */
step(
  "New motion patterns cost almost nothing. MotionLoRA fine-tunes only the motion module's attention on 20-50 rule-based augmented videos for ~2,000 iterations (1-2 hours) and adds ~30M of storage. Rank 2 (~1M) matches rank 128 (~36M); with only 5 videos it copies textures instead of motion.",
  "Composable by linear weight combination: zoom-in + rolling ships as a 30M file",
  function (g) {
    var ctr = makeCounters(g, [
      { x: 130, c: C.teal, label: "ref. videos (20-50)" },
      { x: 370, c: C.blue, label: "train iterations" },
      { x: 610, c: C.orange, label: "hours of training" },
      { x: 850, c: C.purple, label: "extra storage" }
    ]);
    adCard(g, 40, 116, 420, 150, C.line);
    TX(g, 56, 144, "rank ablation (Fig. 7)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 56, 172, "rank = 2   (~1M params)", { "font-size": 14, fill: C.sub });
    TX(g, 56, 198, "rank = 128 (~36M params)", { "font-size": 14, fill: C.sub });
    var eq = TX(g, 56, 232, "motion quality: comparable", { "font-size": 14, "font-weight": 700, fill: C.teal });
    adCard(g, 500, 116, 420, 150, C.line);
    TX(g, 516, 144, "data ablation (Fig. 7)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var n5 = TX(g, 516, 172, "N = 5     copies textures, motion fails", { "font-size": 14, fill: C.red });
    var n50 = TX(g, 516, 198, "N = 50    desired pattern learned", { "font-size": 14, fill: C.teal });
    var n1k = TX(g, 516, 224, "N = 1000  no visible gain over 50", { "font-size": 14, fill: C.sub });
    var zoom = adChip(g, 40, 300, 200, "zoom-in", C.blue);
    var roll = adChip(g, 260, 300, 200, "rolling", C.orange);
    var plus = TX(g, 480, 320, "+", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    var both = adChip(g, 520, 300, 280, "combined MotionLoRA (weights sum)", C.teal);
    var aug = TX(g, 40, 380, "reference videos come from rule-based augmentation: crop shrink/grow along time",
      { "font-size": 14, fill: C.dim });
    return {
      update: function (t) {
        var e = ease(t);
        ctr.set([
          e > 0.15 ? "20-50" : "-",
          e > 0.4 ? "2,000" : "-",
          e > 0.6 ? "1-2" : "-",
          e > 0.8 ? "~30M" : "-"
        ]);
        eq.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
        n50.setAttribute("opacity", clamp(e * 3 - 1.0, 0, 1));
        n5.setAttribute("opacity", 1); n1k.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
        both.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
        plus.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
        aug.setAttribute("opacity", clamp(e * 3 - 2.0, 0, 1));
      }
    };
  });

/* ============ scene 5 — headline results ============ */
step(
  "On personalized models from Civitai, AnimateDiff wins user-study rankings on all three axes - text 2.210, domain 2.280, smoothness 2.825 - beating Text2Video-Zero and Tune-a-Video, and leads CLIP domain similarity (87.29) and smoothness (98.00). One module animates every community checkpoint.",
  "Table 1: AUR (user study, higher better) and CLIP metrics vs adapted video baselines",
  function (g) {
    var methods = [
      { n: "T2V-Zero", c: C.gray, v: [1.620, 2.620, 1.560] },
      { n: "Tune-a-Video", c: C.purple, v: [2.180, 1.100, 1.615] },
      { n: "AnimateDiff", c: C.teal, v: [2.210, 2.280, 2.825] }
    ];
    var axes = ["text", "domain", "smooth"];
    var base = 372, scale = 92;
    var bars = [], labs = [];
    for (var a = 0; a < 3; a++) {
      var x0 = 60 + a * 190;
      TX(g, x0 + 75, 402, axes[a], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: x0 - 14, y1: base, x2: x0 + 164, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var m = 0; m < 3; m++) {
        var bx = x0 + m * 54;
        var hMax = methods[m].v[a] * scale;
        bars.push([adBar(g, bx, base, 44, hMax, methods[m].c), hMax, bx + 22, methods[m].v[a].toFixed(3)]);
        labs.push(TX(g, bx + 22, base - hMax - 6, methods[m].v[a].toFixed(3), { "font-size": 12,
          "font-weight": 700, fill: methods[m].c, "text-anchor": "middle", opacity: 0 }));
      }
    }
    var ctr = makeCounters(g, [
      { x: 660, c: C.teal, label: "CLIP domain (best)" },
      { x: 850, c: C.blue, label: "CLIP smooth" }
    ]);
    TX(g, 640, 130, "user study AUR", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var leg = [[C.gray, "T2V-Zero"], [C.purple, "Tune-a-Video"], [C.teal, "AnimateDiff"]];
    for (var i = 0; i < 3; i++) {
      dot(g, 652 + i * 4, 150 + i * 22, 6, leg[i][0]);
      TX(g, 668, 155 + i * 22, leg[i][1], { "font-size": 13, fill: C.sub });
    }
    var note = TX(g, 640, 240, "CLIP text: 31.39 vs Tune-a-Video 35.98 -", { "font-size": 12, fill: C.dim });
    var note2 = TX(g, 640, 260, "the only axis where AnimateDiff trails.", { "font-size": 12, fill: C.dim });
    return {
      update: function (t) {
        var e = ease(t);
        for (var i = 0; i < bars.length; i++) {
          var b = bars[i], h = b[1] * clamp(e * 1.6 - (i % 3) * 0.12, 0, 1);
          b[0].setAttribute("height", h);
          b[0].setAttribute("y", base - h);
        }
        ctr.set([e > 0.5 ? "87.29" : "-", e > 0.7 ? "98.00" : "-"]);
        for (var i = 0; i < labs.length; i++) {
          labs[i].setAttribute("opacity", clamp(e * 1.6 - (i % 3) * 0.12 - 0.5, 0, 1));
        }
        note.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
        note2.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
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
    TX(svg, 40, 54, "ANIMATEDIFF: A MOTION MODULE FOR FROZEN DIFFUSION MODELS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train a temporal Transformer once on videos - plug it into any personalized Stable Diffusion", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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