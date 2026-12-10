import{DEMO as s}from"../build.js";import{native as r}from"../native.js";const o=typeof location<"u"?new URLSearchParams(location.search):new URLSearchParams,d=o.get("sello")==="b"?"b":"a",i=o.get("cierre")==="b"?"b":"a",l="assets/demo/cierre.mp4",n="assets/demo/cierre.jpg",c="assets/demo/isla.mp4",p="assets/demo/isla.jpg",t={golf:{video:"assets/demo/hover_golf.mp4",poster:"assets/demo/hover_golf.jpg",title:{es:"El campo de golf de Rubén",en:"Rubén's golf course"},items:[{es:"Córtalo por zonas: greens, fairways y tees",en:"Mow it zone by zone: greens, fairways and tees"},{es:"Maneja carritos de golf que saltan y derrapan",en:"Drive golf carts that jump and drift"},{es:"Golf de verdad: dos hoyos con driver y putter",en:"Real golf: two holes with a driver and a putter"},{es:"Cortadoras de tiro enganchadas detrás del tractor",en:"Tow-behind mowers that hitch behind your tractor"},{es:"Drift con freno de mano en el playón mojado",en:"Handbrake drifts on the wet parking lot"}]},lago:{video:"assets/demo/hover_isla.mp4",poster:"assets/demo/hover_isla.jpg",title:{es:"La isla de Marcela",en:"Marcela's island"},items:[{es:"Cruza el lago en la balsa, con el tractor arriba",en:"Ride the ferry across the lake, mower and all"},{es:"Maneja lanchas por el lago",en:"Drive boats around the lake"},{es:"Pesca con caña desde la lancha o la orilla",en:"Fish with a rod from the boat or the shore"},{es:"La fiesta de la boda: mesa de DJ, luces, humo y fuego",en:"The wedding party: DJ table, lights, smoke and fire"},{es:"La cortadora de 3 cuerpos, con alas",en:"The 3-deck mower, with wings"}]},mapas:{video:"assets/demo/hover_mapas.mp4",poster:"assets/demo/hover_mapas.jpg",title:{es:"Editor de mapas y Steam Workshop",en:"Map editor and Steam Workshop"},items:[{es:"Arma tu mapa con casas, pisos, agua y carritos",en:"Build your map with houses, floors, water and carts"},{es:"Juega tus mapas con amigos",en:"Play your maps with friends"},{es:"Súbelo al Workshop y descarga los mapas de la gente",en:"Upload it to the Workshop and download other players' maps"}]}},u=["golf","lago"];function w(e){return s?t[e]||null:u.includes(e)?t[e]:null}let m=0;function h(e,a){return`<rect x="-60" y="-60" width="620" height="640" fill="${e}"/><g fill="${a}"><circle cx="329.6" cy="192.1" r="93.7"/><circle cx="172.7" cy="349" r="70.3"/><polygon points="235.8,193.3 176.6,279 242.9,345.8 327.4,285.6"/></g><circle cx="329.6" cy="192.1" r="62.4" fill="${e}"/><circle cx="329.6" cy="192.1" r="46.9" fill="${a}"/><circle cx="172.7" cy="349" r="52.6" fill="${e}"/><circle cx="172.7" cy="349" r="39.2" fill="${a}"/><polygon fill="${a}" points="-60,211.3 185.6,312.6 155.7,384.3 -60,295.2"/>`}function f(){const e="stm"+ ++m;return`<svg class="steam-ico" viewBox="0 8 496 496" aria-hidden="true"><defs><linearGradient id="${e}g" x1="0.3" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="#111d2e"/><stop offset="0.35" stop-color="#0b2252"/><stop offset="0.7" stop-color="#14558a"/><stop offset="1" stop-color="#1590c2"/></linearGradient><mask id="${e}m">${h("#000","#fff")}</mask></defs><circle cx="248" cy="256" r="248" fill="url(#${e}g)"/><circle cx="248" cy="256" r="248" fill="#fff" mask="url(#${e}m)"/></svg>`}function g(){return f()}function y(e,a=""){return s?`<button class="btn wish ${a}" id="${e}" data-nav data-wish>${g()}<span data-t="Comprar el juego completo|Buy the full game"></span></button>`:""}function E(e,a){e({type:"ui:click"}),r.openWishlist(),e({type:"demo:wishlist",where:a})}function k(){return s?`<span class="demo-stamp v-${d}" aria-label="DEMO"><b>DEMO</b></span>`:""}function x(){return s?`<div class="demo-end de-${i}" id="demoEnd" aria-hidden="true">
    <div class="de-shade"></div>
    <div class="de-inner">
      <div class="de-sheet">
        <div class="de-kick">ONE MORE LAWN · DEMO</div>
        <h2 class="de-title" data-t="Gracias por jugar la demo de One More Lawn|Thanks for playing the One More Lawn demo"></h2>
        <p class="de-full" data-t="En el juego completo:|In the full game:"></p>
        <ul class="de-list">
          <li class="de-golf"><b data-t="El campo de golf de Rubén|Rubén's golf course"></b><span data-t="Carritos que saltan y derrapan, golf de verdad, cortadoras de tiro y drift en el playón mojado.|Golf carts that jump and drift, real golf, tow-behind mowers and drifting on the wet lot."></span></li>
          <li class="de-isla"><b data-t="La isla de Marcela|Marcela's island"></b><span data-t="La balsa con el tractor, lanchas, pesca con caña, la boda con DJ, luces, humo y fuego, y la cortadora de 3 cuerpos.|The ferry with your mower, boats, rod fishing, the wedding with a DJ, lights, smoke and fire, and the 3-deck mower."></span></li>
          <li class="de-maps"><b data-t="Editor de mapas y Steam Workshop|Map editor and Steam Workshop"></b><span data-t="Casas, pisos, agua y carritos. Juega tus mapas con amigos y descarga los de la gente.|Houses, floors, water and carts. Play your maps with friends and download other players' maps."></span></li>
          <li class="de-more"><span data-t="Y además: la Zero Turn, el turbo, bolsas XL y XXL, más juguetes de Chiquito, ropa para el viejo y más canciones en la radio.|Plus: the Zero Turn, the turbo, XL and XXL bags, more toys from Chiquito, clothes for the old man and more songs on the radio."></span></li>
        </ul>
        <div class="de-when" data-t="Ya disponible|Out now"></div>
        <p class="de-online" data-t="Y todo se juega también online con amigos (hasta 6), como en esta demo.|And all of it plays online with friends too (up to 6), just like this demo."></p>
        <p class="de-save" data-t="Tu partida sigue en el juego completo.|Your save carries over to the full game."></p>
        <div class="de-btns">
          ${y("deWish","big")}
          <button class="btn ghost" id="deGo" data-nav hidden><span class="btn-g" data-g="key:Esc"></span><span class="de-go-t"></span></button>
          <button class="btn ghost" id="deBack" data-nav><span class="btn-g de-back-g" data-g="key:Esc"></span><span data-t="Volver al patio|Back to the yard"></span></button>
        </div>
        <span class="de-stamp" data-t="FIN DE LA DEMO|END OF DEMO"></span>
      </div>
      <div class="de-photos">
        <figure class="de-photo de-p1">
          <i class="de-tape"></i>
          <div class="de-frame"><video class="de-video" data-src="${l}" muted loop playsinline preload="none" poster="${n}" disablepictureinpicture></video></div>
          <figcaption data-t="El campo de golf de Rubén|Rubén's golf course"></figcaption>
        </figure>
        <figure class="de-photo de-p2">
          <i class="de-tape"></i>
          <div class="de-frame"><video class="de-video" data-src="${c}" muted loop playsinline preload="none" poster="${p}" disablepictureinpicture></video></div>
          <figcaption data-t="La isla de Marcela|Marcela's island"></figcaption>
        </figure>
      </div>
    </div>
  </div>`:""}export{n as END_POSTER,p as END_POSTER2,i as END_VARIANT,l as END_VIDEO,c as END_VIDEO2,d as STAMP_VARIANT,x as endHTML,k as stampHTML,g as steamIcon,w as tease,y as wishBtn,E as wishClick};
