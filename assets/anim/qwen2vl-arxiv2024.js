/* Qwen2-VL: Vision-Language Perception at Any Resolution (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/qwen2vl-arxiv2024.js"></script>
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

/* Scene 1: the fixed-grid problem */
step("Old VLMs resized every image to one small grid, crushing fine text before the encoder saw it", "The problem", function(svg){
  var lP=S("g",{opacity:0},svg);
  S("rect",{x:50,y:150,width:400,height:260,rx:10,fill:"#10151c",stroke:C.line},lP);
  TX(lP,250,180,"fixed grid (Qwen-VL style)",{fill:C.red,"font-size":14,"text-anchor":"middle","font-weight":"bold"});
  var doc=S("g",{opacity:0},svg);
  S("rect",{x:80,y:205,width:110,height:140,rx:4,fill:"#161d26",stroke:C.slate},doc);
  for(var i=0;i<9;i++) S("line",{x1:90,y1:220+i*14,x2:180,y2:220+i*14,stroke:C.dim,"stroke-width":1.4},doc);
  TX(doc,135,362,"dense document",{fill:C.sub,"font-size":12,"text-anchor":"middle"});
  var a0=arw(svg,205,275,268,275,C.red);
  var sq=S("g",{opacity:0},svg);
  S("rect",{x:275,y:240,width:70,height:70,rx:4,fill:"none",stroke:C.red,"stroke-width":2},sq);
  for(var j=0;j<4;j++){S("line",{x1:275,y1:257+j*14,x2:345,y2:257+j*14,stroke:C.slate,"stroke-width":1.2},sq);
    S("line",{x1:292+j*14,y1:240,x2:292+j*14,y2:310,stroke:C.slate,"stroke-width":1.2},sq);}
  TX(sq,310,335,"224x224 grid",{fill:C.red,"font-size":12,"text-anchor":"middle"});
  TX(lP,250,390,"tiny print turns to noise",{fill:C.dim,"font-size":12.5,"text-anchor":"middle"});
  var rP=S("g",{opacity:0},svg);
  S("rect",{x:510,y:150,width:400,height:260,rx:10,fill:"#10151c",stroke:C.line},rP);
  TX(rP,710,180,"Qwen2-VL: native resolution",{fill:C.teal,"font-size":14,"text-anchor":"middle","font-weight":"bold"});
  var packs=[[545,50,"fewer tokens"],[650,90,"more tokens"],[790,130,"most tokens"]];
  for(var k=0;k<3;k++){
    var px=packs[k][0], s=packs[k][1];
    S("rect",{x:px,y:330-s,width:s*0.62,height:s,rx:3,fill:"none",stroke:C.teal,"stroke-width":1.6},rP);
    TX(rP,px+s*0.31,350,packs[k][2],{fill:C.teal,"font-size":11.5,"text-anchor":"middle"});
  }
  TX(rP,710,390,"token count follows pixel area, not a fixed grid",{fill:C.dim,"font-size":12.5,"text-anchor":"middle"});
  var sum=TX(svg,480,450,"bounds: 100 to 16384 tokens per image, aspect ratio kept",{fill:C.sub,"font-size":14,"text-anchor":"middle",opacity:0});
  var nodes=[lP,doc,a0,sq,rP,sum];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: naive dynamic resolution pipeline */
step("Any image becomes a variable token pack: patches, a 2x2-merging MLP, and two boundary tokens", "Naive dynamic resolution", function(svg){
  var steps=[
    ["image H x W",C.blue,"any resolution,\nany aspect"],
    ["ViT 675M",C.blue,"14x14 patches,\n2D-RoPE positions"],
    ["MLP merge 2x2",C.violet,"4 neighboring\ntokens into 1"],
    ["wrap + send",C.teal,"<|vision_start|>\n... <|vision_end|>"]
  ];
  var nodes=[], xs=[60,290,520,750], w=160;
  for(var i=0;i<4;i++){
    var b=S("g",{opacity:0},svg);
    S("rect",{x:xs[i],y:170,width:w,height:88,rx:8,fill:"#161d26",stroke:steps[i][1],"stroke-width":1.5},b);
    TX(b,xs[i]+w/2,198,steps[i][0],{fill:C.ink,"font-size":14,"text-anchor":"middle","font-weight":"bold"});
    var ln=steps[i][2].split("\n");
    TX(b,xs[i]+w/2,222,ln[0],{fill:C.sub,"font-size":11.5,"text-anchor":"middle"});
    TX(b,xs[i]+w/2,240,ln[1],{fill:C.sub,"font-size":11.5,"text-anchor":"middle"});
    nodes.push(b);
    if(i<3) nodes.push(arw(svg,xs[i]+w+4,214,xs[i+1]-6,214,C.dim));
  }
  var calc=TX(svg,480,320,"work example from the paper:  (224/14)^2 = 256 patches  ->  256/4 = 64 merged  ->  +2 = 66 tokens",{fill:C.ink,"font-size":14.5,"text-anchor":"middle",opacity:0});
  var fig2=TX(svg,480,352,"real inputs in Fig. 2 leave the encoder as 8 / 1125 / 2208-token packs depending on size",{fill:C.sub,"font-size":13,"text-anchor":"middle",opacity:0});
  var knob=box(svg,240,395,480,52,"only two knobs:  min_pixels = 100x28x28,  max_pixels = 16384x28x28",C.orange,12.5);
  var nodes2=[calc,fig2,knob];
  var all=nodes.concat(nodes2);
  return {update:function(t){ fadeN(all,t); }};
});

/* Scene 3: M-RoPE addressing */
step("M-RoPE splits rotary ids into three tracks: time, height, width - one per token", "M-RoPE", function(svg){
  var cells=function(g,x0,y0,cw,ch,rows,cols,txts,cols_){
    for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
      S("rect",{x:x0+c*cw,y:y0+r*ch,width:cw-3,height:ch-3,rx:3,fill:"#161d26",stroke:C.slate,"stroke-width":1},g);
      if(txts&&txts[r]) TX(g,x0+c*cw+(cw-3)/2,y0+r*ch+ch/2+4,txts[r][c],{fill:cols_||C.sub,"font-size":9.5,"text-anchor":"middle"});
    }};
  var t1=TX(svg,200,150,"TEXT",{fill:C.ink,"font-size":14,"font-weight":"bold","text-anchor":"middle",opacity:0});
  var tr=S("g",{opacity:0},svg);
  for(var i=0;i<3;i++){
    S("rect",{x:80+i*80,y:165,width:70,height:34,rx:5,fill:"#161d26",stroke:C.blue,"stroke-width":1.2},tr);
    TX(tr,115+i*80,186,"token "+i,{fill:C.ink,"font-size":11.5,"text-anchor":"middle"});
    TX(tr,115+i*80,215,"(n,n,n)",{fill:C.dim,"font-size":10.5,"text-anchor":"middle"});
  }
  var tn=TX(svg,480,190,"all three ids equal  =  plain 1D-RoPE",{fill:C.sub,"font-size":13,opacity:0});
  var t2=TX(svg,250,260,"IMAGE:  t stays constant",{fill:C.ink,"font-size":14,"font-weight":"bold","text-anchor":"middle",opacity:0});
  var im=S("g",{opacity:0},svg);
  var it=[["(t,h1,w1)","(t,h1,w2)"],["(t,h2,w1)","(t,h2,w2)"]];
  cells(im,120,275,120,40,2,2,it,C.teal);
  var inote=TX(svg,240,378,"h, w follow the token's 2D spot",{fill:C.sub,"font-size":11.5,"text-anchor":"middle",opacity:0});
  var t3=TX(svg,700,260,"VIDEO:  t increments per frame",{fill:C.ink,"font-size":14,"font-weight":"bold","text-anchor":"middle",opacity:0});
  var vd=S("g",{opacity:0},svg);
  for(var f=0;f<2;f++){
    var vt=[["(t"+(f+1)+",h,w)"]];
    cells(vd,560+f*150,275,130,40,1,1,vt,C.violet);
    TX(vd,625+f*150,335,"frame "+(f+1),{fill:C.dim,"font-size":11,"text-anchor":"middle"});
  }
  var ar=arw(svg,700,295,706,295,C.violet);
  var cont=TX(svg,480,420,"each new modality starts after the previous max id  |  small ids let the model extrapolate longer sequences",{fill:C.sub,"font-size":13,"text-anchor":"middle",opacity:0});
  var nodes=[t1,tr,tn,t2,im,inote,t3,vd,ar,cont];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 4: unified image and video */
step("Video is frames: sample at 2 fps, fold pairs with depth-2 3D convs, cap the whole video at 16384 tokens", "Unified image & video", function(svg){
  var fr=S("g",{opacity:0},svg);
  for(var i=0;i<6;i++){
    S("rect",{x:90+i*130,y:170,width:100,height:66,rx:5,fill:"#161d26",stroke:C.slate,"stroke-width":1.2},fr);
    dot(fr,140+i*130,203,12,C.dim);
    if(i<5) TX(fr,203+i*130,208,"...",{fill:C.dim,"font-size":16,"text-anchor":"middle"});
  }
  TX(svg,480,150,"video sampled at 2 frames per second",{fill:C.ink,"font-size":14.5,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var br=S("g",{opacity:0},svg);
  S("path",{d:"M100,250 L100,262 L220,262 L220,250",fill:"none",stroke:C.teal,"stroke-width":1.6},br);
  S("path",{d:"M230,250 L230,262 L350,262 L350,250",fill:"none",stroke:C.teal,"stroke-width":1.6},br);
  TX(br,160,282,"pair",{fill:C.teal,"font-size":11.5,"text-anchor":"middle"});
  TX(br,290,282,"pair",{fill:C.teal,"font-size":11.5,"text-anchor":"middle"});
  var a0=arw(svg,480,215,480,300,C.teal);
  var tube=box(svg,400,310,170,60,"3D tube",C.teal,14);
  var tn=TX(svg,485,395,"3D convolutions of depth 2",{fill:C.sub,"font-size":12.5,"text-anchor":"middle",opacity:0});
  var img=S("g",{opacity:0},svg);
  S("rect",{x:70,y:360,width:52,height:40,rx:4,fill:"none",stroke:C.blue,"stroke-width":1.4},img);
  S("rect",{x:76,y:366,width:52,height:40,rx:4,fill:"none",stroke:C.blue,"stroke-width":1.4},img);
  TX(img,102,425,"an image = two identical frames",{fill:C.sub,"font-size":12,"text-anchor":"middle"});
  var cap=box(svg,610,360,310,52,"frames shrink until total <= 16384 tokens",C.orange,12);
  var note=TX(svg,765,445,"more frames, no longer sequence",{fill:C.dim,"font-size":12,"text-anchor":"middle",opacity:0});
  var nodes=[fr,br,a0,tube,tn,img,cap,note];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: benchmark bars */
step("The 72B model leads prior SOTA and GPT-4o on document, real-world and multilingual QA", "Benchmarks (Tables 2, 4)", function(svg){
  var ttl=TX(svg,480,140,"Qwen2-VL-72B vs GPT-4o and previous SoTA",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var lg=[[300,C.slate,"prev SoTA"],[430,C.blue,"GPT-4o"],[560,C.teal,"Qwen2-VL-72B"]], nodes=[ttl];
  for(var i=0;i<3;i++){
    nodes.push(S("rect",{x:lg[i][0]-14,y:158,width:12,height:12,rx:2,fill:lg[i][1],opacity:0},svg));
    nodes.push(TX(svg,lg[i][0]+4,169,lg[i][2],{fill:C.sub,"font-size":12,opacity:0}));
  }
  S("line",{x1:60,y1:430,x2:900,y2:430,stroke:C.line,"stroke-width":1.5},svg);
  var groups=[["DocVQA test",[94.1,92.8,96.5]],["RealWorldQA",[72.2,75.4,77.8]],["MTVQA (multilingual)",[23.2,27.8,30.9]],["MVBench (video)",[69.6,null,73.6]]];
  var cols=[C.slate,C.blue,C.teal];
  for(var gi=0;gi<4;gi++){
    var gx=100+gi*215, vals=groups[gi][1];
    for(var b=0;b<3;b++){
      if(vals[b]===null) continue;
      var h=vals[b]*2.6, x=gx+b*60;
      nodes.push(S("rect",{x:x,y:430-h,width:48,height:h,rx:4,fill:cols[b],opacity:0},svg));
      nodes.push(TX(svg,x+24,430-h-8,vals[b].toFixed(1),{fill:C.ink,"font-size":13,"text-anchor":"middle","font-weight":"bold",opacity:0}));
    }
    nodes.push(TX(svg,gx+84,455,groups[gi][0],{fill:C.dim,"font-size":12.5,"text-anchor":"middle",opacity:0}));
  }
  var caveat=TX(svg,480,480,"the paper's own caveat: on MMMUval the 72B model still trails GPT-4o (64.5 vs 69.1)",{fill:C.sub,"font-size":13,"text-anchor":"middle",opacity:0});
  nodes.push(caveat);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 6: headline result */
step("Headline: OCR-heavy state of the art, and video accuracy that survives 5x the training length", "Headline result", function(svg){
  var ttl=TX(svg,250,140,"length extrapolation, 72B on Video-MME (Fig. 5)",{fill:C.ink,"font-size":14,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var band=S("g",{opacity:0},svg);
  S("rect",{x:80,y:160,width:96,height:260,fill:C.blue,opacity:0.10},band);
  TX(band,128,440,"trained <= 16K",{fill:C.blue,"font-size":11,"text-anchor":"middle"});
  var pts=[[100,353],[170,287],[240,276],[310,245],[380,276],[450,252]];
  var labs=["8K","16K","32K","48K","64K","80K"];
  var vals=["68.2","70.1","70.4","71.3","70.4","71.1"];
  var d="M"+pts.map(function(p){return p[0]+","+p[1];}).join(" L");
  var path=S("path",{d:d,fill:"none",stroke:C.teal,"stroke-width":2.5,opacity:0},svg);
  var nodes=[ttl,band,path];
  for(var i=0;i<6;i++){
    nodes.push(dot(svg,pts[i][0],pts[i][1],4,C.teal));
    nodes.push(TX(svg,pts[i][0],pts[i][1]-12,vals[i],{fill:C.ink,"font-size":11,"text-anchor":"middle",opacity:0}));
    nodes.push(TX(svg,pts[i][0],458,labs[i],{fill:C.dim,"font-size":11,"text-anchor":"middle",opacity:0}));
  }
  var cards=[["96.5","DocVQA test","previous SoTA: 94.1"],["877","OCRBench","GPT-4o: 736, SoTA: 852"],["20+","minute video understanding","8K-80K tokens at inference"]];
  for(var k=0;k<3;k++){
    var x=540, y=150+k*105;
    var c=S("g",{opacity:0},svg);
    S("rect",{x:x,y:y,width:370,height:88,rx:10,fill:"#161d26",stroke:C.teal,"stroke-width":1.5},c);
    TX(c,x+90,y+52,cards[k][0],{fill:C.teal,"font-size":28,"text-anchor":"middle","font-weight":"bold"});
    TX(c,x+240,y+38,cards[k][1],{fill:C.ink,"font-size":15,"text-anchor":"middle"});
    TX(c,x+240,y+62,cards[k][2],{fill:C.sub,"font-size":12.5,"text-anchor":"middle"});
    nodes.push(c);
  }
  var sum=TX(svg,480,484,"one open model - 2B / 7B / 72B - reads any resolution, images and video alike",{fill:C.sub,"font-size":14,"text-anchor":"middle",opacity:0});
  nodes.push(sum);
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
    TX(svg, 40, 54, "Qwen2-VL: Vision-Language Perception at Any Resolution", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Qwen Team (arXiv 2024): native dynamic resolution + M-RoPE - open 2B/7B/72B multimodal models", { "font-size": 16, fill: C.sub });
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
