(() => {
const C = {bg:"#0e1217",ink:"#eef3f8",sub:"#9aa8b6",dim:"#66737f",line:"#27313d",teal:"#2dd4a7",red:"#f4587a",orange:"#f5a623",blue:"#5aa7f0",purple:"#c084fc"};
const DUR = 2600, HOLD = 500;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const ease = t => t<0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
const fade = (t,a,b) => clamp((t-a)/(b-a), 0, 1);
function S(p, tag, a){ const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for(const k in a) e.setAttribute(k, a[k]); if(a.text!==undefined) e.textContent = a.text; p.appendChild(e); return e; }
function TX(p,x,y,txt,sz,fill,wt,an){ const a = {x,y,"font-size":sz,fill,"font-weight":wt||400,"font-family":"'Inter','Segoe UI',sans-serif"}; if(an) for(const k in an) a[k]=an[k]; const e = S(p,"text",a); e.textContent = txt; return e; }
function box(g,x,y,w,h,fill,stroke,rx){ return S(g,"rect",{x,y,width:w,height:h,fill,stroke:stroke||"none","stroke-width":stroke?1.5:0,rx:rx||6}); }
function arrow(g,x1,y1,x2,y2,col){ const id = "ah"+Math.random().toString(36).slice(2,8); const d = S(g,"defs",{}); const m = S(d,"marker",{id,viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:7,markerHeight:7,orient:"auto-start-reverse"}); S(m,"path",{d:"M0,0 L10,5 L0,10 z",fill:col}); return S(g,"line",{x1,y1,x2,y2,stroke:col,"stroke-width":2.5,"marker-end":`url(#${id})`}); }
function footerTx(p,txt){ TX(p,40,522,txt,15,C.sub,500); }

const scenes = [
// Scene 1: raster factorization
(g,t)=>{
  TX(g,40,54,"1. Write the image as a sentence",31,C.ink,800);
  TX(g,40,84,"Every pixel is the next word: factor p(x) in raster order",16,C.sub);
  const gx=70, gy=150, cs=44, n=8;
  for(let r=0;r<n;r++) for(let c=0;c<n;c++){
    const idx = r*n+c;
    const on = fade(t, 0.05+idx*0.006, 0.15+idx*0.006);
    const cur = Math.floor(t*14)%(n*n);
    const isCur = idx===cur && t<0.85;
    box(g,gx+c*cs,gy+r*cs,cs-4,cs-4, isCur?C.orange : (idx<=cur? C.teal : C.line), null, 4);
    if(on<0.02) box(g,gx+c*cs,gy+r*cs,cs-4,cs-4,C.bg,null,4);
  }
  const cur = Math.floor(t*14)%(n*n);
  const cx = gx+(cur%n)*cs+ (cs-4)/2, cy = gy+Math.floor(cur/n)*cs+(cs-4)/2;
  if(t>0.1){ TX(g,gx+n*cs+30,gy+40,"x_"+(cur+1)+" = f(x_1 … x_"+cur+", h)",18,C.ink,600);
    TX(g,gx+n*cs+30,gy+70,"one 256-way softmax per channel",14,C.sub);
    TX(g,gx+n*cs+30,gy+110,"p(x) = ∏ p(x_i | x_1…x_{i-1})",17,C.teal,600);
    TX(g,gx+n*cs+30,gy+140,"exact density model, teacher forcing",14,C.sub); }
  footerTx(g,"Scan order: rows top to bottom, pixels left to right, channels R then G then B");
},
// Scene 2: masked conv + blind spot
(g,t)=>{
  TX(g,40,54,"2. Mask the filters, meet the blind spot",31,C.ink,800);
  TX(g,40,84,"Zero weights below/right of centre: nothing leaks forward",16,C.sub);
  const gx=70,gy=140,cs=30;
  const mask=[[0,0,0,0,0],[0,0,0,0,0],[1,1,1,0,0],[1,1,1,1,0],[1,1,1,1,1]];
  for(let r=0;r<5;r++) for(let c=0;c<5;c++){
    const on = mask[r][c];
    const a = fade(t, 0.1+(r*5+c)*0.01, 0.2+(r*5+c)*0.01);
    box(g,gx+c*cs,gy+r*cs,cs-3,cs-3, on? C.teal : C.red, null, 3);
    g.lastChild.setAttribute("opacity", on? a : 0.25+0.75*(1-a));
  }
  TX(g,gx,gy+5*cs+26,"5x5 mask: keep above and left",14,C.sub);
  // blind spot demo
  const bx=430,by=140,bs=26;
  const rec=[[-2,-2],[-1,-2],[0,-2],[1,-2],[2,-2],[-2,-1],[-1,-1],[0,-1],[1,-1],[2,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-2,1],[-1,1],[0,1],[1,1],[2,1],[-2,2],[-1,2],[0,2],[1,2],[2,2]];
  for(const [r,c] of rec){
    const blind = r>0 && (c>0);
    const a = fade(t, 0.35+(r+2)*0.02+ (c+2)*0.01, 0.5+(r+2)*0.02);
    box(g,bx+c*bs,by+(r+2)*bs,bs-3,bs-3, blind? C.red : C.blue, null, 3);
    g.lastChild.setAttribute("opacity", blind? 0.25+0.6*a : a);
  }
  TX(g,bx,by+5*bs+26,"3x3 filters leave a blind spot",14,C.red,500);
  if(t>0.55){ box(g,660,170,270,160,"none",C.teal,8);
    TX(g,680,202,"Fix: run two stacks",18,C.ink,700);
    TX(g,680,234,"vertical, unmasked: sees the whole",14,C.sub);
    TX(g,680,256,"rectangle above - no blind spot",14,C.sub);
    TX(g,680,286,"horizontal, masked: sees this row",14,C.sub);
    TX(g,680,308,"so far, plus the vertical output",14,C.sub); }
  footerTx(g,"Masked n x n conv = (n/2 x 1) then (n/2 x n) kernels: no special hardware needed");
},
// Scene 3: two stacks
(g,t)=>{
  TX(g,40,54,"3. Two stacks, merged at every layer",31,C.ink,800);
  TX(g,40,84,"Horizontal reads vertical's output; feedback the other way is forbidden",16,C.sub);
  const a1 = fade(t,0.05,0.2), a2 = fade(t,0.25,0.4), a3 = fade(t,0.45,0.6), a4 = fade(t,0.65,0.8);
  // vertical stack
  for(let i=0;i<4;i++){ box(g,140,380-i*70,150,44, C.purple, null, 6); g.lastChild.setAttribute("opacity", a1); }
  TX(g,150,120,"vertical stack",15,C.purple,700);
  TX(g,305,395,"unmasked",13,C.sub);
  // horizontal stack
  for(let i=0;i<4;i++){ box(g,420,380-i*70,150,44, C.blue, null, 6); g.lastChild.setAttribute("opacity", a2); }
  TX(g,430,120,"horizontal stack",15,C.blue,700);
  TX(g,585,395,"masked + residual",13,C.sub);
  // output
  box(g,700,380,170,44, C.teal, null, 6); g.lastChild.setAttribute("opacity", a4);
  TX(g,712,408,"gated output",14,C.bg,700); g.lastChild.setAttribute("opacity", a4);
  if(a2>0.5){ arrow(g,290,358,420,358,C.teal); TX(g,300,344,"+ each layer",12,C.teal); }
  if(a3>0.3){ arrow(g,495,336,495,300,C.dim); arrow(g,495,266,495,230,C.dim); arrow(g,495,196,495,160,C.dim); }
  if(t>0.8){ TX(g,140,470,"No feedback horizontal -> vertical: it would leak pixels below/right",14,C.red,500); }
  footerTx(g,"Vertical stack grows a full rectangle over all rows above; blind spot removed");
},
// Scene 4: gated activation
(g,t)=>{
  TX(g,40,54,"4. Gate like an LSTM, without recurrence",31,C.ink,800);
  TX(g,40,84,"y = tanh(W_f * x) ⊙ σ(W_g * x): content times a per-position valve",16,C.sub);
  const a1=fade(t,0.05,0.2), a2=fade(t,0.25,0.45), a3=fade(t,0.5,0.7);
  // tanh branch
  box(g,90,180,240,50,C.blue,null,8); g.lastChild.setAttribute("opacity",a1);
  TX(g,120,212,"tanh(W_f * x)",16,C.bg,700); g.lastChild.setAttribute("opacity",a1);
  // sigmoid branch
  box(g,90,270,240,50,C.purple,null,8); g.lastChild.setAttribute("opacity",a1);
  TX(g,114,302,"σ(W_g * x)",16,C.bg,700); g.lastChild.setAttribute("opacity",a1);
  if(a2>0.3){ arrow(g,330,205,420,250,C.blue); arrow(g,330,295,420,262,C.purple); }
  box(g,420,232,120,50,C.red,null,8); g.lastChild.setAttribute("opacity",a2);
  TX(g,452,264,"⊙ multiply",15,C.ink,700); g.lastChild.setAttribute("opacity",a2);
  if(a3>0.3){ arrow(g,540,257,620,257,C.teal); box(g,620,232,130,50,C.teal,null,8); TX(g,652,264,"y",18,C.bg,800); }
  // numbers
  if(t>0.6){ TX(g,90,390,"content 0.8, gate logit -0.4:",15,C.sub);
    TX(g,90,420,"tanh(0.8) · σ(-0.4) = 0.667 × 0.401 = 0.266",17,C.ink,600);
    TX(g,90,450,"the gate throttles content to a quarter - multiplicative interaction",14,C.sub); }
  TX(g,700,140,"W_f and W_g are one conv with",14,C.sub);
  TX(g,700,162,"2p maps split into 2 groups of p",14,C.sub);
  footerTx(g,"Gating closes most of PixelCNN's 3.14 -> PixelRNN 3.00 bits/dim gap");
},
// Scene 5: conditioning
(g,t)=>{
  TX(g,40,54,"5. One vector h conditions everything",31,C.ink,800);
  TX(g,40,84,"Add V_f^T h and V_g^T h as biases before each nonlinearity",16,C.sub);
  const a1=fade(t,0.05,0.25), a2=fade(t,0.3,0.5), a3=fade(t,0.55,0.75);
  box(g,80,170,200,44,C.orange,null,8); g.lastChild.setAttribute("opacity",a1);
  TX(g,102,198,"h: class / tag / face",14,C.bg,700); g.lastChild.setAttribute("opacity",a1);
  box(g,80,380,200,44,C.line,C.dim,8); TX(g,120,408,"image x",15,C.ink,600);
  if(a2>0.2){ arrow(g,180,214,180,290,C.orange); arrow(g,180,380,180,310,C.dim); }
  box(g,320,260,240,80,C.bg,C.teal,10); g.lastChild.setAttribute("opacity",a2);
  TX(g,336,292,"gated layer + V^T h bias",14,C.teal,600); g.lastChild.setAttribute("opacity",a2);
  TX(g,336,318,"tanh(… + V_f^T h) ⊙ σ(… + V_g^T h)",12,C.sub); g.lastChild.setAttribute("opacity",a2);
  if(a3>0.2){ arrow(g,560,300,640,300,C.teal);
    box(g,640,240,90,120,C.blue,null,4); TX(g,655,306,"bird",13,C.bg,700);
    box(g,740,240,90,120,C.red,null,4); TX(g,752,306,"plane",13,C.bg,700);
    TX(g,640,384,"class 12 -> scene 1",13,C.sub); TX(g,740,384,"class 742 -> scene 2",13,C.sub); }
  TX(g,80,460,"one-hot h costs only log(1000) = 6.91 nats = 9.97 bits ≈ 0.003 bits/pixel on ImageNet",14,C.sub);
  TX(g,80,486,"Spatial variant: s = m(h) via deconvolution, injected with unmasked 1x1 convs (where, not just what)",13,C.dim);
  footerTx(g,"Same mechanism for labels, tags and face embeddings - no architecture change");
},
// Scene 6: headline results
(g,t)=>{
  TX(g,40,54,"6. State of the art at half the training time",31,C.ink,800);
  TX(g,40,84,"Bits per dimension on ImageNet test (lower is better)",16,C.sub);
  const data=[["Conv Draw",4.40,4.10],["PixelRNN",3.86,3.63],["Gated PixelCNN",3.83,3.57]];
  const base=170, bw=58;
  for(let i=0;i<3;i++){
    const [name,v32,v64]=data[i];
    const a=fade(t,0.1+i*0.15,0.3+i*0.15);
    const h32=(4.55-v32)*90, h64=(4.55-v64)*90;
    const x=80+i*175;
    box(g,x,base+120-h32*a,bw,h32*a, i===2?C.teal:C.line,null,4);
    box(g,x+bw+8,base+120-h64*a,bw,h64*a, i===2?C.blue:C.dim,null,4);
    TX(g,x,base+146,name+(i===2?"  ★":""),13,i===2?C.teal:C.sub,700);
    TX(g,x,base+96-h32*a,v32.toFixed(2),14,i===2?C.teal:C.ink,700);
    TX(g,x+bw+8,base+96-h64*a,v64.toFixed(2),14,i===2?C.blue:C.sub,700);
  }
  TX(g,615,150,"CIFAR-10 test",15,C.sub,600);
  TX(g,615,180,"PixelCNN 3.14 · PixelRNN 3.00",15,C.ink);
  TX(g,615,206,"Gated PixelCNN 3.03 bits/dim",16,C.teal,700);
  TX(g,615,250,"32 GPUs, 200K updates, batch 128",13,C.sub);
  TX(g,615,274,"under 60 h total - less than half PixelRNN",13,C.teal,600);
  TX(g,615,318,"Conditioning unlocks: class-conditional",13,C.sub);
  TX(g,615,340,"samples, same-person portraits, interpolation,",13,C.sub);
  TX(g,615,362,"and a sharp 10/100-dim auto-encoder decoder",13,C.sub);
  footerTx(g,"Masked CNNs become the default pixel autoregression - the PixelCNN decoder lives on");
}
];

function mount(el){
  if(el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  const wrap = document.createElement("div"); wrap.style.position="relative"; el.appendChild(wrap);
  const svg = S(wrap,"svg",{viewBox:"0 0 960 540",style:"width:100%;display:block;background:"+C.bg});
  const ctl = document.createElement("div"); ctl.className="pwa-ctl"; wrap.appendChild(ctl);
  const params = new URLSearchParams(location.search);
  let idx = clamp(parseInt(params.get("step")||"1",10)-1, 0, scenes.length-1);
  let t = params.get("t")==="1" ? 1 : 0;
  let paused = params.get("t")==="1" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mkBtn=(label,fn)=>{ const b=document.createElement("button"); b.textContent=label; b.style.cssText="background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 12px;margin-right:8px;cursor:pointer;font-size:13px"; b.onclick=fn; ctl.appendChild(b); return b; };
  const pauseBtn = mkBtn(paused?"Play":"Pause", ()=>{ paused=!paused; pauseBtn.textContent=paused?"Play":"Pause"; });
  mkBtn("Prev", ()=>{ idx=(idx+scenes.length-1)%scenes.length; t=0; });
  mkBtn("Next", ()=>{ idx=(idx+1)%scenes.length; t=0; });
  const label = document.createElement("span"); label.style.cssText="color:#9aa8b6;font-size:13px;margin-left:4px"; ctl.appendChild(label);
  function draw(){
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    scenes[idx](svg, clamp(t,0,1));
    S(svg,"line",{x1:40,y1:496,x2:920,y2:496,stroke:C.line,"stroke-width":1});
    label.textContent = (idx+1)+" / "+scenes.length;
  }
  let last = performance.now(), raf;
  function tick(now){
    const dt = now-last; last = now;
    if(!paused){ t += dt/DUR; if(t >= 1+HOLD/DUR){ t=0; idx=(idx+1)%scenes.length; } }
    draw(); raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  el._pwaDestroy = ()=>{ cancelAnimationFrame(raf); el.innerHTML=""; el._pwaDestroy=null; };
}
window.PaperAnim = { mount: mount };
})();