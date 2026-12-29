(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 14, "font-family": "ui-sans-serif, system-ui, sans-serif" }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function BOX(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function ARR(g, x1, y1, x2, y2, col) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    var p1 = [x2 - ah * Math.cos(ang - 0.4), y2 - ah * Math.sin(ang - 0.4)];
    var p2 = [x2 - ah * Math.cos(ang + 0.4), y2 - ah * Math.sin(ang + 0.4)];
    S("polygon", { points: x2 + "," + y2 + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1], fill: col || C.dim }, grp);
    return grp;
  }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  var DUR = 2600, HOLD = 500;

  // ---- Step 1: the family of four sizes ----
  step("One family, four sizes: Ultra, Pro, and on-device Nano", "Gemini tech report — the family: Nano-1 (1.8B) and Nano-2 (3.25B) are distilled for phones; Ultra and Pro serve the cloud.", function (g) {
    var fams = [
      { n: "Ultra", d: "largest — most capable", h: 200, c: C.teal },
      { n: "Pro", d: "scalable, workhorse", h: 150, c: C.blue },
      { n: "Nano-1", d: "1.8B — on-device", h: 70, c: C.orange },
      { n: "Nano-2", d: "3.25B — distilled, 4-bit", h: 100, c: C.red }
    ];
    var bw = 120, gap = 70, x0 = 110, base = 420;
    var bars = [], labs = [], descs = [];
    fams.forEach(function (f, i) {
      var x = x0 + i * (bw + gap);
      var b = S("rect", { x: x, y: base, width: bw, height: 0, rx: 8, fill: f.c, opacity: 0.9 }, g);
      bars.push({ el: b, f: f, x: x });
      labs.push(TX(g, x + bw / 2, base + 30, f.n, { fill: C.ink, "font-size": 18, "font-weight": 700, "text-anchor": "middle", opacity: 0 }));
      descs.push(TX(g, x + bw / 2, base + 54, f.d, { fill: C.dim, "font-size": 12, "text-anchor": "middle", opacity: 0 }));
    });
    TX(g, 480, 100, "Same training recipe, four deployment sizes", { fill: C.ink, "font-size": 20, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var head = g.lastChild;
    return {
      update: function (t) {
        var te = ease(t);
        head.setAttribute("opacity", clamp(t * 3, 0, 1));
        bars.forEach(function (b, i) {
          var tt = clamp((te - i * 0.12) / 0.5, 0, 1);
          b.el.setAttribute("height", b.f.h * tt);
          b.el.setAttribute("y", base - b.f.h * tt);
          labs[i].setAttribute("opacity", tt);
          descs[i].setAttribute("opacity", tt);
        });
      }
    };
  });

  // ---- Step 2: interleaved multimodal tokenization (Figure 2) ----
  step("Every modality becomes tokens in one stream", "Figure 2 idea: text, image, audio and video tokens are interleaved, fed to one Transformer, then decoded back to image and text.", function (g) {
    var toks = [
      { c: C.ink, s: "txt" }, { c: C.blue, s: "img" }, { c: C.teal, s: "txt" },
      { c: C.orange, s: "aud" }, { c: C.ink, s: "txt" }, { c: C.red, s: "vid" }, { c: C.ink, s: "txt" }
    ];
    var tw = 54, th = 30, tx0 = 100, ty = 140;
    var boxes = toks.map(function (tk, i) {
      var r = BOX(g, tx0 + i * (tw + 8), ty, tw, th, tk.c);
      r.setAttribute("opacity", 0);
      var l = TX(g, tx0 + i * (tw + 8) + tw / 2, ty + 20, tk.s, { fill: tk.c, "font-size": 12, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
      return { r: r, l: l, i: i };
    });
    var tr = BOX(g, 380, 240, 200, 70, C.teal);
    tr.setAttribute("opacity", 0);
    TX(g, 480, 282, "Transformer", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var trl = g.lastChild;
    var ar1 = ARR(g, 480, 185, 480, 235, C.dim);
    ar1.setAttribute("opacity", 0);
    var dec1 = BOX(g, 250, 370, 180, 56, C.blue), dec2 = BOX(g, 530, 370, 180, 56, C.red);
    dec1.setAttribute("opacity", 0); dec2.setAttribute("opacity", 0);
    TX(g, 340, 404, "Image decoder", { fill: C.blue, "font-size": 14, "text-anchor": "middle", opacity: 0 });
    var dl1 = g.lastChild;
    TX(g, 620, 404, "Text decoder", { fill: C.red, "font-size": 14, "text-anchor": "middle", opacity: 0 });
    var dl = [dl1, g.lastChild];
    var ar2 = ARR(g, 430, 312, 355, 366, C.dim), ar3 = ARR(g, 530, 312, 610, 366, C.dim);
    ar2.setAttribute("opacity", 0); ar3.setAttribute("opacity", 0);
    return {
      update: function (t) {
        var te = ease(t);
        boxes.forEach(function (b) {
          var tt = clamp((te - b.i * 0.07) / 0.35, 0, 1);
          b.r.setAttribute("opacity", tt);
          b.l.setAttribute("opacity", tt);
        });
        var t1 = clamp((te - 0.55) / 0.25, 0, 1);
        tr.setAttribute("opacity", t1); trl.setAttribute("opacity", t1); ar1.setAttribute("opacity", t1);
        var t2 = clamp((te - 0.78) / 0.22, 0, 1);
        dec1.setAttribute("opacity", t2); dec2.setAttribute("opacity", t2);
        dl[0].setAttribute("opacity", t2); dl[1].setAttribute("opacity", t2);
        ar2.setAttribute("opacity", t2); ar3.setAttribute("opacity", t2);
      }
    };
  });

  // ---- Step 3: headline MMLU bars ----
  step("MMLU 90.04%: above human expert, ahead of prior SOTA", "Ultra on MMLU with CoT + Maj@32: 90.04%, vs human expert 89.8% and prior SOTA 86.4%. Bars proportional to reported accuracy.", function (g) {
    var rows = [
      { n: "Gemini Ultra (CoT, Maj@32)", v: 90.04, c: C.teal },
      { n: "Human expert", v: 89.8, c: C.ink },
      { n: "Prior SOTA", v: 86.4, c: C.dim }
    ];
    var bx = 320, bwMax = 460, y0 = 160, bh = 44, gap = 56;
    var min = 80, max = 91;
    var bars = [], vt = [];
    rows.forEach(function (r, i) {
      TX(g, bx - 16, y0 + i * (bh + gap) + 28, r.n, { fill: r.c, "font-size": 14, "text-anchor": "end", opacity: 0 });
      var w = (r.v - min) / (max - min) * bwMax;
      var b = S("rect", { x: bx, y: y0 + i * (bh + gap), width: 0, height: bh, rx: 6, fill: r.c, opacity: 0.85 }, g);
      bars.push({ el: b, w: w, i: i });
      vt.push(TX(g, bx + 10, y0 + i * (bh + gap) + 28, "", { fill: C.ink, "font-size": 15, "font-weight": 700, opacity: 0 }));
    });
    return {
      update: function (t) {
        var te = ease(t);
        bars.forEach(function (b, i) {
          var tt = clamp((te - i * 0.15) / 0.5, 0, 1);
          b.el.setAttribute("width", b.w * tt);
          vt[i].textContent = rows[i].v.toFixed(2).replace(/\.?0+$/, "") + "%";
          vt[i].setAttribute("x", bx + b.w * tt + 10);
          vt[i].setAttribute("opacity", tt);
        });
        for (var k = 0; k < 3; k++) g.childNodes[k * 3 + 0].setAttribute("opacity", clamp(te * 2 - k * 0.2, 0, 1));
      }
    };
  });

  // ---- Step 4: long-context NLL curve (Figure 4, schematic) ----
  step("32K context without losing the thread", "Figure 4 idea (schematic — no values printed): negative log-likelihood vs token position stays flat from 8 to 32K tokens of held-out long documents.", function (g) {
    var x0 = 140, y0 = 130, w = 680, h = 300;
    S("line", { x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0, x2: x0, y2: y0 + h, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, x0 + w / 2, y0 + h + 34, "token index in document", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    var yl = TX(g, x0 - 14, y0 + h / 2, "negative log-likelihood", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    yl.setAttribute("transform", "rotate(-90 " + (x0 - 14) + " " + (y0 + h / 2) + ")");
    var posL = ["8", "32K"];
    TX(g, x0, y0 + h + 20, posL[0], { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    TX(g, x0 + w, y0 + h + 20, posL[1], { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    function curve(col, phase) {
      var pts = [];
      for (var i = 0; i <= 40; i++) {
        var px = x0 + (w * i) / 40;
        var py = y0 + h * 0.35 + Math.sin(i / 40 * 5 + phase) * 8 + (i / 40) * h * 0.12;
        pts.push(px.toFixed(1) + "," + py.toFixed(1));
      }
      var p = S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, g);
      var len = w * 1.2;
      p.setAttribute("stroke-dasharray", len);
      p.setAttribute("stroke-dashoffset", len);
      return p;
    }
    var p1 = curve(C.teal, 0), p2 = curve(C.blue, 2.1);
    TX(g, x0 + w - 150, y0 + 26, "— Pro   — Ultra", { fill: C.sub, "font-size": 13 });
    return {
      update: function (t) {
        var te = ease(t);
        p1.setAttribute("stroke-dashoffset", w * 1.2 * (1 - clamp(te / 0.8, 0, 1)));
        p2.setAttribute("stroke-dashoffset", w * 1.2 * (1 - clamp((te - 0.2) / 0.8, 0, 1)));
      }
    };
  });

  // ---- Step 5: tool-use control loop (Figure 8) ----
  step("The model calls tools inside the loop", "Figure 8: sample from the LLM; if the sample contains a tool code block, put the execution result back in context and resample; otherwise respond.", function (g) {
    var prompt = BOX(g, 80, 240, 150, 56, C.ink), sample = BOX(g, 300, 240, 190, 56, C.teal);
    var lp = TX(g, 155, 274, "Prompt", { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    var ls = TX(g, 395, 274, "Sample from LLM", { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    var dm = S("polygon", { points: "660,225 760,268 660,311 560,268", fill: "#141b23", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
    var ld1 = TX(g, 660, 262, "Sample contains", { fill: C.orange, "font-size": 12, "text-anchor": "middle", opacity: 0 });
    var ld2 = TX(g, 660, 280, "tool code block?", { fill: C.orange, "font-size": 12, "text-anchor": "middle", opacity: 0 });
    var yes = TX(g, 660, 190, "YES", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
    var back = TX(g, 395, 150, "Put execution result", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
    var back2 = TX(g, 395, 168, "back in context", { fill: C.teal, "font-size": 13, "font-weight": 700, "text-anchor": "middle" });
    var resp = BOX(g, 830, 240, 110, 56, C.blue);
    var lr = TX(g, 885, 274, "Respond", { fill: C.blue, "font-size": 15, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
    var no = TX(g, 800, 254, "NO", { fill: C.red, "font-size": 13, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
    var a1 = ARR(g, 232, 268, 296, 268, C.dim);
    var a2 = ARR(g, 492, 268, 556, 268, C.dim);
    var a3 = ARR(g, 660, 222, 660, 200, C.dim);
    var a4 = ARR(g, 655, 198, 498, 198, C.dim);
    var a5 = ARR(g, 495, 198, 400, 236, C.dim);
    var a6 = ARR(g, 764, 268, 826, 268, C.dim);
    var loopG = S("g", { opacity: 0 }, g);
    [a3, a4, a5, yes, back, back2].forEach(function (e) { loopG.appendChild(e); });
    [prompt, sample, dm, resp, a1, a2, a6, no].forEach(function (e) { e.setAttribute("opacity", 0); });
    return {
      update: function (t) {
        var te = ease(t);
        var t1 = clamp(te / 0.3, 0, 1);
        prompt.setAttribute("opacity", t1); sample.setAttribute("opacity", t1);
        a1.setAttribute("opacity", t1);
        lp.setAttribute("opacity", t1); ls.setAttribute("opacity", t1);
        var t2 = clamp((te - 0.3) / 0.25, 0, 1);
        dm.setAttribute("opacity", t2); a2.setAttribute("opacity", t2);
        ld1.setAttribute("opacity", t2); ld2.setAttribute("opacity", t2);
        var t3 = clamp((te - 0.6) / 0.2, 0, 1);
        loopG.setAttribute("opacity", t3);
        var t4 = clamp((te - 0.8) / 0.2, 0, 1);
        resp.setAttribute("opacity", t4); a6.setAttribute("opacity", t4);
        no.setAttribute("opacity", t4); lr.setAttribute("opacity", t4);
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) { el._pwaDestroy(); }
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:relative;width:100%;";
    var svg = S("svg", { viewBox: "0 0 960 540", style: "width:100%;display:block;background:" + C.bg + ";border-radius:12px;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg, rx: 12 }, svg);
    var titleTx = TX(svg, 40, 54, "", { fill: C.ink, "font-size": 26, "font-weight": 800 });
    var sceneG = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerG = S("g", {}, svg);
    function setFooter(str) {
      while (footerG.firstChild) footerG.removeChild(footerG.firstChild);
      var words = str.split(" "), lines = [], cur = "";
      words.forEach(function (w) {
        if (cur && (cur + " " + w).length > 110) { lines.push(cur); cur = w; }
        else { cur = cur ? cur + " " + w : w; }
      });
      if (cur) lines.push(cur);
      lines.slice(0, 2).forEach(function (ln, j) {
        TX(footerG, 40, 514 + j * 17, ln, { fill: C.sub, "font-size": 13 });
      });
    }
    wrap.appendChild(svg);
    el.appendChild(wrap);
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px;";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:13px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("◀ Prev"), pauseB = btn("Pause"), nextB = btn("Next ▶");
    var cnt = document.createElement("span");
    cnt.style.cssText = "color:#9aa8b6;font-size:12px;margin-left:auto;";
    bar.appendChild(cnt);
    wrap.appendChild(bar);
    var idx = 0, playing = true, raf = 0, t0 = 0, cur = null;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) {
      var q = parseInt(m[1], 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; playing = false; pauseB.textContent = "Play"; }
    }
    function show(i) {
      idx = ((i % STEPS.length) + STEPS.length) % STEPS.length;
      if (sceneG) { while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild); }
      var s = STEPS[idx];
      titleTx.textContent = s.caption;
      setFooter(s.footer);
      cnt.textContent = (idx + 1) + " / " + STEPS.length;
      cur = s.build(sceneG);
      t0 = performance.now();
      if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { cur.update(1); }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!cur || !playing) return;
      var t = (now - t0) / DUR;
      if (t >= 1) {
        cur.update(1);
        if (playing && now - t0 > DUR + HOLD) { show(idx + 1); }
      } else {
        cur.update(reduced ? 1 : t);
      }
    }
    prevB.onclick = function () { show(idx - 1); };
    nextB.onclick = function () { show(idx + 1); };
    pauseB.onclick = function () {
      playing = !playing;
      pauseB.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = performance.now() - DUR * 0.5;
    };
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { playing = false; pauseB.textContent = "Play"; }
    show(idx);
    raf = requestAnimationFrame(loop);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; };
  }
  window.PaperAnim = { mount: mount };
})();