/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/show-o-iclr2025.js"></script>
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
step("Two pillars, two model stacks - until now", "The problem", function(svg){
  var u=mbox(svg,50,120,270,110,["UNDERSTANDING only:","MLLMs like LLaVA, Qwen-VL","answer VQA, describe images","but cannot draw a thing"],C.blue,12);
  var g=mbox(svg,345,120,270,110,["GENERATION only:","diffusion: SD, SD3, Imagen","paint from text with a","separate text encoder"],C.violet,12);
  var x=mbox(svg,640,120,270,110,["fully-AR unification:","Chameleon: one model,","but token-by-token images","need many sampling steps"],C.orange,12);
  var a1=arrowG(svg,185,240,185,268,C.line), a2=arrowG(svg,480,240,480,268,C.line), a3=arrowG(svg,775,240,775,268,C.line);
  var goal=box(svg,50,272,860,52,"Show-o: ONE Phi-1.5 1.3B transformer - autoregressive text + MaskGIT-style discrete diffusion for images",C.teal,13.5);
  var n1=TX(svg,50,362,"Xie, Mao, Bai, Zhang et al. - Show Lab NUS + ByteDance, ICLR 2025; code and models at github.com/showlab/Show-o",{fill:C.dim,"font-size":12.5});
  var n2=TX(svg,50,388,"no extra text encoder, no diffusion U-Net: image tokens join the LLM vocabulary",{fill:C.dim,"font-size":12.5});
  var nodes=[u,g,x,a1,a2,a3,goal,n1,n2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 2: tokenization */
step("Images become tokens: LFQ codebook of 8192, 256x256 image -> 16x16 grid", "Tokenization", function(svg){
  var img=S("g",{opacity:0},svg);
  S("rect",{x:60,y:130,width:120,height:120,rx:6,fill:"#1d2733",stroke:C.line},img);
  for(var r=0;r<4;r++)for(var c=0;c<4;c++) S("rect",{x:66+c*28,y:136+r*28,width:24,height:24,rx:3,fill:[C.teal,C.blue,C.violet,C.slate][(r+c)%4],opacity:.75},img);
  TX(img,120,272,"256 x 256 image",{fill:C.dim,"font-size":11,"text-anchor":"middle"});
  var a1=arrowG(svg,190,190,240,190,C.line);
  var lfq=mbox(svg,244,140,180,100,["MAGVIT-v2 LFQ","codebook K = 8,192","256 discrete tokens","(16 x 16 grid)"],C.teal,11.5);
  var a2=arrowG(svg,428,190,478,190,C.line);
  var voc=mbox(svg,482,120,230,140,["unified vocabulary:","LLM text tokens","+ 8,192 new image","embeddings (learned","from scratch on the","Phi-1.5 1.3B LLM)"],C.blue,11.5);
  var txt=mbox(svg,730,140,180,100,["text: LLM tokenizer","unchanged; Show-o","encodes text conditions","itself - no CLIP-T5"],C.violet,11.5);
  var n1=TX(svg,60,320,"embedding layer grows by exactly 8,192 slots; only QK-Norm is added to every attention layer",{fill:C.teal,"font-size":12.5});
  var n2=TX(svg,60,346,"optional: continuous MAGVIT-v2 / CLIP-ViT features for understanding (Show-o-dagger / Show-o-double-dagger)",{fill:C.dim,"font-size":12});
  var nodes=[img,a1,lfq,a2,voc,txt,n1,n2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 3: unified prompting */
step("Every task is one flat sequence with task and boundary tokens", "Unified prompting", function(svg){
  var t1=TX(svg,50,128,"[MMU]  understanding / VQA:",{fill:C.blue,"font-size":13});
  var seqA=["[MMU]","[SOI]","img tok x256","[EOI]","[SOT]","question?","answer","[EOT]"];
  var bx=[],cols=[C.slate,C.blue,C.blue,C.blue,C.teal,C.teal,C.teal,C.slate];
  for(var i=0;i<8;i++){ var w=i==2||i==5||i==6?108:88; bx.push(box(svg,50+i*100,142,w,40,seqA[i],cols[i],10.5)); }
  var t2=TX(svg,50,218,"[T2I]  text-to-image generation:",{fill:C.teal,"font-size":13});
  var seqB=["[T2I]","[SOT]","a blue sports car","[EOT]","[SOI]","[MASK] x256","[EOI]"];
  var wB=[88,88,150,88,88,140,88];
  var bx2=[]; var xx=50;
  for(var j=0;j<7;j++){ bx2.push(box(svg,xx,232,wB[j],40,seqB[j],j==5?C.orange:C.slate,j==5?11:10.5)); xx+=wB[j]+12; }
  var n1=mbox(svg,50,300,420,96,["inpainting / extrapolation:","mask the tokens to redraw, add a","new text prompt - zero fine-tuning;","interleaved video-keyframe recipes","use the same markers repeatedly"],C.violet,11.5);
  var n2=mbox(svg,490,300,420,96,["[SOT]/[EOT] bracket text,","[SOI]/[EOI] bracket image tokens;","the task token routes attention","and the decoding loop - one","format covers every task"],C.blue,11.5);
  var nodes=[t1].concat(bx).concat([t2]).concat(bx2).concat([n1,n2]);
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 4: omni-attention */
step("Omni-attention: causal for text, full attention for image tokens - one mask", "Omni-attention", function(svg){
  function matrix(x0,y0,mode){
    var g=S("g",{opacity:0},svg);
    for(var r=0;r<6;r++)for(var c=0;c<6;c++){
      var on = mode=="full" ? true : (c<=r);
      S("rect",{x:x0+c*22,y:y0+r*22,width:19,height:19,rx:3,fill:on?"#3b4757":"#161d26",stroke:on?C.line:"#2a3442","stroke-width":1},g);
    }
    return g;
  }
  var m1=matrix(70,150,"causal"), m2=matrix(250,150,"full"), m3=matrix(430,150,"causal");
  var l1=TX(svg,125,300,"text: causal",{fill:C.teal,"font-size":12,"text-anchor":"middle"});
  var l2=TX(svg,305,300,"image: full",{fill:C.blue,"font-size":12,"text-anchor":"middle"});
  var l3=TX(svg,485,300,"text-only: pure causal",{fill:C.dim,"font-size":11.5,"text-anchor":"middle"});
  var r1=mbox(svg,580,130,330,150,["in one forward pass:","- answer text attends to all","  preceding image tokens","- image tokens see ALL text","  and image positions","- no image tokens: degrades","  to a standard causal LLM"],C.violet,11.5);
  var n1=TX(svg,60,350,"vs Chameleon's fully causal attention: parallel unmasking fills 256 image tokens per step,",{fill:C.teal,"font-size":12.5});
  var n2=TX(svg,60,376,"about 20x fewer sampling steps than autoregressive image generation (5 steps: rough layout, 25: faithful)",{fill:C.dim,"font-size":12.5});
  var nodes=[m1,m2,m3,l1,l2,l3,r1,n1,n2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 5: training */
step("Two losses in one stream: mask-token prediction for images, next-token for text", "Training", function(svg){
  var strip=S("g",{opacity:0},svg);
  var toks="u1 u*2 u3 u*4 [M] u6 u*7 [M] u9".split(" ");
  for(var i=0;i<9;i++) S("rect",{x:60+i*52,y:130,width:46,height:30,rx:4,fill:toks[i].indexOf("u*")>=0||toks[i]=="[M]"?"#3d2f22":"#161d26",stroke:toks[i].indexOf("u*")>=0||toks[i]=="[M]"?C.orange:C.line},strip),
    TX(strip,83+i*52,150,toks[i],{"font-size":10.5,fill:toks[i].indexOf("*")>=0?C.orange:C.ink,"text-anchor":"middle"});
  TX(strip,540,150,"mask image tokens at ratio tau_t, predict only masked slots (MTP)",{fill:C.dim,"font-size":11.5});
  var l1=box(svg,60,200,410,56,"L_MTP: predict [MASK] slots from visible tokens + text",C.orange,12);
  var l2=box(svg,490,200,410,56,"L_NTP: standard next-token loss on text",C.teal,12);
  var tot=mbox(svg,240,286,480,48,["L = L_MTP + alpha * L_NTP   (alpha weights text)"],C.violet,13);
  var n1=TX(svg,60,370,"three stages: RefinedWeb + ImageNet-1K (500K steps) -> 35M image-text pairs T2I (1,000K) -> ~1M high-quality fine-tune",{fill:C.dim,"font-size":12});
  var n2=TX(svg,60,396,"48x A100 80GB, batch 1,152, AdamW, lr 1e-4 cosine; CFG trained by dropping text to a null string",{fill:C.dim,"font-size":12});
  var nodes=[strip,l1,l2,tot,n1,n2];
  return {update:function(t){ fadeN(nodes,t); }};
});

/* Scene 6: headline results */
step("One 1.3B transformer: GenEval 0.68 beats SD3 and 7B Chameleon", "Results", function(svg){
  TX(svg,60,120,"GenEval overall (text-to-image composition)",{fill:C.ink,"font-size":13.5});
  var rows=[["Show-o (ours)",0.68,C.teal],["Show-o + CLIP feats",0.69,C.teal],["Emu3 8B",0.66,C.slate],["Transfusion 7.3B",0.63,C.slate],["SD3 2B",0.62,C.slate],["Chameleon 7B",0.39,C.slate]];
  var bars=[];
  for(var i=0;i<rows.length;i++){
    TX(svg,60,158+i*36,rows[i][0],{fill:C.ink,"font-size":12});
    bars.push(hbar(svg,220,144+i*36,480,rows[i][1],rows[i][2],rows[i][1].toFixed(2)));
  }
  var side=mbox(svg,740,140,170,190,["MSCOCO FID-30K:","9.24 @ 1.3B,","35M train imgs","(GLIDE 12.24,","DALL-E 2 10.39)","","understanding stays","near LLaVA-v1.5-","Phi-1.5 baseline"],C.blue,11);
  var n1=TX(svg,60,410,"unified model at 1.3B is no longer a compromise: comparable-or-better than specialists built for one job",{fill:C.teal,"font-size":12.5});
  var nodes=[].concat(bars).concat([side,n1]);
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
    TX(svg, 40, 54, "Show-o: One Single Transformer to Unify Multimodal Understanding and Generation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xie et al. (ICLR 2025): one 1.3B transformer - causal text, masked-diffusion images - GenEval 0.68", { "font-size": 16, fill: C.sub });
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
