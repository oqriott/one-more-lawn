import*as l from"three";import{makeRng as k}from"../../util/math.js";import{NOISE_GLSL as _}from"../gfx.js";import{printTex as q,PRINT as T}from"../tabletex.js";const F={w:.29,h:.38,R:.046};function G({w:i=F.w,h:s=F.h,nu:c=22,nv:B=28,R:h=F.R,seed:C=1}={}){const y=k(C),b=[y()*6,y()*6,y()*6,y()*6],E=[],R=[],U=[],H=(o,t)=>[(o-.5)*i,.0015*Math.sin(o*7+b[0])*Math.sin(t*5+b[1])+.004*Math.pow(Math.max(0,t-.85)/.15,2),(t-.5)*s],p=(o,t,a)=>{const e=Math.sin(o*127.1+t*311.7+a*74.7+C*13.1)*43758.5453;return e-Math.floor(e)},A=(o,t,a)=>{const e=Math.floor(o),r=Math.floor(t),n=Math.floor(a),u=o-e,m=t-r,v=a-n,g=u*u*(3-2*u),w=m*m*(3-2*m),j=v*v*(3-2*v),f=(S,x,M)=>S+(x-S)*M;return f(f(f(p(e,r,n),p(e+1,r,n),g),f(p(e,r+1,n),p(e+1,r+1,n),g),w),f(f(p(e,r,n+1),p(e+1,r,n+1),g),f(p(e,r+1,n+1),p(e+1,r+1,n+1),g),w),j)},N=(o,t,a)=>1-Math.abs(2*A(o,t,a)-1),K=(o,t)=>{let a=2*o-1+.06*Math.sin(t*7+b[2]),e=2*t-1+.06*Math.sin(o*6+b[3]),r=1-Math.abs(a)-Math.abs(e);if(r<0){const M=a;a=(1-Math.abs(e))*Math.sign(M||1),e=(1-Math.abs(M))*Math.sign(e||1)}const n=Math.hypot(a,e,r)||1,u=a/n,m=r/n,v=e/n,g=N(u*3.3+b[0],m*3.3,v*3.3),w=N(u*8.1,m*8.1+b[1],v*8.1),j=N(u*15+3,m*15,v*15+b[2]),f=A(u*1.4+5,m*1.4,v*1.4),S=A(o*4+9,t*5,.5),x=h*(.42+.16*S+.26*g+.11*w+.05*j)*(.8+.4*f);return[x*u*1.06,x*m*.88,x*v]};for(let o=0;o<=B;o++)for(let t=0;t<=c;t++){const a=t/c,e=o/B;E.push(...H(a,e)),R.push(...K(a,e)),U.push(a,e)}const z=[];for(let o=0;o<B;o++)for(let t=0;t<c;t++){const a=o*(c+1)+t,e=a+1,r=a+c+1,n=r+1;z.push(a,r,e,e,r,n)}const d=new l.BufferGeometry;d.setAttribute("position",new l.Float32BufferAttribute(E,3)),d.setAttribute("aBall",new l.Float32BufferAttribute(R,3)),d.setAttribute("uv",new l.Float32BufferAttribute(U,2)),d.setIndex(z),d.computeVertexNormals();const P=new l.BufferGeometry;return P.setAttribute("position",new l.Float32BufferAttribute(R,3)),P.setIndex(z),P.computeVertexNormals(),d.setAttribute("aBallN",P.attributes.normal),d.boundingSphere=new l.Sphere(new l.Vector3,Math.hypot(i,s)*.55),d}function D(i){const s=G(i);return s.setAttribute("position",s.attributes.aBall),s.setAttribute("normal",s.attributes.aBallN),s.deleteAttribute("aBall"),s.deleteAttribute("aBallN"),s.computeBoundingSphere(),s}function L({burn:i=!1}={}){const s=q(),c=new l.MeshStandardMaterial({map:s.map,side:l.DoubleSide,roughness:.9,metalness:0,envMapIntensity:.55}),B={uCrumple:{value:i?1:0},uTime:{value:0},uRA:{value:new l.Vector4(...T.newsA)},uRB:{value:new l.Vector4(...T.newsB)}};return c.userData.u=B,c.onBeforeCompile=h=>{Object.assign(h.uniforms,B),h.vertexShader=h.vertexShader.replace("#include <common>",`#include <common>
        uniform float uCrumple; varying vec2 vUvP; varying vec3 vBP; varying float vBurn; varying float vSeedP;
        ${i?"attribute float aBurn; attribute float aSeed;":"attribute vec3 aBall; attribute vec3 aBallN;"}
        ${_}`).replace("#include <beginnormal_vertex>",i?"#include <beginnormal_vertex>":`
        float ck = smoothstep(0.0, 1.0, uCrumple);
        vec3 objectNormal = normalize(mix(normal, aBallN, ck) + 1e-4);`).replace("#include <begin_vertex>",i?`
        vec3 transformed = vec3(position);
        float b = aBurn;
        transformed *= 1.0 - 0.4 * smoothstep(0.15, 0.78, b);
        transformed.y *= 1.0 - 0.55 * smoothstep(0.55, 1.0, b);
        transformed += normal * (wNoise(position.xz * 90.0 + aSeed * 3.0) - 0.5) * 0.014 * smoothstep(0.1, 0.65, b);
        vBurn = b; vBP = position; vSeedP = aSeed;
        // en el fuego no se estruja más: se usa un pedazo de la página a escala real (si no, la letra queda microscópica)
        vUvP = uv * vec2(0.42, 0.36) + vec2(fract(aSeed * 0.37) * 0.55, fract(aSeed * 0.71) * 0.6);`:`
        vec3 transformed = mix(position, aBall, ck);
        // arrugas que aparecen en el medio del estrujón
        float wr = sin(3.14159 * ck);
        transformed += objectNormal * (wNoise(uv * vec2(26.0, 34.0)) - 0.5) * 0.02 * wr;
        vBurn = 0.0; vBP = transformed; vSeedP = 0.0; vUvP = uv;`),h.fragmentShader=h.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec4 uRA; uniform vec4 uRB; uniform float uTime; uniform float uCrumple; varying vec2 vUvP; varying vec3 vBP; varying float vBurn; varying float vSeedP;
        ${_}`).replace("#include <map_fragment>",`
        // la hoja es una página entera: la mitad de arriba muestra la tapa (región A, que termina en el doblez del medio) y la
        // de abajo los clasificados (B); del otro lado, al revés (la hoja se arma con v al revés que el atlas)
        float hv = (1.0 - vUvP.y) * 2.0; bool topH = hv >= 1.0; float lv = topH ? hv - 1.0 : hv;
        vec4 RF = topH ? uRA : uRB, RK = topH ? uRB : uRA;
        vec2 ruv = gl_FrontFacing ? vec2(mix(RF.x, RF.z, vUvP.x), mix(RF.y, RF.w, lv)) : vec2(mix(RK.x, RK.z, 1.0 - vUvP.x), mix(RK.y, RK.w, lv));
        diffuseColor *= texture2D(map, ruv);
        diffuseColor.rgb *= mix(1.0, 0.82, uCrumple);   // estrujado: los pliegues se hacen sombra entre sí
        vec3 paperE = vec3(0.0);
        ${i?`
        {
          float nB = wFbm(vBP.xz * 26.0 + vBP.y * 19.0 + vSeedP * 5.0);
          float hgt = clamp(vBP.y / 0.09 + 0.5, 0.0, 1.0);
          float front = vBurn * 1.75 - hgt * 0.45 - nB * 0.55;
          float charred = smoothstep(0.0, 0.03, front);
          float scorch = smoothstep(-0.2, 0.0, front);
          float band = smoothstep(-0.05, 0.0, front) * (1.0 - smoothstep(0.0, 0.06, front));
          float ashA = smoothstep(0.6, 0.86, vBurn);
          vec3 c = diffuseColor.rgb;
          // (asado-juego 2026-10-02) papel de diario (no blanco puro) + sombra entre pliegues y abajo, para que se lea como bollo
          float fold = 0.78 + 0.22 * smoothstep(0.25, 0.75, wNoise(vBP.xz * 140.0 + vBP.y * 120.0 + vSeedP * 7.0));
          c *= vec3(0.86, 0.84, 0.78) * fold * mix(0.55, 1.0, hgt);
          c = mix(c, c * vec3(0.7, 0.48, 0.24), scorch * 0.9);
          c = mix(c, vec3(0.025, 0.022, 0.02), charred);
          c = mix(c, vec3(0.4, 0.395, 0.38) * (0.65 + 0.5 * wNoise(vBP.xz * 220.0)), ashA * charred);
          diffuseColor.rgb = c;
          float creep = smoothstep(0.86, 0.98, 1.0 - abs(wNoise(vBP.xz * 70.0 + vBP.y * 50.0 + uTime * 0.7 + vSeedP) * 2.0 - 1.0)) * charred * (1.0 - smoothstep(0.5, 0.85, vBurn));
          paperE = vec3(1.0, 0.3, 0.04) * (band * 3.2 * (1.0 - ashA) + creep * 2.2) * step(0.004, vBurn);
          if (vBurn > 0.78 && nB < (vBurn - 0.78) * 5.0) discard;
        }`:""}`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += paperE;`)},c.customProgramCacheKey=()=>"asadoPaper"+(i?"B":"S"),c}export{F as SHEET,D as ballGeometry,L as paperMaterial,G as sheetGeometry};
