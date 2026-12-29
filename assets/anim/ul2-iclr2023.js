/* UL2 (arXiv 2205.05131) — animated explainer */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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
  function ramp(t, a, sp) { return ease((t - a) * (sp || 4)); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 30, title, { "font-size": 15, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function hbar(parent, x, y, w, label, value, max, color) {
    var grp = S("g", {}, parent);
    TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 18, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 18, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 14, value.toFixed(2), { "font-size": 14, "font-weight": 700, fill: color });
    return {
      g: grp,
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / max));
        vt.textContent = v.toFixed(2);
      }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- 1. three denoisers, one objective ---- */
  step("Each sequence is corrupted by one of three denoisers — R, S or X — and tagged with a mode token.",
       "R keeps T5-style understanding; X (extreme) and S (prefix) build generation.",
       function (g) {
         var toks = ["the", "cat", "sat", "on", "the", "mat", "and", "ran"];
         var modes = [
           { name: "R-denoiser", tag: "[R]", color: C.blue, mask: [2, 3],
             p1: "mean span 3 · 15% masked", p2: "T5's recipe → understanding" },
           { name: "X-denoiser", tag: "[X]", color: C.red, mask: [1, 4, 5, 7],
             p1: "spans ≤ 64 · up to 50% masked", p2: "extreme → infer, not copy" },
           { name: "S-denoiser", tag: "[S]", color: C.teal, mask: [6, 7],
             p1: "tail span ~L/4 · ~25% masked", p2: "prefix-LM → generation" }
         ];
         var cards = [];
         for (var m = 0; m < 3; m++) {
           var cx = 40 + m * 300, md = modes[m];
           var cg = S("g", { opacity: 0 }, g);
           card(cg, cx, 110, 280, 240, md.name + "  " + md.tag, md.color);
           var words = [], chips = [];
           for (var i = 0; i < 8; i++) {
             var tx = cx + 24 + i * 30;
             words.push(TX(cg, tx, 200, toks[i], { "font-size": 13, fill: C.ink }));
             if (md.mask.indexOf(i) >= 0) {
               var ch = S("g", { opacity: 0 }, cg);
               S("rect", { x: tx - 4, y: 186, width: 26, height: 20, rx: 4, fill: "rgba(255,255,255,0.06)", stroke: C.grey, "stroke-dasharray": "3 3" }, ch);
               TX(ch, tx + 9, 200, "<S" + (chips.length + 1) + ">", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
               chips.push(ch);
             }
           }
           TX(cg, cx + 24, 240, md.p1, { "font-size": 13, fill: C.sub });
           TX(cg, cx + 24, 264, md.p2, { "font-size": 13, fill: md.color });
           TX(cg, cx + 24, 300, "toy corruption of a toy sentence", { "font-size": 11, fill: C.dim });
           cards.push({ g: cg, words: words, chips: chips, mask: md.mask });
         }
         var loss = S("g", { opacity: 0 }, g);
         arrow(loss, 180, 350, 180, 388, C.blue);
         arrow(loss, 480, 350, 480, 388, C.red);
         arrow(loss, 780, 350, 780, 388, C.teal);
         S("rect", { x: 40, y: 392, width: 880, height: 56, rx: 12, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.5 }, loss);
         TX(loss, 480, 416, "One shared loss: predict the masked tokens, conditioned on the mode token", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
         TX(loss, 480, 438, "L(θ) = −Σ log p(xᵢ | x₍₋ᵢ₎, [mode])", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
         return {
           update: function (t) {
             for (var m = 0; m < 3; m++) {
               var c = cards[m], a = ramp(t, 0.04 + m * 0.1, 4);
               c.g.setAttribute("opacity", a);
               var mk = ramp(t, 0.3 + m * 0.1, 4);
               for (var i = 0; i < c.mask.length; i++) {
                 var idx = c.mask[i];
                 c.words[idx].setAttribute("opacity", 1 - mk);
                 c.chips[i].setAttribute("opacity", mk);
               }
             }
             loss.setAttribute("opacity", ramp(t, 0.62, 4));
           }
         };
       });

  /* ---- 2. mode switching ---- */
  step("The mode token is a dial, not a retrain: finetune or query with a different mode than pretraining.",
       "Train with [R], finetune on [R] tasks, or prompt with [S] — one 20B checkpoint, several paradigms.",
       function (g) {
         var left = S("g", { opacity: 0 }, g);
         card(left, 40, 120, 310, 210, "PRETRAINING · mixture-of-denoisers", C.sub);
         var rows = ["[R]  short spans, 15% masked", "[X]  extreme spans, up to 50%", "[S]  tail masked, prefix-LM"];
         for (var i = 0; i < 3; i++) TX(left, 60, 172 + i * 38, rows[i], { "font-size": 13, fill: C.ink });
         var mid = S("g", { opacity: 0 }, g);
         S("rect", { x: 385, y: 175, width: 190, height: 90, rx: 12, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 2 }, mid);
         TX(mid, 480, 212, "UL2 20B", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
         TX(mid, 480, 240, "one checkpoint", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
         var a1 = S("g", { opacity: 0 }, g);
         arrow(a1, 350, 195, 381, 205, C.dim);
         arrow(a1, 350, 220, 381, 220, C.dim);
         arrow(a1, 350, 245, 381, 235, C.dim);
         var a2 = S("g", { opacity: 0 }, g);
         arrow(a2, 579, 205, 606, 195, C.dim);
         arrow(a2, 579, 235, 606, 245, C.dim);
         var right = S("g", { opacity: 0 }, g);
         card(right, 610, 120, 310, 210, "USE TIME · mode can change", C.sub);
         TX(right, 630, 172, "Finetune:  [R] + SuperGLUE task", { "font-size": 13, fill: C.ink });
         TX(right, 630, 210, "Prompt:     [S] + open question", { "font-size": 13, fill: C.ink });
         TX(right, 630, 248, "Decoding:   [X] + few-shot demo", { "font-size": 13, fill: C.ink });
         TX(right, 630, 292, "no retraining between modes", { "font-size": 13, fill: C.dim });
         var bot = S("g", { opacity: 0 }, g);
         TX(bot, 480, 400, "Mode switching works across modes — the token carries the paradigm.", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
         TX(bot, 480, 432, "19.5B params · 32 enc + 32 dec layers · 1T C4 tokens · 2M steps · 512 TPUv4", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
         return {
           update: function (t) {
             left.setAttribute("opacity", ramp(t, 0.05, 4));
             a1.setAttribute("opacity", ramp(t, 0.2, 4));
             mid.setAttribute("opacity", ramp(t, 0.3, 4));
             a2.setAttribute("opacity", ramp(t, 0.45, 4));
             right.setAttribute("opacity", ramp(t, 0.55, 4));
             bot.setAttribute("opacity", ramp(t, 0.72, 4));
           }
         };
       });
  /* ---- 3. ablations ---- */
  step("Ablations: which mix of denoisers matters? S at half participation hurts; X alone fails.",
       "R+S+X mixed at equal share works best; dropping S trades SuperGLUE for one-shot generation.",
       function (g) {
         var rows = [
           { s: "R, S, X all at equal share", v: "works best", c: C.teal, ok: 1 },
           { s: "S-denoiser at 50% share", v: "hurts", c: C.red, ok: 0 },
           { s: "X-denoising alone (50% corrupt)", v: "fails", c: C.red, ok: 0 },
           { s: "No S-denoiser", v: "SuperGLUE up · 1-shot down", c: C.orange, ok: 2 }
         ];
         var grps = [];
         for (var i = 0; i < rows.length; i++) {
           var y = 130 + i * 78, r = rows[i];
           var grp = S("g", { opacity: 0 }, g);
           S("rect", { x: 60, y: y, width: 840, height: 58, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
           TX(grp, 84, y + 36, r.s, { "font-size": 16, fill: C.ink });
           var cw = r.ok === 2 ? 320 : 130;
           var chip = S("g", {}, grp);
           S("rect", { x: 880 - cw, y: y + 12, width: cw, height: 34, rx: 10, fill: r.c, opacity: 0.14 }, chip);
           S("rect", { x: 880 - cw, y: y + 12, width: cw, height: 34, rx: 10, fill: "none", stroke: r.c, "stroke-width": 1.5 }, chip);
           TX(chip, 880 - cw / 2, y + 35, r.v, { "font-size": 14, "font-weight": 700, fill: r.c, "text-anchor": "middle" });
           grps.push(grp);
         }
         var bot = S("g", { opacity: 0 }, g);
         TX(bot, 480, 462, "≈20% S-denoiser share preferred — a knob, not an on/off switch.", { "font-size": 17, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
         return {
           update: function (t) {
             for (var i = 0; i < grps.length; i++) {
               var a = ramp(t, 0.06 + i * 0.14, 4);
               grps[i].setAttribute("opacity", a);
               grps[i].setAttribute("transform", "translate(0," + (1 - a) * 14 + ")");
             }
             bot.setAttribute("opacity", ramp(t, 0.68, 4));
           }
         };
       });

  /* ---- 4. headline results ---- */
  step("Headline: one 20B UL2 beats GPT-3 175B zero-shot on SuperGLUE and ~3x T5-XXL on one-shot XSUM.",
       "Zero-shot SuperGLUE avg (Table 10) · one-shot XSUM Rouge-2 (Table 11) · zero-shot MMLU (Table 14).",
       function (g) {
         var bars = [];
         bars.push(hbar(g, 60, 160, 300, "UL2 20B · best checkpoint", 65.2, 80, C.teal));
         bars.push(hbar(g, 60, 215, 300, "UL2 20B · single checkpoint", 63.0, 80, C.teal));
         bars.push(hbar(g, 60, 270, 300, "GPT-3 175B", 61.2, 80, C.blue));
         TX(g, 60, 138, "Zero-shot SuperGLUE · avg over 8 tasks", { "font-size": 16, "font-weight": 700, fill: C.ink });
         var bars2 = [];
         bars2.push(hbar(g, 520, 160, 180, "UL2 20B", 8.6, 12, C.teal));
         bars2.push(hbar(g, 520, 215, 180, "T5-XXL + LM-adapt", 2.3, 12, C.grey));
         TX(g, 520, 138, "One-shot XSUM · Rouge-2", { "font-size": 16, "font-weight": 700, fill: C.ink });
         var bars3 = [];
         bars3.push(hbar(g, 520, 330, 180, "UL2 20B", 39.2, 45, C.teal));
         bars3.push(hbar(g, 520, 385, 180, "T5-XXL + LM-adapt", 27.5, 45, C.grey));
         TX(g, 520, 308, "Zero-shot MMLU · 57 tasks", { "font-size": 16, "font-weight": 700, fill: C.ink });
         var notes = [];
         notes.push(TX(g, 60, 312, "PaLM 540B still leads: 78.8", { "font-size": 13, fill: C.dim, opacity: 0 }));
         notes.push(TX(g, 520, 264, "≈3× LM-adapted T5-XXL", { "font-size": 13, fill: C.dim, opacity: 0 }));
         var head = TX(g, 480, 468, "CoT + self-consistency: +22.5% avg over standard prompting", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
         return {
           update: function (t) {
             for (var i = 0; i < bars.length; i++) bars[i].__set(ramp(t, 0.08 + i * 0.14, 4));
             for (var j = 0; j < bars2.length; j++) bars2[j].__set(ramp(t, 0.12 + j * 0.14, 4));
             for (var k = 0; k < bars3.length; k++) bars3[k].__set(ramp(t, 0.16 + k * 0.14, 4));
             for (var n = 0; n < notes.length; n++) notes[n].setAttribute("opacity", ramp(t, 0.3 + n * 0.12, 4));
             head.setAttribute("opacity", ramp(t, 0.55, 4));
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
    TX(svg, 40, 54, "UL2: three denoisers, one objective", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mixture-of-denoisers pretraining · mode tokens [R] / [S] / [X] · Google 2022, ICLR 2023", { "font-size": 16, fill: C.sub });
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