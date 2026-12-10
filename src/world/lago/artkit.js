import*as _ from"three";import{canvasTex as Ne,dataTex as Z,normalTex as $,tfbm as te,tcell as J,NOISE_GLSL as Ae,SHARED as ze,nudgedClone as ge,a2cFragment as Le}from"../gfx.js";import{wornWood as Be,wood as ve,KIND as ie}from"../worn.js";import{wood as Fe,WOOD_SCALE_U as Pe,WOOD_SCALE_V as Ie}from"../textures.js";import{hash2 as U,clamp as q,smoothstep as K,makeRng as Q}from"../../util/math.js";const D=(s=0,i=0,p=0)=>new _.Vector3(s,i,p),Re=D(0,1,0),Me=new _.Euler,xe=new _.Quaternion,Te=D(),qe=D();function be(s=0,i=0,p=0,c=0,k=0,M=0,x=1,u=x,d=x){return Me.set(k,c,M,"YXZ"),xe.setFromEuler(Me),new _.Matrix4().compose(Te.set(s,i,p),xe,qe.set(x,u,d))}function fe(s,i,p=0){const c=D().subVectors(i,s),k=c.length(),M=c.clone().divideScalar(k||1),x=D().crossVectors(M,Re);x.lengthSq()<1e-8&&x.set(1,0,0),x.normalize();const u=D().crossVectors(x,M).normalize();if(p){const r=new _.Quaternion().setFromAxisAngle(M,p);x.applyQuaternion(r),u.applyQuaternion(r)}const d=new _.Matrix4().makeBasis(x,M,u);return d.setPosition(D().copy(s).addScaledVector(c,.5)),{m:d,len:k}}function X(s,i,p,c){return U(s*7+p*131,i*13-p*17,c)}function V(s,i,p,c=0){const k=Math.floor(s),M=Math.floor(i),x=Math.floor(p),u=s-k,d=i-M,r=p-x,m=u*u*(3-2*u),h=d*d*(3-2*d),w=r*r*(3-2*r),t=(o,e,a)=>o+(e-o)*a,v=t(t(X(k,M,x,c),X(k+1,M,x,c),m),t(X(k,M+1,x,c),X(k+1,M+1,x,c),m),h),f=t(t(X(k,M,x+1,c),X(k+1,M,x+1,c),m),t(X(k,M+1,x+1,c),X(k+1,M+1,x+1,c),m),h);return t(v,f,w)}const we=(s,i,p,c=0)=>V(s,i,p,c)*.55+V(s*2.1,i*2.1,p*2.1,c+5)*.3+V(s*4.3,i*4.3,p*4.3,c+9)*.15;function ye(s,{flag:i=null,tip:p=!1}={}){s.computeBoundingBox();const c=s.boundingBox,k=[c.max.x-c.min.x,c.max.y-c.min.y,c.max.z-c.min.z],M=k[0]>=k[1]&&k[0]>=k[2]?0:k[1]>=k[2]?1:2,x=s.attributes.position,u=s.attributes.normal,d=new Float32Array(x.count*2),r=[c.max.x,c.max.y,c.max.z][M];for(let m=0;m<x.count;m++){const h=[x.getX(m),x.getY(m),x.getZ(m)],w=[Math.abs(u.getX(m)),Math.abs(u.getY(m)),Math.abs(u.getZ(m))],t=w[0]>=w[1]&&w[0]>=w[2]?0:w[1]>=w[2]?1:2;let v,f;if(t!==M){const o=3-t-M;v=h[o],f=h[M]-(p?r:0)}else{const o=(M+1)%3,e=(M+2)%3;v=h[o],f=h[e]}(i==="top"&&t===1&&u.getY(m)>.5||i==="front"&&t===2&&u.getZ(m)>.5||i==="all")&&(v+=10),d[m*2]=v,d[m*2+1]=f}return s.setAttribute("uv",new _.BufferAttribute(d,2)),s}function Xe(s,i,p){const c=s.attributes.uv;for(let k=0;k<c.count;k++)c.setXY(k,(c.getX(k)-.5)*Math.PI*2*i,c.getY(k)*p-p);return s}let oe=null;function _e(){if(oe)return oe;const s=performance.now(),i=512,p=new Float32Array(i*i),c=Ne(i,i,(e,a,n)=>{e.fillStyle="#3a2e1c",e.fillRect(0,0,a,n);const l=Q(911),g=5;for(let C=0;C<g;C++){const A=C/g*n,B=n/g;for(let F=0;F<2600;F++){const P=l()*a,G=B*(1.05+l()*.6),I=A-B*.25+l()*B*.3,R=l(),Y=l()<.35,O=Y?38+R*22:46+R*26,H=Y?12+R*10:32+R*25,ce=Y?38:40+R*8;e.strokeStyle=`hsl(${ce},${H}%,${O}%)`,e.lineWidth=.8+l()*1.6;const ee=(l()-.5)*.22;for(const b of[0,-a,a])e.beginPath(),e.moveTo(P+b,I),e.lineTo(P+b+Math.sin(ee)*G,I+Math.cos(ee)*G),e.stroke()}const T=e.createLinearGradient(0,A+B*.9,0,A+B*1.15);T.addColorStop(0,"rgba(0,0,0,0)"),T.addColorStop(.5,"rgba(10,6,2,0.55)"),T.addColorStop(1,"rgba(0,0,0,0)"),e.fillStyle=T,e.fillRect(0,A+B*.9,a,B*.25)}const y=e.getImageData(0,0,a,n).data;for(let C=0;C<a*n;C++)p[C]=(y[C*4]+y[C*4+1])/510},{repeat:!0}),k=$(p,i,i,3.5),M=256,x=new Float32Array(M*M),u=Z(M,M,(e,a,n)=>{const l=Math.sin(e*Math.PI/2)*.5+.5,g=Math.sin(a*Math.PI/2)*.5+.5,y=te(e/M,a/M,8,3,41),C=200+30*(((e>>1)+(a>>1))%2?l:g)-40*y;n[0]=C,n[1]=C*.98,n[2]=C*.93,x[a*M+e]=((e>>1)+(a>>1))%2?l:g}),d=$(x,M,M,.9),r=512,m=new Float32Array(r*r),h=Z(r,r,(e,a,n)=>{const l=e/r,g=a/r,y=te(l,g,4,4,51),C=Math.sin((g*26+te(l,g,3,3,52)*3)*Math.PI*2)*.5+.5,A=U(e,a,53),B=U(e>>1,a>>1,54),T=J(l,g,22,55),F=(1-K(.03,.09,T.d1))*(T.id>.82?1:0),P=B>.9?.72:1;let G=214+y*26-18+(A-.5)*36,I=196+y*22-16+(A-.5)*32,R=160+y*18-14+(A-.5)*30;G*=P,I*=P,R*=P*.96,G+=F*30,I+=F*30,R+=F*36,n[0]=q(G,0,255),n[1]=q(I,0,255),n[2]=q(R,0,255),m[a*r+e]=C*.5+y*.4+A*.25+F*.4}),w=$(m,r,r,2.2),t=512,v=new Float32Array(t*t),f=Z(t,t,(e,a,n)=>{const l=e/t,g=a/t,y=J(l,g,26,61),C=J(l+.37,g+.11,47,62),A=1-K(.22,.42,y.d1*(.8+y.id*.5)),B=1-K(.2,.38,C.d1),T=te(l,g,6,3,63),F=[96+T*40,84+T*32,64+T*26],P=.55+y.id*.6,G=.6+C.id*.5,I=[150*P,142*P,128*P],R=[140*G,128*G,112*G],Y=Math.max(A,B*.85),O=A>=B*.85?I:R;for(let H=0;H<3;H++)n[H]=q(F[H]+(O[H]-F[H])*Y,0,255);v[a*t+e]=Math.max(A*(.6+.4*(1-y.d1)),B*.6)+T*.15}),o=$(v,t,t,3);return oe={thatchMap:c,thatchNrm:k,canvasMap:u,canvasNrm:d,sandMap:h,sandNrm:w,pebbleMap:f,pebbleNrm:o,ms:Math.round(performance.now()-s)},oe}let ae=null;function ke(){if(ae)return ae;const s=(d,r,m,h,w)=>{const t=Math.floor(d),v=Math.floor(r),f=d-t,o=r-v,e=f*f*(3-2*f),a=o*o*(3-2*o),n=(A,B)=>(A%B+B)%B,l=U(n(t,m),n(v,h),w),g=U(n(t+1,m),n(v,h),w),y=U(n(t,m),n(v+1,h),w),C=U(n(t+1,m),n(v+1,h),w);return l+(g-l)*e+(y-l)*a+(l-g-y+C)*e*a},i=(d,r,m,h,w,t=3)=>{let v=0,f=1,o=0;for(let e=0;e<t;e++)v+=f*s(d*m,r*h,m,h,w+e*17),o+=f,f*=.5,m*=2,h*=2;return v/o},p=512,c=new Float32Array(p*p),k=Z(p,p,(d,r,m)=>{const h=d/p,w=r/p,t=h+.045*(i(h,w,3,6,5)-.5),v=w+.08*(i(h,w,4,2,7)-.5),f=J(t,v,11,71,2),o=J(t*1+.37,v+.21,29,73,7),e=f.d2-f.d1,a=o.d2-o.d1,n=K(0,.3,e)*(.55+.45*K(0,.12,a)),l=i(h,w,160,4,41,3),g=i(h,w,56,3,43,2),y=.66+.24*f.id+.1*o.id,C=q(n*y+.22*(l-.5)*n+.1*(g-.5),0,1);c[r*p+d]=C;const A=K(.7,.76,i(h,w,12,12,51))*K(.5,.9,n),B=i(h,w,3,2,61),T=(.62+.38*f.id)*(.72+.56*l)*(.88+.24*g)*(.9+.2*o.id);let F=(112+26*B)*T,P=(101+20*B)*T,G=(88+14*B)*T;const I=1-n;F+=(46-F)*I,P+=(31-P)*I,G+=(23-G)*I,F+=(152-F)*A*.55,P+=(154-P)*A*.55,G+=(130-G)*A*.55,m[0]=q(F,0,255),m[1]=q(P,0,255),m[2]=q(G,0,255)}),M=$(c,p,p,2.2),x=256,u=Z(x,x,(d,r,m)=>{const h=d/x-.5,w=r/x-.5,t=Math.hypot(h,w)*2,v=Math.atan2(w,h),f=.025*(V(Math.cos(v)*2,Math.sin(v)*2,t*3,7)-.5),o=.5+.5*Math.cos((t+f)*34*Math.PI),e=K(.035,0,Math.abs(((v/(Math.PI*2)*5+.5*V(t*3,1,2,3))%1+1)%1-.5)*t)*K(.25,.7,t)*(V(v*2,3,1,9)>.5?1:0),a=K(.7,.86,t),n=K(.9,.95,t);let l=168-30*o+18*a,g=134-26*o+14*a,y=96-20*o+8*a;const C=.35+.3*V(h*6,w*6,.5,11);l+=(128-l)*C,g+=(118-g)*C,y+=(104-y)*C,l*=1-.7*e,g*=1-.7*e,y*=1-.7*e,n>0&&(l+=(70-l)*n,g+=(58-g)*n,y+=(46-y)*n),m[0]=q(l,0,255),m[1]=q(g,0,255),m[2]=q(y,0,255)},{repeat:!1});return ae={barkMap:k,barkNrm:M,endMap:u},ae}const Ye=ke,Ze=_e,Ge=`
vec3 lgBump(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float fd) {
  vec3 vSigmaX = normalize(dFdx(surf_pos.xyz));
  vec3 vSigmaY = normalize(dFdy(surf_pos.xyz));
  vec3 R1 = cross(vSigmaY, surf_norm);
  vec3 R2 = cross(surf_norm, vSigmaX);
  float fDet = dot(vSigmaX, R1) * fd;
  vec3 vGrad = sign(fDet) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(fDet) * surf_norm - vGrad);
}`,Ee=`
float rkHH = 0.0, rkFW = 1.0;
float rkHash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float rkN3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(rkHash(i), rkHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(rkHash(i + vec3(0.0, 1.0, 0.0)), rkHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(rkHash(i + vec3(0.0, 0.0, 1.0)), rkHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(rkHash(i + vec3(0.0, 1.0, 1.0)), rkHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
// fbm con las octavas rotadas (así el ruido de valor no deja ejes ni rombos)
const mat3 RK_ROT = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);
float rkF3(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += a * rkN3(p); p = RK_ROT * p * 2.03 + 1.7; a *= 0.5; } return s / 0.875; }
float rkF2(vec3 p) { return (rkN3(p) * 0.5 + rkN3(RK_ROT * p * 2.03 + 1.7) * 0.25) / 0.75; }
// (2026-10-15) las capas comparten el ruido: ~10 evaluaciones por píxel (+3 de cerca), cada una de 8 esquinas
`;let re=null;function Ve(){if(re)return re;const s=_e(),i=t=>{t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute float aSway;
varying vec3 vLgW;
varying vec3 vLgN;
varying float vLgG;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
#ifdef USE_INSTANCING
vLgW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
vLgN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
#else
vLgW = (modelMatrix * vec4(transformed, 1.0)).xyz;
vLgN = normalize(mat3(modelMatrix) * objectNormal);
#endif
vLgG = aSway;`)},p=`#include <common>
varying vec3 vLgW;
varying vec3 vLgN;
varying float vLgG;
${Ae}
${Ge}
float lgRough = 0.0;
`,c=new _.MeshStandardMaterial({vertexColors:!0,roughness:.78,metalness:0,envMapIntensity:.6});c.onBeforeCompile=t=>{i(t),t.fragmentShader=t.fragmentShader.replace("#include <common>",p).replace("#include <color_fragment>",`#include <color_fragment>
      {
        vec3 w = vLgW; float h = w.y - vLgG;
        vec2 q = vec2(w.x + w.z * 0.7, w.y);
        float mott = wFbm(q * vec2(1.6, 1.1) + 3.1);
        diffuseColor.rgb *= 0.9 + 0.18 * mott;
        // chorreaduras: rayas verticales oscuras que bajan desde los bordes (más arriba en la torre, se cortan al azar)
        float st = wNoise(vec2(q.x * 9.0, 0.0)) * wNoise(vec2(q.x * 23.0, q.y * 0.6 + 4.0));
        diffuseColor.rgb *= 1.0 - 0.28 * smoothstep(0.45, 0.85, st);
        // descascarado: aparece el revoque gris (2026-10-15: saltaduras chicas y agrupadas, no manchas de dálmata parejas)
        float pe = wFbm(q * vec2(9.0, 7.0) + 11.0) + 0.22 * (wFbm(q * 0.6 + 4.0) - 0.5) + 0.06 * (wNoise(q * 60.0) - 0.5);
        float peel = smoothstep(0.76, 0.785, pe);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.40, 0.37) * (0.8 + 0.4 * wNoise(q * 40.0)), peel);
        lgRough += 0.15 * peel;
        // mugre, salpicaduras y verdín al pie
        float low = 1.0 - smoothstep(0.0, 0.7 + 0.4 * mott, h);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.55, 0.58, 0.42), low * 0.8);
      }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + lgRough, 0.05, 1.0);`)},c.customProgramCacheKey=()=>"lago_paint";const k=new _.MeshStandardMaterial({vertexColors:!0,map:s.thatchMap,normalMap:s.thatchNrm,normalScale:new _.Vector2(1.2,1.2),roughness:1,metalness:0,envMapIntensity:.35,side:_.DoubleSide});k.onBeforeCompile=t=>{i(t),t.fragmentShader=t.fragmentShader.replace("#include <common>",p).replace("#include <color_fragment>",`#include <color_fragment>
      { float n = wFbm(vLgW.xz * 0.9 + vLgW.y); diffuseColor.rgb *= 0.82 + 0.3 * n;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.0, 0.97, 0.9), smoothstep(0.55, 0.8, wFbm(vLgW.xz * 0.35 + 7.0)) * 0.45); }`)},k.customProgramCacheKey=()=>"lago_thatch";const M=new _.MeshStandardMaterial({vertexColors:!0,roughness:.93,metalness:0,envMapIntensity:.4});M.onBeforeCompile=t=>{i(t),t.fragmentShader=t.fragmentShader.replace("#include <common>",p+Ee).replace("#include <color_fragment>",`#include <color_fragment>
      {
        vec3 p = vLgW;
        float fw = length(fwidth(p));
        float fine = 1.0 - smoothstep(0.004, 0.02, fw);   // el granito fino sólo de cerca (de lejos se promedia: sin moiré)
        // (LOD por tamaño del píxel: de lejos, menos octavas; las vetas, grietas y el grano fino sólo de cerca, con fundido sin saltos)
        float big = rkN3(p * 0.55 + 1.3), mid = rkF2(p * 2.7 + 7.1), small = rkN3(p * 9.0 + 4.0);
        vec3 q3 = p * 2.2 + 11.0; float h3 = rkN3(q3);
        float near3 = 1.0 - smoothstep(0.04, 0.07, fw);
        if (near3 > 0.0) { vec3 q4 = RK_ROT * q3 * 2.03 + 1.7; float o2 = rkN3(q4); float o3 = rkN3(RK_ROT * q4 * 2.03 + 1.7); h3 = mix(h3, (h3 * 0.5 + o2 * 0.25 + o3 * 0.125) / 0.875, near3); }
        float close = 1.0 - smoothstep(0.015, 0.03, fw);
        float grain = 0.0, micro = 0.0;
        if (fine > 0.01) { grain = (rkN3(p * 38.0) - 0.5) * 0.7 + (rkN3(p * 83.0 + 3.0) - 0.5) * 0.5; micro = rkN3(p * 41.0) - 0.5; }
        vec3 base = diffuseColor.rgb;
        // tono: manchas grandes frías/cálidas (óxido de hierro) y más oscuras/claras, manchas chicas, granito fino de cerca
        base *= 0.8 + 0.38 * big;
        base = mix(base, base * vec3(1.16, 1.0, 0.8), smoothstep(0.55, 0.72, 0.65 * big + 0.35 * (1.0 - mid)) * 0.45);
        base *= 0.82 + 0.36 * mid;
        base *= 0.86 + 0.28 * small;
        base *= 1.0 + 0.2 * grain * fine;
        // vetas de cuarzo (claras, finas, onduladas) y grietas (oscuras, cortadas a tramos)
        float vein = 0.0, crk = 0.0;
        if (close > 0.0) {
          float vq = abs(rkN3(p * vec3(0.9, 1.6, 0.9) + vec3(0.0, p.x * 0.3 + mid * 0.6, 0.0) + 3.0) - 0.5);
          vein = (1.0 - smoothstep(0.006, 0.016 + fw * 0.6, vq)) * smoothstep(0.45, 0.7, big) * close;
          float cc = abs(rkF2(p * 1.25 + 31.0) - 0.5);
          crk = (1.0 - smoothstep(0.0, 0.012 + fw * 1.5, cc)) * smoothstep(0.42, 0.62, mid) * close;
        }
        base = mix(base, vec3(0.62, 0.6, 0.56), vein * 0.35);
        base *= 1.0 - 0.45 * crk;
        // relieve en metros (± ~2 cm): bultos, granos y las grietas hundidas; lo hundido, más oscuro
        float hh = 0.034 * (h3 - 0.5) + 0.01 * (small - 0.5) + 0.004 * micro * fine - 0.006 * crk;
        rkHH = hh; rkFW = fw;
        base *= 0.78 + 0.22 * smoothstep(0.25, 0.75, hh / 0.034 + 0.5);
        vec3 N = normalize(vLgN);
        float up = smoothstep(0.25, 0.85, N.y);
        float shade = clamp(0.5 + 0.5 * dot(N.xz, normalize(vec2(0.62, -0.66))), 0.0, 1.0); // del lado sombreado (como el musgo de los árboles)
        // líquenes en costra: gris verdoso pálido (y alguno naranja), con el borde salpicado
        float lm = 0.55 * (1.0 - h3) + 0.45 * small + grain * 0.12;
        float lich = smoothstep(0.62, 0.65, lm) * (0.25 + 0.75 * max(up, shade)) * smoothstep(0.08, 0.3, p.y);
        float orange = step(0.7, big) * step(0.5, mid);
        base = mix(base, mix(base * vec3(1.35, 1.42, 1.25) + 0.02, vec3(0.5, 0.36, 0.16), orange) * (0.85 + 0.25 * mid), lich * 0.45);
        // musgo: arriba y del lado sombreado, más en las cavidades
        float mm = 0.55 * mid + 0.45 * (1.0 - small) + 0.25 * up + 0.12 * shade - 0.18 * (hh / 0.034);
        float moss = smoothstep(0.76, 0.92, mm) * max(up, 0.4 * shade) * smoothstep(0.06, 0.35, p.y);
        base = mix(base, vec3(0.13, 0.16, 0.07) * (0.75 + 0.5 * mid), moss * 0.8);
        lgRough += 0.08 * moss;
        // agua: mojada (oscura) hasta ~12 cm arriba del nivel, con verdín; abajo, más verdosa
        float wet = 1.0 - smoothstep(0.02, 0.16 + 0.08 * big, p.y);
        base = mix(base, base * vec3(0.5, 0.56, 0.42), wet);
        lgRough -= 0.4 * wet * (1.0 - smoothstep(0.0, 0.1, p.y));
        lgRough += 0.1 * vein - 0.06 * lich;
        diffuseColor.rgb = base;
      }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      {
        // pendiente en metros/metro (dH por píxel / tamaño del píxel en el mundo); se apaga de lejos
        vec2 dh = vec2(dFdx(rkHH), dFdy(rkHH)) / max(rkFW * 0.7071, 1e-4);
        normal = lgBump(-vViewPosition, normal, dh * (1.0 - smoothstep(0.05, 0.25, rkFW)) * 2.0, faceDirection);
      }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + lgRough, 0.08, 1.0);`)},M.customProgramCacheKey=()=>"lago_rock";const x=new _.MeshStandardMaterial({vertexColors:!0,map:s.canvasMap,normalMap:s.canvasNrm,normalScale:new _.Vector2(.6,.6),roughness:.95,metalness:0,envMapIntensity:.45,side:_.DoubleSide});x.map.repeat.set(4,4),x.normalMap.repeat.set(4,4),x.onBeforeCompile=t=>{i(t),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vLgUv;`).replace("#include <uv_vertex>",`#include <uv_vertex>
vLgUv = uv;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",p+`varying vec2 vLgUv;
`).replace("#include <color_fragment>",`
      {
        // vColor.r > 1.5 → sin rayas (color = vColor - 2); si no, rayas de 0,12 m: color del vértice / crudo
        vec3 vc = vColor;
        bool plain = vc.r > 1.5;
        vec3 base = plain ? vc - 2.0 : vc;
        float s = fract(vLgUv.x / 0.24);
        float fw = fwidth(vLgUv.x / 0.24) + 1e-4;
        float stripe = plain ? 1.0 : smoothstep(0.5 - fw, 0.5 + fw, s) * (1.0 - smoothstep(1.0 - fw, 1.0, s));
        vec3 cream = vec3(0.86, 0.82, 0.72);
        diffuseColor.rgb *= mix(cream, base, plain ? 1.0 : 1.0 - stripe);
        diffuseColor.rgb *= 0.9 + 0.15 * wFbm(vLgW.xz * 3.0 + vLgW.y);
      }`)},x.customProgramCacheKey=()=>"lago_canvas";const u=new _.MeshStandardMaterial({vertexColors:!0,roughness:.6,metalness:0,envMapIntensity:.7}),d=new _.MeshStandardMaterial({vertexColors:!0,color:11584196,roughness:.04,metalness:.1,envMapIntensity:2.4,transparent:!0,opacity:.42,depthWrite:!1,side:_.DoubleSide}),r=new _.MeshBasicMaterial({vertexColors:!0,color:new _.Color(3.2,1.75,.7),transparent:!0,opacity:.8,depthWrite:!1,side:_.DoubleSide,blending:_.AdditiveBlending});r.onBeforeCompile=t=>{t.uniforms.uTime=ze.uTime,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
uniform float uTime;
attribute float aSway;
attribute float aPhase;`).replace("#include <begin_vertex>",`vec3 transformed = vec3(position);
      { float ph = aPhase * 6.2831, t = uTime;
        float k = aSway * aSway;
        transformed.x += k * (0.035 * sin(t * 11.0 + ph) + 0.02 * sin(t * 23.0 + ph * 3.0));
        transformed.z += k * (0.035 * cos(t * 13.0 + ph * 2.0) + 0.02 * sin(t * 19.0 + ph));
        transformed.y *= 1.0 + 0.0; transformed.y += k * 0.04 * sin(t * 17.0 + ph * 5.0); }`)},r.customProgramCacheKey=()=>"lago_flame";const m=ke(),h=new _.MeshStandardMaterial({vertexColors:!0,map:m.barkMap,normalMap:m.barkNrm,normalScale:new _.Vector2(1,1),roughness:1,metalness:0,envMapIntensity:.25});h.map.repeat.set(2,2),h.normalMap.repeat.set(2,2),h.onBeforeCompile=t=>{i(t),t.uniforms.uEnd={value:m.endMap},t.fragmentShader=t.fragmentShader.replace("#include <common>",p+`uniform sampler2D uEnd;
bool lgEnd = false;
`).replace("#include <map_fragment>",`
      lgEnd = vMapUv.x > 150.0;
      if (lgEnd) diffuseColor *= texture2D(uEnd, vMapUv - vec2(200.0, 0.0));
      else { vec4 sampledDiffuseColor = texture2D(map, vMapUv); diffuseColor *= sampledDiffuseColor; }`).replace("#include <color_fragment>",`#include <color_fragment>
      { float n = wFbm(vLgW.xz * 1.7 + vLgW.y * 2.0); diffuseColor.rgb *= 0.86 + 0.24 * n;
        float up = normalize(vLgN).y; diffuseColor.rgb *= 0.88 + 0.16 * up; }`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
if (lgEnd) normal = nonPerturbedNormal;`)},h.customProgramCacheKey=()=>"lago_bark";const w=new _.MeshStandardMaterial({vertexColors:!0,roughness:.62,metalness:0,envMapIntensity:.5,side:_.DoubleSide});return re={paint:c,thatch:k,rock:M,canvas:x,smooth:u,glass:d,flame:r,bark:h,petal:w,wood:Be()},re}const We={cloth:.74,cord:.75,fringeTop:.765,fringeBot:.995};let ne=null;function $e(){if(ne)return ne;const s=["#b8342b","#e3a92b","#2c7d45","#2b5f99","#ece4d2","#7d3470","#d9652a"],i=[];{const f=Q(77);let o=0;const e=[];for(;o<.5;){const n=.012+f()*.05;e.push([n,f()<.3?4:Math.floor(f()*s.length)]),o+=n}let a=0;for(const[n,l]of e)i.push([a,a+n,l]),a+=n}const p=f=>[parseInt(f.slice(1,3),16),parseInt(f.slice(3,5),16),parseInt(f.slice(5,7),16)],c=s.map(p),k=f=>{const o=f>.5?1-f:f;for(const e of i)if(o>=e[0]&&o<e[1])return c[e[2]];return c[4]},M=512,x=new Float32Array(M*M),u=Math.round(We.cloth*M),d=Math.round(.758*M),r=Math.round(.76*M),m=Q(31),h=[];for(let f=0;f<M;f+=3)h.push({len:.62+m()*.38,c:m()<.6?c[4]:c[Math.floor(m()*c.length)]});const w=Z(M,M,(f,o,e)=>{if(o<u){const a=o/u,n=k(a),l=(f>>1)+(o>>1)&1,g=Math.sin(l?((o&1)+.5)*Math.PI/2:((f&1)+.5)*Math.PI/2),y=U(f>>2,o,91)*.08+U(f,o>>3,92)*.06,C=.78+.22*g-y;x[o*M+f]=g*.8+y,e[0]=q(n[0]*C,0,255),e[1]=q(n[1]*C,0,255),e[2]=q(n[2]*C,0,255),e[3]=255}else if(o<r)e[0]=236,e[1]=228,e[2]=210,e[3]=255;else{const a=(o-r)/(M-r),n=o-r,l=n<12&&Math.abs(Math.abs(f%16-8)-n*.75)<1.4,g=h[Math.floor(f/3)],y=f%3!==0&&a<g.len,C=Math.sin(n*.3+f)*.6;if(l||n<2)e[0]=232,e[1]=223,e[2]=202,e[3]=255;else if(y){const A=.85+.15*(f%3===1?1:.6);e[0]=g.c[0]*A,e[1]=g.c[1]*A,e[2]=g.c[2]*A,e[3]=255}else e[0]=g.c[0],e[1]=g.c[1],e[2]=g.c[2],e[3]=0}}),t=$(x,M,M,1.6),v=new _.MeshStandardMaterial({map:w,normalMap:t,normalScale:new _.Vector2(.7,.7),vertexColors:!0,alphaTest:.4,roughness:.93,metalness:0,envMapIntensity:.4,side:_.DoubleSide});return v.alphaToCoverage=!0,v.onBeforeCompile=f=>{f.fragmentShader=f.fragmentShader.replace("#include <alphatest_fragment>",`
      #ifdef USE_ALPHATEST
      diffuseColor.a = clamp((diffuseColor.a - alphaTest) / max(fwidth(diffuseColor.a), 1e-4) + 0.5, 0.0, 1.0);
      if (diffuseColor.a < 0.02) discard;
      #endif`),Le(f)},v.customProgramCacheKey=()=>"lago_hammock",ne={mat:v},ne}let se=null;function Qe(){if(se)return se;const s=Fe(),i=s.map.clone(),p=s.normal.clone();for(const c of[i,p])c.repeat.set(1/Pe,1/Ie),c.wrapS=c.wrapT=_.RepeatWrapping,c.needsUpdate=!0;return se=new _.MeshStandardMaterial({vertexColors:!0,map:i,normalMap:p,normalScale:new _.Vector2(.8,.8),roughness:.86,metalness:0,envMapIntensity:.7}),se}function Je(s){const i=Ve(),p=(u,d,r)=>{s.matFor(u)||s.material(u,d,r)};p("fence_wood",i.wood,{cast:!0,receive:!0}),p("lago_paint",i.paint,{cast:!0,receive:!0}),p("lago_thatch",i.thatch,{cast:!0,receive:!0}),p("lago_rock",i.rock,{cast:!0,receive:!0}),p("lago_canvas",i.canvas,{cast:!0,receive:!0}),p("lago_smooth",i.smooth,{cast:!0,receive:!0}),p("lago_glass",i.glass,{cast:!1,receive:!1}),p("lago_flame",i.flame,{cast:!1,receive:!1}),p("lago_bark",i.bark,{cast:!0,receive:!0}),p("lago_petal",i.petal,{cast:!1,receive:!0}),i.paintBar||(i.paintBar=ge(i.paint,4),i.woodBar=ge(i.wood,4)),p("lago_paint_bar",i.paintBar,{cast:!0,receive:!0}),p("fence_wood_bar",i.woodBar,{cast:!0,receive:!0});const c=u=>u&&u.isColor?u:new _.Color(u);let k=1;const M=()=>(k=k*16807%2147483647,k/2147483647),x={rnd:M,batch:s,reg:p,add(u,d,r,m,h){s.add(u,d,r,c(m),h)},wood(u,d,r,{kind:m=ie.PLAIN,ground:h=0,flag:w=null,tip:t=!1,s:v=null}={}){ye(u,{flag:w,tip:t}),s.add("fence_wood",u,d,c(r),ve(m,v??M(),h))},board(u,d,r,m,h,w){x.wood(new _.BoxGeometry(u,d,r),m,h,w)},pole(u,d,r,m,h,w={},t=8){const{m:v,len:f}=fe(u,d,w.roll||0),o=new _.CylinderGeometry(m,r,f,t,1,!1);x.wood(o,v,h,w)},beam(u,d,r,m,h,w={}){const{m:t,len:v}=fe(u,d,w.roll||0);x.wood(new _.BoxGeometry(r,v,m),t,h,w)},paint(u,d,r,m=0){s.add("lago_paint",u,d,c(r),{sway:m})},paintBar(u,d,r,m=0){s.add("lago_paint_bar",u,d,c(r),{sway:m})},boardBar(u,d,r,m,h,{kind:w=ie.PLAIN,ground:t=0,flag:v=null}={}){const f=new _.BoxGeometry(u,d,r);ye(f,{flag:v,tip:!1}),s.add("fence_wood_bar",f,m,c(h),ve(w,M(),t))},thatch(u,d,r=16777215){s.add("lago_thatch",u,d,c(r))},rock(u,d,r){s.add("lago_rock",u,d,c(r),{sway:0})},bark(u,d,r=16777215){s.add("lago_bark",u,d,c(r),{sway:0})},petal(u,d,r=16777215){s.add("lago_petal",u,d,c(r))},canvas(u,d,r,m=!1){const h=c(r).clone();m&&(h.r+=2,h.g+=2,h.b+=2),s.add("lago_canvas",u,d,h)},smooth(u,d,r){s.add("lago_smooth",u,d,c(r))},metal(u,d,r){s.add("metal",u,d,c(r))},glass(u,d){s.add("lago_glass",u,d,16777215)},glassWin(u,d){s.add("glass",u,d,16777215)},bottle(u,d,r){s.add("lago_glass",u,d,c(r).clone().multiplyScalar(2.2))},glow(u,d,r){s.add("emissive",u,d,c(r))},flame(u,d,r,m,h,w=M()){for(let t=0;t<2;t++){const v=new _.ConeGeometry(h*(t?.55:1),m*(t?.7:1),7,3,!0);v.translate(0,m*(t?.7:1)/2,0);const f=v.attributes.position,o=m*(t?.7:1),e=new Float32Array(f.count*3);for(let a=0;a<f.count;a++){const n=q(f.getY(a)/o,0,1),l=Math.pow(1-n,.7),g=t?[.9*l,.75*l,.4*l]:[.95*l,(.32+.3*(1-n))*l,.08*l];e[a*3]=g[0],e[a*3+1]=g[1],e[a*3+2]=g[2]}v.setAttribute("color",new _.BufferAttribute(e,3)),s.add("lago_flame",v,be(u,d,r),16777215,{sway:(a,n)=>q((n-d)/m,0,1),phase:w})}}};return x}const ue=new Map,je=(s,i,p)=>{const c=q(.5+.5*(i-s)/p,0,1);return i+(s-i)*c-p*c*(1-c)};function et(s=1,{ws:i=14,hs:p=10,flat:c=.35,cuts:k=3,rough:M=.28,bevel:x=.09,strata:u=.018}={}){const d=[s,i,p,c,k,M,x,u].join("_");if(ue.has(d))return ue.get(d).clone();const r=new _.SphereGeometry(1,i,p),m=r.attributes.position,h=Q(s*31+7),w=[],t=k+2;for(let a=0;a<t;a++){const n=h()*Math.PI*2,l=(h()-.25)*1.3;w.push({n:D(Math.cos(n)*Math.cos(l),Math.sin(l),Math.sin(n)*Math.cos(l)),d:(a<k?.6:.74)+h()*.22})}const v=D(h()-.5,2.5,h()-.5).normalize(),f=h()*6,o=D(),e=new Float32Array(m.count*3);for(let a=0;a<m.count;a++){o.set(m.getX(a),m.getY(a),m.getZ(a)).normalize();let n=1+M*(we(o.x*1.7+s,o.y*1.7,o.z*1.7,s)-.5)*2+.05*(V(o.x*5,o.y*5,o.z*5,s+3)-.5);for(const y of w){const C=o.dot(y.n);C>.04&&(n=je(n,y.d/C+.02*(V(o.x*8,o.y*8,o.z*8,s+1)-.5),x))}if(u){const y=o.dot(v)*n*7+f+.6*V(o.x*3,o.y*3,o.z*3,s+7);n*=1+u*(Math.abs((y%1+1)%1-.5)*2-.5)}let l=o.y*n;l<-c&&(l=-c-(l+c)*.12),m.setXYZ(a,o.x*n,l,o.z*n);const g=.62+.38*K(-c-.05,-c+.55,l);e[a*3]=e[a*3+1]=e[a*3+2]=g}return r.deleteAttribute("uv"),r.setAttribute("color",new _.BufferAttribute(e,3)),r.computeVertexNormals(),ue.set(d,r),r.clone()}const me=new Map;function tt(s=1,{thick:i=.08,bevel:p=.035,sides:c=0}={}){const k=[s,i,p,c].join("_");if(me.has(k))return me.get(k).clone();const M=Q(s*53+11),x=c||6+Math.floor(M()*3),u=[];for(let o=0;o<x;o++){const e=(o+(M()-.5)*.55)/x*Math.PI*2;u.push([Math.cos(e)*(.82+M()*.2),Math.sin(e)*(.82+M()*.2)])}const d=[];for(let o=0;o<x;o++){const e=u[o],a=u[(o+1)%x];for(let n=0;n<4;n++){const l=.12+.76*n/3,g=-(a[1]-e[1]),y=a[0]-e[0],C=Math.hypot(g,y)||1,A=(V(o*3.1+n,s,.5,s)-.5)*.08;d.push([e[0]+(a[0]-e[0])*l+g/C*A,e[1]+(a[1]-e[1])*l+y/C*A])}}const r=d.length,m=[],h=[],w=[],t=(o,e,a)=>.012*(1-(o*o+e*e))+.006*(we(o*2.3,e*2.3,.7,s)-.5)*a,v=[[.5,0,1],[1-p*2.2,0,1],[1,-p*.6,.78],[1.02,-i,.45]];m.push(0,t(0,0,1),0),h.push(1,1,1);for(const[o,e,a]of v)for(let n=0;n<r;n++){const[l,g]=d[n],y=l*o,C=g*o;m.push(y,(e===0?t(y,C,1):t(y,C,0)*.5)+e,C),h.push(a,a*.98,a*.95)}for(let o=0;o<r;o++)w.push(0,1+(o+1)%r,1+o);for(let o=0;o<v.length-1;o++)for(let e=0;e<r;e++){const a=1+o*r+e,n=1+o*r+(e+1)%r,l=a+r,g=n+r;w.push(a,n,l,n,g,l)}const f=new _.BufferGeometry;return f.setAttribute("position",new _.Float32BufferAttribute(m,3)),f.setAttribute("color",new _.Float32BufferAttribute(h,3)),f.setIndex(w),f.computeVertexNormals(),me.set(k,f),f.clone()}function ot(s,i,{seed:p=1,radial:c=12,segs:k=0,taper:M=.06,bend:x=.015,split:u=!1}={}){const d=k||Math.max(2,Math.round(s/.25)),r=[],m=[],h=[],w=(e,a)=>i*(1-M*a)*(1+.14*(V(Math.cos(e)*1.3+p,Math.sin(e)*1.3,a*s*1.5,p)-.5)),t=e=>x*s*Math.sin(Math.PI*e),v=c+1;for(let e=0;e<=d;e++){const a=e/d,n=-s/2+s*a;for(let l=0;l<v;l++){const g=l/c,y=u?Math.PI*g:g*Math.PI*2,C=w(y,a);r.push(Math.cos(y)*C+t(a),n,Math.sin(y)*C),m.push(g*(u?Math.PI:Math.PI*2)*i,n)}}for(let e=0;e<d;e++)for(let a=0;a<c;a++){const n=e*v+a,l=n+v;h.push(n,l,n+1,n+1,l,l+1)}const f=(e,a)=>{const n=-s/2+s*e,l=r.length/3;r.push(t(e),n,0),m.push(100.25,.25);for(let g=0;g<v;g++){const y=g/c,C=u?Math.PI*y:y*Math.PI*2,A=w(C,e);r.push(Math.cos(C)*A+t(e),n,Math.sin(C)*A),m.push(100.25+.24*Math.cos(C)*A/i,.25+.24*Math.sin(C)*A/i)}for(let g=0;g<c;g++)a>0?h.push(l,l+1+g+1,l+1+g):h.push(l,l+1+g,l+1+g+1)};if(f(0,-1),f(1,1),u){const e=r.length/3;for(let a=0;a<=d;a++){const n=a/d,l=-s/2+s*n;for(const g of[0,Math.PI]){const y=w(g,n);r.push(Math.cos(g)*y+t(n),l,0),m.push(100.42+(g?.02:0),.25+l*.01)}}for(let a=0;a<d;a++){const n=e+a*2,l=n+2;h.push(n,n+1,l,n+1,l+1,l)}}const o=new _.BufferGeometry;return o.setAttribute("position",new _.Float32BufferAttribute(r,3)),o.setAttribute("uv",new _.Float32BufferAttribute(m,2)),o.setIndex(h),o.computeVertexNormals(),o}function at(s,i=.5){const p=.8+s()*.35,c=s()<i?1:0;return new _.Color(.2*p+.025*c,.195*p+.014*c,.18*p-.004*c)}function rt(s,{cx:i,cz:p,y0:c,W:k,D:M,H:x,ry:u=0,thick:d=.22,col:r=16777215,ridge:m=null}){const h=Math.cos(u),w=Math.sin(u),t=(b,S,N)=>D(i+b*h+N*w,c+S,p-b*w+N*h),v=k/2,f=M/2,o=m??Math.max(0,(k-M)/2),e=[[[-v,f],[v,f]],[[v,f],[v,-f]],[[v,-f],[-v,-f]],[[-v,-f],[-v,f]]],a=[];let n=0;for(const[b,S]of e){const N=Math.hypot(S[0]-b[0],S[1]-b[1]),L=Math.max(2,Math.round(N/.11));for(let z=0;z<L;z++){const W=z/L,j=b[0]+(S[0]-b[0])*W,E=b[1]+(S[1]-b[1])*W;a.push({x:j,z:E,tx:q(j,-o,o)*(Math.abs(E)>1e-6&&Math.abs(Math.abs(j)-v)>1e-6,1),u:n}),n+=N/L}}for(const b of a){const S=Math.abs(Math.abs(b.x)-v)<1e-6&&Math.abs(b.z)<f-1e-6;b.tx=S?Math.sign(b.x)*o:q(b.x,-o,o),b.tz=0}a.push({...a[0],u:n});const l=a.length,g=8,y=Math.hypot(x,Math.min(v,f)),C=b=>{const S=t(b.x,0,b.z);return .04+.07*V(S.x*7.3,.5,S.z*7.3,17)+.03*V(S.x*23,1.5,S.z*23,18)},A=[],B=[],T=[],F=[],P=(b,S,N,L)=>(A.push(b.x,b.y,b.z),B.push(S,N),T.push(L,L,L),A.length/3-1),G=Q(Math.round(i*13+p*7)),I=[];for(let b=0;b<=g;b++){const S=b/g,N=[];for(let L=0;L<l;L++){const z=a[L];let W=z.x+(z.tx-z.x)*S,j=z.z+(z.tz-z.z)*S,E=x*S;const le=.06*Math.sin(S*Math.PI)+.025*(V((i+W)*1.3,E*2,(p+j)*1.3,4)-.5),de=z.x-z.tx,pe=z.z-z.tz,he=Math.hypot(de,pe)||1;W+=de/he*le*.5,j+=pe/he*le*.5,E+=le,b===0&&(E-=C(z));const Se=.88+.2*V((i+z.x)*2.1,b*.7,(p+z.z)*2.1,9);N.push(P(t(W,E,j),z.u,(1-S)*y,Se))}I.push(N)}for(let b=0;b<g;b++)for(let S=0;S<l-1;S++){const N=I[b][S],L=I[b][S+1],z=I[b+1][S],W=I[b+1][S+1];F.push(N,L,z,L,W,z)}const R=[],Y=d/Math.cos(Math.atan2(x,Math.min(v,f)));for(let b=0;b<=g;b++){const S=b/g*.85,N=[];for(let L=0;L<l;L++){const z=a[L],W=z.x+(z.tx-z.x)*S,j=z.z+(z.tz-z.z)*S;let E=x*S-Y;b===0&&(E-=C(z)*.6),N.push(P(t(W,E,j),z.u,(1-S)*y+.37,.5))}R.push(N)}for(let b=0;b<g;b++)for(let S=0;S<l-1;S++){const N=R[b][S],L=R[b][S+1],z=R[b+1][S],W=R[b+1][S+1];F.push(N,z,L,L,z,W)}{const b=[],S=[];for(let N=0;N<l;N++)b.push(P(D(A[I[0][N]*3],A[I[0][N]*3+1],A[I[0][N]*3+2]),a[N].u,.02,.62)),S.push(P(D(A[R[0][N]*3],A[R[0][N]*3+1],A[R[0][N]*3+2]),a[N].u,.2,.42));for(let N=0;N<l-1;N++)F.push(b[N],S[N],b[N+1],b[N+1],S[N],S[N+1])}const O=new _.BufferGeometry;O.setAttribute("position",new _.Float32BufferAttribute(A,3)),O.setAttribute("uv",new _.Float32BufferAttribute(B,2)),O.setAttribute("color",new _.Float32BufferAttribute(T,3)),O.setIndex(F),O.computeVertexNormals(),s.thatch(O,null,r);const H=(b,S,N)=>{const{m:L,len:z}=fe(b,S),W=new _.CylinderGeometry(N,N,z+N,10,1),j=W.attributes.uv;for(let E=0;E<j.count;E++)j.setXY(E,j.getX(E)*Math.PI*2*N,j.getY(E)*z);s.thatch(W,L,Ce(r,.8))},ce=t(-o,x+.05,0),ee=t(o,x+.05,0);if(o>.05)H(ce,ee,.15);else{const b=new _.ConeGeometry(.22,.4,12);s.thatch(b,be(i,c+x+.12,p),Ce(r,.8))}for(const[b,S]of[[-v,f],[v,f],[v,-f],[-v,-f]]){const N=t(b*.97,.06,S*.97),L=t(Math.sign(b)*o,x+.02,0);H(N,L,.085)}}const Ce=(s,i)=>new _.Color(s).multiplyScalar(i);export{We as HAMMOCK_V,ie as KIND,be as M,D as V3,fe as along,Xe as cylUV,we as fbm3,$e as hammockMaterials,Ye as lagoBark,Ve as lagoMaterials,Ze as lagoTextures,ot as logGeo,Je as makeKit,V as noise3,Qe as plainWoodMaterial,at as rockColor,et as rockGeo,tt as slabGeo,rt as thatchRoof,ye as woodUV};
