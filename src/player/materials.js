import*as s from"three";import{MOWER as x}from"../config.js";import{skinUniforms as m}from"./skintex.js";const g={uEmber:{value:new s.Vector4(0,0,0,0)}},p=`
uniform highp sampler3D uN3;
vec3 hash33(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float vnoise(vec3 p) { return texture(uN3, p * 0.0625).r; }
float vnoiseL(vec3 p) { return textureLod(uN3, p * 0.0625, 0.0).r; }
float fbm3(vec3 p) { return texture(uN3, p * 0.0625).g; }
// relieve por derivadas (como el bump map de three)
vec3 bumpN(vec3 pos, vec3 n, float h, float fd) {
  vec3 sx = dFdx(pos), sy = dFdy(pos);
  vec3 r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1) * fd;
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * n - grad);
}
// línea fina sin aliasing: d = distancia (m), w = medio ancho (m), fw = tamaño del píxel (m).
// Si es más fina que el píxel se ensancha y se aclara (conserva la "tinta").
float fline(float d, float w, float fw) { float W = max(w, fw * 0.7); return (w / W) * (1.0 - smoothstep(W * 0.6, W * 1.5, abs(d))); }
// manchitas sueltas (una por celda, sin vecinos): radio relativo r (< 0.25), densidad dens
float spots3(vec3 p, float r, float dens, out float idv) {
  vec3 ci = floor(p); vec3 h = hash33(ci);
  idv = h.z;
  if (h.x > dens) return 0.0;
  vec3 c = ci + 0.3 + 0.4 * hash33(ci + 17.0);
  float rr = r * (0.55 + 0.9 * h.y);
  return 1.0 - smoothstep(rr * 0.55, rr, length(p - c));
}
`,P=`
float gSkin = 1.0;   // 1 piel, 0 tela
float gFuzz = 0.0;   // pelitos (brillo a contraluz)
void RE_Direct_Skin(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
  float ndl = dot(geometryNormal, directLight.direction);
  float w = 0.26 * gSkin + 0.12;
  float lam = clamp(ndl, 0.0, 1.0);
  float wrapd = clamp((ndl + w) / (1.0 + w), 0.0, 1.0);
  vec3 sss = mix(vec3(1.0), vec3(0.95, 0.52, 0.38), gSkin) * max(wrapd - lam, 0.0);
  vec3 irr = directLight.color;
  reflectedLight.directDiffuse += irr * (lam + sss) * BRDF_Lambert(material.diffuseColor);
  reflectedLight.directSpecular += irr * lam * BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, material);
  // contraluz en los pelitos / pelusa (luz detrás del brazo, hacia la cámara)
  float rim = pow(1.0 - clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0), 2.5);
  float back = pow(clamp(dot(-geometryViewDir, directLight.direction), 0.0, 1.0), 2.0);
  reflectedLight.directSpecular += irr * gFuzz * rim * (0.25 + back) * vec3(0.9, 0.75, 0.55) * 0.3;
}
#undef RE_Direct
#define RE_Direct RE_Direct_Skin
`;function o(t){const e=new s.Color(t);return`vec3(${e.r.toFixed(4)}, ${e.g.toFixed(4)}, ${e.b.toFixed(4)})`}const u=14011574;function f(t){const e=new s.Color(t),a=new s.Color(u);return`vec3(${(e.r/a.r).toFixed(4)}, ${(e.g/a.g).toFixed(4)}, ${(e.b/a.b).toFixed(4)})`}const _=t=>`vec3(${t.map(e=>e.toFixed(5)).join(", ")})`,d=x.anchors.shoulderR,y=`
float shirtMask(vec3 Pb, out float band, out float edgeD) {
  float ax = abs(Pb.x);
  float fr = smoothstep(0.135, 0.07, Pb.z);              // 1 = adelante
  float qx = ax / 0.1;
  float neckY = mix(1.36 + 0.075 * qx * qx, 1.238 + 0.155 * qx * qx, fr);
  float dN = (Pb.y - neckY) * 0.8;                        // > 0: abierto (cuello)
  float t = clamp((1.395 - Pb.y) / 0.21, 0.0, 1.0);
  float xa = 0.111 + 0.058 * t * t;                       // la sisa: bretel de ~3.5 cm que se abre hacia la axila
  float dA = min(ax - xa, (Pb.y - 1.168) * 0.7);          // abajo de la axila la tela cubre el costado
  float open = max(dN, dA);
  edgeD = -open;
  float m = 1.0 - smoothstep(-0.0008, 0.0008, open);
  band = m * (1.0 - smoothstep(0.0092, 0.0102, edgeD));
  return m;
}
// color/relieve de la tela (acanalado, ribete con costura, manchas de sudor, grasa, cerveza, quemadura de pucho)
vec3 shirtCloth(vec3 Pb, vec3 Nb, float band, float edgeD, float fwp, float big, inout float bumpH) {
  float front = smoothstep(0.13, 0.06, Pb.z);
  // acanalado vertical (se abre donde la panza estira la tela)
  float ang = atan(Pb.x, Pb.z - 0.1);
  float rib = sin(ang * 330.0 + 0.6 * sin(Pb.y * 40.0));
  float ribAmp = 1.0 - smoothstep(0.0004, 0.0011, fwp);
  // en el ribete las costillas van a lo largo del borde (más finas y apretadas)
  float bandRib = sin(edgeD * 2400.0 + Pb.y * 900.0 + Pb.x * 600.0);
  float r = mix(rib, bandRib * 0.6, band);
  vec3 cloth = uShirt * (0.95 + 0.07 * big) * (1.0 - 0.035 * r * ribAmp);
  // de lejos (sin costillas visibles): hilado irregular en vetas verticales y la tela amarillenta de tanto lavarla
  cloth *= 1.0 - (1.0 - ribAmp) * 0.05 * (vnoise(vec3(ang * 60.0, Pb.y * 6.0, 2.0)) - 0.5);
  cloth = mix(cloth, cloth * vec3(0.96, 0.92, 0.82), smoothstep(0.3, 0.7, fbm3(Pb * 6.0 + 1.0)) * 0.8);
  // (2026-11-03, ROPA.md) el DIBUJO del kit de pintura: proyección plana, mitad izquierda de la textura = adelante (como lo ve el que lo
  // mira de frente), mitad derecha = atrás (como lo ve el que está detrás). Va antes de las manchas: la pintura también se ensucia.
  if (uHasPaint > 0.5) {
    float bk = step(0.1, Pb.z);
    vec2 puv = vec2(clamp(mix(0.25 - Pb.x, 0.75 + Pb.x, bk), mix(0.002, 0.502, bk), mix(0.498, 0.998, bk)), (Pb.y - 0.86) / 0.62);
    vec4 pc = texture(uPaint, puv);
    cloth = mix(cloth, pc.rgb * (0.92 + 0.07 * big), pc.a * 0.96);
  }
  // costura del ribete (puntada doble, a 1 cm del borde)
  float st = fline(edgeD - 0.0088, 0.00035, fwp) * step(0.5, fract((Pb.y + Pb.x * 0.7 + Pb.z * 0.5) * 360.0));
  cloth *= 1.0 - st * 0.18;
  cloth *= 1.0 - band * 0.04 - (1.0 - smoothstep(0.0, 0.0018, edgeD)) * 0.12;   // borde enrollado, más oscuro
  // manchas: sudor en las axilas y el pecho, grasa de las manos a los costados de la panza, cerveza, mugre abajo
  // SHIRT_LITE (hombro del brazo, Pb.y > 1.25): ahí todas las manchas, la quemadura y las arrugas valen 0 (están más
  // abajo); se compilan sólo en el torso. OPTIM-SHADERS: el compilador D3D tardaba segundos en este bloque.
  float fold = 0.0;
#ifndef SHIRT_LITE
  float ax = abs(Pb.x);
  float sweat = (1.0 - smoothstep(0.0, 0.065, length(vec2(ax - 0.155, (Pb.y - 1.15) * 0.8)) - 0.015 * fbm3(Pb * 30.0))) * 0.8;
  sweat += (1.0 - smoothstep(0.0, 0.07, length(vec2(Pb.x, (Pb.y - 1.23) * 0.55)) - 0.02 * fbm3(Pb * 25.0))) * 0.35 * front;
  sweat += (1.0 - smoothstep(0.0, 0.09, length(vec2(Pb.x * 0.8, Pb.y - 1.26)))) * 0.3 * (1.0 - front);
  float ring = smoothstep(0.5, 0.62, sweat) * (1.0 - smoothstep(0.62, 0.75, sweat));   // aureola del sudor seco
  float grease = smoothstep(0.55, 0.75, fbm3(vec3(Pb.x * 9.0, Pb.y * 26.0, Pb.z * 9.0) + 4.0)) * smoothstep(0.1, 0.17, ax) * smoothstep(1.08, 0.92, Pb.y);
  float spill = smoothstep(0.66, 0.74, fbm3(Pb * 15.0 + 7.0)) * smoothstep(1.16, 1.0, Pb.y) * front;
  float idv; float drops = spots3(Pb * 70.0, 0.22, 0.25, idv) * smoothstep(1.2, 1.05, Pb.y) * front;
  float dirt = smoothstep(0.55, 0.8, fbm3(Pb * 7.0 + 2.0)) * smoothstep(1.0, 0.9, Pb.y);
  cloth = mix(cloth, uShirt * ${f(13811854)}, clamp(sweat, 0.0, 1.0) * 0.4);
  cloth = mix(cloth, uShirt * ${f(12100464)}, ring * 0.35);
  cloth = mix(cloth, uShirt * ${f(9076072)}, grease * 0.4);
  cloth = mix(cloth, uShirt * ${f(10849374)}, max(spill * 0.45, drops * 0.35));
  cloth = mix(cloth, uShirt * ${f(10260344)}, dirt * 0.25);
  // quemadura de pucho (un agujerito con borde marrón) sobre la panza
  float bd = length(vec2(Pb.x - 0.055, (Pb.y - 1.035) * 1.1)) ;
  cloth = mix(cloth, ${o(7031338)}, (1.0 - smoothstep(0.0028, 0.0045, bd)) * front);
  cloth = mix(cloth, ${o(1708556)}, (1.0 - smoothstep(0.0012, 0.002, bd)) * front);
  // arrugas: la tela se junta abajo de la panza y en los costados (pliegues horizontales)
  fold = sin(Pb.y * 160.0 + 3.0 * fbm3(Pb * 12.0)) * (smoothstep(0.98, 0.9, Pb.y) + 0.6 * smoothstep(0.12, 0.17, ax) * smoothstep(1.1, 0.95, Pb.y));
#endif
  bumpH += r * 0.00012 * ribAmp + band * 0.0004 + fold * 0.0009 - st * 0.0002;
  return cloth;
}
`;function L(t,e){if(t)for(const[a,l]of[["skinR",1],["skinL",1],["head",1],["torso",.5]]){const i=t[a];i&&i.userData.uniforms&&i.userData.uniforms.uSoot&&(i.userData.uniforms.uSoot.value=e*l)}}function M({variant:t="arm",mirror:e=1,tattoo:a=null}={}){const l=new s.MeshStandardMaterial({color:16777215,roughness:.55,metalness:0}),i={uMirror:{value:e},uTattoo:{value:a},uHasTattoo:{value:a?1:0},uEmber:g.uEmber,uLp:{value:new s.Vector4(1,3,0,0)},uEyes:{value:0},uBlink:{value:0},uHairTop:{value:0},uPaint:{value:null},uHasPaint:{value:0},uShirt:{value:new s.Color(u)},uSoot:{value:0},uNearCut:{value:0},uN3:m.uN3,uSkinD:m.uSkinD};return l.userData.uniforms=i,l.defines={SKIN_ARM:t==="arm"?1:0,SKIN_HEAD:t==="head"?1:0,SKIN_TORSO:t==="torso"?1:0},l.customProgramCacheKey=()=>"oldskin6_"+t,l.onBeforeCompile=n=>{Object.assign(n.uniforms,i),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aTags;
        #if SKIN_ARM
          attribute vec3 aRest; attribute vec3 aRestN; // brazo: posición/normal en pose T (la malla viene en la pose de atadura)
          attribute vec4 aJoint; attribute vec4 aNail;  // coordenadas de articulaciones y uñas (armshape.js handCoords)
          varying vec4 vJoint; varying vec4 vNail;
        #endif
        uniform float uMirror;
        varying vec3 vRest; varying vec3 vRestN; varying vec4 vTags;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        #if SKIN_ARM
          vRest = aRest * vec3(uMirror, 1.0, 1.0); vRestN = aRestN * vec3(uMirror, 1.0, 1.0);
          vJoint = aJoint; vNail = aNail;
        #else
          vRest = position * vec3(uMirror, 1.0, 1.0); vRestN = normal * vec3(uMirror, 1.0, 1.0);
        #endif
        vTags = aTags;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
        varying vec3 vRest; varying vec3 vRestN; varying vec4 vTags;
        uniform sampler2D uTattoo; uniform float uHasTattoo; uniform vec4 uEmber; uniform float uNearCut; uniform float uMirror; uniform float uSoot; uniform float uEyes; uniform float uBlink; uniform float uHairTop; uniform vec3 uShirt; uniform sampler2D uPaint; uniform float uHasPaint;
        uniform ivec4 uLp;
        uniform sampler2D uSkinD;
        #define LP3 uLp.y
        ${p}
        #if SKIN_ARM
          #define SHIRT_LITE
          varying vec4 vJoint; varying vec4 vNail;
        #endif
        ${y}
        ${w}`).replace("#include <lights_physical_pars_fragment>",`#include <lights_physical_pars_fragment>
        ${P}`).replace("#include <color_fragment>",`#include <color_fragment>
        vec3 P = vRest; vec3 Nr = normalize(vRestN);
        float bumpH = 0.0;
        float rough = 0.57;
        float fuzz = 0.0;
        float skinAmt = 1.0;
        vec3 col;
        float big = fbm3(P * 38.0);
        float fwp = length(fwidth(P));
        float lodF = 1.0 - smoothstep(0.0005, 0.0018, fwp);   // detalle de menos de 1 mm
        float lodM = 1.0 - smoothstep(0.0016, 0.0055, fwp);   // pecas, manchitas
        float fine = mix(0.5, vnoise(P * 420.0), lodF);
        float idv;
        #if SKIN_ARM
          #include <oldskin_arm>
        #elif SKIN_HEAD
          #include <oldskin_head>
        #else
          #include <oldskin_torso>
        #endif
        // HOLLÍN (2026-11-02, la nafta en la parrilla): manchones negros mates (más en las manos y la cara que en lo demás) con grano fino
        if (uSoot > 0.003) {
          // HOLLÍN (2026-11-02, 2ª vuelta: "que se lea CENIZA, no un tono de piel más oscuro"): manchones gris ceniza con piel limpia
          // entre medio, tiznones que chorrean para abajo, centros más oscuros, polvillo gris suelto; la ropa (torso) con manchas
          float sb = fbm3(P * 6.0 + 3.7);                                   // manchones
          float sm = fbm3(vec3(P.x * 26.0, P.y * 6.0, P.z * 26.0) + 11.0);  // tiznones verticales
          float sf = vnoise(P * 180.0);                                     // polvo fino
          float base = sb * 0.62 + sm * 0.38;
          #if SKIN_HEAD
            float th = 0.56 - 0.1 * uSoot;
          #else
            float th = 0.58 - 0.1 * uSoot;
          #endif
          float cov = smoothstep(th, th + 0.06, base + 0.1 * (sf - 0.5));
          float core = smoothstep(th + 0.07, th + 0.2, base);
          float dust = uSoot * 0.22 * smoothstep(0.45, 0.85, sf);
          float sk = clamp(uSoot * 1.1, 0.0, 1.0) * cov;
          vec3 ash = mix(vec3(0.24, 0.235, 0.23), vec3(0.06, 0.058, 0.056), core) * (0.78 + 0.44 * sf);
          col = mix(col, ash, max(sk * 0.93, dust));
          rough = mix(rough, 0.97, max(sk, dust));
        }
        diffuseColor.rgb = col;
        gSkin = skinAmt;
        gFuzz = fuzz;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = clamp(rough + (fine - 0.5) * 0.08, 0.2, 0.95);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        normal = bumpN(-vViewPosition, normal, bumpH * 2.5, faceDirection);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        if (uEmber.w > 0.0) {
          vec3 Le = (viewMatrix * vec4(uEmber.xyz, 1.0)).xyz + vViewPosition;
          float d2 = dot(Le, Le);
          float ndl = dot(normal, normalize(Le)) * 0.6 + 0.4;
          totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.32, 0.07) * uEmber.w * max(ndl, 0.0) / (1.0 + d2 * 1100.0);
        }`),n.fragmentShader=n.fragmentShader.replace("#include <oldskin_arm>",z).replace("#include <oldskin_head>",S).replace("#include <oldskin_torso>",N)},l}const w=`
vec3 bodySkin(vec3 Pb, vec3 Nb, float big, float lodM, inout float bumpH) {
  float top = smoothstep(-0.1, 0.8, Nb.y);
  vec3 s = mix(${o(9331792)}, ${o(8672320)}, top) * (0.88 + 0.22 * big);
  // quemado arriba de los hombros y en la nuca
  float burn = top * smoothstep(1.3, 1.4, Pb.y) + smoothstep(1.36, 1.45, Pb.y) * smoothstep(0.1, 0.16, Pb.z);
  s = mix(s, ${o(9785404)}, clamp(burn, 0.0, 1.0) * 0.35);
  // pecas y manchas del sol (muchas en los hombros)
  float fr = smoothstep(0.64, 0.8, vnoise(Pb * 240.0)) * 0.7 + smoothstep(0.7, 0.85, vnoise(Pb * 520.0 + 3.0)) * 0.5;
  float lent = smoothstep(0.62, 0.72, fbm3(Pb * 48.0 + 9.0));
  s = mix(s, ${o(6175272)}, clamp(fr * lodM * (0.4 + 0.6 * top), 0.0, 1.0) * 0.45);
  s = mix(s, ${o(6964272)}, lent * 0.35);
  return s;
}
`,z=`
float x = P.x;
float onHand = smoothstep(0.545, 0.57, x);
float onFore = smoothstep(0.29, 0.33, x) * (1.0 - onHand);
float onUpper = 1.0 - smoothstep(0.27, 0.32, x);
float onSh = 1.0 - smoothstep(-0.03, 0.035, x);                   // hombro / trapecio (pegado al torso)
vec3 Pb = vec3(${d.x.toFixed(3)} + P.x, ${d.y.toFixed(3)} + P.y, ${d.z.toFixed(3)} + P.z);   // espacio del cuerpo (vale en el hombro)
if (uNearCut > 0.0 && x < 0.06 && length(vViewPosition) < uNearCut) discard;
// lado al sol: en el antebrazo y la mano es el dorso (+Y); en el brazo, la cara externa/atrás
float dorsal = smoothstep(-0.45, 0.6, Nr.y);
float outer = smoothstep(-0.55, 0.55, Nr.y * 0.8 + Nr.z * 0.35);
float sunSide = mix(outer, dorsal, smoothstep(0.26, 0.34, x));
float nailM = 0.0;
// detalle pintado: dos proyecciones a lo largo del brazo (planos xz y xy, según hacia dónde mira la piel)
vec2 wpj = Nr.yz * Nr.yz; wpj /= max(wpj.x + wpj.y, 1e-4);
float dS = mix(33.0, 52.0, onHand);                                // en la mano, el crepé es más fino
vec4 det = texture(uSkinD, P.xz * dS) * wpj.x + texture(uSkinD, P.xy * dS + 0.37) * wpj.y;
float crv = det.r - 0.5, pore = det.g - 0.5;                        // crepé (< 0 surco) y poros
// colores base: curtido del sol (marrón rojizo, poco saturado) vs. cara interna (más clara y rosada)
vec3 tanC = mix(${o(7360321)}, ${o(7754819)}, smoothstep(0.28, 0.4, x));
// cara interna / palma: más clara pero del mismo bronceado (antes tiraba a rosado, "plástico")
vec3 paleC = mix(${o(8282706)}, ${o(8874072)}, smoothstep(0.28, 0.4, x));
col = mix(paleC, tanC, sunSide);
col *= 0.88 + 0.22 * big;
col *= 0.93 + 0.14 * fbm3(P * 9.0 + 3.0);
// piel floja: superficie despareja (de lejos se lee como carne, no como tubo) y manchado amplio
bumpH += (fbm3(P * 55.0) - 0.5) * 0.0006 * (onUpper * (1.0 - onSh) + 0.5 * onFore);
col *= 0.95 + 0.1 * fbm3(P * 24.0 + 7.0) * (onUpper + onFore);
// piel castigada: manchones rojizos (capilares) en el dorso del antebrazo y la mano
float redW = sunSide * (onFore + onHand * 0.8);
col = mix(col, col * vec3(1.09, 0.84, 0.8), smoothstep(0.5, 0.78, vnoise(P * 26.0 + 5.0)) * redW * 0.55);
// manchitas blancas de viejo (hipomelanosis) en el antebrazo
float wspot = spots3(P * 110.0, 0.2, 0.14, idv) * sunSide * onFore * lodM;
col = mix(col, col * vec3(1.18, 1.14, 1.1), wspot * 0.5);
// enrojecido (castigado) en el codo y en los nudillos
float elbow = (1.0 - smoothstep(0.012, 0.035, abs(x - 0.29))) * smoothstep(0.0, 0.6, Nr.z);
col = mix(col, ${o(7226934)}, elbow * 0.45); rough += elbow * 0.12;
float kn = vTags.y;
col = mix(col, ${o(9327686)}, kn * 0.16 * dorsal); rough += kn * 0.04;
// pecas (muchas en el hombro y el brazo de afuera) y manchas de la edad (dorso del antebrazo y la mano)
float frkW = lodM * sunSide * (0.3 + 0.7 * onUpper) * (1.0 - onHand * 0.5);
float frk = (smoothstep(0.7, 0.82, vnoise(P * 330.0 + 9.0)) * 0.6 + smoothstep(0.74, 0.86, vnoise(P * 700.0 + 1.0)) * 0.5) * frkW;
float lent = smoothstep(0.64, 0.75, fbm3(P * 70.0 + 4.0)) * sunSide * (onFore + 1.3 * onHand + 0.5 * onUpper);
col = mix(col, ${o(6175272)}, clamp(frk, 0.0, 1.0) * 0.36);
col = mix(col, ${o(6832688)}, lent * 0.3);
// lunares sueltos (brazo y antebrazo, de cualquier lado)
float mole = spots3(P * 45.0 + 3.0, 0.12, 0.1, idv) * (onUpper * (1.0 - onSh) + onFore);
col = mix(col, ${o(4861474)} * (0.8 + 0.4 * idv), mole * 0.6); bumpH += mole * 0.00018;
// venas de la cara interna del codo (mediana cubital / basílica): azuladas, se transparentan en la piel fina de viejo
float innerA = smoothstep(0.2, -0.5, Nr.y * 0.55 + Nr.z * 0.85) * smoothstep(0.15, 0.2, x) * (1.0 - smoothstep(0.4, 0.45, x));
if (innerA > 0.0) {
  float th = atan(P.z, P.y), rr0 = max(length(P.yz), 0.02);
  float c1 = -2.05 + 0.25 * sin(x * 30.0) + 0.3 * (vnoise(vec3(x * 20.0, 1.0, 4.0)) - 0.5);
  float c2 = -1.45 + 0.2 * sin(x * 24.0 + 1.0) + 0.3 * (vnoise(vec3(x * 16.0, 5.0, 2.0)) - 0.5) + 0.9 * smoothstep(0.27, 0.33, x); // cruza en el codo
  float dv1 = (th - c1) * rr0 / 0.0032, dv2 = (th - c2) * rr0 / 0.0028;
  float iv = max(exp(-dv1 * dv1 * 1.8), 0.8 * exp(-dv2 * dv2 * 1.8)) * innerA;
  col = mix(col, col * vec3(0.8, 0.86, 1.04), iv * 0.45); bumpH += iv * 0.0002;
}
// queratosis: unas pocas manchas oscuras en relieve
float kera = spots3(P * 32.0, 0.2, 0.18, idv) * sunSide * (1.0 - onHand) * lodM;
col = mix(col, ${o(4074014)}, kera * 0.55); bumpH += kera * 0.00012;
// hombro (pegado al torso): misma piel que el torso y, si cae adentro de la musculosa, la tela
if (onSh > 0.0) {
  float sb, se; float sm = shirtMask(Pb, sb, se) * onSh;
  vec3 bs = bodySkin(Pb, Nr, big, lodM, bumpH);
  col = mix(col, bs, onSh * 0.7);
  if (sm > 0.0) {
    float bh = 0.0;
    vec3 cl = shirtCloth(Pb, Nr, sb, se, fwp, big, bh);
    col = mix(col, cl, sm); bumpH = mix(bumpH, bh, sm); skinAmt = 1.0 - sm;
  }
}
// cicatriz de la vacuna (BCG) en el deltoides izquierdo
if (uMirror < 0.0) {
  float bcg = 1.0 - smoothstep(0.0035, 0.005, length(P - vec3(0.085, 0.043, 0.004)));
  col = mix(col, col * vec3(1.12, 1.04, 1.0), bcg * 0.7); bumpH -= bcg * 0.0003; rough -= bcg * 0.12;
}
// venas: dorso de la mano (red) y antebrazo (cefálica, del lado del pulgar). Hinchadas (relieve) y azuladas.
float vein = 0.0;
float hx = x - 0.55;
float veinW = smoothstep(0.2, 0.7, Nr.y) * lodM;
if (veinW > 0.0 && hx > -0.03 && hx < 0.085)
for (int i = 0; i < LP3; i++) {
  float fi = float(i);
  float zc = -0.017 + fi * 0.018 + 0.005 * sin(hx * 70.0 + fi * 2.1) + 0.008 * (vnoiseL(vec3(hx * 22.0, fi * 3.7, 1.0)) - 0.5) - hx * 0.15 * (fi - 1.0);
  float wv = 0.0034 * (0.75 + 0.5 * vnoiseL(vec3(hx * 40.0, fi, 2.0)));
  float dz = abs(P.z - zc) / wv;
  float vv = exp(-dz * dz * 1.6) * (0.55 + 0.45 * vnoiseL(vec3(hx * 30.0, fi * 5.0, 4.0)));
  vein = max(vein, vv * smoothstep(-0.03, -0.008, hx) * (1.0 - smoothstep(0.055, 0.085, hx)));
}
if (veinW > 0.0 && x > 0.33 && x < 0.555) {
  float zc = -0.016 + 0.006 * sin(x * 40.0) + 0.008 * (vnoise(vec3(x * 18.0, 2.0, 5.0)) - 0.5);
  float dz = abs(P.z - zc) / 0.0034;
  vein = max(vein, exp(-dz * dz * 2.2) * 0.6 * smoothstep(0.4, 0.46, x) * (1.0 - smoothstep(0.53, 0.555, x)));
  float zc2 = -0.03 + 0.004 * sin(x * 55.0 + 1.0) + 0.006 * (vnoise(vec3(x * 14.0, 7.0, 1.0)) - 0.5);
  float dz2 = abs(P.z - zc2) / 0.0036;
  vein = max(vein, exp(-dz2 * dz2 * 2.0) * 0.5 * smoothstep(0.33, 0.38, x) * (1.0 - smoothstep(0.5, 0.54, x)) * smoothstep(-0.2, 0.3, Nr.y));
}
vein *= veinW;
col = mix(col, col * vec3(0.78, 0.86, 1.05), vein * 0.5);
bumpH += vein * 0.0004;
// tendones del dorso de la mano: apenas más claros
col = mix(col, col * vec3(1.07, 1.04, 1.0), vTags.w * 0.45 * dorsal);
// piel arrugada (papel crepé): dorso de la mano, muñeca y antebrazo (más en la cara interna), apenas en el brazo
float backHand = smoothstep(0.54, 0.56, x) * (1.0 - smoothstep(0.625, 0.645, x));
float crepeAmt = backHand * dorsal * 1.15 + onFore * (0.5 + 0.45 * (1.0 - dorsal)) + (0.3 + 0.35 * (1.0 - outer)) * onUpper * (1.0 - onSh) + 0.6 * smoothstep(0.62, 0.66, x);
col *= 1.0 + crv * crepeAmt * 0.42;
bumpH += crv * crepeAmt * 0.00011 + pore * 0.000022 * (1.0 - 0.7 * onSh) * (0.4 + 0.6 * onHand + 0.4 * onFore);
// arrugas del codo (piel floja sobre el olécranon)
float edE = length(vec2((x - 0.29) * 1.0, P.y * 1.4));
if (edE < 0.026 && Nr.z > 0.0) {
  float er = sin(edE * 2200.0 + 4.0 * vnoise(P * 300.0)) * (1.0 - smoothstep(0.008, 0.026, edE)) * smoothstep(0.0, 0.5, Nr.z);
  bumpH += er * 0.00008 * lodF; col *= 1.0 - max(er, 0.0) * 0.05 * lodF;
}
// surcos de las articulaciones de los dedos: dorso = anillos ondulados (piel que sobra), palma = surco doble
if (vJoint.w > 0.0) {
  float up = vJoint.z;
  float wob = (vnoise(vec3(P.z * 700.0, vJoint.x * 300.0, P.y * 700.0)) - 0.5) * 0.0011;
  float a1 = vJoint.x + wob;
  float rings = fline(a1, 0.00026, fwp) + 0.7 * fline(a1 - 0.00125, 0.00022, fwp) + 0.7 * fline(a1 + 0.0013, 0.00022, fwp)
              + 0.4 * fline(a1 - 0.0025, 0.00018, fwp) + 0.35 * fline(a1 + 0.0026, 0.00018, fwp);
  rings = min(rings, 1.0) * smoothstep(0.3, 0.75, up) * vJoint.w * smoothstep(0.25, 0.75, det.g + 0.25 * vnoise(P * 260.0));
  float aP = vJoint.y + wob * 0.4;
  float pl = max(fline(aP - 0.0007, 0.00026, fwp), 0.7 * fline(aP + 0.0007, 0.00024, fwp)) * smoothstep(-0.2, -0.6, up) * vJoint.w;
  col *= 1.0 - rings * 0.09 - pl * 0.1;
  bumpH -= rings * 0.00003 + pl * 0.00005;
}
// palma: líneas (corazón, cabeza, vida), pliegues de la muñeca y callos en la base de los dedos
float palm = smoothstep(-0.25, -0.55, Nr.y);
if (palm > 0.0 && x > 0.54 && x < 0.665) {
  float wob = 0.0006 * (vnoise(P * 700.0) - 0.5);
  float hl = fline(x + wob - (0.633 - 3.2 * (P.z - 0.012) * (P.z - 0.012)), 0.0003, fwp) * smoothstep(-0.022, -0.012, P.z) * (1.0 - smoothstep(0.03, 0.04, P.z));
  float hd = fline(x + wob - (0.618 - 0.18 * (P.z + 0.03)), 0.00028, fwp) * smoothstep(-0.034, -0.026, P.z) * (1.0 - smoothstep(0.014, 0.024, P.z));
  float lf = fline(P.z + wob - (-0.034 + 6.0 * (0.62 - x) * (0.62 - x)), 0.0003, fwp) * smoothstep(0.556, 0.566, x) * (1.0 - smoothstep(0.612, 0.622, x));
  float wl = max(fline(x + wob - 0.548, 0.00022, fwp), fline(x + wob - 0.556, 0.0002, fwp) * 0.6) * (1.0 - smoothstep(0.012, 0.022, abs(P.z - 0.002)));
  float lines = max(max(hl, hd), max(lf, wl)) * (0.6 + 0.8 * det.g);
  col *= 1.0 - lines * 0.18 * palm;
  bumpH -= lines * 0.00008 * palm;
  float cal = smoothstep(0.62, 0.64, x) * (1.0 - smoothstep(0.655, 0.665, x)) * palm * smoothstep(0.35, 0.6, fbm3(P * 160.0));
  col = mix(col, ${o(12755582)}, cal * 0.45); rough += cal * 0.15; bumpH += cal * pore * 0.0003;
}
// pelos (pintados): antebrazo y dorso de la mano (canosos y oscuros), falanges, algo ralo en el brazo
float hairy = (dorsal * dorsal * (smoothstep(0.30, 0.36, x) * (1.0 - smoothstep(0.6, 0.64, x))
              + 0.6 * smoothstep(0.66, 0.67, x) * (1.0 - smoothstep(0.685, 0.70, x)))
              + 0.4 * outer * onUpper * (1.0 - onSh));
if (hairy > 0.02) {
  vec2 hp = vec2(x, atan(P.z, P.y) * max(length(P.yz), 0.01));
  vec4 hs = texture(uSkinD, hp * mix(16.7, 12.0, onUpper) + vec2(0.0, 0.5));
  float hc = hs.b * hairy * (0.5 + 0.5 * smoothstep(0.3, 0.6, vnoise(P * 40.0)));
  vec3 hcol = mix(${o(2300436)}, ${o(9209211)}, smoothstep(0.45, 0.8, hs.a));
  col = mix(col, hcol, hc * 0.7);
  col *= 1.0 - hairy * 0.04;
  fuzz = hairy;
}
// tatuaje viejo y corrido (ancla) en el antebrazo derecho
if (uHasTattoo > 0.5) {
  vec2 tuv = vec2((x - 0.385) / 0.105 + 0.5, P.z / 0.075 + 0.5);
  if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) {
    vec4 tt = texture2D(uTattoo, tuv);
    float tm = tt.a * smoothstep(0.1, 0.55, Nr.y) * (0.75 + 0.25 * fbm3(P * 200.0)) * (1.0 + crv * 0.6);
    col = mix(col, col * ${o(5601152)} * 1.45, tm * 0.6);
  }
}
// uñas (vNail: u desde la cutícula, v de costado ±1, h > 0 arriba, largo). Rehechas el 2026-10-03 (Tomás: "parecen re obesas,
// como una montaña"): placa FINA y casi plana, sólo arriba de la falange (no envuelve la punta), color de la piel apenas más
// claro y rosado, brillo suave, borde libre corto y prolijo con un hilo de mugre. Relieve de décimas de mm, rampa suave.
if (vNail.x > -0.004 && vNail.z > 0.2) {
  float nu = vNail.x, nv = vNail.y, nL = vNail.w;
  float base = nu - 0.0017 * nv * nv;                     // la cutícula es un arco
  float side = (1.0 - abs(nv)) * 0.0056;
  float tip = nL - nu;                                     // borde libre (corto)
  float topE = (vNail.z - 0.48) * 0.012;                   // de frente a la yema la uña se termina: no tapa la punta
  float nd = min(min(base, side), min(tip, topE));
  float aw = max(fwp * 0.7, 0.00016);
  nailM = smoothstep(-aw, aw, nd);
  vec3 ncol = col * vec3(1.24, 1.08, 1.02) + ${o(3679776)};                           // uña: la piel más clara y rosada
  float freeE = smoothstep(-0.0013, -0.0007, -tip) * smoothstep(0.55, 0.75, vNail.z);             // borde libre ~1 mm, blanquecino
  ncol = mix(ncol, ${o(14076592)}, freeE * 0.9);
  float grime = fline(tip - 0.00105, 0.00017, fwp) * smoothstep(0.55, 0.75, vNail.z);        // hilo de mugre bajo el borde
  ncol = mix(ncol, ${o(3811870)}, grime * 0.4);
  col = mix(col, ncol, nailM);
  // cutícula y pliegues de los costados: apenas más oscuros (piel que bordea la placa)
  float rim = (1.0 - smoothstep(0.0, 0.0008, abs(nd + 0.0003))) * (1.0 - nailM) * step(0.0, tip + 0.0004);
  col *= 1.0 - rim * 0.1;
  // relieve: la placa sube ~0,1 mm en 1 mm de rampa (nada de bulto); un escaloncito chico en el borde libre
  bumpH += smoothstep(-0.0005, 0.0006, nd) * 0.000045;
  rough = mix(rough, 0.36 + 0.18 * freeE, nailM);
}
// yemas (cara de abajo de la última falange): más claras, callosas
float pad = (vNail.x > -0.003 ? 1.0 : 0.0) * smoothstep(-0.2, -0.6, vNail.z);
col = mix(col, col * vec3(1.1, 1.02, 0.96), pad * 0.35); rough += pad * 0.08;
// palma un poco más lisa y clara; piel seca (mate) en el dorso de la mano; algo de brillo en el brazo
rough += (1.0 - dorsal) * 0.07 * onHand + dorsal * 0.08 * onHand;   // mano mate (piel seca de laburante, nada de brillo plástico)
rough -= 0.035 * onUpper * (0.5 + 0.5 * big);
`,S=`
// cabeza: piel curtida y colorada, barba canosa de días, pelo gris cortito bajo la gorra, orejas y nuca quemadas
col = mix(${o(9855821)}, ${o(9197123)}, smoothstep(0.03, 0.12, P.z)) * (0.88 + 0.22 * big);
col *= 0.94 + 0.1 * fbm3(P * 30.0);
float ears = vTags.y;
col = mix(col, ${o(10636606)}, ears * 0.4);
// manchas del sol y pecas (sienes, cachetes, orejas)
col = mix(col, ${o(6963760)}, smoothstep(0.66, 0.76, fbm3(P * 80.0 + 3.0)) * 0.3 * lodM);
col = mix(col, ${o(6175272)}, smoothstep(0.72, 0.84, vnoise(P * 380.0)) * 0.3 * lodM);
// nariz y mejillas coloradas (de tanto chupi), con venitas
float red = smoothstep(0.03, 0.0, length(P - vec3(0.0, 1.465, -0.012))) + 0.5 * smoothstep(0.035, 0.0, length(vec3(abs(P.x) - 0.045, P.y - 1.47, P.z - 0.0)));
col = mix(col, ${o(11027002)}, clamp(red, 0.0, 1.0) * 0.45);
// nuca: quemada y cuarteada en rombos (el cuero del que laburó al sol), con los pliegues del cogote
float nape = smoothstep(0.12, 0.17, P.z) * smoothstep(1.39, 1.42, P.y) * (1.0 - smoothstep(1.5, 1.52, P.y));
col = mix(col, ${o(10243128)}, nape * 0.35);
float wn = vnoise(P * 220.0) * 0.5;
float rh = max(fline(fract((P.x * 0.9 + P.y) * 130.0 + wn) - 0.5, 0.05, fwp * 130.0), fline(fract((-P.x * 0.9 + P.y) * 130.0 + wn) - 0.5, 0.05, fwp * 130.0));
col *= 1.0 - rh * nape * 0.22 * lodM;
bumpH -= rh * nape * 0.00007 * lodM;
col *= 1.0 - vTags.w * 0.12;
float lips = vTags.x;
col = mix(col, ${o(9062978)}, lips * 0.6);
// barba de varios días (canosa, puntitos)
float beard = vTags.z;
// pelitos cortos: los puntitos de los poros pintados (skintex.js) bien finos; de lejos queda la sombra gris
float stub = 1.0 - smoothstep(0.36, 0.47, texture(uSkinD, P.xy * 70.0 + P.z * 23.0).g);
col = mix(col, ${o(7167574)}, beard * 0.45);
col = mix(col, ${o(12103846)}, beard * stub * 0.6);
fuzz = beard * 0.6;
// pelo gris cortito en la nuca y los costados (lo que asoma de la gorra), con la línea de nacimiento despareja
float hl = mix(1.49, 1.507, smoothstep(0.05, 0.19, P.z)) + 0.007 * (fbm3(P * 90.0) - 0.5);
float hair = smoothstep(hl, hl + 0.005, P.y) * smoothstep(0.035, 0.065, P.z) * (1.0 - smoothstep(0.2, 0.6, ears));
float strands = mix(0.5, vnoise(vec3(P.x * 1600.0, P.y * 240.0, P.z * 1600.0)), lodF);
col = mix(col, mix(${o(6972766)}, ${o(11841189)}, strands) * (0.8 + 0.2 * big), hair * (0.55 + 0.3 * strands));
rough = mix(rough, 0.75, hair);
fuzz = max(fuzz, hair * 0.5);
bumpH += (fine - 0.5) * 0.00006 + hair * (strands - 0.5) * 0.0001;
// (2026-11-03, Tomás: "hacele ojos al viejo"; 3ª vuelta: "muy grandes y demasiado HD comparado con la piel tosca") LOS OJOS Y LAS CEJAS
// (sólo el viejo: uEyes = 1 lo pone rig.js; Chiquito usa este mismo shader con otra cabeza). Eligió la B entre tres: pintados con el grano
// de la piel, el párpado pesado tapando la mitad, iris apagado. Ningún blanco puro ni borde nítido: los bordes se rompen con el mismo ruido
// de la piel; la cuenca más oscura. uBlink 0..1 = parpadeo.
if (uEyes > 0.5) {
  vec3 qe = vec3(abs(P.x) - 0.032, P.y - 1.5015, P.z - 0.032);
  float frontE = smoothstep(-0.002, -0.007, qe.z);
  float gr = fbm3(P * 260.0) - 0.5;                           // el grano de la piel (para romper los bordes)
  float wE = 0.0011 + fwp * 1.2;
  // la cuenca: la piel de alrededor del ojo más oscura (hundido bajo el párpado y la ceja)
  float sock = (1.0 - smoothstep(0.006, 0.019, length(vec2(qe.x, (qe.y - 0.0015) * 1.35)))) * frontE;
  col *= 1.0 - sock * 0.22;
  // con el grano de la piel, el párpado pesado tapando la mitad de arriba (variante B, elegida por Tomás)
  float u = qe.x / 0.0142;
  float yU = mix(-0.0006 - 0.0022 * u * u - 0.0008 * u, -0.006 + 0.0038 * u * u, uBlink), yL = -0.006 + 0.0038 * u * u;
  float open = smoothstep(yL - wE, yL + wE, qe.y + gr * 0.0014) * (1.0 - smoothstep(yU - wE, yU + wE, qe.y + gr * 0.0014)) * (1.0 - smoothstep(0.8, 1.05, abs(u))) * frontE;
  float ir = length(vec2(qe.x + 0.001, qe.y + 0.0005));
  vec3 eye = mix(${o(11902338)}, ${o(6123120)}, 1.0 - smoothstep(0.0034, 0.0056, ir));
  eye = mix(eye, ${o(1841172)}, 1.0 - smoothstep(0.0014, 0.0028, ir));
  eye *= (0.86 + 0.5 * gr) * mix(0.5, 1.0, smoothstep(0.0, 0.003, yU - qe.y));
  float lid = (1.0 - smoothstep(0.0, 0.0018 + fwp, abs(qe.y - yU - 0.0006 + gr * 0.0008))) * (1.0 - smoothstep(0.88, 1.12, abs(u))) * frontE;
  col = mix(col, eye, open);
  col = mix(col, ${o(3811872)}, lid * 0.75);
  rough = mix(rough, 0.35, open);
  skinAmt *= 1.0 - open * 0.7;
  // cejas canosas tupidas: una forma clara y gruesa, bordes rotos con el grano
  float bx = abs(P.x), byc = 1.5315 + 0.004 * (1.0 - pow((bx - 0.03) / 0.022, 2.0));
  float bw = 0.0062 * (1.0 - 0.3 * smoothstep(0.035, 0.052, bx));
  float bm = (1.0 - smoothstep(bw * 0.6, bw * 1.25, abs(P.y - byc) + gr * 0.002)) * smoothstep(0.009, 0.014, bx) * (1.0 - smoothstep(0.048, 0.055, bx)) * smoothstep(0.03, 0.012, P.z);
  col = mix(col, ${o(9406590)} * (0.9 + 0.12 * big), bm * 0.85);
  fuzz = max(fuzz, bm * 0.5); rough = mix(rough, 0.8, bm);
  bumpH += bm * 0.00012;
}
// (2026-11-03) PELO GRIS CORTITO ARRIBA DE LA CABEZA (uHairTop = 1 con el gorrito de cumpleaños): como lo que asoma de la gorra,
// cortado al ras: nacimiento desparejo con entradas, mechitas (puntitos de los poros pintados, como la barba), remolinos más ralos donde se
// transparenta la piel, y oscuro de raíz. Nada de una cúpula pareja.
if (uHairTop > 0.5) {
  // (adelante el nacimiento alto con entradas; a los costados y atrás baja hasta donde nace el pelo de siempre, así es UN solo pelo)
  float hl2 = mix(1.553 + 0.014 * smoothstep(0.004, 0.045, abs(P.x)) * smoothstep(0.07, 0.0, P.z), mix(1.49, 1.507, smoothstep(0.05, 0.19, P.z)), smoothstep(0.02, 0.09, P.z)) + 0.006 * (fbm3(P * 110.0) - 0.5);
  float hf = smoothstep(hl2, hl2 + 0.006, P.y) * (1.0 - smoothstep(0.2, 0.6, ears));
  float thin = smoothstep(0.42, 0.66, fbm3(P * 26.0 + 5.0));                  // zonas ralas (se ve la piel)
  float dots = 1.0 - smoothstep(0.34, 0.5, texture(uSkinD, P.xz * 60.0 + P.y * 19.0).g); // las mechitas (como la barba)
  float lines = fbm3(vec3(P.x * 420.0, P.y * 60.0, P.z * 420.0));             // mechones peinados para atrás (se ven de lejos también)
  float tufts = smoothstep(0.35, 0.75, fbm3(P * 140.0 + 2.0));                // matitas más claras y más oscuras
  float cov = hf * (0.95 - 0.6 * thin);
  vec3 root = mix(col, ${o(5064513)}, 0.5);                              // la piel oscurecida por la raíz
  vec3 hcol = mix(${o(5788493)}, ${o(12235946)}, clamp(lines * 0.8 + tufts * 0.45 + dots * 0.35 - 0.25, 0.0, 1.0));
  col = mix(col, root, hf * (0.35 + 0.3 * (1.0 - thin)));
  col = mix(col, hcol, cov);
  rough = mix(rough, 0.92, cov); fuzz = max(fuzz, cov * 0.35);
  bumpH += hf * ((lines - 0.5) * 0.0004 + (tufts - 0.5) * 0.0003 + dots * 0.00012);
}
`,N=`
if (uNearCut > 0.0 && length(vViewPosition) < uNearCut) discard;
float band, edgeD;
float shirt = shirtMask(P, band, edgeD);
skinAmt = 1.0 - shirt;
float sb = 0.0;
vec3 skin = bodySkin(P, Nr, big, lodM, sb);
float ax = abs(P.x);
float fr = smoothstep(0.13, 0.07, P.z);
// escote: la "V" quemada del pecho, con arruguitas
skin = mix(skin, skin * vec3(1.02, 0.9, 0.86), fr * smoothstep(1.2, 1.3, P.y) * 0.4);
// pelos canosos del pecho asomando por el escote (hebras cortas y rizadas)
float chestHair = (1.0 - shirt) * smoothstep(0.08, 0.02, ax) * fr * smoothstep(1.17, 1.22, P.y);
if (chestHair > 0.02 && lodM > 0.01) {
  // pelos pintados (skintex.js), parados y enrulados: la textura de los del brazo de costado y retorcida
  vec4 hs = texture(uSkinD, P.yx * vec2(-30.0, 30.0));
  skin = mix(skin, mix(${o(3813416)}, ${o(11051672)}, step(0.4, hs.a)), hs.b * chestHair * lodM * 0.8);
}
float cb = 0.0;
vec3 cloth = shirtCloth(P, Nr, band, edgeD, fwp, big, cb);
col = mix(skin, cloth, shirt);
bumpH += mix(sb, cb, shirt);
rough = mix(0.54, 0.9, shirt);
fuzz = chestHair * 0.5;
`,h={value:new s.Vector4(5,0,0,0)};function H(){const t=new s.MeshStandardMaterial({color:16777215,roughness:.9,metalness:0});return t.customProgramCacheKey=()=>"oldjeans2",t.onBeforeCompile=e=>{e.uniforms.uLp=h,e.uniforms.uN3=m.uN3,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aLegUV; varying vec4 vLeg; varying vec3 vRest; varying vec3 vRestN;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vLeg = aLegUV; vRest = position; vRestN = normal;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
        varying vec4 vLeg; varying vec3 vRest; varying vec3 vRestN;
        uniform ivec4 uLp;
        ${p}`).replace("#include <color_fragment>",`#include <color_fragment>
        vec3 P = vRest; vec3 Nr = normalize(vRestN);
        float th = vLeg.x, al = vLeg.y, arc = vLeg.z, seat = 1.0 - step(0.5, vLeg.w);
        float clean = 1.0 - step(0.02, vLeg.w) * step(vLeg.w, 0.98);   // 0 en los triángulos que mezclan cadera y pierna
        float big = fbm3(P * 14.0);
        float fwp = length(fwidth(P));
        float twAmp = 1.0 - smoothstep(0.00035, 0.0009, fwp);
        float lodJ = 1.0 - smoothstep(0.0005, 0.0015, fwp);
        // sarga diagonal + hilos irregulares (slub)
        float tw = sin((arc + al) * 6.2832 / 0.0016);
        float slub = mix(0.5, vnoise(vec3(arc * 900.0, al * 40.0, 3.0)), lodJ);
        float slub2 = mix(0.5, vnoise(vec3(arc * 60.0, al * 900.0, 1.0)), lodJ);
        // desgaste: arriba de los muslos, rodillas, bigotes en la entrepierna, panal atrás de la rodilla
        float up = smoothstep(0.15, 0.95, Nr.y);
        float thighTop = (1.0 - seat) * smoothstep(0.42, 0.0, abs(th - 1.4)) * (1.0 - smoothstep(0.3, 0.46, al));
        float knee = (1.0 - seat) * smoothstep(0.075, 0.0, abs(al - 0.47)) * smoothstep(1.2, 0.2, abs(th - 1.3));
        // bigotes: rayas claras que salen de la entrepierna en diagonal sobre el muslo
        float wh = 0.0;
        if (seat < 0.5 && al < 0.2 && th > 1.2) {
          for (int i = 0; i < uLp.x; i++) {
            float fi = float(i);
            float lnD = (th - 2.75 + fi * 0.23) * 0.075 - (al - 0.02) * (0.5 + 0.1 * fi);
            wh = max(wh, fline(lnD, 0.0022 * (1.0 - al / 0.2), fwp) * (1.0 - smoothstep(0.05, 0.19, al)));
          }
        }
        float honey = (1.0 - seat) * smoothstep(0.06, 0.0, abs(al - 0.47)) * smoothstep(2.0, 2.9, abs(th)) * (0.5 + 0.5 * sin(arc * 260.0 + al * 120.0));
        float fade = clamp(up * 0.32 + thighTop * 0.4 + knee * 0.55 + wh * 0.45 + big * 0.25 + honey * 0.25, 0.0, 1.0);
        vec3 col = mix(${o(2042949)}, ${o(6979486)}, fade);
        col *= 0.92 + 0.12 * slub + 0.05 * tw * twAmp - 0.05 * (slub2 - 0.5);
        // costuras: afuera (pespunte simple) y entrepierna (doble), con hilo mostaza
        float sO = (1.0 - seat) * fline(arc, 0.0006, fwp), sI = (1.0 - seat) * fline(abs(th) - 3.1416, 0.012, fwp * 14.0);
        float seamRidge = (1.0 - seat) * (exp(-arc * arc / 0.000006) + exp(-pow((abs(th) - 3.1416) / 0.05, 2.0)));
        float stitch = (1.0 - seat) * (fline(arc - 0.0035, 0.00028, fwp) + fline(abs(abs(th) - 3.1416) * 0.07 - 0.003, 0.00028, fwp)) * step(0.45, fract(al * 330.0));
        // bolsillo de adelante (boca curva sobre el muslo, cerca de la cadera) con remaches de cobre
        float pk = 0.0, riv = 0.0;
        if (seat < 0.5 && al < 0.2) {
          float pd = (al - 0.035) - 0.1 * pow(clamp((th - 0.2) / 1.0, 0.0, 1.0), 1.6);
          float inP = step(0.2, th) * step(th, 1.25);
          pk = fline(pd, 0.0007, fwp) * inP;
          stitch += fline(pd + 0.006, 0.00028, fwp) * inP * step(0.45, fract(th * 60.0));
          vec2 rp = vec2(arc - 0.0, al - 0.118);
          riv = 1.0 - smoothstep(0.0028, 0.0036, length(vec2(th - 0.08, al - 0.132) * vec2(0.075, 1.0)));
        }
        // cinturón (en la cadera): cuero marrón gastado con pespunte y presillas
        float belt = seat * smoothstep(0.918, 0.922, al) * (1.0 - smoothstep(0.952, 0.956, al));
        float loopP = seat * (1.0 - smoothstep(0.006, 0.008, abs(fract(th / 0.62 + 0.25) - 0.5) * 0.62 * 0.17)) * smoothstep(0.91, 0.915, al) * (1.0 - smoothstep(0.962, 0.966, al));
        vec3 leather = ${o(3875862)} * (0.75 + 0.5 * fbm3(P * 90.0));
        leather = mix(leather, ${o(7031344)}, smoothstep(0.6, 0.8, fbm3(P * 40.0)) * 0.5);
        float bst = belt * (fline(al - 0.9245, 0.0003, fwp) + fline(al - 0.9495, 0.0003, fwp)) * step(0.4, fract(th * 120.0));
        // mugre, grasa y pasto
        float dirt = smoothstep(0.6, 0.75, fbm3(P * 11.0 + 5.0)) * (0.4 + 0.6 * smoothstep(0.5, 0.85, al));
        float grassSt = smoothstep(0.66, 0.74, vnoise(P * 30.0 + 2.0)) * (1.0 - seat) * smoothstep(0.35, 0.55, al) * (1.0 - smoothstep(0.003, 0.008, fwp));
        float idv; float oil = spots3(P * 60.0, 0.2, 0.12, idv) * (1.0 - seat);
        col = mix(col, ${o(4207914)}, dirt * 0.4);
        col = mix(col, ${o(4609322)}, grassSt * 0.5);
        col = mix(col, col * 0.55, oil * 0.6);
        pk *= clean; stitch *= clean; riv *= clean;
        col = mix(col, col * 0.75, pk * 0.8);
        col = mix(col, ${o(12159548)}, clamp(stitch, 0.0, 1.0) * 0.75);
        col = mix(col, ${o(11561530)}, riv * 0.9);
        col = mix(col, leather, max(belt, loopP * 0.0));
        col = mix(col, ${o(13087882)}, bst * 0.6);
        col = mix(col, col * 0.8, loopP * (1.0 - belt));
        diffuseColor.rgb = col;
        float jbump = (tw * twAmp * 0.00005 + (slub - 0.5) * 0.0001) * (1.0 - belt) + seamRidge * 0.0006 - pk * 0.0005 + riv * 0.0006 + loopP * 0.0012;
        // pliegues: rodilla (atrás y arriba), entrepierna y el ruedo amontonado sobre la bota
        float irr = fbm3(vec3(th * 2.0, al * 30.0, 1.0));
        float kf = sin(al * 190.0 + irr * 9.0 + th * 1.7) * smoothstep(0.07, 0.0, abs(al - 0.47)) * (1.0 - seat) * smoothstep(0.35, 0.65, vnoise(vec3(th * 3.0, al * 60.0, 5.0)));
        float hf = sin(al * 240.0 + irr * 10.0 + th * 2.3) * smoothstep(0.82, 0.9, al) * (1.0 - seat) * smoothstep(0.3, 0.6, vnoise(vec3(th * 4.0, al * 50.0, 2.0)));
        float cf = sin(th * 7.0 + al * 120.0) * smoothstep(0.1, 0.0, al) * (1.0 - seat) * smoothstep(1.8, 2.8, abs(th));
        jbump += kf * 0.0011 + hf * 0.0012 + cf * 0.001;
        float jRough = mix(0.88, 0.62, belt) - riv * 0.4;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = jRough;`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
        metalnessFactor = riv * 0.8;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        normal = bumpN(-vViewPosition, normal, jbump * 2.5, faceDirection);`)},t}function j(){const t=new s.MeshStandardMaterial({color:16777215,roughness:.6,metalness:0});return t.customProgramCacheKey=()=>"oldboots2",t.onBeforeCompile=e=>{e.uniforms.uN3=m.uN3,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aTags; varying vec4 vTags; varying vec3 vRest; varying vec3 vRestN;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vTags = aTags; vRest = position; vRestN = normal;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
        varying vec4 vTags; varying vec3 vRest; varying vec3 vRestN;
        ${p}`).replace("#include <color_fragment>",`#include <color_fragment>
        vec3 P = vRest; vec3 Nr = normalize(vRestN);
        float fwp = length(fwidth(P));
        float lodB = 1.0 - smoothstep(0.0005, 0.0018, fwp);
        float big = fbm3(P * 26.0);
        // cuero: marrón engrasado, más claro donde se gastó (puntera, costados) y arrugas de flexión en el empeine
        float wear = smoothstep(0.55, 0.85, fbm3(P * 60.0 + 3.0)) * (0.4 + 0.6 * vTags.w);
        vec3 leather = mix(${o(3809812)}, ${o(7029800)}, big * 0.8);
        leather = mix(leather, ${o(8215100)}, wear * 0.4);
        float flex = smoothstep(0.03, 0.0, abs(P.z + 0.115)) * smoothstep(-0.07, -0.035, P.y);
        float creases = sin(P.z * 900.0 + 6.0 * vnoise(P * 140.0)) * flex;
        leather *= 1.0 - max(creases, 0.0) * 0.25 * lodB;
        // polvo y tierra (más abajo), pasto pegado
        float dust = smoothstep(-0.03, -0.075, P.y) * 0.45 + smoothstep(0.6, 0.8, fbm3(P * 35.0)) * 0.25;
        leather = mix(leather, ${o(9075298)}, clamp(dust, 0.0, 1.0) * 0.55);
        float grassB = smoothstep(0.7, 0.78, vnoise(P * 55.0 + 8.0)) * smoothstep(-0.04, -0.08, P.y);
        leather = mix(leather, ${o(5003814)}, grassB * 0.5);
        // costuras del cuero (puntera y talón): líneas de pespunte
        float seamT = fline(P.z + 0.135 - 0.03 * (P.x / 0.05) * (P.x / 0.05), 0.00035, fwp) * smoothstep(-0.08, -0.06, P.y) * step(0.45, fract(P.x * 250.0));
        float seamH = fline(P.z - 0.03 + 0.0, 0.00035, fwp) * step(0.0, -P.y - 0.045) * step(0.45, fract(P.y * 250.0)) * step(0.5, abs(Nr.x));
        leather = mix(leather, ${o(10521184)}, clamp(seamT + seamH, 0.0, 1.0) * 0.6);
        vec3 sole = ${o(1972758)} * (0.8 + 0.4 * big);
        sole = mix(sole, ${o(6970956)}, smoothstep(0.55, 0.8, fbm3(P * 50.0)) * 0.4);   // barro seco
        vec3 welt = ${o(5125152)} * (0.85 + 0.3 * big);
        float wst = fline(P.y + 0.0755, 0.0004, fwp) * step(0.45, fract((P.x + P.z) * 260.0));
        welt = mix(welt, ${o(13153418)}, wst * 0.7);
        vec3 lace = ${o(8021064)} * (0.8 + 0.3 * sin((P.x + P.y) * 900.0));
        vec3 col = mix(leather, welt, vTags.z);
        col = mix(col, sole, vTags.x);
        col = mix(col, lace, vTags.y * 0.9);
        diffuseColor.rgb = col;
        float bh = ((vnoise(P * 520.0) - 0.5) * 0.00012 + creases * 0.00035 + sin(P.x * 900.0 + big * 8.0) * 0.00008 * vTags.y) * lodB
                 + vTags.x * (sin(P.z * 400.0) * 0.0004) * step(P.y, -0.088);
        float bootRough = mix(mix(0.45, 0.78, wear + dust * 0.6), 0.92, vTags.x);
        bootRough = mix(bootRough, 0.8, vTags.z);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = bootRough;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        normal = bumpN(-vViewPosition, normal, bh * 2.5, faceDirection);`)},t}function q(){const t=new s.MeshStandardMaterial({color:16777215,roughness:.85,metalness:0}),e=$();return t.customProgramCacheKey=()=>"oldcap2",t.onBeforeCompile=a=>{a.uniforms.uLogo={value:e},a.uniforms.uLp=h,a.uniforms.uN3=m.uN3,a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aTags; varying vec4 vTags; varying vec3 vP; varying vec3 vPN;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vTags = aTags; vP = position; vPN = normal;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
        varying vec4 vTags; varying vec3 vP; varying vec3 vPN; uniform sampler2D uLogo;
        uniform ivec4 uLp;
        ${p}`).replace("#include <color_fragment>",`#include <color_fragment>
        vec3 q = vP - vec3(0.0, 1.5, 0.02);
        vec3 Nn = normalize(vPN);
        float fwp = length(fwidth(vP));
        float big = fbm3(vP * 40.0);
        float visor = vTags.x;
        float front = 1.0 - smoothstep(0.058, 0.066, q.z);
        // malla: agujeritos en una grilla (ángulo alrededor × altura); de lejos se vuelve gris parejo
        float ang = atan(q.x, q.z - 0.094) * 0.1;
        vec2 g = vec2(ang, q.y) / 0.0024;
        vec2 gf = fract(g + vec2(0.5 * step(0.5, fract(g.y * 0.5)), 0.0)) - 0.5;
        float hole = 1.0 - smoothstep(0.24, 0.36, length(gf));
        float lodMesh = 1.0 - smoothstep(0.0006, 0.0016, fwp);
        vec3 meshC = ${o(9407362)} * mix(0.62, 1.0 - hole * 0.75, lodMesh) * (0.9 + 0.2 * big);
        // espuma roja: más pálida arriba (sol), manchas de sudor abajo
        vec3 red = mix(${o(9314841)}, ${o(11818570)}, smoothstep(0.1, 0.175, q.y) * 0.6 + big * 0.2);
        float sweat = smoothstep(0.085, 0.06, q.y) * (0.5 + 0.5 * fbm3(vP * 70.0));
        red = mix(red, ${o(7223846)}, sweat * 0.5);
        vec3 c = mix(meshC, red, front);
        // parche con el logo (proyección plana en el frente)
        vec2 luv = vec2(0.5 - q.x / 0.064, (q.y - 0.118) / 0.036 + 0.5);
        if (front > 0.5 && luv.x > 0.0 && luv.x < 1.0 && luv.y > 0.0 && luv.y < 1.0 && Nn.z < -0.2) {
          vec4 lg = texture2D(uLogo, luv);
          c = mix(c, lg.rgb * (0.9 + 0.15 * big), lg.a);
        }
        // costuras: centro del frente, frente/malla, paneles de la malla (con pespunte)
        float sm = 0.0;
        sm = max(sm, fline(q.x, 0.0006, fwp) * front * step(0.07, q.y));
        sm = max(sm, fline(q.z - 0.062, 0.0007, fwp));
        float pa = atan(q.x, q.z - 0.094);
        sm = max(sm, fline((abs(pa) - 2.2) * 0.09, 0.0007, fwp) * (1.0 - front));
        c *= 1.0 - sm * 0.35 * (1.0 - visor);
        // visera: arriba roja, abajo verde grisáceo, pespuntes paralelos al borde, mugre de los dedos en la punta
        float rr = length(vec2(q.x / 0.102, (q.z + 0.046) / 0.074));
        float under = smoothstep(0.1, -0.3, Nn.y);
        vec3 vis = mix(${o(9052184)} * (0.85 + 0.25 * big), ${o(4608062)}, under);
        float rows = 0.0;
        for (int i = 1; i <= uLp.x; i++) rows = max(rows, fline(rr - (1.0 - float(i) * 0.045), 0.0025, fwp * 14.0) * step(0.5, fract(rr * 80.0 + q.x * 500.0)));
        vis = mix(vis, ${o(10117200)}, rows * 0.3 * (1.0 - under) * smoothstep(-0.01, -0.035, q.z));
        vis = mix(vis, ${o(3811870)}, smoothstep(0.9, 1.0, rr) * smoothstep(0.03, 0.0, abs(q.x - 0.01)) * 0.5);
        c = mix(c, vis, visor);
        c = mix(c, ${o(9314841)}, vTags.y);                 // botón
        c = mix(c, ${o(1973790)}, vTags.z);                 // tira de plástico
        // tierra/polvo general
        c = mix(c, c * vec3(0.85, 0.8, 0.7), smoothstep(0.6, 0.8, fbm3(vP * 25.0)) * 0.4);
        diffuseColor.rgb = c;
        float capRough = mix(0.88, 0.6, vTags.z);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = capRough;`)},t}const v={frame:9204550,lensA:2765350,lensB:460810,grad:[1.49,1.51],rm:[.35,.9,.04,.15],clear:0};function k(t,e=v){const a=t.userData.uniforms;if(!a)return;const l={...v,...e};a.uFrame.value.set(l.frame),a.uLensA.value.set(l.lensA),a.uLensB.value.set(l.lensB),a.uGrad.value.set(l.grad[0],l.grad[1]),a.uRM.value.set(...l.rm),a.uClear.value=l.clear}function C(){const t=new s.MeshStandardMaterial({color:16777215,roughness:.3,metalness:.9}),e={uFrame:{value:new s.Color},uLensA:{value:new s.Color},uLensB:{value:new s.Color},uGrad:{value:new s.Vector2},uRM:{value:new s.Vector4},uClear:{value:0}};return t.userData.uniforms=e,k(t),t.transparent=!0,t.customProgramCacheKey=()=>"oldglasses3",t.onBeforeCompile=a=>{Object.assign(a.uniforms,e),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
        attribute vec4 aTags; varying vec4 vTags; varying vec3 vP;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vTags = aTags; vP = position;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
        varying vec4 vTags; varying vec3 vP;
        uniform vec3 uFrame; uniform vec3 uLensA; uniform vec3 uLensB; uniform vec2 uGrad; uniform vec4 uRM; uniform float uClear;`).replace("#include <color_fragment>",`#include <color_fragment>
        float lens = smoothstep(0.3, 0.7, vTags.x);
        // vidrio transparente (uClear): casi invisible, con un velo celeste, el brillo del entorno y dos reflejos en diagonal
        float gl = fract((vP.x * 0.7 + vP.y) * 70.0 + 0.3);
        float glint = uClear * lens * ((1.0 - smoothstep(0.0, 0.03, abs(gl - 0.04))) + (1.0 - smoothstep(0.0, 0.012, abs(gl - 0.22))));
        vec3 lc = mix(uLensA, uLensB, smoothstep(uGrad.x, uGrad.y, vP.y));
        diffuseColor.rgb = mix(uFrame, lc, lens);
        diffuseColor.a = mix(1.0, 0.16 + 0.6 * glint, lens * uClear);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = mix(uRM.x, uRM.z, lens);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
        metalnessFactor = mix(uRM.y, uRM.w, lens);`)},t}function D(){return new s.MeshBasicMaterial({colorWrite:!1,depthWrite:!1})}function b(t,e){const a=document.createElement("canvas");return a.width=t,a.height=e,a}function $(){const t=b(256,144),e=t.getContext("2d");e.fillStyle="#e8dfc8",e.beginPath(),e.ellipse(128,72,120,64,0,0,Math.PI*2),e.fill(),e.strokeStyle="#7a1c14",e.lineWidth=7,e.stroke(),e.fillStyle="#7a1c14",e.font='bold 46px "Arial Narrow", Impact, sans-serif',e.textAlign="center",e.textBaseline="middle",e.save(),e.translate(128,66),e.scale(.9,1.15),e.fillText("LUCHADOR",0,0),e.restore(),e.fillStyle="#2a2420",e.fillRect(70,100,116,6),e.fillRect(84,112,88,4);const a=e.getImageData(0,0,256,144);let l=777;const i=()=>(l=l*1103515245+12345&2147483647,l/2147483647);for(let r=0;r<a.data.length;r+=4){i()<.18&&(a.data[r+3]*=.4);const c=.9+i()*.12;a.data[r]*=c,a.data[r+1]*=c,a.data[r+2]*=c*.96}e.putImageData(a,0,0);const n=new s.CanvasTexture(t);return n.colorSpace=s.SRGBColorSpace,n.anisotropy=4,n}function A(){const t=b(256,256),e=t.getContext("2d");e.translate(128,128),e.strokeStyle="#000",e.fillStyle="#000",e.lineCap="round",e.lineJoin="round",e.filter="blur(2.6px)",e.lineWidth=9,e.rotate(Math.PI/2),e.beginPath(),e.moveTo(0,-78),e.lineTo(0,70),e.stroke(),e.beginPath(),e.arc(0,-86,12,0,Math.PI*2),e.stroke(),e.beginPath(),e.moveTo(-34,-50),e.lineTo(34,-50),e.stroke(),e.beginPath(),e.arc(0,18,58,.25*Math.PI,.75*Math.PI),e.stroke(),e.beginPath(),e.moveTo(41,59),e.lineTo(52,40),e.lineTo(30,46),e.closePath(),e.fill(),e.beginPath(),e.moveTo(-41,59),e.lineTo(-52,40),e.lineTo(-30,46),e.closePath(),e.fill(),e.lineWidth=4,e.beginPath(),e.moveTo(0,-74);for(let r=0;r<=20;r++){const c=r/20;e.lineTo(Math.sin(c*9)*22-6,-74+c*130)}e.stroke(),e.lineWidth=5,e.beginPath(),e.moveTo(-70,-8),e.quadraticCurveTo(0,-30,70,-8),e.lineTo(70,14),e.quadraticCurveTo(0,-8,-70,14),e.closePath(),e.stroke(),e.filter="blur(1.2px)",e.font="bold 22px Georgia, serif",e.textAlign="center",e.fillText("MARTA",0,8),e.setTransform(1,0,0,1,0,0),e.filter="none";const a=e.getImageData(0,0,256,256);let l=12345;const i=()=>(l=l*1103515245+12345&2147483647,l/2147483647);for(let r=0;r<a.data.length;r+=4){const c=a.data[r+3]/255;a.data[r]=a.data[r+1]=a.data[r+2]=255,a.data[r+3]=Math.min(255,c*(.55+i()*.35)*255)}e.putImageData(a,0,0);const n=new s.CanvasTexture(t);return n.colorSpace=s.NoColorSpace,n.anisotropy=4,n}export{v as GLASSES_DEF,u as SHIRT_BASE,j as makeBootMaterial,q as makeCapMaterial,C as makeGlassesMaterial,H as makeJeansMaterial,D as makeShadowOnly,M as makeSkinMaterial,A as makeTattooTexture,k as setGlassesLook,L as setSoot,g as shared};
