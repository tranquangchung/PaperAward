/* Visual Reinforcement Fine-Tuning for LVLMs (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/visualrft-iccv2025.js"></script>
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
function bars(g,x0,y0,w,gap,vals,cols,lab){
  var out=[];
  for(var i=0;i<vals.length;i++){
    var h=vals[i]*3.3, x=x0+i*(w+gap);
    out.push(S("rect",{x:x,y:y0-h,width:w,height:h,rx:4,fill:cols[i],opacity:0},g));
    out.push(TX(g,x+w/2,y0-h-8,vals[i].toFixed(1),{fill:C.ink,"font-size":14,"text-anchor":"middle","font-weight":"bold",opacity:0}));
    out.push(TX(g,x+w/2,y0+22,lab[i],{fill:C.dim,"font-size":12,"text-anchor":"middle",opacity:0}));
  }
  return out;
}

/* Scene 1: SFT can fall BELOW the untouched baseline at 1 shot */
step("At 1 shot per class, SFT lands below the model that was never fine-tuned", "The failure mode RFT fixes", function(svg){
  S("line",{x1:90,y1:430,x2:480,y2:430,stroke:C.line,"stroke-width":1.5},svg);
  var bs=bars(svg,120,430,80,30,[56.0,51.7,80.3],[C.slate,C.red,C.teal],["no FT: 56.0","1-shot SFT","1-shot RFT"]);
  var dl=S("line",{x1:90,y1:245,x2:480,y2:245,stroke:C.dim,"stroke-width":1.5,"stroke-dasharray":"6 6",opacity:0},svg);
  var ttl=TX(svg,285,140,"avg accuracy, 4 fine-grained datasets (Qwen2-VL-2B)",{fill:C.ink,"font-size":14,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var note=S("g",{opacity:0},svg);
  S("rect",{x:540,y:150,width:370,height:230,rx:10,fill:"#161d26",stroke:C.teal,"stroke-width":1.5},note);
  var nl=["Fig. 4 example:","SFT answers 'hedgehog' for a dog photo -","no reasoning, just a memorized guess.","Visual-RFT first describes the black-and-","white coat and small size in <think>, then","answers 'Japanese Chin'. Thinking pays."];
  for(var ni=0;ni<nl.length;ni++) TX(note,560,184+ni*26,nl[ni],{fill:ni===1?C.sub:(ni===4?C.teal:C.sub),"font-size":13.5});
  var sum=TX(svg,285,470,"tiny data breaks SFT; the verifier keeps RFT honest",{fill:C.sub,"font-size":14,"text-anchor":"middle",opacity:0});
  var nodes=[ttl].concat(bs,[dl,note,sum]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: the GRPO loop - sample a group, score by rule, normalize */
step("GRPO needs no critic: rewards are normalized inside each group of sampled responses", "Sample, score, normalize", function(svg){
  var qr=S("g",{opacity:0},svg);
  S("rect",{x:50,y:190,width:130,height:90,rx:8,fill:"#161d26",stroke:C.blue,"stroke-width":1.5},qr);
  TX(qr,115,222,"question",{fill:C.ink,"font-size":13,"text-anchor":"middle","font-weight":"bold"});
  TX(qr,115,244,"image +",{fill:C.sub,"font-size":12,"text-anchor":"middle"});
  TX(qr,115,260,"instruction",{fill:C.sub,"font-size":12,"text-anchor":"middle"});
  var a0=arw(svg,185,235,255,235,C.blue);
  var a1=arw(svg,460,235,530,235,C.violet);
  var a2=arw(svg,695,230,743,230,C.orange);
  var cards=[], advs=[];
  var rw=[0.72,0.55,0.10,0.00], av=["+0.38  reinforce","+0.21  reinforce","-0.24  suppress","-0.34  suppress"], ac=[C.teal,C.teal,C.red,C.red];
  for(var i=0;i<4;i++){
    var y=132+i*62;
    var c=S("g",{opacity:0},svg);
    S("rect",{x:260,y:y,width:195,height:48,rx:7,fill:"#161d26",stroke:C.slate,"stroke-width":1.2},c);
    TX(c,270,y+20,"resp "+(i+1)+": <think>+<answer>",{fill:C.sub,"font-size":11});
    TX(c,270,y+40,"R = "+rw[i].toFixed(2),{fill:ac[i],"font-size":13,"font-weight":"bold"});
    cards.push(c);
    advs.push(TX(svg,545,y+30,av[i],{fill:ac[i],"font-size":13.5,opacity:0}));
  }
  var toy=TX(svg,330,440,"toy reward values, illustrating the mechanism",{fill:C.dim,"font-size":12,"text-anchor":"middle","font-style":"italic",opacity:0});
  var mean=TX(svg,650,410,"A_i = (r_i - group mean) / group std",{fill:C.ink,"font-size":14,"text-anchor":"middle",opacity:0});
  var up=box(svg,745,200,160,60,"GRPO update",C.orange,14);
  var kl=TX(svg,825,290,"+ KL to frozen reference model",{fill:C.dim,"font-size":12.5,"text-anchor":"middle",opacity:0});
  var nodes=[qr,a0,a1,a2,up,kl,mean,toy].concat(cards,advs);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: the two reward designs */
step("Detection: box quality by IoU, confidence rewarded only where boxes actually match", "Reward design", function(svg){
  var l1=TX(svg,180,155,"matched box  (iou > 0)",{fill:C.teal,"font-size":14,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var im1=S("g",{opacity:0},svg);
  S("rect",{x:90,y:170,width:180,height:105,rx:8,fill:"#10151c",stroke:C.line},im1);
  S("rect",{x:130,y:195,width:90,height:60,rx:4,fill:"none",stroke:C.teal,"stroke-width":2.5},im1);
  TX(im1,175,188,"door",{fill:C.teal,"font-size":11,"text-anchor":"middle"});
  var f1=TX(svg,295,215,"rc = c_i",{fill:C.ink,"font-size":15,"font-weight":"bold",opacity:0});
  var f1b=TX(svg,292,240,"confident when right",{fill:C.sub,"font-size":11.5,opacity:0});
  var l2=TX(svg,180,320,"unmatched box  (iou = 0)",{fill:C.red,"font-size":14,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var im2=S("g",{opacity:0},svg);
  S("rect",{x:90,y:335,width:180,height:105,rx:8,fill:"#10151c",stroke:C.line},im2);
  S("rect",{x:135,y:360,width:85,height:55,rx:4,fill:"none",stroke:C.red,"stroke-width":2.5,"stroke-dasharray":"6 5"},im2);
  var f2=TX(svg,295,380,"rc = 1 - c_i",{fill:C.ink,"font-size":15,"font-weight":"bold",opacity:0});
  var f2b=TX(svg,292,405,"unconfident when wrong",{fill:C.sub,"font-size":11.5,opacity:0});
  var panel=S("g",{opacity:0},svg);
  S("rect",{x:450,y:140,width:460,height:300,rx:10,fill:"#161d26",stroke:C.blue,"stroke-width":1.5},panel);
  TX(panel,475,175,"Detection reward:",{fill:C.ink,"font-size":15,"font-weight":"bold"});
  TX(panel,475,205,"R_d = R_IoU + R_conf + R_format",{fill:C.teal,"font-size":15});
  TX(panel,475,240,"R_IoU = mean of box IoUs; boxes sorted by",{fill:C.sub,"font-size":13});
  TX(panel,475,260,"confidence, matched at threshold tau",
     {fill:C.sub,"font-size":13});
  TX(panel,475,295,"Classification reward:",{fill:C.ink,"font-size":15,"font-weight":"bold"});
  TX(panel,490,325,"R_cls = R_acc + R_format",{fill:C.teal,"font-size":15});
  TX(panel,475,355,"R_acc = 1 iff the <answer> string matches",{fill:C.sub,"font-size":13});
  TX(panel,475,375,"the ground-truth class, else 0",
     {fill:C.sub,"font-size":13});
  TX(panel,475,415,"R_format: <think> + <answer> tags required",{fill:C.sub,"font-size":13});
  var nodes=[l1,im1,f1,f1b,l2,im2,f2,f2b,panel];
  return {update:function(t){ fadeN(nodes,t); }};
});
/* Scene 4: the full loop - framework of Fig. 3 */
step("The whole method is one loop: sample, score by rule, normalize, update under a KL leash", "Framework", function(svg){
  var b1=box(svg,50,230,150,60,"Policy LVLM",C.blue,13);
  var b1s=TX(svg,125,315,"Qwen2-VL",{fill:C.sub,"font-size":12,"text-anchor":"middle",opacity:0});
  var b1t=TX(svg,125,335,"the model being trained",{fill:C.dim,"font-size":11.5,"text-anchor":"middle",opacity:0});
  var b2=box(svg,265,230,160,60,"sample G responses",C.violet,13);
  var b2s=TX(svg,345,320,"<think> reasoning + <answer>",{fill:C.dim,"font-size":12,"text-anchor":"middle",opacity:0});
  var b3=box(svg,490,160,180,70,"verifiable reward",C.teal,13.5);
  var b3s=TX(svg,580,135,"IoU rule | exact-match | format",{fill:C.dim,"font-size":12,"text-anchor":"middle",opacity:0});
  var b4=box(svg,490,300,180,60,"GRPO advantage",C.orange,13);
  var b4s=TX(svg,580,390,"(r - group mean) / group std",{fill:C.dim,"font-size":12,"text-anchor":"middle",opacity:0});
  var b5=box(svg,740,230,160,60,"policy update",C.ink,13);
  var ref=S("g",{opacity:0},svg);
  S("rect",{x:740,y:350,width:160,height:52,rx:8,fill:"none",stroke:C.slate,"stroke-width":1.5,"stroke-dasharray":"6 5"},ref);
  TX(ref,820,372,"reference model",{fill:C.sub,"font-size":12.5,"text-anchor":"middle"});
  TX(ref,820,390,"frozen (KL anchor)",{fill:C.dim,"font-size":12,"text-anchor":"middle"});
  var a1=arw(svg,200,260,263,260,C.blue);
  var a2=arw(svg,425,245,488,205,C.violet);
  var a3=arw(svg,425,275,488,320,C.violet);
  var a4=arw(svg,670,195,770,228,C.teal);
  var a5=arw(svg,670,330,770,275,C.orange);
  var ak=arw(svg,820,350,820,292,C.slate,"5 4");
  var lp=S("path",{d:"M820,230 L820,120 L125,120 L125,228",fill:"none",stroke:C.dim,"stroke-width":1.5,opacity:0},svg);
  var lph=arw(svg,125,210,125,226,C.dim);
  var lpt=TX(svg,470,110,"next round of questions",{fill:C.dim,"font-size":12,"text-anchor":"middle",opacity:0});
  var nodes=[b1,b1s,b1t,b2,b2s,b3,b3s,b4,b4s,b5,ref,a1,a2,a3,a4,a5,ak,lp,lph,lpt];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: few-shot results across four settings */
step("Across four settings the SFT-vs-RFT gap is 10 to 35 points, at 1-16 images per category", "Few-shot results", function(svg){
  var ttl=TX(svg,480,140,"Visual-RFT vs SFT on Qwen2-VL-2B (Tables 2-5)",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold",opacity:0});
  S("line",{x1:60,y1:430,x2:900,y2:430,stroke:C.line,"stroke-width":1.5},svg);
  var groups=[[75,[51.7,80.3],"Fine-CLS acc, 1-shot"],[285,[21.0,41.5],"COCO mAP, 2-shot"],[495,[10.0,19.4],"LVIS mAP, 10-shot"],[705,[26.8,61.8],"MG mAP, 4-shot"]];
  var nodes=[ttl];
  for(var i=0;i<groups.length;i++){
    var gx=groups[i][0], v=groups[i][1];
    for(var j=0;j<2;j++){
      var h=v[j]*3.4, x=gx+j*67;
      nodes.push(S("rect",{x:x,y:430-h,width:55,height:h,rx:4,fill:j?C.teal:C.orange,opacity:0},svg));
      nodes.push(TX(svg,x+27,430-h-8,v[j].toFixed(1),{fill:C.ink,"font-size":13,"text-anchor":"middle","font-weight":"bold",opacity:0}));
    }
    nodes.push(TX(svg,gx+61,455,groups[i][2],{fill:C.dim,"font-size":12.5,"text-anchor":"middle",opacity:0}));
  }
  nodes.push(TX(svg,330,170,"orange = SFT",{fill:C.orange,"font-size":13,opacity:0}));
  nodes.push(TX(svg,470,170,"teal = Visual-RFT",{fill:C.teal,"font-size":13,opacity:0}));
  nodes.push(TX(svg,480,480,"same images, same steps - only the fine-tuning rule differs",{fill:C.sub,"font-size":13.5,"text-anchor":"middle",opacity:0}));
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 6: headline results */
step("Headline gains over SFT: double-digit mAP jumps from a handful of images per category", "Headline results", function(svg){
  var cards=[["+24.3","accuracy points","fine-grained CLS, 1-shot","(Table 2)"],
             ["+21.9","mAP","COCO 8-cat, 2-shot","(Table 3)"],
             ["+15.4","mAP","LVIS rare, 10-shot","(Table 4)"],
             ["+10.7","mIoU_test","LISA grounding, 239 imgs","(Table 6)"]];
  var nodes=[];
  for(var i=0;i<4;i++){
    var x=40+i*235;
    var c=S("g",{opacity:0},svg);
    S("rect",{x:x,y:170,width:210,height:180,rx:12,fill:"#161d26",stroke:C.teal,"stroke-width":1.5},c);
    TX(c,x+105,235,cards[i][0],{fill:C.teal,"font-size":34,"text-anchor":"middle","font-weight":"bold"});
    TX(c,x+105,270,cards[i][1],{fill:C.ink,"font-size":15,"text-anchor":"middle"});
    TX(c,x+105,305,cards[i][2],{fill:C.sub,"font-size":12.5,"text-anchor":"middle"});
    TX(c,x+105,325,cards[i][3],{fill:C.dim,"font-size":12,"text-anchor":"middle"});
    nodes.push(c);
  }
  var ttl=TX(svg,480,140,"Visual-RFT vs SFT: the rule-based reward does the heavy lifting",{fill:C.ink,"font-size":16,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var sum=TX(svg,480,420,"verifiable rewards + GRPO beat supervised fine-tuning with 10-1000 samples",{fill:C.sub,"font-size":15,"text-anchor":"middle",opacity:0});
  var sum2=TX(svg,480,448,"no reward model, no preference data, no human feedback",{fill:C.dim,"font-size":13.5,"text-anchor":"middle",opacity:0});
  nodes.push(ttl,sum,sum2);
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
    TX(svg, 40, 54, "Visual Reinforcement Fine-Tuning for LVLMs", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al. (ICCV 2025): GRPO + verifiable rewards (IoU, exact match) fine-tune LVLMs from tiny data", { "font-size": 16, fill: C.sub });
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
