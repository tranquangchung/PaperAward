/* Visual Autoregressive Modeling (VAR, NeurIPS 2024) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/var-neurips2024.js"></script>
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
function grid(g,x,y,cell,n,col){
  var gg=S("g",{opacity:0},g);
  var sz=cell*n;
  for(var r=0;r<n;r++)for(var c=0;c<n;c++)
    S("rect",{x:x+c*cell,y:y+r*cell,width:cell-1,height:cell-1,rx:1,fill:col,opacity:.8},gg);
  return gg;
}

/* Scene 1: the problem */
step("Raster-scan AR flattens the image - and pays for it four ways", "The problem", function(svg){
  var bad=mbox(svg,50,115,420,185,["VANILLA AR (VQGAN-style):","flatten 16x16 grid -> 256 tokens,","predict left-to-right, one by one:","(1) VQVAE features are bidirectionally","    correlated - factorization premise","    broken (App. A heatmaps)","(2) flattened order kills spatial","    locality - structure degrades","(3) n^2 sequential steps, O(n^6) cost","(4) no zero-shot infilling: bottom","    rows can never see top rows"],C.orange,11.5);
  var good=mbox(svg,510,115,420,185,["VAR: NEXT-SCALE PREDICTION","predict whole token maps,","coarse-to-fine (Eq. 6):","","(1) coarse scales stay clean;","(2) 2D position maps keep geometry","(3) O(log n) iterations, O(n^4) cost","    - 10 steps for a 16x16 latent","(4) teacher-forcing enables","    inpainting / outpainting","    with no architecture change"],C.teal,11.5);
  var a=arrowG(svg,475,205,505,205,C.line);
  var note=TX(svg,50,335,"Keyu Tian, Yi Jiang, Zehuan Yuan, Bingyue Peng, Liwei Wang - Peking University + ByteDance, NeurIPS 2024",{fill:C.dim,"font-size":12.5});
  var note2=TX(svg,50,361,"first GPT-style AR model to surpass diffusion transformers on image generation",{fill:C.teal,"font-size":12.5});
  var nodes=[bad,good,a,note,note2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: multi-scale VQVAE */
step("A multi-scale VQVAE: one shared codebook of 4096, residual by residual", "Tokenizer", function(svg){
  var img=grid(svg,55,150,7,16,"#2a3644");
  TX(svg,115,295,"image, 16x downsample",{fill:C.dim,"font-size":11,"text-anchor":"middle"});
  var enc=mbox(svg,195,160,120,90,["encoder","(VQGAN arch,","OpenImages)"],C.blue,11.5);
  var a1=arrowG(svg,180,200,192,200,C.line), a2=arrowG(svg,318,200,352,200,C.line);
  var scales=[mbox(svg,356,120,120,42,["r1 : 1x1","layout"],C.teal,11),mbox(svg,356,172,120,42,["r2 : 2x2","..."],C.teal,11),mbox(svg,356,224,120,42,["... : rK-1"],C.teal,11),mbox(svg,356,276,120,42,["rK : 16x16","texture"],C.teal,11)];
  var cb=mbox(svg,520,160,170,120,["shared codebook","V = 4096 codes","for ALL scales","nearest-neighbor","lookup (Eq. 3)"],C.violet,11.5);
  var a3=arrowG(svg,480,205,516,205,C.line);
  var res=mbox(svg,725,150,205,140,["after scale k:","f <- f - phi_k(z_k)","next scale encodes only","the leftover detail","K extra convs =","0.03M params","loss (Eq. 5): pixel +","feature + LPIPS + disc"],C.orange,11);
  var a4=arrowG(svg,694,215,721,215,C.line);
  var n=TX(svg,55,345,"K = 10 token maps for 256x256; the tokenizer stays EXACTLY the VQGAN recipe - so every gain later isolates the VAR prediction-order change",{fill:C.dim,"font-size":12});
  var nodes=[img,enc,a1,a2].concat(scales).concat([cb,a3,res,a4,n]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: next-scale generation */
step("Generation grows scale by scale: 1x1 -> 2x2 -> ... -> 16x16 in ten steps", "Next-scale decoding", function(svg){
  var sizes=[[1,26],[2,64],[4,96],[8,120],[16,150]];
  var labs=["1x1 (1 token)","2x2 (4)","4x4 (16)","8x8 (64)","16x16 (256)"];
  var nodes=[], xs=[70,235,400,565,730];
  for(var i=0;i<5;i++){
    var n=sizes[i][0], cell=sizes[i][1]/n;
    var g=grid(svg,xs[i]+40,160,Math.max(cell,2.2),n,i==0?C.teal:"#3b6ea5");
    var lb=TX(svg,xs[i]+40+sizes[i][1]/2,338,labs[i],{fill:C.dim,"font-size":11,"text-anchor":"middle"});
    var st=TX(svg,xs[i]+40+sizes[i][1]/2,146,"step "+(i==0?1:i*2+1),{fill:C.orange,"font-size":11,"text-anchor":"middle"});
    nodes.push(g,lb,st);
    if(i<4) nodes.push(arrowG(svg,xs[i]+40+sizes[i][1]+8,235,xs[i+1]+32,235,C.line));
  }
  var par=mbox(svg,140,360,300,48,["within one scale: ALL tokens","predicted in parallel"],C.teal,11.5);
  var ar=mbox(svg,540,360,300,48,["across scales: autoregressive,","p(r_k | r_1..r_{k-1}) (Eq. 6)"],C.violet,11.5);
  var note=TX(svg,50,432,"256x256 image -> K = 10 token maps; sampling = 10 forward passes with kv-cache + top-k 600 + CFG 2.0",{fill:C.dim,"font-size":12});
  nodes.push(par,ar,note);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 4: training mask + zero-shot */
step("One mask trains every scale at once; teacher-forcing unlocks zero-shot tasks", "Training & inference", function(svg){
  var tr=mbox(svg,50,110,420,150,["TRAINING: block-wise causal mask","scale-k tokens attend to:","  all EARLIER scales (full)","+ their own scale (full)","  later scales: BLOCKED","one forward pass trains all K scales","cross-entropy on token maps"],C.blue,11.5);
  var inf=mbox(svg,510,110,420,150,["INFERENCE: no mask, kv-cache","feed [s] + class AdaLN -> 1x1 map","append tokens, predict next map","10 passes total, 1s for VAR-d30","top-k 600 (256 res) + CFG 2.0","q,k normalized to unit vectors","(stabilizes training; no RoPE)"],C.teal,11.5);
  var zs=mbox(svg,50,285,880,72,["ZERO-SHOT (Fig. 8, no architecture change): in-/out-painting = teacher-force ground-truth tokens outside the mask, no class label;","class-conditional editing = force tokens only inside a bounding box (as in MaskGIT)"],C.orange,11.5);
  var a1=arrowG(svg,260,262,260,281,C.line), a2=arrowG(svg,720,262,720,281,C.line);
  var nodes=[tr,inf,zs,a1,a2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: scaling laws + ablation */
step("Clean power laws - and an ablation ladder from 18.65 down to 1.73", "Scaling & ablation", function(svg){
  var law=mbox(svg,50,115,380,180,["SCALING LAWS (Fig. 5, Eq. 9-12)","12 models, d = 6..30 (18.5M-2.0B)","L_last = (2.0 N)^-0.23","L_avg  = (2.5 N)^-0.20","Err_last = (5e2 N)^-0.02","correlation 0.9993 (L_last), 0.9978 (Err_last)","fits over N = model parameters","ImageNet 1.28M imgs: 870B image","tokens per epoch"],C.violet,11.5);
  TX(svg,470,110,"ABLATION LADDER (Table 3, FID, cumulative):",{fill:C.ink,"font-size":12.5});
  var lad=[["AR baseline",18.65],["AR -> VAR",5.22],["+ AdaLN",4.95],["+ Top-k(600)",4.64],["+ CFG(2.0)",3.60],["+ attn norm",3.30],["+ scale-up d30",1.73]];
  var nodes=[], wmax=260, x0=620;
  for(var i=0;i<lad.length;i++){
    var y=125+i*26;
    var lb=TX(svg,x0-8,y+14,lad[i][0],{fill:C.dim,"font-size":11,"text-anchor":"end"});
    var b=hbar(svg,x0,y,wmax,lad[i][1]/18.65,i==6?C.teal:"#3b6ea5",lad[i][1].toFixed(2));
    nodes.push(lb,b);
  }
  var note=TX(svg,50,320,"order swap alone: 18.65 -> 5.22 at 0.013x the wall-clock cost; the rest of the ladder stacks conditioning, sampling and scale",{fill:C.dim,"font-size":12});
  nodes.push(law,note);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 6: headline */
step("Headline: FID 1.73 on ImageNet 256 - ten steps, ~20x faster than VQGAN", "Result", function(svg){
  TX(svg,50,105,"ImageNet 256x256 class-conditional FID (lower is better, Table 1):",{fill:C.ink,"font-size":13});
  var rows=[["VQGAN",18.65,"#8b98a8"],["MaskGIT",6.18,"#8b98a8"],["StyleGAN-XL",2.30,"#3b6ea5"],["DiT-XL/2",2.27,"#3b6ea5"],["VAR-d30",1.92,C.teal],["VAR-d30-re",1.73,C.teal]];
  var nodes=[], wmax=430, x0=230;
  for(var i=0;i<rows.length;i++){
    var y=130+i*38;
    var lb=TX(svg,x0-10,y+14,rows[i][0],{fill:i>=4?C.ink:C.dim,"font-size":12.5,"text-anchor":"end"});
    var b=hbar(svg,x0,y,wmax,rows[i][1]/18.65,rows[i][2],rows[i][1].toFixed(2));
    nodes.push(lb,b);
  }
  var side=mbox(svg,740,140,190,130,["10 steps vs 256","~20x faster than","VQGAN / ViT-VQGAN","512 res: 1s vs","DiT-XL/2's 81s"],C.orange,11.5);
  var bound=TX(svg,230,375,"1.78 = validation-data reference row (lower bound); VAR-d30-re at 1.73 sits right next to it",{fill:C.dim,"font-size":12});
  var is=TX(svg,230,398,"IS rises 80.4 -> 350.2; first GPT-style AR to beat diffusion transformers on images",{fill:C.teal,"font-size":12});
  nodes.push(side,bound,is);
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
    TX(svg, 40, 54, "Visual Autoregressive Modeling: Scalable Image Generation via Next-Scale Prediction", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tian et al. (NeurIPS 2024): next-scale prediction - FID 1.73 on ImageNet 256 in 10 steps, 20x faster", { "font-size": 16, fill: C.sub });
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
