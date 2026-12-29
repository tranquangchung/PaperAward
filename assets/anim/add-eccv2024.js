/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  /* ============ scene 1 — the speed problem ============ */
  step("Diffusion samplers need up to 25 network calls; fast distillations blur. ADD wants one call, sharp.",
    "Table 2: DPM-Solver++ 25 steps = 0.88 s / 512px image on one A100; progressive distillation at 1 step: FID 37.2",
    function (g) {
      var lp = S("g", {}, g);
      TX(lp, 60, 126, "Teacher: many denoising steps", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var boxes = [];
      for (var i = 0; i < 5; i++) {
        boxes.push(S("rect", { x: 60 + i * 68, y: 150, width: 52, height: 40, rx: 6, fill: "#16202b", stroke: C.blue, "stroke-width": 1.5 }, lp));
        TX(lp, 86 + i * 68, 175, "UNet", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        if (i < 4) arrow(lp, 114 + i * 68, 170, 126 + i * 68, 170, C.dim);
      }
      TX(lp, 408, 176, "×25", { "font-size": 20, fill: C.blue, "font-weight": 700 });
      arrow(lp, 432, 170, 470, 170, C.dim);
      S("rect", { x: 474, y: 148, width: 46, height: 46, rx: 4, fill: "#1d2a38", stroke: C.teal }, lp);
      TX(lp, 497, 214, "x₀", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(lp, 60, 246, "0.88 s per 512×512 image — great quality, too slow to interact with", { "font-size": 15, fill: C.sub });

      var rp = S("g", {}, g);
      TX(rp, 60, 300, "Existing 1-step distillation: fast but blurry", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      S("rect", { x: 60, y: 320, width: 60, height: 40, rx: 6, fill: "#16202b", stroke: C.orange, "stroke-width": 1.5 }, rp);
      TX(rp, 90, 345, "UNet", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(rp, 122, 340, 160, 340, C.dim);
      S("rect", { x: 164, y: 318, width: 46, height: 46, rx: 4, fill: "#232a33", stroke: C.dim, "stroke-dasharray": "4 3" }, rp);
      TX(rp, 226, 340, "prog. distill 1 step: FID 37.2 · InstaFlow 22.4 · UFOGen 22.5", { "font-size": 15, fill: C.sub });
      TX(rp, 226, 362, "(vs 20.1 for the 25-step reference)", { "font-size": 13, fill: C.dim });

      var goal = S("g", {}, g);
      S("rect", { x: 60, y: 396, width: 620, height: 56, rx: 10, fill: "#12241e", stroke: C.teal, "stroke-width": 1.6 }, goal);
      TX(goal, 80, 420, "ADD: one UNet evaluation — FID 19.7 at 512px, 0.09 s", { "font-size": 18, fill: C.teal, "font-weight": 800 });
      TX(goal, 80, 442, "beat every fast sampler AND the 25-step teacher on FID", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++)
            boxes[i].setAttribute("opacity", 0.55 + 0.45 * Math.abs(Math.sin(t * 2.2 - i * 0.7)));
        }
      };
    });

  /* ============ scene 2 — three networks ============ */
  step("ADD trains three networks: a student denoiser, a frozen teacher, and a feature-space discriminator.",
    "Only the student survives to inference; the teacher and feature backbone F are frozen throughout",
    function (g) {
      var cols = [
        { x: 55, c: C.teal, t: "ADD-student θ", l1: "UNet denoiser", l2: "init from pretrained DM", l3: "runs at inference" },
        { x: 375, c: C.blue, t: "DM teacher ψ", l1: "same architecture", l2: "frozen weights ψ", l3: "never updated" },
        { x: 695, c: C.red, t: "Discriminator φ", l1: "frozen DINOv2 (ViT)", l2: "+ trainable heads Dφ,k", l3: "cheap & stable" }
      ];
      for (var i = 0; i < cols.length; i++) {
        var p = S("g", {}, g), c = cols[i];
        S("rect", { x: c.x, y: 130, width: 230, height: 130, rx: 10, fill: "#141c26", stroke: c.c, "stroke-width": 1.8 }, p);
        TX(p, c.x + 115, 162, c.t, { "font-size": 18, fill: c.c, "text-anchor": "middle", "font-weight": 800 });
        TX(p, c.x + 115, 192, c.l1, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        TX(p, c.x + 115, 214, c.l2, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(p, c.x + 115, 240, c.l3, { "font-size": 13, fill: C.dim, "text-anchor": "middle", "font-style": "italic" });
      }
      var mid = S("g", {}, g);
      arrow(mid, 290, 180, 370, 180, C.blue);
      TX(mid, 330, 168, "diffuse", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(mid, 370, 210, 290, 210, C.teal);
      TX(mid, 330, 232, "target x̂ψ", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(mid, 610, 180, 690, 180, C.red);
      TX(mid, 650, 168, "x̂θ , x₀", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(mid, 690, 220, 610, 220, C.red);
      TX(mid, 650, 242, "hinge loss", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var btm = S("g", {}, g);
      S("rect", { x: 55, y: 300, width: 870, height: 76, rx: 10, fill: "#141c26", stroke: C.line }, btm);
      TX(btm, 490, 330, "Training loop: student predicts x̂θ(xs, s) in ONE evaluation", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(btm, 490, 356, "both losses push the same prediction — GAN for texture, teacher for distribution", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(btm, 490, 420, "ADD-M: 860M (SD 2.1 backbone) · ADD-XL: 3.1B (SDXL backbone)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) { mid.setAttribute("opacity", 0.6 + 0.4 * ease(clamp(t * 1.6 - 0.3, 0, 1))); }
      };
    });

  /* ============ scene 3 — few timesteps, one-step prediction ============ */
  step("Student training mirrors diffusion — except only 4 timesteps, and denoising happens in one jump.",
    "s drawn from T_student = {τ1…τ4} with τ4 = 1000 and zero-terminal SNR, so inference can start from pure noise",
    function (g) {
      TX(g, 60, 126, "From real image to one-step sample", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var img = S("g", {}, g);
      S("rect", { x: 60, y: 150, width: 90, height: 90, rx: 6, fill: "#1d2a38", stroke: C.teal, "stroke-width": 1.6 }, img);
      TX(img, 105, 200, "x₀", { "font-size": 22, fill: C.ink, "text-anchor": "middle" });
      TX(img, 105, 268, "real image", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 158, 195, 228, 195, C.dim);
      TX(g, 193, 180, "noise", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var dots = S("g", {}, g);
      S("rect", { x: 232, y: 150, width: 90, height: 90, rx: 6, fill: "#1d2a38", stroke: C.orange, "stroke-width": 1.6 }, dots);
      var dn = [];
      for (var i = 0; i < 40; i++)
        dn.push(S("circle", { cx: 240 + (i % 8) * 11 + (i % 3) * 2, cy: 160 + Math.floor(i / 8) * 11, r: 2.2, fill: C.orange }, dots));
      TX(g, 277, 268, "xs = αs·x₀ + σs·ε", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 330, 195, 400, 195, C.dim);
      var stu = S("g", {}, g);
      S("rect", { x: 404, y: 158, width: 130, height: 74, rx: 8, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, stu);
      TX(stu, 469, 188, "student θ", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(stu, 469, 212, "1 UNet call", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 542, 195, 612, 195, C.dim);
      var out = S("g", {}, g);
      S("rect", { x: 616, y: 150, width: 90, height: 90, rx: 6, fill: "#12241e", stroke: C.teal, "stroke-width": 1.6 }, out);
      TX(out, 661, 202, "x̂θ", { "font-size": 22, fill: C.teal, "text-anchor": "middle" });
      TX(out, 661, 268, "denoised sample", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var smp = S("g", {}, g);
      TX(smp, 60, 330, "s ~ Uniform{τ1…τ4},  τ4 = 1000  →  only 4 noise levels to master", { "font-size": 16, fill: C.ink });
      var levels = [];
      for (var k = 0; k < 4; k++) {
        levels.push(S("rect", { x: 60 + k * 150, y: 350, width: 130, height: 34, rx: 6, fill: "#16202b", stroke: C.line }, smp));
        TX(smp, 125 + k * 150, 372, k === 3 ? "τ4 = 1000 (pure noise)" : "τ" + (k + 1), { "font-size": 13, fill: k === 3 ? C.orange : C.sub, "text-anchor": "middle" });
      }
      TX(smp, 60, 424, "zero-terminal SNR enforced during training — the τ4 = 1000 input really is pure noise", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var ph = t * 3.0;
          for (var i = 0; i < dn.length; i++)
            dn[i].setAttribute("opacity", 0.35 + 0.65 * Math.abs(Math.sin(ph + i * 1.3)));
          for (var k = 0; k < 4; k++)
            levels[k].setAttribute("stroke", Math.floor(t * 4.999) === k ? C.teal : C.line);
        }
      };
    });

  /* ============ scene 4 — adversarial loss on frozen features ============ */
  step("The discriminator is NOT trained from scratch: frozen DINOv2 features + tiny trainable heads.",
    "hinge loss both sides, R1 penalty (γ = 10⁻⁵) computed at each head's input — vital above 128px",
    function (g) {
      var lp = S("g", {}, g);
      S("rect", { x: 55, y: 130, width: 150, height: 52, rx: 8, fill: "#12241e", stroke: C.teal, "stroke-width": 1.6 }, lp);
      TX(lp, 130, 152, "x̂θ (generated)", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(lp, 130, 172, "student output", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 55, y: 200, width: 150, height: 52, rx: 8, fill: "#141c26", stroke: C.blue, "stroke-width": 1.6 }, lp);
      TX(lp, 130, 222, "x₀ (real)", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(lp, 130, 242, "training image", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(lp, 210, 156, 268, 190, C.dim);
      arrow(lp, 210, 226, 268, 210, C.dim);
      var F = S("g", {}, g);
      S("rect", { x: 272, y: 130, width: 170, height: 140, rx: 10, fill: "#1a1420", stroke: C.violet, "stroke-width": 2 }, F);
      TX(F, 357, 162, "frozen F", { "font-size": 17, fill: C.violet, "text-anchor": "middle", "font-weight": 800 });
      TX(F, 357, 186, "DINOv2 ViT-S", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(F, 357, 210, "multi-layer taps", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(F, 357, 234, "F1 … FK", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var heads = S("g", {}, g);
      arrow(heads, 448, 170, 516, 152, C.dim);
      arrow(heads, 448, 200, 516, 200, C.dim);
      arrow(heads, 448, 230, 516, 248, C.dim);
      for (var k = 0; k < 3; k++) {
        S("rect", { x: 520, y: 136 + k * 48, width: 100, height: 34, rx: 6, fill: "#251520", stroke: C.red, "stroke-width": 1.5 }, heads);
        TX(heads, 570, 158 + k * 48, "Dφ," + (k + 1), { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      }
      TX(heads, 570, 292, "trainable heads", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var rt = S("g", {}, g);
      TX(rt, 660, 150, "L_G = −E[ Σk Dφ,k(Fk(x̂θ)) ]", { "font-size": 16, fill: C.ink });
      TX(rt, 660, 178, "student maximizes head scores", { "font-size": 13, fill: C.sub });
      TX(rt, 660, 210, "real → score ≥ +1, fake → ≤ −1", { "font-size": 14, fill: C.sub });
      TX(rt, 660, 238, "hinge loss both sides (Eq. 3)", { "font-size": 14, fill: C.sub });
      var cond = S("g", {}, g);
      S("rect", { x: 60, y: 320, width: 860, height: 64, rx: 10, fill: "#141c26", stroke: C.line }, cond);
      TX(cond, 490, 346, "extra: condition the heads on c_text (CLIP ViT-g/14) and c_img (DINOv2 ViT-L CLS)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(cond, 490, 370, "conditioning helps: FID 21.2 → 20.6, CLIP 0.302 → 0.319 (Table 1b)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 490, 424, "DINOv2 features beat DINOv1 (20.6 vs 21.5) and CLIP ViT-L (23.3) — Table 1a", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          var pulse = 0.6 + 0.4 * Math.abs(Math.sin(t * 3.5));
          for (var k = 0; k < 3; k++) heads.setAttribute("opacity", 0.75 + 0.25 * Math.abs(Math.sin(t * 3.5 - k * 0.8)));
          F.setAttribute("opacity", 0.85 + 0.15 * pulse);
        }
      };
    });

  /* ============ scene 5 — score distillation ============ */
  step("Score distillation: the student's own output is re-noised, then the frozen teacher shows the way.",
    "Eq. 4: weighted L2 in PIXEL space, NFSD weighting c(t), stop-gradient on the teacher — λ = 2.5 in Eq. 1",
    function (g) {
      var row = S("g", {}, g);
      S("rect", { x: 55, y: 140, width: 130, height: 56, rx: 8, fill: "#12241e", stroke: C.teal, "stroke-width": 1.6 }, row);
      TX(row, 120, 164, "x̂θ", { "font-size": 18, fill: C.teal, "text-anchor": "middle" });
      TX(row, 120, 186, "student output", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(row, 190, 168, 250, 168, C.orange);
      TX(row, 220, 152, "+ σt·ε′", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      S("rect", { x: 254, y: 140, width: 150, height: 56, rx: 8, fill: "#1d2a38", stroke: C.orange, "stroke-width": 1.6 }, row);
      TX(row, 329, 164, "x̂θ,t", { "font-size": 18, fill: C.orange, "text-anchor": "middle" });
      TX(row, 329, 186, "= αt·x̂θ + σt·ε′", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(row, 409, 168, 469, 168, C.blue);
      S("rect", { x: 473, y: 132, width: 150, height: 72, rx: 8, fill: "#16202b", stroke: C.blue, "stroke-width": 2 }, row);
      TX(row, 548, 160, "teacher ψ", { "font-size": 17, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      TX(row, 548, 184, "frozen, denoises", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(row, 628, 168, 688, 168, C.blue);
      TX(row, 658, 152, "sg", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      S("rect", { x: 692, y: 140, width: 150, height: 56, rx: 8, fill: "#16202b", stroke: C.blue, "stroke-width": 1.6 }, row);
      TX(row, 767, 164, "x̂ψ(x̂θ,t ; t)", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      TX(row, 767, 186, "target (stop-grad)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var cmp = S("g", {}, g);
      arrow(cmp, 767, 202, 767, 250, C.dim);
      arrow(cmp, 120, 202, 120, 250, C.dim);
      arrow(cmp, 120, 258, 760, 258, C.dim);
      S("rect", { x: 330, y: 236, width: 320, height: 46, rx: 8, fill: "#251520", stroke: C.red, "stroke-width": 1.6 }, cmp);
      TX(cmp, 490, 258, "d = ‖x̂θ − x̂ψ‖² weighted by c(t)", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      TX(cmp, 490, 276, "L_distill = E[ c(t)·d ]", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var notes = S("g", {}, g);
      TX(notes, 60, 330, "Why re-noise? Raw student outputs are out-of-distribution — the teacher's", { "font-size": 15, fill: C.ink });
      TX(notes, 60, 352, "advice on them is unreliable. Diffusing first puts the query back on-manifold.", { "font-size": 15, fill: C.ink });
      TX(notes, 60, 390, "c(t): exponential · SDS · NFSD weighting (NFSD wins CLIP: 0.327) — Table 1d", { "font-size": 14, fill: C.sub });
      TX(notes, 60, 414, "pixel space even for latent DMs → more stable gradients · 1 teacher query suffices", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          cmp.setAttribute("opacity", ease(clamp(t * 2.2 - 0.9, 0, 1)));
          row.setAttribute("opacity", 0.75 + 0.25 * ease(clamp(t * 1.8, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("One step beats them all: ADD-M hits FID 19.7 — below the 25-step reference at 10× less time.",
    "Table 2: SD 1.5 backbones, 512×512, 5k COCO prompts; user study: ADD-XL 4 steps beats 50-step SDXL",
    function (g) {
      TX(g, 60, 126, "FID5k ↓ on COCO (Table 2)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        ["prog. distill (1 step)", 37.2, C.dim],
        ["DPM-Solver++ (8 steps)", 31.7, C.dim],
        ["CFG-aware (8 steps)", 24.2, C.dim],
        ["InstaFlow-1.7B (1 step)", 22.4, C.dim],
        ["UFOGen (1 step)", 22.5, C.dim],
        ["DPM-Solver++ (25 steps)", 20.1, C.blue],
        ["ADD-M (1 step)", 19.7, C.teal]
      ];
      var bars = [], lbls = [], x0 = 300, wMax = 420, lo = 15, hi = 40;
      for (var i = 0; i < rows.length; i++) {
        var y = 148 + i * 38, r = rows[i];
        TX(g, 292, y + 17, r[0], { "font-size": 14, fill: r[2] === C.dim ? C.sub : r[2], "text-anchor": "end" });
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 24, rx: 4, fill: r[2] }, g));
        lbls.push(TX(g, x0 + 8, y + 17, String(r[1]), { "font-size": 13, fill: r[2] === C.dim ? C.sub : r[2], "font-weight": 700 }));
      }
      var ctr = makeCounters(g, [
        { x: 120, c: C.teal, label: "FID5k, 1 step" },
        { x: 400, c: C.blue, label: "UNet calls" },
        { x: 680, c: C.orange, label: "seconds / image" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.5, 0, 1));
          for (var i = 0; i < rows.length; i++) {
            var w = (rows[i][1] - lo) / (hi - lo) * wMax * e;
            bars[i].setAttribute("width", Math.max(w, 0.1));
            lbls[i].setAttribute("x", x0 + Math.max(w, 0.1) + 8);
            lbls[i].setAttribute("opacity", e);
          }
          ctr.hide(ease(clamp(t * 2.6 - 1.2, 0, 1)));
          if (e > 0.95) ctr.set(["19.7", "1", "0.09"]);
        }
      };
    });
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
    TX(svg, 40, 54, "ADD: one-step diffusion distillation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Distill a diffusion model into one step: GAN on frozen DINOv2 features + score distillation.",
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