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
  /* ---------- Scene 1: the reroll problem ---------- */
  step(
    "A text-to-image model turns a prompt into an image. Change ONE word and the whole picture is re-rolled: new composition, new pose, new background - even with the same seed.",
    "The problem: no way to keep what the user likes and fix only one word",
    function (g) {
      var g1 = S("g", {}, g);

      TX(g1, 90, 128, "SOURCE", { "font-size": 13, "font-weight": 700, fill: C.dim });
      var pbox = S("rect", { x: 70, y: 138, width: 300, height: 58, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g1);
      TX(g1, 86, 162, "P = \"a photo of a cat riding on a", { "font-size": 13, fill: C.ink });
      TX(g1, 86, 182, "bicycle.\"", { "font-size": 13, fill: C.teal, "font-weight": 700 });

      var ibox = S("rect", { x: 105, y: 216, width: 230, height: 150, rx: 10, fill: "#1a2430", stroke: C.blue, "stroke-width": 1.5 }, g1);
      var ig = S("g", {}, g1);
      S("circle", { cx: 175, cy: 275, r: 22, fill: C.sub }, ig);
      S("circle", { cx: 255, cy: 320, r: 17, fill: "none", stroke: C.sub, "stroke-width": 3 }, ig);
      S("circle", { cx: 297, cy: 320, r: 17, fill: "none", stroke: C.sub, "stroke-width": 3 }, ig);
      S("line", { x1: 175, y1: 297, x2: 255, y2: 320, stroke: C.sub, "stroke-width": 3 }, ig);
      TX(ig, 130, 352, "cat on a bicycle", { "font-size": 12, fill: C.dim });

      TX(g1, 590, 128, "AFTER THE EDIT", { "font-size": 13, "font-weight": 700, fill: C.dim });
      var qbox = S("rect", { x: 570, y: 138, width: 300, height: 58, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g1);
      TX(g1, 586, 162, "P* = \"a photo of a cat riding on a", { "font-size": 13, fill: C.ink });
      TX(g1, 586, 182, "car.\"", { "font-size": 13, fill: C.red, "font-weight": 700 });

      var ibox2 = S("rect", { x: 605, y: 216, width: 230, height: 150, rx: 10, fill: "#1a2430", stroke: C.red, "stroke-width": 1.5 }, g1);
      var ig2 = S("g", {}, g1);
      S("circle", { cx: 675, cy: 285, r: 22, fill: C.sub }, ig2);
      S("rect", { x: 720, y: 300, width: 80, height: 32, rx: 8, fill: "none", stroke: C.sub, "stroke-width": 3 }, ig2);
      TX(ig2, 640, 352, "a different cat, different car...", { "font-size": 12, fill: C.dim });

      var mid = S("g", {}, g1);
      var mbox = S("rect", { x: 395, y: 240, width: 170, height: 74, rx: 10, fill: "#182230", stroke: C.orange, "stroke-width": 1.5 }, mid);
      TX(mid, 414, 268, "same seed  s", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(mid, 414, 294, "same model (frozen)", { "font-size": 12, fill: C.sub });
      arrow(g1, 340, 280, 390, 272, C.sub);
      arrow(g1, 570, 272, 600, 280, C.sub);

      var panel = S("g", {}, g1);
      var pnb = S("rect", { x: 70, y: 400, width: 820, height: 62, rx: 10, fill: "#182230", stroke: C.red, "stroke-width": 1.5 }, panel);
      TX(panel, 90, 426, "The seed fixes the noise, not the layout: two prompts, same seed, completely different pictures.", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(panel, 90, 450, "Editing toolkits of the day need masks, trained inversions, or pixel-space losses.", { "font-size": 13, fill: C.sub });

      var nodes = [pbox, ibox, qbox, ibox2, mbox, panel];
      return {
        update: function (t) {
          var kids = g1.childNodes;
          for (var i = 0; i < kids.length; i++) {
            kids[i].setAttribute("opacity", ease(clamp((t - i * 0.03) / 0.35, 0, 1)));
          }
        }
      };
    }
  );

  /* ---------- Scene 2: key observation - attention maps are the layout ---------- */
  step(
    "The key observation: inside the U-Net, cross-attention says which word draws which pixel. Averaged over steps, each word's map lights up exactly its own pixels - that is the image's layout.",
    "Eq 1: M = Softmax(Q K^T / sqrt(d)),  M_ij = weight of token j's value on pixel i",
    function (g) {
      var g1 = S("g", {}, g);

      var imgf = S("g", {}, g1);
      TX(g1, 60, 132, "\"a bear watching a bird\"", { "font-size": 13, fill: C.dim });
      var iframe = S("rect", { x: 55, y: 142, width: 210, height: 150, rx: 10, fill: "#1a2430", stroke: C.line, "stroke-width": 1.5 }, imgf);
      var ig3 = S("g", {}, g1);
      S("circle", { cx: 120, cy: 235, r: 34, fill: C.orange, opacity: 0.85 }, ig3);
      S("circle", { cx: 210, cy: 185, r: 14, fill: C.blue, opacity: 0.85 }, ig3);
      TX(ig3, 82, 282, "bear pixels / bird pixels", { "font-size": 11, fill: C.dim });

      var eqc = S("g", {}, g1);
      var eqb = S("rect", { x: 305, y: 142, width: 290, height: 150, rx: 10, fill: "#182230", stroke: C.violet, "stroke-width": 1.5 }, eqc);
      TX(eqc, 325, 176, "M = Softmax(QKᵀ/√d)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(eqc, 325, 204, "Q = queries from image φ(zₜ)", { "font-size": 12.5, fill: C.sub });
      TX(eqc, 325, 226, "K = keys from prompt tokens ψ(P)", { "font-size": 12.5, fill: C.sub });
      TX(eqc, 325, 252, "output: φ̂(zₜ) = M V", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      TX(eqc, 325, 276, "M_ij: token j's weight on pixel i", { "font-size": 12, fill: C.dim });

      var maps = S("g", {}, g1);
      TX(g1, 640, 132, "attention map: \"bear\"", { "font-size": 13, fill: C.dim });
      TX(g1, 790, 132, "attention map: \"bird\"", { "font-size": 13, fill: C.dim });
      var i, j;
      for (j = 0; j < 6; j++) {
        for (i = 0; i < 6; i++) {
          var d1 = Math.sqrt((i - 1) * (i - 1) + (j - 3.5) * (j - 3.5));
          var d2 = Math.sqrt((i - 4.5) * (i - 4.5) + (j - 1) * (j - 1));
          S("rect", { x: 640 + i * 18, y: 142 + j * 18, width: 16, height: 16, fill: C.orange, opacity: 0.12 + 0.8 * Math.max(0, 1 - d1 / 2.6) }, maps);
          S("rect", { x: 790 + i * 18, y: 142 + j * 18, width: 16, height: 16, fill: C.blue, opacity: 0.12 + 0.8 * Math.max(0, 1 - d2 / 2.6) }, maps);
        }
      }
      TX(g1, 640, 272, "pixels attract to the words", { "font-size": 12, fill: C.sub });
      TX(g1, 640, 290, "that describe them (Fig 4)", { "font-size": 12, fill: C.sub });

      var panel = S("g", {}, g1);
      var pnb = S("rect", { x: 55, y: 320, width: 850, height: 130, rx: 10, fill: "#182230", stroke: C.teal, "stroke-width": 1.5 }, panel);
      TX(panel, 75, 350, "And the per-step maps show the structure is ALREADY determined in the early steps (t = T → t = 1).", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      var steps = ["t = T", "early", "middle", "t = 1"];
      for (i = 0; i < 4; i++) {
        var bx = 90 + i * 200;
        S("rect", { x: bx, y: 372, width: 160, height: 44, rx: 8, fill: "#131a22", stroke: i === 0 ? C.teal : C.line, "stroke-width": 1.5 }, panel);
        TX(panel, bx + 18, 400, steps[i] + (i === 0 ? "  structure set" : i === 3 ? "  detail only" : ""), { "font-size": 12.5, fill: i === 0 ? C.teal : C.sub });
        if (i < 3) arrow(panel, bx + 162, 394, bx + 196, 394, C.dim);
      }
      TX(panel, 75, 438, "Maps are kept separate per attention head; the average view is only for visualization.", { "font-size": 12.5, fill: C.dim });

      var nodes = [imgf, eqc, maps, panel];
      return {
        update: function (t) {
          var kids = g1.childNodes;
          for (var i = 0; i < kids.length; i++) {
            kids[i].setAttribute("opacity", ease(clamp((t - i * 0.02) / 0.35, 0, 1)));
          }
        }
      };
    }
  );  /* ---------- Scene 3: Algorithm 1 - the dual-prompt loop with injection ---------- */
  step(
    "Algorithm 1 runs both prompts through the same frozen diffusion process at once. Each step, the source maps are edited and injected into the edited run - values V still come from the new prompt.",
    "Fixed randomness is required: z_T ~ N(0, I) from one seed s, shared by both runs",
    function (g) {
      var g1 = S("g", {}, g);
      var gA = S("g", {}, g1);
      var gB = S("g", {}, g1);
      var gC = S("g", {}, g1);
      var gD = S("g", {}, g1);
      var gE = S("g", {}, g1);
      var gF = S("g", {}, g1);
      var gG = S("g", {}, g1);

      TX(gA, 60, 124, "SOURCE RUN (prompt P)", { "font-size": 12.5, "font-weight": 700, fill: C.dim });
      S("rect", { x: 55, y: 134, width: 120, height: 46, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, gA);
      TX(gA, 70, 154, "z_T (seed s)", { "font-size": 12.5, fill: C.ink });
      TX(gA, 70, 172, "z*_T ← z_T", { "font-size": 11, fill: C.dim });

      S("rect", { x: 210, y: 134, width: 150, height: 46, rx: 9, fill: "#182230", stroke: C.blue, "stroke-width": 1.5 }, gA);
      TX(gA, 226, 154, "DM(zₜ, P, t, s)", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(gA, 226, 172, "one diffusion step", { "font-size": 11, fill: C.sub });
      arrow(gA, 178, 157, 206, 157, C.sub);

      S("rect", { x: 400, y: 134, width: 130, height: 46, rx: 9, fill: "#131a22", stroke: C.orange, "stroke-width": 1.5 }, gA);
      TX(gA, 416, 154, "maps  Mₜ", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
      TX(gA, 416, 172, "every token, every step", { "font-size": 10.5, fill: C.dim });
      arrow(gA, 363, 157, 396, 157, C.orange);

      TX(gC, 60, 244, "EDITED RUN (prompt P*)", { "font-size": 12.5, "font-weight": 700, fill: C.dim });
      S("rect", { x: 210, y: 254, width: 150, height: 46, rx: 9, fill: "#182230", stroke: C.violet, "stroke-width": 1.5 }, gC);
      TX(gC, 226, 274, "DM(z*ₜ, P*, t, s)", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(gC, 226, 292, "one diffusion step", { "font-size": 11, fill: C.sub });

      S("rect", { x: 400, y: 254, width: 130, height: 46, rx: 9, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, gC);
      TX(gC, 416, 274, "maps  M*ₜ", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      TX(gC, 416, 292, "P* alone would draw...", { "font-size": 10.5, fill: C.dim });
      arrow(gC, 363, 277, 396, 277, C.violet);

      S("rect", { x: 585, y: 190, width: 170, height: 74, rx: 10, fill: "#182230", stroke: C.teal, "stroke-width": 2 }, gB);
      TX(gB, 603, 218, "Edit(Mₜ, M*ₜ, t)", { "font-size": 14.5, "font-weight": 700, fill: C.teal });
      TX(gB, 603, 242, "→ edited maps  M̃ₜ", { "font-size": 12.5, fill: C.ink });
      arrow(gB, 533, 160, 583, 205, C.orange);
      arrow(gB, 533, 275, 583, 240, C.sub);

      S("rect", { x: 585, y: 320, width: 320, height: 52, rx: 10, fill: "#182230", stroke: C.teal, "stroke-width": 1.5 }, gD);
      TX(gD, 601, 342, "inject:  DM(z*ₜ, P*, t, s){M ← M̃ₜ}", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(gD, 601, 362, "same step - only the map routing changes", { "font-size": 11.5, fill: C.teal });
      arrow(gD, 668, 267, 668, 316, C.teal);

      S("rect", { x: 60, y: 320, width: 190, height: 52, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, gE);
      TX(gE, 78, 342, "return (z₀, z*₀)", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      TX(gE, 78, 362, "source + edited image", { "font-size": 11.5, fill: C.dim });

      S("path", { d: "M 585 346 L 320 346 L 320 306", fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5" }, gF);
      TX(gF, 335, 372, "z*ₜ₋₁ → next step, t = T ... 1", { "font-size": 11.5, fill: C.teal });

      S("rect", { x: 450, y: 390, width: 455, height: 76, rx: 10, fill: "#182230", stroke: C.orange, "stroke-width": 1.5 }, gG);
      TX(gG, 470, 416, "Batch both runs in parallel: ONE extra step of overhead.", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(gG, 470, 438, "The M*ₜ forward call can fold inside the diffusion", { "font-size": 11.5, fill: C.sub });
      TX(gG, 470, 456, "forward function (paper, line after Alg 1).", { "font-size": 11.5, fill: C.sub });

      var groups = [gA, gB, gC, gD, gE, gF, gG];
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease(clamp((t - i * 0.06) / 0.35, 0, 1)));
          }
        }
      };
    }
  );

  /* ---------- Scene 4: the three Edit operators ---------- */
  step(
    "Edit(Mₜ, M*ₜ, t) has three concrete forms. Word swap replaces a token's maps. Adding a phrase injects only the shared tokens. Re-weighting scales one token's map by c ∈ [−2, 2].",
    "One framework: decide, per step, which pixels follow which words",
    function (g) {
      var g1 = S("g", {}, g);
      var i, y0 = 120, w = 272, gap = 32, x0 = 55;

      var cols = [
        { t: "WORD SWAP", c: C.blue, l1: "\"a big red bicycle\"", l2: "→ \"a big red car\"", b: "bicycle → car" },
        { t: "ADDING A NEW PHRASE", c: C.violet, l1: "\"a castle next to a river\"", l2: "→ \"children drawing of ...\"", b: "castle → drawing" },
        { t: "ATTENTION RE-WEIGHTING", c: C.orange, l1: "\"a fluffy red ball\"", l2: "fluffier? less fluffy?", b: "fluffy × c" }
      ];
      for (i = 0; i < 3; i++) {
        var x = x0 + i * (w + gap);
        var card = S("g", {}, g1);
        S("rect", { x: x, y: y0, width: w, height: 220, rx: 10, fill: "#182230", stroke: cols[i].c, "stroke-width": 1.5 }, card);
        TX(card, x + 16, y0 + 28, cols[i].t, { "font-size": 13, "font-weight": 800, fill: cols[i].c });
        TX(card, x + 16, y0 + 54, cols[i].l1, { "font-size": 12, fill: C.sub });
        TX(card, x + 16, y0 + 74, cols[i].l2, { "font-size": 12, fill: C.ink });

        if (i === 0) {
          TX(card, x + 16, y0 + 108, "M̃ₜ = M*ₜ  if t < τ", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
          TX(card, x + 16, y0 + 130, "M̃ₜ = Mₜ   otherwise", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
          TX(card, x + 16, y0 + 156, "inject while t ≥ τ; below τ the", { "font-size": 11.5, fill: C.sub });
          TX(card, x + 16, y0 + 174, "geometry is free to adapt (Fig 6)", { "font-size": 11.5, fill: C.sub });
          TX(card, x + 16, y0 + 200, "τ = the softer constraint", { "font-size": 11.5, fill: C.teal });
        } else if (i === 1) {
          TX(card, x + 16, y0 + 108, "(Edit)ᵢⱼ = (M*ₜ)ᵢⱼ  if A(j)=None", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
          TX(card, x + 16, y0 + 130, "(Edit)ᵢⱼ = (Mₜ)ᵢ,ₐ₍ⱼ₎  otherwise", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
          TX(card, x + 16, y0 + 156, "A aligns new tokens to old ones;", { "font-size": 11.5, fill: C.sub });
          TX(card, x + 16, y0 + 174, "shared layout kept, new words free", { "font-size": 11.5, fill: C.sub });
          TX(card, x + 16, y0 + 200, "style, attributes, global edits", { "font-size": 11.5, fill: C.teal });
        } else {
          TX(card, x + 16, y0 + 108, "(Edit)ᵢⱼ = c·(Mₜ)ᵢⱼ  if j = j*", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
          TX(card, x + 16, y0 + 130, "(Edit)ᵢⱼ = (Mₜ)ᵢⱼ   otherwise", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
          S("line", { x1: x + 20, y1: y0 + 160, x2: x + w - 20, y2: y0 + 160, stroke: C.line, "stroke-width": 3 }, card);
          S("circle", { cx: x + w - 60, cy: y0 + 160, r: 9, fill: C.orange }, card);
          TX(card, x + 16, y0 + 190, "c ∈ [−2, 2]: a volume knob", { "font-size": 11.5, fill: C.sub });
          TX(card, x + 16, y0 + 208, "per word (the \"fader\")", { "font-size": 11.5, fill: C.teal });
        }
      }

      var panel = S("g", {}, g1);
      var pnb = S("rect", { x: 55, y: 372, width: 850, height: 88, rx: 10, fill: "#182230", stroke: C.teal, "stroke-width": 1.5 }, panel);
      TX(panel, 75, 402, "Values V always come from the edited prompt - the new content is really synthesized.", { "font-size": 14.5, "font-weight": 700, fill: C.ink });
      TX(panel, 75, 428, "The maps only decide WHERE each word's content goes. Replacing them reroutes new content", { "font-size": 13, fill: C.sub });
      TX(panel, 75, 448, "into the old composition - no training, no user masks, no pixel-space machinery.", { "font-size": 13, fill: C.sub });

      var nodes = g1.childNodes;
      return {
        update: function (t) {
          for (var i = 0; i < nodes.length; i++) {
            nodes[i].setAttribute("opacity", ease(clamp((t - i * 0.02) / 0.35, 0, 1)));
          }
        }
      };
    }
  );  /* ---------- Scene 5: the tau schedule - fidelity vs freedom ---------- */
  step(
    "τ is a soft constraint. Composition is decided in the early steps, so injecting the source maps only until step τ keeps the layout while giving the new prompt geometric freedom later.",
    "Fig 6: more injection steps means higher fidelity - but the best result is not always all steps",
    function (g) {
      var g1 = S("g", {}, g);

      var TL = { x: 60, y: 150, w: 840, h: 46 };
      var tauX = TL.x + TL.w * 0.62;
      var gInj = S("g", {}, g1);
      S("rect", { x: TL.x, y: TL.y, width: tauX - TL.x, height: TL.h, rx: 8, fill: "#2b2113", stroke: C.orange, "stroke-width": 2 }, gInj);
      TX(gInj, TL.x + 20, TL.y + 20, "INJECT  t ≥ τ: use source maps Mₜ", { "font-size": 14, "font-weight": 700, fill: C.orange });
      TX(gInj, TL.x + 20, TL.y + 38, "layout locked to the original image", { "font-size": 12, fill: C.sub });
      var gFree = S("g", {}, g1);
      S("rect", { x: tauX, y: TL.y, width: TL.x + TL.w - tauX, height: TL.h, rx: 8, fill: "#12291f", stroke: C.teal, "stroke-width": 2 }, gFree);
      TX(gFree, tauX + 18, TL.y + 20, "FREE  t < τ: new maps M*ₜ", { "font-size": 14, "font-weight": 700, fill: C.teal });
      TX(gFree, tauX + 18, TL.y + 38, "geometry adapts to the new word", { "font-size": 12, fill: C.sub });

      var tau = S("g", {}, g1);
      S("line", { x1: tauX, y1: TL.y - 16, x2: tauX, y2: TL.y + TL.h + 16, stroke: C.ink, "stroke-width": 3 }, tau);
      S("circle", { cx: tauX, cy: TL.y - 24, r: 10, fill: C.ink }, tau);
      TX(tau, tauX - 10, TL.y - 40, "τ", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(g1, TL.x, TL.y + TL.h + 28, "t = T  (early steps: composition set)", { "font-size": 12.5, fill: C.dim });
      TX(g1, TL.x + TL.w - 150, TL.y + TL.h + 28, "t = 1  (late: detail)", { "font-size": 12.5, fill: C.dim });

      var ch = S("g", {}, g1);
      var cx = 80, cy = 300, cw = 330, chh = 150;
      S("rect", { x: cx, y: cy, width: cw, height: chh, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, ch);
      S("line", { x1: cx + 28, y1: cy + chh - 24, x2: cx + cw - 14, y2: cy + chh - 24, stroke: C.dim, "stroke-width": 1.5 }, ch);
      S("line", { x1: cx + 28, y1: cy + chh - 24, x2: cx + 28, y2: cy + 16, stroke: C.dim, "stroke-width": 1.5 }, ch);
      TX(ch, cx + 36, cy + 30, "fidelity to source", { "font-size": 11.5, fill: C.sub });
      TX(ch, cx + 130, cy + chh - 6, "injection steps: none → all", { "font-size": 11.5, fill: C.dim });
      var pts = [
        [cx + 34, cy + chh - 30], [cx + 90, cy + chh - 58], [cx + 150, cy + chh - 84],
        [cx + 210, cy + chh - 100], [cx + 262, cy + chh - 108], [cx + 308, cy + chh - 110]
      ];
      var d = "M " + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L ");
      var curve = S("path", { d: d, fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-linecap": "round" }, ch);
      var endDot = S("circle", { cx: 308, cy: cy + chh - 110, r: 5, fill: C.orange }, ch);

      var why = S("g", {}, g1);
      S("rect", { x: 450, y: 300, width: 450, height: 150, rx: 10, fill: "#182230", stroke: C.violet, "stroke-width": 1.5 }, why);
      TX(why, 470, 328, "Why it works", { "font-size": 14, "font-weight": 800, fill: C.violet });
      TX(why, 470, 354, "Early steps decide WHERE objects sit; late steps only", { "font-size": 12.5, fill: C.sub });
      TX(why, 470, 374, "paint detail. Lock the map early, release it late -", { "font-size": 12.5, fill: C.sub });
      TX(why, 470, 394, "the new word gets room to change shape and size.", { "font-size": 12.5, fill: C.sub });
      TX(why, 470, 422, "Per-token τ possible: inject words at different steps.", { "font-size": 12.5, "font-weight": 700, fill: C.ink });

      var banner = S("g", {}, g1);
      S("rect", { x: 60, y: 462, width: 840, height: 26, rx: 8, fill: "#182230", stroke: C.line, "stroke-width": 1 }, banner);
      TX(banner, 80, 480, "One knob - the number of injected steps - tunes how faithful the edit stays to the source.", { "font-size": 13.5, "font-weight": 700, fill: C.ink });

      var groups = [gInj, gFree, tau, ch, why, banner];
      var curveLen = 0;
      try { curveLen = curve.getTotalLength(); } catch (e) { curveLen = 400; }
      curve.setAttribute("stroke-dasharray", curveLen);
      return {
        update: function (t) {
          var i;
          for (i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease(clamp((t - i * 0.03) / 0.35, 0, 1)));
          }
          var draw = ease(clamp((t - 0.25) / 0.5, 0, 1));
          curve.setAttribute("stroke-dashoffset", curveLen * (1 - draw));
          endDot.setAttribute("opacity", draw > 0.98 ? 1 : 0);
        }
      };
    }
  );

  /* ---------- Scene 6: headline results ---------- */
  step(
    "Headline results: the cake keeps its plate and geometry under lemon-to-pumpkin and even 'pasta cake'; the attention fader dials snow, fluffiness, birthdays; DDIM inversion edits real photos with identity preserved.",
    "All from cross-attention maps alone - no training, no user masks, no re-optimization (Figs 2, 9, 10, 12)",
    function (g) {
      var g1 = S("g", {}, g);
      var w = 268, gap = 23, x0 = 55, y0 = 116, hgt = 330;

      /* Column A - cake (Fig 2) */
      var a = S("g", {}, g1);
      S("rect", { x: x0, y: y0, width: w, height: hgt, rx: 10, fill: "#182230", stroke: C.line, "stroke-width": 1.5 }, a);
      TX(a, x0 + 14, y0 + 26, "STRUCTURE KEPT (Fig 2)", { "font-size": 12.5, "font-weight": 800, fill: C.orange });
      TX(a, x0 + 14, y0 + 48, "\"lemon cake\" → \"pumpkin cake\"", { "font-size": 12, fill: C.sub });
      function cakeFrame(x, y, ok, lab, labCol) {
        var fr = S("g", {}, a);
        S("rect", { x: x, y: y, width: 112, height: 96, rx: 8, fill: "#0e1217", stroke: ok ? C.teal : C.red, "stroke-width": 2 }, fr);
        S("ellipse", { cx: x + 56, cy: y + 74, rx: 40, ry: 8, fill: C.slate }, fr);
        S("rect", { x: x + 34, y: y + 44, width: 44, height: 28, rx: 4, fill: ok ? C.orange : C.blue }, fr);
        S("rect", { x: x + 40, y: y + 26, width: 32, height: 20, rx: 4, fill: ok ? "#f7c56b" : C.violet }, fr);
        if (!ok) {
          S("circle", { cx: x + 88, cy: y + 24, r: 12, fill: C.slate }, fr);
          S("line", { x1: x + 12, y1: y + 12, x2: x + 100, y2: y + 84, stroke: C.red, "stroke-width": 2.5 }, fr);
        }
        TX(fr, x + 56, y + 112, lab, { "font-size": 10.5, "font-weight": 700, fill: labCol, "text-anchor": "middle" });
        return fr;
      }
      cakeFrame(x0 + 14, y0 + 62, true, "ours: same plate", C.teal);
      cakeFrame(x0 + 140, y0 + 62, false, "naive, same seed", C.red);
      TX(a, x0 + 14, y0 + 206, "Even \"pasta cake\" works: pasta layers,", { "font-size": 12, fill: C.sub });
      TX(a, x0 + 14, y0 + 224, "tomato sauce on top - geometry stays.", { "font-size": 12, fill: C.sub });
      TX(a, x0 + 14, y0 + 252, "Naive prompt change rerolls everything,", { "font-size": 12, fill: C.red });
      TX(a, x0 + 14, y0 + 270, "even with the same DDIM seed.", { "font-size": 12, fill: C.red });
      TX(a, x0 + 14, y0 + 300, "background kept: top-left lemons", { "font-size": 11.5, "font-weight": 700, fill: C.ink });
      TX(a, x0 + 14, y0 + 318, "→ pumpkins, same geometry.", { "font-size": 11.5, "font-weight": 700, fill: C.ink });

      /* Column B - fader (Fig 9) */
      var b = S("g", {}, g1);
      var bx = x0 + w + gap;
      S("rect", { x: bx, y: y0, width: w, height: hgt, rx: 10, fill: "#182230", stroke: C.line, "stroke-width": 1.5 }, b);
      TX(b, bx + 14, y0 + 26, "FADER CONTROL (Fig 9)", { "font-size": 12.5, "font-weight": 800, fill: C.teal });
      TX(b, bx + 14, y0 + 48, "\"a photo of a snowy( ▮ ) mountain\"", { "font-size": 12, fill: C.ink });
      TX(b, bx + 14, y0 + 68, "text can't say HOW MUCH snow -", { "font-size": 11.5, fill: C.sub });
      TX(b, bx + 14, y0 + 84, "a slider can.", { "font-size": 11.5, fill: C.sub });
      function fader(y, lab, knobX) {
        var fr = S("g", {}, b);
        TX(fr, bx + 14, y + 4, lab, { "font-size": 11.5, fill: C.dim });
        S("line", { x1: bx + 20, y1: y + 22, x2: bx + w - 20, y2: y + 22, stroke: C.slate, "stroke-width": 4, "stroke-linecap": "round" }, fr);
        S("circle", { cx: knobX, cy: y + 22, r: 8, fill: C.teal }, fr);
        return fr;
      }
      fader(y0 + 108, "no injection (c = 0)", bx + 40);
      fader(y0 + 158, "snow appears (c = 0.8)", bx + 130);
      fader(y0 + 208, "whiteout (c = 2)", bx + 220);
      S("line", { x1: bx + 20, y1: y0 + 258, x2: bx + w - 20, y2: y0 + 258, stroke: C.line, "stroke-width": 1 }, b);
      TX(b, bx + 14, y0 + 282, "Same trick: fluffier bunny, more", { "font-size": 12, fill: C.sub });
      TX(b, bx + 14, y0 + 300, "birthday candles, blossom fuller.", { "font-size": 12, fill: C.sub });
      TX(b, bx + 14, y0 + 322, "c ∈ [−2, 2], one word at a time.", { "font-size": 12.5, "font-weight": 700, fill: C.teal });

      /* Column C - real photos (Fig 10 / 12) */
      var c = S("g", {}, g1);
      var cx0 = bx + w + gap;
      S("rect", { x: cx0, y: y0, width: w, height: hgt, rx: 10, fill: "#182230", stroke: C.line, "stroke-width": 1.5 }, c);
      TX(c, cx0 + 14, y0 + 26, "REAL PHOTOS (Fig 10/12)", { "font-size": 12.5, "font-weight": 800, fill: C.blue });
      var ph = S("g", {}, c);
      S("rect", { x: cx0 + 14, y: y0 + 40, width: 78, height: 62, rx: 8, fill: "#1c2b22", stroke: C.line, "stroke-width": 1.5 }, ph);
      S("circle", { cx: cx0 + 44, cy: y0 + 64, r: 14, fill: "#3d4b3a" }, ph);
      S("circle", { cx: cx0 + 62, cy: y0 + 74, r: 9, fill: "#2f3a2d" }, ph);
      TX(ph, cx0 + 14, y0 + 122, "real image", { "font-size": 10.5, fill: C.dim });
      arrow(c, cx0 + 100, y0 + 70, cx0 + 124, y0 + 70, C.blue);
      var inv = S("g", {}, c);
      S("rect", { x: cx0 + 128, y: y0 + 40, width: 122, height: 62, rx: 8, fill: "#182230", stroke: C.blue, "stroke-width": 1.5 }, inv);
      TX(inv, cx0 + 138, y0 + 62, "DDIM inversion", { "font-size": 11.5, "font-weight": 700, fill: C.blue });
      TX(inv, cx0 + 138, y0 + 82, "x₀ (photo) → x_T", { "font-size": 11.5, fill: C.ink });
      TX(c, cx0 + 14, y0 + 148, "then edit with P*: "+ "\"red flowers\"", { "font-size": 11.5, fill: C.sub });
      TX(c, cx0 + 14, y0 + 166, "\"when snow comes down\"", { "font-size": 11.5, fill: C.sub });
      TX(c, cx0 + 14, y0 + 184, "\"Oil painting of...\", \"at night\"", { "font-size": 11.5, fill: C.sub });
      S("line", { x1: cx0 + 14, y1: y0 + 200, x2: cx0 + w - 14, y2: y0 + 200, stroke: C.line, "stroke-width": 1 }, c);
      TX(c, cx0 + 14, y0 + 222, "Fig 12: a mask built from the", { "font-size": 11.5, fill: C.sub });
      TX(c, cx0 + 14, y0 + 240, "attention maps restores untouched", { "font-size": 11.5, fill: C.sub });
      TX(c, cx0 + 14, y0 + 258, "regions - cat identity survives", { "font-size": 11.5, fill: C.sub });
      TX(c, cx0 + 14, y0 + 276, "even with naive DDPM inversion.", { "font-size": 11.5, fill: C.sub });
      TX(c, cx0 + 14, y0 + 302, "Cost: distortion vs editability", { "font-size": 11, "font-weight": 700, fill: C.orange });
      TX(c, cx0 + 14, y0 + 318, "low guidance: better recon, weaker edits", { "font-size": 11, fill: C.orange });

      var banner = S("g", {}, g1);
      S("rect", { x: 55, y: 458, width: 850, height: 30, rx: 8, fill: "#182230", stroke: C.teal, "stroke-width": 1.5 }, banner);
      TX(banner, 75, 478, "Edit any diffusion image by editing where its words look - layout, style, sliders, real photos.", { "font-size": 14, "font-weight": 700, fill: C.ink });

      var groups = [a, b, c, banner];
      return {
        update: function (t) {
          for (var i = 0; i < groups.length; i++) {
            groups[i].setAttribute("opacity", ease(clamp((t - i * 0.04) / 0.4, 0, 1)));
          }
        }
      };
    }
  );  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Prompt-to-Prompt: edit an image by editing its attention maps", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hertz et al., ICLR 2023 - inject, splice or re-weight cross-attention while denoising", { "font-size": 16, fill: C.sub });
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
