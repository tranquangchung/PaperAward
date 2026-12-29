/* VACE (ICCV 2025) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vace-iccv2025.js"></script>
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
  /* small frame strip: n cells, filled ones get `fill`, rest dark */
  function frameStrip(parent, x, y, n, cw, ch, gap, fill, stroke) {
    var out = [], i;
    for (i = 0; i < n; i++) {
      out.push(box(parent, x + i * (cw + gap), y, cw, ch, fill, stroke, 3));
    }
    return out;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the Video Condition Unit: V = [T ; F ; M] ============ */
  step("Every VACE task is one unit: V = [T ; F ; M]. Text tokens T, video frames F, and masks M. " +
       "Each task is just a different way of filling the same three slots (Eq. 1).",
    "Eq. 1:  V = [ T ; F ; M ]  — one Video Condition Unit for creation and editing",
    function (g) {
      var i;
      TX(g, 480, 128, "Video Condition Unit", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* outer bracket */
      var outer = box(g, 130, 150, 700, 190, C.panel, C.teal, 10);
      /* slot T */
      box(g, 160, 175, 180, 140, "#1a2430", C.blue);
      TX(g, 250, 205, "T", { "font-size": 26, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 250, 228, "text tokens", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var toks = [];
      for (i = 0; i < 4; i++) toks.push(box(g, 182 + i * 36, 248, 30, 22, "#22334a", C.blue, 4));
      TX(g, 250, 296, "\u201ca cat surfing\u2026\u201d", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      /* slot F */
      box(g, 370, 175, 220, 140, "#1a2430", C.orange);
      TX(g, 480, 205, "F", { "font-size": 26, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(g, 480, 228, "video frames", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var fcells = frameStrip(g, 392, 250, 5, 34, 44, 5, "#3a2c18", C.orange);
      /* slot M */
      box(g, 620, 175, 180, 140, "#1a2430", C.red);
      TX(g, 710, 205, "M", { "font-size": 26, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(g, 710, 228, "masks", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var mcells = frameStrip(g, 640, 250, 5, 26, 44, 5, "#1c1420", C.red);
      /* hatch the middle mask cell to suggest a region */
      S("rect", { x: 640 + 2 * 31, y: 258, width: 14, height: 28, rx: 2, fill: C.red, opacity: 0.85 }, g);
      /* slot separators */
      var sep1 = arrowLine(g, 355, 165, 355, 325, C.line, 2);
      var sep2 = arrowLine(g, 605, 165, 605, 325, C.line, 2);
      /* task chips */
      var chips = ["T2V", "R2V", "depth ctrl", "pose ctrl", "flow ctrl", "inpaint", "outpaint", "scribble", "edits + refs"];
      var cx = 148, cy = 385, chipEls = [];
      for (i = 0; i < chips.length; i++) {
        var wch = 26 + chips[i].length * 8.6;
        if (cx + wch > 920) { cx = 148; cy += 42; }
        var ch2 = box(g, cx, cy, wch, 30, "#16222c", C.slate, 15);
        TX(g, cx + wch / 2, cy + 20, chips[i], { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
        chipEls.push(ch2);
        cx += wch + 12;
      }
      TX(g, 480, 462, "same three slots, filled differently per task", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          reveal(sep1, clamp(e * 4 - 0.5, 0, 1));
          reveal(sep2, clamp(e * 4 - 1, 0, 1));
          for (i = 0; i < toks.length; i++) toks[i].setAttribute("opacity", clamp(e * 4 - 0.8 - i * 0.15, 0, 1));
          for (i = 0; i < fcells.length; i++) fcells[i].setAttribute("opacity", clamp(e * 4 - 1.4 - i * 0.12, 0, 1));
          for (i = 0; i < mcells.length; i++) mcells[i].setAttribute("opacity", clamp(e * 4 - 1.9 - i * 0.12, 0, 1));
          for (i = 0; i < chipEls.length; i++) chipEls[i].setAttribute("opacity", clamp(e * 3 - 2.2 - i * 0.08, 0, 1));
          outer.setAttribute("opacity", clamp(e * 6, 0, 1));
        }
      };
    });

  /* ============ scene 2 — filling the slots per task ============ */
  step("The same three slots cover the whole task menu. Text-to-video leaves F and M empty. " +
       "Reference-to-video prepends reference frames with zero masks. Control tasks put the source signal " +
       "in F with all-ones masks. Editing tasks put the video in F and the edited region in M.",
    "T2V · R2V · V2V control · inpaint · outpaint · scribble · random task composites",
    function (g) {
      var i, j;
      var rows = [
        { name: "Text \u2192 Video", col: C.blue,
          note: "F and M start empty \u2014 the model invents the video",
          fillT: 1, fillF: 0, fillM: 0, mPat: "none" },
        { name: "Reference \u2192 Video", col: C.purple,
          note: "reference frames ride in F (temporal axis), masked 0",
          fillT: 1, fillF: 0.4, fillM: 0, mPat: "zeros" },
        { name: "Video \u2192 Video control", col: C.orange,
          note: "source signal (depth / pose / flow) in F, M all ones",
          fillT: 1, fillF: 1, fillM: 1, mPat: "all" },
        { name: "Editing (inpaint / outpaint / scribble)", col: C.red,
          note: "video in F, edited region in M \u2014 the rest is context",
          fillT: 1, fillF: 1, fillM: 0.5, mPat: "region" }
      ];
      var y0 = 118, rh = 84, rowRanges = [];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = y0 + i * rh;
        var start = g.childNodes.length;
        TX(g, 48, y + 30, r.name, { "font-size": 15.5, "font-weight": 700, fill: r.col });
        TX(g, 48, y + 52, r.note, { "font-size": 12.5, fill: C.dim });
        /* mini VCU: T F M */
        var bx = 470;
        box(g, bx - 8, y + 2, 60, 60, "#1a2430", C.blue, 5);
        box(g, bx + 62, y + 2, 150, 60, "#1a2430", C.orange, 5);
        box(g, bx + 222, y + 2, 150, 60, "#1a2430", C.red, 5);
        TX(g, bx + 22, y + 38, "T", { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
        if (r.fillT > 0) {
          for (j = 0; j < 3; j++) box(g, bx + 6 + j * 12, y + 44, 9, 9, r.col, "none", 2).setAttribute("opacity", 0.9);
        }
        TX(g, bx + 137, y - 8, "F", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
        TX(g, bx + 297, y - 8, "M", { "font-size": 15, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
        /* F cells: 6 cells, first round(fillF*6) filled */
        var nf = Math.round(r.fillF * 6);
        for (j = 0; j < 6; j++) {
          var refCell = (i === 1 && j < 2); /* reference frames for R2V */
          box(g, bx + 70 + j * 23, y + 12, 19, 40,
            j < nf ? (refCell ? "#3b2a52" : "#3a2c18") : "#10151b",
            j < nf ? (refCell ? C.purple : C.orange) : C.line, 3);
        }
        if (i === 1) {
          TX(g, bx + 81, y + 66, "r\u2081 r\u2082", { "font-size": 11, fill: C.purple, "text-anchor": "middle" });
        }
        /* M cells: 6 cells per mPat */
        for (j = 0; j < 6; j++) {
          var on = r.mPat === "all" ? true
            : r.mPat === "region" ? (j >= 2 && j <= 3)
            : r.mPat === "zeros" ? (j < 2 ? true : false) : false;
          var fillc = r.mPat === "zeros" && j < 2 ? "#0f1620" : (on ? "#4a1e2c" : "#10151b");
          var strok = r.mPat === "zeros" && j < 2 ? C.dim : (on ? C.red : C.line);
          box(g, bx + 230 + j * 23, y + 12, 19, 40, fillc, strok, 3);
        }
        if (r.mPat === "zeros") TX(g, bx + 241, y + 66, "0", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        if (r.mPat === "region") TX(g, bx + 275, y + 66, "edit region", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
        if (r.mPat === "all") TX(g, bx + 297, y + 66, "all 1", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
        rowRanges.push([start, g.childNodes.length]);
      }
      return {
        update: function (t) {
          var e = ease(t);
          /* rows fade in with stagger */
          for (i = 0; i < rowRanges.length; i++) {
            var o = clamp(e * 3.4 - i * 0.55, 0, 1);
            var els = g.childNodes, a = rowRanges[i][0], b = rowRanges[i][1];
            for (j = a; j < b; j++) els[j].setAttribute("opacity", o);
          }
        }
      };
    });

  /* ============ scene 3 — concept decoupling ============ */
  step("Concept decoupling splits the condition into two streams before encoding: F_c = F × M is the " +
       "reactive part the task must create or change; F_k = F × (1 − M) is the inactive context that " +
       "must stay put. Keeping the streams apart stops unrelated concepts from bleeding into each other.",
    "F_c = F × M  (reactive)   ·   F_k = F × (1 − M)  (inactive)   ·   ablation: removing it worsens training loss (Fig. 5d)",
    function (g) {
      var i;
      /* input strips */
      TX(g, 60, 150, "F — condition frames", { "font-size": 15, "font-weight": 700, fill: C.orange });
      var fc = frameStrip(g, 60, 162, 6, 42, 52, 6, "#3a2c18", C.orange);
      S("rect", { x: 60 + 2 * 48, y: 172, width: 42, height: 32, rx: 3, fill: C.red, opacity: 0.8 }, g);
      TX(g, 60, 262, "M — masks", { "font-size": 15, "font-weight": 700, fill: C.red });
      var mc = frameStrip(g, 60, 274, 6, 42, 52, 6, "#10151b", C.line);
      S("rect", { x: 60 + 2 * 48, y: 284, width: 42, height: 32, rx: 3, fill: "#4a1e2c", stroke: C.red, "stroke-width": 1.5 }, g);
      /* multiplier */
      S("circle", { cx: 430, cy: 245, r: 26, fill: "#1a2430", stroke: C.slate, "stroke-width": 1.5 }, g);
      TX(g, 430, 253, "×", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var aF = arrowLine(g, 356, 190, 404, 232, C.orange);
      var aM = arrowLine(g, 356, 300, 404, 258, C.red);
      /* output streams */
      TX(g, 520, 150, "F_c — reactive: create / change", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var outc = frameStrip(g, 520, 162, 6, 42, 52, 6, "#10151b", C.line);
      var rc = [];
      for (i = 2; i <= 3; i++) rc.push(box(g, 520 + i * 48, 172, 42, 32, "#123529", C.teal, 3));
      TX(g, 520, 262, "F_k — inactive: keep as context", { "font-size": 15, "font-weight": 700, fill: C.blue });
      var outk = frameStrip(g, 520, 274, 6, 42, 52, 6, "#10151b", C.line);
      var rk = [];
      for (i = 0; i < 6; i++) if (i !== 2 && i !== 3) rk.push(box(g, 520 + i * 48, 284, 42, 32, "#16283c", C.blue, 3));
      var aC = arrowLine(g, 456, 232, 512, 190, C.teal);
      var aK = arrowLine(g, 456, 258, 512, 300, C.blue);
      /* equations */
      TX(g, 480, 400, "F_c = F × M      ·      F_k = F × (1 − M)",
        { "font-size": 21, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 432, "same frames, two roles — editing never touches the context stream",
        { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      var eq = g.childNodes[g.childNodes.length - 2];
      return {
        update: function (t) {
          var e = ease(t);
          reveal(aF, clamp(e * 3, 0, 1));
          reveal(aM, clamp(e * 3 - 0.4, 0, 1));
          reveal(aC, clamp(e * 3 - 1, 0, 1));
          reveal(aK, clamp(e * 3 - 1.4, 0, 1));
          for (i = 0; i < rc.length; i++) rc[i].setAttribute("opacity", clamp(e * 3 - 1.6 - i * 0.2, 0, 1));
          for (i = 0; i < rk.length; i++) rk[i].setAttribute("opacity", clamp(e * 3 - 1.8 - i * 0.12, 0, 1));
          eq.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
        }
      };
    });

  /* ============ scene 4 — frozen DiT + trainable context blocks ============ */
  step("Context streams go through the frozen video VAE — references ride along the temporal axis and " +
       "are stripped before decoding — then a context embedder channel-concats them into the frozen DiT " +
       "with zero-initialized weights. Fully fine-tuning touches every block; adapter tuning freezes the " +
       "DiT and trains only inserted Context Blocks (Res-Tuning), which converges faster.",
    "context blocks: 14 of 28 layers (LTX) · 8 of 40 (Wan)   ·   adapter tuning converges faster (Fig. 5a)",
    function (g) {
      var i;
      /* left pipeline */
      var stages = [
        { t: "context:  F_c ,  F_k ,  T ,  M", s: "decoupled streams", c: C.teal, y: 130 },
        { t: "frozen video VAE", s: "refs stripped before decode", c: C.slate, y: 210 },
        { t: "context latents", s: "", c: C.slate, y: 290 },
        { t: "context embedder", s: "channel concat · zero-init", c: C.purple, y: 370 }
      ];
      var pipes = [], i2;
      for (i = 0; i < stages.length; i++) {
        var st = stages[i];
        box(g, 50, st.y, 280, 56, C.panel, st.c);
        TX(g, 190, st.y + 25, st.t, { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (st.s) TX(g, 190, st.y + 44, st.s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        if (i < stages.length - 1) pipes.push(arrowLine(g, 190, st.y + 56, 190, st.y + 80, C.slate));
      }
      var aIn = arrowLine(g, 330, 398, 420, 300, C.purple);
      /* right: two training variants */
      TX(g, 620, 122, "where the gradients go", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var variants = [
        { x: 440, name: "(a) fully fine-tuning", sub: "everything tunable", tunable: "all" },
        { x: 690, name: "(b) context adapter tuning", sub: "Res-Tuning · DiT frozen", tunable: [2, 4] }
      ];
      var cols = [];
      for (i = 0; i < variants.length; i++) {
        var v = variants[i];
        TX(g, v.x + 80, 152, v.name, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, v.x + 80, 170, v.sub, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        var blk = [];
        for (i2 = 0; i2 < 6; i2++) {
          var tun = v.tunable;
          var hot = tun === "all" || tun.indexOf(i2) >= 0;
          var isCb = tun !== "all" && hot;
          var b = box(g, v.x, 184 + i2 * 42, 160, 32,
            hot ? "#3a2c18" : "#1a2430", hot ? C.orange : C.blue, 5);
          TX(g, v.x + 12, 205 + i2 * 42, isCb ? "Context Block" : "DiT block",
            { "font-size": 12, fill: hot ? C.orange : C.sub });
          S("circle", { cx: v.x + 146, cy: 200 + i2 * 42, r: 5, fill: hot ? C.orange : C.blue }, g);
          blk.push(b);
        }
        cols.push(blk);
      }
      /* legend + note */
      S("circle", { cx: 396, cy: 464, r: 6, fill: C.blue }, g);
      TX(g, 410, 469, "frozen", { "font-size": 14, fill: C.sub });
      S("circle", { cx: 490, cy: 464, r: 6, fill: C.orange }, g);
      TX(g, 504, 469, "trainable", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < pipes.length; i++) reveal(pipes[i], clamp(e * 3 - 0.4 - i * 0.3, 0, 1));
          reveal(aIn, clamp(e * 3 - 1.4, 0, 1));
          for (i = 0; i < cols[0].length; i++) cols[0][i].setAttribute("opacity", clamp(e * 3 - 1.6 - i * 0.1, 0, 1));
          for (i = 0; i < cols[1].length; i++) cols[1][i].setAttribute("opacity", clamp(e * 3 - 2.2 - i * 0.1, 0, 1));
        }
      };
    });

  /* ============ scene 5 — data engine ============ */
  step("Raw videos become training triplets through an automatic pipeline: RAM tags seed Grounding DINO, " +
       "SAM2 cuts instance masks, quality filters drop the weak samples. Depth, pose, flow and scribble " +
       "signals are pre-extracted; gray and layout render on the fly. Random masks plus random task " +
       "composites make every sample a different VCU configuration.",
    "phased training · 200k steps, AdamW · 16×A100 (LTX-Video) / 128×A100 (Wan)",
    function (g) {
      var i;
      var chain = [
        { t: "raw videos", s: "", x: 40, w: 120, c: C.slate },
        { t: "RAM tags", s: "open-vocabulary tagging", x: 200, w: 170, c: C.teal },
        { t: "Grounding DINO", s: "prompted detection", x: 410, w: 180, c: C.teal },
        { t: "SAM2", s: "instance masks", x: 630, w: 130, c: C.teal }
      ];
      var arrows = [];
      for (i = 0; i < chain.length; i++) {
        var b = chain[i];
        box(g, b.x, 130, b.w, 56, C.panel, b.c);
        TX(g, b.x + b.w / 2, 153, b.t, { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (b.s) TX(g, b.x + b.w / 2, 172, b.s, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        if (i < chain.length - 1) arrows.push(arrowLine(g, b.x + b.w + 4, 158, chain[i + 1].x - 4, 158, C.slate));
      }
      var aDrop = arrowLine(g, 695, 190, 620, 300, C.slate);
      /* second input row */
      box(g, 40, 250, 300, 56, C.panel, C.blue);
      TX(g, 190, 273, "pre-extracted controls", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 190, 292, "depth · pose · flow · scribble", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      box(g, 370, 250, 210, 56, C.panel, C.blue);
      TX(g, 475, 273, "on-the-fly renders", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 475, 292, "gray · layout", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var aC1 = arrowLine(g, 240, 310, 330, 356, C.blue);
      var aC2 = arrowLine(g, 475, 310, 450, 356, C.blue);
      /* synthesis */
      box(g, 130, 360, 620, 58, "#221c10", C.gold);
      TX(g, 440, 384, "random instance masks + random task composites", { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 440, 404, "every sample fills one VCU — T · F · M — so one model sees all tasks", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var aS = arrowLine(g, 440, 422, 440, 452, C.gold);
      TX(g, 440, 474, "one trained model covers generation, editing, reference-to-video, and their compositions",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < arrows.length; i++) reveal(arrows[i], clamp(e * 4 - 0.3 - i * 0.4, 0, 1));
          reveal(aDrop, clamp(e * 4 - 1.6, 0, 1));
          reveal(aC1, clamp(e * 4 - 1.9, 0, 1));
          reveal(aC2, clamp(e * 4 - 2.1, 0, 1));
          reveal(aS, clamp(e * 4 - 2.6, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("VBench normalized average, best prior model per task first, VACE second. VACE wins on all six " +
       "creation and editing tasks. Reference-to-video is the exception: on the authors' own 240-video " +
       "benchmark the commercial systems still lead, and the paper says so.",
    "VBench normAvg (%) · baseline = strongest prior task-specific model · R2V: 240-video VACE-Benchmark",
    function (g) {
      var i;
      var rows = [
        { task: "image-to-video", base: ["CogVideoX-I2V", 73.66, C.slate], v: 74.38 },
        { task: "inpainting", base: ["ProPainter", 70.15, C.slate], v: 72.05 },
        { task: "outpainting", base: ["M3DDM", 73.16, C.slate], v: 74.25 },
        { task: "depth control", base: ["Control-A-Video", 72.35, C.slate], v: 74.99 },
        { task: "pose control", base: ["ControlVideo", 72.45, C.slate], v: 76.13 },
        { task: "flow control", base: ["FLATTEN", 74.42, C.slate], v: 75.90 },
        { task: "reference-to-video", base: ["Keling 1.6 (commercial)", 78.81, C.purple], v: 76.76 }
      ];
      var x0 = 200, sc = 19;
      var bars = [], labels = [];
      TX(g, 480, 104, "VBench normAvg — best baseline per task first, VACE second",
        { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 122 + i * 46;
        TX(g, 186, y + 16, r.task, { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "end" });
        var wb = (r.base[1] - 60) * sc, wv = (r.v - 60) * sc;
        bars.push(box(g, x0, y, wb, 13, r.base[2], r.base[2], 3));
        bars.push(box(g, x0, y + 17, wv, 13, C.teal, C.teal, 3));
        labels.push(TX(g, x0 + wb + 8, y + 11, r.base[0] + "  " + r.base[1].toFixed(2), { "font-size": 12, fill: C.sub }));
        labels.push(TX(g, x0 + wv + 8, y + 28, "VACE  " + r.v.toFixed(2), { "font-size": 12, "font-weight": 700, fill: C.teal }));
      }
      /* legend + honest-gap note */
      S("rect", { x: 200, y: 452, width: 14, height: 10, rx: 2, fill: C.slate }, g);
      TX(g, 220, 461, "best baseline", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 330, y: 452, width: 14, height: 10, rx: 2, fill: C.teal }, g);
      TX(g, 350, 461, "VACE", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 410, y: 452, width: 14, height: 10, rx: 2, fill: C.purple }, g);
      TX(g, 430, 461, "commercial model", { "font-size": 12.5, fill: C.sub });
      TX(g, 480, 484, "on reference-to-video the paper concedes \"a certain gap\" to closed models — VACE lands near Vidu 2.0 (76.47)",
        { "font-size": 12.5, fill: C.orange, "text-anchor": "middle" });
      var tgt = [];
      for (i = 0; i < bars.length; i++) tgt.push(parseFloat(bars[i].getAttribute("width")));
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var row = i >> 1, o = clamp(e * 3.2 - row * 0.28, 0, 1);
            bars[i].setAttribute("width", tgt[i] * o);
            labels[i].setAttribute("opacity", clamp(o * 1.6 - 0.6, 0, 1));
          }
        }
      };
    });
  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "VACE: one video model for every condition", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Text, frames, and masks packed into one Video Condition Unit — generation, editing, and reference-to-video.",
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