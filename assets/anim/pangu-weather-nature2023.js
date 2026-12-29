/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pangu-weather-nature2023.js"></script>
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
step("Numerical weather prediction costs hours of supercomputer time; AI forecasts have trailed it in accuracy", "The problem", function(svg){
  var nwp=mbox(svg,60,130,400,96,["numerical weather prediction (NWP):","solve physics PDEs on a 0.25-degree grid","hours on supercomputers, every single run","cost also caps the number of ensemble members"],C.red,12);
  var ai=mbox(svg,500,130,400,96,["AI weather models before 2023:","fast, but less accurate than NWP","FourCastNet 5-day Z500 RMSE 462.5","vs 333.7 for the operational IFS"],C.red,12);
  var goal=box(svg,60,266,840,48,"Pangu-Weather: a 3D transformer on 39 years of ERA5 that beats IFS RMSE - at 1.4 s per forecast",C.teal,13);
  var n1=TX(svg,60,352,"Bi, Xie, Zhang, Chen, Gu, Tian - Huawei Cloud, Nature 2023; models and code released open-source",{fill:C.dim,"font-size":12.5});
  var n2=TX(svg,60,378,"test year 2018, all leads 1-168 h, ten variables, against ERA5 reanalysis",{fill:C.dim,"font-size":12.5});
  var nodes=[nwp,ai,goal,n1,n2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: the input cube */
step("Weather is a 3D cube: 13 pressure levels plus surface, patch-embedded into 8x360x181 tokens", "Input cube", function(svg){
  var era=mbox(svg,60,130,330,112,["ERA5 state at time t0:","1440 x 721 grid, 0.25-degree pixels","13 of 37 pressure levels (50-1000 hPa)","5 upper-air + 4 surface variables","= 69 fields, each normalized 1979-2017"],C.blue,11.5);
  var pe=mbox(svg,440,130,290,112,["patch embedding:","upper-air 2x4x4 -> 7x360x181xC","surface 4x4 -> 360x181xC","concat -> 8x360x181xC, C=192","+ topography / land-sea / soil masks"],C.violet,11.5);
  var a1=arrowG(svg,394,186,436,186,C.line);
  var stack=S("g",{opacity:0},svg);
  for(var k=0;k<13;k++){ S("rect",{x:790,y:132+k*8,width:110,height:6,rx:2,fill:k%2?C.slate:C.blue},stack); }
  TX(stack,845,258,"13 levels + surface",{fill:C.dim,"font-size":11,"text-anchor":"middle"});
  var a2=arrowG(svg,734,186,782,186,C.line);
  var n1=TX(svg,60,300,"pressure becomes a spatial dimension: attention sees height AND geography in one cube",{fill:C.teal,"font-size":12.5});
  var n2=TX(svg,60,326,"training data: 1979-2017 (341,880 hourly states per epoch); validate 2019, test 2018",{fill:C.dim,"font-size":12.5});
  var n3=TX(svg,60,352,"Dec-2018 upper-air excluded after an ECMWF server error; 1 Jan 2018 overlaps training",{fill:C.dim,"font-size":12.5});
  var nodes=[era,pe,a1,stack,a2,n1,n2,n3];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: 3DEST architecture */
step("3DEST: a Swin-style encoder-decoder with an Earth-specific positional bias, ~64M parameters", "3DEST", function(svg){
  var seq=["patch embed","encoder x8","decoder x8","patch recovery","69 fields"];
  var bx=[],ar=[];
  for(var i=0;i<5;i++){ bx.push(box(svg,50+i*180,130,160,46,seq[i],i===1||i===2?C.teal:C.slate,12.5)); if(i<4) ar.push(arrowG(svg,214+i*180,153,226+i*180,153,C.line)); }
  var d1=mbox(svg,60,230,400,80,["Earth-specific positional bias:","learned bias keyed by absolute latitude-height","replaces Swin's translation-invariant relative bias","bias parameters grow x527, compute cost unchanged"],C.orange,11.5);
  var d2=mbox(svg,500,230,400,80,["resolution schedule:","8x360x181xC for the first 2 encoder layers","8x180x91x2C for the next 6 (and mirrored decode)","skip link: encoder layer 2 -> decoder layer 7"],C.blue,11.5);
  var n1=TX(svg,60,346,"why: weather is not translation-invariant - polar dynamics differ from equatorial ones",{fill:C.dim,"font-size":12.5});
  var n2=TX(svg,60,372,"four separate networks trained: leads 1 h / 3 h / 6 h / 24 h, MAE loss, 100 epochs each",{fill:C.dim,"font-size":12.5});
  var nodes=bx.concat(ar,[d1,d2,n1,n2]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 4: hierarchical temporal aggregation */
step("Greedy chaining: call the largest lead-time model that fits - 56 h becomes five calls, not 56", "Aggregation", function(svg){
  var pts=["A0 (t0)","FM24","A24","FM24","A48","FM6","A54","FM1","A55","FM1","A56"];
  var bx=[],ar=[];
  for(var i=0;i<11;i++){
    var isM=i%2===1;
    bx.push(box(svg,40+i*78,140,68,42,pts[i],isM?C.teal:C.slate,11));
    if(i<10) ar.push(arrowG(svg,110+i*78,161,116+i*78,161,C.line));
  }
  var n1=TX(svg,40,222,"each prediction feeds back as the next input; greedy picks the largest affordable lead at every step",{fill:C.dim,"font-size":12.5});
  var m=mbox(svg,60,266,400,80,["why fewer hops win:","errors accumulate per call, and FM24 is the","most accurate model per call - so long jumps","first; 56 h = 2xFM24 + 1xFM6 + 2xFM1"],C.blue,11.5);
  var s=mbox(svg,500,266,400,80,["inference cost:","1.4 s per forecast on a single GPU","> 10,000x faster than an operational IFS run","horizons up to 168 h (one week)"],C.teal,11.5);
  var n2=TX(svg,60,382,"training: Adam, batch 192, cosine LR 5e-4 -> 0, ~16 days on 192 Tesla-V100 GPUs per model",{fill:C.dim,"font-size":12.5});
  var nodes=bx.concat(ar,[n1,m,s,n2]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: results */
step("5-day Z500 RMSE on the 2018 test: Pangu 296.7 vs IFS 333.7 vs FourCastNet 462.5", "Results", function(svg){
  var t1=TX(svg,60,120,"RMSE, geopotential at 500 hPa, 5-day lead (lower is better)",{fill:C.ink,"font-size":13});
  var b1=hbar(svg,60,140,560,296.7/500,C.teal,"296.7  Pangu-Weather");
  var b2=hbar(svg,60,172,560,333.7/500,C.orange,"333.7  operational IFS");
  var b3=hbar(svg,60,204,560,462.5/500,C.red,"462.5  FourCastNet");
  var n1=TX(svg,60,262,"RMSE typically 10% lower than IFS and 30% lower than FourCastNet, across all leads 1-168 h",{fill:C.dim,"font-size":12.5});
  var n2=TX(svg,60,288,"ACC higher than IFS on all ten variables; same accuracy reached 10-15 h earlier than IFS",{fill:C.dim,"font-size":12.5});
  var e1=mbox(svg,60,320,410,64,["ensemble (100 members, Perlin-noise input):","worse at short range, significantly better at 5-7 days","spread-skill < 1: still underdispersive"],C.violet,11.5);
  var e2=mbox(svg,510,320,390,64,["time gain:","vs IFS 10-15 h, specific humidity > 24 h","vs FourCastNet up to 40 h"],C.teal,11.5);
  var nodes=[t1,b1,b2,b3,n1,n2,e1,e2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 6: tropical cyclone tracking (headline) */
step("Headline: cyclone tracks beat ECMWF-HRES on 88 named 2018 storms - Yutu's landfall 6 days ahead", "TC tracking", function(svg){
  var panel=S("g",{opacity:0},svg);
  S("rect",{x:50,y:110,width:420,height:250,rx:10,fill:"#10151c",stroke:C.line,"stroke-width":1},panel);
  S("path",{d:"M90,330 C180,300 260,250 330,180",stroke:C.teal,"stroke-width":2.5,fill:"none"},panel);
  S("path",{d:"M90,330 C190,310 290,290 400,200",stroke:C.orange,"stroke-width":2.5,fill:"none","stroke-dasharray":"6 5"},panel);
  var dots=[[90,330],[156,304],[218,270],[276,229],[330,180]];
  for(var i=0;i<dots.length;i++){ S("circle",{cx:dots[i][0],cy:dots[i][1],r:4,fill:C.teal},panel); }
  var hd=[[165,314],[241,291],[319,256],[400,200]];
  for(var j=0;j<hd.length;j++){ S("circle",{cx:hd[j][0],cy:hd[j][1],r:4,fill:C.orange},panel); }
  TX(panel,260,352,"solid: Pangu-Weather   dashed: ECMWF-HRES (9 km)",{fill:C.dim,"font-size":11,"text-anchor":"middle"});
  TX(panel,120,140,"Kong-rey / Yutu 2018, dots 6 h apart",{fill:C.ink,"font-size":11.5});
  var st=mbox(svg,510,120,390,96,["mean direct position error, 88 named TCs:","3 days:  120.29 km  vs  162.28 km (HRES)","5 days:  195.65 km  vs  272.10 km (HRES)","centers = local minima of predicted MSLP"],C.teal,11.5);
  var yutu=mbox(svg,510,240,390,64,["Typhoon Yutu (2018-26):","correct Philippines landfall 6 days ahead;","HRES turns it northeast, agrees > 48 h later"],C.orange,11.5);
  var n1=TX(svg,60,400,"first AI system to beat operational NWP accuracy on all variables - the starting point of the AI-weather wave",{fill:C.teal,"font-size":12.5});
  var nodes=[panel,st,yutu,n1];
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
    TX(svg, 40, 54, "Accurate medium-range global weather forecasting with 3D neural networks", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bi et al. (Huawei, Nature 2023): 3D transformer beats operational IFS - a week of forecast in 1.4 s", { "font-size": 16, fill: C.sub });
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
