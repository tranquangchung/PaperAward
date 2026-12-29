/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/librimix-arxiv2020.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* helpers */
function box(g,x,y,w,h,label,col,fs){
  var bg=S("g",{opacity:0},g);
  S("rect",{x:x,y:y,width:w,height:h,rx:8,fill:"#161d26",stroke:col,"stroke-width":1.5},bg);
  TX(bg,x+w/2,y+h/2+5,label,{"font-size":fs||13,fill:C.ink,"text-anchor":"middle"});
  return bg;
}
function fadeN(nodes,t){var n=nodes.length, stag=n>1?0.62/(n-1):0; for(var i=0;i<n;i++){nodes[i].setAttribute("opacity", ease(clamp((t-i*stag)/0.25,0,1)));}}
function spikes(g,x,y,w,col,seed,amp){
  var d="M"+x+" "+y, n=46;
  for(var i=1;i<=n;i++){
    var px=x+w*i/n;
    var a=(Math.abs(Math.sin(i*1.9+seed)*Math.cos(i*0.61+seed*2))*amp)+1.5;
    d+=" L"+(px-2)+" "+(y-a)+" L"+px+" "+(y+a)+" L"+(px+2)+" "+(y-a);
  }
  d+=" L"+(x+w)+" "+y;
  return S("path",{d:d,fill:"none",stroke:col,"stroke-width":1.4},g);
}
function chunks(g,x,y,w,segs,cols){
  var r=S("g",{opacity:0},g);
  for(var i=0;i<segs.length;i++){
    var s=segs[i];
    S("rect",{x:x+w*s[0],y:y,width:Math.max(4,w*(s[1]-s[0])),height:10,rx:5,fill:cols[i],opacity:0.85},r);
  }
  return r;
}
function hbar(g,x,y,wmax,frac,col,label){
  var bg=S("g",{opacity:0},g);
  S("rect",{x:x,y:y,width:wmax*frac,height:18,rx:4,fill:col},bg);
  TX(bg,x+wmax*frac+8,y+14,label,{fill:C.ink,"font-size":12});
  return bg;
}

/* Scene 1: the saturated reference benchmark */
step("Separation models scored near-perfectly on wsj0-2mix - yet dropped sharply on other, similar datasets", "The problem", function(svg){
  TX(svg,60,116,"the reference corpus, wsj0-2mix:",{fill:C.dim,"font-size":13});
  var a=box(svg,60,124,270,26,"WSJ0: 30 h, 119 spk, 5k words",C.red,12);
  var g1=S("g",{opacity:0},svg);
  S("rect",{x:60,y:158,width:270,height:80,rx:10,fill:"#10151c",stroke:C.line},g1);
  var w1=spikes(g1,75,183,240,C.orange,1,16);
  var w2=spikes(g1,75,213,240,C.blue,4,16);
  TX(g1,195,256,"fully overlapping pairs",{fill:C.sub,"font-size":11.5,"text-anchor":"middle"});
  var b1=TX(svg,60,288,"models separate it almost perfectly",{fill:C.teal,"font-size":13.5});
  var b2=TX(svg,60,314,"benchmark saturated -> what next?",{fill:C.dim,"font-size":13});
  var c1=box(svg,420,132,300,60,"train on wsj0-2mix, test elsewhere",C.violet,12.5);
  var c2=TX(svg,420,220,"performance drops:",{fill:C.sub,"font-size":13});
  var c3=TX(svg,420,248,"-4 dB on other corpora",{fill:C.red,"font-size":15,"font-weight":"bold"});
  var c4=TX(svg,420,276,"shared train/val speakers hide overfitting",{fill:C.dim,"font-size":12});
  var msg=TX(svg,480,350,"the corpus, not the architecture, was the bottleneck",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold"});
  var msg2=TX(svg,480,384,"LibriMix: an open rebuild on LibriSpeech + WHAM! noise",{fill:C.teal,"font-size":13.5,"text-anchor":"middle"});
  var nodes=[a,g1,b1,b2,c1,c2,c3,c4,msg,msg2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: the mixing recipe */
step("Utterances are scaled by perceived loudness (LUFS), noise is added, and mixtures are cut in min or max mode", "Mixing recipe", function(svg){
  TX(svg,60,112,"how every LibriMix mixture is built:",{fill:C.dim,"font-size":12.5});
  var steps=[["1 sample 2-3 utterances, distinct speakers",C.blue],["2 scale each to U(-25, -33) LUFS",C.teal],["3 noisy: add WHAM! noise at U(-38, -30) LUFS",C.orange],["4 sum waveforms, min or max length",C.violet]];
  var bs=[];
  for(var i=0;i<4;i++){ bs.push(box(svg,60,128+i*54,420,42,steps[i][0],steps[i][1],12.5)); }
  var g2=S("g",{opacity:0},svg);
  S("rect",{x:520,y:128,width:250,height:96,rx:10,fill:"#10151c",stroke:C.line},g2);
  var lu=spikes(g2,535,160,220,C.orange,2,14);
  var ln=spikes(g2,535,196,220,C.slate,7,8);
  TX(g2,645,238,"speech loud vs quiet noise",{fill:C.sub,"font-size":11,"text-anchor":"middle"});
  var n1=TX(svg,520,252,"why LUFS, not power SNR:",{fill:C.sub,"font-size":12.5});
  var n2=TX(svg,520,276,"silence-invariant, matches perception,",{fill:C.ink,"font-size":12.5});
  var n3=TX(svg,520,298,"power SNR can bury a speaker in silence",{fill:C.red,"font-size":12});
  var r1=TX(svg,60,360,"resulting SNRs:  clean ~ N(0, 4.1 dB)   noisy ~ N(-2, 3.6 dB)",{fill:C.teal,"font-size":13});
  var r2=TX(svg,60,390,"vs wsj0-2mix: hard uniform 0-5 dB window, 119 speakers",{fill:C.dim,"font-size":12.5});
  var nodes=[bs[0],bs[1],bs[2],bs[3],g2,n1,n2,n3,r1,r2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: the dataset family */
step("One recipe, six open datasets: dense 2/3-speaker mixtures, sparse overlap tests, and a held-out VCTK set", "Dataset family", function(svg){
  TX(svg,60,112,"released splits (utterances / hours):",{fill:C.dim,"font-size":12.5});
  var rows=[["Libri2Mix train-360","50,800 / 212 h",C.teal],["Libri2Mix train-100","13,900 / 58 h",C.teal],["Libri2Mix dev + test","3,000 / 11 h each",C.blue],["Libri3Mix train-360 / train-100","33,900 / 146 h, 9,300 / 40 h",C.violet],["SparseLibri2Mix + 3Mix test","3,000 / 6 h each",C.orange],["VCTK-2mix test (108 unseen speakers)","3,000 / 9 h",C.red]];
  var ns=[];
  for(var i=0;i<6;i++){
    var y=128+i*46;
    ns.push(box(svg,60,y,430,36,rows[i][0],rows[i][2],12));
    ns.push(TX(svg,510,y+23,rows[i][1],{fill:C.ink,"font-size":12.5}));
  }
  var f1=TX(svg,60,420,"train-360 vs train-100: corpus size is an experimental factor",{fill:C.sub,"font-size":12.5});
  var f2=TX(svg,60,444,"VCTK speakers appear in no training split -> honest generalization test",{fill:C.teal,"font-size":12.5});
  var nodes=ns.concat([f1,f2]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 4: sparse overlap */
step("Real conversation rarely overlaps fully: SparseLibriMix packs sub-utterances at 0 to 100% overlap", "Sparse overlap", function(svg){
  TX(svg,60,110,"three speakers, three overlap regimes (waveform chunks):",{fill:C.dim,"font-size":12.5});
  var cols=[C.orange,C.blue,C.green||"#39d98a"];
  var regimes=[["0% overlap",[[0,0.3],[0.35,0.65],[0.7,1.0]]],["40% overlap",[[0,0.5],[0.3,0.8],[0.55,1.0]]],["100% overlap",[[0,1],[0,1],[0,1]]]];
  var ns=[];
  for(var r=0;r<3;r++){
    var y=140+r*86;
    ns.push(TX(svg,60,y+14,regimes[r][0],{fill:C.ink,"font-size":13}));
    ns.push(chunks(svg,180,y,560,regimes[r][1],cols));
  }
  var n1=TX(svg,60,360,"sub-utterances cut with the Montreal Forced Aligner, packed to 15 s",{fill:C.sub,"font-size":12.5});
  var n2=TX(svg,60,386,"500 mixtures per overlap level: 0, 20, 40, 60, 80, 100%",{fill:C.sub,"font-size":12.5});
  var n3=TX(svg,60,412,"higher overlap -> lower SI-SDRi, for every model",{fill:C.teal,"font-size":12.5});
  var nodes=ns.concat([n1,n2,n3]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: network vs oracle masks */
step("On clean 2-speaker mixtures Conv-TasNet beats ideal masks; on 3 speakers the oracles still win", "Benchmark (16k max)", function(svg){
  TX(svg,60,112,"SI-SDRi (dB), Conv-TasNet vs ideal masks, 16k max test:",{fill:C.dim,"font-size":12.5});
  var groups=[["2 speakers clean",[[ "IRM",14.1,C.blue],["IBM",14.5,C.violet],["Conv-TasNet",16.0,C.teal]]],["3 speakers clean",[["IRM",14.5,C.blue],["IBM",14.9,C.violet],["Conv-TasNet",13.0,C.teal]]]];
  var ns=[];
  for(var g=0;g<2;g++){
    var y0=140+g*130;
    ns.push(TX(svg,60,y0+10,groups[g][0],{fill:C.ink,"font-size":13.5,"font-weight":"bold"}));
    for(var b=0;b<3;b++){
      var y=y0+26+b*28;
      var pair=hbar(svg,190,y,420,groups[g][1][b][1]/16.5,groups[g][1][b][2],groups[g][1][b][0]+"  "+groups[g][1][b][1].toFixed(1));
      ns=ns.concat(pair);
    }
  }
  var w1=TX(svg,60,402,"2spk: 16.0 dB beats IBM 14.5 and IRM 14.1",{fill:C.teal,"font-size":13});
  var w2=TX(svg,60,428,"3spk: 13.0 dB falls short of IBM 14.9 - oracle headroom remains",{fill:C.red,"font-size":13});
  var nodes=ns.concat([w1,w2]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 6: headline - the generalization gap */
step("Trained on LibriMix, Conv-TasNet loses 0.8 dB on WHAM!; trained on WHAM! it loses 4 dB on LibriMix", "Headline result", function(svg){
  TX(svg,60,112,"cross-dataset SI-SDR drops of Conv-TasNet (clean and noisy):",{fill:C.dim,"font-size":12.5});
  var cards=[["WHAM! train  ->  LibriMix test","-4 dB",C.red,"poor generalization"],["LibriMix train  ->  WHAM! test","-0.8 dB",C.teal,"close to in-domain"],["WHAM! train  ->  VCTK-2mix","-3 to -4 dB",C.red,"vs train-360 models"]];
  var ns=[];
  for(var i=0;i<3;i++){
    var y=140+i*80;
    ns.push(box(svg,60,y,430,52,cards[i][0],C.slate,12.5));
    ns.push(TX(svg,520,y+34,cards[i][1],{fill:cards[i][2],"font-size":20,"font-weight":"bold"}));
    ns.push(TX(svg,668,y+34,cards[i][3],{fill:C.sub,"font-size":12.5}));
  }
  var m1=TX(svg,480,400,"diverse open data buys generalization",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold"});
  var m2=TX(svg,480,432,"train-360 beats train-100 and WHAM! on every test set",{fill:C.teal,"font-size":13,"text-anchor":"middle"});
  var nodes=ns.concat([m1,m2]);
  return {update:function(t){ fadeN(nodes,t); }};
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "LibriMix: An Open-Source Dataset for Generalizable Speech Separation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cosentino et al. (Inria, 2020): rebuild the separation benchmark on 470 h of open speech", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
