import*as e from"three";import{SHARED as I,NOISE_GLSL as V}from"../gfx.js";import{V3 as z,M as D,along as L,logGeo as O,rockGeo as Z,lagoBark as X}from"./artkit.js";import{heightAt as W}from"../layout.js";import{noise2 as Y}from"../../util/math.js";const $=`const mat3 FR = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);
float fH(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float fN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(fH(i), fH(i + vec3(1, 0, 0)), f.x), mix(fH(i + vec3(0, 1, 0)), fH(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(fH(i + vec3(0, 0, 1)), fH(i + vec3(1, 0, 1)), f.x), mix(fH(i + vec3(0, 1, 1)), fH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fF(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += a * fN(p); p = FR * p * 2.07 + 1.3; a *= 0.5; } return s / 0.875; }`;function at({scene:H,x:n,y:h,z:i,rnd:y,logs:T=[],soils:P=[]}){const l=(t,o)=>t+(o-t)*y(),k={uTime:I.uTime,uFlick:{value:1},uWind:I.uWind},S=new e.Group;S.name="lagoFogonFuego",H.add(S);const K={},x=[];{const s=[],m=[],b=[],w=[],p=[];s.push(n,h+.085,i),m.push(1),b.push(1),p.push(0,0);for(let f=1;f<=12;f++)for(let d=0;d<48;d++){const a=f/12,v=d/48*Math.PI*2,r=.8*a*(1+.06*Math.sin(v*3+1.3)+.04*Math.sin(v*7)),F=n+Math.cos(v)*r,c=i+Math.sin(v)*r;s.push(F,W(F,c)+.04+.05*(1-a*a)*(1-a)+.012*Y(F*9,c*9,77)*(1-a*.6),c),m.push(Math.max(0,1-a*1.6)),b.push(1),p.push(0,0)}for(let f=0;f<48;f++)w.push(0,1+(f+1)%48,1+f);for(let f=1;f<12;f++)for(let d=0;d<48;d++){const a=1+(f-1)*48+d,v=1+(f-1)*48+(d+1)%48,r=a+48,F=v+48;w.push(a,v,r,v,F,r)}const u=new e.BufferGeometry;u.setAttribute("position",new e.Float32BufferAttribute(s,3)),u.setAttribute("uv",new e.Float32BufferAttribute(p,2)),u.setAttribute("aHot",new e.Float32BufferAttribute(m,1)),u.setAttribute("aKind",new e.Float32BufferAttribute(b,1)),u.setIndex(w),u.computeVertexNormals(),x.push(u)}const A=(t,o,s,m,b,w=!1)=>{const{m:p,len:u}=L(t,o,l(0,6.28)),f=O(u,s,{seed:m,radial:9,split:w,taper:.1});f.applyMatrix4(p);const d=f.attributes.position,a=new Float32Array(d.count),v=new Float32Array(d.count);for(let r=0;r<d.count;r++)a[r]=b(d.getX(r),d.getY(r),d.getZ(r));f.setAttribute("aHot",new e.BufferAttribute(a,1)),f.setAttribute("aKind",new e.BufferAttribute(v,1)),x.push(f)},R=(t,o,s)=>Math.hypot(t-n,(o-h-.25)*.8,s-i),B=t=>(o,s,m)=>Math.min(1,Math.max(0,(t-R(o,s,m))/(t-.12)));for(const t of[-1,1]){const o=z(-.14*t,0,.18*t),s=.35,m=z(n+Math.cos(s)*.62+o.x,h+.07,i+Math.sin(s)*.62+o.z),b=z(n-Math.cos(s)*.6+o.x,h+.06,i-Math.sin(s)*.6+o.z);A(m,b,.065,11+t,B(.55))}for(let t=0;t<7;t++){const o=t/7*Math.PI*2+l(-.15,.15),s=l(.36,.46),m=z(n+Math.cos(o)*s,h+.05,i+Math.sin(o)*s),b=z(n+Math.cos(o+.4)*.05,h+l(.58,.7),i+Math.sin(o+.4)*.05);A(m,b,l(.032,.048),30+t,B(.62),y()<.6)}for(let t=0;t<16;t++){const o=y()*6.28,s=Math.sqrt(y())*.42,m=l(.03,.065),b=n+Math.cos(o)*s,w=i+Math.sin(o)*s,p=Z(500+t%7,{ws:7,hs:5,cuts:3,rough:.3,flat:.3,strata:0});p.deleteAttribute("color"),p.applyMatrix4(D(b,W(b,w)+.035+m*.2,w,y()*6,0,0,m*l(1,1.6),m*.7,m));const u=p.attributes.position.count;p.setAttribute("uv",new e.BufferAttribute(new Float32Array(u*2),2)),p.setAttribute("aHot",new e.BufferAttribute(new Float32Array(u).fill(l(.6,1)),1)),p.setAttribute("aKind",new e.BufferAttribute(new Float32Array(u).fill(2),1)),x.push(p)}for(const t of T){const o=t.attributes.position.count;t.setAttribute("aHot",new e.BufferAttribute(new Float32Array(o),1)),t.setAttribute("aKind",new e.BufferAttribute(new Float32Array(o),1)),x.push(t)}const E=[];for(const t of P){const o=t.attributes.position.count;t.attributes.uv||t.setAttribute("uv",new e.BufferAttribute(new Float32Array(o*2),2)),t.index==null&&t.setIndex([...Array(o).keys()]),t.setAttribute("aHot",new e.BufferAttribute(new Float32Array(o),1)),t.setAttribute("aKind",new e.BufferAttribute(new Float32Array(o).fill(3),1)),E.push(t)}const U=J(k),q=new e.Mesh(j(x),U);if(q.castShadow=!0,q.receiveShadow=!0,q.name="lagoFogonHogar",E.length){const t=new e.Mesh(j(E),U);t.receiveShadow=!0,t.name="lagoTierraCanteros",S.add(t)}S.add(q);{const t=[],o=[],s=[],m=[],b=[],w=(a,v,r,F,c,g,M,N,G)=>{const C=t.length/3;for(let _=0;_<4;_++)t.push(a,v,r),o.push(F,c,g),s.push(M,N,G),m.push(_&1,_>>1);b.push(C,C+1,C+3,C,C+3,C+2)},p=[[0,0,1.12,.55,0],[.05,-.04,.8,.42,.5]];for(let a=0;a<4;a++){const v=a/4*Math.PI*2+.3,r=l(.14,.26);p.push([Math.cos(v)*r,Math.sin(v)*r,l(.4,.66),l(.22,.32),y()])}for(let a=0;a<4;a++){const v=y()*6.28,r=l(.28,.4);p.push([Math.cos(v)*r,Math.sin(v)*r,l(.16,.26),l(.12,.18),y()])}p.forEach(([a,v,r,F,c],g)=>w(n+a,h+.06,i+v,F,r,0,c*17.3+g,g/p.length,0));for(let a=0;a<34;a++)w(n+l(-.15,.15),h+.25,i+l(-.15,.15),.022,.022,1,y(),l(.25,.6),l(1.4,3.2));for(let a=0;a<7;a++)w(n,h+.6,i,0,0,3,a/7,y(),0);{const r=t.length/3,F=(c,g)=>{const M=n+Math.cos(g)*c,N=i+Math.sin(g)*c;t.push(M,W(M,N)+.035,N),o.push(0,0,2),s.push(0,0,0),m.push(0,0)};F(0,0);for(let c=1;c<=6;c++)for(let g=0;g<32;g++)F(2.6*c/6,g/32*Math.PI*2);for(let c=0;c<32;c++)b.push(r,r+1+(c+1)%32,r+1+c);for(let c=1;c<6;c++)for(let g=0;g<32;g++){const M=r+1+(c-1)*32+g,N=r+1+(c-1)*32+(g+1)%32;b.push(M,N,M+32,N,N+32,M+32)}}const u=new e.BufferGeometry;u.setAttribute("position",new e.Float32BufferAttribute(t,3)),u.setAttribute("aSize",new e.Float32BufferAttribute(o,3)),u.setAttribute("aSeed",new e.Float32BufferAttribute(s,3)),u.setAttribute("uv",new e.Float32BufferAttribute(m,2)),u.setIndex(b);const f=new e.ShaderMaterial({uniforms:{...k,uC:{value:new e.Vector3(n,h,i)}},vertexShader:`attribute vec3 aSize; attribute vec3 aSeed; uniform float uTime; uniform vec3 uWind; varying vec2 vUv; varying float vSeed; varying float vFade; varying float vKind; varying float vA; varying vec3 vW;
        void main() {
          vec3 c = position, p = c; vKind = aSize.z; vUv = uv; vSeed = aSeed.x; vA = 1.0; vW = c;
          vFade = 1.0 - smoothstep(60.0, 120.0, length(cameraPosition - c));
          if (aSize.z < 0.5) {                 // llama
            vec3 toCam = cameraPosition - c; toCam.y = 0.0; vec3 rt = normalize(vec3(toCam.z, 0.0, -toCam.x) + 1e-5);
            float h = aSize.y * (0.86 + 0.14 * sin(uTime * 7.0 + aSeed.x) + 0.08 * sin(uTime * 13.0 + aSeed.x * 2.0));
            p = c + rt * (uv.x - 0.5) * aSize.x + vec3(0.0, uv.y * h, 0.0);
          } else if (aSize.z > 2.5) {          // humo: sube, se abre y se va con el viento
            float t = fract(uTime * 0.075 + aSeed.x);
            c += vec3(0.0, t * 4.2, 0.0); c.xz += uWind.xy * t * t * 2.2 + vec2(sin(aSeed.y * 9.0 + t * 3.0), cos(aSeed.y * 7.0 + t * 2.0)) * 0.2 * t;
            float s = 0.35 + 1.9 * t;
            vec3 toCam = normalize(cameraPosition - c); vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), toCam) + 1e-5); vec3 up = cross(toCam, rt);
            float r = aSeed.y * 6.28 + t * 0.8; vec2 o = (uv - 0.5) * s; o = vec2(o.x * cos(r) - o.y * sin(r), o.x * sin(r) + o.y * cos(r));
            p = c + rt * o.x + up * o.y; vSeed = aSeed.y;
            vA = sin(3.14159 * t) * smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(50.0, 90.0, length(cameraPosition - c)));
          } else if (aSize.z < 1.5) {          // chispa
            float t = fract(uTime * aSeed.y + aSeed.x * 7.0), ph = aSeed.x * 40.0 + floor(uTime * aSeed.y + aSeed.x * 7.0) * 3.7;
            c += vec3(sin(ph) * 0.3 * t + sin(t * 9.0 + ph) * 0.05, aSeed.z * t * (1.0 - 0.3 * t), cos(ph) * 0.3 * t + cos(t * 7.0 + ph) * 0.05);
            c.xz += uWind.xy * t * t * 0.9;
            vec3 toCam = normalize(cameraPosition - c); vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), toCam) + 1e-5); vec3 up = cross(toCam, rt);
            float s = aSize.x * max(1.0, length(cameraPosition - c) * 0.12);   // de lejos no baja de ~1 píxel
            p = c + (rt * (uv.x - 0.5) + up * (uv.y - 0.5)) * s;
            vA = pow(1.0 - t, 1.5) * step(0.25, fract(sin(ph) * 43758.5)) * (0.6 + 0.4 * sin(uTime * 30.0 + ph));
          }
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,fragmentShader:`uniform float uTime; uniform float uFlick; uniform vec3 uC; varying vec2 vUv; varying float vSeed; varying float vFade; varying float vKind; varying float vA; varying vec3 vW;
        ${V}
        void main() {
          if (vKind > 2.5) {                   // humo
            float d = length(vUv - 0.5); float n = wFbm(vUv * 3.0 + vSeed * 11.0);
            float a = (1.0 - smoothstep(0.15, 0.5, d)) * (0.45 + 0.75 * n) * vA;
            gl_FragColor = vec4(vec3(0.5, 0.49, 0.5) * a * 0.07, 1.0); return;
          }
          if (vKind > 1.5) {                   // resplandor en el piso
            float r = length(vW.xz - uC.xz) / 2.6; float k = pow(max(0.0, 1.0 - r), 2.2) * smoothstep(0.24, 0.36, r);
            gl_FragColor = vec4(vec3(1.0, 0.45, 0.12) * k * 0.22 * uFlick, 1.0); return;
          }
          if (vKind > 0.5) {                   // chispa
            float d = 1.0 - smoothstep(0.15, 0.5, length(vUv - 0.5));
            gl_FragColor = vec4(vec3(1.0, 0.55, 0.15) * 4.0 * d * vA * vFade, 1.0); return;
          }
          vec2 q = vUv;
          float t = uTime;
          float n = wFbm(vec2(q.x * 2.6 + vSeed, q.y * 2.0 - t * 2.4));
          float n2 = wFbm(vec2(q.x * 5.0 - vSeed * 0.7, q.y * 3.6 - t * 3.9) + 7.0);
          q.x += (n - 0.5) * 0.55 * q.y + (n2 - 0.5) * 0.14;   // se dobla y lame (más arriba)
          float w = 0.42 * pow(1.0 - q.y, 1.1) * (0.7 + 0.6 * n);  // lengua: ancha abajo, se afina arriba
          float d = abs(q.x - 0.5);
          float body = 1.0 - smoothstep(w * 0.45, w + 0.02, d);
          body *= smoothstep(0.0, 0.07, q.y);
          float top = q.y + (n2 - 0.45) * 0.55;               // se corta arriba en jirones
          body *= 1.0 - smoothstep(0.45, 0.95, top);
          float heat = body * (0.55 + 0.65 * n) * (1.0 - 0.55 * smoothstep(0.0, 0.9, q.y));
          vec3 col = mix(vec3(0.45, 0.04, 0.0), vec3(1.0, 0.3, 0.03), smoothstep(0.05, 0.4, heat));
          col = mix(col, vec3(1.0, 0.6, 0.16), smoothstep(0.4, 0.75, heat));
          col = mix(col, vec3(1.0, 0.85, 0.55), smoothstep(0.85, 1.05, heat));
          float a = smoothstep(0.03, 0.35, heat) * (0.75 + 0.25 * smoothstep(0.2, 0.0, q.y));
          gl_FragColor = vec4(col * a * 1.25 * uFlick * vFade, 1.0);
        }`,transparent:!0,depthWrite:!1,blending:e.AdditiveBlending,side:e.DoubleSide});u.boundingSphere=new e.Sphere(new e.Vector3(n,h+2.2,i),5.5);const d=new e.Mesh(u,f);d.renderOrder=22,d.name="lagoFogonLlamas",S.add(d),K.flames=p.length}return{stats:K,update(t,o){k.uFlick.value=.88+.08*Math.sin(o*5.3)+.05*Math.sin(o*11.7+1.3)+.04*Math.sin(o*23.1+.4)}}}function J(H){const n=X(),h=new e.MeshStandardMaterial({map:n.barkMap,normalMap:n.barkNrm,normalScale:new e.Vector2(1,1),roughness:.97,metalness:0,envMapIntensity:.28});return h.onBeforeCompile=i=>{i.uniforms.uTime=H.uTime,i.uniforms.uFlick=H.uFlick,i.uniforms.uEnd={value:n.endMap},i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
attribute float aHot; attribute float aKind; varying float vHot; varying float vKind; varying vec3 vW;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vHot = aHot; vKind = aKind; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
uniform float uTime; uniform float uFlick; uniform sampler2D uEnd; varying float vHot; varying float vKind; varying vec3 vW;
`+$+`
vec3 fEmb = vec3(0.0); bool fFlat = false;`).replace("#include <map_fragment>",`
      {
        vec3 p = vW;
        // (2026-10-15) el ruido caro (piel de cocodrilo, latido) sólo donde hay brasa
        float cr = 0.5, crack = 0.0, pulse = 1.0;
        if (vHot > 0.02 && vKind < 2.5) { cr = fN(p * 42.0) * 0.65 + fN(p * 97.0 + 3.0) * 0.35; crack = 1.0 - smoothstep(0.0, 0.07, abs(cr - 0.5)); pulse = 0.55 + 0.45 * fN(p * 5.0 + vec3(0.0, uTime * 0.6, uTime * 0.3)); }
        if (vKind > 2.5) {                                              // tierra de cantero / maceta: terrones, astillitas
          float n = fN(p * 13.0) * 0.6 + fN(p * 29.0 + 5.0) * 0.4, cl = fN(p * 61.0);
          diffuseColor.rgb = mix(vec3(0.055, 0.04, 0.028), vec3(0.15, 0.105, 0.068), n) * (0.75 + 0.5 * cl);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.2, 0.14, 0.08), step(0.82, cl) * 0.6);
        } else if (vKind > 1.5) {                                       // carbón suelto
          diffuseColor.rgb = vec3(0.035, 0.032, 0.03) * (0.8 + 0.5 * cr);
          fEmb = vec3(1.0, 0.3, 0.05) * (crack * 1.4 + 0.25) * vHot * pulse;
        } else if (vKind > 0.5) {                                       // ceniza: gris claro afuera, negra y encendida al medio
          float n = fN(p * 9.0) * 0.65 + fN(p * 21.0 + 2.0) * 0.35, r = 1.0 - vHot;
          vec3 ash = mix(vec3(0.03, 0.029, 0.028), vec3(0.085, 0.083, 0.08), n) * (0.75 + 0.5 * fN(p * 38.0));   // (a pleno sol: la ceniza clara ya se ve gris)
          ash = mix(ash, vec3(0.025, 0.022, 0.02), step(0.74, fN(p * 52.0 + 3.0)) * 0.85);   // carboncitos
          float patchA = smoothstep(0.42, 0.62, fN(p * 4.5 + 9.0));                      // manchones de ceniza; el resto, tierra tiznada
          ash = mix(vec3(0.018, 0.015, 0.012) * (0.8 + 0.5 * n), ash, patchA);
          ash = mix(ash, vec3(0.05, 0.038, 0.028), smoothstep(0.8, 1.0, r));        // el borde: tierra quemada
          vec3 coal = vec3(0.04, 0.035, 0.03) * (0.7 + 0.6 * n);
          float ck = smoothstep(0.35, 0.7, vHot + (n - 0.5) * 0.35);
          diffuseColor.rgb = mix(ash, coal, ck);
          fEmb = vec3(1.0, 0.28, 0.04) * smoothstep(0.55, 0.95, vHot + (n - 0.5) * 0.3) * (crack * 1.3 + 0.1) * pulse;
        } else {                                                        // leño: corteza → carbón con grietas encendidas
          bool endc = vMapUv.x > 150.0; fFlat = endc;
          vec3 bark = endc ? texture2D(uEnd, vMapUv - vec2(200.0, 0.0)).rgb : texture2D(map, vMapUv).rgb * 0.95;
          float ch = smoothstep(0.08, 0.55, vHot + (fN(p * 14.0) - 0.5) * 0.25);
          vec3 coal = vec3(0.03, 0.028, 0.026) * (0.7 + 0.8 * cr);
          diffuseColor.rgb = mix(bark, coal, ch);
          fEmb = vec3(1.0, 0.3, 0.05) * smoothstep(0.7, 1.0, vHot) * (crack * 1.1 + 0.03) * pulse;
        }
      }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if (fFlat || vKind > 0.5) normal = nonPerturbedNormal;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += fEmb * 1.8 * uFlick;`)},h.customProgramCacheKey=()=>"lago_hearth",h}function j(H){let n=0,h=0;for(const A of H)n+=A.attributes.position.count,h+=A.index.count;const i=new Float32Array(n*3),y=new Float32Array(n*3),T=new Float32Array(n*2),P=new Float32Array(n),l=new Float32Array(n),k=new Uint32Array(h);let S=0,K=0;for(const A of H){const R=A.attributes.position.count;i.set(A.attributes.position.array,S*3),y.set(A.attributes.normal.array,S*3),T.set(A.attributes.uv.array,S*2),P.set(A.attributes.aHot.array,S),l.set(A.attributes.aKind.array,S);for(let B=0;B<A.index.count;B++)k[K+B]=A.index.array[B]+S;S+=R,K+=A.index.count}const x=new e.BufferGeometry;return x.setAttribute("position",new e.BufferAttribute(i,3)),x.setAttribute("normal",new e.BufferAttribute(y,3)),x.setAttribute("uv",new e.BufferAttribute(T,2)),x.setAttribute("aHot",new e.BufferAttribute(P,1)),x.setAttribute("aKind",new e.BufferAttribute(l,1)),x.setIndex(new e.BufferAttribute(k,1)),x.computeBoundingSphere(),x}export{at as buildFire};
