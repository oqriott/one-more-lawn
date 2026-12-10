import*as R from"three";import{T as s}from"../../i18n.js";import{scoreName as V}from"./golfui.js";const Y=`
#ui .golfgrp { position: absolute; inset: 0; pointer-events: none; }
#ui:not([data-screen="play"]) .golfgrp { display: none; }
#ui .gg-card { position: absolute; right: 4.5vw; top: 2.2em; opacity: 0; visibility: hidden; transition: opacity 0.35s, visibility 0.35s; }
#ui .gg-card.show { opacity: 1; visibility: visible; }
#ui .gg-card .receipt { width: 27em; transform: rotate(-0.9deg); }
#ui .gg-card.print .receipt { animation: print 0.9s 0.05s steps(16, end) both; }
#ui .gg-card .rc-logo { font-size: 1.45em; }
#ui .gg-t { display: grid; grid-template-columns: 1.7em 1fr repeat(var(--nh), 2.3em) 2.7em 2.4em; gap: 0.25em; align-items: baseline; position: relative; }
#ui .gg-t.h { border-bottom: 1px solid rgba(43,40,35,0.55); padding-bottom: 0.15em; }
#ui .gg-t.h > span { font: 700 0.74em var(--cond); letter-spacing: 0.14em; text-transform: uppercase; }
#ui .gg-t.par > span { font-size: 0.82em; color: rgba(43,40,35,0.72); }
#ui .gg-t > span:nth-child(n+3) { text-align: center; }
#ui .gg-t .pl { font: 700 0.95em var(--cond); color: rgba(43,40,35,0.8); }
#ui .gg-t .nmc { display: flex; align-items: center; gap: 0.35em; min-width: 0; font-weight: 700; }
#ui .gg-t .nmc em { font-style: normal; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#ui .gg-t .gg-dot { flex: none; width: 0.62em; height: 0.62em; border-radius: 50%; box-shadow: inset -0.08em -0.1em 0.12em rgba(0,0,0,0.35), 0 0 0 1px rgba(43,40,35,0.55); }
#ui .gg-t .pen { font: 1.4em/1 var(--hand); color: #24325f; }
#ui .gg-t .pnc { font: 1.25em/1 var(--hand); color: rgba(43,40,35,0.5); }
#ui .gg-t .dim { color: rgba(43,40,35,0.4); }
#ui .gg-t .dif { font-size: 0.85em; font-weight: 700; }
#ui .gg-t.me .nmc em { color: #24325f; }
#ui .gg-t.gone { color: rgba(43,40,35,0.45); }
#ui .gg-t.gone .nmc em { text-decoration: line-through; text-decoration-thickness: 1.5px; }
#ui .gg-t.gone .gone-n { font: 1.05em/1 var(--hand); color: #b4382a; }
#ui .gg-t.tot { border-top: 3px double rgba(43,40,35,0.6); margin-top: 0.15em; padding-top: 0.15em; }
#ui .gg-t .ring { position: absolute; left: -0.5em; top: -0.3em; width: calc(100% + 0.9em); height: calc(100% + 0.55em); pointer-events: none; overflow: visible; } /* (svg: sin alto explícito mide 150 px) */
#ui .gg-t .ring path { fill: none; stroke: #24325f; stroke-width: 2; stroke-linecap: round; stroke-dasharray: 400; stroke-dashoffset: 400; }
#ui .gg-card.show .gg-t .ring path { animation: ggRing 0.9s 1.1s ease-out forwards; }
@keyframes ggRing { to { stroke-dashoffset: 0; } }
#ui .gg-foot { margin-top: 0.4em; font: 1.12em/1.25 var(--hand); color: #24325f; transform: rotate(-0.8deg); }
#ui .gg-sub { font: 600 0.78em/1.3 var(--cond); letter-spacing: 0.06em; color: rgba(43,40,35,0.7); text-align: center; }
#ui .gg-row { display: flex; justify-content: center; margin-top: 0.35em; }
#ui .gg-card .rc-stamp { position: static; font-size: 1.3em; }
#ui .gg-card.show .rc-stamp { animation: stamp 0.45s 1.5s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
#ui .gg-card .gg-key { margin-top: 0.3em; font: 600 0.72em/1 var(--cond); letter-spacing: 0.08em; color: rgba(43,40,35,0.55); text-align: right; }
#ui .gg-card .gg-key kbd { font: 700 0.95em/1 var(--cond); border: 1px solid rgba(43,40,35,0.5); border-radius: 0.2em; padding: 0.05em 0.3em; }

#ui .gg-notice { position: absolute; left: 50%; top: 4.3em; transform: translateX(-50%) rotate(0.8deg); max-width: min(40em, 90vw);
  padding: 0.38em 1.1em 0.42em; background: var(--tape-bg); color: var(--type); box-shadow: 0 0.25em 0.6em rgba(0,0,0,0.35);
  font: 1.18em/1.2 var(--hand); text-align: center; opacity: 0; translate: 0 -0.5em; transition: opacity 0.4s, translate 0.4s;
  clip-path: polygon(0 5%, 2% 0, 98% 4%, 100% 0, 99% 95%, 97% 100%, 3% 96%, 0 100%); }
#ui .gg-notice.on { opacity: 1; translate: 0 0; }
#ui .gg-notice b { color: var(--pen); }
#ui .gg-notice kbd { font: 700 0.7em/1 var(--cond); border: 1px solid rgba(36,31,25,0.6); border-radius: 0.2em; padding: 0.1em 0.35em; vertical-align: 0.15em; }
#ui.golf-on .gg-notice { top: 7.4em; }

#ui .gg-tag { position: absolute; left: 0; top: 0; will-change: transform; transition: opacity 0.3s; opacity: 0; display: flex; align-items: center; gap: 0.3em;
  transform-origin: 0 0; font: 600 0.74em/1 var(--cond); letter-spacing: 0.04em; color: var(--cream); white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 5px rgba(0,0,0,0.7); }
#ui .gg-tag i { width: 0.6em; height: 0.6em; border-radius: 50%; box-shadow: 0 0 0 1px rgba(0,0,0,0.6), 0 1px 2px rgba(0,0,0,0.6); }
`,z=r=>String(r??"").replace(/[&<>"']/g,g=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[g]);function J(r){const g=r.holes,m=r.mem.filter(t=>!t.left).map(t=>{let i=0,L=0,H=0;for(let f=0;f<g.length;f++)t.d[f]&&(i+=t.s[f]||0,L+=g[f].par,H++);return{m:t,tot:i,diff:i-L,n:H}});m.sort((t,i)=>i.n-t.n||t.diff-i.diff||t.tot-i.tot);let C=0;return m.forEach((t,i)=>{(i===0||t.n!==m[i-1].n||t.diff!==m[i-1].diff||t.tot!==m[i-1].tot)&&(C=i+1),t.place=C}),m}function D(){if(!document.getElementById("golfGrpCss")){const n=document.createElement("style");n.id="golfGrpCss",n.textContent=Y,document.head.appendChild(n)}const r=document.createElement("div");r.className="golfgrp",r.innerHTML='<div class="gg-card"></div><div class="gg-notice"></div><div class="gg-tags"></div>';const g=r.querySelector(".gg-card"),m=r.querySelector(".gg-notice"),C=r.querySelector(".gg-tags"),t={cardT:0,noticeT:0,held:!1,mode:null,key:""};function i(){r.isConnected||(document.getElementById("ui")||document.body).appendChild(r)}function L(n,c){const d=n.holes,h=d.length,T=d.reduce((e,u)=>e+u.par,0),a=c==="final",o=J(n),y=new Map(o.map(e=>[e.m.id,e.place])),B=a?[...o.map(e=>e.m),...n.mem.filter(e=>e.left)]:n.mem,k=`<div class="gg-t h"><span>${a?"#":""}</span><span>${s("Jugador","Player")}</span>${d.map(e=>`<span>${e.n}</span>`).join("")}<span>${s("Tot","Tot")}</span><span>+/-</span></div><div class="gg-t par"><span></span><span>Par</span>${d.map(e=>`<span>${e.par}</span>`).join("")}<span>${T}</span><span></span></div>`,E=B.map(e=>{let u=0,p=0,l=!1;const v=d.map((F,I)=>{const S=e.s[I]||0;return e.d[I]?(u+=S,p+=F.par,l=!0,`<span class="pen">${S}</span>`):!e.left&&I===n.hole&&S>0?`<span class="pnc">${S}</span>`:'<span class="dim">-</span>'}).join(""),b=u-p,w=l?b===0?"E":b>0?`+${b}`:`${b}`:"",N=a&&!e.left?`${y.get(e.id)}º`:"",U=a&&!e.left&&y.get(e.id)===1&&o.length>1?'<svg class="ring" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M6 11 C 4 3, 40 1, 70 2 S 99 6, 96 12 S 60 20, 30 18 S 2 15, 9 6"/></svg>':"";return`<div class="gg-t${e.id===n.me?" me":""}${e.left?" gone":""}">${U}<span class="pl">${N}</span><span class="nmc"><i class="gg-dot" style="background:${e.col}"></i><em>${z(e.name)}</em></span>${v}`+(e.left?`<span class="gone-n" style="grid-column: span 2">${s("se fue","left")}</span>`:`<span class="pen">${l?u:""}</span><span class="dif">${w}</span>`)+"</div>"}).join("");let x="",M="";if(a){const e=o.filter(p=>p.place===1);o.length>1&&e.length===1?(x=e[0].m.id===n.me?s("Ganaste. Que lo anoten en la pared del club.","You won. Put it on the clubhouse wall."):s(`Ganó ${e[0].m.name}. La próxima, la revancha.`,`${e[0].m.name} won. Rematch next time.`),M=s("CAMPEÓN","CHAMPION")):o.length>1?x=s("Empate arriba. Habrá que desempatar.","Tied at the top. Someone needs a playoff."):x=s("Partido terminado.","Round finished."),o.some(p=>p.m.s.some((l,v)=>p.m.d[v]&&l===1))&&(M=s("¡HOYO EN UNO!","HOLE IN ONE!"))}else{const e=n.hole,u=n.mem.filter(l=>!l.left&&!l.d[e]).map(l=>l.name),p=d[Math.min(e,h-1)].n;if(c==="hole"&&e>0){const l=d[e-1],v=o.filter(w=>w.m.d[e-1]).map(w=>({r:w,n:w.m.s[e-1]})).sort((w,N)=>w.n-N.n)[0],b=v?V(v.n,l.par):null;x=v?s(`Hoyo ${l.n} cerrado. El mejor: ${v.r.m.name} (${s(b[0],b[1]).toLowerCase()}). Al tee del ${p}, caminando.`,`Hole ${l.n} done. Best: ${v.r.m.name} (${s(b[0],b[1]).toLowerCase()}). Walk to tee ${p}.`):""}else u.length&&(x=s(`Hoyo ${p} en juego · esperando a: ${u.join(", ")}`,`Hole ${p} in play · waiting on: ${u.join(", ")}`))}return`<div class="receipt-holder"><div class="receipt">
      <div class="rc-logo">CLUB LOS TEROS</div>
      <div class="rc-c">${s("Tarjeta de score · partido entre amigos","Scorecard · friendly match")}</div>
      <div class="rc-hr"></div>
      <div style="--nh:${h}">${k}${E}</div>
      ${M?`<div class="gg-row"><span class="rc-stamp">${M}</span></div>`:""}
      ${x?`<div class="gg-foot">${z(x)}</div>`:""}
      ${a?"":`<div class="gg-key">${s("Mantén <kbd>Tab</kbd> para verla","Hold <kbd>Tab</kbd> to view")}</div>`}
    </div></div>`}function H(n,c,d){i();const h=L(n,c),T=!g.classList.contains("show")||t.mode!==c;h!==t.key&&(t.key=h,g.innerHTML=h),T&&(g.classList.remove("print"),g.offsetWidth,c!=="live"&&g.classList.add("print")),g.classList.add("show"),t.mode=c,d&&(t.cardT=Math.max(t.cardT,d))}function f(){g.classList.remove("show","print"),t.cardT=0,t.mode=null}function G(n,c=7){i(),m.innerHTML=s(n[0],n[1]),m.offsetWidth,m.classList.add("on"),t.noticeT=c}const $=new Map,j=new R.Vector3,O=new R.Vector3;function P(n,c){i();const d=new Set,h=(document.getElementById("ui")||document.body).clientWidth||innerWidth,T=(document.getElementById("ui")||document.body).clientHeight||innerHeight;if(c)for(const a of n){let o=$.get(a.id);o||(o=document.createElement("div"),o.className="gg-tag",o.innerHTML="<i></i><span></span>",C.appendChild(o),$.set(a.id,o)),d.add(a.id),o.dataset.col!==a.col&&(o.dataset.col=a.col,o.firstChild.style.background=a.col),o.lastChild.textContent!==a.name&&(o.lastChild.textContent=a.name);const y=c.position.distanceTo(a.p);if(O.copy(a.p).applyMatrix4(c.matrixWorldInverse),!(O.z<-.1&&y>5.5&&y<140)){o.style.opacity=0;continue}j.copy(a.p).project(c);const k=(j.x*.5+.5)*h,E=(-j.y*.5+.5)*T-14;if(k<-50||k>h+50||E<-20||E>T+20){o.style.opacity=0;continue}o.style.opacity=Math.min(1,(y-5.5)/3)*(y>90?Math.max(.35,1-(y-90)/50):1),o.style.transform=`translate(${k.toFixed(1)}px, ${E.toFixed(1)}px) translate(-50%, -100%)`}for(const[a,o]of $)d.has(a)||(o.remove(),$.delete(a))}function W(n){t.cardT>0&&!t.held&&(t.cardT-=n,t.cardT<=0&&f()),t.noticeT>0&&(t.noticeT-=n,t.noticeT<=0&&m.classList.remove("on"))}function q(n){t.held=!!n,!n&&t.mode==="live"&&t.cardT<=0&&f()}function A(){f(),m.classList.remove("on"),t.noticeT=0;for(const n of $.values())n.remove();$.clear()}return{card:H,hideCard:f,holdCard:q,notice:G,tags:P,update:W,reset:A,el:r,get showing(){return g.classList.contains("show")},get mode(){return t.mode}}}export{D as createGolfGroupUI,J as standings};
