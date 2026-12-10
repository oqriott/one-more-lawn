import*as e from"three";import{WATER as de,POOL_WATER as fe}from"../layout.js";const L=de||fe;import{feetHeight as pe}from"../layout.js";import{createBatcher as me}from"../gfx.js";import{propMaterial as he,tubeGeo as ye,roundPath as we,hexBolt as ne,PK as h,PC as w}from"./dockart.js";const U=720;let f=L?L.WL:0;const xe=[.05,.112,.092];function Ae({scene:F,camera:A,ladders:X=[]}){const J={spawned:0};let R=0;const G=new e.PlaneGeometry(1,1),m=new e.InstancedBufferGeometry;m.setIndex(G.index),m.setAttribute("position",G.attributes.position),m.setAttribute("uv",G.attributes.uv);const I=new Float32Array(U*3),q=new Float32Array(U*3),S=new Float32Array(U*4),E=new Float32Array(U*4);for(let o=0;o<U;o++)S[o*4]=-999;const _=new e.InstancedBufferAttribute(I,3),D=new e.InstancedBufferAttribute(q,3),Y=new e.InstancedBufferAttribute(S,4),O=new e.InstancedBufferAttribute(E,4);for(const o of[_,D,Y,O])o.setUsage(e.DynamicDrawUsage);m.setAttribute("aP",_),m.setAttribute("aV",D),m.setAttribute("aI",Y),m.setAttribute("aK",O),m.instanceCount=U;const P={uT:{value:0},uR:{value:new e.Vector3(1,0,0)},uU:{value:new e.Vector3(0,1,0)},uWL:{value:f},uUnder:{value:0}},re=new e.ShaderMaterial({uniforms:P,transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec3 aP; attribute vec3 aV; attribute vec4 aI; attribute vec4 aK; // aI = t0, vida, tamaño0, tamaño1 · aK = tipo, piso, alfa, semilla
      uniform float uT, uWL; uniform vec3 uR, uU;
      varying vec2 vUv; varying float vA; varying float vKind; varying float vSeed; varying float vUp; varying float vFlat;
      void main() {
        float age = uT - aI.x, u = age / aI.y;
        vUv = uv; vKind = aK.x; vSeed = aK.w; vFlat = 0.0;
        if (age < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; return; }
        vec3 p; float size = mix(aI.z, aI.w, sqrt(u));
        vec3 vel = vec3(0.0);
        vec3 ax = uR, ay = uU;
        vec2 q = position.xy;
        if (aK.x < 0.5) {            // gota: balística; al tocar el agua o el piso, anillito que se abre
          float th = (aV.y + sqrt(max(0.0, aV.y * aV.y + 19.6 * max(0.0, aP.y - aK.y)))) / 9.8;
          if (age < th) {
            p = aP + aV * age - vec3(0.0, 4.9 * age * age, 0.0);
            vel = aV - vec3(0.0, 9.8 * age, 0.0);
            vA = aK.z * smoothstep(0.0, 0.025, age);
            vec2 sv = vec2(dot(vel, uR), dot(vel, uU)); float sl = length(sv);
            vec2 dd = sl > 0.05 ? sv / sl : vec2(0.0, 1.0), pp = vec2(-dd.y, dd.x);
            q = dd * q.x * (1.0 + sl * 0.03 / max(size, 0.003)) + pp * q.y;
          } else {
            float a2 = age - th;
            p = aP + aV * th - vec3(0.0, 4.9 * th * th, 0.0); p.y = aK.y + 0.006;
            vA = aK.z * 0.5 * (1.0 - smoothstep(0.0, 0.35, a2));
            vFlat = 1.0; size = aI.z * (2.0 + 10.0 * sqrt(a2));
            ax = vec3(1.0, 0.0, 0.0); ay = vec3(0.0, 0.0, 1.0);
            if (a2 > 0.36) vA = 0.0;
          }
        } else if (aK.x < 1.5) {     // rocío: rápido, se abre y cae un poco
          float dr = (1.0 - exp(-3.0 * age)) / 3.0;
          p = aP + aV * dr - vec3(0.0, 0.9 * age * age, 0.0);
          vA = aK.z * smoothstep(0.0, 0.08, u) * (1.0 - u) * (1.0 - u);
          float ang = aK.w * 6.283 + age * 0.6;
          vec2 c = vec2(cos(ang), sin(ang)); q = vec2(c.x * q.x - c.y * q.y, c.y * q.x + c.x * q.y);
        } else if (aK.x < 2.5) {     // burbuja: sube bamboleándose (más rápido al principio), se apaga al llegar arriba
          float rise = aV.y * age + 0.08 * age * age;
          p = aP + vec3(aV.x * age + 0.025 * sin(age * 9.0 + aK.w * 20.0), rise, aV.z * age + 0.025 * cos(age * 8.0 + aK.w * 13.0));
          vA = aK.z * smoothstep(0.0, 0.06, age) * (1.0 - smoothstep(uWL - 0.06, uWL - 0.005, p.y)) * (1.0 - u);
          if (p.y > uWL) vA = 0.0;
        } else {                      // anillo de espuma acostado en el agua
          p = aP; p.y = uWL + 0.008;
          vFlat = 2.0; ax = vec3(1.0, 0.0, 0.0); ay = vec3(0.0, 0.0, 1.0);
          vA = aK.z * smoothstep(0.0, 0.06, u) * pow(1.0 - u, 1.6);
        }
        vUp = position.y + 0.5;
        vec3 wp = p + (q.x * ax + q.y * ay) * size;
        vA *= smoothstep(0.12, 0.45, length(p - cameraPosition)); // pegado a la cámara se apaga (no tapa la vista)
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,fragmentShader:`
      varying vec2 vUv; varying float vA; varying float vKind; varying float vSeed; varying float vUp; varying float vFlat;
      uniform float uUnder;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        if (vA <= 0.002) discard;
        vec2 d = vUv - 0.5; float r = length(d) * 2.0;
        float a; vec3 col;
        if (vFlat > 1.5) {            // anillo de espuma: borde con textura, adentro casi nada
          float ang = atan(d.y, d.x);
          float n = vn(vec2(ang * 3.0 + vSeed * 30.0, vSeed * 7.0)) * 0.6 + vn(vec2(ang * 9.0 - vSeed * 11.0, 2.0)) * 0.4;
          a = smoothstep(0.62 + 0.12 * n, 0.86, r) * (1.0 - smoothstep(0.9, 1.0, r)) * (0.55 + 0.45 * n) + 0.07 * (1.0 - smoothstep(0.0, 0.8, r));
          col = vec3(0.86, 0.9, 0.88);
        } else if (vFlat > 0.5) {     // gota aplastada: anillito
          a = smoothstep(0.55, 0.8, r) * (1.0 - smoothstep(0.85, 1.0, r)) + 0.2 * (1.0 - smoothstep(0.0, 0.7, r));
          col = vec3(0.84, 0.88, 0.9);
        } else if (vKind < 0.5) {     // gota en el aire: borde que refleja el cielo
          float core = 1.0 - smoothstep(0.35, 1.0, r);
          a = core * (0.45 + 0.55 * smoothstep(0.2, 0.75, abs(d.y) * 2.0 + 0.3 * (1.0 - abs(d.x) * 2.0)));
          col = mix(vec3(0.62, 0.7, 0.72), vec3(0.97, 0.98, 1.0), smoothstep(0.1, 0.9, vUp));
        } else if (vKind < 1.5) {     // rocío
          float n = vn(vUv * 4.0 + vSeed * 13.0) * 0.6 + vn(vUv * 9.0 - vSeed * 7.0) * 0.4;
          a = (1.0 - smoothstep(0.15, 1.0, r)) * smoothstep(0.25, 0.75, n);
          col = mix(vec3(0.72, 0.77, 0.78), vec3(0.95, 0.96, 0.95), vUp);
        } else {                      // burbuja: aro brillante, centro transparente, brillito arriba
          a = smoothstep(0.55, 0.85, r) * (1.0 - smoothstep(0.9, 1.0, r)) + 0.6 * (1.0 - smoothstep(0.0, 0.22, length(d - vec2(-0.14, 0.16)) * 2.0));
          col = vec3(0.78, 0.92, 0.88);
        }
        col *= mix(1.0, 0.55, uUnder); // abajo del agua todo más apagado
        a *= vA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`}),z=new e.Mesh(m,re);z.frustumCulled=!1,z.renderOrder=9,z.name="swimParticles",F.add(z);let j=0,Q=!1;function x(o,n,i,r,s,d,t,c,v,u,M,y){const l=j;j=(j+1)%U,I[l*3]=n,I[l*3+1]=i,I[l*3+2]=r,q[l*3]=s,q[l*3+1]=d,q[l*3+2]=t,S[l*4]=R,S[l*4+1]=c,S[l*4+2]=v,S[l*4+3]=u,E[l*4]=o,E[l*4+1]=y,E[l*4+2]=M,E[l*4+3]=Math.random(),Q=!0,J.spawned++}const Z=(o,n)=>Math.max(f,pe(o,n)),a=(o,n)=>o+(n-o)*Math.random();function B(o,n,i=.15,r=.9,s=1.6,d=.55){x(3,o,f,n,0,0,0,s,i*2,r*2,d,f)}function se(o,n,i,r=6,s=.15,d=1.2){for(let t=0;t<r;t++){const c=Math.random()*6.283,v=Math.random()*s;x(0,o+Math.cos(c)*v*.4,n,i+Math.sin(c)*v*.4,Math.cos(c)*v*3,d*a(.4,1),Math.sin(c)*v*3,1.6,a(.005,.011),a(.005,.011),a(.5,.85),Z(o,i))}}function ie(o,n,i,r=8,s=.2){for(let d=0;d<r;d++){const t=Math.min(n,f-.04),c=Math.max(.4,(f-t)/.45+.4);x(2,o+a(-s,s),t+a(-s,s)*.5,i+a(-s,s),a(-.06,.06),a(.25,.55),a(-.06,.06),c,a(.006,.022),a(.008,.026),a(.5,.9),f)}}function ce(o,n,i){x(0,o,n,i,a(-.05,.05),a(-.1,.05),a(-.05,.05),2,a(.004,.007),.006,a(.55,.8),Z(o,i))}function le(o,n,i=.5,r=!1){const s=Math.max(.1,Math.min(1,i)),d=f,t=Math.round((r?150:24)*s);for(let v=0;v<t;v++){const u=Math.random()*6.283,M=(r?.55:.15)*a(.6,1.15),y=(r?1.7:.9)*a(.5,1.2)*s,l=(r?3.9:1.8)*a(.55,1.1)*s;x(0,o+Math.cos(u)*M,d+.02,n+Math.sin(u)*M,Math.cos(u)*y,l,Math.sin(u)*y,2.2,a(.007,r?.024:.016),a(.007,r?.024:.016),a(.65,.95),d)}if(r)for(let v=0;v<26;v++)x(0,o+a(-.12,.12),d+.05,n+a(-.12,.12),a(-.3,.3),a(3,4.6)*s,a(-.3,.3),2.4,a(.008,.02),.012,a(.6,.9),d);const c=Math.round((r?34:6)*s);for(let v=0;v<c;v++){const u=Math.random()*6.283;x(1,o+Math.cos(u)*.2,d+a(.05,.3),n+Math.sin(u)*.2,Math.cos(u)*a(.4,1.2)*s,a(.6,1.8)*s,Math.sin(u)*a(.4,1.2)*s,a(.6,1.1),.08,r?.8:.3,r?a(.2,.38):a(.12,.25),d)}B(o,n,.2,r?2.4:1,r?2.6:1.5,r?.75:.5),r&&(B(o,n,.1,1.4,1.8,.6),B(o,n,.3,3.4,3.4,.35))}const $=L&&L.UNDER_COL||[[.07,.16,.13],[.42,.62,.55]],ve={uT:{value:0},uDeep:{value:new e.Vector3(...$[0])},uWin:{value:new e.Vector3(...$[1])}},ee=new e.ShaderMaterial({uniforms:e.UniformsUtils.merge([e.UniformsLib.fog,ve]),fog:!0,side:e.BackSide,transparent:!1,depthWrite:!0,vertexShader:`
      #include <fog_pars_vertex>
      varying vec3 vW;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,fragmentShader:`
      uniform float uT;
      uniform vec3 uDeep, uWin;
      varying vec3 vW;
      #include <fog_pars_fragment>
      void main() {
        vec3 v = normalize(vW - cameraPosition);
        float up = clamp(v.y, 0.0, 1.0);
        vec2 p = vW.xz;
        float w = sin(p.x * 3.1 + uT * 1.3) * sin(p.y * 2.7 - uT * 1.1) + 0.5 * sin(p.x * 7.3 - p.y * 5.9 + uT * 2.3);
        float win = smoothstep(0.55, 0.92, up + 0.04 * w);          // la ventana: el cielo se ve arriba
        vec3 col = mix(uDeep, uWin, win);
        col += vec3(0.05, 0.08, 0.06) * (0.5 + 0.5 * w) * (0.3 + 0.7 * win); // brillos que se mueven
        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }`}),p=new e.Mesh(new e.PlaneGeometry(60,60,1,1).rotateX(-Math.PI/2),ee);p.position.y=f-.004,p.visible=!1,p.frustumCulled=!1,p.renderOrder=2,p.name="swimUnderSurface",F.add(p);const N=L&&L.MURK||xe,ue=new e.MeshBasicMaterial({color:new e.Color().setRGB(N[0],N[1],N[2]),side:e.BackSide,fog:!1,depthWrite:!0}),g=new e.Mesh(new e.SphereGeometry(26,20,12),ue);g.visible=!1,g.frustumCulled=!1,g.renderOrder=1,g.name="swimMurk",F.add(g);const C=new e.Group;if(C.name="swimLadders",X.length){const o=me(),n=(t,c,v)=>new e.Vector3(t,c,v),i=(t,c,v,u)=>o.add("p",t,c,new e.Color(v),{sway:u}),r=n(0,1,0),s=(t,c)=>new e.Matrix4().compose(t,new e.Quaternion().setFromUnitVectors(r,c.clone().normalize()),n(1,1,1));for(const t of X){const c=n(t.nx,0,t.nz),v=n(-t.nz,0,t.nx),u=n(t.x,0,t.z).addScaledVector(c,.085),M=Math.max(t.bottom+.05,f-1.1),y=Math.atan2(t.nx,t.nz);for(const l of[-1,1]){const b=v.clone().multiplyScalar(l*t.hw),K=u.clone().add(b);K.y=M;const V=u.clone().add(b);V.y=t.deckY+.86;const H=u.clone().add(b).addScaledVector(c,-.42);H.y=t.deckY+.86;const T=H.clone();T.y=t.deckY+.012,i(ye(we([K,V,H,T],.15,9),.021,14,{capStart:!0}),null,w.steel,h.STEEL),i(new e.CylinderGeometry(.045,.048,.012,20),new e.Matrix4().makeTranslation(T.x,t.deckY+.006,T.z),w.steel,h.STEEL);for(let W=0;W<3;W++){const k=W*Math.PI*2/3+.5;ne(i,new e.Matrix4().makeTranslation(T.x+Math.cos(k)*.034,t.deckY+.012,T.z+Math.sin(k)*.034),.011,w.steel,h.STEEL)}for(const W of[t.deckY-.16,t.deckY-.62]){if(W<f+.05)continue;const k=u.clone().add(b);k.y=W;const oe=k.clone().addScaledVector(c,-.031);i(new e.BoxGeometry(.03,.05,.035),new e.Matrix4().compose(k.clone().addScaledVector(c,-.017),new e.Quaternion().setFromAxisAngle(r,y),n(1,1,1)),w.steel,h.STEEL),i(new e.BoxGeometry(.07,.09,.008),new e.Matrix4().compose(oe,new e.Quaternion().setFromAxisAngle(r,y),n(1,1,1)),w.steel,h.STEEL),ne(i,s(oe.clone().addScaledVector(c,.004),c),.013,w.steel,h.STEEL)}}for(let l=t.deckY-.28;l>M+.05;l-=.28){const b=u.clone();b.y=l;const K=new e.Matrix4().compose(b,new e.Quaternion().setFromAxisAngle(r,y),n(1,1,1));i(new e.BoxGeometry(2*t.hw-.03,.01,.08),K.clone().multiply(new e.Matrix4().makeTranslation(0,0,.004)),10725031,h.DIAMOND);for(const V of[-1,1])i(new e.BoxGeometry(2*t.hw-.03,.03,.006),K.clone().multiply(new e.Matrix4().makeTranslation(0,-.012,.004+V*.042)),w.steel,h.STEEL);for(const V of[-1,1])i(new e.TorusGeometry(.023,.004,5,14),K.clone().multiply(new e.Matrix4().makeTranslation(V*t.hw,-.004,0)).multiply(new e.Matrix4().makeRotationX(Math.PI/2)),w.steel,h.STEEL)}}const d=o.geometry("p");if(d){const t=new e.Mesh(d,he());t.castShadow=!1,t.receiveShadow=!0,t.matrixAutoUpdate=!1,C.add(t)}F.add(C)}const te=new e.Vector3,ae=new e.Vector3;return{setWL(o){f=o,P.uWL.value=o,p.position.y=o-.004},splash:le,ring:B,drops:se,bubbles:ie,drip:ce,stats:J,ladderGroup:C,update(o,n,i={}){R+=o,P.uT.value=R,A.updateMatrixWorld(),te.setFromMatrixColumn(A.matrixWorld,0),ae.setFromMatrixColumn(A.matrixWorld,1),P.uR.value.copy(te),P.uU.value.copy(ae);const r=i.under||0;P.uUnder.value=r;const s=r>.5;p.visible=s,g.visible=s,s&&(p.position.x=A.position.x,p.position.z=A.position.z,g.position.copy(A.position),ee.uniforms.uT.value=n),Q&&(_.needsUpdate=D.needsUpdate=Y.needsUpdate=O.needsUpdate=!0,Q=!1)}}}export{xe as MURK,Ae as createSwimFx};
