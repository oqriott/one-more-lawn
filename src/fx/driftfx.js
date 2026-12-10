import*as f from"three";import{RoundedBoxGeometry as oe}from"three/addons/geometries/RoundedBoxGeometry.js";import*as se from"../world/golf/driftzone.js";import{driftSurfaceY as re}from"../world/golf/drift.js";import{T as Ut}from"../i18n.js";import{clamp as W,smoothstep as ie}from"../util/math.js";const le=typeof location<"u"?location.search:"",D=1100,at=520,ce=34,de=16;function xe({scene:vt,camera:Gt,emit:H,layout:Nt,physics:Zt,mower:Xt,zone:$=null}){const ut=$||se,j=$?$.surfaceY:re,pt=/[?&]nodriftfx/.test(le),nt={particles:0,marks:0,spawned:0};let k=0;const ht=new f.PlaneGeometry(1,1),P=new f.InstancedBufferGeometry;P.setIndex(ht.index),P.setAttribute("position",ht.attributes.position),P.setAttribute("uv",ht.attributes.uv);const ot=new Float32Array(D*3),st=new Float32Array(D*3),B=new Float32Array(D*4),J=new Float32Array(D*4);for(let t=0;t<D;t++)B[t*4]=-999;const mt=new f.InstancedBufferAttribute(ot,3),xt=new f.InstancedBufferAttribute(st,3),gt=new f.InstancedBufferAttribute(B,4),yt=new f.InstancedBufferAttribute(J,4);for(const t of[mt,xt,gt,yt])t.setUsage(f.DynamicDrawUsage);P.setAttribute("aP",mt),P.setAttribute("aV",xt),P.setAttribute("aI",gt),P.setAttribute("aK",yt),P.instanceCount=D;const rt={uT:{value:0},uR:{value:new f.Vector3(1,0,0)},uU:{value:new f.Vector3(0,1,0)},uWind:{value:new f.Vector3(.35,.02,.22)},uFog:{value:new f.Color(.75,.74,.7)}},_t=new f.ShaderMaterial({uniforms:rt,transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec3 aP; attribute vec3 aV; attribute vec4 aI; attribute vec4 aK; // aI = t0, vida, tamaño0, tamaño1 · aK = tipo, suelo, fuerza, semilla
      uniform float uT; uniform vec3 uR, uU, uWind;
      varying vec2 vUv; varying float vA; varying float vKind; varying float vSeed; varying float vUp; varying float vU; varying float vSplat;
      void main() {
        vSplat = 0.0;
        float age = uT - aI.x, u = age / aI.y;
        vUv = uv; vKind = aK.x; vSeed = aK.w; vU = u;
        if (age < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; return; }
        vec3 p; float size = mix(aI.z, aI.w, sqrt(u));
        vec3 vel = vec3(0.0);
        if (aK.x < 0.5) {            // humo: frena enseguida, sube despacio, se abre y se lo lleva el viento (se estira)
          float dr = (1.0 - exp(-1.8 * age)) / 1.8;
          p = aP + aV * dr + vec3(0.0, 0.16 * age + 0.025 * age * age, 0.0) + uWind * (age * 0.5 + age * age * 0.12);
          vel = aV * exp(-1.8 * age) + uWind * (0.5 + 0.24 * age) + vec3(0.0, 0.16, 0.0);
          vA = aK.z * smoothstep(0.0, 0.12, u) * pow(1.0 - u, 1.3);
        } else if (aK.x < 1.5) {     // gota: balística (estela por la velocidad); al tocar el piso se APLASTA: anillito que se abre
          float th = (aV.y + sqrt(max(0.0, aV.y * aV.y + 19.6 * max(0.0, aP.y - aK.y)))) / 9.8; // cuándo toca el piso
          if (age < th) {
            p = aP + aV * age - vec3(0.0, 4.9 * age * age, 0.0);
            vel = aV - vec3(0.0, 9.8 * age, 0.0);
            vA = aK.z * smoothstep(0.0, 0.03, age);
            vSplat = 0.0;
          } else {
            float a2 = age - th;
            p = aP + aV * th - vec3(0.0, 4.9 * th * th, 0.0); p.y = aK.y + 0.006;
            vA = aK.z * 0.55 * (1.0 - smoothstep(0.0, 0.28, a2));
            vSplat = 1.0; size = aI.z * (2.5 + 14.0 * sqrt(a2));
            if (a2 > 0.3) vA = 0.0;
          }
        } else {                     // rocío/neblina del agua: rápido, se abre y se cae un poco
          float dr = (1.0 - exp(-3.0 * age)) / 3.0;
          p = aP + aV * dr - vec3(0.0, 0.6 * age * age, 0.0);
          vA = aK.z * smoothstep(0.0, 0.1, u) * (1.0 - u) * (1.0 - u);
        }
        float ang = aK.w * 6.283 + age * (fract(aK.w * 7.13) - 0.5) * 1.2;
        vec2 c = vec2(cos(ang), sin(ang)), q = position.xy;
        vec3 ax = uR, ay = uU;
        if (aK.x < 0.5 || aK.x > 1.5) {
          // estirado en la dirección en que se mueve (en pantalla): una estela, no un bollo (humo y rocío)
          vec2 sv = vec2(dot(vel, uR), dot(vel, uU)); float sl = length(sv);
          vec2 dd = sl > 0.05 ? sv / sl : c, pp = vec2(-dd.y, dd.x);
          float st = 1.0 + min(2.2, sl * (aK.x < 0.5 ? 0.55 : 0.35));
          q = dd * q.x * st + pp * q.y;
        } else if (vSplat < 0.5) {
          // gota en el aire: un trazo fino a lo largo de la velocidad (lo que se ve de una gota rápida en 1/30 s)
          vec2 sv = vec2(dot(vel, uR), dot(vel, uU)); float sl = length(sv);
          vec2 dd = sl > 0.05 ? sv / sl : c, pp = vec2(-dd.y, dd.x);
          q = dd * q.x * (1.0 + sl * 0.033 / max(size, 0.004)) + pp * q.y;
        } else { ax = vec3(1.0, 0.0, 0.0); ay = vec3(0.0, 0.0, 1.0); } // aplastada: en el piso
        vUp = position.y + 0.5;
        vec3 wp = p + (q.x * ax + q.y * ay) * size;
        vA *= smoothstep(0.35, 1.3, length(p - cameraPosition) - size * 0.3); // pegado a la cámara se apaga (nada de una pared de humo que cuesta)
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,fragmentShader:`
      varying vec2 vUv; varying float vA; varying float vKind; varying float vSeed; varying float vUp; varying float vU; varying float vSplat;
      uniform vec3 uFog;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        if (vA <= 0.002) discard;
        vec2 d = vUv - 0.5; float r = length(d) * 2.0;
        float a; vec3 col;
        if (vKind < 0.5) {
          float n = vn(vUv * 3.2 + vSeed * 17.0) * 0.6 + vn(vUv * 7.0 - vSeed * 9.0) * 0.4;
          float n2 = vn(vUv * 5.5 - vSeed * 21.0 + vU * 1.5);
          a = (1.0 - smoothstep(0.05 + 0.3 * n, 1.0, r)) * smoothstep(0.35, 0.95, n * 0.65 + n2 * 0.55 + 0.25 * (1.0 - r)) * (0.7 + 0.3 * vn(vUv * 11.0 + vSeed * 5.0));
          // humo de goma con vapor: gris claro, iluminado de arriba (atardecer), más claro al abrirse
          col = mix(vec3(0.4, 0.4, 0.42), vec3(0.82, 0.78, 0.72), clamp(vUp * 0.8 + 0.15 + vU * 0.3, 0.0, 1.0));
        } else if (vKind < 1.5) {
          if (vSplat > 0.5) { // anillo de agua que se abre en el piso
            a = smoothstep(0.55, 0.8, r) * (1.0 - smoothstep(0.85, 1.0, r)) + 0.25 * (1.0 - smoothstep(0.0, 0.7, r));
            col = vec3(0.8, 0.84, 0.88);
          } else {            // gota: borde brillante (refleja el cielo), centro transparente
            float core = 1.0 - smoothstep(0.35, 1.0, r);
            a = core * (0.45 + 0.55 * smoothstep(0.2, 0.75, abs(d.y) * 2.0 + 0.3 * (1.0 - abs(d.x) * 2.0)));
            col = mix(vec3(0.62, 0.68, 0.74), vec3(0.97, 0.98, 1.0), smoothstep(0.1, 0.9, vUp));
          }
        } else {
          float n = vn(vUv * 4.0 + vSeed * 13.0) * 0.6 + vn(vUv * 9.0 - vSeed * 7.0) * 0.4;
          a = (1.0 - smoothstep(0.15, 1.0, r)) * smoothstep(0.25, 0.75, n);
          col = vKind > 2.5 ? mix(vec3(0.33, 0.29, 0.2), vec3(0.6, 0.54, 0.4), vUp) : mix(vec3(0.7, 0.74, 0.78), vec3(0.95, 0.95, 0.94), vUp); // rocío: neblina fina con textura, iluminada de arriba · (carrito de golf) tierra y pasto que vuelan
        }
        a *= vA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`}),O=new f.Mesh(P,_t);O.frustumCulled=!1,O.renderOrder=8,O.name="driftParticles",vt.add(O);let wt=0,it=!1,bt=-99;function Z(t,n,i,u,h,e,m,l,a,o,c,d){const r=wt;wt=(wt+1)%D,ot[r*3]=n,ot[r*3+1]=i,ot[r*3+2]=u,st[r*3]=h,st[r*3+1]=e,st[r*3+2]=m,B[r*4]=k,B[r*4+1]=l,B[r*4+2]=a,B[r*4+3]=o,J[r*4]=t,J[r*4+1]=d,J[r*4+2]=c,J[r*4+3]=Math.random(),it=!0,nt.spawned++,bt=k}const X=2+de,lt=X*at*4,ct=new Float32Array(lt*3),_=new Float32Array(lt*3),It=new Uint32Array(X*at*6);for(let t=0;t<X*at;t++){const n=t*4,i=t*6;It.set([n,n+2,n+1,n+1,n+2,n+3],i)}for(let t=0;t<lt;t++)_[t*3]=-999;const tt=new f.BufferGeometry,Mt=new f.BufferAttribute(ct,3).setUsage(f.DynamicDrawUsage),dt=new f.BufferAttribute(_,3).setUsage(f.DynamicDrawUsage);tt.setAttribute("position",Mt),tt.setAttribute("aInf",dt),tt.setIndex(new f.BufferAttribute(It,1));{const t=ut.wetBox,n=(t.minX+t.maxX)/2,i=(t.minZ+t.maxZ)/2;tt.boundingSphere=new f.Sphere(new f.Vector3(n,$?j(n,i):0,i),Math.hypot(t.maxX-t.minX,t.maxZ-t.minZ)/2+6+($?12:0))}const Kt={uT:{value:0},uLife:{value:ce}},Qt=new f.ShaderMaterial({uniforms:Kt,transparent:!0,depthWrite:!1,side:f.DoubleSide,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:`
      attribute vec3 aInf; uniform float uT, uLife; varying float vA; varying float vS; varying vec2 vW; varying float vSm;
      void main() {
        float age = uT - aInf.x;
        float sm = floor(aInf.y * 0.5); // 2·round(10·sen del ángulo) + intensidad
        vSm = sm * 0.1;
        vA = (aInf.y - 2.0 * sm) * (1.0 - smoothstep(uLife * 0.35, uLife, age)) * step(0.0, age);
        vS = aInf.z; vW = position.xz;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }`,fragmentShader:`
      varying float vA; varying float vS; varying vec2 vW; varying float vSm;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        if (vA < 0.003) discard;
        // cruzada: el borde es más difuso (agua corrida) y el dibujo de la banda se borronea
        float edge = 1.0 - smoothstep(mix(0.55, 0.3, vSm), 1.0, abs(vS));
        // la banda de la cubierta: tacos (rayitas a lo ancho) apenas marcados y el borde gastado
        float tread = mix(0.8 + 0.2 * step(0.5, fract(vS * 3.0 + 0.5)), 0.92, vSm);
        float n = 0.75 + 0.25 * h(floor(vW * 40.0));
        gl_FragColor = vec4(vec3(0.018, 0.017, 0.016), vA * edge * tread * n * 0.82);
      }`}),ft=new f.Mesh(tt,Qt);ft.frustumCulled=!1,ft.renderOrder=2,ft.name="driftMarks",vt.add(ft);const Q=Array.from({length:X},()=>({seg:0,last:null}));let et=!1;function kt(t,n,i,u,h,e=null){const m=Q[t],l=e??j(n,i)+.006,a=m.last;if(!a||Math.hypot(n-a.x,i-a.z)>.6){m.last={x:n,z:i,y:l,rx:0,rz:0,k:h,fresh:!0};return}const o=n-a.x,c=i-a.z,d=Math.hypot(o,c);if(d<.07)return;const r=o/d,x=c/d,y=-Math.sin(u),g=-Math.cos(u),w=Math.min(1,Math.abs(r*g-x*y)),G=.085*Math.abs(r*y+x*g)+.12*w+.03*w*h,C=-x*G,V=r*G,b=Math.min(.999,h*(.85+.3*w))+2*Math.round(w*10);a.fresh&&(a.rx=C,a.rz=V,a.kk=b);const M=t*at+m.seg;m.seg=(m.seg+1)%at;const F=M*4,p=(T,A,I,K,U,N)=>{ct[(F+T)*3]=A,ct[(F+T)*3+1]=I,ct[(F+T)*3+2]=K,_[(F+T)*3]=k,_[(F+T)*3+1]=N,_[(F+T)*3+2]=U};p(0,a.x-a.rx,a.y,a.z-a.rz,-1,a.kk),p(1,a.x+a.rx,a.y,a.z+a.rz,1,a.kk),p(2,n-C,l,i-V,-1,b),p(3,n+C,l,i+V,1,b),m.last={x:n,z:i,y:l,rx:C,rz:V,k:h,kk:b},et=!0,nt.marks++}const Pt=()=>{Q[0].last=Q[1].last=null},Yt=(()=>{const t=[[.152,.035],[.158,.05],[.142,.06],[.132,.075]];for(let a=1;a<=12;a++){const o=a/12;t.push([.132+(.026-.132)*o,.075+(.5-.075)*o])}t.push([.03,.505],[.024,.505],[.024,.47]);const n=new f.LatheGeometry(t.map(([a,o])=>new f.Vector2(a,o)),22),i=new oe(.37,.036,.37,2,.03);i.translate(0,.018,0);const u=(a,o,c)=>{const d=Math.sin(a*127.1+o*311.7+c*74.7)*43758.5;return d-Math.floor(d)},h=(a,o)=>{const c=a.attributes.position,d=new Float32Array(c.count*3);for(let r=0;r<c.count;r++){const[x,y,g]=o(c.getX(r),c.getY(r),c.getZ(r));d[r*3]=x,d[r*3+1]=y,d[r*3+2]=g}a.setAttribute("color",new f.BufferAttribute(d,3))};h(n,(a,o,c)=>{let r=o>.27&&o<.34||o>.385&&o<.43?[1,1,.96]:[.98,.3,.05];(o>.5||o>.46&&Math.hypot(a,c)<.026)&&(r=[.25,.08,.02]);const x=.62+.38*Math.min(1,(o-.03)/.18),y=u(Math.round(a*30),Math.round(o*25),Math.round(c*30))>.93?.45:1;return r.map(g=>g*x*y)}),h(i,(a,o,c)=>{const d=.85+.15*u(a*9,o,c*9);return[.2*d,.19*d,.18*d]});const e=n.index?n.toNonIndexed():n,m=i.index?i.toNonIndexed():i,l=new f.BufferGeometry;for(const a of["position","normal","color"]){const o=e.attributes[a].array,c=m.attributes[a].array,d=new Float32Array(o.length+c.length);d.set(o),d.set(c,o.length),l.setAttribute(a,new f.BufferAttribute(d,3))}return l})(),z=ut.ZONE.cones.map(([t,n],i)=>({x0:t,z0:n,x:t,z:n,vx:0,vz:0,yaw:i*1.7,wy:0,tilt:0,tv:0,tdx:1,tdz:0,down:!1,cd:0})),Ht=new f.MeshStandardMaterial({vertexColors:!0,roughness:.42,metalness:0,envMapIntensity:.9}),L=new f.InstancedMesh(Yt,Ht,Math.max(1,z.length));L.castShadow=!0,L.receiveShadow=!0,L.name="driftCones",L.instanceMatrix.setUsage(f.DynamicDrawUsage),vt.add(L),z.length||(L.visible=!1);const qt=new f.Matrix4,zt=new f.Quaternion,Ct=new f.Quaternion,Vt=new f.Vector3,Ft=new f.Vector3,$t=new f.Vector3(1,1,1);function At(){for(let t=0;t<z.length;t++){const n=z[t];zt.setFromAxisAngle(Vt.set(0,1,0),n.yaw),n.tilt>.001&&(Ft.set(n.tdz,0,-n.tdx),Ct.setFromAxisAngle(Ft,n.tilt),zt.premultiply(Ct));const i=Math.sin(Math.min(n.tilt,1.35))*.15;qt.compose(Vt.set(n.x,j(n.x,n.z)+.002+i,n.z),zt,$t),L.setMatrixAt(t,qt)}L.instanceMatrix.needsUpdate=!0}At();const jt={},Tt=Zt.CIRCLES||[];function Jt(t,n){const i=Math.sin(n.yaw),u=Math.cos(n.yaw);let h=!1;for(const e of z){e.cd-=t;for(let l=0;l<Tt.length;l++){const a=Tt[l],o=n.x+a.x*u+a.z*i,c=n.z-a.x*i+a.z*u,d=e.x-o,r=e.z-c,x=Math.hypot(d,r),y=a.r+(e.down?.2:.16);if(x>=y||x<1e-5)continue;const g=d/x,w=r/x,Y=o-n.x,G=c-n.z,C=n.yawRate||0,V=(n.vx||0)+C*G,b=(n.vz||0)-C*Y,M=(V-e.vx)*g+(b-e.vz)*w;e.x=o+g*y,e.z=c+w*y,M>0&&(e.vx+=g*M*1.35+V*.25,e.vz+=w*M*1.35+b*.25,e.wy+=(Math.random()-.5)*M*6,!e.down&&M>.75&&(e.down=!0,e.tdx=g,e.tdz=w,e.tv=3+M*2.5),e.cd<=0&&M>.25&&(e.cd=.25,H({type:"cone:hit",strength:W(M/3,.1,1),x:e.x,z:e.z,fall:e.down&&e.tilt<.2}))),h=!0}e.down&&e.tilt<1.35?(e.tv+=14*t,e.tilt+=e.tv*t,e.tilt>=1.35&&(e.tilt=1.35,e.tv>2.5&&H({type:"cone:hit",strength:.25,x:e.x,z:e.z,fall:!0,land:!0}),e.tv=-e.tv*.25)):e.down&&e.tv!==0&&(e.tv+=14*t,e.tilt=Math.min(1.35,e.tilt+e.tv*t),e.tilt>=1.35&&Math.abs(e.tv)<.6&&(e.tv=0));const m=Math.hypot(e.vx,e.vz);if(m>.001){const l=(e.down?2.2:3.2)*t,a=Math.max(0,m-l)/m;e.vx*=a,e.vz*=a,e.x+=e.vx*t,e.z+=e.vz*t;const o=Nt.resolveCircle(e.x,e.z,.16,jt);if(o.hit){const c=e.vx*o.nx+e.vz*o.nz;c<0&&(e.vx-=1.5*c*o.nx,e.vz-=1.5*c*o.nz),e.x=o.x,e.z=o.z}h=!0}e.wy*=Math.exp(-(e.down?1.2:3)*t),e.yaw+=e.wy*t,(Math.abs(e.wy)>.01||e.tv)&&(h=!0)}for(let e=0;e<z.length;e++)for(let m=e+1;m<z.length;m++){const l=z[e],a=z[m],o=a.x-l.x,c=a.z-l.z,d=Math.hypot(o,c);if(d>.3||d<1e-5)continue;const r=(.3-d)/2,x=o/d,y=c/d;l.x-=x*r,l.z-=y*r,a.x+=x*r,a.z+=y*r;const g=(a.vx-l.vx)*x+(a.vz-l.vz)*y;g<0&&(l.vx+=x*g*.6,l.vz+=y*g*.6,a.vx-=x*g*.6,a.vz-=y*g*.6),h=!0}h&&At()}function te(){for(const t of z)Object.assign(t,{x:t.x0,z:t.z0,vx:0,vz:0,wy:0,tilt:0,tv:0,down:!1,cd:0});At()}let S=null;if(typeof document<"u"){const t=document.createElement("style");t.textContent=`
.drift-tape { position: absolute; left: 50%; top: 4.2em; transform: translateX(-50%) rotate(-1.5deg); display: flex; gap: 0.55em; align-items: baseline;
  padding: 0.14em 0.7em 0.1em; font: 1.05em/1.1 var(--hand); color: #24325f; pointer-events: none; opacity: 0; transition: opacity 0.25s; isolation: isolate; }
.drift-tape::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(240, 232, 200, 0.95), rgba(226, 214, 174, 0.93));
  clip-path: polygon(0 10%, 4% 0, 50% 6%, 96% 0, 100% 12%, 99% 55%, 100% 92%, 94% 100%, 50% 95%, 5% 100%, 0 88%, 1% 50%); }
.drift-tape.show { opacity: 1; }
.drift-tape .dt-a { font-weight: 700; font-size: 1.25em; min-width: 2.4em; text-align: right; }
.drift-tape .dt-p { color: #b3261e; font-weight: 700; }
.drift-tape .dt-b { font-size: 0.78em; opacity: 0.7; }`,document.head.appendChild(t);const n=document.getElementById("ui")||document.body;S=document.createElement("div"),S.className="drift-tape",S.innerHTML='<span class="dt-l"></span><span class="dt-a"></span><span class="dt-t"></span><span class="dt-p"></span><span class="dt-b"></span>',n.appendChild(S)}const s={on:!1,t:0,maxA:0,pts:0,best:0,hold:0,shown:""};function Bt(t,n,i){if((n.driftSlide||0)>.35&&Math.abs(n.driftAngle||0)>.17&&Math.abs(n.speed||0)>.4){s.on||(s.on=!0,s.t=0,s.maxA=0,s.pts=0,H({type:"drift:start"}));const l=Math.abs(n.driftAngle);s.t+=t,s.maxA=Math.max(s.maxA,l),s.pts+=t*(l*57.3)*Math.hypot(n.vx||0,n.vz||0)*.6,s.hold=.9}else if(s.on&&(s.hold-=t,s.hold<=0)){s.on=!1;const l=Math.round(s.pts);s.t>.6&&(s.best=Math.max(s.best,l),H({type:"drift:end",secs:s.t,maxAngle:s.maxA,points:l}),s.endShow=2.2,s.last=l)}if(s.endShow=Math.max(0,(s.endShow||0)-t),!S)return;const h=i&&(s.on&&s.t>.35||s.endShow>0);if(S.classList.toggle("show",h),!h)return;const e=s.on?Math.round(Math.abs(n.driftAngle)*57.3):Math.round(s.maxA*57.3),m=`${e}|${(s.on?s.t:0).toFixed(1)}|${s.on?Math.round(s.pts):s.last}|${s.best}`;m!==s.shown&&(s.shown=m,S.querySelector(".dt-l").textContent=Ut("DERRAPE","DRIFT"),S.querySelector(".dt-a").textContent=e+"°",S.querySelector(".dt-t").textContent=s.on?s.t.toFixed(1).replace(".",Ut(",","."))+" s":"",S.querySelector(".dt-p").textContent=s.on?"":"+"+s.last,S.querySelector(".dt-b").textContent=s.best?Ut("mejor ","best ")+s.best:"")}const R=new f.Vector3,q=[0,0,0,0,0,0,0,0];let Lt=0,Rt=!1;const v=(t,n)=>t+(n-t)*Math.random();function ee(t,n,{playing:i=!0,phys:u}={}){if(!u)return;i&&(k+=t),rt.uT.value=k,Kt.uT.value=k;const h=Gt.matrixWorld.elements;if(rt.uR.value.set(h[0],h[1],h[2]),rt.uU.value.set(h[4],h[5],h[6]),!i)return;const e=ut.inZone(u.x,u.z,6);if((e||z.some(p=>p.vx||p.tv))&&Jt(t,u),St>0?St-=t:Bt(t,u,e),pt||!e){it&&Et(),et&&(Mt.needsUpdate=!0,dt.needsUpdate=!0,et=!1),O.visible=k-bt<3.5;return}const m=u.wet||0,l=u.driftSlide||0,a=u.driftLoose||0,o=u.wheelSpin||0,c=-Math.sin(u.yaw),d=-Math.cos(u.yaw),r=Math.cos(u.yaw),x=-Math.sin(u.yaw),y=u.driveSpeed||0,g=u.vx||0,w=u.vz||0,Y=Math.hypot(g,w),G=l*(.35+.65*W(o/1.6,0,1)),C=m*(l*1+W(o/2,0,1)*a*.6)+(u.puddle||0)*W(Y/2.5,0,1)*.7,V=m*l,b=Xt.parts.wheels;for(let p=0;p<2;p++){(p?b.rr:b.rl).getWorldPosition(R);const A=p?1:-1,I=R.x+r*A*.03,K=R.z+x*A*.03,U=j(I,K),N=W(l*1.2+a*ie(.4,1.5,o)*.5,0,1)*m;for(N>.12?kt(p,I-c*.02,K-d*.02,u.yaw,N):Q[p].last=null,q[p]+=G*58*t;q[p]>=1;){q[p]-=1;const E=.25+.6*W(o/2,0,1);Z(0,I-c*v(.05,.25)+v(-.12,.12),U+v(.1,.3),K-d*v(.05,.25)+v(-.12,.12),g*.35-c*E*y*.3+r*A*v(0,.6),v(.1,.45),w*.35-d*E*y*.3+x*A*v(0,.6),v(2.4,4.4),v(.2,.4),v(1.8,3.6),W(.07+.16*G,0,.23),U)}for(q[2+p]+=C*70*t;q[2+p]>=1;){q[2+p]-=1;const E=Math.max(.8,Math.abs(y)),Wt=v(.6,1.2),ae=v(.35,1.3),Dt=A*v(.05,.6),Ot=v(.38,.5),ne=v(.06,.26);Z(1,I-c*Ot+v(-.05,.05),U+ne,K-d*Ot+v(-.05,.05),g-c*(E*Wt+.6)+r*Dt,ae,w-d*(E*Wt+.6)+x*Dt,1.5,v(.006,.011),v(.006,.011),v(.55,.9),U)}for(q[4+p]+=V*26*t;q[4+p]>=1;)q[4+p]-=1,Z(2,I-c*.5,U+v(.08,.3),K-d*.5,g*.9-c*(Math.abs(y)*.5+.5)+r*A*v(.2,.8),v(.2,.7),w*.9-d*(Math.abs(y)*.5+.5)+x*A*v(.2,.8),v(.6,1.1),v(.25,.4),v(1,1.7),v(.1,.18),U)}const M=u.puddle||0;if(M>.25&&Lt<=.25&&Y>.8){const p=W(Y/3,.2,1);H({type:"puddle:splash",strength:p*M});for(const T of[b.fl,b.fr,b.rl,b.rr]){T.getWorldPosition(R);const A=j(R.x,R.z);for(let I=0;I<9;I++){const K=Math.random()*6.283,U=v(.5,1.4)*p,N=Math.cos(K),E=Math.sin(K);Z(1,R.x+N*.36,A+.03,R.z+E*.36,N*U+g,v(.5,1.2)*p,E*U+w,1.2,.008,.008,.8,A)}}}Lt=M,a>.5&&!Rt&&Pt(),Rt=a>.5,it&&Et(),et&&(Mt.needsUpdate=!0,dt.needsUpdate=!0,et=!1);let F=0;for(let p=0;p<D;p++)k-B[p*4]<B[p*4+1]&&F++;nt.particles=F,O.visible=k-bt<3.5}function Et(){mt.needsUpdate=xt.needsUpdate=gt.needsUpdate=yt.needsUpdate=!0,it=!1}let St=0;return{update:ee,stats:nt,cones:z,ext:{puff(t,n,i,u,h,e,m,l,a=.14){pt||(t==="dust"?Z(3,n,i,u,h,e,m,v(.9,1.6),v(.15,.3),v(.9,1.6),a,l):Z(0,n,i,u,h,e,m,v(1.8,3.4),v(.2,.35),v(1.4,2.8),a,l),O.visible=!0)},mark(t,n,i,u,h,e,m="hard"){if(!(pt||t<2||t>=X)){if(m==="grass"){Q[t].last=null;return}kt(t,n,i,u,h,e)}},breakMark(t){t>=2&&t<X&&(Q[t].last=null)},hud(t,n,i=!0){St=.25,Bt(t,n,i)}},reset(){te();for(let t=0;t<lt;t++)_[t*3]=-999;dt.needsUpdate=!0,Pt()},onEvent(t){t.type==="game:restart"&&this.reset()},get hud(){return{...s}}}}export{xe as createDriftFx};
