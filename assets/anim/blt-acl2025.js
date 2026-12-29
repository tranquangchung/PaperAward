/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/blt-acl2025.js"></script>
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
function hbar(g,x,y,wmax,frac,col,label){
  var bg=S("g",{opacity:0},g);
  S("rect",{x:x,y:y,width:wmax*frac,height:18,rx:4,fill:col},bg);
  TX(bg,x+wmax*frac+8,y+14,label,{fill:C.ink,"font-size":12});
  return bg;
}

/* Scene 1: tokens spend the same compute everywhere */
step("Tokenizers freeze a vocabulary before training, so every token costs the same compute - but text is not equally predictable", "The problem", function(svg){
  TX(svg,60,112,"a Llama-3 style BPE stream: 128K vocab, fixed token size 4.4 bytes",{fill:C.dim,"font-size":12.5});
  var toks=S("g",{opacity:0},svg);
  var ws=[64,52,70,58,66,50,72,60,64,56];
  var x=60;
  for(var i=0;i<10;i++){
    S("rect",{x:x,y:126,width:ws[i],height:26,rx:5,fill:C.blue,opacity:0.75},toks);
    x+=ws[i]+6;
  }
  TX(toks,480,170,"one global-transformer step per token, everywhere",{fill:C.sub,"font-size":12,"text-anchor":"middle"});
  var e1=TX(svg,60,204,"predictable filler words and plot twists cost identically",{fill:C.red,"font-size":13});
  var e2=TX(svg,60,230,"byte models were too slow: sequences 3-4x longer",{fill:C.dim,"font-size":13});
  var fix=box(svg,60,258,560,40,"BLT: group bytes into patches sized by next-byte entropy",C.teal,13);
  var note=TX(svg,60,320,"big transformer runs once per patch, not per byte or per token",{fill:C.ink,"font-size":13.5});
  var nodes=[toks,e1,e2,fix,note];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: entropy patching */
step("A small 100M byte LM scores next-byte entropy; a patch starts where entropy crosses the threshold", "Entropy patching", function(svg){
  TX(svg,60,110,"illustrative entropy trace of one sentence (toy values):",{fill:C.dim,"font-size":12.5});
  var H=[0.1,0.2,0.3,0.85,0.25,0.2,0.7,0.3,0.15,0.9,0.2,0.25];
  var words=["Ge","or","ge ","R.","R."," M","ar","ti","n is"," a"," na","me."];
  var bw=44, x0=70, y0=200, hmax=90;
  var bars=S("g",{opacity:0},svg);
  for(var i=0;i<H.length;i++){
    S("rect",{x:x0+i*bw,y:y0-H[i]*hmax,width:26,height:H[i]*hmax,rx:3,fill:H[i]>0.6?C.red:C.blue,opacity:0.8},bars);
  }
  var th=S("g",{opacity:0},svg);
  S("line",{x1:x0-10,y1:y0-0.6*hmax,x2:x0+12*bw+10,y2:y0-0.6*hmax,stroke:C.red,"stroke-width":1.5,"stroke-dasharray":"5 4"},th);
  TX(th,x0+12*bw+16,y0-0.6*hmax+4,"theta_g = 0.6",{fill:C.red,"font-size":12});
  TX(th,58,y0+4,"0",{fill:C.dim,"font-size":11});
  var lab=S("g",{opacity:0},svg);
  for(var j=0;j<words.length;j++){ TX(lab,x0+j*bw+2,y0+18,words[j],{fill:C.sub,"font-size":10.5}); }
  var bounds=S("g",{opacity:0},svg);
  var starts=[0,3,6,9];
  for(var k=0;k<starts.length;k++){
    S("line",{x1:x0+starts[k]*bw-4,y1:110,x2:x0+starts[k]*bw-4,y2:y0+26,stroke:C.violet,"stroke-width":1.5},bounds);
  }
  var br=S("g",{opacity:0},svg);
  var segs=[[0,3,"patch 1: easy"],[3,6,"patch 2: name"],[6,9,"patch 3"],[9,12,"patch 4: hard"]];
  for(var m=0;m<segs.length;m++){
    var sx=x0+segs[m][0]*bw-4, ex=x0+segs[m][1]*bw-4;
    S("rect",{x:sx,y:246,width:ex-sx,height:16,rx:4,fill:C.violet,opacity:0.35},br);
    TX(br,(sx+ex)/2,258,segs[m][2],{fill:C.ink,"font-size":10.5,"text-anchor":"middle"});
  }
  var msg=TX(svg,60,300,"4 patches for 12 bytes: the global model wakes up only 4 times",{fill:C.teal,"font-size":13.5});
  var msg2=TX(svg,60,326,"boundaries are incremental: a prefix never re-segments",{fill:C.dim,"font-size":12.5});
  var nodes=[bars,th,lab,bounds,br,msg,msg2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: architecture */
step("Three modules: a light encoder pools bytes into patches, a big latent transformer thinks, a light decoder writes bytes", "Architecture", function(svg){
  var mods=[["raw bytes",C.slate],["local encoder\nbyte + hash n-gram emb (n=3-8)\ncross-attn pools bytes -> patch",C.blue],["latent global transformer\nthe bulk of FLOPs\nblock-causal, one step per patch",C.teal],["local decoder\nbyte queries attend patch k/v\nrestores byte-level output",C.orange],["next bytes",C.slate]];
  var ys=[120,160,224,288,352];
  var ns=[];
  for(var i=0;i<5;i++){
    var lines=mods[i][0].split("\n");
    var g=S("g",{opacity:0},svg);
    var h=lines.length>1?50:26;
    S("rect",{x:60,y:ys[i],width:560,height:h,rx:8,fill:"#161d26",stroke:mods[i][1],"stroke-width":1.5},g);
    for(var L=0;L<lines.length;L++){
      TX(g,340,ys[i]+(lines.length>1?15+L*14:17),lines[L],{fill:L==0?C.ink:C.sub,"font-size":L==0?12.5:11,"text-anchor":"middle"});
    }
    ns.push(g);
    if(i<4){ var ag=S("g",{opacity:0},svg); arrow(ag,340,ys[i]+h+2,340,ys[i+1]-2,C.dim); ns.push(ag); }
  }
  var side=TX(svg,660,240,"l_E, l_D << l_G",{fill:C.dim,"font-size":12.5});
  var side2=TX(svg,660,262,"cost tracks patch count",{fill:C.dim,"font-size":12.5});
  ns.push(side,side2);
  return {update:function(t){ fadeN(ns,t); }};
});

/* Scene 4: patch size is an inference dial */
step("Inference FLOPs per byte fall as patches grow; the savings are reinvested into a larger global model", "The patch-size dial", function(svg){
  TX(svg,60,112,"relative inference FLOPs per byte (1 / average patch size):",{fill:C.dim,"font-size":12.5});
  var rows=[["ps = 4.5 (bpe-like)",1.0,C.blue,"1.00x"],
            ["ps = 6",0.75,C.teal,"0.75x"],
            ["ps = 8",0.56,C.orange,"0.56x  (~50% saved)"]];
  var ns=[];
  for(var i=0;i<3;i++){
    ns.push(TX(svg,60,150+i*54,rows[i][0],{fill:C.sub,"font-size":12.5}));
    ns.push(hbar(svg,240,136+i*54,420,rows[i][1],rows[i][2],rows[i][3]));
  }
  var m=TX(svg,60,330,"fixed inference budget: longer patches free FLOPs to grow the latent transformer",{fill:C.ink,"font-size":13.5});
  var m2=TX(svg,60,356,"ps=8 at 8B: 6.6B non-embedding params vs 3.6B for Llama 3 bpe (1.7x)",{fill:C.dim,"font-size":12.5});
  ns.push(m,m2);
  return {update:function(t){ fadeN(ns,t); }};
});

/* Scene 5: robustness bars */
step("On noisy input and character tasks, byte access wins by margins tokens cannot close with more data", "Robustness (Table 3)", function(svg){
  TX(svg,60,110,"8B models, 1T tokens: Llama 3 bpe vs BLT (accuracy %):",{fill:C.dim,"font-size":12.5});
  var rows=[["HellaSwag Noise Avg.",56.9,64.3],["CUTE Contains Char",0.0,55.9],["CUTE Orthography",43.1,52.4],["CUTE Spelling",1.1,99.9]];
  var ns=[];
  for(var i=0;i<4;i++){
    var y=140+i*58;
    ns.push(TX(svg,60,y+12,rows[i][0],{fill:C.sub,"font-size":12}));
    ns.push(hbar(svg,250,y-4,380,rows[i][1]/100,C.slate,rows[i][1].toFixed(1)));
    ns.push(hbar(svg,250,y+18,380,Math.max(rows[i][2]/100,0.004),C.teal,rows[i][2].toFixed(1)));
  }
  ns.push(TX(svg,640,136,"top: Llama 3, bottom: BLT",{fill:C.dim,"font-size":11.5}));
  var m=TX(svg,60,392,"Llama 3.1 with 16T tokens still trails BLT on Spelling and Contains Char",{fill:C.ink,"font-size":13});
  ns.push(m);
  return {update:function(t){ fadeN(ns,t); }};
});

/* Scene 6: headline crossover */
step("At a fixed inference budget, BLT's scaling trend overtakes BPE: crossover at 150B bytes (470m class) and 1T bytes (3.6B class)", "Headline result", function(svg){
  TX(svg,60,110,"bits-per-byte vs training bytes, fixed inference FLOPs (trend sketch):",{fill:C.dim,"font-size":12.5});
  var g=S("g",{opacity:0},svg);
  S("line",{x1:80,y1:330,x2:640,y2:330,stroke:C.line},g);
  S("line",{x1:80,y1:330,x2:80,y2:140,stroke:C.line},g);
  var bpe="M80 160 C 240 176, 400 200, 640 236";
  var blt="M80 210 C 240 236, 400 262, 640 300";
  S("path",{d:bpe,fill:"none",stroke:C.slate,"stroke-width":2.5},g);
  S("path",{d:blt,fill:"none",stroke:C.teal,"stroke-width":2.5},g);
  TX(g,646,240,"BPE",{fill:C.slate,"font-size":12});
  TX(g,646,304,"BLT ps=8",{fill:C.teal,"font-size":12});
  TX(g,360,352,"training bytes (log scale)",{fill:C.dim,"font-size":11.5,"text-anchor":"middle"});
  TX(g,64,240,"bpb",{fill:C.dim,"font-size":11.5,"text-anchor":"end"});
  var x1=S("g",{opacity:0},svg);
  S("line",{x1:300,y1:140,x2:300,y2:330,stroke:C.violet,"stroke-width":1.2,"stroke-dasharray":"4 4"},x1);
  TX(x1,300,372,"crossover 150B",{fill:C.violet,"font-size":11.5,"text-anchor":"middle"});
  var x2=S("g",{opacity:0},svg);
  S("line",{x1:500,y1:140,x2:500,y2:330,stroke:C.violet,"stroke-width":1.2,"stroke-dasharray":"4 4"},x2);
  TX(x2,500,372,"crossover 1T",{fill:C.violet,"font-size":11.5,"text-anchor":"middle"});
  var m=TX(svg,724,200,"small class 470m:",{fill:C.sub,"font-size":12});
  var m2=TX(svg,724,220,"BPE best at 50B",{fill:C.dim,"font-size":11.5});
  var m3=TX(svg,724,252,"large class 3.6B:",{fill:C.sub,"font-size":12});
  var m4=TX(svg,724,272,"BPE optimal at 400B",{fill:C.dim,"font-size":11.5});
  var m5=TX(svg,724,304,"BLT wins beyond,",{fill:C.teal,"font-size":12.5});
  var m6=TX(svg,724,322,"both classes",{fill:C.teal,"font-size":12.5});
  var nodes=[g,x1,x2,m,m2,m3,m4,m5,m6];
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
    TX(svg, 40, 54, "Byte Latent Transformer: Patches Scale Better Than Tokens", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Pagnoni et al. (ACL 2025): entropy-sized patches beat fixed tokens at 8B scale", { "font-size": 16, fill: C.sub });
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
