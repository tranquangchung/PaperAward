/* Prompt-aligned Gradient for Prompt Tuning (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/promptalign-iccv2023.js"></script>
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
function fadeN(nodes,t){var n=nodes.length, stag=n>1?0.62/(n-1):0; for(var i=0;i<n;i++){nodes[i].setAttribute("opacity", ease(clamp((t-i*stag)/0.25,0,1)));}}
function arw(g,x1,y1,x2,y2,col,dash){var ag=S("g",{opacity:0},g); arrow(ag,x1,y1,x2,y2,col,dash); return ag;}
function dot(g,x,y,r,col){return S("circle",{cx:x,cy:y,r:r,fill:col},g);}
function box(g,x,y,w,h,label,col,fs){
  var bg=S("g",{opacity:0},g);
  S("rect",{x:x,y:y,width:w,height:h,rx:8,fill:"#161d26",stroke:col,"stroke-width":1.5},bg);
  TX(bg,x+w/2,y+h/2+5,label,{"font-size":fs||13,fill:C.ink,"text-anchor":"middle"});
  return bg;
}

/* Scene 1: the failure - CoOp collapses below zero-shot at 1 shot */
step("With 1 shot per class, CoOp's tuned prompt ends up WORSE than untouched zero-shot CLIP", "The failure ProGrad fixes", function(svg){
  var ttl=TX(svg,290,135,"Few-shot accuracy during training (1 shot / class)",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold"});
  S("line",{x1:120,y1:400,x2:470,y2:400,stroke:C.line,"stroke-width":1.5},svg);
  S("line",{x1:120,y1:400,x2:120,y2:160,stroke:C.line,"stroke-width":1.5},svg);
  TX(svg,295,425,"training steps",{fill:C.dim,"font-size":13,"text-anchor":"middle"});
  var zs=S("line",{x1:120,y1:280,x2:470,y2:280,stroke:C.dim,"stroke-width":2,"stroke-dasharray":"7 6",opacity:0},svg);
  var zsl=TX(svg,478,285,"zero-shot CLIP",{fill:C.dim,"font-size":13,opacity:0});
  var coop=S("path",{d:"M120,398 L170,340 L220,300 L270,272 L320,296 L370,330 L420,352",fill:"none",stroke:C.red,"stroke-width":3,"stroke-linecap":"round",opacity:0},svg);
  var pro=S("path",{d:"M120,398 L170,335 L220,295 L270,265 L320,250 L370,243 L420,240",fill:"none",stroke:C.teal,"stroke-width":3,"stroke-linecap":"round",opacity:0},svg);
  var drop=dot(svg,420,352,5,C.red); drop.setAttribute("opacity",0);
  var lc=TX(svg,300,368,"CoOp: overfits the one sample",{fill:C.red,"font-size":14,opacity:0});
  var lp=TX(svg,285,225,"ProGrad: keeps improving",{fill:C.teal,"font-size":14,opacity:0});
  var note=S("g",{opacity:0},svg);
  S("rect",{x:560,y:170,width:340,height:190,rx:10,fill:"#161d26",stroke:C.red,"stroke-width":1.5},note);
  var nl=["Fig. 1: on StanfordCars and","OxfordPets, CoOp dips below","the zero-shot line as training","continues - the tuned prompt","destroys CLIP's knowledge.","ProGrad stays on top."];
  for(var ni=0;ni<nl.length;ni++) TX(note,580,204+ni*26,nl[ni],{fill:C.sub,"font-size":14});
  var sum=TX(svg,730,400,"16 samples should help. They hurt.",{fill:C.sub,"font-size":15,"text-anchor":"middle",opacity:0});
  var nodes=[ttl,zs,zsl,coop,pro,drop,lc,lp,note,sum];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: two gradients pull in different directions */
step("Tuning the prompt drags it two ways: fit the labels (Gd) vs drift from the teacher (Gg)", "Two gradients, one prompt", function(svg){
  var vx=box(svg,90,180,190,54,"context vectors v  (trainable)",C.teal,13);
  var vs=TX(svg,185,262,"the only trainable part of CLIP prompting",{fill:C.dim,"font-size":13,"text-anchor":"middle",opacity:0});
  var O=[560,320];
  var ax1=arw(svg,O[0],O[1],800,205,C.blue);
  var ax2=arw(svg,O[0],O[1],330,255,C.violet);
  var lblD=TX(svg,940,180,"Gd = grad of cross-entropy vs the few labels",{fill:C.blue,"font-size":14,"text-anchor":"end",opacity:0});
  var lblG=TX(svg,60,300,"Gg = grad of KL vs zero-shot CLIP (teacher)",{fill:C.violet,"font-size":14,opacity:0});
  var arc=S("path",{d:"M470,270 A110,110 0 0 1 660,362",fill:"none",stroke:C.orange,"stroke-width":2,"stroke-dasharray":"4 4",opacity:0},svg);
  var ang=TX(svg,478,212,"angle > 90 deg",{fill:C.orange,"font-size":14,opacity:0});
  var rule=S("g",{opacity:0},svg);
  S("rect",{x:300,y:408,width:600,height:64,rx:10,fill:"#161d26",stroke:C.orange,"stroke-width":1.5},rule);
  TX(rule,320,434,"Later steps:  Gd . Gg < 0  ->  the step fights what CLIP already knows",{fill:C.ink,"font-size":13});
  TX(rule,320,458,"Earlier steps:  Gd . Gg >= 0  ->  fine, keep the full step",{fill:C.ink,"font-size":13});
  var nodes=[vx,vs,ax1,ax2,lblD,lblG,arc,ang,rule];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: the projection - keep, or delete the conflicting part */
step("If the gradients agree keep the step; if they conflict, delete only the fighting component", "The one-line fix", function(svg){
  var l1=TX(svg,240,140,"case a: Gd . Gg >= 0  (angle < 90 deg)",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var O1=[150,360];
  var g1=arw(svg,O1[0],O1[1],400,360,C.violet);
  var d1=arw(svg,O1[0],O1[1],330,255,C.blue);
  var t1a=TX(svg,408,365,"Gg",{fill:C.violet,"font-size":14,opacity:0});
  var t1b=TX(svg,335,245,"Gd used as-is",{fill:C.blue,"font-size":13,opacity:0});
  var ok=TX(svg,250,410,"no projection needed",{fill:C.teal,"font-size":13,"text-anchor":"middle",opacity:0});
  var l2=TX(svg,700,140,"case b: Gd . Gg < 0  (angle > 90 deg)",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var O2=[610,360];
  var g2=arw(svg,O2[0],O2[1],860,360,C.violet);
  var d2=arw(svg,O2[0],O2[1],545,250,C.blue);
  var drop=S("line",{x1:545,y1:250,x2:672,y2:360,stroke:C.dim,"stroke-width":1.5,"stroke-dasharray":"5 5",opacity:0},svg);
  var pj=arw(svg,O2[0],O2[1],672,250,C.orange);
  var t2a=TX(svg,868,365,"Gg",{fill:C.violet,"font-size":14,opacity:0});
  var t2b=TX(svg,475,245,"Gd",{fill:C.blue,"font-size":14,opacity:0});
  var t2c=TX(svg,690,235,"G = Gd - (Gd . Gg / ||Gg||^2) Gg",{fill:C.orange,"font-size":13,opacity:0});
  var t2d=TX(svg,735,410,"orthogonal to the teacher, still fits the data",{fill:C.teal,"font-size":12,"text-anchor":"middle",opacity:0});
  var lam=TX(svg,480,468,"lambda = 1 by default, 0.8 at 16 shots, and lambda = 0 recovers CoOp exactly",{fill:C.sub,"font-size":14,"text-anchor":"middle",opacity:0});
  var nodes=[l1,g1,d1,t1a,t1b,ok,l2,g2,d2,drop,pj,t2a,t2b,t2c,t2d,lam];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 4: training pipeline */
step("Pipeline: both CLIP encoders stay frozen; every step tests and projects one gradient", "What actually gets trained", function(svg){
  var b1=box(svg,60,140,120,44,"image x",C.slate);
  var b2=box(svg,60,230,120,44,"frozen image enc",C.slate);
  var b3=box(svg,60,320,120,44,"feature f",C.slate);
  var v1=box(svg,250,140,170,44,"context v + class token",C.teal);
  var b4=box(svg,250,230,170,44,"frozen text enc",C.slate);
  var b5=box(svg,250,320,170,44,"prompts w_i",C.slate);
  var b6=box(svg,490,230,150,44,"softmax cos / tau",C.blue);
  var b7=box(svg,490,140,150,44,"p (tuned model)",C.blue);
  var b8=box(svg,490,320,150,44,"p_zs zero-shot",C.dim);
  var b9=box(svg,660,140,110,44,"L_ce  -> Gd",C.blue);
  var b10=box(svg,660,230,110,44,"L_kl -> Gg",C.violet);
  var b11=box(svg,700,320,110,44,"Gd . Gg >= 0 ?",C.orange);
  var b12=box(svg,700,410,110,44,"project",C.orange);
  var a1=arw(svg,120,184,120,230,C.dim); var a2=arw(svg,120,274,120,320,C.dim);
  var a3=arw(svg,335,184,335,230,C.dim); var a4=arw(svg,335,274,335,320,C.dim);
  var a5=arw(svg,420,342,490,272,C.dim); var a6=arw(svg,420,342,490,342,C.dim);
  var a7=arw(svg,640,242,640,190,C.blue); var a8=arw(svg,640,262,640,320,C.dim);
  var a9=arw(svg,640,162,660,162,C.blue);
  var a9b=arw(svg,640,252,660,252,C.violet);
  var a9c=arw(svg,640,330,663,278,C.dim);
  var gdPath=S("path",{d:"M770,162 L798,162 L798,300 L755,300",fill:"none",stroke:C.blue,"stroke-width":2,opacity:0},svg);
  var gdHead=arw(svg,755,300,755,318,C.blue);
  var ggHead=arw(svg,715,274,715,318,C.violet);
  var a15=arw(svg,755,364,755,410,C.orange);
  var back=S("path",{d:"M700,432 L200,432 L200,184 L250,162",fill:"none",stroke:C.teal,"stroke-width":2,"stroke-dasharray":"6 5",opacity:0},svg);
  var bl=TX(svg,450,455,"update v  (the only weights that move)",{fill:C.teal,"font-size":14,"text-anchor":"middle",opacity:0});
  var nodes=[b1,b2,b3,v1,b4,b5,b6,b7,b8,b9,b10,b11,b12,a1,a2,a3,a4,a5,a6,a7,a8,a9,a9b,a9c,gdPath,gdHead,ggHead,a15,back,bl];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: few-shot results */
step("Average over 11 datasets: ProGrad leads at every shot count, biggest win at 1 shot", "74.28 vs 73.49 at 16 shots", function(svg){
  var ttl=TX(svg,480,135,"Few-shot average accuracy over 11 datasets (M = 16)",{fill:C.ink,"font-size":16,"text-anchor":"middle","font-weight":"bold"});
  function y(v){ return 420-(v-55)*10.8; }
  var axis=S("line",{x1:140,y1:420,x2:820,y2:420,stroke:C.line,"stroke-width":1.5},svg);
  var data=[[1,"59.46","62.61",230],[4,"66.79","68.45",430],[16,"73.49","74.28",630]];
  var bars=[], labels=[ttl,axis];
  for(var i=0;i<data.length;i++){
    var d=data[i], x=d[3];
    labels.push(TX(svg,x,445,d[0]+" shot"+(d[0]>1?"s":""),{fill:C.ink,"font-size":14,"text-anchor":"middle","font-weight":"bold"}));
    var yv=y(parseFloat(d[1])), yp=y(parseFloat(d[2]));
    bars.push(S("rect",{x:x-52,y:yv,width:44,height:420-yv,rx:4,fill:C.slate},svg));
    bars.push(S("rect",{x:x+8,y:yp,width:44,height:420-yp,rx:4,fill:C.teal},svg));
    labels.push(TX(svg,x-30,yv-8,d[1],{fill:C.sub,"font-size":12,"text-anchor":"middle"}));
    labels.push(TX(svg,x+30,yp-8,d[2],{fill:C.teal,"font-size":12,"text-anchor":"middle"}));
  }
  var g1=TX(svg,230,300,"+3.2 pts",{fill:C.orange,"font-size":16,"text-anchor":"middle","font-weight":"bold"});
  var leg1=TX(svg,660,160,"gray = CoOp",{fill:C.sub,"font-size":13});
  var leg2=TX(svg,660,180,"teal = ProGrad",{fill:C.teal,"font-size":13});
  var gains=TX(svg,480,480,"1-shot gains vs CoOp: +9.5 FGVCAircraft, +6.9 EuroSAT, +5.1 Flowers102",{fill:C.dim,"font-size":13,"text-anchor":"middle"});
  var nodes=[g1,leg1,leg2,gains].concat(labels);
  for(var b=0;b<bars.length;b++){ bars[b].setAttribute("opacity",0); }
  return {update:function(t){
    for(var b=0;b<bars.length;b++){ bars[b].setAttribute("opacity", ease(clamp((t-0.15-0.05*b)/0.3,0,1))); }
    fadeN(nodes,t);
  }};
});

/* Scene 6: headline */
step("One dot product per step: better few-shot, robustness, and transfer - at zero inference cost", "Zhu et al., ICCV 2023", function(svg){
  var cards=[
    {x:110,v:"74.28",l:"avg @ 16 shots (CoOp 73.49)",c:C.teal},
    {x:340,v:"+3.2",l:"avg gain at 1 shot",c:C.orange},
    {x:570,v:"69.06",l:"base-to-new H (CoOp 65.58)",c:C.blue},
    {x:800,v:"57.36",l:"cross-dataset (CoOp 55.70)",c:C.violet}
  ];
  var nodes=[];
  for(var i=0;i<cards.length;i++){
    var cd=cards[i];
    var g=S("g",{opacity:0},svg);
    S("rect",{x:cd.x-95,y:170,width:190,height:130,rx:12,fill:"#161d26",stroke:cd.c,"stroke-width":1.5},g);
    TX(g,cd.x,235,cd.v,{"font-size":34,"font-weight":800,fill:cd.c,"text-anchor":"middle"});
    TX(g,cd.x,268,cd.l,{"font-size":12,fill:C.sub,"text-anchor":"middle"});
    nodes.push(g);
  }
  var line1=TX(svg,480,360,"No second model, no extra parameters, no inference overhead.",{fill:C.ink,"font-size":16,"text-anchor":"middle",opacity:0});
  var line2=TX(svg,480,392,"Works on ResNet-50, ResNet-101 and ViT-B/32; survives distribution shift and unseen classes.",{fill:C.sub,"font-size":14,"text-anchor":"middle",opacity:0});
  var line3=TX(svg,480,424,"ProGrad++ (ensemble teacher): 75.03 avg at 16 shots.",{fill:C.dim,"font-size":14,"text-anchor":"middle",opacity:0});
  nodes.push(line1,line2,line3);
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
    TX(svg, 40, 54, "Prompt-aligned Gradient for Prompt Tuning", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhu et al. (ICCV 2023): project conflicting gradients off the zero-shot direction - prompt tuning fixed", { "font-size": 16, fill: C.sub });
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
