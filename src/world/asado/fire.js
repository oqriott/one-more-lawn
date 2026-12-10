import*as l from"three";import{makeRng as Pt,clamp as u,smoothstep as G,lerp as Ie}from"../../util/math.js";import{NOISE_GLSL as bt,SHARED as Bt}from"../gfx.js";import{lumpGeometry as Ft,coalMaterials as kt}from"../coalbag.js";import{ballGeometry as Dt,paperMaterial as Lt,SHEET as ot}from"./paper.js";import{mergeAll as Ut}from"./grill.js";import{qTier as Tt}from"../../config.js";const K=150,He=10,_e=64,q=240,st=16,xt=[[-.11,.02],[.1,-.03],[0,.07],[-.24,-.02],[.23,.04],[.05,-.085],[-.06,-.075],[.17,.085],[-.18,.085],[.3,-.04]],Nt=`
        // veta del trozo (acostado: casi horizontal, para cualquier lado)
        float ga = vSeed * 6.2831;
        vec3 gx = normalize(vec3(cos(ga), 0.15 * sin(vSeed * 31.0), sin(ga)));
        vec3 gz = normalize(cross(gx, vec3(0.0, 1.0, 0.0)));
        vec3 gy = cross(gz, gx);
        float u1 = dot(vOP, gx), u2 = dot(vOP, gz), u3 = dot(vOP, gy);
        float wv = wNoise(vec2(u2 * 70.0 + vSeed * 9.0, u3 * 70.0 + u1 * 30.0)) - 0.5;
        // grietas: cruzadas a la veta (cada ~13 mm, serpentean y se cortan) y unas pocas largas a lo largo de la veta. Cada
        // grieta = un borde oscuro sin ceniza (band) y el fondo que brilla (core). De lejos se apagan (sin titileo).
        float a1 = u1 * (68.0 + 22.0 * fract(vSeed * 7.31)) + wv * 1.4 + vSeed * 3.0;
        float a2 = (u2 + 0.6 * u3) * 55.0 + wv * 2.0 + vSeed * 5.0;
        float f1 = fwidth(a1), f2 = fwidth(a2);
        float l1 = abs(fract(a1) - 0.5) * 2.0, l2 = abs(fract(a2) - 0.5) * 2.0;
        float s1 = smoothstep(0.3, 0.55, wNoise(vec2(floor(a1 + 0.5) * 3.7 + vSeed * 11.0, (u2 + u3) * 55.0)));
        float s2 = smoothstep(0.45, 0.7, wNoise(vec2(u1 * 45.0 + vSeed * 2.0, floor(a2 + 0.5) * 5.1)));
        float far = 1.0 - smoothstep(0.18, 0.45, max(f1, f2));
        float band = max(smoothstep(0.74 - f1, 0.86 + f1, l1) * s1, smoothstep(0.8 - f2, 0.9 + f2, l2) * s2 * 0.8) * far;
        float core = max(smoothstep(0.88 - f1, 0.97 + f1, l1) * s1, smoothstep(0.92 - f2, 0.98 + f2, l2) * s2 * 0.7) * far;
        float crack = band;
        float aN = wNoise(vOP.xz * 140.0 + vSeed * 9.0);
        float aP = wFbm(vOP.xz * 38.0 + vOP.y * 20.0 + vSeed * 4.0);
        // la ceniza: casi todo el trozo cuando está listo, más arriba que en los costados; cada trozo con su tono
        float upW = smoothstep(-0.35, 0.75, up);
        float ashIn = uAsh * 1.45 * mix(1.0, vLit, 0.85) * (0.3 + 0.85 * upW) + (aP - 0.5) * 0.8 - 0.32 + (vSeed - 0.5) * 0.45;
        float ashM = smoothstep(0.08, 0.5, ashIn) * (1.0 - band * 0.9 * vLit);
        float ashThick = smoothstep(0.5, 1.05, ashIn);
        vec3 ashCol = mix(vec3(0.15, 0.148, 0.145), vec3(0.42, 0.415, 0.405), smoothstep(0.05, 0.5, uHeat)) * (0.62 + 0.28 * aN + 0.22 * ashThick);
        ashCol *= 0.62 + 0.38 * upW;                              // en los costados la ceniza queda en sombra
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.62 + vec3(0.012), vLit * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, ashCol, ashM);
        diffuseColor.rgb *= 1.0 - 0.8 * band * vLit;            // la grieta, oscura de día
        float under = 1.0 - smoothstep(-0.6, 0.2, up);
        float glow = heatL * br * (core * (1.15 - 0.3 * ashThick) + band * 0.18 + under * 0.6 * (1.0 - ashM * 0.7));
        glow += heatL * br * 0.07 * (1.0 - ashThick) * ashM * (1.0 - upW);   // por debajo de la ceniza finita, apenas (costados)`,Ot=`
        vec2 bp = vOP.xz;
        float n1 = wNoise(bp * 95.0 + 3.0), n2 = wNoise(bp * 290.0 + 7.0);
        float aP = wFbm(bp * 22.0 + 1.7);
        float m = n1 * 0.62 + n2 * 0.38;
        float gap = 1.0 - smoothstep(0.2, 0.42, m);                      // huecos entre migas: la brasa
        float ashB = smoothstep(0.45, 0.72, m + (aP - 0.5) * 0.5) * smoothstep(0.0, 0.4, uAsh) * vLit;
        float ashM = ashB;
        vec3 crumbC = vec3(0.032, 0.03, 0.028) * (0.6 + 0.8 * n2);
        vec3 ashC = mix(vec3(0.13, 0.125, 0.12), vec3(0.34, 0.33, 0.32), smoothstep(0.05, 0.5, uHeat)) * (0.7 + 0.45 * n1);
        diffuseColor.rgb = mix(crumbC, ashC, ashB) * (1.0 - 0.6 * gap * vLit);
        float glow = heatL * br * (0.2 + 1.15 * gap * (0.55 + 0.45 * smoothstep(0.3, 0.7, aP))) * (1.0 - ashB * 0.85);`;function wt(ee){const re=kt().lump,te=ee?new l.MeshStandardMaterial({vertexColors:!0,roughness:.9,metalness:.1,envMapIntensity:.6}):new l.MeshStandardMaterial({map:re.map,bumpMap:re.map,bumpScale:2.5,vertexColors:!0,roughness:.55,metalness:.3,envMapIntensity:.8}),be={uCount:{value:0},uN:{value:K},uLit:{value:0},uHeat:{value:0},uAsh:{value:0},uTime:{value:0},uIgn:{value:new l.Vector3}};return te.userData.u=be,te.onBeforeCompile=k=>{Object.assign(k.uniforms,be),k.vertexShader=k.vertexShader.replace("#include <common>",`#include <common>
        uniform float uCount, uN, uLit, uAsh; uniform vec3 uIgn;
        attribute vec4 aC; attribute vec2 aS; ${ee?"attribute vec4 aH;":""}
        varying float vLit; varying vec3 vON; varying vec3 vOP; varying float vSeed;
        float litAt(vec3 c, float seed) { float d = length((c - uIgn).xz); float th = clamp(d / 0.42, 0.0, 1.0) * 0.8 + seed * 0.2; return smoothstep(th - 0.1, th + 0.05, uLit * 1.06); }`).replace("#include <begin_vertex>",ee?`
        vec3 transformed = vec3(position);
        float c4 = uCount * 4.0;
        float hy = c4 < 1.0 ? mix(position.y, aH.x, c4) : c4 < 2.0 ? mix(aH.x, aH.y, c4 - 1.0) : c4 < 3.0 ? mix(aH.y, aH.z, c4 - 2.0) : mix(aH.z, aH.w, clamp(c4 - 3.0, 0.0, 1.0));
        float lit0 = litAt(vec3(position.x, hy, position.z), aS.x);
        transformed.y = hy - 0.014 * uAsh * lit0;
        vLit = lit0; vON = objectNormal; vOP = transformed; vSeed = aS.x;`:`
        float vis = clamp((uCount - aC.w) * uN, 0.0, 1.0);
        float lit0 = litAt(aC.xyz, aS.x);
        float shrink = (1.0 - 0.36 * uAsh * lit0) * vis;
        vec3 transformed = aC.xyz + (position - aC.xyz) * shrink;
        transformed.y -= aS.y * 0.6 * uAsh * lit0;
        vLit = lit0; vON = objectNormal; vOP = position - aC.xyz; vSeed = aS.x;`),k.fragmentShader=k.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uHeat, uAsh, uTime;
        varying float vLit; varying vec3 vON; varying vec3 vOP; varying float vSeed;
        ${bt}`).replace("#include <color_fragment>",`#include <color_fragment>
        float up = clamp(vON.y, -1.0, 1.0);
        float heatL = uHeat * vLit;
        float br = 0.62 + 0.38 * sin(uTime * (0.7 + vSeed * 1.1) + vSeed * 40.0 + vOP.x * 25.0) * (0.55 + 0.45 * sin(uTime * 2.1 + vSeed * 13.0 + vOP.z * 31.0));
        ${ee?Ot:Nt}
        glow = clamp(glow, 0.0, 1.6);
        vec3 eC = mix(vec3(0.3, 0.008, 0.0), vec3(1.0, 0.16, 0.015), smoothstep(0.08, 0.55, glow));
        eC = mix(eC, vec3(1.0, 0.42, 0.09), smoothstep(0.65, 1.35, glow));
        vec3 emberE = eC * glow * 4.6;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 1.0, max(ashM, vLit * 0.5));`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
metalnessFactor *= (1.0 - ashM) * (1.0 - vLit * 0.6);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += emberE;`)},te.customProgramCacheKey=()=>"asadoEmber"+(ee?"B":"L"),te}function It(){return new l.ShaderMaterial({uniforms:{uTime:{value:0},uWind:{value:new l.Vector2}},transparent:!0,depthWrite:!1,blending:l.CustomBlending,blendSrc:l.OneFactor,blendDst:l.OneMinusSrcAlphaFactor,vertexShader:`
      attribute vec3 iPos; attribute vec4 iSize; attribute vec4 iData;
      uniform vec2 uWind;
      varying vec2 vUv; varying vec4 vD; varying float vType;
      void main() {
        // cartel que gira alrededor de la vertical pero se inclina hacia la cámara cuando se lo mira de arriba (si no, desde
        // los ojos del viejo parado al lado la llama se vería de canto, finita)
        vec3 tc = cameraPosition - iPos; float tl = length(tc); vec3 f3 = tl > 1e-4 ? tc / tl : vec3(0.0, 0.0, 1.0);
        vec3 fh = vec3(f3.x, 0.0, f3.z); float l = length(fh); fh = l > 1e-4 ? fh / l : vec3(0.0, 0.0, 1.0);
        vec3 right = vec3(fh.z, 0.0, -fh.x);
        vec3 upP = normalize(vec3(0.0, 1.0, 0.0) - f3 * f3.y + 1e-5);
        vec3 upA = normalize(mix(vec3(0.0, 1.0, 0.0), upP, 0.65));
        float y = position.y + 0.5;
        vec3 p = iPos + right * position.x * iSize.x + upA * (y * iSize.y);
        p.xz += uWind * y * y * iSize.y * 0.4;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        vUv = vec2(position.x + 0.5, y); vD = iData; vType = iSize.w;
      }`,fragmentShader:`
      uniform float uTime;
      varying vec2 vUv; varying vec4 vD; varying float vType;
      ${bt}
      void main() {
        float x = vUv.x * 2.0 - 1.0, y = vUv.y, seed = vD.y;
        float t = uTime * (vType > 0.5 && vType < 1.5 ? 3.4 : 3.0);
        // dominio torcido que sube rápido: la llama ondula y parpadea
        vec2 q = vec2(x * 1.7 + seed * 11.0, y * 2.6 - t);
        vec2 wv = vec2(wNoise(q * 1.3 + 3.1), wNoise(q * 1.3 + 7.7)) - 0.5;
        float n = wFbm(q + wv * 1.6);
        float n2 = wNoise(vec2(x * 5.0 - seed * 5.0, y * 7.0 - t * 1.6));
        float sway = (wNoise(vec2(seed * 7.0, y * 1.4 - uTime * 2.1)) - 0.5) * 0.7 * y;
        float xx = x - sway;
        float w = 0.62 * pow(max(1.0 - y, 0.0), 0.85) * smoothstep(0.0, 0.12, y + 0.04);
        float d = abs(xx) / max(w, 0.02);
        // densidad: el ruido muerde cada vez más arriba → lenguas que se separan y se cortan
        float dens = 1.0 - d - (n - 0.45) * (0.5 + 2.2 * y) - (n2 - 0.5) * 0.5 * y - y * 0.5;
        float a = smoothstep(0.0, 0.45, dens);
        // nunca el borde del sprite
        a *= (1.0 - smoothstep(0.7, 0.95, abs(x))) * (1.0 - smoothstep(0.75, 0.98, y)) * smoothstep(0.0, 0.06, y);
        float heat = clamp(dens * 1.5 * (1.0 - 0.6 * y), 0.0, 1.0);
        vec3 col = mix(vec3(0.35, 0.03, 0.0), vec3(0.95, 0.26, 0.03), smoothstep(0.0, 0.35, heat));
        col = mix(col, vec3(1.0, 0.55, 0.12), smoothstep(0.3, 0.7, heat));
        col = mix(col, vec3(1.0, 0.78, 0.38), smoothstep(0.7, 1.0, heat) * (vType > 1.5 ? 0.8 : 0.6));
        if (vType > 0.5 && vType < 1.5) col = mix(vec3(0.1, 0.18, 0.7) * 0.5, col, smoothstep(0.02, 0.25, y));
        float I = clamp(vD.x, 0.0, 1.3);
        float A = a * I;
        if (A < 0.004) discard;
        // premultiplicado: suma luz (brillo controlado, sin quemar) y tapa un poco lo de atrás
        float bright = (0.75 + 0.75 * heat) * (vType > 1.5 ? 2.1 : 1.0);
        gl_FragColor = vec4(col * bright * A, A * (vType > 1.5 ? 0.55 : 0.35));
      }`})}function Ht(){return new l.ShaderMaterial({transparent:!0,depthWrite:!1,blending:l.AdditiveBlending,vertexShader:`
      attribute vec3 iPos; attribute vec3 iVel; attribute vec2 iData; varying vec2 vUv; varying float vH;
      void main() {
        vec4 a = viewMatrix * vec4(iPos, 1.0);
        vec4 b = viewMatrix * vec4(iPos - iVel * 0.03, 1.0);
        vec2 d = a.xy / -a.z - b.xy / -b.z;
        float l = length(d);
        vec2 al = l > 1e-5 ? d / l : vec2(0.0, 1.0);
        vec2 pe = vec2(-al.y, al.x);
        float t = position.y + 0.5;
        vec4 mv = mix(b, a, t);
        mv.xy += pe * position.x * iData.x + al * (t - 0.5) * iData.x;
        gl_Position = projectionMatrix * mv;
        vUv = uv; vH = iData.y;
      }`,fragmentShader:`
      varying vec2 vUv; varying float vH;
      void main() {
        float x = (vUv.x - 0.5) * 2.0;
        float g = exp(-x * x * 4.0) * smoothstep(0.0, 0.35, vUv.y);
        vec3 c = mix(vec3(1.0, 0.14, 0.02), mix(vec3(1.0, 0.5, 0.12), vec3(1.0, 0.9, 0.65), smoothstep(0.6, 1.0, vH)), smoothstep(0.1, 0.6, vH));
        gl_FragColor = vec4(c * g * vH * (1.5 + 5.0 * vH), 1.0);
      }`})}function Xt({scene:ee,grill:re,quality:te,onFx:be}){const k=re.G,Be=re.root,o=Pt(777),nt=k.r-.0045,Fe=t=>k.yA-Math.sqrt(Math.max(0,nt*nt-t*t))+.012,rt=()=>!!te&&Tt(te)==="low",D=41,ae=28,it=-.4,Ee=-.27,xe=.02,oe=new Float32Array(D*ae);for(let t=0;t<ae;t++)for(let a=0;a<D;a++)oe[t*D+a]=Fe(Ee+t*xe);const H=(t,a,i)=>{const n=u((a-it)/xe,0,D-1.001),v=u((i-Ee)/xe,0,ae-1.001),r=n|0,m=v|0,c=n-r,w=v-m,A=t[m*D+r],I=t[m*D+r+1],V=t[(m+1)*D+r],R=t[(m+1)*D+r+1];return(A*(1-c)+I*c)*(1-w)+(V*(1-c)+R*c)*w},E=[new Float32Array(D*ae),new Float32Array(D*ae),new Float32Array(D*ae),new Float32Array(D*ae)],lt=Float32Array.from(oe),ct=()=>{let t=0;for(let a=0;a<4;a++)t+=o();return(t-2)/.58},we=new Float32Array(K*4),ke=new Float32Array(K*2),Re=[],_t=new l.Vector3;for(let t=0;t<K;t++){const a=.014+Math.pow(o(),1.5)*.02+.014*(t/K)**1.5,i=Ft(o,a,1,.95+o()*.15);i.applyMatrix4(new l.Matrix4().makeRotationFromEuler(new l.Euler((o()-.5)*.5,o()*6.28,(o()-.5)*.5))),i.computeBoundingBox();const n=i.boundingBox,v=(n.max.x-n.min.x)/2,r=(n.max.z-n.min.z)/2,m=n.max.y-n.min.y;let c,w;t<14?(c=(o()*2-1)*.3,w=(o()*2-1)*.1):(c=u(ct()*.17,-.34,.34),w=u(ct()*.07,-.16,.16));for(let h=0;h<40;h++){const C=H(oe,c,w);let P=C,ie=c,le=w;for(let $=0;$<8;$++){const ge=$/8*Math.PI*2+o()*.3,Ce=u(c+Math.cos(ge)*.025,-.37,.37),Te=u(w+Math.sin(ge)*.025,-.23,.23),Pe=H(oe,Ce,Te);Pe<P&&(P=Pe,ie=Ce,le=Te)}if(C-P>.025*.75)c=ie,w=le;else break}let A=-1;for(const[h,C]of[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]])A=Math.max(A,H(oe,c+h*v,w+C*r));const I=A-.3*m;i.translate(c-(n.min.x+n.max.x)/2,I-n.min.y,w-(n.min.z+n.max.z)/2);const V=Math.max(v,.012),R=Math.max(r,.012),z=I+m;for(let h=0;h<ae;h++)for(let C=0;C<D;C++){const P=it+C*xe,ie=Ee+h*xe,le=((P-c)/V)**2+((ie-w)/R)**2;if(le<1){const $=I+m*(.35+.65*Math.sqrt(1-le));$>oe[h*D+C]&&(oe[h*D+C]=$)}}const _=I+m*.5;we.set([c,_,w,t/K],t*4),ke.set([o(),a],t*2);const d=i.attributes.position.count,N=new Float32Array(d*4),S=new Float32Array(d*2);for(let h=0;h<d;h++)N.set([c,_,w,t/K],h*4),S.set([ke[t*2],a],h*2);i.setAttribute("aC",new l.BufferAttribute(N,4)),i.setAttribute("aS",new l.BufferAttribute(S,2)),Re.push(i);const Y=t+1;for(let h=0;h<4;h++)Y===Math.round(K*(h+1)/4)&&E[h].set(oe)}const At=(()=>{const t=Ut(Re.map(r=>r.clone()));let a=0,i=0;const n=new Float32Array(t.attributes.position.count*4),v=new Float32Array(t.attributes.position.count*2);for(const r of Re)n.set(r.attributes.aC.array,a),v.set(r.attributes.aS.array,i),a+=r.attributes.aC.array.length,i+=r.attributes.aS.array.length,r.dispose();return t.setAttribute("aC",new l.BufferAttribute(n,4)),t.setAttribute("aS",new l.BufferAttribute(v,2)),t.boundingSphere=new l.Sphere(new l.Vector3(0,k.yA-.2,0),.5),t})(),ut=wt(!1),se=new l.Mesh(At,ut);se.name="asado_coal",se.receiveShadow=!0,se.castShadow=!1,se.frustumCulled=!1,Be.add(se);const ft=wt(!0),Ge=(()=>{const i=[],n=[],v=[],r=[],m=[],c=[],w=[];for(let z=0;z<=20;z++)for(let _=0;_<=33;_++){const d=-.38+.76*_/33,N=-.22+.44*z/20,S=Fe(N)-.012,Y=C=>{const P=H(C,d,N);return P>S+.02?S+(P-S)*.32-.004:S-.008};i.push(d,S-.008,N),n.push(Y(E[0]),Y(E[1]),Y(E[2]),Y(E[3])),v.push(d,S,N,0),r.push(o(),.01),m.push(d*6,N*6);const h=.5+.25*o();w.push(h,h,h)}for(let z=0;z<20;z++)for(let _=0;_<33;_++){const d=z*34+_,N=d+1,S=d+33+1,Y=S+1;c.push(d,S,N,N,S,Y)}const A=new l.BufferGeometry;A.setAttribute("position",new l.Float32BufferAttribute(i,3)),A.setAttribute("aH",new l.Float32BufferAttribute(n,4)),A.setAttribute("aC",new l.Float32BufferAttribute(v,4)),A.setAttribute("aS",new l.Float32BufferAttribute(r,2)),A.setAttribute("uv",new l.Float32BufferAttribute(m,2)),A.setAttribute("color",new l.Float32BufferAttribute(w,3)),A.setIndex(c);const I=A.clone(),V=I.attributes.position;for(let z=0;z<V.count;z++)V.setY(z,n[z*4+3]);I.computeVertexNormals(),A.setAttribute("normal",I.attributes.normal),I.dispose();const R=new l.Mesh(A,ft);return R.name="asado_coalBed",R.receiveShadow=!0,R.frustumCulled=!1,R})();Be.add(Ge);const qe=Dt({seed:21}),je=new l.InstancedBufferAttribute(new Float32Array(He),1).setUsage(l.DynamicDrawUsage),We=new l.InstancedBufferAttribute(new Float32Array(He).map(()=>o()*10),1);qe.setAttribute("aBurn",je),qe.setAttribute("aSeed",We);const vt=Lt({burn:!0}),j=new l.InstancedMesh(qe,vt,He);j.name="asado_paperBalls",j.count=0,j.frustumCulled=!1,j.receiveShadow=!0,Be.add(j);const F=[],ce=(t,a)=>{a<=0||(t.clearUpdateRanges(),t.addUpdateRange(0,a*t.itemSize),t.needsUpdate=!0)},ue=new l.PlaneGeometry(1,1),Q=new l.InstancedBufferGeometry;Q.index=ue.index,Q.attributes.position=ue.attributes.position,Q.attributes.uv=ue.attributes.uv;const Ve=new l.InstancedBufferAttribute(new Float32Array(_e*3),3).setUsage(l.DynamicDrawUsage),Xe=new l.InstancedBufferAttribute(new Float32Array(_e*4),4).setUsage(l.DynamicDrawUsage),Ze=new l.InstancedBufferAttribute(new Float32Array(_e*4),4).setUsage(l.DynamicDrawUsage);Q.setAttribute("iPos",Ve),Q.setAttribute("iSize",Xe),Q.setAttribute("iData",Ze),Q.instanceCount=0;const Ye=It(),fe=new l.Mesh(Q,Ye);fe.frustumCulled=!1,fe.renderOrder=14,fe.name="asado_flames",ee.add(fe);const mt=[];for(let t=0;t<st;t++)mt.push({age:1,life:0,x:0,y:0,z:0,h:0,w:0,seed:o()*10});const ve=[],x=new Float32Array(q*3),y=new Float32Array(q*3),me=new Float32Array(q),Ae=new Float32Array(q),De=new Float32Array(q),Me=new Float32Array(q),Le=new Float32Array(q),de=new Float32Array(q);let Z=0;const J=new l.InstancedBufferGeometry;J.index=ue.index,J.attributes.position=ue.attributes.position,J.attributes.uv=ue.attributes.uv;const $e=new l.InstancedBufferAttribute(new Float32Array(q*3),3).setUsage(l.DynamicDrawUsage),Ke=new l.InstancedBufferAttribute(new Float32Array(q*3),3).setUsage(l.DynamicDrawUsage),Qe=new l.InstancedBufferAttribute(new Float32Array(q*2),2).setUsage(l.DynamicDrawUsage);J.setAttribute("iPos",$e),J.setAttribute("iVel",Ke),J.setAttribute("iData",Qe),J.instanceCount=0;const he=new l.Mesh(J,Ht());he.frustumCulled=!1,he.renderOrder=15,he.name="asado_sparks",ee.add(he);const L=k.x,W=k.top,U=k.z;function pe(t,a,i,n,v,r,m={}){if(Z>=q)return-1;const c=Z++;return x[c*3]=t+L,x[c*3+1]=a+W,x[c*3+2]=i+U,y[c*3]=n,y[c*3+1]=v,y[c*3+2]=r,me[c]=0,Ae[c]=m.life||1.2,De[c]=m.size||.0016,Me[c]=m.heat??1,Le[c]=m.grav??-.6,de[c]=m.drop||0,c}function Je(t){const a=--Z;t!==a&&(x[t*3]=x[a*3],x[t*3+1]=x[a*3+1],x[t*3+2]=x[a*3+2],y[t*3]=y[a*3],y[t*3+1]=y[a*3+1],y[t*3+2]=y[a*3+2],me[t]=me[a],Ae[t]=Ae[a],De[t]=De[a],Me[t]=Me[a],Le[t]=Le[a],de[t]=de[a])}const T=new l.PointLight(16747068,0,4.2,1);T.castShadow=!1,T.name="asado_fireLight",T.position.set(0,k.yA-.12,.02),Be.add(T);const f={coal:0,lit:0,heat:0,ash:0},ze=new l.Vector3(0,0,0);let et=!1,M=0,dt=-1,ye=0,Ue=0;const Mt=ut.userData.u,zt=ft.userData.u,Se=new l.Object3D,Et=new l.Vector3,tt={rate:0,darkness:0},ht=t=>{if(be)try{be(t)}catch(a){console.error("[asado] onFx",a)}};function ne(t,a){const i=f.coal*4;let n;return i<=0?n=H(lt,t,a):i<1?n=Ie(H(lt,t,a),H(E[0],t,a),i):i<2?n=Ie(H(E[0],t,a),H(E[1],t,a),i-1):i<3?n=Ie(H(E[1],t,a),H(E[2],t,a),i-2):n=Ie(H(E[2],t,a),H(E[3],t,a),Math.min(1,i-3)),n-.02*f.ash*f.lit}const pt=(t,a,i)=>{const n=Math.hypot(t-ze.x,a-ze.z),v=u(n/.42,0,1)*.8+i*.2;return G(v-.1,v+.05,f.lit*1.06)},at={state:f,get coal(){return f.coal},get lit(){return f.lit},get heat(){return f.heat},get ash(){return f.ash},get flameLevel(){return ye},get emberLevel(){return Ue},paper:F,smokeOut:tt,light:T,lumps:se,bed:Ge,balls:j,flames:fe,sparks:he,setCoal(t){f.coal=u(t,0,1)},set(t){for(const a of["coal","lit","heat","ash"])t[a]!=null&&(f[a]=u(t[a],0,1))},setIgnition(t,a){if(t==null){et=!1;return}ze.set(t-L,0,a-U),et=!0},surfaceY(t,a){return ne(u(t-L,-.39,.39),u(a-U,-.26,.26))+W},addPaper(t,a){let i=F.findIndex(r=>!r.active);if(i<0){if(F.length>=He)return-1;i=F.length,F.push({})}let n,v;if(t==null){const r=xt[i%xt.length];n=r[0],v=r[1]}else n=u(t-L,-.36,.36),v=u(a-U,-.2,.2);return Object.assign(F[i],{active:!0,x:n,z:v,y:0,burn:0,flame:null,rot:o()*6.28,tilt:(o()-.5)*.8,scale:.85+o()*.3,seed:o()*10}),i},setPaperBurn(t,a){F[t]&&F[t].active&&(F[t].burn=u(a,0,1))},setAllPaperBurn(t){for(const a of F)a.active&&(a.burn=u(t,0,1))},removePaper(t){F[t]&&(F[t].active=!1)},clearPaper(){for(const t of F)t.active=!1},paperPos(t,a=new l.Vector3){const i=F[t];return i?a.set(i.x+L,i.y+W,i.z+U):null},flare(t,a,i=.6){const n=u(t-L,-.37,.37),v=u(a-U,-.22,.22),r=ne(n,v);ve.push({x:n,y:r,z:v,s:u(i,.05,1.5),age:0,life:.45+.9*i*(.7+o()*.6),seed:o()*10}),ve.length>8&&ve.shift();for(let m=0;m<6+i*14;m++)pe(n+(o()-.5)*.05,r+.03,v+(o()-.5)*.05,(o()-.5)*.5,.8+o()*1.6*i,(o()-.5)*.5,{life:.5+o()*1.2,heat:.8+o()*.3});ht({type:"flare",x:n+L,y:r+W,z:v+U,strength:i})},drip(t,a,i=.3){const n=u(t-L,-.38,.38),v=u(a-U,-.24,.24);return pe(n,re.GRATE.y-.008,v,(o()-.5)*.02,-.05,(o()-.5)*.02,{life:3,size:.0022+i*.002,heat:.22,grav:9.8,drop:.05+u(i,0,1)})>=0},burst(t,a,i=12){const n=u(t-L,-.38,.38),v=u(a-U,-.24,.24),r=ne(n,v);for(let m=0;m<i;m++)pe(n+(o()-.5)*.08,r+.01,v+(o()-.5)*.06,(o()-.5)*.6,.6+o()*1.4,(o()-.5)*.6,{life:.4+o()*1.1,heat:.7+o()*.4})},sample(t){const a=G(.4,5.5,t),i=G(.6,4.5,t)*(1-G(14,46,t)*.92)*(1-.08*G(6,12,t)),n=G(3,8,t)*.82+G(20,46,t)*.18;return{lit:a,heat:i,ash:n,paper:u(t/1.1,0,1)}},update(t,a,i,n){const v=a!==dt;dt=a;const r=v?t:0;M+=r;const m=n?n.lid:1;let c=0,w=0,A=0,I=0,V=0;for(const e of F){if(!e.active||(e.y=Math.max(ne(e.x,e.z)-ot.R*.05*e.scale,Fe(e.z)+ot.R*.4),e.burn>=.999))continue;const s=1-.35*G(.15,.78,e.burn);Se.position.set(e.x,e.y+ot.R*.5*e.scale*s-.012*G(.5,1,e.burn),e.z),Se.rotation.set(e.tilt,e.rot,e.tilt*.5),Se.scale.setScalar(e.scale),Se.updateMatrix(),j.setMatrixAt(c,Se.matrix),je.array[c]=e.burn,We.array[c]=e.seed,c++;const g=e.flame!=null?e.flame:G(0,.06,e.burn)*(1-G(.42,.68,e.burn));if(e.flameNow=g,w+=g,e.burn>.005){const p=1+g*3;A+=e.x*p,I+=e.z*p,V+=p}}(c||j.count)&&(j.instanceMatrix.needsUpdate=!0,je.needsUpdate=!0,We.needsUpdate=!0),j.count=c,j.visible=c>0,!et&&V>0&&ze.set(A/V,0,I/V);for(const e of[Mt,zt])e.uCount.value=f.coal,e.uLit.value=f.lit,e.uHeat.value=f.heat,e.uAsh.value=f.ash,e.uTime.value=M,e.uIgn.value.copy(ze);vt.userData.u.uTime.value=M,se.visible=f.coal>.002,Ge.visible=se.visible;const R=Ve.array,z=Xe.array,_=Ze.array;let d=0;const N=(e,s,g,p,b,B,O,X)=>{d>=_e||B<.01||(R[d*3]=e+L,R[d*3+1]=s+W,R[d*3+2]=g+U,z[d*4]=p,z[d*4+1]=b,z[d*4+2]=0,z[d*4+3]=X,_[d*4]=B,_[d*4+1]=O,d++)};for(const e of F){if(!e.active||!e.flameNow)continue;const s=e.flameNow,g=.75+.25*Math.sin(M*9+e.seed*5)*Math.sin(M*5.3+e.seed);for(let p=0;p<5;p++){const b=e.seed*7.3+p*1.618,B=b*2.4+Math.sin(M*.7+p)*.3,O=.012+.022*(b*3.7%1),X=.55+.45*Math.sin(M*(7+p*1.9)+b*5)*Math.sin(M*(3.1+p*.7)+b),Oe=(.06+.16*s*(p===0?1.2:.55+.45*(b*1.3%1)))*(.7+.45*X);N(e.x+Math.cos(B)*O,e.y-.008+.012*(b*5.1%1),e.z+Math.sin(B)*O,.035+.03*s,Oe,s*(.55+.5*X),b,0)}r>0&&n&&n.smoke&&o()<s*r*3.5&&n.smoke.puffAt(e.x+L,e.y+W+.18+.12*s,e.z+U,.22+.15*s,.22),r>0&&o()<s*r*7&&pe(e.x+(o()-.5)*.04,e.y+.06,e.z+(o()-.5)*.04,(o()-.5)*.3,.9+o()*1.2,(o()-.5)*.3,{life:.8+o()*1.3,heat:.8+o()*.3,size:.0014})}const S=f.coal>.01?u(f.lit*f.heat*u(1-f.ash*1.05,0,1)*1.6,0,1):0,Y=Math.round(S*(rt()?7:st));let h=0;for(let e=0;e<st;e++){const s=mt[e];if(s.age+=r,s.age>=s.life&&(s.life=0,s.h=0,e<Y))for(let g=0;g<6;g++){const p=o()*K*f.coal|0,b=we[p*4],B=we[p*4+2];if(pt(b,B,ke[p*2])>.6){s.x=b+(o()-.5)*.02,s.z=B+(o()-.5)*.02,s.y=ne(b,B)-.01,s.age=0,s.life=.3+o()*.8,s.h=.03+o()*.06,s.w=.022+o()*.02,s.seed=o()*10;break}}if(s.life>0){const g=Math.sin(Math.PI*s.age/s.life);N(s.x,s.y,s.z,s.w,s.h*(.6+.4*g),g*(.7+.6*S),s.seed,1),h+=g*s.h*6}}let C=0;for(let e=ve.length-1;e>=0;e--){const s=ve[e];if(s.age+=r,s.age>=s.life){ve.splice(e,1);continue}const g=s.age/s.life,p=Math.min(1,s.age/.06)*Math.pow(1-g,1.3);for(let b=0;b<4;b++){const B=s.seed+b*2.3,O=(.015+.025*b)*s.s,X=.6+.4*Math.sin(M*(9+b*2.3)+s.seed+b);N(s.x+Math.cos(B)*O,s.y-.005,s.z+Math.sin(B)*O,.09+.08*s.s,(.12+.3*s.s)*(.6+.6*p)*(1-b*.15)*X,p*(1-b*.12),s.seed+b*5.1,2)}C+=p*s.s}Q.instanceCount=d,ce(Ve,d),ce(Xe,d),ce(Ze,d),fe.visible=d>0,Ye.uniforms.uTime.value=M;const P=Bt.uWind.value;Ye.uniforms.uWind.value.set(P.x*P.z*.35,P.y*P.z*.35);const ie=f.coal>.01?f.lit*f.heat*(1-f.ash*.6):0;if(r>0&&o()<(ie*2.2+S*3)*r*(rt()?.5:1)){const e=o()*K*f.coal|0,s=we[e*4],g=we[e*4+2];pt(s,g,ke[e*2])>.5&&pe(s,ne(s,g)+.01,g,(o()-.5)*.25,.5+o()*1.1,(o()-.5)*.25,{life:.6+o()*1.6,heat:.6+o()*.4})}const le=m<.3?k.yA+k.r*.85+W:99;for(let e=Z-1;e>=0;e--){if(me[e]+=r,me[e]>=Ae[e]){Je(e);continue}if(de[e]>0){y[e*3+1]-=9.8*r,x[e*3]+=y[e*3]*r,x[e*3+1]+=y[e*3+1]*r,x[e*3+2]+=y[e*3+2]*r;const g=x[e*3]-L,p=x[e*3+2]-U,b=x[e*3+1]-W,B=ne(g,p);if(b<=B){const O=de[e]-.05,X=f.coal>.02?f.heat*f.lit:0;let Oe=!1;if(X>.15){for(let gt=0;gt<2+O*7;gt++)pe(g,B+.005,p,(o()-.5)*.7,.4+o()*1.1,(o()-.5)*.7,{life:.15+o()*.4,heat:.9,size:.0011});(O>.45||o()<O*X*.6)&&(Oe=!0,at.flare(g+L,p+U,.25+O*.7))}ht({type:"sizzle",x:g+L,y:B+W,z:p+U,amount:O,hot:X,flare:Oe}),n&&n.smoke&&X>.1&&n.smoke.puffAt(g+L,B+W+.03,p+U,.3+O*.5,.35+.25*O),Je(e);continue}continue}const s=1-Math.exp(-1.8*r);if(y[e*3]+=(P.x*P.z*.8-y[e*3])*s+Math.sin(M*13+e)*.6*r,y[e*3+2]+=(P.y*P.z*.8-y[e*3+2])*s+Math.cos(M*11+e*1.7)*.6*r,y[e*3+1]-=Le[e]*r,y[e*3+1]*=1-.6*r,x[e*3]+=y[e*3]*r,x[e*3+1]+=y[e*3+1]*r,x[e*3+2]+=y[e*3+2]*r,x[e*3+1]>le){Je(e);continue}}const $=$e.array,ge=Ke.array,Ce=Qe.array;for(let e=0;e<Z;e++){const s=me[e]/Ae[e];$[e*3]=x[e*3],$[e*3+1]=x[e*3+1],$[e*3+2]=x[e*3+2],ge[e*3]=y[e*3],ge[e*3+1]=y[e*3+1],ge[e*3+2]=y[e*3+2],Ce[e*2]=De[e],Ce[e*2+1]=de[e]>0?Me[e]:Me[e]*(1-s*s)*(.7+.3*Math.sin(M*30+e*7))}J.instanceCount=Z,ce($e,Z),ce(Ke,Z),ce(Qe,Z),he.visible=Z>0,Ue=f.coal>.01?u(f.lit*f.heat*Math.sqrt(f.coal)*(1-.45*f.ash),0,1):0,ye=u(w*.5,0,1.2)+C*.8+h*.08;const Te=.82+.1*Math.sin(M*11.3)*Math.sin(M*7.1+1)+.08*Math.sin(M*23.7),Pe=.7+.3*Math.sin(M*17+Math.sin(M*5)*2),St=.06+.94*G(.03,.45,m);T.intensity=(Ue*.2*Te+ye*.6*Pe)*St;const yt=u(ye/(ye+Ue*.6+.001),0,1);T.color.setRGB(1,.36+.22*yt,.1+.12*yt),T.position.y=Math.min(re.GRATE.y-.06,Math.max(ne(0,.02)-.012,Fe(0)+.02)+.14*u(ye,0,1));const Ne=at.boost;Ne.k>.01?(T.intensity+=Ne.k*(.85+.15*Pe),T.position.y=Math.max(T.position.y,Ne.y-W),T.distance=4.2+Ne.dist,T.color.setRGB(1,.5,.2)):T.distance!==4.2&&(T.distance=4.2);const Ct=u(w*.45,0,1)+S*.55+C*.6;tt.rate=u(Ct+ie*.05,0,1.2),tt.darkness=u(.18+.25*u(w*.5,0,1)+.35*u(C,0,1),0,1)},setQuality(t){te=t},boost:{k:0,y:0,dist:0}};return at}export{Xt as createFire};
