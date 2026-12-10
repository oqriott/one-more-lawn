import*as s from"three";import{qTier as be}from"../config.js";import{SUN as ie}from"../world/sun.js";function G(D,B){D.clearUpdateRanges(),!(B<=0)&&(D.addUpdateRange(0,Math.min(D.count,B)*D.itemSize),D.needsUpdate=!0)}const M=700,K=160,Xt=4,j=150,ze=1/48,mt={0:{spd:0,wid:0,fad:0,turb:0,haze:0},a:{spd:3,wid:2,fad:-.4,turb:0,haze:0},b:{spd:3,wid:2,fad:-.4,turb:0,haze:24,hA:.35,hS:.14,hL:.8},c:{spd:1.8,wid:3,fad:-.6,turb:0,haze:0}},Fe=()=>{try{const D=new URLSearchParams(location.search).get("humo");return D!=null&&mt[D]?D:null}catch{return null}};function $t(D){let B=D;const q=()=>(B=B*16807%2147483647,B/2147483647),A=64,N=new Float32Array(A*A);for(let F=0;F<A*A;F++)N[F]=q();return(F,I)=>{const g=Math.floor(F),k=Math.floor(I),p=F-g,h=I-k,w=p*p*(3-2*p),T=h*h*(3-2*h),_=(R,U)=>N[(R%A+A)%A+(U%A+A)%A*A];return(_(g,k)*(1-w)+_(g+1,k)*w)*(1-T)+(_(g,k+1)*(1-w)+_(g+1,k+1)*w)*T}}function Se(){const B=new Uint8Array(65536),q=$t(91);for(let N=0;N<128;N++)for(let F=0;F<128;F++){let I=0,g=.5,k=4,p=0;for(let w=0;w<4;w++)I+=q(F/128*k+w*13.1,N/128*k+w*7.7)*g,p+=g,g*=.5,k*=2;I/=p;const h=(N*128+F)*4;B[h]=B[h+1]=B[h+2]=Math.max(0,Math.min(255,(I-.5)*2.2*255+128)),B[h+3]=255}const A=new s.DataTexture(B,128,128,s.RGBAFormat);return A.wrapS=A.wrapT=s.RepeatWrapping,A.magFilter=s.LinearFilter,A.minFilter=s.LinearMipmapLinearFilter,A.generateMipmaps=!0,A.needsUpdate=!0,A}function De(){const q=new Uint8Array(147456),A=$t(7),N=$t(29),F=(g,k,p=A,h=4)=>{let w=0,T=.5,_=0;for(let R=0;R<h;R++)w+=p(g,k)*T,_+=T,T*=.5,g*=2.03,k*=2.03;return w/_};for(let g=0;g<4;g++){const k=g%2*96,p=(g/2|0)*96,h=g*17.3;for(let w=0;w<96;w++)for(let T=0;T<96;T++){const _=(T+.5)/96*2-1,R=(w+.5)/96*2-1;let U;if(g===3){const L=Math.hypot(_,R*1.3)+(F(_*2.5+3,R*2.5+1)-.5)*1.1;U=Math.max(0,Math.min(1,(.62-L)*6))}else{const L=_*2.2+h,nt=R*2.2+h*.7,yt=F(L+5.2,nt+1.3,N,3)-.5,pt=F(L+1.7,nt+9.2,N,3)-.5,gt=F(L+yt*2.4,nt+pt*2.4),wt=Math.hypot(_,R),zt=Math.pow(Math.max(0,1-wt),1.6),xt=Math.max(0,gt-.32)*2.1;U=zt*(.18+xt)*(g===2?.8:1)}const J=((p+w)*192+k+T)*4;q[J]=q[J+1]=q[J+2]=255,q[J+3]=Math.max(0,Math.min(255,U*255))}}const I=new s.DataTexture(q,192,192,s.RGBAFormat);return I.magFilter=s.LinearFilter,I.minFilter=s.LinearMipmapLinearFilter,I.generateMipmaps=!0,I.needsUpdate=!0,I}let se=null;const Ue=()=>se||(se={thread:Se(),puff:De()}),le=`
  uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmb;
  vec3 smokeLight(vec3 world, vec3 tint, float dens) {
    vec3 V = normalize(world - cameraPosition);
    float mu = dot(V, uSunDir);
    float hg = 0.6975 / pow(1.3025 - 1.1 * mu, 1.5);
    // lo más denso se hace sombra a sí mismo (un toque más oscuro/gris)
    float self = 1.0 - 0.35 * dens;
    return (uAmb * tint * (0.62 + 0.25 * self) + uSunCol * (0.07 + 0.16 * hg) * self) ;
  }`;function ke({scene:D,camera:B,quality:q}){const A=Ue(),N={uSunDir:{value:ie.dir},uSunCol:{value:ie.colV},uAmb:{value:new s.Vector3(.44,.5,.6)}},F=t=>!!t&&be(t)==="low";let I=F(q)?320:M,g=F(q)?1:2;const k=new s.Vector3(.32,0,.16),p=new s.Vector3,h=new s.Vector3,w=new s.Vector3;let T=0,_=0;const R=[];for(let t=0;t<Xt;t++)R.push({id:null,n:0,fed:!1,gap:!0,lastPush:-1,seed:Math.random()*100,feed:new s.Vector3,feedV:new s.Vector3,feedS:0,P:new Float32Array(j*3),V:new Float32Array(j*3),age:new Float32Array(j),life:new Float32Array(j),str:new Float32Array(j),tv:new Float32Array(j),brk:new Uint8Array(j),idle:0,haze:0,spd:new Float32Array(j),wid:new Float32Array(j),sh:new Float32Array(j),prevFeed:new s.Vector3,pvOk:!1,air:0,veil:0});let U=mt[Fe()||"c"];const J=Xt*j*2*2,L=new s.BufferGeometry,nt=new s.BufferAttribute(new Float32Array(J*3),3).setUsage(s.DynamicDrawUsage),yt=new s.BufferAttribute(new Float32Array(J*3),3).setUsage(s.DynamicDrawUsage),pt=new s.BufferAttribute(new Float32Array(J*4),4).setUsage(s.DynamicDrawUsage),gt=new s.BufferAttribute(new Float32Array(J*2),2).setUsage(s.DynamicDrawUsage);L.setAttribute("position",nt),L.setAttribute("aTan",yt),L.setAttribute("aData",pt),L.setAttribute("aSeed",gt);const wt=new s.BufferAttribute(new Uint16Array(Xt*j*6*2),1).setUsage(s.DynamicDrawUsage);L.setIndex(wt),L.setDrawRange(0,0);const zt=new s.ShaderMaterial({uniforms:{...N,uNoise:{value:A.thread},uPix:{value:.001}},transparent:!0,depthWrite:!1,side:s.DoubleSide,vertexShader:`
      attribute vec3 aTan; attribute vec4 aData; attribute vec2 aSeed;
      uniform float uPix;
      varying vec2 vUv; varying float vA; varying vec3 vWorld; varying vec2 vS;
      void main() {
        vec3 toCam = cameraPosition - position;
        float dist = length(toCam); toCam /= max(dist, 1e-4);
        vec3 t = aTan; float tl = length(t); t = tl > 1e-7 ? t / tl : vec3(0.0, 1.0, 0.0);
        vec3 s = cross(t, toCam); float sl = length(s); s = sl > 1e-4 ? s / sl : vec3(1.0, 0.0, 0.0);
        // ancho mínimo ~1.6 px (si no, el hilo finito titila): lo que se ensancha se paga con alfa
        float w = aData.x, wEff = max(w, dist * uPix * 1.6);
        vec3 p = position + s * (wEff * 0.5 * aData.w);
        vA = aData.y * (w / wEff) * smoothstep(0.05, 0.16, dist);
        vUv = vec2(aData.w, aData.z); vWorld = position; vS = aSeed;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      uniform sampler2D uNoise;
      varying vec2 vUv; varying float vA; varying vec3 vWorld; varying vec2 vS;
      ${le}
      void main() {
        float u = vUv.x, age = vS.y;
        // filamentos: a lo largo cambian despacio (vUv.y = momento en que nació ese tramo), a lo ancho rápido
        float n1 = texture2D(uNoise, vec2(u * (0.16 + age * 0.55) + vS.x, vUv.y * 0.75)).r;
        float n2 = texture2D(uNoise, vec2(u * (0.45 + age * 0.8) - vS.x * 1.7, vUv.y * 1.9 + 0.37)).r;
        float n = n1 * 0.62 + n2 * 0.38;
        float prof = exp(-u * u * (3.2 - age * 1.4)) * (1.0 - u * u);
        // de joven es un hilo parejo; con la edad se separa en hebras y se deshilacha
        float open = smoothstep(0.04, 0.55, age);
        float strands = smoothstep(0.30 + open * 0.22, 0.78, n) * 1.9;
        float a = vA * prof * mix(1.0, strands, open);
        if (a < 0.002) discard;
        // humo de la brasa (corriente lateral): partículas finas → azulado
        vec3 col = smokeLight(vWorld, vec3(0.82, 0.92, 1.12), 0.0);
        gl_FragColor = vec4(col, min(a, 0.9));
      }`}),xt=new s.Mesh(L,zt);xt.frustumCulled=!1,xt.renderOrder=10,D.add(xt);function ce(t){let n=null,r=null;for(const i of R){if(i.id===t)return i;i.n===0&&!n&&(n=i),(!r||i.idle>r.idle)&&(r=i)}const c=n||r;return c.id=t,c.n=0,c.gap=!0,c.seed=Math.random()*100,c.pvOk=!1,c.air=0,c.veil=0,c}const It=t=>{const n=Math.min(1,Math.max(0,(t.air-.45)/1.55));return n*n*(3-2*n)};function Jt(t,n){const r=U.spd>0?It(t):0;t.sh[n]=r,t.spd[n]=1+U.spd*r,t.wid[n]=1+U.wid*r}function fe(t,n,r,c){t.n>=j&&Yt(t,1);const i=t.n++;t.P[i*3]=n.x,t.P[i*3+1]=n.y,t.P[i*3+2]=n.z,t.V[i*3]=r.x,t.V[i*3+1]=r.y,t.V[i*3+2]=r.z,t.age[i]=0,t.life[i]=2.2+Math.random()*.9,t.str[i]=c,t.tv[i]=T,t.brk[i]=t.gap?1:0,Jt(t,i),t.gap=!1,t.lastPush=T}function Yt(t,n){t.P.copyWithin(0,n*3,t.n*3),t.V.copyWithin(0,n*3,t.n*3),t.age.copyWithin(0,n,t.n),t.life.copyWithin(0,n,t.n),t.str.copyWithin(0,n,t.n),t.tv.copyWithin(0,n,t.n),t.brk.copyWithin(0,n,t.n),t.spd.copyWithin(0,n,t.n),t.wid.copyWithin(0,n,t.n),t.sh.copyWithin(0,n,t.n),t.n-=n,t.n>0&&(t.brk[0]=1)}function de(t,n){const r=nt.array,c=yt.array,i=pt.array,W=gt.array,y=wt.array;let l=0,u=0;for(const e of R){if(e.fed){if(e.idle=0,e.pvOk&&t>1e-4){const d=(e.feed.x-e.prevFeed.x)/t-p.x,z=(e.feed.y-e.prevFeed.y)/t,f=(e.feed.z-e.prevFeed.z)/t-p.z;e.air+=(Math.min(6,Math.hypot(d,z,f))-e.air)*(1-Math.exp(-8*t))}e.prevFeed.copy(e.feed),e.pvOk=!0;const o=e.n-1;if(e.gap||o<0||T-e.lastPush>=ze?fe(e,e.feed,e.feedV,e.feedS):(e.P[o*3]=e.feed.x,e.P[o*3+1]=e.feed.y,e.P[o*3+2]=e.feed.z,e.V[o*3]=e.feedV.x,e.V[o*3+1]=e.feedV.y,e.V[o*3+2]=e.feedV.z,e.str[o]=e.feedS,Jt(e,o)),U.haze>0){const d=It(e);for(e.veil+=t*U.haze*d;e.veil>1;){e.veil-=1;const z=Math.max(0,e.n-1-(Math.random()*Math.min(e.n,6)|0));dt(e.P[z*3],e.P[z*3+1],e.P[z*3+2],e.V[z*3]+(Math.random()-.5)*.15,e.V[z*3+1]+.03,e.V[z*3+2]+(Math.random()-.5)*.15,{life:U.hL*(.75+Math.random()*.5),s0:.012,s1:U.hS*(.7+Math.random()*.6),alpha:U.hA*e.feedS*(.6+.4*d),drag:4,lift:.03,kind:3,variant:Math.random()*3|0,spin:.6})}}}else e.gap=!0,e.idle+=t,e.pvOk=!1,e.veil=0;if(e.fed=!1,e.n===0)continue;let V=0;for(let o=0;o<e.n;o++)e.age[o]+=t*e.spd[o],e.age[o]>=e.life[o]&&o===V&&V++;V&&Yt(e,V);const v=e.P,x=e.V,a=e.seed;for(let o=0;o<e.n;o++){const d=e.age[o],z=v[o*3],f=v[o*3+1],C=v[o*3+2],P=(.03+.26*Math.min(1,Math.max(0,(d-.15)/.9)))*(1+U.turb*e.sh[o]),$=Math.sin(f*13+n*1.7+a)+.55*Math.sin(C*29-n*2.6+a*2.1)+.3*Math.sin(f*47+z*31+n*3.3),et=Math.cos(f*11.5-n*1.3+a*1.3)+.55*Math.sin(z*27+n*2.2+a)+.3*Math.cos(f*43-C*29-n*3.1),at=.45*Math.sin(z*17+C*15+n*1.1+a),vt=.06+.2*Math.exp(-d*1.3),ht=1-Math.exp(-5*t);x[o*3]+=(p.x*Math.min(1,d*2.5)+$*P-x[o*3])*ht,x[o*3+1]+=(vt+at*P-x[o*3+1])*ht,x[o*3+2]+=(p.z*Math.min(1,d*2.5)+et*P-x[o*3+2])*ht,v[o*3]=z+x[o*3]*t,v[o*3+1]=f+x[o*3+1]*t,v[o*3+2]=C+x[o*3+2]*t}for(e.haze+=t*7;e.haze>1;){e.haze-=1;let o=-1;for(let d=0;d<e.n&&e.age[d]>.7+Math.random()*.5;d++)o=d;o<0||dt(v[o*3],v[o*3+1],v[o*3+2],x[o*3],x[o*3+1],x[o*3+2],{life:2.2+Math.random(),s0:.025,s1:.13+Math.random()*.08,alpha:.05*e.str[o],drag:3,lift:.04,kind:3,variant:Math.random()*3|0,spin:.4})}for(let o=0;o<g;o++){const d=l,z=o===0?-1:1;for(let f=0;f<e.n;f++){const C=f>0&&!e.brk[f]?f-1:f,P=f+1<e.n&&!e.brk[f+1]?f+1:f;let $=v[P*3]-v[C*3],et=v[P*3+1]-v[C*3+1],at=v[P*3+2]-v[C*3+2];C===P&&($=x[f*3],et=x[f*3+1]+.001,at=x[f*3+2]);const vt=e.age[f],ht=Math.min(1,vt/e.life[f]),Ct=g>1?Math.min(1,Math.max(0,(vt-.35)/1.3)):0,re=.0025+(.015+.006*(1-Ct))*Math.pow(vt,1.2)*e.wid[f];let oe=e.str[f]*.85*Math.pow(.0025/re,.45)*Math.min(1,vt/.05)*Math.pow(1-ht,1.3)*(g>1?.5+.22*Ct:1)/(1+U.fad*e.sh[f]);if(e.sh[f]>0){const O=Math.hypot(v[f*3]-h.x,v[f*3+1]-h.y,v[f*3+2]-h.z),Qt=Math.min(1,Math.max(0,(O-.42)/.35));oe*=1-e.sh[f]*(1-Qt*Qt*(3-2*Qt))}const Et=e.seed+e.tv[f]*2.1,Kt=.022*Ct*Ct*z,xe=Math.cos(Et)*Kt,Me=Math.sin(Et)*Kt,Ae=Math.sin(Et*.7+1)*Kt*.4;for(let O=-1;O<=1;O+=2)r[l*3]=v[f*3]+xe,r[l*3+1]=v[f*3+1]+Ae,r[l*3+2]=v[f*3+2]+Me,c[l*3]=$,c[l*3+1]=et,c[l*3+2]=at,i[l*4]=re,i[l*4+1]=oe,i[l*4+2]=e.tv[f]*1.1+o*.31,i[l*4+3]=O,W[l*2]=e.seed*.137+o*.43,W[l*2+1]=ht,l++;if(f+1<e.n&&!e.brk[f+1]){const O=d+f*2;y[u++]=O,y[u++]=O+1,y[u++]=O+2,y[u++]=O+1,y[u++]=O+3,y[u++]=O+2}}}}return L.setDrawRange(0,u),G(nt,l),G(yt,l),G(pt,l),G(gt,l),G(wt,u),l}const b=new Float32Array(M*3),m=new Float32Array(M*3),Y=new Float32Array(M),it=new Float32Array(M),st=new Float32Array(M),Mt=new Float32Array(M),At=new Float32Array(M),lt=new Float32Array(M),Ft=new Float32Array(M),rt=new Uint8Array(M),St=new Uint8Array(M),Dt=new Float32Array(M),Ut=new Float32Array(M),ct=new Float32Array(M),ot=new Int8Array(M),Vt=new Float32Array(M);let Q=0;const Zt=new Uint16Array(M),Pt=new Float32Array(M),ue=(t,n)=>Pt[n]-Pt[t],ft=new s.PlaneGeometry(1,1),X=new s.InstancedBufferGeometry;X.index=ft.index,X.attributes.position=ft.attributes.position,X.attributes.uv=ft.attributes.uv;const Bt=new s.InstancedBufferAttribute(new Float32Array(M*3),3).setUsage(s.DynamicDrawUsage),Rt=new s.InstancedBufferAttribute(new Float32Array(M*4),4).setUsage(s.DynamicDrawUsage),Ht=new s.InstancedBufferAttribute(new Float32Array(M*4),4).setUsage(s.DynamicDrawUsage),_t=new s.InstancedBufferAttribute(new Float32Array(M*4),4).setUsage(s.DynamicDrawUsage);X.setAttribute("iPos",Bt),X.setAttribute("iData",Rt),X.setAttribute("iTint",Ht),X.setAttribute("iVel",_t),X.instanceCount=0;const ve=new s.ShaderMaterial({uniforms:{...N,uTex:{value:A.puff}},transparent:!0,depthWrite:!1,depthTest:!0,vertexShader:`
      attribute vec3 iPos; attribute vec4 iData; attribute vec4 iTint; attribute vec4 iVel;
      varying vec2 vUv; varying vec2 vQ; varying float vA; varying vec3 vTint; varying vec3 vWorld; varying float vKind;
      void main() {
        float size = iData.x, rot = iData.z;
        vec4 mv = viewMatrix * vec4(iPos, 1.0);
        vec2 stretch = vec2(1.0);
        if (iTint.a > 0.5) {
          // copo de ceniza: da vueltas (se aplana y se da vuelta)
          stretch = vec2(1.0, 0.18 + 0.82 * abs(cos(iVel.w)));
        } else if (iVel.w > 0.0) {
          // chorro: se estira en la dirección del movimiento en pantalla
          vec3 vv = (viewMatrix * vec4(iVel.xyz, 0.0)).xyz;
          vec2 sd = vv.xy / max(-mv.z, 0.05) - mv.xy * vv.z / max(mv.z * mv.z, 0.0025);
          float sl = length(sd);
          if (sl > 1e-3) { rot = atan(sd.y, sd.x) - 1.5708; float e = min(sl * 0.35, 1.0) * iVel.w; stretch = vec2(1.0 / (1.0 + e * 0.3), 1.0 + e * 1.4); }
        }
        float c = cos(rot), s = sin(rot);
        vec2 pq = position.xy * stretch;
        mv.xy += vec2(pq.x * c - pq.y * s, pq.x * s + pq.y * c) * size;
        gl_Position = projectionMatrix * mv;
        float v = iData.w;
        vUv = (uv + vec2(mod(v, 2.0), floor(v / 2.0))) * 0.5;
        vQ = uv;
        // se desvanece pegado a la cámara (al atravesar la nube)
        vA = iData.y * smoothstep(0.08, 0.38, -mv.z);
        vTint = iTint.rgb; vKind = iTint.a;
        vWorld = iPos;
      }`,fragmentShader:`
      uniform sampler2D uTex;
      varying vec2 vUv; varying vec2 vQ; varying float vA; varying vec3 vTint; varying vec3 vWorld; varying float vKind;
      ${le}
      void main() {
        float dens = texture2D(uTex, vUv).a;
        if (vKind > 0.5) {
          // ceniza: gris claro, con la luz del sol (sin brillo de humo)
          float m = smoothstep(0.35, 0.6, dens);
          if (m * vA < 0.05) discard;
          vec3 V = normalize(vWorld - cameraPosition);
          vec3 col = vTint * (uAmb * 0.9 + uSunCol * 0.45);
          gl_FragColor = vec4(col, m * vA);
          return;
        }
        // borde del quad siempre en cero (nunca un disco recortado)
        vec2 q = vQ * 2.0 - 1.0;
        float edge = 1.0 - smoothstep(0.55, 1.0, dot(q, q));
        float a = dens * vA * edge;
        if (a < 0.002) discard;
        vec3 col = smokeLight(vWorld, vTint, dens);
        gl_FragColor = vec4(col, a);
      }`}),Lt=new s.Mesh(X,ve);Lt.frustumCulled=!1,Lt.renderOrder=11,D.add(Lt);function dt(t,n,r,c,i,W,y){if(Q>=I){let u=0,e=-1;for(let V=0;V<16;V++){const v=Math.random()*Q|0,x=Y[v]/it[v];x>e&&(e=x,u=v)}te(u)}const l=Q++;return b[l*3]=t,b[l*3+1]=n,b[l*3+2]=r,m[l*3]=c,m[l*3+1]=i,m[l*3+2]=W,Y[l]=0,it[l]=y.life,st[l]=y.s0,Mt[l]=y.s1,At[l]=y.alpha,lt[l]=Math.random()*6.283,Ft[l]=(Math.random()-.5)*(y.spin||.8),rt[l]=y.kind||0,St[l]=y.variant!=null?y.variant:Math.random()*3|0,Dt[l]=y.drag,Ut[l]=y.lift,ct[l]=Math.random()*100,ot[l]=-1,l}function te(t){const n=--Q;t!==n&&(b[t*3]=b[n*3],b[t*3+1]=b[n*3+1],b[t*3+2]=b[n*3+2],m[t*3]=m[n*3],m[t*3+1]=m[n*3+1],m[t*3+2]=m[n*3+2],Y[t]=Y[n],it[t]=it[n],st[t]=st[n],Mt[t]=Mt[n],At[t]=At[n],lt[t]=lt[n],Ft[t]=Ft[n],rt[t]=rt[n],St[t]=St[n],Dt[t]=Dt[n],Ut[t]=Ut[n],ct[t]=ct[n],ot[t]=ot[n],Vt[t]=Vt[n])}const he=[[.97,.98,1.02],[.97,.98,1.02],[.62,.6,.57],[.8,.9,1.12],[.97,.98,1.02]],me=3,Z=[];for(let t=0;t<me;t++)Z.push({on:!1,c:new s.Vector3,v:new s.Vector3,ax:new s.Vector3,u:new s.Vector3,w:new s.Vector3,age:0,life:1,R0:.012,Rg:.1,spin:0,ph:[0,0,0,0],a:.2});const ye=new s.Vector3(0,1,0),pe=(t,n,r)=>{const c=Math.min(1,Math.max(0,(r-t)/(n-t)));return c*c*(3-2*c)},Nt=t=>t.R0+t.Rg*(1-Math.exp(-t.age*.9))+.02*t.age;function ge(t){for(const n of Z){if(!n.on)continue;if(n.age+=t,n.age>=n.life){n.on=!1;continue}const r=1-Math.exp(-.9*t);n.v.x+=(p.x-n.v.x)*r,n.v.y+=(p.y-n.v.y)*r+.03*t,n.v.z+=(p.z-n.v.z)*r,n.c.addScaledVector(n.v,t)}}function ee(t,n){const r=Z[ot[t]],c=r.age/r.life,i=Nt(r),W=ct[t],y=Math.min(1,.12+c*1.15),l=Vt[t]+r.spin*r.age,u=r.ph,e=Math.cos(l),V=Math.sin(l),v=i*(1+y*(.12*Math.sin(2*l+u[0]+r.age*.8)+.07*Math.sin(3*l+u[1]-r.age*1.1))+.05*Math.sin(W*3.1)),x=i*(y*(.2*Math.sin(2*l+u[2]+r.age*.6)+.14*Math.sin(l+u[3]))+.05*Math.sin(W*5.3)),a=i*.7*Math.pow(c,2.2),o=Math.sin(W+n*.9)*a,d=(.6*Math.sin(W*1.7+n*.6)+.5)*a,z=Math.cos(W*.6+n*.8)*a,f=r.u.x*e+r.w.x*V,C=r.u.y*e+r.w.y*V,P=r.u.z*e+r.w.z*V;b[t*3]=r.c.x+f*v+r.ax.x*x+o,b[t*3+1]=r.c.y+C*v+r.ax.y*x+d,b[t*3+2]=r.c.z+P*v+r.ax.z*x+z;const $=-r.u.x*V+r.w.x*e,et=-r.u.y*V+r.w.y*e,at=-r.u.z*V+r.w.z*e;m[t*3]=$*6,m[t*3+1]=et*6,m[t*3+2]=at*6}const H=new Float32Array(K*3),S=new Float32Array(K*3),ut=new Float32Array(K),bt=new Float32Array(K),kt=new Float32Array(K),Tt=new Float32Array(K),Wt=new Float32Array(K);let E=0;const tt=new s.InstancedBufferGeometry;tt.index=ft.index,tt.attributes.position=ft.attributes.position,tt.attributes.uv=ft.attributes.uv;const jt=new s.InstancedBufferAttribute(new Float32Array(K*3),3).setUsage(s.DynamicDrawUsage),qt=new s.InstancedBufferAttribute(new Float32Array(K*3),3).setUsage(s.DynamicDrawUsage),Ot=new s.InstancedBufferAttribute(new Float32Array(K*2),2).setUsage(s.DynamicDrawUsage);tt.setAttribute("iPos",jt),tt.setAttribute("iVel",qt),tt.setAttribute("iData",Ot),tt.instanceCount=0;const we=new s.ShaderMaterial({transparent:!0,depthWrite:!1,blending:s.AdditiveBlending,vertexShader:`
      attribute vec3 iPos; attribute vec3 iVel; attribute vec2 iData; varying vec2 vUv; varying float vH;
      void main() {
        // estela: del punto actual hacia atrás lo que recorre en ~1/40 s (como el ojo/la cámara la ve)
        vec4 a = viewMatrix * vec4(iPos, 1.0);
        vec4 b = viewMatrix * vec4(iPos - iVel * 0.025, 1.0);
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
        // blanco-amarillo caliente → naranja → rojo al enfriarse
        vec3 c = mix(vec3(1.0, 0.16, 0.02), mix(vec3(1.0, 0.55, 0.15), vec3(1.0, 0.92, 0.7), smoothstep(0.6, 1.0, vH)), smoothstep(0.1, 0.6, vH));
        gl_FragColor = vec4(c * g * vH * (1.5 + 5.0 * vH), 1.0);
      }`}),Gt=new s.Mesh(tt,we);Gt.frustumCulled=!1,Gt.renderOrder=12,D.add(Gt);let ae=0;const ne={wind:k,get count(){return Q+E+ae/2},wisp(t,n,r=1,c="cig"){const i=ce(c);i.fed=!0,i.feed.copy(t),i.feedV.copy(n),i.feedS=r},puff(t,n,r={}){const c=r.spread!=null?r.spread:.12;dt(t.x,t.y,t.z,n.x+(Math.random()-.5)*c,n.y+(Math.random()-.5)*c,n.z+(Math.random()-.5)*c,{life:(r.life||3.2)*(.8+Math.random()*.4),s0:r.s0||.03,s1:(r.s1||.42)*(.75+Math.random()*.5),alpha:r.alpha||.3,drag:r.drag||2.2,lift:r.lift!=null?r.lift:.06,kind:1,variant:Math.random()*3|0,spin:.7})},ash(t,n,r={}){const c=r.flakes||5;for(let i=0;i<c;i++)dt(t.x+(Math.random()-.5)*.006,t.y+(Math.random()-.5)*.006,t.z+(Math.random()-.5)*.006,n.x+(Math.random()-.5)*.2,n.y-.05-Math.random()*.1,n.z+(Math.random()-.5)*.2,{life:1.4+Math.random()*.6,s0:.0025+Math.random()*.0035,s1:.0035,alpha:1,drag:2.5,lift:-1.6-Math.random(),kind:2,variant:3,spin:9});for(let i=0;i<2;i++)dt(t.x,t.y,t.z,n.x*.5,n.y*.5-.02,n.z*.5,{life:1.2,s0:.006,s1:.035,alpha:.12,drag:4,lift:0,kind:1,variant:2,spin:.5})},spark(t,n,r={}){if(E>=K)return;const c=E++;H[c*3]=t.x,H[c*3+1]=t.y,H[c*3+2]=t.z,S[c*3]=n.x,S[c*3+1]=n.y,S[c*3+2]=n.z,ut[c]=0,bt[c]=r.life||.35,kt[c]=r.size||.0012,Tt[c]=r.heat!=null?r.heat:1,Wt[c]=r.grav!=null?r.grav:4},ring(t,n,r,c={}){const i=Z.find(u=>!u.on);if(!i)return!1;i.on=!0,i.age=0,i.life=(c.life||2.6)*(.9+Math.random()*.2),i.c.copy(t),i.v.copy(n).multiplyScalar(c.speed||1.2).add(r),i.ax.copy(n),i.u.crossVectors(n,ye),i.u.lengthSq()<1e-6&&i.u.set(1,0,0),i.u.normalize(),i.w.crossVectors(i.u,n).normalize(),i.R0=.012,i.Rg=.085+Math.random()*.03,i.spin=(Math.random()<.5?-1:1)*(.25+Math.random()*.25);for(let u=0;u<4;u++)i.ph[u]=Math.random()*6.283;const W=I<M?16:24,y=Z.indexOf(i),l=c.alpha||.21;for(let u=0;u<W;u++){const e=dt(t.x,t.y,t.z,0,0,0,{life:i.life-.001,s0:.006,s1:c.thick||.5,alpha:l*(.8+Math.random()*.4),drag:0,lift:0,kind:4,spin:.3});ot[e]=y,Vt[e]=(u+(Math.random()-.5)*.5)/W*6.283,ee(e,T)}return!0},clear(){Q=0,E=0;for(const t of R)t.n=0,t.id=null,t.gap=!0;for(const t of Z)t.on=!1},setVariant(t){return mt[t]&&(U=mt[t]),ne.variant},get variant(){return Object.keys(mt).find(t=>mt[t]===U)},debug(){return{puffs:Q,rings:Z.filter(t=>t.on).map(t=>({age:+t.age.toFixed(2),R:+Nt(t).toFixed(3),cam:[+(t.c.x-h.x).toFixed(2),+(t.c.y-h.y).toFixed(2),+(t.c.z-h.z).toFixed(2)],ahead:+((t.c.x-h.x)*w.x+(t.c.y-h.y)*w.y+(t.c.z-h.z)*w.z).toFixed(2),ax:t.ax.toArray().map(n=>+n.toFixed(2))})),chains:R.filter(t=>t.n).map(t=>({id:t.id,n:t.n,air:+t.air.toFixed(2),sh:+It(t).toFixed(2)}))}},setQuality(t){I=F(t)?320:M,g=F(t)?1:2},update(t,n,r){r=r||B,T+=t,_++,r.getWorldPosition(h),r.getWorldDirection(w),r.isPerspectiveCamera&&(zt.uniforms.uPix.value=2*Math.tan(r.fov*Math.PI/360)/Math.max(200,innerHeight*Math.min(2,devicePixelRatio||1)));const c=.75+.35*Math.sin(n*.37)*Math.sin(n*.11+1.3)+.15*Math.sin(n*1.3);p.copy(k).multiplyScalar(c),ae=de(t,n),ge(t);for(let a=Q-1;a>=0;a--){if(Y[a]+=t,Y[a]>=it[a]||rt[a]===4&&!Z[ot[a]].on){te(a);continue}if(rt[a]===4){ee(a,n);continue}const o=1-Math.exp(-Dt[a]*t),d=ct[a],z=b[a*3],f=b[a*3+1],C=b[a*3+2],P=(rt[a]===2?.25:.3)*Math.min(1,Y[a]*1.2),$=Math.sin(f*7+n*1.3+d)*P,et=Math.cos(f*6.1-n*1.1+d*1.7)*P,at=Math.sin(z*5.3+C*4.7+n)*P*.4;m[a*3]+=(p.x+$-m[a*3])*o,m[a*3+1]+=(p.y+at-m[a*3+1])*o+Ut[a]*t,m[a*3+2]+=(p.z+et-m[a*3+2])*o,b[a*3]=z+m[a*3]*t,b[a*3+1]=f+m[a*3+1]*t,b[a*3+2]=C+m[a*3+2]*t,lt[a]+=Ft[a]*t}for(let a=0;a<Q;a++)Zt[a]=a,Pt[a]=(b[a*3]-h.x)*w.x+(b[a*3+1]-h.y)*w.y+(b[a*3+2]-h.z)*w.z;const i=Zt.subarray(0,Q);i.sort(ue);const W=Bt.array,y=Rt.array,l=Ht.array,u=_t.array;let e=0;for(const a of i){if(Pt[a]<-.05)continue;const o=Y[a]/it[a],d=rt[a],z=Math.min(1,Y[a]/(d===2?.02:d===4?.15:.1));let f=st[a]+(Mt[a]-st[a])*(d===2?0:Math.pow(o,.6)),C=At[a]*z*(d===2?1-Math.pow(o,4):(1-o)*(1-o)/(1+o*2));if(d===4){const $=Z[ot[a]];f=st[a]+Nt($)*(Mt[a]+.35*o*o),C=At[a]*z*(1-pe(.4,1,o))*(1-.3*o)}W[e*3]=b[a*3],W[e*3+1]=b[a*3+1],W[e*3+2]=b[a*3+2],y[e*4]=f,y[e*4+1]=C,y[e*4+2]=lt[a],y[e*4+3]=St[a];const P=he[d];l[e*4]=P[0],l[e*4+1]=P[1],l[e*4+2]=P[2],l[e*4+3]=d===2?1:0,d===4?(u[e*4]=m[a*3],u[e*4+1]=m[a*3+1],u[e*4+2]=m[a*3+2],u[e*4+3]=.7*(1-.6*o)):(u[e*4]=m[a*3]-p.x,u[e*4+1]=m[a*3+1],u[e*4+2]=m[a*3+2]-p.z,u[e*4+3]=d===2?lt[a]*1.7+ct[a]:Math.max(0,1-o*2.2)),e++}X.instanceCount=e,G(Bt,e),G(Rt,e),G(Ht,e),G(_t,e);for(let a=E-1;a>=0;a--){if(ut[a]+=t,ut[a]>=bt[a]){const d=--E;a!==d&&(H[a*3]=H[d*3],H[a*3+1]=H[d*3+1],H[a*3+2]=H[d*3+2],S[a*3]=S[d*3],S[a*3+1]=S[d*3+1],S[a*3+2]=S[d*3+2],ut[a]=ut[d],bt[a]=bt[d],kt[a]=kt[d],Tt[a]=Tt[d],Wt[a]=Wt[d]);continue}const o=1-Math.exp(-1.5*t);S[a*3]+=(p.x-S[a*3])*o,S[a*3+2]+=(p.z-S[a*3+2])*o,S[a*3+1]-=Wt[a]*t,H[a*3]+=S[a*3]*t,H[a*3+1]+=S[a*3+1]*t,H[a*3+2]+=S[a*3+2]*t}const V=jt.array,v=qt.array,x=Ot.array;for(let a=0;a<E;a++){const o=ut[a]/bt[a];V[a*3]=H[a*3],V[a*3+1]=H[a*3+1],V[a*3+2]=H[a*3+2],v[a*3]=S[a*3],v[a*3+1]=S[a*3+1],v[a*3+2]=S[a*3+2],x[a*2]=kt[a],x[a*2+1]=Tt[a]*(1-o*o)}tt.instanceCount=E,G(jt,E),G(qt,E),G(Ot,E)}};return ne}export{ke as createSmoke};
