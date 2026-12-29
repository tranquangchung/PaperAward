/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/webgpt-arxiv2021.js"></script>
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
step("LFQA lagged humans in 2021: models either retrieved without grounding or synthesized and hallucinated", "The problem", function(svg){
  var a=mbox(svg,60,140,380,80,["retrieval-first systems:","find documents, synthesize freehand","no check that claims match sources"],C.red,12.5);
  var b=mbox(svg,520,140,380,80,["synthesis-first systems:","fluent paragraph-length answers","but non-imitative falsehoods"],C.red,12.5);
  var goal=box(svg,60,270,840,44,"WebGPT: one model browses a text-based web AND must quote the pages it read",C.teal,13);
  var p1=TX(svg,60,350,"retrieval outsourced to the Bing Web Search API; synthesis to fine-tuned GPT-3",{fill:C.dim,"font-size":12.5});
  var p2=TX(svg,60,376,"the contribution is the combination: faithful objectives plus quoted references",{fill:C.dim,"font-size":12.5});
  var nodes=[a,b,goal,p1,p2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: the environment */
step("The browser is plain text: eight-line observations in, ten discrete commands out", "Environment", function(svg){
  var obs=mbox(svg,60,120,430,170,["Question: why do crows bring gifts?","Quotes: [1] Gifts From Crows ...","Past actions: Search / Click / Quote","Title: Search results for: crows","Scrollbar: 0 - 11","Text: [0] How to Make Friends ...","Actions left: 96","Next action:"],C.blue,11.5);
  var cmds=mbox(svg,530,120,370,170,["Search <query>","Clicked on link <link ID>","Find in page: <text>","Quote: <text>","Scrolled down/up <1,2,3>","Top","Back","End: Answer / End: Nonsense"],C.violet,11.5);
  var n1=TX(svg,60,330,"quote a sentence present on the page and it joins the reference list",{fill:C.teal,"font-size":12.5});
  var n2=TX(svg,60,356,"any other text is an invalid action: it counts towards the budget, then is ignored",{fill:C.dim,"font-size":12.5});
  var n3=TX(svg,60,382,"evaluation: sampling temperature 0.8, at most 100 browsing actions",{fill:C.dim,"font-size":12.5});
  var nodes=[obs,cmds,n1,n2,n3];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: demonstrations */
step("Humans browse and write cited answers; those sessions become ~6,000 demonstrations", "Demonstrations", function(svg){
  var seq=["Search","Click link","Quote evidence","Scroll / Back","End: Answer"];
  var bx=[],ar=[];
  for(var i=0;i<5;i++){ bx.push(box(svg,60+i*170,140,150,44,seq[i],C.slate,12.5)); if(i<4) ar.push(arrowG(svg,214+i*170,162,226+i*170,162,C.line)); }
  var d1=mbox(svg,60,240,400,60,["~6,000 demonstrations, 92% ELI5","commands issued by humans = labels for BC"],C.teal,12.5);
  var d2=mbox(svg,500,240,400,60,["~21,500 pairwise comparisons, 98% ELI5","which of two answers labelers preferred"],C.teal,12.5);
  var n1=TX(svg,60,340,"the task is defined so humans can do it too - that is what makes imitation possible",{fill:C.dim,"font-size":12.5});
  var nodes=bx.concat(ar,[d1,d2,n1]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 4: four training methods */
step("One data pool, four methods: clone, score, RL, or resample - the best mix is BC + rejection sampling", "Training", function(svg){
  var dm=mbox(svg,60,150,170,50,["demonstrations","~6,000"],C.slate,12);
  var cp=mbox(svg,60,300,170,50,["comparisons","~21,500"],C.slate,12);
  var bc=mbox(svg,320,120,240,50,["BC: clone the demos","supervised on commands"],C.violet,12);
  var rm=mbox(svg,320,280,240,50,["RM: Elo scalar from","comparisons, ties = soft 50%"],C.orange,12);
  var rl=mbox(svg,650,120,250,50,["RL: PPO, episode reward","plus per-token KL penalty"],C.blue,12);
  var rs=mbox(svg,650,280,250,50,["RS: best-of-n against RM","n = 4, 16 or 64"],C.teal,12);
  var a1=arrowG(svg,234,170,316,150,C.line);
  var a2=arrowG(svg,234,320,316,305,C.line);
  var a4=arrowG(svg,564,145,646,140,C.line);
  var a5=arrowG(svg,564,305,646,300,C.line);
  var a6=arrowG(svg,564,310,646,150,C.line);
  var a7=arrowG(svg,564,150,646,295,C.line);
  var n1=TX(svg,60,400,"BC feeds both RM-derived training and the sampling pool; RL gave some benefit over BC alone",{fill:C.dim,"font-size":12.5});
  var nodes=[dm,cp,bc,rm,rl,rs,a1,a2,a4,a5,a6,a7,n1];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: rejection sampling */
step("Rejection sampling spends inference compute: sample n answers, keep the reward model's favorite", "Rejection sampling", function(svg){
  var bs=[],lbl=[];
  var scores=[0.41,0.58,0.37,0.66];
  for(var i=0;i<4;i++){
    var col = i===3 ? C.teal : C.slate;
    bs.push(mbox(svg,90+i*210,150,170,64,["sample "+(i+1),"RM score "+scores[i].toFixed(2)],col,12.5));
  }
  var keep=box(svg,90+3*210,250,170,44,"kept: highest score",C.teal,12.5);
  var ka=arrowG(svg,90+3*210+85,218,90+3*210+85,246,C.teal);
  var n1=TX(svg,60,330,"n grows with the compute budget: 760M best-of-4, 13B best-of-16, 175B best-of-64",{fill:C.dim,"font-size":12.5});
  var n2=TX(svg,60,356,"no extra training - and it beat PPO against the same reward model in this environment",{fill:C.dim,"font-size":12.5});
  var nodes=bs.concat([keep,ka,n1,n2]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 6: headline result */
step("ELI5 test set: the 175B best-of-64 model beats human demonstrators and Reddit references", "Headline result", function(svg){
  var rows=[[56,"vs human demonstrators (56%)",C.teal],[69,"vs ELI5 reference answers (69%)",C.teal],[23,"Krishna et al. 2021 best (23%)",C.slate]];
  var bars=[];
  for(var i=0;i<rows.length;i++){
    bars.push(hbar(svg,60,150+i*40,230,rows[i][0]/80.0,rows[i][2],rows[i][1]));
  }
  var hi=mbox(svg,480,140,420,64,["56% and 69% human preference","175B best-of-64, ties counted as 50%"],C.teal,13);
  var r1=TX(svg,480,240,"TruthfulQA: every WebGPT model beats every GPT-3 prompt",{fill:C.ink,"font-size":12.5});
  var r2=TX(svg,480,266,"on both truthful and truthful-and-informative",{fill:C.ink,"font-size":12.5});
  var r3=TX(svg,480,306,"truthful-and-informative rises with WebGPT size; not for GPT-3",{fill:C.dim,"font-size":12});
  var nodes=bars.concat([hi,r1,r2,r3]);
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
    TX(svg, 40, 54, "WebGPT: Browser-Assisted Question-Answering with Human Feedback", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nakano et al. (OpenAI, arXiv 2021): GPT-3 learns to browse, then beats answer-writers with reward feedback", { "font-size": 16, fill: C.sub });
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
