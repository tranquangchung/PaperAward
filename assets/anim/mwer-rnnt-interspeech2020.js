(function () {
  "use strict";
  var C = { bg:"#0e1217", panel:"#16202b", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", grey:"#3d4956" };
  var DUR = 2600, HOLD = 500;
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(g, x, y, str, size, fill, anchor, weight) {
    var t = S("text", { x: x, y: y, "font-size": size, fill: fill, "text-anchor": anchor || "middle", "font-family": "Inter,system-ui,sans-serif", "font-weight": weight || "normal" }, g);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // Scene 1: RNN-T training objective vs what we actually care about
  step("RNN-T is trained with a frame-synchronous RNN loss, but users judge word errors.", "Guo et al., Interspeech 2020 - the mismatch this paper attacks.", function (g) {
    TX(g, 480, 136, "Train on frame posteriors, judge on words", 22, C.ink, "middle", "600");
    // audio strip
    var ax = 120, ay = 210, aw = 260;
    S("rect", { x: ax, y: ay, width: aw, height: 44, rx: 8, fill: C.panel, stroke: C.line }, g);
    for (var i = 0; i < 13; i++) {
      var h = 8 + ((i * 37) % 26);
      S("rect", { x: ax + 12 + i * 19, y: ay + 22 - h / 2, width: 6, height: h, rx: 2, fill: C.blue, opacity: 0.85 }, g);
    }
    TX(g, ax + aw / 2, ay + 68, "audio frames x[1:T] (T ~ 30 ms rate)", 13, C.sub);
    // network boxes
    var nb = [
      { x: 450, y: 170, w: 170, t: "Encoder (5xLSTM-1024)", c: C.teal },
      { x: 450, y: 250, w: 170, t: "Prediction (2xLSTM-1024)", c: C.blue },
      { x: 690, y: 210, w: 150, t: "Joint + Softmax", c: C.purple }
    ];
    nb.forEach(function (b) {
      S("rect", { x: b.x, y: b.y, width: b.w, height: 46, rx: 8, fill: C.panel, stroke: b.c, "stroke-width": 1.5 }, g);
      TX(g, b.x + b.w / 2, b.y + 28, b.t, 13, C.ink);
    });
    S("path", { d: "M380 232 L450 196", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)" }, g);
    S("path", { d: "M380 240 L450 268", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)" }, g);
    S("path", { d: "M620 196 L690 226", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)" }, g);
    S("path", { d: "M620 268 L690 242", stroke: C.sub, "stroke-width": 2, fill: "none", "marker-end": "url(#arr)" }, g);
    TX(g, 765, 200, "P(y_t,u | x,y)", 13, C.purple);
    // loss contrast
    var l1 = TX(g, 280, 360, "RNN loss: posteriors over ALL alignments, summed", 15, C.orange);
    var l2 = TX(g, 280, 392, "what we want: fewer WORD errors (deletions dominate here)", 15, C.red);
    var l1b = TX(g, 700, 360, "frame-synchronous", 13, C.dim);
    var l2b = TX(g, 700, 392, "word-level, sequence-level", 13, C.dim);
    return {
      update: function (t) {
        var a = ease(seg(t, 0.35, 0.6));
        var b = ease(seg(t, 0.6, 0.85));
        l1.setAttribute("opacity", a); l1b.setAttribute("opacity", a);
        l2.setAttribute("opacity", b); l2b.setAttribute("opacity", b);
      }
    };
  });

  // Scene 2: MWER toy loss - gradient pushes down bad hypotheses, up good ones
  step("MWER loss = average word error over an N-best set (toy example, one utterance).", "TOY VALUES - mechanism from the paper (Eq. 5-8).", function (g) {
    TX(g, 480, 136, "Gradient of MWER loss on one utterance (toy numbers)", 22, C.ink, "middle", "600");
    var rows = [
      { h: "open the door", p: 0.5, r: 0, grad: -0.35, col: C.teal },
      { h: "open door", p: 0.3, r: 1, grad: 0.09, col: C.orange },
      { h: "open the", p: 0.2, r: 2, grad: 0.26, col: C.red }
    ];
    var Rhat = 0.7;
    TX(g, 480, 168, "reference has 1 word; expected errors R_hat = 0.7 (toy)", 14, C.sub);
    var y0 = 210, els = [];
    rows.forEach(function (r, i) {
      var y = y0 + i * 84;
      TX(g, 150, y + 4, r.h, 15, C.ink, "start", "600");
      TX(g, 150, y - 18, "P=" + r.p + "   errors R=" + r.r, 13, C.sub);
      var d = (r.r - Rhat);
      var bw = Math.abs(r.grad) * 420;
      var zero = 620;
      var rect = S("rect", { x: r.grad < 0 ? zero : zero, y: y - 14, width: 0, height: 22, rx: 4, fill: r.col, opacity: 0.9 }, g);
      var gl = TX(g, r.grad < 0 ? zero - bw - 10 : zero + bw + 10, y + 4, "grad " + (r.grad > 0 ? "+" : "") + r.grad, 14, r.col, r.grad < 0 ? "end" : "start", "600");
      gl.setAttribute("opacity", 0);
      els.push({ rect: rect, bw: bw, gl: gl, neg: r.grad < 0 });
    });
    S("line", { x1: 620, y1: 192, x2: 620, y2: 442, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, 620, 462, "0 (gradient sign: negative = raise prob, positive = lower)", 13, C.dim);
    var note = TX(g, 150, 442, "too many words -> raised; too few -> lowered", 14, C.orange, "start");
    note.setAttribute("opacity", 0);
    return {
      update: function (t) {
        els.forEach(function (e, i) {
          var a = ease(seg(t, 0.2 + i * 0.12, 0.42 + i * 0.12));
          var w = e.bw * a;
          e.rect.setAttribute("width", w);
          e.rect.setAttribute("x", e.neg ? 620 - w : 620);
          e.gl.setAttribute("opacity", a);
        });
        note.setAttribute("opacity", ease(seg(t, 0.75, 0.9)));
      }
    };
  });

  // Scene 3: the feed-back trick - hypotheses re-enter the prediction network, forward-backward over alignments
  step("On-the-fly: decode hypotheses, feed each back, and score exactly with forward-backward.", "Sec. 3: exact P_hat(y|x) for every hypothesis in the N-best list.", function (g) {
    TX(g, 480, 136, "Score each hypothesis exactly - no lattice approximation", 21, C.ink, "middle", "600");
    // left: beam decode box
    S("rect", { x: 110, y: 180, width: 240, height: 150, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 230, 210, "1. Decode N-best with current model", 14, C.ink, "middle", "600");
    TX(g, 230, 238, "beam 4 on 25k in-domain utts", 13, C.sub);
    TX(g, 230, 262, "(10 hypotheses per utterance, K=10 splits)", 12, C.dim);
    var hyp = ["open the door", "open door", "open the", "..."];
    hyp.forEach(function (h, i) { TX(g, 230, 290 + i * 18, h, 13, i < 3 ? C.ink : C.dim); });
    // middle: forward-backward grid
    var gx = 430, gy = 200, cw = 34, ch = 26;
    S("rect", { x: gx - 24, y: gy - 34, width: cw * 7 + 60, height: ch * 5 + 74, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, gx + cw * 3.5, gy - 12, "2. Forward-backward over all", 14, C.ink, "middle", "600");
    TX(g, gx + cw * 3.5, gy + ch * 5 + 26, "alignment paths (Eq. 9-11)", 12, C.sub);
    var cells = [];
    for (var r = 0; r < 5; r++) for (var c = 0; c < 7; c++) {
      var cell = S("rect", { x: gx + c * cw, y: gy + r * ch, width: cw - 4, height: ch - 4, rx: 3, fill: C.teal, opacity: 0 }, g);
      cells.push({ el: cell, r: r, c: c });
    }
    for (var rr = 0; rr < 5; rr++) TX(g, gx - 12, gy + rr * ch + 17, "y" + rr, 11, C.dim, "end");
    // right: gradient arrow
    var arrow = S("path", { d: "M350 255 L406 255", stroke: C.orange, "stroke-width": 3, fill: "none", "marker-end": "url(#arr)" }, g);
    var loop = S("path", { d: "M700 330 C 700 420, 300 430, 230 340", stroke: C.purple, "stroke-width": 2.5, fill: "none", "stroke-dasharray": "7 5", "marker-end": "url(#arr)" }, g);
    var loopTx = TX(g, 480, 448, "3. gradient: raise good hypotheses, lower bad ones", 14, C.purple);
    loopTx.setAttribute("opacity", 0);
    return {
      update: function (t) {
        cells.forEach(function (c) {
          var d = (c.r + c.c) * 0.03;
          var a = ease(seg(t, 0.15 + d, 0.45 + d));
          c.el.setAttribute("opacity", 0.15 + 0.6 * a * (0.4 + 0.6 * Math.sin((c.r * 7 + c.c) * 1.7)));
        });
        var la = ease(seg(t, 0.7, 0.9));
        loop.setAttribute("opacity", la);
        loopTx.setAttribute("opacity", la);
      }
    };
  });

  // Scene 4: semi-on-the-fly N-bests - parallel offline decode, 6x faster, same WER
  step("Semi-on-the-fly: snapshot-model N-bests in K lists, refreshed periodically, 6x faster.", "Sec. 3.4: K=20 lists, 1.25M utts each - matches full on-the-fly cost.", function (g) {
    TX(g, 480, 136, "Two ways to feed N-bests into training", 22, C.ink, "middle", "600");
    // left column: on-the-fly
    S("rect", { x: 110, y: 170, width: 340, height: 210, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 280, 198, "On-the-fly", 16, C.orange, "middle", "700");
    TX(g, 280, 226, "re-decode every utterance with the", 13, C.sub);
    TX(g, 280, 246, "current model, every epoch", 13, C.sub);
    var slow = S("rect", { x: 150, y: 280, width: 0, height: 26, rx: 5, fill: C.orange, opacity: 0.85 }, g);
    TX(g, 280, 340, "exact posteriors, but decode cost", 13, C.dim);
    TX(g, 280, 360, "scales with training time", 13, C.dim);
    // right column: semi
    S("rect", { x: 510, y: 170, width: 340, height: 210, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 680, 198, "Semi-on-the-fly", 16, C.teal, "middle", "700");
    TX(g, 680, 226, "decode once per snapshot into", 13, C.sub);
    TX(g, 680, 246, "K=20 fixed lists, reuse while model drifts", 13, C.sub);
    var fast = S("rect", { x: 550, y: 280, width: 0, height: 26, rx: 5, fill: C.teal, opacity: 0.85 }, g);
    TX(g, 680, 340, "offline, parallel, amortized", 13, C.dim);
    TX(g, 680, 360, "lists refreshed every few epochs", 13, C.dim);
    var six = TX(g, 480, 436, "6x faster MWER training, same WER gain", 18, C.teal, "middle", "700");
    six.setAttribute("opacity", 0);
    return {
      update: function (t) {
        var a = ease(seg(t, 0.2, 0.5));
        slow.setAttribute("width", 260 * a);
        fast.setAttribute("width", 260 * ease(seg(t, 0.35, 0.65)));
        six.setAttribute("opacity", ease(seg(t, 0.75, 0.92)));
      }
    };
  });

  // Scene 5: headline results - Table 1 normalized WERs, EOS fix, pipeline gains
  step("Headline: 3.6% relative WER gain, plus an EOS fix removing 9.2% of deletions.", "Table 1-3, industrial far-field system, ~23,000 h training data.", function (g) {
    TX(g, 480, 134, "Results: normalized WER (lower is better)", 21, C.ink, "middle", "600");
    var data = [
      { lab: "beam 3", a: 1.000, b: 0.965 },
      { lab: "beam 4", a: 0.986, b: 0.954 },
      { lab: "beam 8", a: 0.962, b: 0.939 },
      { lab: "beam 16", a: 0.968, b: 0.933 }
    ];
    var y0 = 180, bw = 300, els = [];
    data.forEach(function (d, i) {
      var y = y0 + i * 56;
      TX(g, 130, y + 18, d.lab, 14, C.sub, "start");
      var w1 = (d.a - 0.9) * 1500;
      var w2 = (d.b - 0.9) * 1500;
      var r1 = S("rect", { x: 210, y: y, width: 0, height: 17, rx: 3, fill: C.grey }, g);
      var r2 = S("rect", { x: 210, y: y + 21, width: 0, height: 17, rx: 3, fill: C.teal }, g);
      var v1 = TX(g, 210 + w1 + 8, y + 14, "", 12, C.sub, "start");
      var v2 = TX(g, 210 + w2 + 8, y + 35, "", 12, C.teal, "start", "600");
      els.push({ r1: r1, r2: r2, w1: w1, w2: w2, v1: v1, v2: v2, d: d });
    });
    TX(g, 232, y0 - 10, "baseline (temp 1.2)", 12, C.dim, "start");
    TX(g, 232, y0 + 6, "", 12, C.dim, "start");
    var lg = TX(g, 700, 172, "top bar: MWER baseline   bottom: + MWER (semi-on-the-fly)", 12, C.dim);
    // side stats
    var s1 = TX(g, 760, 240, "3.6%", 30, C.teal, "middle", "700");
    TX(g, 760, 264, "rel. WER improvement", 13, C.sub);
    var s2 = TX(g, 760, 320, "9.2%", 30, C.orange, "middle", "700");
    TX(g, 760, 344, "deletion reduction (EOS fix:", 13, C.sub);
    TX(g, 760, 362, "1.083 -> 0.983 at beam 16)", 13, C.sub);
    var s3 = TX(g, 760, 412, "5% / 11.6%", 26, C.blue, "middle", "700");
    TX(g, 760, 436, "rel. gains: full pipeline", 13, C.sub);
    [s1, s2, s3].forEach(function (e) { e.setAttribute("opacity", 0); });
    return {
      update: function (t) {
        els.forEach(function (e, i) {
          var a = ease(seg(t, 0.1 + i * 0.08, 0.35 + i * 0.08));
          e.r1.setAttribute("width", e.w1 * a);
          e.r2.setAttribute("width", e.w2 * a);
          e.v1.textContent = e.d.a.toFixed(3);
          e.v2.textContent = e.d.b.toFixed(3);
          e.v1.setAttribute("opacity", a); e.v2.setAttribute("opacity", a);
        });
        s1.setAttribute("opacity", ease(seg(t, 0.55, 0.7)));
        s2.setAttribute("opacity", ease(seg(t, 0.68, 0.82)));
        s3.setAttribute("opacity", ease(seg(t, 0.8, 0.94)));
      }
    };
  });

  // ---- mount ----
  function mount(el) {
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "background:" + C.bg + ";border-radius:12px" }, el);
    var defs = S("defs", {}, svg);
    var marker = S("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0 0 L10 5 L0 10 z", fill: C.sub }, marker);
    var titleTx = TX(svg, 480, 50, "Efficient MWER Training of RNN-Transducer", 24, C.ink, "middle", "700");
    var subTx = TX(svg, 480, 78, "Guo et al., Interspeech 2020", 14, C.sub);
    var capTx = TX(svg, 480, 496, "", 15, C.ink);
    var footTx = TX(svg, 480, 522, "", 13, C.dim);
    var sceneG = null, ctrl = null;
    var cur = 0, t0 = 0, raf = 0, upd = null, paused = false;
    var params = new URLSearchParams(location.search);
    var wantStep = parseInt(params.get("step") || "0", 10);
    var staticMode = params.get("t") === "1" || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (wantStep >= 1 && wantStep <= STEPS.length) cur = wantStep - 1;

    function showScene(i) {
      if (sceneG) sceneG.remove();
      sceneG = S("g", {}, svg);
      var st = STEPS[i];
      capTx.textContent = st.caption;
      footTx.textContent = st.footer;
      upd = st.build(sceneG);
      if (staticMode) { upd.update(1); } else { t0 = performance.now(); upd.update(0); }
    }
    function tick(now) {
      if (upd) {
        var t = (now - t0) / DUR;
        upd.update(clamp(t, 0, 1));
        if (t >= 1 + HOLD / DUR) { cur = (cur + 1) % STEPS.length; showScene(cur); }
      }
      raf = requestAnimationFrame(tick);
    }
    function buildCtl() {
      ctrl = document.createElement("div");
      ctrl.className = "pwa-ctl";
      STEPS.forEach(function (s, i) {
        var b = document.createElement("button");
        b.textContent = String(i + 1);
        b.onclick = function () { cur = i; showScene(cur); paintBtns(); };
        ctrl.appendChild(b);
      });
      el.appendChild(ctrl);
      paintBtns();
    }
    function paintBtns() {
      if (!ctrl) return;
      Array.prototype.forEach.call(ctrl.children, function (b, i) {
        b.style.opacity = i === cur ? "1" : "0.45";
      });
    }
    showScene(cur);
    if (!staticMode) { buildCtl(); raf = requestAnimationFrame(tick); }
    el._pwaDestroy = function () { cancelAnimationFrame(raf); };
  }
  window.PaperAnim = { mount: mount };
})();