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
    var a = { x: x, y: y };
    for (var k in attrs) a[k] = attrs[k];
    a.fill = (attrs && attrs.fill) || "#eef3f8";
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function ramp(t, a, sp) { return ease((t - a) * sp); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };
  function mkArrow(g, x0, y0, x1, y1, col) {
    return S("line", {
      x1: x0, y1: y0, x2: x1, y2: y1, stroke: col,
      "stroke-width": 2.5,
      "marker-end": col === C.orange ? "url(#tfArrowO)" : "url(#tfArrow)"
    }, g);
  }
  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  function title(g, str, sub) {
    TX(g, 40, 54, str, { "font-size": 27, "font-weight": 800 });
    if (sub) TX(g, 40, 84, sub, { "font-size": 17, fill: C.sub });
  }
  function frameBox(g, x, y, w, h, col, label) {
    S("rect", {
      x: x, y: y, width: w, height: h, rx: 8, fill: "#141a21",
      stroke: col, "stroke-width": 2
    }, g);
    if (label) TX(g, x + w / 2, y + h / 2 + 5, label, {
      "font-size": 13, "text-anchor": "middle", fill: C.sub
    });
    return g.lastChild;
  }

  // ---------- Scene 1: why teacher forcing collapses ----------
  step(
    "Teacher forcing trains only on clean history — at inference the model meets its own errors for the first time, and they compound.",
    "Train: history = ground truth · Test: history = own outputs, errors grow frame by frame",
    function (g) {
      title(g, "Why teacher forcing collapses",
        "Autoregressive video diffusion · 15-second videos");
      // training row
      TX(g, 40, 130, "TRAINING", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var i;
      for (i = 0; i < 5; i++) {
        frameBox(g, 40 + i * 110, 145, 90, 56, C.teal, "clean");
        if (i < 4) mkArrow(g, 130 + i * 110, 173, 148 + i * 110, 173, C.teal);
      }
      TX(g, 610, 178, "always ground-truth frames", { "font-size": 15, fill: C.sub });
      // inference row: frames drift red over time
      TX(g, 40, 255, "INFERENCE", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var testFrames = [];
      for (i = 0; i < 5; i++) {
        var fb = frameBox(g, 40 + i * 110, 270, 90, 56, C.line, "frame " + (i + 1));
        testFrames.push(fb);
        if (i < 4) mkArrow(g, 130 + i * 110, 298, 148 + i * 110, 298, C.dim);
      }
      // error bars growing under each frame
      var bars = [];
      for (i = 0; i < 5; i++) {
        bars.push(S("rect", {
          x: 40 + i * 110 + 8, y: 336, width: 74 * (0.15 + 0.85 * (i / 4)),
          height: 10, rx: 4, fill: i === 0 ? C.teal : C.red
        }, g));
      }
      TX(g, 40, 372, "error vs. ground truth", { "font-size": 14, fill: C.sub });
      // collapse panel
      var col = S("rect", {
        x: 640, y: 250, width: 280, height: 142, rx: 10,
        fill: "#1a1216", stroke: C.red, "stroke-width": 2, opacity: 0
      }, g);
      var colTx = TX(g, 780, 300, "long video →", {
        "font-size": 16, "text-anchor": "middle", fill: C.ink, opacity: 0
      });
      var colTx2 = TX(g, 780, 330, "collapse", {
        "font-size": 24, "font-weight": 800, "text-anchor": "middle",
        fill: C.red, opacity: 0
      });
      var colTx3 = TX(g, 780, 366, "drift · flicker · artifacts", {
        "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0
      });
      return {
        update: function (t) {
          var r1 = ramp(t, 0.12, 4);
          testFrames.forEach(function (fb, j) {
            var e = ramp(r1, 0.2 + j * 0.14, 5);
            var rr = Math.round(lerp(39, 244, e));
            var gg = Math.round(lerp(49, 88, e));
            var bb = Math.round(lerp(61, 122, e));
            fb.setAttribute("stroke", j === 0 ? C.teal
              : "rgb(" + rr + "," + gg + "," + bb + ")");
          });
          bars.forEach(function (b, j) {
            b.setAttribute("opacity", ramp(r1, 0.2 + j * 0.14, 5));
          });
          var rc = ramp(t, 0.62, 3.5);
          col.setAttribute("opacity", rc);
          colTx.setAttribute("opacity", rc);
          colTx2.setAttribute("opacity", rc);
          colTx3.setAttribute("opacity", rc);
        }
      };
    }
  );

  // ---------- Scene 2: self-resampling ----------
  step(
    "Resampling Forcing: corrupt clean frames to a sampled timestep, finish denoising with the online weights (stop-grad) — imperfect history that mimics inference errors.",
    "t_s sampled per frame · shift s = 0.6 balances error accumulation vs. content drift",
    function (g) {
      title(g, "Self-resampling: corrupt, then complete",
        "Simulate inference errors during training");
      // stage labels
      var stages = ["clean frame", "corrupt to t_s", "online completion", "imperfect history"];
      var stageCols = [C.teal, C.orange, C.blue, C.red];
      var stageTx = [];
      var i;
      for (i = 0; i < 4; i++) {
        stageTx.push(TX(g, 130 + i * 230, 140, stages[i], {
          "font-size": 15, "font-weight": 700, "text-anchor": "middle",
          fill: stageCols[i]
        }));
      }
      // noise dots (corruption) group
      var noise = S("g", { opacity: 0 }, g);
      var dots = [];
      var seed = 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      for (i = 0; i < 26; i++) {
        dots.push(S("circle", {
          cx: 300 + rnd() * 130, cy: 165 + rnd() * 110, r: 1.6 + rnd() * 1.6,
          fill: C.dim
        }, noise));
      }
      // four panels, each a video strip of 3 mini-frames
      var panelCols = [C.teal, C.orange, C.blue, C.red];
      var panels = [];
      var j, k;
      for (j = 0; j < 4; j++) {
        var pg = S("g", {}, g);
        for (k = 0; k < 3; k++) {
          var col = panelCols[j];
          if (j === 3) col = (k === 0 ? C.teal : (k === 1 ? C.orange : C.red));
          frameBox(pg, 60 + j * 230 + k * 46, 160, 40, 115, col, null);
          // simple content: horizon line
          S("line", {
            x1: 60 + j * 230 + k * 46 + 5, y1: 225 + (j === 3 ? k * 6 : 0),
            x2: 60 + j * 230 + k * 46 + 35, y2: 225,
            stroke: C.sub, "stroke-width": 2, opacity: 0.8
          }, pg);
        }
        panels.push(pg);
      }
      // arrows between panels
      var arrs = [];
      for (j = 0; j < 3; j++) arrs.push(mkArrow(g, 205 + j * 230, 218, 232 + j * 230, 218, C.sub));
      // stop-grad note
      var sg = TX(g, 560, 320, "stop-grad: no shortcut that undoes its own corruption", {
        "font-size": 14, fill: C.violet
      });
      // equation note
      var eq = TX(g, 40, 400, "x̃ = x_t(s) + ∫ v_θ(x_t, x̃_history) dt   from t_s to 0, one Euler step", {
        "font-size": 15, fill: C.sub
      });
      var eq2 = TX(g, 40, 430, "errors ≈ inference errors: high-frequency noise + inter-frame drift", {
        "font-size": 15, fill: C.sub
      });
      return {
        update: function (t) {
          for (var q = 0; q < 4; q++) {
            var rp = ramp(t, 0.1 + q * 0.18, 4);
            panels[q].setAttribute("opacity", rp);
            stageTx[q].setAttribute("opacity", rp);
          }
          noise.setAttribute("opacity", ramp(t, 0.22, 4) * (1 - ramp(t, 0.5, 3)));
          for (var a = 0; a < 3; a++) {
            arrs[a].setAttribute("opacity", ramp(t, 0.24 + a * 0.18, 4));
          }
          sg.setAttribute("opacity", ramp(t, 0.6, 4));
          eq.setAttribute("opacity", ramp(t, 0.72, 4));
          eq2.setAttribute("opacity", ramp(t, 0.82, 4));
        }
      };
    }
  );

  // ---------- Scene 3: parallel frame-level training ----------
  step(
    "Every frame trains at once: each gets its own noise level and a frame-level diffusion loss under a sparse causal mask — no sequential rollout needed.",
    "Same information flow as inference · KV-cache friendly · one forward pass covers all timesteps",
    function (g) {
      title(g, "Parallel frame-level training",
        "Frame-level flow-matching loss over all frames simultaneously");
      // frame grid: 8 frames, each with noise level
      var i;
      var boxes = [];
      var noiseAmt = [0.2, 0.55, 0.85, 0.35, 0.7, 0.45, 0.9, 0.3];
      for (i = 0; i < 8; i++) {
        var b = S("rect", {
          x: 50 + i * 108, y: 150, width: 88, height: 60, rx: 8,
          fill: "#141a21", stroke: C.teal, "stroke-width": 2
        }, g);
        boxes.push(b);
        TX(g, 50 + i * 108 + 44, 232, "t" + (i + 1) + " = " + noiseAmt[i].toFixed(2).replace("0.", "."), {
          "font-size": 12, "text-anchor": "middle", fill: C.sub
        });
        // noise speckles proportional to level
        var ng = S("g", { opacity: noiseAmt[i] * 0.9 }, g);
        var sd = 13 + i;
        function rr2() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
        for (var q = 0; q < 14; q++) {
          S("circle", {
            cx: 55 + i * 108 + rr2() * 78, cy: 155 + rr2() * 50, r: 1.3, fill: C.dim
          }, ng);
        }
        // loss arrow down
        mkArrow(g, 50 + i * 108 + 44, 250, 50 + i * 108 + 44, 292, C.violet);
      }
      TX(g, 50, 318, "loss = ‖ (ε − x) − v_θ(x_t, resampled history) ‖²  per frame", {
        "font-size": 15, fill: C.violet
      });
      // causal mask grid (bottom right, fades in late)
      var mg = S("g", { opacity: 0 }, g);
      TX(mg, 700, 332, "sparse causal mask", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(mg, 700, 351, "frame attends to its clean history only", { "font-size": 12, fill: C.sub });
      for (var r = 0; r < 8; r++) {
        for (var c = 0; c < 8; c++) {
          var allowed = c <= r;
          S("rect", {
            x: 700 + c * 16, y: 362 + r * 16, width: 14, height: 14, rx: 2,
            fill: allowed ? C.blue : "#1a2028",
            opacity: allowed ? 0.85 : 1
          }, mg);
        }
      }
      // resampled history arrow from scene 2 link
      var hist = TX(g, 50, 380, "history for the loss = resampled (imperfect) frames from self-resampling", {
        "font-size": 15, fill: C.sub
      });
      return {
        update: function (t) {
          for (var q = 0; q < boxes.length; q++) {
            boxes[q].setAttribute("opacity", ramp(t, 0.08 + q * 0.06, 5));
          }
          mg.setAttribute("opacity", ramp(t, 0.55, 3));
          hist.setAttribute("opacity", ramp(t, 0.75, 4));
        }
      };
    }
  );

  // ---------- Scene 4: top-k history routing ----------
  step(
    "History routing: score all history frames by similarity, attend only the top-5 of 20 — 75% sparsity at dense quality, with no extra parameters.",
    "Emergent pattern: newest frames + attention sink at the start — a sliding window plus sink hybrid",
    function (g) {
      title(g, "Top-k history routing",
        "O(L) → O(k) attention · k = 5 of 20 frames (75% sparsity)");
      // 20 history cells; top-5 highlighted
      var chosen = [0, 1, 8, 13, 19];
      var cells = [];
      var i;
      for (i = 0; i < 20; i++) {
        var isSel = chosen.indexOf(i) >= 0;
        cells.push({
          rect: S("rect", {
            x: 40 + i * 45, y: 160, width: 38, height: 52, rx: 6,
            fill: isSel ? "#123328" : "#141a21",
            stroke: isSel ? C.teal : C.line, "stroke-width": 2,
            opacity: isSel ? 0 : 1
          }, g),
          sel: isSel
        });
        TX(g, 40 + i * 45 + 19, 232, "" + (i + 1), {
          "font-size": 11, "text-anchor": "middle", fill: C.dim
        });
      }
      TX(g, 40, 140, "20 history frames (similarity of each to the query)", {
        "font-size": 14, fill: C.sub
      });
      // query above, arrows to chosen
      var q = TX(g, 260, 118, "query token", {
        "font-size": 13, "text-anchor": "middle", fill: C.blue
      });
      var arrows = [];
      chosen.forEach(function (ci) {
        arrows.push(mkArrow(g, 260, 128, 40 + ci * 45 + 19, 156, C.blue));
      });
      // pattern labels
      var sink = TX(g, 62, 268, "attention sink (earliest frames)", {
        "font-size": 13, fill: C.orange
      });
      var win = TX(g, 700, 268, "sliding window (newest frames)", {
        "font-size": 13, fill: C.orange
      });
      // stats panel
      var stats = S("g", { opacity: 0 }, g);
      TX(g, 40, 330, "k = 1  → 95% sparsity, minor quality drop", {
        "font-size": 15, fill: C.sub
      }, );
      var st2 = TX(g, 40, 360, "k = 5  → 75% sparsity, dense quality (90.18 vs 91.20)", {
        "font-size": 15, fill: C.sub
      });
      var st3 = TX(g, 40, 390, "sliding window of size 1 alone is worse → sink frames carry global context", {
        "font-size": 15, fill: C.sub
      });
      var st4 = TX(g, 40, 420, "two-branch attention fused by log-sum-exp (MoBA, varlen flash-attn)", {
        "font-size": 15, fill: C.sub
      });
      return {
        update: function (t) {
          var r0 = ramp(t, 0.1, 3);
          q.setAttribute("opacity", r0);
          cells.forEach(function (c, j) {
            if (c.sel) {
              var e = ramp(t, 0.3 + j * 0.04, 5);
              c.rect.setAttribute("opacity", e);
            }
          });
          arrows.forEach(function (a, j) {
            a.setAttribute("opacity", ramp(t, 0.35 + j * 0.06, 5));
          });
          sink.setAttribute("opacity", ramp(t, 0.55, 4));
          win.setAttribute("opacity", ramp(t, 0.6, 4));
          stats.setAttribute("opacity", ramp(t, 0.68, 3.5));
          st3.setAttribute("opacity", ramp(t, 0.78, 4));
          st4.setAttribute("opacity", ramp(t, 0.86, 4));
        }
      };
    }
  );

  // ---------- Scene 5: headline results ----------
  step(
    "Headline: teacher-free 1.3B beats 14B-distilled students on temporal quality in every 5s segment of 15-second videos.",
    "VBench Temporal Quality · Ours trained end-to-end, no teacher, no distillation stage",
    function (g) {
      title(g, "VBench temporal quality on 15s videos",
        "Higher is better · segments 0–5s / 5–10s / 10–15s");
      var segs = ["0–5s", "5–10s", "10–15s"];
      var ours = [91.20, 90.44, 89.74];
      var sf = [90.03, 84.27, 84.26];
      var cx = [220, 480, 740];
      var baseY = 400, maxH = 210, lo = 78, hi = 93;
      function yOf(v) { return baseY - maxH * (v - lo) / (hi - lo); }
      // axis
      S("line", { x1: 80, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 2 }, g);
      var i;
      for (i = 0; i < 3; i++) {
        TX(g, cx[i], 435, segs[i], { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      }
      var barsO = [], barsS = [], labsO = [], labsS = [];
      for (i = 0; i < 3; i++) {
        var hO = baseY - yOf(ours[i]);
        var hS = baseY - yOf(sf[i]);
        barsO.push(S("rect", {
          x: cx[i] - 62, y: baseY, width: 52, height: 0, rx: 6, fill: C.teal
        }, g));
        barsS.push(S("rect", {
          x: cx[i] + 10, y: baseY, width: 52, height: 0, rx: 6, fill: C.dim
        }, g));
        labsO.push(TX(g, cx[i] - 36, yOf(ours[i]) - 8, ours[i].toFixed(2), {
          "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0
        }));
        labsS.push(TX(g, cx[i] + 36, yOf(sf[i]) - 8, sf[i].toFixed(2), {
          "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0
        }));
      }
      // legend
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 465, width: 14, height: 14, rx: 3, fill: C.teal }, lg);
      TX(g, 322, 477, "Ours 1.3B — teacher-free", { "font-size": 14, fill: C.ink }, lg);
      S("rect", { x: 540, y: 465, width: 14, height: 14, rx: 3, fill: C.dim }, lg);
      TX(g, 562, 477, "Self Forcing 1.3B (14B teacher)", { "font-size": 14, fill: C.sub }, lg);
      var note = TX(g, 40, 130, "Self Forcing degrades with distance; ours stays flat — errors trained out.", {
        "font-size": 16, fill: C.ink
      });
      return {
        update: function (t) {
          for (var j = 0; j < 3; j++) {
            var eO = ramp(t, 0.15 + j * 0.14, 4);
            var eS = ramp(t, 0.25 + j * 0.14, 4);
            var hO = baseY - yOf(ours[j]);
            var hS = baseY - yOf(sf[j]);
            barsO[j].setAttribute("height", hO * eO);
            barsO[j].setAttribute("y", baseY - hO * eO);
            barsS[j].setAttribute("height", hS * eS);
            barsS[j].setAttribute("y", baseY - hS * eS);
            labsO[j].setAttribute("opacity", eO);
            labsS[j].setAttribute("opacity", eS);
          }
          lg.setAttribute("opacity", ramp(t, 0.62, 3.5));
          note.setAttribute("opacity", ramp(t, 0.7, 3.5));
        }
      };
    }
  );

  // ---------- mount ----------
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;display:flex;flex-direction:column;gap:8px;";
    var svg = S("svg", {
      viewBox: "0 0 960 540", style: "width:100%;height:auto;background:" + C.bg +
        ";border-radius:12px;"
    }, wrap);
    var defs = S("defs", {}, svg);
    function mkMarker(id, col) {
      var m = S("marker", {
        viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6.5,
        markerHeight: 6.5, orient: "auto-start-reverse"
      }, defs);
      S("path", { d: "M0,0 L10,5 L0,10 z", fill: col }, m);
      m.id = id;
    }
    mkMarker("tfArrow", C.sub);
    mkMarker("tfArrowO", C.orange);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1.5 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var groups = STEPS.map(function (st) {
      var gg = S("g", { display: "none" }, svg);
      var upd = st.build(gg);
      gg.__upd = function (tt) { upd.update(tt); };
      return gg;
    });
    var idx = 0, t = 0, playing = true, raf = 0, holdUntil = 0, lastTs = 0;
    var m = location.search.match(/[?&]step=(\d+)/);
    var mStep = m ? clamp(parseInt(m[1], 10), 0, STEPS.length - 1) : -1;
    var reduce = false;
    try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    catch (e) { }
    if (mStep >= 0 || reduce) { t = 1; playing = false; } else { t = 0; playing = true; }
    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;gap:8px;align-items:center;font:14px sans-serif;";
    var btnPlay = document.createElement("button");
    btnPlay.textContent = playing ? "Pause" : "Play";
    var btnPrev = document.createElement("button");
    btnPrev.textContent = "Prev";
    var btnNext = document.createElement("button");
    btnNext.textContent = "Next";
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:#9aa8b6;";
    var indTx = document.createElement("span");
    indTx.style.cssText = "color:#66737f;white-space:nowrap;";
    [btnPlay, btnPrev, btnNext, capTx, indTx].forEach(function (b) { ctrl.appendChild(b); });
    wrap.appendChild(ctrl);
    el.appendChild(wrap);
    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      groups.forEach(function (gg, j) {
        gg.setAttribute("display", j === idx ? "inline" : "none");
      });
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "Scene " + (idx + 1) + " / " + STEPS.length;
      groups[idx].__upd(1);
    }
    function frame(ts) {
      var dt = lastTs ? ts - lastTs : 16;
      lastTs = ts;
      if (!playing) return;
      if (t < 1) {
        t = Math.min(1, t + dt / DUR);
        groups[idx].__upd(t);
      } else if (ts >= holdUntil) {
        holdUntil = ts + HOLD;
        show((idx + 1) % STEPS.length);
        t = 0;
        groups[idx].__upd(0);
      }
      raf = requestAnimationFrame(frame);
    }
    btnPlay.addEventListener("click", function () {
      playing = !playing;
      btnPlay.textContent = playing ? "Pause" : "Play";
      lastTs = 0;
      if (playing && t >= 1) { t = 0; groups[idx].__upd(0); }
      if (playing) raf = requestAnimationFrame(frame);
    });
    btnPrev.addEventListener("click", function () { show(idx - 1); });
    btnNext.addEventListener("click", function () { show(idx + 1); });
    show(mStep >= 0 ? mStep : 0);
    if (playing) { t = 0; raf = requestAnimationFrame(frame); }
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }
  window.PaperAnim = { mount: mount };
})();