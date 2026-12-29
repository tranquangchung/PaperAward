/* GSM8K — Training Verifiers to Solve Math Word Problems (arXiv 2021) */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = {bg:"#0e1217",ink:"#eef3f8",sub:"#9aa8b6",dim:"#66737f",line:"#27313d",teal:"#2dd4a7",red:"#f4587a",orange:"#f5a623",blue:"#5aa7f0",grey:"#3d4956",purple:"#c084fc"};

  function makeCounters(parent, defs) {
    defs.forEach(function (d, i) {
      var cx = 180 + i * 300;
      TX(parent, cx, 442, d.value, {fill: d.color || C.ink, "font-size": 30, "font-weight": 700, "text-anchor": "middle"});
      TX(parent, cx, 468, d.label, {fill: C.sub, "font-size": 13, "text-anchor": "middle"});
    });
  }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({caption: caption, footer: footer, build: build});
  }
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    var root = document.createElement("div");
    root.style.cssText = "width:100%;font-family:system-ui,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", {viewBox: "0 0 960 540", width: "100%", style: "display:block;background:"+C.bg+";border-radius:12px;"}, root);
    S("rect", {x:0,y:0,width:960,height:540,fill:C.bg}, svg);
    var titleTx = TX(svg, 40, 54, "", {fill: C.ink, "font-size": 24, "font-weight": 700});
    var subTx = TX(svg, 40, 84, "", {fill: C.sub, "font-size": 14});
    S("line", {x1:40,y1:496,x2:920,y2:496,stroke:C.line,"stroke-width":1}, svg);
    var footerTx = TX(svg, 40, 522, "", {fill: C.dim, "font-size": 12});
    var capTx = TX(svg, 40, 478, "", {fill: C.sub, "font-size": 13});
    var scenes = STEPS.map(function (s) {
      var g = S("g", {display: "none"}, svg);
      return g;
    });
    // nav
    var nav = document.createElement("div");
    nav.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev";
    var playB = document.createElement("button"); playB.textContent = "Play";
    var nextB = document.createElement("button"); nextB.textContent = "Next";
    [prevB, playB, nextB].forEach(function (b) {
      b.style.cssText = "background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 14px;cursor:pointer;";
    });
    var posTx = document.createElement("span");
    posTx.style.cssText = "color:#9aa8b6;font-size:12px;margin-left:6px;";
    nav.appendChild(prevB); nav.appendChild(playB); nav.appendChild(nextB); nav.appendChild(posTx);
    root.appendChild(nav);

    var cur = 0, t = 1, playing = false, lastTs = null, raf = null;

    function render() {
      STEPS.forEach(function (s, i) { scenes[i].setAttribute("display", i === cur ? "inline" : "none"); });
      var g = scenes[cur];
      while (g.firstChild) g.removeChild(g.firstChild);
      var s = STEPS[cur];
      titleTx.textContent = s.title || "GSM8K: Training Verifiers to Solve Math Word Problems";
      subTx.textContent = "";
      footerTx.textContent = s.footer;
      capTx.textContent = s.caption;
      posTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      s.build(g, clamp(t, 0, 1));
    }
    function tick(ts) {
      if (playing) {
        if (lastTs != null) {
          t += (ts - lastTs) / DUR;
          if (t >= 1 + HOLD / DUR) {
            if (cur < STEPS.length - 1) { cur++; t = 0; }
            else { t = 1 + HOLD / DUR; playing = false; playB.textContent = "Play"; }
          }
        }
        lastTs = ts;
        render();
      }
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { cur = Math.max(0, cur - 1); t = 1; render(); };
    nextB.onclick = function () { cur = Math.min(STEPS.length - 1, cur + 1); t = 1; render(); };
    playB.onclick = function () {
      playing = !playing; lastTs = null;
      playB.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1 + HOLD / DUR) { cur = 0; t = 0; }
    };
    // ?step=N support
    var m = (location.search.match(/step=(\d+)/) || []);
    if (m[1]) { cur = clamp(parseInt(m[1], 10) - 1, 0, STEPS.length - 1); t = 1; playing = false; }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
  }
  window.PaperAnim = {mount: mount};

  /* ---------- Scene 1: the GSM8K dataset ---------- */
  step("8.5K grade-school math problems, 2 to 8 steps each; contractor agreement checks left about 1.7% of problems with disagreements.",
    "Cobbe et al., OpenAI — Section 2 (Dataset)", function (g, t) {
    var p = ease(clamp(t * 1.6, 0, 1));
    // problem card
    var card = S("g", {opacity: p}, g);
    S("rect", {x:60,y:120,width:480,height:250,rx:10,fill:"#151c24",stroke:C.line}, card);
    TX(card, 84, 152, "Every solution (illustrative shape)", {fill:C.teal,"font-size":13,"font-weight":700});
    TX(card, 84, 182, "written in natural language, step by step:", {fill:C.ink,"font-size":14});
    TX(card, 84, 216, "1.  interpret the story in words", {fill:C.ink,"font-size":14});
    TX(card, 84, 240, "2.  one arithmetic op at a time:  +  -  x  /", {fill:C.ink,"font-size":14});
    TX(card, 84, 264, "3.  intermediate results carried forward", {fill:C.ink,"font-size":14});
    TX(card, 84, 288, "4.  final numeric answer on the last line", {fill:C.ink,"font-size":14});
    TX(card, 84, 326, "Calculation annotations << ... >> are", {fill:C.dim,"font-size":11});
    TX(card, 84, 344, "executed by a real calculator at test time.", {fill:C.dim,"font-size":11});
    // right side: stats
    var st = S("g", {opacity: clamp(t * 2 - 0.6, 0, 1)}, g);
    TX(st, 620, 150, "8.5K problems", {fill:C.ink,"font-size":22,"font-weight":700});
    TX(st, 620, 176, "7.5K train  /  1K test", {fill:C.sub,"font-size":14});
    TX(st, 620, 216, "2-8 steps per problem", {fill:C.ink,"font-size":16});
    TX(st, 620, 240, "only + - x / and elementary algebra", {fill:C.sub,"font-size":13});
    TX(st, 620, 280, "<2% contain breaking errors", {fill:C.teal,"font-size":16});
    TX(st, 620, 304, "contractor agreement checks; 1.7% still disagree", {fill:C.sub,"font-size":12});
    TX(st, 620, 344, "No two problems share a template:", {fill:C.sub,"font-size":13});
    TX(st, 620, 366, "held-out test score actually means something", {fill:C.blue,"font-size":14});
    makeCounters(g, [
      {value:"8.5K", label:"grade-school problems", color:C.ink},
      {value:"2-8", label:"solution steps each", color:C.blue},
      {value:"1.7%", label:"still in disagreement (Appendix A)", color:C.orange}
    ]);
  });

  /* ---------- Scene 2: finetuning scaling wall ---------- */
  step("Finetune GPT-3 and sample once at T=0: accuracy grows log-linearly with model size — 80% would need about 10^16 parameters.",
    "Figure 2 — test performance after finetuning (mean ± std, 3 runs)", function (g, t) {
    var ox = 130, oy = 380, w = 620, h = 230;
    var p = ease(clamp(t * 1.5, 0, 1));
    S("line", {x1:ox,y1:oy,x2:ox+w,y2:oy,stroke:C.line,"stroke-width":1.5}, g);
    S("line", {x1:ox,y1:oy,x2:ox,y2:oy-h,stroke:C.line,"stroke-width":1.5}, g);
    // log-linear finetune curve
    var pts = [];
    for (var i = 0; i <= 40; i++) {
      var x = ox + (i / 40) * w;
      var solve = 0.55 * Math.log10(i / 4 + 2) / 1.9 + 0.06;
      pts.push(x + "," + (oy - clamp(solve, 0, 1) * h));
    }
    S("polyline", {points: pts.join(" "), fill:"none", stroke:C.blue, "stroke-width":2.5,
      "stroke-dasharray": 900, "stroke-dashoffset": 900 * (1 - p)}, g);
    TX(g, ox + w - 190, oy - h + 6, "finetuning, 175B model", {fill:C.blue,"font-size":13});
    // 80% line
    var y80 = oy - 0.8 * h;
    S("line", {x1:ox,y1:y80,x2:ox+w,y2:y80,stroke:C.red,"stroke-width":1,"stroke-dasharray":"5 5",opacity:clamp(t*2-0.5,0,1)}, g);
    TX(g, ox + w - 118, y80 - 8, "80% solve rate", {fill:C.red,"font-size":13,opacity:clamp(t*2-0.5,0,1)});
    // extrapolation marker
    var mk = clamp(t * 1.8 - 0.9, 0, 1);
    if (mk > 0) {
      var mx = ox + w - 40;
      S("circle", {cx:mx, cy:y80, r:5 * mk, fill:C.red}, g);
      TX(g, ox + 20, oy - 20, "≈ 10^16 parameters needed", {fill:C.orange,"font-size":15,"font-weight":700,opacity:mk});
      TX(g, ox + 260, oy + 24, "and 2+ more orders of magnitude of training data", {fill:C.dim,"font-size":12,opacity:mk});
    }
    TX(g, ox, oy + 24, "model / training-data size (log)", {fill:C.dim,"font-size":12});
    TX(g, ox - 44, oy - h + 6, "80%", {fill:C.dim,"font-size":11});
    TX(g, ox - 30, oy - 4, "0%", {fill:C.dim,"font-size":11});
    makeCounters(g, [
      {value:"T=0", label:"one low-temp sample per problem", color:C.ink},
      {value:"10^16", label:"params for 80% (extrapolated)", color:C.orange},
      {value:"20 epochs", label:"finetuning budget (Table 1)", color:C.sub}
    ]);
  });

  /* ---------- Scene 3: verification pipeline ---------- */
  step("Finetune 2 epochs, sample 100 completions per problem, label each by its final answer, then train a verifier for 1 epoch.",
    "Figure 4 — verification training pipeline; labels from final answers only", function (g, t) {
    var boxes = [
      {x:70,  label:"GPT-3 init",            sub:"generator", col:C.grey},
      {x:290, label:"Finetune 2 epochs",     sub:"diversity still high", col:C.blue},
      {x:510, label:"Sample 100 solutions",  sub:"T=0.7, per problem", col:C.purple},
      {x:730, label:"Train verifier 1 epoch", sub:"joint LM + correct?", col:C.teal}
    ];
    boxes.forEach(function (b, i) {
      var a = ease(clamp(t * 2.2 - i * 0.45, 0, 1));
      if (a <= 0) return;
      var bx = S("g", {opacity: a}, g);
      S("rect", {x:b.x,y:150,width:170,height:90,rx:9,fill:"#151c24",stroke:b.col,"stroke-width":1.5}, bx);
      TX(bx, b.x + 85, 186, b.label, {fill:C.ink,"font-size":14,"font-weight":700,"text-anchor":"middle"});
      TX(bx, b.x + 85, 210, b.sub, {fill:C.sub,"font-size":11,"text-anchor":"middle"});
      if (i < 3) {
        TX(bx, b.x + 195, 200, "→", {fill:C.dim,"font-size":22,"text-anchor":"middle"});
      }
    });
    var lab = ease(clamp(t * 2 - 0.9, 0, 1));
    if (lab > 0) {
      var lg = S("g", {opacity: lab}, g);
      S("rect", {x:510,y:270,width:170,height:64,rx:9,fill:"#151c24",stroke:C.orange,"stroke-width":1.5}, lg);
      TX(lg, 595, 294, "label by final answer", {fill:C.orange,"font-size":12,"font-weight":700,"text-anchor":"middle"});
      TX(lg, 595, 314, "correct / incorrect", {fill:C.ink,"font-size":12,"text-anchor":"middle"});
      TX(lg, 420, 308, "separate generator &", {fill:C.dim,"font-size":11,"text-anchor":"end"});
      TX(lg, 420, 324, "verifier: no overfit", {fill:C.dim,"font-size":11,"text-anchor":"end"});
      TX(lg, 700, 300, "some right answers", {fill:C.dim,"font-size":11});
      TX(lg, 700, 316, "have flawed reasoning", {fill:C.dim,"font-size":11});
      TX(lg, 700, 332, "=> false positives", {fill:C.red,"font-size":11});
    }
    TX(g, 70, 300, "Test time: sample 100 solutions,", {fill:C.ink,"font-size":14,opacity:lab});
    TX(g, 70, 320, "rank with the verifier,", {fill:C.ink,"font-size":14,opacity:lab});
    TX(g, 70, 340, "output the top one.", {fill:C.teal,"font-size":14,"font-weight":700,opacity:lab});
    makeCounters(g, [
      {value:"100", label:"completions per problem", color:C.purple},
      {value:"2 + 1", label:"generator + verifier epochs", color:C.blue},
      {value:"MSE", label:"verifier loss on a scalar head", color:C.teal}
    ]);
  });

  /* ---------- Scene 4: verification vs finetuning ---------- */
  step("Verifiers do not help on small training data — but with enough data they take off, and the 175B verifier takes off earlier.",
    "Figure 5 — 100 solutions considered per problem; mean ± std over 3 runs", function (g, t) {
    var ox = 130, oy = 380, w = 640, h = 230;
    S("line", {x1:ox,y1:oy,x2:ox+w,y2:oy,stroke:C.line,"stroke-width":1.5}, g);
    S("line", {x1:ox,y1:oy,x2:ox,y2:oy-h,stroke:C.line,"stroke-width":1.5}, g);
    function curve(fn, col, prog) {
      var pts = [];
      for (var i = 0; i <= 40; i++) {
        var x = ox + (i / 40) * w;
        var v = clamp(fn(i / 40), 0, 1);
        pts.push(x + "," + (oy - v * h));
      }
      S("polyline", {points: pts.join(" "), fill:"none", stroke:col, "stroke-width":2.5,
        "stroke-dasharray": 950, "stroke-dashoffset": 950 * (1 - prog)}, g);
    }
    var p1 = ease(clamp(t * 1.5, 0, 1));
    curve(function (u) { return 0.12 + 0.30 * Math.sqrt(u); }, C.blue, p1);
    var p2 = ease(clamp(t * 1.8 - 0.5, 0, 1));
    curve(function (u) { return u < 0.55 ? 0.12 + 0.30 * Math.sqrt(u) : 0.345 + 0.55 * Math.pow((u - 0.55) / 0.45, 1.4); }, C.teal, p2);
    var p3 = ease(clamp(t * 1.8 - 0.8, 0, 1));
    curve(function (u) { return u < 0.3 ? 0.2 + 0.38 * (u / 0.3) : 0.58 + 0.36 * Math.pow((u - 0.3) / 0.7, 0.8); }, C.orange, p3);
    TX(g, ox + w - 205, oy - 0.30 * h - 8, "finetuning", {fill:C.blue,"font-size":12,opacity:p1});
    TX(g, ox + w - 205, oy - 0.88 * h + 2, "175B verification", {fill:C.orange,"font-size":12,opacity:p3});
    TX(g, ox + 60, oy - 0.62 * h, "6B verification", {fill:C.teal,"font-size":12,opacity:p2});
    TX(g, ox, oy + 24, "training-set size (log)", {fill:C.dim,"font-size":12});
    var note = clamp(t * 2 - 1.1, 0, 1);
    if (note > 0) {
      var nc = S("g", {opacity: note}, g);
      S("rect", {x:150,y:110,width:300,height:58,rx:8,fill:"#151c24",stroke:C.orange,"stroke-width":1.5}, nc);
      TX(nc, 300, 134, "small data: verifiers HURT", {fill:C.orange,"font-size":13,"font-weight":700,"text-anchor":"middle"});
      TX(nc, 300, 154, "pressure to overfit the right answer", {fill:C.sub,"font-size":11,"text-anchor":"middle"});
    }
    makeCounters(g, [
      {value:"6B ver > 175B ft", label:"verification beats a 30x bigger finetune", color:C.teal},
      {value:"100", label:"completions ranked per problem", color:C.purple},
      {value:"3 runs", label:"mean ± std (175B ver: single run)", color:C.sub}
    ]);
  });

  /* ---------- Scene 5: test-time compute ---------- */
  step("Samples help up to ~400, then adversarial solutions fool the verifier; vote over the top-ranked answers to gain more.",
    "Figure 7 — 6B verification: completions ranked (a) and top-k answer voting (b)", function (g, t) {
    var ox = 110, oy = 330, w = 360, h = 170;
    S("line", {x1:ox,y1:oy,x2:ox+w,y2:oy,stroke:C.line,"stroke-width":1.5}, g);
    S("line", {x1:ox,y1:oy,x2:ox,y2:oy-h,stroke:C.line,"stroke-width":1.5}, g);
    TX(g, ox + w / 2 - 60, oy + 24, "completions per problem", {fill:C.dim,"font-size":11});
    TX(g, ox + w - 30, oy - 6, "400", {fill:C.orange,"font-size":11});
    // inverted-U curve peaking around 400
    var p1 = ease(clamp(t * 1.6, 0, 1));
    var pts = [];
    for (var i = 0; i <= 40; i++) {
      var u = i / 40;
      var x = ox + u * w;
      var v = Math.sin(Math.PI * Math.pow(u, 0.85)) * 0.9;
      pts.push(x + "," + (oy - v * h));
    }
    S("polyline", {points: pts.join(" "), fill:"none", stroke:C.teal, "stroke-width":2.5,
      "stroke-dasharray": 700, "stroke-dashoffset": 700 * (1 - p1)}, g);
    var pk = clamp(t * 1.6 - 0.8, 0, 1);
    if (pk > 0) {
      S("circle", {cx: ox + 0.72 * w, cy: oy - 0.92 * h, r: 4, fill: C.orange, opacity: pk}, g);
      TX(g, ox + 0.72 * w - 10, oy - 0.92 * h - 12, "peak ≈ 400", {fill:C.orange,"font-size":12,opacity:pk,"text-anchor":"end"});
      TX(g, ox + 0.86 * w - 40, oy - 0.45 * h, "adversarial samples", {fill:C.red,"font-size":11,opacity:pk});
      TX(g, ox + 0.86 * w - 40, oy - 0.45 * h + 15, "fool the verifier", {fill:C.red,"font-size":11,opacity:pk});
    }
    // voting panel
    var vp = ease(clamp(t * 1.8 - 0.6, 0, 1));
    if (vp > 0) {
      var vg = S("g", {opacity: vp}, g);
      S("rect", {x:530,y:130,width:360,height:200,rx:10,fill:"#151c24",stroke:C.line}, vg);
      TX(vg, 710, 160, "majority vote over top-k answers", {fill:C.ink,"font-size":14,"font-weight":700,"text-anchor":"middle"});
      TX(vg, 555, 196, "100 samples  →  vote over top 3-5", {fill:C.teal,"font-size":14});
      TX(vg, 555, 226, "3200 samples  →  vote over top ~30", {fill:C.blue,"font-size":14});
      TX(vg, 555, 262, "vote counts final answers only,", {fill:C.sub,"font-size":11});
      TX(vg, 555, 280, "never the reasoning text", {fill:C.sub,"font-size":11});
      TX(vg, 555, 306,  "see Figure 7 for sample counts", {fill:C.dim,"font-size":11});
      TX(vg, 555, 322, "gain at modest cost (Section 5.1)", {fill:C.dim,"font-size":11});
    }
    TX(g, 110, 110, "(a) completions ranked", {fill:C.sub,"font-size":12});
    makeCounters(g, [
      {value:"400", label:"best number of completions (6B)", color:C.orange},
      {value:"3-5", label:"top answers to vote over @100", color:C.teal},
      {value:"~30", label:"top answers to vote over @3200", color:C.blue}
    ]);
  });

  /* ---------- Scene 6: headline — verification scales like 30x parameters ---------- */
  step("6B verification slightly beats finetuned 175B — worth about 30x model size — and scales better with more training data.",
    "Section 6 (Conclusion); Figures 5, 6, 8", function (g, t) {
    var bars = [
      {label:"6B finetune",       v:0.30, col:C.grey},
      {label:"175B finetune",     v:0.52, col:C.blue},
      {label:"6B + verifier",     v:0.55, col:C.teal}
    ];
    var base = 368, bx0 = 200, bw = 130, gap = 150;
    bars.forEach(function (b, i) {
      var a = ease(clamp(t * 1.8 - i * 0.35, 0, 1));
      if (a <= 0) return;
      var x = bx0 + i * gap;
      var hgt = b.v * 420 * a;
      S("rect", {x:x, y:base - hgt, width:bw, height:hgt, rx:4, fill:b.col, opacity:0.9}, g);
      TX(g, x + bw / 2, base + 24, b.label, {fill:C.sub,"font-size":13,"text-anchor":"middle"});
    });
    TX(g, bx0 - 20, base, "", {});
    var note = clamp(t * 2 - 1.0, 0, 1);
    if (note > 0) {
      var nc = S("g", {opacity: note}, g);
      S("rect", {x:640,y:130,width:280,height:120,rx:10,fill:"#151c24",stroke:C.teal,"stroke-width":1.5}, nc);
      TX(nc, 780, 158, "≈ 30x model size", {fill:C.teal,"font-size":17,"font-weight":700,"text-anchor":"middle"});
      TX(nc, 780, 184, "from verification alone:", {fill:C.sub,"font-size":12,"text-anchor":"middle"});
      TX(nc, 780, 208, "token-level verifiers overfit least", {fill:C.ink,"font-size":12,"text-anchor":"middle"});
      TX(nc, 780, 228, "joint LM objective: strict gain", {fill:C.ink,"font-size":12,"text-anchor":"middle"});
      TX(nc, 780, 248, "20% residual dropout helps all", {fill:C.ink,"font-size":12,"text-anchor":"middle"});
    }
    TX(g, 200, 118, "test solve rate, full train set (schematic)", {fill:C.sub,"font-size":13,opacity:note});
    makeCounters(g, [
      {value:"~30x", label:"verification ≈ 30x parameters", color:C.teal},
      {value:"token-level", label:"verifier overfits least (Fig 6a)", color:C.purple},
      {value:"20%", label:"residual dropout (Fig 8)", color:C.orange}
    ]);
  });
})();