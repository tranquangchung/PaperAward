/* RT-2 (CoRL 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rt-2-corl2023.js"></script>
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

  /* ---------- palette (dark card, same family as the other pages) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8",
    panel: "#141b23"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — a web VLM becomes the robot policy ============ */
  step("RT-2 starts from a vision-language model pretrained on web-scale image-text data — PaLI-X 5B and 55B, or " +
       "PaLM-E 12B — and feeds it a camera image plus a text instruction. The same network that answers visual " +
       "questions outputs robot actions directly, with no separate controller in between.",
    "One pretrained VLM (5B–55B params) is the policy — vs 35M for the RT-1 baseline on the same robot data",
    function (g) {
      var i;
      /* inputs */
      var img = box(g, 70, 160, 130, 96, "#1a2430", C.slate, 8);
      TX(g, 135, 200, "camera", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 135, 222, "image", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var ins = box(g, 70, 280, 130, 70, "#12291f", C.teal, 8);
      TX(g, 135, 308, "\"pick up the", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 135, 328, "red bowl\"", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      /* VLM */
      var vlm = box(g, 330, 180, 280, 150, "#221c33", C.purple, 12);
      TX(g, 470, 230, "VLM", { "font-size": 30, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 470, 262, "PaLI-X 5B / 55B · PaLM-E 12B", { "font-size": 14.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 470, 288, "pretrained on web image-text pairs", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 206, 210, 324, 230, C.slate);
      var a2 = arrowLine(g, 206, 310, 324, 280, C.teal);
      /* output tokens */
      var out = box(g, 690, 210, 210, 60, "#2b2113", C.orange, 8);
      TX(g, 795, 236, "action tokens", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 795, 258, "1 128 91 241 5 101 127", { "font-size": 14, fill: C.gold, "text-anchor": "middle", "font-weight": 700 });
      var a3 = arrowLine(g, 616, 245, 684, 240, C.orange, 3);
      /* robot */
      var rob = box(g, 690, 320, 210, 90, C.panel, C.teal, 10);
      TX(g, 795, 356, "robot arm", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 795, 382, "acts on real task", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var a4 = arrowLine(g, 795, 276, 795, 314, C.teal, 3);
      /* punchline */
      TX(g, 480, 420, "The largest model, by over an order of magnitude,", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 448, "ever used for direct closed-loop robotic control.", { "font-size": 18, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var all = [img, ins, vlm, out, rob], lns = [a1, a2, a3, a4];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < lns.length; i++) reveal(lns[i], clamp(e * 2.2 - i * 0.12, 0, 1));
          for (i = 0; i < all.length; i++) all[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.12, 0, 1));
        }
      };
    });

  /* ============ scene 2 — action tokenization: 256 bins, 8 integers ============ */
  step("The action space — 6-DoF end-effector displacement, gripper extension, and a discrete terminate command — " +
       "is discretized into 256 uniform bins per continuous dimension. One action becomes eight integers written " +
       "as text: terminate, Δpos x/y/z, Δrot x/y/z, gripper.",
    "Action = \"terminate Δposx Δposy Δposz Δrotx Δroty Δrotz gripper\" — e.g. \"1 128 91 241 5 101 127\"",
    function (g) {
      var i;
      /* dimension table */
      var dims = [
        ["terminate", "0 / 1", C.slate],
        ["Δpos x", "0–255", C.blue],
        ["Δpos y", "0–255", C.blue],
        ["Δpos z", "0–255", C.blue],
        ["Δrot x", "0–255", C.teal],
        ["Δrot y", "0–255", C.teal],
        ["Δrot z", "0–255", C.teal],
        ["gripper", "0–255", C.orange]
      ];
      var cells = [], heads = [];
      for (i = 0; i < 8; i++) {
        var x = 84 + i * 100;
        cells.push(box(g, x, 140, 88, 40, C.panel, dims[i][2], 6));
        cells.push(TX(g, x + 44, 166, dims[i][0], { "font-size": 13.5, "font-weight": 700, fill: dims[i][2], "text-anchor": "middle" }));
        cells.push(TX(g, x + 44, 204, dims[i][1], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      }
      heads.push(TX(g, 84, 118, "8 action dimensions", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      /* bin ruler for one dimension */
      var ruler = box(g, 180, 240, 600, 26, "#1a2430", C.line, 4);
      for (i = 0; i <= 16; i++) {
        S("line", { x1: 180 + i * 37.5, y1: 240, x2: 180 + i * 37.5, y2: 266, stroke: C.line, "stroke-width": 1 }, g);
      }
      var hot = box(g, 180 + 8 * 37.5 - 6, 234, 24, 38, "#2b2113", C.gold, 4);
      TX(g, 180 + 8 * 37.5 + 6, 224, "bin 128", { "font-size": 13, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 180, 290, "0", { "font-size": 12.5, fill: C.dim });
      TX(g, 764, 290, "255", { "font-size": 12.5, fill: C.dim, "text-anchor": "end" });
      TX(g, 480, 322, "each continuous dimension: 256 uniform bins over its known range", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* tokenizer note */
      var n1 = box(g, 120, 360, 340, 78, "#122a33", C.blue, 8);
      TX(g, 290, 388, "PaLI-X: reuse existing tokens", { "font-size": 14.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 290, 412, "its vocabulary already has unique", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 290, 430, "tokens for integers up to 1000", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var n2 = box(g, 500, 360, 340, 78, "#221c33", C.purple, 8);
      TX(g, 670, 388, "PaLM-E: symbol tuning", { "font-size": 14.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 670, 412, "overwrite the 256 least-used tokens", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 670, 430, "with the action-bin tokens", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var all = [ruler, hot, n1, n2];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp(e * 3 - i * 0.06, 0, 1));
          for (i = 0; i < all.length; i++) all[i].setAttribute("opacity", clamp(e * 2.6 - 0.7 - i * 0.2, 0, 1));
        }
      };
    });

  /* ============ scene 3 — co-fine-tuning: robot data + web data ============ */
  step("Co-fine-tuning mixes two data streams into one next-token-prediction objective: robot trajectories from 13 " +
       "robots over 17 months in an office kitchen, and ~1 B WebLI image-text examples (the top 10% of ~10 B pairs " +
       "in 109 languages). Robot data is ~50% of the mixture for PaLI-X, ~66% for PaLM-E.",
    "Next-token prediction on the mixture = behavior cloning on robot data + web supervision kept alive",
    function (g) {
      var i;
      /* robot pool */
      var rb = box(g, 70, 130, 260, 120, "#12291f", C.teal, 10);
      TX(g, 200, 160, "Robot demonstrations", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 200, 186, "13 robots · 17 months", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 200, 208, "image → instruction →", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 200, 228, "action tokens", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      /* web pool */
      var wb = box(g, 70, 290, 260, 120, "#122a33", C.blue, 10);
      TX(g, 200, 320, "Web image-text data", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 200, 346, "WebLI ~10 B pairs, 109 languages", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 200, 368, "top 10% kept ≈ 1 B examples", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 200, 390, "captioning / VQA pairs", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      /* mixer */
      var mx = box(g, 420, 200, 120, 120, C.panel, C.gold, 60);
      TX(g, 480, 252, "mix", { "font-size": 18, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      TX(g, 480, 276, "50–66%", { "font-size": 13.5, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 480, 296, "robot", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrowLine(g, 336, 190, 434, 236, C.teal);
      var a2 = arrowLine(g, 336, 340, 434, 288, C.blue);
      /* VLM */
      var vlm = box(g, 630, 200, 260, 120, "#221c33", C.purple, 12);
      TX(g, 760, 244, "VLM", { "font-size": 22, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 760, 272, "one next-token stream", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 760, 294, "55B: lr 1e-3 · batch 2048 · 80 K steps", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var a3 = arrowLine(g, 546, 260, 624, 260, C.gold, 3);
      /* punchline */
      TX(g, 480, 460, "Drop the web stream and the model forgets the world — fine-tuning alone:", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 486, "52% unseen average at 55B; co-fine-tuning: 63% (Table 6).", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var all = [rb, wb, mx, vlm], lns = [a1, a2, a3];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < lns.length; i++) reveal(lns[i], clamp(e * 2.2 - i * 0.15, 0, 1));
          for (i = 0; i < all.length; i++) all[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.14, 0, 1));
        }
      };
    });

  /* ============ scene 4 — inference: prompt, constrained decoding, closed loop ============ */
  step("At inference the prompt is \"Q: what action should the robot take to <instruction>? A:\". Decoding is " +
       "constrained so only tokens that map to valid action bins can be emitted. A 55B model runs on cloud TPUs at " +
       "1–3 Hz; the 5B runs near 5 Hz. A chain-of-thought variant first says what object it will pick.",
    "Prompt → constrained decoding → action tokens at 1–3 Hz (55B, cloud TPUs) / ~5 Hz (5B)",
    function (g) {
      var i;
      /* prompt box */
      var pr = box(g, 60, 130, 400, 96, "#122a33", C.blue, 8);
      TX(g, 260, 160, "Q: what action should the robot take", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 260, 182, "to \"put the bowl on the tray\"?  A:", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 260, 208, "image of the scene is attached to the prompt", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* decode box */
      var dc = box(g, 520, 130, 380, 96, "#221c33", C.purple, 8);
      TX(g, 710, 160, "constrained decoding", { "font-size": 15.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      TX(g, 710, 186, "only the 256 action-bin tokens", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 710, 206, "may be sampled per position", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrowLine(g, 466, 178, 514, 178, C.blue, 3);
      /* token strip: 7 verbatim tokens from the paper's example */
      var toks = ["1", "128", "91", "241", "5", "101", "127"];
      var slots = [], tt = [];
      for (i = 0; i < 7; i++) {
        var x = 116 + i * 104;
        slots.push(box(g, x, 268, 88, 46, C.panel, C.orange, 6));
        tt.push(TX(g, x + 44, 298, toks[i], { "font-size": 17, "font-weight": 700, fill: C.gold, "text-anchor": "middle" }));
      }
      var a2 = arrowLine(g, 868, 232, 868, 291, C.orange, 3);
      var a3 = arrowLine(g, 860, 291, 842, 291, C.orange, 3);
      TX(g, 60, 250, "one token per action dimension:", { "font-size": 13.5, fill: C.sub });
      /* closed loop */
      var loop = box(g, 240, 360, 480, 74, "#12291f", C.teal, 10);
      TX(g, 480, 390, "execute action → new image → next prompt → …", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 414, "closed loop at every control step, ~1–3 Hz", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var a4 = arrowLine(g, 524, 320, 524, 354, C.teal, 3);
      /* CoT note */
      var cot = box(g, 120, 452, 720, 44, C.panel, C.gold, 8);
      TX(g, 480, 480, "CoT variant: \"Plan: pick rxbar chocolate.  Action: 1 128 124 136 121 158 111 255.\"", { "font-size": 13.5, fill: C.gold, "text-anchor": "middle" });
      var all = [pr, dc, loop, cot], lns = [a1, a2, a3, a4];
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < lns.length; i++) reveal(lns[i], clamp(e * 2.4 - i * 0.12, 0, 1));
          for (i = 0; i < all.length; i++) all[i].setAttribute("opacity", clamp(e * 2.4 - i * 0.14, 0, 1));
          for (i = 0; i < slots.length; i++) {
            var o = clamp(e * 3.2 - 0.9 - i * 0.1, 0, 1);
            slots[i].setAttribute("opacity", o); tt[i].setAttribute("opacity", o);
          }
        }
      };
    });

  /* ============ scene 5 — emergent capabilities ============ */
  step("On ~6,000 held-out trajectories of emergent skills — interpreting symbols, reasoning about logos or " +
       "nutrition, recognizing people — RT-2-PaLI-X-55B averages 60% success vs 17% for RT-1 and 11% for VC-1. " +
       "None of these skills appear in the robot demonstrations; they carry over from web pretraining.",
    "Emergent eval overall average: RT-2-PaLI-X-55B 60% vs RT-1 17% vs VC-1 11% (Table 5)",
    function (g) {
      var i;
      var rows = [
        { name: "RT-2-PaLI-X-55B", val: 60, col: C.teal, note: "symbol 82 · reasoning 53 · people 53" },
        { name: "RT-2-PaLM-E-12B", val: 40, col: C.purple, note: "symbol 36 · reasoning 43 · people 43" },
        { name: "RT-1", val: 17, col: C.slate, note: "trained only on robot data" },
        { name: "VC-1", val: 11, col: C.dim, note: "generalist baseline" }
      ];
      var x0 = 280, sc = 5.4, bars = [], vals = [], labs = [], notes = [];
      for (i = 0; i < rows.length; i++) {
        var y = 140 + i * 62;
        labs.push(TX(g, x0 - 14, y + 21, rows[i].name, { "font-size": 15, "font-weight": 700, fill: rows[i].col, "text-anchor": "end" }));
        bars.push(box(g, x0, y, 2, 30, rows[i].col, "none", 4));
        vals.push(TX(g, x0 + 10, y + 21, "", { "font-size": 16, "font-weight": 800, fill: C.ink }));
        notes.push(TX(g, 668, y + 21, rows[i].note, { "font-size": 13, fill: C.dim }));
      }
      TX(g, 40, 118, "Emergent-skill success, % (average over Table 5 categories)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* category chips */
      var chips = ["symbol understanding", "symbolic math", "logo recognition", "nutrition facts", "color & multi-lingual", "celebrity & person ID"];
      for (i = 0; i < chips.length; i++) {
        var cx = 60 + (i % 3) * 300, cy = 408 + Math.floor(i / 3) * 40;
        box(g, cx, cy, 260, 30, C.panel, C.line, 15);
        TX(g, cx + 130, cy + 20, chips[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 480, 500, "Skills that exist nowhere in the robot data", { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var o = clamp(e * 2.6 - i * 0.18, 0, 1);
            bars[i].setAttribute("width", 2 + rows[i].val * sc * o);
            vals[i].setAttribute("opacity", o);
            vals[i].textContent = Math.round(rows[i].val * o) + "%";
            vals[i].setAttribute("x", x0 + rows[i].val * sc * o + 12);
            labs[i].setAttribute("opacity", o); notes[i].setAttribute("opacity", clamp(o - 0.4, 0, 1));
          }
        }
      };
    });

  /* ============ scene 6 — headline results (Table 4) ============ */
  step("Headline result: on 280+ unseen tasks in ~6,000 held-out trajectories, RT-2 doubles RT-1 — 62% vs 32% " +
       "average success on unseen objects, backgrounds and environments, using the same robot data and the same " +
       "evaluator. Both RT-2 variants reach 62; the 55B also matches RT-1 on seen tasks (91 vs 92).",
    "Unseen-task average success (Table 4): RT-2 62% vs RT-1 32%, MOO 35%, R3M 12%, VC-1 10%",
    function (g) {
      var i;
      var rows = [
        { name: "RT-2-PaLI-X-55B", val: 62, col: C.teal, note: "seen 91" },
        { name: "RT-2-PaLM-E-12B", val: 62, col: C.purple, note: "seen 93" },
        { name: "MOO", val: 35, col: C.orange, note: "" },
        { name: "RT-1", val: 32, col: C.slate, note: "seen 92" },
        { name: "R3M", val: 12, col: C.dim, note: "seen 45" },
        { name: "VC-1", val: 10, col: C.dim, note: "seen 63" }
      ];
      var x0 = 300, sc = 6.2, bars = [], vals = [], labs = [], notes = [];
      for (i = 0; i < rows.length; i++) {
        var y = 132 + i * 52;
        labs.push(TX(g, x0 - 14, y + 20, rows[i].name, { "font-size": 15, "font-weight": 700, fill: rows[i].col, "text-anchor": "end" }));
        bars.push(box(g, x0, y, 2, 28, rows[i].col, "none", 4));
        vals.push(TX(g, x0 + 10, y + 20, "", { "font-size": 16, "font-weight": 800, fill: C.ink }));
        notes.push(TX(g, 764, y + 20, rows[i].note, { "font-size": 13, fill: C.dim }));
      }
      TX(g, 40, 114, "Unseen-task success rate, % — average over the three unseen splits (Table 4)", { "font-size": 16.5, "font-weight": 700, fill: C.ink });
      var big = TX(g, 480, 496, "≈ 2× RT-1 on unseen tasks — web knowledge, not more robot data", { "font-size": 19, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      big.setAttribute("opacity", 0);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var o = clamp(e * 2.4 - i * 0.12, 0, 1);
            bars[i].setAttribute("width", 2 + rows[i].val * sc * o);
            vals[i].setAttribute("opacity", o);
            vals[i].textContent = Math.round(rows[i].val * o) + "%";
            vals[i].setAttribute("x", x0 + rows[i].val * sc * o + 12);
            labs[i].setAttribute("opacity", o);
            notes[i].setAttribute("opacity", clamp(o - 0.4, 0, 1));
          }
          big.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
        }
      };
    });

  /* ================= mount ================= */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:10px 10px 6px;font-family:ui-sans-serif,system-ui,'Segoe UI',sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:8px;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 8 }, svg);
    TX(svg, 40, 54, "RT-2: robot actions are just more words", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Co-fine-tune a web vision-language model on robot demonstrations — the web knowledge transfers", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);

    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, svg);
      return { st: s, g: g, api: null };
    });

    /* controls */
    var ctl = document.createElement("div");
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:8px 6px 4px;flex-wrap:wrap;";
    root.appendChild(ctl);
    function btn(label, cls) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      b.style.cssText = "cursor:pointer;border:none;border-radius:8px;padding:6px 14px;font-size:14px;font-weight:700;color:#0e1217;background:" + cls + ";";
      ctl.appendChild(b);
      return b;
    }
    var prevB = btn("Prev", "#3b82f6"), playB = btn("Play", "#2dd4bf"), nextB = btn("Next", "#3b82f6");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1 1 100%;color:" + C.sub + ";font-size:13.5px;line-height:1.45;padding:2px 4px 6px;min-height:18px;";
    root.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-left:auto;";
    ctl.appendChild(indTx);

    var idx = 0, t = 0, playing = true, raf = 0, last = 0;

    function show(n) {
      idx = clamp(n, 0, scenes.length - 1);
      t = 0;
      scenes.forEach(function (sc, i) {
        sc.g.setAttribute("display", i === idx ? "inline" : "none");
        if (i === idx && !sc.api) sc.api = sc.st.build(sc.g);
        if (i === idx) { sc.api.update(1); }
      });
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "scene " + (idx + 1) + " / " + scenes.length;
    }

    /* ?step=N pauses on that scene (1-based, fully drawn) */
    var q = new URLSearchParams(location.search), qs = parseInt(q.get("step"), 10);
    if (qs >= 1 && qs <= scenes.length) { playing = false; show(qs - 1); t = 1; }
    else show(0);

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false; t = 1;
    }
    function syncPlay() { playB.textContent = playing ? "Pause" : "Play"; }
    syncPlay();

    prevB.addEventListener("click", function () { playing = false; syncPlay(); show(idx - 1); if (t === 0) t = 1; });
    nextB.addEventListener("click", function () { playing = false; syncPlay(); show(idx + 1); if (t === 0) t = 1; });
    playB.addEventListener("click", function () {
      playing = !playing;
      if (playing && t >= 1) t = 0;
      syncPlay();
    });

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) {
        if (idx < scenes.length - 1) show(idx + 1);
        else { playing = false; syncPlay(); t = 1; }
      }
      scenes[idx].api.update(clamp(t, 0, 1));
    }
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el._pwaDestroy = null;
      el.innerHTML = "";
    };
  }

  window.PaperAnim = { mount: mount };
})();