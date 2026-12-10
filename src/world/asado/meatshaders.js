import*as l from"three";function e(t){const o=new l.Color(t);return`vec3(${o.r.toFixed(4)}, ${o.g.toFixed(4)}, ${o.b.toFixed(4)})`}const s=(t,o)=>o.map((m,c)=>`const vec3 ${t}${c} = ${e(m)};`).join(`
`),i=t=>[0,1,2,3,4,5,6].map(o=>t+o).join(", "),u=[s("R_MEAT",["#8a4440","#7e4c40","#8c5434","#6c3418","#42200e","#1e1009","#110e0d"]),s("R_FAT",["#e6d4b6","#e8c68c","#dca056","#b86a2a","#6e3814","#2a160c","#121010"]),s("R_CAS",["#a85a4e","#965040","#7c3a22","#4e2010","#30140a","#1a0d07","#110e0d"]),s("R_MOR",["#2e1618","#2c1516","#271312","#20100d","#190d0a","#130c0a","#121010"]),s("R_BONE",["#e6dac2","#e4d4b4","#dabe8e","#c69c64","#8a6440","#4a3424","#1e1814"]),s("R_MARROW",["#a8443e","#8c4a3a","#7a4428","#5a2e18","#3a1c0e","#1e100a","#110e0d"]),s("R_CRUMB",["#e6d2a8","#e2c48e","#d4a462","#b67a3a","#6c3e1c","#281810","#110e0d"]),s("R_PROVT",["#f2e4bc","#f2d48e","#e6aa4c","#bf7630","#7a421c","#2e1a0e","#121010"]),s("R_PROVB",["#f0e2b8","#eccf8c","#d89a48","#a86226","#5e3212","#241410","#110e0d"])].join(`
`),h=`
const vec3 CHZ_MEAT = ${e("#a8343c")}; const vec3 CHZ_MEAT2 = ${e("#6a1822")}; const vec3 CHZ_FAT = ${e("#e8d2c6")};
const vec3 CHZ_PEP = ${e("#2a1712")}; const vec3 CHZ_CASING = ${e("#e8cbbf")}; const vec3 CHZ_IN = ${e("#b47a62")};
const vec3 CHZ_IN_FAT = ${e("#e6cfa4")};
const vec3 MOR_DARK = ${e("#1e0e0f")}; const vec3 MOR_BASE = ${e("#3a1a1d")}; const vec3 MOR_FAT = ${e("#c8aea4")};
const vec3 MOR_CASING = ${e("#4e2c28")}; const vec3 MOR_IN = ${e("#1c0d0c")}; const vec3 STRING = ${e("#e6dfd2")};
const vec3 BEEF = ${e("#9e2e30")}; const vec3 BEEF_DARK = ${e("#6c1a1e")}; const vec3 BEEF_LIGHT = ${e("#bc4646")};
const vec3 BFAT = ${e("#dccab0")}; const vec3 MEMB = ${e("#d2c2b8")}; const vec3 BONE = ${e("#e8ddcb")};   // (PULIDO 2026-10-03: un poco menos blancos: al sol se veían de plástico)
const vec3 MARROW = ${e("#b44c4a")}; const vec3 MARROW2 = ${e("#782432")};
const vec3 PROV = ${e("#f0e2b8")}; const vec3 PROV_RIND = ${e("#d6a446")}; const vec3 OREG = ${e("#3c4620")};
const vec3 AJI = ${e("#a42c16")}; const vec3 PROV_OIL = ${e("#dc9a30")};
const vec3 CRUST = ${e("#c4823e")}; const vec3 CRUST_L = ${e("#d8a45e")}; const vec3 CRUST_D = ${e("#94561e")};
const vec3 CRUST_B = ${e("#a2672e")}; const vec3 GRENA = ${e("#e8c88a")}; const vec3 FLOUR = ${e("#ece2d0")};
const vec3 CRUMB = ${e("#e6d2a8")}; const vec3 CRUST_TOAST = ${e("#7a4420")}; const vec3 CHAR = ${e("#121010")};
const vec3 ASH = ${e("#4a4644")};
const vec3 CHIMI_OIL = ${e("#a8701e")}; const vec3 CHIMI_HERB = ${e("#18300a")}; const vec3 CHIMI_HERB2 = ${e("#3e5418")};
const vec3 CHIMI_GARLIC = ${e("#e8dfc0")};
`,v=`
uniform vec4 uDim;      // x: medio largo, y: alto, z: medio ancho, w: altura del eje (tubos)
uniform vec4 uSeed;     // xyz: desplazamiento del ruido, w: 0..1
uniform vec2 uCook;     // cocción cara A (abajo al crearla) / cara B
uniform vec4 uGrillA;   // marcas en la cara A: ángulo (rad, respecto del eje X local), separación, ancho, fase
uniform vec4 uGrillB;
uniform float uSizzle, uBurst, uOpen, uToast, uMelt, uShrink, uPlump, uCurve, uLift, uTime, uQ;
uniform vec4 uBurstP;   // chorizo/morcilla: x centro de la grieta, y medio largo, z ángulo alrededor del tubo (0 = arriba)
uniform vec4 uPan;      // pan: x altura del corte, y z de la bisagra
uniform vec4 uTira;     // tira: x separación de los huesos, y cantidad, z z del centro de los huesos

float mh1(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 mh3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float mvn(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(mh1(i), mh1(i + vec3(1, 0, 0)), f.x), mix(mh1(i + vec3(0, 1, 0)), mh1(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(mh1(i + vec3(0, 0, 1)), mh1(i + vec3(1, 0, 1)), f.x), mix(mh1(i + vec3(0, 1, 1)), mh1(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float mfbm(vec3 p) { return mvn(p) * 0.5 + mvn(p * 2.03 + 1.7) * 0.3 + mvn(p * 4.07 + 3.1) * 0.2; }
// voronoi 3D: x = F1, y = F2 (en unidades de celda), z = id de la celda (0..1)
vec3 mvor(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  float d1 = 8.0, d2 = 8.0, id = 0.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 g = vec3(float(x), float(y), float(z));
    vec3 r = g + mh3(i + g) - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = mh1(i + g + 7.7); } else if (d < d2) d2 = d;
  }
  return vec3(sqrt(d1), sqrt(d2), id);
}
// ── tira de asado: huesos (óvalos que atraviesan la pieza en Y) ──
float tiraBoneD(vec2 p) {
  float bd = 1e3;
  for (int i = 0; i < 5; i++) {
    if (float(i) >= uTira.y) break;
    float fi = float(i);
    vec3 h = mh3(vec3(fi * 7.1 + uSeed.w * 13.0, 3.3, 1.7));
    vec2 c = vec2((fi - (uTira.y - 1.0) * 0.5) * uTira.x + (h.x - 0.5) * 0.012, uTira.z + (h.y - 0.5) * 0.004);
    vec2 ab = vec2(0.0155 + 0.0025 * h.z, 0.0085 + 0.0012 * h.x);
    vec2 q = p - c;
    float a = (h.y - 0.5) * 0.35; q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
    float d = (length(q / ab) - 1.0) * min(ab.x, ab.y);
    d += 0.0006 * (mvn(vec3(p * 900.0, fi)) - 0.5);
    bd = min(bd, d);
  }
  return bd;
}
// ── chorizo / morcilla: grieta del reventón ──
float burstMask(vec3 p, float amt, out float along) {
  float t = (p.x - uBurstP.x) / uBurstP.y;
  along = 1.0 - smoothstep(0.55, 1.0, abs(t));
  float ang = atan(p.z, p.y - uDim.w);
  float da = abs(mod(ang - uBurstP.z + PI, 2.0 * PI) - PI);
  float w = amt * (0.42 + 0.25 * sin(t * 6.0 + uSeed.w * 9.0)) * along;
  w *= 0.8 + 0.4 * mvn(p * 420.0);
  return (1.0 - smoothstep(w * 0.7, w * 0.7 + 0.04, da)) * step(0.001, amt);
}
`,x=`
attribute vec4 aMeat;
varying vec3 vRest; varying vec3 vRestN; varying vec4 vMeat;
#ifdef MEAT_BITES
uniform mat4 uBiteM; varying vec3 vBite; varying vec3 vMX; varying vec3 vMY; varying vec3 vMZ; varying vec3 vCamC;
#endif
void meatDeform(in vec3 p, in vec3 n, out vec3 dp, out vec3 dn) {
  dp = p; dn = n;
#if defined(MEAT_CHORIZO) || defined(MEAT_MORCILLA) || defined(MEAT_CHIMI)
  float al;
  float br = burstMask(p, uBurst, al);
  dp += n * br * uBurst * 0.0024;                       // el relleno empuja por la grieta
  dp += n * uSizzle * 0.00016 * (mvn(p * 380.0 + vec3(0.0, uTime * 9.0, 0.0)) - 0.5); // tiembla al chisporrotear
  float sr = 1.0 + 0.045 * uPlump - 0.075 * uShrink;    // se infla un poco y después se achica
  float sx = 1.0 - 0.06 * uShrink;
  dp.x *= sx; dp.y *= sr; dp.z *= sr;
  float k = uCurve;                                      // se curva (en el plano apoyado)
  if (abs(k) > 1e-4) {
    float R = 1.0 / k, th = dp.x * k, cs = cos(th), sn = sin(th);
    dp = vec3(sn * (R - dp.z), dp.y, R - cs * (R - dp.z));
    dn = vec3(dn.x * cs - dn.z * sn, dn.y, dn.x * sn + dn.z * cs);
  }
#endif
#ifdef MEAT_TIRA
  float bone = 1.0 - smoothstep(-0.0004, 0.0006, tiraBoneD(p.xz));
  float mid = uDim.y * 0.5;
  // la carne se retrae del hueso (el hueso queda asomando en las dos caras)
  dp.y = mid + (p.y - mid) * (1.0 - 0.15 * uShrink * (1.0 - bone));
  float faceY = step(0.5, abs(n.y)) * sign(n.y);
  float bd0 = tiraBoneD(p.xz);
  float bulge = smoothstep(0.0008, 0.012, bd0) * (0.0018 + 0.0016 * mvn(p * 110.0 + 3.0)) * (1.0 - 1.2 * uShrink);
  float capV = smoothstep(0.78, 0.92, aMeat.z) * (0.0012 + 0.0006 * mvn(p * 90.0)) * (1.0 - 0.4 * uShrink);
  dp.y += faceY * (bulge + capV) * (faceY > 0.0 ? 1.0 : 0.45);
  dp.x *= 1.0 - 0.045 * uShrink; dp.z *= 1.0 - 0.03 * uShrink;
  dp += n * uSizzle * 0.00012 * (mvn(p * 300.0 + vec3(0.0, uTime * 8.0, 0.0)) - 0.5);
#endif
#ifdef MEAT_PROVO
  float m = uMelt;
  float rr = length(p.xz), aa = atan(p.z, p.x), hh = clamp(p.y / uDim.y, 0.0, 1.0);
  float lobe = 0.55 + 0.45 * sin(aa * 5.0 + uSeed.x * 6.0) * sin(aa * 3.0 + uSeed.y * 6.0) + 0.3 * mvn(vec3(aa * 3.0, uSeed.z * 9.0, 0.0));
  float spread = 1.0 + m * (0.035 + 0.15 * (1.0 - hh) * (1.0 - hh) * lobe + 0.05 * sin(hh * PI));
  dp.xz *= spread;
  dp.y = p.y * (1.0 - 0.34 * m) - m * 0.0035 * smoothstep(0.55 * uDim.z, uDim.z, rr) * hh;
  dp += n * uSizzle * 0.0001 * (mvn(p * 300.0 + vec3(0.0, uTime * 8.0, 0.0)) - 0.5);
#endif
#ifdef MEAT_PAN
  if (mod(aMeat.w, 2.0) > 0.5) {                        // mitad de arriba: gira en la bisagra de atrás
    float ph = -uOpen * PI, c = cos(ph), s = sin(ph);
    vec2 q = vec2(dp.y - uPan.x, dp.z - uPan.y);
    dp.y = uPan.x + q.x * c - q.y * s; dp.z = uPan.y + q.x * s + q.y * c;
    dn = vec3(dn.x, dn.y * c - dn.z * s, dn.y * s + dn.z * c);
  }
  dp.y += uLift;
#endif
}
`,b=`
varying vec3 vRest; varying vec3 vRestN; varying vec4 vMeat;
${h}
${u}
vec3 mRamp(float c, vec3 a, vec3 b, vec3 d, vec3 e, vec3 f, vec3 g, vec3 h) {
  vec3 r = mix(a, b, smoothstep(0.0, 0.3, c));
  r = mix(r, d, smoothstep(0.3, 0.7, c));
  r = mix(r, e, smoothstep(0.7, 1.05, c));
  r = mix(r, f, smoothstep(1.05, 1.4, c));
  r = mix(r, g, smoothstep(1.4, 1.75, c));
  return mix(r, h, smoothstep(1.75, 2.05, c));
}
#define RMEAT(c) mRamp(c, ${i("R_MEAT")})
#define RFAT(c) mRamp(c, ${i("R_FAT")})
#define RCAS(c) mRamp(c, ${i("R_CAS")})
#define RMOR(c) mRamp(c, ${i("R_MOR")})
#define RBONE(c) mRamp(c, ${i("R_BONE")})
#define RMARROW(c) mRamp(c, ${i("R_MARROW")})
#define RCRUMB(c) mRamp(c, ${i("R_CRUMB")})
#define RPROVT(c) mRamp(c, ${i("R_PROVT")})
#define RPROVB(c) mRamp(c, ${i("R_PROVB")})
// relieve por derivadas (h en metros)
vec3 mBumpN(vec3 pos, vec3 n, float h, float fd) {
  vec3 sx = dFdx(pos), sy = dFdy(pos);
  vec3 r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1) * fd;
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * n - grad);
}
// marcas de la parrilla: rayas paralelas (las varillas) en el plano XZ de reposo
float grillMark(vec2 p, vec4 g) {
  float ca = cos(g.x), sa = sin(g.x);
  float s = dot(p, vec2(-sa, ca)), along = dot(p, vec2(ca, sa));
  float q = (fract(s / g.y + g.w) - 0.5) * g.y;
  float w = g.z * (0.7 + 0.6 * mvn(vec3(along * 70.0, floor(s / g.y + g.w) * 3.1, g.w * 10.0)));
  float fw = fwidth(s) * 0.8 + 0.0004;
  float m = 1.0 - smoothstep(w * 0.5 - fw, w * 0.5 + fw, abs(q));
  return m * (0.65 + 0.35 * mvn(vec3(along * 160.0, s * 40.0, 2.0)));
}
// burbujitas de grasa: celdas que crecen y revientan. ring = brillito del borde
float bubbles(vec3 p, float t, out float ring) {
  vec3 v = mvor(p);
  float life = fract(t * (0.7 + 1.6 * v.z) + v.z * 13.0);
  float r = 0.36 * sin(PI * life) * step(0.45, v.z);
  float b = 1.0 - smoothstep(r * 0.75, r, v.x);
  ring = smoothstep(r * 0.35, r * 0.8, v.x) * b;
  return b * step(0.03, r) * (1.0 - v.x / max(r, 1e-3));
}
/// escamas sueltas en un plano (orégano, ají, perejil): una por celda (si toca), elipse girada con borde roto.
// dens = fracción de celdas con escama; kind = 0..1 al azar por escama
float flakes2(vec2 p, float dens, float seed, out float kind) {
  vec2 ip = floor(p), fp = fract(p);
  float best = 0.0; kind = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j));
    vec3 hh = mh3(vec3(ip + g, seed));
    if (hh.z > dens) continue;
    vec2 c = g + 0.15 + hh.xy * 0.7 - fp;
    float a = hh.x * 6.2832 + hh.y * 3.0;
    vec2 q = vec2(c.x * cos(a) - c.y * sin(a), c.x * sin(a) + c.y * cos(a));
    float sz = 0.2 + 0.3 * fract(hh.y * 7.3);
    q /= vec2(sz, sz * (0.35 + 0.3 * fract(hh.x * 5.1)));
    float d = length(q) + 0.35 * (mvn(vec3((p + g) * 4.0, seed)) - 0.5);
    float m = 1.0 - smoothstep(0.8, 1.0, d);
    if (m > best) { best = m; kind = fract(hh.z * 17.0 + hh.x * 3.0); }
  }
  return best;
}
// carbón: casi negro, opaco, con ceniza gris en manchones suaves y grietitas (no "granito")
vec3 charLook(vec3 col, float cl, vec3 P, float det, inout float h, inout float rough) {
  float k = smoothstep(1.55, 1.95, cl);
  if (k <= 0.0) return col;
  vec3 vk = mvor(P * 300.0 + 17.0);
  float crack = (1.0 - smoothstep(0.0, 0.07, vk.y - vk.x)) * det;
  vec3 c = CHAR * (0.75 + 0.5 * mvn(P * 260.0));
  c = mix(c, ASH, smoothstep(0.6, 0.8, mfbm(P * 160.0 + 3.0)) * 0.3);
  c = mix(c, ASH * 1.3, crack * 0.25 * smoothstep(1.85, 2.1, cl));
  h += -crack * 0.00012 * k;
  rough = mix(rough, 0.9, k);
  return mix(col, c, k);
}
// salida de la superficie (globales)
vec3 mAlb = vec3(0.5); float mRough = 0.5; float mCoat = 0.0; float mCoatR = 0.3; float mH = 0.0;
vec3 mEmit = vec3(0.0); float mSSS = 0.0; vec3 mSSSCol = vec3(1.0, 0.4, 0.2); float mAlpha = 1.0;
float mCut = 0.0; vec2 mCutN = vec2(1.0, 0.0);
#ifdef MEAT_BITES
uniform vec4 uBites[6];  // xy: centro (x, z) en el espacio del choripán, z: radio (0 = no hay), w: semilla
uniform vec4 uBiteY;     // x: altura donde se juntan los dientes, y: medio alto
varying vec3 vBite; varying vec3 vMX; varying vec3 vMY; varying vec3 vMZ; varying vec3 vCamC;
uniform mat4 uBiteM; uniform mat4 projectionMatrix;
float gCutDepth = 1.0;
vec2 gCutUV = vec2(0.0);
float biteSDF(vec3 p, out vec2 nC, out float tooth) {
  float best = 1e3; nC = vec2(1.0, 0.0); tooth = 0.0;
  for (int i = 0; i < 6; i++) {
    vec4 b = uBites[i];
    if (b.z > 0.0) {
    vec2 d = p.xz - b.xy;
    // (2026-10-27, crash en AMD al comer: sin atan(0, 0), sin pow de base negativa, sin dividir por 0)
    float r = length(d), a = r > 1e-6 ? atan(d.y, d.x) : 0.0;
    float upper = step(uBiteY.x, p.y);
    float sc0 = clamp(0.5 + 0.5 * cos(a * 15.0 + b.w * 6.0 + upper * 1.7), 0.0, 1.0), sc = sc0 * sc0;
    float yy = (p.y - uBiteY.x) / max(uBiteY.y, 1e-4);
    float R = b.z + 0.0019 * sc + 0.0008 * (mvn(p * 700.0 + b.w) - 0.5) + 0.0045 * yy * yy;
    float s = r - R;
    if (s < best) { best = s; nC = -d / max(r, 1e-5); tooth = sc; gCutUV = vec2(a * b.z, p.y); }
    }
  }
  return best;
}
#endif
`,g=`
void meatSurface() {
  vec3 P = vRest;
  vec3 N0 = normalize(vRestN);
  float px = length(fwidth(P));                     // metros por píxel
  float det = 1.0 - smoothstep(0.00035, 0.0016, px); // detalle fino (se apaga de lejos: sin parpadeo)
  float hiQ = step(0.5, uQ);
  float wB = smoothstep(0.3, 0.7, P.y / uDim.y);
  float cA = uCook.x, cB = uCook.y;
  float cF = mix(cA, cB, wB);
#if defined(MEAT_TIRA) || defined(MEAT_PROVO)
  float conA = smoothstep(0.6, 0.85, -N0.y);
  float conB = smoothstep(0.6, 0.85, N0.y);
#elif defined(MEAT_PAN)
  float conA = smoothstep(0.75, 0.95, -N0.y) * (1.0 - smoothstep(0.0, 0.004, P.y));
  float conB = smoothstep(0.8, 0.97, N0.y) * smoothstep(uDim.y - 0.006, uDim.y, P.y);
#else
  float conA = smoothstep(0.72, 0.9, -N0.y) * (1.0 - smoothstep(0.0, 0.25 * uDim.y, P.y));
  float conB = smoothstep(0.72, 0.9, N0.y) * smoothstep(0.75 * uDim.y, uDim.y, P.y);
#endif
  float side = 1.0 - max(conA, conB);
  float gA = grillMark(P.xz, uGrillA), gB = grillMark(P.xz, uGrillB);
  float markA = conA * gA * smoothstep(0.03, 0.35, cA);
  float markB = conB * gB * smoothstep(0.03, 0.35, cB);
  float mk = max(markA, markB);
  float cMk = (markA >= markB ? cA : cB) * 1.5 + 0.28;
  float h = 0.0;
  float bub = 0.0, ring = 0.0;

#if defined(MEAT_CHORIZO)
  float tail = vMeat.y, ex = vMeat.x;
  // relleno picado visto a través de la tripa: trozos de carne de distinto tono, grasa en trozos y en pintitas,
  // pimentón y pimienta
  vec3 vc = mvor(P * 330.0 + uSeed.xyz * 17.0);
  float bigFat = smoothstep(0.85, 0.9, vc.z) * (1.0 - smoothstep(0.3, 0.55, vc.x + 0.2 * mvn(P * 900.0)));
  float speck = smoothstep(0.8, 0.86, mvn(P * 1300.0 + uSeed.xyz * 5.0)) * det;
  float fat = clamp(bigFat * 0.85 + speck * 0.5, 0.0, 1.0) * (1.0 - tail);
  float gap = 1.0 - smoothstep(0.02, 0.14, vc.y - vc.x);
  float tone = mh1(vec3(vc.z * 91.0, 1.0, 2.0));
  vec3 meatRaw = mix(CHZ_MEAT2, CHZ_MEAT, tone) * (0.88 + 0.24 * mvn(P * 650.0));
  float pep = smoothstep(0.86, 0.9, mvn(P * 2200.0 + uSeed.xyz * 3.0)) * det;
  float pim = smoothstep(0.8, 0.86, mvn(P * 900.0 + 7.0)) * (1.0 - fat);
  vec3 raw = mix(meatRaw, CHZ_FAT * (0.92 + 0.08 * tone), fat);
  raw = mix(raw, ${e("#b8361c")}, pim * 0.45);
  raw = mix(raw, CHZ_PEP, pep * 0.8 * (1.0 - fat));
  gap *= 0.5 + 0.5 * mvn(P * 240.0 + 4.0);
  raw *= 1.0 - 0.12 * gap * (1.0 - fat * 0.5);
  raw = mix(raw, CHZ_CASING, 0.1 + 0.55 * tail);
  float n1 = mfbm(P * 55.0 + uSeed.xyz);
  float n2 = mvn(P * 180.0 + uSeed.zxy);
  float cl = cF * (0.93 + 0.07 * (1.0 - side) + 0.28 * ex + 0.2 * tail) + (n1 - 0.5) * 0.38 * min(cF, 1.0) + (n2 - 0.5) * 0.12 * min(cF, 1.0) - 0.05 * fat * min(cF, 1.0);
  float kk = smoothstep(0.0, 0.55, cl);
  float fatShow = fat * mix(0.5, 0.18, smoothstep(0.4, 1.3, cl));   // la tripa dorada tapa la grasa
  vec3 colF = mix(raw, mix(RCAS(cl), RFAT(cl * 0.9), fatShow) * (0.9 + 0.2 * n1) * (1.0 - 0.05 * gap * kk), kk);
  vec3 colM = mix(raw, mix(RCAS(cMk), RFAT(cMk), fatShow * 0.4), smoothstep(0.0, 0.5, cMk));
  mAlb = mix(colF, colM, mk);
  // tripa: arrugas cerca de las puntas (se estiran al cocinarse), retorcido de la colita, estrías finas, ampollitas
  float ang = atan(P.z, P.y - uDim.w);
  float taut = smoothstep(0.3, 1.0, cF);
  float wr = smoothstep(uDim.x * 0.45, uDim.x * 0.86, abs(P.x)) * (1.0 - tail);
  h += bigFat * 0.00008 * det;
  h += 0.00018 * wr * sin(ang * 13.0 + mvn(P * 260.0) * 3.0) * (1.0 - 0.6 * taut) * det;
  h += 0.00034 * tail * sin(ang * 6.0 + abs(P.x) * 1100.0);
  h += 0.00006 * (mvn(vec3(P.x * 900.0, ang * 7.0, 0.0)) - 0.5) * det * (1.0 - 0.7 * taut);
  h += 0.00004 * smoothstep(0.62, 0.8, mvn(P * 900.0)) * smoothstep(0.5, 1.2, cF) * det;
  float charK = smoothstep(1.45, 1.95, cl);
  mRough = mix(mix(0.38, 0.3, smoothstep(0.3, 1.0, cl)), 0.85, charK);
  mAlb = charLook(mAlb, cl, P, det, h, mRough);
  mCoat = mix(0.9, 1.0, smoothstep(0.3, 1.0, cl)) * (1.0 - charK * 0.95);
  mCoatR = mix(0.07, 0.04, smoothstep(0.3, 1.0, cl)) + charK * 0.4;
  mSSS = (0.45 * (1.0 - smoothstep(0.2, 1.0, cl)) + 0.3 * fat * (1.0 - charK)) * (1.0 - tail * 0.3);
  mSSSCol = mix(vec3(0.9, 0.18, 0.14), vec3(1.0, 0.6, 0.25), max(fat * 0.6, smoothstep(0.3, 1.0, cl)));
  // mariposa: la cara abierta es relleno picado (se dora y se marca como la carne)
  if (vMeat.w > 0.5) {
    vec3 vf = mvor(P * 480.0 + 3.0 + uSeed.xyz);
    float ff = max(step(0.78, vf.z) * (1.0 - smoothstep(0.3, 0.5, vf.x)), smoothstep(0.82, 0.88, mvn(P * 1500.0)) * 0.7);
    vec3 fr = mix(${e("#b4505a")}, CHZ_FAT, ff) * (0.8 + 0.25 * smoothstep(0.0, 0.25, vf.y - vf.x));
    fr = mix(fr, CHZ_PEP, smoothstep(0.86, 0.9, mvn(P * 2200.0)) * 0.8);
    float clf = cF * (0.95 + 0.4 * ex) + (n1 - 0.5) * 0.4 * min(cF, 1.0);
    vec3 cf = mix(fr, mix(RMEAT(clf), RFAT(clf), ff * 0.7) * (0.85 + 0.25 * smoothstep(0.0, 0.25, vf.y - vf.x)), smoothstep(0.0, 0.5, clf));
    vec3 cfm = mix(fr, mix(RMEAT(cMk), RFAT(cMk), ff * 0.5), smoothstep(0.0, 0.5, cMk));
    mAlb = mix(cf, cfm, mk);
    h = (vf.y - vf.x) * 0.0003 * det - smoothstep(0.0, 0.2, vf.x) * 0.0001;
    mRough = mix(0.5, 0.6, smoothstep(0.3, 1.0, clf)); mCoat = 0.35 * (1.0 - smoothstep(1.4, 1.9, clf)); mCoatR = 0.2;
    mSSS = 0.2 * (1.0 - smoothstep(0.2, 1.0, clf));
    mAlb = charLook(mAlb, clf, P, det, h, mRough);
  }
  // reventón: la tripa se abre y asoma el relleno
  if (uBurst > 0.001) {
    float al;
    float open = burstMask(P, uBurst, al);
    float lip = burstMask(P, uBurst * 1.35, al) - open;
    vec3 vf = mvor(P * 520.0 + 3.0);
    float ff = step(0.74, vf.z);
    vec3 fill = mix(CHZ_IN, CHZ_IN_FAT, ff) * (0.7 + 0.3 * smoothstep(0.0, 0.25, vf.y - vf.x));
    float cfil = cl * 0.55 + 0.1;
    fill = mix(fill, mix(RMEAT(cfil), RFAT(cfil), ff), smoothstep(0.6, 1.6, cfil) * 0.85);
    mAlb = mix(mAlb, fill, open);
    mAlb *= 1.0 - 0.5 * lip;
    h += open * (0.00045 * (vf.y - vf.x) - 0.0003) + lip * 0.0004;
    mRough = mix(mRough, 0.62, open); mCoat *= 1.0 - open; mSSS *= 1.0 - open;
  }
#endif

#ifdef MEAT_MORCILLA
  float ex = vMeat.x, tail = vMeat.y, str = vMeat.w;
  // sangre cocida casi negra, tocino en cubitos que se adivinan, tripa opaca con venitas y arrugas
  vec3 vc = mvor(P * 330.0 + uSeed.xyz * 11.0);
  float cube = (1.0 - smoothstep(0.22, 0.36, vc.x + 0.12 * mvn(P * 1200.0))) * step(0.93, vc.z);
  float n1 = mfbm(P * 90.0 + uSeed.xyz);
  vec3 raw = mix(MOR_DARK, MOR_BASE, n1);
  raw = mix(raw, MOR_FAT, cube * 0.3);
  raw = mix(raw, ${e("#5a2c22")}, smoothstep(0.8, 0.86, mvn(P * 700.0 + 3.0)) * 0.35);
  vec3 vv = mvor(P * 55.0 + uSeed.xyz * 3.0);
  float vein = 1.0 - smoothstep(0.0, 0.05, vv.y - vv.x);
  raw = mix(raw, MOR_CASING, 0.16 + 0.1 * vein + 0.4 * tail);
  float cl = cF * (0.9 + 0.1 * (1.0 - side) + 0.35 * ex + 0.35 * tail) + (n1 - 0.5) * 0.3 * min(cF, 1.0);
  vec3 colF = mix(raw, RMOR(cl), smoothstep(0.2, 1.0, cl) * 0.75);
  vec3 colM = mix(raw, RMOR(cMk) * 0.6, 0.9);
  mAlb = mix(colF, colM, mk * 0.85);
  float ang = atan(P.z, P.y - uDim.w);
  h += 0.00012 * (mvn(vec3(P.x * 700.0, ang * 9.0, 0.0)) - 0.5) * det;
  h += 0.00009 * vein * det + cube * 0.00006 * det;
  h += 0.0003 * tail * sin(ang * 9.0 + abs(P.x) * 900.0);
  float charK = smoothstep(1.5, 2.0, cl);
  float sweat = smoothstep(0.2, 0.9, cl) * (1.0 - smoothstep(1.15, 1.6, cl));   // suda grasa y después se seca
  float dry = smoothstep(1.15, 1.7, cl);
  mAlb = mix(mAlb, mAlb * vec3(1.18, 1.1, 1.06) + vec3(0.008), dry * 0.6);
  mRough = mix(0.48, 0.3, sweat); mRough = mix(mRough, 0.78, dry);
  mCoat = (0.4 + 0.5 * sweat) * (1.0 - dry * 0.9);
  mCoatR = 0.3 - 0.17 * sweat;
  mAlb = charLook(mAlb, cl, P, det, h, mRough);
  // grietas: la tripa se seca y se abre (o al reventar): pocas, finas, desparejas
  float crk = max(smoothstep(1.2, 1.85, max(cl, max(cA, cB))), uBurst);
  if (crk > 0.001) {
    vec3 vk = mvor(P * vec3(26.0, 42.0, 42.0) + uSeed.xyz * 5.0 + 3.0);
    float e = vk.y - vk.x;
    float wv = mvn(P * 160.0 + 2.0);
    float wdt = (0.04 + 0.2 * crk) * smoothstep(0.2, 0.5, wv);
    float keep = step(0.25, mh1(vec3(floor(vk.z * 40.0), 3.0, 1.0)));
    float cr = (1.0 - smoothstep(wdt * 0.5, wdt, e)) * smoothstep(0.0, 0.35, crk) * (1.0 - tail) * keep;
    float lip = (1.0 - smoothstep(wdt, wdt * 1.8 + 0.012, e)) * (1.0 - cr) * smoothstep(0.0, 0.35, crk) * keep;
    vec3 inner = MOR_IN * (0.7 + 0.6 * mvn(P * 900.0));
    inner = mix(inner, MOR_FAT * 0.6, smoothstep(0.82, 0.88, mvn(P * 1400.0)));
    mAlb = mix(mAlb, inner, cr);
    mAlb = mix(mAlb, ${e("#6e3e2a")} * (0.8 + 0.4 * mvn(P * 500.0)), lip * 0.8);
    h += (-cr * 0.0005 + lip * 0.00015) * det;
    mRough = mix(mRough, 0.88, cr); mCoat *= 1.0 - cr;
  }
  mSSS = 0.08 * (1.0 - charK);
  mSSSCol = vec3(0.6, 0.12, 0.1);
  if (str > 0.5) {                                   // hilo de atar
    float cs = cF * 1.3 + 0.2 * ex;
    vec3 sc = mix(STRING, ${e("#b89464")}, smoothstep(0.3, 1.0, cs));
    sc = mix(sc, ${e("#4a2a16")}, smoothstep(1.0, 1.5, cs));
    sc = mix(sc, CHAR, smoothstep(1.5, 1.9, cs));
    mAlb = sc * (0.85 + 0.15 * sin(P.x * 3000.0 + P.y * 3000.0));
    h = 0.00012 * sin((P.x + P.y + P.z) * 4500.0) * det;
    mRough = 0.9; mCoat = 0.15 * sweat; mCoatR = 0.4; mSSS = 0.0;
  }
#endif

#ifdef MEAT_TIRA
  float ex = vMeat.x, v = vMeat.z;
  // ── cara aserrada: capas de la pared del costillar (de v = 0, lado de adentro, a v = 1, grasa de afuera) ──
  float bd = tiraBoneD(P.xz);
  float bone = 1.0 - smoothstep(-0.0003, 0.0003, bd);
  float cw = 0.0026 + 0.0012 * mvn(vec3(P.xz * 600.0, 4.0));
  float cortex = bone * smoothstep(-cw - 0.0008, -cw, bd);
  float marrow = bone * (1.0 - cortex);
  float halo = (1.0 - smoothstep(0.0003, 0.0012 + 0.0018 * mvn(vec3(P.xz * 300.0, 1.0)), bd)) * (1.0 - bone) * smoothstep(0.4, 0.55, mvn(vec3(P.xz * 120.0, 2.0)));
  float wx1 = mvn(vec3(P.x * 30.0, 1.0, uSeed.x)), wx2 = mvn(vec3(P.x * 70.0, 2.0, uSeed.y));
  float memb = 1.0 - smoothstep(0.03, 0.05, v - 0.015 * wx2);
  float c1 = 0.47 + 0.16 * (mfbm(vec3(P.x * 22.0, 8.0, uSeed.y)) - 0.5) + 0.06 * (mvn(vec3(P.x * 110.0, P.y * 40.0, 1.0)) - 0.5);
  float w1 = 0.004 + 0.05 * smoothstep(0.3, 0.9, mfbm(vec3(P.x * 30.0, 3.0, uSeed.z)));
  float seam1 = (1.0 - smoothstep(w1, w1 + 0.015, abs(v - c1))) * smoothstep(0.15, 0.35, mvn(vec3(P.x * 40.0, 9.0, 0.0)) + 0.25);
  float c2 = 0.68 + 0.1 * (mfbm(vec3(P.x * 30.0, 2.0, uSeed.x)) - 0.5);
  float seam2 = (1.0 - smoothstep(0.008, 0.02, abs(v - c2) - 0.012 * mvn(vec3(P.x * 90.0, 3.0, 0.0)))) * smoothstep(0.35, 0.55, mvn(vec3(P.x * 22.0, 4.0, 0.0)));
  float c3 = 0.22 + 0.05 * (mvn(vec3(P.x * 35.0, 7.0, 0.0)) - 0.5);
  float seam3 = (1.0 - smoothstep(0.006, 0.016, abs(v - c3))) * smoothstep(0.002, 0.006, bd) * 0.8;
  float cap = smoothstep(0.81, 0.84, v + 0.08 * (mvn(vec3(P.x * 25.0, 5.0, 0.0)) - 0.5) + 0.03 * (mvn(vec3(P.x * 90.0, 6.0, 0.0)) - 0.5));
  float marb = smoothstep(0.62, 0.72, mfbm(vec3(P.x * 160.0, P.y * 260.0, v * 26.0) + uSeed.xyz)) * smoothstep(0.5, 0.56, v) * (1.0 - cap);
  float fat = clamp(max(max(seam1, seam2), max(max(cap, marb), max(seam3, halo * 0.8))), 0.0, 1.0) * (1.0 - bone);
  memb *= 1.0 - bone;
  float crev = (1.0 - abs(2.0 * fat - 1.0)) * smoothstep(0.02, 0.2, fat) * (1.0 - smoothstep(0.8, 0.98, fat));
  float wall = 1.0 - smoothstep(0.5, 0.8, abs(N0.y));
  // músculo: haces de distinto tono separados por tejido conectivo, fibras
  vec3 vb = mvor(vec3(P.x * 85.0, P.y * 50.0, v * 11.0) + uSeed.xyz * 3.0);
  float conn = (1.0 - smoothstep(0.0, 0.035, vb.y - vb.x)) * (1.0 - wall * 0.85) * smoothstep(0.55, 0.75, mvn(P * 160.0 + 2.0)) * 0.6;
  float bund = mfbm(vec3(P.x * 70.0, P.y * 40.0, v * 9.0) + uSeed.xyz);
  float bund2 = mfbm(vec3(P.x * 160.0, P.y * 90.0, v * 22.0) + uSeed.zxy);
  vec3 meatRaw = mix(BEEF_DARK, BEEF, clamp(0.55 + 0.9 * (bund - 0.5) + 0.4 * (bund2 - 0.5), 0.0, 1.0));
  meatRaw = mix(meatRaw, BEEF_LIGHT, smoothstep(0.6, 0.8, bund2) * 0.45);
  meatRaw *= 0.86 + 0.24 * mvn(P * 380.0);
  meatRaw = mix(meatRaw, ${e("#cf8f86")}, conn * 0.5 * det);
  float fib = 0.5 + 0.5 * sin(P.z * 2200.0 + P.x * 300.0 + mvn(P * 400.0) * 5.0);
  meatRaw *= 0.9 + 0.1 * fib * det;
  // hueso aserrado: cortical marfil con rayas de la sierra; médula esponjosa roja con trabéculas
  float saw = 0.5 + 0.5 * sin(P.x * 3200.0 + mvn(P * 250.0) * 6.0);
  vec3 boneRaw = mix(BONE, ${e("#d8c4a2")}, smoothstep(0.4, 0.8, mvn(P * 500.0 + 6.0)) * 0.6) * (0.88 + 0.1 * saw * det + 0.06 * mvn(P * 1200.0));
  vec3 vp = mvor(P * 950.0 + uSeed.xyz);
  float pore = (1.0 - smoothstep(0.25, 0.55, vp.x)) * step(0.3, vp.z);
  vec3 marRaw = mix(MARROW, MARROW2, pore * 0.85 + 0.25 * mvn(P * 500.0));
  marRaw = mix(marRaw, ${e("#dcb8a8")}, (1.0 - smoothstep(0.0, 0.12, vp.y - vp.x)) * 0.65 * det);
  vec3 fatRaw = BFAT * (0.9 + 0.12 * mvn(P * 300.0));
  fatRaw = mix(fatRaw, ${e("#e8c8b0")}, smoothstep(0.55, 0.8, mvn(P * 120.0 + 5.0)) * 0.5);
  vec3 raw = mix(meatRaw, fatRaw, fat);
  float behind = (1.0 - smoothstep(0.004, 0.012, abs(tiraBoneD(vec2(P.x, uTira.z)) + 0.004))) * memb;
  raw = mix(raw, MEMB * (0.9 + 0.15 * mvn(vec3(P.x * 2000.0, P.y * 300.0, 0.0))), memb * (0.3 + 0.45 * behind) * (1.0 - 0.3 * wall));
  raw = mix(raw, boneRaw, cortex);
  raw = mix(raw, marRaw, marrow);
  raw = mix(raw, ${e("#e2c4bc")}, (1.0 - smoothstep(0.0, 0.0007, abs(bd))) * 0.55);   // periostio: rayita clara alrededor del hueso
  raw = mix(raw, BONE, (1.0 - smoothstep(0.0, 0.003, bd)) * (1.0 - bone) * 0.18 * smoothstep(0.6, 0.8, mvn(P * 900.0)) * (1.0 - smoothstep(0.1, 0.5, cF)));
  // ── cocción: dorado desparejo (manchas grandes), bordes y puntas antes ──
  float n1 = mfbm(P * 40.0 + uSeed.xyz);
  float n2 = mvn(P * 150.0 + uSeed.zxy);
  float cl = cF * (0.85 + 0.15 * (1.0 - side) + 0.5 * ex) + ((n1 - 0.5) * 0.5 + (n2 - 0.5) * 0.15) * min(cF, 1.0);
  float kk = smoothstep(0.0, 0.5, cl);
  vec3 ck = mix(RMEAT(cl) * (0.95 + 0.25 * (bund - 0.5) + 0.15 * (bund2 - 0.5)), RFAT(cl * 0.95), max(fat, memb * (0.35 + 0.5 * behind)));
  ck *= 1.0 - 0.1 * conn * kk * det;
  ck = mix(ck, RBONE(cl * 0.75) * (0.9 + 0.1 * saw), cortex);
  ck = mix(ck, RMARROW(cl * 0.75) * (1.0 - 0.3 * pore), marrow);
  vec3 colF = mix(raw, ck, kk);
  vec3 ckm = mix(RMEAT(cMk), RFAT(cMk), max(fat, memb));
  ckm = mix(ckm, RBONE(cMk * 0.8), bone);
  mAlb = mix(colF, ckm, mk * (1.0 - bone * 0.5));
  mAlb *= 1.0 - 0.35 * crev * (1.0 - wall);
  h += bone * 0.0016 * uShrink - pore * marrow * 0.0003 * det - conn * 0.00004 * det + fib * 0.00004 * det * (1.0 - bone) + (bund - 0.5) * 0.0004 * (1.0 - bone);
  h += cap * 0.0004 + seam1 * 0.00025 + 0.0002 * (n2 - 0.5) * (1.0 - bone);
  h += -(1.0 - smoothstep(0.0, 0.003, bd)) * (1.0 - bone) * 0.0004 - crev * 0.0003;   // cada haz de músculo abombado
  h += 0.00006 * saw * cortex * det;
  float charK = smoothstep(1.45, 1.95, cl);
  float wet = 1.0 - smoothstep(0.1, 0.6, cl);
  mRough = mix(0.55, 0.38, wet);
  mRough = mix(mRough, 0.72, bone * (1.0 - wet * 0.5));
  mRough = mix(mRough, 0.3, max(fat, memb) * smoothstep(0.3, 1.0, cl) * (1.0 - charK));
  mRough = mix(mRough, 0.9, charK);
  mAlb = charLook(mAlb, cl, P, det, h, mRough);
  mCoat = (0.4 * wet + 0.6 * smoothstep(0.3, 1.0, cl) * (0.35 + 0.65 * fat)) * (1.0 - bone * 0.7) * (1.0 - charK);
  mCoatR = 0.16;
  mSSS = (0.35 * wet * (1.0 - bone) + 0.5 * fat * (1.0 - charK));
  mSSSCol = mix(vec3(0.9, 0.18, 0.12), vec3(1.0, 0.65, 0.3), max(fat, smoothstep(0.3, 1.0, cl)));
#endif

#ifdef MEAT_PROVO
  float ex = vMeat.x;
  float top = smoothstep(0.5, 0.8, N0.y), bot = smoothstep(0.5, 0.8, -N0.y);
  float sideF = clamp(1.0 - top - bot, 0.0, 1.0);
  float melt = uMelt;
  vec3 raw = PROV * (0.93 + 0.1 * mfbm(P * 120.0 + uSeed.xyz));
  // ojitos del queso y textura del corte (se borran al derretirse)
  vec3 ve = mvor(P * 230.0 + uSeed.xyz * 5.0);
  float eye = (1.0 - smoothstep(0.1, 0.22, ve.x)) * step(0.82, ve.z) * (1.0 - melt);
  raw *= 1.0 - 0.2 * eye;
  // corteza fina en el canto
  raw = mix(raw, PROV_RIND * (0.88 + 0.18 * mvn(P * 400.0)), sideF * (1.0 - melt * 0.8) * 0.85);
  // orégano y ají molido arriba (escamas sueltas)
  float fk;
  float clump = smoothstep(0.35, 0.65, mfbm(P * 45.0 + uSeed.zyx));
  float fl = flakes2(P.xz * 240.0 + uSeed.xy * 30.0, 0.12 + 0.4 * clump, uSeed.z, fk) * top * det;
  float oreg = fl * step(fk, 0.9), aji = fl * step(0.9, fk);
  float fl2 = flakes2(P.xz * 520.0 + uSeed.yx * 20.0, 0.06 + 0.25 * clump, uSeed.z + 3.0, fk) * top * det * 0.8;
  oreg = max(oreg, fl2 * step(fk, 0.85)); aji = max(aji, fl2 * step(0.85, fk) * 0.8);
  float n1 = mfbm(P * 60.0 + uSeed.xyz);
  // abajo: costrita (frico); arriba: gratinado en manchas desparejas que se ampollan
  float clB = cA * (1.0 + 0.5 * ex) + (n1 - 0.5) * 0.3 * min(cA, 1.0);
  float gpatch = mfbm(P * 150.0 + uSeed.zxy * 3.0);
  float blis = smoothstep(0.5, 0.72, gpatch) * (0.6 + 0.4 * mvn(P * 40.0 + 2.0));
  float clT = cB * (0.78 + 0.42 * blis) + melt * 0.12 * blis + (n1 - 0.5) * 0.2 * min(cB + melt, 1.0);
  vec3 colB = mix(raw, RPROVB(clB), smoothstep(0.0, 0.4, clB));
  vec3 colT = mix(raw, RPROVT(clT), smoothstep(0.0, 0.35, clT));
  float clS = mix(clB, clT, wB) * (0.8 + 0.5 * ex) + melt * 0.15;
  vec3 colS = mix(raw, mix(RPROVB(clS), RPROVT(clS), wB), smoothstep(0.0, 0.4, clS));
  vec3 col = colS * sideF + colB * bot + colT * top;
  col = mix(col, mix(RPROVB(cMk), RPROVT(cMk), wB), mk);
  // aceite que larga al derretirse: charquitos dorados y brillantes
  float oil = smoothstep(0.5, 0.58, mfbm(P * 34.0 + 7.0 + uSeed.xyz)) * melt * (top + sideF * 0.6);
  col = mix(col, PROV_OIL * (0.75 + 0.35 * n1), oil * 0.5);
  col = mix(col, mix(OREG * (0.8 + 0.4 * fk), CHAR, smoothstep(0.9, 1.8, clT)), oreg * 0.92);
  col = mix(col, mix(AJI * (0.8 + 0.4 * fk), CHAR, smoothstep(1.0, 1.8, clT)), aji * 0.92);
  mAlb = col;
  h += -eye * 0.0003 * det + (oreg + aji) * 0.00008 + blis * 0.0004 * smoothstep(0.2, 0.9, cB) * top;
  h += 0.0001 * (mvn(P * 600.0) - 0.5) * det * (1.0 - melt) + 0.0002 * (gpatch - 0.5) * melt;
  float charK = smoothstep(1.5, 2.0, max(max(clB * bot, clT * top), clS * sideF));
  float gloss = smoothstep(0.1, 0.6, melt);
  mRough = mix(0.62, 0.34, gloss); mRough = mix(mRough, 0.2, oil); mRough = mix(mRough, 0.8, (oreg + aji) * 0.7); mRough = mix(mRough, 0.85, charK);
  mCoat = (0.15 + 0.6 * gloss + 0.25 * oil) * (1.0 - charK) * (1.0 - (oreg + aji) * 0.6); mCoatR = mix(0.28, 0.14, gloss);
  mSSS = 0.4 * (1.0 - charK) * (1.0 - oreg);
  mSSSCol = vec3(1.0, 0.75, 0.35);
#endif

#ifdef MEAT_PAN
  float pw = vMeat.w, crumbF = step(1.5, pw);
  float n1 = mfbm(P * 45.0 + uSeed.xyz);
  if (crumbF < 0.5) {
    float groove = vMeat.y, ear = vMeat.z, endE = vMeat.x;
    float topness = smoothstep(0.2, 0.9, N0.y), botness = smoothstep(0.55, 0.9, -N0.y);
    float n2 = mfbm(P * 160.0);
    vec3 crust = mix(CRUST_L, CRUST, clamp(topness * 0.8 + (n1 - 0.5) * 0.8, 0.0, 1.0));
    crust = mix(crust, CRUST_D, clamp(ear * 0.85 + smoothstep(0.62, 0.8, n2) * 0.3 * topness + endE * 0.25, 0.0, 1.0));
    crust = mix(crust, CRUST_B * (0.9 + 0.2 * n1), botness);
    crust = mix(crust, GRENA * (0.92 + 0.12 * mvn(P * 500.0)), groove);
    vec3 vk = mvor(P * 330.0 + uSeed.xyz);
    float crk = (1.0 - smoothstep(0.0, 0.05, vk.y - vk.x)) * topness * (1.0 - groove) * det * smoothstep(0.3, 0.7, mvn(P * 60.0 + 4.0));
    crust *= 1.0 - 0.1 * crk;
    float flour = smoothstep(0.62, 0.8, mfbm(P * 70.0 + 3.1)) * (0.08 + 0.6 * max(botness, 1.0 - topness) * (1.0 - topness));
    crust = mix(crust, FLOUR, flour * 0.3 * (1.0 - groove));
    crust *= 0.9 + 0.2 * mfbm(P * 120.0 + 9.0);
    crust = mix(crust, CRUST_D * 0.85, smoothstep(0.55, 0.85, mvn(P * 300.0)) * 0.25 * topness);
    vec2 gd = fract(P.xz / 0.0065) - 0.5;
    float dots = (1.0 - smoothstep(0.14, 0.26, length(gd))) * botness * det;
    crust *= 1.0 - 0.25 * dots;
    // tostado en la parrilla (cara A abajo / B arriba)
    float cl = cF * (0.9 + 0.5 * endE + 0.3 * ear) + (n1 - 0.5) * 0.3 * min(cF, 1.0);
    vec3 toast = mix(crust, CRUST_TOAST, smoothstep(0.25, 1.1, cl) * 0.7);
    toast = mix(toast, ${e("#3a2010")}, smoothstep(1.05, 1.5, cl));
    toast = mix(toast, CHAR, smoothstep(1.5, 2.0, cl));
    vec3 tm = mix(crust, ${e("#3a2010")}, smoothstep(0.3, 1.0, cMk)); tm = mix(tm, CHAR, smoothstep(1.4, 1.9, cMk));
    mAlb = mix(toast, tm, mk);
    h += -crk * 0.00004 + groove * (mvn(P * 700.0) - 0.5) * 0.0003 + flour * 0.00003 + (mvn(P * 240.0) - 0.5) * 0.00012 * det;
    h += 0.00008 * smoothstep(0.65, 0.8, mvn(P * 900.0)) * topness * det - dots * 0.0002;
    mRough = mix(0.72, 0.58, topness * (1.0 - groove)) ; mRough = mix(mRough, 0.9, max(flour * 0.6, groove));
    mCoat = 0.0; mCoatR = 0.5; mSSS = 0.0;
  } else {
    float rim = smoothstep(0.9, 0.975, vMeat.x);
    vec3 va = mvor(P * 380.0 + uSeed.xyz * 3.0);
    vec3 vb = mvor(P * 160.0 + 5.0 + uSeed.xyz);
    float hs = (1.0 - smoothstep(0.14, 0.42, va.x)) * step(0.4, va.z) * det;
    float hb = (1.0 - smoothstep(0.12, 0.4, vb.x)) * step(0.6, vb.z);
    float hole = max(hs, hb);
    float pore = smoothstep(0.6, 0.85, mvn(P * 1400.0)) * det;
    vec3 cr = CRUMB * (0.9 + 0.14 * mvn(P * 500.0));
    cr *= (1.0 - 0.5 * hole) * (1.0 - 0.2 * pore);
    float tl = uToast * (0.85 + 0.35 * vMeat.x) + (n1 - 0.5) * 0.3 * min(uToast, 1.0);
    vec3 colT = mix(cr, RCRUMB(tl) * (1.0 - 0.5 * hole) * (1.0 - 0.2 * pore), smoothstep(0.0, 0.4, tl));
    float gm = grillMark(P.xz, uGrillA) * smoothstep(0.05, 0.4, uToast);
    colT = mix(colT, RCRUMB(uToast * 1.5 + 0.35) * (1.0 - 0.3 * hole), gm);
    colT = mix(colT, mix(CRUST, CRUST_TOAST, smoothstep(0.5, 1.5, uToast)), rim);
    mAlb = colT;
    h += -(hs * 0.0004 + hb * 0.0008) - pore * 0.00008;
    mRough = 0.9; mCoat = 0.0; mCoatR = 0.5; mSSS = 0.05; mSSSCol = vec3(1.0, 0.8, 0.5);
  }
#endif

#ifdef MEAT_CHIMI
  // chimichurri: aceite ámbar brillante con trocitos irregulares (perejil picado, ají molido, ajo) que se junta en los
  // costados del chorizo (donde chorrea hacia el pan). vMeat.z: de un costado al otro (−span..span)
  float vz = abs(vMeat.z);
  float pool = smoothstep(0.32, 0.62, vz);
  float clump = smoothstep(0.3, 0.72, mfbm(P * 85.0 + uSeed.zxy * 3.0));
  float oil = smoothstep(0.4, 0.5, mfbm(P * 60.0 + uSeed.xyz) + 0.22 * clump + 0.22 * pool - 0.35 * smoothstep(0.6, 0.72, vz));
  // trocitos de ~1–2 mm de borde roto, más donde hay más aceite
  vec3 Q = P * vec3(600.0, 720.0, 540.0) + uSeed.xyz * 7.0;
  vec3 v1 = mvor(Q);
  float ir = 0.42 - (v1.y - v1.x) + 0.12 * (mvn(Q * 3.1) - 0.5);    // < 0.42 adentro de la astilla
  float dens = (0.03 + 0.55 * clump * clump) * smoothstep(0.05, 0.5, oil);
  float piece = smoothstep(0.08, 0.16, v1.y - v1.x + 0.06 * (mvn(Q * 3.1) - 0.5)) * step(1.0 - dens, v1.z);
  float kd = fract(v1.z * 37.3);
  float aji = piece * step(0.9, kd);
  float garlic = piece * step(0.85, kd) * (1.0 - step(0.9, kd));
  float herb = piece * (1.0 - step(0.85, kd));
  // perejil muy picado (pintitas)
  vec3 v2 = mvor(P * vec3(900.0, 1100.0, 800.0) + 3.0 + uSeed.yzx);
  float fine = smoothstep(0.1, 0.18, v2.y - v2.x) * step(1.0 - dens * 1.2, v2.z) * det;
  herb = max(herb, fine * (1.0 - aji - garlic));
  float hv = mh1(vec3(floor(Q) + 3.0));
  vec3 herbC = mix(CHIMI_HERB, CHIMI_HERB2, hv) * (0.75 + 0.4 * mvn(Q * 3.0));
  vec3 oilC = mix(CHIMI_OIL * (0.9 + 0.2 * mvn(P * 300.0)), ${e("#7a4612")}, pool * 0.55);
  vec3 col = mix(oilC, herbC, herb);
  col = mix(col, CHIMI_GARLIC * (0.85 + 0.2 * hv), garlic);
  col = mix(col, mix(${e("#7a2210")}, ${e("#a83a18")}, hv), aji);
  mAlb = col;
  float solid = max(herb, max(garlic, aji));
  mAlpha = max(oil * (0.55 + 0.3 * pool), solid * smoothstep(0.02, 0.25, oil));
  h = (solid * 0.00022 + oil * 0.0001 * mvn(P * 400.0)) * det;
  mRough = mix(0.035, 0.45, solid); mCoat = mix(1.0, 0.5, solid); mCoatR = 0.03; mSSS = 0.35 * (1.0 - solid); mSSSCol = vec3(1.0, 0.72, 0.28);
#endif

  // chisporroteo: burbujitas de grasa (brillan) + todo más mojado
#if !defined(MEAT_PAN) && !defined(MEAT_CHIMI)
  if (uSizzle > 0.01 && hiQ > 0.5) {
    float bb = bubbles(P * 360.0 + uSeed.xyz * 9.0, uTime, ring);
    float zone = 0.45 + 0.55 * (1.0 - side);
    bub = bb * uSizzle * zone;
    h += bub * 0.00035 * det;
    // de cerca: el anillito brillante de cada burbuja; de lejos (2–4 m): destellos que titilan (la grasa que salta)
    mEmit += vec3(1.0, 0.86, 0.6) * uSizzle * zone * (ring * det * 0.22 + bb * (1.0 - det) * 0.08);
    vec3 tq = P * 260.0 + uSeed.xyz * 40.0, tc = floor(tq);
    float trad = mix(0.55, 0.22, det);                  // de lejos el destello ocupa la celda entera (si no, no llega al píxel)
    float tw = step(0.98, mh1(tc + floor(uTime * 9.0 + mh1(tc) * 9.0))) * (1.0 - smoothstep(trad * 0.5, trad, length(fract(tq) - 0.5)));
    mEmit += vec3(1.0, 0.85, 0.55) * tw * uSizzle * zone * (1.0 - det * 0.85) * 1.4;
    mRough = mix(mRough, 0.1, bub);
  }
  mRough = mix(mRough, mRough * 0.7, uSizzle * 0.6);
  mCoat = clamp(mCoat + uSizzle * 0.2 * step(0.01, mCoat), 0.0, 1.0);
#endif
  mH = h;

#ifdef MEAT_BITES
  // CRASH EN AMD (2026-10-27, reporte: "comer un chorizo, o ver a otro comer, cuelga el driver"): las derivadas se toman
  // ACÁ, antes del discard y fuera de los if (antes había un fwidth adentro del if de las caras traseras), y todo lo que
  // divide o normaliza está protegido. MEAT_BITES_SAFE (si una vez se cayó el driver con mordidas a la vista, ver meat.js):
  // sin el rayo del corte ni gl_FragDepth (el corte se pinta sobre la cara trasera, igual se ve macizo de cerca).
  float cutPx = length(fwidth(vBite));
  float tooth;
  float bs = biteSDF(vBite, mCutN, tooth);
  if (bs < 0.0) discard;
  if (!gl_FrontFacing) {
    // adentro (se ve por donde se mordió). La cara del corte de verdad: el rayo de la cámara cruza el hueco de la
    // mordida y pega en la pared del cilindro de los dientes (antes de la pared de atrás de la malla). Se usa ese punto
    // para el dibujo, la normal y la profundidad (gl_FragDepth): de frente se ve un corte macizo, no un hueco.
    mCut = 1.0;
    float tHit = -1.0; vec2 cc = vBite.xz + mCutN * 0.035; float crad = 0.035;
    vec3 PC = vBite;
  #ifndef MEAT_BITES_SAFE
    vec3 ro = vCamC, rv = vBite - vCamC;
    float tBack = length(rv);
    vec3 rd = rv / max(tBack, 1e-6);
    float A = dot(rd.xz, rd.xz);
    float iY = 1.0 / max(uBiteY.y, 1e-4);
    // (sin continue ni break, y las 2 vueltas del cilindro escritas a mano: bucles anidados con saltos son lo que más
    // rompe compiladores de drivers)
    float iA = 1.0 / max(A, 1e-8), Bq = 0.0, Cq = 0.0, D = 0.0, yy = 0.0, R = 0.0, t2 = -1.0;
    for (int i = 0; i < 6; i++) {
      vec4 b = uBites[i];
      if (b.z > 0.0 && A >= 1e-8) {
        vec2 oc = ro.xz - b.xy;
        Bq = dot(oc, rd.xz); Cq = dot(oc, oc);
        yy = clamp((vBite.y - uBiteY.x) * iY, -4.0, 4.0);
        R = b.z + 0.0045 * yy * yy;
        D = Bq * Bq - A * (Cq - R * R);
        t2 = D < 0.0 ? -1.0 : (-Bq + sqrt(max(D, 0.0))) * iA;
        if (t2 > -1.0) {
          yy = clamp((ro.y + rd.y * t2 - uBiteY.x) * iY, -4.0, 4.0);
          R = b.z + 0.0045 * yy * yy + 0.0009;
          D = Bq * Bq - A * (Cq - R * R);
          t2 = D < 0.0 ? -1.0 : (-Bq + sqrt(max(D, 0.0))) * iA;
        }
        if (t2 > 0.0 && t2 <= tBack + 0.0006 && t2 > tHit) { tHit = t2; cc = b.xy; crad = R; }
      }
    }
    if (tHit > 0.0 && tBack > 1e-5) {
      PC = ro + rd * tHit; gCutDepth = clamp(tHit / tBack, 0.25, 1.01);
      vec2 dn = cc - PC.xz; float dl = dot(dn, dn);
      mCutN = dl > 1e-12 ? dn * inversesqrt(dl) : mCutN;
    } else tHit = -1.0;
  #endif
  #if defined(MEAT_PAN)
    gCutDepth *= 1.0025;                                  // si el chorizo también está ahí, gana el chorizo
  #else
    if (tHit > 0.0) {                                     // el punto del corte tiene que estar adentro del chorizo
      mat3 bR0 = mat3(uBiteM);
      vec3 mp0 = transpose(bR0) * (PC - uBiteM[3].xyz);
      if (uPan.z < 0.5) {
        float sr0 = 1.0 + 0.045 * uPlump - 0.075 * uShrink;
        float zA0 = abs(uCurve) > 1e-4 ? (1.0 - cos(mp0.x * uCurve)) / uCurve : 0.0;
        float d0 = length(vec2((mp0.y - uDim.w * sr0) / 0.96, mp0.z - zA0)) / (uDim.z * sr0);
        if (d0 > 1.04) discard;
      } else if (mp0.y > uDim.y + 0.0025 || mp0.y < -0.002) discard;
    }
  #endif
    vec2 nTmp;
    biteSDF(PC, nTmp, tooth);
    vec2 cd = PC.xz - cc;
    gCutUV = vec2((dot(cd, cd) > 1e-12 ? atan(cd.y, cd.x) : 0.0) * crad, PC.y);
    vec3 CQ = vec3(gCutUV, uSeed.x);
    float cdet = 1.0 - smoothstep(0.0004, 0.0018, cutPx);
  #if defined(MEAT_PAN)
    vec3 va = mvor(CQ * 330.0 + uSeed.xyz * 3.0);
    float hole = (1.0 - smoothstep(0.16, 0.42, va.x)) * step(0.45, va.z) * cdet;
    vec3 vb2 = mvor(CQ * 150.0 + 5.0);
    float big = (1.0 - smoothstep(0.14, 0.38, vb2.x)) * step(0.62, vb2.z);
    float torn = mix(0.5, mfbm(CQ * 260.0 + 3.0), cdet);
    mAlb = ${e("#d4b882")} * (0.9 + 0.14 * torn) * (1.0 - 0.3 * hole) * (1.0 - 0.32 * big);
    mH = (-(hole * 0.0003 + big * 0.0007) + (torn - 0.5) * 0.0005) * cdet + tooth * 0.0005;
    mRough = 0.92;
  #else
    vec3 vf = mvor(CQ * 420.0 + 3.0);
    float ff = step(0.78, vf.z) * (1.0 - smoothstep(0.3, 0.5, vf.x));
    float tn = mvn(CQ * 900.0);
    mAlb = mix(CHZ_IN * (0.82 + 0.3 * tn), CHZ_IN_FAT, ff) * (0.85 + 0.15 * smoothstep(0.0, 0.25, vf.y - vf.x));
    mAlb = mix(mAlb, ${e("#a83a20")}, smoothstep(0.75, 0.85, mvn(CQ * 600.0 + 2.0)) * 0.35);
    mAlb = mix(mAlb, CHZ_PEP, smoothstep(0.86, 0.9, mvn(CQ * 2000.0)) * 0.7 * cdet);
    // anillo: la tripa de canto y la parte de afuera más cocida (más marrón), el centro más rosado
    if (uPan.z < 0.5) {
      mat3 bR = mat3(uBiteM);
      vec3 mp = transpose(bR) * (PC - uBiteM[3].xyz);
      float sr = 1.0 + 0.045 * uPlump - 0.075 * uShrink;
      float k = uCurve;
      float zAx = abs(k) > 1e-4 ? (1.0 - cos(mp.x * k)) / k : 0.0;
      float dr = length(vec2((mp.y - uDim.w * sr) / 0.96, mp.z - zAx)) / (uDim.z * sr);
      float cookedRim = smoothstep(0.55, 0.92, dr) * smoothstep(0.2, 0.9, max(uCook.x, uCook.y));
      mAlb = mix(mAlb, mAlb * vec3(0.72, 0.6, 0.52), cookedRim * 0.8);
      mAlb = mix(mAlb, RCAS(max(uCook.x, uCook.y)) * 0.7, smoothstep(0.93, 0.99, dr));
    }
    mH = (vf.y - vf.x) * 0.0002 * cdet + tooth * 0.0004;
    mRough = 0.55;
  #endif
    mCoat = 0.0; mEmit = vec3(0.0);
  #if defined(MEAT_PAN)
    mSSS = 0.18; mSSSCol = vec3(1.0, 0.82, 0.55);
  #else
    mSSS = 0.35; mSSSCol = vec3(1.0, 0.55, 0.4);
  #endif
  } else {
    float edge = 1.0 - smoothstep(0.0, 0.0012, bs);
  #if defined(MEAT_PAN)
    mAlb = mix(mAlb, mAlb * 0.75, edge * 0.6);        // la corteza aplastada por los dientes
  #else
    mAlb = mix(mAlb, mAlb * 0.55, edge);
  #endif
  }
#endif
}

`;function f(t,o){t=t.replace("#include <common>",`#include <common>
`+v+x);const m=`
#ifdef MEAT_BITES
  vBite = (uBiteM * vec4(mDefPos, 1.0)).xyz;
  mat3 bR = mat3(uBiteM);
  vMX = normalize((viewMatrix * modelMatrix * vec4(bR[0][0], bR[1][0], bR[2][0], 0.0)).xyz);
  vMY = normalize((viewMatrix * modelMatrix * vec4(bR[0][1], bR[1][1], bR[2][1], 0.0)).xyz);
  vMZ = normalize((viewMatrix * modelMatrix * vec4(bR[0][2], bR[1][2], bR[2][2], 0.0)).xyz);
  // la cámara en el espacio del choripán (constante en la malla: sirve para trazar el rayo del corte)
  vCamC = vBite - bR * (transpose(mat3(modelMatrix)) * ((modelMatrix * vec4(mDefPos, 1.0)).xyz - cameraPosition));
#endif
  vRest = position; vRestN = normal; vMeat = aMeat;`;return o?t.replace("#include <begin_vertex>",`vec3 mDefPos, mDefN; meatDeform(position, normal, mDefPos, mDefN);
  vec3 transformed = mDefPos;${m}`):t.replace("#include <beginnormal_vertex>",`vec3 objectNormal; vec3 mDefPos; meatDeform(position, normal, mDefPos, objectNormal);
#ifdef USE_TANGENT
  vec3 objectTangent = vec3(tangent.xyz);
#endif${m}`).replace("#include <begin_vertex>","vec3 transformed = mDefPos;")}function R(t){return t.replace("#include <common>",`#include <common>
`+v+b+g).replace("#include <lights_physical_pars_fragment>",`#include <lights_physical_pars_fragment>
float gSSS = 0.0; vec3 gSSSCol = vec3(1.0);
void RE_Direct_Meat(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
  RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  float ndl = dot(geometryNormal, directLight.direction);
  float wrap = clamp((ndl + 0.45) / 1.45, 0.0, 1.0) - clamp(ndl, 0.0, 1.0);
  float back = pow(clamp(dot(-geometryViewDir, directLight.direction), 0.0, 1.0), 3.0);
  // grasa y carne cruda dejan pasar la luz: borde que se enciende a contraluz
  reflectedLight.directDiffuse += directLight.color * gSSS * gSSSCol * (wrap * 0.35 * material.diffuseColor * 3.0 + back * 0.12 * (1.0 - clamp(ndl, 0.0, 1.0)));
}
#undef RE_Direct
#define RE_Direct RE_Direct_Meat`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
  meatSurface(); gSSS = mSSS; gSSSCol = mSSSCol;`).replace("#include <color_fragment>",`#include <color_fragment>
  diffuseColor.rgb = mAlb; diffuseColor.a *= mAlpha;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = mRough;`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
#ifdef MEAT_BITES
  if (mCut > 0.5) { normal = normalize(vMX * mCutN.x + vMZ * mCutN.y + vMY * 0.55); }
#endif
  normal = mBumpN(-vViewPosition, normal, mH, mCut > 0.5 ? 1.0 : faceDirection);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  totalEmissiveRadiance += mEmit;`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
#if defined(MEAT_BITES) && !defined(MEAT_BITES_SAFE)
  { vec4 cpz = projectionMatrix * vec4(-vViewPosition * gCutDepth, 1.0); gl_FragDepth = (mCut > 0.5 && cpz.w > 1e-6) ? clamp(cpz.z / cpz.w * 0.5 + 0.5, 0.0, 1.0) : gl_FragCoord.z; }
#endif`).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
  material.clearcoat = mCoat; material.clearcoatRoughness = clamp(mCoatR + geometryRoughness, 0.0525, 1.0);
#endif`)}function p(t){return t.replace("#include <common>",`#include <common>
#ifdef MEAT_BITES
uniform vec4 uBites[6]; uniform vec4 uBiteY; varying vec3 vBite;
float biteS(vec3 p) {
  float best = 1e3;
  for (int i = 0; i < 6; i++) { vec4 b = uBites[i]; if (b.z > 0.0) { float yy = (p.y - uBiteY.x) / max(uBiteY.y, 1e-4); best = min(best, length(p.xz - b.xy) - b.z - 0.001 - 0.0045 * yy * yy); } }
  return best;
}
#endif`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
#ifdef MEAT_BITES
  if (biteS(vBite) < 0.0) discard;
#endif`)}const d={chorizo:"MEAT_CHORIZO",morcilla:"MEAT_MORCILLA",tira:"MEAT_TIRA",provoleta:"MEAT_PROVO",pan:"MEAT_PAN",chimi:"MEAT_CHIMI"},r={safe:!1,drawnAt:-1e9,tried:[!1,!1]};try{localStorage.getItem("cp_bites_try")==="1"&&(localStorage.setItem("cp_bites_safe","1"),localStorage.removeItem("cp_bites_try")),r.safe=localStorage.getItem("cp_bites_safe")==="1"||/[?&]bitesafe\b/.test(location.search)}catch{}function y(t){r.drawnAt=performance.now();const o=t?1:0;if(!(r.tried[o]||r.safe)){r.tried[o]=!0;try{localStorage.setItem("cp_bites_try","1")}catch{}setTimeout(()=>{try{localStorage.removeItem("cp_bites_try")}catch{}},4e3)}}typeof window<"u"&&window.addEventListener("webglcontextlost",()=>{if(performance.now()-r.drawnAt<2e4){try{localStorage.setItem("cp_bites_safe","1")}catch{}console.warn("[asado] contexto perdido con mordidas a la vista: de ahí en más, mordidas simples")}},!0);function S(t,o,{bites:m=!1}={}){const c=t==="chimi",a=new l.MeshPhysicalMaterial({color:16777215,roughness:.5,metalness:0,clearcoat:t==="pan"?0:1,clearcoatRoughness:.2,transparent:c,depthWrite:!c,side:m?l.DoubleSide:l.FrontSide,polygonOffset:c,polygonOffsetFactor:-2,polygonOffsetUnits:-2});return a.defines={[d[t]]:""},m&&(a.defines.MEAT_BITES=""),m&&r.safe&&(a.defines.MEAT_BITES_SAFE=""),a.onBeforeCompile=n=>{Object.assign(n.uniforms,o),n.vertexShader=f(n.vertexShader,!1),n.fragmentShader=R(n.fragmentShader)},a.customProgramCacheKey=()=>"meat3",a}function A(t,o,{bites:m=!1}={}){const c=new l.MeshDistanceMaterial;return c.defines={[d[t]]:""},m&&(c.defines.MEAT_BITES=""),c.onBeforeCompile=a=>{Object.assign(a.uniforms,o),a.vertexShader=f(a.vertexShader,!0),a.fragmentShader=p(a.fragmentShader)},c.customProgramCacheKey=()=>"meatdist3",c}function P(t,o,{bites:m=!1}={}){const c=new l.MeshDepthMaterial({depthPacking:l.RGBADepthPacking});return c.defines={[d[t]]:""},m&&(c.defines.MEAT_BITES=""),c.onBeforeCompile=a=>{Object.assign(a.uniforms,o),a.vertexShader=f(a.vertexShader,!0),a.fragmentShader=p(a.fragmentShader)},c.customProgramCacheKey=()=>"meatdepth3",c}export{r as BITES,y as bitesDrawn,P as makeDepthMaterial,A as makeDistanceMaterial,S as makeMeatMaterial};
