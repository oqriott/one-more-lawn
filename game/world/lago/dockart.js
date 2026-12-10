import*as m from"three";import{NOISE_GLSL as V,tfbm as _,dataTex as q}from"../gfx.js";const w={PAINT:0,HULL:1,DIAMOND:2,RUBBER:3,GALV:4,IRON:5,ROPE:6,GRAIN:7,STEEL:8,PLASTIC:9,SIGN:10,PARK:11},z={rope:13482900,ropeOld:11049082,wire:5593436,iron:2762790,galv:11120044,rubber:1776411,steel:13225166,grain:9404784,yellow:14263072,black:1973790,orange:14833181,white:15262938,red:10691611},H=`
varying float vPK; varying vec3 vPO; varying vec3 vPW; varying vec3 vPN; varying vec3 vPNo; varying vec2 vPUv;
uniform sampler2D uPN;
${V}
float pH = 0.0; float pFeat = 0.01; float pRough = 0.6; float pMetal = 0.0;
// ruido de la textura chica (R 4 celdas, G 8, B 32, A 64 por período), triplanar con la normal del objeto: 3 lecturas = 4 ruidos
vec4 tn(vec3 P, float s) {
  vec3 w = abs(vPNo); w = w * w; w = w * w; w /= (w.x + w.y + w.z + 1e-5);
  // caras planas (casi todo): una sola lectura
  vec4 r;
  if (w.y > 0.96) r = texture(uPN, P.xz * s + 0.37);
  else if (w.x > 0.96) r = texture(uPN, P.yz * s);
  else if (w.z > 0.96) r = texture(uPN, P.xy * s + 0.71);
  else r = texture(uPN, P.yz * s) * w.x + texture(uPN, P.xz * s + 0.37) * w.y + texture(uPN, P.xy * s + 0.71) * w.z;
  return r;
}
float tx(vec2 q) { return texture(uPN, q).b; }
float sdBox2(vec2 p, vec2 c, vec2 h) { vec2 d = abs(p - c) - h; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
vec3 pBump(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float fd) {
  vec3 vSigmaX = normalize(dFdx(surf_pos.xyz));
  vec3 vSigmaY = normalize(dFdy(surf_pos.xyz));
  vec3 R1 = cross(vSigmaY, surf_norm);
  vec3 R2 = cross(surf_norm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * fd;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surf_norm - vGrad);
}
`,L=`
{
  int k = int(vPK + 0.5);
  vec3 P = vPO, W = vPW, Nw = normalize(vPN);
  float wl = W.y;
  vec3 base = diffuseColor.rgb;
  if (k <= 1) { // ── chapa pintada / casco ──
    vec4 T = tn(P, 0.3);
    float mott = T.r * 0.6 + T.g * 0.4;
    base *= 0.86 + 0.26 * mott;
    float ch = T.g * 0.4 + T.b * 0.35 + T.a * 0.25;
    float chip = smoothstep(0.665, 0.69, ch);
    vec3 rust = mix(vec3(0.20, 0.09, 0.04), vec3(0.40, 0.19, 0.07), T.a);
    vec3 under = mix(vec3(0.27, 0.13, 0.09), rust, smoothstep(0.35, 0.65, T.r));
    base = mix(base, under, chip);
    pRough = mix(0.52, 0.86, chip); pMetal = 0.0;
    pH = -0.00035 * chip; pFeat = 0.003;
    float vert = 1.0 - abs(Nw.y);
    float st = tx(vec2((P.x + P.z) * 0.9, P.y * 0.06)) * tx(vec2((P.x - P.z) * 0.3 + 0.5, P.y * 0.02));
    base = mix(base, base * vec3(0.62, 0.42, 0.28), vert * smoothstep(0.22, 0.42, st) * 0.6);
    base *= 1.0 - 0.12 * max(Nw.y, 0.0) * smoothstep(0.4, 0.8, mott);
    if (k == 1) {
      float wave = 0.025 * sin(W.x * 1.7 + W.z * 1.3) + 0.015 * sin(W.x * 4.1 - W.z * 3.3);
      float af = 1.0 - smoothstep(0.015, 0.035, wl - wave);
      base = mix(base, vec3(0.30, 0.10, 0.07) * (0.8 + 0.35 * mott), af);
      float slime = (1.0 - smoothstep(0.05, 0.15 + 0.07 * mott, wl - wave)) * smoothstep(-0.3, -0.02, wl);
      base = mix(base, vec3(0.13, 0.15, 0.07) * (0.8 + 0.4 * mott), slime * 0.7);
      float wet = 1.0 - smoothstep(0.03, 0.24, wl - wave);
      base *= 1.0 - 0.32 * wet; pRough = mix(pRough, 0.32, wet);
    } else {
      float low = 1.0 - smoothstep(0.0, 0.3, wl);
      base = mix(base, base * vec3(0.55, 0.6, 0.45), low * 0.7);
    }
  } else if (k == 2) { // ── chapa semilla de melón ──
    vec2 q = P.xz / 0.034;
    vec2 c = floor(q), f = fract(q) - 0.5;
    float par = mod(c.x + c.y, 2.0);
    vec2 dir = par < 0.5 ? vec2(0.7071, 0.7071) : vec2(0.7071, -0.7071);
    float al = dot(f, dir), ac = dot(f, vec2(-dir.y, dir.x));
    float d = abs(al) / 0.40 + abs(ac) / 0.105;
    float fwq = fwidth(q.x) + fwidth(q.y);
    float aa = 1.0 - smoothstep(0.3, 0.9, fwq);
    float lz = (1.0 - smoothstep(0.78, 1.0, d)) * aa;
    vec4 T = texture(uPN, P.xz * 0.3 + 0.37);
    float mott = T.r * 0.6 + T.g * 0.4;
    float wear = smoothstep(0.42, 0.72, mott);
    base *= 0.86 + 0.2 * T.b;
    vec3 bare = vec3(0.46, 0.47, 0.47) * (0.85 + 0.3 * T.a);
    base = mix(base, bare, lz * (0.18 + 0.75 * wear));
    base *= mix(0.8, 1.0, lz) * mix(1.0, 0.93, aa);
    float rs = smoothstep(0.7, 0.8, T.g * 0.45 + T.b * 0.55) * 0.7;
    base = mix(base, mix(vec3(0.22, 0.1, 0.05), vec3(0.36, 0.17, 0.07), T.a), rs * (1.0 - lz * 0.6) * 0.85);
    pRough = mix(0.66, 0.4, lz * wear) + rs * 0.2; pMetal = mix(0.08, 0.6, lz * wear) * (1.0 - rs);
    pH = lz * 0.0016; pFeat = 0.0025;
  } else if (k == 3) { // ── goma ──
    vec4 T = tn(P, 0.6);
    base *= 0.85 + 0.25 * T.g;
    float dust = max(Nw.y, 0.0) * smoothstep(0.45, 0.8, T.r);
    base = mix(base, vec3(0.3, 0.28, 0.25), dust * 0.45);
    float low = 1.0 - smoothstep(0.0, 0.25, wl); base = mix(base, base * vec3(0.7, 0.8, 0.6), low * 0.5);
    pRough = 0.86; pMetal = 0.0;
  } else if (k == 4) { // ── galvanizado ──
    vec4 T = tn(P, 0.6);
    base *= 0.82 + 0.3 * (T.a * 0.6 + T.b * 0.4);
    float wr = smoothstep(0.62, 0.74, T.g);
    base = mix(base, vec3(0.78, 0.78, 0.74), wr * 0.55);
    float low = 1.0 - smoothstep(0.0, 0.3, wl); base = mix(base, base * vec3(0.5, 0.52, 0.42), low * 0.6);
    pRough = mix(0.36, 0.72, wr); pMetal = mix(0.78, 0.25, wr);
  } else if (k == 5) { // ── hierro fundido ──
    vec4 T = tn(P, 0.5);
    float rp = smoothstep(0.48, 0.7, T.g);
    base *= 0.85 + 0.3 * T.b;
    base = mix(base, mix(vec3(0.19, 0.08, 0.035), vec3(0.34, 0.15, 0.06), T.a), rp * 0.85);
    float low = 1.0 - smoothstep(0.0, 0.3, wl); base = mix(base, base * vec3(0.6, 0.65, 0.5), low * 0.6);
    pRough = mix(0.6, 0.85, rp); pMetal = mix(0.5, 0.1, rp);
    pH = (T.a - 0.5) * 0.0008; pFeat = 0.004;
  } else if (k == 6) { // ── soga ──
    float ph = vPUv.x + vPUv.y / 0.085;
    float s3 = fract(ph * 3.0);
    float fwS = fwidth(ph * 3.0);
    float aa = 1.0 - smoothstep(0.25, 0.7, fwS);
    float strand = pow(max(sin(3.14159 * s3), 0.0), 0.6);
    vec4 T = texture(uPN, vec2(ph * 0.33, vPUv.y * 3.7));
    float hgt = mix(0.72, strand, aa);
    base *= (0.58 + 0.42 * hgt) * (0.9 + 0.2 * mix(0.5, T.a, aa));
    base *= 0.82 + 0.3 * texture(uPN, W.xz * 0.12 + W.y * 0.1).r;
    float low = 1.0 - smoothstep(-0.05, 0.3, wl); base = mix(base, base * vec3(0.5, 0.55, 0.42), low * 0.75);
    pRough = 0.93; pMetal = 0.0; pH = strand * 0.0035 * aa; pFeat = 0.0025;
  } else if (k == 7) { // ── madera cortada (tope de pilote) ──
    vec2 u = vPUv; float r = length(u); float a = atan(u.y, u.x);
    vec4 T = texture(uPN, u * 0.7 + 0.13);
    float wob = (texture(uPN, vec2(a * 0.25, r * 0.8)).g - 0.5) * 0.014 + (T.a - 0.5) * 0.004;
    float rr = (r + wob) * 150.0;
    float ringA = 1.0 - smoothstep(0.35, 1.0, fwidth(rr));
    float ring = smoothstep(0.55, 0.92, fract(rr)) * ringA;
    float sec = a / 6.28318 * 7.0 + (texture(uPN, vec2(r * 2.2, a * 0.3)).b - 0.5) * 0.6;
    float id = floor(sec), fs = fract(sec) - 0.5;
    float has = step(0.42, wHash(vec2(id + 11.0, 4.7)));
    float wdt = (0.012 + 0.07 * clamp(r / 0.14, 0.0, 1.0)) * (0.6 + 0.8 * wHash(vec2(id, 9.1)));
    float crack = has * (1.0 - smoothstep(wdt * 0.35, wdt, abs(fs))) * smoothstep(0.012, 0.045, r);
    vec4 TW = texture(uPN, W.xz * 0.9 + W.y * 0.3);
    float mott = TW.g;
    base *= 0.86 + 0.24 * mott;
    base = mix(base, base * 0.74, ring * 0.65);
    base = mix(base, base * vec3(1.08, 1.05, 1.0) + 0.04, smoothstep(0.03, 0.14, r) * 0.25);
    base = mix(base, vec3(0.06, 0.05, 0.04), crack * 0.9);
    float lich = smoothstep(0.6, 0.7, TW.b);
    base = mix(base, vec3(0.5, 0.53, 0.4), lich * 0.4);
    pRough = 0.92; pMetal = 0.0; pH = -crack * 0.004 - ring * 0.0004; pFeat = 0.0018;
  } else if (k == 8) { // ── inoxidable ──
    float br = texture(uPN, vec2((P.x + P.z) * 0.8, P.y * 22.0)).a;
    base *= 0.9 + 0.12 * br;
    pRough = 0.24 + 0.1 * br; pMetal = 0.92;
    float alg = 1.0 - smoothstep(-0.06, 0.07, wl - 0.02 * sin(W.x * 2.0 + W.z));
    base = mix(base, vec3(0.13, 0.15, 0.07) * (0.8 + 0.4 * br), alg * 0.85);
    pRough = mix(pRough, 0.8, alg); pMetal = mix(pMetal, 0.1, alg);
  } else if (k == 9) { // ── plástico ──
    base *= 0.92 + 0.12 * tn(P, 0.5).g;
    float low = 1.0 - smoothstep(0.0, 0.3, wl); base = mix(base, base * vec3(0.6, 0.65, 0.5), low * 0.5);
    pRough = 0.48; pMetal = 0.0;
  }
#ifdef PROP_SIGNS
  else if (k == 11) { // ── chapita: freno de mano (P) (uv 0..1, chapa de 0,28 × 0,2) ──
    vec2 s = vPUv * 2.0 - 1.0; s.x *= 1.4;
    float aw = fwidth(s.y) * 1.3 + 1e-4;
    float r = length(s);
    float d = abs(r - 0.6) - 0.055;                                                    // el círculo
    d = min(d, sdBox2(s, vec2(-0.13, 0.0), vec2(0.055, 0.34)));                         // la P: palo
    float bowl = abs(length(s - vec2(-0.03, 0.15)) - 0.15) - 0.05; bowl = max(bowl, -(s.x + 0.1));
    d = min(d, bowl);
    float par = abs(r - 0.86) - 0.045; par = max(par, 0.62 - abs(s.x)); par = max(par, abs(s.y) - 0.55);
    d = min(d, par);                                                                    // los paréntesis
    float ink = 1.0 - smoothstep(-aw, aw, d);
    vec3 col = mix(vec3(0.9, 0.89, 0.86), vec3(0.72, 0.07, 0.05), ink);
    float edge = max(abs(vPUv.x - 0.5), abs(vPUv.y - 0.5));
    col = mix(col, vec3(0.2, 0.2, 0.2), smoothstep(0.47, 0.475, edge));
    base = col; pRough = 0.45; pMetal = 0.0;
  } else { // ── chapita: prohibido vehículos ──
    vec2 s = vPUv * 2.0 - 1.0; float r = length(s);
    float aw = fwidth(r) * 1.2 + 1e-4;
    vec3 col = vec3(0.9, 0.89, 0.86);
    vec2 t = s * 1.35 + vec2(0.0, 0.1);
    float dW1 = length(t - vec2(-0.28, -0.22)) - 0.27;
    float dW2 = length(t - vec2(0.34, -0.32)) - 0.17;
    float dB = sdBox2(t, vec2(0.08, -0.1), vec2(0.34, 0.13)) - 0.03;
    float dS = sdBox2(t, vec2(-0.27, 0.16), vec2(0.06, 0.2)) - 0.02;
    float dC = sdBox2(t, vec2(0.04, 0.16), vec2(0.025, 0.14));
    float dWh = sdBox2(t, vec2(-0.02, 0.31), vec2(0.11, 0.025));
    float dE = sdBox2(t, vec2(0.3, 0.12), vec2(0.022, 0.15));
    float d = min(min(min(dW1, dW2), min(dB, dS)), min(min(dC, dWh), dE));
    float hub = length(t - vec2(-0.28, -0.22)) - 0.09;
    float aw2 = fwidth(t.x) * 1.2 + 1e-4;
    float sil = (1.0 - smoothstep(-aw2, aw2, d)) * smoothstep(-aw2, aw2, hub) * step(r, 0.84);
    col = mix(col, vec3(0.05, 0.05, 0.05), sil);
    float ring = smoothstep(0.8 - aw, 0.8 + aw, r) * (1.0 - smoothstep(0.98 - aw, 0.98 + aw, r));
    float bar = (1.0 - smoothstep(0.085 - aw, 0.085 + aw, abs((s.x + s.y) * 0.7071))) * step(r, 0.81);
    col = mix(col, vec3(0.72, 0.07, 0.05), max(ring, bar));
    col = mix(col, vec3(0.55, 0.55, 0.53), smoothstep(0.98 - aw, 0.98 + aw, r));
    base = col;
    pRough = 0.45; pMetal = 0.0;
  }
#endif
  diffuseColor.rgb = base;
}
`;let C=null,W=null,A=null;function j(){return A||(A=q(256,256,(e,s,t)=>{const l=e/256,a=s/256;t[0]=_(l,a,4,3,71)*255,t[1]=_(l,a,8,3,72)*255,t[2]=_(l,a,32,2,73)*255,t[3]=_(l,a,64,2,74)*255},{srgb:!1,aniso:1})),A}function Q(){return C||(C=k("lago_prop_v5",!1))}function Z(){return W||(W=k("lago_sign_v1",!0))}function k(e,s){const t=new m.MeshStandardMaterial({vertexColors:!0,roughness:.6,metalness:0,envMapIntensity:.85});s&&(t.defines={PROP_SIGNS:""});const l={value:j()};return t.onBeforeCompile=a=>{a.uniforms.uPN=l,a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
attribute float aSway;
varying float vPK; varying vec3 vPO; varying vec3 vPW; varying vec3 vPN; varying vec3 vPNo; varying vec2 vPUv;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vPK = aSway;
#ifdef USE_INSTANCING
vPO = (instanceMatrix * vec4(transformed, 1.0)).xyz;
vPW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
vPN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
vPNo = normalize(mat3(instanceMatrix) * objectNormal);
vPUv = vec2(uv.x, uv.y * length(instanceMatrix[1].xyz));
#else
vPO = transformed;
vPW = (modelMatrix * vec4(transformed, 1.0)).xyz;
vPN = normalize(mat3(modelMatrix) * objectNormal);
vPNo = objectNormal;
vPUv = uv;
#endif`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
`+H).replace("#include <color_fragment>",`#include <color_fragment>
`+L).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = clamp(pRough, 0.04, 1.0);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor = clamp(pMetal, 0.0, 1.0);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      {
        float fwB = length(fwidth(vPW));
        float kb = 1.0 - smoothstep(pFeat * 0.5, pFeat * 2.2, fwB);
        if (kb > 0.001) normal = pBump(-vViewPosition, normal, vec2(dFdx(pH), dFdy(pH)) / max(fwB, 1e-5) * kb, faceDirection);
      }`)},t.customProgramCacheKey=()=>e,t}function $(e,s,t){const l=e.attributes.position.count,a=new m.Color(s),r=new Float32Array(l*3),o=new Float32Array(l).fill(t);for(let c=0;c<l;c++)r[c*3]=a.r,r[c*3+1]=a.g,r[c*3+2]=a.b;return e.setAttribute("color",new m.BufferAttribute(r,3)),e.setAttribute("aSway",new m.BufferAttribute(o,1)),e}const y=(e=0,s=0,t=0)=>new m.Vector3(e,s,t);function D(e,s,t=8,{capStart:l=!1,capEnd:a=!1}={}){const r=e.length,o=[],c=[],f=[],u=[0];for(let n=0;n<r;n++){const x=e[Math.max(0,n-1)],d=e[Math.min(r-1,n+1)];o.push(y().subVectors(d,x).normalize()),n&&u.push(u[n-1]+e[n].distanceTo(e[n-1]))}let i=Math.abs(o[0].y)<.9?y(0,1,0):y(1,0,0);i.sub(o[0].clone().multiplyScalar(i.dot(o[0]))).normalize();const v=new m.Quaternion;for(let n=0;n<r;n++)n&&(v.setFromUnitVectors(o[n-1],o[n]),i.applyQuaternion(v),i.sub(o[n].clone().multiplyScalar(i.dot(o[n]))).normalize()),c.push(i.clone()),f.push(y().crossVectors(o[n],i).normalize());const p=[],N=[],h=[],P=[];for(let n=0;n<r;n++){const x=typeof s=="function"?s(n,r):s;for(let d=0;d<=t;d++){const M=d/t*Math.PI*2,b=Math.cos(M),T=Math.sin(M),R=c[n].x*b+f[n].x*T,I=c[n].y*b+f[n].y*T,B=c[n].z*b+f[n].z*T;p.push(e[n].x+R*x,e[n].y+I*x,e[n].z+B*x),N.push(R,I,B),h.push(d/t,u[n])}}for(let n=0;n<r-1;n++)for(let x=0;x<t;x++){const d=n*(t+1)+x,M=d+t+1;P.push(d,d+1,M,d+1,M+1,M)}const G=(n,x)=>{const d=typeof s=="function"?s(n,r):s,M=p.length/3;p.push(e[n].x,e[n].y,e[n].z),N.push(o[n].x*x,o[n].y*x,o[n].z*x),h.push(.5,u[n]);for(let b=0;b<=t;b++){const T=b/t*Math.PI*2,R=Math.cos(T),I=Math.sin(T);p.push(e[n].x+(c[n].x*R+f[n].x*I)*d,e[n].y+(c[n].y*R+f[n].y*I)*d,e[n].z+(c[n].z*R+f[n].z*I)*d),N.push(o[n].x*x,o[n].y*x,o[n].z*x),h.push(b/t,u[n])}for(let b=0;b<t;b++)x>0?P.push(M,M+1+b,M+2+b):P.push(M,M+2+b,M+1+b)};l&&G(0,-1),a&&G(r-1,1);const S=new m.BufferGeometry;return S.setAttribute("position",new m.Float32BufferAttribute(p,3)),S.setAttribute("normal",new m.Float32BufferAttribute(N,3)),S.setAttribute("uv",new m.Float32BufferAttribute(h,2)),S.setIndex(P),S}function J(e,s=.1,t=6){const l=[e[0].clone()];for(let a=1;a<e.length-1;a++){const r=e[a],o=y().subVectors(e[a-1],r),c=y().subVectors(e[a+1],r),f=o.length(),u=c.length();o.normalize(),c.normalize();const i=Math.min(s,f*.45,u*.45),v=r.clone().addScaledVector(o,i),p=r.clone().addScaledVector(c,i);for(let N=0;N<=t;N++){const h=N/t,P=1-h;l.push(y(P*P*v.x+2*P*h*r.x+h*h*p.x,P*P*v.y+2*P*h*r.y+h*h*p.y,P*P*v.z+2*P*h*r.z+h*h*p.z))}}return l.push(e[e.length-1].clone()),l}function e0(e,s,t,l,a,r=Math.random){const o=[],c=Math.round(t*26),f=r()*6.28;for(let u=0;u<=c;u++){const i=u/c,v=f+i*t*Math.PI*2,p=e-(e-s)*i;o.push(y(Math.cos(v)*p,l+a+a*.25*Math.sin(v*2+i*9)*(1-i),Math.sin(v)*p))}return o}function t0(e,s,t,l,a=0,r=.35){const o=[],c=Math.round(l*18),f=e+s*.9;for(let u=0;u<=c;u++){const i=u/c,v=a+i*l*Math.PI*2;o.push(y(Math.cos(v)*f,t+i*l*s*2.15,Math.sin(v)*f))}if(r>0){const u=a+l*Math.PI*2,i=o[o.length-1],v=-Math.sin(u),p=Math.cos(u);for(let N=1;N<=6;N++){const h=N/6;o.push(y(i.x+(v*.06+Math.cos(u)*.05)*h,i.y-r*h*h,i.z+(p*.06+Math.sin(u)*.05)*h))}}return o}function a0(e,s,t,l,a){const r=[],o=Math.round(l*40),c=e+s*.75;for(let f=0;f<=o;f++){const u=f/o,i=u*l*Math.PI*2;r.push(y(s*Math.sin(2*i),t+u*l*a*2.2,c*Math.sin(i)))}return r}function o0(e,s=.012,t=Math.random,l=16){const a=new m.CylinderGeometry(e-s,e,s,l,1,!1);return a.translate(0,-s/2,0),F(a,t,e)}function s0(e,s,t=.01,l=Math.random){const a=new m.CylinderGeometry(Math.SQRT1_2*(Math.min(e,s)-t*2),Math.SQRT1_2*Math.min(e,s),t,4,1,!1);return a.rotateY(Math.PI/4),a.scale(e/Math.min(e,s),1,s/Math.min(e,s)),a.translate(0,-t/2,0),a.computeVertexNormals(),F(a,l,Math.max(e,s)/2)}function F(e,s,t){const l=e.attributes.position,a=new Float32Array(l.count*2),r=s()*Math.PI*2,o=Math.cos(r),c=Math.sin(r),f=(s()-.5)*t*.35,u=(s()-.5)*t*.35;for(let i=0;i<l.count;i++){const v=l.getX(i)+f,p=l.getZ(i)+u;a[i*2]=v*o-p*c,a[i*2+1]=v*c+p*o}return e.setAttribute("uv",new m.BufferAttribute(a,2)),e}const r0=new m.Matrix4,O=new m.Euler,U=new m.Quaternion,K=y(),Y=y();function g(e,s=0,t=0,l=0,a=0,r=0,o=0,c=1,f=1,u=1){O.set(r,a,o,"YXZ"),U.setFromEuler(O);const i=new m.Matrix4().compose(K.set(s,t,l),U,Y.set(c,f,u));return e?e.clone().multiply(i):i}function E(e,s,t=.02,l=z.galv,a=w.GALV){e(new m.CylinderGeometry(t*.95,t*.95,t*.12,8),g(s,0,t*.06),l,a),e(new m.CylinderGeometry(t*.58,t*.58,t*.42,6),g(s,0,t*.12+t*.21),l,a),e(new m.CylinderGeometry(t*.2,t*.2,t*.25,6),g(s,0,t*.12+t*.42+t*.1),l,a)}function n0(e,s,t=z.iron){e(new m.CylinderGeometry(1,1,.014,18).scale(.085,1,.034),g(s,0,.007),t,w.IRON);for(const o of[-1,1]){const c=new m.CylinderGeometry(.017,.025,.052,12);c.scale(1,1,.75),e(c,g(s,o*.043,.014+.026,0,0,0,o*.12),t,w.IRON),E(e,g(s,o*.07,.014),.014,3815221,w.IRON)}const l=[];for(let o=0;o<=16;o++){const c=-.14+o/16*.28,f=Math.abs(c)/.14;l.push(new m.Vector2(o===0||o===16?.001:.011+.014*(1-f*f)+.003*Math.sqrt(Math.max(0,1-f)),c))}const a=new m.LatheGeometry(l,14);a.rotateZ(-Math.PI/2),a.scale(1,.85,1);const r=a.attributes.position;for(let o=0;o<r.count;o++){const c=r.getX(o),f=Math.abs(c)/.14;r.setY(o,r.getY(o)+.016*f*f*f*f)}a.computeVertexNormals(),e(a,g(s,0,.074),t,w.IRON)}function l0(e,s,t=.09,l=.3,a=z.iron){e(new m.BoxGeometry(.17,.016,2*t+.2),g(s,0,.008),a,w.PAINT);for(const r of[-1,1]){e(new m.CylinderGeometry(.048,.052,l-.03,16),g(s,0,(l-.03)/2+.016,r*t),a,w.PAINT),e(new m.CylinderGeometry(.064,.05,.03,16),g(s,0,l,r*t),a,w.PAINT),e(new m.TorusGeometry(.05,.006,6,18),g(s,0,.02,r*t,0,Math.PI/2),a,w.PAINT);for(const o of[-1,1])E(e,g(s,o*.062,.016,r*(t+.07)),.016,3815221,w.IRON)}e(new m.CylinderGeometry(.016,.016,2*t,10),g(s,0,l*.62,0,0,Math.PI/2),a,w.PAINT)}function c0(e,s){for(let r=0;r<8;r++){const o=new m.TorusGeometry(.3,.066,12,7,Math.PI/4);o.rotateZ(r*Math.PI/4-Math.PI/8),e(o,s,r%2?z.white:z.orange,w.PLASTIC)}const a=[];for(let r=0;r<=96;r++){const o=r/96,c=o*Math.PI*2+Math.PI/8*0,f=o*4%1,u=Math.sin(f*Math.PI),i=.3+.066+.012+.05*u;a.push(y(Math.cos(c)*i,Math.sin(c)*i-.03*u*Math.max(0,-Math.sin(c)*.5+.5),.004*Math.sin(o*40)))}e(D(a,.0085,6),s,z.rope,w.ROPE);for(let r=0;r<4;r++){const o=r*Math.PI/2;e(new m.TorusGeometry(.066+.004,.009,6,14),g(s,Math.cos(o)*.3,Math.sin(o)*.3,0,0,0,o).multiply(new m.Matrix4().makeRotationY(Math.PI/2)),z.rope,w.ROPE)}}function i0(e,s,t=.2,l=.16){const a=new m.TorusGeometry(t,l*.5,10,24);a.scale(1,1,1),e(a,s,z.rubber,w.RUBBER)}export{g as L,z as PC,w as PK,l0 as doubleBitt,a0 as fig8Pts,s0 as grainBoxCapGeo,o0 as grainCapGeo,t0 as helixPts,E as hexBolt,n0 as hornCleat,c0 as lifebuoy,$ as paintGeo,Q as propMaterial,e0 as ropeCoilPts,J as roundPath,Z as signMaterial,D as tubeGeo,i0 as tyre};
