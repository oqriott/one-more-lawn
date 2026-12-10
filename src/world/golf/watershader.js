import{SKY_FUNCS as e}from"../sky.js";const a=`
varying vec4 vFogC;
#ifdef USE_FOG
uniform float fogDensity;
${e}
#endif
`,o=`
  vFogC = vec4(0.0);
#ifdef USE_FOG
  {
    vec3 fw = worldPosition.xyz - cameraPosition;
    float fdist = length(fw);
    vec3 fdir = fw / max(fdist, 1e-4);
    float fd = fogDensity * 0.72;
    float ff = (1.0 - exp(-fd * fd * fdist * fdist)) * (1.0 - 0.55 * smoothstep(0.05, 0.5, fdir.y));
    vFogC = vec4(cpFogColor(fdir), ff);
  }
#endif
`,t=`
uniform vec3 uSunW;   // hacia el sol (mundo; es ART.sunDir, la misma del DirectionalLight)
vec3 wSunDir() { return uSunW; }
vec3 wSunCol() {
#if NUM_DIR_LIGHTS > 0
  return directionalLights[0].color;
#else
  return vec3(0.0);
#endif
}
vec3 wSkyIrr(vec3 n) {
  vec3 irr = ambientLightColor;
#if NUM_HEMI_LIGHTS > 0
  irr += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, 0.5 * n.y + 0.5);   // la hemisférica apunta arriba
#endif
  return irr;
}
// sombra del sol con UNA lectura (para el agua: corrida por la onda, el borde tiembla en vez de escalonarse)
float wShadow1(vec2 jit) {
  float s = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  DirectionalLightShadow ds = directionalLightShadows[0];
  vec3 c = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w;
  c.z += ds.shadowBias;
  c.xy += jit / ds.shadowMapSize;
  if (c.x > 0.0 && c.x < 1.0 && c.y > 0.0 && c.y < 1.0 && c.z < 1.0) s = step(c.z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], c.xy, 0.0)));
#endif
  return s;
}
// sombra del sol: 2×2 lecturas con mezcla bilineal (la PCF suave de three son ~36)
float wShadow() {
  float s = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  DirectionalLightShadow ds = directionalLightShadows[0];
  vec3 c = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w;
  c.z += ds.shadowBias;
  if (c.x > 0.0 && c.x < 1.0 && c.y > 0.0 && c.y < 1.0 && c.z < 1.0) {
    vec2 ts = 1.0 / ds.shadowMapSize, p = c.xy / ts - 0.5, f = fract(p), b = (floor(p) + 0.5) * ts;
    float a0 = step(c.z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], b, 0.0)));
    float a1 = step(c.z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], b + vec2(ts.x, 0.0), 0.0)));
    float a2 = step(c.z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], b + vec2(0.0, ts.y), 0.0)));
    float a3 = step(c.z, unpackRGBAToDepth(textureLod(directionalShadowMap[0], b + ts, 0.0)));
    s = mix(mix(a0, a1, f.x), mix(a2, a3, f.x), f.y);
  }
#endif
  return s;
}
`,l=`
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
${a}
attribute vec4 aInfo;   // suelo (m), nivel del agua (m), distancia con signo al borde del cuerpo de agua (m), cuerpo (0 L1, 1 L2, 2-3 arroyo)
attribute vec2 aFlow;   // velocidad de la corriente (m/s, mundo xz)
varying vec4 vInfo;
varying vec2 vFlowV;
varying vec3 vWw;
varying vec3 vNormalW;
varying vec4 vMk;   // máscaras (lenteja, espuma, viento, algas): la textura tiene la misma grilla de 0,25 m que los vértices
varying vec2 vGN;   // ráfaga (las olas grandes del pasto) y ruido grande (14 m): varían lento, alcanza por vértice
uniform float uWT;
uniform sampler2D uMask, uDeb, uGNoise;
uniform vec4 uMaskRect;
uniform vec4 uGWind;
void main() {
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vMk = textureLod(uMask, (worldPosition.xz - uMaskRect.xy) * uMaskRect.zw, 0.0);
  vec2 gq = worldPosition.xz - uGWind.xy * (uWT * uGWind.w);
  vGN = vec2(clamp((textureLod(uGNoise, gq * 0.021, 0.0).b - 0.38) * 2.1, 0.0, 1.0), textureLod(uDeb, worldPosition.xz * 0.071 + 0.37, 3.0).a);
  vec3 transformedNormal = normalMatrix * normal;
  vWw = worldPosition.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vInfo = aInfo; vFlowV = aFlow;
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  #include <shadowmap_vertex>
  #include <fog_vertex>
  ${o}
}
`,d=`
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform float uWT;
uniform sampler2D uRip, uMud, uMudN, uDeb, uMask, uSky, uGNoise, uEnvEq;
uniform vec4 uMaskRect;     // minX, minZ, 1/ancho, 1/largo
uniform vec4 uSkyC[4];      // por cuerpo: centro x, z, nivel de referencia, v de la fila en uSky
uniform vec4 uGWind;        // viento del pasto: dir x, dir z, fuerza, velocidad de las ráfagas
uniform vec3 uAmbEnv;       // luz difusa promedio del cielo (lo que el PMREM le suma a lo difuso)
varying vec4 vInfo;
varying vec2 vFlowV;
varying vec3 vWw;
varying vec3 vNormalW;
varying vec4 vMk;
varying vec2 vGN;
varying vec4 vFogC;
${t}

vec2 wRipL(vec2 p, vec2 gx, vec2 gy, vec2 drift) {
  // capa fina (~0,55 m) que deriva con el viento + capa media girada 70° (~1,6 m)
  vec2 a = textureGrad(uRip, p * 1.8 + drift * 0.11, gx * 1.8, gy * 1.8).xy * 2.0 - 1.0;
  const mat2 RB = mat2(0.342, 0.940, -0.940, 0.342);
  vec2 b = textureGrad(uRip, RB * p * 0.62 - drift * 0.035, RB * gx * 0.62, RB * gy * 0.62).xy * 2.0 - 1.0;
  b = vec2(0.342 * b.x - 0.940 * b.y, 0.940 * b.x + 0.342 * b.y);
  return a * 0.55 + b * 0.75;
}
// cielo reflejado (equirectangular de la mitad de arriba, con nubes; lod = qué tan borroso)
// (v = seno de la elevación: sin asin; u = rumbo, que se calcula una vez y lo comparte con el horizonte)
vec3 wSkyEnv(vec3 R, float u, float lod) {
  return textureLod(uEnvEq, vec2(u, clamp(R.y, 0.0, 1.0)), lod).rgb;
}
float wAz(vec3 R) { return atan(R.z, R.x) * 0.15915494 + 0.5; }
// horizonte reflejado: barranca (pasto) y copas de los árboles (con cielo por debajo de las copas), con paralaje
vec3 wSkyline(vec3 Rw, float u, vec3 rad, float soft0, float dist) {
  int b = int(vInfo.w + 0.5);
  vec4 C = b == 0 ? uSkyC[0] : b == 1 ? uSkyC[1] : b == 2 ? uSkyC[2] : uSkyC[3];
  float hor = length(Rw.xz);
  if (Rw.y > hor * 0.9) return rad;   // mirando alto (más de ~42°): ahí no hay árboles que reflejar
  vec2 dir = Rw.xz / max(hor, 1e-4);
  vec4 s = textureLod(uSky, vec2(u, C.w * 0.5), 0.0);          // alto/dist de la barranca, alto/dist de la copa
  vec2 s2 = textureLod(uSky, vec2(u, C.w * 0.5 + 0.5), 0.0).xy; // alto de abajo de la copa, tronco (0..1)
  float along = dot(vWw.xz - C.xy, dir);
  float rayT = Rw.y / max(hor, 1e-4);
  float hy = vWw.y - C.z;
  float dB = max(s.y - along, 0.6), dT = max(s.w - along, 1.5);
  float tb = (s.x - hy) / dB, tt = (s.z - hy) / dT, tl = (s2.x - hy) / dT;
  // copas desparejas (hojas sueltas, ramas) y troncos entre la barranca y las copas
  float w6 = u * 6.2831853;
  tt *= 1.0 + 0.03 * sin(w6 * 97.0) + 0.022 * sin(w6 * 233.0 + 1.3) + 0.014 * sin(w6 * 517.0 + 0.7);
  float trunk = s2.y;   // tronco en este rumbo (precalculado por árbol)
  float soft = soft0 + dist * 0.0004;
  float occB = smoothstep(-soft, soft, tb - rayT) * step(0.05, s.y);
  float occT = smoothstep(-soft, soft, tt - rayT) * step(0.05, s.w);
  occT *= max(smoothstep(-soft, soft, rayT - tl), trunk);   // abajo de las copas: cielo entre los troncos
  float lit = clamp(0.5 + 0.6 * dot(-dir, normalize(vec2(-0.62, 0.66))), 0.0, 1.0);
  vec3 tree = mix(vec3(0.012, 0.018, 0.009), vec3(0.075, 0.09, 0.032), lit) * (0.75 + 0.5 * smoothstep(0.0, 0.2, tt - rayT));
  vec3 bank = mix(vec3(0.025, 0.032, 0.012), vec3(0.10, 0.10, 0.04), lit);
#ifdef USE_FOG
  vec3 fc = rad * 0.9;   // la bruma del horizonte ≈ el cielo reflejado justo arriba (cpFogColor acá era carísimo)
  float fd = fogDensity * 0.72;
  float pt = s.w + dist, pb = s.y + dist;
  tree = mix(tree, fc, 1.0 - exp(-fd * fd * pt * pt));
  bank = mix(bank, fc, 1.0 - exp(-fd * fd * pb * pb));
#endif
  rad = mix(rad, tree, occT);
  return mix(rad, bank, occB);
}
float wGGX(vec3 N, vec3 V, vec3 L, float r) {
  vec3 H = normalize(L + V);
  float a = r * r, a2 = a * a, nh = max(dot(N, H), 0.0), nl = max(dot(N, L), 0.0), nv = max(dot(N, V), 1e-3);
  float d = nh * nh * (a2 - 1.0) + 1.0;
  float k = a * 0.5;
  return a2 / (PI * d * d) * nl / (4.0 * (nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
}

void main() {
  vec2 xz = vWw.xz;
  float depth = vInfo.y - vInfo.x;
  vec3 toC = cameraPosition - vWw;
  float dist = length(toC);
  vec3 V = toC / max(dist, 1e-4);
  float ew = max(fwidth(depth) * 0.7, 0.0015);
  float wW = smoothstep(-ew, ew, depth);
  vec2 gdx = dFdx(xz), gdy = dFdy(xz);
  vec4 mk = vMk;      // r lenteja · g espuma/hojas · b viento (fetch) · a algas
  float nA = vGN.y;   // ruido grande
  float px = length(fwidth(xz)); // metros por píxel (para que el brillo de las ondas no centellee)
  vec3 L = wSunDir(), Lc = wSunCol();
  float sh = 1.0;
  vec3 amb = uAmbEnv;
  vec4 outW = vec4(0.0), outM = vec4(0.0);

  // ───────── agua ───────── (adentro sólo textureGrad/Lod con derivadas calculadas afuera: el if es válido en D3D)
  if (wW > 0.0) {
    float gust = vGN.x;
    float flowOn = step(1e-6, dot(vFlowV, vFlowV));
    float ph0 = fract(uWT * 0.2), ph1 = fract(uWT * 0.2 + 0.5);
    float w0 = 1.0 - abs(2.0 * ph0 - 1.0);
    vec2 f0 = vFlowV * (ph0 * 5.0), f1 = vFlowV * (ph1 * 5.0);
    vec2 drift = uGWind.xy * uWT;
    vec2 pd = xz * 0.4 - drift * 0.004;
#ifdef W_NO_DEB
    vec4 deb = vec4(0.0, 0.0, 0.0, 0.5);
#else
    vec4 deb = textureGrad(uDeb, pd - f0 * 0.4, gdx * 0.4, gdy * 0.4);
#endif
#ifdef W_NO_RIP
    vec2 sl = vec2(0.0);
#else
    vec2 sl = wRipL(xz - f0, gdx, gdy, drift);
#endif
    if (flowOn > 0.5) {
      deb = mix(textureGrad(uDeb, pd - f1 * 0.4, gdx * 0.4, gdy * 0.4), deb, w0);
      sl = mix(wRipL(xz - f1, gdx, gdy, drift), sl, w0) * 1.15;
    }
    vec2 big = textureGrad(uRip, xz * 0.13 + drift * 0.012, gdx * 0.13, gdy * 0.13).xy * 2.0 - 1.0;
    float amp = mix(0.05, 0.17, mk.b) * (0.3 + 1.35 * gust);
    amp = mix(amp, 0.16 + 0.06 * gust, flowOn);                        // el arroyo corre (y casi no le llega el viento)
    float dw = clamp(mk.r * 1.6 - 0.3 + (nA - 0.5) * 0.7, 0.0, 1.0);
    float duck = smoothstep(0.38, 0.62, dw + (deb.g - 0.5) * 0.9) * (1.0 - flowOn * 0.8);
    float foam = smoothstep(0.2, 0.55, deb.r) * clamp(mk.g * 1.3 + flowOn * 0.25, 0.0, 1.0);
    float leaf = smoothstep(0.25, 0.55, deb.b) * clamp(mk.g * 2.2 + 0.10, 0.0, 1.0);
    float cover = max(max(duck, foam * 0.9), leaf);
    amp *= (1.0 - 0.85 * max(dw, cover)) * (1.0 - 0.55 * smoothstep(12.0, 70.0, dist));
    vec2 slope = sl * amp + big * (0.05 + 0.04 * gust) * (1.0 - flowOn * 0.5);
    vec3 N = normalize(vec3(slope.x, 1.0, slope.y));
    // aspereza: lo que flota es mate; donde la normal cambia mucho entre píxeles, más áspero (el brillo no centellea)
    float r0 = mix(0.07, 0.12, smoothstep(15.0, 90.0, dist));
    float va = amp * px * 5.0;
    float rough = mix(sqrt(r0 * r0 + min(va * va, 0.08)), 0.6, cover);
    float nv = clamp(dot(N, V), 0.0, 1.0);
    float F = 0.02 + 0.98 * pow(1.0 - nv, 5.0);
    float Fe = 0.02 + (max(1.0 - rough, 0.02) - 0.02) * pow(1.0 - nv, 5.0);
    float kAbs = mix(10.0, 6.5, flowOn) * (1.0 + 0.6 * mk.a);
    float Tb = exp(-max(depth, 0.0) * kAbs);
    // el fondo: pegado a la orilla es nuestro barro (sin costura con la calcomanía); más adentro, mitad barro nuestro y mitad lo que
    // haya abajo (el suelo, las pelotas, las piedras) oscurecido por el agua
#ifdef WATER_OPAQUE
    float own = 1.0;
#else
    // (en el arroyo, donde no hay parte opaca, se sigue viendo el lecho a medias: piedras)
    float own = max(1.0 - smoothstep(0.0, 0.06, depth), vInfo.w < 1.5 ? smoothstep(0.01, 0.05, depth) : 0.45);
#endif
    vec3 waterAlb = mix(vec3(0.020, 0.026, 0.012), vec3(0.016, 0.030, 0.010), mk.a) * (1.0 + 0.25 * flowOn);
    waterAlb = mix(waterAlb, vec3(0.05, 0.045, 0.02), mk.g * deb.a * 0.5);   // película de polen en lo quieto
    vec3 duckC = mix(vec3(0.035, 0.065, 0.012), vec3(0.07, 0.095, 0.018), deb.g) * (0.8 + 0.35 * nA);
    vec3 foamC = mix(vec3(0.30, 0.28, 0.20), vec3(0.42, 0.40, 0.33), deb.r);
    vec3 leafC = mix(vec3(0.05, 0.032, 0.014), vec3(0.13, 0.085, 0.03), fract(deb.b * 7.31));
    vec3 floatAlb = mix(mix(duckC, foamC, foam * (1.0 - duck * 0.6)), leafC, leaf);
    // el fondo que se ve en lo playito: el barro (con refracción: se mueve con las ondas), mojado y con algas
    vec3 wetMud = vec3(0.028, 0.022, 0.016);
    if (Tb > 0.03) {
      vec2 pb = xz * 0.5 + slope * min(depth, 0.3) * 0.8;
      wetMud = textureGrad(uMud, pb, gdx * 0.5, gdy * 0.5).rgb * 0.5;
      wetMud = mix(wetMud, vec3(0.022, 0.03, 0.01), 0.35 + 0.3 * mk.a);
    }
    // luz
#ifndef W_NO_SHADOW
    // donde brilla el sol, sombra suave (con una lectura el borde de la sombra de un junco se escalona sobre el brillo)
    if (dot(reflect(-V, N), L) > 0.97) sh = wShadow(); else sh = wShadow1(slope * 6.0 + (vec2(fract(gl_FragCoord.x * 0.5), fract(gl_FragCoord.y * 0.5)) - 0.25) * 0.9);
#endif
    float nl = max(dot(N, L), 0.0);
    vec3 Ld = (Lc * nl * sh + wSkyIrr(N)) * RECIPROCAL_PI + amb;
    vec3 R = reflect(-V, N);
    float az = wAz(R);
    vec3 rad = wSkyEnv(R, az, rough * 7.0);
    // la orilla y los árboles con la mitad de la inclinación de las ondas (si no, el reflejo se rompe en manchones)
#ifndef W_NO_SKYLINE
    rad = wSkyline(reflect(-V, normalize(vec3(slope.x * 0.45, 1.0, slope.y * 0.45))), az, rad, 0.01 + rough * 0.2, dist);
#endif
    vec3 spec = rad * Fe * (1.0 - cover * 0.8) + min(Lc * sh * wGGX(N, V, L, max(rough, 0.1)) * F, vec3(9.0)) * (1.0 - cover * 0.9);   // tope: un píxel de 10 000 hace un cuadrado en el bloom
    float vis = (1.0 - F) * Tb * (1.0 - cover);
    vec3 s = spec + Ld * (waterAlb * (1.0 - F) * (1.0 - Tb) * (1.0 - cover) + floatAlb * cover + wetMud * vis * own);
    float a = 1.0 - vis * (1.0 - own) * 0.3;
    outW = vec4(s, a);
  }

  // ───────── barro (arriba del agua) ─────────
  if (wW < 1.0) {
    sh = wShadow();
    float hA = -depth;
    float sel = smoothstep(0.35, 0.65, nA);
    vec2 pm = xz * 0.5;
    const mat2 RM = mat2(0.6, 0.8, -0.8, 0.6);
    vec2 pm2 = RM * pm * 0.77 + 0.31, gx2 = RM * gdx * 0.385, gy2 = RM * gdy * 0.385;
    // dos lecturas giradas (sin repetición a la vista) sólo en la franja donde se mezclan
    vec4 mt = vec4(0.0); vec3 mn = vec3(0.0);
    if (sel < 0.98) { mt = textureGrad(uMud, pm, gdx * 0.5, gdy * 0.5) * (1.0 - sel); mn = textureGrad(uMudN, pm, gdx * 0.5, gdy * 0.5).xyz * (1.0 - sel); }
    if (sel > 0.02) { mt += textureGrad(uMud, pm2, gx2, gy2) * sel; mn += textureGrad(uMudN, pm2, gx2, gy2).xyz * sel; }
    mn = mn * 2.0 - 1.0;
    float dryN = (nA - 0.5) * 0.12;
    float soak = 1.0 - smoothstep(0.0, 0.07, hA);
    float damp = 1.0 - smoothstep(0.06, 0.42, hA + dryN);
    vec3 alb = mt.rgb * 0.7;
    float dry = (1.0 - damp) * (0.6 + 0.4 * mt.a);
    alb *= mix(0.62, 1.12, dry) * mix(1.0, 0.8, soak);
    float band = smoothstep(0.004, 0.025, hA) * (1.0 - smoothstep(0.08, 0.15, hA));
    // verdín (2026-10-10, revisión: "línea oscura en la orilla"): era casi negro al 45–85 % → de lejos, una raya negra siguiendo el
    // agua. Ahora más claro y cortado por manchones
    alb = mix(alb, vec3(0.055, 0.068, 0.026), band * (0.2 + 0.35 * nA) * smoothstep(0.25, 0.65, mt.a + (nA - 0.5) * 0.6));
    float ring = smoothstep(0.15, 0.19, hA) * (1.0 - smoothstep(0.25, 0.31, hA + (mt.a - 0.5) * 0.04));
    alb = mix(alb, vec3(0.115, 0.118, 0.085), ring * smoothstep(0.3, 0.7, mt.a + nA * 0.4) * 0.55);   // marca seca del nivel viejo
    float shd = vInfo.z + (nA - 0.5) * 0.5 + (mt.a - 0.5) * 0.15;
    // tapa toda la tierra pelada del suelo (llega hasta ~0,75 m del borde) y se pierde abajo del pajonal; nada en el borde de la malla
    float mA = (1.0 - smoothstep(1.0, 1.3, shd)) * (1.0 - smoothstep(1.2, 1.46, vInfo.z));
    vec3 N = normalize(normalize(vNormalW) + vec3(mn.x, 0.0, mn.y) * mix(0.25, 0.75, 1.0 - soak));
    float rough = mix(mix(0.42, 0.92, dry), 0.30, soak);
    float nl = max(dot(N, L), 0.0), nv = clamp(dot(N, V), 0.0, 1.0);
    vec3 Ld = (Lc * nl * sh + wSkyIrr(N)) * RECIPROCAL_PI + amb;
    float gr = 1.0 - rough;
    float Fe = 0.03 + gr * gr * gr * pow(1.0 - nv, 5.0);   // barro áspero: casi no espeja el cielo (rasante parecía cordón de hormigón)
    vec3 Rm = reflect(-V, N);
    vec3 spec = wSkyEnv(Rm, wAz(Rm), 4.0 + rough * 3.0) * Fe * 0.45;
    outM = vec4((alb * Ld + spec) * mA, mA);
  }

  vec4 o = mix(outM, outW, wW);
  float a = max(o.a, 1e-3);
#ifdef WATER_OPAQUE
  gl_FragColor = vec4(o.rgb / a, 1.0);   // agua y barro de adentro: opaco (sin mezclar; el suelo de abajo ni se dibuja)
#else
  gl_FragColor = vec4(o.rgb / a, a);
#endif
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vFogC.rgb, vFogC.a);   // niebla por vértice (la de three calcula el color del cielo por píxel)
}
`;export{o as FOG_VS_BODY,a as FOG_VS_HEAD,t as LIGHT_GLSL,d as WATER_FS,l as WATER_VS};
