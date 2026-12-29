/* make-a-video-arxiv2022 — animated explainer for Singer et al. (Meta AI),
 * arXiv 2022, "Make-A-Video: Text-to-Video Generation without Text-Video
 * Data" (arXiv 2209.14792).
 * Scenes: 1 the data problem; 2 identity-initialized pseudo-3D inflation;
 * 3 the prior -> decoder -> interpolate -> super-res cascade;
 * 4 staged training on images + unlabeled video; 5 MSR-VTT zero-shot FID;
 * 6 headline: UCF-101 fine-tuned FVD 81.25.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: the data problem ---- */
  step("The data problem: text-video pairs are scarce; images and unlabeled video are plentiful",
    "Step 1 — no web-scale (text, video) corpus exists, so Make-A-Video refuses to need one",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      box(left, 60, 150, 380, 200, [], C.red);
      TX(left, 250, 190, "text–video pairs", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(left, 250, 226, "scarce — no web-scale corpus", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      TX(left, 250, 258, "CogVideo, NÜWA and GODIVA", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(left, 250, 280, "all train on such paired data", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(left, 250, 320, "(and the web has billions of", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(left, 250, 338, "images but almost no captions for video)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var right = S("g", { opacity: 0 }, g);
      box(right, 520, 150, 380, 92, [], C.blue);
      TX(right, 710, 182, "2.3B English text–image pairs", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(right, 710, 210, "filtered LAION subset — plentiful", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      box(right, 520, 258, 380, 92, [], C.teal);
      TX(right, 710, 290, "10M unlabeled video clips", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(right, 710, 318, "WebVid-10M + HD-VILA-10M — no captions needed", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });

      var con = S("g", { opacity: 0 }, g);
      var a1 = arrow(g, 710, 360, 710, 402, C.teal);
      TX(con, 480, 436, "images teach appearance + language;  silent video teaches only motion",
        { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });

      return {
        update: function (t) {
          left.setAttribute("opacity", fade(t, 0, 0.18));
          right.setAttribute("opacity", fade(t, 0.25, 0.45));
          a1.setAttribute("opacity", fade(t, 0.55, 0.68));
          con.setAttribute("opacity", fade(t, 0.68, 0.85));
        }
      };
    });

  /* ---- scene 2: identity-initialized pseudo-3D inflation (Fig. 3) ---- */
  step("Inflate the image model: temporal layers are added but start as identity",
    "Step 2 — Fig. 3: Conv2D then Conv1D initialized identity; temporal attention gets a zero-init projection",
    function (g) {
      TX(g, 60, 140, "each pretrained 2D layer grows one temporal layer",
        { "font-size": 18, "font-weight": 700, fill: C.ink });
      /* frame strip */
      var frames = S("g", { opacity: 0 }, g);
      var i, fx;
      for (i = 0; i < 5; i++) {
        fx = 80 + i * 76;
        S("rect", { x: fx, y: 190, width: 56, height: 84, rx: 6, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, frames);
        S("rect", { x: fx + 7, y: 210, width: 42, height: 30, rx: 3, fill: C.blue, opacity: 0.25 + i * 0.12 }, frames);
        TX(frames, fx + 28, 296, "f" + (i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 260, 178, "frames of one clip", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var c2d = S("g", { opacity: 0 }, g);
      box(c2d, 120, 330, 276, 56, ["Conv2D  — pretrained, per frame"], C.blue);
      var tbox = S("g", { opacity: 0 }, g);
      S("rect", { x: 470, y: 190, width: 400, height: 196, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, tbox);
      TX(tbox, 670, 226, "Conv1D across time  (new layer)", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var initTx = TX(tbox, 670, 262, "init = identity → output equals input", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var trainedTx = TX(tbox, 670, 296, "after training: mixes frames → motion", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      TX(tbox, 670, 336, "attention: ATTN2D, then ATTN1D with zero-init projection", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var aCT = arrow(g, 402, 358, 464, 320, C.dim);
      /* motion arrows between frames appear after training */
      var mArr = [];
      for (i = 0; i < 4; i++) mArr.push(arrow(g, 140 + i * 76, 232, 152 + i * 76, 232, C.teal));
      var con = S("g", { opacity: 0 }, g);
      TX(con, 480, 436, "at initialization the inflated net = the pretrained image model, frame by frame",
        { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });

      return {
        update: function (t) {
          frames.setAttribute("opacity", fade(t, 0, 0.15));
          c2d.setAttribute("opacity", fade(t, 0.12, 0.28));
          tbox.setAttribute("opacity", fade(t, 0.25, 0.42));
          aCT.setAttribute("opacity", fade(t, 0.3, 0.45));
          var sw = fade(t, 0.55, 0.7);
          initTx.setAttribute("opacity", (1 - sw).toFixed(2));
          trainedTx.setAttribute("opacity", sw.toFixed(2));
          for (var i = 0; i < 4; i++) {
            mArr[i].setAttribute("opacity", (sw * fade(t, 0.6 + i * 0.04, 0.72 + i * 0.04)).toFixed(2));
          }
          con.setAttribute("opacity", fade(t, 0.78, 0.92));
        }
      };
    });

  /* ---- scene 3: the cascade (Fig. 2, Eq. 1) ---- */
  step("The cascade: text → prior → 16 frames → interpolate → super-resolve twice",
    "Step 3 — Eq. 1: ŷ = SRh ∘ SRᵗₗ ∘ ↑F ∘ Dt ∘ P;  frame skip 5 turns 16 frames into (16−1)×5+1 = 76",
    function (g) {
      var boxes = [
        { x: 45,  lab: "text x + fps", sub: "BPE + CLIP", col: C.blue },
        { x: 193, lab: "Prior P", sub: "→ image emb.", col: C.purple },
        { x: 341, lab: "Decoder Dt", sub: "16 × 64×64", col: C.teal },
        { x: 489, lab: "↑F interp.", sub: "→ 76 frames", col: C.orange },
        { x: 637, lab: "SRᵗₗ", sub: "→ 256×256", col: C.teal },
        { x: 785, lab: "SR_h", sub: "→ 768 → 512", col: C.teal }
      ];
      var gs = boxes.map(function (b, i) {
        var grp = S("g", { opacity: 0 }, g);
        box(grp, b.x, 210, 130, 92, [b.lab, b.sub], b.col);
        if (i > 0) arrow(g, b.x - 20, 256, b.x - 4, 256, C.dim);
        return grp;
      });
      var notes = S("g", { opacity: 0 }, g);
      TX(notes, 258, 332, "frozen on video", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var n2 = S("g", { opacity: 0 }, g);
      TX(n2, 554, 332, "fine-tuned decoder", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var n3 = S("g", { opacity: 0 }, g);
      TX(n3, 702, 332, "sees neighbors", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var n4 = S("g", { opacity: 0 }, g);
      TX(n4, 850, 332, "shared noise", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var f = S("g", { opacity: 0 }, g);
      box(f, 230, 386, 500, 52, [], C.line);
      TX(f, 480, 419, "ŷ = SR_h ∘ SRᵗₗ ∘ ↑F ∘ Dₜ ∘ P", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      return {
        update: function (t) {
          gs.forEach(function (grp, i) { grp.setAttribute("opacity", fade(t, i * 0.09, 0.12 + i * 0.09)); });
          notes.setAttribute("opacity", fade(t, 0.55, 0.7));
          n2.setAttribute("opacity", fade(t, 0.6, 0.75));
          n3.setAttribute("opacity", fade(t, 0.65, 0.8));
          n4.setAttribute("opacity", fade(t, 0.7, 0.85));
          f.setAttribute("opacity", fade(t, 0.8, 0.94));
        }
      };
    });

  /* ---- scene 4: staged training ---- */
  step("Staged training: images give language and appearance; silent video gives motion",
    "Step 4 — prior on 2.3B pairs (never video); decoder + SR fine-tuned on 10M clips, fps 1–30, high-fps first",
    function (g) {
      var L = S("g", { opacity: 0 }, g);
      box(L, 60, 140, 390, 240, [], C.blue);
      TX(L, 255, 176, "Prior P", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(L, 255, 212, "2.3B English text–image pairs", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(L, 255, 244, "LAION subset, filtered:", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(L, 255, 266, "NSFW / toxic score, watermark prob < 0.5", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(L, 255, 306, "never fine-tuned on video", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(L, 255, 336, "(the image-language alignment is kept intact)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var R = S("g", { opacity: 0 }, g);
      box(R, 510, 140, 390, 240, [], C.teal);
      TX(R, 705, 176, "Decoder Dt  +  SR stages", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(R, 705, 212, "images first, then 10M caption-free clips", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(R, 705, 244, "16-frame clips · fps sampled 1–30 (beta)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var cur = S("g", { opacity: 0 }, g);
      S("line", { x1: 560, y1: 296, x2: 850, y2: 296, stroke: C.orange, "stroke-width": 3 }, cur);
      arrow(cur, 838, 296, 856, 296, C.orange);
      TX(cur, 560, 280, "curriculum:", { "font-size": 13, fill: C.dim });
      TX(cur, 620, 322, "high fps (little motion) → low fps (big motion)", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });

      var con = S("g", { opacity: 0 }, g);
      TX(con, 480, 436, "each component trains independently — the pipeline only composes them at generation time",
        { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      return {
        update: function (t) {
          L.setAttribute("opacity", fade(t, 0, 0.2));
          R.setAttribute("opacity", fade(t, 0.25, 0.45));
          cur.setAttribute("opacity", fade(t, 0.5, 0.65));
          con.setAttribute("opacity", fade(t, 0.72, 0.88));
        }
      };
    });

  /* ---- scene 5: MSR-VTT zero-shot FID (Table 1) ---- */
  step("MSR-VTT zero-shot: best FID and CLIPSIM — without any text-video data",
    "Step 5 — Table 1: FID 13.17 vs 23.59 (CogVideo-En), 24.78 (Zh), 47.68 (NÜWA); CLIPSIM 0.3049",
    function (g) {
      TX(g, 40, 128, "MSR-VTT text-to-video, zero-shot — FID (lower is better)",
        { "font-size": 19, "font-weight": 700, fill: C.ink });
      S("line", { x1: 80, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
      var data = [
        { cx: 190, lab: "NÜWA", sub: "paired data", v: 47.68, col: C.red },
        { cx: 400, lab: "CogVideo-Zh", sub: "paired data", v: 24.78, col: C.red },
        { cx: 610, lab: "CogVideo-En", sub: "paired data", v: 23.59, col: C.red },
        { cx: 810, lab: "Make-A-Video", sub: "NO text-video data", v: 13.17, col: C.teal }
      ];
      var bars = data.map(function (d) {
        var h = d.v * 4.6;
        var r = S("rect", { x: d.cx - 42, y: 420, width: 84, height: 0, rx: 5, fill: d.col }, g);
        var tv = TX(g, d.cx, 410, d.v.toFixed(2), { "font-size": 16, fill: d.col, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        TX(g, d.cx, 444, d.lab, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, d.cx, 464, d.sub, { "font-size": 13, fill: d.col === C.teal ? C.teal : C.dim, "text-anchor": "middle" });
        return { r: r, tv: tv, h: h };
      });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 168, "CLIPSIM (text faithfulness): 0.3049 vs 0.2631 / 0.2614 / 0.2439 — one sample per prompt",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          note.setAttribute("opacity", fade(t, 0.05, 0.2));
          bars.forEach(function (b, i) {
            var e = ease(fade(t, 0.15 + i * 0.14, 0.5 + i * 0.14));
            b.r.setAttribute("height", (b.h * e).toFixed(1));
            b.r.setAttribute("y", (420 - b.h * e).toFixed(1));
            b.tv.setAttribute("y", (412 - b.h * e).toFixed(1));
            b.tv.setAttribute("opacity", fade(t, 0.4 + i * 0.14, 0.55 + i * 0.14));
          });
        }
      };
    });

  /* ---- scene 6: UCF-101 fine-tuned headline (Table 2) ---- */
  step("Headline: fine-tuned UCF-101 FVD 81.25 — more than 3x better than the best baseline",
    "Step 6 — Table 2: 81.25 vs TATS 278, CogVideo 626, DIGAN 577; IS 82.55 at 256×256",
    function (g) {
      TX(g, 40, 128, "UCF-101 after fine-tuning — FVD (lower is better)",
        { "font-size": 19, "font-weight": 700, fill: C.ink });
      S("line", { x1: 60, y1: 420, x2: 920, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
      var data = [
        { cx: 150, lab: "TATS", sub: "128×128", v: 278, col: C.red },
        { cx: 320, lab: "DIGAN", sub: "GAN", v: 577, col: C.red },
        { cx: 490, lab: "CogVideo", sub: "160×160", v: 626, col: C.red },
        { cx: 660, lab: "MoCoGAN-HD", sub: "GAN", v: 700, col: C.red },
        { cx: 840, lab: "Make-A-Video", sub: "256×256", v: 81.25, col: C.teal }
      ];
      var bars = data.map(function (d) {
        var h = d.v * 0.32;
        var r = S("rect", { x: d.cx - 42, y: 420, width: 84, height: 0, rx: 5, fill: d.col }, g);
        var tv = TX(g, d.cx, 410, d.v === 81.25 ? "81.25" : String(d.v), { "font-size": 16, fill: d.col, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        TX(g, d.cx, 444, d.lab, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, d.cx, 464, d.sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        return { r: r, tv: tv, h: h };
      });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 168, "IS 82.55 — also the best — at 256×256, where VDM, CogVideo, TATS and TGANv2 use 64–160 px",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          note.setAttribute("opacity", fade(t, 0.05, 0.2));
          bars.forEach(function (b, i) {
            var e = ease(fade(t, 0.12 + i * 0.11, 0.45 + i * 0.11));
            b.r.setAttribute("height", (b.h * e).toFixed(1));
            b.r.setAttribute("y", (420 - b.h * e).toFixed(1));
            b.tv.setAttribute("y", (412 - b.h * e).toFixed(1));
            b.tv.setAttribute("opacity", fade(t, 0.35 + i * 0.11, 0.5 + i * 0.11));
          });
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Make-A-Video: video without text-video data", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Singer et al. — Meta AI, arXiv 2022 (2209.14792) — text-to-video from images + unlabeled video",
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