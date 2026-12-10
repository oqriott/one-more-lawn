import*as ae from"three";import{T as a,getLang as oe,getLocale as Be}from"../../i18n.js";import{glyphs as ze,padFamily as De,padName as K}from"../../ui/glyphs.js";import*as L from"../../units.js";const je=`
#ui .golf { position: absolute; inset: 0; pointer-events: none; }
#ui:not([data-screen="play"]) .golf { display: none; }
#ui .golf.paused { display: none; }
#ui .g-strip { position: absolute; left: 50%; top: 1.1em; transform: translateX(-50%) rotate(-0.7deg); display: flex; align-items: center; gap: 0.9em;
  padding: 0.32em 1em 0.36em; background: var(--tape-bg); color: var(--type); box-shadow: 0 0.25em 0.6em rgba(0,0,0,0.35);
  font: 700 1.05em/1 var(--cond); letter-spacing: 0.12em; opacity: 0; transition: opacity 0.35s, translate 0.35s; translate: 0 -0.6em; white-space: nowrap;
  clip-path: polygon(0 4%, 3% 0, 97% 3%, 100% 0, 99% 96%, 96% 100%, 4% 97%, 0 100%); }
#ui .g-strip.on { opacity: 1; translate: 0 0; }
#ui.golf-on .toasts { top: calc(4.5vh + 2.6em); }
#ui .g-strip .gs-n { font: 1.4em/0.8 var(--hand); color: var(--pen); letter-spacing: 0; }
#ui .g-strip .gs-dim { color: var(--type-dim); font-weight: 600; }
#ui .g-strip .gs-club { display: flex; gap: 0.5em; font-weight: 600; letter-spacing: 0.06em; }
#ui .g-strip .gs-club span { opacity: 0.45; display: flex; align-items: center; gap: 0.25em; }
#ui .g-strip .gs-club span.on { opacity: 1; color: var(--pen); text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 0.18em; }
#ui .g-strip kbd { font: 700 0.75em/1 var(--cond); border: 1px solid rgba(36,31,25,0.55); border-radius: 0.2em; padding: 0.1em 0.3em; }
#ui .g-strip .gs-q { font-size: 0.75em; color: var(--type-dim); letter-spacing: 0.04em; font-weight: 600; }

#ui .g-flag, #ui .g-ball { position: absolute; left: 0; top: 0; will-change: transform; transition: opacity 0.25s; }
#ui .g-flag .gf-in { transform: translate(-50%, calc(-100% - 0.5em)); padding: 0.18em 0.55em 0.22em; background: var(--paper-bg); color: var(--type);
  font: 700 0.85em/1.1 var(--cond); letter-spacing: 0.06em; white-space: nowrap; box-shadow: 0 0.2em 0.5em rgba(0,0,0,0.45); border-left: 3px solid var(--red-ink); }
#ui .g-flag .gf-in b { font: 1.25em/1 var(--hand); color: var(--pen); letter-spacing: 0; margin-left: 0.25em; }
#ui .g-flag .gf-tick { position: absolute; left: -1px; top: -0.5em; width: 2px; height: 0.5em; background: var(--cream); box-shadow: 0 0 2px rgba(0,0,0,0.8); }
#ui .g-flag.edge .gf-tick { display: none; }
#ui .g-flag .gf-arr { position: absolute; left: -0.45em; top: -0.45em; width: 0.9em; height: 0.9em; display: none; }
#ui .g-flag.edge .gf-arr { display: block; }
#ui .g-flag.big .gf-in { font-size: 1.25em; }
#ui .g-ball .gb-ring { position: absolute; left: -0.9em; top: -0.9em; width: 1.8em; height: 1.8em; border: 2px solid var(--cream); border-radius: 50%;
  box-shadow: 0 0 3px rgba(0,0,0,0.8), inset 0 0 3px rgba(0,0,0,0.5); }
#ui .g-ball .gb-t { position: absolute; left: 1.2em; top: -0.7em; font: 600 0.8em/1 var(--cond); color: var(--cream); white-space: nowrap; text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); }

#ui .g-intro { position: absolute; left: 50%; top: 13vh; transform: translateX(-50%) rotate(-1.2deg); padding: 0.6em 1.5em 0.7em; background: var(--paper-bg); color: var(--type);
  text-align: center; box-shadow: 0 0.4em 1em rgba(0,0,0,0.45); opacity: 0; transition: opacity 0.4s, translate 0.4s; translate: 0 0.6em; }
#ui .g-intro.on { opacity: 1; translate: 0 0; }
#ui .g-intro .gi-h { font: 700 2.2em/1 var(--cond); letter-spacing: 0.14em; }
#ui .g-intro .gi-s { font: 600 1.1em/1.3 var(--cond); letter-spacing: 0.1em; color: var(--type-dim); }
#ui .g-intro .gi-n { font: 1.25em/1.3 var(--hand); color: var(--pen); margin-top: 0.15em; }

#ui .g-bar { position: absolute; left: 50%; bottom: 15vh; transform: translateX(-50%) rotate(0.6deg); width: 22em; padding: 0.4em 0.8em 0.5em; background: var(--paper-bg); color: var(--type);
  box-shadow: 0 0.3em 0.8em rgba(0,0,0,0.4); opacity: 0; transition: opacity 0.2s; }
#ui .g-bar.on { opacity: 1; }
#ui .g-bar.idle { opacity: 0.78; }
#ui .g-bar .gb-top { display: flex; justify-content: space-between; align-items: baseline; font: 700 0.8em/1 var(--cond); letter-spacing: 0.16em; }
#ui .g-bar .gb-m { font: 1.6em/0.9 var(--hand); color: var(--pen); letter-spacing: 0; }
#ui .g-bar .gb-trk { position: relative; height: 0.9em; margin-top: 0.3em; border: 1.5px solid rgba(36,31,25,0.7); background: repeating-linear-gradient(90deg, transparent 0 9.6%, rgba(36,31,25,0.18) 9.6% 10%); }
#ui .g-bar .gb-fil { position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: repeating-linear-gradient(-55deg, rgba(35,54,140,0.85) 0 3px, rgba(35,54,140,0.55) 3px 6px); }
#ui .g-bar .gb-pin { position: absolute; top: -0.45em; bottom: -0.45em; width: 3px; margin-left: -1.5px; background: var(--red-ink); }
#ui .g-bar .gb-pin::after { content: attr(data-l); position: absolute; left: 50%; top: -1.15em; transform: translateX(-50%); font: 700 0.7em/1 var(--cond); color: var(--red-ink); letter-spacing: 0.08em; white-space: nowrap; }
#ui .g-bar .gb-zone { position: absolute; top: -0.5em; bottom: -0.5em; display: none;
  background: repeating-linear-gradient(-62deg, rgba(178,34,24,0.62) 0 1.6px, transparent 1.6px 4.2px);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 32%, #000 68%, transparent); mask-image: linear-gradient(90deg, transparent, #000 32%, #000 68%, transparent); }
#ui .g-bar .gb-zl { position: absolute; top: 1.05em; transform: translateX(-50%); font: 0.95em/1 var(--hand); color: var(--red-ink); white-space: nowrap; display: none; }
#ui .g-bar .gb-gh { position: absolute; top: -0.2em; bottom: -0.2em; width: 2px; margin-left: -1px; background: rgba(35,54,140,0.55); }
#ui .g-bar .gb-lie { margin-top: 0.95em; font: 600 0.75em/1 var(--cond); color: var(--red-ink); letter-spacing: 0.06em; min-height: 0.9em; }

#ui .g-pop { position: absolute; left: 0; top: 0; will-change: transform, opacity; }
#ui .g-pop .gp-in { transform: translate(-50%, calc(-100% - 1.2em)) rotate(var(--r)); padding: 0.25em 0.8em 0.35em; background: var(--paper-bg); color: var(--pen);
  box-shadow: 0 0.3em 0.7em rgba(0,0,0,0.45); text-align: center; white-space: nowrap; animation: gPopIn 0.28s cubic-bezier(0.25, 1.5, 0.5, 1) both; }
#ui .g-pop .gp-a { display: block; font: 1.9em/1 var(--hand); }
#ui .g-pop .gp-b { display: block; margin-top: 0.1em; font: 600 0.85em/1.2 var(--cond); letter-spacing: 0.06em; color: var(--type-dim); }
#ui .g-pop.miss .gp-in { background: none; box-shadow: none; color: var(--cream); text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); }
#ui .g-pop.out { transition: opacity 0.5s; opacity: 0; }
@keyframes gPopIn { from { opacity: 0; transform: translate(-50%, calc(-60% - 1.2em)) rotate(var(--r)) scale(0.6); } to { opacity: 1; } }

#ui .g-center { position: absolute; left: 50%; top: 30vh; transform: translateX(-50%); text-align: center; opacity: 0; transition: opacity 0.35s; }
#ui .g-center.on { opacity: 1; }
#ui .g-center .gc-a { display: inline-block; padding: 0.3em 1.1em 0.4em; background: var(--paper-bg); color: var(--pen); font: 2.6em/1 var(--hand); box-shadow: 0 0.35em 0.9em rgba(0,0,0,0.45); transform: rotate(-2deg); }
#ui .g-center .gc-b { margin-top: 0.4em; font: 600 1.1em/1.2 var(--cond); letter-spacing: 0.08em; color: var(--cream); text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); }
#ui .g-center .rc-stamp { position: relative; display: inline-block; right: auto; bottom: auto; margin-top: 0.3em; font-size: 2em; background: rgba(243, 235, 215, 0.85); }
#ui .g-center.on .rc-stamp { animation: stamp 0.45s 0.35s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
#ui .g-center.miss .gc-a { background: none; box-shadow: none; color: var(--cream); text-shadow: 0 1px 3px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.7); }

#ui .g-fade { position: absolute; inset: 0; background: #000; opacity: 0; transition: opacity 0.22s; }
#ui .g-fade.on { opacity: 1; }

#ui .g-card { position: absolute; right: 4.5vw; top: 2.2em; opacity: 0; visibility: hidden; transition: opacity 0.5s, visibility 0.5s; }
#ui .g-card.show { opacity: 1; visibility: visible; }
#ui .g-card .receipt { width: 23em; transform: rotate(-1.1deg); }
#ui .g-card.show .receipt { animation: print 1.1s 0.1s steps(18, end) both; }
#ui .g-card .rc-logo { font-size: 1.45em; }
#ui .g-card .gk-t { display: grid; grid-template-columns: 3.6em 2.8em 4.4em 1fr; gap: 0.3em; align-items: baseline; }
#ui .g-card .gk-t.h { font: 700 0.78em var(--cond); letter-spacing: 0.18em; text-transform: uppercase; border-bottom: 1px solid rgba(43,40,35,0.55); padding-bottom: 0.15em; }
#ui .g-card .gk-t span:nth-child(2), #ui .g-card .gk-t span:nth-child(3) { text-align: center; }
#ui .g-card .gk-t .pen { font: 1.45em/1 var(--hand); color: #24325f; }
#ui .g-card .gk-t .nm { font-size: 0.8em; color: rgba(43,40,35,0.75); text-transform: uppercase; letter-spacing: 0.04em; }
#ui .g-card .gk-t.tot { font-weight: 700; border-top: 3px double rgba(43,40,35,0.6); padding-top: 0.2em; margin-top: 0.2em; }
#ui .g-card .gk-row { display: flex; align-items: center; justify-content: center; gap: 0.35em; margin-top: 0.3em; }
#ui .g-card .rc-stamp { position: static; flex: none; font-size: 1.35em; }
#ui .g-card.show .rc-stamp { animation: stamp 0.45s 1.25s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
#ui .g-card .gk-hand { margin: 0.45em 0 0; font: 1.2em/1.25 var(--hand); color: #24325f; transform: rotate(-1.2deg); }
#ui .g-card .gk-r { font-size: 0.85em; }

#ui .g-tip { position: absolute; left: 50%; top: 22vh; transform: translateX(-50%) rotate(-1deg); max-width: 28em; padding: 0.55em 1em 0.6em;
  background: var(--paper-bg); color: var(--type); box-shadow: 0 0.35em 0.8em rgba(0,0,0,0.4); font: 1.12em/1.35 var(--hand); text-align: center;
  opacity: 0; transition: opacity 0.4s, translate 0.4s; translate: 0 0.5em; }
#ui .g-tip.on { opacity: 1; translate: 0 0; }
#ui .g-tip b { color: var(--pen); }
#ui .g-recovery { top: auto; bottom: 18vh; max-width: min(32em, 85vw); }
#ui .g-note { position: absolute; left: 50%; top: 4.6em; transform: translateX(-50%); font: 600 0.95em/1 var(--cond); letter-spacing: 0.08em; color: var(--cream);
  text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); opacity: 0; transition: opacity 0.3s; white-space: nowrap; }
#ui .g-note.on { opacity: 1; }
#ui .golf.fishing-held .g-note { top: 7.2em; }
`,Ne={green:["green","green"],fringe:["orilla del green","fringe"],deepRough:["rough alto","deep rough"],bunker:["bunker","bunker"],path:["camino","path"],pad:["playón","pad"],shore:["orilla","bank"]},U=$=>L.ydf($),se=($,l)=>{if($===1)return["¡HOYO EN UNO!","HOLE IN ONE!"];const T=$-l;return T<=-2?["ÁGUILA","EAGLE"]:T===-1?["BIRDIE","BIRDIE"]:T===0?["PAR","PAR"]:T===1?["BOGEY","BOGEY"]:T===2?["DOBLE BOGEY","DOUBLE BOGEY"]:[`+${T}`,`+${T}`]};function Ke(){if(!document.getElementById("golfCss")){const t=document.createElement("style");t.id="golfCss",t.textContent=je,document.head.appendChild(t)}const $=document.createElement("div");$.className="golf",$.innerHTML=`
    <div class="g-strip"><span>GOLF</span><span class="gs-h"></span><span class="gs-n"></span><span class="gs-club"></span><span class="gs-q"></span></div>
    <div class="g-flag"><div class="gf-tick"></div><svg class="gf-arr" viewBox="-10 -10 20 20"><path d="M-6 -5 L7 0 L-6 5 Z" fill="#efe6d0" stroke="#000" stroke-opacity="0.6"/></svg><div class="gf-in"></div></div>
    <div class="g-flag g-retriever"><div class="gf-tick"></div><svg class="gf-arr" viewBox="-10 -10 20 20"><path d="M-6 -5 L7 0 L-6 5 Z" fill="#efe6d0" stroke="#000" stroke-opacity="0.6"/></svg><div class="gf-in"></div></div>
    <div class="g-ball"><div class="gb-ring"></div><div class="gb-t"></div></div>
    <div class="g-intro"></div>
    <div class="g-bar"><div class="gb-top"><span class="gb-c"></span><span class="gb-m"></span></div><div class="gb-trk"><div class="gb-fil"></div><div class="gb-zone"></div><div class="gb-gh"></div><div class="gb-pin"></div><div class="gb-zl"></div></div><div class="gb-lie"></div></div>
    <div class="g-note"></div>
    <div class="g-pops"></div>
    <div class="g-center"></div>
    <div class="g-tip"></div>
    <div class="g-tip g-recovery"></div>
    <div class="g-card"></div>
    <div class="g-fade"></div>`;const l=t=>$.querySelector(t),T=l(".g-strip"),ne=l(".gs-h"),ie=l(".gs-n"),re=l(".gs-club"),le=l(".gs-q"),R=l(".g-flag"),ce=l(".gf-in"),pe=l(".gf-arr"),C=l(".g-ball"),V=l(".gb-t"),E=l(".g-retriever"),X=E.querySelector(".gf-in"),de=E.querySelector(".gf-arr"),P=l(".g-recovery"),B=l(".g-intro"),G=l(".g-bar"),ge=l(".gb-c"),me=l(".gb-m"),ue=l(".gb-fil"),z=l(".gb-pin"),W=l(".gb-gh"),Z=l(".gb-lie"),D=l(".gb-zone"),j=l(".gb-zl"),w=l(".g-note"),be=l(".g-pops"),H=l(".g-center"),O=l(".g-tip"),F=l(".g-card"),fe=l(".g-fade"),o={on:!1,popList:[],centerT:0,noteT:0,tipT:0,cardT:0,key:"",clubKey:"",flagKey:"",bigFlag:!1,barK:-2,pad:!1},x=new ae.Vector3;function J(){$.isConnected||(document.getElementById("ui")||document.body).appendChild($)}function he(){o.on=!0,Y();const t=document.getElementById("ui");t&&t.classList.add("golf-on")}function ve(t){B.innerHTML=`<div class="gi-h">${a("HOYO","HOLE")} ${t.n}</div><div class="gi-s">PAR ${t.par} · ${L.yd(t.m)}</div><div class="gi-n">${a("Ahí está la bandera.","That's the flag.")}</div>`,B.classList.add("on"),o.bigFlag=!0}function ye(){B.classList.remove("on"),o.bigFlag=!1}function xe(t,e){const n=o.pad?a("cruceta","D-pad"):"1",c=o.pad?a("cruceta","D-pad"):"2";w.textContent=t==="putter"?e?a(`Putter (en el green) · ${n} = driver`,`Putter (on the green) · ${n} = driver`):"Putter":e?`Driver · ${c} = putter`:"Driver",w.classList.add("on"),o.noteT=2.2}function ke(t){t<4||(w.textContent=a(`Ve caminando hasta la pelota (${L.yd(t)}) · o súbete al tractor`,`Walk to your ball (${L.yd(t)}) · or hop on the mower`),w.classList.add("on"),o.noteT=3.2)}function $e(t,e){w.textContent=e<8?a(`Ve al tee del hoyo ${t}`,`Head to the tee on hole ${t}`):a(`Ve caminando al tee del hoyo ${t} (${L.yd(e)}) · o súbete al tractor`,`Walk to the tee on hole ${t} (${L.yd(e)}) · or hop on the mower`),w.classList.add("on"),o.noteT=4,o.teeText=w.textContent}function we(){o.noteT>0&&w.textContent===o.teeText&&(w.classList.remove("on"),o.noteT=0)}function Le(t){w.textContent=a(t[0],t[1]),w.classList.add("on"),o.noteT=2}function Te(){o.tipT>0&&(o.tipT=Math.min(o.tipT,.8))}function Me(){O.innerHTML=o.pad?a(`Stick derecho a los costados: gira la línea (los puntitos); arriba y abajo: mirar. <b>Mantén ${K("RT")}</b> para cargar y <b>suéltalo</b> para pegar.<br>La zona rayada en rojo de la barra es, más o menos, la bandera.`,`Right stick left/right turns the line (the dots); up/down to look. <b>Hold ${K("RT")}</b> to wind up and <b>let go</b> to hit.<br>The red hatched zone on the bar is, roughly, the flag.`):a("Mouse a los costados: gira la línea (los puntitos); arriba y abajo: mirar. <b>Mantén el clic</b> para cargar y <b>suéltalo</b> para pegar.<br>La zona rayada en rojo de la barra es, más o menos, la bandera.","Mouse left/right turns the line (the dots); up/down to look. <b>Hold the click</b> to wind up and <b>let go</b> to hit.<br>The red hatched zone on the bar is, roughly, the flag."),O.classList.add("on"),o.tipT=9}function Q(t,e,n="",c=2.4){const p=document.createElement("div");for(p.className="g-pop "+n,p.innerHTML=`<div class="gp-in" style="--r:${(Math.random()*6-3).toFixed(1)}deg">${t}</div>`,be.appendChild(p),o.popList.push({el:p,at:e.clone(),t:0,life:c});o.popList.length>3;)o.popList.shift().el.remove()}function Ee(t,e,n){Q(`<span class="gp-a">${a(e[0],e[1])}</span>`,x.set(t.x,t.y+.3,t.z),n||"",1.6)}function N(t,e,n="",c=null,p=2.6){H.className="g-center "+n,H.innerHTML=`<div class="gc-a">${t}</div>${c?`<div><span class="rc-stamp">${c}</span></div>`:""}${e?`<div class="gc-b">${e}</div>`:""}`,H.offsetWidth,H.classList.add("on"),o.centerT=p}function Re(t,e,n){if(n==="water")return N(a("¡Al agua!","In the water!"),a("+1 golpe · recupera cualquier pelota del lago","+1 stroke · recover any ball from the lake"),"miss",null,2.2);if(n==="waterKick")return N(a("¡Al agua!","In the water!"),a("No fue tu golpe: sin castigo · recupera cualquier pelota del lago","Not your shot: no penalty · recover any ball from the lake"),"miss",null,2.6);if(n==="out")return N(a("Fuera de límites","Out of bounds"),a("+1 golpe · se dropea donde salió","+1 stroke · drop where it went out"),"miss",null,2.2);const c=Ne[n]||["",""];Q(`<span class="gp-a">${a("a","")} ${U(e)}</span><span class="gp-b">${a(c[0],c[1])}${a(" · de la bandera"," · from the pin")}</span>`,x.set(t.x,t.y+.25,t.z),"",2.4)}function He(t,e){const n=se(t,e);N(a("¡Adentro!","In the hole!"),a(`${t} golpe${t===1?"":"s"} · par ${e}`,`${t} stroke${t===1?"":"s"} · par ${e}`),"",a(n[0],n[1]),3.2)}function Y(){F.classList.remove("show"),o.cardT=0}function Ie(t){const e=Be(),c=new Date().toLocaleDateString(e,{day:"2-digit",month:"2-digit",year:"2-digit"}),p=t.holes.reduce((r,g)=>r+g.par,0),h=t.holes.map((r,g)=>{const d=t.strokes[g],k=se(d,r.par);return`<div class="gk-t"><span>${r.n}</span><span>${r.par}</span><span class="pen">${d}</span><span class="nm">${a(k[0],k[1])}</span></div>`}).join(""),s=t.total-p,i=s===0?"E":s>0?`+${s}`:`${s}`,b=t.strokes.filter(r=>r===1).length,u=t.strokes.map((r,g)=>r-t.holes[g].par).reduce((r,g)=>Math.min(r,g),9),v=b?a("¡HOYO EN UNO!","HOLE IN ONE!"):t.isRecord?a("¡RÉCORD!","RECORD!"):u<=-1?"BIRDIE":s<=0?"PAR":null,f=b?a("Hoyo en uno. Que lo anoten en la pared.","Hole in one. Put it on the wall."):t.isRecord&&t.prevBest?a(`Mejor que nunca (antes: ${t.prevBest}).`,`Best ever (was ${t.prevBest}).`):s<=0?a("Bajo el par del club. Rubén no lo va a creer.","At or under par. Rubén won't believe it."):s<=3?a("Digno. Para un cortador de pasto.","Decent. For a lawn guy."):a("El pasto estaba largo.","The grass was long."),y=(t.rec.top||[]).slice(0,3).map((r,g)=>{const d=t.mine&&r.date===t.mine.date;return`<div class="rc-l gk-r"${d?' style="color:#24325f;font-weight:700"':""}><span>${g+1}. ${r.total} ${a("golpes","strokes")} (${r.h.join(" + ")})</span><i></i><span>${d?a("esta","this"):new Date(r.date).toLocaleDateString(e,{day:"2-digit",month:"2-digit"})}</span></div>`}).join("");F.innerHTML=`<div class="receipt-holder"><div class="receipt">
      <div class="rc-logo">CLUB LOS TEROS</div>
      <div class="rc-c">${a("Tarjeta de score · pitch & putt","Scorecard · pitch & putt")}</div>
      <div class="rc-hr"></div>
      <div class="rc-l2"><span>${a("Jugador: el que corta el pasto","Player: the lawn guy")}</span><span>${c}</span></div>
      <div class="rc-hr"></div>
      <div class="gk-t h"><span>${a("Hoyo","Hole")}</span><span>Par</span><span>${a("Golpes","Strokes")}</span><span></span></div>
      ${h}
      <div class="gk-t tot"><span>TOTAL</span><span>${p}</span><span class="pen">${t.total}</span><span class="nm">${i}</span></div>
      ${v?`<div class="gk-row"><span class="rc-stamp">${v}</span></div>`:""}
      <div class="rc-hr dbl"></div>
      <div class="rc-l gk-r"><span>${a("Mejor vuelta","Best round")}</span><i></i><span>${t.rec.best||t.total}</span></div>
      <div class="rc-l gk-r"><span>${a("Hoyos en uno","Holes in one")}</span><i></i><span>${t.rec.aces||0}</span></div>
      <div class="rc-l gk-r"><span>${a("Drive más largo","Longest drive")}</span><i></i><span>${t.longest?U(t.longest):"-"}</span></div>
      <div class="rc-hr"></div>
      ${y}
      <div class="gk-hand">${f}</div>
    </div></div>`,F.classList.remove("show"),F.offsetWidth,setTimeout(()=>F.classList.add("show"),700),o.cardT=13,o.on=!1,setTimeout(()=>{if(!o.on){const r=document.getElementById("ui");r&&r.classList.remove("golf-on")}},1500)}function Ce(){for(const t of o.popList)t.el.remove();o.popList.length=0}function _(t){fe.classList.toggle("on",!!t)}function Oe(t){$.classList.toggle("paused",!!t)}function Fe(t){o.on=!1,B.classList.remove("on"),G.classList.remove("on"),T.classList.remove("on"),H.classList.remove("on"),O.classList.remove("on"),w.classList.remove("on"),o.noteT=0,R.style.opacity=0,C.style.opacity=0,E.style.opacity=0,P.classList.remove("on"),_(!1);for(const n of o.popList)n.el.remove();o.popList.length=0,t&&Y();const e=document.getElementById("ui");e&&e.classList.remove("golf-on")}const S=()=>(document.getElementById("ui")||document.body).clientWidth||innerWidth,q=()=>(document.getElementById("ui")||document.body).clientHeight||innerHeight,I=new ae.Vector3;function A(t,e,n){I.copy(t).applyMatrix4(e.matrixWorldInverse);const c=I.z>-.05,p=S(),h=q();if(!c)x.copy(t).project(e),n.x=(x.x*.5+.5)*p,n.y=(-x.y*.5+.5)*h;else{const s=Math.hypot(I.x,I.y)||1;n.x=p/2+I.x/s*p*4,n.y=h/2-I.y/s*h*4}return n.behind=c,n}const m={x:0,y:0,behind:!1};function Pe(t,e){J(),o.cardT>0&&(o.cardT-=t,o.cardT<=0&&Y()),o.tipT>0&&(o.tipT-=t,o.tipT<=0&&O.classList.remove("on")),o.noteT>0&&(o.noteT-=t,o.noteT<=0&&w.classList.remove("on")),o.centerT>0&&(o.centerT-=t,o.centerT<=0&&H.classList.remove("on")),$.classList.toggle("fishing-held",!!e.fishingHolding),o.pad=!!e.pad;const n=e.on,c=e.recovery;if(P.classList.toggle("on",!!c),c){const s=c.holding?e.pad?a("Saca cualquier pelota del agua y recoge el palo con la cruceta · sigues desde donde estás parado","Fish any ball out and retract the pole with the D-pad · you play on from where you stand"):a("Saca cualquier pelota del agua y recoge el palo con la rueda · sigues desde donde estás parado","Fish any ball out and scroll down to retract the pole · you play on from where you stand"):a("Busca el pescapelotas y saca cualquier pelota del agua · sigues desde donde la saques","Get the retriever and fish any ball out · you play on from wherever you land it");P.textContent!==s&&(P.textContent=s),O.classList.remove("on")}if(T.classList.toggle("on",n),n){const s=`${e.holeIdx}|${e.strokes.join(",")}|${oe()}|${e.pad}|${De()}|${e.grp?1:0}`;s!==o.key&&(o.key=s,ne.innerHTML=`${a("HOYO","HOLE")} ${e.hole.n} <span class="gs-dim">· PAR ${e.hole.par}</span>`,ie.textContent=a(`${e.strokes[e.holeIdx]} golpe${e.strokes[e.holeIdx]===1?"":"s"}`,`${e.strokes[e.holeIdx]} stroke${e.strokes[e.holeIdx]===1?"":"s"}`),le.innerHTML=(e.pad?a(`${K("Y")} = dejar`,`${K("Y")} = quit`):a("<kbd>G</kbd> dejar","<kbd>G</kbd> quit"))+(e.grp&&!e.pad?" · "+a("<kbd>Tab</kbd> tarjeta","<kbd>Tab</kbd> scorecard"):""));const i=e.club+"|"+e.pad;i!==o.clubKey&&(o.clubKey=i,re.innerHTML=`<span class="${e.club==="driver"?"on":""}">${e.pad?"":"<kbd>1</kbd>"}Driver</span><span class="${e.club==="putter"?"on":""}">${e.pad?"":"<kbd>2</kbd>"}Putter</span>`)}const p=e.camera;if(n&&p&&e.pin&&!c){x.copy(e.pin),x.y+=2.3,A(x,p,m);const s=28,i=S(),b=q();m.y-=9;let u=m.x,v=m.y,f=m.behind||u<s||u>i-s||v<s*2||v>b-s;if(f){const r=i/2,g=b/2,d=u-r,k=v-g,M=Math.min((i/2-s*2.5)/Math.max(.001,Math.abs(d)),(b/2-s*2)/Math.max(.001,Math.abs(k)));u=r+d*M,v=g+k*M,pe.style.transform=`rotate(${Math.atan2(k,d)}rad)`}R.classList.toggle("edge",f),R.classList.toggle("big",!!e.intro),R.style.transform=`translate(${u.toFixed(1)}px, ${v.toFixed(1)}px)`,R.style.opacity=1;const y=`${e.hole.n}|${Math.round(e.distPin)}|${oe()}`;y!==o.flagKey&&(o.flagKey=y,ce.innerHTML=`${a("Hoyo","Hole")} ${e.hole.n}<b>${U(e.distPin)}</b>`)}else R.style.opacity=0;if(c&&!c.holding&&p){x.set(c.x,c.y+.3,c.z);const s=p.position.distanceTo(x);A(x,p,m);const i=S(),b=q(),u=Math.min(120,i*.22),v=58;let f=m.x,y=m.y;const r=m.behind||f<u||f>i-u||y<v||y>b-v;if(r){let d=f-i/2,k=y-b/2;m.behind&&Math.hypot(d,k)<1&&(d=i);const M=Math.min((i/2-u)/Math.max(.001,Math.abs(d)),(b/2-v)/Math.max(.001,Math.abs(k)));f=i/2+d*M,y=b/2+k*M,de.style.transform=`rotate(${Math.atan2(k,d)}rad)`}E.classList.toggle("edge",r),E.style.transform=`translate(${f.toFixed(1)}px, ${y.toFixed(1)}px)`,E.style.opacity=1;const g=a(`Pescapelotas · ${L.yd(s)}`,`Ball retriever · ${L.yd(s)}`);X.textContent!==g&&(X.textContent=g)}else E.style.opacity=0;const h=n&&p&&!c?e.teeMk:null;if(h||n&&p&&!c&&e.ballVis&&e.ph!=="address"&&e.ph!=="intro"){const s=h?h.p:e.ballP,i=!!(h||e.walk);A(s,p,m);const b=p.position.distanceTo(s),u=S(),v=q(),f=34;let y=m.x,r=m.y;const g=m.behind||y<f||y>u-f||r<f||r>v-f;if(g&&i){const d=u/2,k=v/2,M=y-d,ee=r-k,te=Math.min((u/2-f*2.5)/Math.max(.001,Math.abs(M)),(v/2-f*2)/Math.max(.001,Math.abs(ee)));y=d+M*te,r=k+ee*te}if((!g||i)&&b>2.2){C.style.opacity=g?.75:1,C.style.transform=`translate(${y.toFixed(1)}px, ${r.toFixed(1)}px)`;const d=h?a(`Tee ${h.n} · ${L.yd(h.d)}`,`Tee ${h.n} · ${L.yd(h.d)}`):e.walk?a(`tu pelota · ${L.yd(e.ballD)}`,`your ball · ${L.yd(e.ballD)}`):"";V.textContent!==d&&(V.textContent=d)}else C.style.opacity=0}else C.style.opacity=0;if(G.classList.toggle("on",!!e.address&&n&&!c),G.classList.toggle("idle",!!e.address&&e.charge<0),e.address&&n){const s=Math.max(0,e.charge);if(Math.abs(s-o.barK)>.002&&(o.barK=s,ue.style.width=(s*100).toFixed(1)+"%"),ge.textContent=e.club==="driver"?a("DRIVER · FUERZA","DRIVER · POWER"):a("PUTTER · FUERZA","PUTTER · POWER"),me.textContent=e.charge>=0&&e.curM!=null?U(e.curM):"",e.pinK!=null?(z.style.display="",z.style.left=(e.pinK*100).toFixed(1)+"%",z.dataset.l=a("bandera","flag")):z.style.display="none",e.pinR){const b=Math.max(0,e.pinR[0]),u=Math.min(1,e.pinR[1]);D.style.display="block",D.style.left=(b*100).toFixed(1)+"%",D.style.width=(Math.max(.02,u-b)*100).toFixed(1)+"%",j.style.display="block",j.style.left=((b+u)/2*100).toFixed(1)+"%",j.textContent=a("~ bandera","~ flag")}else D.style.display="none",j.style.display="none";e.lastK!=null?(W.style.display="",W.style.left=(e.lastK*100).toFixed(1)+"%"):W.style.display="none";const i=e.club==="driver"?e.lie==="bunker"?a("Desde el bunker: sale corta","From the bunker: comes up short"):e.lie==="rough"||e.lie==="deepRough"?a("Desde el rough: sale más corta","From the rough: comes up shorter"):"":e.slow?a("Pasto sin cortar: frena (cortarlo ayuda)","Uncut grass: it slows down (mowing helps)"):"";Z.textContent!==i&&(Z.textContent=i)}if(p&&o.popList.length)for(let s=o.popList.length-1;s>=0;s--){const i=o.popList[s];if(i.t+=t,i.t>i.life&&(i.el.classList.add("out"),i.t>i.life+.55)){i.el.remove(),o.popList.splice(s,1);continue}x.copy(i.at),x.y+=Math.min(.3,i.t*.15),A(x,p,m),i.el.style.visibility=m.behind?"hidden":"visible",i.el.style.transform=`translate(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px)`}}return{walkTip:ke,teeTip:$e,teeTipOff:we,clearPops:Ce,ensure:J,update:Pe,roundStart:he,holeIntro:ve,introEnd:ye,clubNote:xe,shotTaken:Te,popWorld:Ee,restPop:Re,holedPop:He,scoreCard:Ie,toastSmall:Le,tip:Me,fade:_,pauseHide:Oe,reset:Fe,el:$,glyphs:ze}}export{Ke as createGolfUI,se as scoreName};
