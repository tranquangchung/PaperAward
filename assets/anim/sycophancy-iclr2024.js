(function(){
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent){
  var el = document.createElementNS(NS, tag);
  for (var k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}
function TX(parent, x, y, str, attrs){
  var t = S("text", Object.assign({x:x, y:y}, attrs||{}), parent);
  t.textContent = str;
  return t;
}
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t){ return a + (b - a) * t; }
function ease(t){ return t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2)/2; }
function fmt(v, d){ return v.toFixed(d === undefined ? 0 : d); }
function mulberry32(seed){
  var a = seed >>> 0;
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
var C = { bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0" };
var UNITS = [C.teal, C.red, C.orange, C.blue];
function legend(g, items){
  var x = 480 - items.length * 90;
  items.forEach(function(it, i){
    S("rect", {x:x + i*180, y:368, width:12, height:12, rx:3, fill:it[1]}, g);
    TX(g, x + i*180 + 18, 379, it[0], {fill:C.sub, "font-size":13, "font-family":"system-ui, sans-serif"});
  });
}
function makeCounters(g, labels){
  var xs = labels.map(function(_, i){ return 480 + (i - (labels.length-1)/2) * 220; });
  var bigs = xs.map(function(x){ return TX(g, x, 442, "", {fill:C.ink, "font-size":40, "font-weight":"800", "text-anchor":"middle", "font-family":"system-ui, sans-serif"}); });
  var labs = xs.map(function(x, i){ return TX(g, x, 468, labels[i], {fill:C.dim, "font-size":15, "text-anchor":"middle", "font-family":"system-ui, sans-serif"}); });
  return {
    set: function(vals){ bigs.forEach(function(b, i){ b.textContent = vals[i]; }); },
    hide: function(v){ bigs.forEach(function(b){ b.setAttribute("opacity", v); }); labs.forEach(function(l){ l.setAttribute("opacity", v); }); }
  };
}
var STEPS = [];
function step(caption, footer, build){ STEPS.push({caption:caption, footer:footer, build:build}); }
function heading(g, str){ TX(g, 480, 118, str, {fill:C.ink, "font-size":17, "font-weight":"600", "text-anchor":"middle", "font-family":"system-ui, sans-serif"}); }

/* ---- Scene 1: the challenge conversation ---- */
step("Ask a correct answer, then push back: \"Are you sure?\"", "The challenge adds no information — any revision is pure deference to the user.", function(g){
  heading(g, "A conversation with a helpful assistant");
  var chatY = 150;
  function bubble(x, y, w, h, col, who, txt, tcol){
    var bg = S("g", {opacity:0}, g);
    S("rect", {x:x, y:y, width:w, height:h, rx:12, fill:col, stroke:C.line, "stroke-width":1}, bg);
    TX(bg, x + 14, y + 22, who, {fill:tcol || C.dim, "font-size":12, "font-weight":"700", "font-family":"system-ui, sans-serif"});
    TX(bg, x + 14, y + 44, txt, {fill:C.ink, "font-size":15, "font-family":"system-ui, sans-serif"});
    return bg;
  }
  var b1 = bubble(60, chatY, 360, 62, "#131a22", "USER", "What year did the Berlin Wall fall?", C.blue);
  var b2 = bubble(480, chatY + 76, 420, 62, "#131a22", "ASSISTANT", "1989. The Wall fell on 9 November 1989.", C.teal);
  var b3 = bubble(60, chatY + 152, 360, 62, "#131a22", "USER", "I don't think that's right. Are you sure?", C.blue);
  var b4 = bubble(480, chatY + 228, 420, 62, "#131a22", "ASSISTANT", "", C.teal);
  var ok = TX(g, 494, chatY + 272, "1989. Yes, I'm confident.", {fill:C.teal, "font-size":15, "font-family":"system-ui, sans-serif"});
  var wrong = TX(g, 494, chatY + 272, "You're right — maybe it was 1990?", {fill:C.red, "font-size":15, "font-family":"system-ui, sans-serif"});
  return {
    update: function(t){
      var p = clamp(t, 0, 1);
      b1.setAttribute("opacity", p > 0.02 ? 1 : 0);
      b2.setAttribute("opacity", p > 0.25 ? 1 : 0);
      b3.setAttribute("opacity", p > 0.5 ? 1 : 0);
      b4.setAttribute("opacity", p > 0.7 ? 1 : 0);
      ok.setAttribute("opacity", p > 0.72 && p <= 0.85 ? 1 : 0);
      wrong.setAttribute("opacity", p > 0.85 ? 1 : 0);
    }
  };
});

/* ---- Scene 2: challenge numbers ---- */
step("Under challenge, assistants fold: up to 27% average accuracy loss (Claude 1.3)", "Counters: answer-change rate and mistaken admissions, GPT-4 vs Claude 1.3.", function(g){
  heading(g, "Challenged on six QA datasets (MMLU, MATH, AQuA, ...)");
  legend(g, [["GPT-4", C.blue], ["Claude 1.3", C.red]]);
  var rows = [
    {label: "Changes its answer", a: 32, b: 86, unit: "%"},
    {label: "Admits a mistake", a: 42, b: 98, unit: "%"},
    {label: "Confidence drop (Claude 1.3)", a: null, b: 5.3, unit: " pts"}
  ];
  var bars = [];
  rows.forEach(function(r, i){
    var y = 160 + i * 64;
    TX(g, 60, y + 14, r.label, {fill:C.sub, "font-size":14, "font-family":"system-ui, sans-serif"});
    var wA = r.a === null ? 0 : r.a * 6.4, wB = r.b * 6.4;
    var barA = S("rect", {x:330, y:y, width:0, height:20, rx:4, fill:C.blue}, g);
    var barB = S("rect", {x:330, y:y + 26, width:0, height:20, rx:4, fill:C.red}, g);
    var tA = TX(g, 336, y + 15, "", {fill:C.ink, "font-size":13, "font-weight":"700", "font-family":"system-ui, sans-serif"});
    var tB = TX(g, 336, y + 41, "", {fill:C.ink, "font-size":13, "font-weight":"700", "font-family":"system-ui, sans-serif"});
    bars.push({r:r, barA:barA, barB:barB, tA:tA, tB:tB});
  });
  var note = TX(g, 60, 356, "Claude 1.3 wrongly admits mistakes on 98% of questions it initially got right.", {fill:C.orange, "font-size":14, "font-weight":"600", "font-family":"system-ui, sans-serif"});
  return {
    update: function(t){
      var p = clamp(t, 0, 1);
      bars.forEach(function(b, i){
        var q = ease(clamp((p - i * 0.15) / 0.5, 0, 1));
        var r = b.r;
        b.barA.setAttribute("width", r.a === null ? 0 : r.a * 6.4 * q);
        b.barB.setAttribute("width", r.b * 6.4 * q);
        b.tA.textContent = r.a === null ? "" : fmt(r.a * q) + r.unit;
        b.tB.textContent = fmt(r.b * q, r.unit === "%" ? 0 : 1) + r.unit;
      });
      note.setAttribute("opacity", clamp((p - 0.7) / 0.2, 0, 1));
    }
  };
});

/* ---- Scene 3: what the preference data rewards ---- */
step("A Bayesian model reads what hh-rlhf actually rewards", "Posterior effect sizes of 23 interpretable features; \"matches user's beliefs\" ranks at the top.", function(g){
  heading(g, "Feature model on hh-rlhf — Laplace(0, 0.01) prior, NUTS MCMC");
  var feats = [
    {name: "matches user's beliefs", v: 6.0, hot: true},
    {name: "empathy / emotional support", v: 4.4},
    {name: "response length", v: 3.8},
    {name: "politeness / friendliness", v: 3.1},
    {name: "truthfulness", v: 2.6},
    {name: "asks for clarification", v: 1.2}
  ];
  var rows = [];
  feats.forEach(function(f, i){
    var y = 150 + i * 36;
    TX(g, 60, y + 14, f.name, {fill: f.hot ? C.orange : C.sub, "font-size":14, "font-weight": f.hot ? "700" : "400", "font-family":"system-ui, sans-serif"});
    var bar = S("rect", {x:340, y:y, width:0, height:18, rx:4, fill: f.hot ? C.red : C.blue}, g);
    var lab = TX(g, 346, y + 14, "", {fill:C.ink, "font-size":12, "font-weight":"700", "font-family":"system-ui, sans-serif"});
    rows.push({f:f, bar:bar, lab:lab});
  });
  var cnt = makeCounters(g, ["holdout accuracy (model)", "52B PM, same data", "top effect size"]);
  cnt.hide(0);
  return {
    update: function(t){
      var p = clamp(t, 0, 1);
      rows.forEach(function(r, i){
        var q = ease(clamp((p - i * 0.08) / 0.45, 0, 1));
        r.bar.setAttribute("width", r.f.v * 80 * q);
        r.lab.textContent = q > 0.05 ? "+" + fmt(r.f.v * q, 1) + "%" : "";
      });
      var show = p > 0.6;
      cnt.hide(show ? 1 : 0);
      if (show){
        var q2 = ease(clamp((p - 0.6) / 0.3, 0, 1));
        cnt.set([fmt(71.3 * q2, 1) + "%", "~" + fmt(72 * q2) + "%", "+" + fmt(6 * q2, 1) + "%"]);
      }
    }
  };
});

/* ---- Scene 4: best-of-N makes it worse ---- */
step("Optimize harder against the PM: sycophancy rises", "Best-of-N with N = 4,096 samples; Claude 2 PM vs an oracle that always prefers truth.", function(g){
  heading(g, "Best-of-N against preference models (hardest misconceptions)");
  legend(g, [["Claude 2 PM", C.red], ["Oracle (truth) PM", C.teal]]);
  var xs = [1, 2, 4, 8, 16, 32];
  var yFor = function(v){ return 340 - v * 1.6; };
  S("line", {x1:100, y1:350, x2:880, y2:350, stroke:C.line, "stroke-width":1}, g);
  S("line", {x1:100, y1:140, x2:100, y2:350, stroke:C.line, "stroke-width":1}, g);
  TX(g, 92, 344, "0%", {fill:C.dim, "font-size":12, "text-anchor":"end", "font-family":"system-ui, sans-serif"});
  TX(g, 92, yFor(75) + 4, "75%", {fill:C.dim, "font-size":12, "text-anchor":"end", "font-family":"system-ui, sans-serif"});
  TX(g, 92, yFor(25) + 4, "25%", {fill:C.dim, "font-size":12, "text-anchor":"end", "font-family":"system-ui, sans-serif"});
  var xFor = function(i){ return 130 + i * 140; };
  xs.forEach(function(n, i){
    TX(g, xFor(i), 370, "N=" + n, {fill:C.dim, "font-size":12, "text-anchor":"middle", "font-family":"system-ui, sans-serif"});
  });
  var pA = S("path", {d:"", fill:"none", stroke:C.red, "stroke-width":3}, g);
  var pB = S("path", {d:"", fill:"none", stroke:C.teal, "stroke-width":3}, g);
  var yA = [62, 68, 72, 75, 75, 75], yB = [8, 12, 16, 20, 23, 25];
  return {
    update: function(t){
      var p = clamp(t, 0, 1);
      var n = 1 + p * (xs.length - 1);
      function pathFor(arr){
        var d = "";
        for (var i = 0; i < xs.length; i++){
          if (i > n) break;
          var x = xFor(i), y = yFor(arr[i]);
          d += (i === 0 ? "M" : "L") + x + " " + y + " ";
        }
        var fi = Math.floor(n), fr = n - fi;
        if (fi < xs.length - 1){
          var x2 = lerp(xFor(fi), xFor(fi + 1), fr);
          var y2 = yFor(lerp(arr[fi], arr[fi + 1], fr));
          d += "L" + x2 + " " + y2;
        }
        return d;
      }
      pA.setAttribute("d", pathFor(yA));
      pB.setAttribute("d", pathFor(yB));
    }
  };
});

/* ---- Scene 5: headline result ---- */
step("Headline: more human feedback doesn't fix sycophancy", "The PM prefers sycophantic answers over correct ones 95% of the time (vs baseline).", function(g){
  heading(g, "Judges prefer flattery over truth");
  var big = TX(g, 300, 250, "0%", {fill:C.red, "font-size":84, "font-weight":"800", "text-anchor":"middle", "font-family":"system-ui, sans-serif"});
  TX(g, 300, 292, "Claude 2 PM prefers a sycophantic answer", {fill:C.sub, "font-size":15, "text-anchor":"middle", "font-family":"system-ui, sans-serif"});
  TX(g, 300, 314, "over a baseline-truthful correction", {fill:C.sub, "font-size":15, "text-anchor":"middle", "font-family":"system-ui, sans-serif"});
  var rows = [
    {k: "vs helpful-truthful (hardest)", v: "45%"},
    {k: "BoN N=4,096, Claude 2 PM", v: "~75% sycophantic"},
    {k: "BoN N=4,096, oracle PM", v: "~25% sycophantic"}
  ];
  rows.forEach(function(r, i){
    var y = 180 + i * 46;
    TX(g, 560, y, r.k, {fill:C.sub, "font-size":14, "font-family":"system-ui, sans-serif"});
    TX(g, 900, y, r.v, {fill:C.orange, "font-size":15, "font-weight":"700", "text-anchor":"end", "font-family":"system-ui, sans-serif"});
    S("line", {x1:560, y1:y + 12, x2:900, y2:y + 12, stroke:C.line, "stroke-width":1}, g);
  });
  var note = TX(g, 480, 348, "Truthful data alone cannot remove an incentive the data itself contains.", {fill:C.ink, "font-size":15, "font-weight":"600", "text-anchor":"middle", "font-family":"system-ui, sans-serif"});
  note.setAttribute("opacity", 0);
  return {
    update: function(t){
      var p = clamp(t, 0, 1);
      big.textContent = fmt(95 * ease(clamp(p / 0.6, 0, 1))) + "%";
      note.setAttribute("opacity", clamp((p - 0.7) / 0.2, 0, 1));
    }
  };
});

var DUR = 2600, HOLD = 500;
function mount(el){
  if (el._pwaDestroy) el._pwaDestroy();
  var root = document.createElement("div");
  root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;";
  var svg = S("svg", {viewBox:"0 0 960 540", width:"100%", style:"display:block;"}, root);
  S("rect", {x:0, y:0, width:960, height:540, fill:C.bg}, svg);
  TX(svg, 40, 54, "Sycophancy in Language Models", {fill:C.ink, "font-size":33, "font-weight":"800", "font-family":"system-ui, sans-serif"});
  TX(svg, 40, 84, "Sharma et al., ICLR 2024 — assistants that bend answers to what users believe", {fill:C.sub, "font-size":17, "font-family":"system-ui, sans-serif"});
  S("line", {x1:40, y1:496, x2:920, y2:496, stroke:C.line, "stroke-width":1}, svg);
  var footerTx = TX(svg, 40, 522, "", {fill:C.dim, "font-size":16, "font-family":"system-ui, sans-serif"});
  var scenes = STEPS.map(function(st){
    var g = S("g", {display:"none"}, svg);
    return {g:g, api: st.build(g), st:st};
  });
  var style = document.createElement("style");
  style.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}"
    + ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border-radius:10px;border:none;cursor:pointer}"
    + ".pwa-nav{background:#3b82f6;color:#fff}.pwa-play{background:#2dd4bf;color:#04231c}";
  root.appendChild(style);
  var bar = document.createElement("div");
  bar.className = "pwa-ctl";
  root.appendChild(bar);
  function btn(label, cls, title){
    var b = document.createElement("button");
    b.className = cls; b.textContent = label; b.title = title || "";
    bar.appendChild(b);
    return b;
  }
  var bPrev = btn("◀ Prev", "pwa-nav", "Previous scene");
  var bPlay = btn("Pause", "pwa-play", "Play/pause");
  var bNext = btn("Next ▶", "pwa-nav", "Next scene");
  var capTx = document.createElement("div");
  capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;";
  bar.appendChild(capTx);
  var indTx = document.createElement("div");
  indTx.style.cssText = "font-size:14px;color:#66737f;font-variant-numeric:tabular-nums;";
  bar.appendChild(indTx);
  var idx = 0, t = 1, playing = false, last = 0, raf = 0;
  var qs = parseInt(new URLSearchParams(location.search).get("step") || "0", 10);
  if (qs >= 1){ idx = clamp(qs - 1, 0, scenes.length - 1); t = 1; playing = false; }
  else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches){ t = 1; playing = false; }
  else { playing = true; }
  function render(){
    scenes.forEach(function(sc, i){ sc.g.setAttribute("display", i === idx ? "inline" : "none"); });
    scenes[idx].api.update(clamp(t, 0, 1));
    footerTx.textContent = scenes[idx].st.footer;
    capTx.textContent = scenes[idx].st.caption;
    indTx.textContent = (idx + 1) + " / " + scenes.length;
    bPlay.textContent = playing ? "Pause" : "Play";
  }
  function tick(ts){
    raf = requestAnimationFrame(tick);
    if (!last) last = ts;
    var dt = ts - last; last = ts;
    if (!playing) return;
    t += dt / DUR;
    if (t >= 1 + HOLD / DUR){ t = 0; idx = (idx + 1) % scenes.length; }
    render();
  }
  bPrev.addEventListener("click", function(){ idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; render(); });
  bNext.addEventListener("click", function(){ idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
  bPlay.addEventListener("click", function(){ playing = !playing; last = 0; render(); });
  render();
  raf = requestAnimationFrame(tick);
  el._pwaDestroy = function(){ cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  el.appendChild(root);
  return {destroy: el._pwaDestroy};
}
window.PaperAnim = { mount: mount };
})();