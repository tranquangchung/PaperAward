/* KPConv: Flexible and Deformable Convolution for Point Clouds (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

/* Scene 1: why grids fail on points */
step("Images live on regular grids; point clouds are sparse, unordered and vary in density", "No grid, no fixed kernel", function(svg){
  var t1=TX(svg,200,140,"Image: regular grid",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold"});
  var cells=[];
  for(var r=0;r<5;r++)for(var c=0;c<5;c++){
    cells.push(S("rect",{x:120+c*32,y:158+r*26,width:28,height:22,rx:3,fill:(r===2&&c===2)?C.teal:"#334155",opacity:0.85},svg));
  }
  var t2=TX(svg,660,140,"Points: sparse, unordered, varying density",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold"});
  var pts=S("g",{opacity:0},svg);
  var dense=[[600,235],[608,228],[616,238],[604,246],[614,250],[596,242],[620,232],[610,258],[598,254],[624,244],[590,230],[606,218]];
  for(var i=0;i<dense.length;i++) dot(pts,dense[i][0],dense[i][1],3.2,C.slate);
  var sparse=[[740,190],[762,205],[730,225],[775,180],[755,240],[720,200]];
  for(var j=0;j<sparse.length;j++) dot(pts,sparse[j][0],sparse[j][1],3.2,C.slate);
  var wall=S("g",{opacity:0},svg);
  for(var w=0;w<8;w++) dot(wall,660+w*14,300-((w*7)%18),2.4,C.dim);
  var a1=arw(svg,300,230,540,230,C.dim,"6 5");
  var note=TX(svg,450,385,"Weights need addresses: on a grid it is (row, col) - on points there is none.",{fill:C.sub,"font-size":14,"text-anchor":"middle"});
  var nodes=[t1,cells[0],a1,pts,wall,t2,note];
  return {update:function(t){
    for(var i=1;i<6;i++) cells[i].setAttribute("opacity",0.85*ease(clamp(t*1.4,0,1)));
    fadeN([t1,a1,pts,wall,t2,note],t);
  }};
});

/* Scene 2: kernel points + correlation */
step("KPConv: K kernel points carry weight matrices inside a radius-r ball", "Explicit kernel, learned directly", function(svg){
  var circ=S("circle",{cx:280,cy:265,r:98,fill:"none",stroke:C.dim,"stroke-width":1.5,"stroke-dasharray":"4 5",opacity:0},svg);
  var g=S("g",{opacity:0},svg);
  var nb=[[240,230],[258,252],[232,285],[262,300],[300,238],[310,275],[335,250],[290,320],[250,330],[325,305],[215,255],[345,285]];
  for(var i=0;i<nb.length;i++) dot(g,nb[i][0],nb[i][1],3.4,C.slate);
  var kp=S("g",{opacity:0},svg);
  var kps=[[280,265],[280,215],[323,240],[323,290],[280,315],[237,290],[237,240]];
  for(var k=0;k<kps.length;k++){ dot(kp,kps[k][0],kps[k][1],6,C.ink); dot(kp,kps[k][0],kps[k][1],2.5,C.bg); }
  var links=S("g",{opacity:0},svg);
  for(var l=0;l<3;l++){
    var ln=S("line",{x1:258,y1:252,x2:kps[l][0],y2:kps[l][1],stroke:C.teal,"stroke-width":1.6,"stroke-dasharray":"3 3"},links);
  }
  var lab1=TX(svg,280,385,"ball of radius r",{fill:C.sub,"font-size":13,"text-anchor":"middle",opacity:0});
  var title=TX(svg,560,150,"g(y) = sum_k  h(y, e_k) W_k",{fill:C.teal,"font-size":17,"font-weight":"bold",opacity:0});
  var f2=TX(svg,560,190,"h = max(0, 1 - d/sigma)",{fill:C.ink,"font-size":15,opacity:0});
  var lg=S("g",{opacity:0},svg);
  dot(lg,570,225,5.5,C.ink); TX(lg,586,230,"kernel point - owns weight matrix W_k",{fill:C.sub,"font-size":13});
  dot(lg,570,255,3.4,C.slate); TX(lg,586,260,"neighbor point - gets all matrices",{fill:C.sub,"font-size":13});
  var lg2=S("g",{opacity:0},svg);
  TX(lg2,560,295,"dashed teal: correlation h - closer means larger",{fill:C.teal,"font-size":13});
  var lg3=TX(svg,560,330,"K = 15 kernel points by default; sigma = 1.0 x cell size",{fill:C.sub,"font-size":13,opacity:0});
  return {update:function(t){
    fadeN([circ,g,kp,links,lab1],t);
    fadeN([title,f2,lg,lg2,lg3],t);
  }};
});

/* Scene 3: deformable + regularization */
step("Deformable KPConv learns per-location shifts, kept sane by two losses", "Fit the geometry, do not drift", function(svg){
  var top=TX(svg,450,135,"A rigid KPConv predicts 3D shifts Delta_k(x) for the kernel points (learning rate 0.1x)",{fill:C.ink,"font-size":14,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var b1=S("g",{opacity:0},svg);
  S("circle",{cx:185,cy:245,r:62,fill:"none",stroke:C.dim,"stroke-width":1.4,"stroke-dasharray":"4 4"},b1);
  var rk=[[185,245],[185,205],[220,225],[220,265],[185,285],[150,265],[150,225]];
  for(var i=0;i<rk.length;i++){ dot(b1,rk[i][0],rk[i][1],5,C.ink); dot(b1,rk[i][0],rk[i][1],2,C.bg); }
  var l1=TX(svg,185,330,"rigid kernel (fixed)",{fill:C.sub,"font-size":13,"text-anchor":"middle",opacity:0});
  var a1=arw(svg,260,245,360,245,C.orange);
  var l2=TX(svg,310,225,"shifts",{fill:C.orange,"font-size":13,"text-anchor":"middle",opacity:0});
  var b2=S("g",{opacity:0},svg);
  S("circle",{cx:445,cy:245,r:62,fill:"none",stroke:C.dim,"stroke-width":1.4,"stroke-dasharray":"4 4"},b2);
  var gp=[[420,225],[435,240],[415,260],[450,215],[465,255],[430,275]];
  for(var j=0;j<gp.length;j++) dot(b2,gp[j][0],gp[j][1],3.2,C.slate);
  var dk=[[445,230],[455,205],[480,225],[475,262],[448,272],[420,242],[412,215]];
  for(var k2=0;k2<dk.length;k2++){ dot(b2,dk[k2][0],dk[k2][1],5,C.teal); dot(b2,dk[k2][0],dk[k2][1],2,C.bg); arrow(b2,dk[k2][0]-6,dk[k2][1]-6,dk[k2][0]+4,dk[k2][1]+3,C.orange); }
  var l3=TX(svg,445,330,"deformable kernel (learned)",{fill:C.sub,"font-size":13,"text-anchor":"middle",opacity:0});
  var boxA=S("g",{opacity:0},svg);
  S("rect",{x:120,y:352,width:290,height:52,rx:8,fill:C.bg,stroke:C.teal,"stroke-width":1.2},boxA);
  TX(boxA,135,373,"L_fit: kernel point must stay near its",{fill:C.ink,"font-size":12.5});
  TX(boxA,135,391,"closest neighbor - no drifting into space",{fill:C.ink,"font-size":12.5});
  var boxB=S("g",{opacity:0},svg);
  S("rect",{x:460,y:352,width:290,height:52,rx:8,fill:C.bg,stroke:C.violet,"stroke-width":1.2},boxB);
  TX(boxB,475,373,"L_rep: penalize kernel points whose",{fill:C.ink,"font-size":12.5});
  TX(boxB,475,391,"influence areas overlap - no collapsing",{fill:C.ink,"font-size":12.5});
  var a2=arw(svg,445,310,320,352,C.dim,"4 4");
  var a3=arw(svg,445,310,580,352,C.dim,"4 4");
  return {update:function(t){
    fadeN([top,b1,l1,a1,l2,b2,l3],t);
    fadeN([boxA,boxB],t);
  }};
});

/* Scene 4: network stack */
step("Five bottleneck blocks; grid subsampling doubles the cell size at every pooling", "KP-CNN classifies, KP-FCNN segments", function(svg){
  var title=TX(svg,60,135,"points + features flow through KPConv residual blocks",{fill:C.sub,"font-size":14,opacity:0});
  var dims=["64","128","256","512","1024"];
  var blocks=[],dens=[],lbls=[];
  for(var i=0;i<5;i++){
    var x=150+i*120;
    var b=S("g",{opacity:0},svg);
    S("rect",{x:x,y:175,width:78,height:64,rx:8,fill:C.bg,stroke:C.teal,"stroke-width":1.4},b);
    TX(b,x+39,200,"KPConv",{fill:C.ink,"font-size":13,"text-anchor":"middle","font-weight":"bold"});
    TX(b,x+39,220,"residual",{fill:C.sub,"font-size":11,"text-anchor":"middle"});
    TX(b,x+39,163,dims[i],{fill:C.orange,"font-size":13,"text-anchor":"middle"});
    blocks.push(b);
    var d=S("g",{opacity:0},svg);
    var npts=9-i*1;
    for(var p=0;p<npts;p++) dot(d,x+12+p*((60)/(npts-1)),262+((p*13)%22),2.4,C.slate);
    dens.push(d);
    lbls.push(TX(b,x+39,258,"cell x"+(i===0?1:Math.pow(2,i)),{fill:C.dim,"font-size":11,"text-anchor":"middle"}));
  }
  var arcs=S("g",{opacity:0},svg);
  for(var s2=0;s2<4;s2++) arrow(arcs,150+s2*120+82,207,150+(s2+1)*120-4,207,C.dim);
  var head=S("g",{opacity:0},svg);
  arrow(head,708,190,760,190,C.dim);
  S("rect",{x:762,y:150,width:130,height:56,rx:8,fill:C.bg,stroke:C.blue,"stroke-width":1.3},head);
  TX(head,827,172,"KP-CNN",{fill:C.ink,"font-size":13,"text-anchor":"middle","font-weight":"bold"});
  TX(head,827,192,"global pool + FC",{fill:C.sub,"font-size":11,"text-anchor":"middle"});
  var head2=S("g",{opacity:0},svg);
  arrow(head2,708,230,760,255,C.dim);
  S("rect",{x:762,y:236,width:130,height:56,rx:8,fill:C.bg,stroke:C.violet,"stroke-width":1.3},head2);
  TX(head2,827,258,"KP-FCNN",{fill:C.ink,"font-size":13,"text-anchor":"middle","font-weight":"bold"});
  TX(head2,827,278,"decoder + skips",{fill:C.sub,"font-size":11,"text-anchor":"middle"});
  var note=TX(svg,450,390,"Deformable kernels replace rigid ones in the last 5 blocks; 14.3M params (rigid) / 15.2M (deform).",{fill:C.sub,"font-size":13,"text-anchor":"middle",opacity:0});
  return {update:function(t){
    fadeN([title],t);
    fadeN(blocks.concat([arcs,head,head2,note]),t);
    for(var i=0;i<dens.length;i++) dens[i].setAttribute("opacity",ease(clamp((t-i*0.1)/0.3,0,1)));
  }};
});

/* Scene 5: ablation bars */
step("Ablation: with only 4 kernel points, rigid loses 3.5% mIoU, deformable just 1.5%", "Capacity spent wisely", function(svg){
  var title=TX(svg,450,140,"mIoU lost on Scannet validation when K drops from 15 to 4",{fill:C.ink,"font-size":15,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var ax=S("line",{x1:200,y1:330,x2:760,y2:330,stroke:C.dim,"stroke-width":1.4,opacity:0});
  var barR=S("g",{opacity:0},svg);
  S("rect",{x:290,y:190,width:110,height:140,rx:6,fill:C.red,opacity:0.85},barR);
  var vR=TX(barR,345,175,"-3.5%",{fill:C.red,"font-size":19,"text-anchor":"middle","font-weight":"bold"});
  var nR=TX(barR,345,356,"rigid",{fill:C.sub,"font-size":14,"text-anchor":"middle"});
  var barD=S("g",{opacity:0},svg);
  S("rect",{x:520,y:270,width:110,height:60,rx:6,fill:C.teal,opacity:0.85},barD);
  var vD=TX(barD,575,255,"-1.5%",{fill:C.teal,"font-size":19,"text-anchor":"middle","font-weight":"bold"});
  var nD=TX(barD,575,356,"deformable",{fill:C.sub,"font-size":14,"text-anchor":"middle"});
  var note=TX(svg,450,395,"Deformable kernels keep describing the scene with fewer kernel points.",{fill:C.sub,"font-size":13,"text-anchor":"middle",opacity:0});
  return {update:function(t){
    fadeN([title,ax],t);
    fadeN([barR,barD],t);
    barR.setAttribute("transform","translate(0,"+(1-ease(clamp(t*1.3,0,1)))*60+")");
    barD.setAttribute("transform","translate(0,"+(1-ease(clamp((t-0.2)*1.3,0,1)))*60+")");
    fadeN([note],t);
  }};
});

/* Scene 6: headline */
step("One operator, new state of the art on five datasets", "Thomas et al., ICCV 2019", function(svg){
  var cards=[];
  var data=[
    ["ModelNet40 OA","92.9","rigid, no normals",C.teal],
    ["ShapeNetPart","86.4","mIoU, deform",C.orange],
    ["S3DIS k-fold","70.6","mIoU, deform",C.blue],
    ["Scannet"," +19","mIoU vs prior point convs",C.violet]
  ];
  for(var i=0;i<4;i++){
    var g=S("g",{opacity:0},svg);
    var x=55+i*212;
    S("rect",{x:x,y:110,width:192,height:128,rx:10,fill:C.bg,stroke:data[i][3],"stroke-width":1.6},g);
    TX(g,x+96,140,data[i][0],{fill:C.sub,"font-size":14,"text-anchor":"middle"});
    TX(g,x+96,185,data[i][1],{fill:C.ink,"font-size":30,"text-anchor":"middle","font-weight":"bold"});
    TX(g,x+96,215,data[i][2],{fill:data[i][3],"font-size":12,"text-anchor":"middle"});
    cards.push(g);
  }
  var l1=TX(svg,450,290,"Explicit kernel weights beat MLP kernels on classification, parts and scenes.",{fill:C.sub,"font-size":15,"text-anchor":"middle",opacity:0});
  var l2=TX(svg,450,318,"Deformable shifts win on large, diverse indoor datasets.",{fill:C.sub,"font-size":15,"text-anchor":"middle",opacity:0});
  var big=TX(svg,450,372,"Convolution comes to points",{fill:C.teal,"font-size":24,"text-anchor":"middle","font-weight":"bold",opacity:0});
  var big2=TX(svg,450,402,"Thomas et al., ICCV 2019 - KPConv, arXiv 1904.08889",{fill:C.dim,"font-size":13,"text-anchor":"middle",opacity:0});
  return {update:function(t){
    fadeN(cards,t);
    fadeN([l1,l2,big,big2],t);
  }};
});
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "KPConv: Flexible and Deformable Convolution for Point Clouds", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Thomas et al. (ICCV 2019): kernel-point convolution for points, rigid + deformable - SOTA on 5 benchmarks", { "font-size": 16, fill: C.sub });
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
