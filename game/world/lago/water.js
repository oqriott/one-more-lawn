import*as i from"three";import{WATER as F}from"../layout.js";import{heightAt as De}from"../layout.js";import{normalTex as sa,tfbm as Fe}from"../gfx.js";import{WIND as $e}from"../../grass/wind.js";function He(n,v,m){const M=[];for(let C=n;C<=v+1e-6;C+=.5)M.push(+C.toFixed(3));let A=.5,y=v;for(;y<m;)A=Math.min(A*1.09,16),y+=A,M.push(y);for(A=.5,y=n;y>-m;)A=Math.min(A*1.09,16),y-=A,M.unshift(y);return M}let je=null,Pe=null,Ve=null;function Xe(){if(je)return je;const n=256,v=new Float32Array(n*n);for(let m=0;m<n;m++)for(let M=0;M<n;M++){const A=M/n,y=m/n,C=Fe(A,y,4,5,91),E=1-Math.abs(2*Fe(A+.31,y+.17,8,3,92)-1);v[m*n+M]=C*.7+E*.3}return je=sa(v,n,n,5),je}function Ze(){if(Pe)return Pe;const n=256,v=9,m=[];let M=1337;const A=()=>(M=M*16807%2147483647)/2147483647;for(let f=0;f<v;f++)for(let B=0;B<v;B++)m.push([(B+.15+.7*A())/v,(f+.15+.7*A())/v]);const y=23,C=[];for(let f=0;f<y;f++)for(let B=0;B<y;B++)C.push([(B+.1+.8*A())/y,(f+.1+.8*A())/y]);const E=(f,B,P,b)=>{const O=Math.floor(f*b),G=Math.floor(B*b);let K=9,x=9;for(let g=-1;g<=1;g++)for(let k=-1;k<=1;k++){const X=O+k,ue=G+g,Y=(X%b+b)%b,Z=(ue%b+b)%b,T=P[Z*b+Y],L=T[0]+(X-Y)/b,ne=T[1]+(ue-Z)/b,we=Math.hypot(f-L,B-ne)*b;we<K?(x=K,K=we):we<x&&(x=we)}return x-K},z=new Uint8Array(n*n*4);for(let f=0;f<n;f++)for(let B=0;B<n;B++){const P=(B+.5)/n,b=(f+.5)/n,O=Fe(P,b,6,3,71)-.5,G=Fe(P+.4,b+.2,6,3,72)-.5,K=E(P+O*.05,b+G*.05,m,v),x=E(P+G*.03,b+O*.03,C,y),g=Math.max(1-Je(.02,.2,K),.7*(1-Je(.03,.22,x))),k=Fe(P,b,4,4,73),X=(f*n+B)*4;z[X]=g*255,z[X+1]=k*255,z[X+2]=0,z[X+3]=255}const w=new i.DataTexture(z,n,n,i.RGBAFormat);return w.wrapS=w.wrapT=i.RepeatWrapping,w.generateMipmaps=!0,w.minFilter=i.LinearMipmapLinearFilter,w.magFilter=i.LinearFilter,w.needsUpdate=!0,Pe=w,w}const Je=(n,v,m)=>{const M=Math.max(0,Math.min(1,(m-n)/(v-n)));return M*M*(3-2*M)};function ia(){if(Ve)return Ve;const n=256,v=2,m=n*v,M=new Float32Array(m*m);for(let w=0;w<m;w++)for(let f=0;f<m;f++)M[w*m+f]=Fe(f/m,w/m,3,4,401)*.75+Fe(f/m,w/m,6,3,402)*.25;const A=new Float32Array(n*n),y=.9*m;for(let w=0;w<m;w++)for(let f=0;f<m;f++){const B=(f-1+m)%m,P=(f+1)%m,b=(w-1+m)%m,O=(w+1)%m,G=(M[w*m+P]-M[w*m+B])*.5,K=(M[O*m+f]-M[b*m+f])*.5,x=(f+.5-G*y)/v,g=(w+.5-K*y)/v,k=Math.floor(x),X=Math.floor(g),ue=x-k,Y=g-X,Z=(k%n+n)%n,T=(Z+1)%n,L=(X%n+n)%n,ne=(L+1)%n;A[L*n+Z]+=(1-ue)*(1-Y),A[L*n+T]+=ue*(1-Y),A[ne*n+Z]+=(1-ue)*Y,A[ne*n+T]+=ue*Y}const C=m*m/(n*n),E=new Uint8Array(n*n*4);for(let w=0;w<n;w++)for(let f=0;f<n;f++){let B=0;for(let O=-1;O<=1;O++)for(let G=-1;G<=1;G++)B+=A[(w+O+n)%n*n+(f+G+n)%n]*(G===0&&O===0?4:G===0||O===0?2:1);const P=B/16/C,b=(w*n+f)*4;E[b]=Math.min(255,Math.pow(P,1.6)/3*255),E[b+1]=E[b],E[b+2]=E[b],E[b+3]=255}const z=new i.DataTexture(E,n,n,i.RGBAFormat);return z.wrapS=z.wrapT=i.RepeatWrapping,z.generateMipmaps=!0,z.minFilter=i.LinearMipmapLinearFilter,z.magFilter=i.LinearFilter,z.needsUpdate=!0,Ve=z,z}function fa(){return{nrm:Xe(),foam:Ze(),caus:ia()}}const Ie={uT:{value:0},uWD:{value:new i.Vector2($e.dirX,$e.dirZ).normalize()}},Ye=`
uniform float uT;
uniform vec2 uWD;
float lgH(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(127.1, 311.7))) * 43758.5), b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7))) * 43758.5);
  float c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7))) * 43758.5), d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7))) * 43758.5);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y); }
float lgSwashPh(vec2 p, float s, float t) { return fract(t * 0.29 + lgH(p * 0.09) * 1.2 + dot(p, uWD) * 0.02 - s * 0.32); }
float lgSwashAmp(vec2 p) { return 0.013 + 0.015 * lgH(p * 0.06 + 3.1); }
float lgSwashShape(float ph) { return smoothstep(0.0, 0.22, ph) * (1.0 - smoothstep(0.22, 1.0, ph)); }
float lgSwash(vec2 p, float s, float t) { return lgSwashAmp(p) * lgSwashShape(lgSwashPh(p, s, t)); }
`,Le=[];function pa(n){for(const v of n)Le.push(v)}const H=1.2;function ha(n){const v=F.CUT_REGION,m=480,M=He(v.minX-2,v.minX+v.size+2,m),A=He(v.minZ-2,v.minZ+v.size+2,m),y=M.length,C=A.length,E=new Float32Array(y*C*3),z=new Float32Array(y*C*3);for(let t=0;t<C;t++)for(let a=0;a<y;a++){const l=t*y+a,e=M[a],r=A[t];E[l*3]=e,E[l*3+1]=F.WL,E[l*3+2]=r;const o=F.WATER_NEAR?e>F.WATER_NEAR.x0&&e<F.WATER_NEAR.x1&&r>F.WATER_NEAR.z0&&r<F.WATER_NEAR.z1:Math.abs(e)<120&&r>-150&&r<60,u=o?F.landDist(e,r):-20;z[l*3]=F.WL-De(e,r),z[l*3+1]=u,z[l*3+2]=o&&u>-16&&u<6?F.beachAt(e,r):0}const w=[],f=[],B=1.1;for(let t=0;t<C-1;t++)for(let a=0;a<y-1;a++){const l=t*y+a,e=l+1,r=l+y,o=r+1;if(Math.max(z[l*3],z[e*3],z[r*3],z[o*3])<-.09)continue;const u=(M[a]+M[a+1])/2,W=(A[t]+A[t+1])/2;u*u+W*W>m*m||(Math.min(z[l*3],z[e*3],z[r*3],z[o*3])>B?f:w).push(l,r,e,e,r,o)}const P=new i.BufferGeometry;P.setAttribute("position",new i.BufferAttribute(E,3)),P.setAttribute("aInfo",new i.BufferAttribute(z,3));const b=new Float32Array(y*C*3);for(let t=0;t<y*C;t++)b[t*3+1]=1;P.setAttribute("normal",new i.BufferAttribute(b,3));const O=new i.BufferGeometry;for(const t of["position","aInfo","normal"])O.setAttribute(t,P.getAttribute(t));const G=t=>y*C>65535?new i.Uint32BufferAttribute(t,1):new i.Uint16BufferAttribute(t,1);P.setIndex(G(w)),P.computeBoundingSphere(),O.setIndex(G(f)),O.computeBoundingSphere(),P.boundingSphere.radius+=.1;const K=.25,x=v.minX-2,g=v.minZ-2,k=Math.round((v.size+4)/K)+1,X=i.DataUtils.toHalfFloat,ue=new Float32Array(k*k);for(let t=0;t<k;t++)for(let a=0;a<k;a++)ue[t*k+a]=F.landDist(x+a*K,g+t*K);const Y=new Uint16Array(k*k*4);for(let t=0;t<k;t++)for(let a=0;a<k;a++){const l=t*k+a,e=x+a*K,r=g+t*K,o=ue[l];Y[l*4]=X(Math.max(-4,Math.min(30,F.WL-De(e,r)))),Y[l*4+1]=X(Math.max(-60,Math.min(60,o))),Y[l*4+2]=X(o>-16&&o<6?F.beachAt(e,r):0),Y[l*4+3]=0}const Z=new i.DataTexture(Y,k,k,i.RGBAFormat,i.HalfFloatType);Z.minFilter=Z.magFilter=i.LinearFilter,Z.generateMipmaps=!1,Z.wrapS=Z.wrapT=i.ClampToEdgeWrapping,Z.needsUpdate=!0;const T=.125,L=Math.round((v.size+4)/T)+1,ne=new Float32Array(L*L).fill(H),we=new Uint8Array(L*L).fill(255),xe=new i.DataTexture(we,L,L,i.RedFormat,i.UnsignedByteType);xe.minFilter=xe.magFilter=i.LinearFilter,xe.generateMipmaps=!1,xe.wrapS=xe.wrapT=i.ClampToEdgeWrapping,xe.unpackAlignment=1,xe.needsUpdate=!0;const q=.5,c=Math.round((v.size+4)/q)+1,Qe=25.5,be=new Float32Array(c*c),qe=new Uint8Array(c*c);for(let t=0;t<c;t++)for(let a=0;a<c;a++){const l=x+a*q,e=g+t*q,r=t*c+a,o=F.landDist(l,e),u=o>-2&&o<8?F.beachAt(l,e):0;be[r]=Math.max(De(l,e),F.WL)+(o>.3&&u<.5?.25:0),qe[r]=u>.5?2:0}const We=new Uint8Array(c*c*4),J=new Float32Array(c*c),Ce=[.0702,.1311,.1907,.216,.1907,.1311,.0702],Ee=()=>{const t=new Float32Array(c*c);for(let a=0;a<c;a++)for(let l=0;l<c;l++){let e=0;for(let r=-3;r<=3;r++)e+=be[a*c+Math.min(c-1,Math.max(0,l+r))]*Ce[r+3];t[a*c+l]=e}for(let a=0;a<c;a++)for(let l=0;l<c;l++){let e=0;for(let r=-3;r<=3;r++)e+=t[Math.min(c-1,Math.max(0,a+r))*c+l]*Ce[r+3];be[a*c+l]=e}},Oe=()=>{for(let e=0;e<c*c;e++)J[e]=be[e]-F.WL>.4?0:1e9;const a=q,l=q*Math.SQRT2;for(let e=0;e<c;e++)for(let r=0;r<c;r++){const o=e*c+r;let u=J[o];r>0&&(u=Math.min(u,J[o-1]+a)),e>0&&(u=Math.min(u,J[o-c]+a),r>0&&(u=Math.min(u,J[o-c-1]+l)),r<c-1&&(u=Math.min(u,J[o-c+1]+l))),J[o]=u}for(let e=c-1;e>=0;e--)for(let r=c-1;r>=0;r--){const o=e*c+r;let u=J[o];r<c-1&&(u=Math.min(u,J[o+1]+a)),e<c-1&&(u=Math.min(u,J[o+c]+a),r<c-1&&(u=Math.min(u,J[o+c+1]+l)),r>0&&(u=Math.min(u,J[o+c-1]+l))),J[o]=u}for(let e=0;e<c*c;e++)We[e*4]=Math.round(Math.max(0,Math.min(1,(be[e]-F.WL)/Qe))*255),We[e*4+1]=qe[e]*127,We[e*4+2]=Math.round(Math.min(1,J[e]/60)*255),We[e*4+3]=255};Ee(),Oe();const ve=new i.DataTexture(We,c,c,i.RGBAFormat,i.UnsignedByteType);ve.minFilter=ve.magFilter=i.LinearFilter,ve.generateMipmaps=!1,ve.wrapS=ve.wrapT=i.ClampToEdgeWrapping,ve.unpackAlignment=1,ve.needsUpdate=!0;const _e=5,re=12,le=4+_e,ge={uWN:{value:Xe()},uFoam:{value:Ze()},uFld:{value:Z},uFO:{value:new i.Vector4(x,g,1/K,1/k)},uCon:{value:xe},uCO:{value:new i.Vector4(x,g,1/T,1/L)},uSky:{value:ve},uSO:{value:new i.Vector4(x,g,1/q,1/c)},uRefl:{value:1},uVes:{value:Array.from({length:le},()=>new i.Vector4)},uVesS:{value:Array.from({length:le},()=>new i.Vector4)},uVesB:{value:Array.from({length:le},()=>new i.Vector4)},uVesU:{value:new i.Vector4(1e9,1e9,-1e9,-1e9)},uTr:{value:Array.from({length:re*le},()=>new i.Vector4(0,0,0,-1))}},Ue=`
vec3 lgReflMarch(vec3 wp) {
  vec3 Vv = cameraPosition - wp; float hd = length(Vv.xz);
  vec2 suv0 = ((wp.xz - uSO.xy) * uSO.z + 0.5) * uSO.w;
  if (!(hd > 0.05 && Vv.y < 0.7 * length(Vv) && all(greaterThan(suv0, vec2(0.0))) && all(lessThan(suv0, vec2(1.0))))) return vec3(-1.0, 0.0, 0.0);
  vec2 rd = -Vv.xz / hd; float e = Vv.y / hd, y0 = wp.y - ${F.WL.toFixed(3)};
  float t = 0.3, tp = 0.0, A = -1.0, tM = 0.0, cl = 0.0, c0 = -1.0, c1 = 0.0; int kc = 99;
  for (int k = 0; k < 16; k++) {
    vec2 suv = ((wp.xz + rd * t - uSO.xy) * uSO.z + 0.5) * uSO.w;
    if (any(lessThan(suv, vec2(0.0))) || any(greaterThan(suv, vec2(1.0)))) break;
    vec4 S = textureLod(uSky, suv, 0.0);
    float a = (S.r * 25.5 - y0) / t - e;
    if (a > A) { A = a; tM = t; cl = S.g; }
    if (a > 0.0 && c0 < 0.0) { c0 = tp; c1 = t; kc = k; }
    tp = t; t += max(0.22 + 0.12 * t, S.b * 60.0 - 0.8);
    if (e * tp > 18.0 || k >= kc + 3) break; // ya pasó por arriba de todo lo que hay en la orilla · (cortó: 3 muestras más para el pico)
  }
  if (c0 < 0.0) return vec3(A, tM, cl);
  float a0 = c0, a1 = c1; // bisección: dónde corta (para la bruma)
  for (int r = 0; r < 3; r++) {
    float tm = 0.5 * (a0 + a1);
    vec4 Sm = textureLod(uSky, ((wp.xz + rd * tm - uSO.xy) * uSO.z + 0.5) * uSO.w, 0.0);
    if (Sm.r * 25.5 - y0 - e * tm > 0.0) a1 = tm; else a0 = tm;
  }
  // cerca del borde del campo se apaga de a poco (más allá no hay datos: si no, el reflejo se corta en una línea recta)
  vec2 uh = ((wp.xz + rd * a1 - uSO.xy) * uSO.z + 0.5) * uSO.w;
  float bm = min(min(uh.x, 1.0 - uh.x), min(uh.y, 1.0 - uh.y)) / (uSO.w * uSO.z);
  return vec3(A * smoothstep(0.0, 14.0, bm), a1, cl);
}`,ea=.06,Ne=40,Be=new i.MeshStandardMaterial({color:16777215,roughness:.07,metalness:0,envMapIntensity:1,transparent:!0}),Ge=t=>a=>{a.uniforms.uT=Ie.uT,a.uniforms.uWD=Ie.uWD,Object.assign(a.uniforms,ge),a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
${Ye}
attribute vec3 aInfo;
varying vec3 vInfo;
varying vec3 vWPos;
varying vec2 vSw;
varying vec4 vRefl;
varying float vGust;
uniform sampler2D uSky;
uniform vec4 uSO;
uniform float uRefl;
${Ue}`).replace("#include <begin_vertex>",`#include <begin_vertex>
      {
        // la olita de la orilla: sólo donde hay menos de ~1 m de agua
        vec2 pw = (modelMatrix * vec4(transformed, 1.0)).xz;
        float wS = (1.0 - smoothstep(0.35, 1.05, aInfo.x)) * step(-6.0, aInfo.y);
        float sw = 0.0, sw2 = 0.0;
        if (wS > 0.0) { sw = lgSwash(pw, aInfo.y, uT) * wS; sw2 = lgSwash(pw, aInfo.y, uT + 0.15) * wS; }
        transformed.y += sw;
        vSw = vec2(sw, sw2 - sw);
      }`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vInfo = aInfo;
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vRefl = vec4(-1.0, 0.0, 0.0, 0.0);
// ráfagas: manchones que corren con el viento (más rizado y más áspero)
{ vec2 gq = vWPos.xz * 0.028 - uWD * uT * 0.09; vGust = smoothstep(0.3, 0.78, lgH(gq) * 0.65 + lgH(gq * 2.7 + 7.3) * 0.35); }
// REFLEJO DE LA ORILLA (en el vértice; la grilla es de 0,5 m en toda la región; en el fragmento las olas lo mueven): el rayo reflejado por
// el agua quieta camina por el horizonte de la orilla (uSky: suelo + árboles); si pasa por abajo, se refleja eso en vez del cielo. De
// arriba (Fresnel ínfimo) no se calcula. Salta el agua abierta con la distancia a lo que asoma (B). w = 0 cielo · 1 orilla · 0,5 cerca del
// borde: interpolado, todo triángulo con w entre 0 y 1 tiene el borde adentro y el píxel lo vuelve a calcular.
if (uRefl > 0.5) {
  vec3 r = lgReflMarch(vWPos);
  // (en el agua abierta, de lejos y rasante, A ≈ −e: chico, pero no hay nada cerca de taparlo → la franja pide A > −e/2 también)
  vec3 Vc = cameraPosition - vWPos; float eC = Vc.y / max(length(Vc.xz), 0.05);
  float rb = min(${ea.toFixed(3)}, 0.5 * eC);
  vRefl = vec4(r, r.x > rb ? 1.0 : (r.x > -rb ? 0.5 : 0.0));
}`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
${Ye}
uniform sampler2D uWN, uFoam, uFld, uCon, uSky;
uniform vec4 uFO, uCO, uSO;
uniform float uRefl;
vec3 lgNW = vec3(0.0, 1.0, 0.0);
uniform vec4 uVes[${le}], uVesS[${le}], uVesB[${le}], uTr[${re*le}];
uniform vec4 uVesU;
varying vec3 vInfo;
varying vec3 vWPos;
varying vec2 vSw;
varying vec4 vRefl;
varying float vGust;
${Ue}
vec2 wave(vec2 p, vec2 d, float f, float a, float w, float t) { float ph = dot(p, d) * f + t * w; return d * (a * f * cos(ph)); }
float lgFoamK = 1.0, lgFoam = 0.0, lgAbs = 1.0, lgEdge = 1.0, lgCalm = 0.0, lgCon = ${H.toFixed(2)}, lgWake = 0.0, lgDepth = 1.0;
vec2 lgWG = vec2(0.0);
float lgFw = 0.01;   // pendiente extra (estela, anillos)
// caja redondeada (casco): distancia con signo
float lgBox(vec2 q, vec2 b, float r) { vec2 d = abs(q) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
// la distancia al casco del barco i (en su marco: x al costado, z a lo largo, −z = proa)
float lgHull(int i, vec2 p, out vec2 L) {
  vec4 v = uVes[i], s = uVesS[i];
  vec2 d = p - v.xy;
  L = vec2(d.x * v.z - d.y * v.w, d.x * v.w + d.y * v.z);
  if (s.w > 2.5) { // (2026-11-04) la plataforma de la lancha de Chiquito: dos pontones redondos (lanchaart.js: r 0,36 en x = ±1,1)
    vec2 q = vec2(abs(L.x) - 1.1, L.y);
    return lgBox(q, vec2(0.36, s.y), 0.3);
  }
  if (s.w > 1.5) { // la balsa: dos pontones de chapa (2026-10-15, ferryart.js: 1,48 m de ancho, centro en x = ±1,46, puntas en rampa)
    vec2 q = vec2(abs(L.x) - 1.46, L.y);
    return lgBox(q, vec2(0.74, s.y - 0.16), 0.15);
  }
  float taper = 1.0 - 0.55 * smoothstep(-0.1 * s.y, -s.y, L.y); // la proa más angosta
  return lgBox(vec2(L.x / taper, L.y), vec2(s.x, s.y), min(s.x, 0.55)) * taper;
}`).replace("#include <color_fragment>",`#include <color_fragment>
      {
        vec2 p = vWPos.xz;
        // ── el campo: hondura de verdad por píxel (misma grilla que el suelo) ──
        ${t?"vec4 F = vec4(vInfo, 0.0); // (lo hondo: con la del vértice alcanza)":`vec2 fuv = ((p - uFO.xy) * uFO.z + 0.5) * uFO.w;
        float camD = length(cameraPosition - vWPos);
        vec4 F = vec4(vInfo, 0.0);
        if (camD < 90.0 && all(greaterThan(fuv, vec2(0.001))) && all(lessThan(fuv, vec2(0.999)))) F = textureLod(uFld, fuv, 0.0);`}
        float s = F.y, bch = F.z;
        float dW = F.x + vSw.x;              // hondura del agua acá, con la olita
        lgDepth = max(dW, 0.0);
        vec3 V = normalize(cameraPosition - vWPos);
        // derivadas de pantalla → mundo (fuera de todo if): la pendiente del fondo y la del campo de contacto
        vec2 dpx = vec2(dFdx(p.x), dFdy(p.x)), dpy = vec2(dFdx(p.y), dFdy(p.y));
        float det = dpx.x * dpy.y - dpx.y * dpy.x, idet = abs(det) > 1e-12 ? 1.0 / det : 0.0;
        vec2 ddx = vec2(dFdx(F.x), dFdy(F.x));
        vec2 gD = vec2(ddx.x * dpy.y - ddx.y * dpy.x, dpx.x * ddx.y - dpx.y * ddx.x) * idet;
        float horiz = max(dW, 0.0) / max(length(gD), 0.03); // metros (en horizontal) hasta donde se acaba el agua
        vec2 pdx = dFdx(p), pdy = dFdy(p);
        // ── color del agua (lo que devuelve la luz): turquesa sobre la arena, verde-pardo, verde oscuro en lo hondo ──
        vec3 shallow = mix(vec3(0.15, 0.22, 0.165), vec3(0.17, 0.33, 0.30), bch);
        vec3 wc = mix(shallow, vec3(0.05, 0.12, 0.115), smoothstep(0.05, 0.9, dW));
        wc = mix(wc, vec3(0.022, 0.058, 0.068), smoothstep(0.9, 2.6, dW));
        // ── absorción: hondura × camino dentro del agua (refractado) ──
        float cosI = clamp(V.y, 0.02, 1.0), cosT = sqrt(1.0 - (1.0 - cosI * cosI) / 1.78);
        lgAbs = 1.0 - exp(-lgDepth * mix(3.6, 2.5, bch) / cosT);
        lgAbs = max(lgAbs, smoothstep(0.75, 1.1, dW));
        // ── lo que atraviesa el agua (pilotes, piedras, juncos, boyas): campo precalculado ──
        vec2 cuv = ((p - uCO.xy) * uCO.z + 0.5) * uCO.w;
        float c = ${H.toFixed(2)};
        ${t?"float camD = length(cameraPosition - vWPos);":""}
        if (camD < 70.0) c = textureLod(uCon, clamp(cuv, 0.0, 1.0), 0.0).r * ${H.toFixed(2)};
        bool nearV = false;
        // (2026-10-15, rendimiento) casi todo el lago está lejos de los barcos: con la caja que junta las dos estelas se saltean los lazos
        bool inVes = p.x > uVesU.x && p.y > uVesU.y && p.x < uVesU.z && p.y < uVesU.w;
        if (inVes) for (int i = 0; i < ${le}; i++) { vec4 bb = uVesB[i]; if (uVesS[i].w > 0.5 && p.x > bb.x && p.y > bb.y && p.x < bb.z && p.y < bb.w) nearV = true; }
        // ── espuma (y el ruido): sólo donde puede haber (orilla, playa, cosas, barcos); textureGrad = vale adentro del if ──
        float n1 = 0.5, n2 = 0.5, lace = 0.0, foam = 0.0;
        vec4 fA = vec4(0.0), fB = vec4(0.0);
        if (dW < 0.14 || (bch > 0.05 && s > -4.0) || c < ${H.toFixed(2)} || nearV) {
          vec2 flow = uWD * uT * 0.05;
          fA = textureGrad(uFoam, p / 3.1 + flow, pdx / 3.1, pdy / 3.1);
          mat2 rB = mat2(0.8, -0.6, 0.6, 0.8);
          fB = textureGrad(uFoam, rB * p / 1.35 - flow * 1.3, rB * pdx / 1.35, rB * pdy / 1.35);
          n1 = fA.g; n2 = fB.g;
          lace = clamp(fA.r * 0.65 + fB.r * 0.55, 0.0, 1.0) * smoothstep(0.22, 0.7, fA.g + 0.25 * n1);
          // borde suave: el agua se va aclarando en los últimos ~20–35 cm (cortado con ruido, sin línea)
          lgEdge = smoothstep(0.0, 0.2 + 0.15 * n2, horiz) * smoothstep(0.0, 0.003, dW);
        }
        if (dW < 0.12) {
          // el frente de la olita (sube: más espuma; baja: queda el encaje) — fina y cortada, nunca una línea pareja
          float rising = smoothstep(0.0, 0.0035, vSw.y);
          // (en metros horizontales desde donde se acaba el agua: igual de fina en la playa tendida que en la barranquita)
          float front = (1.0 - smoothstep(0.03, 0.11 + 0.12 * n2, horiz)) * smoothstep(0.0, 0.025, horiz);
          float patchy = smoothstep(0.3, 0.6, fB.g + 0.35 * n1 - 0.12);   // tramos con espuma y tramos limpios
          foam = max(foam, front * patchy * smoothstep(0.34, 0.75, lace + 0.25 * rising) * (0.5 + 0.4 * rising));
          // restos de encaje en lo playito
          foam = max(foam, (1.0 - smoothstep(0.012, 0.075 + 0.04 * n1, dW)) * smoothstep(0.012, 0.02, dW) * patchy * smoothstep(0.5, 0.88, lace) * 0.45);
          lgCalm = 1.0 - smoothstep(0.0, 0.12, dW);
        }
        // las olitas que llegan a la playa: el lomo de cada tanda rompe en espuma suelta antes de llegar
        if (bch > 0.05 && s > -4.0 && s < 0.0) {
          float ph = lgSwashPh(p, s, uT);
          float crest = exp(-pow((ph - 0.12) / 0.045, 2.0)) * smoothstep(-3.6, -1.2, s) * (1.0 - smoothstep(-0.6, -0.1, s));
          foam = max(foam, crest * bch * smoothstep(0.45, 0.85, lace + 0.15 * n2) * 0.4);
        }
        // ── el bote y la balsa: casco + estela ──
        if (nearV) for (int i = 0; i < ${le}; i++) {
          vec4 vs = uVesS[i], bb = uVesB[i];
          if (vs.w < 0.5 || p.x < bb.x || p.y < bb.y || p.x > bb.z || p.y > bb.w) continue;
          vec2 L;
          float hd = lgHull(i, p, L);
          float spK = smoothstep(0.25, 3.2, vs.z);
          c = min(c, max(hd, 0.0));
          // ola de proa: más espuma adelante cuando anda
          float bow = spK * smoothstep(0.2 * vs.y, vs.y * 1.05, -L.y) * (1.0 - smoothstep(0.0, 0.35 + 0.5 * spK, hd));
          foam = max(foam, bow * smoothstep(0.15, 0.6, lace + 0.3) * 0.9);
          // estela: el tramo más cercano de la cola
          float best = 1e9, aBest = -1.0, age = 0.0, over = 0.0; vec2 nL = vec2(0.0);
          for (int j = 0; j < ${re-1}; j++) {
            vec4 A = uTr[i * ${re} + j], B = uTr[i * ${re} + j + 1];
            if (B.w < 0.0) break;
            bool last = j == ${re-2} || uTr[i * ${re} + j + 2].w < 0.0;
            vec2 ab = B.xy - A.xy; float l2 = max(dot(ab, ab), 1e-4);
            float hu = dot(p - A.xy, ab) / l2, h = clamp(hu, 0.0, 1.0);
            vec2 q = A.xy + ab * h, dq = p - q; float l = length(dq);
            if (l < best) { best = l; aBest = mix(A.z, B.z, h) - vs.y; age = mix(A.w, B.w, h); nL = dq / max(l, 1e-3); over = last ? max(hu - 1.0, 0.0) * sqrt(l2) : 0.0; }
          }
          if (aBest > 0.0) {
            // (pasando la punta vieja de la cola no hay estela: si no, quedan arcos alrededor del último punto)
            float life = exp(-age / (2.2 + 3.0 * spK)) * (1.0 - smoothstep(0.0, 0.9, over));
            float w0 = vs.x * (0.85 + 0.09 * aBest);
            // el medio, turbio (espuma que se va abriendo y apagando)
            float turb = (1.0 - smoothstep(w0 * 0.45, w0, best)) * life * spK;
            foam = max(foam, turb * smoothstep(0.45, 0.85, lace * 0.7 + fA.g * 0.6 + 0.3 * (1.0 - aBest / (aBest + 6.0))) * 0.7);
            lgWake = max(lgWake, turb);
            // los brazos en V (19,5°) con su tren de olitas por dentro
            float arm = vs.x * 0.8 + aBest * 0.354, dA = best - arm;
            float armK = life * spK * (1.0 - smoothstep(0.0, 1.0, aBest / (14.0 + 10.0 * spK)));
            foam = max(foam, (1.0 - smoothstep(0.0, 0.08 + 0.02 * aBest, abs(dA))) * armK * smoothstep(0.4, 0.85, lace + 0.1) * 0.55);
            float env = armK * smoothstep(-2.4, -0.2, dA) * (1.0 - smoothstep(0.0, 0.6, dA));
            lgWG += nL * (-sin(dA * 7.5) * env * 0.16);
          }
        }
        // pendiente del campo de contacto en el mundo (fuera de todo if)
        vec2 dcx = vec2(dFdx(c), dFdy(c));
        vec2 gc = vec2(dcx.x * dpy.y - dcx.y * dpy.x, dpx.x * dcx.y - dpx.y * dcx.x) * idet;
        gc /= max(length(gc), 1.0);
        if (c < ${H.toFixed(2)}) {
          lgCon = c;
          float near = 1.0 - smoothstep(0.0, 0.05 + 0.07 * n1, c);
          // espuma fina pegada (cortada) + un anillo suelto, muy suave, que va y viene
          float ring = exp(-pow((c - 0.16 - 0.06 * sin(uT * 1.3 + n1 * 6.0)) / 0.045, 2.0)) * 0.3;
          foam = max(foam, near * smoothstep(0.25, 0.7, lace + 0.12) * 0.8);
          foam = max(foam, ring * smoothstep(0.45, 0.85, lace));
          // el agua más oscura donde entra la cosa
          wc *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.2, c));
          // ondulitas que salen (pendiente hacia afuera)
          float rp = sin(c * 15.0 - uT * 2.4) * (1.0 - smoothstep(0.05, 1.0, c)) * 0.05;
          lgWG += gc * rp;
        }
        lgFoam = clamp(foam, 0.0, 1.0);
        lgFoamK = smoothstep(-0.001, 0.004, dW);
        diffuseColor.rgb = mix(wc, vec3(0.72, 0.74, 0.71), lgFoam);
        lgAbs = mix(lgAbs, 1.0, lgFoam);
        diffuseColor.a = 1.0;
        ${t?"":"if (dW < -0.004) discard;"}
      }`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.55, lgFoam);`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
        {
          vec2 p = vWPos.xz, g = vec2(0.0);
          float dc = length(cameraPosition.xz - p);
          float fw = max(length(fwidth(p)), 1e-4); // metros por píxel
          lgFw = fw;
          // ráfagas: manchones que corren con el viento (más rizado y más áspero)
          float gust = vGust;
          float amp = mix(0.6, 1.35, gust);
          // trenes largos (cada uno se apaga cuando su onda ya no entra en unos píxeles)
          g += wave(p, normalize(vec2(0.8, 0.6)), 0.55, 0.05, 1.0, uT) * (1.0 - smoothstep(0.5, 1.6, fw * 0.55));
          g += wave(p, normalize(vec2(-0.5, 0.86)), 1.1, 0.02, 1.6, uT) * (1.0 - smoothstep(0.5, 1.6, fw * 1.1));
          g += wave(p, normalize(vec2(0.95, -0.3)), 2.3, 0.009, 2.3, uT) * (1.0 - smoothstep(0.5, 1.6, fw * 2.3));
          vec3 a = texture2D(uWN, mat2(0.96, 0.28, -0.28, 0.96) * p / 7.0 + vec2(uT * 0.021, uT * 0.013)).xyz * 2.0 - 1.0;
          vec3 b = texture2D(uWN, p / 2.6 + vec2(-uT * 0.035, uT * 0.027)).xyz * 2.0 - 1.0;
          // 3ª capa (19 m, girada): rompe la repetición de lejos; de cerca no se nota → sólo pasando los 18 m
          vec3 cc = vec3(0.0);
          vec2 qdx = dFdx(p), qdy = dFdy(p);
          if (dc > 18.0) { mat2 rC = mat2(0.5, -0.87, 0.87, 0.5); cc = (textureGrad(uWN, rC * p / 19.0 + vec2(uT * 0.009, -uT * 0.011), rC * qdx / 19.0, rC * qdy / 19.0).xyz * 2.0 - 1.0) * smoothstep(18.0, 30.0, dc); }
          float ka = 1.0 - smoothstep(0.004, 0.03, fw / 7.0), kb = 1.0 - smoothstep(0.004, 0.03, fw / 2.6);
          vec2 tn = (a.xy * 0.5 * ka + b.xy * 0.42 * kb + cc.xy * 0.4) * 0.21 * amp;
          g = g * mix(1.0, 0.45, smoothstep(40.0, 200.0, dc)) - tn;
          // en lo playito, en la espuma y en la estela, más quieta
          g *= mix(0.4, 1.0, smoothstep(0.0, 0.45, lgDepth)) * (1.0 - 0.6 * lgFoam) * (1.0 - 0.5 * lgWake);
          g += lgWG;
          vec3 nW = normalize(vec3(-g.x, 1.0, -g.y));
          lgNW = nW;
          normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
          // lo que se perdió al filtrar pasa a aspereza (sin chispas lejos) + las ráfagas, más ásperas
          roughnessFactor = clamp(roughnessFactor + (1.0 - ka) * 0.06 + (1.0 - kb) * 0.05 + smoothstep(0.05, 0.6, fw) * 0.08 + gust * 0.035, 0.0, 1.0);
        }`).replace("#include <lights_fragment_maps>",`#include <lights_fragment_maps>
      #if defined( USE_ENVMAP ) && NUM_DIR_LIGHTS > 0
      // REFLEJO DE LA ORILLA: el rayo reflejado camina por el horizonte de la orilla (uSky); si pasa por abajo de lo que hay (árboles,
      // barranca, muelle, casa), refleja eso en vez del cielo: oscuro y verde, iluminado por el sol y el cielo, con bruma a lo lejos
      // (2026-10-16) en los triángulos donde pasa el borde (w entre 0 y 1) se vuelve a calcular acá, por píxel: interpolado entre
      // vértices de 0,5 m el borde salía en escalones / dientes de sierra ("sombras que parecen cuadraditos", foto de Tomás en una caleta)
      vec3 Rf = vRefl.xyz;
      if (vRefl.w > 0.001 && vRefl.w < 0.999 && dot(cameraPosition - vWPos, cameraPosition - vWPos) < ${(Ne*Ne).toFixed(1)}) Rf = lgReflMarch(vWPos);
      if (Rf.x > -0.06) {
        // el reflejo se buscó con el agua quieta; acá las olas lo mueven: inclinarse hacia la cámara sube el rayo (más cielo)
        vec3 Vw = normalize(cameraPosition - vWPos);
        vec2 rd = -normalize(Vw.xz + 1e-5);
        float tilt = dot(lgNW.xz, -rd);
        // (mirando para abajo, de ~35° a ~43°, se apaga de a poco: más empinado no se calcula y antes se cortaba en un arco alrededor del
        // que mira, el agua de abajo de golpe más clara)
        float hit = smoothstep(-0.015, 0.06, Rf.x - tilt * 2.2) * (1.0 - smoothstep(0.57, 0.68, Vw.y));
        float tH = Rf.y, cl = Rf.z;
        if (hit > 0.0) {
          vec3 sunW = normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz);
          vec3 alb = cl < 0.25 ? vec3(0.04, 0.062, 0.028) : (cl < 0.75 ? vec3(0.1, 0.085, 0.07) : vec3(0.3, 0.26, 0.19));
          vec3 nb = normalize(vec3(-rd.x, 0.25, -rd.y)); // lo que se refleja mira hacia el agua
          vec3 E = directionalLights[0].color * (0.25 + 0.75 * max(dot(nb, sunW), 0.0)) + getIBLIrradiance(normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)) * 0.8;
          vec3 bank = alb * RECIPROCAL_PI * E;
          bank = mix(bank, radiance, 0.75 * (1.0 - exp(-tH * 0.014))); // bruma
          radiance = mix(radiance, bank, hit * 0.86);
        }
      }
      #endif`).replace("#include <opaque_fragment>",t?`#include <opaque_fragment>
      { float Fr = 0.02 + 0.98 * pow(1.0 - saturate(dot(normal, geometryViewDir)), 5.0);
        gl_FragColor = vec4(totalSpecular + (1.0 - Fr) * totalDiffuse, 1.0); }`:`
      {
        // compuesto con Fresnel: lo que se refleja + lo que devuelve el agua + (alfa) el fondo que se ve a través
        float Fr = 0.02 + 0.98 * pow(1.0 - saturate(dot(normal, geometryViewDir)), 5.0);
        float aW = clamp(1.0 - (1.0 - Fr) * (1.0 - lgAbs), 0.0, 1.0);
        vec3 o = totalSpecular + (1.0 - Fr) * lgAbs * totalDiffuse;
        // la espuma no se desvanece con el borde (es lo que queda arriba del agua finita), sólo en el último milímetro
        gl_FragColor = vec4(o / max(aW, 0.02), mix(aW * lgEdge, 1.0, lgFoam * lgFoamK));
      }`)};Be.onBeforeCompile=Ge(!1),Be.customProgramCacheKey=()=>"lagoWater3";const Me=new i.Mesh(P,Be);Me.receiveShadow=!0,Me.castShadow=!1,Me.matrixAutoUpdate=!1,Me.renderOrder=8,Me.name="lagoWater",n.add(Me);const ke=Be.clone();ke.transparent=!1,ke.onBeforeCompile=Ge(!0),ke.customProgramCacheKey=()=>"lagoWater3deep";const Ae=new i.Mesh(O,ke);Ae.receiveShadow=!0,Ae.castShadow=!1,Ae.matrixAutoUpdate=!1,Ae.renderOrder=-1,Ae.name="lagoWaterDeep",n.add(Ae);const aa=/^(lagoWater|lagoShore|lagoReeds|lagoPebbles|ferry|lagoBoatLive|boat|swimParticles|swimUnder|swimMurk|fish|fins|lakeFish|yardGround|terrain|grass|clippings|dandelions|contactShadows|wildGrass|road|driveway|sky|farTrees|foliage|worldShadow|player|tractor|mower)/i,ta=/^(lagoWater|lagoShore|lagoReeds|lagoPebbles|ferry|lagoBoatLive|boat|swim|fish|fins|lakeFish|yardGround|terrain|grass|clippings|dandelions|contactShadows|wildGrass|road|driveway|sky|farTrees|foliagePre|worldShadow|player|tractor|mower|lagoBuoy)/i,oa=(t,a,l,e)=>{const r=Math.min(t,l)-H,o=Math.max(t,l)+H,u=Math.min(a,e)-H,W=Math.max(a,e)+H,R=Math.max(0,Math.floor((r-x)/T)),me=Math.min(L-1,Math.ceil((o-x)/T)),de=Math.max(0,Math.floor((u-g)/T)),fe=Math.min(L-1,Math.ceil((W-g)/T));if(R>me||de>fe)return;const N=l-t,$=e-a,_=N*N+$*$;for(let te=de;te<=fe;te++){const pe=g+te*T;for(let j=R;j<=me;j++){const s=x+j*T;let p=_>1e-9?((s-t)*N+(pe-a)*$)/_:0;p=p<0?0:p>1?1:p;const d=s-t-N*p,h=pe-a-$*p,V=Math.sqrt(d*d+h*h),he=te*L+j;V<ne[he]&&(ne[he]=V)}}},na=(t,a,l)=>{const e=Math.max(0,Math.floor((t-l-H-x)/T)),r=Math.min(L-1,Math.ceil((t+l+H-x)/T)),o=Math.max(0,Math.floor((a-l-H-g)/T)),u=Math.min(L-1,Math.ceil((a+l+H-g)/T));for(let W=o;W<=u;W++)for(let R=e;R<=r;R++){const me=Math.max(0,Math.hypot(x+R*T-t,g+W*T-a)-l),de=W*L+R;me<ne[de]&&(ne[de]=me)}};let Se=null,Re=-1,Te=null;function*ra(){const t=performance.now(),a={meshes:0,tris:0,segs:0,extra:Le.length,names:{},sky:0,skyInst:0},l=[],e=[],r=[];n.updateMatrixWorld(!0);const o=new i.Box3;n.traverse(s=>{if(!s.isMesh||s.isSkinnedMesh)return;{let d=/^(foliage|tree|palm|willow|sauce|lagoPalm)/i.test(s.name||"");for(let h=s;h&&d;h=h.parent)h.visible?h.name&&ta.test(h.name)&&(d=!1):d=!1;if(d){const h=s.geometry;h&&!h.isInstancedBufferGeometry&&h.attributes&&h.attributes.position&&(h.boundingBox||h.computeBoundingBox(),o.copy(h.boundingBox).applyMatrix4(s.matrixWorld),!(o.max.x<x||o.max.z<g||o.min.x>x+c*q||o.min.z>g+c*q)&&o.max.y>F.WL+.3&&(s.isInstancedMesh?r:e).push(s))}}if(s.isInstancedMesh)return;for(let d=s;d;d=d.parent)if(!d.visible||d.name&&aa.test(d.name))return;if(s.matrixAutoUpdate&&!/^(world_|lago)/i.test(s.name||"")&&!(s.parent&&/^lago/i.test(s.parent.name||"")))return;const p=s.geometry;!p||p.isInstancedBufferGeometry||!p.attributes||!p.attributes.position||(p.boundingBox||p.computeBoundingBox(),o.copy(p.boundingBox).applyMatrix4(s.matrixWorld),!(o.min.y>F.WL+.01||o.max.y<F.WL-.01)&&(o.max.x<x||o.max.z<g||o.min.x>x+L*T||o.min.z>g+L*T||l.push(s)))}),yield;const u=new i.Vector3,W=new i.Vector3,R=new i.Vector3,me=new i.Vector3,de=new i.Vector3,fe=new i.Vector3,N=[u,W,R],$=[];let _=performance.now();for(const s of l){const p=s.geometry,d=p.attributes.position,h=p.index,V=s.matrixWorld,he=h?h.count:d.count;let se=0;for(let I=0;I+2<he;I+=3){for(let S=0;S<3;S++){const U=h?h.getX(I+S):I+S;N[S].set(d.getX(U),d.getY(U),d.getZ(U)).applyMatrix4(V)}a.tris++;const oe=u.y-F.WL,D=W.y-F.WL,Q=R.y-F.WL;if(oe>0&&D>0&&Q>0||oe<0&&D<0&&Q<0){(a.tris&8191)===0&&performance.now()-_>3&&(yield,_=performance.now());continue}fe.crossVectors(me.subVectors(W,u),de.subVectors(R,u));const ye=fe.length();if(ye<1e-9||Math.abs(fe.y)/ye>.86)continue;$.length=0;const ie=[oe,D,Q];for(let S=0;S<3;S++){const U=(S+1)%3,ee=ie[S],ae=ie[U];if(ee<=0&&ae>0||ee>0&&ae<=0){const ce=ee/(ee-ae);$.push(N[S].x+(N[U].x-N[S].x)*ce,N[S].z+(N[U].z-N[S].z)*ce)}}$.length>=4&&(oa($[0],$[1],$[2],$[3]),a.segs++,se++),(a.tris&2047)===0&&performance.now()-_>3&&(yield,_=performance.now())}if(se){a.meshes++;let I=s.name;if(!I){const oe=[];for(let D=s.parent;D&&oe.length<4;D=D.parent)oe.push(D.name||(D.isScene?"scene":"·"));I="?<"+oe.join("<")+" @"+Math.round(o.setFromObject(s).getCenter(u).x)+","+Math.round(u.z)}a.names[I]=(a.names[I]||0)+se}}for(let s=0;s<Le.length;s++){const p=Le[s];na(p.x,p.z,p.r),(s&255)===0&&performance.now()-_>3&&(yield,_=performance.now())}for(let s=0;s<ne.length;s++)we[s]=Math.round(Math.min(1,ne[s]/H)*255);xe.needsUpdate=!0;const te=(s,p,d,h)=>{if(s<0||p<0||s>=c||p>=c)return;const V=p*c+s;d>be[V]&&(be[V]=d,qe[V]=h)};for(const s of e){const p=s.geometry,d=p.attributes.position,h=p.index,V=s.matrixWorld,he=h?h.count:d.count,se=/foliage|tree|leaf|palm|sauce|willow|hedge|bush/i.test(s.name||"")?0:1;for(let I=0;I+2<he;I+=3){for(let D=0;D<3;D++){const Q=h?h.getX(I+D):I+D;N[D].set(d.getX(Q),d.getY(Q),d.getZ(Q)).applyMatrix4(V)}a.sky++;const oe=Math.max(u.y,W.y,R.y);if(oe>F.WL+.3){const D=Math.min(u.x,W.x,R.x),Q=Math.max(u.x,W.x,R.x),ye=Math.min(u.z,W.z,R.z),ie=Math.max(u.z,W.z,R.z);if(Q-D<=1.6&&ie-ye<=1.6){const S=Math.round((D-x)/q),U=Math.round((Q-x)/q),ee=Math.round((ye-g)/q),ae=Math.round((ie-g)/q);for(let ce=ee;ce<=ae;ce++)for(let ze=S;ze<=U;ze++)te(ze,ce,oe,se)}else{const S=Math.min(60,Math.ceil(Math.max(Q-D,ie-ye)/q)+1);for(let U=0;U<=S;U++)for(let ee=0;ee<=S-U;ee++){const ae=U/S,ce=ee/S,ze=1-ae-ce;te(Math.round((u.x*ze+W.x*ae+R.x*ce-x)/q),Math.round((u.z*ze+W.z*ae+R.z*ce-g)/q),u.y*ze+W.y*ae+R.y*ce,se)}}}(a.sky&2047)===0&&performance.now()-_>3&&(yield,_=performance.now())}}const pe=new i.Matrix4,j=new i.Box3;for(const s of r){const p=s.geometry;p.boundingBox||p.computeBoundingBox();const d=0;for(let h=0;h<s.count;h++){s.getMatrixAt(h,pe),pe.premultiply(s.matrixWorld),j.copy(p.boundingBox).applyMatrix4(pe),a.skyInst++;const V=(j.min.x+j.max.x)/2,he=(j.min.z+j.max.z)/2,se=(j.max.x-j.min.x)/2,I=(j.max.z-j.min.z)/2;if(j.max.y<F.WL+.3||se>30||I>30)continue;const oe=Math.round((V-se-x)/q),D=Math.round((V+se-x)/q),Q=Math.round((he-I-g)/q),ye=Math.round((he+I-g)/q);for(let ie=Q;ie<=ye;ie++)for(let S=oe;S<=D;S++){const U=(x+S*q-V)/Math.max(se,.25),ee=(g+ie*q-he)/Math.max(I,.25),ae=U*U+ee*ee;ae<=1&&te(S,ie,j.max.y-ae*(j.max.y-j.min.y)*.45,d)}(h&255)===0&&performance.now()-_>3&&(yield,_=performance.now())}}Ee(),Oe(),ve.needsUpdate=!0,a.ms=Math.round(performance.now()-t),Te=a,typeof window<"u"&&(window.__lagoWaterContacts=a)}const Ke=[{key:"boat",hb:.78,hl:1.95,type:1,tr:[],last:null},{key:"ferry",hb:2.2,hl:4.5,type:2,tr:[],last:null},{key:"lancha",get:t=>t.lancha&&t.lancha.debug.ves?t.lancha.debug.ves(0):null,hb:1.3,hl:3.35,type:1,tr:[],last:null},{key:"lanchaP",get:t=>t.lancha&&t.lancha.debug.ves?t.lancha.debug.ves(1):null,hb:1.46,hl:3,type:3,tr:[],last:null}];for(let t=1;t<=_e;t++)Ke.push({key:"boat"+t,get:a=>{const l=a.boat&&a.boat.at?a.boat.at(t):null;return l?l.B:null},hb:.78,hl:1.95,type:1,tr:[],last:null});function la(t){const a=typeof window<"u"?window.GAME:null;Ke.forEach((e,r)=>{const o=a?e.get?e.get(a):a[e.key]&&a[e.key].debug?a[e.key].debug.state:null:null,u=ge.uVesS.value[r];if(!o||!isFinite(o.x)){u.w=0,e.get&&(e.tr.length=0,e.last=null);return}const W=Math.hypot(o.vx||0,o.vz||0);ge.uVes.value[r].set(o.x,o.z,Math.cos(o.yaw),Math.sin(o.yaw)),u.set(e.hb,e.hl,W,e.type);const R=Math.max(.6,W*.4);for((!e.last||Math.hypot(o.x-e.last.x,o.z-e.last.z)>R||t-e.last.t>.6&&W>.05)&&(e.last={x:o.x,z:o.z,t},e.tr.unshift(e.last),e.tr.length>re-1&&(e.tr.length=re-1));e.tr.length&&t-e.tr[e.tr.length-1].t>9;)e.tr.pop();const me=ge.uTr.value,de=r*re;me[de].set(o.x,o.z,0,0);let fe=0,N=o.x,$=o.z,_=o.x,te=o.z,pe=o.x,j=o.z;for(let p=0;p<re-1;p++){const d=e.tr[p],h=me[de+p+1];if(!d){h.set(0,0,0,-1);continue}fe+=Math.hypot(d.x-N,d.z-$),N=d.x,$=d.z,h.set(d.x,d.z,fe,t-d.t);const V=e.hb+fe*.36+1;_=Math.min(_,d.x-V),te=Math.min(te,d.z-V),pe=Math.max(pe,d.x+V),j=Math.max(j,d.z+V)}const s=e.hl+1.6;ge.uVesB.value[r].set(Math.min(_,o.x-s),Math.min(te,o.z-s),Math.max(pe,o.x+s),Math.max(j,o.z+s))});const l=ge.uVesU.value.set(1e9,1e9,-1e9,-1e9);for(let e=0;e<le;e++)if(ge.uVesS.value[e].w>.5){const r=ge.uVesB.value[e];l.set(Math.min(l.x,r.x),Math.min(l.y,r.y),Math.max(l.z,r.z),Math.max(l.w,r.w))}}return typeof window<"u"&&(window.__lagoWaterU=ge),{mesh:Me,get contactStats(){return Te},update(t){if(Ie.uT.value=t,Re<0&&(Re=t+1),!Se&&!Te&&t>Re&&(Se=ra()),Se)try{Se.next().done&&(Se=null)}catch(a){console.error("[agua] contactos",a),Se=null,Te={error:String(a)}}la(t)}}}export{Ye as LAKE_GLSL,Ie as LAKE_U,pa as addWaterContacts,ha as buildWater,fa as lakeTextures};
