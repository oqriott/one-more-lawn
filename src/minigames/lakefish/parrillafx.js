import*as o from"three";const w={value:0},N=`
float pkH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pkN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(pkH(i), pkH(i + vec3(1, 0, 0)), f.x), mix(pkH(i + vec3(0, 1, 0)), pkH(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(pkH(i + vec3(0, 0, 1)), pkH(i + vec3(1, 0, 1)), f.x), mix(pkH(i + vec3(0, 1, 1)), pkH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
`,M=`varying vec3 vPkP; varying vec3 vPkN; varying vec3 vPkW;
uniform vec2 uCook; uniform vec4 uCk; uniform float uPkT; uniform vec3 uPkSeed;
`,z="vPkP = position; vPkN = normal; vPkW = normalize(mat3(modelMatrix) * normal);",B=`
float pkSide = smoothstep(-0.18, 0.18, vPkN.x);
float pkC = mix(uCook.x, uCook.y, pkSide);
float pkFlank = smoothstep(0.3, 0.75, abs(vPkN.x));
float pkTail = smoothstep(-0.28, -0.44, vPkP.z);
float pkEdge = clamp((1.0 - pkFlank) * 0.85 + pkTail * 0.9, 0.0, 1.0);
float pkN1 = pkN(vPkP * vec3(9.0, 13.0, 8.0) + uPkSeed), pkN2 = pkN(vPkP * 36.0 + uPkSeed.yzx), pkN3 = pkN(vPkP * 115.0 + uPkSeed.zxy);
float pkCon = smoothstep(0.72, 0.96, abs(vPkN.x)); // lo que apoya en la rejilla se dora más (como en la carne)
float pkE = pkC * (1.0 + 0.24 * pkEdge + 0.12 * pkCon) + 0.16 * (pkN1 - 0.5) * smoothstep(0.2, 0.8, pkC) + 0.08 * (pkN2 - 0.5) * smoothstep(0.5, 1.0, pkC);
vec3 pkCol = diffuseColor.rgb;
float pkLum = dot(pkCol, vec3(0.3, 0.59, 0.11));
// 1) la piel se opaca y se tensa: pierde lo vivo y el plateado (un gris tibio, más claro)
float pkK1 = smoothstep(0.05, 0.42, pkE);
pkCol = mix(pkCol, mix(vec3(pkLum), pkCol, 0.4) * vec3(1.08, 0.98, 0.8) * 1.05 + vec3(0.03, 0.022, 0.01), pkK1 * 0.8);
// 2) se dora (el dibujo de la especie se sigue adivinando)
float pkK2 = smoothstep(0.32, 0.98, pkE);
vec3 pkGold = vec3(0.6, 0.26, 0.055) * (0.78 + 0.4 * pkN1) * mix(0.7, 1.08, smoothstep(0.02, 0.3, pkLum));
pkCol = mix(pkCol, pkGold, pkK2 * 0.85);
// ampollitas de piel crocante (más claras, con su sombrita)
float pkBl = smoothstep(0.6, 0.78, pkN3) * pkK2 * (1.0 - smoothstep(1.4, 1.7, pkE));
pkCol = mix(pkCol, pkCol * 1.35 + vec3(0.03, 0.015, 0.0), pkBl * 0.5);
// 3) tostado: a punto (los bordes ya más oscuros porque pkE los adelanta)
float pkK3 = smoothstep(0.88, 1.3, pkE);
pkCol = mix(pkCol, vec3(0.3, 0.1, 0.018) * (0.75 + 0.5 * pkN2), pkK3 * 0.72);
pkCol *= 1.0 - 0.18 * smoothstep(0.55, 0.9, pkN3) * pkK2; // poros y la textura de la piel tostada
// 4) pasado: marrón oscuro
float pkK4 = smoothstep(1.25, 1.62, pkE);
pkCol = mix(pkCol, vec3(0.06, 0.02, 0.006) * (0.75 + 0.5 * pkN2), pkK4 * 0.88);
// LAS MARCAS de las varillas (sólo donde el flanco apoya: lo más chato), según cuánto se cocinó ESA cara
float pkS = vPkP.z / uCk.z, pkQ = (fract(pkS + 0.5) - 0.5) * uCk.z;
float pkW = uCk.w * (0.7 + 0.6 * pkN(vec3(vPkP.y * 55.0, floor(pkS + 0.5) * 3.1, 2.0)));
float pkFw = fwidth(vPkP.z) * 0.9 + 1e-4;
float pkBar = 1.0 - smoothstep(pkW - pkFw, pkW + pkFw, abs(pkQ));
float pkMk = pkBar * smoothstep(0.62, 0.9, abs(vPkN.x)) * smoothstep(0.22, 0.8, pkC) * (0.75 + 0.25 * pkN2);
pkCol = mix(pkCol, mix(vec3(0.05, 0.016, 0.004), vec3(0.006, 0.004, 0.003), smoothstep(1.0, 1.6, pkC)), pkMk * 0.9);
// la piel se raja (tres rajaduras en diagonal sobre el flanco) y asoma la carne en lascas: rosada y húmeda → blanca
float pkCr = 0.0, pkRim = 0.0;
for (int i = 0; i < 3; i++) {
  float zc = 0.13 - float(i) * 0.135;
  float d = vPkP.z - zc + vPkP.y * 0.6 + 0.014 * (pkN(vec3(vPkP.y * 45.0, float(i) * 7.0, 3.0)) - 0.5);
  float wd = 0.011 * smoothstep(0.4, 1.05, pkC) * (0.55 + 0.6 * pkN(vec3(vPkP.y * 20.0, float(i), 9.0)));
  float msk = smoothstep(0.12, 0.03, abs(vPkP.y + 0.01)) * pkFlank;
  pkCr = max(pkCr, (1.0 - smoothstep(wd * 0.4, wd + 1e-4, abs(d))) * msk);
  pkRim = max(pkRim, (1.0 - smoothstep(wd, wd * 2.2 + 1e-4, abs(d))) * msk * step(0.001, wd));
}
pkCol = mix(pkCol, pkCol * vec3(0.55, 0.45, 0.4), pkRim * 0.7); // el borde de la rajadura, más tostado
vec3 pkFlesh = mix(vec3(0.78, 0.46, 0.4), vec3(0.74, 0.62, 0.44), smoothstep(0.3, 0.95, pkC)) * (0.88 + 0.14 * sin(vPkP.z * 420.0 + pkN2 * 4.0));
pkFlesh = mix(pkFlesh, vec3(0.2, 0.08, 0.02), smoothstep(1.3, 1.8, pkC) * 0.7);
pkCol = mix(pkCol, pkFlesh, pkCr);
// 5) carbonizado: negro con ceniza, primero en los bordes, la cola y las rajaduras
float pkK5 = smoothstep(1.52, 1.95, pkE + 0.3 * (pkN2 - 0.5) + 0.12 * pkCr);
vec3 pkChar = vec3(0.006, 0.005, 0.004) * (0.6 + 0.8 * pkN3);
pkChar = mix(pkChar, vec3(0.07, 0.068, 0.064), smoothstep(0.72, 0.86, pkN(vPkP * 90.0 + 5.0)) * 0.5 * smoothstep(1.85, 2.3, pkE));
pkCol = mix(pkCol, pkChar, pkK5);
diffuseColor.rgb = pkCol;
// chisporroteo: gotitas de grasa que brillan y titilan (sobre todo cerca de la rejilla) + el brillo del fuego desde abajo
vec3 pkTq = vPkP * 170.0 + uPkSeed * 10.0, pkTc = floor(pkTq);
float pkTw = step(0.985, pkH(pkTc + floor(uPkT * 7.0 + pkH(pkTc) * 7.0))) * (1.0 - smoothstep(0.12, 0.3, length(fract(pkTq) - 0.5))) * uCk.x * smoothstep(0.15, 0.6, pkC) * (1.0 - pkK5);
float pkDown = smoothstep(0.1, -0.75, vPkW.y);
vec3 pkEmit = vec3(1.0, 0.7, 0.3) * pkTw * (0.4 + 0.5 * pkDown) + vec3(1.0, 0.35, 0.08) * uCk.y * 0.12 * pkDown;
float pkOil = uCk.x * pkK1 * (1.0 - pkK5);
`,_="roughnessFactor = mix(roughnessFactor, mix(0.62, 0.5, pkK2), pkK1); roughnessFactor = mix(roughnessFactor, 0.24, pkOil * 0.6 + pkCr * 0.2); roughnessFactor = mix(roughnessFactor, 0.92, pkK5);",T="metalnessFactor *= 1.0 - pkK1;",D="material.clearcoat *= mix(1.0, 0.08 + 0.5 * pkOil, pkK1) * (1.0 - pkK5); material.clearcoatRoughness = mix(material.clearcoatRoughness, 0.35, pkK1);",R="totalEmissiveRadiance += pkEmit;",j="totalEmissiveRadiance *= 1.0 - pkFinK; totalEmissiveRadiance += pkEmit;",O=`
float pkC = max(uCook.x, uCook.y); // (la aleta es finita: se cocina de los dos lados con lo que tenga la cara de abajo)
float pkN2 = pkN(vPkP * 60.0 + uPkSeed);
float pkE = pkC * 1.3 + 0.1 * (pkN2 - 0.5);
vec3 pkCol = diffuseColor.rgb;
pkCol = mix(pkCol, vec3(dot(pkCol, vec3(0.3, 0.59, 0.11))) * vec3(1.1, 0.95, 0.75) + 0.02, smoothstep(0.05, 0.4, pkE) * 0.7);
pkCol = mix(pkCol, vec3(0.45, 0.2, 0.04) * (0.85 + 0.3 * pkN2), smoothstep(0.35, 1.0, pkE) * 0.85);
pkCol = mix(pkCol, vec3(0.07, 0.025, 0.007), smoothstep(1.05, 1.5, pkE) * 0.88);
pkCol = mix(pkCol, vec3(0.006, 0.005, 0.004), smoothstep(1.5, 1.95, pkE + 0.3 * (pkN2 - 0.5)));
diffuseColor.rgb = pkCol;
vec3 pkEmit = vec3(0.0); // (sin el brillo del fuego: la aleta es de dos caras y de arriba se veía naranja)
float pkFinK = smoothstep(0.08, 0.6, pkE);
`,H=`
float pkC = mix(uCook.x, uCook.y, smoothstep(-0.2, 0.2, vPkN.x));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.72, 0.62) * (0.85 + 0.2 * pkN(vPkP * 300.0)), smoothstep(0.25, 0.8, pkC) * 0.92);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.08, 0.04, 0.015), smoothstep(1.4, 1.9, pkC) * 0.8);
vec3 pkEmit = vec3(0.0);
`;function Y(a,r,p){const k=a.onBeforeCompile,m=a.customProgramCacheKey?a.customProgramCacheKey():"";a.onBeforeCompile=(n,c)=>{k&&k(n,c),Object.assign(n.uniforms,p),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
`+M).replace("#include <begin_vertex>",`#include <begin_vertex>
`+z);let s=n.fragmentShader.replace("#include <common>",`#include <common>
`+M+N).replace("#include <map_fragment>",`#include <map_fragment>
`+(r==="body"?B:r==="fin"?O:H)).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
`+(r==="fin"?j:R));r==="fin"&&(s=s.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.92, pkFinK);`)),r==="body"&&(s=s.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+_).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
`+T).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
`+D)),n.fragmentShader=s},a.customProgramCacheKey=()=>m+"|pkCook_"+r,a.needsUpdate=!0}function q(a){if(a.userData.pk)return a.userData.pk;const r={uCook:{value:new o.Vector2},uCk:{value:new o.Vector4(0,0,.1,.012)},uPkT:w,uPkSeed:{value:new o.Vector3(Math.random()*9,Math.random()*9,Math.random()*9)}};return a.traverse(p=>{if(!p.isMesh||!p.material)return;const k=p.name||"",m=k.startsWith("fins_");Y(p.material,m?"fin":k.startsWith("eyes_")?"eye":"body",r),m&&(r.fin=p.material)}),a.userData.pk=r,r}function V(a,r,p,k=0,m=0,n=.026,c=.3){const s=a.userData.pk||q(a);s.uCook.value.set(r,p);const f=Math.max(.05,c);if(s.uCk.value.set(k,m,n/f,.0034/f),s.fin){const x=Math.max(r,p),l=(h,v)=>Math.min(1,Math.max(0,(x-h)/(v-h)));F.setRGB(1,1,1).lerp(W,l(.1,.8)).lerp(I,l(.8,1.4)).lerp(U,l(1.4,1.9)),s.fin.color.copy(F),s.fin.emissiveIntensity=.12*(1-l(.1,.6))}}const F=new o.Color,W=new o.Color(.75,.5,.25),I=new o.Color(.25,.1,.03),U=new o.Color(.02,.015,.012);function L(a,r=.46,p=20,k=0){const m=[],n=[],c=[],s=[],f=[],x=[];for(let C=0;C<a.length;C++)for(let i=0;i<p;i++)for(const u of[-1,1]){const t=-r/2+(i+.5)*(r/p)+(Math.random()-.5)*.004,e=a[C]+u*.016,d=k,g=u*.8,y=1,P=Math.hypot(g,y),S=Math.random();for(let b=0;b<2;b++){const K=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];for(const[A,E]of K)m.push(0,0,0),n.push(A,E),c.push(e,d,t),s.push(g/P,y/P,b),f.push(S),x.push(C)}}const l=new o.BufferGeometry;l.setAttribute("position",new o.Float32BufferAttribute(m,3)),l.setAttribute("uv",new o.Float32BufferAttribute(n,2)),l.setAttribute("aBase",new o.Float32BufferAttribute(c,3)),l.setAttribute("aDir",new o.Float32BufferAttribute(s,3)),l.setAttribute("aSeed",new o.Float32BufferAttribute(f,1)),l.setAttribute("aBur",new o.Float32BufferAttribute(x,1)),l.boundingSphere=new o.Sphere(new o.Vector3(0,k+.05,0),.7);const h=new o.ShaderMaterial({uniforms:{uT:w,uK:{value:new o.Vector3}},vertexShader:`attribute vec3 aBase; attribute vec3 aDir; attribute float aSeed; attribute float aBur;
      uniform float uT; uniform vec3 uK; varying vec2 vUv; varying float vK; varying float vY;
      void main() {
        float k = aBur < 0.5 ? uK.x : aBur < 1.5 ? uK.y : uK.z; vK = k; vUv = uv;
        float fl = 0.82 + 0.18 * sin(uT * (23.0 + aSeed * 17.0) + aSeed * 40.0) * sin(uT * 9.3 + aSeed * 13.0);
        float h = (0.03 + 0.065 * k) * fl * step(0.01, k);
        float w = (0.009 + 0.006 * k) * (1.0 - 0.7 * uv.y);
        vec3 d = vec3(aDir.x, aDir.y, 0.0);
        vec3 side = aDir.z < 0.5 ? vec3(0.0, 0.0, 1.0) : normalize(vec3(d.y, -d.x, 0.0));
        vec3 p = aBase + d * (uv.y * h) + side * ((uv.x - 0.5) * 2.0 * w);
        p.x += sin(uT * 7.0 + aSeed * 20.0 + uv.y * 3.0) * 0.003 * uv.y * uv.y; // la punta se mueve
        p.y += uv.y * uv.y * h * 0.35 * k; // y sube (con más gas, más para arriba)
        vY = uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`varying vec2 vUv; varying float vK; varying float vY;
      void main() {
        float x = abs(vUv.x - 0.5) * 2.0;
        float body = (1.0 - smoothstep(0.55, 1.0, x)) * (1.0 - smoothstep(0.72, 1.0, vY)) * smoothstep(0.0, 0.08, vY);
        float core = (1.0 - smoothstep(0.0, 0.5, x)) * (1.0 - smoothstep(0.18, 0.5, vY));
        vec3 c = vec3(0.06, 0.22, 1.0) * body * 1.25 + vec3(0.3, 0.62, 1.0) * core * 0.7;
        c += vec3(1.0, 0.62, 0.18) * smoothstep(0.55, 0.95, vY) * body * (0.2 + 0.7 * smoothstep(0.55, 1.0, vK));
        gl_FragColor = vec4(c * (0.55 + 0.35 * vK), 1.0);
      }`,transparent:!0,depthWrite:!1,blending:o.AdditiveBlending,side:o.DoubleSide}),v=new o.Mesh(l,h);return v.frustumCulled=!0,v.renderOrder=3,{mesh:v,set(C,i){h.uniforms.uK.value.setComponent(C,i)}}}function G(){const a=document.createElement("canvas");a.width=64,a.height=128;const r=a.getContext("2d"),p=r.createImageData(64,128),k=p.data;for(let n=0;n<128;n++)for(let c=0;c<64;c++){const s=1-n/127,f=(c-31.5)/31.5,x=.95*Math.pow(Math.sin(Math.PI*Math.min(1,s*1.15+.08)),.7)*(1-.55*s),l=Math.max(0,1-Math.abs(f)/Math.max(.02,x))*Math.min(1,s*6),h=Math.max(0,1-Math.abs(f)/Math.max(.02,x*.45))*(1-s),v=(n*64+c)*4;k[v]=255,k[v+1]=Math.min(255,120+120*h+40*(1-s)),k[v+2]=Math.min(255,30+150*h*h),k[v+3]=Math.min(255,255*Math.pow(l,1.4))}r.putImageData(p,0,0);const m=new o.CanvasTexture(a);return m.colorSpace=o.SRGBColorSpace,m}function Q(a,r=10,p=36){const k=G(),m=[];for(let i=0;i<r;i++){const u=new o.Sprite(new o.SpriteMaterial({map:k,transparent:!0,depthWrite:!1,blending:o.AdditiveBlending,opacity:0}));u.center.set(.5,.05),u.visible=!1,u.renderOrder=4,a.add(u),m.push({s:u,t:0,life:.5,k:0,x:0,y:0,z:0,ph:0})}const n=[],c=new o.BufferGeometry,s=new Float32Array(p*3),f=new Float32Array(p);c.setAttribute("position",new o.BufferAttribute(s,3)),c.setAttribute("aA",new o.BufferAttribute(f,1));const x=new o.ShaderMaterial({transparent:!0,depthWrite:!1,blending:o.AdditiveBlending,vertexShader:"attribute float aA; varying float vA; void main() { vA = aA; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = aA > 0.0 ? clamp(5.0 / -mv.z, 1.5, 7.0) : 0.0; }",fragmentShader:"varying float vA; void main() { float d = length(gl_PointCoord - 0.5); if (vA <= 0.0 || d > 0.5) discard; gl_FragColor = vec4(vec3(1.0, 0.78, 0.4) * vA * (1.0 - 2.0 * d), 1.0); }"}),l=new o.Points(c,x);l.frustumCulled=!1,l.renderOrder=4,a.add(l);for(let i=0;i<p;i++)n.push({t:1,life:1,x:0,y:0,z:0,vx:0,vy:0,vz:0});let h=0,v=0,C=0;return{get glow(){return C},fire(i,u,t,e=1){const d=m[h++%r];d.t=0,d.life=.35+.35*Math.random()*e,d.k=e,d.x=i,d.y=u,d.z=t,d.ph=Math.random()*9,d.s.visible=!0},spark(i,u,t){const e=n[v++%p];e.t=0,e.life=.25+.3*Math.random(),e.x=i,e.y=u,e.z=t,e.vx=(Math.random()-.5)*.5,e.vy=.4+Math.random()*.6,e.vz=(Math.random()-.5)*.5},update(i,u){C=0;for(const t of m){if(!t.s.visible)continue;t.t+=i;const e=t.t/t.life;if(e>=1){t.s.visible=!1,t.s.material.opacity=0;continue}const d=Math.min(1,e*5),g=1-Math.max(0,(e-.35)/.65),y=(.07+.11*t.k)*d*(.85+.25*Math.sin(u*31+t.ph));t.s.scale.set(y*.45,y,1),t.s.position.set(t.x+Math.sin(u*13+t.ph)*.006,t.y,t.z),t.s.material.opacity=g*(.75+.25*Math.sin(u*47+t.ph)),C+=g*t.k}for(let t=0;t<p;t++){const e=n[t];if(e.t>=e.life){f[t]=0;continue}e.t+=i,e.vy-=3.2*i,e.x+=e.vx*i,e.y+=e.vy*i,e.z+=e.vz*i,s[t*3]=e.x,s[t*3+1]=e.y,s[t*3+2]=e.z,f[t]=Math.max(0,1-e.t/e.life)}c.attributes.position.needsUpdate=!0,c.attributes.aA.needsUpdate=!0}}}export{w as FX_TIME,q as cookFish,Q as makeFlares,L as makeGasFlames,V as setFishCook};
