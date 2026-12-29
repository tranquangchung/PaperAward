/* DeiT (ICML 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/deit-icml2021.js"></script>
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

  /* ---------- palette (shared with the other PaperAward animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — a blank slate: 196 patches + class token ============ */
  step("A 224² image becomes 196 patches plus one class token — no convolutions at all.",
    "ViT on ImageNet-1K: patch tokens + class token → self-attention; 81.8% top-1 with no distillation (Table 3)",
    function (g) {
      /* image: 16×16 mini-grid standing in for 14×14 patches */
      var gx = 120, gy = 130, cell = 12, pitch = 12, i, j, r;
      TX(g, 480, 120, "input image → 196 patches of 16×16 px", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      for (i = 0; i < 16; i++) {
        for (j = 0; j < 16; j++) {
          var f = (i * 7 + j * 13) % 5 === 0 ? C.blue : ((i + j) % 3 === 0 ? "#20415e" : "#182636");
          S("rect", { x: gx + j * pitch, y: gy + i * pitch, width: cell - 1, height: cell - 1, rx: 1, fill: f, opacity: 0 }, g);
        }
      }
      var rects = [];
      for (i = 0; i < 256; i++)
        rects.push(g.children[1 + i]);
      /* sequence strip */
      var sx = 120, sy = 356;
      var cls = S("rect", { x: sx, y: sy, width: 15, height: 15, rx: 3, fill: C.teal, opacity: 0 }, g);
      var clsLbl = TX(g, sx + 7.5, sy + 34, "class token", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var patches = [];
      for (i = 0; i < 40; i++)
        patches.push(S("rect", { x: sx + 22 + i * 17, y: sy, width: 15, height: 15, rx: 3, fill: "#3d4956", opacity: 0 }, g));
      var moreTx = TX(g, sx + 22 + 40 * 17 + 6, sy + 12, "… ×196", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "patch size (px)" },
        { x: 480, c: C.teal, label: "special tokens" },
        { x: 760, c: C.orange, label: "conv layers" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 256);
          for (i = 0; i < 256; i++) rects[i].setAttribute("opacity", i < n ? 1 : 0);
          cls.setAttribute("opacity", e > 0.55 ? 1 : 0);
          clsLbl.setAttribute("opacity", e > 0.55 ? 1 : 0);
          moreTx.setAttribute("opacity", clamp(e * 1.6 - 1.1, 0, 1));
          for (i = 0; i < patches.length; i++)
            patches[i].setAttribute("opacity", clamp(e * 1.6 - 0.6 - i * 0.01, 0, 1));
          ctr.set(["16", e > 0.55 ? "2" : "0", "0"]);
        }
      };
    });

  /* ============ scene 2 — one more token: the distillation token ============ */
  step("Add one more token. It reads the same 196 patches, but its head learns the teacher's label.",
    "class token → true label; distillation token → teacher's argmax (RegNetY-16GF, 82.9% top-1, Table 2)",
    function (g) {
      TX(g, 480, 124, "every token attends to all 196 patch tokens — self-attention", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      /* patch bar */
      var i;
      for (i = 0; i < 40; i++)
        S("rect", { x: 120 + i * 18, y: 150, width: 15, height: 15, rx: 3, fill: "#3d4956" }, g);
      /* two special tokens */
      var c1 = S("rect", { x: 250, y: 280, width: 150, height: 46, rx: 8, fill: "#123a30", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 325, 308, "class token", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var c2 = S("rect", { x: 560, y: 280, width: 190, height: 46, rx: 8, fill: "#3a2a12", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 655, 308, "distillation token", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
      /* attention arcs */
      var arrows = [], k;
      for (k = 0; k < 40; k++) {
        var ax = 120 + k * 18 + 7;
        if (k % 2 === 0) {
          arrows.push(S("path", {
            d: "M" + ax + " 168 Q" + ((ax + 325) / 2) + " 226 325 278",
            fill: "none", stroke: C.teal, "stroke-width": 1, opacity: 0.55
          }, g));
          arrows.push(S("path", {
            d: "M" + ax + " 168 Q" + ((ax + 655) / 2) + " 226 655 278",
            fill: "none", stroke: C.orange, "stroke-width": 1, opacity: 0.55
          }, g));
        }
      }
      /* heads */
      S("path", { d: "M325 326 L325 366 M319 358 L325 368 L331 358", stroke: C.teal, fill: "none", "stroke-width": 1.5 }, g);
      S("path", { d: "M655 326 L655 366 M649 358 L655 368 L661 358", stroke: C.orange, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 325, 392, "trains on the TRUE label", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      TX(g, 655, 392, "trains on the TEACHER's label", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "tokens attending to all patches" },
        { x: 480, c: C.orange, label: "extra token added" },
        { x: 760, c: C.blue, label: "teacher top-1 %" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k2 = 0; k2 < arrows.length; k2++) {
            var L = arrows[k2].getTotalLength();
            arrows[k2].setAttribute("stroke-dasharray", L);
            arrows[k2].setAttribute("stroke-dashoffset", L * (1 - clamp(e * 1.5 - k2 * 0.008, 0, 1)));
          }
          c1.setAttribute("opacity", clamp(e * 2, 0, 1));
          c2.setAttribute("opacity", clamp(e * 2 - 0.7, 0, 1));
          ctr.set([String(e > 0.6 ? 2 : 1), e > 0.65 ? "1" : "0", "82.9"]);
        }
      };
    });

  /* ============ scene 3 — one step of the loss (toy numbers) ============ */
  step("One training step: the class head eats label smoothing, the distillation head eats a hard label.",
    "L = 0.9 × CE_class + 0.1 × CE_distil = 0.9 × 0.481 + 0.1 × 1.386 = 0.572  (logits toy, λ = 0.1, ε = 0.1)",
    function (g) {
      var rows = [
        { y: 150, name: "student logits", sub: "class  Z_c = [2.0, 0.5, 0.0]", c: C.ink },
        { y: 210, name: "class head target", sub: "label smoothing ε = 0.1 →  [0.933, 0.033, 0.033]", c: C.teal },
        { y: 270, name: "teacher says", sub: "hard label y = 2  →  one-hot [0, 0, 1]", c: C.orange },
        { y: 330, name: "cross-entropies", sub: "CE = 0.481   and   CE = 1.386", c: C.blue }
      ];
      var i;
      for (i = 0; i < rows.length; i++) {
        S("rect", { x: 60, y: rows[i].y - 22, width: 840, height: 44, rx: 8, fill: "#151c24", stroke: C.line }, g);
        TX(g, 80, rows[i].y - 2, rows[i].name, { "font-size": 16, fill: rows[i].c, "font-weight": 700 });
        TX(g, 80, rows[i].y + 15, rows[i].sub, { "font-size": 15, fill: C.sub });
      }
      /* final loss line */
      var loss = TX(g, 480, 420, "", { "font-size": 24, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 452, "late fusion with λ = 0.1 — one loss, two supervision signals", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          loss.textContent = e > 0.65
            ? "L = 0.9 × 0.481 + 0.1 × 1.386 = 0.572"
            : "";
        }
      };
    });

  /* ============ scene 4 — Table 3: hard beats soft, tokens combine ============ */
  step("Table 3 (DeiT-B, 300 epochs): distillation is the whole gap — and both tokens stack.",
    "ImageNet top-1 @224²: no distillation 81.8 → soft 81.8 → hard 83.0 → class+distillation 83.4",
    function (g) {
      var bars = [
        { label: "no distillation", v: 81.8, c: "#3d4956" },
        { label: "soft distillation", v: 81.8, c: "#5b6b7c" },
        { label: "hard distillation", v: 83.0, c: C.orange },
        { label: "class + distillation", v: 83.4, c: C.teal }
      ];
      var base = 380, hMax = 190, span = 5.0, i;
      S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var vals = [], labs = [], hs = [];
      for (i = 0; i < bars.length; i++) {
        var x = 130 + i * 200;
        var r = S("rect", { x: x, y: base, width: 120, height: 0, rx: 4, fill: bars[i].c }, g);
        vals.push(r);
        labs.push(TX(g, x + 60, 0, "", { "font-size": 20, "font-weight": 800, fill: bars[i].c === "#3d4956" ? C.sub : bars[i].c, "text-anchor": "middle" }));
        TX(g, x + 60, base + 28, bars[i].label, { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        hs.push(bars[i].v);
      }
      TX(g, 480, 130, "top-1 accuracy, % — bars start at 80% for visibility", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "hard vs soft distillation" },
        { x: 480, c: C.orange, label: "teacher label source" },
        { x: 760, c: C.blue, label: "DeiT-B @384² (Table 5)" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.7, 0, 1)), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var h = Math.max(6, (bars[i2].v - 80) / span * hMax * e);
            vals[i2].setAttribute("height", h);
            vals[i2].setAttribute("y", base - h);
            labs[i2].setAttribute("y", base - h - 10);
            labs[i2].textContent = e > 0.5 ? bars[i2].v.toFixed(1) : "";
          }
          ctr.set(["+1.2%", "argmax", "84.5"]);
        }
      };
    });

  /* ============ scene 5 — Table 4: the two heads barely agree ============ */
  step("Table 4: the class and distillation heads disagree on 5.0% of images — they carry different knowledge.",
    "rate of different decisions: class-only vs distillation-only 5.0%; joint head vs distillation-only 1.9%",
    function (g) {
      var rows = [
        { y: 170, name: "class head  vs  plain DeiT", v: 5.0, c: C.teal },
        { y: 250, name: "distillation head  vs  plain DeiT", v: 1.9, c: C.orange }
      ];
      var i;
      TX(g, 480, 126, "fraction of ImageNet images each head classifies differently", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var rects = [], pctT = [];
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, rows[i].y - 12, rows[i].name, { "font-size": 17, fill: rows[i].c });
        S("rect", { x: 60, y: rows[i].y, width: 840, height: 34, rx: 6, fill: "#151c24", stroke: C.line }, g);
        rects.push(S("rect", { x: 60, y: rows[i].y, width: 0, height: 34, rx: 6, fill: rows[i].c, opacity: 0.85 }, g));
        pctT.push(TX(g, 0, rows[i].y + 24, "", { "font-size": 19, "font-weight": 800, fill: C.ink }));
      }
      S("rect", { x: 60, y: 320, width: 840, height: 60, rx: 8, fill: "#101820", stroke: C.blue, "stroke-dasharray": "5 4" }, g);
      TX(g, 480, 345, "so late fusion beats either head alone: 83.4% > 83.0% > 83.1%…", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 368, "the distilled DeiT hugs the conv net teacher (10.0%) more than a from-scratch ViT (13.3%)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.7, 0, 1)), i2;
          for (i2 = 0; i2 < rows.length; i2++) {
            var w = 840 * (rows[i2].v / 5.5) * e;
            rects[i2].setAttribute("width", w);
            pctT[i2].setAttribute("x", 70 + w);
            pctT[i2].textContent = e > 0.5 ? rows[i2].v.toFixed(1) + "%" : "";
          }
        }
      };
    });

  /* ============ scene 6 — headline: 85.2% on ImageNet-1K alone ============ */
  step("Headline: 85.2% top-1 on ImageNet-1K alone — no JFT-300M, ~53 hours on one 8-GPU node.",
    "distilled DeiT-B⚗↑384: 84.5% at 300 epochs, 85.2 / 89.3 top-1/top-5 at 1000 epochs (Table 5)",
    function (g) {
      var bars = [
        { label: "ViT-B @384 (JFT pre-train)", v: 84.15, c: "#3d4956", note: "84.2%" },
        { label: "DeiT-B⚗ @384 (300 ep)", v: 84.5, c: C.orange, note: "84.5%" },
        { label: "DeiT-B⚗ @384 (1000 ep)", v: 85.2, c: C.teal, note: "85.2%" }
      ];
      var base = 360, hMax = 170, span = 2.0, i;
      S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      var vals = [], labs = [];
      for (i = 0; i < bars.length; i++) {
        var x = 150 + i * 250;
        vals.push(S("rect", { x: x, y: base, width: 130, height: 0, rx: 4, fill: bars[i].c }, g));
        labs.push(TX(g, x + 65, 0, "", { "font-size": 21, "font-weight": 800, fill: bars[i].c === "#3d4956" ? C.sub : bars[i].c, "text-anchor": "middle" }));
        TX(g, x + 65, base + 26, bars[i].label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 480, 132, "top-1 % — bars start at 83.5% for visibility; DeiT uses ImageNet-1K only", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 190, c: C.teal, label: "DeiT-B+ top-1" },
        { x: 480, c: C.orange, label: "DeiT-B+ top-5" },
        { x: 770, c: C.blue, label: "training hours (8-GPU node)" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.7, 0, 1)), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var h = Math.max(6, (bars[i2].v - 83.5) / span * hMax * e);
            vals[i2].setAttribute("height", h);
            vals[i2].setAttribute("y", base - h);
            labs[i2].setAttribute("y", base - h - 10);
            labs[i2].textContent = e > 0.5 ? bars[i2].note : "";
          }
          ctr.set(["85.2%", "89.3%", "≈53"]);
        }
      };
    });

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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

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
    TX(svg, 40, 54, "How DeiT teaches a transformer to see", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Same ViT, one extra token copies a conv net teacher: 81.8% → 85.2% top-1.",
      { "font-size": 17, fill: C.sub });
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