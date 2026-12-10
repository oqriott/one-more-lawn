import*as n from"three";import{skinUniforms as g}from"../../../player/skintex.js";import{E as h}from"./body.js";import{makeSkinMaterial as x}from"../../../player/materials.js";const o=t=>{const e=new n.Color(t);return`vec3(${e.r.toFixed(4)}, ${e.g.toFixed(4)}, ${e.b.toFixed(4)})`},p=t=>Number(t).toFixed(4),k=`vec3(${p(h[0])}, ${p(h[1])}, ${p(h[2])})`,S=`
uniform highp sampler3D uN3; uniform sampler2D uSkinD;
float vnoise(vec3 p) { return texture(uN3, p * 0.0625).r; }
float fbm3(vec3 p) { return texture(uN3, p * 0.0625).g; }
vec3 bumpN(vec3 pos, vec3 n, float h, float fd) {
  vec3 sx = dFdx(pos), sy = dFdy(pos);
  vec3 r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1) * fd;
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  return normalize(abs(det) * n - grad);
}
float fline(float d, float w, float fw) { float W = max(w, fw * 0.7); return (w / W) * (1.0 - smoothstep(W * 0.6, W * 1.5, abs(d))); }
`,$=`
float gSkin = 1.0;
void RE_Direct_Chq(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
  float ndl = dot(geometryNormal, directLight.direction);
  float w = 0.26 * gSkin + 0.12;
  float lam = clamp(ndl, 0.0, 1.0);
  float wrapd = clamp((ndl + w) / (1.0 + w), 0.0, 1.0);
  vec3 sss = mix(vec3(1.0), vec3(0.95, 0.52, 0.38), gSkin) * max(wrapd - lam, 0.0);
  reflectedLight.directDiffuse += directLight.color * (lam + sss) * BRDF_Lambert(material.diffuseColor);
  reflectedLight.directSpecular += directLight.color * lam * BRDF_GGX(directLight.direction, geometryViewDir, geometryNormal, material);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Chq
`;function f({key:t,frag:e,vertHead:a="",vertBody:l="",fragHead:r="",attrs:m="",uniforms:d={},skin:i=!0,params:s={}}){const c=new n.MeshStandardMaterial({color:16777215,roughness:.6,metalness:0,...s}),v={uN3:g.uN3,uSkinD:g.uSkinD,...d};return c.userData.uniforms=v,c.customProgramCacheKey=()=>"chq_"+t,c.onBeforeCompile=u=>{Object.assign(u.uniforms,v),u.vertexShader=u.vertexShader.replace("#include <common>",`#include <common>
        ${m}
        varying vec3 vP; varying vec3 vN;
        ${a}`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vP = position; vN = normal;
        ${l}`),u.fragmentShader=u.fragmentShader.replace("#include <common>",`#include <common>
        varying vec3 vP; varying vec3 vN;
        ${S}
        ${r}`).replace("#include <lights_physical_pars_fragment>",`#include <lights_physical_pars_fragment>
        ${i?$:""}`).replace("#include <color_fragment>",`#include <color_fragment>
        vec3 P = vP; vec3 Nr = normalize(vN);
        float bumpH = 0.0; float rough = 0.6; float skinAmt = 1.0;
        float big = fbm3(P * 38.0);
        float fwp = length(fwidth(P));
        float lodF = 1.0 - smoothstep(0.0005, 0.0018, fwp);
        float lodM = 1.0 - smoothstep(0.0016, 0.0055, fwp);
        vec3 col = vec3(0.5);
        ${e}
        diffuseColor.rgb = col;
        ${i?"gSkin = skinAmt;":""}`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = clamp(rough, 0.15, 1.0);`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        normal = bumpN(-vViewPosition, normal, bumpH * 2.5, faceDirection);`)},c}const b=t=>`
vec3 skinCol(vec3 P, vec3 Nr, float big, float lodM, inout float bumpH) {
  vec3 s = ${o(t)} * (0.9 + 0.2 * big);
  s *= 0.95 + 0.1 * fbm3(P * 22.0 + 3.0);
  float top = smoothstep(-0.2, 0.8, Nr.y);
  s = mix(s, s * vec3(1.06, 0.93, 0.88), top * 0.25);                                   // más tostado arriba
  s = mix(s, s * vec3(0.85, 0.72, 0.62), smoothstep(0.66, 0.78, fbm3(P * 70.0 + 9.0)) * 0.25 * lodM); // manchitas
  vec4 det = texture(uSkinD, P.xy * 40.0 + P.z * 17.0);
  bumpH += (det.g - 0.5) * 0.000025 + (det.r - 0.5) * 0.00002;
  return s;
}
`,w=[1,.94,.88],M=`vec3(${w.map(t=>t.toFixed(3)).join(", ")})`;function y(t,e,a=""){const l=t.onBeforeCompile;return t.onBeforeCompile=r=>{l(r),r.fragmentShader=r.fragmentShader.replace(`${o(7167574)}, beard * 0.45`,`${o(3945778)}, beard * 0.5`).replace(`${o(12103846)}, beard * stub * 0.6`,`${o(854537)}, beard * stub * 0.75`).replace(`mix(${o(6972766)}, ${o(11841189)}, strands)`,`mix(${o(723208)}, ${o(2761760)}, strands)`).replace("clamp(red, 0.0, 1.0) * 0.45","clamp(red, 0.0, 1.0) * 0.12").replace("col *= 1.0 - rh * nape * 0.22 * lodM;","col *= 1.0 - rh * nape * 0.04 * lodM;").replace(`col = mix(col, ${o(10243128)}, nape * 0.35);`,"").replace("smoothstep(0.45, 0.8, hs.a))","smoothstep(0.45, 0.8, hs.a) * 0.06)").replace(`col = mix(col, ${o(4074014)}, kera * 0.55);`,"").replace("diffuseColor.rgb = col;",`col *= ${M}; ${a} diffuseColor.rgb = col;`)},t.customProgramCacheKey=()=>"chq2_"+e,t}function H(t){return y(x({variant:"arm",mirror:t}),"arm"+t)}function R({jaw:t=!0}={}){const e=x({variant:"head"}),a={uJaw:{value:0}};e.userData.uniforms.uJaw=a.uJaw;const l=e.onBeforeCompile;return e.onBeforeCompile=r=>{l(r),r.uniforms.uJaw=a.uJaw,t&&(r.vertexShader=r.vertexShader.replace("attribute vec4 aTags;","attribute vec4 aTags; uniform float uJaw; varying float vMouth;").replace("vTags = aTags;",`vTags = aTags;
          vec3 rp = position - ${k};
          float below = smoothstep(-0.07, -0.078, rp.y) * smoothstep(0.075, 0.04, abs(rp.x)) * smoothstep(0.07, 0.0, rp.z + 0.01);
          float dn = below * (1.0 - smoothstep(-0.12, -0.15, rp.y));
          transformed.y -= uJaw * 0.009 * dn; transformed.z += uJaw * 0.002 * dn;
          vMouth = uJaw * smoothstep(0.005, 0.0, abs(rp.y + 0.0715)) * smoothstep(0.018, 0.011, abs(rp.x)) * step(rp.z, -0.014);`),r.fragmentShader=r.fragmentShader.replace("varying vec3 vRest;","varying float vMouth; varying vec3 vRest;"))},y(e,t?"head":"lid",t?"col = mix(col, vec3(0.05, 0.02, 0.02), clamp(vMouth * 2.5, 0.0, 1.0));":"")}function D(){return f({key:"eye2",skin:!1,params:{roughness:.08},frag:`
      vec3 d = normalize(P);
      float a = acos(clamp(-d.z, -1.0, 1.0));                      // ángulo desde el frente
      float ang = atan(d.y, d.x);
      vec3 scl = ${o(13221806)} * (0.92 + 0.1 * fbm3(P * 900.0));
      scl = mix(scl, ${o(12151388)}, smoothstep(0.75, 1.2, a) * 0.35);           // se pone colorada hacia los costados
      float vein = smoothstep(0.62, 0.7, vnoise(vec3(ang * 6.0, a * 30.0, 1.0))) * smoothstep(0.7, 1.1, a);
      scl = mix(scl, ${o(10502208)}, vein * 0.4);
      float fib = 0.7 + 0.3 * vnoise(vec3(ang * 22.0, a * 40.0, 3.0));
      vec3 iris = ${o(3810324)} * fib * (0.8 + 0.5 * smoothstep(0.42, 0.2, a));
      iris = mix(iris, iris * 0.45, smoothstep(0.4, 0.5, a));                     // anillo de afuera
      col = mix(iris, scl, smoothstep(0.49, 0.53, a));
      col = mix(vec3(0.012), col, smoothstep(0.17, 0.2, a));                     // pupila
      rough = 0.06;
      bumpH += smoothstep(0.55, 0.0, a) * 0.0003;`})}function z({gloss:t=.45,color:e=1446157,freq:a=1500}={}){return f({key:`hair2_${t}_${a}_${e}`,skin:!1,attrs:"attribute vec2 aHair; varying vec2 vH;",vertBody:"vH = aHair;",fragHead:"varying vec2 vH;",frag:`
      float u = vH.x, w = vH.y;
      float jit = (vnoise(vec3(u * 600.0, w * 30.0, 2.0)) - 0.5) * 0.8;
      float st = sin((u + jit * 0.002) * ${p(a)} * 6.2832);
      float fw = fwidth(u) * ${p(a)};
      float amp = 1.0 - smoothstep(0.25, 0.7, fw);
      float clump = vnoise(vec3(u * 220.0, w * 12.0, 5.0));
      col = ${o(e)} * (0.75 + 0.5 * clump) * (1.0 + st * 0.22 * amp);
      col *= 0.85 + 0.3 * fbm3(P * 60.0);
      rough = ${p(t)} + (1.0 - amp) * 0.15 + (st * 0.5 + 0.5) * 0.12 * amp;
      bumpH += st * 0.00012 * amp + (clump - 0.5) * 0.0004;
      skinAmt = 0.0;`})}function N(t){const e=document.createElement("canvas");e.width=128,e.height=128;const a=e.getContext("2d");a.fillStyle="#000",a.fillRect(0,0,128,128),a.fillStyle="#fff",a.font='bold 96px "Arial Narrow", Arial, sans-serif',a.textAlign="center",a.textBaseline="middle",a.fillText(t,64,70);const l=new n.CanvasTexture(e);return l.colorSpace=n.NoColorSpace,l}const P=`
vec3 jersey(vec3 P, float bands, float fwp, inout float bumpH) {
  float b = smoothstep(0.47, 0.53, abs(fract(bands) - 0.5) * 2.0);
  vec3 c = mix(${o(14933455)}, ${o(8368340)}, b);
  c *= 0.94 + 0.1 * fbm3(P * 14.0);
  c = mix(c, c * vec3(0.95, 0.92, 0.82), smoothstep(0.45, 0.8, fbm3(P * 5.0 + 2.0)) * 0.6);
  float lodF = 1.0 - smoothstep(0.0003, 0.0009, fwp);
  float mesh = sin(P.x * 2600.0) * sin(P.y * 2600.0 + P.z * 1800.0);
  c *= 1.0 - (mesh * 0.5 + 0.5) * 0.07 * lodF;
  bumpH += mesh * 0.00004 * lodF + (fbm3(P * 30.0) - 0.5) * 0.0004;
  return c;
}`;function F(t=9068104){return f({key:"torso2",uniforms:{uNum:{value:N("10")}},fragHead:P+b(t)+"uniform sampler2D uNum;",frag:`
      float ax = abs(P.x);
      float front = smoothstep(0.1, 0.02, P.z);
      float ang = atan(P.x, -(P.z - 0.1));
      float rr = length(vec2(P.x, (P.z - 0.128) * 1.05));
      float neckR = 0.071 + 0.014 * smoothstep(0.0, -0.08, P.z - 0.128);
      float open = (1.0 - smoothstep(neckR - 0.002, neckR + 0.002, rr)) * smoothstep(1.355, 1.365, P.y + 0.02 * front);
      float cloth = 1.0 - open;
      float band = (1.0 - smoothstep(0.009, 0.0105, rr - neckR)) * smoothstep(1.3, 1.33, P.y) * cloth;
      float hemY = 0.885 + 0.05 * front + 0.012 * sin(ang * 3.0) + 0.01 * (fbm3(P * 9.0) - 0.5);
      cloth *= smoothstep(hemY - 0.002, hemY + 0.002, P.y);
      band = max(band, (1.0 - smoothstep(0.009, 0.011, abs(P.y - hemY - 0.01))) * cloth);
      vec3 skin = skinCol(P, Nr, big, lodM, bumpH);
      float nav = length(vec2(P.x, (P.y - 0.905) * 1.3));
      skin *= 1.0 - (1.0 - smoothstep(0.004, 0.009, nav)) * 0.45 * front;
      bumpH -= (1.0 - smoothstep(0.003, 0.008, nav)) * 0.0014 * front;
      vec4 hs = texture(uSkinD, P.yx * vec2(-22.0, 22.0));
      skin = mix(skin, vec3(0.05, 0.04, 0.035), hs.b * smoothstep(0.035, 0.0, ax) * 0.6 * lodM);
      float sb = 0.0;
      vec3 cl = jersey(P, ang * 0.2 / 0.13 + 0.5, fwp, sb);
      vec2 nuv = vec2(-P.x / 0.17 + 0.5, (P.y - 1.03) / 0.17);
      if (P.z > 0.18 && nuv.x > 0.0 && nuv.x < 1.0 && nuv.y > 0.0 && nuv.y < 1.0) {
        float nm = texture2D(uNum, vec2(nuv.x, 1.0 - nuv.y)).r * smoothstep(0.35, 0.6, fbm3(P * 60.0) + 0.25);
        cl = mix(cl, ${o(1845850)}, nm * 0.9);
      }
      cl = mix(cl, ${o(2768250)}, band);
      float spill = smoothstep(0.66, 0.74, fbm3(P * 13.0 + 7.0)) * front;
      cl = mix(cl, cl * vec3(0.82, 0.74, 0.6), spill * 0.5);
      float fold = sin(P.y * 150.0 + 3.0 * fbm3(P * 12.0)) * (0.6 * smoothstep(0.13, 0.18, ax) * smoothstep(1.1, 0.95, P.y));
      sb += fold * 0.0008;
      col = mix(skin, cl, cloth);
      skinAmt = 1.0 - cloth;
      rough = mix(0.55, 0.82, cloth);
      bumpH = mix(bumpH, sb, cloth);`})}function E(){return f({key:"sleeve2",skin:!1,fragHead:P,params:{side:n.DoubleSide},frag:`
      float ang = atan(P.z, P.y);
      float sb = 0.0;
      col = jersey(vec3(ang * 0.02, P.x, 0.0), ang * 0.065 / 0.13 * 2.0, fwp, sb);
      col = mix(col, ${o(2768250)}, smoothstep(0.156, 0.158, P.x));
      if (!gl_FrontFacing) col *= 0.45;
      rough = 0.82; bumpH = sb; skinAmt = 0.0;`})}function B(t=9068104){return f({key:"legs2",fragHead:b(t),frag:`
      float ax = abs(P.x);
      float shortM = 1.0 - smoothstep(-0.325, -0.34, P.z) * smoothstep(0.86, 0.8, P.y);
      vec3 sh = ${o(1316121)} * (0.9 + 0.2 * fbm3(P * 20.0));
      // (junta 2026-10-22) en el MUSLO (sentado, va para adelante: z < 0) la tira es la línea del costado (donde la tela mira derecho
      // para afuera); antes era el plano |x| = 0,205, que rozaba el costado del muslo y dibujaba un óvalo blanco raro (se veía desde la
      // ventanilla y desde adentro). Sentado, la cadera no se ve: ahí no va.
      float tiraM = smoothstep(0.075, 0.045, abs(Nr.y)) * smoothstep(0.7, 0.85, Nr.x * sign(P.x)) * smoothstep(-0.06, -0.12, P.z);
      sh = mix(sh, ${o(14211284)}, 0.9 * tiraM);
      vec3 sk = skinCol(P, Nr, big, lodM, bumpH);
      vec4 hs = texture(uSkinD, P.zx * vec2(25.0, 25.0));
      sk = mix(sk, vec3(0.05, 0.04, 0.035), hs.b * 0.7 * lodM);
      float sock = smoothstep(0.565, 0.55, P.y);
      vec3 so = ${o(14275784)} * (0.9 + 0.08 * sin(atan(P.x - sign(P.x) * 0.12, P.z + 0.47) * 40.0));
      col = mix(sk, so, sock);
      col = mix(col, sh, shortM);
      rough = mix(0.55, 0.85, max(shortM, sock));
      skinAmt = (1.0 - shortM) * (1.0 - sock);`})}function L(){return f({key:"beanie",skin:!1,attrs:"attribute vec2 aKnit; varying vec2 vK;",vertBody:"vK = aKnit;",fragHead:"varying vec2 vK;",frag:`
      float hgt = vK.x, arc = vK.y;
      float cuff = 1.0 - smoothstep(0.032, 0.036, hgt);
      float rib = sin(arc * 6.2832 / 0.0055);                                    // acanalado (1 x 1)
      float fw = fwidth(arc) / 0.0055;
      float ra = 1.0 - smoothstep(0.3, 0.8, fw);
      // los puntos: cada costilla es una columna de "v"
      float st = sin(hgt * 6.2832 / 0.0042 + abs(fract(arc / 0.0055) - 0.5) * 6.0);
      float sa = 1.0 - smoothstep(0.3, 0.8, fwidth(hgt) / 0.0042);
      col = ${o(1845058)} * (0.92 + 0.16 * fbm3(P * 20.0));
      col = mix(col, ${o(2898524)}, smoothstep(0.55, 0.85, fbm3(P * 90.0)) * 0.35);       // pelusa / pelotitas
      col = mix(col, col * vec3(1.12, 1.1, 1.05), smoothstep(0.08, 0.16, hgt) * 0.4);          // desteñido arriba (sol)
      col *= 1.0 - (rib * 0.5 + 0.5) * 0.22 * ra - (st * 0.5 + 0.5) * 0.08 * sa * ra;
      // el pliegue del doblez (sombra) y el borde de abajo
      float fold = 1.0 - smoothstep(0.0, 0.004, abs(hgt - 0.035));
      col *= 1.0 - fold * 0.35;
      col *= 1.0 - (1.0 - smoothstep(0.0, 0.003, hgt)) * 0.25;
      rough = 0.97;
      bumpH += rib * 0.00045 * ra + st * 0.00012 * sa + fold * -0.0012 + (fbm3(P * 150.0) - 0.5) * 0.0003;`})}function K(){return f({key:"shoe2",skin:!1,attrs:"attribute vec4 aTags; varying vec4 vTags;",vertBody:"vTags = aTags;",fragHead:"varying vec4 vTags;",frag:`
      col = ${o(13617336)} * (0.85 + 0.25 * fbm3(P * 30.0));
      col = mix(col, col * vec3(0.7, 0.62, 0.5), smoothstep(0.5, 0.8, fbm3(P * 12.0 + 3.0)) * 0.5);
      col = mix(col, ${o(11577496)}, vTags.x);
      col = mix(col, ${o(14867920)}, vTags.y);
      rough = 0.8;`})}function J(){const t=document.createElement("canvas");t.width=t.height=256;const e=t.getContext("2d"),a=["#a83a2c","#e0b040","#3d6a8a","#6a8a3a","#d8cfb8","#8a3a6a"];for(let r=0;r<4;r++)for(let m=0;m<4;m++){const d=r*64,i=m*64;e.fillStyle="#1c1814",e.fillRect(d,i,64,64);for(let s=0;s<4;s++){e.fillStyle=a[(r*3+m*2+s)%a.length];const c=5+s*7;e.fillRect(d+c,i+c,64-2*c,64-2*c)}e.fillStyle="rgba(0,0,0,0.35)";for(let s=0;s<64;s+=4)e.fillRect(d+s,i,1,64),e.fillRect(d,i+s,64,1)}const l=new n.CanvasTexture(t);return l.colorSpace=n.SRGBColorSpace,l.wrapS=l.wrapT=n.RepeatWrapping,l.anisotropy=4,new n.MeshStandardMaterial({map:l,roughness:.95})}function j(){const t=document.createElement("canvas");t.width=512,t.height=224;const e=t.getContext("2d"),a=e.createLinearGradient(0,0,512,0);a.addColorStop(0,"#d9a066"),a.addColorStop(.5,"#e8c08a"),a.addColorStop(1,"#c98a52"),e.fillStyle=a,e.fillRect(0,0,512,224),e.strokeStyle="#7a4a26",e.lineWidth=6,e.strokeRect(10,10,492,204),e.lineWidth=1.5;for(let r=0;r<40;r++)e.strokeStyle=`rgba(122,74,38,${.15+.1*(r%3)})`,e.beginPath(),e.arc(380,112,20+r*3.2,0,7),e.stroke();e.fillStyle="#f2dcb4",e.beginPath(),e.ellipse(380,112,70,80,0,0,7),e.fill(),e.fillStyle="#6a3c1e",e.beginPath(),e.ellipse(380,118,30,22,-.2,0,7),e.fill(),e.beginPath(),e.arc(404,98,13,0,7),e.fill(),e.beginPath(),e.moveTo(414,96),e.lineTo(432,92),e.lineTo(414,101),e.fill(),e.fillRect(372,136,3,18),e.fillRect(384,136,3,18),e.fillStyle="#5a3018",e.font="bold 92px Georgia, serif",e.textBaseline="alphabetic",e.fillText("1000",34,120),e.font="bold 34px Georgia, serif",e.fillText("PESOS",40,176),e.font="bold 30px Georgia, serif",e.fillText("1000",430,52);for(let r=0;r<900;r++)e.fillStyle=`rgba(60,35,20,${Math.random()*.12})`,e.fillRect(Math.random()*512,Math.random()*224,2,2);e.strokeStyle="rgba(90,60,30,0.35)",e.lineWidth=2,e.beginPath(),e.moveTo(256,0),e.lineTo(250,224),e.stroke();const l=new n.CanvasTexture(t);return l.colorSpace=n.SRGBColorSpace,l.anisotropy=8,l}export{w as TINT,H as armMaterial,L as beanieMaterial,j as billTexture,J as cushionMaterial,D as eyeMaterial,z as hairMaterial,R as headMaterial,B as legsMaterial,K as shoeMaterial,E as sleeveMaterial,F as torsoMaterial};
