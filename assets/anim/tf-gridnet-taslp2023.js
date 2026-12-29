/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/tf-gridnet-taslp2023.js"></script>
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
function mbox(g,x,y,w,h,lines,col,fs){
  var bg=S("g",{opacity:0},g);
  S("rect",{x:x,y:y,width:w,height:h,rx:8,fill:"#161d26",stroke:col,"stroke-width":1.5},bg);
  var y0=y+h/2-(lines.length-1)*8+5;
  for(var i=0;i<lines.length;i++){ TX(bg,x+w/2,y0+i*16,lines[i],{"font-size":fs||12.5,fill:C.ink,"text-anchor":"middle"}); }
  return bg;
}
function arrowG(svg,x1,y1,x2,y2,col){
  var ag=S("g",{opacity:0},svg);
  arrow(ag,x1,y1,x2,y2,col);
  return ag;
}

/* Scene 1: the problem */
step("Since 2019 time-domain separators led WSJ0-2mix; T-F models kept only one view of the spectrum", "The problem", function(svg){
  TX(svg,60,116,"WSJ0-2mix SI-SDRi (dB), no data augmentation - exact values from Table IV:",{fill:C.dim,"font-size":12.5});
  var rows=[[15.3,"Conv-TasNet 15.3 (5.1M)",C.slate],[20.4,"SepFormer 20.4 (26.0M)",C.slate],[21.1,"TFPSNet 21.1 (2.7M, T-F)",C.blue],[22.1,"QDPN 22.1 (200.0M)",C.slate],[23.5,"TF-GridNet 23.5 (14.5M, T-F)",C.teal]];
  var bars=[];
  for(var i=0;i<rows.length;i++){
    bars.push(hbar(svg,300,134+i*30,240,rows[i][0]/26.0,rows[i][2],rows[i][1]));
  }
  var p1=TX(svg,60,320,"masks are real-valued: they throw away the mixture's phase information",{fill:C.red,"font-size":13});
  var p2=TX(svg,60,346,"earlier T-F nets modelled full-band spectral structure or sub-band structure, never both",{fill:C.red,"font-size":13});
  var fix=box(svg,60,378,620,42,"TF-GridNet: every block runs a full-band module AND a sub-band module, plus attention",C.teal,13);
  var nodes=bars.concat([p1,p2,fix]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: one block, three modules */
step("A TF-GridNet block = intra-frame full-band module + sub-band temporal module + cross-frame attention", "One block", function(svg){
  var m1=mbox(svg,80,150,220,54,["Intra-frame full-band","(over frequency, per frame)"],C.violet);
  var m2=mbox(svg,380,150,220,54,["Sub-band temporal","(over time, shared weights)"],C.blue);
  var m3=mbox(svg,680,150,220,54,["Cross-frame","self-attention (L heads)"],C.teal);
  var a1=arrowG(svg,304,177,376,177,C.line);
  var a2=arrowG(svg,604,177,676,177,C.line);
  var emb=box(svg,80,270,220,44,"Embeddings D x T x F",C.slate,12.5);
  var a3=arrowG(svg,190,266,190,208,C.line);
  var out=box(svg,680,270,220,44,"R(b+1): to next block",C.slate,12.5);
  var a4=arrowG(svg,790,208,790,266,C.line);
  var res=S("g",{opacity:0},svg);
  S("path",{d:"M 190 318 L 190 350 L 900 350 L 900 292 L 904 292",stroke:C.dim,"stroke-width":1.5,fill:"none","stroke-dasharray":"5 4"},res);
  TX(res,540,368,"residual connections everywhere",{fill:C.dim,"font-size":12,"text-anchor":"middle"});
  var b=box(svg,80,400,820,44,"B blocks stacked (B=4 default): full-band and sub-band views keep exchanging information",C.orange,13);
  var nodes=[m1,m2,m3,a1,a2,emb,a3,out,a4,res,b];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: full-band module */
step("Full-band module: each frame is one sequence along frequency - BLSTM sees every frequency at once", "Module 1: full-band", function(svg){
  TX(svg,60,116,"one frame: F frequency bins become a sequence (Unfold kernel I, stride J, then LN)",{fill:C.dim,"font-size":12.5});
  var bins=S("g",{opacity:0},svg);
  for(var i=0;i<14;i++){
    var h=20+40*Math.abs(Math.sin(i*0.9));
    S("rect",{x:80+i*30,y:250-h,width:22,height:h,rx:3,fill:i%3==0?C.orange:C.blue,opacity:0.8},bins);
  }
  TX(bins,290,272,"f1 ... f14 (harmonic structure visible across bins)",{fill:C.sub,"font-size":11.5});
  var s1=box(svg,80,300,240,44,"stack + LN (LN-Unfold)",C.violet,12.5);
  var s2=box(svg,370,300,240,44,"BLSTM over frequency (H units)",C.violet,12.5);
  var s3=box(svg,660,300,240,44,"Deconv1D + residual -> U(b)",C.violet,12.5);
  var a1=arrowG(svg,324,322,366,322,C.line);
  var a2=arrowG(svg,614,322,656,322,C.line);
  var n1=TX(svg,80,392,"captures harmonic patterns and gradual inter-microphone phase changes along frequency",{fill:C.ink,"font-size":13});
  var n2=TX(svg,80,418,"LN-Unfold (this paper) beats Unfold-LN (preliminary version): fewer params, less memory",{fill:C.dim,"font-size":12.5});
  var nodes=[bins,s1,s2,s3,a1,a2,n1,n2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 4: sub-band + attention */
step("Sub-band module shares one BLSTM across frequencies; attention then links frames across the utterance", "Modules 2 + 3", function(svg){
  TX(svg,60,116,"sub-band: F columns, each a time sequence - one shared BLSTM (weight sharing, as in CNNs)",{fill:C.dim,"font-size":12.5});
  var cols=S("g",{opacity:0},svg);
  for(var f=0;f<6;f++){
    for(var t=0;t<5;t++){
      S("rect",{x:80+f*46,y:140+t*26,width:36,height:20,rx:4,fill:C.blue,opacity:0.35+0.13*t},cols);
    }
  }
  TX(cols,80,300,"t ->",{fill:C.dim,"font-size":11});
  TX(cols,360,300,"f1 f2 f3 ... same weights per column",{fill:C.sub,"font-size":11.5});
  var w=box(svg,470,150,200,44,"shared BLSTM over time",C.blue,12.5);
  var a0=arrowG(svg,370,200,466,180,C.line);
  TX(svg,60,346,"cross-frame attention: Q,K,V from point-wise Conv2D per frame; softmax(QK^T / sqrt(F*E)) V",{fill:C.ink,"font-size":13});
  var fr=S("g",{opacity:0},svg);
  for(var k=0;k<8;k++){ S("rect",{x:80+k*60,y:430,width:44,height:24,rx:5,fill:k==2?C.teal:"#161d26",stroke:C.line},fr); }
  S("path",{d:"M 202 430 Q 322 384 442 430",stroke:C.teal,"stroke-width":1.5,fill:"none"},fr);
  S("path",{d:"M 202 430 Q 502 360 802 430",stroke:C.teal,"stroke-width":1.2,fill:"none","stroke-dasharray":"4 4"},fr);
  TX(fr,60,486,"any frame attends to any frame, in one step",{fill:C.teal,"font-size":12.5});
  var nodes=[cols,w,a0,fr];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: two-DNN system + losses */
step("Reverberant setups add a closed-form beamformer between two DNNs; losses constrain the mixture too", "System + losses", function(svg){
  var d1=mbox(svg,70,160,180,50,["DNN1 (TF-GridNet)","PIT training"],C.violet);
  var bf=mbox(svg,320,160,200,50,["MCMFWF","(closed-form Wiener)"],C.orange);
  var d2=mbox(svg,590,160,180,50,["DNN2 (TF-GridNet)","post-filter, no PIT"],C.violet);
  var a1=arrowG(svg,254,185,316,185,C.line);
  var a2=arrowG(svg,524,185,586,185,C.line);
  var y=TX(svg,70,250,"Y enters DNN1, DNN2 and the filter; DNN1 estimate fits the filter, per frequency",{fill:C.dim,"font-size":12.5});
  var l1=box(svg,70,300,380,46,"L(SI-SDR-SE): scale the estimate, not the source",C.teal,12.5);
  var l2=box(svg,70,360,380,46,"+ MC term: scaled estimates must sum to the mixture",C.teal,12.5);
  var l3=mbox(svg,500,290,380,50,["Wav+Mag+MC (default for noisy-reverb):","waveform + magnitude L1"],C.blue,12.5);
  var l4=TX(svg,500,380,"MC term unweighted: converged scale < 0.01, SI-SDR dominates",{fill:C.dim,"font-size":12});
  var nodes=[d1,bf,d2,a1,a2,y,l1,l2,l3,l4];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 6: headline result */
step("WSJ0-2mix, no data augmentation: 23.5 dB SI-SDRi with 14.5M params - new single-model SOTA", "Headline result", function(svg){
  TX(svg,60,116,"Table IV: SI-SDRi (dB) vs #params (M) - TF-GridNet tops the chart at 1/14 of QDPN's size:",{fill:C.dim,"font-size":12.5});
  var rows=[[18.8,"DPRNN 18.8 (2.6M)",C.slate],[20.4,"SepFormer 20.4 (26.0M)",C.slate],[21.0,"Wavesplit 21.0 (29.0M)",C.slate],[21.1,"TFPSNet 21.1 (2.7M)",C.blue],[22.0,"SFSRNet 22.0 (59.0M)",C.slate],[22.1,"QDPN 22.1 (200.0M)",C.slate],[23.5017,"TF-GridNet 23.5017 (14.5M)",C.teal]];
  var bars=[];
  for(var i=0;i<rows.length;i++){
    bars.push(hbar(svg,60,136+i*32,200,rows[i][0]/26.0,rows[i][2],rows[i][1]));
  }
  var hi=mbox(svg,470,140,300,64,["23.5 dB SI-SDRi","no augmentation, no dynamic mixing"],C.teal,13);
  var r1=TX(svg,470,240,"+0.9-1.4 dB over best time-domain models",{fill:C.ink,"font-size":12.5});
  var r2=TX(svg,470,266,"first T-F model to beat time-domain nets",{fill:C.ink,"font-size":12.5});
  var r2b=TX(svg,470,286,"by a large margin since 2019",{fill:C.ink,"font-size":12.5});
  var r3=TX(svg,470,326,"SMS-WSJ 6ch: 22.8 dB with MCMFWF+DNN2;",{fill:C.dim,"font-size":12});
  var r3b=TX(svg,470,346,"WHAMR! 1ch: 11.0 dB single-DNN",{fill:C.dim,"font-size":12});
  var nodes=bars.concat([hi,r1,r2,r2b,r3,r3b]);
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
    TX(svg, 40, 54, "TF-GridNet: Integrating Full- and Sub-Band Modeling for Speech Separation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. (TASLP 2023): full-band + sub-band T-F blocks beat time-domain separators on WSJ0-2mix", { "font-size": 16, fill: C.sub });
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
