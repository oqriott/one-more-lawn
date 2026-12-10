import{T as i,fmtDec as Q,onLangChange as ee}from"../../i18n.js";import{glyphs as c,padText as ae}from"../../ui/glyphs.js";import{fishKg as te,fishCm as ie,len as ne,isImperial as B}from"../../units.js";const k=s=>te(s);import{getLang as H}from"../../i18n.js";const j=()=>{const s=document.getElementById("ui");return!!(s&&s.classList.contains("gamepad"))},h=s=>j()?ae(s):s,oe=()=>Q("0.5")==="0.5",se=`
#ui .lfish { position: absolute; inset: 0; pointer-events: none; }
#ui:not([data-screen="play"]) .lfish { display: none; }
#ui .lf-strip { position: absolute; left: 50%; top: 1.1em; transform: translateX(-50%) rotate(-0.6deg); display: flex; align-items: center; gap: 0.75em;
  padding: 0.32em 1em 0.36em; background: var(--tape-bg); color: var(--type); box-shadow: 0 0.25em 0.6em rgba(0,0,0,0.35);
  font: 700 1.0em/1 var(--cond); letter-spacing: 0.12em; opacity: 0; transition: opacity 0.35s, translate 0.35s; translate: 0 -0.6em; white-space: nowrap;
  clip-path: polygon(0 3%, 4% 0, 96% 4%, 100% 0, 98% 97%, 95% 100%, 3% 96%, 0 100%); }
#ui .lf-strip.on { opacity: 1; translate: 0 0; }
#ui .lf-strip .n { font: 1.4em/0.8 var(--hand); color: var(--pen); letter-spacing: 0; }
#ui .lf-strip .dim { color: var(--type-dim); font-weight: 600; letter-spacing: 0.06em; }
#ui .lf-strip.bump .n { animation: lfBump 0.5s cubic-bezier(0.3, 1.6, 0.5, 1); display: inline-block; }
@keyframes lfBump { 0% { transform: scale(1); } 35% { transform: scale(1.35) rotate(-4deg); } 100% { transform: scale(1); } }
#ui .lf-line { position: absolute; left: calc(50% + 12em); top: 50%; transform: translateY(-50%); width: 2.2em; display: flex; flex-direction: column; align-items: center; gap: 0.35em;
  opacity: 0; transition: opacity 0.25s; }
#ui .lf-line.on { opacity: 1; }
#ui .lf-line .bar { position: relative; width: 0.85em; height: 11em; border-radius: 0.45em; background: rgba(20,20,18,0.55); box-shadow: 0 0 0 2px rgba(240,232,210,0.75), 0 0.2em 0.6em rgba(0,0,0,0.5); overflow: hidden; }
#ui .lf-line .zone { position: absolute; left: 0; right: 0; top: 0; height: 18%; background: repeating-linear-gradient(-45deg, rgba(200,50,40,0.55) 0 4px, rgba(200,50,40,0.25) 4px 8px); }
#ui .lf-line .fill { position: absolute; left: 0; right: 0; bottom: 0; height: 0%; background: #6fbf5a; transition: background 0.15s; }
#ui .lf-line .fill.mid { background: #e8c23a; } #ui .lf-line .fill.hi { background: #e0482e; }
#ui .lf-line .m { font: 1.25em/1 var(--hand); color: var(--cream); text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); white-space: nowrap; }
#ui .lf-line .slip { font: 700 0.7em/1 var(--cond); letter-spacing: 0.14em; color: #ffd56a; text-shadow: 0 1px 2px rgba(0,0,0,0.95); opacity: 0; }
#ui .lf-line .slip.on { opacity: 1; animation: lfBlink 0.18s steps(2) infinite; }
#ui .lf-line.shake .bar { animation: lfShake 0.09s linear infinite; }
@keyframes lfBlink { 50% { opacity: 0.4; } }
@keyframes lfShake { 0% { translate: 0 0; } 25% { translate: 1px -1px; } 50% { translate: -1px 1px; } 75% { translate: 1px 1px; } 100% { translate: 0 0; } }
#ui .lf-bar { position: absolute; left: calc(50% + 15.5em); top: 50%; transform: translateY(-50%) rotate(0.8deg); display: flex; align-items: stretch; gap: 0.45em;
  padding: 0.5em 0.55em; background: linear-gradient(90deg, #6b4a2c, #7d5733 40%, #6a482a); border-radius: 0.35em;
  box-shadow: inset 0 0 0 2px rgba(30,18,8,0.55), inset 0 2px 0 rgba(255,220,170,0.18), 0 0.35em 0.9em rgba(0,0,0,0.5); opacity: 0; transition: opacity 0.2s, translate 0.2s; translate: 0.6em 0; }
#ui .lf-bar.on { opacity: 1; translate: 0 0; }
#ui .lf-bar .track { position: relative; width: 3.3em; height: 19em; border-radius: 0.25em; overflow: hidden;
  background: linear-gradient(180deg, #4f8f9a 0%, #2e6672 35%, #1d4652 75%, #15323b 100%); box-shadow: inset 0 0 0 2px rgba(10,20,22,0.6), inset 0 0.4em 0.8em rgba(0,0,0,0.35); }
#ui .lf-bar .track::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(180deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 1.4em); }
#ui .lf-bar .track::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1.1em; background: linear-gradient(0deg, rgba(120,98,60,0.75), transparent); }
#ui .lf-bar .box { position: absolute; left: 0.18em; right: 0.18em; border-radius: 0.3em; background: rgba(140,214,110,0.32); box-shadow: inset 0 0 0 2px #8fe070, 0 0 0.6em rgba(140,224,110,0.35);
  transition: background 0.12s, box-shadow 0.12s; }
#ui .lf-bar .box.out { background: rgba(240,160,60,0.26); box-shadow: inset 0 0 0 2px #f0a23c, 0 0 0.4em rgba(240,160,60,0.25); }
#ui .lf-bar .box.hold { box-shadow: inset 0 0 0 2px #b6f59a, 0 0 0.9em rgba(160,240,120,0.5); }
#ui .lf-bar .box.out.hold { box-shadow: inset 0 0 0 2px #ffc070, 0 0 0.7em rgba(255,180,80,0.45); }
#ui .lf-bar .fish { position: absolute; left: 50%; width: 2.5em; height: 1.25em; margin: -0.62em 0 0 -1.25em; filter: drop-shadow(0 1px 1px rgba(0,0,0,0.6)); }
#ui .lf-bar .fish svg { width: 100%; height: 100%; display: block; }
#ui .lf-bar .fish.dart { animation: lfWig 0.08s linear infinite; }
@keyframes lfWig { 0% { rotate: -9deg; } 50% { rotate: 9deg; } 100% { rotate: -9deg; } }
#ui .lf-bar .meter { position: relative; width: 0.85em; border-radius: 0.38em; background: rgba(20,14,8,0.6); box-shadow: inset 0 0 0 2px rgba(240,232,210,0.55); overflow: hidden; }
#ui .lf-bar .mfill { position: absolute; left: 0; right: 0; bottom: 0; height: 30%; background: linear-gradient(0deg, #d9a93a, #e9d25a 60%, #9be06a); }
#ui .lf-bar .meter.low .mfill { background: linear-gradient(0deg, #c0442e, #e08a3a); animation: lfBlink 0.3s steps(2) infinite; }
#ui .lf-pop { position: absolute; left: 50%; top: 37vh; transform: translateX(-50%); text-align: center; opacity: 0; transition: opacity 0.25s, translate 0.25s; translate: 0 0.5em; }
#ui .lf-pop.on { opacity: 1; translate: 0 0; }
#ui .lf-pop .a { display: inline-block; padding: 0.25em 0.9em 0.32em; background: var(--paper-bg); color: var(--pen); font: 1.9em/1 var(--hand); box-shadow: 0 0.3em 0.8em rgba(0,0,0,0.45); transform: rotate(-1.6deg); }
#ui .lf-pop .b { margin-top: 0.35em; font: 600 0.95em/1.2 var(--cond); letter-spacing: 0.08em; color: var(--cream); text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); }
#ui .lf-pop.miss .a { background: none; box-shadow: none; color: var(--cream); text-shadow: 0 1px 3px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.7); }
#ui .lf-pop.big .a { font-size: 2.6em; }
#ui .lf-card { position: absolute; left: 50%; bottom: 15vh; transform: translateX(-50%) rotate(1deg); min-width: 17em; max-width: 26em; padding: 0.55em 1.2em 0.65em;
  background: var(--paper-bg); color: var(--type); box-shadow: 0 0.4em 1em rgba(0,0,0,0.45); text-align: center; opacity: 0; transition: opacity 0.3s, translate 0.3s; translate: 0 0.8em; }
#ui .lf-card.on { opacity: 1; translate: 0 0; }
#ui .lf-card .h { font: 700 0.72em/1 var(--cond); letter-spacing: 0.2em; color: var(--type-dim); }
#ui .lf-card .nm { font: 2.0em/1.05 var(--hand); color: var(--pen); margin: 0.1em 0 0.05em; }
#ui .lf-card .kg { font: 700 1.25em/1.1 var(--cond); letter-spacing: 0.06em; }
#ui .lf-card .ln { font: 1.05em/1.25 var(--hand); color: var(--type-dim); margin-top: 0.15em; }
#ui .lf-card .rec { display: inline-block; margin: 0.25em 0 0.1em; padding: 0.1em 0.6em; border: 2px solid #c23b2e; color: #c23b2e; font: 700 0.9em/1.2 var(--cond); letter-spacing: 0.16em; transform: rotate(-3deg); }
#ui .lf-card .k { display: flex; justify-content: center; gap: 1.1em; margin-top: 0.45em; font: 600 0.85em/1.2 var(--cond); letter-spacing: 0.05em; }
#ui .lf-card .k span { display: inline-flex; align-items: center; gap: 0.35em; }
#ui .lf-tip { position: absolute; left: 1.4em; top: 7.5em; transform: rotate(-0.8deg); max-width: 24em; padding: 0.55em 1em 0.65em;
  background: var(--paper-bg); color: var(--type); box-shadow: 0 0.35em 0.8em rgba(0,0,0,0.4); font: 0.98em/1.32 var(--hand);
  opacity: 0; transition: opacity 0.4s, translate 0.4s; translate: 0 0.5em; }
#ui .lf-tip.on { opacity: 1; translate: 0 0; }
#ui .lf-tip b { color: var(--pen); }
#ui .lf-tip .h { font: 700 0.75em/1 var(--cond); letter-spacing: 0.18em; color: var(--type-dim); margin-bottom: 0.35em; }
#ui .lf-tip .r { display: flex; align-items: center; gap: 0.5em; margin-top: 0.15em; }
#ui .lf-tip .r .glyphs, #ui .lf-tip .r kbd, #ui .lf-tip .r svg { flex: none; }
`;function ce(){if(!document.getElementById("lfishCss")){const a=document.createElement("style");a.id="lfishCss",a.textContent=se,document.head.appendChild(a)}const s=document.createElement("div");s.className="lfish",s.innerHTML=`<div class="lf-strip"><span class="t"></span><span class="dim d1"></span><span class="n"></span><span class="dim d2"></span><span class="rb"></span></div>
    <div class="lf-line"><div class="slip"></div><div class="bar"><div class="zone"></div><div class="fill"></div></div><div class="m"></div></div>
    <div class="lf-bar"><div class="track"><div class="box"></div><div class="fish"></div></div><div class="meter"><div class="mfill"></div></div></div>
    <div class="lf-pop"><div class="a"></div><div class="b"></div></div><div class="lf-card"></div><div class="lf-tip"></div>`;const n=a=>s.querySelector(a),f=n(".lf-strip"),A=n(".lf-strip .t"),F=n(".lf-strip .d1"),K=n(".lf-strip .n"),N=n(".lf-strip .d2"),D=n(".lf-strip .rb"),y=n(".lf-line"),w=n(".lf-line .fill"),P=n(".lf-line .m"),L=n(".lf-line .slip"),G=n(".lf-bar"),b=n(".lf-bar .box"),v=n(".lf-bar .fish"),z=n(".lf-bar .meter"),W=n(".lf-bar .mfill"),U='<svg viewBox="0 0 40 20"><path d="M3 10 C7 3.5 17 2.6 25 6.2 L31 2.8 C32 6.5 32 13.5 31 17.2 L25 13.8 C17 17.4 7 16.5 3 10 Z" fill="#e9dfb8" stroke="#2b2a1e" stroke-width="1.4"/><path d="M13 5.4 C16 3 20 3 22 5.6" fill="none" stroke="#2b2a1e" stroke-width="1.2"/><circle cx="8.2" cy="8.8" r="1.4" fill="#1d1b14"/><path d="M14 9 L22 10.4" stroke="#8a8462" stroke-width="1"/></svg>',Y='<svg viewBox="0 0 40 20"><path d="M12 2 L22 2 L22 11 L33 13 C35 13.5 35 18 33 18 L10 18 C9 14 11 9 12 2 Z" fill="#c9bf9e" stroke="#2b2a1e" stroke-width="1.4"/></svg>';let T="";const m=n(".lf-pop"),C=n(".lf-pop .a"),E=n(".lf-pop .b"),g=n(".lf-card"),u=n(".lf-tip"),e={on:!1,n:-1,kgk:"",bk:"",popT:0,tipT:0,pa:null,pb:null,card:null,lineOn:!1,fillK:-1,mK:""};function q(){s.isConnected||(document.getElementById("ui")||document.body).appendChild(s)}function $(){A.textContent=i("PESCA","FISHING"),F.textContent=i("balde","bucket"),L.textContent=i("FRENO","DRAG"),e.kgk="",e.bk=""}$();function V(a,t,p="",r=2.2){e.pa=a,e.pb=t,C.textContent=i(a[0],a[1]),E.textContent=t?h(i(t[0],t[1])):"",m.className="lf-pop on "+p,e.popT=r}function S(){const a=e.card;if(!a)return"";const t=oe(),p=(a.keys||[]).map(r=>`<span>${c(r.keys)}${i(r.es,r.en)}</span>`).join("");return`<div class="h">${i(a.junk?"SALIÓ":"PESCADO",a.junk?"YOU GOT":"CAUGHT")}</div><div class="nm">${i(a.name[0],a.name[1])}</div>`+(a.junk?"":`<div class="kg">${k(a.kg)} · ${ie(a.cm)}</div>`)+(a.record?`<div class="rec">${i("¡RÉCORD!","PERSONAL BEST!")}</div>`:a.first?`<div class="rec">${i("PRIMERA VEZ","FIRST ONE")}</div>`:"")+(a.line?`<div class="ln">${i(a.line[0],a.line[1])}</div>`:"")+`<div class="k">${h(p)}</div>`}function X(a){e.card=a,g.innerHTML=S(),g.classList.add("on")}function M(){e.card=null,g.classList.remove("on")}function I(){const a=j()?["pad:RT"]:["mouse:L"];u.innerHTML=h(`<div class="h">${i("LA CAÑA DE PESCAR","THE FISHING ROD")}</div>
      <div class="r">${c(a)}<span>${i("<b>Lanzar:</b> mantén el clic, lleva el mouse <b>para atrás</b> (la caña va por arriba del hombro) y tíralo <b>para adelante</b> rápido. Más rápido, más lejos.","<b>Cast:</b> hold the click, pull the mouse <b>back</b> (the rod goes over your shoulder) and flick it <b>forward</b> fast. Faster goes farther.")}</span></div>
      <div class="r">${c(a)}<span>${i("Cuando la boya <b>se hunde</b>, clic para <b>clavar</b>. Si sólo tiembla, todavía no.","When the bobber <b>goes under</b>, click to <b>strike</b>. If it only twitches, not yet.")}</span></div>
      <div class="r">${c(a)}<span>${i("<b>La pelea:</b> mantén el clic y el recuadro <b>sube</b>; suéltalo y <b>baja</b>. Con el pez adentro se llena la barra de al lado: llena, lo sacas.","<b>The fight:</b> hold the click and the box <b>rises</b>; let go and it <b>drops</b>. Keep the fish inside to fill the meter beside it: full means you land it.")}</span></div>
      <div class="r">${c(["mouse:W"])}<span>${i("<b>Recoge con la rueda</b> (hacia ti) para traer la boya.","<b>Reel in with the scroll wheel</b> (toward you) to bring the bobber back.")}</span></div>
      <div class="r"><span>${i("Se pesca <b>desde cualquier lado</b> donde la boya caiga en agua. Los <b>manchones</b> (ondas, pájaros) pican más, en lo hondo salen más grandes y en los <b>juncos</b> y los pilotes están las lobinas y las tarariras.","You can fish <b>from anywhere</b> the bobber lands in water. <b>Hot spots</b> (ripples, birds) bite more, deep water has bigger fish, and <b>reeds</b> and pilings hold the bass and wolf fish.")}</span></div>`)}function Z(){I(),u.classList.add("on"),e.tipT=12}function O(){e.tipT=Math.min(e.tipT,.01)}function _(a,t){q(),e.popT>0&&(e.popT-=a,e.popT<=0&&m.classList.remove("on")),e.tipT>0&&!t.holding&&O(),e.tipT>0&&(e.tipT-=a,e.tipT<=0&&u.classList.remove("on"));const p=!!t.holding;if(p!==e.on&&(e.on=p,f.classList.toggle("on",p)),t.n!==e.n){const l=e.n>=0&&t.n>e.n;e.n=t.n,K.textContent=t.n,l&&(f.classList.remove("bump"),f.offsetWidth,f.classList.add("bump"))}const r=(t.kg||0).toFixed(2)+H()+B();r!==e.kgk&&(e.kgk=r,N.textContent=t.n?"· "+k(t.kg||0):"");const R=t.best?t.best.name[0]+t.best.kg+H()+B():"-";R!==e.bk&&(e.bk=R,D.textContent=t.best?`· ${i("récord","best")}: ${i(t.best.name[0],t.best.name[1])} ${k(t.best.kg)}`:"");const o=t.bar;if(!!o!==e.barOn&&(e.barOn=!!o,G.classList.toggle("on",!!o)),o){const l=o.junk?"j":"f";l!==T&&(T=l,v.innerHTML=o.junk?Y:U),b.style.top=((1-o.box-o.h/2)*100).toFixed(2)+"%",b.style.height=(o.h*100).toFixed(2)+"%",v.style.top=((1-o.fish)*100).toFixed(2)+"%",b.classList.toggle("out",!o.inside),b.classList.toggle("hold",!!o.hold),v.classList.toggle("dart",!!o.dart),W.style.height=(o.prog*100).toFixed(1)+"%",z.classList.toggle("low",o.prog<.18)}const d=t.fight;if(!!d!==e.lineOn&&(e.lineOn=!!d,y.classList.toggle("on",!!d)),d){const l=Math.round(Math.min(1,d.tension)*100);l!==e.fillK&&(e.fillK=l,w.style.height=l+"%",w.className="fill"+(l>82?" hi":l>60?" mid":"")),y.classList.toggle("shake",d.tension>.85),L.classList.toggle("on",!!d.slip);const x=ne(d.line);x!==e.mK&&(e.mK=x,P.textContent=x)}}function J(){e.popT=0,e.tipT=0,m.classList.remove("on"),u.classList.remove("on"),M(),e.n=-1}return ee(()=>{$(),e.mK="",e.tipT>0&&I(),e.card&&(g.innerHTML=S()),e.popT>0&&e.pa&&(C.textContent=i(e.pa[0],e.pa[1]),E.textContent=e.pb?h(i(e.pb[0],e.pb[1])):"")}),{update:_,pop:V,hidePop:()=>{e.popT=0,m.classList.remove("on")},card:X,hideCard:M,tip:Z,hideTip:O,reset:J,el:s}}export{ce as createLakeFishUI};
