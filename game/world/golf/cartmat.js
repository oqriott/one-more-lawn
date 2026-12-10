import*as v from"three";import{AT as M,AT_W as y,AT_H as w}from"./cartpaint.js";import{getLang as F,onLangChange as N}from"../../i18n.js";import{isFamily as S,onFamilyChange as I}from"../../family.js";import{paintWaterLabel as U}from"../../player/props.js";function T(n,m,u,{srgb:t=!1}={}){const r=new Uint8Array(n*m*4);for(let i=0;i<n*m;i++)r[i*4]=u[0],r[i*4+1]=u[1],r[i*4+2]=u[2],r[i*4+3]=u[3];const e=new v.DataTexture(r,n,m,v.RGBAFormat);return t&&(e.colorSpace=v.SRGBColorSpace),e.wrapS=e.wrapT=t?v.ClampToEdgeWrapping:v.RepeatWrapping,e.generateMipmaps=!0,e.minFilter=v.LinearMipmapLinearFilter,e.magFilter=v.LinearFilter,e.anisotropy=8,e.needsUpdate=!0,e}const D=n=>{const[m,u,t,r]=M[n],e=i=>i.toFixed(6);return`vec4(${e(m/y)}, ${e(1-(u+r)/w)}, ${e((m+t)/y)}, ${e(1-u/w)})`},E=`
attribute vec4 aK;
varying vec4 vCk; varying vec3 vCw; varying vec3 vCn; varying vec2 vCuv;
`,L=`
varying vec4 vCk; varying vec3 vCw; varying vec3 vCn; varying vec2 vCuv;
uniform sampler2D uCG; uniform sampler2D uCD; uniform sampler2D uCA;
uniform mat4 uCInv; uniform vec4 uCW; uniform vec3 uCNest; uniform vec4 uCDbg;
float cRgh = 0.8, cMtl = 0.0, cH = 0.0;
// rugosidad, metal, escala del grunge (1/m), escala del detalle (1/m), por tipo
const vec4 cKPT[15] = vec4[15](vec4(0.5, 0.0, 1.1, 2.2), vec4(0.55, 0.2, 2.2, 4.0), vec4(0.32, 0.9, 3.0, 6.0), vec4(0.86, 0.0, 2.6, 7.0),
  vec4(0.45, 0.0, 1.6, 3.2), vec4(0.95, 0.0, 1.2, 7.5), vec4(0.48, 0.0, 2.0, 4.0), vec4(0.62, 0.0, 3.5, 11.0), vec4(0.93, 0.0, 2.2, 5.0),
  vec4(0.9, 0.0, 3.0, 9.0), vec4(0.07, 0.0, 2.5, 4.0), vec4(0.97, 0.0, 3.0, 16.0), vec4(0.98, 0.0, 3.0, 5.0), vec4(0.34, 0.0, 6.0, 9.0), vec4(0.32, 0.4, 3.0, 4.0));
// calco proyectado: q (0..1) dentro de la región r → uv del atlas
float strkS(float v) { return smoothstep(0.55, 0.85, v); }
// biplanar (Quílez): las DOS proyecciones que más miran a la normal, con gradientes explícitos (2 lecturas en vez de 3)
vec4 cBi(sampler2D s, vec3 p, vec3 n, vec3 dx, vec3 dy) {
  n = abs(n);
  ivec3 ma = (n.x > n.y && n.x > n.z) ? ivec3(0, 1, 2) : (n.y > n.z) ? ivec3(1, 2, 0) : ivec3(2, 0, 1);
  ivec3 mi = (n.x < n.y && n.x < n.z) ? ivec3(0, 1, 2) : (n.y < n.z) ? ivec3(1, 2, 0) : ivec3(2, 0, 1);
  ivec3 me = ivec3(3) - mi - ma;
  vec4 a = textureGrad(s, vec2(p[ma.y], p[ma.z]), vec2(dx[ma.y], dx[ma.z]), vec2(dy[ma.y], dy[ma.z]));
  vec4 b = textureGrad(s, vec2(p[me.y], p[me.z]), vec2(dx[me.y], dx[me.z]), vec2(dy[me.y], dy[me.z]));
  vec2 w = clamp((vec2(n[ma.x], n[me.x]) - 0.5773) / 0.4227, 0.0, 1.0); w *= w;
  return (a * w.x + b * w.y) / (w.x + w.y + 1e-5);
}
// una sola proyección (la que más mira a la normal): detalle fino y cosas chicas
vec4 cMono(sampler2D s, vec3 p, vec3 n, vec3 dx, vec3 dy) {
  n = abs(n);
  // una sola salida (con varios return el compilador HLSL de ANGLE avisaba "potentially uninitialized variable (f_cMono)")
  vec2 q = p.xy, gx = dx.xy, gy = dy.xy;
  if (n.x > n.y && n.x > n.z) { q = p.zy; gx = dx.zy; gy = dy.zy; }
  else if (n.y > n.z) { q = p.xz; gx = dx.xz; gy = dy.xz; }
  return textureGrad(s, q, gx, gy);
}
bool cIn(vec2 q) { return q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0; }
vec2 cR(vec4 r, vec2 q) { return mix(r.xy, r.zw, q); }
vec3 cPerturb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDir) {
  vec3 vSigmaX = normalize(dFdx(surf_pos)), vSigmaY = normalize(dFdy(surf_pos));
  vec3 R1 = cross(vSigmaY, surf_norm), R2 = cross(surf_norm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * faceDir;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surf_norm - vGrad);
}
`,j=`
#include <color_fragment>
int cK = int(vCk.x + 0.5); float cNW = cK >= 32 ? 0.0 : 1.0; if (cK >= 32) cK -= 32; bool cAt = cK >= 16; if (cAt) cK -= 16;
vec4 cP = cKPT[cK];
vec3 cDx = dFdx(vCw), cDy = dFdy(vCw);
vec3 cN = normalize(vCn);
vec4 G = vec4(0.5, 0.0, 0.5, 0.3), D = vec4(0.5, 0.0, 0.5, 0.5);
if (uCDbg.x < 0.5) {
  vec3 pg = vCw * cP.z + vCk.w * 5.71;
#ifdef CART_FAR
  // de lejos (malla gruesa, CARRITO2): una sola proyección del grunge y sin el detalle (no se llegan a ver; ahorra 2–3 lecturas)
  G = cMono(uCG, pg, cN, cDx * cP.z, cDy * cP.z);
#else
  // biplanar en lo curvo y pintado (carrocería, chapa, vinilo, plástico); una proyección en el resto
  if (cK <= 1 || cK == 4 || cK == 6) G = cBi(uCG, pg, cN, cDx * cP.z, cDy * cP.z); else G = cMono(uCG, pg, cN, cDx * cP.z, cDy * cP.z);
  // (el detalle no lo usan la chapa, el metal, el plástico, el vidrio ni la lata: una lectura menos ahí; CARRITO2)
  if (cK != 1 && cK != 2 && cK != 6 && cK != 10 && cK != 14) D = cMono(uCD, vCw * cP.w, cN, cDx * cP.w, cDy * cP.w);
#endif
}
float cWear = vCk.y, cDirt = vCk.z;
float cStk = 0.5; // chorreaduras (estiradas en vertical): sólo carrocería, chapa y lona
#ifndef CART_FAR
if (cK <= 1 || cK == 5) cStk = textureGrad(uCG, vec2((vCw.x + vCw.z) * 2.3 + vCk.w, vCw.y * 0.17), vec2((cDx.x + cDx.z) * 2.3, cDx.y * 0.17), vec2((cDy.x + cDy.z) * 2.3, cDy.y * 0.17)).b;
#endif
float cTop = smoothstep(0.3, 0.95, cN.y);
// calcos de la carrocería, proyectados en el marco del carrito (x derecha, y arriba, z atrás)
vec2 cUv = vCuv; float cDec = 0.0;
if (cK == 0 && uCDbg.w < 0.5) {
  vec3 lp = (uCInv * vec4(vCw, 1.0)).xyz, ln = normalize(mat3(uCInv) * cN);
  float sx = sign(lp.x);
  if (abs(ln.x) > 0.55 && abs(lp.x) > 0.48) {
    vec2 q = vec2((0.25 - lp.z) * sx / 0.30 + 0.5, (lp.y - 0.19) / 0.30 + 0.5);
    if (cIn(q)) { cUv = cR(${D("num7")}, q); cDec = 1.0; }
    vec2 q2 = vec2((-0.80 - lp.z) * sx / 0.44 + 0.5, (lp.y - 0.40) / 0.11 + 0.5);
    if (cIn(q2)) { cUv = cR(${D("brand")}, q2); cDec = 1.0; }
  }
  if (ln.z > 0.55 && lp.z > 1.0) {
    vec2 q = vec2(lp.x / 0.76 + 0.5, (lp.y - 0.275) / 0.19 + 0.5);
    if (cIn(q)) { cUv = cR(${D("rear")}, q); cDec = 1.0; }
  }
  if (ln.y > 0.55 && lp.z < -0.8) {
    vec2 q = vec2((lp.x - 0.22) / 0.24 + 0.5, (-0.98 - lp.z) / 0.24 + 0.5);
    if (cIn(q)) { cUv = cR(${D("num7")}, q); cDec = 1.0; }
  }
}
vec4 A = texture2D(uCA, cUv);
vec3 cCol = diffuseColor.rgb;
cRgh = cP.x; cMtl = cP.y;
if (cDec > 0.5) {
  float cov = A.a * (1.0 - smoothstep(0.7, 0.86, G.a + cWear * 0.18)) * (1.0 - smoothstep(0.3, 0.75, G.g * cWear));
  cCol = mix(cCol, A.rgb * mix(vec3(1.0), vec3(1.06, 1.0, 0.86), cTop * 0.6), cov); cH += cov * 0.12;
} else if (cAt) { cCol *= A.rgb; cH += (A.a - 0.5) * 1.6; }
if (cK == 0) { // gelcoat: amarillento y calcáreo arriba, rayones blancos, saltaduras con la manta de fibra, cuarteado en telaraña
  float fade = (0.2 + 0.8 * cTop) * (0.5 + 0.7 * G.r);
  cCol = mix(cCol, cCol * vec3(1.0, 0.94, 0.76) + vec3(0.035, 0.03, 0.012), clamp(fade, 0.0, 1.0) * 0.8);
  cCol *= mix(vec3(1.0), vec3(0.8, 0.8, 0.66), smoothstep(0.35, 0.75, G.b * 0.7 + G.r * 0.4) * 0.8); // mugre pareja, amarillenta
  float strk = smoothstep(0.45, 0.8, cStk) * (1.0 - cTop) * (0.4 + 0.6 * G.r);
  cCol = mix(cCol, cCol * vec3(0.62, 0.6, 0.5), strk * 0.7); // chorreaduras de tierra y verdín
  cCol = mix(cCol, cCol * vec3(0.7, 0.78, 0.55), smoothstep(-0.2, -0.8, cN.y) * 0.6); // abajo, verde de humedad
  float scr = smoothstep(0.25, 0.8, G.g) * cWear;
  cCol = mix(cCol, vec3(0.8, 0.79, 0.74), scr * 0.55); cH -= scr * 0.35;
  float chip = smoothstep(0.8, 0.84, G.a + cWear * 0.16);
  cCol = mix(cCol, vec3(0.5, 0.49, 0.42) * (0.75 + 0.5 * D.a), chip); cH -= chip * 0.7;
  float craz = smoothstep(0.5, 0.9, D.g) * smoothstep(0.35, 0.75, G.r) * cWear;
  cCol *= 1.0 - craz * 0.4; cH -= craz * 0.35;
  cRgh = mix(0.34, 0.86, clamp(fade * 0.9 + G.b * 0.2 + chip, 0.0, 1.0));
} else if (cK == 1) { // chapa pintada: saltaduras y óxido
  float rust = smoothstep(0.72, 0.8, G.r * 0.55 + G.a * 0.5 + cWear * 0.2 + strkS(cStk) * 0.15);
  float chip = smoothstep(0.78, 0.82, G.a + G.g * 0.25 * cWear);
  vec3 rc = mix(vec3(0.34, 0.15, 0.06), vec3(0.15, 0.07, 0.03), G.b);
  cCol = mix(cCol * (0.85 + 0.3 * G.b), mix(vec3(0.38, 0.37, 0.35), rc, smoothstep(0.4, 0.7, G.r)), chip);
  cCol = mix(cCol, rc, rust); cCol = mix(cCol, rc * 0.9, smoothstep(0.6, 0.9, cStk) * (1.0 - cTop) * 0.35 * cWear);
  cH += rust * 0.5 * G.b - chip * 0.25;
  cRgh = mix(0.5, 0.95, rust); cMtl = mix(0.15, 0.0, rust);
} else if (cK == 2 || cK == 14) { // metal: picado de óxido, rayones
  float rust = smoothstep(0.76, 0.86, G.r * 0.7 + G.a * 0.4 + cWear * 0.18) * (cK == 14 ? 0.12 : 1.0);
  cCol *= 1.0 - G.g * 0.3 * cWear;
  cCol = mix(cCol, vec3(0.3, 0.14, 0.06) * (0.6 + 0.8 * G.b), rust);
  cRgh = mix(cP.x + G.b * 0.25 + G.g * 0.15, 0.95, rust); cMtl = mix(cP.y, 0.0, rust); cH += rust * 0.5 * G.b - G.g * cWear * 0.2;
} else if (cK == 3) { // goma: florecida gris arriba, raspones
  cCol = mix(cCol, vec3(0.16, 0.155, 0.15), cTop * 0.5 * G.r + G.g * cWear * 0.3); cCol *= 0.85 + 0.3 * D.a; cH += (D.a - 0.5) * 0.25;
} else if (cK == 4) { // vinilo: grano, cuarteado por el sol, desteñido arriba
  float cr = smoothstep(0.55, 0.85, D.g) * (0.2 + cWear * 0.9);
  cCol = mix(cCol, cCol * vec3(1.18, 1.12, 1.0) + 0.04, cTop * 0.55 * (0.4 + G.r));
  cCol = mix(cCol, cCol * 0.3, cr); cH += (D.a - 0.5) * 0.3 - cr * 0.9;
  cRgh = mix(0.4, 0.82, clamp(cTop * 0.5 + cr, 0.0, 1.0));
} else if (cK == 5) { // lona: trama, moho
  cH += (D.r - 0.5) * 1.0; cCol *= 0.82 + 0.3 * D.r;
  float mold = smoothstep(0.55, 0.9, G.r * 0.6 + G.b * 0.5 + (cStk - 0.5) * 0.3) * (0.3 + 0.7 * cWear);
  cCol = mix(cCol, cCol * vec3(0.62, 0.66, 0.52), mold * 0.4);
  cCol *= 0.92 + 0.16 * smoothstep(0.3, 0.8, cStk); // marcas de agua que corrió por la lona
  cCol = mix(cCol, cCol * 1.25 + vec3(0.03, 0.03, 0.02), cTop * smoothstep(0.3, 0.7, G.r) * 0.5); // desteñida al sol
} else if (cK == 6) { // plástico: calcáreo arriba (el sol), raspones claros
  cCol = mix(cCol, cCol * 1.1 + 0.09, cTop * 0.6 * (0.4 + G.r));
  cCol = mix(cCol, vec3(0.72, 0.71, 0.68), smoothstep(0.3, 0.8, G.g) * cWear * 0.45); cH -= G.g * cWear * 0.3;
  cRgh = mix(0.4, 0.78, cTop * 0.7);
} else if (cK == 7) { // cuero
  float cr = smoothstep(0.5, 0.85, D.g) * cWear; cCol *= 1.0 - cr * 0.45; cH += (D.a - 0.5) * 0.35 - cr * 0.6;
} else if (cK == 8) { // orgánico
  cCol *= 0.82 + 0.3 * G.b + 0.2 * (D.a - 0.5); cH += (G.b - 0.5) * 0.6 + (D.b - 0.5) * 0.6;
} else if (cK == 9) { // papel
  cCol *= 0.9 + 0.15 * D.a; cH += (D.a - 0.5) * 0.3;
} else if (cK == 10) { // vidrio
  cRgh = 0.06 + G.b * 0.35 * cDirt;
} else if (cK == 11) { // goma espuma: poros
  cH += (D.b - 0.5) * 1.4; cCol *= 0.75 + 0.35 * D.b;
} else if (cK == 12) { // tejido de lana
  cH += (D.r - 0.5) * 1.2; cCol *= 0.8 + 0.3 * D.r;
} else if (cK == 13) { // pelota: hoyuelos
  float dm = 1.0 - smoothstep(0.35, 0.95, D.b); cH -= dm * 0.6; cCol *= 0.9 + 0.1 * (1.0 - dm);
}
// mugre (en todo) y barro de salpicadura cerca del piso (cDirt lo calcula cartgeo con el alto sobre el suelo)
cCol *= 1.0 - G.b * (0.18 + 0.4 * cDirt) * 0.6;
float cMud = smoothstep(0.42, 0.7, cDirt * (0.55 + 0.6 * G.r) + (G.b - 0.5) * 0.35);
cCol = mix(cCol, vec3(0.2, 0.15, 0.09) * (0.75 + 0.5 * G.b), cMud); cRgh = mix(cRgh, 0.95, cMud); cMtl *= 1.0 - cMud; cH += cMud * 0.6;
cCol = mix(cCol, vec3(0.42, 0.37, 0.29), cTop * smoothstep(0.45, 0.85, G.b) * 0.3 * (1.0 - cMud)); // polvo
// el agua: mojado y verdín abajo, línea de espuma, limo seco hasta la marca del nivel viejo
float hw = vCw.y - uCW.x, hm = vCw.y - uCW.y;
if (hw < 0.4 && uCDbg.y < 0.5) { // (sólo cerca del agua: el resto se saltea)
float under = smoothstep(0.004, -0.006, hw);
  float silt = cNW * smoothstep(0.008, -0.02, hm) * (1.0 - under) * smoothstep(0.32, 0.6, G.b * 0.6 + G.r * 0.5 + 0.12);
  cCol = mix(cCol, vec3(0.27, 0.24, 0.17) * (0.75 + 0.45 * G.r), silt * (cK == 3 ? 0.5 : 0.85)); cRgh = mix(cRgh, 0.96, silt); cMtl *= 1.0 - silt;
  float mark = cNW * exp(-pow((hm + 0.006 * (G.g - 0.5)) / 0.011, 2.0)) * (0.6 + 0.4 * G.b);
  cCol = mix(cCol, vec3(0.16, 0.12, 0.07), mark * 0.8);
  float scum = exp(-pow((hw - 0.015) / 0.02, 2.0));
  cCol = mix(cCol, vec3(0.2, 0.22, 0.09) * (0.7 + 0.6 * G.b), scum * 0.9); cH += scum * 0.5;
  float wet = smoothstep(0.07, 0.0, hw) * (1.0 - under);
  cCol *= 1.0 - wet * 0.35; cRgh = mix(cRgh, 0.3, wet * 0.7);
  float alg = under * smoothstep(0.3, 0.62, G.r * 0.6 + G.b * 0.45 + clamp(-hw * 2.5, 0.0, 0.4));
  cCol = mix(cCol * mix(1.0, 0.42, under), vec3(0.08, 0.1, 0.035) * (0.7 + 0.6 * G.b), alg * 0.9);
  cRgh = mix(cRgh, 0.22, under * (1.0 - alg * 0.6)); cMtl *= 1.0 - under * 0.8;
  float verd = smoothstep(0.3, 0.0, hw) * (1.0 - under) * smoothstep(0.55, 0.85, G.r * 0.55 + G.b * 0.5 + G.a * 0.2) * (1.0 - cTop * 0.6);
  cCol = mix(cCol, vec3(0.14, 0.18, 0.06), verd * 0.7);
}
// caca de pájaro cerca del nido
if (distance(vCw, uCNest) < 1.2) {
  float cDrop = smoothstep(1.2, 0.25, distance(vCw, uCNest)) * smoothstep(0.83, 0.88, G.a * 0.55 + G.g * 0.6) * step(0.25, cN.y);
  cCol = mix(cCol, vec3(0.82, 0.81, 0.75), cDrop); cH += cDrop * 0.5; cRgh = mix(cRgh, 0.8, cDrop);
}
diffuseColor.rgb = cCol;
`;let b=null,_=null;function B(){if(b)return b;const n=T(1024,1024,[128,0,128,0]),m=T(512,512,[128,0,128,128]),u=T(y,w,[255,255,255,0],{srgb:!0}),t={uCG:{value:n},uCD:{value:m},uCA:{value:u},uCInv:{value:new v.Matrix4},uCW:{value:new v.Vector4(-10,-10,.0024,0)},uCNest:{value:new v.Vector3(0,-99,0)},uCDbg:{value:new v.Vector4(0,0,0,0)}},r=new v.MeshStandardMaterial({vertexColors:!0,roughness:.8,metalness:0,envMapIntensity:.85});r.name="golfCart",r.onBeforeCompile=l=>{Object.assign(l.uniforms,t),l.vertexShader=l.vertexShader.replace("#include <common>",`#include <common>
`+E).replace("#include <begin_vertex>",`#include <begin_vertex>
vCk = aK; vCuv = uv; vCw = (modelMatrix * vec4(transformed, 1.0)).xyz; vCn = normalize(mat3(modelMatrix) * objectNormal);`),l.fragmentShader=l.fragmentShader.replace("#include <common>",`#include <common>
`+L).replace("#include <color_fragment>",j).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = clamp(cRgh, 0.04, 1.0);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor = clamp(cMtl, 0.0, 1.0);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
#ifndef CART_FAR
if (uCDbg.z < 0.5) normal = cPerturb(-vViewPosition, normal, vec2(dFdx(cH), dFdy(cH)) * uCW.z, faceDirection);
#endif`)},r.customProgramCacheKey=()=>"golfCartSolid";const e=new v.MeshStandardMaterial({vertexColors:!0,roughness:.8,metalness:0,envMapIntensity:.85});e.name="golfCartFar",e.defines={CART_FAR:""},e.onBeforeCompile=r.onBeforeCompile,e.customProgramCacheKey=()=>"golfCartFar";const i=new v.MeshStandardMaterial({color:13616806,roughness:.16,metalness:0,transparent:!0,opacity:.34,depthWrite:!1,side:v.DoubleSide,envMapIntensity:1});i.name="golfCartPlexi";const g=new v.MeshBasicMaterial({colorWrite:!1});return g.name="golfCartDepthPre",b={solid:r,far:e,plexi:i,depthPre:g,U:t},_={grunge:n,detail:m,atlas:u},typeof window<"u"&&(window.__cartTex=_,window.__cartDbg=(l,d,p,o)=>t.uCDbg.value.set(l,d,p,o)),b}let R=0,P=!1,W=!1;const q=["can1","bottle"];let z=null,H=!1;function O(n,m){z={};for(const t of q){const[r,e,i,g]=M[t],l=[];for(let d=0;d<g;d++){const p=((w-1-(e+d))*y+r)*4;l.push(m.slice(p,p+i*4))}z[t]=l}const u=t=>{const r=S();for(const e of q){const[i,g,l,d]=M[e];let p=null;if(r){const o=document.createElement("canvas");o.width=l,o.height=d;const C=o.getContext("2d");U(C,l,d),p=C.getImageData(0,0,l,d).data}for(let o=0;o<d;o++){const C=((w-1-(g+o))*y+i)*4,c=z[e][o];if(!r){t.set(c,C);continue}for(let s=0;s<l;s++){const f=s*4,x=(o*l+s)*4;t[C+f]=p[x],t[C+f+1]=p[x+1],t[C+f+2]=p[x+2],t[C+f+3]=c[f+3]}}}};S()&&u(m),H||(H=!0,I(()=>{!z||!n.image.data||n.image.data.length!==y*w*4||(u(n.image.data),n.needsUpdate=!0)}))}function X(n,m=null){_||B(),P||(P=!0,N(()=>X(n,W?"atlas":null)));const u=++R,t=F();typeof window<"u"&&(window.__golfCartPainted=!1);const r=performance.now(),e=[];let i=m?1:3,g=!1;const l=()=>{const c=e[0];if(!c||u!==R){g=!1;return}const{tex:s,data:f}=c,x=n&&n.properties.get(s),h=x&&x.__webglTexture;if(!h||x.__version!==s.version){s.image.data=f,s.needsUpdate=!0,e.shift(),d(),requestAnimationFrame(l);return}const a=n.getContext(),G=s.image.width,A=s.image.height,k=Math.max(16,Math.floor(128*2048/G)),K=Math.min(k,A-c.y);n.state.bindTexture(a.TEXTURE_2D,h),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.pixelStorei(a.UNPACK_ALIGNMENT,4),a.pixelStorei(a.UNPACK_ROW_LENGTH,0),a.pixelStorei(a.UNPACK_SKIP_PIXELS,0),a.pixelStorei(a.UNPACK_SKIP_ROWS,0),a.texSubImage2D(a.TEXTURE_2D,0,0,c.y,G,K,a.RGBA,a.UNSIGNED_BYTE,f.subarray(c.y*G*4,(c.y+K)*G*4)),c.y+=K,c.y>=A&&(a.generateMipmap(a.TEXTURE_2D),s.image.data=f,e.shift(),d()),requestAnimationFrame(l)},d=()=>{--i===0&&typeof window<"u"&&(window.__golfCartPainted=!0,window.__golfCartPaintMs=Math.round(performance.now()-r),window.__golfCartLang=t),i===0&&!m&&(W=!0)},p=c=>{const s=_[c.id];!s||u!==R||(c.id==="atlas"&&O(s,c.data),e.push({tex:s,data:c.data,y:0}),g||(g=!0,requestAnimationFrame(l)))};let o=null;try{o=new Worker(new URL("./cartworker.js",import.meta.url),{type:"module"})}catch{o=null}const C=()=>import("./cartpaint.js").then(({paintCartGen:c})=>{const s=c(p,{only:m}),f=h=>typeof requestIdleCallback=="function"?requestIdleCallback(h,{timeout:150}):setTimeout(()=>h(null),16),x=()=>{if(u!==R)return;const h=performance.now();let a;do a=s.next();while(!a.done&&performance.now()-h<5);a.done||f(x)};f(x)}).catch(c=>console.warn("[carrito] pintor",c));o?(o.onmessage=c=>{p(c.data),c.data.id==="atlas"&&(o.terminate(),o=null)},o.onerror=c=>{console.warn("[carrito] worker",c.message||c),o.terminate(),o=null,C()},o.postMessage({lang:t,only:m})):C()}export{B as cartMaterials,X as startCartPainting};
