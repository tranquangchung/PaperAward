/* PaperAward animation — CycleGAN (ICCV 2017), id: cyclegan-iccv2017
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }
  /* a little "photo": horse = brown frame, zebra = striped frame */
  function photo(g, x, y, kind) {
    var pg = S("g", {}, g);
    if (kind === "horse") {
      S("rect", { x: x, y: y, width: 64, height: 46, rx: 3, fill: "#6d4c2f", stroke: C.line, "stroke-width": 1 }, pg);
      S("rect", { x: x + 6, y: y + 6, width: 52, height: 20, rx: 2, fill: "#8a6238" }, pg);
      S("rect", { x: x + 40, y: y + 4, width: 10, height: 38, rx: 2, fill: "#4a3320" }, pg);
    } else {
      S("rect", { x: x, y: y, width: 64, height: 46, rx: 3, fill: "#e6e9ec", stroke: C.line, "stroke-width": 1 }, pg);
      S("rect", { x: x + 10, y: y + 4, width: 7, height: 38, fill: "#1b2129" }, pg);
      S("rect", { x: x + 28, y: y + 4, width: 7, height: 38, fill: "#1b2129" }, pg);
      S("rect", { x: x + 46, y: y + 4, width: 7, height: 38, fill: "#1b2129" }, pg);
    }
    return pg;
  }

  /* Scene 1 — two unpaired collections */
  step("CycleGAN trains on two unpaired collections — 939 horse photos and 1177 zebra photos — with no aligned pairs.",
    "Sets X and Y share categories but no image pairs — the classic unpaired image-to-image translation setup.",
    function (g) {
      TX(g, 70, 140, "Set X — 939 horse photos", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 640, 140, "Set Y — 1177 zebra photos", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var pg = [];
      for (var i = 0; i < 8; i++) {
        pg.push(photo(g, 70 + (i % 4) * 74, 160 + Math.floor(i / 4) * 58, "horse"));
      }
      for (var j = 0; j < 8; j++) {
        pg.push(photo(g, 640 + (j % 4) * 74, 160 + Math.floor(j / 4) * 58, "zebra"));
      }
      var xmark = S("g", { opacity: 0 }, g);
      S("line", { x1: 420, y1: 230, x2: 540, y2: 330, stroke: C.red, "stroke-width": 6 }, xmark);
      S("line", { x1: 540, y1: 230, x2: 420, y2: 330, stroke: C.red, "stroke-width": 6 }, xmark);
      TX(xmark, 380, 380, "no paired examples", { "font-size": 17, "font-weight": 700, fill: C.red });
      var note = TX(g, 70, 452, "Same categories — horses and zebras — but no horse ever has a zebra partner.", { "font-size": 16, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 16; i++) pg[i].setAttribute("opacity", ease(clamp((t - i * 0.035) / 0.15, 0, 1)));
          xmark.setAttribute("opacity", ease(clamp((t - 0.62) / 0.18, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.78) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 2 — two generator-discriminator pairs */
  step("Two generator–discriminator pairs: G turns horses into zebras and D_Y checks them; F and D_X run the reverse.",
    "Eqn 1: each pair plays a min-max game; G only needs outputs that D_Y accepts as real.",
    function (g) {
      function box(x, y, w, h, label, sub, col) {
        var b = S("g", {}, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: col, "stroke-width": 2 }, b);
        TX(b, x + w / 2, y + h / 2 + 2, label, { "font-size": 21, "font-weight": 800, fill: col, "text-anchor": "middle" });
        if (sub) TX(b, x + w / 2, y + h + 22, sub, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        return b;
      }
      TX(g, 70, 165, "forward: horses to zebras", { "font-size": 17, "font-weight": 700, fill: C.ink });
      photo(g, 80, 185, "horse");
      var a1 = arrow(g, 160, 208, 268, 208, C.blue);
      var gB = box(280, 180, 110, 56, "G", "generator", C.blue);
      var a2 = arrow(g, 402, 208, 508, 208, C.blue);
      photo(g, 520, 185, "zebra");
      TX(g, 520, 255, "fake zebra", { "font-size": 14, fill: C.dim });
      var a3 = arrow(g, 600, 208, 708, 208, C.red);
      var dY = box(720, 180, 130, 56, "D_Y", "real zebra?", C.red);
      TX(g, 70, 320, "backward: zebras to horses", { "font-size": 17, "font-weight": 700, fill: C.ink });
      photo(g, 80, 340, "zebra");
      var b1 = arrow(g, 160, 363, 268, 363, C.purple);
      var fB = box(280, 335, 110, 56, "F", "generator", C.purple);
      var b2 = arrow(g, 402, 363, 508, 363, C.purple);
      photo(g, 520, 340, "horse");
      TX(g, 520, 410, "fake horse", { "font-size": 14, fill: C.dim });
      var b3 = arrow(g, 600, 363, 708, 363, C.orange);
      var dX = box(720, 335, 130, 56, "D_X", "real horse?", C.orange);
      var loop = S("g", { opacity: 0 }, g);
      S("path", { d: "M 785 236 C 785 300 785 280 785 335", stroke: C.dim, "stroke-width": 0, fill: "none" }, loop);
      TX(loop, 70, 468, "Each discriminator judges one domain; each generator tries to fool its judge.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.35, 0, 1));
          a1.setAttribute("opacity", e1); gB.setAttribute("opacity", e1);
          var e2 = ease(clamp((t - 0.2) / 0.3, 0, 1));
          a2.setAttribute("opacity", e2); a3.setAttribute("opacity", e2); dY.setAttribute("opacity", e2);
          var e3 = ease(clamp((t - 0.45) / 0.3, 0, 1));
          b1.setAttribute("opacity", e3); fB.setAttribute("opacity", e3); b2.setAttribute("opacity", e3);
          var e4 = ease(clamp((t - 0.65) / 0.25, 0, 1));
          b3.setAttribute("opacity", e4); dX.setAttribute("opacity", e4);
          loop.setAttribute("opacity", ease(clamp((t - 0.82) / 0.18, 0, 1)));
        }
      };
    });

  /* Scene 3 — why the GAN loss alone is not enough */
  step("The discriminator only says “real” — it never checks whether the horse's identity survived the trip.",
    "Nothing ties a specific output to a specific input — the GAN loss alone leaves content unpinned.",
    function (g) {
      TX(g, 70, 150, "GAN loss alone: any convincing zebra passes D_Y", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var horses = [];
      for (var i = 0; i < 3; i++) horses.push(photo(g, 80, 175 + i * 72, "horse"));
      var arows = [];
      for (var j = 0; j < 3; j++) arows.push(arrow(g, 160, 198 + j * 72, 350, 255 + j * 56, C.dim));
      var blobs = [];
      for (var k = 0; k < 3; k++) {
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: 360, y: 232 + k * 56, width: 64, height: 46, rx: 3, fill: "#8b97a3", opacity: 0.85 }, bg);
        S("rect", { x: 372, y: 244 + k * 56, width: 40, height: 22, rx: 2, fill: "#6e7a86" }, bg);
        blobs.push(bg);
      }
      var dG = S("g", { opacity: 0 }, g);
      for (var m = 0; m < 3; m++) arrow(dG, 430, 255 + m * 56, 462, 262 + m * 6, C.dim);
      S("rect", { x: 470, y: 240, width: 150, height: 56, rx: 10, fill: "#131a22", stroke: C.red, "stroke-width": 2 }, dG);
      TX(dG, 545, 274, "D_Y", { "font-size": 21, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      var ok = S("g", { opacity: 0 }, g);
      arrow(ok, 630, 268, 700, 268, C.teal);
      TX(ok, 712, 262, "REAL ✓", { "font-size": 18, "font-weight": 800, fill: C.teal });
      TX(ok, 712, 288, "(any blob will do)", { "font-size": 14, fill: C.dim });
      var warn = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 396, width: 800, height: 74, rx: 10, fill: "#171114", stroke: C.red, "stroke-width": 1.5 }, warn);
      TX(warn, 100, 426, "Nothing forces F(G(x)) = x — the three horses may all become the same gray blob,", { "font-size": 16, fill: C.ink });
      TX(warn, 100, 452, "or blobs with no horse left inside. Ablation: wrong cycle direction collapses P→L to 0.01 (Table 5).", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            horses[i].setAttribute("opacity", ease(clamp((t - i * 0.06) / 0.15, 0, 1)));
            arows[i].setAttribute("opacity", ease(clamp((t - 0.18 - i * 0.05) / 0.15, 0, 1)));
            blobs[i].setAttribute("opacity", ease(clamp((t - 0.28 - i * 0.05) / 0.15, 0, 1)));
          }
          dG.setAttribute("opacity", ease(clamp((t - 0.48) / 0.18, 0, 1)));
          ok.setAttribute("opacity", ease(clamp((t - 0.62) / 0.16, 0, 1)));
          warn.setAttribute("opacity", ease(clamp((t - 0.78) / 0.22, 0, 1)));
        }
      };
    });

  /* Scene 4 — cycle consistency, toy example */
  step("Cycle consistency closes the loop: translate to the other domain and back, and demand the original image.",
    "Eqn 2: L_cyc = E_x‖F(G(x))−x‖₁ + E_y‖G(F(y))−y‖₁ — the round trip must return the start.",
    function (g) {
      function row(y, gname, gfun, mid, fname, back, verdict, col) {
        var rg = S("g", {}, g);
        function cell(x, w, txt, fill, bold) {
          S("rect", { x: x, y: y, width: w, height: 50, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5 }, rg);
          TX(rg, x + w / 2, y + 31, txt, { "font-size": bold ? 19 : 17, "font-weight": bold ? 800 : 400, fill: fill, "text-anchor": "middle" });
        }
        cell(70, 100, "x = 4", C.ink, true);
        arrow(rg, 178, y + 25, 226, y + 25, col);
        cell(234, 150, gname + ": " + gfun, C.sub, false);
        arrow(rg, 392, y + 25, 440, y + 25, col);
        cell(448, 90, mid, col, true);
        arrow(rg, 546, y + 25, 594, y + 25, col);
        cell(602, 170, fname, C.sub, false);
        arrow(rg, 780, y + 25, 828, y + 25, col);
        cell(836, 84, back, col, true);
        var v = TX(rg, 480, y + 84, verdict, { "font-size": 17, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
        return { g: rg, v: v };
      }
      var r1 = row(150, "G", "2x+3", "11", "F: (y−3)/2", "4", "✓ round-trip error = |4 − 4| = 0 — the honest cycle", C.teal);
      var r2 = row(300, "G′", "2x+8", "16", "F: (y−3)/2", "6.5", "✗ error = |6.5 − 4| = 2.5 — style-only cheat: D is fooled, cycle is not", C.red);
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 428, width: 850, height: 52, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, eq);
      TX(eq, 495, 461, "L_cyc  =  E_x ‖ F(G(x)) − x ‖₁   +   E_y ‖ G(F(y)) − y ‖₁", { "font-size": 19, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      return {
        update: function (t) {
          r1.g.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          r1.v.setAttribute("opacity", ease(clamp((t - 0.24) / 0.14, 0, 1)));
          r2.g.setAttribute("opacity", ease(clamp((t - 0.38) / 0.3, 0, 1)));
          r2.v.setAttribute("opacity", ease(clamp((t - 0.62) / 0.14, 0, 1)));
          eq.setAttribute("opacity", ease(clamp((t - 0.78) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 5 — the full objective and training recipe */
  step("The full objective adds the cycle loss (λ = 10) to the two adversarial terms; a tiny replay buffer stabilizes training.",
    "Eqn 3: full objective, λ = 10; the identity term with weight 0.5λ applies to style-transfer tasks only.",
    function (g) {
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 480, 175, "min over G, F :   L_GAN(G, D_Y, X, Y)  +  L_GAN(F, D_X, Y, X)  +  λ · L_cyc", { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(eq, 480, 212, "λ = 10 in every experiment   ·   identity term 0.5λ for Monet / flower tasks", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
      var facts = [
        ["Optimizer", "Adam, batch size 1, learning rate 0.0002"],
        ["Stability", "50-image buffer of previously generated images"],
        ["Discriminator", "70 × 70 PatchGAN — judges image patches, not whole images"],
        ["Schedule", "100 epochs with constant lr, then 100 epochs of linear decay"],
        ["Architectures", "9 residual blocks (256 filters) per generator for 256×256 images, instance norm"]
      ];
      var cards = [];
      for (var i = 0; i < facts.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var y = 248 + i * 48;
        S("rect", { x: 120, y: y, width: 720, height: 40, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, cg);
        TX(cg, 140, y + 26, facts[i][0], { "font-size": 15, "font-weight": 700, fill: C.blue });
        TX(cg, 280, y + 26, facts[i][1], { "font-size": 15, fill: C.sub });
        cards.push(cg);
      }
      return {
        update: function (t) {
          eq.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
          for (var i = 0; i < cards.length; i++) {
            cards[i].setAttribute("opacity", ease(clamp((t - 0.28 - i * 0.12) / 0.15, 0, 1)));
          }
        }
      };
    });

  /* Scene 6 — headline: Table 1 AMT perceptual study */
  step("Headline result (Table 1): humans pick CycleGAN's fakes as real about 10× more often than any baseline.",
    "Table 1: 26.8% of AMT judgments called CycleGAN's fake map↔aerial photos real — baselines stay at ≤ 2.6%.",
    function (g) {
      var base = 440, sc = 8.6;
      for (var v = 10; v <= 30; v += 10) {
        S("line", { x1: 90, y1: base - v * sc, x2: 910, y2: base - v * sc, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 60, base - v * sc + 5, v + "%", { "font-size": 13, fill: C.dim });
      }
      S("line", { x1: 90, y1: base, x2: 910, y2: base, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 660, 140, "Map → Photo", { "font-size": 15, fill: C.blue });
      S("rect", { x: 630, y: 128, width: 16, height: 16, rx: 3, fill: C.blue }, g);
      TX(g, 790, 140, "Photo → Map", { "font-size": 15, fill: C.teal });
      S("rect", { x: 760, y: 128, width: 16, height: 16, rx: 3, fill: C.teal }, g);
      var groups = [
        { name: "CoGAN", vals: [0.6, 0.9], hot: false },
        { name: "BiGAN/ALI", vals: [2.1, 1.9], hot: false },
        { name: "SimGAN", vals: [0.7, 2.6], hot: false },
        { name: "Feat+GAN", vals: [1.2, 0.3], hot: false },
        { name: "CycleGAN", vals: [26.8, 23.2], hot: true }
      ];
      var cx = [160, 320, 480, 620, 790];
      var bars = [], labs = [], names = [];
      for (var i = 0; i < groups.length; i++) {
        var gp = groups[i];
        for (var b = 0; b < 2; b++) {
          var h = gp.vals[b] * sc;
          var col = b === 0 ? C.blue : C.teal;
          bars.push(S("rect", { x: cx[i] - 34 + b * 38, y: base, width: 30, height: 0, rx: 3, fill: col, opacity: gp.hot ? 1 : 0.55 }, g));
          labs.push(TX(g, cx[i] - 19 + b * 38, base - h - 8, String(gp.vals[b]), { "font-size": 14, "font-weight": 700, fill: gp.hot ? C.ink : C.sub, "text-anchor": "middle", opacity: 0 }));
        }
        names.push(TX(g, cx[i], base + 26, gp.name, { "font-size": 14, fill: gp.hot ? C.ink : C.dim, "font-weight": gp.hot ? 700 : 400, "text-anchor": "middle" }));
      }
      var call = S("g", { opacity: 0 }, g);
      TX(call, 790, 172, "≈ 10× the baselines", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 150, 190, "share of 25 AMT judgments per algorithm calling the translation “real”", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            for (var b = 0; b < 2; b++) {
              var k = i * 2 + b;
              var h = groups[i].vals[b] * sc;
              var eb = ease(clamp((t - 0.12 - k * 0.07) / 0.22, 0, 1));
              bars[k].setAttribute("height", h * eb);
              bars[k].setAttribute("y", base - h * eb);
              labs[k].setAttribute("opacity", eb);
            }
          }
          call.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CycleGAN: translate images without pairs", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two GAN pairs plus a round-trip constraint translate horses and zebras using only unpaired photos.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();