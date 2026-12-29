/* InstructPix2Pix (CVPR 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/instructpix2pix-cvpr2023.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }

  /* ---------- scene 1: the missing paired-data problem ---------- */
  step("Editing by instruction needs (image, instruction, edited image) triplets - and nobody has 450K of them. Old tools dodge the problem: masks, full target captions, or per-image optimization. InstructPix2Pix manufactures the supervision instead.",
    "§1 Introduction — no dataset of instruction-edited image pairs exists",
    function (g) {
      var gq = S("g", { opacity: 0 }, g);
      panel(gq, 40, 120, 420, 250, "The ask", C.teal);
      TX(gq, 70, 175, "\"make it afternoon\"", { "font-size": 16, fill: C.ink, "font-style": "italic" });
      TX(gq, 70, 210, "\"turn the humans into robots\"", { "font-size": 16, fill: C.ink, "font-style": "italic" });
      TX(gq, 70, 255, "supervision would be:", { "font-size": 14, fill: C.dim });
      box(gq, 70, 275, 110, 50, "image", C.dim, 14);
      TX(gq, 196, 305, "+", { "font-size": 18, fill: C.dim });
      box(gq, 215, 275, 110, 50, "instruction", C.teal, 14);
      TX(gq, 341, 305, "+", { "font-size": 18, fill: C.dim });
      box(gq, 360, 275, 80, 50, "edited", C.blue, 14);
      var go = S("g", { opacity: 0 }, g);
      panel(go, 500, 120, 420, 250, "The reality", C.red);
      TX(go, 530, 175, "0 hand-collected triplets at scale", { "font-size": 15, fill: C.red });
      TX(go, 530, 215, "masks? extra user work", { "font-size": 14, fill: C.dim });
      TX(go, 530, 245, "target captions? not instructions", { "font-size": 14, fill: C.dim });
      TX(go, 530, 275, "SDEdit / Text2Live? no instruction input", { "font-size": 14, fill: C.dim });
      TX(go, 530, 305, "per-image inversion? slow, not a forward pass", { "font-size": 14, fill: C.dim });
      var gi = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 400, width: 880, height: 56, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, gi);
      TX(gi, 480, 434, "Idea: two large pretrained models can write the missing supervision themselves", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return { update: function (t) {
        gq.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        go.setAttribute("opacity", ease(clamp(t * 3 - 0.8, 0, 1)));
        gi.setAttribute("opacity", ease(clamp(t * 2.4 - 1.6, 0, 1)));
      } };
    });

  /* ---------- scene 2: GPT-3 mints the triplets ---------- */
  step("Half one happens in text. 700 hand-written triplets teach GPT-3 davinci the format in one epoch; the fine-tuned model then mints 454,445 (caption, instruction, edited caption) triplets over real LAION-Aesthetics captions - cheap, diverse, and inherently in sync.",
    "§3.1 — fine-tune GPT-3 on 700 seeds, generate on LAION captions",
    function (g) {
      var gs = S("g", { opacity: 0 }, g);
      panel(gs, 40, 120, 250, 230, "700 seeds", C.orange);
      TX(gs, 62, 180, "hand-written:", { "font-size": 13, fill: C.dim });
      TX(gs, 62, 205, "\"girl with horse at sunset\"", { "font-size": 13, fill: C.sub });
      TX(gs, 62, 228, "\"change background to a city\"", { "font-size": 13, fill: C.teal });
      TX(gs, 62, 251, "\"...in front of city\"", { "font-size": 13, fill: C.sub });
      TX(gs, 62, 290, "from LAION-Aesthetics 6.5+", { "font-size": 12, fill: C.dim });
      var gm = S("g", { opacity: 0 }, g);
      box(gm, 320, 190, 150, 70, "GPT-3 davinci", C.purple, 16);
      TX(gm, 395, 290, "fine-tune 1 epoch", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(gm, 293, 235, 317, 230, C.purple);
      var gg = S("g", { opacity: 0 }, g);
      panel(gg, 500, 120, 420, 230, "454,445 triplets", C.teal);
      var rows = [
        ["girl riding a horse", "ride a dragon", "girl riding a dragon"],
        ["elf city by waterfall", "add a red dragon", "…with a dragon overhead"],
        ["Kate Hudson, Globes 2015", "make her a zombie", "Zombie Kate Hudson…"]
      ];
      for (var i = 0; i < rows.length; i++) {
        TX(gg, 522, 175 + i * 48, rows[i][0], { "font-size": 12, fill: C.sub });
        TX(gg, 522, 193 + i * 48, "→ " + rows[i][1], { "font-size": 12, fill: C.teal });
        TX(gg, 740, 175 + i * 48, rows[i][2], { "font-size": 12, fill: C.sub });
      }
      TX(gg, 522, 320, "inputs are real LAION captions, deduplicated", { "font-size": 12, fill: C.dim });
      arrow(gg, 473, 225, 497, 230, C.teal);
      var gt = S("g", { opacity: 0 }, g);
      TX(gt, 480, 420, "text first: one LLM pass keeps the instruction and the caption change in agreement", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return { update: function (t) {
        gs.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gm.setAttribute("opacity", ease(clamp(t * 3 - 0.6, 0, 1)));
        gg.setAttribute("opacity", ease(clamp(t * 2.6 - 1.1, 0, 1)));
        gt.setAttribute("opacity", ease(clamp(t * 2.4 - 1.8, 0, 1)));
      } };
    });

  /* ---------- scene 3: Prompt-to-Prompt pairs + CLIP filter ---------- */
  step("Half two turns caption pairs into image pairs. Prompt-to-Prompt shares cross-attention for a random fraction p of denoising steps; 100 samples per pair span subtle to sweeping edits, and a CLIP directional-similarity check keeps only pairs whose image change matches the text change.",
    "§3.1 — paired images from paired captions, filtered in CLIP space",
    function (g) {
      var gc = S("g", { opacity: 0 }, g);
      panel(gc, 40, 120, 240, 200, "caption pair", C.blue);
      TX(gc, 60, 175, "\"a girl riding a horse\"", { "font-size": 13, fill: C.sub });
      TX(gc, 60, 200, "\"a girl riding a dragon\"", { "font-size": 13, fill: C.sub });
      TX(gc, 60, 245, "plain SD: unrelated images", { "font-size": 12, fill: C.red });
      var gp = S("g", { opacity: 0 }, g);
      panel(gp, 320, 120, 280, 200, "Prompt-to-Prompt", C.purple);
      TX(gp, 340, 175, "share cross-attention for", { "font-size": 13, fill: C.dim });
      TX(gp, 340, 200, "p ~ U(0.1, 0.9) of steps", { "font-size": 15, fill: C.purple });
      TX(gp, 340, 235, "100 samples per pair", { "font-size": 13, fill: C.dim });
      TX(gp, 340, 260, "p large → faithful, p small → free", { "font-size": 12, fill: C.dim });
      arrow(gp, 283, 220, 317, 220, C.purple);
      var gf = S("g", { opacity: 0 }, g);
      panel(gf, 640, 120, 280, 200, "CLIP filter", C.teal);
      TX(gf, 660, 175, "cos(Δimage, Δcaption)", { "font-size": 16, fill: C.teal });
      TX(gf, 660, 210, "did the instructed change", { "font-size": 13, fill: C.dim });
      TX(gf, 660, 230, "actually happen in pixels?", { "font-size": 13, fill: C.dim });
      TX(gf, 660, 265, "kills P2P + SD failures", { "font-size": 13, fill: C.dim });
      arrow(gf, 603, 220, 637, 220, C.teal);
      var gd = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 360, width: 880, height: 56, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, gd);
      TX(gd, 480, 394, "output: 450K+ (before image, instruction, after image) triplets for training", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return { update: function (t) {
        gc.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gp.setAttribute("opacity", ease(clamp(t * 2.8 - 0.6, 0, 1)));
        gf.setAttribute("opacity", ease(clamp(t * 2.6 - 1.2, 0, 1)));
        gd.setAttribute("opacity", ease(clamp(t * 2.4 - 1.8, 0, 1)));
      } };
    });

  /* ---------- scene 4: training the editor on Stable Diffusion ---------- */
  step("Training is the small part: start from a Stable Diffusion checkpoint, append a zero-initialized copy of the image-encoding channels to the first convolution, feed the instruction through the repurposed text path, and run the ordinary latent-diffusion loss. 5% of image, 5% of text, and 5% of both are dropped for guidance.",
    "§3.2 — one checkpoint, two new input channels, standard LDM loss",
    function (g) {
      var gb = S("g", { opacity: 0 }, g);
      panel(gb, 40, 120, 420, 240, "Stable Diffusion U-Net", C.blue);
      var u = S("g", {}, gb);
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 90 + i * 80, y: 200, width: 64, height: 54, rx: 7, fill: "none", stroke: C.line }, u);
        TX(u, 122 + i * 80, 232, i === 0 ? "conv in" : "×", { "font-size": i === 0 ? 12 : 16, fill: C.dim, "text-anchor": "middle" });
      }
      TX(gb, 90, 300, "weights start from the checkpoint", { "font-size": 13, fill: C.dim });
      var gn = S("g", { opacity: 0 }, g);
      box(gn, 90, 380, 170, 48, "image E(c_I): 4 ch", C.teal, 13);
      box(gn, 280, 380, 170, 48, "text c_T: 77 tok", C.purple, 13);
      arrow(gn, 175, 378, 140, 258, C.teal);
      arrow(gn, 365, 378, 150, 258, C.purple);
      TX(gn, 275, 345, "concat + zero-init", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(gn, 275, 445, "text path repurposed for the instruction", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var gd = S("g", { opacity: 0 }, g);
      panel(gd, 500, 120, 420, 308, "conditioning + loss", C.teal);
      TX(gd, 522, 175, "ε-prediction LDM loss", { "font-size": 16, fill: C.ink });
      TX(gd, 522, 210, "same objective as SD, new inputs", { "font-size": 13, fill: C.dim });
      TX(gd, 522, 255, "null-image dropout: 5%", { "font-size": 14, fill: C.sub });
      TX(gd, 522, 285, "null-text dropout: 5%", { "font-size": 14, fill: C.sub });
      TX(gd, 522, 315, "drop both: 5%", { "font-size": 14, fill: C.sub });
      TX(gd, 522, 355, "→ enables classifier-free guidance", { "font-size": 14, fill: C.teal });
      TX(gd, 522, 400, "at test time two knobs:", { "font-size": 13, fill: C.dim });
      TX(gd, 522, 425, "s_T text · s_I image", { "font-size": 15, fill: C.orange });
      return { update: function (t) {
        gb.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gn.setAttribute("opacity", ease(clamp(t * 2.8 - 0.6, 0, 1)));
        gd.setAttribute("opacity", ease(clamp(t * 2.6 - 1.2, 0, 1)));
      } };
    });

  /* ---------- scene 5: dual guidance ---------- */
  step("Two knobs at sampling time. Each condition is extrapolated away from its own null prediction, and the residual is added once: text guidance s_T runs 5-10, image fidelity s_I only 1-1.5. Push s_I too high and artifacts appear; too low and the edit stops happening.",
    "§3.2, Fig. 3 — the two-dimensional guidance trade-off",
    function (g) {
      var ge = S("g", { opacity: 0 }, g);
      TX(ge, 480, 140, "ε̃ = ε∅ + s_T·(ε_T − ε∅,T) + s_I·(ε_I − ε∅,I)", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      TX(ge, 480, 172, "every term measured against the unconditional prediction ε∅", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var gk = S("g", { opacity: 0 }, g);
      box(gk, 130, 210, 320, 64, "s_T  (text) = 5 – 10", C.purple, 17);
      TX(gk, 290, 296, "how strongly the edit follows words", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      box(gk, 510, 210, 320, 64, "s_I  (image) = 1 – 1.5", C.teal, 17);
      TX(gk, 670, 296, "how strongly it stays the same photo", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var gt = S("g", { opacity: 0 }, g);
      panel(gt, 40, 330, 880, 110, "the trade-off (Fig. 3)", C.orange);
      TX(gt, 70, 380, "low s_I, low s_T: nothing changes", { "font-size": 14, fill: C.dim });
      TX(gt, 70, 410, "high s_I: artifacts, edit blocked", { "font-size": 14, fill: C.red });
      TX(gt, 560, 380, "high s_T, low s_I: edit happens,", { "font-size": 14, fill: C.teal });
      TX(gt, 560, 410, "background drifts — sweet spot in between", { "font-size": 14, fill: C.teal });
      return { update: function (t) {
        ge.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gk.setAttribute("opacity", ease(clamp(t * 2.8 - 0.7, 0, 1)));
        gt.setAttribute("opacity", ease(clamp(t * 2.4 - 1.4, 0, 1)));
      } };
    });

  /* ---------- scene 6: real photos, real failures ---------- */
  step("On real photos it edits in one forward pass: Mona Lisa turned Modigliani, Miro, Egyptian or marble; Abbey Road re-posed twelve times over. Failures cluster where Stable Diffusion is weakest: counting, spatial arrangement, and viewpoints it never saw in LAION.",
    "§4, Figs. 2, 7, 8 — qualitative wins, honest failure modes",
    function (g) {
      var gw = S("g", { opacity: 0 }, g);
      panel(gw, 40, 120, 420, 260, "edits that work", C.teal);
      var ws = ["Mona Lisa → Modigliani / Miró", "→ Egyptian sculpture / marble bust", "Creation of Adam at 768px", "Abbey Road ×12 different instructions"];
      for (var i = 0; i < ws.length; i++) {
        TX(gw, 70, 175 + i * 40, "✓  " + ws[i], { "font-size": 14, fill: C.sub });
      }
      TX(gw, 70, 350, "chained edits compose (Fig. 7)", { "font-size": 13, fill: C.dim });
      var gf = S("g", { opacity: 0 }, g);
      panel(gf, 500, 120, 420, 260, "where it fails", C.red);
      TX(gf, 530, 175, "\"Zoom into the image\"  → won't", { "font-size": 14, fill: C.sub });
      TX(gf, 530, 210, "\"Move it to Mars\"  → object glued in", { "font-size": 14, fill: C.sub });
      TX(gf, 530, 245, "counting: 3 cats → still 3", { "font-size": 14, fill: C.sub });
      TX(gf, 530, 280, "swap places: identities blur", { "font-size": 14, fill: C.sub });
      TX(gf, 530, 325, "viewpoints & occlusions SD never saw", { "font-size": 13, fill: C.dim });
      var gq = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 404, width: 880, height: 52, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, gq);
      TX(gq, 480, 436, "the model inherits the strengths and the weaknesses of its pretrained backbone", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      return { update: function (t) {
        gw.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        gf.setAttribute("opacity", ease(clamp(t * 2.8 - 0.8, 0, 1)));
        gq.setAttribute("opacity", ease(clamp(t * 2.4 - 1.6, 0, 1)));
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.padding = "14px 14px 10px";
    root.style.fontFamily = "'Inter','Segoe UI',system-ui,sans-serif";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, null);
    root.appendChild(svg);

    TX(svg, 40, 54, "InstructPix2Pix: edit images by telling them what to change", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "GPT-3 writes 454K synthetic triplets, Prompt-to-Prompt turns them into image pairs, one guided diffusion model does the editing", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    root.appendChild(bar);
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 18px;border-radius:10px;border:1px solid " + color +
        ";background:transparent;color:" + color + ";font-size:15px;font-weight:600;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.45;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();