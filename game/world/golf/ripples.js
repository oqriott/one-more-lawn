import*as c from"three";import{clamp as Ae}from"../../util/math.js";import{LIGHT_GLSL as ea,FOG_VS_HEAD as Qe,FOG_VS_BODY as He}from"./watershader.js";import{lobesDist as aa}from"./water.js";const D=64,V=256,Z=128,Ce=64,K=.1,ze=.3,xe=9.8,ne=0,$e=1,De=2,_e=3,Je=4,ta={touch:ne,drag:$e,drop:De,skip:_e,plop:Je},oa=`
uniform sampler2D uEnvEq, uSky;
uniform vec4 uSkyC[4];
float rAz(vec3 R) { return atan(R.z, R.x) * 0.15915494 + 0.5; }
vec3 rSkyline(vec3 Rw, float u, vec3 rad, vec3 wp, int b, float dist) {
  vec4 C = b == 0 ? uSkyC[0] : b == 1 ? uSkyC[1] : b == 2 ? uSkyC[2] : uSkyC[3];
  float hor = length(Rw.xz);
  if (Rw.y > hor * 0.9) return rad;
  vec2 dir = Rw.xz / max(hor, 1e-4);
  vec4 s = textureLod(uSky, vec2(u, C.w * 0.5), 0.0);
  vec2 s2 = textureLod(uSky, vec2(u, C.w * 0.5 + 0.5), 0.0).xy;
  float along = dot(wp.xz - C.xy, dir);
  float rayT = Rw.y / max(hor, 1e-4);
  float hy = wp.y - C.z;
  float dB = max(s.y - along, 0.6), dT = max(s.w - along, 1.5);
  float tb = (s.x - hy) / dB, tt = (s.z - hy) / dT, tl = (s2.x - hy) / dT;
  float soft = 0.02 + dist * 0.0004;
  float occB = smoothstep(-soft, soft, tb - rayT) * step(0.05, s.y);
  float occT = smoothstep(-soft, soft, tt - rayT) * step(0.05, s.w);
  occT *= max(smoothstep(-soft, soft, rayT - tl), s2.y);
  float lit = clamp(0.5 + 0.6 * dot(-dir, normalize(vec2(-0.62, 0.66))), 0.0, 1.0);
  vec3 tree = mix(vec3(0.012, 0.018, 0.009), vec3(0.075, 0.09, 0.032), lit);
  vec3 bank = mix(vec3(0.025, 0.032, 0.012), vec3(0.10, 0.10, 0.04), lit);
  rad = mix(rad, tree, occT);
  return mix(rad, bank, occB);
}
// lo que refleja el agua con la normal N (cielo/orilla con fresnel + brillo del sol)
vec3 rRefl(vec3 N, vec3 V, vec3 wp, int b, float dist, vec3 L, vec3 Lc, float sh) {
  vec3 R = reflect(-V, N);
  R.y = max(R.y, 0.0);
  float u = rAz(R);
  vec3 rad = textureLod(uEnvEq, vec2(u, R.y), 1.2).rgb;
  rad = rSkyline(R, u, rad, wp, b, dist);
  float nv = clamp(dot(N, V), 0.0, 1.0);
  float F = 0.02 + 0.98 * pow(1.0 - nv, 5.0);
  vec3 H = normalize(L + V);
  float a2 = 0.0081, nh = max(dot(N, H), 0.0), d = nh * nh * (a2 - 1.0) + 1.0;
  float ggx = a2 / (PI * d * d) * max(dot(N, L), 0.0) / (4.0 * max(dot(N, L), 0.05) * max(nv, 0.05) + 1e-3);
  return rad * F + min(Lc * sh * ggx * F, vec3(6.0));
}
`,na=`
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
${Qe}
attribute vec4 aA;   // x, z, nacimiento (s), pendiente inicial (o, en el agua revuelta, opacidad)
attribute vec4 aB;   // dirección x, z (ovalado), estiramiento, semilla
attribute vec4 aC;   // velocidad del frente (m/s), vida (s), ancho inicial del paquete (m), crestas
attribute vec4 aD;   // radio inicial (m), tipo (0 anillo, 1 agua revuelta), nivel del agua, laguna
uniform float uT;
uniform vec4 uGWind;
uniform sampler2D uMask;
uniform vec4 uMaskRect;
varying vec3 vWw;
varying vec2 vRad;
varying vec4 vP;     // pendiente (o opacidad), crestas, ancho del paquete (m), edad
varying vec4 vQ;     // u (0 adentro → 1 el frente), tipo, laguna, semilla
varying float vDuck;
void main() {
  float age = uT - aA.z, life = aC.y;
  if (age < 0.0 || age > life) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vWw = vec3(0.0); vRad = vec2(0.0); vP = vec4(0.0); vQ = vec4(0.0); vDuck = 0.0; vFogC = vec4(0.0); return; }
  float k = age / life;
  float isPatch = aD.y;
  float r0 = aD.x;
  // el frente frena; el paquete de crestas se ensancha (dispersión)
  float Rout = r0 + aC.x * age * (1.0 - 0.35 * k);
  float W = min(aC.z + 0.42 * (Rout - r0), Rout);
  float s = position.y;
  float r = isPatch > 0.5 ? Rout * s : mix(Rout - W, Rout, s);
  vec2 c = vec2(position.x, position.z);   // (cos, sen) del ángulo
  float th = atan(c.y, c.x), sd = aB.w * 6.2831;
  float wob = 1.0 + (0.015 + 0.03 * k) * (0.6 * sin(3.0 * th + sd) + 0.3 * sin(5.0 * th + sd * 2.7) + 0.2 * sin(9.0 * th + sd * 5.3));
  vec2 dir = aB.xy, per = vec2(-dir.y, dir.x);
  float e = aB.z;
  float a = dot(c, dir), b = dot(c, per);
  vec2 off = dir * (a * (1.0 + e) * r * wob + e * Rout * 0.3) + per * (b * r * wob);
  vec2 drift = uGWind.xy * (uGWind.z * 0.012 * age);   // el viento arrastra un poquito la superficie
  vec3 wp = vec3(aA.x + off.x + drift.x, aD.z + 0.004, aA.y + off.y + drift.y);
  vRad = normalize(dir * (a / (1.0 + e)) + per * b);
  vWw = wp;
  // pendiente: baja con la vida y con el radio (la energía se reparte en un anillo más largo)
  float amp = aA.w * pow(1.0 - k, 1.7) * smoothstep(0.0, 0.05, age) * inversesqrt(1.0 + Rout * 1.5);
  if (isPatch > 0.5) amp = aA.w * pow(1.0 - k, 2.0) * smoothstep(0.0, 0.04, age);
  vP = vec4(amp, aC.w, max(W, 0.01), age);
  vQ = vec4(s, isPatch, aD.w, aB.w);
  vec4 mk = textureLod(uMask, (wp.xz - uMaskRect.xy) * uMaskRect.zw, 0.0);
  vDuck = clamp(mk.r * 1.6 - 0.3, 0.0, 1.0);
  vec4 worldPosition = vec4(wp, 1.0);
  vec3 transformedNormal = normalMatrix * vec3(0.0, 1.0, 0.0);
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  #include <shadowmap_vertex>
  #include <fog_vertex>
  ${He}
}`,ra=`
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform sampler2D uDepth, uRip;
uniform vec4 uDepthRect;   // minX, minZ, 1/ancho, 1/largo
uniform vec3 uAmbEnv;
uniform float uDbg;
uniform vec4 uTune;   // ganancia del aclarar, de la cara que mira a la cámara, del oscurecer, tope del oscurecer
varying vec3 vWw;
varying vec2 vRad;
varying vec4 vP;
varying vec4 vQ;
varying float vDuck;
varying vec4 vFogC;
${ea}
${oa}
void main() {
  float u = vQ.x;
  // lo playito: el anillo se apaga antes de subirse al barro (profundidad de 0..30 cm en la textura)
  float dep = texture2D(uDepth, (vWw.xz - uDepthRect.xy) * uDepthRect.zw).r * ${ze.toFixed(2)};
  float wet = smoothstep(0.008, 0.05, dep);
  float fogK = 1.0 - vFogC.a;
  vec3 toC = cameraPosition - vWw;
  float dist = length(toC);
  vec3 V = toC / max(dist, 1e-4);
  vec3 L = wSunDir(), Lc = wSunCol();
  if (vQ.y > 0.5) {
    // agua revuelta en el medio de la caída: espumita aireada, rota, que se apaga enseguida
    vec2 rp = texture2D(uRip, vWw.xz * 1.7 + vQ.w * 3.1).xy;
    float n = rp.x * 0.6 + rp.y * 0.4;
    float foam = smoothstep(0.42, 0.75, n + (1.0 - u) * 0.35 - (1.0 - vP.x) * 0.25) * (1.0 - smoothstep(0.7, 1.0, u));
    float sh = wShadow1(vec2(0.0));
    vec3 Ld = (Lc * max(L.y, 0.0) * sh + wSkyIrr(vec3(0.0, 1.0, 0.0))) * RECIPROCAL_PI + uAmbEnv;
    vec3 col = vec3(0.26, 0.27, 0.22) * Ld;
    float al = foam * vP.x * wet * fogK * (1.0 - 0.6 * vDuck);
    gl_FragColor = vec4(col * al, 1.0 - al);
    return;
  }
  // paquete de crestas: la de adelante más fuerte; las crestas corren hacia afuera adentro del paquete
  float env = smoothstep(0.0, 0.35, u) * (1.0 - smoothstep(0.82, 1.0, u)) * (0.4 + 0.6 * u);
  // crestas de al menos ~3 píxeles: de lejos (o un anillito chico) quedan menos crestas, más anchas, en vez de centellear o
  // desaparecer; si ni una entra, se apaga
  float px = length(fwidth(vWw.xz));
  float nMax = vP.z / (3.0 * max(px, 1e-5));
  float n = min(vP.y, max(nMax, 0.75));
  float ph = 6.2831853 * n * u - vP.w * 5.0;
  float slope = vP.x * cos(ph) * env * smoothstep(0.3, 0.75, nMax);
  slope *= wet * (1.0 - 0.75 * vDuck);
  if (uDbg > 0.5) { gl_FragColor = vec4(vec3(max(slope, 0.0), max(-slope, 0.0), 0.2) * 4.0, 0.0); return; }
  if (abs(slope) < 0.002) discard;
  vec3 Nt = normalize(vec3(-slope * vRad.x, 1.0, -slope * vRad.y));
  vec3 Nf = vec3(0.0, 1.0, 0.0);
  int b = int(vQ.z + 0.5);
  float sh = wShadow1(vec2(0.0));
  vec3 cf = rRefl(Nf, V, vWw, b, dist, L, Lc, sh);
  vec3 ct = rRefl(Nt, V, vWw, b, dist, L, Lc, sh);
  // (de arriba el fresnel es chico y la diferencia casi no se ve: se la ayuda; la cara que mira a la cámara refleja más arriba
  // —más cielo—, la de atrás más abajo —la orilla—)
  vec2 vh = normalize(V.xz + vec2(1e-4, 0.0));
  float face = slope * dot(vRad, vh);
  vec3 skyM = textureLod(uEnvEq, vec2(0.5, 0.5), 6.0).rgb;
  vec3 d = ct - cf;
  float lum = dot(d, vec3(0.3, 0.59, 0.11)), base = dot(cf, vec3(0.3, 0.59, 0.11)) + 0.012;
  // dst·a + rgb: aclara donde la onda refleja más (el cielo, el sol) y oscurece, proporcional y con tope, donde refleja menos
  // (mirando para abajo el fresnel es casi nada: ahí la cara que mira a la cámara ayuda más)
  vec3 add = (max(d, vec3(0.0)) * uTune.x + skyM * max(face, 0.0) * uTune.y * (0.4 + 1.6 * V.y)) * fogK;
  float dark = clamp(-min(lum, 0.0) * uTune.z / base, 0.0, uTune.w) * fogK;
  gl_FragColor = vec4(add, 1.0 - dark);
}`,ia=`
#include <common>
#include <fog_pars_vertex>
${Qe}
attribute vec4 aP;   // x, y, z de salida, nacimiento
attribute vec4 aV;   // velocidad (m/s), radio (m)
attribute vec4 aK;   // tipo (0 gota, 1 burbuja), vida, nivel del agua, semilla
uniform float uT, uPx;
uniform vec4 uGWind;
varying vec2 vQ;
varying vec3 vS, vA, vV;
varying vec4 vI;     // alfa, tipo, -, -
void main() {
  float age = uT - aP.w, life = aK.y;
  vec3 p; vec3 vel = vec3(0.0); float size = aV.w, fade = 1.0;
  bool dead = age < 0.0 || age > life;
  if (aK.x < 0.5) {
    p = aP.xyz + aV.xyz * age + vec3(0.0, -0.5 * ${xe.toFixed(1)} * age * age, 0.0);
    vel = aV.xyz + vec3(0.0, -${xe.toFixed(1)} * age, 0.0);
    if (p.y < aK.z - size) dead = true;
    size *= 1.0 - 0.35 * smoothstep(0.0, life, age);
  } else {
    // burbuja: aparece, deriva con el viento y hacia afuera, se hincha un poquito y revienta
    vec2 out2 = normalize(aV.xz + vec2(1e-4, 0.0)) * length(aV.xz);
    p = vec3(aP.x, aK.z + size * 0.15, aP.z) + vec3(out2.x, 0.0, out2.y) * (1.0 - exp(-age * 2.0)) * 0.5 + vec3(uGWind.x, 0.0, uGWind.y) * (uGWind.z * 0.01 * age);
    size *= smoothstep(0.0, 0.12, age) * (1.0 + 0.2 * smoothstep(life - 0.25, life, age));
  }
  if (dead) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vQ = vec2(0.0); vS = vA = vV = vec3(0.0); vI = vec4(0.0); vFogC = vec4(0.0); return; }
  vec3 toC = cameraPosition - p;
  float dist = length(toC);
  vec3 V = toC / max(dist, 1e-4);
  vec3 ax = length(vel) > 0.05 ? normalize(vel) : vec3(0.0, 1.0, 0.0);
  vec3 S = cross(ax, V);
  if (dot(S, S) < 1e-6) S = cross(vec3(1.0, 0.0, 0.0), V);
  S = normalize(S);
  vec3 A = cross(V, S);
  // nunca menos de ~1,2 píxeles (más chica: se agranda y se hace transparente)
  float minS = dist * uPx * 0.9;
  float sz = max(size, minS);
  float alpha = pow(size / sz, 1.5);
  float streak = length(vel - V * dot(vel, V)) * 0.008;   // estela del movimiento (lo que se mueve en ~8 ms)
  vec2 q = position.xy * 2.0;
  vec3 wp = p + S * (q.x * sz) + A * (q.y * (sz + streak));
  vQ = q; vS = S; vA = A; vV = V;
  vI = vec4(alpha, aK.x, 0.0, 0.0);
  vec4 worldPosition = vec4(wp, 1.0);
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
  ${He}
}`,sa=`
#include <common>
#include <fog_pars_fragment>
#include <lights_pars_begin>
uniform sampler2D uEnvEq;
uniform vec3 uAmbEnv;
varying vec2 vQ;
varying vec3 vS, vA, vV;
varying vec4 vI;
varying vec4 vFogC;
uniform vec3 uSunW;
vec3 wSunCol() {
#if NUM_DIR_LIGHTS > 0
  return directionalLights[0].color;
#else
  return vec3(0.0);
#endif
}
void main() {
  float r2 = dot(vQ, vQ);
  if (r2 > 1.0) discard;
  vec3 N = normalize(vQ.x * vS + vQ.y * vA + sqrt(1.0 - r2) * vV);
  vec3 R = reflect(-vV, N);
  float u = atan(R.z, R.x) * 0.15915494 + 0.5;
  vec3 env = R.y > 0.0 ? textureLod(uEnvEq, vec2(u, R.y), 2.0).rgb : vec3(0.02, 0.026, 0.014);
  float nv = max(dot(N, vV), 0.0);
  float F = 0.04 + 0.96 * pow(1.0 - nv, 5.0);
  vec3 Lc = wSunCol();
  // el agua que salta se ve blanca (mil reflejos y refracciones adentro, espuma): difuso claro con el sol y el cielo, más el
  // reflejo del cielo en el borde y un brillito del sol
  vec3 irr = ambientLightColor + uAmbEnv * 3.14159;
#if NUM_HEMI_LIGHTS > 0
  irr += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, 0.5 * N.y + 0.5);
#endif
  vec3 dif = 0.42 * (Lc * (0.3 + 0.7 * max(dot(N, uSunW), 0.0)) + irr) * RECIPROCAL_PI;
  vec3 spec = Lc * pow(max(dot(R, uSunW), 0.0), 300.0) * 1.6;
  vec3 col = env * F + dif * (1.0 - F) + spec;
  float edge = 1.0 - smoothstep(0.75, 1.0, r2);
  float al = vI.y < 0.5 ? 0.92 * edge : mix(0.12, 0.85, F) * edge;   // la burbuja: casi transparente en el medio
  if (vI.y > 0.5) col = env * F * 1.3 + spec;
  al *= vI.x * (1.0 - vFogC.a);
  gl_FragColor = vec4(col * al, 1.0 - al);
}`;function la(){const v=[],q=[];for(let y=0;y<=Ce;y++){const G=y/Ce*Math.PI*2;for(let M=0;M<3;M++)v.push(Math.cos(G),M/2,Math.sin(G))}for(let y=0;y<Ce;y++)for(let G=0;G<2;G++){const M=y*3+G,_=M+3;q.push(M,_,M+1,_,_+1,M+1)}const N=new c.InstancedBufferGeometry;return N.setAttribute("position",new c.Float32BufferAttribute(v,3)),N.setIndex(q),N}function ca(){const v=new c.InstancedBufferGeometry;return v.setAttribute("position",new c.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)),v.setIndex([0,1,2,0,2,3]),v}const $=(v,q,N)=>{const y=new c.InstancedBufferAttribute(new Float32Array(N*4),4);return y.setUsage(c.DynamicDrawUsage),v.setAttribute(q,y),y};function Ye(v){return v.transparent=!0,v.depthWrite=!1,v.depthTest=!0,v.blending=c.CustomBlending,v.blendEquation=c.AddEquation,v.blendSrc=c.OneFactor,v.blendDst=c.SrcAlphaFactor,v.blendSrcAlpha=c.ZeroFactor,v.blendDstAlpha=c.OneFactor,v}function fa(v){const{scene:q,course:N}=v,y=typeof window<"u"?window.__golfWater:null;if(!y||!y.U)return console.warn("[ondas] sin agua (water.js): no hay ondas"),{};const G=performance.now(),M=N.LAKES;let _=1e9,re=-1e9,B=1e9,ie=-1e9;for(const e of M)for(const t of e.lobes)_=Math.min(_,t.x-t.r),re=Math.max(re,t.x+t.r),B=Math.min(B,t.z-t.r),ie=Math.max(ie,t.z+t.r);_-=1,re+=1,B-=1,ie+=1;const j=Math.ceil((re-_)/K),ee=Math.ceil((ie-B)/K),J=new Uint8Array(j*ee*4);for(let e=0;e<ee;e++){const t=B+(e+.5)*K;for(let a=0;a<j;a++){const o=_+(a+.5)*K;let i=1e9,l=-1;for(let n=0;n<M.length;n++){const u=aa(M[n].lobes,o,t);u<i&&(i=u,l=n)}if(l<0||i>.2)continue;const m=M[l].level-N.heightAt(o,t),s=(e*j+a)*4;J[s]=Math.round(Ae(m/ze,0,1)*255),J[s+1]=l,J[s+3]=255}}const U=new c.DataTexture(J,j,ee,c.RGBAFormat);U.magFilter=U.minFilter=c.LinearFilter,U.generateMipmaps=!1,U.wrapS=U.wrapT=c.ClampToEdgeWrapping,U.needsUpdate=!0;const T={lake:-1,level:0,depth:0};function ae(e,t){T.lake=-1,T.depth=0;const a=Math.floor((e-_)/K),o=Math.floor((t-B)/K);if(a<0||o<0||a>=j||o>=ee)return T;const i=(o*j+a)*4,l=J[i]/255*ze;return l<.01||(T.lake=J[i+1],T.level=M[T.lake].level,T.depth=l),T}const R=y.U,be={value:0},Le={value:.001},O=Ye(new c.ShaderMaterial({uniforms:{...c.UniformsUtils.merge([c.UniformsLib.lights,c.UniformsLib.fog]),uT:be,uGWind:R.uGWind,uMask:R.uMask,uMaskRect:R.uMaskRect,uEnvEq:R.uEnvEq,uSky:R.uSky,uSkyC:R.uSkyC,uSunW:R.uSunW,uAmbEnv:R.uAmbEnv,uRip:R.uRip,uDbg:{value:0},uTune:{value:new c.Vector4(3,.45,1.5,.4)},uDepth:{value:U},uDepthRect:{value:new c.Vector4(_,B,1/(j*K),1/(ee*K))}},vertexShader:na,fragmentShader:ra,lights:!0,fog:!0}));O.polygonOffset=!0,O.polygonOffsetFactor=-2,O.polygonOffsetUnits=-8;const Fe=Ye(new c.ShaderMaterial({uniforms:{...c.UniformsUtils.merge([c.UniformsLib.lights,c.UniformsLib.fog]),uT:be,uPx:Le,uGWind:R.uGWind,uEnvEq:R.uEnvEq,uSunW:R.uSunW,uAmbEnv:R.uAmbEnv},vertexShader:ia,fragmentShader:sa,lights:!0,fog:!0})),Q=la();Q.instanceCount=D;const te=$(Q,"aA",D),Ee=$(Q,"aB",D),se=$(Q,"aC",D),Ie=$(Q,"aD",D);for(let e=0;e<D;e++)te.array[e*4+2]=-1e6,se.array[e*4+1]=1;const P=new c.Mesh(Q,O);P.name="golfRipples",P.frustumCulled=!1,P.renderOrder=5,P.receiveShadow=!0,P.castShadow=!1,P.matrixAutoUpdate=!1,P.visible=!1,q.add(P);const Y=ca();Y.instanceCount=V;const oe=$(Y,"aP",V),Ve=$(Y,"aV",V),le=$(Y,"aK",V);for(let e=0;e<V;e++)oe.array[e*4+3]=-1e6,le.array[e*4+1]=1;const S=new c.Mesh(Y,Fe);S.name="golfDroplets",S.frustumCulled=!1,S.renderOrder=6,S.castShadow=!1,S.receiveShadow=!1,S.matrixAutoUpdate=!1,S.visible=!1,q.add(S);let k=0,ce=-1,ue=-1,Me=0,Se=0;const f={r0:D,r1:-1,d0:V,d1:-1},de=new Float32Array(Z),ve=new Float32Array(Z),fe=new Float32Array(Z),pe=new Float32Array(Z),me=new Uint8Array(Z);let h=0,Re=12345;const r=()=>(Re=Re*1664525+1013904223>>>0,Re/4294967296),L={events:0,ignored:0,rings:0,drops:0,buildMs:0,cpuMs:0,drawCalls:0};function H(e,t,a,o,i,l,m,s,n,u,g,w,d,A,F){const x=Me;Me=(Me+1)%D;const p=x*4,b=te.array,C=Ee.array,z=se.array,W=Ie.array;b[p]=e,b[p+1]=t,b[p+2]=i,b[p+3]=l,C[p]=d,C[p+1]=A,C[p+2]=F,C[p+3]=r(),z[p]=m,z[p+1]=s,z[p+2]=n,z[p+3]=u,W[p]=g,W[p+1]=w,W[p+2]=o,W[p+3]=a,x<f.r0&&(f.r0=x),x>f.r1&&(f.r1=x),ce=Math.max(ce,i+s),L.rings++}function We(e,t,a,o,i,l,m,s,n,u,g){const w=Se;Se=(Se+1)%V;const d=w*4,A=oe.array,F=Ve.array,x=le.array;A[d]=e,A[d+1]=t,A[d+2]=a,A[d+3]=g,F[d]=o,F[d+1]=i,F[d+2]=l,F[d+3]=m,x[d]=s,x[d+1]=n,x[d+2]=u,x[d+3]=r(),w<f.d0&&(f.d0=w),w>f.d1&&(f.d1=w),ue=Math.max(ue,g+n),L.drops++}function Pe(e,t,a,o,i){h>=Z||(de[h]=k+e,ve[h]=t,fe[h]=a,pe[h]=o,me[h]=i,h++)}function he(e,t,a,o,i,l,m,s){const n=(i+Math.sqrt(i*i+2*xe*.005))/xe;if(We(e,a+.005,t,o,i,l,m,0,n+.05,a,k),s){const u=e+o*n,g=t+l*n;ae(u,g).lake>=0&&Pe(n,u,g,Ae(m*9,.05,.2),ne)}}function qe(e,t,a,o,i,l,m,s){const n=k;if(o===ne)H(e,t,m,s,n,.5+.35*a,.2+.25*a,1+1.6*a,.035+.04*a,1.4+.5*a,.01,0,1,0,0);else if(o===$e)H(e,t,m,s,n,.4+.3*a,.22+.2*a,1+1*a,.04+.03*a,1,.02+.02*a,0,1,0,0);else if(o===De||o===_e){const u=o===_e;let g=Math.hypot(i,l);if(!(g>.001)){const b=r()*Math.PI*2;i=Math.cos(b),l=Math.sin(b),g=1}i/=g,l/=g;const w=u?.55+.5*a:0;H(e,t,m,s,n,.35+.35*a,.28+.3*a,1.6+2.4*a,.06+.12*a,1.8+.9*a,.03+.05*a,0,i,l,w),Pe(.16+.12*a,e+i*w*.05,t+l*w*.05,a*.55,u?250:251),H(e,t,m,s,n,.35+.4*a,.12+.15*a,.5+.7*a,0,1,.05+.1*a,1,i,l,w*.6);const d=!u&&a>.3?2+Math.round(4*a):0,A=Math.round(u?6+16*a:8+30*a),F=Math.round(u?4+10*a:6+16*a),x=d+A+F;let p=0;for(let b=0;b<x;b++){let C,z,W,X;const we=b>=d+A;if(u){const E=(r()-.5)*(we?1.2:1.8),I=(we?1.4+1.6*r():.7+1.4*r())*(.6+.8*a),je=Math.cos(E),Oe=Math.sin(E);C=(i*je-l*Oe)*I,z=(l*je+i*Oe)*I,W=(.5+1.3*r())*(.6+.6*a),X=we?.003+.003*r():.005+.01*r()*r()}else if(b<d){const E=r()*Math.PI*2,I=.04+.12*r();C=Math.cos(E)*I,z=Math.sin(E)*I,W=(2+1.2*r())*(.6+.55*a),X=.012+.014*r()}else if(we){const E=r()*Math.PI*2,I=(1+1*r())*(.5+.7*a);C=Math.cos(E)*I,z=Math.sin(E)*I,W=(1+1.4*r())*(.6+.6*a),X=.003+.003*r()}else{const E=r()*Math.PI*2,I=(.3+.9*r())*(.5+.7*a);C=Math.cos(E)*I,z=Math.sin(E)*I,W=(.8+1.5*r())*(.6+.6*a),X=.007+.014*r()*r()}const Ue=X>.01&&p<6;Ue&&p++;const Ke=.02+.04*a,Be=Math.max(.3,Math.hypot(C,z));he(e+C*Ke/Be,t+z*Ke/Be,s,C,W,z,X,Ue)}}else if(o===Je){H(e,t,m,s,n,.3+.3*a,.17+.2*a,1.2+1.6*a,.03+.05*a,1.6+.6*a,.02+.03*a,0,1,0,0),H(e,t,m,s,n,.2+.25*a,.06+.06*a,.4+.4*a,0,1,.03+.04*a,1,1,0,0);const u=Math.round(4+10*a);for(let g=0;g<u;g++){const w=Math.pow(r(),1.8)*(1+2*a),d=r()*Math.PI*2,A=.02+.1*a*Math.sqrt(r()),F=e+Math.cos(d)*A,x=t+Math.sin(d)*A,p=.35+1.1*r(),b=.004+.008*r()*(.5+a);We(F,s,x,Math.cos(d)*.04,0,Math.sin(d)*.04,b,1,p,s,n+w),Pe(w+p,F+Math.cos(d)*.03,x+Math.sin(d)*.03,.03+b*3,ne)}}}function Xe(e,t){if(!ge(e,t,1,"drop"))return!1;const a=ae(e,t),o=a.level,i=12,l=32,m=22;for(let s=0;s<i;s++){const n=r()*Math.PI*2,u=.03+.08*r(),g=2.4+2.5*(s/(i-1))+.3*r();he(e+Math.cos(n)*.01,t+Math.sin(n)*.01,o,Math.cos(n)*u,g,Math.sin(n)*u,.03+.03*r()*(1-.5*s/i),s<3)}for(let s=0;s<l;s++){const n=s/l*Math.PI*2+r()*.25,u=.6+.9*r();he(e+Math.cos(n)*.05,t+Math.sin(n)*.05,o,Math.cos(n)*u,1.8+1.4*r(),Math.sin(n)*u,.016+.02*r(),!1)}for(let s=0;s<m;s++){const n=r()*Math.PI*2,u=1.2+1.3*r();he(e+Math.cos(n)*.04,t+Math.sin(n)*.04,o,Math.cos(n)*u,1.5+1.6*r(),Math.sin(n)*u,.007+.006*r(),!1)}return!0}function ge(e,t,a,o,i=0,l=0){if(!ye.enabled||!Number.isFinite(e)||!Number.isFinite(t))return!1;const m=ae(e,t);if(m.lake<0)return L.ignored++,!1;const s=Ae(Number.isFinite(a)?a:.5,0,1);let n=ta[o];return n===void 0&&(n=s>=.3?De:ne),L.events++,qe(e,t,s,n,+i||0,+l||0,m.lake,m.level),!0}function Ze(){for(let e=0;e<h;){if(de[e]>k){e++;continue}const t=ve[e],a=fe[e],o=pe[e],i=me[e];h--,de[e]=de[h],ve[e]=ve[h],fe[e]=fe[h],pe[e]=pe[h],me[e]=me[h];const l=ae(t,a);l.lake<0||(i>=250?H(t,a,l.lake,l.level,k,.25+.3*o,.22+.25*o,1.2+1.8*o,.04+.07*o,1.4+.5*o,.02,0,1,0,0):qe(t,a,o,i,0,0,l.lake,l.level))}}function Te(e,t,a){if(!(a<t))for(const o of e)o.updateRanges.length>6&&(o.clearUpdateRanges(),t=0,a=o.count-1),o.addUpdateRange(t*4,(a-t+1)*4),o.needsUpdate=!0}function Ne(){for(let e=0;e<D;e++)te.array[e*4+2]=-1e6;for(let e=0;e<V;e++)oe.array[e*4+3]=-1e6;f.r0=0,f.r1=D-1,f.d0=0,f.d1=V-1,h=0,ce=ue=-1}let ke=!1;function Ge(e){k+=e,h&&Ze(),f.r1>=0&&(Te([te,Ee,se,Ie],f.r0,f.r1),f.r0=D,f.r1=-1),f.d1>=0&&(Te([oe,Ve,le],f.d0,f.d1),f.d0=V,f.d1=-1),be.value=k,P.visible=k<ce,S.visible=k<ue,L.drawCalls=(P.visible?1:0)+(S.visible?1:0)}const ye={enabled:!0,timeScale:1,stats:L,rings:P,drops:S,emit:ge,clear:Ne,debug(e){O.uniforms.uDbg.value=e?1:0},tune:O.uniforms.uTune.value,waterAt:(e,t)=>({...ae(e,t)}),advance(e){return Ge(e),k},get clock(){return k},active(){let e=0,t=0;for(let a=0;a<D;a++){const o=k-te.array[a*4+2];o>=0&&o<=se.array[a*4+1]&&e++}for(let a=0;a<V;a++){const o=k-oe.array[a*4+3];o>=0&&o<=le.array[a*4+1]&&t++}return{rings:e,drops:t,pending:h}},dispose(){ke=!0,q.remove(P),q.remove(S),Q.dispose(),Y.dispose(),O.dispose(),Fe.dispose(),U.dispose()}};return L.buildMs=Math.round(performance.now()-G),typeof window<"u"&&(window.__golfRipples=ye),{stats:L,update(e,t,a){if(ke)return;if(!ye.enabled){P.visible=S.visible=!1,L.drawCalls=0;return}const o=performance.now();if(Ge(e*ye.timeScale),S.visible&&a&&a.isPerspectiveCamera){const i=v.renderer&&v.renderer.domElement&&v.renderer.domElement.height||720;Le.value=2*Math.tan(a.fov*Math.PI/360)/i}L.cpuMs=L.cpuMs*.95+(performance.now()-o)*.05},onEvent(e){ke||!e||(e.type==="water:ripple"?ge(e.x,e.z,e.strength,e.kind,e.dirX,e.dirZ):e.type==="golf:splash"?e.thrown?ge(e.x,e.z,.8,"drop"):Xe(e.x,e.z):e.type==="game:restart"&&Ne())}}}export{fa as buildRipples};
