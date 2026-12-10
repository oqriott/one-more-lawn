const e=`
body.editor #ui { pointer-events: none; }
body.editor #c { cursor: crosshair; }
body.editor.pan #c { cursor: grab; } body.editor.panning #c { cursor: grabbing; }
.ed-top { position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; gap: 0.7em; padding: 0.7em 1.2em 0.9em; pointer-events: auto;
  background: linear-gradient(180deg, rgba(14, 12, 9, 0.78), rgba(14, 12, 9, 0.5) 70%, rgba(14, 12, 9, 0)); }
.ed-title { display: flex; flex-direction: column; min-width: 0; margin-right: auto; padding-left: 0.2em; }
.ed-kick { font: 700 0.7em var(--cond); letter-spacing: 0.26em; text-transform: uppercase; color: var(--amber); }
.ed-name { font: 700 1.55em/1.05 var(--cond); font-stretch: condensed; letter-spacing: 0.02em; color: var(--cream); text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 28em; }
.ed-saved { font: 1.02em var(--hand); color: var(--cream-dim); margin-right: 0.6em; white-space: nowrap; }
.ed-saved.dirty { color: #f2c46c; }
.ed-top .btn.small { font-size: 0.82em; }
.ed-top .btn.ghost.on { color: var(--amber); }
.ed-top .btn[disabled] { opacity: 0.38; pointer-events: none; }
.ed-sheet { position: absolute; pointer-events: auto; overflow-x: hidden; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(36, 31, 25, 0.3) transparent; }
.ed-sheet.paper { padding: 0.8em 1.05em 1em; }
.ed-tools { left: 1.1em; top: 4.9em; width: 15.6em; max-height: calc(100vh - 8.6em); transform: rotate(-0.4deg); }
.ed-side { right: 1.1em; top: 4.9em; width: 21em; max-height: calc(100vh - 6.2em); transform: rotate(0.35deg); --stain-bg: var(--stain2) no-repeat right -3em bottom -3em / 9em 9em; }
.ed-sheet .panel-head { margin-bottom: 0.2em; }
.ed-sheet .ph-title { font-size: 1.45em; }
.ed-sheet .opt-sec { margin: 0.75em 0 0.3em; }
.ed-tl { display: grid; grid-template-columns: 1fr 1fr; gap: 0.3em; }
.ed-tool { position: relative; display: flex; align-items: center; gap: 0.45em; padding: 0.32em 0.4em 0.3em; border: 1px solid rgba(36, 31, 25, 0.22); border-radius: 0.18em; cursor: pointer;
  background: rgba(255, 255, 255, 0.22); font: 600 0.84em/1.1 var(--cond); color: var(--type); text-align: left; transition: background 0.12s, transform 0.12s; min-height: 2.5em; }
.ed-tool:hover { background: rgba(255, 255, 255, 0.5); transform: translateY(-0.05em); }
.ed-tool.on { background: rgba(236, 164, 52, 0.38); border-color: rgba(36, 31, 25, 0.6); box-shadow: inset 0 0 0 1px rgba(36, 31, 25, 0.35); }
.ed-tool.on::after { content: ''; position: absolute; inset: -0.22em; border: 2px solid var(--pen); border-radius: 46% 54% 50% 50% / 60% 45% 55% 40%; opacity: 0.75; pointer-events: none; transform: rotate(-1.5deg); }
.ed-tool.wide { grid-column: 1 / -1; }
.ed-sw { flex: none; width: 1.7em; height: 1.7em; border-radius: 0.15em; background-size: cover; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 1px rgba(0, 0, 0, 0.2); }
.ed-ic { flex: none; width: 1.7em; height: 1.7em; color: var(--pen); }
.ed-ic svg { width: 100%; height: 100%; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.ed-tool .ed-k { margin-left: auto; font: 600 0.78em var(--mono); color: var(--type-faint); }
.ed-tool .ed-tn { min-width: 0; }
.ed-tool .ed-tn.s1 { font-size: 0.9em; } .ed-tool .ed-tn.s2 { font-size: 0.78em; letter-spacing: -0.02em; }
.ed-chips { display: flex; flex-wrap: wrap; gap: 0.25em; margin: 0.35em 0 0.1em; }
.ed-chip { display: flex; align-items: center; gap: 0.3em; padding: 0.18em 0.4em 0.18em 0.2em; border: 1px solid rgba(36, 31, 25, 0.25); border-radius: 1em; background: rgba(255, 255, 255, 0.25);
  font: 600 0.74em var(--cond); color: var(--type); cursor: pointer; max-width: 100%; }
.ed-chip .ed-sw { width: 1.25em; height: 1.25em; border-radius: 50%; }
.ed-chip.on { background: rgba(236, 164, 52, 0.45); border-color: var(--pen); box-shadow: 0 0 0 1px var(--pen); }
.ed-chip span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 9.5em; }
.ed-sheet .opt-row { padding: 0.3em 0; font-size: 0.88em; gap: 0.6em; }
.ed-sheet .opt-row input[type=range] { width: 7.4em; }
.ed-tools .opt-row input[type=range] { width: 6.6em; }
.ed-sheet .opt-row output { min-width: 3.6em; font-size: 0.86em; white-space: nowrap; }
.ed-sheet .opt-row[hidden] { display: none; }
.ed-note { margin: 0.35em 0 0; font: 0.98em/1.15 var(--hand); color: var(--pen); opacity: 0.85; }
.ed-gt { position: relative; padding: 0.4em 0.45em 0.35em; margin: 0.3em 0; border: 1px solid rgba(36, 31, 25, 0.2); border-radius: 0.2em; background: rgba(255, 255, 255, 0.18); cursor: pointer; }
.ed-gt.on { background: rgba(236, 164, 52, 0.22); border-color: rgba(36, 31, 25, 0.55); }
.ed-gt-h { display: flex; align-items: center; gap: 0.4em; }
.ed-gt-h select { flex: 1; min-width: 0; }
.ed-gt .opt-row > span:first-child { white-space: nowrap; font-size: 0.95em; }
.ed-gt .opt-row input[type=range] { width: 6.6em; }
.ed-gt .opt-row { padding: 0.18em 0; }
/* (2026-11-11, EDITOR_ALTO.md) el alto del pasto: debajo del deslizador, el mínimo y el máximo de esa especie, a mano */
.ed-hrow, .ed-hrow .opt-ctl { align-items: flex-start; }
.ed-hrow > span:first-child, .ed-hrow output { line-height: 1.85; }
.ed-rng { display: inline-flex; flex-direction: column; }
.ed-rng-s { display: flex; justify-content: space-between; margin: 0.1em 0 0.12em; font: 1.12em/1 var(--hand); color: var(--pen); white-space: nowrap; pointer-events: none; }
body.edui-b .ed-rng-s { color: var(--cream); opacity: 0.8; }
.ed-gt-n { font: 700 0.8em var(--mono); color: var(--type-faint); width: 1.1em; }
.ed-gt-pct { font: 0.95em var(--hand); color: var(--pen); white-space: nowrap; }
.ed-x { flex: none; border: none; background: none; color: var(--type-faint); font: 700 1em var(--cond); cursor: pointer; padding: 0.1em 0.3em; border-radius: 0.15em; }
.ed-x:hover { color: var(--red-ink); }
.ed-x[disabled] { opacity: 0.25; pointer-events: none; }
.ed-sheet select, .ed-sheet input[type=text], .ed-sheet textarea, .ws-sheet select, .ws-sheet input[type=text] {
  font: 600 0.92em var(--cond); color: var(--type); background: rgba(255, 255, 255, 0.45); border: 1px solid rgba(36, 31, 25, 0.35); border-radius: 0.15em; padding: 0.22em 0.35em; pointer-events: auto; }
.ed-sheet input[type=text], .ed-sheet textarea { width: 100%; font: 400 0.95em var(--sans); }
.ed-sheet textarea { height: 3.6em; resize: vertical; }
.ed-sheet label.ed-lbl { display: block; margin: 0.45em 0 0.15em; font: 700 0.72em var(--cond); letter-spacing: 0.12em; text-transform: uppercase; color: var(--type-dim); }
.ed-add { margin-top: 0.35em; }
.ed-warns { position: absolute; left: 50%; bottom: 3.6em; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 0.35em; pointer-events: none; }
.ed-warn { padding: 0.35em 0.9em 0.32em; font: 700 0.9em var(--cond); letter-spacing: 0.08em; text-transform: uppercase; color: var(--stamp); background: rgba(243, 235, 215, 0.93);
  border: 0.14em solid var(--stamp); border-radius: 0.12em; transform: rotate(-1deg); box-shadow: 0 0.3em 0.8em rgba(0, 0, 0, 0.35); }
.ed-warn:nth-child(2n) { transform: rotate(0.8deg); }
.ed-help { position: absolute; left: 1.1em; bottom: 0.9em; display: flex; flex-wrap: wrap; gap: 0.25em 1.1em; max-width: calc(100vw - 23em); padding: 0.45em 0.8em; border-radius: 0.2em;
  background: rgba(14, 12, 9, 0.6); font: 500 0.82em var(--cond); color: var(--cream-dim); pointer-events: none; }
.ed-help span { display: inline-flex; align-items: center; gap: 0.3em; white-space: nowrap; }
.ed-help .g-key { font-size: 0.8em; }
.ed-help .g-ms svg { height: 1.3em; }
.ed-pos { position: absolute; left: 1.4em; bottom: 3.9em; padding: 0.35em 0.7em; border-radius: 0.2em; background: rgba(14, 12, 9, 0.55); font: 600 0.8em var(--mono); color: var(--cream-dim); pointer-events: none; white-space: nowrap; }
.ed-modal { position: fixed; inset: 0; z-index: 50; display: none; align-items: center; justify-content: center; background: rgba(10, 8, 4, 0.5); pointer-events: auto; }
.ed-modal.on { display: flex; }
.ed-dlg { width: min(30em, calc(100vw - 2em)); padding: 1em 1.4em 1.2em; transform: rotate(-0.5deg); }
.ed-dlg p { margin: 0.6em 0 0.9em; font: 400 1em/1.35 var(--sans); color: var(--type); }
.ed-dlg .ed-btns { display: flex; flex-wrap: wrap; gap: 0.5em; justify-content: flex-end; }
.ed-toasts { position: absolute; left: 50%; top: 5.2em; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 0.3em; pointer-events: none; }
.ed-toast { padding: 0.45em 1.1em; border-radius: 0.2em; background: var(--panel); border-left: 3px solid var(--amber); font: 600 1em var(--cond); letter-spacing: 0.04em; color: var(--cream); animation: edToast 3.2s ease both; }
@keyframes edToast { 0% { opacity: 0; transform: translateY(-0.4em); } 8%, 82% { opacity: 1; transform: none; } 100% { opacity: 0; } }
.ed-err { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: auto; }
/* ── decoración (2026-10-17): pestañas, grilla de fotos, fichita del elegido, largo del cerco ── */
.ed-ptabs { display: flex; flex-wrap: wrap; gap: 0.2em; margin: 0.5em 0 0.3em; }
.ed-ptab { padding: 0.18em 0.42em 0.14em; border: 1px solid rgba(36, 31, 25, 0.22); border-bottom-width: 2px; border-radius: 0.18em 0.18em 0.05em 0.05em; background: rgba(255, 255, 255, 0.16);
  font: 600 0.7em var(--cond); letter-spacing: 0.05em; text-transform: uppercase; color: var(--type-dim); cursor: pointer; }
.ed-ptab:hover { background: rgba(255, 255, 255, 0.45); }
.ed-ptab.on { background: rgba(236, 164, 52, 0.42); color: var(--type); border-color: rgba(36, 31, 25, 0.5); border-bottom-color: var(--pen); }
.ed-pgrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.28em; }
.ed-pk { position: relative; display: flex; flex-direction: column; align-items: center; gap: 0.08em; min-width: 0; padding: 0.22em 0.12em 0.2em; border: 1px solid rgba(36, 31, 25, 0.18);
  border-radius: 0.16em; background: rgba(255, 255, 255, 0.2); color: var(--type); cursor: pointer; transition: background 0.12s, transform 0.12s; }
.ed-pk:hover { background: rgba(255, 255, 255, 0.52); transform: translateY(-0.05em); }
.ed-pk.on { background: rgba(236, 164, 52, 0.36); border-color: rgba(36, 31, 25, 0.6); }
.ed-pk.on::after { content: ''; position: absolute; inset: -0.2em; border: 2px solid var(--pen); border-radius: 46% 54% 50% 50% / 58% 45% 55% 42%; opacity: 0.75; pointer-events: none; transform: rotate(1.2deg); }
.ed-pk.mix::before { content: '✓'; position: absolute; right: 0.25em; top: 0.05em; font: 700 0.95em var(--cond); color: var(--pen); }
.ed-pimg { display: block; width: 3.4em; height: 3.4em; background: center / contain no-repeat; }
.ed-pimg:not(.ok) { background: radial-gradient(circle at 50% 55%, rgba(36, 31, 25, 0.16) 0 38%, transparent 40%); animation: edThumb 1.1s ease-in-out infinite alternate; }
@keyframes edThumb { from { opacity: 0.35; } to { opacity: 0.8; } }
.ed-pn { width: 100%; min-height: 2.1em; font: 600 0.66em/1.05 var(--cond); text-align: center; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow-wrap: break-word; }
.ed-pn.s1 { font-size: 0.6em; } .ed-pn.s2 { font-size: 0.54em; letter-spacing: -0.01em; }
.ed-popts { margin-top: 0.3em; }
.ed-tools .ed-popts .opt-row input[type=range] { width: 5.4em; }
.ed-tools .ed-popts .opt-row output { min-width: 3em; }
.ed-chk { display: flex; align-items: center; gap: 0.45em; padding: 0.28em 0 0.1em; font: 500 0.86em/1.15 var(--cond); color: var(--type); cursor: pointer; }
.ed-chk input { flex: none; width: 1.05em; height: 1.05em; margin: 0; accent-color: #c8331f; cursor: pointer; }
.ed-sw.ed-swp { background-size: contain; background-repeat: no-repeat; background-position: center; background-color: transparent; box-shadow: none; }
.ed-card { position: absolute; left: 0; top: 0; z-index: 6; width: 13.8em; padding: 0.55em 0.75em 0.7em; pointer-events: auto; will-change: transform; }
.ed-card[hidden], .ed-flen[hidden] { display: none; }
.ed-card-h { display: flex; align-items: center; gap: 0.3em; padding-bottom: 0.2em; margin-bottom: 0.25em; border-bottom: 1.5px solid var(--pen); }
.ed-card-n { flex: 1; min-width: 0; font: 700 1.04em/1.1 var(--cond); letter-spacing: 0.02em; text-transform: uppercase; color: var(--type); }
.ed-card .opt-row { padding: 0.22em 0; font-size: 0.85em; gap: 0.5em; }
.ed-card .opt-row input[type=range] { width: 5.8em; }
.ed-card .opt-row output { min-width: 3.2em; font-size: 0.86em; white-space: nowrap; }
.ed-card-b { display: flex; flex-wrap: wrap; gap: 0.3em; margin-top: 0.4em; }
.ed-card-b .btn.small { font-size: 0.7em; padding: 0.42em 0.7em 0.38em; }
.ed-flen { position: absolute; left: 0; top: 0; padding: 0.15em 0.55em 0.1em; border: 2px solid var(--pen); border-radius: 0.2em; background: rgba(243, 235, 215, 0.95);
  font: 1.15em var(--hand); color: var(--pen); white-space: nowrap; pointer-events: none; box-shadow: 0 0.2em 0.5em rgba(0, 0, 0, 0.3); }
.ed-flen.snap { border-color: #2f7a35; color: #2f7a35; }
#edPropN.full { color: var(--stamp); font-weight: 700; }
/* ── variante B: tablero oscuro (tablas del taller) ── */
body.edui-b .ed-sheet.paper, body.edui-b .ed-card.paper { background: linear-gradient(180deg, rgba(30, 27, 22, 0.94), rgba(20, 18, 15, 0.94)); color: var(--cream); box-shadow: 0 0.6em 1.6em rgba(0, 0, 0, 0.5), inset 0 0 0 1px rgba(239, 230, 208, 0.12); --type: var(--cream); --type-dim: var(--cream-dim); --type-faint: var(--cream-faint); --pen: #f2c46c; }
body.edui-b .ed-sheet .panel-head { border-bottom-color: rgba(239, 230, 208, 0.4); }
body.edui-b .ed-tool, body.edui-b .ed-gt, body.edui-b .ed-chip, body.edui-b .ed-pk, body.edui-b .ed-ptab { background: rgba(239, 230, 208, 0.06); border-color: rgba(239, 230, 208, 0.16); color: var(--cream); }
body.edui-b .ed-tool:hover { background: rgba(239, 230, 208, 0.14); }
body.edui-b .ed-tool.on, body.edui-b .ed-chip.on, body.edui-b .ed-gt.on, body.edui-b .ed-pk.on, body.edui-b .ed-ptab.on { background: rgba(233, 162, 59, 0.28); border-color: var(--amber); }
body.edui-b .ed-tool.on::after, body.edui-b .ed-pk.on::after { border-color: var(--amber); }
body.edui-b .ed-chk, body.edui-b .ed-card-n { color: var(--cream); }
body.edui-b .ed-card-h { border-bottom-color: var(--amber); }
body.edui-b .ed-sheet .opt-row { color: var(--cream); border-bottom-color: rgba(239, 230, 208, 0.16); }
body.edui-b .ed-sheet .opt-row output { color: var(--cream); }
body.edui-b .ed-sheet select, body.edui-b .ed-sheet input[type=text], body.edui-b .ed-sheet textarea { background: rgba(0, 0, 0, 0.35); color: var(--cream); border-color: rgba(239, 230, 208, 0.25); }
body.edui-b .ed-sheet .opt-sec { color: var(--amber); }
body.edui-b .ed-sheet .ph-title { color: var(--cream); }
body.edui-b .ed-sheet .opt-row input[type=range]::-webkit-slider-runnable-track, body.edui-b .ed-card .opt-row input[type=range]::-webkit-slider-runnable-track { filter: invert(0.85); }
body.edui-b .ed-card .opt-row { color: var(--cream); }
/* ── variante C: herramientas en una tira de papel abajo ── */
body.edui-c .ed-tools { left: 1.1em; top: auto; bottom: 0.7em; width: auto; max-width: calc(100vw - 24em); max-height: none; transform: rotate(-0.3deg); display: flex; align-items: flex-start; gap: 1em; }
body.edui-c .ed-tools .panel-head { display: none; }
body.edui-c .ed-tools .ed-grp { flex: none; }
body.edui-c .ed-tools .ed-grp .opt-sec { margin-top: 0; }
body.edui-c .ed-tl { grid-template-columns: repeat(5, auto); }
body.edui-c .ed-grp.g-ter .ed-tl { grid-template-columns: repeat(5, auto); }
body.edui-c .ed-tool .ed-tn { display: none; }
body.edui-c .ed-tool { min-height: 0; padding: 0.3em; }
body.edui-c .ed-tool.wide { grid-column: auto; }
body.edui-c .ed-grp.g-br { width: 17.5em; }
body.edui-c .ed-pos { bottom: auto; top: 12.6em; }
body.edui-c .ed-help { bottom: auto; top: 4.9em; max-width: 30em; }
body.edui-c .ed-warns { bottom: 9em; }
body.edui-c .ed-tools { overflow-x: auto; max-width: calc(100vw - 2.2em); }
body.edui-c .ed-grp.g-deco { width: 21em; }
body.edui-c .ed-grp.g-deco .ed-tl { grid-template-columns: repeat(4, auto); }
body.edui-c .ed-pgrid { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 2.9em; overflow-x: auto; padding-bottom: 0.2em; }
body.edui-c .ed-pimg { width: 2.5em; height: 2.5em; }
body.edui-c .ed-pn { display: none; }
body.edui-c .ed-ptab { font-size: 0.62em; }
`,o=`
.ws-modal { position: fixed; inset: 0; z-index: 58; display: none; align-items: center; justify-content: center; background: rgba(10, 8, 4, 0.55); pointer-events: auto; }
.ws-modal.on { display: flex; }
.ws-sheet { position: relative; width: min(60em, calc(100vw - 3em)); height: min(40em, calc(100vh - 3em)); display: flex; flex-direction: column; padding: 1.1em 1.6em 1.2em; transform: rotate(-0.3deg);
  --stain-bg: var(--stain) no-repeat right -3em bottom -3.5em / 11em 11em; --smudge-bg: var(--smudge) no-repeat 3% 92% / 4.4em 4.4em; animation: paperin 0.42s cubic-bezier(0.2, 0.9, 0.3, 1.12) both; --rot: -0.3deg; }
.ws-tabs { display: flex; gap: 0.4em; margin: 0.55em 0 0.2em; }
.ws-tabs .segbtn button { font-size: 1em; }
.ws-body { flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto; padding: 0.4em 0.2em 0.2em; scrollbar-width: thin; scrollbar-color: rgba(36, 31, 25, 0.3) transparent; }
.ws-row { display: flex; align-items: center; flex-wrap: wrap; gap: 0.7em; margin: 0.5em 0; }
.ws-lbl { font: 700 0.76em var(--cond); letter-spacing: 0.16em; text-transform: uppercase; color: var(--type-dim); min-width: 7em; }
.ws-sheet input[type=text] { font: 400 1.05em var(--sans); width: 20em; max-width: 100%; padding: 0.35em 0.5em; }
.ws-create { display: grid; grid-template-columns: minmax(0, 1fr) 15em; gap: 1.6em; align-items: start; margin-top: 0.6em; }
.ws-sizes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.6em; margin: 0.3em 0 0.4em; }
.ws-size { position: relative; display: flex; flex-direction: column; align-items: center; gap: 0.3em; padding: 0.6em 0.3em 0.5em; border: 1px solid rgba(36, 31, 25, 0.25); border-radius: 0.2em; background: rgba(255, 255, 255, 0.22); cursor: pointer; color: var(--type); }
.ws-size:hover { background: rgba(255, 255, 255, 0.45); }
.ws-size.on { background: rgba(236, 164, 52, 0.3); border-color: rgba(36, 31, 25, 0.6); }
.ws-size.on::after { content: ''; position: absolute; inset: -0.25em; border: 2px solid var(--pen); border-radius: 48% 52% 50% 50% / 58% 46% 54% 42%; transform: rotate(-1.2deg); opacity: 0.8; }
.ws-size i { display: block; border: 1.5px solid var(--pen); background: rgba(35, 54, 140, 0.08); }
.ws-size b { font: 700 1.2em var(--cond); }
.ws-size small { font: 0.95em/1.1 var(--hand); color: var(--pen); text-align: center; min-height: 2.2em; }
.ws-hint { font: 1.02em/1.25 var(--hand); color: var(--pen); opacity: 0.85; }
.ws-acts { display: flex; flex-wrap: wrap; gap: 0.6em; margin-top: 1em; }
.ws-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(16em, 1fr)); gap: 1.1em 1em; margin-top: 0.5em; }
.ws-card { position: relative; display: flex; flex-direction: column; gap: 0.35em; padding: 0.55em 0.55em 0.6em; background: #f6f1e3; box-shadow: 0 0.25em 0.6em rgba(0, 0, 0, 0.28), inset 0 0 0 1px rgba(0, 0, 0, 0.06); transform: rotate(var(--r, -0.6deg)); }
.ws-card:nth-child(2n) { --r: 0.5deg; } .ws-card:nth-child(3n) { --r: -0.2deg; }
.ws-card.gone { opacity: 0.3; transition: opacity 0.3s; }
.ws-pic { position: relative; aspect-ratio: 1 / 1; background: #3a3a30 center / cover no-repeat; box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.3); cursor: pointer; }
.ws-pic .ws-badge { position: absolute; left: 0.4em; top: 0.4em; padding: 0.15em 0.45em; font: 700 0.7em var(--cond); letter-spacing: 0.12em; text-transform: uppercase; color: #f1eee6; background: #1d3466; border-radius: 0.12em; }
.ws-pic .ws-badge.up { background: #2e5e2a; }
.ws-nm { font: 700 1.12em/1.1 var(--cond); text-transform: uppercase; color: var(--type); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ws-meta { font: 0.95em/1.1 var(--hand); color: var(--pen); }
.ws-cbtns { display: flex; flex-wrap: wrap; gap: 0.35em; margin-top: 0.15em; }
.ws-cbtns .btn.small { font-size: 0.72em; padding: 0.42em 0.75em 0.38em; }
.ws-empty { margin: 1.4em 0.4em; font: 1.25em/1.3 var(--hand); color: var(--pen); }
.ws-note { margin: 0.8em 0; padding: 0.8em 1em; border: 2px dashed rgba(35, 54, 140, 0.45); border-radius: 0.3em; font: 1.15em/1.3 var(--hand); color: var(--pen); }
.ws-note b { font: 700 1em var(--cond); letter-spacing: 0.06em; text-transform: uppercase; color: var(--stamp); display: block; margin-bottom: 0.25em; }
.ws-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.6em; }
.ws-bar .segbtn button { font-size: 0.85em; }
.ws-dlg { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(243, 235, 215, 0.6); z-index: 2; }
.ws-dlg > div { width: min(28em, 90%); padding: 1em 1.3em 1.2em; }
.ws-dlg p { font: 1em/1.35 var(--sans); color: var(--type); }
.ws-prog { height: 0.5em; margin: 0.6em 0; border: 1px solid rgba(36, 31, 25, 0.5); } .ws-prog i { display: block; height: 100%; width: 0; background: rgba(236, 164, 52, 0.8); }
.ws-file { display: none; }
.ws-sheet [hidden] { display: none !important; }
`;export{e as EDITOR_CSS,o as WS_CSS};
