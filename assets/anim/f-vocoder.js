/* Vocoder: mel spectrogram to audio — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention-asr.js.
 * Usage: <script src="assets/anim/f-vocoder.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* reveal helper: element starts appearing at e = s, fully on by s + 0.25 */
  function ap(e, s) { return clamp((e - s) * 4, 0, 1); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  /* arrow: line + triangular head; set(ox,oy,px,py) moves the tip to (px,py) */
  function makeArrow(parent, color, width) {
    var line = S("line", { stroke: color, "stroke-width": width, "stroke-linecap": "round" }, parent);
    var head = S("polygon", { fill: color }, parent);
    return {
      el: line,
      set: function (ox, oy, px, py) {
        line.setAttribute("x1", ox); line.setAttribute("y1", oy);
        line.setAttribute("x2", px); line.setAttribute("y2", py);
        var dx = px - ox, dy = py - oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        var bx = px - 13 * ux, by = py - 13 * uy;
        var nx = -uy, ny = ux;
        head.setAttribute("points",
          px + "," + py + " " + (bx + 5.5 * nx) + "," + (by + 5.5 * ny) + " " +
          (bx - 5.5 * nx) + "," + (by - 5.5 * ny));
      }
    };
  }

  /* ============ scene 1 — one score, three ways home ============ */
  step("A vocoder has three classic routes from mel score to waveform: iterate phase, or generate samples with a neural net.",
    "one score in; phase is the only question",
    function (g) {
      var note = TX(g, 480, 122, "toy: one mel score, three ways to get a waveform back", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var melG = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 210, width: 170, height: 70, rx: 10, fill: C.blue, opacity: 0.13, stroke: C.blue, "stroke-width": 1.5 }, melG);
      TX(melG, 145, 242, "mel spectrogram", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(melG, 145, 264, "T frames × M bands", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var routes = [
        { y: 140, name: "Griffin-Lim", sub: "iterate phase", col: C.grey },
        { y: 225, name: "WaveNet", sub: "dilated convs", col: C.purple },
        { y: 310, name: "HiFi-GAN", sub: "upsample + GAN", col: C.teal }
      ];
      var rGs = [], i;
      for (i = 0; i < 3; i++) {
        var r = routes[i];
        var rg = S("g", { opacity: 0 }, g);
        S("rect", { x: 380, y: r.y, width: 200, height: 60, rx: 10, fill: r.col, opacity: 0.13, stroke: r.col, "stroke-width": 1.5 }, rg);
        TX(rg, 480, r.y + 27, r.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(rg, 480, r.y + 48, r.sub, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        rGs.push(rg);
      }
      var wavG = S("g", { opacity: 0 }, g);
      S("rect", { x: 730, y: 210, width: 170, height: 70, rx: 10, fill: C.orange, opacity: 0.13, stroke: C.orange, "stroke-width": 1.5 }, wavG);
      TX(wavG, 815, 242, "waveform", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(wavG, 815, 264, "16 kHz samples", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var inA = S("g", { opacity: 0 }, g);
      makeArrow(inA, C.sub, 2).set(232, 240, 374, 172);
      makeArrow(inA, C.sub, 2).set(232, 245, 374, 255);
      makeArrow(inA, C.sub, 2).set(232, 250, 374, 338);
      var outA = S("g", { opacity: 0 }, g);
      makeArrow(outA, C.sub, 2).set(586, 172, 724, 240);
      makeArrow(outA, C.sub, 2).set(586, 255, 724, 245);
      makeArrow(outA, C.sub, 2).set(586, 338, 724, 250);
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "samples per second" },
        { x: 480, c: C.purple, label: "synthesis routes" },
        { x: 780, c: C.teal, label: "mel bands (toy)" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          melG.setAttribute("opacity", ap(e, 0.08));
          for (i = 0; i < 3; i++) rGs[i].setAttribute("opacity", ap(e, 0.18 + i * 0.1));
          wavG.setAttribute("opacity", ap(e, 0.5));
          inA.setAttribute("opacity", ap(e, 0.6));
          outA.setAttribute("opacity", ap(e, 0.72));
          ctr.set(["16k", "3", "80"]);
        }
      };
    });

  /* ============ scene 2 — Griffin-Lim convergence ============ */
  step("Griffin-Lim: replace magnitudes, resynthesize, repeat — spectral error falls 0.530 to 0.061 in 200 passes.",
    "magnitudes fixed; phase invented, 200 passes",
    function (g) {
      var note = TX(g, 480, 122, "toy: 64-sample two-tone signal; magnitudes fixed, phase invented each pass", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var axes = S("g", { opacity: 0 }, g);
      S("line", { x1: 140, y1: 150, x2: 140, y2: 360, stroke: C.line, "stroke-width": 1.5 }, axes);
      S("line", { x1: 140, y1: 360, x2: 840, y2: 360, stroke: C.line, "stroke-width": 1.5 }, axes);
      var yticks = [[360, "0"], [290, "0.2"], [220, "0.4"], [150, "0.6"]];
      for (var i = 0; i < 4; i++) {
        TX(axes, 130, yticks[i][0] + 4, yticks[i][1], { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      TX(axes, 148, 142, "spectral error", { "font-size": 13, fill: C.dim });
      var xticks = [[140, "0"], [225, "25"], [310, "50"], [480, "100"], [820, "200"]];
      for (i = 0; i < 5; i++) {
        TX(axes, xticks[i][0], 382, xticks[i][1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(axes, 490, 404, "iterations", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var pts = [[140, 175], [225, 329], [310, 331], [480, 333], [820, 339]];
      var line = S("g", { opacity: 0 }, g);
      S("polyline", { points: "140,175 225,329 310,331 480,333 820,339", fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-linejoin": "round" }, line);
      var dotGs = [], cols = [C.red, C.teal, C.teal, C.teal, C.orange];
      for (i = 0; i < 5; i++) {
        var dg = S("g", { opacity: 0 }, g);
        S("circle", { cx: pts[i][0], cy: pts[i][1], r: 5.5, fill: cols[i] }, dg);
        dotGs.push(dg);
      }
      var ctr = makeCounters(g, [
        { x: 200, c: C.red, label: "error at iter 0" },
        { x: 480, c: C.orange, label: "error at iter 200" },
        { x: 780, c: C.teal, label: "reduction factor" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          axes.setAttribute("opacity", ap(e, 0.08));
          for (i = 0; i < 5; i++) dotGs[i].setAttribute("opacity", ap(e, 0.15 + i * 0.12));
          line.setAttribute("opacity", ap(e, 0.45));
          ctr.set(["0.530", "0.061", "8.7x"]);
        }
      };
    });

  /* ============ scene 3 — WaveNet dilated receptive field ============ */
  step("WaveNet: dilations 1, 2, 4 let a width-2 kernel reach 8 samples back — the receptive field RF = 1 + (k-1)(1+2+4).",
    "dilated jumps stack reach: k=2 still sees 8 back",
    function (g) {
      var note = TX(g, 480, 122, "toy: kernel k=2, dilations [1, 2, 4]; each output sees 8 samples back", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var dots = [], i;
      for (i = 0; i < 12; i++) {
        var x = 100 + i * 69;
        var inRF = i >= 4;
        var isT = i === 11;
        var dg = S("g", { opacity: 0 }, g);
        S("circle", {
          cx: x, cy: 260, r: 16,
          fill: isT ? C.orange : (inRF ? C.teal : "none"),
          "fill-opacity": (inRF || isT) ? 0.16 : 0,
          stroke: isT ? C.orange : (inRF ? C.teal : C.grey),
          "stroke-width": isT ? 2.5 : 1.5
        }, dg);
        dots.push(dg);
      }
      var labs = S("g", { opacity: 0 }, g);
      TX(labs, 376, 300, "t-7", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(labs, 859, 300, "t", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var arcs = [
        { d: "M 859 244 Q 824.5 174 790 244", col: C.blue, lab: "d=1", lx: 824, ly: 201 },
        { d: "M 859 244 Q 790 114 721 244", col: C.purple, lab: "d=2", lx: 790, ly: 171 },
        { d: "M 859 244 Q 721 54 583 244", col: C.orange, lab: "d=4", lx: 721, ly: 141 }
      ];
      var arcGs = [];
      for (i = 0; i < 3; i++) {
        var ag = S("g", { opacity: 0 }, g);
        S("path", { d: arcs[i].d, fill: "none", stroke: arcs[i].col, "stroke-width": 2.5 }, ag);
        TX(ag, arcs[i].lx, arcs[i].ly, arcs[i].lab, { "font-size": 13, fill: arcs[i].col, "text-anchor": "middle", "font-weight": 700 });
        arcGs.push(ag);
      }
      var formula = TX(g, 480, 340, "RF = 1 + (k-1)×(1+2+4) = 8 samples", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "kernel width k" },
        { x: 480, c: C.purple, label: "dilated layers" },
        { x: 780, c: C.orange, label: "largest dilation" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 12; i++) dots[i].setAttribute("opacity", ap(e, 0.08 + i * 0.035));
          labs.setAttribute("opacity", ap(e, 0.52));
          for (i = 0; i < 3; i++) arcGs[i].setAttribute("opacity", ap(e, 0.56 + i * 0.07));
          formula.setAttribute("opacity", ap(e, 0.78));
          ctr.set(["2", "3", "4"]);
        }
      };
    });

  /* ============ scene 4 — HiFi-GAN multi-period reshape ============ */
  step("HiFi-GAN's MPD cuts the wave into rows of P=3; each row is one period, columns align phase for the convolutions.",
    "rows align phase so the discriminator can hear pitch",
    function (g) {
      var note = TX(g, 480, 122, "toy: period P=3; the wave is cut into rows of 3, columns align phase", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var vals = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
      var phaseCols = [C.blue, C.teal, C.purple];
      var stripGs = [], i;
      for (i = 0; i < 6; i++) {
        var col = phaseCols[i % 3];
        var sg = S("g", { opacity: 0 }, g);
        S("rect", { x: 80 + i * 52, y: 200, width: 52, height: 44, rx: 5, fill: col, "fill-opacity": 0.18, stroke: col, "stroke-width": 1.5 }, sg);
        TX(sg, 80 + i * 52 + 26, 228, vals[i].toFixed(1), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        stripGs.push(sg);
      }
      TX(g, 236, 272, "wave x", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var arrowG = S("g", { opacity: 0 }, g);
      makeArrow(arrowG, C.sub, 2.5).set(410, 222, 468, 222);
      TX(arrowG, 439, 206, "reshape", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var grid = [[0.1, 0.2, 0.3], [0.4, 0.5, 0.6]];
      var gridGs = [];
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 3; c++) {
          var gc = phaseCols[c];
          var gg = S("g", { opacity: 0 }, g);
          S("rect", { x: 490 + c * 92, y: 170 + r * 52, width: 88, height: 52, rx: 5, fill: gc, "fill-opacity": 0.18, stroke: gc, "stroke-width": 1.5 }, gg);
          TX(gg, 490 + c * 92 + 44, 170 + r * 52 + 32, grid[r][c].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
          gridGs.push(gg);
        }
      }
      var glabs = S("g", { opacity: 0 }, g);
      var phs = ["p=0", "p=1", "p=2"];
      for (i = 0; i < 3; i++) TX(glabs, 534 + i * 92, 160, phs[i], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(glabs, 774, 200, "row 0", { "font-size": 12.5, fill: C.dim, "text-anchor": "start" });
      TX(glabs, 774, 252, "row 1", { "font-size": 12.5, fill: C.dim, "text-anchor": "start" });
      var bot = TX(g, 626, 300, "each row = one period; convs judge it", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "period P" },
        { x: 480, c: C.teal, label: "rows in grid" },
        { x: 780, c: C.purple, label: "toy samples" }
      ]);
      return {
        update: function (e) {
          note.setAttribute("opacity", ap(e, 0.04));
          for (i = 0; i < 6; i++) stripGs[i].setAttribute("opacity", ap(e, 0.08 + i * 0.05));
          arrowG.setAttribute("opacity", ap(e, 0.44));
          for (i = 0; i < 6; i++) gridGs[i].setAttribute("opacity", ap(e, 0.5 + i * 0.05));
          glabs.setAttribute("opacity", ap(e, 0.82));
          bot.setAttribute("opacity", ap(e, 0.86));
          ctr.set(["3", "2", "6"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Vocoder: score back to sound", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Toy: GL error 0.530 to 0.061; WaveNet RF = 8 samples; HiFi-GAN rows of period 3.", { "font-size": 17, fill: C.sub });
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