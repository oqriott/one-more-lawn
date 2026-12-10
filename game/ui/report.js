import{DEMO as c,PLAYTEST as d,VERSION as p}from"../build.js";import{native as m}from"../native.js";import{T as o,getLang as $}from"../i18n.js";const s="superdou304@gmail.com",f="https://forms.gle/C8ffgvqYrpcsrpxm7",e=/^\d/.test(p)?"v"+p:p,g=()=>o(`DEMO · ${e}`,`DEMO · ${e}`),h=()=>o(`PLAYTEST · ${e}`,`PLAYTEST · ${e}`),y=()=>o(`Playtest (${e}): puede haber errores.`,`Playtest (${e}): there may be bugs.`);function k(){return c?`<span class="demo-wip" aria-hidden="true"><span data-t="DEMO · ${e}|DEMO · ${e}">${g()}</span></span>`:d?`<span class="demo-wip pt-wip" aria-hidden="true"><span data-t="PLAYTEST · ${e}|PLAYTEST · ${e}">${h()}</span></span>`:""}function O(){return c?"":d?`<p class="p-wip" data-t="Playtest (${e}): puede haber errores.|Playtest (${e}): there may be bugs.">${y()}</p>`:""}const E='<svg class="bn-ico" viewBox="0 0 24 18" aria-hidden="true"><path d="M2.2 2.4h19.4v13.4H2.2z M2.6 2.9l9.3 7.4 9.3-7.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>';function P(n,a=""){return`<button class="bug-note ${a}" id="${n}" data-nav data-bug>${E}<span class="bn-q" data-t="¿Encontraste un error? Escríbenos a|Found a bug? Email us at"></span><span class="bn-mail">${s}</span><span class="bn-form" data-t="Clic para abrir el formulario|Click to open the form"></span></button>`}function w(n){return n&&(n.name&&o(n.name.es,n.name.en)||n.id)||"?"}function T(n){const a=c?"demo":o("juego completo","full game"),t=m.isNative?o("escritorio","desktop"):o("navegador","browser"),r=w(n),i=o(`One More Lawn - error (${e} ${a} · ${r})`,`One More Lawn - bug (${e} ${a} · ${r})`),u=o(`¿Qué pasó?


¿Qué estabas haciendo justo antes?


(Si puedes, adjunta una captura de pantalla.)

---
Nivel: ${r}
Versión: ${e} · ${a} · ${t}
Idioma: ${$()}
`,`What happened?


What were you doing right before?


(If you can, attach a screenshot.)

---
Level: ${r}
Version: ${e} · ${a} · ${t}
Language: ${$()}
`),l=b=>encodeURIComponent(b.replace(/\n/g,`\r
`));return`mailto:${s}?subject=${l(i)}&body=${l(u)}`}async function L(n){try{if(navigator.clipboard&&window.isSecureContext)return await navigator.clipboard.writeText(n),!0}catch{}const a=document.activeElement;try{const t=document.createElement("textarea");t.value=n,t.setAttribute("readonly",""),t.style.cssText="position:fixed;left:-9999px;top:0;opacity:0;",document.body.appendChild(t),t.select();const r=document.execCommand("copy");return t.remove(),!!r}catch{return!1}finally{try{a&&a.focus&&a.focus({preventScroll:!0})}catch{}}}async function C(n,a,t,r){n({type:"ui:click"});const i=await L(s);a(i?["Abriendo el formulario (mail copiado)","Opening the form (email copied)"]:[`Escríbenos a ${s}`,`Email us at ${s}`],i?3:5);try{window.open(f,"_blank","noopener")}catch{m.openMail(T(t))}n({type:"bug:report",where:r})}export{f as BUG_FORM,s as BUG_MAIL,C as bugClick,P as bugHTML,T as mailtoURL,k as wipHTML,O as wipLineHTML};
