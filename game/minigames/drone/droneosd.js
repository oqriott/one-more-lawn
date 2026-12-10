import{T as i}from"../../i18n.js";import{lenFix as R,len as F,mps as B,isImperial as O}from"../../units.js";import{glyph as f,padName as q}from"../../ui/glyphs.js";const z=`
.dr-osd{position:fixed;inset:0;pointer-events:none;display:none;font:600 15px/1.25 ui-monospace,Consolas,"Courier New",monospace;color:#f4f6f0;
  text-shadow:0 0 3px rgba(0,0,0,.9),0 1px 1px rgba(0,0,0,.8);letter-spacing:.02em}
.dr-osd.on{display:block}
.dr-osd .dr-st{position:absolute;inset:0;width:100%;height:100%;opacity:0;image-rendering:pixelated;mix-blend-mode:screen}
.dr-osd .dr-vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 62%,rgba(0,0,0,.42) 100%)}
.dr-osd .dr-c{position:absolute;width:38px;height:38px;border:2px solid rgba(255,255,255,.75)}
.dr-osd .c1{left:4%;top:6%;border-right:0;border-bottom:0}.dr-osd .c2{right:4%;top:6%;border-left:0;border-bottom:0}
.dr-osd .c3{left:4%;bottom:7%;border-right:0;border-top:0}.dr-osd .c4{right:4%;bottom:7%;border-left:0;border-top:0}
.dr-osd .dr-tl{position:absolute;left:6%;top:9%}
.dr-osd .dr-tr{position:absolute;right:6%;top:9%;text-align:right}
.dr-osd .dr-bl{position:absolute;left:6%;bottom:10%}
.dr-osd .dr-br{position:absolute;right:6%;bottom:10%;text-align:right}
.dr-osd .rec{color:#ff3b30}.dr-osd .rec.off{visibility:hidden}
.dr-osd .bat{display:inline-block;width:46px;height:14px;border:2px solid #f4f6f0;vertical-align:-2px;margin-left:6px;position:relative;box-shadow:0 0 3px rgba(0,0,0,.8)}
.dr-osd .bat i{position:absolute;left:1px;top:1px;bottom:1px;background:#f4f6f0}
.dr-osd .bat.low i{background:#ff453a}
.dr-osd .dr-ret{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px}
.dr-osd .dr-ret:before,.dr-osd .dr-ret:after{content:"";position:absolute;background:rgba(255,255,255,.85);box-shadow:0 0 2px rgba(0,0,0,.8)}
.dr-osd .dr-ret:before{left:31px;top:12px;width:2px;height:40px}.dr-osd .dr-ret:after{top:31px;left:12px;height:2px;width:40px}
.dr-osd .dr-ret i{position:absolute;left:22px;top:22px;width:16px;height:16px;border:2px solid rgba(255,255,255,.85);border-radius:50%}
.dr-osd .dr-msg{position:absolute;left:0;right:0;top:30%;text-align:center;font-size:24px;color:#ffd60a}
.dr-osd .dr-msg.warn{color:#ff453a}
.dr-osd .dr-help{position:absolute;left:0;right:0;bottom:3%;text-align:center;font-size:13px;opacity:.85}
.dr-osd .sig i{display:inline-block;width:5px;margin-left:2px;background:#f4f6f0;vertical-align:bottom}
.dr-osd .sig i.off{opacity:.25}
body.drone-view #hud,body.drone-view #dot,body.drone-view .prompt{visibility:hidden!important}
`;function P(){const u=document.createElement("style");u.textContent=z,document.head.appendChild(u);const l=document.createElement("div");l.className="dr-osd",l.innerHTML=`<canvas class="dr-st" width="192" height="108"></canvas><div class="dr-vig"></div>
    <div class="dr-c c1"></div><div class="dr-c c2"></div><div class="dr-c c3"></div><div class="dr-c c4"></div>
    <div class="dr-tl"></div><div class="dr-tr"></div><div class="dr-bl"></div><div class="dr-br"></div>
    <div class="dr-ret"><i></i></div><div class="dr-msg"></div><div class="dr-help"></div>`;const h=document.getElementById("ui");h&&h.parentNode?h.parentNode.insertBefore(l,h):document.body.appendChild(l);const d=t=>l.querySelector(t),g=d(".dr-st"),v=g.getContext("2d"),M=v.createImageData(192,108),T=d(".dr-tl"),k=d(".dr-tr"),A=d(".dr-bl"),E=d(".dr-br"),y=d(".dr-msg"),w=d(".dr-help");let s=!1,S=0,b=0,x="",$=!1;function L(){if(!$){w.textContent=i("W A S D mover · Mouse girar e inclinar la cámara · Espacio subir · Shift bajar · Clic o E volver a tus ojos","W A S D move · Mouse turn and tilt the camera · Space up · Shift down · Click or E back to your eyes");return}const t={ls:f("pad:LS"),rs:f("pad:RS"),rt:f("pad:RT"),lt:f("pad:LT"),e:f("pad:BACK")};w.innerHTML=i("{ls} mover · {rs} girar e inclinar la cámara · {rt} subir · {lt} bajar · {e} volver a tus ojos","{ls} move · {rs} turn and tilt the camera · {rt} up · {lt} down · {e} back to your eyes").replace(/\{(ls|rs|rt|lt|e)\}/g,(r,a)=>t[a])}function D(t){s=!!t,l.classList.toggle("on",s),document.body.classList.toggle("drone-view",s),s&&L()}function H(t){$=!!t,x="",s&&L()}function I(){b=.35}function j(t){const r=M.data;for(let o=0;o<r.length;o+=4){const n=Math.random()*255;r[o]=r[o+1]=r[o+2]=n,r[o+3]=255}const a=2+Math.floor(t*6);for(let o=0;o<a;o++){const n=Math.floor(Math.random()*108),m=1+Math.floor(Math.random()*3);for(let e=n;e<Math.min(108,n+m);e++)for(let p=0;p<192;p++){const c=(e*192+p)*4;r[c]=r[c+1]=r[c+2]=235}}v.putImageData(M,0,0)}function N(t,r=1/60){if(!s)return;b=Math.max(0,b-r);const a=Math.max(S,b>0?b/.35:0);a>.01?(j(a),g.style.opacity=Math.min(1,a).toFixed(3)):g.style.opacity!=="0"&&(g.style.opacity="0");const o=Math.floor((t.rec||0)*1.6)%2===0,n=Math.floor((t.rec||0)/60),m=Math.floor((t.rec||0)%60),e=Math.round(Math.max(0,Math.min(1,t.batt))*100),p=Math.round(Math.max(0,Math.min(1,t.sig))*4),c=[t.alt.toFixed(1),Math.round(t.dist),t.speed.toFixed(1),e,p,Math.round(-t.tilt*57.3),o,n,m,t.msg?t.msg[0]:"",t.warn,O()].join("|");c!==x&&(x=c,T.innerHTML=`${i("ALT","ALT")} ${R(t.alt,1)}<br>${i("DIST","DIST")} ${F(t.dist)}<br>${i("VEL","SPD")} ${B(t.speed)}`,k.innerHTML=`<span class="rec ${o?"":"off"}">●</span> REC ${String(n).padStart(2,"0")}:${String(m).padStart(2,"0")}<br>${e} %<span class="bat ${e<=20?"low":""}"><i style="width:${Math.max(0,e*.4)}px"></i></span>`,A.innerHTML=`${i("SEÑAL","SIGNAL")} <span class="sig">${[1,2,3,4].map(C=>`<i class="${C<=p?"":"off"}" style="height:${4+C*3}px"></i>`).join("")}</span>`,E.innerHTML=`${i("CÁMARA","CAMERA")} ${Math.round(-t.tilt*57.3)}°`,y.textContent=t.msg?i(t.msg[0],t.msg[1]).replace("{rt}",q("RT")):"",y.classList.toggle("warn",!!t.warn))}return{show:D,update:N,flash:I,pad:H,static(t){S=Math.max(0,Math.min(1,t))},get on(){return s}}}export{P as createDroneOsd};
