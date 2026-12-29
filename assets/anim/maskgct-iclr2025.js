/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/maskgct-iclr2025.js"></script>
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
function hb(g,x,y,wmax,frac,col){
  var r=S("rect",{x:x,y:y,width:wmax*frac,height:16,rx:4,fill:col,opacity:0},g);
  return r;
}

/* Scene 1: AR vs mask-and-fill */
step("Autoregressive TTS emits tokens one at a time and leans on duration supervision; MaskGCT fills blanks in parallel", "The problem", function(svg){
  var lP=S("g",{opacity:0},svg);
  S("rect",{x:40,y:130,width:420,height:250,rx:10,fill:"#10151c",stroke:C.line},lP);
  TX(lP,250,162,"AR TTS (VALL-E style)",{fill:C.red,"font-size":14,"text-anchor":"middle","font-weight":"bold"});
  var toks=[], xs=70;
  for(var i=0;i<10;i++){
    var tk=S("g",{opacity:0},svg);
    S("rect",{x:xs+i*36,y:200,width:30,height:30,rx:5,fill:i<5?"#22303f":"#161d26",stroke:i<5?C.teal:C.slate},tk);
    TX(tk,xs+i*36+15,220,i<5?String(40+i):"? ",{fill:i<5?C.ink:C.dim,"font-size":13,"text-anchor":"middle"});
    toks.push(tk);
    if(i<9){var a=arw(svg,xs+i*36+31,215,xs+(i+1)*36-2,215,C.dim); toks.push(a);}
  }
  var note=TX(lP,250,300,"needs a duration predictor + monotonic alignment",{fill:C.sub,"font-size":12.5,"text-anchor":"middle"});
  var note2=TX(lP,250,330,"one wrong token early can compound",{fill:C.dim,"font-size":12.5,"text-anchor":"middle"});
  var rP=S("g",{opacity:0},svg);
  S("rect",{x:500,y:130,width:420,height:250,rx:10,fill:"#10151c",stroke:C.line},rP);
  TX(rP,710,162,"Masked T2S (MaskGCT)",{fill:C.teal,"font-size":14,"text-anchor":"middle","font-weight":"bold"});
  var mks=[1,0,1,1,0,1,0,0,1,1];
  var mtoks=[];
  for(var j=0;j<10;j++){
    var tk2=S("g",{opacity:0},svg);
    S("rect",{x:530+j*36,y:200,width:30,height:30,rx:5,fill:mks[j]?"#161d26":"#22303f",stroke:mks[j]?C.slate:C.teal},tk2);
    TX(tk2,530+j*36+15,220,mks[j]?"M":String(70+j*3),{fill:mks[j]?C.dim:C.ink,"font-size":13,"text-anchor":"middle"});
    mtoks.push(tk2);
  }
  var note3=TX(rP,710,300,"predict every blank in one parallel pass",{fill:C.sub,"font-size":12.5,"text-anchor":"middle"});
  var note4=TX(rP,710,330,"no alignment, no duration, no left-to-right chain",{fill:C.dim,"font-size":12.5,"text-anchor":"middle"});
  var sum=TX(svg,480,430,"bidirectional attention + mask-and-fill replaces autoregression",{fill:C.ink,"font-size":14.5,"text-anchor":"middle"});
  var nodes=[lP,note,note2,rP,note3,note4,sum].concat(toks).concat(mtoks);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: two-stage pipeline */
step("Four components: a semantic codec, a text-to-semantic model, a semantic-to-acoustic model, and an acoustic codec", "The pipeline", function(svg){
  TX(svg,60,120,"training converts speech both ways with two small codecs",{fill:C.dim,"font-size":12.5});
  var top=S("g",{opacity:0},svg);
  var b1=box(svg,60,150,120,44,"speech 24 kHz",C.slate);
  var a1=arw(svg,184,172,236,172,C.slate);
  var b2=box(svg,240,150,150,44,"semantic codec",C.violet);
  var a2=arw(svg,394,172,446,172,C.violet);
  var b3=box(svg,450,150,170,44,"semantic tokens",C.violet);
  TX(svg,535,215,"single codebook, 8192 entries",{fill:C.dim,"font-size":11.5,"text-anchor":"middle",opacity:0.9});
  var mid=S("g",{opacity:0},svg);
  var b4=box(svg,60,270,120,44,"text + prompt",C.blue);
  var a3=arw(svg,184,292,236,292,C.blue);
  var b5=box(svg,240,270,150,44,"T2S transformer",C.teal);
  var a4=arw(svg,394,292,446,292,C.teal);
  var b6=box(svg,450,270,170,44,"semantic tokens",C.violet);
  var a5=arw(svg,624,292,668,292,C.teal);
  var b7=box(svg,672,270,170,44,"S2A transformer",C.orange);
  var bot=S("g",{opacity:0},svg);
  var a6=arw(svg,757,318,757,360,C.orange);
  var b8=box(svg,672,364,170,44,"acoustic tokens",C.red);
  var a7=arw(svg,668,386,616,386,C.red);
  var b9=box(svg,450,364,162,44,"acoustic codec",C.slate);
  var a8=arw(svg,446,386,394,386,C.slate);
  var b10=box(svg,240,364,150,44,"speech waveform",C.teal);
  TX(svg,535,345,"12 RVQ layers x 1024 entries",{fill:C.dim,"font-size":11.5,"text-anchor":"middle",opacity:0.9});
  var note=TX(svg,480,247,"both transformers: bidirectional attention, mask-and-fill",{fill:C.dim,"font-size":12,"text-anchor":"middle"});
  var nodes=[top,b1,a1,b2,a2,b3,mid,b4,a3,b5,a4,b6,a5,b7,bot,a6,b8,a7,b9,a8,b10,note];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: mask-and-fill loop */
step("Inference starts from all blanks and crystallizes: keep confident tokens, re-mask the shakiest, repeat", "Mask-and-fill decoding", function(svg){
  var rows=[{y:150,lab:"start",mask:12,note:"all positions begin as blanks"},
            {y:250,lab:"step i",mask:7,note:"predict every blank, keep confident tokens"},
            {y:350,lab:"step i+1",mask:2,note:"re-mask only the lowest-confidence blanks"}];
  var all=[];
  for(var r=0;r<rows.length;r++){
    var row=rows[r];
    var g=S("g",{opacity:0},svg);
    TX(g,60,row.y+20,row.lab,{fill:C.sub,"font-size":13,"text-anchor":"middle"});
    for(var i=0;i<12;i++){
      var isMask=i>=12-row.mask;
      S("rect",{x:100+i*40,y:row.y,width:34,height:30,rx:5,fill:isMask?"#161d26":"#22303f",stroke:isMask?C.slate:C.teal},g);
      TX(g,100+i*40+17,row.y+20,isMask?"M":"T"+(i*7+3),{fill:isMask?C.dim:C.ink,"font-size":11.5,"text-anchor":"middle"});
    }
    TX(g,600,row.y+20,row.note,{fill:C.dim,"font-size":12.5,"text-anchor":"start"});
    all.push(g);
    if(r<rows.length-1){all.push(arw(svg,340,row.y+36,340,rows[r+1].y-8,C.teal));}
  }
  var sum=TX(svg,480,430,"mask ratio follows a sine schedule  gamma(t) = sin(pi t / 2T)  -  50 steps for T2S",{fill:C.ink,"font-size":14,"text-anchor":"middle"});
  all.push(sum);
  var conf=TX(svg,480,460,"confidence = model probability where the token was masked before this pass",{fill:C.dim,"font-size":12.5,"text-anchor":"middle"});
  all.push(conf);
  return {update:function(t){ fadeN(all,t); }};
});

/* Scene 4: S2A coarse-to-fine layers */
step("Acoustic tokens live in 12 RVQ layers; stage 2 fills them coarse to fine, spending most steps on the first two", "Semantic-to-acoustic", function(svg){
  var N=12, x0=200, y0=130, bw=380, bh=20, gap=4;
  var steps=[40,16,1,1,1,1,1,1,1,1,1,1];
  var cols=[C.red,C.orange,"#d98a3d","#c98b41","#b88c45","#a88d49","#988e4d","#888f51","#789055","#689159","#58925d","#489361"];
  var layerG=[];
  for(var j=0;j<N;j++){
    var g=S("g",{opacity:0},svg);
    var y=y0+j*(bh+gap);
    TX(g,x0-12,y+bh-5,"layer "+(j+1),{fill:C.sub,"font-size":11.5,"text-anchor":"end"});
    S("rect",{x:x0,y:y,width:bw,height:bh,rx:4,fill:"#161d26",stroke:C.line},g);
    var frac=1.0;
    var fillR=S("rect",{x:x0,y:y,width:0,height:bh,rx:4,fill:cols[j]},g);
    TX(g,x0+bw+14,y+bh-5,steps[j]+" step"+(steps[j]>1?"s":""),{fill:C.dim,"font-size":11.5,"text-anchor":"start"});
    layerG.push({g:g,fill:fillR,y:y});
  }
  var sched=TX(svg,740,150,"training samples coarse",{fill:C.dim,"font-size":12,"text-anchor":"start"});
  var sched2=TX(svg,740,170,"layers more often:",{fill:C.dim,"font-size":12,"text-anchor":"start"});
  var sched3=TX(svg,740,195,"p(j) = 1 - 2j / N(N+1)",{fill:C.orange,"font-size":13.5,"text-anchor":"start"});
  var note=TX(svg,740,240,"fine layers barely need",{fill:C.dim,"font-size":12,"text-anchor":"start"});
  var note2=TX(svg,740,260,"iterative decoding - the",{fill:C.dim,"font-size":12,"text-anchor":"start"});
  var note3=TX(svg,740,280,"coarse pass carries the load",{fill:C.dim,"font-size":12,"text-anchor":"start"});
  var sum=TX(svg,480,445,"each layer is conditioned on semantic tokens + prompt + all coarser layers",{fill:C.ink,"font-size":14,"text-anchor":"middle"});
  var nodes=[sched,sched2,sched3,note,note2,note3,sum].concat(layerG.map(function(L){return L.g;}));
  return {update:function(t){
    fadeN([sched,sched2,sched3,note,note2,note3,sum],t);
    for(var j=0;j<N;j++){
      var L=layerG[j];
      var t0=0.05+j*0.07;
      L.g.setAttribute("opacity", ease(clamp((t-t0)/0.05,0,1)));
      var f=clamp((t-t0-0.05)/0.12,0,1);
      L.fill.setAttribute("width", bw*f);
    }
  }};
});

/* Scene 5: duration multiplier U-curve */
step("Speaking too fast or too slow both hurt: WER is U-shaped in the total-duration multiplier, minimized at 1.0", "Length control", function(svg){
  var ax=S("g",{opacity:0},svg);
  S("line",{x1:150,y1:380,x2:830,y2:380,stroke:C.line,"stroke-width":1.5},ax);
  S("line",{x1:150,y1:380,x2:150,y2:150,stroke:C.line,"stroke-width":1.5},ax);
  TX(ax,490,415,"total duration multiplier",{fill:C.sub,"font-size":13,"text-anchor":"middle"});
  TX(ax,120,265,"WER",{fill:C.sub,"font-size":13,"text-anchor":"middle",transform:"rotate(-90 120 265)"});
  var ticks=[[150,"0.7"],[490,"1.0"],[830,"1.3"]];
  for(var i=0;i<3;i++){
    S("line",{x1:ticks[i][0],y1:380,x2:ticks[i][0],y2:386,stroke:C.dim},ax);
    TX(ax,ticks[i][0],402,ticks[i][1],{fill:ticks[i][1]==="1.0"?C.teal:C.dim,"font-size":13,"text-anchor":"middle","font-weight":ticks[i][1]==="1.0"?"bold":"normal"});
  }
  var curve=S("path",{d:"M 150 210 C 300 360, 380 385, 490 385 C 600 385, 680 360, 830 210",fill:"none",stroke:C.teal,"stroke-width":3,"stroke-linecap":"round",opacity:0},svg);
  var dash=S("line",{x1:490,y1:385,x2:490,y2:150,stroke:C.teal,"stroke-width":1,"stroke-dasharray":"4 5",opacity:0},svg);
  var minT=TX(svg,505,190,"min WER at 1.0 (predicted length)",{fill:C.teal,"font-size":13,"text-anchor":"start"});
  var loT=TX(svg,255,345,"too fast ->",{fill:C.dim,"font-size":12.5,"text-anchor":"middle"});
  var hiT=TX(svg,720,345,"-> too slow",{fill:C.dim,"font-size":12.5,"text-anchor":"middle"});
  var note=TX(svg,480,445,"an auxiliary flow-matching predictor sets the token budget; it never aligns phonemes to frames",{fill:C.sub,"font-size":13,"text-anchor":"middle"});
  var all=[ax,curve,dash,minT,loT,hiT,note];
  return {update:function(t){
    var a=ease(clamp(t/0.2,0,1));
    ax.setAttribute("opacity",a);
    var f=clamp((t-0.15)/0.55,0,1);
    curve.setAttribute("opacity", f>0?1:0);
    var len=curve.getTotalLength?curve.getTotalLength():1200;
    if(curve.getTotalLength){curve.setAttribute("stroke-dasharray", (len*f)+" "+len);}
    var b=ease(clamp((t-0.72)/0.2,0,1));
    dash.setAttribute("opacity",b); minT.setAttribute("opacity",b);
    loT.setAttribute("opacity", ease(clamp((t-0.25)/0.2,0,1)));
    hiT.setAttribute("opacity", ease(clamp((t-0.6)/0.2,0,1)));
    note.setAttribute("opacity", ease(clamp((t-0.8)/0.2,0,1)));
  }};
});

/* Scene 6: headline results */
step("Zero-shot TTS at human-level similarity: SIM-O 0.717 vs ground truth 0.730 on SeedTTS test-en, beating every baseline", "Headline results (Table 2)", function(svg){
  TX(svg,60,130,"SIM-O  (speaker similarity, higher is better)",{fill:C.sub,"font-size":14});
  var rows1=[["Ground Truth",0.730,C.slate],["CosyVoice",0.643,C.slate],["MaskGCT",0.717,C.teal]];
  var g1=[];
  for(var i=0;i<3;i++){
    var y=150+i*38;
    var lab=TX(svg,60,y+14,rows1[i][0],{fill:rows1[i][2]===C.teal?C.ink:C.sub,"font-size":13,"text-anchor":"start",opacity:0});
    var bar=hb(svg,220,y,300,rows1[i][1]/0.8,rows1[i][2]);
    var val=TX(svg,532,y+14,rows1[i][1].toFixed(3),{fill:rows1[i][2]===C.teal?C.teal:C.sub,"font-size":13,"font-weight":rows1[i][2]===C.teal?"bold":"normal","text-anchor":"start",opacity:0});
    g1.push([lab,bar,val]);
  }
  TX(svg,60,285,"WER  (intelligibility, lower is better)",{fill:C.sub,"font-size":14,opacity:0});
  var rows2=[["Ground Truth",2.143,C.slate],["VoiceCraft",7.556,C.slate],["MaskGCT",2.623,C.teal]];
  var g2=[];
  for(var j=0;j<3;j++){
    var y2=305+j*38;
    var lab2=TX(svg,60,y2+14,rows2[j][0],{fill:rows2[j][2]===C.teal?C.ink:C.sub,"font-size":13,"text-anchor":"start",opacity:0});
    var bar2=hb(svg,220,y2,300,rows2[j][1]/8,rows2[j][2]);
    var val2=TX(svg,220+300*(rows2[j][1]/8)+12,y2+14,rows2[j][1].toFixed(3),{fill:rows2[j][2]===C.teal?C.teal:C.sub,"font-size":13,"font-weight":rows2[j][2]===C.teal?"bold":"normal","text-anchor":"start",opacity:0});
    g2.push([lab2,bar2,val2]);
  }
  var side=S("g",{opacity:0},svg);
  S("rect",{x:640,y:145,width:270,height:190,rx:10,fill:"#10151c",stroke:C.teal,"stroke-width":1.5},side);
  TX(side,775,180,"ICLR 2025  (Poster)",{fill:C.teal,"font-size":15,"text-anchor":"middle","font-weight":"bold"});
  TX(side,775,215,"best SIM-O on all 3 sets",{fill:C.ink,"font-size":13,"text-anchor":"middle"});
  TX(side,775,240,"LibriSpeech, Seed-en, Seed-zh",{fill:C.sub,"font-size":12.5,"text-anchor":"middle"});
  TX(side,775,270,"WER 2.273 vs AR+SoundStorm 3.865",{fill:C.ink,"font-size":13,"text-anchor":"middle"});
  TX(side,775,295,"on SeedTTS test-zh (Table 3)",{fill:C.sub,"font-size":12.5,"text-anchor":"middle"});
  var sum=TX(svg,480,460,"two masked stages, no alignment, no AR: similarity you can pass for human",{fill:C.ink,"font-size":14.5,"text-anchor":"middle"});
  var all=[sum,side];
  return {update:function(t){
    var t1=clamp(t/0.3,0,1);
    for(var i=0;i<3;i++){
      var f1=ease(clamp((t1-i*0.08)/0.5,0,1));
      g1[i][0].setAttribute("opacity",f1); g1[i][1].setAttribute("opacity",f1); g1[i][2].setAttribute("opacity",f1);
      g1[i][1].setAttribute("width",300*(rows1[i][1]/0.8)*f1);
    }
    var t2=clamp((t-0.35)/0.3,0,1);
    var h=svg.querySelectorAll("text");
    for(var m=0;m<h.length;m++){if(h[m].textContent==="WER  (intelligibility, lower is better)") h[m].setAttribute("opacity", ease(clamp((t-0.3)/0.15,0,1)));}
    for(var j=0;j<3;j++){
      var f2=ease(clamp((t2-j*0.08)/0.5,0,1));
      g2[j][0].setAttribute("opacity",f2); g2[j][1].setAttribute("opacity",f2); g2[j][2].setAttribute("opacity",f2);
      g2[j][1].setAttribute("width",300*(rows2[j][1]/8)*f2);
    }
    side.setAttribute("opacity", ease(clamp((t-0.7)/0.2,0,1)));
    sum.setAttribute("opacity", ease(clamp((t-0.85)/0.15,0,1)));
  }};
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
    TX(svg, 40, 54, "MaskGCT: Zero-Shot TTS via Masked Generative Codec Transformers", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. (ICLR 2025): text-to-semantic + semantic-to-acoustic, fully non-autoregressive speech synthesis", { "font-size": 16, fill: C.sub });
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
