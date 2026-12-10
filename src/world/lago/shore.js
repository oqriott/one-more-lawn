import*as n from"three";import{buildBeachSand as me}from"./beachsand.js";import*as s from"./plan.js";import{heightAt as _}from"../layout.js";import{SUN as fe}from"../sun.js";import{WIND as j}from"../../grass/wind.js";import{getGrassShared as pe}from"../../grass/common.js";import{dataTex as he}from"../gfx.js";import{fbm2 as K,noise2 as O,makeRng as ve,smoothstep as xe}from"../../util/math.js";import{totoraGeo as R,juncoGeo as oe,plantMaterial as ge}from"../golf/shoreplants.js";import{lagoTextures as be,lagoMaterials as we,rockGeo as ye}from"./artkit.js";import{LAKE_U as ae,LAKE_GLSL as Ae,lakeTextures as ke,addWaterContacts as V}from"./water.js";import{lanchaBusy as Se}from"./lanchaplan.js";const D=.25;function re(b,M,y){for(const i of s.DECKS){const d=b-i.ax,x=M-i.az,h=d*i.dirX+x*i.dirZ;if(!(h<-y||h>i.len+y)&&Math.abs(d*i.dirZ-x*i.dirX)<i.w/2+y)return!0}if(s.LANDINGS.length>=2){const i=s.LANDINGS[0],d=s.LANDINGS[1],x=d.x-i.x,h=d.z-i.z,f=x*x+h*h,g=Math.max(0,Math.min(1,((b-i.x)*x+(M-i.z)*h)/f));if(Math.hypot(b-i.x-x*g,M-i.z-h*g)<7+y)return!0}for(const i of s.PROPS)if((i.kind==="bote"||i.kind==="kayak")&&Math.hypot(b-i.x,M-i.z)<3.2+y)return!0;return!!(s.LANDINGS.length>=2&&Se(b,M,y))}function _e({scene:b,K:M,renderer:y}){const i=performance.now(),d=s.CUT_REGION,x=Math.round(d.size/D),h=be();let f=null;try{f=y?me({scene:b,renderer:y}):null}catch(e){console.error("[lago] arena de la playa",e)}const g=f?f.tiles.length:0,$=new Map,B=[],X=[],L=[],G=(e,a)=>{const t=a*(x+1)+e;let o=$.get(t);if(o!=null)return o;const c=d.minX+e*D,u=d.minZ+a*D;o=B.length/3,$.set(t,o),B.push(c,_(c,u),u);const m=s.landDist(c,u);return X.push(m,m>-16&&m<14?s.beachAt(c,u):0,s.rockAt(c,u)),o};for(let e=0;e<x;e++)for(let a=0;a<x;a++){const t=d.minX+(a+.5)*D,o=d.minZ+(e+.5)*D,c=s.landDist(t,o);if(c<-2.6||!(c<1.8)&&s.beachAt(t,o)<.02&&s.rockAt(t,o)<.02)continue;const m=G(a,e),w=G(a+1,e),v=G(a,e+1),T=G(a+1,e+1);L.push(m,v,w,w,v,T)}const C=new n.BufferGeometry;C.setAttribute("position",new n.Float32BufferAttribute(B,3)),C.setAttribute("aShore",new n.Float32BufferAttribute(X,3)),C.setIndex(B.length/3>65535?new n.Uint32BufferAttribute(L,1):new n.Uint16BufferAttribute(L,1)),C.computeVertexNormals(),C.computeBoundingSphere();const F=new n.MeshStandardMaterial({color:16777215,roughness:.92,metalness:0,envMapIntensity:.45,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),Z=ke();F.onBeforeCompile=e=>{e.uniforms.uSand={value:h.sandMap},e.uniforms.uSandN={value:h.sandNrm},e.uniforms.uPeb={value:h.pebbleMap},e.uniforms.uPebN={value:h.pebbleNrm},e.uniforms.uT=ae.uT,e.uniforms.uWD=ae.uWD,e.uniforms.uWN={value:Z.nrm},e.uniforms.uCaus={value:Z.caus},g&&(e.uniforms.uBsTex={value:f.tex},e.uniforms.uBsA={value:f.tiles.map(a=>new n.Vector4(a.x0,a.z0,a.x1,a.z1))},e.uniforms.uBsB={value:f.tiles.map(a=>new n.Vector4(a.u0,a.v0,a.us,a.vs))}),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 aShore;
varying vec3 vShore;
varying vec3 vWPos;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vShore = aShore;
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
${Ae}
uniform sampler2D uSand, uSandN, uPeb, uPebN, uWN, uCaus;
varying vec3 vShore;
varying vec3 vWPos;
float shCaus = 0.0;
float shN(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5), b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5), d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y); }
float shWet = 0.0; float shK = 0.0; float shFilm = 0.0; vec3 shNrm = vec3(0.0, 1.0, 0.0);
${g?`uniform sampler2D uBsTex; uniform vec4 uBsA[${g}]; uniform vec4 uBsB[${g}];
// la arena que se toca (lago/beachsand.js): R,G normal (x, z del mundo) · B sombra (${f.BASE} = sin tocar) · A > 0,7 = rastrillado
vec4 bsTrack(vec2 p, vec2 dx, vec2 dy) {
  for (int i = 0; i < ${g}; i++) {
    vec4 a = uBsA[i];
    if (p.x > a.x && p.y > a.y && p.x < a.z && p.y < a.w) { vec4 b = uBsB[i]; return textureGrad(uBsTex, b.xy + (p - a.xy) * b.zw, dx * b.zw, dy * b.zw); }
  }
  return vec4(0.5, 0.5, ${(f.BASE/255).toFixed(5)}, 0.0);
}`:""}`).replace("#include <color_fragment>",`
      {
        float s = vShore.x, bch = vShore.y, rk = vShore.z;
        vec2 p = vWPos.xz;
        float n1 = shN(p * 0.45), n2 = shN(p * 1.7 + 3.1);
        // el agua acá: la olita (la misma de water.js) y cuánto hay encima
        float hA = vWPos.y - ${s.WL.toFixed(3)};
        // (sólo cerca del nivel del agua: más arriba la olita no llega y no hace falta la cuenta)
        float amp = 0.02, shape = 0.0;
        if (hA < 0.07 && hA > -0.5) { amp = lgSwashAmp(p); shape = lgSwashShape(lgSwashPh(p, s, uT)); } else if (hA <= -0.5) shape = 0.3;
        float sw = amp * shape;
        float dUnder = sw - hA;                    // > 0: abajo del agua (m)
        // refracción falsa: abajo del agua el fondo se corre con las olas (más cuanto más hondo)
        vec2 pdx = dFdx(p), pdy = dFdy(p), rw = vec2(0.0);
        if (dUnder > 0.0) rw = (textureGrad(uWN, p / 2.6 + vec2(-uT * 0.035, uT * 0.027), pdx / 2.6, pdy / 2.6).xy * 2.0 - 1.0) * min(dUnder, 1.2) * 0.05;
        vec2 suv = (p + rw) / 2.0, puv = mat2(0.8, -0.6, 0.6, 0.8) * (p + rw) / 1.5;
        vec3 sand = texture2D(uSand, suv).rgb, peb = texture2D(uPeb, puv).rgb;
        vec3 sN = texture2D(uSandN, suv).xyz * 2.0 - 1.0, pN = texture2D(uPebN, puv).xyz * 2.0 - 1.0;
        float kb = smoothstep(0.25, 0.62, bch + (n1 - 0.5) * 0.15);
        // barro de orilla (no playa): más oscuro y pardo, con canto rodado
        vec3 mud = peb * mix(vec3(0.82, 0.78, 0.7), vec3(1.0), smoothstep(0.2, 0.9, n2));
        vec3 col = mix(mud, sand * 1.04, kb);
        vec3 tn = mix(pN, sN, kb);
        // piedra de la punta del faro: canto rodado más grande y gris
        float kr = smoothstep(0.2, 0.62, rk);
        vec3 rp = texture2D(uPeb, p / 3.1 + 0.37).rgb * vec3(1.08, 1.06, 1.04);
        col = mix(col, rp, kr); tn = mix(tn, texture2D(uPebN, p / 3.1 + 0.37).xyz * 2.0 - 1.0, kr);
        // (2026-10-16) LA ARENA QUE SE TOCA: huellas, surcos de las ruedas y lo rastrillado (lago/beachsand.js). Donde se pisó o se
        // rastrilló, las ondas del viento se borran (quedan la huella o los surcos de los dientes).
        vec3 bsN = vec3(0.0); float bsFlat = 0.0;${g?`
        if (kb > 0.02) {
          vec4 tk = bsTrack(p, pdx, pdy);
          float fk = kb * (1.0 - smoothstep(25.0, 50.0, length(cameraPosition - vWPos)));
          bsN = vec3(tk.r * 2.0 - 1.0, 0.0, tk.g * 2.0 - 1.0) * fk;
          float bsSh = mix(1.0, tk.b * ${(255/f.BASE).toFixed(5)}, kb);
          col *= bsSh;
          bsFlat = kb * max(0.85 * smoothstep(0.68, 0.76, tk.a), 0.6 * smoothstep(0.015, 0.08, abs(bsSh - 1.0)));
        }`:""}
        // MOJADO por altura sobre el agua (sigue a la olita): hasta donde llega la olita, mojado y oscuro; recién dejado, con película
        // de agua que brilla y se seca enseguida; un poco más arriba, húmedo; todo cortado con ruido (nada de una franja pareja)
        float reach = amp + 0.006 + 0.01 * n2;
        float kH = clamp(hA / max(amp, 1e-3), 0.0, 1.0);
        float film = (1.0 - step(reach, hA)) * smoothstep(kH - 0.4, kH - 0.02, shape) * step(0.0, hA - sw);
        float wet = 1.0 - smoothstep(reach - 0.004, reach + 0.012 + 0.012 * n1, hA);
        float damp = 1.0 - smoothstep(reach, reach + 0.05 + 0.05 * n1 + 0.04 * kb, hA);
        shWet = max(max(wet, film), step(0.0, dUnder));
        col *= mix(1.0, mix(0.84, 0.88, kb), damp);
        col *= mix(1.0, mix(0.66, 0.72, kb), wet);
        shFilm = film;
        // la marca de las olas en la playa: algas secas y palitos, justo arriba de lo mojado
        float wrack = kb * (1.0 - smoothstep(0.0, 0.012 + 0.006 * n1, abs(hA - (reach + 0.03 + 0.03 * n2)))) * smoothstep(0.55, 0.85, shN(p * 2.3 + 7.0)) * smoothstep(0.3, 0.7, shN(p * 9.0));
        col = mix(col, vec3(0.32, 0.27, 0.19), wrack * 0.45);
        // abajo del agua: verdoso y un poco más oscuro con la hondura (lo demás lo pone el agua, que absorbe)
        float uw = smoothstep(0.0, 1.4, dUnder);
        col = mix(col, col * vec3(0.66, 0.78, 0.68), uw);
        // cáusticas: dos capas que se mueven distinto, el mínimo (la red se arma y se deshace)
        if (dUnder > 0.0 && dUnder < 1.6) {
          vec2 cq = p + rw * 4.0;
          mat2 rC = mat2(0.7, 0.71, -0.71, 0.7);
          float c1 = textureGrad(uCaus, cq / 1.9 + vec2(uT * 0.031, uT * 0.017), pdx / 1.9, pdy / 1.9).r, c2 = textureGrad(uCaus, rC * cq / 2.3 - vec2(uT * 0.023, -uT * 0.029), rC * pdx / 2.3, rC * pdy / 2.3).r;
          float ck = smoothstep(0.0, 0.06, dUnder) * (1.0 - smoothstep(0.5, 1.6, dUnder));
          shCaus = min(c1, c2) * 3.0 * ck * 1.1;
        }
        diffuseColor.rgb = col;
        // alfa: hacia el pasto se va (salvo playa / piedra); hacia lo hondo también
        float a = 1.0 - smoothstep(0.25, 1.15 + 0.5 * n1, s);
        a = max(a, smoothstep(0.3, 0.62, bch + (n1 - 0.5) * 0.28 + (n2 - 0.5) * 0.1));
        a = max(a, smoothstep(0.25, 0.6, rk));
        a *= smoothstep(-2.5, -1.7, s);
        diffuseColor.a = a;
        shK = 1.0 - smoothstep(8.0, 30.0, length(cameraPosition - vWPos));
        shNrm = vec3(tn.x * 0.9 * shK, 0.0, tn.y * 0.9 * shK) * (1.0 - bsFlat) + bsN;
      }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        normal = normalize(normal + (viewMatrix * vec4(shNrm, 0.0)).xyz);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = mix(mix(roughnessFactor, 0.38, shWet), 0.2, shFilm * 0.8);`).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
reflectedLight.directDiffuse *= 1.0 + shCaus;`)},F.customProgramCacheKey=()=>"lagoShore2"+(g?"_bs"+g:"");const W=new n.Mesh(C,F);W.receiveShadow=!0,W.renderOrder=7,W.name="lagoShore",W.matrixAutoUpdate=!1,b.add(W);const l=ve(733),P=[];for(let e=0;e<26e3&&P.length<1700;e++){const a=d.minX+l()*d.size,t=d.minZ+l()*d.size,o=s.landDist(a,t);o<-.7||o>.45||s.beachAt(a,t)>.25||K(a*.15,t*.15,2,77)<-.05&&l()<.7||re(a,t,.2)||P.push({x:a,z:t,s:o})}{const e=ye(5,{ws:7,hs:5,flat:.25,cuts:2,rough:.22}),a=new Float32Array(e.attributes.position.count*3).fill(1);e.setAttribute("color",new n.BufferAttribute(a,3));const t=we().rock;if(!t.userData.lagoUnder){t.userData.lagoUnder=!0;const r=t.onBeforeCompile,N=t.customProgramCacheKey?t.customProgramCacheKey.bind(t):()=>"";t.onBeforeCompile=(p,S)=>{r&&r.call(t,p,S),p.fragmentShader.includes("vLgW")&&(p.fragmentShader=p.fragmentShader.replace("#include <metalnessmap_fragment>",`{
        float dU = ${s.WL.toFixed(3)} - vLgW.y;
        float kU = smoothstep(-0.004, 0.04, dU);
        roughnessFactor = mix(roughnessFactor, 0.93, kU);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.6, 0.72, 0.62), smoothstep(0.0, 0.45, dU));
      }
#include <metalnessmap_fragment>`))},t.customProgramCacheKey=()=>N()+"_under",t.needsUpdate=!0}const o=new n.InstancedMesh(e,t,P.length),c=[],u=new n.Matrix4,m=new n.Quaternion,w=new n.Euler,v=new n.Vector3,T=new n.Vector3,z=new n.Color;P.forEach((r,N)=>{const p=.035+Math.pow(l(),2.2)*.16;w.set((l()-.5)*.4,l()*6.3,(l()-.5)*.4),m.setFromEuler(w);const S=_(r.x,r.z),J=p*(.9+l()*.5),Y=p*(.45+l()*.35),ee=p*(.8+l()*.4);u.compose(v.set(r.x,S+p*.1,r.z),m,T.set(J,Y,ee)),S<s.WL&&S+p*.1+Y*.8>s.WL&&c.push({x:r.x,z:r.z,r:Math.min(J,ee)*.75}),o.setMatrixAt(N,u);const I=.7+l()*.45,te=l()<.3?.06:0;o.setColorAt(N,z.setRGB(.5*I+te,.48*I+te*.5,.44*I))}),o.instanceMatrix.needsUpdate=!0,o.instanceColor&&(o.instanceColor.needsUpdate=!0),o.computeBoundingSphere(),o.castShadow=!1,o.receiveShadow=!0,o.name="lagoPebbles",b.add(o),V(c)}const A={totora:[],junco:[]},E=.55;for(let e=d.minZ;e<d.minZ+d.size;e+=E)for(let a=d.minX;a<d.minX+d.size;a+=E){const t=a+(O(a*3.1,e*2.3,5)-.5)*E,o=e+(O(a*2.7,e*3.3,6)-.5)*E,c=s.landDist(t,o);if(c<-1.5||c>.25)continue;const u=_(t,o),m=s.WL-u;if(m>.42||s.beachAt(t,o)>.12||s.rockAt(t,o)>.15)continue;const w=K(t*.07+3,o*.07-1,3,301),v=K(t*.11+40,o*.11,3,302);if(!re(t,o,1.5)){if(m>.04&&w>.22){l()<.55+w&&A.totora.push({x:t,z:o,y:u});continue}m>-.12&&v>.3&&l()<.45+v&&A.junco.push({x:t,z:o,y:u})}}for(const e of s.PROPS)if(e.kind==="juncos"){const a=5+Math.round(e.r*8);for(let t=0;t<a;t++){const o=l()*Math.PI*2,c=Math.sqrt(l())*e.r,u=e.x+Math.cos(o)*c,m=e.z+Math.sin(o)*c;(s.landDist(u,m)<-.1&&l()<.7?A.totora:A.junco).push({x:u,z:m,y:_(u,m)})}}V(A.totora.filter(e=>s.WL-e.y>.03).map(e=>({x:e.x,z:e.z,r:.04}))),V(A.junco.filter(e=>s.WL-e.y>.02).map(e=>({x:e.x,z:e.z,r:.03})));const H=new n.Vector4(j.dirX,j.dirZ,j.strength,j.gustSpeed),ne=he(64,64,(e,a,t)=>{const o=128+120*(O(e*.2,a*.2,3)-.5);t[0]=t[1]=t[2]=o,t[3]=255}),U={uWT:{value:0},uGNoise:{value:ne},uGWind:{value:H},uInteract:{value:Array.from({length:8},()=>new n.Vector4(0,0,0,0))},uAmbEnv:{value:new n.Vector3(.34,.37,.43)},uSunW:{value:fe.dir}},se=[],ce=[{k:"totora",geos:[R(41),R(42),R(43)],amp:.55,s:[.75,1.15]},{k:"junco",geos:[oe(51),oe(52)],amp:.35,s:[.75,1.15]}],q=new n.Matrix4,Q=new n.Quaternion,le=new n.Vector3,ie=new n.Vector3,ue=new n.Vector3(0,1,0),de=new n.Color;for(const e of ce){const{mat:a,depth:t}=ge(U,e.amp,"lago_"+e.k),o=34,c=u=>Math.floor(u.x/o)+","+Math.floor(u.z/o);e.geos.forEach((u,m)=>{const w=A[e.k].filter((z,r)=>r%e.geos.length===m),v=new Map;for(const z of w){const r=c(z);v.has(r)||v.set(r,[]),v.get(r).push(z)}let T=0;for(const z of v.values()){const r=new n.InstancedMesh(u,a,z.length);z.forEach((N,p)=>{const S=e.s[0]+l()*(e.s[1]-e.s[0]);Q.setFromAxisAngle(ue,l()*Math.PI*2),q.compose(le.set(N.x,N.y-.03,N.z),Q,ie.set(S,S*(.9+l()*.2),S)),r.setMatrixAt(p,q),r.setColorAt(p,de.setRGB(.85+l()*.3,.85+l()*.3,.8+l()*.25))}),r.instanceMatrix.needsUpdate=!0,r.instanceColor&&(r.instanceColor.needsUpdate=!0),r.computeBoundingSphere(),r.castShadow=!0,r.receiveShadow=!0,r.customDepthMaterial=t,r.name="lagoReeds_"+e.k+m+"_"+T++,r.matrixAutoUpdate=!1,b.add(r),se.push(r)}})}let k=null;return{stats:{verts:B.length/3,pebbles:P.length,totora:A.totora.length,junco:A.junco.length,ms:Math.round(performance.now()-i)},onEvent(e){f&&f.onEvent(e)},update(e,a){if(f&&f.update(e),!k&&typeof window<"u"&&window.GAME&&window.GAME.cutmap&&window.GAME.grass)try{k=pe(window.GAME.cutmap),U.uGNoise.value=k.uNoise.value}catch{k=!1}if(k){if(H.copy(k.uWind.value),U.uWT.value=k.uTime.value,k.uInteract){const t=k.uInteract.value,o=U.uInteract.value;for(let c=0;c<8&&c<t.length;c++)o[c].copy(t[c])}}else U.uWT.value=a}}}export{_e as buildShore};
