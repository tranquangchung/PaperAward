// Large Scale Distributed Deep Networks (DistBelief) - Dean et al., NIPS 2012
// assets/anim/distbelief-nips2012.js
// engine: edm-neurips2022.js (PaperAnim scene contract)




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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


// ---- scene helpers (local) ----
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function chip(g, x, y, w, h, label, col) {
  S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "#161e27", stroke: col || C.line, "stroke-width": 1.5 }, g);
  TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
}

// ---- S1: a model too big for one machine ----
step("A 1.7B-parameter net does not fit on one machine, so DistBelief partitions the model graph across up to 144 of them.",
  "Scene 1 - the framework: partition the model, not just the data", function (svg) {
    var g = S("g", {}, svg);
    panel(g, 70, 118, 220, 268);
    TX(g, 180, 146, "one machine", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    var bigR = S("rect", { x: 130, y: 370, width: 100, height: 0, rx: 4, fill: C.red }, g);
    var bigT = TX(g, 180, 300, "1.7B params", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var bigN = TX(g, 180, 322, "will not fit", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var chips = [];
    for (var i = 0; i < 12; i++) {
      var cx = 350 + (i % 4) * 140, cy = 122 + Math.floor(i / 4) * 88;
      var gc = S("g", { opacity: 0 }, g);
      S("rect", { x: cx, y: cy, width: 120, height: 66, rx: 6, fill: "#161e27", stroke: C.line, "stroke-width": 1.5 }, gc);
      TX(gc, cx + 60, cy + 22, i === 11 ? "... x 144" : "machine " + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var cols = [C.teal, C.blue, C.purple];
      for (var j = 0; j < 3; j++) {
        dot(gc, cx + 34 + j * 26, cy + 44, 5, cols[j]);
        if (j < 2) arrow(gc, cx + 41 + j * 26, cy + 44, cx + 53 + j * 26, cy + 44, C.dim);
      }
      chips.push(gc);
    }
    var note = TX(g, 350, 415, "nodes assigned to partitions; edges crossing a boundary ship state", { "font-size": 13, fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var eb = ease(clamp(t * 2.2, 0, 1));
        bigR.setAttribute("height", (200 * eb).toFixed(1));
        bigR.setAttribute("y", (370 - 200 * eb).toFixed(1));
        bigT.setAttribute("opacity", eb > 0.85 ? 1 : 0);
        bigN.setAttribute("opacity", eb > 0.85 ? 1 : 0);
        for (var i = 0; i < chips.length; i++)
          chips[i].setAttribute("opacity", clamp(t * 2.4 - 0.25 - i * 0.055, 0, 1).toFixed(2));
        note.setAttribute("opacity", t > 0.8 ? 1 : 0);
      }
    };
  });

// ---- S2: Downpour SGD async fetch/push ----
step("Replicas fetch w, compute mini-batch gradients and push them to a 10-shard parameter server - fully asynchronously.",
  "Scene 2 - Downpour SGD: one fetch, one push, nobody waits", function (svg) {
    var g = S("g", {}, svg);
    for (var r = 0; r < 3; r++) {
      var ry = 128 + r * 86;
      panel(g, 80, ry, 215, 64, C.blue);
      TX(g, 187, ry + 26, "replica " + (r + 1), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 187, ry + 47, "mini-batch  ->  grad Dw", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    panel(g, 560, 118, 330, 282);
    TX(g, 725, 142, "parameter server - 10 shards", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    for (var s = 0; s < 10; s++) {
      var sy = 156 + s * 24;
      S("rect", { x: 585, y: sy, width: 280, height: 18, rx: 3, fill: s % 2 ? "#1b2836" : "#22303d" }, g);
      TX(g, 725, sy + 13, "shard " + (s + 1) + "  (1/10 of w)", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    arrow(g, 556, 205, 306, 172, C.blue);
    TX(g, 430, 172, "fetch w", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
    arrow(g, 306, 252, 556, 288, C.teal);
    TX(g, 430, 292, "push Dw", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    var dFetch = dot(g, 500, 200, 5, C.blue);
    var dPush = dot(g, 350, 260, 5, C.teal);
    var note = TX(g, 80, 388, "async threads overlap fetch, compute and push", { "font-size": 13, fill: C.dim });
    return {
      update: function (t) {
        var f = (t * 2) % 1, p = (t * 2 + 0.5) % 1;
        dFetch.setAttribute("cx", (556 + (306 - 556) * f).toFixed(1));
        dFetch.setAttribute("cy", (205 + (172 - 205) * f).toFixed(1));
        dPush.setAttribute("cx", (306 + (556 - 306) * p).toFixed(1));
        dPush.setAttribute("cy", (252 + (288 - 252) * p).toFixed(1));
        note.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1).toFixed(2));
      }
    };
  });
// ---- S3: stale gradients + Adagrad fix ----
step("Async replicas push gradients computed from old weights; Adagrad's shrinking per-parameter rates keep 200 of them stable.",
  "Scene 3 - staleness, and the optimizer that tames it", function (svg) {
    var g = S("g", {}, svg);
    panel(g, 70, 118, 380, 278);
    TX(g, 260, 144, "stale updates on the server", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var vers = [];
    for (var v = 0; v < 6; v++) {
      var vy = 162 + v * 36, cur = v === 5;
      var rc = S("rect", { x: 105, y: vy, width: 64, height: 26, rx: 4, fill: cur ? "#123c33" : "#1b2836", stroke: cur ? C.teal : C.line, "stroke-width": 1.5 }, g);
      TX(g, 137, vy + 18, "v" + (v + 1), { "font-size": 12, fill: cur ? C.teal : C.sub, "text-anchor": "middle" });
      vers.push(rc);
    }
    var staleG = S("g", { opacity: 0 }, g);
    arrow(staleG, 175, 200, 175, 320, C.red, "6 4");
    var staleT = TX(g, 200, 262, "replica 2 pushes a Dw", { "font-size": 13, fill: C.red });
    var staleT2 = TX(g, 200, 282, "computed back at v3", { "font-size": 13, fill: C.red });
    var staleT3 = TX(g, 200, 316, "server is already at v6", { "font-size": 13, fill: C.dim });
    panel(g, 490, 118, 400, 278);
    TX(g, 690, 144, "Adagrad: eta_i,K = gamma / sqrt(sum Dw^2)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var AX = 540, AY = 350, AW = 300, AH = 160;
    arrow(g, AX, AY, AX, AY - AH - 10, C.dim);
    arrow(g, AX, AY, AX + AW + 14, AY, C.dim);
    TX(g, AX + AW / 2, AY + 26, "step K", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(g, AX - 14, AY - AH / 2, "rate", { "font-size": 12, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 " + (AX - 14) + " " + (AY - AH / 2) + ")" });
    var bigG = [], smallG = [];
    for (var k = 1; k <= 20; k++) {
      bigG.push([AX + (k - 1) / 19 * AW, AY - AH / Math.sqrt(k)]);
      smallG.push([AX + (k - 1) / 19 * AW, AY - AH * 0.32 / Math.sqrt(k) - AH * 0.12]);
    }
    var pl1 = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
    var pl2 = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
    TX(g, AX + AW - 6, AY - AH + 8, "big gradients", { "font-size": 12, fill: C.red, "text-anchor": "end" });
    TX(g, AX + AW - 6, AY - AH * 0.44, "small gradients", { "font-size": 12, fill: C.blue, "text-anchor": "end" });
    var note = TX(g, 490, 415, "gamma ~10x the best fixed rate; warmstart: 1 replica for ~10h first", { "font-size": 13, fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var ev = ease(clamp(t * 2, 0, 1));
        for (var i = 0; i < vers.length; i++) vers[i].setAttribute("opacity", clamp(ev * 6 - i, 0, 1).toFixed(2));
        staleG.setAttribute("opacity", clamp(t * 2 - 0.4, 0, 1).toFixed(2));
        staleT.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1).toFixed(2));
        staleT2.setAttribute("opacity", clamp(t * 2 - 0.7, 0, 1).toFixed(2));
        staleT3.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1).toFixed(2));
        var ep = ease(clamp(t * 1.6 - 0.2, 0, 1)), n = Math.max(2, Math.round(ep * 20));
        pl1.setAttribute("points", bigG.slice(0, n).map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
        pl2.setAttribute("points", smallG.slice(0, n).map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "));
        note.setAttribute("opacity", t > 0.8 ? 1 : 0);
      }
    };
  });

// ---- S4: Sandblaster ----
step("Sandblaster L-BFGS keeps parameters on the shards: a coordinator only issues small commands, MapReduce-style.",
  "Scene 4 - the synchronous alternative: send commands, not data", function (svg) {
    var g = S("g", {}, svg);
    chip(g, 380, 112, 200, 52, "coordinator", C.purple);
    var cmds = ["dot_product", "scale", "add"];
    TX(g, 615, 142, "small commands: " + cmds.join(" / "), { "font-size": 13, fill: C.purple });
    TX(g, 615, 162, "parameters never leave the shards", { "font-size": 13, fill: C.dim });
    var wg = [], sg = [];
    for (var w = 0; w < 4; w++) {
      var wx = 85 + w * 205;
      var gw = S("g", {}, g);
      chip(gw, wx, 246, 160, 50, "worker " + (w + 1), C.line);
      arrow(gw, wx + 80, 246, 470 + (w - 1.5) * 30, 168, C.dim);
      wg.push(gw);
      var gs = S("g", {}, g);
      chip(gs, wx, 336, 160, 44, "shard slice", C.line);
      arrow(gs, wx + 80, 296, wx + 80, 336, C.dim);
      sg.push(gs);
    }
    var d1 = dot(g, 480, 170, 5, C.purple);
    var d2 = dot(g, 480, 170, 5, C.purple);
    var d3 = dot(g, 480, 170, 5, C.purple);
    var note = TX(g, 85, 412, "work portions << 1/N; backup tasks rerun stragglers, like MapReduce", { "font-size": 13, fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var f1 = (t * 2) % 1, f2 = (t * 2 + 0.33) % 1, f3 = (t * 2 + 0.66) % 1;
        var tg = [[165, 246], [480, 246], [775, 246]];
        var from = [470 - 45, 480, 470 + 45];
        d1.setAttribute("cx", (from[0] + (tg[0][0] - from[0]) * f1).toFixed(1));
        d1.setAttribute("cy", (168 + (tg[0][1] - 168) * f1).toFixed(1));
        d2.setAttribute("cx", (from[1] + (tg[1][0] - from[1]) * f2).toFixed(1));
        d2.setAttribute("cy", (168 + (tg[1][1] - 168) * f2).toFixed(1));
        d3.setAttribute("cx", (from[2] + (tg[2][0] - from[2]) * f3).toFixed(1));
        d3.setAttribute("cy", (168 + (tg[2][1] - 168) * f3).toFixed(1));
        note.setAttribute("opacity", t > 0.7 ? 1 : 0);
      }
    };
  });

// ---- S5: scaling curves (Figure 3) ----
step("Speedup grows with machines, and much faster for bigger models: 2.2x at 8 machines for the 42M speech net, >12x at 81 for the 1.7B image net.",
  "Scene 5 - model-parallel scaling (Figure 3)", function (svg) {
    var g = S("g", {}, svg);
    var OX = 130, OY = 388, W = 750, H = 250;
    function xp(m) { return OX + Math.log(m) / Math.log(144) * W; }
    function yp(v) { return OY - v / 14 * H; }
    arrow(g, OX, OY, OX + W + 20, OY, C.dim);
    arrow(g, OX, OY, OX, OY - H - 14, C.dim);
    TX(g, OX + W / 2, OY + 30, "machines per model instance (log scale)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, OX - 46, OY - H / 2, "speedup (x)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 " + (OX - 46) + " " + (OY - H / 2) + ")" });
    var ticks = [1, 2, 4, 8, 16, 32, 64, 144];
    for (var i = 0; i < ticks.length; i++) {
      TX(g, xp(ticks[i]), OY + 18, "" + ticks[i], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    }
    for (var v = 0; v <= 12; v += 3) TX(g, OX - 8, yp(v) + 4, "" + v, { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    var speech = [[1, 1], [2, 1.5], [4, 1.95], [8, 2.2], [16, 2.15], [32, 2.1], [64, 2.05], [144, 2.0]];
    var image = [[1, 1], [2, 1.75], [4, 3.2], [8, 5.4], [16, 7.8], [32, 10.0], [64, 11.4], [81, 12.2], [144, 13.4]];
    function pts(cur) { return cur.map(function (p) { return xp(p[0]).toFixed(1) + "," + yp(p[1]).toFixed(1); }); }
    var sp = pts(speech), im = pts(image);
    var plS = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
    var plI = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    var mS = dot(g, xp(8), yp(2.2), 5, C.blue);
    var mI = dot(g, xp(81), yp(12.2), 5, C.teal);
    var lS = TX(g, xp(8) + 12, yp(2.2) - 10, "speech 42M: 2.2x @ 8", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
    var lI = TX(g, xp(81) - 10, yp(12.2) - 12, "image 1.7B: >12x @ 81", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 });
    var hint = TX(g, OX + 16, OY - H + 4, "curve shapes schematic; markers are the paper's reported points", { "font-size": 11, fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.5, 0, 1)), n = Math.max(2, Math.round(e * speech.length));
        plS.setAttribute("points", sp.slice(0, n).join(" "));
        plI.setAttribute("points", im.slice(0, Math.max(2, Math.round(e * image.length))).join(" "));
        mS.setAttribute("opacity", e > 0.45 ? 1 : 0);
        mI.setAttribute("opacity", e > 0.8 ? 1 : 0);
        lS.setAttribute("opacity", e > 0.5 ? 1 : 0);
        lI.setAttribute("opacity", e > 0.85 ? 1 : 0);
        hint.setAttribute("opacity", t > 0.2 ? 1 : 0);
      }
    };
  });

// ---- S6: headline results ----
step("With enough CPUs, Downpour + Adagrad trains fastest of all methods and makes the 1.7B ImageNet net possible: >15% accuracy on 21k classes.",
  "Scene 6 - headline results", function (svg) {
    var g = S("g", {}, svg);
    var lines = [
      [150, "optimizer race (speech model), all from the same ~10h warmstart:"],
      [196, "single-replica SGD  ->  Downpour x20  ->  Downpour + Adagrad x200"],
      [240, "winner: fastest curve overall - and ahead of a high-performance GPU"],
      [284, "Sandblaster L-BFGS x2000 also trains substantially faster than the GPU"],
      [330, "and at fixed 16% test accuracy, Downpour + Adagrad is the best trade-off (Figure 5)"]];
    var ts = [];
    for (var i = 0; i < lines.length; i++)
      ts.push(TX(g, 90, lines[i][0], lines[i][1], { "font-size": i === 2 ? 15 : 14, "font-weight": i === 2 ? 800 : 400, fill: i === 2 ? C.teal : C.sub, opacity: 0 }));
    var ctr = makeCounters(g, [
      { x: 190, label: "speech 42M, 8 machines", c: C.blue },
      { x: 480, label: "image 1.7B, 81 machines", c: C.teal },
      { x: 770, label: "ImageNet 21k accuracy", c: C.orange }]);
    var targets = [2.2, 12, 15];
    return {
      update: function (t) {
        for (var i = 0; i < ts.length; i++) ts[i].setAttribute("opacity", clamp(t * 2.2 - i * 0.14, 0, 1).toFixed(2));
        var e = ease(clamp(t * 1.5 - 0.2, 0, 1));
        var v0 = String(parseFloat((targets[0] * e).toFixed(2))) + "x";
        var v1 = e < 1 ? String(Math.round(targets[1] * e)) + "x" : ">12x";
        var v2 = e < 1 ? String(Math.round(targets[2] * e)) + "%" : ">15%";
        ctr.set([v0, v1, v2]);
      }
    };
  });


  /* ============ mount ============ */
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
    TX(svg, 40, 54, "DISTBELIEF: TRAINING DEEP NETS ON CLUSTERS", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Async Downpour SGD on a sharded parameter server + Adagrad (NIPS 2012, Dean et al.)", { fill: C.sub, "font-size": 16 });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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