import*as a from"three";import{getGrassShared as Oe}from"./common.js";import{WIND as be}from"./wind.js";import{H_K as ne,H_C as pe,H_F as de,H_RS as we}from"./cutmap.js";const ee={Kn:324,Km:81,Kf:25,ref:420,vol:.3,len:1,wid:1.1},qe=288/512,q=4,We=[{sub:8,d:12,max:8192},{sub:4,d:28,max:16384},{sub:2,d:1e9,max:32768}],Ve=78,He=105,Ye=[{K:ee.Kn,w:1,in0:-1,in1:0,out0:5,out1:13,max:6144},{K:ee.Km,w:1.9,in0:5,in1:13,out0:13,out1:30,max:12288}],Me=[10,24,.45],S=256,E=512,Je=60,ze=`
uniform sampler2D uClipH;
uniform sampler2D uClipFresh;
uniform sampler2D uHeightMap;
uniform sampler2D uCutMap;
uniform sampler2D uLawnMap;
uniform sampler2D uP2Flow;
uniform sampler2D uP2Off;
uniform vec4 uRegion;
uniform float uDepN;
uniform float uBS;
uniform float uAreaK;
uniform vec3 uCClip;
uniform vec3 uCClipFresh;
uniform float uP2T;
uniform vec3 uP2Wind;
vec2 P2XZ;
vec2 p2uv(vec2 xz) { return (xz - uRegion.xy) * uRegion.w; }
vec2 p2off(vec2 xz) { return textureLod(uP2Off, p2uv(xz), 0.0).rg; }
// el ALTO del lomo (m): B-spline bicúbico con 4 lecturas bilineales de uClipH (el alto de cada texel, cutmap.js): sale redondo (sin las
// aristas del bilineal) y, como se suaviza el alto y no el valor, un montón chico no se achata (2026-10-20)
float p2dep(vec2 xz) {
  P2XZ = xz;
  vec2 st = p2uv(xz) * uDepN - 0.5;
  vec2 i = floor(st), f = st - i;
  vec2 f2 = f * f, f3 = f2 * f;
  vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w2 = (1.0 + 3.0 * f + 3.0 * f2 - 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 g0 = w0 + w1, g1 = w2 + w3;
  vec2 h0 = (i - 0.5 + w1 / g0) / uDepN, h1 = (i + 1.5 + w3 / g1) / uDepN;
  float a = textureLod(uClipH, vec2(h0.x, h0.y), 0.0).r, b = textureLod(uClipH, vec2(h1.x, h0.y), 0.0).r;
  float c = textureLod(uClipH, vec2(h0.x, h1.y), 0.0).r, d = textureLod(uClipH, vec2(h1.x, h1.y), 0.0).r;
  return (g0.y * (g0.x * a + g1.x * b) + g1.y * (g0.x * c + g1.x * d)) * ${ne.toFixed(3)};
}
// masa por m² de un alto (la curva de cutmap.js al revés: cuánto pasto hay → cobertura, cuántas pajitas)
// (§21 v3: alto = H_C·ρ + H_F·(1 − e^(−ρ/H_RS)); al revés con Newton, 3 pasos alcanzan)
float p2mass(float h) {
  h = max(h, 0.0);
  float r = max(h / (${pe.toExponential(4)} + ${(de/we).toExponential(4)}), (h - ${de.toFixed(5)}) / ${pe.toExponential(4)});
  for (int i = 0; i < 3; i++) { float e = exp(-r / ${we.toFixed(1)}); r -= (${pe.toExponential(4)} * r + ${de.toFixed(5)} * (1.0 - e) - h) / (${pe.toExponential(4)} + ${(de/we).toExponential(4)} * e); }
  return max(r, 0.0);
}
// ruido suave (dos octavas de ~35 y ~12 cm): el lomo no es una cúpula perfecta, tiene bultos (lo mismo en la superficie y las pajitas)
float p2vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5453), b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5453), d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
float p2h(float h) {
  float n = p2vn(P2XZ * 2.9) * 0.65 + p2vn(P2XZ * 8.3 + 5.1) * 0.35;
  return h * (0.8 + 0.42 * n); }
// dónde se apoya: el piso + el césped cortado (o el pasto largo aplastado)
float p2base(vec2 xz) {
  vec2 uv = p2uv(xz);
  float r = textureLod(uCutMap, uv, 0.0).r;
  // (2026-10-20) donde no hay pasto (una laja, un caminito): apoyado en la piedra, no flotando a la altura del pasto largo
  float lw = step(0.5, textureLod(uLawnMap, uv, 0.0).r);
  return textureLod(uHeightMap, uv, 0.0).r + mix(0.012, r > 0.98 ? 0.075 : r * 0.4 * 0.72, lw);
}
vec3 p2col(vec2 xz) {
  float fr = textureLod(uClipFresh, p2uv(xz), 0.0).r;
  float dry = 1.0 - fr;
  return mix(uCClipFresh, uCClip, smoothstep(0.1, 0.85, dry));
}
float p2hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec4 p2hash4(float n, float s) {
  vec4 p = fract(vec4(n * 0.1031, n * 0.1030 + s * 0.0973, n * 0.0973 + s * 0.1099, n * 0.1099 + s * 0.1031));
  p += dot(p, p.wzxy + 33.33);
  return fract((p.xxyz + p.yzzw) * p.zywx);
}
`;function Qe(te){let D=te>>>0;return()=>{D=D+1831565813>>>0;let f=D;return f=Math.imul(f^f>>>15,f|1),f^=f+Math.imul(f^f>>>7,f|61),((f^f>>>14)>>>0)/4294967296}}function et(){const D=document.createElement("canvas");D.width=D.height=512;const f=D.getContext("2d"),b=Qe(91);f.fillStyle="rgb(78,74,52)",f.fillRect(0,0,512,512);const j=(h,A,z,v,P,B)=>{for(const w of[-512,0,512])for(const L of[-512,0,512]){const _=h+w,M=A+L;if(_<-40||_>552||M<-40||M>552)continue;f.strokeStyle=B,f.lineWidth=P,f.beginPath(),f.moveTo(_,M);const $=Math.cos(z+.25)*v*.5,H=Math.sin(z+.25)*v*.5;f.quadraticCurveTo(_+$,M+H,_+Math.cos(z)*v,M+Math.sin(z)*v),f.stroke()}},U=[[2600,.45,.62],[2600,.6,.8],[2400,.78,.98],[1500,.92,1.12]];for(const[h,A,z]of U)for(let v=0;v<h;v++){const P=b()*512,B=b()*512,w=b()*Math.PI*2,L=6+b()*b()*26,_=1.2+b()*2.2,M=(A+(z-A)*b())*255,$=b(),H=$<.1?[.82,.7,.46]:$<.35?[.86,1,.7]:[1,.97,.86];f.lineCap="round",j(P,B,w,L,_,`rgb(${M*H[0]|0},${M*H[1]|0},${M*H[2]|0})`),b()<.4&&j(P+.4,B+.4,w,L*.85,.6,`rgba(255,252,235,${.18+b()*.2})`)}const m=f.getImageData(0,0,512,512),G=m.data;for(let h=0;h<G.length;h+=4)G[h+3]=Math.min(255,Math.max(0,(G[h]+G[h+1]+G[h+2])/3*1.6-60));f.putImageData(m,0,0);const K=new a.CanvasTexture(D);return K.colorSpace=a.SRGBColorSpace,K.wrapS=K.wrapT=a.RepeatWrapping,K.anisotropy=8,K.generateMipmaps=!0,K.minFilter=a.LinearMipmapLinearFilter,K}function nt({scene:te,cutmap:D,layout:f,camera:b=null}){const j=D.dep,U=j.N,m=f.CUT_REGION,G=m.size/U,K=16,h=U/K,A=K*G,z=q*G,v=U/q,P=K/q,B=Oe(D,f),w=new Uint8Array(S*S*4);for(let e=0;e<S*S;e++)w[e*4]=128,w[e*4+1]=128;const L=new a.DataTexture(w,S,S,a.RGBAFormat,a.UnsignedByteType);L.magFilter=L.minFilter=a.LinearFilter,L.generateMipmaps=!1,L.needsUpdate=!0;let _=!1;const M=new Float32Array(E*E*2),$=new a.DataTexture(M,E,E,a.RGFormat,a.FloatType);$.magFilter=$.minFilter=a.LinearFilter,$.generateMipmaps=!1,$.needsUpdate=!0;let H=!1,me=!1;const re={uClipH:B.uClipH,uClipFresh:B.uClipFresh,uHeightMap:B.uHeightMap,uCutMap:B.uCutMap,uRegion:B.uRegion,uLawnMap:D.uniforms.uLawnMap,uCClip:B.uCClip,uCClipFresh:B.uCClipFresh,uP2Flow:{value:L},uP2Off:{value:$},uDepN:{value:U},uBS:{value:z},uP2T:{value:0},uAreaK:{value:Math.min(1,(z/qe)**2)},uP2Wind:{value:new a.Vector3(be.dirX,be.dirZ,be.strength)}},ae=new a.Vector3(0,50,0),Pe=new a.Frustum,Ce=new a.Matrix4;let Fe=!1;const ve=(e,l,s)=>{!s||!s.isPerspectiveCamera||(ae.setFromMatrixPosition(s.matrixWorld),Ce.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),Pe.setFromProjectionMatrix(Ce),Fe=!0)},W=[];{const e=et(),l=`
  vec2 p2xz = aBlk.xy + position.xz * uBS;
  float p2r = p2dep(p2xz);
  float p2m = p2mass(p2r);
  float p2H = p2h(p2r);
  float p2e = smoothstep(14.0, 110.0, p2m);
  float p2y = p2base(p2xz) + p2H * mix(0.7, 1.0, p2e) - (1.0 - p2e) * 0.05;
  vec3 p2P = vec3(p2xz.x, p2y, p2xz.y);`,s=new a.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.3,transparent:!1});s.onBeforeCompile=c=>{Object.assign(c.uniforms,re,{uP2Mat:{value:e}}),c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
${ze}
attribute vec4 aBlk;
varying vec2 vP2xz;
varying vec2 vP2o;
varying float vP2m;
varying vec3 vP2c;`).replace("#include <beginnormal_vertex>",`${l}
  float p2d = 0.09;
  float p2hx = p2h(p2dep(p2xz + vec2(p2d, 0.0))) - p2h(p2dep(p2xz - vec2(p2d, 0.0)));
  float p2hz = p2h(p2dep(p2xz + vec2(0.0, p2d))) - p2h(p2dep(p2xz - vec2(0.0, p2d)));
  vec3 objectNormal = normalize(vec3(-p2hx / (2.0 * p2d), 1.0, -p2hz / (2.0 * p2d)));
  objectNormal = normalize(mix(objectNormal, vec3(0.0, 1.0, 0.0), 0.35));
  vP2xz = p2xz; vP2o = p2off(p2xz); vP2m = p2m; vP2c = p2col(p2xz);`).replace("#include <begin_vertex>","vec3 transformed = p2P;"),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
uniform sampler2D uP2Mat;
varying vec2 vP2xz;
varying vec2 vP2o;
varying float vP2m;
varying vec3 vP2c;`).replace("#include <map_fragment>",`
  vec2 p2q = vP2xz - vP2o; // (§24: la textura va corrida con el pasto que empujó el rastrillo)
  vec4 p2t = texture2D(uP2Mat, p2q * 1.6);
  vec4 p2t2 = texture2D(uP2Mat, p2q * 0.53 + 0.37);
  float p2cov = smoothstep(70.0, 200.0, vP2m); // (§24: la capa fina, sin colchón)
  // (2026-10-22) muy lejos se deshace por el mismo borde deshilachado (lo que queda lo tiñe el suelo: shaders.js), sin corte
  float p2far = smoothstep(${Ve.toFixed(1)}, ${He.toFixed(1)}, length(cameraPosition.xz - vP2xz));
  if (p2t.a * 0.75 + p2t2.a * 0.25 + p2cov * 1.25 < 1.12 + p2far * 1.2) discard;
  vec3 p2a = p2t.rgb * mix(0.85, 1.1, p2t2.r);
  diffuseColor.rgb = vP2c * p2a * 1.25 * mix(0.78, 1.0, smoothstep(40.0, 900.0, vP2m));`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * 0.22;`)},s.customProgramCacheKey=()=>"pasto2surf";const x=new a.MeshDepthMaterial({depthPacking:a.RGBADepthPacking});x.onBeforeCompile=c=>{Object.assign(c.uniforms,re),c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
${ze}
attribute vec4 aBlk;`).replace("#include <begin_vertex>",`${l}
  vec3 transformed = p2P - vec3(0.0, (1.0 - p2e) * 0.2, 0.0);`)},x.customProgramCacheKey=()=>"pasto2surfD";for(const c of We){const r=c.sub,n=new a.InstancedBufferGeometry,t=[],d=[];for(let o=0;o<=r;o++)for(let i=0;i<=r;i++)t.push(i/r,0,o/r);for(let o=0;o<r;o++)for(let i=0;i<r;i++){const g=o*(r+1)+i,y=g+r+1;d.push(g,y,g+1,g+1,y,y+1)}n.setAttribute("position",new a.Float32BufferAttribute(t,3)),n.setAttribute("normal",new a.Float32BufferAttribute(t.map((o,i)=>i%3===1?1:0),3)),n.setIndex(d);const p=new a.InstancedBufferAttribute(new Float32Array(c.max*4),4);p.setUsage(a.DynamicDrawUsage),n.setAttribute("aBlk",p),n.instanceCount=0;const u=new a.Mesh(n,s);u.customDepthMaterial=x,u.frustumCulled=!1,u.castShadow=!0,u.receiveShadow=!0,u.name="pasto2Surf"+r,b||(u.onBeforeRender=ve),te.add(u),W.push({mesh:u,attr:p,max:c.max,d:c.d,n:0})}}function Re(e,l){const s=e.K,x=e.w,c=Math.round(Math.sqrt(s)),r=new a.InstancedBufferAttribute(new Float32Array(e.max*4),4,!1,s);r.setUsage(a.DynamicDrawUsage);const n=new a.InstancedBufferGeometry,t=[],d=[];for(let o=0;o<=2;o++)for(const i of[-.5,.5])t.push(i,o/2,0);for(let o=0;o<2;o++){const i=o*2;d.push(i,i+1,i+2,i+1,i+3,i+2)}n.setAttribute("position",new a.Float32BufferAttribute(t,3)),n.setAttribute("normal",new a.Float32BufferAttribute(t.map((o,i)=>i%3===1?1:0),3)),n.setIndex(d),n.setAttribute("aBlk",r),n.instanceCount=0;const p=new a.MeshStandardMaterial({roughness:1,metalness:0,envMapIntensity:.3,side:a.DoubleSide});p.onBeforeCompile=o=>{Object.assign(o.uniforms,re,{uK:{value:s},uG:{value:c},uLod:{value:new a.Vector4(e.in0,e.in1,e.out0,e.out1)}}),o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
${ze}
attribute vec4 aBlk;
uniform float uK;
uniform float uG;
uniform vec4 uLod;
varying vec3 vP2c;`).replace("#include <beginnormal_vertex>",`
  float fid = float(gl_InstanceID) - floor(float(gl_InstanceID) / uK) * uK;
  // (§24) una RED de pajitas que se corre con el pasto: cada pajita es de un punto K de la red de todo el mapa (celdas de cs) y está en
  // (K + r)·cs + corrimiento; esta celda dibuja la pajita K = su índice − ⌊corrimiento / cs⌋ (al pasar una celda la toma la de al lado:
  // cada pajita se mueve continua)
  vec2 cell = vec2(mod(fid, uG), floor(fid / uG));
  float cs = uBS / uG;
  vec2 gI = floor((aBlk.xy - uRegion.xy) / cs + 0.5) + cell;
  vec2 o = p2off(aBlk.xy + (cell + 0.5) * cs);
  vec2 K = gI - floor(o / cs);
  vec4 r = p2hash4(K.x + 0.5, K.y + uK * 0.013);
  vec4 r2 = p2hash4(K.x * 1.37 + 11.3, K.y + 7.1 + uK * 0.013);
  vec2 xz = uRegion.xy + (K + r.xy) * cs + o;
  float hr = p2dep(xz), m = p2mass(hr);
  // cuántas pajitas a esta densidad; de lejos menos (parejo) y cada juego entra y se va de a una pajita, cada una a su distancia
  // (2026-10-22: antes cambiaba de golpe por baldosa y se cortaba a los 24 m)
  float dist = length(cameraPosition.xz - xz);
  float lodK = smoothstep(uLod.x, uLod.y, dist) * (1.0 - smoothstep(uLod.z, uLod.w, dist))
    * (1.0 - ${Me[2].toFixed(2)} * smoothstep(${Me[0].toFixed(1)}, ${Me[1].toFixed(1)}, dist));
  float need = clamp(pow(m / ${ee.ref.toFixed(1)}, 0.62), 0.0, 1.0);
  // (§24) la capa fina, sólo pajitas: tantas como las que volaban (una cada ~0,042 de masa; 1024 por m² a need 1)
  float thin = 1.0 - smoothstep(70.0, 150.0, m);
  need = max(need, min(1.0, m / 43.0) * thin);
  need *= lodK * uAreaK;
  vec3 objectNormal = vec3(0.0, 1.0, 0.0);
  vec3 p2P = vec3(0.0, -1000.0, 0.0);
  vP2c = vec3(0.0);
  if (r.z < need && m > 2.0) {
    float H = p2h(hr), d = 0.08;
    // pendiente: con lecturas bilineales (más baratas; el lomo ya es suave)
    P2XZ = xz + vec2(d, 0.0); float hpx = p2h(textureLod(uClipH, p2uv(P2XZ), 0.0).r * ${ne.toFixed(3)});
    P2XZ = xz - vec2(d, 0.0); float hmx = p2h(textureLod(uClipH, p2uv(P2XZ), 0.0).r * ${ne.toFixed(3)});
    P2XZ = xz + vec2(0.0, d); float hpz = p2h(textureLod(uClipH, p2uv(P2XZ), 0.0).r * ${ne.toFixed(3)});
    P2XZ = xz - vec2(0.0, d); float hmz = p2h(textureLod(uClipH, p2uv(P2XZ), 0.0).r * ${ne.toFixed(3)});
    float hx = (hpx - hmx) / (2.0 * d), hz = (hpz - hmz) / (2.0 * d);
    vec3 nS = normalize(vec3(-hx, 1.0, -hz));
    float base = p2base(xz);
    // un poco metidas en el volumen: lo de adentro, más hundido y más oscuro
    float dep = H * pow(r2.x, 2.6) * ${ee.vol.toFixed(2)};
    float y = base + H - dep - 0.004;
    // dirección: al azar, o PEINADA donde pasó el rastrillo
    float ang = r.w * 6.2831853;
    vec2 dd = vec2(cos(ang), sin(ang));
    vec4 fl = textureLod(uP2Flow, p2uv(xz), 0.0);
    vec2 fd = fl.rg * 2.0 - 1.0;
    float fs = fl.b * step(0.1, length(fd));
    if (fs > 0.0) { fd = normalize(fd); if (dot(fd, dd) < 0.0) fd = -fd; float ja = (r2.y - 0.5) * 0.55; fd = vec2(fd.x * cos(ja) - fd.y * sin(ja), fd.x * sin(ja) + fd.y * cos(ja)); dd = normalize(mix(dd, fd, fs * 0.88)); }
    // largo y ancho (de lejos, más anchas: no se vuelven polvo)
    float big = step(0.88, r2.z);
    float len = (big > 0.5 ? 0.11 + 0.09 * r2.w : 0.03 + 0.07 * r2.w * r2.w) * ${ee.len.toFixed(2)};
    float wid = (0.0032 + 0.0034 * r.x) * ${(ee.wid*x).toFixed(2)} * (1.0 + max(0.0, dist - 3.5) * 0.1);
    len *= (1.0 + max(0.0, dist - 9.0) * 0.04) * (1.0 - 0.3 * thin); // (§24: lo fino es lo de la tanza, que pica más corto)
    // acostadas sobre el lomo; algunas asoman (paradas), más en el volumen
    float poke = step(0.83, r2.y) * (0.35 + 0.65 * r.y);
    float tilt = poke > 0.0 ? poke * 1.0 : (r.y - 0.35) * 0.3;
    vec3 D = normalize(vec3(dd.x, hx * dd.x + hz * dd.y, dd.y));
    D = normalize(D * cos(tilt) + nS * sin(tilt));
    vec3 Sd = normalize(cross(D, nS) + nS * (r2.w - 0.5) * 0.9);
    float u = position.y;
    vec3 root = vec3(xz.x, y, xz.y) - D * len * 0.5;
    float arch = (r.x - 0.3) * 0.22 * len;
    // el viento mueve lo que asoma
    float sw = poke * u * u * uP2Wind.z * (0.025 * sin(uP2T * 2.3 + dot(xz, vec2(1.7, 1.3)) * 3.0) + 0.012);
    p2P = root + D * len * u + nS * arch * 4.0 * u * (1.0 - u) + Sd * wid * position.x * (1.0 - 0.55 * u * u) + vec3(uP2Wind.x, 0.0, uP2Wind.y) * sw;
    objectNormal = normalize(mix(nS, vec3(0.0, 1.0, 0.0), 0.45) + cross(Sd, D) * 0.15);
    // color: el del pasto tirado (fresco → seco) con su tono; la base más oscura; las de adentro, en sombra
    vec3 c = p2col(xz) * (0.72 + 0.5 * r2.z);
    if (r.w < 0.09) c = mix(c, vec3(0.30, 0.25, 0.12), 0.55);
    else if (r2.x > 0.86) c = mix(c, vec3(0.26, 0.42, 0.10), 0.35);
    float ao = 1.0 - 0.6 * clamp(dep / max(0.02, H * 0.6), 0.0, 1.0);
    vP2c = c * mix(0.72, 1.06, u) * ao * 1.2;
  }`).replace("#include <begin_vertex>","vec3 transformed = p2P;"),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vP2c;`).replace("#include <normal_fragment_begin>",a.ShaderChunk.normal_fragment_begin.replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;","float faceDirection = 1.0;")).replace("#include <map_fragment>","diffuseColor.rgb = vP2c;").replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  totalEmissiveRadiance += diffuseColor.rgb * 0.26;`)},p.customProgramCacheKey=()=>"pasto2straw"+l;const u=new a.Mesh(n,p);return u.frustumCulled=!1,u.castShadow=!1,u.receiveShadow=!0,u.name="pasto2Straws",b||(u.onBeforeRender=ve),te.add(u),{mesh:u,attr:r,K:s,max:e.max,d0:e.in0-.25,d1:e.out1+.25,n:0}}const V=Ye.map((e,l)=>Re(e,"a"+l)),ie=S/m.size,xe=m.size/S;function Te(e,l,s,x,c,r,n,t,d){const p=n+Math.max(t,d)+xe,u=Math.max(0,Math.floor((e-p-m.minX)*ie)),o=Math.min(S-1,Math.ceil((e+p-m.minX)*ie)),i=Math.max(0,Math.floor((l-p-m.minZ)*ie)),g=Math.min(S-1,Math.ceil((l+p-m.minZ)*ie)),y=Math.round((c*.5+.5)*255),R=Math.round((r*.5+.5)*255);for(let C=i;C<=g;C++)for(let k=u;k<=o;k++){const T=m.minX+(k+.5)*xe-e,I=m.minZ+(C+.5)*xe-l,O=T*s+I*x,Q=T*c+I*r;if(Math.abs(O)>n||Q<-t||Q>d)continue;const Y=(C*S+k)*4;w[Y]=y,w[Y+1]=R,w[Y+2]=255}_=!0}const se=E/m.size,oe=m.size/E,he=(e,l,s)=>{const x=Math.min(1,Math.max(0,(s-e)/(l-e)));return x*x*(3-2*x)};function Ne(e,l,s,x,c,r,n,t){if(!(Math.abs(t)>1e-6))return;const d=n*1.35+.75,p=Math.max(0,Math.floor((e-d-m.minX)*se)),u=Math.min(E-1,Math.ceil((e+d-m.minX)*se)),o=Math.max(0,Math.floor((l-d-m.minZ)*se)),i=Math.min(E-1,Math.ceil((l+d-m.minZ)*se));for(let g=o;g<=i;g++)for(let y=p;y<=u;y++){const R=m.minX+(y+.5)*oe-e,C=m.minZ+(g+.5)*oe-l,k=Math.abs(R*s+C*x),T=R*c+C*r;if(T<-oe||T>.7||k>n*1.35)continue;const I=(1-he(.22,.7,T))*(1-he(n*.85,n*1.35,k))*he(-oe,oe*.5,T);if(I<=0)continue;const O=(g*E+y)*2;M[O]+=c*t*I,M[O+1]+=r*t*I}H=!0,me=!0}const ge=new Uint8Array(v*v),ye=new Uint8Array(v*v);let le=1e9,ce=0;const Se=new Int32Array(h*h);function De(e,l,s,x){const c=j.draw||j.data;for(let r=l;r<=x;r++)for(let n=e;n<=s;n++){let t=0;const d=r*q*U+n*q;for(let p=0;p<q;p++){const u=d+p*U;for(let o=0;o<q;o++){const i=c[u+o];i>t&&(t=i)}}ge[r*v+n]=t}for(let r=Math.max(0,l-1);r<=Math.min(v-1,x+1);r++)for(let n=Math.max(0,e-1);n<=Math.min(v-1,s+1);n++){let t=0;for(let d=Math.max(0,r-1);d<=Math.min(v-1,r+1);d++)for(let p=Math.max(0,n-1);p<=Math.min(v-1,n+1);p++){const u=ge[d*v+p];u>t&&(t=u)}ye[r*v+n]=t}}function Ie(){De(0,0,v-1,v-1),Ae()}const J=j.p2Tiles,je=j.tileN||0,ue=(j.tileSize||32)/q;function Xe(){if(!(!J||!j.p2Any)){j.p2Any=!1;for(let e=0;e<J.length;e++){if(!J[e])continue;J[e]=0;const l=e%je*ue,s=(e/je|0)*ue;De(l,s,l+ue-1,s+ue-1)}Ae()}}function Ae(){ce=0;for(let e=0;e<h;e++)for(let l=0;l<h;l++){let s=!1;for(let x=0;x<P&&!s;x++)for(let c=0;c<P;c++)if(ye[(e*P+x)*v+l*P+c]>=3){s=!0;break}s&&(Se[ce++]=e*h+l)}}const Be=new a.Box3,_e=new a.Vector3,ke=new a.Vector3;let Ke=0,Le={blocks:0};function Ze(e){Ke+=e,re.uP2T.value=Ke,le+=e,le>2?(le=0,Ie(),J&&(J.fill(0),j.p2Any=!1)):Xe(),_&&(L.needsUpdate=!0,_=!1),H&&($.needsUpdate=!0,H=!1)}const fe=h*h,$e=new Float64Array(fe);function Ee(){b&&(b.updateMatrixWorld(),ve(null,null,b));let e=0;for(let t=0;t<ce;t++){const d=Se[t],p=d%h,u=d/h|0,o=m.minX+p*A,i=m.minZ+u*A,g=o+A/2,y=i+A/2;if(Fe){const C=f.heightAt(g,y);if(_e.set(o-.2,C-1.5,i-.2),ke.set(o+A+.2,C+1.8,i+A+.2),Be.set(_e,ke),!Pe.intersectsBox(Be))continue}const R=Math.hypot(ae.x-g,ae.z-y)-A*.75;R>He||($e[e++]=Math.floor(Math.max(0,R)*8)*fe+d)}const l=$e.subarray(0,e);l.sort();for(const t of W)t.n=0;for(const t of V)t.n=0;const s=W.length,x=V.length,c=V[x-1].d1;for(let t=0;t<e;t++){const d=l[t],p=d%fe,u=p%h,o=p/h|0,i=Math.floor(d/fe)/8;for(let g=0;g<P;g++)for(let y=0;y<P;y++){const R=u*P+y,C=o*P+g,k=C*v+R,T=ye[k]>=Je,I=ge[k]>=3&&i<c;if(!T&&!I)continue;const O=m.minX+R*z,Q=m.minZ+C*z,Y=Math.hypot(ae.x-O-z/2,ae.z-Q-z/2);if(T){let N=0;for(;N<s-1&&Y>=W[N].d;)N++;const F=W[N];if(F.n<F.max){const X=F.attr.array,Z=F.n*4;X[Z]=O,X[Z+1]=Q,X[Z+2]=k,X[Z+3]=1,F.n++}}if(!I)continue;const Ge=k%997;for(let N=0;N<x;N++){const F=V[N];if(Y<F.d0||Y>F.d1||F.n>=F.max)continue;const X=F.attr.array,Z=F.n*4;X[Z]=O,X[Z+1]=Q,X[Z+2]=Ge+(N===1?.5:N*.25),X[Z+3]=1,F.n++}}}const r=t=>{t.mesh.geometry.instanceCount=t.n*(t.K||1),t.n&&(t.attr.clearUpdateRanges(),t.attr.addUpdateRange(0,t.n*4),t.attr.needsUpdate=!0)};W.forEach(r),V.forEach(r);let n=0;for(const t of V)n+=t.n*t.K;Le={blocks:ce,drawn:e,surf:W.map(t=>t.n),straw:V.map(t=>t.n),straws:n,lod:"a"}}function Ue(){for(let e=0;e<S*S;e++)w[e*4]=128,w[e*4+1]=128,w[e*4+2]=0;_=!0,le=1e9,me&&(M.fill(0),H=!0,me=!1)}return{update:Ze,draw:Ee,flowStamp:Te,offStamp:Ne,reset:Ue,stats:()=>Le}}export{nt as createPasto2};
