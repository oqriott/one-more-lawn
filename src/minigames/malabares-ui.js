import{T as e,onLangChange as ia,getLocale as P,capFirst as M}from"../i18n.js";import{fitStamps as ra}from"../ui/stampfit.js";import{glyphs as B,padFamily as ca,padName as $}from"../ui/glyphs.js";import{createLbMini as la}from"../ui/lbsheet.js";const ma=`
.mj { position: absolute; inset: 0; pointer-events: none; }
.mj-hud { position: absolute; left: 2.4em; top: 2em; opacity: 0; transition: opacity 0.25s; }
.mj-mid { position: absolute; left: 50%; top: 1.7em; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; opacity: 0; transition: opacity 0.25s; }
.mj-hud.on, .mj-mid.on { opacity: 1; }
.mj-tape { position: relative; min-width: 12.5em; padding: 0.42em 1.4em 0.5em 1.2em; text-align: left; color: var(--pen); font-family: var(--hand);
  background: var(--grain), linear-gradient(178deg, rgba(232, 219, 180, 0.95), rgba(214, 199, 156, 0.95)); transform: rotate(-1.8deg); transform-origin: 0 100%;
  clip-path: polygon(0 10%, 2.5% 0, 30% 3%, 70% 1%, 98% 5%, 100% 0, 99% 30%, 100% 62%, 98.6% 100%, 66% 97%, 30% 100%, 1.5% 95%, 0 70%, 1.2% 40%);
  filter: drop-shadow(0 0.12em 0.2em rgba(0,0,0,0.35)); }
.mj-k { font: 600 0.74em/1 var(--cond); letter-spacing: 0.2em; color: var(--type-dim); text-transform: uppercase; white-space: nowrap; }
.mj-row { display: flex; align-items: baseline; gap: 0.4em; margin-top: 0.05em; }
.mj-n { font: 700 3em/0.95 var(--hand); color: var(--pen); min-width: 0.7em; display: inline-block; transform-origin: 50% 80%; }
.mj-n.pop { animation: mjpop 0.28s ease-out; }
@keyframes mjpop { 0% { transform: scale(1.28) rotate(-3deg); } 100% { transform: none; } }
.mj-nl { font: 1.05em var(--hand); color: var(--pen); opacity: 0.85; }
.mj-s { font: 1em/1.2 var(--hand); color: var(--pen); white-space: nowrap; }
.mj-s b { font-weight: 700; }
.mj-s .rec { color: var(--type-dim); }
/* el ritmo: sobre la mano que toca, un aro fijo (b) y otro que se cierra hasta tocarlo (i) */
.mj-ring { position: absolute; left: 0; top: 0; width: 0; height: 0; opacity: 0; transition: opacity 0.12s; }
.mj-ring.on { opacity: 1; }
.mj-ring b, .mj-ring i { position: absolute; left: -1.35em; top: -1.35em; width: 2.7em; height: 2.7em; border-radius: 50%; box-sizing: border-box; }
.mj-ring b { border: 2px solid rgba(239, 230, 208, 0.55); box-shadow: 0 0 0 1px rgba(0,0,0,0.3); }
.mj-ring i { border: 0.16em solid rgba(239, 230, 208, 0.95); box-shadow: 0 0 0 1.5px rgba(0,0,0,0.38), inset 0 0 0 1.5px rgba(0,0,0,0.3); will-change: transform; }
.mj-ring.now b { border-color: var(--amber); background: rgba(233, 162, 59, 0.3); }
.mj-ring.now i { border-color: var(--amber); }
.mj-ring.late b, .mj-ring.late i { border-color: #ff7a5c; }
.mj-ring.idle b { border-color: var(--amber); animation: mjbreathe 1.1s ease-in-out infinite; }
.mj-ring.idle i { opacity: 0; }
@keyframes mjbreathe { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.22); opacity: 0.6; } }
.mj-ring .gl { position: absolute; top: -0.85em; white-space: nowrap; filter: drop-shadow(0 1px 2px rgba(0,0,0,0.7)); }
.mj-ring.L .gl { right: 1.9em; } .mj-ring.R .gl { left: 1.9em; }
.mj-ring .gl .g-mouse { width: 1.2em; height: 1.65em; }
/* la línea del próximo tiro */
.mj-pat { margin-bottom: 0.35em; padding: 0.15em 0.9em 0.25em; border-radius: 0.35em; background: rgba(14, 12, 9, 0.42); text-align: center; opacity: 0; color: var(--cream); text-shadow: 0 1px 4px rgba(0,0,0,0.9); white-space: nowrap; }
.mj-pat b { display: block; font: 700 1.9em/1.05 var(--hand); color: #ffd27a; }
.mj-pat span { display: block; font: 1.1em/1.2 var(--hand); }
.mj-pat.show { animation: mjpat 3.6s ease both; }
@keyframes mjpat { 0% { opacity: 0; transform: translateY(0.4em) scale(0.96); } 8% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; } }
.mj-fb { position: absolute; left: 0; top: 0; white-space: nowrap; font: 700 1.45em var(--hand); color: var(--cream); text-shadow: 0 1px 4px rgba(0,0,0,0.9); opacity: 0; }
.mj-fb.show { animation: mjfb 0.8s ease-out both; }
.mj-fb.perfect { color: #ffd27a; } .mj-fb.bad { color: #ff8a68; }
@keyframes mjfb { 0% { opacity: 0; transform: translate(-50%, 0) scale(0.85); } 15% { opacity: 1; transform: translate(-50%, -1.2em); } 70% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -2.6em); } }
.mj-tip { padding: 0.12em 0.8em; border-radius: 0.3em; font: 1.12em var(--hand); color: var(--cream); text-shadow: 0 1px 3px rgba(0,0,0,0.85); }
.mj-tip:not(:empty) { background: rgba(14, 12, 9, 0.42); }
.mj-why { position: absolute; left: 50%; top: 18%; transform: translateX(-50%) rotate(-2deg); padding: 0.35em 1.2em 0.45em; text-align: center;
  background: var(--grain), linear-gradient(178deg, rgba(236, 225, 186, 0.97), rgba(214, 199, 156, 0.97)); filter: drop-shadow(0 0.25em 0.5em rgba(0,0,0,0.4));
  clip-path: polygon(0 8%, 2% 0, 40% 3%, 98% 0, 100% 10%, 99% 50%, 100% 92%, 97% 100%, 50% 97%, 2% 100%, 0 88%, 1% 50%); white-space: nowrap; opacity: 0; }
.mj-why b { display: block; font: 700 1.9em/1.1 var(--hand); color: #b4382a; }
.mj-why span { display: block; font: 1.05em/1.25 var(--hand); color: var(--pen); }
.mj-why.show { animation: mjwhy 2.6s ease both; }
@keyframes mjwhy { 0% { opacity: 0; transform: translateX(-50%) rotate(-2deg) scale(1.2); } 8% { opacity: 1; transform: translateX(-50%) rotate(-2deg); } 82% { opacity: 1; } 100% { opacity: 0; } }
.mj-card { position: absolute; right: 7vw; top: 50%; transform: translateY(-50%); opacity: 0; visibility: hidden; }
.mj-card.show { opacity: 1; visibility: visible; }
.mj-card .receipt { width: 21em; }
.mj-card.show .receipt { animation: print 1.1s 0.1s steps(18, end) both; }
.mj-card .rc-stamp { right: 0.55em; top: 2.75em; bottom: auto; font-size: 1.7em; }
.mj-card.show .rc-stamp { animation: stamp 0.45s 1.3s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
.mj-card .mj-big { text-align: left; padding-left: 0.35em; font: 700 2.6em/1 var(--cond); font-stretch: condensed; margin: 0.15em 0 0.05em; }
.mj-card .mj-sub { text-align: left; padding-left: 0.9em; font-size: 0.8em; }
.mj-card .mj-top { font-size: 0.8em; }
.mj-card .mj-top .me { font-weight: 700; }
.mj-card .mj-fell { margin-top: 0.55em; font: 1.12em/1.25 var(--hand); color: #b4382a; }
.mj-card .mj-fell span { display: block; color: var(--pen); }
`,v=s=>Math.round(s||0).toLocaleString(P()),x=s=>String(s).replace(/[&<>"]/g,u=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[u]),D={es:"algo",en:"something"},q=[D.es,D.en],L={far:{es:["Se te fue lejos de la mano","tira justo cuando el aro se cierra"],en:["It flew out of reach","throw right when the ring closes"]},full:{es:["Le cayó a la mano llena","tira lo que tienes antes de que llegue lo otro"],en:["It landed on a full hand","throw what you hold before the next one lands"]},busy:{es:["La mano estaba manoteando la mesa","sigue el ritmo con la otra"],en:["That hand was grabbing from the table","keep the rhythm with the other one"]}},da=s=>e(s.es[0],s.en[0])+" · "+e(s.es[1],s.en[1]),W={2:s=>({es:["En círculo",s?"la izquierda tira arriba, la derecha se la pasa por abajo":"la derecha tira arriba, la izquierda se la pasa por abajo"],en:["In a circle",s?"left throws up, right passes it back underneath":"right throws up, left passes it back underneath"]}),3:()=>({es:["Cascada","ahora cruzado: las dos tiran arriba, a la otra mano"],en:["Cascade","now crossing: both hands throw up, to the other hand"]}),4:()=>({es:["Cascada","cruzado, una mano más alto que la otra"],en:["Cascade","crossing, one hand higher than the other"]}),5:()=>({es:["Cascada","cruzado, más alto y más rápido"],en:["Cascade","crossing, higher and faster"]})},X=(s,u)=>{const n=(W[s]||W[5])(u);return[e(n.es[0],n.en[0]),e(n.es[1],n.en[1])]},Y={perfect:["¡limpio!","clean!"],good:["bien","good"],ok:["justo","close"],early:["apurado","rushed"],late:["tarde","late"]};function ba(){if(!document.getElementById("mj-css")){const a=document.createElement("style");a.id="mj-css",a.textContent=ma,document.head.appendChild(a)}const s=document.createElement("div");s.className="mj",s.innerHTML=`
    <div class="mj-hud"><div class="mj-tape">
        <div class="mj-k"></div>
        <div class="mj-row"><span class="mj-n">0</span><span class="mj-nl"></span></div>
        <div class="mj-s"></div>
      </div></div>
    <div class="mj-ring L"><b></b><i></i><span class="gl"></span></div>
    <div class="mj-ring R"><b></b><i></i><span class="gl"></span></div>
    <div class="mj-mid"><div class="mj-pat"><b></b><span></span></div><div class="mj-tip"></div></div>
    <div class="mj-fb"></div>
    <div class="mj-why"><b></b><span></span></div>
    <div class="mj-card"></div>`;const u=()=>{s.isConnected||(document.getElementById("ui")||document.body).appendChild(s)},n=a=>s.querySelector(a),z=n(".mj-mid"),N=n(".mj-hud"),j=n(".mj-n"),J=n(".mj-nl"),U=n(".mj-k"),_=n(".mj-s"),p=n(".mj-fb"),K=n(".mj-tip"),k=n(".mj-why"),f=n(".mj-card"),S=n(".mj-pat");let C=null;const R=la("malabares"),m={L:n(".mj-ring.L"),R:n(".mj-ring.R")},I={L:m.L.querySelector("i"),R:m.R.querySelector("i")},y={L:[0,0],R:[0,0]};let F=!1,H="idle",l={},T=null;const b={L:"",R:""},O=()=>{J.textContent=e("seguidas","in a row")};O(),ia(()=>{O(),l={},T&&G(T,!0)});function Q(a,t){a&&u(),H=t;const c=a&&(t==="ready"||t==="play");N.classList.toggle("on",a&&(t==="ready"||t==="play"||t==="over")),z.classList.toggle("on",c),c||(m.L.classList.remove("on"),m.R.classList.remove("on"),b.L=b.R=""),f.classList.toggle("show",a&&t==="card"),s.style.display=a?"":"none",F=a}function A(a,t){b[a]!==t&&(b[a]=t,m[a].className="mj-ring "+a+" on "+t)}function V(a){const t=a.pad?ca():"";t!==l.pad&&(l.pad=t,m.L.querySelector(".gl").innerHTML=B([a.pad?"pad:LT":"mouse:L"]),m.R.querySelector(".gl").innerHTML=B([a.pad?"pad:RT":"mouse:R"])),a.catches!==l.catches&&(j.textContent=a.catches,l.catches=a.catches);const c=`${a.n}|${a.p}|${a.next}|${a.highL}`;c!==l.k&&(l.k=c,U.textContent=e("Malabares","Juggling")+" · "+X(a.p||a.n,a.highL)[0]+" · "+a.n+(a.next!=null?e(` · otra en ${a.next}`,` · next in ${a.next}`):""));const i=`${a.score}|${a.best}|${a.air}`;i!==l.s&&(l.s=i,_.innerHTML=`<b>${v(a.score)}</b> ${e("pts","pts")}${a.best?` · <span class="rec">${e("récord","best")} ${v(a.best)}</span>`:""}`);for(const o of["L","R"]){const r=a.hp&&a.hp[o];r&&(y[o][0]=r[0],y[o][1]=r[1]);const h=!a.turn&&a.canStart&&a.canStart[o];if(!(!!r&&(a.turn===o?a.u>-.2:h))){b[o]!=="off"&&(b[o]="off",m[o].className="mj-ring "+o);continue}if(m[o].style.transform=`translate(${r[0].toFixed(1)}px, ${r[1].toFixed(1)}px)`,h){A(o,"idle");continue}const g=a.u,na=g<1?1+1.3*(1-g):1;I[o].style.transform=`scale(${na.toFixed(3)})`,I[o].style.opacity=Math.min(1,(g+.2)*2.5).toFixed(2),A(o,Math.abs(g-1)<.13?"now":g>1.13?"late":"wait")}const d=a.first?a.started?a.catches<8?e("Tira con esa mano cuando el aro se cierra sobre ella","Throw with that hand when the ring closes on it"):"":a.pad?e(`${$("LT")} = mano izq. · ${$("RT")} = mano der. · tira cuando el aro se cierra`,`${$("LT")} = left hand · ${$("RT")} = right hand · throw when the ring closes`):e("Clic izq. = mano izq. · clic der. = mano der. · tira cuando el aro se cierra","Left click = left hand · right click = right hand · throw when the ring closes"):"";d!==l.tip&&(l.tip=d,K.textContent=d)}function Z(a,t){const c=a+"|"+!!t;if(c===C)return;C=c;const[i,d]=X(a,t);S.querySelector("b").textContent=i,S.querySelector("span").textContent=M(d),w(S)}function w(a,t){a.classList.remove("show"),a.offsetWidth,a.classList.add("show"),t&&(a.dataset.c=t)}function aa(a,t,c){if(a==="free")return;const i=a==="bad"?t<0?"early":"late":a,d=y[c]||y.L;p.textContent=e(Y[i][0],Y[i][1]),p.className="mj-fb "+(a==="perfect"?"perfect":a==="bad"?"bad":""),p.style.left=d[0].toFixed(0)+"px",p.style.top=(d[1]-40).toFixed(0)+"px",w(p)}function ea(a){j.textContent=a,l.catches=a,j.classList.remove("pop"),j.offsetWidth,j.classList.add("pop")}function ta(a,t){p.textContent=e(`+ ${a[0]}`,`+ ${a[1]}`),p.className="mj-fb perfect",p.style.left="50%",p.style.top="34%",w(p)}function sa(a,t){const c=L[a]||L.far,i=t||q;k.querySelector("b").textContent=M(e(`¡Se cayó ${i[0]}!`,`${i[1]} dropped!`)),k.querySelector("span").textContent=da(c),w(k)}function G(a,t){T=a;const c=r=>{const h=new Date(r||0),E=String(h.getDate()).padStart(2,"0"),g=String(h.getMonth()+1).padStart(2,"0");return e(`${E}/${g}`,`${g}/${E}`)},i=(r,h)=>`<div class="rc-l"><span>${r}</span><i></i><span>${h}</span></div>`,d=(a.top||[]).map((r,h)=>`<div class="rc-l${h===a.rank?" me":""}"><span>${h+1}. ${v(r.score)}</span><i></i><span>${r.streak} · ${r.air} · ${c(r.date)}</span></div>`).join(""),o=a.reason&&L[a.reason]?L[a.reason]:null;f.innerHTML=`<div class="receipt-holder"><div class="receipt">
      <div class="rc-logo">${e("MALABARES","JUGGLING")}</div>
      <div class="rc-c">${e("del viejo · en la mesa del patio","the old man's · at the patio table")}</div>
      <div class="rc-hr"></div>
      <div class="mj-big">${v(a.score)}</div>
      <div class="mj-sub">${e("PUNTOS","POINTS")}</div>
      <div class="rc-hr"></div>
      ${i(e("Atrapadas seguidas","Catches in a row"),a.catches)}
      ${i(e("Máx. en el aire","Most in the air"),a.air)}
      ${i(e("Cosas","Things"),a.n)}
      <div class="rc-hr dbl"></div>
      ${i(e("Tu mejor","Your best"),v(a.best))}
      ${i(e("Más seguidas","Best streak"),a.bestStreak||0)}
      ${d?`<div class="rc-hr"></div><div class="mj-top"><div class="rc-c">${e("LAS 5 MEJORES · seguidas · aire","TOP 5 · streak · air")}</div>${d}</div>`:""}
      ${o?`<div class="mj-fell">${x(M(e(`Se cayó ${(a.drop||q)[0]}`,`${(a.drop||q)[1]} fell`)))}: ${x(e(o.es[0],o.en[0]).toLocaleLowerCase(P()))}.<span>${x(e("Consejo","Tip"))}: ${x(e(o.es[1],o.en[1]))}.</span></div>`:""}
      ${a.isRecord?`<div class="rc-stamp rec">${e("¡RÉCORD!","RECORD!")}</div>`:""}
    </div></div>`,f.appendChild(R.el),t||R.arm(),t||(f.classList.remove("show"),f.offsetWidth,f.classList.toggle("show",F&&H==="card")),ra(f)}function oa(){C=null,R.hide(),f.classList.remove("show"),N.classList.remove("on"),z.classList.remove("on"),m.L.classList.remove("on"),m.R.classList.remove("on")}return{visible:Q,hud:V,feedback:aa,bump:ea,add:ta,reason:sa,pattern:Z,card:G,hide:oa,el:s}}export{ba as createMalabaresUI};
