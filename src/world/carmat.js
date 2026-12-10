import*as e from"three";import{noise as b}from"./textures.js";import{patchWind as x,a2cFragment as y}from"./gfx.js";import*as p from"./cartex.js";const P="varying vec3 vWP; varying vec3 vWN;",z="vWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);",S=`
uniform mat4 uCarInv; uniform sampler2D uNoise;
varying vec3 vWP; varying vec3 vWN;
vec3 cpLP; vec3 cpLN; vec3 cpBW;
void cpSetup() {
  cpLP = (uCarInv * vec4(vWP, 1.0)).xyz;
  cpLN = normalize(mat3(uCarInv) * normalize(vWN));
  cpBW = pow(abs(cpLN), vec3(4.0)); cpBW /= (cpBW.x + cpBW.y + cpBW.z);
}
vec4 cpTri(float s) {
  return texture2D(uNoise, cpLP.zy * s) * cpBW.x + texture2D(uNoise, cpLP.xz * s) * cpBW.y + texture2D(uNoise, cpLP.xy * s) * cpBW.z;
}
`;function f(o,c,r,s){return o.onBeforeCompile=a=>{Object.assign(a.uniforms,r),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
`+P).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
`+z),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
`+S);for(const[n,l]of s)a.fragmentShader=a.fragmentShader.replace(n,l)},o.customProgramCacheKey=()=>c,o}const C=`
float cpGap(vec3 p, vec3 n) {
  float d = 1.0;
  if (abs(n.x) > 0.4) {
    float yIn = step(0.255, p.y) * step(p.y, 0.893);
    d = min(d, mix(1.0, abs(p.z + 0.795), yIn));                       // puerta delantera (frente)
    d = min(d, mix(1.0, abs(p.z - 0.305), yIn));                       // entre puertas
    d = min(d, mix(1.0, abs(p.z - 1.12), step(0.62, p.y) * step(p.y, 0.893)));  // puerta trasera (atrás)
    float ra = abs(length(vec2(p.z - 1.36, p.y - 0.27)) - 0.445);      // vuelta alrededor del pasarruedas
    d = min(d, mix(1.0, ra, step(p.z, 1.12) * step(0.255, p.y) * step(p.y, 0.63)));
    d = min(d, mix(1.0, abs(p.y - 0.258), step(-0.795, p.z) * step(p.z, 0.92)));  // bajo de las puertas
    d = min(d, mix(1.0, abs(length(vec2(p.z - 1.82, p.y - 0.78)) - 0.05), step(0.0, p.x)));  // tapa de nafta
  }
  if (n.y > 0.4) {
    d = min(d, mix(1.0, abs(p.z + 0.812), step(abs(p.x), 0.79) * step(p.y, 0.95)));  // capó contra el torpedo
    d = min(d, mix(1.0, abs(p.z - 1.47), step(abs(p.x), 0.79) * step(p.y, 0.95)));   // baúl
  }
  if (n.z > 0.4 && p.z > 2.0) {
    d = min(d, mix(1.0, abs(p.y - 0.80), step(abs(p.x), 0.79)));     // tapa del baúl, atrás
    d = min(d, mix(1.0, abs(abs(p.x) - 0.79), step(0.80, p.y)));
  }
  if (n.z < -0.4 && p.z < -2.0) d = min(d, mix(1.0, abs(p.y - 0.80), step(abs(p.x), 0.79)));  // borde del capó
  return d;
}
`;function _(o){const c=b().map,r={uCarInv:{value:o},uNoise:{value:c}},s=new e.MeshStandardMaterial({vertexColors:!0,roughness:.55,metalness:0,envMapIntensity:.85,side:e.DoubleSide});f(s,"carpaint2",r,[["#include <common>",`#include <common>
`+C],["#include <color_fragment>",`#include <color_fragment>
      cpSetup();
      vec4 nA = cpTri(0.45), nB = cpTri(2.3);
      vec3 P = cpLP, N = cpLN;
      float up = clamp(N.y, 0.0, 1.0), topF = smoothstep(0.55, 0.9, N.y), sideF = 1.0 - abs(N.y);
      vec3 paint = diffuseColor.rgb;
      bool painted = paint.r + paint.g + paint.b > 0.2;   // las piezas negras (rejillas, bajos) no se pintan
      bool fenderL = P.x < -0.45 && P.z < -0.80 && P.z > -2.3 && P.y < 0.95 && N.z > -0.6 && !(N.y > 0.5 && abs(P.x) < 0.79);
      bool doorL = P.x < -0.45 && P.z > -0.795 && P.z < 0.305 && P.y < 0.893 && P.y > 0.258;
      bool roof = P.y > 1.255 && N.y > 0.12 && abs(P.x) < 0.8 && P.z > -0.36 && P.z < 1.08;
      // desteñido: arriba y del lado del sol (oeste), a manchones
      vec3 sunD = normalize(vec3(-0.62, 0.42, 0.66));
      float sunF = clamp(dot(normalize(vWN), sunD), 0.0, 1.0);
      float fade = clamp(up * 0.85 + sunF * 0.35 + (nA.r - 0.5) * 0.9 + (nA.g - 0.5) * 0.3, 0.0, 1.0);
      if (fenderL) paint = mix(vec3(0.24, 0.235, 0.22), vec3(0.22, 0.075, 0.04), smoothstep(0.5, 0.68, nA.g) * 0.7);
      else if (doorL) paint *= vec3(0.80, 0.97, 1.10);
      float lum = dot(paint, vec3(0.3, 0.59, 0.11));
      if (!fenderL) paint = mix(paint, mix(paint, vec3(lum), 0.45) * 1.2 + vec3(0.025, 0.025, 0.02), fade * 0.6);
      paint *= 0.9 + 0.18 * nA.g + (nB.a - 0.5) * 0.05;
      // techo vinílico negro, cuarteado y pelado (abajo: chapa con antióxido y óxido)
      float vinylM = 0.0, peel = 0.0;
      if (roof) {
        vinylM = 1.0;
        float edge = smoothstep(0.66, 0.79, abs(P.x)) + smoothstep(-0.2, -0.33, P.z) + smoothstep(0.95, 1.06, P.z);
        peel = smoothstep(0.6, 0.66, nA.r * 0.75 + nA.g * 0.45 + edge * 0.35 - 0.1);
        vec3 vin = vec3(0.05, 0.046, 0.04) * (0.8 + 0.4 * nB.g);
        vin = mix(vin, vec3(0.17, 0.16, 0.14), up * 0.55 * (0.5 + 0.5 * nA.r));
        vin *= 1.0 - smoothstep(0.62, 0.7, nB.b) * 0.5;          // cuarteado
        vec3 under = mix(vec3(0.26, 0.24, 0.21), vec3(0.30, 0.12, 0.045), smoothstep(0.45, 0.65, nB.r));
        float lip = smoothstep(0.52, 0.6, nA.r * 0.75 + nA.g * 0.45 + edge * 0.35 - 0.1) * (1.0 - peel); // borde levantado
        paint = mix(vin * (1.0 + lip * 1.5), under, peel);
      }
      // juntas de chapa
      float gd = cpGap(P, N);
      float aa = max(fwidth(gd), 1e-4);
      float gap = 1.0 - smoothstep(0.0024 - aa, 0.0024 + aa, gd);
      float gapNear = 1.0 - smoothstep(0.0, 0.05, gd);
      // dónde se pica la chapa
      float dArch = min(length(vec2(P.z + 1.42, P.y - 0.27)), length(vec2(P.z - 1.36, P.y - 0.27))) - 0.40;
      float archR = (1.0 - smoothstep(0.0, 0.14, dArch)) * step(P.y, 0.75);
      float lowR = 1.0 - smoothstep(0.24, 0.40, P.y);
      float cowlR = (1.0 - smoothstep(0.0, 0.1, abs(P.z + 0.83))) * topF;
      float rwR = (1.0 - smoothstep(0.0, 0.09, abs(P.z - 1.43))) * topF;
      float endR = smoothstep(2.0, 2.26, abs(P.z)) * (1.0 - smoothstep(0.45, 0.85, P.y));
      float roofR = roof ? peel * 0.6 : 0.0;
      float prone = max(max(archR, lowR), max(max(cowlR, rwR) * 0.8, max(gapNear * 0.5, max(endR * 0.7, roofR))));
      float rn = nA.g * 0.42 + nB.r * 0.38 + nB.g * 0.22 + nA.r * 0.18;
      float blister = smoothstep(0.78, 0.86, nA.a * 0.55 + nB.r * 0.5);
      float rs = rn + prone * 0.42 + blister * 0.18;
      float rustAmt = smoothstep(0.86, 0.93, rs) * (painted ? 1.0 : 0.0);
      float halo = smoothstep(0.76, 0.88, rs) * (1.0 - rustAmt);
      float deep = smoothstep(1.0, 1.05, rs) * step(P.y, 0.42);
      vec3 rc = mix(vec3(0.34, 0.13, 0.045), vec3(0.12, 0.05, 0.022), smoothstep(0.3, 0.75, nB.b));
      rc = mix(rc, vec3(0.48, 0.2, 0.06), smoothstep(0.72, 0.95, nB.a) * 0.5);
      if (painted) {
        paint = mix(paint, paint * vec3(0.78, 0.64, 0.52), halo * 0.75 * (1.0 - vinylM));
        // chorreaduras de óxido: pocas, debajo de la línea de las ventanas, de las manijas y de la tapa del baúl
        float su = (P.z + P.x);
        float st = texture2D(uNoise, vec2(su * 1.6, P.y * 0.1)).r;
        float sMask = smoothstep(0.55, 0.75, texture2D(uNoise, vec2(su * 0.23 + 0.37, 0.71)).g);
        float stSrc = smoothstep(0.42, 0.86, P.y) * (1.0 - smoothstep(0.885, 0.9, P.y)) + smoothstep(0.6, 0.79, P.y) * step(2.1, P.z) * 0.8;
        float streak = smoothstep(0.64, 0.8, st) * sMask * stSrc * smoothstep(0.6, 0.95, sideF) * (1.0 - vinylM);
        paint = mix(paint, vec3(0.22, 0.1, 0.04), streak * 0.45);
        // barro salpicado abajo, algo de verdín del lado de la sombra
        float mud = (1.0 - smoothstep(0.22, 0.5, P.y)) * (0.45 + 0.55 * nB.g);
        paint = mix(paint, vec3(0.15, 0.115, 0.075), mud * 0.6);
        paint = mix(paint, vec3(0.08, 0.11, 0.05), (1.0 - smoothstep(0.22, 0.34, P.y)) * (1.0 - sunF) * smoothstep(0.5, 0.7, nA.r) * 0.5);
      }
      vec3 col = mix(paint, rc, rustAmt);
      col = mix(col, vec3(0.012, 0.009, 0.007), deep);
      // polvo y caca de pájaro arriba
      float dust = topF * (0.45 + 0.55 * nA.g) * (painted ? 1.0 : 0.4);
      col = mix(col, vec3(0.44, 0.39, 0.3), dust * 0.6);
      float poop = 0.0;
      {
        vec2 bq = P.xz / 0.29; vec2 bi = floor(bq); vec2 bf = fract(bq);
        float bh = fract(sin(dot(bi, vec2(127.1, 311.7))) * 43758.5453);
        if (bh > 0.93 && topF > 0.0) {
          vec2 bc = vec2(fract(bh * 13.7), fract(bh * 71.3)) * 0.5 + 0.25;
          float br = 0.05 + 0.09 * fract(bh * 5.13);
          float bd = length((bf - bc) * vec2(1.0, 0.75)) + (nB.b - 0.5) * 0.09 + (nB.a - 0.5) * 0.03;
          poop = (1.0 - smoothstep(br * 0.75, br, bd)) * topF;
          col = mix(col, mix(vec3(0.82, 0.81, 0.76), vec3(0.2, 0.19, 0.15), (1.0 - smoothstep(0.0, br * 0.4, bd)) * 0.7), poop);
        }
      }
      col *= 1.0 - gap * 0.88;
      diffuseColor.rgb = col;
      float cpRust = max(rustAmt, deep), cpDust = max(dust, poop), cpFade = fade, cpVinyl = vinylM * (1.0 - peel);`],["#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(0.38 + 0.45 * cpFade, 0.95, max(cpRust, cpDust * 0.85));
      roughnessFactor = mix(roughnessFactor, 0.72, cpVinyl);`]]);const a=new e.MeshStandardMaterial({vertexColors:!0,roughness:.22,metalness:1,envMapIntensity:1.1,side:e.DoubleSide});f(a,"carchrome",r,[["#include <color_fragment>",`#include <color_fragment>
      cpSetup();
      vec4 nA = cpTri(1.3), nB = cpTri(6.0);
      float topF = smoothstep(0.5, 0.9, cpLN.y);
      float spots = smoothstep(0.74, 0.84, nA.g * 0.5 + nB.r * 0.4 + nA.a * 0.18 + (0.55 - cpLP.y) * 0.22);
      vec3 rc = mix(vec3(0.32, 0.13, 0.045), vec3(0.11, 0.05, 0.02), nB.b);
      diffuseColor.rgb = mix(diffuseColor.rgb * (0.82 + 0.28 * nA.r), rc, spots);
      float dust = topF * (0.3 + 0.5 * nA.g);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.38, 0.3), dust * 0.55);
      float cpRust = spots, cpDust = dust, cpPit = nB.a;`],["#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
      roughnessFactor = mix(0.14 + 0.3 * nA.b + 0.15 * cpPit, 0.85, max(cpRust, cpDust * 0.8));`],["#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
      metalnessFactor = mix(1.0, 0.1, max(cpRust, cpDust * 0.7));`]]);const n=new e.MeshStandardMaterial({vertexColors:!0,roughness:.82,metalness:0,envMapIntensity:.5,side:e.DoubleSide});f(n,"carrubber",r,[["#include <color_fragment>",`#include <color_fragment>
      cpSetup();
      vec4 nA = cpTri(2.0);
      float topF = smoothstep(0.4, 0.9, cpLN.y);
      diffuseColor.rgb *= 0.8 + 0.4 * nA.g;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.13), topF * (0.3 + 0.4 * nA.r));`]]);const l=p.glass().map,i=new e.MeshStandardMaterial({map:l,color:16777215,roughness:.06,metalness:0,envMapIntensity:1.3,transparent:!0,premultipliedAlpha:!0,depthWrite:!1,side:e.DoubleSide});i.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("#include <map_fragment>",`
        vec4 gT = texture2D(map, vMapUv);
        if (gT.b > 0.5) discard;
        float cpDirt = clamp(gT.r * 1.2, 0.0, 1.0), cpCrack = gT.g;
        diffuseColor.rgb = mix(vec3(0.46, 0.42, 0.34), vec3(0.9, 0.92, 0.9), cpCrack);
        diffuseColor.a = clamp(0.05 + cpDirt * 0.86 + cpCrack * 0.55, 0.0, 0.96);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = mix(0.05, 0.9, cpDirt);`).replace("#include <opaque_fragment>","gl_FragColor = vec4(totalDiffuse * diffuseColor.a + totalEmissiveRadiance, diffuseColor.a); vec3 cpSpec = totalSpecular * (1.0 - cpDirt * 0.75);").replace("#include <premultiplied_alpha_fragment>","gl_FragColor.rgb += cpSpec;")},i.customProgramCacheKey=()=>"carglass";const m=p.atlas(),u=new e.MeshStandardMaterial({map:m.map,roughnessMap:m.mr,metalnessMap:m.mr,roughness:1,metalness:1,vertexColors:!0,alphaTest:.5,side:e.DoubleSide,envMapIntensity:1}),v=p.vinyl().map,g=new e.MeshStandardMaterial({map:v,vertexColors:!0,roughness:.78,metalness:0,envMapIntensity:.45,side:e.DoubleSide}),h=p.weeds().map,d=new e.MeshStandardMaterial({map:h,vertexColors:!0,alphaTest:.42,side:e.DoubleSide,roughness:.9,metalness:0,envMapIntensity:.3});return d.alphaToCoverage=!0,x(d,{amp:.14,key:"carweeds",onCompile:t=>{t.fragmentShader=t.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
normal = normalize(vNormal);`),t.fragmentShader=t.fragmentShader.replace("#include <alphatest_fragment>",`
        #ifdef USE_ALPHATEST
        diffuseColor.a = clamp((diffuseColor.a - alphaTest) / max(fwidth(diffuseColor.a), 1e-4) + 0.5, 0.0, 1.0);
        if (diffuseColor.a < 0.02) discard;
        #endif`),y(t)}}),{paint:s,chrome:a,rubber:n,glass:i,detail:u,interior:g,weeds:d}}export{_ as carMaterials};
