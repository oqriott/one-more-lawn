import*as c from"three";import{ART as va,qTier as ka}from"../../config.js";import{SUN as da}from"../sun.js";import{HOUSE as ea}from"../layout.js";import{SHARED as Aa}from"../gfx.js";import{puffAtlas as Fa}from"./textures.js";const s=1100;function Ca({scene:ha,camera:pa,quality:O}){const K=t=>!!t&&ka(t)==="low";let oa=K(O)?520:s;const ra=da.dir,l=new Float32Array(s*3),m=new Float32Array(s*3),h=new Float32Array(s),A=new Float32Array(s),x=new Float32Array(s),b=new Float32Array(s),z=new Float32Array(s),C=new Float32Array(s),W=new Float32Array(s),S=new Float32Array(s),P=new Float32Array(s),T=new Float32Array(s),Z=new Float32Array(s),q=new Uint8Array(s),I=new Uint8Array(s);let w=0;const na=new Uint16Array(s),E=new Float32Array(s),ya=(t,e)=>E[e]-E[t],N=new c.PlaneGeometry(1,1),M=new c.InstancedBufferGeometry;M.index=N.index,M.attributes.position=N.attributes.position,M.attributes.uv=N.attributes.uv;const X=new c.InstancedBufferAttribute(new Float32Array(s*3),3).setUsage(c.DynamicDrawUsage),J=new c.InstancedBufferAttribute(new Float32Array(s*4),4).setUsage(c.DynamicDrawUsage),L=new c.InstancedBufferAttribute(new Float32Array(s*2),2).setUsage(c.DynamicDrawUsage);M.setAttribute("iPos",X),M.setAttribute("iData",J),M.setAttribute("iDark",L),M.instanceCount=0;const Y=new c.Color(va.fogColor),$=new c.ShaderMaterial({uniforms:{uTex:{value:Fa()},uSunDir:{value:ra},uSunCol:{value:da.colV},uAmb:{value:new c.Vector3(.5,.56,.66)},uSunV:{value:new c.Vector2(0,1)},uFogCol:{value:new c.Vector3(Y.r,Y.g,Y.b)},uFogD:{value:va.fogDensity},uWallZ:{value:ea.maxZ+.03},uFire:{value:new c.Vector4(0,-100,0,0)}},transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec3 iPos; attribute vec4 iData; attribute vec2 iDark;
      varying vec2 vUv; varying vec2 vQ; varying float vA; varying float vDark; varying vec3 vWorld; varying float vDist; varying float vRot;
      uniform float uWallZ;
      void main() {
        float size = iData.x, rot = iData.z;
        vec4 mv = viewMatrix * vec4(iPos, 1.0);
        float c = cos(rot), s = sin(rot);
        vec2 pq = position.xy;
        mv.xy += vec2(pq.x * c - pq.y * s, pq.x * s + pq.y * c) * size;
        gl_Position = projectionMatrix * mv;
        float v = iData.w;
        vUv = (uv + vec2(mod(v, 2.0), floor(v / 2.0))) * 0.5;
        vQ = uv; vRot = rot;
        // pegado a la cámara se desvanece (al atravesar la nube); contra la pared de la casa también (no se ve el corte)
        float wall = smoothstep(0.0, size * 0.45, iPos.z - uWallZ);
        vA = iData.y * smoothstep(0.1, 0.9, -mv.z) * wall;
        vDark = iDark.x; vWorld = iPos; vDist = -mv.z;
      }`,fragmentShader:`
      uniform sampler2D uTex; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmb; uniform vec2 uSunV;
      uniform vec3 uFogCol; uniform float uFogD; uniform vec4 uFire;
      varying vec2 vUv; varying vec2 vQ; varying float vA; varying float vDark; varying vec3 vWorld; varying float vDist; varying float vRot;
      void main() {
        float d = texture2D(uTex, vUv).a;
        vec2 q = vQ * 2.0 - 1.0;
        float edge = 1.0 - smoothstep(0.5, 1.0, dot(q, q));
        // sombra propia: densidad un poco corrida hacia el sol (en pantalla, girada con el sprite)
        float c = cos(-vRot), s = sin(-vRot);
        vec2 sv = vec2(uSunV.x * c - uSunV.y * s, uSunV.x * s + uSunV.y * c);
        float d2 = texture2D(uTex, vUv + sv * 0.045).a;
        float lit = clamp(1.0 - (d2 - d) * 2.6 - d2 * 0.35, 0.25, 1.15);
        vec3 V = normalize(vWorld - cameraPosition);
        float mu = dot(V, uSunDir);
        float hg = 0.6975 / pow(1.3025 - 1.1 * mu, 1.5);          // dispersión hacia adelante (g ≈ 0.55)
        float dark = vDark;
        // humo blanco: lo ilumina el cielo y el sol; negro: absorbe (casi no le llega nada)
        float dk = clamp(dark, 0.0, 1.0);
        vec3 white = uAmb * 0.95 * (0.75 + 0.25 * lit) + uSunCol * (0.32 + 0.4 * hg * (1.0 - 0.7 * dk)) * lit;
        vec3 black = vec3(0.035, 0.032, 0.03) + uSunCol * (0.025 + 0.05 * hg) * lit;
        vec3 col = mix(white, black, pow(dk, 0.62));
        // gris del medio un poco amarronado (grasa)
        col *= mix(vec3(1.0), vec3(1.0, 0.95, 0.88), smoothstep(0.2, 0.6, dark) * (1.0 - smoothstep(0.6, 1.0, dark)));
        float a = d * vA * edge;
        if (a < 0.002) discard;
        vec3 fd = vWorld - uFire.xyz; fd.y = max(fd.y, 0.0) * 1.6;
        col += vec3(0.6, 0.2, 0.05) * uFire.w * exp(-dot(fd, fd) * 9.0) * (1.0 - 0.75 * dk) * (0.5 + 0.5 * lit);
        float f = 1.0 - exp(-uFogD * uFogD * vDist * vDist);
        col = mix(col, uFogCol, f * 0.85);
        gl_FragColor = vec4(col, min(a, 0.95));
      }`}),V=new c.Mesh(M,$);V.frustumCulled=!1,V.renderOrder=16,V.name="asado_smoke",ha.add(V);const p={rate:0,darkness:0},v={chimney:new c.Vector3,mouth:new c.Vector3,half:{x:.36,z:.2},open:0},Q=new Map;let B=0,ba=0,ia=0,sa=-1;const G=new c.Vector3,H=new c.Vector3,U=new c.Vector3,la=ea.maxZ,wa=ea.maxZ+.45;function _(t,e,r,i,f,d,n){if(w>=oa){let D=0,u=-1;for(let a=0;a<16;a++){const y=Math.random()*w|0,g=h[y]/A[y];g>u&&(u=g,D=y)}ca(D)}const o=w++;l[o*3]=t,l[o*3+1]=e,l[o*3+2]=r,m[o*3]=i,m[o*3+1]=f,m[o*3+2]=d,h[o]=0,A[o]=n.life,x[o]=n.s0,b[o]=n.s1,z[o]=n.grow||2.6,C[o]=n.alpha,W[o]=n.dark,S[o]=Math.random()*6.283,P[o]=(Math.random()-.5)*(n.spin??.35),T[o]=n.lift??.5,Z[o]=Math.random()*100,q[o]=Math.random()*4|0,I[o]=n.kind||0}function ca(t){const e=--w;t!==e&&(l[t*3]=l[e*3],l[t*3+1]=l[e*3+1],l[t*3+2]=l[e*3+2],m[t*3]=m[e*3],m[t*3+1]=m[e*3+1],m[t*3+2]=m[e*3+2],h[t]=h[e],A[t]=A[e],x[t]=x[e],b[t]=b[e],z[t]=z[e],C[t]=C[e],W[t]=W[e],S[t]=S[e],P[t]=P[e],T[t]=T[e],Z[t]=Z[e],q[t]=q[e],I[t]=I[e])}function Ma(t,e){const r=v.open;let i,f,d,n;Math.random()<r?(i=v.mouth.x+(Math.random()*2-1)*v.half.x*.85,d=v.mouth.z+(Math.random()*2-1)*v.half.z*.8,f=v.mouth.y+Math.random()*.05,n=.16):(i=v.chimney.x,f=v.chimney.y,d=v.chimney.z,n=.1);const o=Math.min(1,t);_(i,f,d,(Math.random()-.5)*.12,.8+Math.random()*.5+o*.5,(Math.random()-.5)*.12,{life:10+Math.random()*5+o*6,s0:n,s1:1.3+o*2+e*.45+Math.random()*.7,grow:2.3+Math.random()*1.1-o*.7,alpha:(.3+.42*o+.42*e)*(.75+Math.random()*.5),dark:Math.max(0,Math.min(1,e+(Math.random()-.5)*.08)),lift:.85})}function ma(t,e){ia+=t;const r=Aa.uWind.value,i=.35+1*r.z,f=r.x*i,d=r.y*i,n=Math.max(0,p.rate+R.fireRate),o=n>0?(p.rate*p.darkness+R.fireRate*R.fireDark)/Math.max(1e-4,p.rate+R.fireRate):0,D=Math.max(o,p.darkness*Math.min(1,p.rate/.4)),u=n>.001?(3+28*Math.min(1.2,n))*(K(O)?.6:1):0;for(B+=u*t;B>=1;)B-=1,Ma(Math.min(1,n),D);for(const[,a]of Q)for(a.acc+=a.k*7*t;a.acc>=1;)a.acc-=1,_(a.p.x+(Math.random()-.5)*.04,a.p.y,a.p.z+(Math.random()-.5)*.03,0,.25+Math.random()*.2,0,{life:1.4+Math.random(),s0:.025,s1:.16+Math.random()*.1,grow:1.2,alpha:.08+.12*a.k,dark:0,lift:.25,kind:1,spin:.8});for(let a=w-1;a>=0;a--){if(h[a]+=t,h[a]>=A[a]){ca(a);continue}const y=h[a],g=l[a*3],F=l[a*3+1],k=l[a*3+2],j=Z[a],ua=.08+.28*Math.min(1,y/4),ga=Math.sin(F*.9+e*.7+j)+.5*Math.sin(k*1.7-e*1.1+j*2.1),xa=Math.cos(F*.8-e*.6+j*1.3)+.5*Math.sin(g*1.6+e*.9+j),Da=T[a]*Math.exp(-y/5)+.24,fa=Math.min(1,y*.6+.15),aa=1-Math.exp(-.9*t);m[a*3]+=(f*fa+ga*ua-m[a*3])*aa,m[a*3+1]+=(Da-m[a*3+1])*aa,m[a*3+2]+=(d*fa+xa*ua-m[a*3+2])*aa;const ta=x[a]+(b[a]-x[a])*(1-Math.exp(-y/z[a]));k<la+ta*.5&&(m[a*3+2]+=(la+ta*.5-k)*3*t),k<wa+ta*.4&&F>2.6&&(m[a*3+2]+=.8*t),l[a*3]=g+m[a*3]*t,l[a*3+1]=F+m[a*3+1]*t,l[a*3+2]=k+m[a*3+2]*t,S[a]+=P[a]*t}}const R={fireRate:0,fireDark:0,get count(){return w},get rate(){return p.rate},get darkness(){return p.darkness},set(t={}){t.rate!=null&&(p.rate=Math.max(0,Math.min(1.5,t.rate))),t.darkness!=null&&(p.darkness=Math.max(0,Math.min(1,t.darkness)))},setFireGlow(t,e,r,i){$.uniforms.uFire.value.set(t,e,r,i)},setSource(t){t.chimney&&v.chimney.copy(t.chimney),t.mouth&&v.mouth.copy(t.mouth),t.half&&(v.half=t.half),t.open!=null&&(v.open=t.open)},steam(t,e,r=.5){if(!e||r<=0){Q.delete(t);return}let i=Q.get(t);i||(i={p:new c.Vector3,k:0,acc:Math.random()},Q.set(t,i)),i.p.copy(e),i.k=Math.min(1,r)},puffAt(t,e,r,i=.4,f=.3){_(t,e,r,(Math.random()-.5)*.2,.5+Math.random()*.4,(Math.random()-.5)*.2,{life:2.5+Math.random()*2,s0:.05,s1:i*(.8+Math.random()*.5),grow:1.4,alpha:.18+.15*f,dark:f,lift:.4,spin:.6})},puffEx(t,e,r,i,f,d,n){_(t,e,r,i,f,d,n)},prewarm(t=12){const e=.03333333333333333;for(let r=0;r<t;r+=e)ma(e,ia+e)},clear(){w=0,B=0},setQuality(t){O=t,oa=K(t)?520:s},update(t,e,r){r=r||pa;const i=e!==sa;sa=e,i&&ma(t,e),r.getWorldPosition(G),r.getWorldDirection(H),U.copy(ra).transformDirection(r.matrixWorldInverse);const f=Math.hypot(U.x,U.y);$.uniforms.uSunV.value.set(f>.001?U.x/f:0,f>.001?U.y/f:1);for(let a=0;a<w;a++)na[a]=a,E[a]=(l[a*3]-G.x)*H.x+(l[a*3+1]-G.y)*H.y+(l[a*3+2]-G.z)*H.z;const d=na.subarray(0,w);d.sort(ya);const n=X.array,o=J.array,D=L.array;let u=0;for(const a of d){if(E[a]<-1)continue;const y=h[a]/A[a],g=x[a]+(b[a]-x[a])*(1-Math.exp(-h[a]/z[a])),F=Math.min(1,h[a]/.35),k=C[a]*F*Math.pow(1-y,1.2)*(I[a]?Math.pow(Math.max(.15,x[a]/g*3),.35):Math.min(1,Math.pow(.7/g,.55)));n[u*3]=l[a*3],n[u*3+1]=l[a*3+1],n[u*3+2]=l[a*3+2],o[u*4]=g,o[u*4+1]=k,o[u*4+2]=S[a],o[u*4+3]=q[a],D[u*2]=W[a],D[u*2+1]=0,u++}if(M.instanceCount=u,u>0)for(const a of[X,J,L])a.clearUpdateRanges(),a.addUpdateRange(0,u*a.itemSize),a.needsUpdate=!0;V.visible=u>0}};return R}export{Ca as createAsadoSmoke};
