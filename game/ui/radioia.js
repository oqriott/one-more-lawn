import{T as t,onLangChange as g}from"../i18n.js";import"./musicshare.js";const r="cp_radio_ia";function S(){try{return localStorage.getItem(r)==="1"}catch{return!1}}function y(a=!0){try{a?localStorage.setItem(r,"1"):localStorage.removeItem(r)}catch{}}const I=()=>t("Sobre la radio del juego: sus canciones están hechas con IA. Son canciones de chiste, solo para darle humor al juego. Puedes apagarla cuando quieras o escuchar aquí tu propia música.","About the in-game radio: its songs were made with AI. They’re silly joke songs, just there for a laugh. You can switch it off anytime, or play your own music from here."),f=`
.ri { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; opacity: 0; visibility: hidden; pointer-events: none; }
.ri.show { opacity: 1; visibility: visible; pointer-events: auto; animation: fadeIn 0.35s ease both; }
.ri-inner { position: relative; display: flex; flex-direction: column; align-items: center; gap: 1.5em; max-height: calc(100vh - 2em); }
#ui.ri-open .scr-pause, #ui.ri-open .results { opacity: 0 !important; visibility: hidden !important; }
#ui.ri-open .catcher { display: none; }
#ui[data-screen="timelapse"] .ri { opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; }
.ri .note.ri-note { width: 25em; max-width: calc(100vw - 3em); overflow-wrap: anywhere; transform: rotate(-1.3deg); filter: drop-shadow(0 0.6em 1.1em rgba(0, 0, 0, 0.5)); }
/* cada renglón sobre una raya del cuaderno: el título más grande con el mismo alto de renglón, y entre párrafos un renglón vacío */
.ri .ri-head { display: inline-block; vertical-align: top; padding-right: 0.25em; font-size: 1.12em; line-height: calc(var(--lh) / 1.12); background: var(--pen-line) no-repeat 0 92% / 100% 0.42em; }
.ri .ri-p { margin: 0; }
.ri .ri-p + .ri-p { margin-top: var(--lh); }
.ri .ri-thx { padding-left: 3.2em; }
.ri.show .ri-note { animation: riIn 0.6s cubic-bezier(0.2, 0.9, 0.3, 1.15) both; }
.ri.show .card-btns { animation: tIn 0.5s 0.5s ease-out both; }
@keyframes riIn { from { opacity: 0; transform: translateY(-1.2em) rotate(4deg); } to { opacity: 1; transform: rotate(-1.3deg); } }
`;function k({host:a=document.getElementById("ui"),emit:n=()=>{},relabel:u=()=>{},onOk:p=()=>{},onSongs:m=()=>{}}={}){const s=document.createElement("style");s.textContent=f,document.head.appendChild(s);const e=document.createElement("div");e.className="ri",e.id="radioIa",e.setAttribute("aria-hidden","true"),a.appendChild(e);let i=!1;function c(){e.innerHTML=`<div class="res-shade"></div>
      <div class="ri-inner">
        <div class="note ri-note" role="dialog" aria-modal="true"><i class="note-tape"></i>
          <div class="ri-head">${t("Sobre la música de la radio","About the radio music")}</div>
          <p class="ri-p">${t("Las canciones de la radio del tractor están generadas con IA. Son canciones de chiste, hechas solo para darle un poco de humor y gracia al juego.","The songs on the mower’s radio were made with AI. They’re silly joke songs, there just to add a bit of humor and fun to the game.")}</p>
          <p class="ri-p">${t("Puedes apagar la radio cuando quieras o poner tu propia música en “Mis canciones”: suena como un casete y el archivo no sale de tu computadora.","You can switch the radio off anytime or play your own music in “My songs”: it plays like a tape and the file never leaves your computer.")}</p>
          <p class="ri-p ri-thx">${t("¡Muchas gracias, y que disfrutes el juego!","Thanks so much, and enjoy the game!")}</p>
        </div>
        <div class="card-btns">
          <button class="btn" id="riOk" data-nav><span class="btn-g" data-g="key:Enter"></span><span>${t("Entendido","Got it")}</span></button>
          <button class="btn ghost" id="riSongs" data-nav><span>${t("Mis canciones","My songs")}</span></button>
        </div>
      </div>`,u(e),e.querySelector("#riOk").addEventListener("click",d),e.querySelector("#riSongs").addEventListener("click",()=>{n({type:"ui:click"}),m()})}function d(){i&&(n({type:"ui:click"}),l(),p())}function h(){y(),c(),i=!0,a.classList.add("ri-open"),e.setAttribute("aria-hidden","false"),e.classList.remove("show"),e.offsetWidth,e.classList.add("show"),n({type:"ui:hover"})}function l(){i&&(i=!1,a.classList.remove("ri-open"),e.classList.remove("show"),e.setAttribute("aria-hidden","true"),document.activeElement&&e.contains(document.activeElement)&&document.activeElement.blur())}return g(()=>{if(i){const o=document.activeElement&&document.activeElement.id;c(),o&&e.querySelector("#"+o)&&e.querySelector("#"+o).focus({preventScroll:!0})}}),{show:h,hide:l,ok:d,el:e,get isOpen(){return i}}}export{r as RI_KEY,k as createRadioIa,y as markRadioIaSeen,I as radioIaLine,S as radioIaSeen};
