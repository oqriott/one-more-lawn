import*as F from"three";import{clamp as j,smoothstep as S}from"../util/math.js";import{MB as X,curve as G}from"./gardengeo.js";import{NOISE_GLSL as e0}from"./gfx.js";const _=(f,u,t)=>new F.Vector3(f,u,t),I=Math.PI*2,W=(f,u,t)=>{const i=(f-u)/t;return Math.exp(-i*i)};function O(f,u,t,i,g,M,k,y,w){const b=(f-i)/k,n=(u-g)/y,c=(t-M)/w,d=b/k,m=n/y,x=c/w,e=Math.sqrt(b*b+n*n+c*c),a=Math.sqrt(d*d+m*m+x*x);return a<1e-9?-Math.min(k,y,w):e*(e-1)/a}function $(f,u,t,i,g,M){const k=g[0]-i[0],y=g[1]-i[1],w=g[2]-i[2],b=f-i[0],n=u-i[1],c=t-i[2],d=j((b*k+n*y+c*w)/(k*k+y*y+w*w),0,1),m=b-k*d,x=n-y*d,e=c-w*d;return Math.sqrt(m*m+x*x+e*e)-(Array.isArray(M)?M[0]+(M[1]-M[0])*d:M)}const h0=(f,u,t)=>{const i=Math.max(t-Math.abs(f-u),0)/t;return Math.min(f,u)-i*i*t*.25};function a0(f,u,t,i){const g=f.P,M=f.I;let k=0;for(let y=t;y<M.length;y+=3){const w=M[y]*3,b=M[y+1]*3,n=M[y+2]*3,c=g[b]-g[w],d=g[b+1]-g[w+1],m=g[b+2]-g[w+2],x=g[n]-g[w],e=g[n+1]-g[w+1],a=g[n+2]-g[w+2],p=d*a-m*e,v=m*x-c*a,r=c*e-d*x;k+=p*(g[w]-i[0])+v*(g[w+1]-i[1])+r*(g[w+2]-i[2])}if(k<0){for(let y=t;y<M.length;y+=3){const w=M[y+1];M[y+1]=M[y+2],M[y+2]=w}f.smooth(u,t)}}function d0(f,u,t,i,g=null){const M=u.length,k=u.map((y,w)=>_().subVectors(u[Math.min(M-1,w+1)],u[Math.max(0,w-1)]).normalize());return f.surf(i,M-1,(y,w,b)=>{const n=Math.round(w*(M-1)),c=k[n],d=y*I,[m,x]=t(n/(M-1),d);b.set(u[n].x+Math.sin(d)*x,u[n].y-c.z*Math.cos(d)*m,u[n].z+c.y*Math.cos(d)*m)},[1,1,1],{flip:!0,uvFn:g?(y,w)=>g(w,y*I):null})}function n0(f,u,t,i,g,M,k,y){let w=0,b=1,n=0;for(const c of y){const d=f(u+g*c,t+M*c,i+k*c);w+=b*j((c-d)/c,0,1),n+=b,b*=.7}return j(1-w/n*1.25,0,1)}const D={z0:-.14,z1:.18,zs:-.085,zt:.18};function u0(f){if(f<.38){const t=(.38-f)/.38;return Math.sqrt(Math.max(0,1-t*t))}const u=(f-.38)/.62;return Math.pow(Math.max(0,1-Math.pow(u,2.1)),.72)}const s0=f=>-.42+.5*S(0,1,f),l0=f=>.8+.32*S(.72,1,f),c0=f=>{const u=(f-.22)/.62;return .035+.11*u*u};function r0(f,u){const t=s0(f)-(f<.5?.035*Math.abs(Math.sin(f*Math.PI*12))*S(.05,.15,f):0);return Math.min(f-c0(u),(u-t)*.45,(l0(f)-u)*.45)}function v0(f,u){const t=D.z0+(D.z1-D.z0)*f,i=u0(f),g=.063*i*(1-.12*S(.6,1,f)),M=.055*i,k=.07*i*(1+.1*W(f,.28,.18))*(1-.3*S(.55,1,f)),y=.56+.045*Math.pow(S(.5,1,f),1.4)-.006*W(f,.2,.2),w=Math.cos(u),b=Math.sin(u),n=k+(M-k)*S(-.35,.35,w);let c=g*Math.sign(b)*Math.pow(Math.abs(b),.9),d=y+n*w;const m=(t-D.zs)/(D.zt-D.zs),x=.0034*S(-.004,.035,r0(m,w))*S(0,.35,i)+.002*W(m,.55,.3)*S(-.01,.05,r0(m,w));return c+=b*x,d+=w*x*.6,[c,d,t,m,w]}const P=512,L=256;let Y=null;function x0(){if(Y)return Y;const f=new Float32Array(P),u=new Float32Array(P),t=new Float32Array(P),i=new Float32Array(P);for(let e=0;e<P;e++){const a=(e+.5)/P;f[e]=a,u[e]=s0(a),i[e]=l0(a),t[e]=u[e]-(a<.5?.035*Math.abs(Math.sin(a*Math.PI*12))*S(.05,.15,a):0)}const g=new Float32Array(P*L),M=(e,a,p)=>{const v=p<=e?0:p>=a?1:(p-e)/(a-e);return v*v*(3-2*v)};for(let e=0;e<L;e++){const a=-1+2*(e+.5)/L,p=c0(a),v=.47+.045*Math.sin(a*8+1),r=a/.19;for(let o=0;o<P;o++){const l=f[o],s=Math.min(l-p,(a-t[o])*.45,(i[o]-a)*.45);if(s<-.012)continue;let h=.5*M(-.006,.004,s);if(s>0){let z;if(l<v){const C=l/.07,N=Math.floor(C);let A=.35;for(let B=N;B<=N+1;B++){const E=(B&1)*.5,K=Math.round(r-E)+E,V=C-B,R=r-K;if(V*V+R*R<.49){A=(V+.7)/1.4;break}}z=A*(.7+.3*A)}else{const C=(a-u[o])/.15-(l-v)*.9,N=Math.floor(C),A=C-N,B=1-A,E=(A-.5)/.05;z=B*(.75+.25*B)*.9+(E*E<9?.14*Math.exp(-E*E):0);const K=.985-.02*N-.03*(2*A-1)*(2*A-1);l>K&&(z*=.4)}h+=.6*z*(s>=.02?1:M(0,.02,s))}g[e*P+o]=h}}const k=(e,a)=>{const p=new Float32Array(P*L),v=new Float32Array(P*L);for(let r=0;r<L;r++){const o=r*P;let l=0,s=0;for(let h=0;h<a&&h<P;h++)l+=e[o+h],s++;for(let h=0;h<P;h++)h+a<P&&(l+=e[o+h+a],s++),h-a-1>=0&&(l-=e[o+h-a-1],s--),p[o+h]=l/s}for(let r=0;r<P;r++){let o=0,l=0;for(let s=0;s<a&&s<L;s++)o+=p[s*P+r],l++;for(let s=0;s<L;s++)s+a<L&&(o+=p[(s+a)*P+r],l++),s-a-1>=0&&(o-=p[(s-a-1)*P+r],l--),v[s*P+r]=o/l}return v},y=k(g,1),w=k(g,3),b=new Uint8Array(P*L*4),n=new Uint8Array(P*L*4),c=1.1;for(let e=0;e<L;e++)for(let a=0;a<P;a++){const p=e*P+a,v=p*4,r=(y[e*P+Math.min(P-1,a+1)]-y[e*P+Math.max(0,a-1)])*c,o=(y[Math.min(L-1,e+1)*P+a]-y[Math.max(0,e-1)*P+a])*c,l=1/Math.sqrt(r*r+o*o+1);b[v]=(-r*l*.5+.5)*255,b[v+1]=(-o*l*.5+.5)*255,b[v+2]=(l*.5+.5)*255,b[v+3]=255;let s=(w[p]-y[p])*2.2;s=s<0?0:s>1?1:s,n[v]=255*(1-.62*s),n[v+1]=255*(1-.68*s),n[v+2]=255*(1-.72*s),n[v+3]=255}const d=(e,a)=>{const p=new F.DataTexture(e,P,L,F.RGBAFormat);return a&&(p.colorSpace=F.SRGBColorSpace),p.wrapS=p.wrapT=F.ClampToEdgeWrapping,p.generateMipmaps=!0,p.minFilter=F.LinearMipmapLinearFilter,p.magFilter=F.LinearFilter,p.anisotropy=8,p.needsUpdate=!0,p},m=d(b,!1),x=d(n,!0);return Y={normal:m,map:x},Y}function g0(){const f=x0(),u=new F.MeshStandardMaterial({vertexColors:!0,map:f.map,normalMap:f.normal,normalScale:new F.Vector2(1.6,1.6),roughness:.5,metalness:0,envMapIntensity:.75});return u.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vLP;
varying vec3 vLN;
varying vec3 vXV;
varying float vFlag;
varying float vAux;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
vLN = objectNormal;
vXV = normalize(normalMatrix * vec3(1.0, 0.0, 0.0));`).replace("#include <begin_vertex>",`#include <begin_vertex>
vLP = position;
vFlag = uv.x < -0.5 ? -uv.x : 0.0;
vAux = uv.y;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLP;
varying vec3 vLN;
varying vec3 vXV;
varying float vFlag;
varying float vAux;
`+e0+`
        float fFade, fDirt, fGloss;`).replace("#include <color_fragment>",`#include <color_fragment>
        {
          vec3 lp = vLP; vec3 ln = normalize(vLN);
          float shade = diffuseColor.r;                       // cavidades de las plumas × oclusión
          vec3 pink = vec3(0.86, 0.25, 0.44);
          vec3 col = pink; float isPink = 1.0; fGloss = 0.0;
          float nA = wNoise(lp.xy * 900.0 + lp.z * 300.0);
          // pico: base rosa → banda clara → punta negra (pintada a mano: el borde no es parejo)
          if (vFlag > 1.5 && vFlag < 2.5) {
            float t = vAux + (nA - 0.5) * 0.04;
            vec3 pale = vec3(0.92, 0.86, 0.8);
            col = mix(mix(pink, pale, smoothstep(0.1, 0.24, t)), vec3(0.028, 0.026, 0.026), smoothstep(0.43, 0.47, t));
            isPink = 1.0 - smoothstep(0.1, 0.24, t);
            fGloss = smoothstep(0.43, 0.47, t);
          }
          // ojo pintado: blanco con contorno negro y pupila (de los dos lados de la cabeza)
          {
            float d = length(lp.yz - vec2(0.9615, -0.1405));
            float side = smoothstep(0.008, 0.012, abs(lp.x));
            float ring = 1.0 - smoothstep(0.0056, 0.0064, d), pup = 1.0 - smoothstep(0.0028, 0.0034, d);
            float outl = ring * smoothstep(0.0046, 0.0053, d);
            col = mix(col, vec3(0.86, 0.84, 0.78), ring * side);
            col = mix(col, vec3(0.025), max(pup, outl) * side);
            isPink *= 1.0 - ring * side; fGloss = max(fGloss, pup * side * 0.8);
          }
          // desteñido por el sol: arriba casi blanco, a manchas; abajo queda el rosa (sucio)
          float up = clamp(ln.y * 0.5 + 0.5, 0.0, 1.0);
          float blot = wFbm(lp.xz * 26.0 + lp.y * 11.0);
          fFade = clamp(smoothstep(0.5, 0.98, up) * 0.9 + (blot - 0.5) * 0.5 + 0.05, 0.0, 1.0) * isPink;
          col = mix(col, vec3(0.94, 0.79, 0.79), fFade * 0.82);
          col = mix(col, vec3(0.88, 0.6, 0.66), isPink * (0.22 + 0.25 * smoothstep(0.4, 0.7, blot)));   // viejo: todo un poco lavado
          col = mix(col, vec3(0.97, 0.9, 0.88), fFade * smoothstep(0.62, 0.8, blot) * 0.5);   // tiza
          // rayones finos (plástico blanqueado)
          float sc = abs(wNoise(vec2(lp.z * 70.0 + lp.y * 30.0, lp.y * 14.0 - lp.x * 40.0)) - 0.5);
          float scr = (1.0 - smoothstep(0.004, 0.012, sc)) * smoothstep(0.55, 0.75, wNoise(lp.zy * 16.0 + 4.0)) * isPink;
          col = mix(col, vec3(0.98, 0.9, 0.9), scr * 0.55);
          // mugre: abajo (barro de lluvia y de la tierra), chorreado vertical bajo las alas, salpicaduras
          float low = 1.0 - smoothstep(0.5, 0.58, lp.y);
          float under = clamp(-ln.y, 0.0, 1.0);
          float mudN = wFbm(lp.xz * 34.0 + lp.y * 22.0);
          fDirt = low * (0.35 + 0.65 * under) * smoothstep(0.25, 0.55, mudN);
          float streak = smoothstep(0.6, 0.85, wNoise(vec2((lp.z + lp.x * 0.7) * 95.0, lp.y * 5.0))) * (1.0 - smoothstep(0.5, 0.6, lp.y)) * smoothstep(0.44, 0.5, lp.y) * (1.0 - abs(ln.y));
          float splash = smoothstep(0.8, 0.88, wNoise(lp.xz * 240.0 + lp.y * 210.0)) * smoothstep(0.6, 0.48, lp.y);
          col *= mix(1.0, 0.82, (1.0 - smoothstep(0.5, 0.6, lp.y)) * isPink);   // la mitad de abajo, percudida
          float splash2 = smoothstep(0.83, 0.9, wNoise(lp.zy * 520.0 + lp.x * 200.0)) * (1.0 - smoothstep(0.5, 0.7, lp.y)) * 0.8;
          vec3 mud = vec3(0.33, 0.25, 0.19);
          col = mix(col, mud, clamp(fDirt * 0.85 + streak * 0.35 + max(splash, splash2) * 0.75, 0.0, 1.0));
          fDirt = clamp(fDirt + max(splash, splash2) * 0.6, 0.0, 1.0);
          // recortes de pasto pegados (del lado que da al patio)
          float grass = smoothstep(0.86, 0.92, wNoise(lp.zy * 240.0 + 9.0)) * smoothstep(0.0, 0.02, lp.x) * (1.0 - smoothstep(0.52, 0.62, lp.y));
          col = mix(col, vec3(0.28, 0.36, 0.12), grass * 0.85);
          // rajadura en el lomo, cerca de la cola (con tierra adentro)
          {
            float yc = 0.6 + 0.05 * (lp.z - 0.06) + 0.004 * (wFbm(vec2(lp.z * 90.0, 3.0)) - 0.5) + 0.0012 * (wNoise(vec2(lp.z * 700.0, 7.0)) - 0.5);
            float dc = abs(lp.y - yc);
            float on = smoothstep(0.05, 0.06, lp.z) * (1.0 - smoothstep(0.1, 0.11, lp.z)) * step(0.0, lp.x);
            float wdt = 0.00025 + 0.00025 * smoothstep(0.1, 0.065, lp.z);
            float cfade = 1.0 - smoothstep(0.0006, 0.002, fwidth(lp.y));
            col = mix(col, vec3(0.2, 0.13, 0.11), (1.0 - smoothstep(wdt, wdt + 0.00035, dc)) * on * cfade * 0.85);
            col = mix(col, mud * 1.2, (1.0 - smoothstep(0.0, 0.003, dc)) * on * 0.25);
          }
          // costura del molde (x = 0): una línea apenas más clara con sombrita al costado
          float fwX = fwidth(lp.x);
          float seamFade = 1.0 - smoothstep(0.0008, 0.003, fwX);
          col = mix(col, col * 0.72, (smoothstep(0.0007, 0.001, abs(lp.x)) * (1.0 - smoothstep(0.0011, 0.0017, abs(lp.x)))) * seamFade * 0.6);
          col = mix(col, col * 1.12 + 0.03, (1.0 - smoothstep(0.0002, 0.0007, abs(lp.x))) * seamFade * 0.5);
          diffuseColor.rgb = col * shade;
        }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        {
          // costura del molde en relieve (gradiente analítico de una lomita en x = 0)
          float sx = vLP.x, w = 0.0008;
          float dh = -2.0 * sx / (w * w) * 0.00026 * exp(-sx * sx / (w * w));
          dh *= 1.0 - smoothstep(0.0008, 0.003, fwidth(vLP.x));
          vec3 g = vXV * dh;
          normal = normalize(normal - (g - normal * dot(normal, g)));
        }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = mix(0.4, 0.72, fFade);
        roughnessFactor = mix(roughnessFactor, 0.9, fDirt);
        roughnessFactor = mix(roughnessFactor, 0.3, fGloss);`)},u.customProgramCacheKey=()=>"gardenFlamingo1",u}const q=[[.575,-.078,.03,.03],[.613,-.112,.024,.022],[.665,-.146,.0175,.0162],[.73,-.156,.0152,.0143],[.795,-.134,.0142,.0133],[.852,-.104,.0133,.0124],[.9,-.097,.0128,.0119],[.934,-.108,.0162,.0143],[.951,-.13,.0212,.0172],[.956,-.151,.0168,.0136],[.956,-.1655,.0108,.0088],[.9505,-.1835,.0088,.0067],[.9385,-.1975,.0069,.0053],[.9205,-.2035,.0046,.0036],[.905,-.2005,0,0]],Z=9.6;function P0(f,u,t){const i=new X,g=i.nv,M=i.ni;let k=null;i.surf(52,56,(o,l,s)=>{k=v0(.5-.5*Math.cos(Math.PI*l),o*I),s.set(k[0],k[1],k[2])},[1,1,1],{uvFn:()=>[j(k[3],0,1),(k[4]+1)/2]}),a0(i,g,M,[0,.565,.01]);const y=q.map(([o,l])=>[0,o,l]),w=72,b=G(y,w),n=(o,l)=>{const s=o*(q.length-1),h=Math.min(q.length-2,Math.floor(s)),z=s-h,C=z*z*(3-2*z);return q[h][l]+(q[h+1][l]-q[h][l])*C},c=i.nv;d0(i,b,(o,l)=>{let s=n(o,2),h=n(o,3);if(o*(q.length-1)>Z){const C=Math.cos(l);s*=C>0?.85+.15*(1-C):1.08,h*=1-.25*Math.max(0,Math.cos(l))**4}return[s,h]},18,o=>{const l=o*(q.length-1);return l>Z-.6?[-2,j((l-Z+.6)/(q.length-1-Z+.6),0,1)]:[-1,0]});const d=[[-.016,.006],[.016,.004]];for(const[o,l]of d){const s=i.nv;i.sweep([_(o,.515,l),_(o,.497,l),_(o,.486,l),_(o,.481,l)],[.0068,.0064,.0056,0],12,[1,1,1]);for(let h=s;h<i.nv;h++)i.U[h*2]=-1,i.U[h*2+1]=0}const m=[];for(let o=0;o<y.length-2;o+=2)m.push([y[o],y[o+2],[q[o][3],q[o+2][3]]]);const x=d.map(([o,l])=>[[o,0,l],[o,.5,l]]);let e=!1;const a=(o,l,s)=>{let h=e?1:Math.min(O(o,l,s,0,.555,0,.062,.068,.13),O(o,l,s,0,.585,.11,.035,.04,.08));for(let z=0;z<m.length;z++){const C=m[z];h=Math.min(h,$(o,l,s,C[0],C[1],C[2]))}for(let z=0;z<x.length;z++)h=Math.min(h,$(o,l,s,x[z][0],x[z][1],.0035));return Math.min(h,l-.03)};for(let o=0;o<i.nv;o++){const l=i.P[o*3],s=i.P[o*3+1],h=i.P[o*3+2];e=o<c;const C=.35+.65*n0(a,l,s,h,i.N[o*3],i.N[o*3+1],i.N[o*3+2],[.008,.022,.045]);i.C[o*3]=C,i.C[o*3+1]=C,i.C[o*3+2]=C}const p=i.build(),v=new F.Mesh(p,g0());u.decompose(v.position,v.quaternion,v.scale),v.updateMatrix(),v.matrixAutoUpdate=!1,v.castShadow=v.receiveShadow=!0,v.name="flamingo",f.add(v);let r=0;if(t){const o=[[[-.016,.505,.006],[-.0175,.36,.004],[-.019,.2,0],[-.021,.05,-.004],[-.022,-.12,-.008]],[[.016,.505,.004],[.017,.4,.008],[.0215,.3,.019],[.0205,.235,.013],[.0235,.12,-.002],[.027,-.12,0]]],l=t.ni,s=new F.Matrix4().copy(u).invert(),h=_();for(const z of o){const C=G(z,26).map(N=>N.applyMatrix4(u));t.sweep(C,.0028,7,(N,A,B,E,K,V)=>{h.set(N,A,B).applyMatrix4(s);const R=h.y,m0=j(1-(R-.02)/.16,0,1)*(.6+.4*Math.sin(R*90+E*6)**2),f0=j(1-(R-.02)/.06,0,1);let T=[.26,.265,.26];T=T.map((H,Q)=>H+([.4,.22,.1][Q]-H)*m0*.85),T=T.map((H,Q)=>H+([.22,.17,.12][Q]-H)*f0*.8),V[0]=T[0],V[1]=T[1],V[2]=T[2]})}r=(t.ni-l)/3}return{mesh:v,tris:p.index.count/3+r}}const i0=[[0,.045,.006,.0235,.0195,.034],[0,.048,-.017,.024,.0196,.019],[0,.0625,-.03,.0168,.0145,.014],[0,.075,-.04,.0156,.016,.0172],[0,.0505,.036,.0105,.0085,.017]],U=(f,u,t)=>{let i=1;for(let g=0;g<i0.length;g++){const M=i0[g];i=h0(i,O(f,u,t,M[0],M[1],M[2],M[3],M[4],M[5]),.0095)}return i},o0=[0,.075,-.04],w0=.0164,y0=_(.78,.32,-.54).normalize(),p0=_(o0[0],o0[1],o0[2]).addScaledVector(y0,w0-9e-4),J=[[-.036,.0088,.006],[-.012,.0093,.001],[.012,.0094,-.002],[.035,.0086,-.006]],t0=.0086;function M0(){const f=new F.MeshStandardMaterial({vertexColors:!0,roughness:.15,metalness:0,envMapIntensity:1});return f.onBeforeCompile=u=>{u.uniforms.uEye={value:p0.clone()},u.vertexShader=u.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vLP;
varying vec3 vLN;
varying vec2 vPU;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
vLN = objectNormal;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vLP = position;
vPU = uv;`),u.fragmentShader=u.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLP;
varying vec3 vLN;
varying vec2 vPU;
uniform vec3 uEye;
`+e0+`
        float bChip, bGrime, bCrack, bMatte;
        vec2 bH22(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
        // craquelado: distancia al borde de la celda de Voronoi (d2 − d1)
        float bCell(vec2 p) {
          vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
          for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
            vec2 g = vec2(float(x), float(y)); vec2 r = g + bH22(i + g) - f; float d = dot(r, r);
            if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
          }
          return sqrt(d2) - sqrt(d1);
        }`).replace("#include <color_fragment>",`#include <color_fragment>
        {
          vec3 lp = vLP; vec3 ln = normalize(vLN);
          float ao = vColor.r, wear = vColor.g;
          float flag = floor(vPU.x + 0.001), al = fract(vPU.x + 0.001) * 2.0, ac = vPU.y;
          vec3 tw = pow(abs(ln), vec3(4.0)); tw /= dot(tw, vec3(1.0));
          float nBr = wNoise(lp.zy * 260.0) * tw.x + wNoise(lp.xz * 260.0 + 3.1) * tw.y + wNoise(lp.xy * 260.0 + 7.3) * tw.z;
          float nBig = wNoise(lp.zy * 70.0) * tw.x + wNoise(lp.xz * 70.0 + 3.1) * tw.y + wNoise(lp.xy * 70.0 + 7.3) * tw.z;
          vec3 blue = vec3(0.075, 0.25, 0.64), sky = vec3(0.24, 0.47, 0.8), navy = vec3(0.025, 0.06, 0.21);
          vec3 rust = vec3(0.74, 0.34, 0.12), cream = vec3(0.9, 0.86, 0.76);
          vec3 col = blue; bMatte = 0.0;
          if (flag < 0.5) {
            // cuerpo: lomo y cabeza azules, pecho óxido, panza crema (bordes de pincel)
            float d = dot(lp - vec3(0.0, 0.0705, -0.052), normalize(vec3(0.0, 0.935, 0.354))) + (nBr - 0.5) * 0.0045;
            float front = 1.0 - smoothstep(-0.0012, 0.0012, d);
            float belly = smoothstep(-0.002, 0.002, (0.039 - lp.y) + (lp.z + 0.016) * 0.3 + (nBr - 0.5) * 0.005);
            col = mix(blue, mix(rust, cream, belly), front);
            col = mix(col, sky, smoothstep(0.55, 0.85, nBr) * (1.0 - front) * 0.35);   // pinceladas más claras
            // anillo blanco alrededor del ojo y un trazo oscuro del pico al ojo
            vec3 eC = vec3(sign(lp.x) * uEye.x, uEye.y, uEye.z);
            float de = length(lp - eC);
            col = mix(col, vec3(0.93, 0.92, 0.88), (1.0 - smoothstep(0.0047, 0.0054, de)));
            float lore = (1.0 - smoothstep(0.0012, 0.002, abs(lp.y - 0.078 + (lp.z + 0.05) * 0.06))) * smoothstep(-0.062, -0.058, lp.z) * (1.0 - smoothstep(-0.052, -0.049, lp.z)) * smoothstep(0.006, 0.009, abs(lp.x));
            col = mix(col, navy, lore * 0.8);
          } else if (flag < 1.5) {
            // ala: cobertoras celestes en escamas, remeras azul oscuro con borde claro, puntas negras
            vec3 c;
            if (al < 0.46) {
              vec2 q = vec2(al / 0.11, (ac + 1.0) / 0.42); float best = 0.0; float hit = 0.0;
              for (int k = 0; k < 2; k++) { float r = floor(q.x) + float(k); float off = mod(r, 2.0) * 0.5; float cc = floor(q.y - off + 0.5) + off; vec2 dd = q - vec2(r, cc); float dl = length(dd); if (hit < 0.5 && dl < 0.72) { best = dl / 0.72; hit = 1.0; } }
              c = mix(sky, blue, smoothstep(0.3, 1.0, best));
              c = mix(c, navy, smoothstep(0.84, 0.97, best) * 0.85);
            } else {
              float w = (ac + 1.0) / 0.38 - (al - 0.46) * 2.2; float fw = fract(w);
              c = mix(blue * 0.9, navy, smoothstep(0.46, 0.9, al));
              c = mix(c, vec3(0.62, 0.74, 0.9), smoothstep(0.86, 0.93, fw) * 0.75);
              c = mix(c, navy * 0.5, (1.0 - smoothstep(0.0, 0.08, fw)) * 0.7);
            }
            col = mix(c, navy * 0.6, smoothstep(0.88, 0.98, al));
          } else if (flag < 2.5) {
            // cola: plumas en abanico, azul a negro en la punta
            float st = fract(lp.x / 0.0042 + 0.5);
            col = mix(blue * 0.85, navy * 0.7, smoothstep(0.35, 0.95, al));
            col = mix(col, navy * 0.5, (1.0 - smoothstep(0.0, 0.1, abs(st - 0.5) - 0.4)) * 0.6 * smoothstep(0.15, 0.3, al));
          } else if (flag < 3.5) {
            col = mix(vec3(0.16, 0.14, 0.13), vec3(0.04), smoothstep(0.3, 0.9, al));       // pico
          } else if (flag < 4.5) {
            col = vec3(0.012, 0.01, 0.01);                                                 // ojo de vidrio
          } else if (flag < 5.5) {
            col = vec3(0.3, 0.2, 0.18); bMatte = 0.5;                                     // patitas
          } else if (flag < 6.5) {
            // ramita: esmalte marrón con vetas; los cortes de las puntas, claros con anillos
            float vet = wNoise(vec2(lp.x * 55.0, atan(lp.y - 0.009, lp.z) * 9.0));
            col = mix(vec3(0.3, 0.19, 0.1), vec3(0.17, 0.1, 0.05), smoothstep(0.35, 0.75, vet));
            float cut = smoothstep(0.75, 0.9, abs(ln.x)) * smoothstep(0.03, 0.034, abs(lp.x));
            float rr = length(lp.yz - vec2(0.009, lp.x > 0.0 ? -0.006 : 0.006));
            col = mix(col, mix(vec3(0.72, 0.56, 0.36), vec3(0.5, 0.36, 0.2), smoothstep(0.3, 0.7, fract(rr * 520.0))), cut);
            // caca de pájaro, seca, en la ramita (es un bebedero)
            float dp = length(vec2(lp.x - 0.024, lp.z + 0.004) * vec2(1.0, 1.4)) + (nBr - 0.5) * 0.002;
            float poo = (1.0 - smoothstep(0.0032, 0.0042, dp)) * step(0.012, lp.y);
            col = mix(col, mix(vec3(0.92, 0.9, 0.84), vec3(0.3, 0.28, 0.24), 1.0 - smoothstep(0.0, 0.0012, dp)), poo);
            bMatte = poo;
          } else {
            col = mix(vec3(0.22, 0.4, 0.12), vec3(0.45, 0.6, 0.22), smoothstep(0.9, 1.0, 1.0 - abs(ac)));   // hojita
          }
          // sol: arriba más lavado; esmalte fino en los cantos (más claro) y espeso en los huecos (más oscuro)
          float sun = clamp(ln.y, 0.0, 1.0) * (0.55 + 0.6 * nBig);
          float lum = dot(col, vec3(0.3, 0.59, 0.11));
          col = mix(col, vec3(lum) * 1.05 + vec3(0.07, 0.07, 0.065), clamp(sun, 0.0, 1.0) * 0.2 * (flag > 3.5 && flag < 4.5 ? 0.0 : 1.0));
          col *= mix(0.62, 1.04, ao);
          col = mix(col, col * 1.22 + 0.025, wear * 0.35);
          // craquelado del esmalte (rayitas oscuras de mugre metida), triplanar, se apaga de lejos
          vec3 cp = lp * 330.0;
          float cr = bCell(cp.zy) * tw.x + bCell(cp.xz + 5.3) * tw.y + bCell(cp.xy + 9.1) * tw.z;
          float fwC = fwidth(cp.x) + fwidth(cp.y);
          float lw = max(0.05, fwC * 0.6);
          bCrack = (1.0 - smoothstep(lw * 0.5, lw, cr)) * (0.05 / lw) * (1.0 - smoothstep(0.6, 1.4, fwC));
          bCrack *= (flag > 3.5 && flag < 5.5) ? 0.0 : 1.0;
          col = mix(col, col * 0.45 + vec3(0.04, 0.035, 0.02), clamp(bCrack, 0.0, 1.0) * (0.45 + 0.5 * lum));
          // saltaduras: se ve el bizcocho (barro claro, mate) con un borde oscuro; más en puntas y cantos
          float nC = (wNoise(lp.zy * 520.0) * tw.x + wNoise(lp.xz * 520.0 + 3.1) * tw.y + wNoise(lp.xy * 520.0 + 7.3) * tw.z) * 0.6 + nBig * 0.4;
          float th = 0.83 - wear * 0.25;
          bChip = smoothstep(th, th + 0.012, nC) * ((flag > 3.5 && flag < 4.5) ? 0.0 : 1.0);
          float rim = clamp(smoothstep(th - 0.025, th, nC) - bChip, 0.0, 1.0);
          col *= 1.0 - rim * 0.45;
          vec3 bisque = vec3(0.8, 0.68, 0.55) * (0.8 + 0.3 * nBr);
          col = mix(col, bisque * mix(0.7, 1.0, ao), bChip);
          // verdín y sarro: abajo (ramita, patas, panza) y en los huecos — está al lado del agua
          bGrime = clamp((1.0 - smoothstep(0.0, 0.03, lp.y)) * 0.75 + (1.0 - ao) * 0.5, 0.0, 1.0) * smoothstep(0.3, 0.7, nBig + 0.1);
          col = mix(col, col * vec3(0.5, 0.58, 0.36) + vec3(0.02, 0.03, 0.01), bGrime * 0.75);
          float lime = smoothstep(0.72, 0.8, wNoise(lp.xz * 140.0 + lp.y * 90.0)) * (1.0 - smoothstep(0.006, 0.016, lp.y)) * step(5.5, flag) * step(flag, 6.5);
          col = mix(col, vec3(0.86, 0.85, 0.8), lime * 0.5);
          bMatte = max(bMatte, lime * 0.6);
          diffuseColor.rgb = col;
        }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = 0.1 + 0.08 * wNoise(vLP.xz * 90.0);
        roughnessFactor = mix(roughnessFactor, 0.35, clamp(bCrack, 0.0, 1.0));
        roughnessFactor = mix(roughnessFactor, 0.62, bGrime * 0.7);
        roughnessFactor = mix(roughnessFactor, 0.88, max(bChip, bMatte));`)},f.customProgramCacheKey=()=>"gardenCeramicBird1",f}function C0(f,u){const t=new X,i=(n,c)=>{const d=[0,0];for(let m=n;m<t.nv;m++)c(t.P[m*3],t.P[m*3+1],t.P[m*3+2],m,d),t.U[m*2]=d[0],t.U[m*2+1]=d[1]},g=new Map;{const n=[0,.055,-.01],c=t.nv,d=t.ni;t.surf(52,40,(e,a,p)=>{const v=Math.PI*a,r=e*I,o=Math.sin(v)*Math.cos(r),l=Math.sin(v)*Math.sin(r),s=Math.cos(v);let h=0,z=0;for(let C=0;C<80;C++){const N=U(n[0]+o*z,n[1]+l*z,n[2]+s*z);if(N>=0)break;h=z,z+=Math.max(-N*.9,.0012)}for(let C=0;C<9;C++){const N=(h+z)/2;U(n[0]+o*N,n[1]+l*N,n[2]+s*N)<0?h=N:z=N}p.set(n[0]+o*z,n[1]+l*z,n[2]+s*z)});const m=15e-5;for(let e=c;e<t.nv;e++){const a=t.P[e*3],p=t.P[e*3+1],v=t.P[e*3+2],r=U(a+m,p,v)-U(a-m,p,v),o=U(a,p+m,v)-U(a,p-m,v),l=U(a,p,v+m)-U(a,p,v-m),s=Math.hypot(r,o,l)||1;t.N[e*3]=r/s,t.N[e*3+1]=o/s,t.N[e*3+2]=l/s}const x=t.N.slice(c*3);a0(t,c,d,n);for(let e=0;e<x.length;e++)t.N[c*3+e]=x[e];i(c,(e,a,p,v,r)=>{r[0]=0,r[1]=0,g.set(v,S(.086,.094,a)*.6+S(.05,.056,p)*.5)})}for(const n of[-1,1]){const c=new X,d=.033;c.surf(22,18,(a,p,v)=>{const r=a*I,o=Math.pow(Math.sin(Math.PI*Math.pow(p,.72)),.62)*(1-.35*p),l=-d+2*d*p,s=.0135*o;let z=.0056*o*Math.cos(r)*(Math.cos(r)>0?1:.6),C=s*Math.sin(r);C+=-.006*p*p,z+=-.022*(l/d)**2*.25-.003*Math.max(0,l/d),v.set(z,C,l)},[1,1,1],{uvFn:(a,p)=>[1+p*.49,Math.sin(a*I)]});const m=c.build(),x=new F.Matrix4().makeTranslation(n*.0205,.0555,.0165).multiply(new F.Matrix4().makeRotationY(-n*.13)).multiply(new F.Matrix4().makeRotationX(.2)).multiply(new F.Matrix4().makeScale(n,1,1)),e=t.nv;t.geo(m,x);for(let a=e;a<t.nv;a++)g.set(a,S(.75,1,(t.U[a*2]-1)/.49)*.8)}{const n=new X,c=.036;n.surf(24,16,(e,a,p)=>{const v=e*I,r=a<.85?1:Math.sqrt(Math.max(0,1-((a-.85)/.15)**2)),o=(.0065+.0105*a)*r,l=.0028*(1-.45*a)*r,s=o*Math.cos(v),h=l*Math.sin(v);let z=c*a-.0045*Math.exp(-((s/.0035)**2))*S(.8,1,a);p.set(s,h+.0015*Math.cos(v)**2*a,z)},[1,1,1],{uvFn:(e,a)=>[2+a*.49,Math.cos(e*I)]});const d=n.build(),m=new F.Matrix4().makeTranslation(0,.0515,.034).multiply(new F.Matrix4().makeRotationX(-.3)),x=t.nv;t.geo(d,m);for(let e=x;e<t.nv;e++)g.set(e,S(.7,1,(t.U[e*2]-2)/.49)*.85)}{const n=t.nv;t.sweep(G([[0,.0773,-.0495],[0,.0767,-.058],[0,.0754,-.0655],[0,.0737,-.0712]],8),c=>.0056*Math.pow(1-c,.9),10,[1,1,1],{ell:[.82,1]}),i(n,(c,d,m,x,e)=>{const a=j((-m-.049)/.022,0,1);e[0]=3+a*.49,e[1]=0,g.set(x,a*a*.7)})}for(const n of[-1,1]){const c=t.nv,d=p0.clone();d.x*=n,t.ellipsoid(d.x,d.y,d.z,.0029,.0031,.0029,[1,1,1],10,7),i(c,(m,x,e,a,p)=>{p[0]=4,p[1]=0})}{const n=t.nv,c=G(J,18),d=_().subVectors(c[0],c[1]).normalize(),m=_().subVectors(c[c.length-1],c[c.length-2]).normalize(),x=[c[0].clone().addScaledVector(d,4e-4),...c,c[c.length-1].clone().addScaledVector(m,4e-4)],e=x.length;t.sweep(x,r=>{const o=Math.round(r*(e-1));return o===0||o===e-1?0:t0*(1+.08*Math.sin(r*23)+.12*W(r,.3,.05))},14,[1,1,1]);for(let r=n;r<t.nv;r++)t.P[r*3+1]<.0012&&(t.P[r*3+1]=.0012-(.0012-t.P[r*3+1])*.15);i(n,(r,o,l,s,h)=>{h[0]=6,h[1]=0,g.set(s,S(.028,.036,Math.abs(r))*.7)});const a=t.nv;t.sweep(G([[-.02,.012,.004],[-.022,.0175,.008],[-.0235,.0205,.011]],5),[.0042,.0038,.0033,.0028,.0018,0],8,[1,1,1]),i(a,(r,o,l,s,h)=>{h[0]=6,h[1]=0,g.set(s,.5)});const p=t.nv,v=new X;v.surf(8,8,(r,o,l)=>{const s=r*2-1,h=.0075*Math.sin(Math.PI*Math.pow(o,.8));l.set(s*h,.0016*(1-s*s)+.004*o*o-.0012*Math.abs(s)*0,.026*o)},[1,1,1],{wrap:!1,uvFn:(r,o)=>[7+o*.49,r*2-1]}),v.surf(8,8,(r,o,l)=>{const s=r*2-1,h=.0075*Math.sin(Math.PI*Math.pow(o,.8));l.set(s*h,.0016*(1-s*s)+.004*o*o-.0016,.026*o)},[1,1,1],{wrap:!1,flip:!0,uvFn:(r,o)=>[7+o*.49,r*2-1]}),t.geo(v.build(),new F.Matrix4().makeTranslation(.026,.0135,-.004).multiply(new F.Matrix4().makeRotationY(2.3)).multiply(new F.Matrix4().makeRotationX(-.35)));for(let r=p;r<t.nv;r++)g.set(r,.4)}{const n=t.nv,c=.0093,d=t0+.0012;for(const m of[-1,1]){const x=m*.0078,e=-5e-4+m*4e-4;t.sweep(G([[x,.032,e+.003],[x,.024,e+.001],[x,c+d+6e-4,e]],5),p=>.0021-p*4e-4,8,[1,1,1]);const a=(p,v,r)=>{const o=[];for(let l=0;l<=6;l++){const s=l/6,h=v*s;o.push(_(x+p*s*.0075,c+Math.cos(h)*d,e-r*Math.sin(h)*d))}t.sweep(o,l=>.0015*(1-l*.55),6,[1,1,1]),t.ellipsoid(o[6].x,o[6].y,o[6].z,9e-4,9e-4,9e-4,[1,1,1],5,4)};a(-.45,1.25,1),a(0,1.35,1),a(.45,1.25,1),a(0,1,-1)}i(n,(m,x,e,a,p)=>{p[0]=5,p[1]=0})}const M=[-1,1].map(n=>[n*.019,.055,.016]),k=[];for(let n=0;n<J.length-1;n++)k.push([J[n],J[n+1]]);const y=(n,c,d)=>{let m=U(n,c,d);for(let x=0;x<2;x++){const e=M[x];m=Math.min(m,O(n,c,d,e[0],e[1],e[2],.005,.011,.03))}m=Math.min(m,O(n,c,d,0,.056,.05,.011,.003,.018));for(let x=0;x<k.length;x++)m=Math.min(m,$(n,c,d,k[x][0],k[x][1],t0));return Math.min(m,c+5e-4)};for(let n=0;n<t.nv;n++){const c=t.P[n*3],d=t.P[n*3+1],m=t.P[n*3+2],x=n0(y,c,d,m,t.N[n*3],t.N[n*3+1],t.N[n*3+2],[.002,.005,.01]);t.C[n*3]=x,t.C[n*3+1]=j(g.get(n)||0,0,1),t.C[n*3+2]=0}const w=t.build(),b=new F.Mesh(w,M0());return u.decompose(b.position,b.quaternion,b.scale),b.updateMatrix(),b.matrixAutoUpdate=!1,b.castShadow=b.receiveShadow=!0,b.name="ceramicBird",f.add(b),{mesh:b,tris:w.index.count/3}}export{C0 as buildCeramicBird,P0 as buildFlamingo};
