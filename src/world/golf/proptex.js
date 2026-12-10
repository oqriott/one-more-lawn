import*as l from"three";import{clamp as G}from"../../util/math.js";import{NOISE_GLSL as T,a2cFragment as B}from"../gfx.js";import{rustRoof as L}from"../worn.js";import{FAC_N as w,SIGN_W as E,SIGN_H as R,TILE_U as W,TILE_V as q}from"./clubplan.js";import{getLang as U,onLangChange as F}from"../../i18n.js";function x(i,e,c,{srgb:r=!0,repeat:s=!1}={}){const a=new Uint8Array(i*e*4);for(let f=0;f<i*e;f++)a[f*4]=c[0],a[f*4+1]=c[1],a[f*4+2]=c[2],a[f*4+3]=255;const n=new l.DataTexture(a,i,e,l.RGBAFormat);return r&&(n.colorSpace=l.SRGBColorSpace),n.wrapS=n.wrapT=s?l.RepeatWrapping:l.ClampToEdgeWrapping,n.generateMipmaps=!0,n.minFilter=l.LinearMipmapLinearFilter,n.magFilter=l.LinearFilter,n.anisotropy=8,n.needsUpdate=!0,n}function I(i,{srgb:e=!0,repeat:c=!1}={}){const r=new l.CanvasTexture(i);return e&&(r.colorSpace=l.SRGBColorSpace),r.wrapS=r.wrapT=c?l.RepeatWrapping:l.ClampToEdgeWrapping,r.anisotropy=8,r.generateMipmaps=!0,r.minFilter=l.LinearMipmapLinearFilter,r.magFilter=l.LinearFilter,r}const Q=.5;function D(i){const e=i.getContext("2d"),c=256,r=12,s=c/r;e.clearRect(0,0,c,c),e.strokeStyle="rgba(34,34,30,1)",e.lineWidth=3.2;for(let a=-r;a<=r*2;a++)e.beginPath(),e.moveTo(a*s,0),e.lineTo(a*s+c,c),e.stroke(),e.beginPath(),e.moveTo(a*s,0),e.lineTo(a*s-c,c),e.stroke();e.fillStyle="rgba(30,30,26,1)";for(let a=0;a<=2*r;a++)for(let n=0;n<=2*r;n++)(a+n)%2===0&&(e.beginPath(),e.arc(a*s/2,n*s/2,2.6,0,Math.PI*2),e.fill())}let _=null,z=null;function A(){if(_)return _;const i=x(w,w,[205,190,156]),e=x(w/2,w/2,[128,128,255],{srgb:!1}),c=x(512,512,[147,80,58],{repeat:!0}),r=x(512,512,[128,128,255],{srgb:!1,repeat:!0}),s=x(E,R,[216,210,192]),a=document.createElement("canvas");a.width=a.height=256,D(a);const n=I(a,{repeat:!0});n.colorSpace=l.SRGBColorSpace;const f=t=>new l.MeshStandardMaterial({vertexColors:!0,roughness:.85,metalness:0,envMapIntensity:.6,...t}),u=f({map:i,normalMap:e,normalScale:new l.Vector2(1.1,1.1),roughness:.93});u.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGpW;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vGpW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vGpW;
`+T).replace("#include <map_fragment>",`#include <map_fragment>
  {
    vec3 q = vGpW * 31.0;
    float gr = wNoise(q.xy + q.z * 0.7) * 0.6 + wNoise(q.zy * 2.3 + q.x * 0.5) * 0.4;
    float fw = clamp(1.6 - length(fwidth(q.xy)) * 1.2, 0.0, 1.0); // de lejos se apaga (no titila)
    diffuseColor.rgb *= 1.0 + (gr - 0.5) * 0.16 * fw;
  }`)},u.customProgramCacheKey=()=>"gp_wall";const y=f({map:c,normalMap:r,normalScale:new l.Vector2(1.4,1.4),roughness:.82,envMapIntensity:.5}),m=f({map:s,roughness:.7,envMapIntensity:.55}),h=f({roughness:.22,envMapIntensity:1}),o=f({roughness:.6,metalness:.2,envMapIntensity:.7});o.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vPmW; varying vec2 vPmK;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vPmW = (modelMatrix * vec4(transformed, 1.0)).xyz; vPmK = uv;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vPmW; varying vec2 vPmK;
float pmR = 0.0;
`+T).replace("#include <color_fragment>",`#include <color_fragment>
  {
    vec3 p = vPmW;
    float sd = vPmK.y * 17.0;
    float n = wNoise(p.xz * 3.3 + p.y * 4.1 + sd) * 0.55 + wNoise(vec2(p.x + p.z, p.y) * 13.0 + sd) * 0.45;
    float st = wNoise(vec2((p.x - p.z) * 31.0 + sd, p.y * 2.2));
    float x = n * 0.8 + st * 0.2 + vPmK.x * 0.7 - 0.55;
    float fw = fwidth(x) + 1e-4;
    pmR = smoothstep(0.42 - fw, 0.5 + fw, x);
    vec3 rc = mix(vec3(0.36, 0.17, 0.07), vec3(0.17, 0.08, 0.035), wNoise(p.xy * 37.0 + p.z * 11.0));
    vec3 paint = diffuseColor.rgb * (0.86 + 0.24 * n);
    paint = mix(paint, paint * vec3(1.08, 1.05, 0.95) + 0.03, smoothstep(0.3, 0.42, x) * (1.0 - pmR)); // borde desteñido
    diffuseColor.rgb = mix(paint, rc, pmR);
  }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.95, pmR);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.35, pmR);`)},o.customProgramCacheKey=()=>"gp_pmetal";const p=f({map:n,alphaTest:.03,side:l.DoubleSide,roughness:.95,envMapIntensity:.3});p.alphaToCoverage=!0,p.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("#include <alphatest_fragment>",`
  diffuseColor.a = min(1.0, diffuseColor.a * 1.5);
  #ifdef USE_ALPHATEST
  if (diffuseColor.a < alphaTest) discard;
  #endif`),B(t)},p.customProgramCacheKey=()=>"gp_net";const d=f({roughness:.45,envMapIntensity:.75}),g=L(),v=g.clone();return v.side=l.FrontSide,v.onBeforeCompile=g.onBeforeCompile,v.customProgramCacheKey=()=>"cp_rustroof_front",_={wall:u,tile:y,sign:m,glass:H(),pmetal:o,glaze:h,net:p,plasticF:d,roofF:v},z={fac:[i,e],tile:[c,r],sign:[s]},_}let C=0,P=!1;function K(i){z||A(),P||(P=!0,F(()=>K(i)));const e=++C,c=U();typeof window<"u"&&(window.__golfPropsPainted=!1);const r=performance.now(),s=[];let a=3,n=!1;const f=()=>{--a===0&&typeof window<"u"&&(window.__golfPropsPainted=!0,window.__golfPropsPaintMs=Math.round(performance.now()-r),window.__golfPropsLang=c)},u=()=>{const o=s[0];if(!o||e!==C){n=!1;return}const{tex:p,data:d}=o,g=i&&i.properties.get(p),v=g&&g.__webglTexture;if(!v||g.__version!==p.version){p.image.data=d,p.needsUpdate=!0,s.shift(),o.last&&f(),requestAnimationFrame(u);return}const t=i.getContext(),b=p.image.width,N=p.image.height,M=Math.max(16,Math.floor(128*2048/b)),S=Math.min(M,N-o.y);i.state.bindTexture(t.TEXTURE_2D,v),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_ALIGNMENT,4),t.pixelStorei(t.UNPACK_ROW_LENGTH,0),t.pixelStorei(t.UNPACK_SKIP_PIXELS,0),t.pixelStorei(t.UNPACK_SKIP_ROWS,0),t.texSubImage2D(t.TEXTURE_2D,0,0,o.y,b,S,t.RGBA,t.UNSIGNED_BYTE,d.subarray(o.y*b*4,(o.y+S)*b*4)),o.y+=S,o.y>=N&&(t.generateMipmap(t.TEXTURE_2D),p.image.data=d,s.shift(),o.last&&f()),requestAnimationFrame(u)},y=o=>{const p=z[o.id];if(!p||e!==C)return;const d=[o.color,o.normal].filter(Boolean);d.forEach((g,v)=>s.push({tex:p[v],data:g,y:0,last:v===d.length-1})),n||(n=!0,requestAnimationFrame(u))};let m=null;try{m=new Worker(new URL("./propsworker.js",import.meta.url),{type:"module"})}catch{m=null}m?(m.onmessage=o=>{y(o.data),o.data.id==="fac"&&(m.terminate(),m=null)},m.onerror=o=>{console.warn("[props] worker",o.message||o),m.terminate(),m=null,h()},m.postMessage({lang:c})):h();function h(){import("./proppaint.js").then(({paintAllGen:o})=>k(o(y))).catch(o=>console.warn("[props] pintor",o))}}function k(i){const e=r=>typeof requestIdleCallback=="function"?requestIdleCallback(r,{timeout:120}):setTimeout(()=>r(null),16),c=r=>{const s=performance.now(),a=r&&!r.didTimeout&&r.timeRemaining?Math.min(6,Math.max(1.5,r.timeRemaining())):5;let n;do n=i.next();while(!n.done&&performance.now()-s<a);n.done||e(c)};e(c)}const Z=(i,e,c,r)=>new l.Color(i/4,e/4,(c+G(r,0,1.9)/2*.98)/8),V=`
varying vec3 vGW; varying vec3 vGN; varying vec2 vGUv;
float gHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float gNoise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(gHash(i), gHash(i + vec2(1.0, 0.0)), u.x), mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), u.x), u.y); }
void gB(vec3 ro, vec3 rd, vec3 b0, vec3 b1, int idn, inout float t, inout vec3 nrm, inout int id) {
  vec3 t0 = (b0 - ro) / rd, t1 = (b1 - ro) / rd;
  vec3 tn = min(t0, t1), tf = max(t0, t1);
  float a = max(max(tn.x, tn.y), tn.z), b = min(min(tf.x, tf.y), tf.z);
  if (a < b && a > 0.0 && a < t) {
    t = a; id = idn;
    nrm = (a == tn.x) ? vec3(-sign(rd.x), 0.0, 0.0) : (a == tn.y) ? vec3(0.0, -sign(rd.y), 0.0) : vec3(0.0, 0.0, -sign(rd.z));
  }
}
// mesa cuadrada con dos sillas patas arriba encima (x0 = centro, z0 = centro, fy = piso)
void gTable(vec3 ro, vec3 rd, float x0, float z0, float fy, inout float t, inout vec3 nrm, inout int id) {
  gB(ro, rd, vec3(x0 - 0.45, fy + 0.70, z0 - 0.45), vec3(x0 + 0.45, fy + 0.75, z0 + 0.45), 3, t, nrm, id);
  gB(ro, rd, vec3(x0 - 0.04, fy, z0 - 0.04), vec3(x0 + 0.04, fy + 0.7, z0 + 0.04), 5, t, nrm, id);
  for (int k = 0; k < 2; k++) {
    float sx = k == 0 ? -0.22 : 0.22;
    gB(ro, rd, vec3(x0 + sx - 0.2, fy + 0.75, z0 - 0.2), vec3(x0 + sx + 0.2, fy + 0.79, z0 + 0.2), 6, t, nrm, id); // asiento
    gB(ro, rd, vec3(x0 + sx - 0.19, fy + 0.79, z0 - 0.19), vec3(x0 + sx - 0.16, fy + 1.22, z0 - 0.16), 6, t, nrm, id); // patas
    gB(ro, rd, vec3(x0 + sx + 0.16, fy + 0.79, z0 + 0.16), vec3(x0 + sx + 0.19, fy + 1.22, z0 + 0.19), 6, t, nrm, id);
    gB(ro, rd, vec3(x0 + sx - 0.2, fy + 0.35, z0 + 0.2), vec3(x0 + sx + 0.2, fy + 0.75, z0 + 0.23), 6, t, nrm, id);  // respaldo colgando
  }
}
vec3 gClub(vec3 ro, vec3 rd, vec2 sz, int v, float sill) {
  float D = v == 4 ? 2.4 : (v == 3 ? 3.2 : 4.6);
  float fy = -sill;
  vec3 b0 = vec3(-2.2, fy, 0.0), b1 = vec3(sz.x + 2.2, fy + 2.75, D);
  vec3 tb = (mix(b0, b1, step(0.0, rd)) - ro) / rd;
  float t = min(min(tb.x, tb.y), tb.z);
  vec3 nrm = (t == tb.x) ? vec3(-sign(rd.x), 0.0, 0.0) : (t == tb.y) ? vec3(0.0, -sign(rd.y), 0.0) : vec3(0.0, 0.0, -1.0);
  int id = (t == tb.y) ? (rd.y < 0.0 ? 1 : 2) : 0;
  float cx = sz.x * 0.5;
  if (v == 0) {
    gTable(ro, rd, cx - 0.2, 1.5, fy, t, nrm, id);
    gTable(ro, rd, cx + 1.4, 3.3, fy, t, nrm, id);
    gTable(ro, rd, cx - 1.9, 3.6, fy, t, nrm, id);
  } else if (v == 1) {
    gB(ro, rd, vec3(-2.2, fy, D - 1.6), vec3(sz.x + 2.2, fy + 1.05, D - 1.0), 7, t, nrm, id);          // barra
    gB(ro, rd, vec3(-2.2, fy + 1.05, D - 1.65), vec3(sz.x + 2.2, fy + 1.1, D - 0.95), 3, t, nrm, id);  // tapa de la barra
    gB(ro, rd, vec3(-2.2, fy + 1.35, D - 0.3), vec3(sz.x + 2.2, fy + 1.38, D), 5, t, nrm, id);         // estantes
    gB(ro, rd, vec3(-2.2, fy + 1.8, D - 0.3), vec3(sz.x + 2.2, fy + 1.83, D), 5, t, nrm, id);
    gB(ro, rd, vec3(cx - 0.3, fy, 0.9), vec3(cx + 0.1, fy + 0.62, 1.3), 6, t, nrm, id);                // banqueta
  } else if (v == 3) {
    gB(ro, rd, vec3(cx - 0.8, fy + 0.72, 1.2), vec3(cx + 0.6, fy + 0.76, 1.9), 3, t, nrm, id);  // escritorio
    gB(ro, rd, vec3(cx + 0.45, fy, 1.2), vec3(cx + 0.6, fy + 0.72, 1.9), 5, t, nrm, id);
    gB(ro, rd, vec3(sz.x + 0.6, fy, D - 0.6), vec3(sz.x + 1.4, fy + 1.4, D), 8, t, nrm, id);       // fichero de chapa
    gB(ro, rd, vec3(cx - 0.3, fy + 0.76, 1.4), vec3(cx + 0.05, fy + 0.9, 1.65), 9, t, nrm, id);   // pila de carpetas
  }
  vec3 p = ro + rd * t;
  vec3 col;
  if (id == 0) {
    vec3 wp = vec3(0.50, 0.55, 0.44);
    float u = abs(nrm.z) > 0.5 ? p.x : p.z;
    col = wp * (0.9 + 0.1 * gNoise(vec2(u, p.y) * 3.0));
    if (p.y < fy + 1.0) col = vec3(0.30, 0.22, 0.14) * (0.85 + 0.15 * step(0.5, fract(u * 6.0))); // friso de madera
    if (abs(nrm.z) > 0.5) {
      // fondo: cuadros/fotos del club (en el buffet: trofeos y botellas en los estantes)
      if (v == 1) {
        float sh = (p.y > fy + 1.38 && p.y < fy + 1.62) || (p.y > fy + 1.83 && p.y < fy + 2.1) ? 1.0 : 0.0;
        float k = floor(p.x * 7.0); float hh = gHash(vec2(k, floor(p.y * 2.0)));
        float w = abs(fract(p.x * 7.0) - 0.5);
        if (sh > 0.5 && w < 0.18 + 0.12 * hh && fract(p.y * 4.3 + hh) < 0.75) col = hh < 0.35 ? vec3(0.62, 0.5, 0.18) : (hh < 0.7 ? vec3(0.12, 0.28, 0.14) : vec3(0.35, 0.16, 0.08));
      } else {
        vec2 q = abs(p.xy - vec2(cx - 0.6, fy + 1.75)) - vec2(0.42, 0.28);
        if (max(q.x, q.y) < 0.0) col = max(q.x, q.y) > -0.04 ? vec3(0.32, 0.22, 0.1) : vec3(0.42, 0.40, 0.34) * (0.6 + 0.6 * gNoise(p.xy * 14.0));
        vec2 q2 = abs(p.xy - vec2(cx + 1.3, fy + 1.8)) - vec2(0.2, 0.26);
        if (max(q2.x, q2.y) < 0.0) col = max(q2.x, q2.y) > -0.03 ? vec3(0.55, 0.45, 0.2) : vec3(0.3, 0.33, 0.3);
      }
      if (v == 4) { vec2 dq = abs(p.xy - vec2(cx + 0.4, fy + 1.0)) - vec2(0.42, 1.0); if (max(dq.x, dq.y) < 0.0) col = vec3(0.14, 0.1, 0.07); }
    }
  } else if (id == 1) {
    col = mix(vec3(0.5, 0.48, 0.42), vec3(0.2, 0.19, 0.17), step(0.5, fract((floor(p.x * 3.3) + floor(p.z * 3.3)) * 0.5))); // calcáreo
    col *= 0.85 + 0.25 * gNoise(p.xz * 2.0);
  } else if (id == 2) col = vec3(0.6, 0.58, 0.54);
  else if (id == 3) col = vec3(0.36, 0.25, 0.15) * (0.85 + 0.15 * gNoise(p.xz * 9.0));
  else if (id == 5) col = vec3(0.22, 0.15, 0.09);
  else if (id == 6) col = vec3(0.72, 0.7, 0.62); // sillas de plástico (blancas sucias)
  else if (id == 7) col = vec3(0.32, 0.2, 0.12) * (0.85 + 0.15 * step(0.5, fract(p.x * 2.4)));
  else if (id == 8) col = vec3(0.34, 0.38, 0.36);
  else col = vec3(0.62, 0.55, 0.36);
  // luz: entra por la ventana y cae con la profundidad (casi todo cerrado: oscuro)
  float face = 0.4 + 0.6 * max(0.0, -nrm.z) + 0.25 * max(0.0, nrm.y);
  float L = (0.08 + 0.92 * exp(-p.z * 0.75)) * face;
  if (id == 1 && p.z < 1.4 && p.x > -0.1 && p.x < sz.x + 0.1) L += 0.5 * (1.0 - p.z / 1.4);
  return col * L;
}
`;function H(){const i=new l.MeshStandardMaterial({color:16777215,roughness:.06,metalness:0,envMapIntensity:1.15,vertexColors:!0});return i.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGW; varying vec3 vGN; varying vec2 vGUv;`).replace("#include <project_vertex>",`#include <project_vertex>
vGW = (modelMatrix * vec4(transformed, 1.0)).xyz;
vGN = normalize(mat3(modelMatrix) * objectNormal);
vGUv = uv;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
`+V).replace("#include <color_fragment>",`
        vec3 gN = normalize(vGN), gV = normalize(vGW - cameraPosition);
        vec3 gT = normalize(cross(vec3(0.0, 1.0, 0.0), gN));
        vec2 gSz = vColor.rg * 4.0;
        float gB8 = vColor.b * 8.0;
        int gVar = int(floor(gB8 + 0.001));
        float gFr = fract(gB8 + 0.001);
        float gSill = gFr * 2.0;
        // mugre: tierra salpicada abajo, polvo pegado, una pasada de trapo hace años
        float gDirt = smoothstep(0.45, 0.95, gNoise(vGW.xz * 7.0 + vGW.y * 5.0)) * 0.55 + (1.0 - smoothstep(0.0, 0.25, vGUv.y)) * 0.45 + smoothstep(0.55, 1.0, gNoise(vGUv * 26.0)) * 0.3;
        gDirt *= 0.75 + 0.5 * gNoise(vGUv * vec2(1.3, 0.7) + vGW.x);
        diffuseColor.rgb = gVar == 2 ? vec3(0.5, 0.5, 0.47) : vec3(0.014) + gDirt * vec3(0.10, 0.092, 0.075);
      `).replace("#include <roughnessmap_fragment>","float roughnessFactor = gVar == 2 ? 0.45 : roughness + 0.45 * gDirt;").replace("#include <emissivemap_fragment>",`
        {
          float cosV = clamp(dot(-gV, gN), 0.0, 1.0);
          float fres = pow(1.0 - cosV, 5.0);
          vec3 rdl = vec3(dot(gV, gT), gV.y, max(1e-3, -dot(gV, gN))) + vec3(1e-5);
          vec3 inside = gVar == 2 ? vec3(0.06, 0.06, 0.055) * (0.8 + 0.3 * gNoise(vGUv * 3.0)) : gClub(vec3(vGUv, 0.0), rdl, gSz, gVar, gSill) * 0.42;
          totalEmissiveRadiance = inside * (1.0 - fres) * (1.0 - 0.6 * min(gDirt, 1.0));
        }
      `)},i.customProgramCacheKey=()=>"gp_glass",i}export{Q as NET_CELL,W as TILE_U,q as TILE_V,H as clubGlass,Z as glassParams,A as propMaterials,K as startPainting};
