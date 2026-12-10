import*as ms from"three";import{T as a,getLang as hs,onLangChange as Y,fmtDec as us,getLocale as Z}from"../i18n.js";import{len as gs}from"../units.js";import{glyphs as xs,padFamily as fs}from"../ui/glyphs.js";import{createLbMini as vs}from"../ui/lbsheet.js";const f=T=>Math.round(T||0).toLocaleString(Z()),M=T=>gs(T||0,1),ys=`
#ui .six { position: absolute; inset: 0; pointer-events: none; }
#ui:not([data-screen="play"]) .six { display: none; }
#ui .six-strip { position: absolute; left: 50%; top: 1.1em; transform: translateX(-50%) rotate(-0.8deg); display: flex; align-items: center; gap: 0.75em;
  padding: 0.32em 1em 0.36em; background: var(--tape-bg); color: var(--type); box-shadow: 0 0.25em 0.6em rgba(0,0,0,0.35);
  font: 700 1.1em/1 var(--cond); letter-spacing: 0.14em; opacity: 0; transition: opacity 0.35s, translate 0.35s; translate: 0 -0.6em;
  clip-path: polygon(0 4%, 3% 0, 97% 3%, 100% 0, 99% 96%, 96% 100%, 4% 97%, 0 100%); }
#ui .six-strip.on { opacity: 1; translate: 0 0; }
/* (2026-10-26) six-pack sin usar un rato (dejado en el piso): la cinta se va con un fundido; vuelve igual apenas se lo usa */
#ui .six-strip.on.nap { opacity: 0; translate: 0 -0.6em; transition: opacity 1.4s, translate 1.4s; }
#ui.six-on .toasts { top: calc(4.5vh + 2.6em); } /* con la cinta de la ronda, los avisos van un poco más abajo */
#ui .six-strip .ss-cans { display: flex; gap: 0.32em; }
#ui .six-strip .ss-c { position: relative; width: 0.8em; height: 1.25em; }
#ui .six-strip .ss-c svg { width: 100%; height: 100%; overflow: visible; }
#ui .six-strip .ss-c .body { fill: none; stroke: rgba(36,31,25,0.55); stroke-width: 1.4; }
#ui .six-strip .ss-c.hand .body { stroke: var(--type); stroke-width: 1.8; }
#ui .six-strip .ss-c.in .body, #ui .six-strip .ss-c.out .body { stroke: rgba(36,31,25,0.3); }
#ui .six-strip .ss-c .mk { fill: none; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
#ui .six-strip .ss-c.in .mk.ok { stroke: var(--pen); animation: sixDraw 0.35s ease-out forwards; }
#ui .six-strip .ss-c.out .mk.no { stroke: var(--red-ink); animation: sixDraw 0.3s ease-out forwards; }
#ui .six-strip .ss-tot { font: 1.55em/0.8 var(--hand); color: var(--pen); letter-spacing: 0; min-width: 2.6em; text-align: right; }
#ui .six-strip .ss-tot.kick { animation: sixKick 0.35s ease-out; }
#ui .six-strip .ss-st { font: 1.05em/1 var(--hand); color: var(--pen); letter-spacing: 0; opacity: 0; transition: opacity 0.2s; }
#ui .six-strip .ss-st.on { opacity: 1; }
@keyframes sixDraw { to { stroke-dashoffset: 0; } }
@keyframes sixKick { 30% { transform: scale(1.18) rotate(-3deg); } }

#ui .six-arc { position: absolute; left: 50%; top: 50%; width: 7em; height: 7em; margin: -3.5em 0 0 -3.5em; opacity: 0; transition: opacity 0.15s; }
#ui .six-arc.on { opacity: 1; }
#ui .six-arc.idle { opacity: 0.85; } /* lista para tirar: se ve dónde se soltó la anterior y para dónde corregir */
#ui .six-arc svg { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 1px 1.5px rgba(0,0,0,0.85)); }
#ui .six-arc .trk { fill: none; stroke: rgba(239,230,208,0.34); stroke-width: 2.4; }
#ui .six-arc .fil { fill: none; stroke: var(--cream); stroke-width: 2.6; stroke-linecap: round; }
#ui .six-arc.full .fil { stroke: var(--amber); }
#ui .six-arc .tk { stroke: rgba(239,230,208,0.55); stroke-width: 1.4; }
#ui .six-arc .gh { stroke: var(--amber); stroke-width: 2.2; } /* dónde se soltó el tiro anterior */
#ui .six-arc .chev { fill: var(--amber); } /* para dónde corregir: quedó corta → más carga, se pasó → menos */
#ui .six-dot { position: absolute; left: 50%; top: 50%; width: 0.32em; height: 0.32em; margin: -0.16em 0 0 -0.16em; border-radius: 50%; background: rgba(239, 230, 208, 0.75); box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35); opacity: 0; transition: opacity 0.2s; }
#ui .six-dot.on { opacity: 1; }

#ui .six-pop { position: absolute; left: 0; top: 0; will-change: transform, opacity; }
#ui .six-pop .sp-in { transform: translate(1.4em, calc(-100% - 1.6em)) rotate(var(--r)); transform-origin: 0 100%; padding: 0.25em 0.75em 0.35em; background: var(--paper-bg); color: var(--pen);
  box-shadow: 0 0.3em 0.7em rgba(0,0,0,0.45); text-align: center; white-space: nowrap; animation: sixPopIn 0.28s cubic-bezier(0.25, 1.5, 0.5, 1) both;
  clip-path: polygon(0 3%, 6% 0, 50% 2%, 94% 0, 100% 4%, 99% 97%, 92% 100%, 40% 98%, 5% 100%, 0 96%); }
#ui .six-pop .sp-pts { display: block; font: 2.7em/1 var(--hand); }
#ui .six-pop .sp-why { display: block; margin-top: 0.12em; font: 600 0.9em/1.25 var(--cond); letter-spacing: 0.05em; color: var(--type-dim); }
#ui .six-pop .sp-why b { color: var(--type); font-weight: 700; }
#ui .six-pop.miss .sp-in { background: none; box-shadow: none; clip-path: none; color: var(--cream); text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); }
#ui .six-pop.miss .sp-pts { font-size: 1.5em; }
#ui .six-pop.rim .sp-in { color: #ffd7c8; }
#ui .six-pop.out { transition: opacity 0.5s; opacity: 0; }
@keyframes sixPopIn { from { opacity: 0; transform: translate(1.4em, calc(-60% - 1.6em)) rotate(var(--r)) scale(0.6); } to { opacity: 1; } }

#ui .six-card { position: absolute; right: 4.5vw; top: 2.2em; opacity: 0; visibility: hidden; transition: opacity 0.5s, visibility 0.5s; }
#ui .six-card.show { opacity: 1; visibility: visible; }
#ui .six-card .receipt { width: 22em; transform: rotate(1.2deg); }
#ui .six-card.show .receipt { animation: print 1.1s 0.1s steps(18, end) both; }
#ui .six-card .rc-logo { font-size: 1.7em; }
#ui .six-card .sc-l { display: grid; grid-template-columns: 4.4em 1fr auto; gap: 0.4em; align-items: baseline; }
#ui .six-card .sc-l .w { font-size: 0.8em; color: rgba(43,40,35,0.7); }
#ui .six-card .sc-l.no { color: rgba(43,40,35,0.55); }
#ui .six-card .sc-l .p { text-align: right; font-weight: 700; }
#ui .six-card .sc-leg { margin-top: 0.4em; font-size: 0.72em; line-height: 1.3; color: rgba(43,40,35,0.62); }
#ui .six-card .sc-th { margin-bottom: 0.2em; text-align: center; font: 700 0.8em var(--cond); letter-spacing: 0.3em; text-transform: uppercase; }
#ui .six-card .sc-t { display: grid; grid-template-columns: 1.6em 1fr 2.6em 3.6em 3.4em; gap: 0.3em; font-size: 0.86em; line-height: 1.35; color: rgba(43,40,35,0.8); }
#ui .six-card .sc-t span:nth-child(n+3) { text-align: right; }
#ui .six-card .sc-t.me { color: #24325f; font-weight: 700; }
#ui .six-card .sc-bs { margin-top: 0.35em; }
#ui .six-card .sc-hand { margin: 0.45em 0 0; font: 1.25em/1.25 var(--hand); color: #24325f; transform: rotate(-1.2deg); }
#ui .six-card .sc-tot { position: relative; }
#ui .six-card .sc-row { display: flex; align-items: center; justify-content: center; gap: 0.35em; }
#ui .six-card .sc-row .rc-stamp.rec { position: static; flex: none; font-size: 1.15em; margin-right: -0.6em; }
#ui .six-card.show .rc-stamp { animation: stamp 0.45s 1.25s cubic-bezier(0.3, 1.4, 0.5, 1) both; }

#ui .six-tip { position: absolute; left: 50%; top: 16vh; transform: translateX(-50%) rotate(-1deg); max-width: 26em; padding: 0.55em 1em 0.6em;
  background: var(--paper-bg); color: var(--type); box-shadow: 0 0.35em 0.8em rgba(0,0,0,0.4); font: 1.15em/1.3 var(--hand); text-align: center;
  opacity: 0; transition: opacity 0.4s, translate 0.4s; translate: 0 0.5em; }
#ui .six-tip.on { opacity: 1; translate: 0 0; }
#ui .six-tip b { color: var(--pen); }
`,J='<svg viewBox="0 0 16 25"><path class="body" d="M3.5 2.2h9l1 2v17.6l-1 1.6h-9l-1-1.6V4.2z"/><path class="mk ok" pathLength="1" d="M3.2 13.5l3.6 4.2 7.4-10.5"/><path class="mk no" pathLength="1" d="M3 6.5l10 13M13 6.5l-10 13"/></svg>';function Ms({emit:T}={}){if(!document.getElementById("sixCss")){const s=document.createElement("style");s.id="sixCss",s.textContent=ys,document.head.appendChild(s)}const N={get clientWidth(){return(document.getElementById("ui")||document.body).clientWidth},get clientHeight(){return(document.getElementById("ui")||document.body).clientHeight}},v=document.createElement("div");v.className="six",v.innerHTML=`
    <div class="six-strip" id="sixStrip"><span class="ss-l">SIX-PACK</span><span class="ss-cans">${'<span class="ss-c">'+J+"</span>".repeat(1)}</span><span class="ss-st"></span><span class="ss-tot">0</span></div>
    <div class="six-dot"></div>
    <div class="iprompt six-ip"></div>
    <div class="six-arc"><svg viewBox="-30 -30 60 60"><path class="trk"/><path class="fil"/><line class="tk"/><line class="gh"/><path class="chev"/></svg></div>
    <div class="six-pops"></div>
    <div class="six-card"></div>
    <div class="six-tip"></div>`;const p=s=>v.querySelector(s),w=p(".six-strip"),P=p(".ss-cans"),E=p(".ss-tot"),R=p(".ss-st");P.innerHTML=Array.from({length:6},()=>`<span class="ss-c">${J}</span>`).join("");const Q=[...P.children],ss=p(".six-dot"),S=p(".six-arc"),W=p(".six-arc .fil"),ts=p(".six-arc .trk"),F=p(".six-arc .tk"),$=p(".six-arc .gh"),C=p(".six-arc .chev"),O=p(".six-ip");let X="";const is=p(".six-pops"),y=p(".six-card"),K=p(".six-tip"),I=vs("sixpack"),d=21,b=Math.PI*(.5+.62),L=Math.PI*(.5-.62),z=s=>[Math.cos(s)*d,Math.sin(s)*d],q=s=>{const t=b+(L-b)*s,[o,r]=z(b),[c,h]=z(t);return`M${o.toFixed(2)} ${r.toFixed(2)} A${d} ${d} 0 ${b-t>Math.PI?1:0} 0 ${c.toFixed(2)} ${h.toFixed(2)}`};ts.setAttribute("d",q(1));{const[s,t]=z(L),[o,r]=[Math.cos(L)*(d+4),Math.sin(L)*(d+4)];F.setAttribute("x1",s.toFixed(2)),F.setAttribute("y1",t.toFixed(2)),F.setAttribute("x2",o.toFixed(2)),F.setAttribute("y2",r.toFixed(2))}const i={idle:0,nap:!1,on:!1,total:0,shown:-1,cardT:0,tipT:0,popList:[],lastK:-1,roundShots:0},u=new ms.Vector3;function V(s,t,o){if(!s)return;const r=s.shots;Q.forEach((h,m)=>{const e=r[m];h.classList.toggle("in",!!(e&&e.in)),h.classList.toggle("out",!!(e&&!e.in)),h.classList.toggle("hand",!e&&m===r.length&&o)}),s.total!==i.total&&(i.total=s.total,E.textContent=f(s.total,a),E.classList.remove("kick"),E.offsetWidth,E.classList.add("kick"));const c=s.streak||0;R.textContent=c>=2?a(`racha ×${c}`,`streak ×${c}`):"",R.classList.toggle("on",c>=2)}function j(s,t,o="",r=2.4){const c=document.createElement("div");for(c.className="six-pop "+o,c.innerHTML=`<div class="sp-in" style="--r:${(Math.random()*6-3).toFixed(1)}deg">${s}</div>`,is.appendChild(c),i.popList.push({el:c,at:t.clone(),t:0,life:r,rise:0});i.popList.length>4;)i.popList.shift().el.remove()}const as=s=>us(s);function es(s,t){const o=[`<b>${M(s.d,a)}</b>`];s.swish&&o.push(a("limpia ×1,25","clean ×1.25")),s.tractor&&o.push(a("andando ×1,5","on the move ×1.5")),s.mult>1&&o.push(a(`racha ×${as(String(+s.mult.toFixed(2)))}`,`streak ×${String(+s.mult.toFixed(2))}`)),j(`<span class="sp-pts">+${f(s.pts,a)}</span><span class="sp-why">${o.join(" · ")}</span>`,u.set(x.x,x.y+.25,x.z),"",2.8)}const x={x:0,y:0,z:0};function os(s,t){s.rim?j(`<span class="sp-pts">${a("¡el borde!","the rim!")}</span>`,u.set(x.x,x.y+.2,x.z),"miss rim",2):j(`<span class="sp-pts">${s.err<0?a("corta","short"):s.err>0?a("larga","long"):a("afuera","miss")}</span>`,u.set(t.x,t.y+.25,t.z),"miss",1.6)}function ns(s){i.on=!0,i.total=-1,i.idle=0,_(!1),H(),V(s||{shots:[],total:0,streak:0},6,!1),w.classList.add("on");const t=document.getElementById("ui");t&&t.classList.add("six-on")}const rs=20;function _(s){if(i.nap===s)return;i.nap=s,w.classList.toggle("nap",s);const t=document.getElementById("ui");t&&i.on&&t.classList.toggle("six-on",!s)}function H(){y.classList.remove("show"),i.cardT=0}function cs(s){i.on=!1,setTimeout(()=>{if(!i.on){w.classList.remove("on");const e=document.getElementById("ui");e&&e.classList.remove("six-on")}},1600);const t=Z(),o=new Date,r=o.toLocaleDateString(t,{day:"2-digit",month:"2-digit"})+" "+o.toLocaleTimeString(t,{hour:"2-digit",minute:"2-digit",hour12:!1}),c=s.shots.map((e,l)=>{if(!e.in){const g=e.rim?a("el borde","rimmed out"):e.err<0?a("corta","short"):e.err>0?a("larga","long"):a("afuera","missed");return`<div class="sc-l no"><span>${a("Lata","Can")} ${l+1}</span><span class="w">${M(e.d,a)} · ${g}</span><span class="p">-</span></div>`}const n=[M(e.d,a)];return e.swish&&n.push(a("limpia","clean")),e.tractor&&n.push(a("andando","moving")),e.mult>1&&n.push(a(`racha ${e.streak}`,`streak ${e.streak}`)),`<div class="sc-l"><span>${a("Lata","Can")} ${l+1}</span><span class="w">${n.join(" · ")}</span><span class="p">${f(e.pts,a)}</span></div>`}).join(""),h=s.isRecord?a("¡Nuevo récord! Esto va al cuadro.","New record! This one goes on the wall."):s.ins===6?a("Seis de seis.","Six for six."):s.ins===0?a("Ni una. El cesto se movía.","Not one. The bin kept moving."):a(`Tu mejor: ${f(s.best,a)}`,`Your best: ${f(s.best,a)}`),m=(s.top||[]).map((e,l)=>{const n=s.mine&&e.date===s.mine.date&&e.score===s.mine.score,g=new Date(e.date||0).toLocaleDateString(t,{day:"2-digit",month:"2-digit"});return`<div class="sc-t${n?" me":""}"><span>${l+1}.</span><span>${f(e.score,a)}</span><span>${e.ins!=null?e.ins+"/6":""}</span><span>${e.shot?M(e.shot,a):""}</span><span>${n?a("esta","this"):g}</span></div>`}).join("");y.innerHTML=`<div class="receipt-holder"><div class="receipt">
      <div class="rc-logo">SIX-PACK</div>
      <div class="rc-c">${a("Tiro al cesto · ronda","Bin toss · round")} ${s.rounds}</div>
      <div class="rc-hr"></div>
      <div class="rc-l2"><span>${s.ins}/6 ${a("adentro","in")}</span><span>${r}</span></div>
      <div class="rc-hr"></div>
      ${c}
      <div class="sc-leg">${a("Cada lata: 100 + la distancia · limpia (sin tocar el borde) ×1,25 · andando en el tractor ×1,5 · racha +25 % por cada una seguida","Each can: 100 + distance · clean (no rim) ×1.25 · on the moving mower ×1.5 · streak +25% for each in a row")}</div>
      <div class="rc-hr"></div>
      ${s.bonus?`<div class="rc-l"><span>${a("Seis de seis","Six for six")}</span><i></i><span>+${f(s.bonus,a)}</span></div>`:""}
      <div class="sc-tot"><div class="rc-big-l">TOTAL</div>
      <div class="sc-row"><div class="rc-big">${f(s.total,a)}</div>${s.isRecord?`<div class="rc-stamp rec">${a("¡RÉCORD!","RECORD!")}</div>`:""}</div></div>
      <div class="rc-hr dbl"></div>
      <div class="sc-th">${a("Las 5 mejores","Top 5")}</div>
      ${m}
      <div class="rc-l sc-bs"><span>${a("Mejor tiro","Longest shot")}</span><i></i><span>${s.bestShot?M(s.bestShot,a):"-"}${s.shotRec?" ★":""}</span></div>
      <div class="sc-hand">${h}</div>
    </div></div>`,y.appendChild(I.el),I.arm(),y.classList.remove("show"),y.offsetWidth,setTimeout(()=>y.classList.add("show"),900),i.cardT=11.5}function ls(){K.innerHTML=a("Toma, aplasta y <b>mantén el clic</b> para cargar.<br>Suelta mirando el cesto. Cuanto más lejos, más suma.","Drink, crush, then <b>hold the click</b> to wind up.<br>Release looking at the bin. The farther, the more it’s worth."),K.classList.add("on"),i.tipT=8}function ps(s,t){v.isConnected||(document.getElementById("ui")||document.body).appendChild(v),i.cardT>0&&(i.cardT-=s,i.cardT<=0&&H()),i.tipT>0&&(i.tipT-=s,i.tipT<=0&&K.classList.remove("on")),t.round&&V(t.round,t.left,t.inHand),i.on&&(t.busy?i.idle=0:t.playing&&(i.idle+=s),_(i.idle>rs));const o=t.charge;if(S.classList.toggle("on",o>=0),S.classList.toggle("idle",o<0&&!!t.aimOn&&t.lastK!=null),o>=0&&Math.abs(o-i.lastK)>.004&&(i.lastK=o,W.setAttribute("d",q(Math.max(.001,o))),S.classList.toggle("full",o>=.999)),o<0&&i.lastK!==-1&&(i.lastK=-1,W.setAttribute("d",""),S.classList.remove("full")),t.lastK!=null&&(t.lastK!==i.ghK||t.lastErr!==i.ghE)){i.ghK=t.lastK,i.ghE=t.lastErr;const m=b+(L-b)*t.lastK;if($.setAttribute("x1",(Math.cos(m)*(d-3.5)).toFixed(2)),$.setAttribute("y1",(Math.sin(m)*(d-3.5)).toFixed(2)),$.setAttribute("x2",(Math.cos(m)*(d+3.5)).toFixed(2)),$.setAttribute("y2",(Math.sin(m)*(d+3.5)).toFixed(2)),t.lastErr){const e=t.lastErr<0?1:-1,l=m-e*.26,n=Math.sin(l)*e,g=-Math.cos(l)*e,B=Math.cos(l)*d,D=Math.sin(l)*d,G=Math.cos(l),U=Math.sin(l),k=4.2,A=3.2;C.setAttribute("d",`M${(B+n*k).toFixed(2)} ${(D+g*k).toFixed(2)} L${(B-n*k*.4+G*A).toFixed(2)} ${(D-g*k*.4+U*A).toFixed(2)} L${(B-n*k*.4-G*A).toFixed(2)} ${(D-g*k*.4-U*A).toFixed(2)}Z`)}else C.setAttribute("d","")}$.style.display=t.lastK!=null?"":"none",C.style.display=t.lastK!=null&&t.lastErr?"":"none",ss.classList.toggle("on",!!t.aimDot);const r=t.prompt,c=r?r.es+"|"+!!t.pad+"|"+hs()+"|"+fs():"";c!==X&&(X=c,r&&(O.innerHTML=`<div class="ip-row">${xs(t.pad&&r.padKeys?r.padKeys:r.keys)}<span>${a(r.es,r.en)}</span></div>`),O.classList.toggle("on",!!r));const h=t.camera;if(h&&i.popList.length){const m=N.clientWidth||innerWidth,e=N.clientHeight||innerHeight;for(let l=i.popList.length-1;l>=0;l--){const n=i.popList[l];n.t+=s,n.t>n.life&&(n.el.classList.add("out"),n.t>n.life+.55&&(n.el.remove(),i.popList.splice(l,1))),u.copy(n.at),u.y+=Math.min(.35,n.t*.18),u.project(h);const g=u.z<1&&u.z>-1;n.el.style.visibility=g?"visible":"hidden",g&&(n.el.style.transform=`translate(${((u.x*.5+.5)*m).toFixed(1)}px, ${((-u.y*.5+.5)*e).toFixed(1)}px)`)}}}function ds(){i.on=!1,w.classList.remove("on"),H(),I.hide(),i.idle=0,i.nap=!1,w.classList.remove("nap");{const s=document.getElementById("ui");s&&s.classList.remove("six-on")}for(const s of i.popList)s.el.remove();i.popList.length=0}return Y&&Y(()=>{}),{update:ps,roundStart:ns,roundEnd:cs,popIn:es,popMiss:os,tip:ls,reset:ds,ready(){},thrown(){i.tipT>0&&(i.tipT=Math.min(i.tipT,1.2))},setBin(s,t,o){x.x=s,x.y=t,x.z=o},el:v}}export{Ms as createSixUI,M as fmtM,f as fmtPts};
