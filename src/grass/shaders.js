const a=`
uniform sampler2D uFPaint;     // (2026-10-23) AEROSOLES en el piso (worldpaint.js): RGBA premultiplicada sobre CUT_REGION
uniform float uFPaintOn;       // 0 = nada pintado (no se lee)
uniform sampler2D uCutMap;
uniform sampler2D uLawnMap;
uniform sampler2D uLongGrow;   // (2026-11-01) ABONO EN EL PASTO LARGO (cutmap.js lg): r × 3 = alturas extra (0..2/3 → hasta 3×)
uniform float uLGOn;           // 0 = nadie abonó pasto largo (no se lee)
uniform sampler2D uHeightMap;
uniform sampler2D uInfoMap;
uniform sampler2D uNoise;
uniform sampler2D uClipMap;
uniform sampler2D uClipFresh;   // (2026-10-19, pulido) qué tan fresco está el pasto tirado (1 = recién cortado, 0 = seco): cutmap.js
#ifdef GOLF
uniform sampler2D uZoneMap;  // cancha de golf (cutmap.js + golfground.js): r = largo del pasto / 1,6 (× uLongH) · g = green · b = arena · a = pelado
// colores propios de la cancha (el rough usa la paleta de pastizal que pone common.js): fairway (kikuyo/gramilla crecidos) y green
const vec3 G_FAIR_LO = vec3(0.05, 0.115, 0.02), G_FAIR_HI = vec3(0.26, 0.42, 0.075);
const vec3 G_GREEN_LO = vec3(0.017, 0.068, 0.026), G_GREEN_HI = vec3(0.07, 0.24, 0.085);
#endif
#ifdef KINDS
uniform sampler2D uKindMap;  // PASTOS NUEVOS de la isla (textures.js makeKindTexture): r paja · g mata · b colorado (0..1)
// colores propios (lineales): base · medio · punta de cada especie, el penacho de la paja y las espiguitas del colorado
const vec3 K_PAJA_B = vec3(0.036, 0.058, 0.036), K_PAJA_M = vec3(0.13, 0.165, 0.09), K_PAJA_T = vec3(0.43, 0.345, 0.155), K_PLUME = vec3(0.46, 0.39, 0.29);
const vec3 K_MATA_B = vec3(0.026, 0.072, 0.046), K_MATA_M = vec3(0.075, 0.205, 0.125), K_MATA_T = vec3(0.19, 0.345, 0.205);
const vec3 K_COLO_B = vec3(0.05, 0.072, 0.022), K_COLO_M = vec3(0.115, 0.125, 0.045), K_COLO_T = vec3(0.25, 0.105, 0.055);
#endif
#ifdef MAPA
// MAPAS DE LA GENTE (2026-10-16, nivel 'custom'; custom/plan.js surfTexData): r = largo sin cortar / 2 (× uLongH) · g = césped fino ·
// b = arena · a = piedritas (lo demás del suelo, tierra). Bordes suaves (la capa viene desenfocada).
uniform sampler2D uMapSurf;
uniform float uWL;           // nivel del agua del mapa: el fondo mojado se ve a través del agua
// el césped fino: alfombra esmeralda (los colores del green de la cancha)
const vec3 M_FINE_LO = vec3(0.017, 0.068, 0.026), M_FINE_HI = vec3(0.07, 0.24, 0.085);
#endif
uniform vec4 uRegion;
uniform float uTime;
uniform vec4 uWind;        // dir.x, dir.z, fuerza, velocidad de las ráfagas
uniform vec4 uYard;        // minX, maxX, minZ, maxZ (adentro del cerco)
uniform float uStripeAmp;  // cuánto aclaran/oscurecen las franjas
uniform vec4 uHL[2];       // faros del cortacésped: posición (mundo) + intensidad
#ifdef NET_HL
uniform vec4 uNHL[4];      // MULTIJUGADOR (2026-10-13): los faros de los compañeros (uno por tractor: medio de los dos) + intensidad
uniform vec4 uNHLDir[4];   //   hacia dónde apuntan + coseno del borde. Sólo con la define NET_HL (grass.enableNetLights: jugando solo no existe)
#endif
uniform vec4 uHLDir;       // hacia dónde apuntan + coseno del borde del cono
uniform vec3 uHLCol;
uniform vec4 uLodO;       // centro del nivel de detalle: w = 0 → la cámara (siempre, jugando); w = 1 → (x, y) fijo (timelapse)
vec2 lodEye() { return uLodO.w > 0.5 ? uLodO.xy : cameraPosition.xz; }

uniform vec3 uCLongBase, uCLongMid, uCLongTip, uCDry, uCDead, uCSeed;
uniform vec3 uCCutBase, uCCutTip, uCCutFresh, uCThatch, uCSoil, uCClip, uCTrans, uCField;
uniform vec3 uCClipFresh;   // pasto tirado recién cortado (verde claro); seco = uCClip (pajizo)
// color del pasto tirado según qué tan fresco está (fr 0..1); rr = al azar (cada pedacito se seca a su ritmo: mezcla de verdes y pajas)
vec3 clipColor(float fr, float rr) {
  float dry = 1.0 - fr;
  float d = smoothstep(rr * 0.7 - 0.25, rr * 0.7 + 0.3, dry);
  return mix(uCClipFresh, uCClip, d);
}

uvec4 pcg4d(uvec4 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  v ^= v >> 16u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  return v;
}
vec4 hash4(ivec2 c, uint s) {
  return vec4(pcg4d(uvec4(uvec2(c + 65536), s, 0x9e37u))) * (1.0 / 4294967295.0);
}
vec2 regionUV(vec2 xz) { return (xz - uRegion.xy) * uRegion.w; }

// Sol (dirección HACIA el sol, en mundo) y su color (ya con intensidad).
vec3 sunDirW() {
#if NUM_DIR_LIGHTS > 0
  return normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz);
#else
  return normalize(vec3(-0.62, 0.42, 0.66));
#endif
}
vec3 sunCol() {
#if NUM_DIR_LIGHTS > 0
  return directionalLights[0].color;
#else
  return vec3(0.0);
#endif
}
// Luz de cielo/ambiente que llega a una normal (mundo).
vec3 skyIrr(vec3 n) {
  vec3 irr = ambientLightColor;
#if NUM_HEMI_LIGHTS > 0
  vec3 hd = normalize((vec4(hemisphereLights[0].direction, 0.0) * viewMatrix).xyz);
  irr += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, 0.5 * dot(n, hd) + 0.5);
#endif
#if defined( USE_LIGHT_PROBES )
  irr += shGetIrradianceAt(n, lightProbe);
#endif
  return irr;
}

// Luz de los faros que llega a P con normal N (irradiancia, ya con color). 0 si están apagados.
vec3 headlights(vec3 P, vec3 N) {
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    vec4 h = uHL[i];
    if (h.w <= 0.0) continue;
    vec3 d = h.xyz - P;
    float dl = length(d);
    vec3 L = d / max(dl, 1e-3);
    float cone = smoothstep(uHLDir.w, mix(uHLDir.w, 1.0, 0.45), dot(-L, uHLDir.xyz));
    float att = 1.0 / (1.0 + 0.35 * dl * dl);
    acc += uHLCol * h.w * cone * att * max(0.0, (dot(N, L) + 0.35) / 1.35);
  }
#ifdef NET_HL
  for (int i = 0; i < 4; i++) {
    vec4 h = uNHL[i];
    if (h.w <= 0.0) continue;
    vec3 d = h.xyz - P;
    float dl = length(d);
    vec3 L = d / max(dl, 1e-3);
    float cone = smoothstep(uNHLDir[i].w, mix(uNHLDir[i].w, 1.0, 0.45), dot(-L, uNHLDir[i].xyz));
    float att = 1.0 / (1.0 + 0.35 * dl * dl);
    acc += uHLCol * h.w * cone * att * max(0.0, (dot(N, L) + 0.35) / 1.35);
  }
#endif
  return acc;
}

// Ráfagas: 0..1, olas que viajan con el viento sobre el pasto largo.
float gustAt(vec2 p) {
  vec2 q = p - uWind.xy * (uTime * uWind.w);
  float a = textureLod(uNoise, q * 0.021, 0.0).b;
  float b = textureLod(uNoise, q * 0.058 + vec2(0.37, 0.71), 0.0).g;
  return clamp((a - 0.38) * 2.1 + (b - 0.5) * 0.55, 0.0, 1.0);
}

// Franjas de corte: + mirando en la dirección en que pasó la máquina (más claro), - en contra (más oscuro).
float stripeS(vec2 mowDir, vec3 P) {
  vec2 v = P.xz - cameraPosition.xz;
  float lv = length(v);
  return lv > 1e-3 ? dot(mowDir, v / lv) : 0.0;
}
// Corte alto = franjas más marcadas (las hojas largas se acuestan más); rapado = casi no se ven. Lo fija quien
// llama a stripeCol (variable global del shader, no uniform).
float gStripeK = 1.0;
float stripeMul(vec2 mowDir, vec3 P) {
  vec3 d = P - cameraPosition;
  float graze = 1.0 - abs(d.y) / max(length(d), 1e-3);   // más fuertes mirando rasante (lejos)
  return 1.0 + uStripeAmp * gStripeK * mix(0.6, 1.15, graze) * stripeS(mowDir, P);
}
vec3 stripeCol(vec3 c, vec2 mowDir, vec3 P) {
  float m = stripeMul(mowDir, P);
  float sl = clamp((m - 1.0) / max(uStripeAmp * gStripeK, 1e-3), -1.0, 1.0);
  c *= m;
  float l = dot(c, vec3(0.3, 0.55, 0.15));
  c = mix(c, vec3(l) * vec3(0.95, 1.05, 0.85), max(sl, 0.0) * 0.16);           // claro: lado plateado de las hojas
  c *= mix(vec3(1.0), vec3(0.92, 1.0, 0.86), max(-sl, 0.0) * 0.5);             // oscuro: verde más profundo
  return c;
}
vec2 decodeDir(vec2 gb) {
  vec2 d = gb * 2.0 - 1.0;
  float l = length(d);
  return l > 0.08 ? d / l : vec2(0.0);
}
// ¿Pasto largo en este punto? (para la sombra que tira el pasto largo sobre lo cortado)
float uncutAt(vec2 xz) {
  vec2 uv = regionUV(xz);
  return step(0.6, textureLod(uCutMap, uv, 0.0).r) * step(0.5, textureLod(uLawnMap, uv, 0.0).r);
}
// ANDANA (2026-10-05): cuánto tapan los recortes caídos en este punto (0..1). dep = uClipMap (densidad), cl = ruido de matas
// (clipNoise: ~20 cm + grano de 5 cm), soft = qué tan difuso el borde (más lejos, más: sin moiré). Densidad baja → sólo las matas
// más gordas (recortes sueltos); alta → casi todo tapado pero con huecos. Nada de borde nítido ni color parejo.
#define CLIP_MIN 0.025  // menos que esto no se dibuja (recortes sueltos lejanos: ahí no se paga nada)
#define CLIP_NEAR 22.0   // hasta acá las hojas se vuelven pedacitos de andana; más lejos sólo tiñen (y el suelo dibuja las matas)
float clipCover(float dep, float cl, float soft) {
  float d = smoothstep(0.0, 0.75, dep);
  float thr = 0.8 - 0.44 * d;
  return smoothstep(thr - soft, thr + soft, cl) * smoothstep(CLIP_MIN, 0.09, dep);
}
// UNA lectura del ruido de matas (suelo y hojas, la misma): G = celdas de ~15 cm, R = grano fino de ~4 cm
#define CLIP_NOISE_UV(xz) ((xz) * 0.85 + vec2(0.31, 0.77))
// pajitas sueltas (sólo el suelo): ruido G estirado (≈ 6 × 1 cm) en dos direcciones que giran de a manchones de ~1 m (cada
// montón tiene sus pedacitos para otro lado; con dos direcciones fijas se leía como una trama cruzada)
// (giro + estiramiento ×2 a lo largo, ×12 a lo ancho; el mismo mapa sirve para las derivadas de textureGrad)
mat2 clipStrawM(float c, float s) { return mat2(2.0 * c, -12.0 * s, 2.0 * s, 12.0 * c); }
float clipNoise(float g, float r) { return g * 0.68 + r * 0.32; }
`,l=`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
  uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
  struct DirectionalLightShadow { float shadowBias; float shadowNormalBias; float shadowRadius; vec2 shadowMapSize; };
  uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
  float shadowAt(vec3 wp) {
    vec4 sc = directionalShadowMatrix[0] * vec4(wp, 1.0);
    sc.xyz /= sc.w;
    if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0) return 1.0;
    float z = sc.z + directionalLightShadows[0].shadowBias - 0.0008;
    vec2 size = directionalLightShadows[0].shadowMapSize;
    vec2 p = sc.xy * size - 0.5;
    vec2 i = floor(p), f = p - i;
    vec2 ts = 1.0 / size;
    vec2 uv0 = (i + 0.5) * ts;
    float a = step(z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], uv0, 0.0)));
    float b = step(z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], uv0 + vec2(ts.x, 0.0), 0.0)));
    float c = step(z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], uv0 + vec2(0.0, ts.y), 0.0)));
    float d = step(z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], uv0 + ts, 0.0)));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
#else
  float shadowAt(vec3 wp) { return 1.0; }
#endif
`,e=`
#include <common>
#include <packing>
#include <fog_pars_vertex>
#include <lights_pars_begin>
${a}
${l}
`,o=`
#include <common>
#include <fog_pars_fragment>
varying vec3 vColor;
void main() {
  gl_FragColor = vec4(vColor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`,t=`
${e}
attribute vec2 aMeta;
uniform sampler2D uPatchTex;   // lista de parches a dibujar (uno por instancia): R = ix, G = iz
uniform float uCell;
uniform vec4 uLodR;        // radio donde se apagan las hojas de nivel 0..3
uniform float uFpTipR;     // pisadas: radio donde las hojas de al lado también se aplastan (grass.js)
uniform float uCutFadeR;   // las hojas cortadas se apagan antes (lejos manda el suelo)
uniform float uWidenK;     // ensanchado con la distancia (cobertura sin parpadeo)
uniform float uLongH;
uniform vec4 uInteract[8]; // x, z, radio, fuerza (ruedas y plato)
uniform vec4 uBoxA[8];     // (2026-10-22) cajas que acuestan el pasto mientras están (carritos): centro x, z, cos, sin
uniform vec4 uBoxB[8];     //   medio ancho, medio largo, fuerza (0 = apagada)
uniform vec4 uBlowA[2];    // (2026-10-23) EL SOPLAHOJAS: donde pega el chorro x, z y para dónde corre el aire (dx, dz)
uniform vec4 uBlowB[2];    //   largo, medio ancho al pegar, fuerza (0 = apagado), -
uniform float uLayer;      // 0 = capa normal · 1 = capa extra (sólo pasto cortado, cerca: más tupido)
uniform float uLayerR;     // radio de la capa extra
#ifdef WILD
// PASTO SALVAJE de afuera del cerco (wild.js, 2026-10-15): la misma hoja, sin mapa de corte. uWildMap (RGBA8, ~1 m) = r hay pasto
// (0 en el agua, la calle, la entrada, las casas; ralo bajo los árboles) · g matas altas · b seco · a maleza; uWildH (R16F, 0,5 m) =
// altura del piso de afuera (la malla de terrain.js, +2,5 cm donde la pisa el mapa de corte). uWildR = (minX, minZ, 1/ancho, 1/largo).
// uWildBand = (desde dónde ralea, hasta dónde llega) en m desde el borde del cerco (uYard): según la calidad.
uniform sampler2D uWildMap;
uniform sampler2D uWildH;
uniform vec4 uWildR;
uniform vec2 uWildBand;
#endif
varying vec3 vColor;

const float HSCALE = HEIGHT_SCALE;

void collapse() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vColor = vec3(0.0);
#ifdef USE_FOG
  vFogDepth = 0.0;
#endif
}

void main() {
  float t = position.z;
  float side = aMeta.y;
  ivec2 patchIx = ivec2(texelFetch(uPatchTex, ivec2(gl_InstanceID, 0), 0).rg * 255.0 + 0.5);
  ivec2 cell = patchIx * PATCH_CELLS + ivec2(position.xy);
  uint sd = uLayer > 0.5 ? 11u : 1u;
  vec4 r = hash4(cell, sd);
  vec4 r2 = hash4(cell, sd + 1u);
  // cada hoja se mueve dentro de la celda de SU nivel (2^nivel celdas finas): así los LOD gruesos no quedan
  // en grilla, y la hoja está en el mismo lugar en todos los LOD donde aparece
  float lvlCells = exp2(aMeta.x);
#ifdef WILD
  // afuera del cerco: sin mapa de corte. Cuántas hojas: uWildMap.r (dónde hay pasto) × la franja (ralea con la distancia al cerco);
  // cada hoja tiene su umbral (las que sobran se apagan de a una, sin línea). Siempre pasto LARGO sin cortar, ni huellas ni andana.
  vec2 root = uWildR.xy + (vec2(cell) + (0.04 + 0.92 * r.xy) * lvlCells) * uCell;
  vec2 uv = (root - uWildR.xy) * uWildR.zw;
  vec4 wm = textureLod(uWildMap, uv, 0.0);
  vec2 yq = max(max(vec2(uYard.x, uYard.z) - root, root - vec2(uYard.y, uYard.w)), 0.0);
  if (yq.x + yq.y <= 0.0) { collapse(); return; }   // adentro del cerco manda el pasto que se corta
  float wDens = wm.r * (1.0 - smoothstep(uWildBand.x, uWildBand.y, length(yq)));
  if (fract(r.z * 5.13 + r2.x * 7.71 + r.w * 1.37) >= wDens) { collapse(); return; }
  vec4 lm = vec4(1.0, 1.0, wm.g, wm.a);
  vec4 cm = vec4(1.0, 0.5, 0.5, 0.0);
  vec4 info = vec4(wm.b, 0.0, wm.g, wm.a);   // r seco · g ralo (ya está en wm.r) · b matas · a maleza
#else
  vec2 root = uRegion.xy + (vec2(cell) + (0.04 + 0.92 * r.xy) * lvlCells) * uCell;
  vec2 uv = regionUV(root);
  ivec2 tx = clamp(ivec2(uv * float(CUT_N)), ivec2(0), ivec2(CUT_N - 1));
  vec4 lm = texelFetch(uLawnMap, tx, 0);
  if (lm.r < 0.5) { collapse(); return; }
  vec4 cm = texelFetch(uCutMap, tx, 0);
  vec4 info = textureLod(uInfoMap, uv, 0.0);  // r seco · g ralo · b matas · a maleza
#endif

  vec2 toCamXZ = lodEye() - root;
  float dist = length(toCamXZ);
  float lv = aMeta.x;
  float rFade = lv < 0.5 ? uLodR.x : (lv < 1.5 ? uLodR.y : (lv < 2.5 ? uLodR.z : uLodR.w));
  bool isCut = cm.r < 0.995;
  // ABONO (2026-10-25, cutmap.js fertilize): en lo cortado, A = cuánto volvió a crecer (1/3 = la altura natural, hasta 3×): la hoja es
  // pasto largo otra vez (alto × growK, abajo); A deja de ser "aplastado" para esta hoja
  float growK = 0.0;
  if (isCut && cm.a > 0.003) { growK = cm.a * 3.0; cm.a = 0.0; isCut = false; }
#ifndef WILD
  if (!isCut && uLGOn > 0.5) { float lgv = texelFetch(uLongGrow, tx, 0).r; if (lgv > 0.002) growK = 1.0 + lgv * 3.0; } // (2026-11-01: el pasto largo abonado)
#endif
  if (isCut) rFade = min(rFade, uCutFadeR);
  if (uLayer > 0.5) { if (!isCut) { collapse(); return; } rFade = uLayerR; }
  // Cada hoja se apaga a SU distancia (entre el 50 % y el 100 % del radio) y se apaga afinándose, no achicándose:
  // así no queda un anillo visible ("campo de fuerza") donde cambia el nivel de detalle.
  float hThr = fract(r.x * 7.31 + r.y * 13.17 + r.z * 3.71);
  // el último nivel (lejos) aguanta casi hasta el borde: si no, a 30-40 m se ve el suelo liso
  bool lastLv = lv > 2.5 && !isCut;
  float thr = rFade * (lastLv ? 0.8 + 0.2 * hThr : 0.5 + 0.5 * hThr);
  float fade = 1.0 - smoothstep(thr - rFade * 0.12, thr, dist);
  if (fade <= 0.001) { collapse(); return; }
#ifdef GOLF
#ifdef WILD
  const vec4 zm = vec4(WILD_GOLF_LEN / 1.6, 0.0, 0.0, 0.0);   // afuera del cerco de la cancha: pastizal (rough sin cortar)
#else
  vec4 zm = textureLod(uZoneMap, uv, 0.0);   // (después del recorte por distancia: las apagadas no la leen)
#endif
  // zonas de la cancha (agente SUELO): largo relativo (1,38 rough profundo · 1,0 rough · 0,52 fairway · 0,46 tee/antegreen ·
  // 0,38 green), tinte de green, PELADO (zm.a: calvas, huellas del camino, juntas de los playones) y, de uInfoMap (golfground.js),
  // humedad (r: 0 mojado … 1 seco) y luz de la pendiente (b). Nada se lee de nuevo; va DESPUÉS del recorte por distancia (las hojas apagadas no pagan nada).
  float gLen = zm.r * 1.6, gGreen = zm.g;
  float gShort = smoothstep(0.95, 0.65, gLen);            // fairway, tee, antegreen, green
  float gDeep = smoothstep(1.02, 1.3, gLen);              // rough profundo
  float gFair = gShort * (1.0 - gGreen);
  float gWet = smoothstep(0.34, 0.06, info.r);            // orillas y hondonadas: lozano
  float gSlope = 0.3 + 1.4 * info.b;                      // N·L del terreno / N·L del plano
  if (fract(r2.y * 7.71 + r.x * 3.13) < smoothstep(0.22, 0.9, zm.a) * 0.82) { collapse(); return; }   // calvas: pocas hojas
  // PASTIZAL (rough sin cortar): champas en fuente. Cada celda de 55 cm tiene su mata; entre mata y mata, claros con menos hojas
  // (se apagan acá, antes de hacer cuentas: el rough sale más barato que el pasto del patio) y más bajas.
  float gTus = 0.0, gTout = 0.0, gTw = 0.0, gTd = 0.0;
  vec2 gTv = vec2(0.0);
  // DESCUIDO (2026-10-09, Tomás: "está muy prolijo… más disparejo, más irregular"): manchones de ~3 m (el mismo ruido que el
  // color de las matas, patchN: se lee acá y no más abajo) donde el fairway/green se pasó (más alto, espigado, más oscuro) y
  // otros más bajos y pajizos (pisados, secos). Sólo el pasto largo lo lee.
  float gPatch = 0.5;
  if (cm.r >= 0.995) gPatch = textureLod(uNoise, root * 0.045, 0.0).g;
  float gOver = smoothstep(0.46, 0.76, gPatch) * gShort, gLow = smoothstep(0.4, 0.14, gPatch) * gShort;
  if (cm.r >= 0.995 && gShort < 0.99) {
    gTus = 1.0 - gShort;
    vec2 tcell = floor(root / 0.55);
    vec4 th = hash4(ivec2(tcell), 7u);
    gTv = root - (tcell + 0.22 + 0.56 * th.xy) * 0.55;
    gTd = length(gTv);
    float tR = 0.13 + 0.12 * th.z;
    gTout = smoothstep(tR * 0.4, tR * 1.9, gTd);
    gTw = th.w;
    if (fract(r.y * 5.37 + r2.w * 2.91) < gTout * gTus * 0.55) { collapse(); return; }
  } else if (cm.r >= 0.995 && gFair > 0.5) {
    // fairway sin cortar, de 8 m para allá: un poco menos tupido (de lejos no se nota; ahorra lo que cuestan las zonas)
    if (fract(r.y * 5.37 + r2.w * 2.91) < 0.15 * smoothstep(8.0, 14.0, dist)) { collapse(); return; }
  }
#endif
#ifdef MAPA
  // MAPAS DE LA GENTE: el largo de cada pasto, el césped fino y lo que es pastizal (campo largo, silvestre). Afuera del mapa (WILD): el de siempre
#ifdef WILD
  const vec4 ms = vec4(0.5, 0.0, 0.0, 0.0);
#else
  vec4 ms = textureLod(uMapSurf, uv, 0.0);
#endif
  float mLen = ms.r * 2.0, mFine = ms.g;
  float mField = smoothstep(1.12, 1.45, mLen) * (1.0 - mFine);
#endif

  float dry = info.r, thin = info.g;
  // ralo bajo los árboles: se apagan hojas (2026-10-16: menos que antes —0,62—: con tantas apagadas se veía el piso liso; lo ralo
  // ahora se lee ralo por el suelo: paja apelmazada y más luz entre las hojas, ver GROUND_FS)
  if (!isCut && r2.y < thin * 0.5) { collapse(); return; }

  // ── PASTOS NUEVOS de la isla (2026-10-16, #define KINDS): cada hoja SIN cortar elige especie con los pesos de uKindMap ──
  // 0 el de siempre · 1 PAJA (pastizal alto con panoja, en macollos abiertos) · 2 MATA (macollo de hoja ancha en fuente) · 3 COLORADO
  // (tieso, puntas rojizas). Paja y mata se juntan en macollos (celdas de 0,7 / 0,5 m): entre macollo y macollo queda el pasto de
  // siempre, así se leen las matas. Cortada, cualquier hoja es el césped de siempre (no se toca nada del corte).
  int sp = 0;
  bool plume = false;           // tallo con penacho (paja)
  float kOut = 0.0;             // 0 en el medio del macollo · 1 afuera
  vec2 kRad = vec2(0.0);        // del centro del macollo hacia la hoja
  vec4 r3 = vec4(0.0);
#if defined(KINDS) && !defined(WILD)
  if (!isCut) {
    vec3 km = textureLod(uKindMap, uv, 0.0).rgb;
    float ksum = km.r + km.g + km.b;
    if (ksum > 0.01) {
      r3 = hash4(cell, sd + 2u);
      sp = r3.x < km.r ? 1 : (r3.x < km.r + km.g ? 2 : (r3.x < ksum ? 3 : 0));
      if (sp == 1 || sp == 2) {
        float cs = sp == 1 ? 0.7 : 0.5;
        vec2 tc = floor(root / cs);
        vec4 th = hash4(ivec2(tc) + 7919, sp == 1 ? 21u : 22u);
        kRad = root - (tc + 0.22 + 0.56 * th.xy) * cs;
        float kd = length(kRad);
        kRad /= max(kd, 1e-3);
        float kR = (sp == 1 ? 0.2 : 0.13) + 0.1 * th.z;
        kOut = smoothstep(kR * 0.35, kR * 1.5, kd);
        if (r3.y < kOut * 0.85) sp = 0;   // entre macollos: el pasto de siempre
      }
      plume = sp == 1 && r3.w < 0.14;
    }
  }
#endif

  float kind = r2.x;            // tipo de hoja (sólo pasto largo)
#ifdef GOLF
  // cancha: el pastizal está espigado (un año sin cortar: el rough profundo casi un cuarto de las hojas); en el green casi nada
  // (2026-10-09: el fairway también espigó: abandonado)
  float seedP = 0.035 + 0.07 * (1.0 - gShort) + 0.12 * gDeep - 0.02 * gGreen + 0.025 * gFair + 0.07 * gOver * (1.0 - gGreen);
#elif defined(MAPA)
  float seedP = 0.05 + 0.09 * mField - 0.04 * mFine;   // (mapas: el pastizal espigado, el fino casi nada)
#else
  const float seedP = 0.05;
#endif
  // (las especies nuevas tienen su propia forma: sólo el colorado echa espigas —las de siempre, más—, ver abajo)
  bool seedStem = !isCut && (sp == 0 ? kind < seedP : (sp == 3 && r3.w < 0.16));
  bool bent = !isCut && sp == 0 && !seedStem && kind >= 0.05 && kind < 0.17;
  bool dead = !isCut && sp == 0 && !seedStem && kind >= 0.17 && kind < 0.23;
  bool wild = !isCut && sp == 0 && !seedStem && kind >= 0.23 && kind < 0.29;   // pelos sueltos más altos que el resto (desprolijo)
#ifdef GOLF
  // (2026-10-09, Tomás: "está muy prolijo… debería estar bastante más descuidado") fairway y tee con pelos sueltos (la mitad que
  // en el rough), hojas vencidas y muertas como en cualquier pasto abandonado; el green, algo más fino y parejo, pero no alfombra
  if (gShort > 0.5) {
    if (gGreen > 0.5) { wild = wild && kind < 0.245 + 0.03 * gOver; bent = bent && kind < 0.12; dead = dead && kind < 0.2; }
    else wild = wild && kind < 0.262 + 0.028 * gOver;
  }
  bool gGram = false;   // fairway: gramilla entre el pasto
#endif

  // ── Alto, ancho, inclinación ──
  float H, W, lean, c1, h1;
  float fpTip = 0.0, fpL = 0.0;   // pisada debajo de la punta / cuánto de pisada a pie tiene esta hoja (ver abajo)
  float blK = 0.0;                // (2026-10-23) cuánto la dobla el chorro del soplahojas (ver abajo)
  float clipCov = 0.0, clipTop = 0.0;   // andana encima de esta hoja (ver abajo)
  bool piece = false;                    // esta hoja es un PEDACITO de pasto cortado tirado encima (andana)
  float pieceLift = 0.0;                 // a qué altura queda apoyado (arriba del césped o enganchado en el pasto largo)
  float depV = 0.0;                      // andana (uClipMap) en la raíz: de lejos sólo tiñe (las matas las dibuja el suelo)
  float clipFr = 0.0;                    // (pedacitos) qué tan fresco está (uClipFresh): verde claro → pajizo
  vec2 leanDir;
  float phi = r2.z * 6.2831853;
  vec2 rndDir = vec2(cos(phi), sin(phi));
  vec2 mowDir = decodeDir(cm.gb);
  float hCut = cm.r * HSCALE;
  float hk = smoothstep(0.025, 0.10, hCut);   // 0 = plato abajo de todo (rapado) · 1 = plato arriba (corte alto)
  if (isCut) {
    // rapado: hojas más cortas y algunas faltan (se ve la tierra); alto: más parejo, tupido y más vencido
#ifdef GOLF
    // el green aguanta el corte bajo (agrostis): ahí no se pela, queda alfombra pareja y fina
    if (hCut < 0.04 && r2.y < 0.3 * (1.0 - smoothstep(0.02, 0.04, hCut)) * (1.0 - gGreen)) { collapse(); return; }
    H = hCut * mix(0.72 + 0.42 * r.z, 0.9 + 0.2 * r.z, gGreen);
    W = (0.0038 + 0.0036 * r.w) * mix(0.9, 1.15, hk) * mix(1.0, 0.8, gGreen);
#elif defined(MAPA)
    // (mapas) el césped fino aguanta el corte bajo como el green: alfombra pareja y fina, sin pelarse
    if (hCut < 0.04 && r2.y < 0.3 * (1.0 - smoothstep(0.02, 0.04, hCut)) * (1.0 - mFine)) { collapse(); return; }
    H = hCut * mix(0.72 + 0.42 * r.z, 0.9 + 0.2 * r.z, mFine);
    W = (0.0038 + 0.0036 * r.w) * mix(0.9, 1.15, hk) * mix(1.0, 0.8, mFine);
#else
    if (hCut < 0.04 && r2.y < 0.3 * (1.0 - smoothstep(0.02, 0.04, hCut))) { collapse(); return; }
    H = hCut * (0.72 + 0.42 * r.z);
    W = (0.0038 + 0.0036 * r.w) * mix(0.9, 1.15, hk);
#endif
    float a = atan(mowDir.y, mowDir.x) + (r2.z - 0.5) * 1.3;
    leanDir = length(mowDir) > 0.0 ? vec2(cos(a), sin(a)) : rndDir;
    lean = 0.22 + 0.5 * r2.w + 0.35 * hk;
    c1 = 0.25; h1 = 0.55;
    // ANDANA (2026-10-05): adentro de una mata de recortes, cada hoja (al azar, según cuánto tapa la mata: en el borde quedan
    // sueltos) se vuelve un PEDACITO de pasto cortado (3–9 cm) acostado para cualquier lado ARRIBA del césped (más alto en el
    // centro de la mata: montoncito con volumen). Sin geometría nueva: son las mismas hojas.
    float depB = textureLod(uClipMap, uv, 0.0).r;
    depV = depB;
    if (depB > CLIP_MIN && dist < CLIP_NEAR) {
      vec4 cn = textureLod(uNoise, CLIP_NOISE_UV(root), 0.0);
      float cl = clipNoise(cn.g, cn.r);
      clipCov = clipCover(depB, cl, 0.08 + 0.3 * smoothstep(3.0, 30.0, dist));
      clipTop = smoothstep(0.0, 0.3, cl - (0.8 - 0.44 * smoothstep(0.0, 0.75, depB)));
      // (2026-10-19, pulido) más pedacitos donde hay mucho (un montón: todos), algunos apoyados en otros (menos acostados) y la
      // capa más alta cuanto más cargado: volumen, no una mancha pintada
      float heavyK = smoothstep(0.55, 0.85, depB);
      if (r2.y < mix(0.9 * clipCov, 1.0, heavyK) * (1.0 - smoothstep(CLIP_NEAR - 8.0, CLIP_NEAR, dist))) {
        piece = true;
        clipFr = textureLod(uClipFresh, uv, 0.0).r;
        leanDir = rndDir;
        lean = 1.3 + 0.22 * r2.w - 0.45 * step(0.78, r.y) * r.z;
        H = 0.04 + 0.07 * r.x * r.x;
        W = 0.006 + 0.0045 * r.w;
        c1 = 0.35; h1 = 0.45;
        pieceLift = hCut * (0.45 + 0.5 * r.w) * (0.55 + 0.75 * clipTop) + (0.012 + 0.05 * heavyK) * smoothstep(0.1, 0.7, depB) * r.y * (0.5 + clipTop);
      }
    }
  } else {
    // Matas: ruido de ~1 m (manchones altos y bajos) + ~30 cm (mechones) → alto bien desparejo
    float tuft = textureLod(uNoise, root * 0.11 + vec2(0.37, 0.11), 0.0).g;
    float clump = textureLod(uNoise, root * 0.42 + vec2(0.71, 0.29), 0.0).r;
    // (2026-10-16: el piso de lo más bajo, un poco más alto —antes 0,62 × 0,78—: ahí "el pasto sobresale muy poquito del piso")
    float hMul = mix(0.68, 1.38, smoothstep(0.25, 0.75, tuft)) * mix(0.82, 1.22, clump);
#ifdef GOLF
    // fairway/green: manchones y mechones casi como en el rough (2026-10-09; antes se aplanaban al 15 %: "muy prolijo")
    hMul = mix(hMul, 1.0 + 0.55 * (hMul - 1.0), gShort * mix(0.1, 0.7, gGreen));
    hMul *= 1.0 + (0.8 * gOver - 0.32 * gLow) * (1.0 - 0.55 * gGreen);   // manchones pasados (hasta la rodilla) y bajos
#endif
    H = uLongH * (0.45 + 0.8 * r.z) * hMul * mix(0.8, 1.45, lm.b) * (1.0 - 0.22 * thin) * (1.0 - 0.12 * dry);   // (2026-10-16: ralo/seco menos petiso: 0,35/0,18)
    W = 0.0042 + 0.0058 * r.w;
#ifdef GOLF
    // rough profundo alto, fairway/tee/green más bajos (todo crecido: abandonada); lo pisado/pelado, más bajo; lo mojado, más alto
    H *= gLen * (1.0 - 0.45 * zm.a) * (1.0 + 0.15 * gWet);
    H *= mix(1.0, (0.62 + 0.3 * r.z) / (0.45 + 0.8 * r.z), gShort * mix(0.15, 0.65, gGreen));   // algo menos de diferencia entre hojas (el green, más)
    W *= mix(1.0, 0.8, gGreen);      // green: hoja fina
#endif
#ifdef MAPA
    // MAPAS DE LA GENTE: el largo de cada pasto (uMapSurf.r); el fino, parejo y de hoja fina
    H *= mLen * mix(1.0, (0.62 + 0.3 * r.z) / (0.45 + 0.8 * r.z), mFine * 0.7);
    W *= mix(1.0, 0.8, mFine);
#endif
    // los mechones se vencen juntos para el mismo lado (pasto pisado, remolinos): nada de hojas todas paradas
    float ca = textureLod(uNoise, root * 0.23 + vec2(0.13, 0.57), 0.0).b * 12.566;
    vec2 clumpDir = vec2(cos(ca), sin(ca));
    leanDir = normalize(mix(rndDir, clumpDir, 0.55) + vec2(1e-4, 0.0));
    lean = 0.14 + 0.75 * r2.w * r2.w + 0.25 * smoothstep(0.55, 0.9, clump);
    c1 = 0.18; h1 = 0.6;
#ifdef GOLF
    lean *= mix(1.0, 0.6, gGreen) * mix(1.0, 1.05, gFair);   // green paradito y tupido; fairway (kikuyo/gramilla crecidos) un poco más acostado
    // pastizal: las hojas salen del centro de la mata y se abren hacia afuera; la mata es más alta en el medio; hoja más fina
    if (gTus > 0.01) {
      H *= mix(1.0, (1.18 - 0.75 * gTout) * (0.85 + 0.3 * gTw), gTus);
      leanDir = normalize(mix(leanDir, gTv / max(gTd, 1e-3), 0.75 * gTus * smoothstep(0.02, 0.1, gTd)) + vec2(1e-4, 0.0));
      lean = mix(lean, 0.2 + 0.85 * gTout + 0.25 * r2.w, gTus * 0.85);
      W *= mix(1.0, 0.72, gTus);
    }
#endif
    if (growK > 0.0) { H = max(H * growK, hCut * (0.72 + 0.42 * r.z)); W *= 1.0 + 0.3 * max(0.0, growK - 1.0); } // (abono: rebrota; doble/triple, más alto y grueso)
    if (seedStem) { H *= 1.55; W = 0.0016; lean *= 0.4; }
    if (bent) { lean = 1.0 + 0.6 * r2.w; c1 = 0.04; h1 = 0.92; H *= 1.15; }
    if (dead) { lean = 0.6 + 0.8 * r2.w; }
    if (wild) { H *= 1.35 + 0.4 * r.x; lean = 0.25 + 0.6 * r2.w; leanDir = rndDir; }
#ifdef GOLF
    if (seedStem) { H *= 1.12; lean = 0.3 + 0.45 * r2.w; }   // espigas que se arquean con el peso de la semilla
    // FAIRWAY: manchones de gramilla (rastrera, más clara y fina) entre el kikuyo
    if (gFair > 0.5 && !seedStem && r2.y < smoothstep(0.45, 0.7, tuft) * 0.75) { gGram = true; H *= 0.55; W *= 0.7; lean = 0.85 + 0.4 * r2.w; }
#endif
    // PASTOS NUEVOS (KINDS): alto, ancho y forma de cada especie (reemplaza lo de arriba; huellas, pisadas, borde de corte y andana
    // de abajo valen igual)
    if (sp > 0) {
      float kv = mix(0.86, 1.12, clump) * (1.0 - 0.3 * thin) * (1.0 - 0.12 * dry);
      if (sp == 1) {          // PAJA: hasta la cintura, hoja finita que se arquea hacia afuera del macollo; penachos más arriba
        H = uLongH * (1.7 + 1.0 * r3.z) * (1.12 - 0.3 * kOut) * kv;
        W = 0.0032 + 0.0028 * r.w;
        leanDir = normalize(mix(leanDir, kRad, 0.6) + vec2(1e-4, 0.0));
        lean = 0.3 + 0.55 * kOut + 0.35 * r2.w;
        c1 = 0.12; h1 = 0.8;
        if (plume) { H *= 1.25; W = 0.0017; lean = 0.16 + 0.32 * r2.w; c1 = 0.3; h1 = 0.85; }
      } else if (sp == 2) {   // MATA: hasta la rodilla, hoja ancha en fuente (las de afuera del macollo, más acostadas)
        H = uLongH * (1.35 + 0.8 * r3.z) * (1.15 - 0.5 * kOut) * kv;
        W = 0.009 + 0.0075 * r.w;
        leanDir = normalize(mix(rndDir, kRad, 0.8) + vec2(1e-4, 0.0));
        lean = 0.3 + 0.9 * kOut + 0.25 * r2.w;
        c1 = 0.08; h1 = 0.88;
      } else {                // COLORADO: tieso y parado, más alto que el de siempre, espigas rojizas
        H = uLongH * (1.05 + 0.7 * r3.z) * kv;
        W = 0.0036 + 0.003 * r.w;
        leanDir = normalize(mix(rndDir, clumpDir, 0.4) + vec2(1e-4, 0.0));
        lean = 0.12 + 0.45 * r2.w * r2.w;
        c1 = 0.22; h1 = 0.58;
        if (seedStem) { H *= 1.3; W = 0.0016; lean = 0.12 + 0.2 * r2.w; }
      }
#ifdef MAPA
      H *= clamp(mLen, 0.5, 1.2);   // (mapas: el largo que eligió el autor, sin que la paja del silvestre pase la cintura)
#endif
    }
    // borde de corte: si al lado ya está cortado, se vence hacia ese lado (como en la realidad)
#ifndef WILD
    if (dist < 18.0) {
      float edgeK = 1.0 - smoothstep(12.0, 18.0, dist); // sin corte brusco a los 18 m
      float e = 0.09;
      vec2 cdir = vec2(0.0);
      cdir.x += step(texelFetch(uCutMap, clamp(ivec2(regionUV(root + vec2(e, 0.0)) * float(CUT_N)), ivec2(0), ivec2(CUT_N - 1)), 0).r, 0.995);
      cdir.x -= step(texelFetch(uCutMap, clamp(ivec2(regionUV(root - vec2(e, 0.0)) * float(CUT_N)), ivec2(0), ivec2(CUT_N - 1)), 0).r, 0.995);
      cdir.y += step(texelFetch(uCutMap, clamp(ivec2(regionUV(root + vec2(0.0, e)) * float(CUT_N)), ivec2(0), ivec2(CUT_N - 1)), 0).r, 0.995);
      cdir.y -= step(texelFetch(uCutMap, clamp(ivec2(regionUV(root - vec2(0.0, e)) * float(CUT_N)), ivec2(0), ivec2(CUT_N - 1)), 0).r, 0.995);
      float cl = length(cdir);
      if (cl > 0.0) {
        float k = (0.35 + 0.5 * r.w) * step(0.25, r2.y);   // no todas: algunas siguen paradas
        leanDir = normalize(mix(leanDir, cdir / cl, 0.75 * edgeK));
        lean = mix(lean, max(lean, 0.45 + 0.6 * r2.w) + 0.35 * k, edgeK);
      }
    }
#endif
    // huellas de rueda y pisadas: acostado en la dirección de la pisada
    float tr = cm.a;
    if (tr > 0.0) {
      vec2 td = decodeDir(cm.gb);
      // pisada a pie (cutmap.footprint: dirección a media fuerza): las hojas quedan dobladas bajo la bota, más cortas y chatas
      float fpK = tr * (1.0 - smoothstep(0.62, 0.86, length(cm.gb * 2.0 - 1.0)));
      H *= 1.0 - 0.5 * fpK;
      if (length(td) > 0.0) {
        float ta = atan(td.y, td.x) + (r2.z - 0.5) * 0.9;
        leanDir = normalize(mix(leanDir, vec2(cos(ta), sin(ta)), smoothstep(0.0, 0.5, tr)));
      }
      lean = mix(lean, 1.25 + 0.2 * r2.w, smoothstep(0.0, 0.9, tr));
      lean = mix(lean, 1.42 + 0.1 * r2.w, fpK);
      fpL = fpK;
      c1 = mix(c1, 0.45, tr);
      h1 = mix(h1, 0.3, tr);
    }
    // pisadas (2026-10-05): la hoja de al lado cuya punta caía arriba de la pisada también quedó abajo de la bota → aplastada,
    // doblada para su propio lado (si no, el pasto de alrededor, de 30–60 cm, tapa la huella). Sólo pisadas (GB a media fuerza),
    // no las ruedas. Una lectura más, sólo de cerca y sólo en el halo de una pisada (A > 0): el resto del pasto no paga nada.
    if (cm.a > 0.0 && dist < uFpTipR) {   // cm.a > 0: halo de una pisada (cutmap.footprint) o huella de rueda
      vec2 tipXZ = root + leanDir * (sin(min(lean, 1.2)) * H * 0.75);
      vec4 ct = texelFetch(uCutMap, clamp(ivec2(regionUV(tipXZ) * float(CUT_N)), ivec2(0), ivec2(CUT_N - 1)), 0);
      fpTip = ct.a * step(0.995, ct.r) * (1.0 - smoothstep(0.62, 0.86, length(ct.gb * 2.0 - 1.0)));
      float k = max(0.0, fpTip - tr);
      fpL = max(fpL, fpTip);
      lean = mix(lean, 1.4 + 0.1 * r2.w, k);
      H *= 1.0 - 0.3 * k;
      c1 = mix(c1, 0.45, k); h1 = mix(h1, 0.3, k);
    }
    // ANDANA arriba del pasto largo: por matas, algunas hojas se vuelven pedacitos cortados enganchados arriba, a la altura de
    // las puntas de alrededor (el alto de la propia hoja), acostados para cualquier lado
#ifdef WILD
    float depL = 0.0;
#else
    float depL = textureLod(uClipMap, uv, 0.0).r;
#endif
    depV = depL;
    if (depL > CLIP_MIN && r2.y < 0.5 && !seedStem && dist < CLIP_NEAR) {   // (sólo las que pueden ser pedacitos)
      vec4 cn = textureLod(uNoise, CLIP_NOISE_UV(root), 0.0);
      float cl = clipNoise(cn.g, cn.r);
      clipCov = clipCover(depL, cl, 0.12 + 0.25 * smoothstep(3.0, 30.0, dist));
      clipTop = smoothstep(0.0, 0.3, cl - (0.8 - 0.44 * smoothstep(0.0, 0.75, depL)));
      if (r2.y < 0.5 * clipCov * (1.0 - smoothstep(CLIP_NEAR - 8.0, CLIP_NEAR, dist))) {
        piece = true;
        clipFr = textureLod(uClipFresh, uv, 0.0).r;
        pieceLift = H * (0.42 + 0.3 * r.w);
        leanDir = rndDir;
        lean = 1.25 + 0.25 * r2.w;
        H = 0.04 + 0.06 * r.x * r.x;
        W = 0.006 + 0.0045 * r.w;
        c1 = 0.35; h1 = 0.45;
      }
    }
  }
  H *= mix(0.8, 1.0, fade);
  if (H < 0.003) { collapse(); return; }
  // (2026-10-25, EL DRON) con el centro del detalle fijo (uLodO.w = 1) uLodO.z = la altura del ojo sobre el pasto: el ancho de cobertura se
  // calcula con la distancia DE VERDAD (si no, las hojas de justo abajo del dron a 30 m quedaban finitas como de cerca y "desaparecía el pasto")
  float wDist = uLodO.w > 0.5 ? length(vec2(dist, uLodO.z)) : dist;
  W *= max(1.0, pow(wDist * uWidenK, 0.85)) * fade;

  // ── Desplazamiento de la punta: inclinación + viento + lo que lo aplasta ──
  vec2 T = leanDir * sin(lean) * H;
  float g = 0.0;
  {
    g = gustAt(root);
    float flutter = sin(uTime * (2.3 + 2.2 * r.z) + r.w * 6.28 + dot(root, uWind.xy) * 0.9);
    vec2 wperp = vec2(-uWind.y, uWind.x);
    vec2 wv = uWind.xy * (0.10 + 0.75 * g) + wperp * flutter * 0.07 + uWind.xy * flutter * 0.05 * (0.4 + g);
    T += wv * uWind.z * H * (isCut ? 0.25 : 1.0) * (seedStem || plume ? 1.3 : 1.0);
  }
  vec2 push = vec2(0.0);
  float flatK = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 it = uInteract[i];
    if (it.w <= 0.0) continue;
    vec2 dv = root - it.xy;
    float dl = length(dv) + 1e-4;
    float k = it.w * (1.0 - smoothstep(it.z * 0.45, it.z * 1.6, dl));
    push += dv / dl * k;
    flatK = max(flatK, k);
  }
  // (2026-10-22) abajo de la caja de un carrito: acostado mientras está (no queda marca; las huellas son sólo de las ruedas)
  float boxK = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 bb = uBoxB[i];
    if (bb.z <= 0.0) continue;
    vec4 ba = uBoxA[i];
    vec2 bd = root - ba.xy;
    vec2 bl = vec2(bd.x * ba.z - bd.y * ba.w, bd.x * ba.w + bd.y * ba.z);
    vec2 be = abs(bl) - bb.xy;
    boxK = max(boxK, bb.z * (1.0 - smoothstep(-0.05, 0.06, max(be.x, be.y))));
  }
  // (2026-10-23) EL SOPLAHOJAS (src/minigames/blower/air.js): el chorro a ras del piso acuesta y sacude el pasto PARA ADELANTE (no para
  // afuera como una rueda), con aleteo; donde pega, lo aplasta un poco
  for (int i = 0; i < 2; i++) {
    vec4 ba = uBlowA[i], bb = uBlowB[i];
    if (bb.z <= 0.0) continue;
    vec2 rd = root - ba.xy;
    float s = dot(rd, ba.zw), w = dot(rd, vec2(-ba.w, ba.z));
    if (s < -0.45 || s > bb.x) continue;
    float lat = w / (bb.y + 0.18 * max(s, 0.0));
    if (abs(lat) > 2.4) continue;
    float fs = s < 0.0 ? 0.65 * (1.0 + s / 0.45) : pow(1.0 - s / bb.x, 0.55);
    float k = bb.z * fs * exp(-lat * lat);
    float fl = 0.66 + 0.22 * sin(uTime * (19.0 + 8.0 * r.z) + r.w * 6.28 - s * 7.0) + 0.12 * sin(uTime * 5.3 - s * 3.1 + w * 4.0);
    vec2 bdir = normalize(ba.zw + vec2(-ba.w, ba.z) * lat * (s < 0.4 ? 0.45 : 0.15));
    push += bdir * k * fl * 1.7;
    flatK = max(flatK, k * 0.62);
    blK = max(blK, k * (0.75 + 0.25 * fl));
  }
  T += push * H * 1.1;
  float lt = length(T);
  float maxT = H * 0.97;
  if (lt > maxT) { T *= maxT / lt; lt = maxT; }
  float tipY = sqrt(max(H * H - lt * lt, 0.0)) * (1.0 - 0.55 * flatK) * (1.0 - 0.88 * boxK);

  // Curva (Bézier cuadrática): base dura, punta que se vence.
  vec3 P1 = vec3(T.x * c1, tipY * h1 + (bent ? H * 0.25 : 0.0), T.y * c1);
  vec3 P2 = vec3(T.x, tipY, T.y);
  float it_ = 1.0 - t;
  vec3 pc = 2.0 * it_ * t * P1 + t * t * P2;
  vec3 tang = normalize(2.0 * it_ * P1 + 2.0 * t * (P2 - P1) + vec3(0.0, 1e-4, 0.0));

  // Lado de la hoja: perpendicular a donde se vence; gira un poco hacia la cámara (no quedan de canto).
  vec2 ld = lt > 1e-4 ? T / lt : rndDir;
  vec3 S = vec3(-ld.y, 0.0, ld.x);
  vec2 vh = toCamXZ / max(dist, 1e-3);
  vec3 Sc = vec3(-vh.y, 0.0, vh.x);
  if (dot(S, Sc) < 0.0) Sc = -Sc;
  S = normalize(mix(S, Sc, 0.25 + 0.5 * smoothstep(3.0, 25.0, dist)));

  float w;
  if (isCut) w = W * (1.0 - 0.25 * t);                       // cortada: punta roma
  else if (seedStem) w = t > 0.68 ? 0.0065 * sin(3.1416 * clamp((t - 0.66) / 0.34, 0.0, 1.0)) * max(1.0, dist * uWidenK) : W;
  else if (plume) w = t > 0.45 ? 0.015 * pow(max(sin(3.1416 * clamp((t - 0.42) / 0.58, 0.0, 1.0)), 0.0), 0.6) * max(1.0, dist * uWidenK) * fade : W;   // penacho (paja), en punta
  else w = W * (1.0 - t * t) * (1.0 + 0.25 * sin(t * 3.1416)); // larga: en punta
#ifdef WILD
  float groundY = textureLod(uWildH, uv, 0.0).r - 0.03;   // (la malla de afuera va en triángulos de 0,5 m: un poco más hundida)
#else
  float groundY = textureLod(uHeightMap, uv, 0.0).r - 0.012;
#endif
  vec3 P = vec3(root.x, groundY + pieceLift, root.y) + pc + S * (side * w * 0.5);

  // ── Normal (redondeada a lo ancho) ──
  vec3 V = normalize(cameraPosition - P);
  vec3 N = normalize(cross(S, tang));
  if (dot(N, V) < 0.0) N = -N;
  vec3 Nr = normalize(N + S * side * 0.55);
  vec3 Ns = normalize(mix(Nr, vec3(0.0, 1.0, 0.0), isCut ? 0.45 : 0.35));

  // ── Color base ──
  vec3 alb;
  float hv = r.w - 0.5, hv2 = r2.w - 0.5;
  if (isCut) {
    alb = mix(uCCutBase, uCCutTip, smoothstep(0.0, 1.0, t) * (0.5 + 0.6 * r.z));
    alb *= (0.7 + 0.55 * r2.y) * vec3(1.0 + hv * 0.24, 1.0 + hv2 * 0.1, 1.0 - hv * 0.2);
    // altura de corte bien distinta a la vista: rapado = verde claro amarillento; alto = verde profundo
    alb *= mix(vec3(1.12, 1.08, 0.86), vec3(0.8, 0.92, 0.84), hk);
    float scalp = 1.0 - smoothstep(0.022, 0.05, hCut);   // corte bajito: más pálido, pajizo
#ifdef GOLF
    scalp *= 1.0 - gGreen;
#endif
#ifdef MAPA
    scalp *= 1.0 - mFine;
#endif
    alb = mix(alb, uCDry * 0.9, scalp * 0.38);
    gStripeK = mix(0.65, 1.35, hk);
    alb = mix(alb, uCCutFresh, smoothstep(0.82, 1.0, t) * (0.08 + 0.18 * r.z));  // punta recién cortada
#ifdef GOLF
    // green cortado: alfombra esmeralda pareja (menos variación entre hojas) con franjas marcadas; fairway: verde vivo;
    // rough cortado: más oliva; lo seco, más pajizo; lo mojado, más verde
    alb = mix(alb, mix(uCCutBase, uCCutTip, 0.35 + 0.5 * t) * (0.9 + 0.2 * r2.y) * vec3(0.66, 1.0, 1.4), gGreen * 0.8);
    gStripeK = mix(gStripeK, 1.15, gGreen);
    alb *= mix(vec3(1.0), vec3(1.05, 1.06, 0.9), gFair * 0.6);
    alb = mix(alb, alb * vec3(1.08, 0.98, 0.72), (1.0 - gShort) * 0.55);
    alb = mix(alb, uCDry * 0.85, clamp((info.r - 0.55) * 1.6, 0.0, 1.0) * 0.3 * (1.0 - gGreen));
    alb *= mix(vec3(1.0), vec3(0.88, 1.03, 0.9), gWet * 0.6);
#endif
#ifdef MAPA
    // (mapas) el fino cortado: alfombra esmeralda con franjas marcadas (como el green) · el campo cortado, más oliva
    alb = mix(alb, mix(uCCutBase, uCCutTip, 0.35 + 0.5 * t) * (0.9 + 0.2 * r2.y) * vec3(0.66, 1.0, 1.4), mFine * 0.8);
    gStripeK = mix(gStripeK, 1.15, mFine);
    alb = mix(alb, alb * vec3(1.06, 0.98, 0.78), mField * 0.4);
#endif
    alb = stripeCol(alb, mowDir, P);
    // andana: el pedacito tirado (verde claro tirando a pajizo, cada uno distinto; los de arriba del montón, más claros) y lo
    // que queda abajo de la mata, un poco más oscuro
    if (piece) { vec3 cc = clipColor(clipFr, fract(r.y * 7.3 + r.w)); alb = mix(cc * vec3(0.84, 0.92, 0.64), mix(cc, uCDry, 0.45) * 0.95, r.z * r.z) * (0.78 + 0.5 * r2.w) * (0.8 + 0.3 * clipTop) * mix(0.8, 1.0, t); }
    else alb = mix(alb * (1.0 - 0.32 * clipCov), uCClip * vec3(0.84, 0.92, 0.64), smoothstep(0.05, 0.8, depV) * 0.3 * smoothstep(CLIP_NEAR - 8.0, CLIP_NEAR, dist));
  } else {
    alb = mix(uCLongBase, uCLongMid, smoothstep(0.0, 0.5, t));
    alb = mix(alb, uCLongTip, smoothstep(0.4, 1.0, t) * (0.45 + 0.55 * r.z));
    alb *= (0.85 + 0.3 * r2.y) * vec3(1.0 + hv * 0.22, 1.0 + hv2 * 0.1, 1.0 - hv * 0.18);
#ifdef GOLF
    float patchN = gPatch;   // (leído arriba, el mismo ruido)
#else
    float patchN = textureLod(uNoise, root * 0.045, 0.0).g;
#endif
    alb *= mix(vec3(1.06, 1.04, 0.92), vec3(0.8, 0.9, 0.86), lm.b) * (0.84 + 0.32 * patchN);   // matas: más oscuras
    alb = mix(alb, alb * vec3(0.82, 0.95, 1.05), smoothstep(0.45, 0.8, info.a) * 0.6);      // maleza/trébol
    float dryA = clamp((dry - 0.5) * 1.8 + hv2 * 0.6, 0.0, 1.0);
    alb = mix(alb, uCDry * (0.7 + 0.4 * t), dryA * smoothstep(0.1, 0.7, t) * 0.55);
    float tipDry = smoothstep(0.86 - 0.2 * r.z * (0.3 + dry), 1.0, t) * (0.25 + 0.6 * dry);
#ifdef GOLF
    {
      // las zonas se tienen que leer (de cerca y de lejos): rough profundo pajizo con espigas, rough verde profundo, fairway/tee
      // verde claro y parejo, green esmeralda azulado. Lo mojado (orillas, hondonadas) más verde; lo seco, más pajizo.
      float gRough = (1.0 - gShort) * (1.0 - gDeep);
      tipDry = mix(tipDry, max(tipDry, 0.55 + 0.4 * r.z), gDeep * 0.8 * (1.0 - 0.6 * gWet));
      alb = mix(alb, uCDry * (0.62 + 0.45 * t) * (0.85 + 0.3 * r2.y), gDeep * smoothstep(0.15, 0.85, t) * (0.35 + 0.4 * r.z) * (1.0 - 0.5 * gWet));
      alb *= mix(vec3(1.0), vec3(0.92, 0.97, 0.94), gRough * 0.6);                                  // rough: pastizal
      // fairway y green (2026-10-09: abandonados, NO parejos): matas más oscuras (uLawnMap.b), manchones claros y oscuros
      // (patchN, ~3 m), pajizo donde está seco (uInfoMap.r: manchas secas de golfground.js) y puntas secas
      vec3 gFairC = mix(G_FAIR_LO, G_FAIR_HI, 0.22 + 0.6 * t) * (0.88 + 0.24 * r2.y) * mix(vec3(0.9, 0.94, 0.96), vec3(1.1, 1.06, 0.9), dry);
      gFairC *= mix(vec3(1.06, 1.04, 0.9), vec3(0.76, 0.88, 0.82), lm.b) * mix(vec3(1.0), vec3(0.78, 0.9, 0.8), gOver) * (0.88 + 0.24 * patchN);
      gFairC = mix(gFairC, uCDry * (0.62 + 0.5 * t), clamp(clamp((dry - 0.42) * 1.7, 0.0, 1.0) + 0.6 * gLow, 0.0, 1.0) * smoothstep(0.1, 0.75, t) * (0.35 + 0.35 * r.z));
      alb = mix(alb, gFairC, gFair * 0.72);   // fairway
      tipDry *= 1.0 - 0.8 * max(gGreen * 0.8, gFair * 0.3) * (1.0 - 0.6 * gOver);
      vec3 gGreenC = mix(G_GREEN_LO, G_GREEN_HI, 0.25 + 0.65 * t) * (0.9 + 0.2 * r2.y) * mix(1.04, 0.84, lm.b) * (0.88 + 0.24 * patchN);
      alb = mix(alb, gGreenC, gGreen * 0.86);  // green
      if (gGram) alb = mix(alb, mix(uCCutBase, uCCutTip, 0.4 + 0.5 * t) * vec3(1.15, 1.05, 0.72), 0.6);                   // gramilla
      alb = mix(alb, alb * vec3(0.82, 1.06, 0.88), gWet * 0.7);
      tipDry *= 1.0 - 0.7 * gWet;
    }
#endif
#ifdef MAPA
    {
      // MAPAS DE LA GENTE: el césped fino, esmeralda parejo (como un green) · el pasto de campo y el silvestre, pastizal de puntas pajizas
      vec3 fC = mix(M_FINE_LO, M_FINE_HI, 0.25 + 0.65 * t) * (0.9 + 0.2 * r2.y) * mix(1.04, 0.84, lm.b) * (0.88 + 0.24 * patchN);
      alb = mix(alb, fC, mFine * 0.82);
      tipDry *= 1.0 - 0.8 * mFine;
      tipDry = mix(tipDry, max(tipDry, 0.45 + 0.4 * r.z), mField * 0.6);
      alb = mix(alb, uCDry * (0.62 + 0.45 * t) * (0.85 + 0.3 * r2.y), mField * smoothstep(0.15, 0.85, t) * (0.25 + 0.35 * r.z));
      alb *= mix(vec3(1.0), vec3(0.93, 0.97, 0.9), mField * 0.6);
    }
#endif
    alb = mix(alb, uCDry, tipDry * 0.6);
    if (dead) alb = mix(alb, uCDead, 0.85);
#ifdef KINDS
    // PASTOS NUEVOS: su paleta (las manchas de ~3 m, lo seco y la variación entre hojas como el resto)
    if (sp > 0) {
      vec3 cb = sp == 1 ? K_PAJA_B : (sp == 2 ? K_MATA_B : K_COLO_B);
      vec3 cm2 = sp == 1 ? K_PAJA_M : (sp == 2 ? K_MATA_M : K_COLO_M);
      vec3 ct = sp == 1 ? K_PAJA_T : (sp == 2 ? K_MATA_T : K_COLO_T);
      float tm = sp == 2 ? 0.55 : (sp == 3 ? 0.6 : 0.4);   // dónde empieza la punta (la mata es verde casi entera; el colorado, rojizo arriba)
      alb = mix(cb, cm2, smoothstep(0.0, tm, t));
      alb = mix(alb, ct, smoothstep(tm - 0.1, 1.0, t) * (sp == 2 ? 0.5 + 0.5 * r.z : 0.65 + 0.35 * r.z));
      alb *= (0.84 + 0.32 * r2.y) * vec3(1.0 + hv * 0.2, 1.0 + hv2 * 0.08, 1.0 - hv * 0.16) * (0.86 + 0.28 * patchN);
      if (sp == 2) alb = mix(alb, K_PAJA_T * 0.8, smoothstep(0.82, 1.0, t) * step(0.7, r3.z) * 0.6);   // alguna punta amarillenta
      if (sp == 3) alb = mix(alb, uCDry * 0.85, smoothstep(0.5, 1.0, t) * step(0.6, r3.y) * 0.45);    // y alguna pajiza entre las rojas
      alb = mix(alb, uCDry * (0.7 + 0.4 * t), clamp((dry - 0.55) * 1.6, 0.0, 1.0) * smoothstep(0.2, 0.8, t) * (sp == 2 ? 0.25 : 0.4));
      if (plume) alb = mix(alb, K_PLUME * (0.85 + 0.3 * r3.z) * mix(vec3(1.0), vec3(1.06, 0.92, 0.94), step(0.5, r3.y)), smoothstep(0.44, 0.58, t));
      if (seedStem) alb = mix(alb, K_COLO_T * vec3(1.2, 1.3, 1.2), smoothstep(0.6, 0.75, t));
    }
#endif
    // andana (pedacitos enganchados arriba, ver la forma): verde claro tirando a pajizo; las puntas de alrededor, algo teñidas
    if (piece) { vec3 cc = clipColor(clipFr, fract(r.y * 7.3 + r.w)); alb = mix(cc * vec3(0.84, 0.92, 0.64), mix(cc, uCDry, 0.45) * 0.95, r.z * r.z) * (0.82 + 0.45 * r2.w) * (0.85 + 0.25 * clipTop); }
    else alb = mix(alb, uCClip * vec3(0.86, 0.92, 0.66) * (0.8 + 0.35 * r.z), max(clipCov, smoothstep(0.05, 0.8, depV) * smoothstep(CLIP_NEAR - 8.0, CLIP_NEAR, dist)) * 0.35 * smoothstep(0.6, 0.95, t) * step(r2.y, 0.6));
    if (seedStem && sp == 0) alb = mix(alb, uCSeed, smoothstep(0.6, 0.75, t));
    alb *= 1.0 + 0.16 * g * smoothstep(0.3, 1.0, t);  // la ráfaga muestra el lado claro
  }

#ifndef WILD
  // (2026-10-23) AEROSOLES: el pasto pintado (worldpaint.js). Se lee DONDE ESTÁ cada punto de la hoja (no en la raíz): el aerosol pinta
  // lo que queda arriba, así la punta que cae adentro del manchón se pinta y la que se sale no (el dibujo queda nítido aunque el pasto
  // sea largo); abajo, algo menos. Cada hoja con su umbral: el borde del manchón queda moteado, como el overspray sobre pasto de verdad
  if (uFPaintOn > 0.5) {
    vec4 fpv = textureLod(uFPaint, regionUV(P.xz), 0.0);
    if (fpv.a > 0.004) {
      vec3 fpc = pow(clamp(fpv.rgb / fpv.a, 0.0, 1.0), vec3(2.2));
      float fpth = 0.1 + 0.62 * fract(r2.z * 3.7 + r.w * 1.3);
      float fpk = smoothstep(fpth - 0.06, fpth + 0.1, fpv.a) * mix(0.6, 1.0, smoothstep(0.05, 0.6, t));
      alb = mix(alb, fpc * (0.86 + 0.22 * r2.y), fpk);
    }
  }
#endif
  // ── Luz ──
  vec3 L = sunDirW();
  vec3 Lc = sunCol();
  float sh = shadowAt(P + N * 0.01);
  // auto-sombra del canopeo (abajo no llega el sol) y oclusión en la raíz
  float selfSh, ao;
  if (isCut) {
    selfSh = mix(mix(0.62, 0.4, hk), 1.0, t);
    ao = mix(mix(0.55, 0.35, hk), 1.0, t);
    if (piece) { selfSh = 0.75 + 0.25 * clipTop; ao = 0.7 + 0.25 * clipTop; }   // arriba del césped: le da el sol
    // el pasto largo de al lado tira sombra larga sobre lo cortado (sol bajo)
    vec2 sxz = normalize(L.xz + vec2(1e-4));
    float occ = uncutAt(root + sxz * 0.12) + 0.7 * uncutAt(root + sxz * 0.3);
    selfSh *= 1.0 - 0.5 * occ;
    ao *= 1.0 - 0.18 * occ;
  } else {
    float tt = clamp(t * (0.85 + 0.3 * r.z) * mix(1.0, 0.8, lm.b), 0.0, 1.0);
    selfSh = mix(0.18, 1.0, smoothstep(0.0, 0.8, tt));
    ao = mix(0.3, 1.0, pow(tt, 0.6));
    if (piece) { selfSh = 0.8; ao = 0.85; tt = 1.0; }
    float tr = cm.a;
    selfSh = mix(selfSh, 0.55 + 0.45 * t, tr * 0.6);
    // pisada a pie (2026-10-05): acostada le da el sol y el cielo de lleno y muestra el lado claro, un poco pajizo, con brillo
    // (si no, la huella se lee como un pozo oscuro entre el pasto parado). Las ruedas, como siempre.
    selfSh = mix(selfSh, 0.85 + 0.15 * t, fpL * 0.9);
    ao = mix(ao, 0.95, fpL * 0.8);
    alb = mix(alb, alb * vec3(1.6, 1.5, 0.95) + uCDry * 0.2, fpL * 0.9);
  }
  // (2026-10-23) EL SOPLAHOJAS: la hoja que dobla el chorro muestra el lado claro (le da el sol de lleno), un poco pajizo
  if (blK > 0.0) {
    selfSh = mix(selfSh, max(selfSh, 0.88 + 0.12 * t), blK * 0.85); ao = mix(ao, max(ao, 0.92), blK * 0.7);
    alb = mix(alb, alb * vec3(1.75, 1.66, 1.1) + uCDry * 0.18, blK * (isCut ? 0.42 : 0.92) * smoothstep(0.12, 0.75, t));
  }
  float ndl = dot(Ns, L);
  float diff = max(0.0, (ndl + 0.3) / 1.3);
#ifdef GOLF
  diff *= mix(1.0, gSlope, 0.6);   // la loma que da la espalda al sol bajo, más oscura (las hojas siguen paradas)
#endif
  // (2026-11-09, LUZ LINDA) contraluz más ancho (antes pow 3,5: sólo brillaba casi en línea con el sol) y más fuerte: mirando hacia
  // el sol el pasto se enciende verde dorado. Sigue pesando la punta, el cortado brilla menos que el largo y el color sale de alb
  // (las franjas del corte no se pierden). Mismo costo: es un polinomio en vez de un pow, por vértice.
  float bk = clamp(dot(-V, L), 0.0, 1.0);
  float back = bk * bk * (0.4 + 0.6 * bk);
  float trans = back * (0.2 + 0.8 * t) * (isCut ? 0.45 : 1.0) * (dead ? 0.5 : 1.0) * (plume ? 2.2 : 1.0);   // (el penacho brilla a contraluz)
  vec3 Hh = normalize(L + V);
  float spec = pow(clamp(dot(Nr, Hh), 0.0, 1.0), 18.0) * (isCut ? 0.06 : 0.08) * t * (1.0 + 2.5 * fpL) * (sp == 2 ? 2.5 : 1.0);   // (la mata, brillosa)
  float lit = sh * selfSh;
  vec3 col = alb * RECIPROCAL_PI * (Lc * diff * lit + skyIrr(Ns) * ao + headlights(P, Ns) * mix(0.55, 1.0, t))
           + alb * uCTrans * Lc * trans * lit * 0.95
           + Lc * spec * lit;
  vColor = col;

  vec4 mvPosition = viewMatrix * vec4(P, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`,r=o,s=`
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
varying vec3 vWp;
varying vec3 vN;
void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vec3 transformedNormal = normalMatrix * normal;
  vWp = worldPosition.xyz;
  vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  #include <shadowmap_vertex>
  #include <fog_vertex>
}
`,i=`
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
${a}
uniform float uLongH;
uniform float uBladeR;      // hasta dónde llegan las hojas (después el suelo hace todo)
#ifdef GOLF
uniform vec4 uPads[2];      // playones de la cancha (minX, minZ, maxX, maxZ): losa vieja (grass.js)
#endif
#ifdef MAPA
uniform sampler2D uGravel;  // (mapas) el ripio de la entrada (world/textures.js gravel, 2 m), para el camino de piedritas
#endif
varying vec3 vWp;
varying vec3 vN;

// COLCHÓN DE PASTO (2026-10-16): hojitas acostadas en el piso, bajo el pasto largo, pintadas UNA vez al cargar en una textura que se
// repite cada MAT_TILE m (textures.js makeMatTexture, con mipmaps: de lejos se promedia sola y sin serrucho). Premultiplicada:
// b = cobertura, r = brillo de la hojita (más oscura en la base) × b, g = al azar por hojita (verde o paja) × b.
uniform sampler2D uMatTex;
#define MAT_TILE 1.6

void main() {
  vec2 uv = regionUV(vWp.xz);
  vec4 cm = texture(uCutMap, uv);
  vec4 lm = texture(uLawnMap, uv);
  vec4 info = texture(uInfoMap, uv);
  float dep = texture(uClipMap, uv).r;
#ifdef GOLF
  vec4 zm = texture(uZoneMap, uv);
#endif
#ifdef MAPA
  // MAPAS DE LA GENTE: el largo, el fino y el pastizal (como las hojas) + el ripio (con derivadas: afuera de los if)
  vec4 ms = texture(uMapSurf, uv);
  float mFine = ms.g, mField = smoothstep(1.12, 1.45, ms.r * 2.0) * (1.0 - mFine);
  vec3 mGrav = texture(uGravel, vWp.xz * 0.5).rgb;
#endif
  vec3 toCam = cameraPosition - vWp;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  float hd = length(lodEye() - vWp.xz);

  float nF = texture(uNoise, vWp.xz * 0.6).r;
  float nF2 = texture(uNoise, vWp.xz * 1.7 + 0.31).r;
  float nM = texture(uNoise, vWp.xz * 0.13).g;
  float nC = texture(uNoise, vWp.xz * 0.031).b;
  float nA = texture(uNoise, vWp.xz * 0.23).a;

  vec3 L = sunDirW();
  vec3 Lc = sunCol();
  bool inYard = vWp.x > uYard.x && vWp.x < uYard.y && vWp.z > uYard.z && vWp.z < uYard.w;

  float grass = smoothstep(0.25, 0.75, lm.r + (nF2 - 0.5) * 0.5);
  float cut = (1.0 - smoothstep(0.54, 0.6, cm.r)) * (1.0 - smoothstep(0.05, 0.3, cm.a)); // (abono: lo que volvió a crecer, A, deja de verse cortado)
  float far = smoothstep(4.0, uBladeR, hd);
  float dry = info.r;
#ifdef GOLF
  // zonas (ver el vértice de las hojas): largo, green, pelado (zm.a), humedad (info.r), ralo/hojarasca (info.g)
  float gLen = zm.r * 1.6, gGreen = zm.g;
  float gShort = smoothstep(0.95, 0.65, gLen), gDeep = smoothstep(1.02, 1.28, gLen);
  float gFair = gShort * (1.0 - gGreen), gRough = (1.0 - gShort) * (1.0 - gDeep);
  float gWet = smoothstep(0.34, 0.06, dry), gDry = clamp((dry - 0.5) * 1.8, 0.0, 1.0);
  float gLitter = smoothstep(0.12, 0.45, info.g);
  vec3 gLitterC = mix(vec3(0.15, 0.085, 0.035), vec3(0.3, 0.17, 0.06), nF) * (0.7 + 0.45 * nF2);   // hojarasca
  // calvas / huellas / juntas: el pasto deja ver la tierra (con el mismo pelado que apaga hojas)
  grass *= 1.0 - smoothstep(0.38, 0.9, zm.a + (nF - 0.5) * 0.5) * (1.0 - zm.b);
#endif

  // OPTIM-GPU (2026-10-02): cada parte se calcula sólo donde pesa (mismo resultado: lo que se saltea se multiplicaba por 0).
  // Pasto largo (cut = 0) no paga las 16 lecturas de la sombra del borde ni el color del cortado; cortado del todo no paga
  // el del largo; afuera del cerco sólo el campo; sin tierra (grass = 1) no se calcula la tierra.
  float longW = inYard ? grass * (1.0 - cut) : 0.0;   // peso del pasto largo en el albedo final
  float cutW = inYard ? grass * cut : 0.0;            // peso del cortado
  vec3 longCol = vec3(0.0), longFar = vec3(0.0), cutCol = vec3(0.0);
  // las lecturas con derivadas implícitas (texture() con mipmaps) van afuera de los if: adentro de un if que no es igual
  // para todos los píxeles, D3D aplanaría el if entero (y las derivadas en el borde serían distintas)
  float nP = texture(uNoise, vWp.xz * 0.045).g;
  vec2 md = decodeDir(cm.gb);
  vec2 mp = vec2(dot(vWp.xz, md), dot(vWp.xz, vec2(-md.y, md.x)));
  float streak = texture(uNoise, vec2(mp.x * 0.45, mp.y * 4.5)).r;
  float grain = texture(uNoise, vWp.xz * 3.3).r;
  vec2 gdx = dFdx(vWp.xz), gdy = dFdy(vWp.xz);   // derivadas para las lecturas de la andana (van adentro de un if: textureGrad)
#ifdef KINDS
  vec3 km = textureLod(uKindMap, uv, 0.0).rgb;    // pastos nuevos de la isla (ver BLADE_VS)
#endif
  float matLeaf = 0.0;   // colchón: 0 hueco entre hojas · 1 hojita acostada (ver abajo; también aclara la luz)
  if (longW > 0.0 || !inYard) {
    // ── Bajo el pasto largo: colchón oscuro de raíces/hojas secas; lejos, el color de las puntas ──
    // (longFar también lo usa el contraluz de abajo, que se multiplica por longK = 0 cuando no hay pasto largo)
    vec3 thatch = uCThatch * (0.6 + 0.8 * nF) * (0.85 + 0.3 * nM);
    thatch = mix(thatch, uCLongBase * 1.1, 0.5 + 0.3 * nF2);
    // COLCHÓN DE PASTO (2026-10-16, Tomás, foto 9: "el pasto sobresale muy poquito del piso… se ve demasiado el piso"): lo que se ve
    // entre las hojas, cerca, ya no es tierra lisa oscura sino más pasto: HOJITAS acostadas y vencidas (verdes y paja vieja, 6–12 cm,
    // uMatTex) con huecos oscuros entre ellas. Lo ralo y lo seco, más paja y los huecos de paja apelmazada. Se funde con el color
    // parejo de siempre de 5 a 9 m. Sólo pasto largo, adentro del cerco. Una lectura de textura.
    float matK = inYard ? 1.0 - smoothstep(5.0, 9.0, hd) : 0.0;
    if (matK > 0.0) {
      float strawK = clamp(0.2 + 0.45 * dry + 0.6 * info.g + 0.3 * (nF2 - 0.5), 0.0, 1.0);
      vec3 leafG = mix(uCLongBase * 1.4, uCLongMid * 0.9, 0.35 + 0.5 * nF);
      vec3 leafS = mix(uCDry * 0.66, uCDead * 0.72, nF2);
#ifdef KINDS
      leafG = mix(leafG, K_PAJA_M * 0.85, km.r * 0.6); leafS = mix(leafS, K_PAJA_T * 0.62, km.r * 0.5);
      leafG = mix(leafG, K_MATA_M * 0.9, km.g * 0.7);
      leafS = mix(leafS, K_COLO_M * 0.95, km.b * 0.3);
#endif
      vec4 mt = textureGrad(uMatTex, vWp.xz * (1.0 / MAT_TILE), gdx * (1.0 / MAT_TILE), gdy * (1.0 / MAT_TILE));
      float cov = mt.b, ib = 1.0 / max(cov, 0.02);
      float isStraw = smoothstep(0.92 - strawK, 1.08 - strawK, mt.g * ib);
      vec3 leaf = mix(leafG, leafS, isStraw) * (0.6 + 0.6 * clamp(mt.r * ib, 0.0, 1.0));
      matLeaf = cov * matK;
      // lo ralo y seco (cimas, bajo los árboles): los huecos tampoco son tierra negra sino paja vieja apelmazada
      thatch = mix(thatch, mix(uCDead, uCThatch, 0.5) * (0.45 + 0.3 * nF), clamp(0.6 * dry + 1.2 * info.g - 0.25, 0.0, 0.75));
      thatch = mix(thatch, leaf, matLeaf);
    }
#ifdef GOLF
    // de lejos (donde mandan los colores del suelo) se tienen que leer las zonas como en una cancha de verdad: rough verde
    // oscuro con matas, rough profundo oliva/pajizo en manchones, fairway verde claro parejo, green esmeralda; encima la
    // humedad (lozano en las hondonadas y orillas, pajizo en lomas y parches secos). En uInfoMap.b va la luz de la pendiente:
    // las matas salen de uLawnMap.b.
    longFar = mix(uCLongMid, uCLongTip, 0.26 + 0.25 * (nM - 0.5)) * vec3(0.86, 0.96, 0.9) * (0.86 + 0.28 * nP);
    longFar *= mix(vec3(1.05, 1.03, 0.93), vec3(0.8, 0.9, 0.86), lm.b);
    vec3 deepC = mix(uCLongMid * vec3(1.02, 0.98, 0.72), uCDry * 0.78, clamp(0.42 + 0.5 * (nC - 0.5) + 0.35 * (nM - 0.5) + 0.35 * gDry - 0.3 * gWet, 0.0, 1.0));
    deepC *= (0.8 + 0.3 * nP) * mix(1.0, 0.82, smoothstep(0.55, 0.85, lm.b));
    longFar = mix(longFar, deepC, gDeep);
    // (2026-10-09) fairway y green abandonados: de lejos también manchados (matas oscuras, parches, secos), como las hojas
    vec3 fairC = mix(G_FAIR_LO, G_FAIR_HI, 0.5 + 0.16 * (nM - 0.5)) * (0.84 + 0.32 * nP) * (0.88 + 0.24 * nC);
    fairC *= mix(vec3(1.05, 1.03, 0.92), vec3(0.8, 0.9, 0.85), lm.b) * mix(vec3(1.0), vec3(0.8, 0.9, 0.8), smoothstep(0.46, 0.76, nP));   // manchones pasados (como las hojas: gOver)
    fairC = mix(fairC, uCDry * (0.72 + 0.2 * nF2), smoothstep(0.4, 0.14, nP) * 0.45);                                                   // y bajos/pajizos (gLow)
    longFar = mix(longFar, fairC, gFair);
    vec3 greenC = mix(G_GREEN_LO, G_GREEN_HI, 0.6 + 0.12 * (nM - 0.5)) * (0.9 + 0.2 * nP) * mix(1.03, 0.86, lm.b);
    longFar = mix(longFar, greenC, gGreen);
    longFar = mix(longFar, uCDry * (0.75 + 0.2 * nF2), gDry * (0.4 + 0.18 * gFair) * (1.0 - 0.6 * gGreen) * (1.0 - gDeep * 0.5));
    longFar = mix(longFar, longFar * vec3(0.8, 1.04, 0.85), gWet * 0.65);
    longFar *= 0.93 + 0.14 * nC;
    longFar = mix(longFar, longFar * vec3(0.82, 0.95, 1.05), smoothstep(0.45, 0.8, info.a) * 0.45);
    // abajo de las hojas: green y fairway tupidos (verde oscuro, no paja); bajo los árboles, hojarasca
    thatch = mix(thatch, uCLongBase * vec3(0.8, 1.0, 0.95) * (0.75 + 0.35 * nF), max(gGreen, gFair * 0.5));
    thatch = mix(thatch, gLitterC, gLitter * 0.75);
    longFar = mix(longFar, mix(longFar, gLitterC, 0.5), gLitter * 0.5);
#else
    longFar = mix(uCLongMid, uCLongTip, 0.32 + 0.25 * info.b + 0.2 * (nM - 0.5));
    longFar = mix(longFar, uCDry * 0.85, clamp((dry - 0.5) * 1.8, 0.0, 1.0) * 0.45);
    longFar *= 0.86 + 0.28 * nC;
    longFar *= mix(vec3(1.06, 1.04, 0.92), vec3(0.8, 0.9, 0.86), info.b) * (0.84 + 0.32 * nP);
    longFar = mix(longFar, longFar * vec3(0.82, 0.95, 1.05), smoothstep(0.45, 0.8, info.a) * 0.6);
#ifdef KINDS
    // pastos nuevos de la isla: de lejos se leen sus manchones (dorado, verde azulado, rojizo)
    longFar = mix(longFar, mix(K_PAJA_M, K_PAJA_T, 0.55) * 0.9, km.r * 0.6);
    longFar = mix(longFar, mix(K_MATA_M, K_MATA_T, 0.4), km.g * 0.6);
    longFar = mix(longFar, mix(K_COLO_M, K_COLO_T, 0.35), km.b * 0.4);
#endif
#ifdef MAPA
    // (mapas) de lejos: el fino esmeralda, el campo/silvestre pastizal oliva-pajizo
    longFar = mix(longFar, mix(M_FINE_LO, M_FINE_HI, 0.6 + 0.12 * (nM - 0.5)) * (0.9 + 0.2 * nP), mFine * 0.85);
    longFar = mix(longFar, mix(uCLongMid * vec3(1.02, 0.98, 0.72), uCDry * 0.8, clamp(0.45 + 0.3 * (nC - 0.5) + 0.25 * (dry - 0.5), 0.0, 1.0)) * (0.85 + 0.3 * nP), mField * 0.55);
    thatch = mix(thatch, uCLongBase * vec3(0.8, 1.0, 0.95) * (0.75 + 0.35 * nF), mFine);
#endif
#endif
    float trampled = cm.a * step(0.6, cm.r);
    longCol = mix(thatch, longFar, mix(0.25, 0.92, far));
    longCol = mix(longCol, mix(uCLongMid, uCDry, 0.35) * (0.8 + 0.3 * nF), trampled * 0.7);
  }

  float wallSh = 1.0, wallAo = 1.0;
  if (cut > 0.0) {
    // ── Césped cortado: verde parejo con franjas ──
    float hC = cm.r * HEIGHT_SCALE;
    float hk = smoothstep(0.025, 0.10, hC);   // 0 = rapado · 1 = corte alto
    if (cutW > 0.0) {
      vec3 canopy = mix(uCCutBase, uCCutTip, 0.5 + 0.22 * (nM - 0.5) + 0.12 * (nF - 0.5));
      canopy *= vec3(1.0 + 0.05 * (nC - 0.5), 1.0, 1.0 - 0.08 * (nC - 0.5));
      canopy *= mix(vec3(1.12, 1.08, 0.86), vec3(0.78, 0.9, 0.82), hk);
      float scalp = 1.0 - smoothstep(0.022, 0.05, hC);
#ifdef GOLF
      scalp *= 1.0 - gGreen;   // el green se corta bajo sin pelarse
#endif
#ifdef MAPA
      scalp *= 1.0 - mFine;    // (mapas) el césped fino, igual
#endif
      canopy = mix(canopy, mix(uCCutTip, uCDry, 0.5), scalp * 0.45);
      // rapado: manchitas de tierra entre las hojas
      canopy = mix(canopy, uCSoil * (0.8 + 0.4 * nF), scalp * smoothstep(0.55, 0.8, nF2) * 0.5);
      canopy = mix(canopy, uCCutFresh, 0.12);
      vec3 under = mix(uCThatch, uCCutBase, 0.75) * (0.75 + 0.5 * nF);
      // rayitas a lo largo de la pasada + grano fino (de cerca se ve "pasto", no pintura) (streak/grain: leídos arriba)
      canopy *= 0.84 + 0.2 * streak + 0.14 * (grain - 0.5);
      // tréboles: manchitas redondeadas un poco más azuladas
      float clover = smoothstep(0.62, 0.8, nA) * smoothstep(0.4, 0.75, info.a);
      canopy = mix(canopy, canopy * vec3(0.88, 1.0, 1.04), clover * 0.6);
#ifdef GOLF
      // green cortado: alfombra esmeralda pareja y tupida (casi sin "abajo" a la vista, grano fino); fairway verde vivo; rough
      // cortado más oliva; lo seco pajizo, lo mojado más verde
      vec3 gCarpet = mix(uCCutBase, uCCutTip, 0.42 + 0.08 * (nM - 0.5)) * vec3(0.66, 1.0, 1.4) * (0.93 + 0.1 * grain + 0.05 * streak);
      canopy = mix(canopy, gCarpet, gGreen * 0.85);
      under = mix(under, gCarpet * 0.78, gGreen * 0.9);
      canopy *= mix(vec3(1.0), vec3(1.05, 1.06, 0.9), gFair * 0.6);
      canopy = mix(canopy, canopy * vec3(1.08, 0.98, 0.72), (1.0 - gShort) * 0.55);
      canopy = mix(canopy, uCDry * 0.85, gDry * 0.3 * (1.0 - gGreen));
      canopy *= mix(vec3(1.0), vec3(0.88, 1.03, 0.9), gWet * 0.6);
#endif
#ifdef MAPA
      // (mapas) el fino cortado: alfombra esmeralda tupida (como el green) · el campo cortado, más oliva
      vec3 mCarpet = mix(uCCutBase, uCCutTip, 0.42 + 0.08 * (nM - 0.5)) * vec3(0.66, 1.0, 1.4) * (0.93 + 0.1 * grain + 0.05 * streak);
      canopy = mix(canopy, mCarpet, mFine * 0.85);
      under = mix(under, mCarpet * 0.78, mFine * 0.9);
      canopy = mix(canopy, canopy * vec3(1.06, 0.98, 0.78), mField * 0.4);
#endif
      cutCol = mix(under, canopy, mix(mix(0.6, 0.35, hk), 1.0, smoothstep(1.5, 14.0, hd)));
      gStripeK = mix(0.65, 1.35, hk);
#ifdef GOLF
      gStripeK = mix(gStripeK, 1.15, gGreen);
#endif
#ifdef MAPA
      gStripeK = mix(gStripeK, 1.15, mFine);
#endif
      cutCol = stripeCol(cutCol, md, vWp);
      // recortes caídos encima (andana, 2026-10-05): matas sueltas con huecos, borde difuso y volumen (el centro de la mata al
      // sol, el borde en sombra, sombra de contacto alrededor); verde de pasto recién cortado tirando a pajizo. Antes era un
      // tinte claro parejo: con el mapa lleno se leía como una línea pintada.
      if (dep > CLIP_MIN) {
        vec4 clN = textureGrad(uNoise, CLIP_NOISE_UV(vWp.xz), gdx * 0.85, gdy * 0.85);   // matas
        float cl = clipNoise(clN.g, clN.r);
        float near = 1.0 - smoothstep(4.0, 30.0, dist);
        float straw = 0.5;
        if (near > 0.0) {   // pajitas (2 direcciones a 109°, que giran por manchones). textureLod con el LOD del lado más
          float ca = cos(nM * 9.0), sa = sin(nM * 9.0);   // fino (sin anisotrópico: con el estiramiento ×12 salía caro)
          mat2 m1 = clipStrawM(ca, sa), m2 = clipStrawM(ca * -0.3233 - sa * 0.9463, sa * -0.3233 + ca * 0.9463);
          float lod = log2(max(max(length(m1 * gdx), length(m1 * gdy)), max(length(m2 * gdx), length(m2 * gdy))) * 256.0);
          straw = max(textureLod(uNoise, m1 * vWp.xz, lod).g, textureLod(uNoise, m2 * vWp.xz + 0.37, lod).g);
        }
        float soft = 0.08 + 0.3 * (1.0 - near);
        float cov = clipCover(dep, cl, soft);
        float top = smoothstep(0.0, 0.3, cl - (0.8 - 0.44 * smoothstep(0.0, 0.75, dep)));
        // de cerca la mata es un montón de pajitas: en el borde sólo quedan pajitas sueltas, adentro se ven las de arriba
        // (claras) y los huecos entre ellas (oscuros). De lejos (pajitas promediadas por el mipmap) sólo la mancha.
        float fringe = clipCover(dep, cl + 0.22, soft + 0.06);
        float sv = smoothstep(0.5, 0.78, straw);
        cov = mix(cov, max(cov * (0.55 + 0.45 * sv), fringe * sv), near);
        vec3 cBase = clipColor(textureLod(uClipFresh, uv, 0.0).r, nF2);
        vec3 clipC = mix(cBase * vec3(0.8, 0.9, 0.6), mix(cBase, uCDry, 0.4) * 0.88, nF2) * (0.85 + 0.3 * grain);
        clipC *= (0.8 + 0.32 * top) * mix(1.0, 0.8 + 0.35 * sv, near);
        float halo = fringe * (1.0 - cov);
        cutCol *= 1.0 - 0.18 * halo;
        cutCol = mix(cutCol, clipC, cov * 0.92);
      }
    }
    // sombra larga del pasto largo sobre lo cortado (lado contrario al sol)
    vec2 sxz = normalize(L.xz + vec2(1e-4));
    float occ = uncutAt(vWp.xz + sxz * 0.07) + 0.85 * uncutAt(vWp.xz + sxz * 0.18) + 0.65 * uncutAt(vWp.xz + sxz * 0.32) + 0.4 * uncutAt(vWp.xz + sxz * 0.48);
    wallSh = 1.0 - clamp(occ / 2.6, 0.0, 1.0) * 0.8 * cut;
    wallAo = 1.0 - clamp(uncutAt(vWp.xz + vec2(0.06, 0.0)) + uncutAt(vWp.xz - vec2(0.06, 0.0)) + uncutAt(vWp.xz + vec2(0.0, 0.06)) + uncutAt(vWp.xz - vec2(0.0, 0.06)), 0.0, 4.0) * 0.07 * cut;
  }

  vec3 alb;
  if (inYard) {
    vec3 grassCol = cut <= 0.0 ? longCol : (cut >= 1.0 ? cutCol : mix(longCol, cutCol, cut));
    if (grass >= 1.0) alb = grassCol;
    else {
      // ── Tierra (canteros, mantillo, lajas, galpón) ──
      vec3 soil = uCSoil * (0.62 + 0.7 * nF) * (0.85 + 0.3 * nM);
      soil = mix(soil, vec3(0.16, 0.15, 0.13), smoothstep(0.82, 0.9, nA) * 0.6);   // piedritas
      soil = mix(soil, uCThatch * 0.8, smoothstep(0.05, 0.4, lm.r) * 0.4);   // borde húmedo/oscuro junto al pasto
#ifdef GOLF
      // playones (explanada de la casa club, patio del galpón): distancia con signo al más cercano y su esquina (juntas de la losa)
      vec2 gPadO; float gPadD;
      {
        vec2 c0 = 0.5 * (uPads[0].xy + uPads[0].zw), q0 = abs(vWp.xz - c0) - 0.5 * (uPads[0].zw - uPads[0].xy);
        vec2 c1 = 0.5 * (uPads[1].xy + uPads[1].zw), q1 = abs(vWp.xz - c1) - 0.5 * (uPads[1].zw - uPads[1].xy);
        float d0 = length(max(q0, 0.0)) + min(max(q0.x, q0.y), 0.0), d1 = length(max(q1, 0.0)) + min(max(q1.x, q1.y), 0.0);
        gPadD = min(d0, d1); gPadO = d0 < d1 ? uPads[0].xy : uPads[1].xy;
      }
      // arena: placeholder (la arena de verdad la arma el agente de bunkers encima)
      vec3 sandC = vec3(0.40, 0.33, 0.21) * (0.86 + 0.22 * nF) * (0.92 + 0.12 * nM);
      sandC = mix(sandC, sandC * vec3(0.8, 0.82, 0.78), smoothstep(0.6, 0.85, nF2) * 0.5);   // huellas / manchas húmedas
      // camino de carritos: dos huellas apisonadas (más oscuras y lisas) y ripio suelto en el medio y en los bordes
      float track = smoothstep(0.8, 0.97, zm.a);
      vec3 dirtC = vec3(0.2, 0.165, 0.12) * (0.78 + 0.45 * nF) * (0.88 + 0.24 * nM);
      dirtC = mix(dirtC, vec3(0.29, 0.27, 0.24) * (0.8 + 0.4 * nF2), smoothstep(0.6, 0.85, nA) * mix(0.8, 0.3, track));
      dirtC *= mix(1.0, 0.8 + 0.12 * grain, track);
      dirtC = mix(dirtC, vec3(0.27, 0.22, 0.155) * (0.8 + 0.4 * nF), (1.0 - track) * smoothstep(0.15, 0.4, zm.a) * 0.6);   // calvas: tierra seca
      // asfalto roto (el tramo pegado a la casa club): rajaduras grandes y "piel de cocodrilo", baches con tierra
      // (cuentas planas, sin if: con if adentro de esta rama el compilador de D3D lo hacía MÁS caro, medido)
      float crack = 1.0 - smoothstep(0.006, 0.025, abs(nM - 0.5));
      float alli = 1.0 - smoothstep(0.015, 0.05, abs(nA - 0.42));
      vec3 asphC = vec3(0.085, 0.083, 0.08) * (0.8 + 0.35 * nF) * (0.9 + 0.2 * nC);
      asphC = mix(asphC, vec3(0.2, 0.19, 0.17), smoothstep(0.55, 0.8, nF2) * 0.35);
      asphC *= 1.0 - 0.6 * max(crack, alli * 0.75);
      asphC = mix(asphC, dirtC, smoothstep(0.64, 0.74, nP));
      float padIn = 1.0 - smoothstep(-0.15, 0.1, gPadD);
      float asphK = (1.0 - padIn) * (1.0 - smoothstep(5.0, 14.0, gPadD));
      // playones: losa vieja con juntas cada 3 m (con pasto: uLawnMap), rajaduras, manchas y verdín
      vec2 jq = abs(fract((vWp.xz - gPadO) / 3.0 + 0.5) - 0.5) * 3.0;
      float joint = 1.0 - smoothstep(0.012, 0.03, min(jq.x, jq.y));
      vec3 slabC = vec3(0.33, 0.32, 0.29) * (0.82 + 0.3 * nF) * (0.88 + 0.24 * nM);
      slabC = mix(slabC, slabC * vec3(0.6, 0.62, 0.58), smoothstep(0.55, 0.85, nC) * 0.6);
      slabC = mix(slabC, vec3(0.17, 0.19, 0.11), smoothstep(0.66, 0.9, nP) * 0.55);
      slabC *= 1.0 - 0.5 * max(joint, crack * 0.85);
      vec3 gSoil = mix(mix(dirtC, asphC, asphK), slabC, padIn);
      gSoil = mix(gSoil, vec3(0.1, 0.085, 0.06) * (0.8 + 0.3 * nF), gWet * (1.0 - padIn) * 0.9);   // barro de las orillas
      soil = mix(soil, gLitterC, gLitter);                    // bajo los árboles: hojarasca
      soil = mix(soil, gSoil, smoothstep(0.0, 0.4, zm.a) * (1.0 - zm.b));
      soil = mix(soil, sandC, zm.b);
#endif
#ifdef MAPA
      {
        // MAPAS DE LA GENTE: tierra, arena y piedritas mezcladas por sus pesos (uMapSurf: bordes suaves) + el fondo mojado bajo el agua
        float sa = ms.b, gr = ms.a, di = clamp(1.0 - sa - gr, 0.0, 1.0);
        vec3 dirtC = vec3(0.19, 0.135, 0.085) * (0.7 + 0.5 * nF) * (0.86 + 0.28 * nM);
        dirtC = mix(dirtC, vec3(0.13, 0.1, 0.07), smoothstep(0.6, 0.85, nF2) * 0.35);     // terrones, huellas
        dirtC = mix(dirtC, vec3(0.27, 0.24, 0.2), smoothstep(0.82, 0.92, nA) * 0.5);      // alguna piedrita suelta
        vec3 sandC = vec3(0.6, 0.5, 0.34) * (0.9 + 0.14 * nF) * (0.94 + 0.12 * nM) * (0.95 + 0.1 * grain);
        sandC = mix(sandC, sandC * vec3(0.86, 0.86, 0.82), smoothstep(0.55, 0.85, nF2) * 0.35);
        // (el ripio, más gris y claro que la tierra: piedritas lavadas)
        float gl = dot(mGrav, vec3(0.3, 0.55, 0.15));
        vec3 gravC = mix(vec3(gl) * vec3(1.0, 0.97, 0.9), mGrav, 0.35) * 1.3 * (0.9 + 0.2 * nM);
        vec3 m3 = dirtC * di + sandC * sa + gravC * gr;
        float wetK = smoothstep(uWL + 0.14, uWL - 0.02, vWp.y);    // la orilla mojada y abajo del agua: más oscuro y saturado
        float deepK = smoothstep(uWL - 0.25, uWL - 1.6, vWp.y);    // lo hondo: limo verdoso
        m3 = mix(m3, m3 * vec3(0.52, 0.5, 0.45), wetK);
        m3 = mix(m3, vec3(0.05, 0.065, 0.04) * (0.8 + 0.4 * nF), deepK * 0.65);
        soil = mix(m3, uCThatch * 0.8, smoothstep(0.05, 0.4, lm.r) * 0.35 * (1.0 - wetK));   // borde oscuro junto al pasto
      }
#endif

      alb = mix(soil, grassCol, grass);
    }
  } else {
    // ── Afuera del cerco: campo ──
    alb = mix(uCField, uCDry * 0.75, nC * 0.45) * (0.8 + 0.35 * nF);
  }

  // (2026-10-23) AEROSOLES: el suelo pintado (worldpaint.js), con el borde moteado (el ruido de matas de siempre)
  if (uFPaintOn > 0.5) {
    vec4 fpv = texture(uFPaint, uv);
    if (fpv.a > 0.004) {
      vec3 fpc = pow(clamp(fpv.rgb / fpv.a, 0.0, 1.0), vec3(2.2));
      float fpn = textureLod(uNoise, vWp.xz * 2.3, 0.0).r;
      alb = mix(alb, fpc * 0.92, smoothstep(0.08 + 0.4 * fpn, 0.3 + 0.4 * fpn, fpv.a));
    }
  }
  // ── Luz ──
  vec3 N = normalize(vN);
  float sh = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  DirectionalLightShadow ds = directionalLightShadows[0];
  sh = receiveShadow ? getShadow(directionalShadowMap[0], ds.shadowMapSize, ds.shadowBias, ds.shadowRadius, vDirectionalShadowCoord[0]) : 1.0;
#endif
  float gk = inYard ? grass : 1.0;
  float ndl = dot(N, L);
  float diff = mix(max(ndl, 0.0), max((ndl + 0.35) / 1.35, 0.0), gk);
  float longK = gk * (1.0 - cut);
  // bajo el pasto largo, cerca, el sol casi no llega al piso
  // (2026-10-16) las hojitas del colchón, arriba de los huecos, reciben algo más de luz; y donde el pasto es RALO (info.g) el sol y el
  // cielo sí llegan al piso (antes era igual de oscuro que bajo el pasto tupido: se leía como un piso negro entre las hojas)
  float thinL = clamp(info.g * 1.5, 0.0, 1.0);
  float canopySh = mix(1.0, mix(mix(0.35, 0.55, matLeaf) + 0.3 * thinL, 1.0, far), longK);
  float lit = sh * wallSh * canopySh;
  vec3 col = alb * RECIPROCAL_PI * (Lc * diff * lit + skyIrr(N) * wallAo * mix(1.0, mix(mix(0.55, 0.72, matLeaf) + 0.2 * thinL, 1.0, far), longK) + headlights(vWp, N) * mix(1.0, 0.45, longK));
  // contraluz dorado del pasto largo a lo lejos (igual que las hojas)
  float bk = clamp(dot(-V, L), 0.0, 1.0);
  float back = bk * bk * (0.4 + 0.6 * bk);   // (2026-11-09) el mismo lóbulo que las hojas (BLADE_VS)
  col += longFar * uCTrans * Lc * back * sh * far * longK * 0.5;
  col += uCCutTip * uCTrans * Lc * back * sh * cut * gk * 0.08;

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`,n=`
${e}
attribute vec2 aPart;
attribute vec2 aUv;
attribute vec4 aFlower;
uniform vec4 uInteract[8];
uniform float uFlowerR;
uniform float uFlowerV;
uniform float uLongH;
varying vec3 vColor;
varying vec3 vFUv;   // xy = atlas, z = 0 sin textura · 1 pétalos · 2 panadero

void collapse() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vColor = vec3(0.0);
  vFUv = vec3(0.0);
#ifdef USE_FOG
  vFogDepth = 0.0;
#endif
}

void main() {
  vFUv = vec3(0.0);
  vec2 root = aFlower.xy;
  float seed = aFlower.z;
#ifdef GOLF
  // cancha (golfground.js): w = tipo + 4·(alto relativo según la zona ×10); tipo 2 = CARDO (rough profundo)
  float fType = mod(aFlower.w, 4.0);
  float zoneH = aFlower.w >= 4.0 ? floor(aFlower.w / 4.0 + 0.01) * 0.1 : 1.0;
  bool thistle = fType > 1.5;
  bool puff = fType > 0.5 && !thistle;
  // flores de la cancha (no los dientes de león del patio): < 0,38 amarilla chica (senecio), < 0,74 margarita, si no verbena
  float spc = fract(seed * 13.7);
#else
  bool puff = aFlower.w > 0.5;
#endif
  vec2 uv = regionUV(root);
  ivec2 tx = clamp(ivec2(uv * float(CUT_N)), ivec2(0), ivec2(CUT_N - 1));
  vec4 cm = texelFetch(uCutMap, tx, 0);
  bool isCut = cm.r < 0.995;
  float part = aPart.x;
  float t = aPart.y;
  vec2 toCamXZ = lodEye() - root;
  float dist = length(toCamXZ);
  float fade = 1.0 - smoothstep(uFlowerR * 0.75, uFlowerR, dist);
  if (fade <= 0.0) { collapse(); return; }
  if (isCut && part > 0.5) { collapse(); return; }   // la cuchilla se lleva tallo y flor; la roseta queda
  // cabezas con textura: cada flor usa sólo las suyas (la geometría trae las de los dos tipos)
  if (part > 3.5 && !puff) { collapse(); return; }
#ifdef GOLF
  if (part > 2.5 && part < 3.5) { collapse(); return; }          // en la cancha no hay dientes de león (el tipo 0 son otras especies)
#else
  if (part > 2.5 && part < 3.5 && puff) { collapse(); return; }
#endif
  if (part > 1.5 && part < 2.5 && puff && uFlowerV > 0.5) { collapse(); return; }
  float groundY = textureLod(uHeightMap, uv, 0.0).r;

  float ang = seed * 6.2831853;
  float ca = cos(ang), sa = sin(ang);
  vec3 lp = position;
  vec3 P;
  vec3 N = vec3(0.0, 1.0, 0.0);
  float stemH = (puff ? 0.30 : 0.22) + 0.14 * fract(seed * 7.13);
  stemH *= mix(0.85, 1.25, texelFetch(uLawnMap, tx, 0).b) * (uLongH / 0.24);
#ifdef GOLF
  stemH *= zoneH;                                              // en el fairway/green no sobresalen medio metro
  if (thistle) stemH = 0.55 + 0.38 * fract(seed * 7.13);       // el cardo asoma por encima del rough
#endif
  // viento y empujes en la punta del tallo
  float g = gustAt(root);
  float flutter = sin(uTime * (1.8 + seed) + seed * 17.0);
  vec2 T = uWind.xy * uWind.z * (0.12 + 0.6 * g) * stemH + vec2(-uWind.y, uWind.x) * flutter * 0.03 * uWind.z;
  T += vec2(cos(seed * 40.0), sin(seed * 40.0)) * 0.035;
  vec2 push = vec2(0.0);
  for (int i = 0; i < 8; i++) {
    vec4 it = uInteract[i];
    if (it.w <= 0.0) continue;
    vec2 dv = root - it.xy;
    float dl = length(dv) + 1e-4;
    push += dv / dl * it.w * (1.0 - smoothstep(it.z * 0.45, it.z * 1.6, dl));
  }
  T += push * stemH;
  float lt = length(T);
  if (lt > stemH * 0.9) { T *= stemH * 0.9 / lt; lt = stemH * 0.9; }
  float tipY = sqrt(stemH * stemH - lt * lt);
  vec3 tip = vec3(T.x, tipY, T.y);

  if (part < 0.5) {
    // roseta de hojas pegada al piso (si está cortado, igual queda)
    vec3 q = vec3(lp.x * ca - lp.z * sa, lp.y * 0.6, lp.x * sa + lp.z * ca) * (0.55 + 0.45 * fract(seed * 3.7));
#ifdef GOLF
    if (thistle) q *= vec3(2.0, 1.6, 2.0);
#endif
    P = vec3(root.x, groundY, root.y) + q;
    N = normalize(vec3(-q.x * 0.6, 1.0, -q.z * 0.6));
  } else if (part < 1.5) {
    // tallo: cinta mirando a la cámara, curva hacia la punta
    vec3 pc = vec3(T.x * t * t, tipY * t, T.y * t * t);
    vec2 vh = toCamXZ / max(dist, 1e-3);
    vec3 S = vec3(-vh.y, 0.0, vh.x);
    P = vec3(root.x, groundY, root.y) + pc + S * lp.x * max(1.0, dist * 0.12);
#ifdef GOLF
    if (thistle) P += S * lp.x * max(1.0, dist * 0.12) * 0.9;   // tallo grueso
#endif
    N = normalize(vec3(vh.x, 0.4, vh.y));
  } else {
    // flor: mira un poco hacia el sol; panadero más grande y redondo
    vec3 L0 = sunDirW();
    vec3 up = normalize(vec3(0.0, 1.0, 0.0) + vec3(L0.x, 0.0, L0.z) * 0.45 + vec3(T.x, 0.0, T.y) * 2.0);
    vec3 ax = normalize(cross(up, vec3(0.0, 0.0, 1.0)));
    vec3 az = cross(ax, up);
    float sc = (puff ? 1.75 : 1.35) * (0.85 + 0.3 * fract(seed * 5.3)) * max(1.0, dist * 0.045);
    vec3 base = vec3(root.x, groundY, root.y) + tip;
    if (part < 2.5) {
      vec3 q = lp * sc;
      if (puff) q = normalize(lp - vec3(0.0, 0.0015, 0.0) + 1e-5) * 0.019 * sc + vec3(0.0, 0.017 * sc, 0.0);
      else q.y *= 1.5;
#ifdef GOLF
      if (thistle) q = lp * sc * vec3(0.72, 2.3, 0.72);   // cabeza de cardo: bulbo alto con el penacho arriba
      else if (puff) q *= 0.72;                                           // trébol blanco / panadero chico
      else if (spc >= 0.38 && spc < 0.74) q = lp * sc * vec3(1.3, 0.55, 1.3);   // margarita: chata y más ancha
      else if (spc >= 0.74) q *= 0.7;                                      // verbena: chiquita
#else
      // variante c: el domo de siempre con los pétalos pintados desde arriba (borde recortado por la textura)
      if (uFlowerV > 2.5 && !puff) {
        vec2 r2 = vec2(lp.x * ca - lp.z * sa, lp.x * sa + lp.z * ca);
        vFUv = vec3(0.004 + (0.5 + 0.5 * clamp(r2.x / 0.0185, -1.0, 1.0)) * 0.492, 0.504 + (0.5 + 0.5 * clamp(r2.y / 0.0185, -1.0, 1.0)) * 0.492,
                    lp.y < -0.003 ? 0.0 : 1.0);
        q.xz *= 1.12;
      }
#endif
      P = base + ax * q.x + up * q.y + az * q.z;
      N = normalize(ax * lp.x + up * (lp.y + 0.008) * 3.0 + az * lp.z);
    } else {
      // cabezas con textura (2026-10-10): planos chicos con el atlas de grass.js (pétalos / bola de filamentos)
      vec3 vh = normalize(cameraPosition - base);
      vec3 lr = vec3(lp.x * ca - lp.z * sa, lp.y, lp.x * sa + lp.z * ca);   // los planos fijos, girados por la semilla
      vec2 fuv = aUv;
      if (part < 3.5) {
        // diente de león: disco de pétalos + perfil (cruzado fijo, o girando alrededor del eje de la flor hacia la cámara)
        vec3 off;
        if (aPart.y < 0.5) off = ax * lr.x + up * lr.y + az * lr.z;
        else { vec3 hr = cross(up, vh); float hl = length(hr); hr = hl > 1e-4 ? hr / hl : ax; off = hr * lp.x + up * lp.y; }
        P = base + off * sc;
        N = normalize(up * 0.8 + off * 28.0 + vh * 0.25);
        vFUv = vec3(fuv, 1.0);
      } else {
        // panadero: bola de filamentos (planos cruzados, o uno que mira de frente a la cámara)
        float rB = 0.019 * sc;
#ifdef GOLF
        rB *= 0.72;
#endif
        vec3 cen = base + up * rB * 0.9;
        vec3 off;
        if (aPart.y < 0.5) off = ax * lr.x + up * lr.y + az * lr.z;
        else off = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * lp.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * lp.y;
        P = cen + off * rB;
        N = normalize(off + vh * 0.6);
        if (fract(seed * 11.3) < 0.35) fuv.x += 0.5;   // algunos ya medio volados
        vFUv = vec3(fuv, 2.0);
      }
    }
  }
  P.y -= (1.0 - fade) * 0.4;

  vec3 V = normalize(cameraPosition - P);
  if (dot(N, V) < 0.0 && part > 0.5) N = -N;
  vec3 alb;
  if (part < 0.5) alb = uCCutBase * vec3(0.8, 0.95, 0.9) * (0.9 + 0.3 * fract(seed * 9.1));
  else if (part < 1.5) alb = mix(uCLongBase, uCLongMid, t) * vec3(1.05, 1.0, 0.8);
  else if (puff) alb = vec3(0.82, 0.82, 0.78);
  else alb = mix(vec3(0.95, 0.62, 0.02), vec3(1.0, 0.78, 0.08), clamp(lp.y * 60.0, 0.0, 1.0));
  if (part > 1.5 && part < 2.5 && lp.y < -0.003) alb = uCLongBase * 1.2;  // cáliz verde
#ifdef GOLF
  if (thistle) {
    if (part < 0.5) alb = uCCutBase * vec3(0.9, 1.0, 1.1) * 0.8 + vec3(0.035, 0.04, 0.04);        // roseta gris verdosa, espinosa
    else if (part < 1.5) alb = mix(uCLongBase, uCLongMid, t) * vec3(0.95, 1.0, 0.98);
    else alb = lp.y > 0.005 ? vec3(0.25, 0.075, 0.24) : uCLongBase * vec3(1.15, 1.25, 1.0);  // penacho morado sobre el bulbo
  } else if (part > 1.5 && part < 2.5 && lp.y >= -0.003) {
    if (puff) alb = vec3(0.86, 0.8, 0.8);
    else if (spc < 0.38) alb = mix(vec3(0.8, 0.5, 0.02), vec3(0.95, 0.68, 0.05), clamp(lp.y * 60.0, 0.0, 1.0));
    else if (spc < 0.74) alb = lp.y > 0.0068 ? vec3(0.9, 0.58, 0.04) : vec3(0.86, 0.86, 0.82);       // centro amarillo, pétalos blancos
    else alb = vec3(0.2, 0.085, 0.42);                                                                // violeta
  }
#endif
  if (vFUv.z > 0.5) alb = vec3(1.0);   // con textura: el color lo pone el atlas (FLOWER_FS)

  vec3 L = sunDirW();
  vec3 Lc = sunCol();
  float sh = shadowAt(P + N * 0.01);
  float lift = part < 0.5 ? (isCut ? 0.85 : 0.25) : (part < 1.5 ? mix(0.3, 1.0, t) : 1.0);
  float diff = max(0.0, (dot(N, L) + 0.25) / 1.25);
  float back = pow(clamp(dot(-V, L), 0.0, 1.0), 3.0) * (part > 1.5 ? (puff ? 1.4 : 0.7) : 0.2);
  vec3 col = alb * RECIPROCAL_PI * (Lc * diff * sh * lift + skyIrr(N) * mix(0.5, 1.0, lift))
           + alb * uCTrans * Lc * back * sh * 0.5;
  vColor = col;
  vec4 mvPosition = viewMatrix * vec4(P, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`,c=o,d=`
#include <common>
#include <fog_pars_fragment>
uniform sampler2D uFlowerTex;
varying vec3 vColor;
varying vec3 vFUv;
void main() {
  vec4 tx = texture2D(uFlowerTex, vFUv.xy);
  float w = clamp(vFUv.z, 0.0, 1.0);
  float aP = clamp((tx.a - 0.5) / max(fwidth(tx.a), 0.04) + 0.5, 0.0, 1.0);
  float aV = clamp(tx.a * 2.0, 0.0, 1.0);
  float a = mix(1.0, vFUv.z > 1.5 ? aV : aP, w);
  if (a < 0.03) discard;
  gl_FragColor = vec4(vColor * mix(vec3(1.0), tx.rgb, w), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`,p=`
${e}
attribute vec4 aP0;
attribute vec4 aV0;
attribute vec4 aMisc;
attribute vec4 aTint;    // (2026-10-23, AEROSOLES) w = 1: recorte de pasto pintado (rgb lineal)
uniform vec3 uDrift;     // viento para partículas (x, z) y gravedad (y negativo)
uniform float uPixelK;   // metros por píxel a 1 m de distancia (para que nunca sean más finas que ~1 px)
varying vec3 vColor;

void collapse() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vColor = vec3(0.0);
#ifdef USE_FOG
  vFogDepth = 0.0;
#endif
}

mat3 rotAxis(vec3 a, float ang) {
  float s = sin(ang), c = cos(ang), oc = 1.0 - c;
  return mat3(oc * a.x * a.x + c,       oc * a.x * a.y + a.z * s, oc * a.z * a.x - a.y * s,
              oc * a.x * a.y - a.z * s, oc * a.y * a.y + c,       oc * a.y * a.z + a.x * s,
              oc * a.z * a.x + a.y * s, oc * a.y * a.z - a.x * s, oc * a.z * a.z + c);
}

void main() {
  float age = uTime - aP0.w;
  float tLand = aMisc.x;
  float seed = aMisc.y;
  float type = mod(aMisc.z, 4.0);              // 0 pasto, 1 pétalo, 2 pelusa de panadero, 3 pasto seco
  float rest = floor(aMisc.z / 4.0 + 0.01) * 0.1; // segundos que queda en el piso
  float life = tLand + rest;
  if (age < 0.0 || age > life) { collapse(); return; }
  float k = aV0.w;
  float tl = min(age, tLand);
  float gs = (type > 1.5 && type < 2.5) ? 0.08 : ((type > 0.5 && type < 1.5) ? 0.5 : 1.0);
  vec3 vt = vec3(uDrift.x, uDrift.y * gs / k, uDrift.z);
  float e = exp(-k * tl);
  vec3 c0 = aP0.xyz + vt * tl + (aV0.xyz - vt) * (1.0 - e) / k;
  bool landed = age >= tLand;

  float size = aMisc.w * (1.0 - smoothstep(life - 0.7, life, age));
  float sizeIn = smoothstep(0.0, 0.06, age);
  size *= sizeIn;
  vec3 lp = position;
  float minW = distance(c0, cameraPosition) * uPixelK * 1.25 * sizeIn;
  float wdt = max(size * (type > 0.5 && type < 1.5 ? 0.75 : (type > 1.5 && type < 2.5 ? 0.6 : 0.34)), minW);
  float len = max(size, minW * (type > 0.5 ? 1.2 : 2.6));
  lp.x *= wdt;
  lp.y *= len;
  // curvita
  lp.z = position.y * position.y * len * 0.8 * (fract(seed * 5.1) - 0.5);
  vec3 axis = normalize(vec3(fract(seed * 3.1) - 0.5, fract(seed * 7.7) - 0.5, fract(seed * 1.9) - 0.5) + 1e-3);
  vec3 pos;
  vec3 N;
  if (!landed) {
    float spin = (8.0 + 22.0 * fract(seed * 11.3)) * (type > 1.5 && type < 2.5 ? 0.3 : 1.0);
    mat3 R = rotAxis(axis, spin * tl + seed * 6.28);
    pos = R * lp;
    N = R * vec3(0.0, 0.0, 1.0);
  } else {
    // en el piso: acostada, orientación al azar, ladeada sobre su largo (se apoya en otras: el montoncito tiene volumen y
    // cada una agarra la luz distinto) y a distinta altura (unas arriba de otras)
    float a = seed * 6.28;
    float ca = cos(a), sa = sin(a);
    float tilt = (fract(seed * 23.7) - 0.5) * 1.0, ct = cos(tilt), st = sin(tilt);
    vec3 q = vec3(lp.x * ct, lp.x * st + lp.z * 0.2, lp.y);   // (ancho, arriba, largo)
    pos = vec3(q.x * ca - q.z * sa, 0.004 + 0.018 * fract(seed * 41.3) + q.y, q.x * sa + q.z * ca);
    N = vec3(-st * ca, ct, -st * sa);
  }
  vec3 P = c0 + pos;
  vec3 V = normalize(cameraPosition - P);
  if (dot(N, V) < 0.0) N = -N;

  vec3 alb;
  float vr = fract(seed * 17.3);
  if (type < 0.5) {
    alb = mix(uCCutTip, uCCutFresh, vr * 0.8) * 1.1;
    if (vr < 0.3) alb = mix(uCLongMid, uCLongTip, vr * 3.0) * 1.2;
  } else if (type < 1.5) alb = mix(vec3(0.95, 0.6, 0.02), vec3(1.0, 0.8, 0.12), vr);
  else if (type < 2.5) alb = vec3(0.85, 0.85, 0.82);
  else alb = mix(uCDry, uCLongTip, vr);
  if (aTint.w > 0.5) alb = aTint.rgb * (0.8 + 0.35 * vr);
  if (landed) alb *= mix(1.0, 0.82, smoothstep(tLand, tLand + rest, age)) * (0.72 + 0.4 * fract(seed * 7.31));

  vec3 L = sunDirW();
  vec3 Lc = sunCol();
  float sh = shadowAt(P + vec3(0.0, 0.02, 0.0));
  float diff = abs(dot(N, L)) * 0.7 + 0.3;
  float back = pow(clamp(dot(-V, L), 0.0, 1.0), 3.0);
  vec3 col = alb * RECIPROCAL_PI * (Lc * diff * sh + skyIrr(N)) + alb * uCTrans * Lc * back * sh * 0.45;
  vColor = col;
  vec4 mvPosition = viewMatrix * vec4(P, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`,m=o,u=`
#include <common>
#include <fog_pars_vertex>
#include <lights_pars_begin>
${a}
attribute vec4 aP0;
attribute vec4 aV;
attribute vec2 aLife;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vColor;
void main() {
  float age = uTime - aP0.w;
  float life = aLife.x;
  if (age < 0.0 || age > life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vAlpha = 0.0; return; }
  float u = age / life;
  vec3 c = aP0.xyz + aV.xyz * (1.0 - exp(-2.2 * age)) / 2.2 + vec3(uWind.x, 0.0, uWind.y) * 0.6 * age + vec3(0.0, 0.12 * age, 0.0);
  float size = aV.w * (0.35 + 0.65 * sqrt(u));
  vec4 mv = viewMatrix * vec4(c, 1.0);
  float a = aLife.y * 6.28 + age * 0.4;
  vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy;
  mv.xy += q * size;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vec3 L = sunDirW();
  vec3 V = normalize(cameraPosition - c);
  float back = pow(clamp(dot(-V, L), 0.0, 1.0), 4.0);
  vec3 alb = mix(uCCutTip, uCDry, 0.35);
  vColor = alb * RECIPROCAL_PI * (sunCol() * 0.6 + skyIrr(vec3(0.0, 1.0, 0.0))) + alb * sunCol() * back * 0.35;
  vAlpha = (1.0 - u) * smoothstep(0.0, 0.12, u) * smoothstep(0.6, 2.0, length(mv.xyz));
#ifdef USE_FOG
  vFogDepth = -mv.z;
#endif
}
`,f=`
#include <common>
#include <fog_pars_fragment>
uniform float uMistAlpha;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vColor;
void main() {
  float r = length(vUv);
  float a = (1.0 - smoothstep(0.2, 1.0, r)) * vAlpha * uMistAlpha;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vColor, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;export{r as BLADE_FS,t as BLADE_VS,m as CLIP_FS,p as CLIP_VS,a as COMMON,d as FLOWER_FS,c as FLOWER_FS_OLD,n as FLOWER_VS,i as GROUND_FS,s as GROUND_VS,f as MIST_FS,u as MIST_VS};
