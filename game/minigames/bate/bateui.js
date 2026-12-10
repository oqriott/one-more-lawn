import{T as c}from"../../i18n.js";import{len as f}from"../../units.js";const m=o=>f(o||0,1),v=`
#ui .bate { position: absolute; inset: 0; pointer-events: none; }
#ui:not([data-screen="play"]) .bate { display: none; }
#ui .bate-hr { position: absolute; left: 50%; top: 13vh; transform: translateX(-50%) rotate(-1.8deg); padding: 0.45em 1.6em 0.55em; min-width: 14em;
  background: var(--tape-bg); color: var(--type); box-shadow: 0 0.3em 0.7em rgba(0,0,0,0.4); text-align: center;
  clip-path: polygon(0 5%, 2% 0, 49% 3%, 98% 0, 100% 6%, 99% 95%, 97% 100%, 52% 97%, 3% 100%, 0 94%);
  opacity: 0; visibility: hidden; translate: 0 -0.8em; transition: opacity 0.25s, translate 0.25s, visibility 0.25s; }
#ui .bate-hr.on { opacity: 1; visibility: visible; translate: 0 0; }
#ui .bate-hr.out { opacity: 0; transition: opacity 0.8s; }
#ui .bate-hr .hr-t { display: block; font: 700 2.3em/1 var(--cond); letter-spacing: 0.16em; }
#ui .bate-hr.on .hr-t { animation: bateType 0.5s steps(9, end) both; }
#ui .bate-hr .hr-m { display: block; min-height: 1.1em; margin-top: 0.12em; font: 2.1em/1 var(--hand); color: var(--pen); }
#ui .bate-hr .hr-m.on { animation: bateInk 0.4s ease-out both; }
#ui .bate-hr .hr-b { display: block; margin-top: 0.15em; font: 1.05em/1 var(--hand); color: rgba(43,40,35,0.7); opacity: 0; transition: opacity 0.3s 0.2s; }
#ui .bate-hr .hr-b.on { opacity: 1; }
#ui .bate-hr .rc-stamp { right: 0.45em; bottom: 0.3em; font-size: 1.05em; opacity: 0; }
#ui .bate-hr .rc-stamp.on { animation: stamp 0.45s 0.15s cubic-bezier(0.3, 1.4, 0.5, 1) both; }
#ui .bate-m { position: absolute; left: 50%; top: calc(50% + 3.2em); transform: translateX(-50%) rotate(-2deg); font: 1.7em/1 var(--hand); color: var(--cream);
  text-shadow: 0 1px 2px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.7); opacity: 0; transition: opacity 0.5s; white-space: nowrap; }
#ui .bate-m.on { opacity: 1; transition: opacity 0.12s; }
#ui .bate-m b { color: #ffd9a0; font-weight: 400; }
@keyframes bateType { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes bateInk { from { opacity: 0; clip-path: inset(0 100% 0 0); } to { opacity: 1; clip-path: inset(0 0 0 0); } }
`;function C(){if(!document.getElementById("bateCss")){const e=document.createElement("style");e.id="bateCss",e.textContent=v,document.head.appendChild(e)}const o=document.createElement("div");o.className="bate",o.innerHTML='<div class="bate-hr"><span class="hr-t"></span><span class="hr-m"></span><span class="hr-b"></span><span class="rc-stamp"></span></div><div class="bate-m"></div>',(document.getElementById("ui")||document.body).appendChild(o);const t=o.querySelector(".bate-hr"),u=t.querySelector(".hr-t"),i=t.querySelector(".hr-m"),s=t.querySelector(".hr-b"),l=t.querySelector(".rc-stamp"),p=o.querySelector(".bate-m");let n=0,d=0,r=0;function b(e=null){clearTimeout(n),clearTimeout(r),u.textContent=c("¡HOME RUN!","HOME RUN!"),i.textContent="",i.classList.remove("on"),s.classList.remove("on"),l.classList.remove("on"),l.textContent="",t.classList.remove("out","on"),t.offsetWidth,t.classList.add("on"),e&&(s.textContent=e,s.classList.add("on")),n=setTimeout(()=>{t.classList.add("out"),r=setTimeout(()=>t.classList.remove("on","out"),800)},6e3)}function h(e,a={}){if(a.homer){i.textContent=m(e),i.classList.remove("on"),i.offsetWidth,i.classList.add("on"),a.who?(s.textContent=a.who,s.classList.add("on"),t.classList.contains("on")||(u.textContent=c("¡HOME RUN!","HOME RUN!"),t.classList.remove("out"),t.classList.add("on"))):a.record?(l.textContent=c("¡RÉCORD!","RECORD!"),l.classList.add("on")):a.best&&(s.textContent=c(`Tu mejor: ${m(a.best)}`,`Your best: ${m(a.best)}`),s.classList.add("on")),clearTimeout(n),clearTimeout(r),n=setTimeout(()=>{t.classList.add("out"),r=setTimeout(()=>t.classList.remove("on","out"),800)},4500);return}clearTimeout(d),p.innerHTML=a.record?`${m(e)} · <b>${c("¡RÉCORD!","RECORD!")}</b>`:m(e),p.classList.add("on"),d=setTimeout(()=>p.classList.remove("on"),a.record?2600:1600)}function y(){clearTimeout(n),clearTimeout(d),clearTimeout(r),t.classList.remove("on","out"),p.classList.remove("on")}return{homer:b,meters:h,reset:y,el:o}}export{C as createBateUI};
