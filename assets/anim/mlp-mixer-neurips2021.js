/* MLP-Mixer (NeurIPS 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/mlp-mixer-neurips2021.js"></script>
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

  /* ---------- palette (same family as the site's other anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", yellow: "#facc15"
  };
  /* deterministic PRNG so every visitor sees the same "image" */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- the "image": 224x224 -> 14x14 patches of 16px (Mixer-B/16-ish) ---------- */
  var GRID = 14;                    /* 14 x 14 = 196 patches (P = 16, image 224) */
  var NP = GRID * GRID;             /* S = 196 tokens */
  var PIX = (function () {          /* deterministic patch colors from a 4-color palette */
    var r = mulberry32(2021), pal = ["#1f6feb", "#2dd4a7", "#f5a623", "#7d3cf0"], out = [], i;
    for (i = 0; i < NP; i++) out.push(pal[Math.floor(r() * pal.length)]);
    return out;
  })();

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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
  /* a small patch grid; returns cells. ox,oy top-left; cell size cs */
  function patchGrid(parent, ox, oy, cs, colors) {
    var cells = [], i, j;
    for (i = 0; i < GRID; i++) for (j = 0; j < GRID; j++) {
      cells.push(S("rect", {
        x: ox + j * cs, y: oy + i * cs, width: cs - 1, height: cs - 1, rx: 1,
        fill: colors ? colors[i * GRID + j] : PIX[i * GRID + j]
      }, parent));
    }
    return cells;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — patchify: image -> 196 tokens ============ */
  step("A 224×224 image is cut into 196 patches of 16×16 pixels, each projected to a 512-dim token.",
    "S = 224·224 / 16² = 196 tokens of dim C = 512 — like ViT, but with NO position embeddings",
    function (g) {
      var ox = 70, oy = 130, cs = 17;                 /* 14*17 = 238 px image block */
      var cells = patchGrid(g, ox, oy, cs);
      /* grid lines fade in */
      var lines = [], i;
      for (i = 0; i <= GRID; i++) {
        lines.push(S("line", { x1: ox + i * cs, y1: oy, x2: ox + i * cs, y2: oy + GRID * cs, stroke: C.bg, "stroke-width": 1.2, opacity: 0 }, g));
        lines.push(S("line", { x1: ox, y1: oy + i * cs, x2: ox + GRID * cs, y2: oy + i * cs, stroke: C.bg, "stroke-width": 1.2, opacity: 0 }, g));
      }
      TX(g, ox + GRID * cs / 2, oy - 14, "image 224×224, patch P = 16", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      /* arrow */
      var arrow = S("path", { d: "M330 250 L400 250 M392 242 L402 250 L392 258", stroke: C.sub, fill: "none", "stroke-width": 2, opacity: 0 }, g);
      var emb = TX(g, 366, 232, "linear proj.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* token column: a stack of 12 representative token bars (of 196) */
      var toks = [], t;
      for (t = 0; t < 12; t++) {
        toks.push(S("rect", { x: 430, y: 150 + t * 22, width: 150, height: 14, rx: 3, fill: PIX[t * 16], opacity: 0 }, g));
      }
      TX(g, 505, 136, "tokens:  196 × 512", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 600, 430, "… 196 tokens total", { "font-size": 14, fill: C.dim });
      /* "no position embeddings" stamp */
      var stamp = TX(g, 640, 200, "no position", { "font-size": 20, "font-weight": 800, fill: C.red, opacity: 0 });
      var stamp2 = TX(g, 640, 226, "embeddings", { "font-size": 20, "font-weight": 800, fill: C.red, opacity: 0 });
      var stamp3 = TX(g, 640, 258, "token order is all the", { "font-size": 15, fill: C.dim, opacity: 0 });
      var stamp4 = TX(g, 640, 278, "position info there is", { "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 250, c: C.orange, label: "patches S (224px, P=16)" },
        { x: 550, c: C.teal, label: "token dim C" },
        { x: 820, c: C.blue, label: "patch side P (px)" }
      ]);
      return {
        update: function (tt) {
          var e = ease(tt), i;
          for (i = 0; i < lines.length; i++) lines[i].setAttribute("opacity", 0.9 * clamp(e * 2, 0, 1));
          arrow.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          emb.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          for (i = 0; i < toks.length; i++)
            toks[i].setAttribute("opacity", clamp(e * 2.2 - 0.5 - i * 0.05, 0, 1));
          var se = clamp(e * 1.6 - 0.8, 0, 1);
          stamp.setAttribute("opacity", se); stamp2.setAttribute("opacity", se);
          stamp3.setAttribute("opacity", se); stamp4.setAttribute("opacity", se);
          ctr.set([String(Math.round(e * NP)), String(Math.round(e * 512)), "16"]);
        }
      };
    });

  /* ============ scene 2 — token-mixing MLP (column MLP) ============ */
  step("Token mixing: one shared MLP is applied to every COLUMN of X — it moves information across patches.",
    "U(*,i) = X(*,i) + W2 · GELU(W1 · LayerNorm(X)(*,i))   —   same W1, W2 for all C columns",
    function (g) {
      var ox = 120, oy = 140, cw = 34, ch = 36;        /* 12 token columns x 6 channel rows shown */
      var COLS = 12, ROWS = 6, i, j;
      var cells = [], r = mulberry32(7);
      for (i = 0; i < ROWS; i++) for (j = 0; j < COLS; j++) {
        cells.push(S("rect", {
          x: ox + j * cw, y: oy + i * ch, width: cw - 4, height: ch - 4, rx: 4,
          fill: C.line, stroke: "#33404e", "stroke-width": 1
        }, g));
        cells[cells.length - 1].dataset.base = (0.25 + r() * 0.75).toFixed(2);
      }
      function cell(row, col) { return cells[row * COLS + col]; }
      TX(g, ox + COLS * cw / 2, oy - 40, "X  (12 of 196 tokens shown; 6 of 512 channels)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 104, oy + ROWS * ch / 2, "channels", { "font-size": 13, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 104 " + (oy + ROWS * ch / 2) + ")" });
      TX(g, ox + COLS * cw / 2, oy + ROWS * ch + 24, "tokens / positions", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* highlight column 4 */
      var HL = 4;
      var hlRect = S("rect", { x: ox + HL * cw - 3, y: oy - 3, width: cw + 2, height: ROWS * ch + 2, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g);
      /* arcs from the highlighted column to an output column */
      var outX = 640, arcs = [], obar = [];
      for (i = 0; i < ROWS; i++) {
        var y1 = oy + i * ch + ch / 2;
        arcs.push(S("path", {
          d: "M" + (ox + HL * cw + cw) + " " + y1 + " C " + (ox + HL * cw + 160) + " " + (y1 - 60) + ", " + (outX - 160) + " " + (y1 - 60) + ", " + outX + " " + y1,
          stroke: C.orange, "stroke-width": 1.5, fill: "none", opacity: 0
        }, g));
        obar.push(S("rect", { x: outX, y: oy + i * ch, width: cw - 4, height: ch - 4, rx: 4, fill: C.orange, opacity: 0 }, g));
      }
      TX(g, outX + 60, oy - 40, "U column i", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      /* MLP box */
      var mlp = S("g", { opacity: 0 }, g);
      S("rect", { x: 430, y: 330, width: 200, height: 56, rx: 10, fill: "#13202b", stroke: C.orange, "stroke-width": 1.5 }, mlp);
      TX(mlp, 530, 354, "MLP:  196 → 512 → 196", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(mlp, 530, 374, "D_S = 512,  shared by all C columns", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 430, 406, "no attention — a fixed learned mix everywhere", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 250, c: C.orange, label: "mixing direction" },
        { x: 550, c: C.teal, label: "hidden width D_S" },
        { x: 820, c: C.blue, label: "cost vs #patches S" }
      ]);
      return {
        update: function (tt) {
          var e = ease(tt), i;
          hlRect.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (i = 0; i < ROWS; i++) {
            var a = clamp(e * 2.4 - 0.5 - i * 0.08, 0, 1);
            arcs[i].setAttribute("opacity", a * 0.85);
            obar[i].setAttribute("opacity", a);
            cell(i, HL).setAttribute("fill", C.orange);
          }
          /* dim non-highlighted columns */
          for (i = 0; i < cells.length; i++) {
            var col = i % COLS;
            if (col !== HL) cells[i].setAttribute("opacity", 0.45);
          }
          mlp.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          ctr.set(["across tokens", "512", "linear"]);
        }
      };
    });

  /* ============ scene 3 — channel-mixing MLP (row MLP) ============ */
  step("Channel mixing: the same MLP is applied to every ROW — features are combined inside each patch.",
    "Y(j,*) = U(j,*) + W4 · GELU(W3 · LayerNorm(U)(j,*))   —   like a 1×1 convolution at every position",
    function (g) {
      var ox = 120, oy = 140, cw = 34, ch = 36;
      var COLS = 12, ROWS = 6, i, j;
      var cells = [], r = mulberry32(9);
      for (i = 0; i < ROWS; i++) for (j = 0; j < COLS; j++) {
        cells.push(S("rect", {
          x: ox + j * cw, y: oy + i * ch, width: cw - 4, height: ch - 4, rx: 4,
          fill: C.line, stroke: "#33404e", "stroke-width": 1
        }, g));
      }
      TX(g, ox + COLS * cw / 2, oy - 40, "U  (one token row highlighted)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var HL = 2;
      var hlRect = S("rect", { x: ox - 3, y: oy + HL * ch - 3, width: COLS * cw + 2, height: ch + 2, rx: 5, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      /* row MLP box on the right */
      var mlp = S("g", { opacity: 0 }, g);
      S("rect", { x: 600, y: oy + HL * ch - 34, width: 220, height: 100, rx: 10, fill: "#0f2620", stroke: C.teal, "stroke-width": 1.5 }, mlp);
      TX(mlp, 710, oy + HL * ch - 8, "Per token:  512 → 2048 → 512", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(mlp, 710, oy + HL * ch + 14, "D_C = 4×C, shared by all S rows", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(mlp, 710, oy + HL * ch + 40, "= a 1×1 conv at every position", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var arrow = S("path", { d: "M540 " + (oy + HL * ch + ch / 2) + " L592 " + (oy + HL * ch + ch / 2) + " M584 " + (oy + HL * ch + ch / 2 - 7) + " L594 " + (oy + HL * ch + ch / 2) + " L584 " + (oy + HL * ch + ch / 2 + 7), stroke: C.teal, fill: "none", "stroke-width": 2, opacity: 0 }, g);
      var outCells = [];
      for (j = 0; j < COLS; j++) {
        outCells.push(S("rect", { x: 600 + j * 18, y: 330, width: 14, height: 24, rx: 3, fill: C.teal, opacity: 0 }, g));
      }
      var outLbl = TX(g, 710, 318, "Y: same row, channels mixed", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 40, 384, "Tokens never talk here — each patch's 512", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 40, 404, "features mix alone (= a 1×1 conv per position).", { "font-size": 13, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 250, c: C.orange, label: "mixing direction" },
        { x: 550, c: C.teal, label: "hidden width D_C" },
        { x: 820, c: C.blue, label: "cost vs #pixels" }
      ]);
      return {
        update: function (tt) {
          var e = ease(tt), j;
          hlRect.setAttribute("opacity", clamp(e * 3, 0, 1));
          for (j = 0; j < COLS; j++) {
            if (j !== -1) cells[HL * COLS + j].setAttribute("fill", C.teal);
          }
          for (j = 0; j < cells.length; j++) {
            if (Math.floor(j / COLS) !== HL) cells[j].setAttribute("opacity", 0.45);
          }
          arrow.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          mlp.setAttribute("opacity", clamp(e * 2 - 0.7, 0, 1));
          var oe = clamp(e * 2 - 1.0, 0, 1);
          for (j = 0; j < COLS; j++) outCells[j].setAttribute("opacity", oe);
          outLbl.setAttribute("opacity", oe);
          note.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          ctr.set(["within a patch", "2048", "linear"]);
        }
      };
    });
  /* ============ scene 4 — one Mixer layer, stacked ============ */
  step("One Mixer layer: LayerNorm, token mixing, skip; LayerNorm, channel mixing, skip. Stack 8–32 of them.",
    "Mixer-L/16: 24 layers, C = 1024, D_S = 512, D_C = 4096, 206M params — no attention, no convolutions",
    function (g) {
      var bx = 300, bw = 260, y = 124;
      function box(by, h, label, sub, col) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: bx, y: by, width: bw, height: h, rx: 8, fill: "#131b24", stroke: col, "stroke-width": 1.5 }, grp);
        TX(grp, bx + bw / 2, by + h / 2 - (sub ? 6 : -5), label, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (sub) TX(grp, bx + bw / 2, by + h / 2 + 16, sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        return grp;
      }
      var bIn = box(y, 34, "X  (196 × 1024)", null, C.line);
      var bLn1 = box(y + 46, 30, "LayerNorm (channels)", null, C.blue);
      var bTok = box(y + 88, 40, "token-mixing MLP", "196 → 512 → 196, across patches", C.orange);
      var bAdd1 = box(y + 140, 26, "+ skip", null, C.line);
      var bLn2 = box(y + 178, 30, "LayerNorm (channels)", null, C.blue);
      var bCha = box(y + 220, 40, "channel-mixing MLP", "1024 → 4096 → 1024, inside patch", C.teal);
      var bAdd2 = box(y + 272, 26, "+ skip", null, C.line);
      var bOut = box(y + 310, 34, "Y  (196 × 1024) → next layer", null, C.line);
      /* arrows down the spine */
      var spine = [];
      var pairs = [[y + 34, y + 46], [y + 76, y + 88], [y + 128, y + 140], [y + 166, y + 178], [y + 208, y + 220], [y + 260, y + 272], [y + 298, y + 310]];
      var i;
      for (i = 0; i < pairs.length; i++) {
        spine.push(S("line", { x1: bx + bw / 2, y1: pairs[i][0], x2: bx + bw / 2, y2: pairs[i][1], stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
      }
      /* skip lines on the right */
      var sk1 = S("path", { d: "M" + (bx + bw) + " " + (y + 17) + " H " + (bx + bw + 44) + " V " + (y + 153) + " H " + (bx + bw), stroke: C.dim, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      var sk2 = S("path", { d: "M" + (bx + bw) + " " + (y + 193) + " H " + (bx + bw + 44) + " V " + (y + 285) + " H " + (bx + bw), stroke: C.dim, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      /* stack bracket */
      var stack = S("g", { opacity: 0 }, g);
      S("rect", { x: bx - 10, y: y - 8, width: bw + 20, height: 360, rx: 12, fill: "none", stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, stack);
      TX(stack, bx + bw + 66, y + 164, "× 24", { "font-size": 22, "font-weight": 800, fill: C.purple });
      TX(stack, bx + bw + 66, y + 188, "Mixer-L", { "font-size": 14, fill: C.dim });
      /* side facts */
      var facts = [
        TX(g, 40, 170, "tokens: mix info ACROSS", { "font-size": 15, fill: C.orange }),
        TX(g, 40, 192, "patches (columns)", { "font-size": 15, fill: C.orange }),
        TX(g, 40, 240, "channels: mix info WITHIN", { "font-size": 15, fill: C.teal }),
        TX(g, 40, 262, "each patch (rows)", { "font-size": 15, fill: C.teal }),
        TX(g, 40, 330, "cost: linear in #patches", { "font-size": 15, fill: C.sub }),
        TX(g, 40, 352, "vs quadratic attention", { "font-size": 15, fill: C.sub }),
        TX(g, 40, 400, "no position embeddings,", { "font-size": 15, fill: C.dim }),
        TX(g, 40, 422, "just fixed weights", { "font-size": 15, fill: C.dim })
      ];
      var flow = S("circle", { r: 5, fill: C.yellow, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 720, c: C.purple, label: "layers (Mixer-L/16)" },
        { x: 870, c: C.teal, label: "params (M)" }
      ]);
      var seq = [bIn, bLn1, bTok, bAdd1, bLn2, bCha, bAdd2, bOut];
      return {
        update: function (tt) {
          var e = tt * seq.length, i;
          for (i = 0; i < seq.length; i++) seq[i].setAttribute("opacity", clamp(e - i, 0, 1));
          for (i = 0; i < spine.length; i++) spine[i].setAttribute("opacity", clamp(e - i - 0.5, 0, 1));
          sk1.setAttribute("opacity", clamp(e - 3, 0, 1) * 0.8);
          sk2.setAttribute("opacity", clamp(e - 5, 0, 1) * 0.8);
          stack.setAttribute("opacity", clamp(e - 7.4, 0, 1));
          for (i = 0; i < facts.length; i++) facts[i].setAttribute("opacity", clamp(e * 1.4 - i * 0.14, 0, 1));
          var fe = (tt * 2) % 1;
          flow.setAttribute("opacity", clamp(e - 7.6, 0, 1) * (fe < 0.9 ? 1 : 0));
          flow.setAttribute("cx", bx + bw / 2);
          flow.setAttribute("cy", lerp(y + 10, y + 336, fe));
          ctr.set([e >= 7.4 ? "24" : "…", e >= 7.4 ? "206" : "…"]);
        }
      };
    });

  /* ============ scene 5 — permutation: what the token order does (and doesn't) ============ */
  step("Mixer has no position embeddings: shuffling the 14×14 patches changes nothing; shuffling pixels globally hurts.",
    "Patch shuffle: Mixer unchanged · global pixel permutation: Mixer −45%, ResNet50x1 −75%",
    function (g) {
      /* left: patch grids */
      var ox = 60, oy = 130, cs = 12;
      TX(g, ox + GRID * cs / 2, oy - 14, "normal", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      patchGrid(g, ox, oy, cs);
      var r = mulberry32(42), perm = [], i;
      for (i = 0; i < NP; i++) perm.push(i);
      for (i = NP - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var tmp = perm[i]; perm[i] = perm[j]; perm[j] = tmp; }
      var ox2 = ox + GRID * cs + 50;
      TX(g, ox2 + GRID * cs / 2, oy - 14, "patches shuffled", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var cells2 = patchGrid(g, ox2, oy, cs, null);
      for (i = 0; i < NP; i++) cells2[i].setAttribute("fill", PIX[perm[i]]);
      var ox3 = ox2 + GRID * cs + 50;
      TX(g, ox3 + GRID * cs / 2, oy - 14, "pixels shuffled", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      var cells3 = patchGrid(g, ox3, oy, cs, null);
      for (i = 0; i < NP; i++) cells3[i].setAttribute("fill", C.dim);
      TX(g, ox3 + GRID * cs / 2, oy + GRID * cs + 20, "(noise)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* right: bars */
      var bxx = 660, bw0 = 200, rows = [
        { y: 140, label: "Mixer, patch shuffle", drop: 0, col: C.teal, note: "unchanged" },
        { y: 190, label: "ResNet, patch shuffle", drop: 0.42, col: C.red, note: "drops" },
        { y: 260, label: "Mixer, pixel shuffle", drop: 0.45, col: C.teal, note: "−45%" },
        { y: 310, label: "ResNet, pixel shuffle", drop: 0.75, col: C.red, note: "−75%" }
      ];
      var bars = [], i2;
      TX(g, bxx, 122, "ImageNet val top-1 (rel. to trained model)", { "font-size": 13, fill: C.dim });
      for (i2 = 0; i2 < rows.length; i2++) {
        var rw = rows[i2];
        TX(g, bxx, rw.y, rw.label, { "font-size": 14, fill: C.sub });
        bars.push({
          bg: S("rect", { x: bxx, y: rw.y + 6, width: bw0, height: 16, rx: 4, fill: C.line }, g),
          fg: S("rect", { x: bxx, y: rw.y + 6, width: 0, height: 16, rx: 4, fill: rw.col }, g),
          note: TX(g, bxx + bw0 + 12, rw.y + 19, rw.note, { "font-size": 13, fill: rw.col, opacity: 0 }),
          drop: rw.drop
        });
      }
      TX(g, bxx, 356, "No positions: shuffling token order cannot", { "font-size": 13, fill: C.dim });
      TX(g, bxx, 376, "change Mixer's output at all.", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 660, c: C.teal, label: "Mixer, pixel shuffle" },
        { x: 830, c: C.red, label: "ResNet50x1, pixel shuffle" }
      ]);
      return {
        update: function (tt) {
          var e = ease(tt), i;
          for (i = 0; i < bars.length; i++) {
            var st0 = i * 0.22;
            var a = clamp((e - st0) * 3, 0, 1);
            bars[i].fg.setAttribute("width", Math.max(0.001, bars[i].drop * bw0 * a));
            bars[i].note.setAttribute("opacity", a);
          }
          ctr.set(["−45%", "−75%"]);
        }
      };
    });

  /* ============ scene 6 — headline: same ballpark, faster ============ */
  step("Fine-tuned on JFT-300M at 448px: Mixer-H/14 reaches 87.94% top-1 — near ViT-H/14 and 2.5× faster.",
    "TorchTPU: Mixer-H/14 87.94% @ 540 img/s/core vs ViT-H/14 88.55% @ 213 img/s/core — 2.5× the throughput",
    function (g) {
      var rows = [
        { name: "ViT-H/14", acc: 88.55, thr: "213 img/s", col: C.blue, y: 150 },
        { name: "Mixer-H/14", acc: 87.94, thr: "540 img/s", col: C.orange, y: 230 },
        { name: "BiT-R152x4", acc: 87.54, thr: "—", col: C.dim, y: 310 }
      ];
      var x0 = 200, wmax = 420, accMin = 86.5, accMax = 89.0, bars = [], i;
      TX(g, 40, 128, "ImageNet val top-1 (JFT-300M pre-train, fine-tune @448, Table 2)", { "font-size": 15, fill: C.dim });
      for (i = 0; i < rows.length; i++) {
        var rw = rows[i];
        TX(g, 40, rw.y + 20, rw.name, { "font-size": 16, "font-weight": 700, fill: rw.col });
        var w = (rw.acc - accMin) / (accMax - accMin) * wmax;
        bars.push({
          fg: S("rect", { x: x0, y: rw.y, width: 0.001, height: 26, rx: 5, fill: rw.col }, g),
          acc: TX(g, x0 + 12, rw.y + 19, "", { "font-size": 16, "font-weight": 800, fill: C.bg }),
          thr: TX(g, x0 + wmax + 20, rw.y + 19, rw.thr, { "font-size": 15, fill: C.sub, opacity: 0 }),
          w: w, accV: rw.acc
        });
      }
      /* axis ticks */
      var ticks = [87.0, 87.5, 88.0, 88.5, 89.0], t;
      for (i = 0; i < ticks.length; i++) {
        t = ticks[i];
        var tx = x0 + (t - accMin) / (accMax - accMin) * wmax;
        S("line", { x1: tx, y1: 140, x2: tx, y2: 344, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, tx, 362, t.toFixed(1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, x0 + wmax / 2, 388, "top-1 % (axis zoomed to 86.5–89.0)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* throughput callout */
      var call = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 410, width: 880, height: 62, rx: 10, fill: "#12211c", stroke: C.teal, "stroke-width": 1.5 }, call);
      TX(call, 60, 436, "2.5× faster than ViT-H/14 at equal quality", { "font-size": 19, "font-weight": 800, fill: C.teal });
      TX(call, 60, 460, "540 vs 213 images/s/core on TorchTPU — pure MLPs, and cost stays linear in patches and pixels", { "font-size": 14, fill: C.sub });
      return {
        update: function (tt) {
          var e = ease(tt), i;
          for (i = 0; i < bars.length; i++) {
            var a = clamp(e * 1.8 - i * 0.25, 0, 1);
            bars[i].fg.setAttribute("width", Math.max(0.001, bars[i].w * a));
            bars[i].acc.textContent = a > 0.5 ? bars[i].accV.toFixed(2) : "";
            bars[i].thr.setAttribute("opacity", a);
          }
          call.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
        }
      };
    });

  /* ============ player ============ */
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
    TX(svg, 40, 54, "How MLP-Mixer sees: two MLPs do all the work", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Split the image into patches, mix tokens with a column MLP, mix channels with a row MLP — repeat.",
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