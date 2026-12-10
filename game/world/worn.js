import*as l from"three";import{NOISE_GLSL as C}from"./gfx.js";import{wood as B,wildGrass as O,WOOD_SCALE_U as T,WOOD_SCALE_V as G}from"./textures.js";import{SHARED as M,WIND_GLSL as H,a2cFragment as D}from"./gfx.js";const V={BOARD:0,PLAIN:1,POST:2,GATE:3,SHED:4,BATTEN:5,TRIM:6,DOOR:7,BARN:8,DECK:9},j=.0762,$=(a,e,r,n={})=>({phase:a*10+Math.min(.999,Math.max(0,e)),sway:r,...n});let F=null,P=null,q=null;const W=`
float wAAk(vec2 q) { return 1.0 - smoothstep(0.45, 0.9, max(fwidth(q.x), fwidth(q.y))); }
float wNoiseAA(vec2 q, float k) { return mix(0.5, wNoise(q), k); }
float wFbmAA(vec2 p, float fw) {
  float s = 0.0, a = 0.5, kv = 0.0;
  for (int i = 0; i < 4; i++) { float k = 1.0 - smoothstep(0.45, 0.9, fw); s += a * k * (wNoise(p) - 0.5); kv += a * a * k * k; p = p * 2.03 + 17.1; fw *= 2.03; a *= 0.5; }
  return 0.5 + s / 0.9375 * min(1.6, 0.576 / sqrt(kv + 1e-4));
}
float wFw(vec2 q) { return max(fwidth(q.x), fwidth(q.y)); }
`;function Z(){if(F)return F;const a=B(),e=new l.MeshStandardMaterial({vertexColors:!0,map:a.map,normalMap:a.normal,normalScale:new l.Vector2(.85,.85),roughness:.9,metalness:0,envMapIntensity:.85}),r={uWoodScale:{value:new l.Vector2(1/T,1/G)},uPaintA:{value:new l.Color(.2,.27,.19)},uPaintB:{value:new l.Color(.55,.54,.48)},uPaintC:{value:new l.Color(.42,.07,.04)}};return e.userData.uniforms=r,e.onBeforeCompile=n=>{Object.assign(n.uniforms,r),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
attribute float aSway;
attribute float aPhase;
uniform vec2 uWoodScale;
varying vec3 vWPos;
varying vec3 vWNrm;
varying vec2 vLoc;
varying float vFlag;
varying float vSeed;
varying float vKind;
varying float vGround;`).replace("#include <uv_vertex>",`#include <uv_vertex>
  {
    float fl = step(5.0, uv.x);
    vFlag = fl;
    vLoc = vec2(uv.x - 10.0 * fl, uv.y);
    vKind = floor(aPhase * 0.1 + 0.0001);
    vSeed = aPhase - vKind * 10.0;
    vGround = aSway;
    vec2 tuv = vLoc * uWoodScale + vec2(fract(vSeed * 13.73), fract(vSeed * 7.31 + 0.21));
    vMapUv = tuv;
    vNormalMapUv = tuv;
  }`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
  vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vWNrm = normalize(mat3(modelMatrix) * objectNormal);`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 uPaintA;
uniform vec3 uPaintB;
uniform vec3 uPaintC;
varying vec3 vWPos;
varying vec3 vWNrm;
varying vec2 vLoc;
varying float vFlag;
varying float vSeed;
varying float vKind;
varying float vGround;
${C}
${W}
float wFbm2(vec2 p) { return wNoise(p) * 0.65 + wNoise(p * 2.07 + 11.3) * 0.35; }
float wPaintK = 0.0;
float wRough = 0.0;
// clavo en c: cabeza (se apaga de lejos para que no titile), aureola de óxido y chorreadura hacia abajo
void wNail(inout vec3 col, vec2 p, vec2 c, float h, float rk) {
  vec2 d = p - c;
  float r = length(d);
  float below = -d.y;
  float len = 0.05 + 0.24 * h;
  float wid = 0.0022 + 0.0085 * clamp(below / len, 0.0, 1.0);
  float s = exp(-(d.x * d.x) / (wid * wid)) * smoothstep(-0.002, 0.008, below) * (1.0 - smoothstep(len * 0.25, len, below));
  vec2 dq = vec2(p.x * 260.0, p.y * 32.0);
  s *= 0.5 + 0.5 * wNoiseAA(dq, wAAk(dq));
  float halo = 1.0 - smoothstep(0.003, 0.012, r);
  col = mix(col, col * vec3(0.62, 0.38, 0.22), clamp(s * 0.9 + halo * 0.55, 0.0, 1.0) * rk);
  float fw = fwidth(r) + 1e-5;
  float head = (1.0 - smoothstep(0.0045 - fw, 0.0045 + fw, r)) * clamp(0.006 / fw, 0.0, 1.0);
  float hole = step(h, 0.08); // a alguno se le salió el clavo: queda el agujero
  vec3 hc = mix(vec3(0.42, 0.41, 0.39), vec3(0.16, 0.11, 0.08), rk);
  hc *= 0.75 + 0.55 * smoothstep(0.004, 0.0, length(d - vec2(-0.0013, 0.0013)));
  hc = mix(hc, vec3(0.03), hole);
  col = mix(col, hc, head * (1.0 - hole * 0.4));
}
void wornColor(inout vec3 col, vec3 vc) {
  float kind = vKind, seed = vSeed;
  vec2 p = vLoc;
  bool flag = vFlag > 0.5;
  float h = vWPos.y - vGround;                     // altura sobre el suelo
  vec2 wq = vec2(vWPos.x + vWPos.z, vWPos.y);       // "a lo largo" de una pared alineada a los ejes
  float n1 = wNoise(wq * vec2(7.0, 9.0));
  bool painted = flag && kind > 3.5;
  // ── pintura descascarada ──
  if (painted) {
    vec3 pc = kind == 6.0 ? uPaintB : (kind == 8.0 ? uPaintC : uPaintA);
    float th = kind == 7.0 ? 0.58 : (kind == 6.0 ? 0.64 : 0.68);
    // 2026-10-03: antes las manchas salían parejas en toda la pared (parecía una vaca); ahora la pintura se pierde por ZONAS
    // (las castigadas por el agua y el sol, y abajo), en tiras a lo largo de la veta, y la madera que queda al aire es gris
    // de intemperie, no marrón nueva.
    vec2 pq = vec2(p.x * 24.0 + seed * 19.0, p.y * 3.4 + seed * 7.0);
    float pn = wFbmAA(pq, wFw(pq));
    float big = wFbm(wq * vec2(1.1, 1.6) + 4.2);
    float low = 1.0 - smoothstep(0.0, 0.75, h);
    float x = pn * 0.8 + (big - 0.5) * 0.6 + 0.1 + low * 0.24;
    float aw = fwidth(x);
    float peel = smoothstep(th - 0.015 - aw, th + 0.015 + aw, x);
    float lip = smoothstep(th - 0.05 - aw, th - 0.012, x) * (1.0 - peel);
    vec2 fq = p * vec2(60.0, 14.0) + seed * 5.0;
    vec3 paint = pc * vc * (0.84 + 0.3 * wNoiseAA(fq, wAAk(fq))) * (0.92 + 0.22 * big); // desteñido desparejo
    paint = mix(paint, paint * 1.18 + 0.01, lip);
    vec3 bare = mix(col, vec3(dot(col, vec3(0.333))) * vec3(1.06, 1.0, 0.9) * 1.25, 0.6) * 0.92;      // madera gris al aire
    col = mix(bare, paint, 1.0 - peel);
    wPaintK = 1.0 - peel;
    wRough = -0.16 * wPaintK;
  }
  // ── clavos ──
  if (flag) {
    float fresh = step(0.9, seed) * step(kind, 0.5); // tablas nuevas del cerco: clavos brillantes, sin óxido
    float rk = mix(1.0, 0.12, fresh);
    if (kind == 0.0 || kind == 2.0 || kind == 3.0 || kind == 7.0 || kind == 9.0) {
      vec2 rows = (kind == 0.0 || kind == 9.0) ? vec2(-0.33, -1.45) : (kind == 2.0 ? vec2(-0.38, -1.50) : (kind == 3.0 ? vec2(-0.25, -1.42) : vec2(-0.30, -1.52)));
      float cx = kind == 2.0 ? 0.027 : (kind == 7.0 ? 0.06 : 0.032);
      float ry = p.y > rows.x - 0.34 ? rows.x : rows.y;
      float sx = p.x > 0.0 ? 1.0 : -1.0;
      float hh = wHash(vec2(seed * 97.0 + sx * 3.1, ry * 11.0));
      vec2 c = vec2(sx * cx + (hh - 0.5) * 0.012, ry + (wHash(vec2(hh * 31.0, seed)) - 0.5) * 0.016);
      wNail(col, p, c, hh, rk);
    } else if (kind == 5.0 || kind == 6.0) {
      float st = kind == 5.0 ? 0.42 : 0.55;
      float ry = ceil((p.y - 0.12 - 0.012) / st) * st + 0.12;
      float hh = wHash(vec2(seed * 41.0, ry * 7.0));
      wNail(col, p, vec2((hh - 0.5) * 0.008, ry), hh, rk);
    }
  }
  // ── grietas desde la punta (tablas) y rajaduras de los postes ──
  if ((kind == 0.0 || kind == 3.0 || kind == 2.0 || kind == 9.0) && wHash(vec2(seed * 91.0, 3.0)) < 0.5) {
    float cx = (wHash(vec2(seed * 53.0, 7.0)) - 0.5) * (kind == 2.0 ? 0.05 : 0.08);
    float clen = kind == 2.0 ? 0.3 + 0.9 * wHash(vec2(seed * 17.0, 1.0)) : 0.06 + 0.45 * wHash(vec2(seed * 17.0, 1.0));
    float dd = abs(p.x - cx - 0.003 * sin(p.y * 37.0 + seed * 10.0));
    float fw = fwidth(p.x) + 1e-5;
    float crack = (1.0 - smoothstep(0.0005, 0.0005 + fw * 1.5, dd)) * smoothstep(-clen, -clen * 0.3, p.y) * min(1.0, 0.0025 / fw);
    col *= 1.0 - 0.7 * crack;
  }
  // ── líquenes (madera sin pintar) ──
  if (!painted) {
    float ln = wFbm2(p * vec2(9.0, 6.0) + seed * 13.0 + 5.0);
    float lw = fwidth(ln);
    float lich = smoothstep(0.78 - lw, 0.86 + lw, ln) * (0.45 + 0.55 * smoothstep(0.3, 1.2, h));
    vec2 lq = p * vec2(70.0, 55.0) + seed * 3.0;
    lich *= smoothstep(0.35, 0.75, wNoiseAA(lq, wAAk(lq))); // salpicado, no manchas lisas
    col = mix(col, vec3(0.36, 0.38, 0.31) * (0.8 + 0.4 * n1), lich * 0.22);
    // punta de las tablas: la veta de la punta chupa agua (más oscura)
    if (kind == 0.0 || kind == 3.0 || kind == 9.0) col *= 1.0 - 0.22 * smoothstep(-0.05, 0.0, p.y);
  }
  // ── musgo y mugre en las caras de arriba (tapas, travesaños) ──
  float up = smoothstep(0.55, 0.92, vWNrm.y);
  if (up > 0.0 && kind != 9.0) {
    float mn = wFbm2(vWPos.xz * 7.0 + 1.3);
    col *= 1.0 - 0.18 * up;
    col = mix(col, vec3(0.11, 0.13, 0.05) * (0.7 + 0.6 * mn), up * smoothstep(0.42, 0.7, mn) * 0.7);
  }
  // ── humedad, salpicaduras de barro y verdín al pie ──
  if (h < 0.6) {
    float n2 = wFbm2(wq * vec2(3.1, 4.3) + 3.7);
    float wet = 1.0 - smoothstep(0.0, 0.14 + 0.16 * n2, h);
    vec2 sq = wq * vec2(40.0, 34.0);
    float splash = (1.0 - smoothstep(0.04, 0.45, h)) * smoothstep(0.55, 0.78, wNoiseAA(sq, wAAk(sq)));
    col *= 1.0 - 0.2 * splash;
    col = mix(col, col * vec3(0.52, 0.6, 0.38), wet * 0.85);
    float moss = wet * smoothstep(0.42, 0.62, wFbm2(wq * vec2(5.0, 13.0) + 9.1));
    col = mix(col, vec3(0.075, 0.1, 0.035), moss * 0.75);
    wRough += 0.06 * wet;
  }
}`).replace("#include <color_fragment>",`#include <color_fragment>
  wornColor(diffuseColor.rgb, vColor);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor + wRough, 0.05, 1.0);`).replace("#include <normal_fragment_maps>",l.ShaderChunk.normal_fragment_maps.replace("mapN.xy *= normalScale;","mapN.xy *= normalScale * (1.0 - 0.8 * wPaintK);"))},e.customProgramCacheKey=()=>"cp_wornwood",e.userData.groundSway=!0,F=e,e}function J(){if(P)return P;const a=new l.MeshStandardMaterial({vertexColors:!0,roughness:.5,metalness:.6,envMapIntensity:1,side:l.DoubleSide});return a.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute float aSway;
attribute float aPhase;
varying vec2 vRLoc;
varying float vREave;
varying float vRSeed;
varying vec3 vRNrm;`).replace("#include <uv_vertex>",`#include <uv_vertex>
  vRLoc = uv; vREave = aSway; vRSeed = aPhase;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
  vRNrm = normalize(mat3(modelMatrix) * objectNormal);`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vRLoc;
varying float vREave;
varying float vRSeed;
varying vec3 vRNrm;
${C}
${W}
float rRust = 0.0;
float rAA = 1.0;`).replace("#include <color_fragment>",`#include <color_fragment>
  {
    vec2 p = vRLoc;
    const float P = ${j.toFixed(4)};
    float ph = p.x / P;
    float aa = clamp(1.4 - fwidth(ph) * 1.6, 0.0, 1.0);          // de lejos se apagan los detalles finos
    float trough = mix(0.5, 0.5 - 0.5 * sin(6.2831853 * ph), aa); // 1 = valle (por donde corre el agua)
    float age = wFbm(p * vec2(1.1, 1.6) + vRSeed * 17.0);
    vec2 kq = vec2(p.x * 17.0 + vRSeed * 31.0, p.y * 0.85 + 4.0);
    float stk = wFbmAA(kq, wFw(kq));
    rAA = 1.0 - smoothstep(0.12, 0.4, fwidth(ph)); // la onda mide menos de ~4 píxeles: se aplana la normal (normal_fragment_begin)
    float edge = smoothstep(vREave - 0.45, vREave, p.y);
    float r = age * 0.62 + stk * 0.55 + trough * 0.12 + edge * 0.42 - 0.14;
    // tornillos: aureola y lágrima de óxido hacia abajo
    float k = floor(ph);
    float c0 = k - mod(k - 1.0, 3.0);
    float u0 = P * (c0 + 0.25), u1 = P * (c0 + 3.25);
    float uc = abs(p.x - u0) < abs(p.x - u1) ? u0 : u1;
    float row = 0.12 + 0.82 * max(0.0, floor((p.y - 0.12 + 0.015) / 0.82));
    vec2 d = vec2(p.x - uc, p.y - row);
    float hs = wHash(vec2(uc * 13.0, row * 7.0) + vRSeed);
    float len = 0.08 + 0.32 * hs;
    float w = 0.004 + 0.011 * clamp(d.y / len, 0.0, 1.0);
    float tear = exp(-d.x * d.x / (w * w)) * smoothstep(-0.006, 0.012, d.y) * (1.0 - smoothstep(len * 0.3, len, d.y));
    float halo = 1.0 - smoothstep(0.008, 0.03, length(d));
    r += (tear * 0.55 * (0.6 + 0.4 * wNoise(p * vec2(200.0, 22.0))) + halo * 0.45) * aa;
    rRust = smoothstep(0.42, 0.62, r);
    float deep = smoothstep(0.62, 0.86, r);
    vec3 zinc = vec3(0.50, 0.52, 0.52) * (0.82 + 0.22 * mix(0.5, wNoise(p * 70.0), aa)) * (0.78 + 0.3 * age);
    vec3 rc = mix(vec3(0.40, 0.19, 0.08), vec3(0.19, 0.085, 0.04), deep) * (0.85 + 0.3 * wNoiseAA(p * vec2(40.0, 9.0), wAAk(p * vec2(40.0, 9.0))));
    vec3 col = mix(zinc, rc, rRust);
    col *= 1.0 - 0.24 * trough * (0.4 + 0.6 * stk);
    // líquen y mugre verdosa en el faldón que mira al norte, cerca del alero
    float north = smoothstep(0.05, 0.4, -vRNrm.z) * smoothstep(0.35, 0.8, p.y / max(vREave, 0.01));
    float lich = north * smoothstep(0.55, 0.7, wFbm(p * 4.0 + 7.0));
    col = mix(col, vec3(0.30, 0.32, 0.22), lich * 0.6);
    diffuseColor.rgb = col * vColor;
    if (!gl_FrontFacing) diffuseColor.rgb *= 0.5;
  }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = mix(mix(0.62, 0.4, rAA), 0.92, rRust);`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
  {
    vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
    vec2 dux = dFdx(vRLoc), duy = dFdy(vRLoc);
    vec3 tu = cross(dpy, normal) * dux.x + cross(normal, dpx) * duy.x;
    float tl = length(tu);
    if (tl > 1e-9 && rAA < 0.999) { tu /= tl; normal = normalize(mix(normal - tu * dot(normal, tu), normal, rAA)); }
  }`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
  metalnessFactor = mix(0.68, 0.05, rRust) * (gl_FrontFacing ? 1.0 : 0.4);`)},a.customProgramCacheKey=()=>"cp_rustroof",P=a,a}function Q(){if(q)return q;const a=new l.MeshStandardMaterial({map:O().map,vertexColors:!0,alphaTest:.45,side:l.DoubleSide,roughness:.9,metalness:0,envMapIntensity:.3});return a.alphaToCoverage=!0,a.onBeforeCompile=e=>{e.uniforms.uTime=M.uTime,e.uniforms.uWind=M.uWind,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
`+H.replace("attribute float aSway;","")+`
varying float vGH;`).replace("#include <begin_vertex>",`#include <begin_vertex>
  {
    float bend = uv.y * uv.y;
    vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
    transformed += windOffset(wp, bend * 0.2) + vec3(sin(uTime * 3.1 + wp.x * 2.0), 0.0, cos(uTime * 2.7 + wp.z * 2.0)) * 0.022 * bend;
    vGH = uv.y;
  }`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying float vGH;`).replace("#include <color_fragment>",`#include <color_fragment>
  diffuseColor.rgb *= 0.5 + 0.5 * smoothstep(0.0, 0.6, vGH);`).replace("#include <alphatest_fragment>",`
  #ifdef USE_ALPHATEST
  diffuseColor.a = clamp((diffuseColor.a - alphaTest) / max(fwidth(diffuseColor.a), 1e-4) + 0.5, 0.0, 1.0);
  if (diffuseColor.a < 0.02) discard;
  #endif`),D(e)},a.customProgramCacheKey=()=>"cp_weeds",q=a,a}function K(a,e,r={}){const n=a.length,w=r.front?10:0,k=r.back?10:0,i=r.sides?10:0,v=r.cf??1,p=r.cb??1,g=r.cs??1,d=[],m=[],c=[],h=[],A=[];let x;if(r.convex===!1){x=l.ShapeUtils.triangulateShape(a.map(([o,t])=>new l.Vector2(o,t)),[]);for(const o of x){const[t,s,u]=o.map(f=>a[f]);if((s[0]-t[0])*(u[1]-t[1])-(s[1]-t[1])*(u[0]-t[0])<0){const f=o[1];o[1]=o[2],o[2]=f}}}else{x=[];for(let o=1;o<n-1;o++)x.push([0,o,o+1])}if(r.front!==null){for(const[o,t]of a)d.push(o,t,e),m.push(0,0,1),c.push(o+w,t),h.push(v,v,v);for(const[o,t,s]of x)A.push(o,t,s)}if(r.back!==null){const o=d.length/3;for(const[t,s]of a)d.push(t,s,0),m.push(0,0,-1),c.push(-t+k,s),h.push(p,p,p);for(const[t,s,u]of x)A.push(o+t,o+u,o+s)}for(let o=0;o<n;o++){if(r.skip&&r.skip.includes(o))continue;const[t,s]=a[o],[u,f]=a[(o+1)%n],S=u-t,_=f-s,R=Math.hypot(S,_)||1,L=_/R,E=-S/R,b=d.length/3;d.push(t,s,0,u,f,0,u,f,e,t,s,e);for(let N=0;N<4;N++)m.push(L,E,0),h.push(g,g,g);Math.abs(_)>=Math.abs(S)?c.push(.5+i,s,.5+i,f,.5+e+i,f,.5+e+i,s):c.push(t+i,s+.5,u+i,f+.5,u+i,f+.5+e,t+i,s+.5+e),A.push(b,b+1,b+2,b,b+2,b+3)}const y=new l.BufferGeometry;return y.setAttribute("position",new l.Float32BufferAttribute(d,3)),y.setAttribute("normal",new l.Float32BufferAttribute(m,3)),y.setAttribute("uv",new l.Float32BufferAttribute(c,2)),y.setAttribute("color",new l.Float32BufferAttribute(h,3)),y.setIndex(A),y}const X=(a,e,r,n,w)=>K([[-a/2,e],[a/2,e],[a/2,r],[-a/2,r]],n,w);function Y(a,e,r=0){const n=[],w=[],k=[],i=[];for(let p=0;p<3;p++){const g=r+p*Math.PI/3,d=Math.cos(g)*a,m=Math.sin(g)*a,c=n.length/3;n.push(-d,0,-m,d,0,m,d,e,m,-d,e,-m),w.push(0,0,1,0,1,1,0,1);for(let h=0;h<4;h++)k.push(0,1,0);i.push(c,c+1,c+2,c,c+2,c+3)}const v=new l.BufferGeometry;return v.setAttribute("position",new l.Float32BufferAttribute(n,3)),v.setAttribute("uv",new l.Float32BufferAttribute(w,2)),v.setAttribute("normal",new l.Float32BufferAttribute(k,3)),v.setIndex(i),v}export{V as KIND,j as ROOF_P,X as bar,K as prism,J as rustRoof,Y as tuftGeo,Q as weedsMaterial,$ as wood,Z as wornWood};
