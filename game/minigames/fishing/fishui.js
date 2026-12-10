import{T as n,onLangChange as R}from"../../i18n.js";import{glyphs as f,padText as j}from"../../ui/glyphs.js";import{len as L,isImperial as z}from"../../units.js";const d=()=>{const a=document.getElementById("ui");return!!(a&&a.classList.contains("gamepad"))},u=a=>d()?j(a):a,A=`
#ui .fish { position: absolute; inset: 0; pointer-events: none; }
#ui:not([data-screen="play"]) .fish { display: none; }
#ui .fish.paused { display: none; }
#ui .f-strip { position: absolute; left: 50%; top: 1.1em; transform: translateX(-50%) rotate(0.8deg); display: flex; align-items: center; gap: 0.8em;
  padding: 0.32em 1em 0.36em; background: var(--tape-bg); color: var(--type); box-shadow: 0 0.25em 0.6em rgba(0,0,0,0.35);
  font: 700 1.05em/1 var(--cond); letter-spacing: 0.12em; opacity: 0; transition: opacity 0.35s, translate 0.35s; translate: 0 -0.6em; white-space: nowrap;
  clip-path: polygon(0 3%, 4% 0, 96% 4%, 100% 0, 98% 97%, 95% 100%, 3% 96%, 0 100%); }
#ui .f-strip.on { opacity: 1; translate: 0 0; }
#ui.golf-on .f-strip { top: 3.6em; }
#ui .f-strip .fs-n { font: 1.45em/0.8 var(--hand); color: var(--pen); letter-spacing: 0; }
#ui .f-strip .fs-n small { font-size: 0.7em; color: var(--type-dim); }
#ui .f-strip .fs-dim { color: var(--type-dim); font-weight: 600; letter-spacing: 0.06em; }
#ui .f-strip .fs-j { display: flex; gap: 0.55em; font-weight: 600; letter-spacing: 0.04em; font-size: 0.8em; }
#ui .f-strip .fs-j span { opacity: 0.38; }
#ui .f-strip .fs-j span.on { opacity: 1; color: var(--pen); }
#ui .f-strip .fs-j span.on::after { content: ' ✓'; font-family: var(--hand); }
#ui .f-strip.bump .fs-n { animation: fBump 0.5s cubic-bezier(0.3, 1.6, 0.5, 1); display: inline-block; }
@keyframes fBump { 0% { transform: scale(1); } 35% { transform: scale(1.35) rotate(-4deg); } 100% { transform: scale(1); } }
#ui .f-pop { position: absolute; left: 50%; top: 39vh; transform: translateX(-50%); text-align: center; opacity: 0; transition: opacity 0.3s, translate 0.3s; translate: 0 0.5em; }
#ui .f-pop.on { opacity: 1; translate: 0 0; }
#ui .f-pop .fp-a { display: inline-block; padding: 0.25em 0.9em 0.32em; background: var(--paper-bg); color: var(--pen); font: 1.9em/1 var(--hand); box-shadow: 0 0.3em 0.8em rgba(0,0,0,0.45); transform: rotate(-1.6deg); }
#ui .f-pop .fp-b { margin-top: 0.35em; font: 600 0.95em/1.2 var(--cond); letter-spacing: 0.08em; color: var(--cream); text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); }
#ui .f-pop.miss .fp-a { background: none; box-shadow: none; color: var(--cream); text-shadow: 0 1px 3px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.7); }
#ui .f-pop.big .fp-a { font-size: 2.4em; }
#ui .f-tip { position: absolute; left: 50%; top: 17vh; transform: translateX(-50%) rotate(-0.8deg); max-width: 30em; padding: 0.6em 1.1em 0.7em;
  background: var(--paper-bg); color: var(--type); box-shadow: 0 0.35em 0.8em rgba(0,0,0,0.4); font: 1.1em/1.38 var(--hand);
  opacity: 0; transition: opacity 0.4s, translate 0.4s; translate: 0 0.5em; }
#ui .f-tip.on { opacity: 1; translate: 0 0; }
#ui .f-tip b { color: var(--pen); }
#ui .f-tip .ft-h { font: 700 0.75em/1 var(--cond); letter-spacing: 0.18em; color: var(--type-dim); margin-bottom: 0.35em; }
#ui .f-tip .ft-r { display: flex; align-items: center; gap: 0.5em; margin-top: 0.15em; }
#ui .f-tip .ft-r .glyphs, #ui .f-tip .ft-r svg { flex: none; }
`,O=[["can","lata","can"],["club","palo","club"],["shoe","zapato","shoe"],["teeth","¿?","?"]],F=["dentadura","dentures"];function K(){if(!document.getElementById("fishCss")){const o=document.createElement("style");o.id="fishCss",o.textContent=A,document.head.appendChild(o)}const a=document.createElement("div");a.className="fish",a.innerHTML=`<div class="f-strip"><span class="fs-t"></span><span class="fs-dim"></span><span class="fs-n"></span><span class="fs-length"></span><span class="fs-j"></span></div>
    <div class="f-pop"><div class="fp-a"></div><div class="fp-b"></div></div><div class="f-tip"></div>`;const i=a.querySelector(".f-strip"),w=a.querySelector(".fs-n"),E=a.querySelector(".fs-j"),C=a.querySelector(".fs-length"),S=a.querySelector(".fs-t"),$=a.querySelector(".fs-dim"),c=a.querySelector(".f-pop"),m=a.querySelector(".fp-a"),g=a.querySelector(".fp-b"),l=a.querySelector(".f-tip"),t={n:-1,total:-1,jk:"",popT:0,tipT:0,on:!1,len:"",golf:!1,pa:null,pb:null},b=()=>{S.textContent=n("PESCA","FISHING"),$.textContent=n("pelotas","balls")};b();function h(){a.isConnected||(document.getElementById("ui")||document.body).appendChild(a)}function q(o,e,s="",p=2.2){t.pa=o,t.pb=e,m.textContent=n(o[0],o[1]),g.textContent=e?u(n(e[0],e[1])):"",c.className="f-pop on "+s,t.popT=p}function H(o){t.golf=!!o,v(),l.classList.add("on"),t.tipT=11}function v(){const o=t.golf,e=d(),s=e?["pad:RT"]:["mouse:L"];l.innerHTML=(e?j:String)(`<div class="ft-h">${n("EL PESCAPELOTAS","THE BALL RETRIEVER")}</div>
      ${n("Puedes pescar desde <b>toda la orilla</b> y desde el puente. La punta va <b>adonde miras</b> y controlas el largo con la rueda: arriba extiende, abajo recoge.","Fish from <b>anywhere along the bank</b> or from the bridge. The tip goes <b>where you look</b> and you control its length with the scroll wheel: up extends, down retracts.")}
      <div class="ft-r">${f(s)}<span>${n("<b>Mantén el clic</b> y acerca la canastita por debajo de una pelota flotante.","<b>Hold the click</b> and move the cup under a floating ball.")}</span></div>
      ${o?`<div class="ft-r">${f(s)}<span>${n("Cuando la tengas, <b>suelta el clic</b>: el viejo la saca del agua. <b>Recoge el palo con la rueda</b> hacia abajo y <b>sigues el golf desde donde estás parado</b>.","Once you catch it, <b>release the click</b>: he lifts it out. <b>Scroll down to retract the pole</b> and <b>you play on from where you stand</b>.")}</span></div>`:`<div class="ft-r">${f(s)}<span>${n("Cuando la tengas, <b>suelta el clic</b>: el viejo la levanta. Recoge el palo con la rueda hacia abajo para guardarla.","Once you catch it, <b>release the click</b>: he lifts it. Scroll down to retract the pole and pocket it.")}</span></div>
      <div class="ft-r"><span>${n("No necesitas equilibrarla ni apuntar a la orilla para guardarla.","You don't need to balance it or aim at the bank to pocket it.")}</span></div>`}`)}function y(){t.tipT=Math.min(t.tipT,.01)}function I(o,e){h(),t.popT>0&&(t.popT-=o,t.popT<=0&&c.classList.remove("on")),t.tipT>0&&!e.holding&&y(),t.tipT>0&&(t.tipT-=o,t.tipT<=0&&l.classList.remove("on"));const s=!!(e.holding||e.show>0);s!==t.on&&(t.on=s,i.classList.toggle("on",s));const p=Math.round(e.length*10)*4+(d()?1:0)+(z()?2:0);if(p!==t.len&&(t.len=p,C.textContent=u(n(`Palo ${L(e.length,1)} · rueda ↕`,`Pole ${L(e.length,1)} · scroll ↕`))),e.n!==t.n||e.total!==t.total){t.total=e.total;const r=t.n>=0&&e.n>t.n;t.n=e.n,w.innerHTML=`${e.n}<small>/${e.total}</small>`,r&&(i.classList.remove("bump"),i.offsetWidth,i.classList.add("bump"))}const T=[...e.junk].sort().join(",");T!==t.jk&&(t.jk=T,E.innerHTML=O.map(([r,B,N])=>{const x=e.junk.has(r),k=r==="teeth"&&x?F:[B,N];return`<span class="${x?"on":""}">${n(k[0],k[1])}</span>`}).join(""))}function M(o){a.classList.toggle("paused",!!o)}function P(){t.popT=0,t.tipT=0,c.classList.remove("on"),l.classList.remove("on"),t.n=-1,t.jk="#"}return R(()=>{b(),t.jk="#",t.len="",t.tipT>0&&v(),t.popT>0&&t.pa&&(m.textContent=n(t.pa[0],t.pa[1]),g.textContent=t.pb?u(n(t.pb[0],t.pb[1])):"")}),{ensure:h,update:I,pop:q,tip:H,hideTip:y,pauseHide:M,reset:P,el:a}}export{K as createFishUI};
