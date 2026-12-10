import*as v from"three";import{CUSTOM as J}from"../layout.js";import{RES as q}from"../../maps/format.js";import{makeRng as E,clamp as L,noise2 as X,fbm2 as B}from"../../util/math.js";import{a2cFragment as U}from"../gfx.js";const _=(M,P)=>Object.assign(document.createElement("canvas"),{width:M,height:P});function V(){const x=_(1024,1024),o=x.getContext("2d",{willReadFrequently:!0}),u=E(6061),n=(s,e)=>s+u()*(e-s);o.fillStyle="rgb(128,124,116)",o.fillRect(0,0,1024,1024);for(let s=0;s<700;s++){const e=n(0,1024),a=n(0,1024),r=n(.15,1.4)*128,c=n(-1,1);o.fillStyle=`rgba(${c>0?"255,250,235":"0,0,0"},${.034*Math.abs(c)})`,o.beginPath(),o.ellipse(e,a,r,r*n(.5,1),n(0,3.14),0,6.283),o.fill()}{const s=o.getImageData(0,0,1024,1024),e=s.data,a=16,r=1024/a+2,c=new Float32Array(r*r);for(let l=0;l<r;l++)for(let t=0;t<r;t++)c[l*r+t]=B(t*a/128/2.2,l*a/128/2.2,3,77);for(let l=0;l<1024;l++){const t=l/a,d=t|0,g=t-d;for(let p=0;p<1024;p++){const b=p/a,h=b|0,w=b-h,D=c[d*r+h],N=c[d*r+h+1],S=c[(d+1)*r+h],i=c[(d+1)*r+h+1],m=D+(N-D)*w+(S+(i-S)*w-(D+(N-D)*w))*g,f=(l*1024+p)*4,k=(u()-.5)*20+m*11;e[f]=L(e[f]+k,0,255),e[f+1]=L(e[f+1]+k,0,255),e[f+2]=L(e[f+2]+k*.95,0,255)}}o.putImageData(s,0,0)}for(let s=0;s<9e3;s++){const e=n(0,1024),a=n(0,1024),r=n(.4,1.3),c=u()<.6;o.fillStyle=c?`rgba(30,28,24,${n(.15,.35)})`:`rgba(235,230,215,${n(.12,.3)})`,o.beginPath(),o.arc(e,a,r,0,6.283),o.fill()}for(let s=0;s<26;s++){let e=n(0,1024),a=n(0,1024),r=n(0,6.28);const c=n(10,32),l=[[e,a]];for(let t=0;t<c;t++)r+=n(-.55,.55),e+=Math.cos(r)*128*.12,a+=Math.sin(r)*128*.12,l.push([e,a]);o.strokeStyle="rgba(40,36,30,0.07)",o.lineWidth=128*.12,o.beginPath(),l.forEach(([t,d],g)=>g?o.lineTo(t,d):o.moveTo(t,d)),o.stroke(),o.strokeStyle=`rgba(22,20,17,${n(.22,.38)})`,o.lineWidth=n(.6,1),o.beginPath(),l.forEach(([t,d],g)=>g?o.lineTo(t,d):o.moveTo(t,d)),o.stroke()}for(let s=0;s<4;s++){const e=n(0,1024),a=n(0,1024),r=n(.3,.8)*128,c=o.createRadialGradient(e,a,0,e,a,r);c.addColorStop(0,"rgba(8,8,10,0.24)"),c.addColorStop(.6,"rgba(14,12,12,0.11)"),c.addColorStop(1,"rgba(0,0,0,0)"),o.fillStyle=c,o.beginPath(),o.ellipse(e,a,r,r*n(.5,1),n(0,3),0,6.283),o.fill()}return x}function $(){const o=_(1024,256),u=o.getContext("2d",{willReadFrequently:!0}),n=E(808),s=u.createImageData(1024,256),e=s.data,a=[];for(let r=0;r<18;r++)a.push([n()*4,n(),.012+n()*.02]);for(let r=0;r<256;r++)for(let c=0;c<1024;c++){const l=c/256,t=r/256;let d=t*70+2.2*X(l*.9,t*5,41)+.6*X(l*3.1,t*14,42),g=0;for(const[D,N,S]of a){const i=(l-D)*.35,m=t-N,f=Math.hypot(i,m);f<S*5&&(d+=.8*S/Math.max(f,S*.4),g=Math.max(g,1-f/S))}const p=Math.pow(.5+.5*Math.sin(d*6.283),3);let h=.82+.12*(.5+.5*X(l*40,t*600,43))-.22*p-.35*Math.max(0,g);h*=.92+.12*B(l*.7,t*3,2,44);const w=(r*1024+c)*4;e[w]=L(172*h,0,255),e[w+1]=L(134*h,0,255),e[w+2]=L(98*h,0,255),e[w+3]=255}return u.putImageData(s,0,0),o}function Z(){const P=_(256,256),x=P.getContext("2d"),o=new Float32Array(256*256);for(let e=0;e<256;e++)for(let a=0;a<256;a++){const r=a/256,c=e/256;let l=0;for(let t=1;t<=4;t++)l+=Math.sin((r*6*t+.3*t)*6.283+Math.sin(c*6.283*t*2))*Math.cos((c*5*t+.7*t)*6.283)/(t*1.6);o[e*256+a]=l*.25}const u=E(9);for(let e=0;e<2600;e++){const a=u()*256,r=u()*256,c=1+u()*2.4,l=(u()-.3)*.8;for(let t=-3;t<=3;t++)for(let d=-3;d<=3;d++){const g=1-(d*d+t*t)/(c*c);if(g<=0)continue;const p=((Math.floor(a)+d)%256+256)%256,b=((Math.floor(r)+t)%256+256)%256;o[b*256+p]+=l*Math.sqrt(g)}}const n=x.createImageData(256,256),s=n.data;for(let e=0;e<256;e++)for(let a=0;a<256;a++){const r=o[e*256+(a+1)%256]-o[e*256+(a+256-1)%256],c=o[(e+1)%256*256+a]-o[(e+256-1)%256*256+a];let l=-r*.9,t=-c*.9,d=1;const g=Math.hypot(l,d,t);l/=g,d/=g,t/=g;const p=(e*256+a)*4;s[p]=Math.round((l*.5+.5)*255),s[p+1]=Math.round((t*.5+.5)*255),s[p+2]=Math.round(d*255),s[p+3]=255}return x.putImageData(n,0,0),P}function Y(){const x=new Uint8Array(65536),o=E(31),u=[0,1].map(()=>Array.from({length:256},()=>o())),n=e=>e*e*(3-2*e);for(let e=0;e<128;e++)for(let a=0;a<128;a++){const r=a/128*16,c=e/128*16,l=r|0,t=c|0,d=n(r-l),g=n(c-t),p=(l+1)%16,b=(t+1)%16;for(let h=0;h<2;h++){const w=u[h],D=w[t*16+l],N=w[t*16+p],S=w[b*16+l],i=w[b*16+p];x[(e*128+a)*4+h]=Math.round(((D+(N-D)*d)*(1-g)+(S+(i-S)*d)*g)*255)}x[(e*128+a)*4+3]=255}const s=new v.DataTexture(x,128,128,v.RGBAFormat);return s.wrapS=s.wrapT=v.RepeatWrapping,s.magFilter=v.LinearFilter,s.minFilter=v.LinearMipmapLinearFilter,s.generateMipmaps=!0,s.needsUpdate=!0,s}const Q=`
varying vec3 vFW; varying vec3 vFN;
uniform sampler2D uFloor, uFMask, uConc, uWood, uFDet, uFNoise;
uniform vec4 uFMap;
float fR, fDetK, fWetK, fPudK; vec2 fSl;
float fHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 fHash2(vec2 p) { return vec2(fHash(p), fHash(p + 17.31)); }
struct FS { vec3 col; float rough; vec2 sl; float det; float wet; float pud; };
// una línea fina de media-ancho hw a distancia d, filtrada (de lejos se aclara en vez de engordar)
float fLine(float d, float hw, float fw) { return min(1.0, 2.0 * hw / fw) * (1.0 - smoothstep(max(hw - 0.5 * fw, 0.0), hw + 0.5 * fw, d)); }
// cemento: losas de J m, cada una con su ventana (girada) de la textura de 8 m
FS fsConcrete(vec2 P, float J, vec3 tint, vec4 mk, float fw, vec2 gx, vec2 gy) {
  FS s;
  vec2 cell = floor(P / J), loc = P - cell * J, h = fHash2(cell);
  float r = floor(fHash(cell + 5.7) * 4.0);
  vec2 q = loc;
  if (r == 1.0) q = vec2(J - loc.y, loc.x); else if (r == 2.0) q = J - loc; else if (r == 3.0) q = vec2(loc.y, J - loc.x);
  vec2 uv = (h * (8.0 - J) + q) / 8.0;
  vec3 c = textureGrad(uConc, uv, gx / 8.0, gy / 8.0).rgb * tint;
  c *= 0.93 + 0.14 * fHash(cell + 2.3);
  c *= 0.84 + 0.32 * mk.b;
  vec2 dd = min(loc, J - loc); float d = min(dd.x, dd.y);
  float dirt = 1.0 - smoothstep(0.0, 0.06, d);
  c *= 1.0 - 0.16 * dirt;
  c = mix(c, c * 0.32, fLine(d, 0.0045, fw) * 0.85);
  // la junta es una canaleta: la normal se va para adentro en los 2 cm del borde
  vec2 sg = sign(loc - J * 0.5), bv = 1.0 - smoothstep(0.004, 0.02, dd);
  s.col = c; s.rough = 0.85; s.sl = sg * bv * 0.12; s.det = 0.3; s.wet = 0.0; s.pud = 0.0;
  return s;
}
FS fsSurf(int k, vec2 P, vec4 mk, float fw, vec2 gx, vec2 gy) {
  FS s;
  if (k == 0) { // CEMENTO SECO (el camino seco del playón del golf: 150/146/136), losas de 3 m, un poco de verdín
    s = fsConcrete(P, 3.0, pow(vec3(150.0, 146.0, 136.0) / vec3(128.0, 124.0, 116.0), vec3(2.2)), mk, fw, gx, gy);
    s.col = mix(s.col, s.col * vec3(0.55, 0.75, 0.45), mk.g * 0.25);
  } else if (k == 1) { // PLAYÓN MOJADO: golf/drift.js (losas de 5 m, base 116/112/104, mojado, charcos, verdín)
    s = fsConcrete(P, 5.0, pow(vec3(116.0, 112.0, 104.0) / vec3(128.0, 124.0, 116.0), vec3(2.2)), mk, fw, gx, gy);
    float dWet = mk.a, dPud = smoothstep(0.333, 0.6, mk.r) * dWet, dMoss = mk.g;
    vec3 c = s.col;
    c = mix(c, c * vec3(0.55, 0.75, 0.45), dMoss * 0.55);
    c *= mix(1.0, mix(0.62, 0.3, dPud), dWet);
    c = mix(c, vec3(0.05, 0.055, 0.05), dPud * 0.55);
    s.col = c;
    s.rough = mix(0.85, mix(mix(0.3, 0.46, dMoss), 0.025, dPud), dWet);
    s.sl *= 1.0 - dPud; s.wet = dWet; s.pud = dPud;
  } else if (k == 2) { // BALDOSAS de 50 cm
    const float T = 0.5;
    vec2 cell = floor(P / T), loc = P - cell * T, h = fHash2(cell + 31.7);
    vec3 c = textureGrad(uConc, (h * 7.4 + loc) / 8.0, gx / 8.0, gy / 8.0).rgb;
    float t = fHash(cell + 9.1);
    vec3 tone = t < 0.45 ? vec3(1.26, 1.20, 1.10) : t < 0.8 ? vec3(1.10, 1.05, 0.98) : vec3(1.20, 1.08, 0.96);
    c *= tone * (0.88 + 0.22 * fHash(cell + 4.4)) * (0.9 + 0.2 * mk.b);
    vec2 dd = loc - T * 0.5, ad = T * 0.5 - abs(dd);
    float d = min(ad.x, ad.y);
    vec2 bv = 1.0 - smoothstep(0.004, 0.016, ad);
    float bev = max(bv.x, bv.y);
    vec3 grout = mix(vec3(0.055, 0.05, 0.043), vec3(0.035, 0.06, 0.03), clamp(mk.g * 1.4, 0.0, 1.0));
    c *= 1.0 - 0.14 * bev;
    c = mix(c, grout, fLine(d, 0.0045, fw));
    s.col = c; s.rough = 0.78 - 0.1 * t; s.det = 0.2; s.wet = 0.0; s.pud = 0.0;
    s.sl = sign(dd) * bv * 0.3 + (h - 0.5) * 0.035;
  } else { // DECK DE MADERA: tablas de 15 cm a lo largo de x
    const float PW = 0.15;
    float row = floor(P.y / PW), acr = P.y - row * PW;
    float Lp = 2.4 + 1.2 * fHash(vec2(row, 3.1));
    float al = P.x + fHash(vec2(row, 7.7)) * Lp, seg = floor(al / Lp), alo = al - seg * Lp;
    vec2 id = vec2(row, seg); float h = fHash(id), h2 = fHash(id + 1.7), h3 = fHash(id + 6.1);
    vec2 uv = vec2((h * (4.0 - Lp) + alo) / 4.0, h2 * 0.84 + acr);
    vec3 c = textureGrad(uWood, uv, vec2(gx.x / 4.0, gx.y), vec2(gy.x / 4.0, gy.y)).rgb;
    vec3 tone = mix(vec3(1.0, 0.97, 0.94), vec3(0.86, 0.9, 0.96), step(0.72, h3)) * (0.82 + 0.3 * h2);
    c *= tone * (0.9 + 0.2 * mk.b);
    float dg = min(acr, PW - acr), de = min(alo, Lp - alo);
    // clavos: dos por tabla en cada tirante (cada 60 cm en x)
    float jx = P.x - 0.6 * floor(P.x / 0.6 + 0.5);
    float nd = min(length(vec2(jx, acr - PW * 0.25)), length(vec2(jx, acr - PW * 0.75)));
    float nail = min(1.0, pow(0.007 / fw, 2.0)) * (1.0 - smoothstep(max(0.0035 - 0.5 * fw, 0.0), 0.0035 + 0.5 * fw, nd)) * step(0.05, de); // (filtrado: de lejos se borra, no hace rayas)
    c = mix(c, vec3(0.05, 0.045, 0.04), nail * 0.85);
    c *= 1.0 - 0.25 * (1.0 - smoothstep(0.0, 0.012, dg));
    c = mix(c, vec3(0.012, 0.01, 0.008), max(fLine(dg, 0.003, fw), fLine(de, 0.0015, fw)));
    s.col = c; s.rough = 0.72 + 0.08 * h; s.det = 0.08; s.wet = 0.0; s.pud = 0.0;
    float eb = 1.0 - smoothstep(0.003, 0.014, dg);
    s.sl = vec2(0.0, sign(acr - PW * 0.5) * eb * 0.35) + vec2(0.0, (h2 - 0.5) * 0.03);
  }
  return s;
}
`;function re({scene:M}){const P=performance.now(),x=J.FLOOR,o=J.MAP,u=o.nx,n=o.nz,s=-o.w/2,e=-o.d/2,a=i=>{const m=new v.DataTexture(i,u,n,v.RGBAFormat);return m.magFilter=m.minFilter=v.LinearFilter,m.generateMipmaps=!1,m.wrapS=m.wrapT=v.ClampToEdgeWrapping,m.needsUpdate=!0,m},r=(i,m)=>{const f=new v.CanvasTexture(i);return m&&(f.colorSpace=v.SRGBColorSpace),f.wrapS=f.wrapT=v.RepeatWrapping,f.anisotropy=8,f.generateMipmaps=!0,f.minFilter=v.LinearMipmapLinearFilter,f},c={uFloor:{value:a(x.texData())},uFMask:{value:a(x.maskData())},uConc:{value:r(V(),!0)},uWood:{value:r($(),!0)},uFDet:{value:r(Z(),!1)},uFNoise:{value:Y()},uFMap:{value:new v.Vector4(s,e,1/o.w,1/o.d)}},l=performance.now()-P,t=new v.MeshStandardMaterial({roughness:.85,metalness:0,envMapIntensity:1,alphaToCoverage:!0,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4});t.onBeforeCompile=i=>{Object.assign(i.uniforms,c),i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vFW; varying vec3 vFN;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vFW = (modelMatrix * vec4(transformed, 1.0)).xyz; vFN = normalize(mat3(modelMatrix) * objectNormal);`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
`+Q).replace("#include <map_fragment>",`#include <map_fragment>
{
  vec2 P = vFW.xz, gx = dFdx(P), gy = dFdy(P);
  float fw = max(max(abs(gx.x), abs(gy.x)) + max(abs(gx.y), abs(gy.y)), 1e-4);
  vec2 fuv = (P - uFMap.xy) * uFMap.zw;
  vec4 fwt = texture2D(uFloor, fuv), mk = texture2D(uFMask, fuv);
  float en = texture2D(uFNoise, P * 0.29).r * 0.65 + texture2D(uFNoise, P * 1.07 + 0.5).g * 0.35;
  float e = fwt.r + fwt.g + fwt.b + fwt.a + 0.26 * (en - 0.5);
  float aw = max(fwidth(e), 1e-4);
  // el piso que manda y el segundo (borde entre dos pisos: con ruido, suave en un par de cm)
  float ws[4]; ws[0] = fwt.r; ws[1] = fwt.g; ws[2] = fwt.b; ws[3] = fwt.a;
  int k1 = 0; for (int c = 1; c < 4; c++) if (ws[c] > ws[k1]) k1 = c;
  int k2 = k1 == 0 ? 1 : 0; for (int c = 0; c < 4; c++) if (c != k1 && ws[c] > ws[k2]) k2 = c;
  float bd = ws[k1] - ws[k2] - 0.2 * (en - 0.5) * step(0.02, ws[k2]);
  float ab = max(fwidth(bd), 1e-4);
  float fA = smoothstep(0.5 - aw, 0.5 + aw, e);
  if (fA < 0.004) discard;
  float bK = smoothstep(-ab, ab, bd);
  FS s = fsSurf(k1, P, mk, fw, gx, gy);
  if (bK < 0.995) {
    FS s2 = fsSurf(k2, P, mk, fw, gx, gy);
    s.col = mix(s2.col, s.col, bK); s.rough = mix(s2.rough, s.rough, bK); s.sl = mix(s2.sl, s.sl, bK);
    s.det = mix(s2.det, s.det, bK); s.wet = mix(s2.wet, s.wet, bK); s.pud = mix(s2.pud, s.pud, bK);
  }
  diffuseColor.rgb = s.col;
  diffuseColor.a = fA;
  float far = 1.0 - smoothstep(6.0, 28.0, length(vViewPosition));
  fR = s.rough; fDetK = s.det; fWetK = s.wet; fPudK = s.pud; fSl = s.sl * far;
}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = fR;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
{
  vec3 dn = texture2D(uFDet, vFW.xz / 1.6).xyz * 2.0 - 1.0;
  // (como golf/drift.js) el granito se apaga con la distancia, en lo mojado (el agua es un espejo) y a ras
  float kGraze = smoothstep(0.03, 0.4, (cameraPosition.y - vFW.y) / max(length(cameraPosition - vFW), 0.01));
  float k = fDetK * (1.0 - fPudK) * mix(1.0, 0.55, fWetK) * (1.0 - 0.8 * smoothstep(5.0, 22.0, length(vViewPosition))) * kGraze;
  vec3 nw = normalize(vFN + vec3(dn.x * k + fSl.x, 0.0, dn.y * k + fSl.y));
  normal = normalize((viewMatrix * vec4(nw, 0.0)).xyz);
}`),U(i)},t.customProgramCacheKey=()=>"customFloors";const d=x.W,g=u*n,p=new Uint8Array(g);for(let i=0;i<g;i++){let m=0;for(let f=0;f<4;f++)d[f]&&(m+=d[f][i]);m>.3&&(p[i]=1)}{const i=p.slice();for(let m=0;m<n;m++)for(let f=0;f<u;f++)if(i[m*u+f])for(let k=-1;k<=1;k++)for(let C=-1;C<=1;C++){const j=f+C,W=m+k;j>=0&&W>=0&&j<u&&W<n&&(p[W*u+j]=1)}}const b=new v.Group;b.name="customFloors";const h=64;let w=0,D=0;const N=J.heightAt;for(let i=0;i<n;i+=h)for(let m=0;m<u;m+=h){const f=Math.min(u,m+h),k=Math.min(n,i+h),C=f-m+1;let j=0;for(let y=i;y<k;y++)for(let F=m;F<f;F++)j+=p[y*u+F];if(!j)continue;const W=new Int32Array(C*(k-i+1)).fill(-1),R=[],z=[],O=(y,F)=>{const T=(F-i)*C+(y-m);if(W[T]<0){const H=s+y*q,K=e+F*q;W[T]=R.length/3,R.push(H,N(H,K),K)}return W[T]};for(let y=i;y<k;y++)for(let F=m;F<f;F++){if(!p[y*u+F])continue;const T=O(F,y),H=O(F+1,y),K=O(F,y+1),I=O(F+1,y+1);z.push(T,K,H,H,K,I)}const A=new v.BufferGeometry;A.setAttribute("position",new v.Float32BufferAttribute(R,3)),A.setIndex(R.length/3>65535?new v.Uint32BufferAttribute(z,1):new v.Uint16BufferAttribute(z,1)),A.computeVertexNormals(),A.computeBoundingBox(),A.computeBoundingSphere();const G=new v.Mesh(A,t);G.receiveShadow=!0,G.castShadow=!1,G.renderOrder=5,G.matrixAutoUpdate=!1,G.name="customFloor",b.add(G),w+=z.length/3,D++}M.add(b);const S={chunks:D,tris:w,ms:Math.round(performance.now()-P),texMs:Math.round(l),used:x.used.slice(),wet:!!x.wet};return typeof window<"u"&&(window.__floors={stats:S,group:b,mat:t,U:c}),{mesh:b,stats:S}}export{re as buildFloors};
