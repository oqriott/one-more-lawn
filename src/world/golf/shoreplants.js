import*as W from"three";import{makeRng as F,fbm2 as L}from"../../util/math.js";import{LIGHT_GLSL as tt}from"./watershader.js";const Y=`
uniform float uWT;
uniform sampler2D uGNoise;
uniform vec4 uGWind;
uniform vec4 uInteract[8];
uniform float uAmp;
attribute float aSway;
attribute float aTrans;
varying float vTrans;
`,Z=`
vec3 transformed = vec3(position);
{
#ifdef USE_INSTANCING
  mat4 IMx = instanceMatrix;
#else
  mat4 IMx = mat4(1.0);
#endif
  vec3 rootW = (modelMatrix * IMx * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  mat3 IM = mat3(IMx);
  float is2 = dot(IM[0], IM[0]);
  float hgt = max(position.y, 0.0) * sqrt(is2);
  vec2 gq = rootW.xz - uGWind.xy * (uWT * uGWind.w);
  float g = clamp((textureLod(uGNoise, gq * 0.021, 0.0).b - 0.38) * 2.1 + (textureLod(uGNoise, gq * 0.058 + vec2(0.37, 0.71), 0.0).g - 0.5) * 0.55, 0.0, 1.0);
  float ph = fract(rootW.x * 3.17 + rootW.z * 1.31);
  float fl = sin(uWT * (1.9 + 1.4 * ph) + dot(rootW.xz, vec2(0.9, 0.7)) + position.x * 9.0 + position.z * 7.0);
  vec2 wperp = vec2(-uGWind.y, uGWind.x);
  vec2 wv = uGWind.xy * (0.10 + 0.75 * g) + wperp * fl * 0.08 + uGWind.xy * fl * 0.06 * (0.4 + g);
  vec2 off = wv * uGWind.z * uAmp * aSway * hgt;
  vec2 push = vec2(0.0);
  for (int i = 0; i < 8; i++) {
    vec4 it = uInteract[i];
    if (it.w <= 0.0) continue;
    vec2 dv = rootW.xz - it.xy;
    float dl = length(dv) + 1e-4;
    push += dv / dl * it.w * (1.0 - smoothstep(it.z * 0.45, it.z * 1.8, dl));
  }
  off += push * aSway * hgt * 0.55;
  float ol = length(off);
  vec3 offW = vec3(off.x, -ol * ol / max(hgt, 0.25) * 0.5, off.y);
  transformed += transpose(IM) * offW / max(is2, 1e-4);
  vTrans = aTrans;
}
`;function O(){const w=[],t=[],l=[],C=[],_=[],v=[];return{ribbon(h,I,f,N,x,c){const u=w.length/3;for(let e=0;e<h.length;e++){const a=h[e],d=h[Math.min(h.length-1,e+1)],p=h[Math.max(0,e-1)];let s=d.x-p.x,g=d.y-p.y,S=d.z-p.z;const m=Math.hypot(s,g,S)||1;s/=m,g/=m,S/=m;let y=f.y*S-f.z*g,A=f.z*s-f.x*S,E=f.x*g-f.y*s;const R=Math.hypot(y,A,E)||1;y/=R,A/=R,E/=R;const D=I[e]/2;for(const P of[-1,1])w.push(a.x+f.x*D*P,a.y+f.y*D*P,a.z+f.z*D*P),t.push(y,A,E),l.push(N[e][0],N[e][1],N[e][2]),C.push(x[e]),_.push(c);if(e){const P=u+(e-1)*2;v.push(P,P+1,P+2,P+1,P+3,P+2)}}},spindle(h,I,f,N,x,c,u,e,a=6){const d=w.length/3,p=4;for(let s=0;s<=p;s++){const g=s/p,S=x*(.55+.45*Math.sin(Math.PI*Math.min(1,.15+g*.85))),m=I+N*g;for(let y=0;y<a;y++){const A=y/a*Math.PI*2,E=Math.cos(A),R=Math.sin(A);w.push(h+E*S,m,f+R*S),t.push(E,0,R),l.push(c[0],c[1],c[2]),C.push(u),_.push(e)}if(s)for(let y=0;y<a;y++){const A=d+(s-1)*a+y,E=d+(s-1)*a+(y+1)%a;v.push(A,E,A+a,E,E+a,A+a)}}},geo(){const h=new W.BufferGeometry;return h.setAttribute("position",new W.Float32BufferAttribute(w,3)),h.setAttribute("normal",new W.Float32BufferAttribute(t,3)),h.setAttribute("color",new W.Float32BufferAttribute(l,3)),h.setAttribute("aSway",new W.Float32BufferAttribute(C,1)),h.setAttribute("aTrans",new W.Float32BufferAttribute(_,1)),h.setIndex(v),h.computeBoundingSphere(),h}}}const U=(w,t,l)=>[w[0]+(t[0]-w[0])*l,w[1]+(t[1]-w[1])*l,w[2]+(t[2]-w[2])*l];function V(w,t,l,C,_,v){const h=[];let I=0,f=0,N=0;for(let x=0;x<=t;x++){const c=x/t;h.push({x:I,y:f,z:N});const u=_+v*c*c,e=w/t;I+=l*Math.sin(u)*e,N+=C*Math.sin(u)*e,f+=Math.cos(u)*e}return h}function K(w){const t=F(w),l=O(),C=[[.035,.05,.016],[.07,.1,.03],[.13,.15,.055]],_=[[.12,.09,.05],[.25,.2,.11],[.32,.26,.15]],v=13;for(let I=0;I<v;I++){const f=t()<.3,N=t()*Math.PI*2,x=Math.sqrt(t())*.13,c=Math.cos(N)*x,u=Math.sin(N)*x,e=f?.8+t()*.9:1.25+t()*.85,a=t()*Math.PI*2,d=Math.cos(a),p=Math.sin(a),s=V(e,7,d,p,.05+t()*.2,f?.9+t()*1.3:.25+t()*.6).map(P=>({x:P.x+c,y:P.y,z:P.z+u})),g={x:-p,y:0,z:d},S=t()*.6;g.x=Math.cos(a+1.57+S),g.z=Math.sin(a+1.57+S);const m=.014+t()*.008,y=s.map((P,o)=>m*Math.max(.02,1-Math.pow(o/7,2.2))),A=f?_:C,E=!f&&t()<.6,R=s.map((P,o)=>{const r=o/7;let n=r<.5?U(A[0],A[1],r*2):U(A[1],A[2],(r-.5)*2);return E&&r>.7&&(n=U(n,_[2],(r-.7)/.3*.8)),n}),D=s.map((P,o)=>Math.pow(o/7,1.4));l.ribbon(s,y,g,R,D,f?.5:1)}const h=2+Math.floor(t()*2);for(let I=0;I<h;I++){const f=t()*Math.PI*2,N=t()*.08,x=Math.cos(f)*N,c=Math.sin(f)*N,u=1.35+t()*.55,e=t()<.35,a=[];for(let p=0;p<=5;p++)a.push({x:x+.02*p/5,y:u*p/5,z:c});l.ribbon(a,a.map(()=>.008),{x:1,y:0,z:0},a.map((p,s)=>U([.05,.07,.025],[.12,.13,.05],s/5)),a.map((p,s)=>Math.pow(s/5,1.4)),.6),l.ribbon(a,a.map(()=>.008),{x:0,y:0,z:1},a.map((p,s)=>U([.05,.07,.025],[.12,.13,.05],s/5)),a.map((p,s)=>Math.pow(s/5,1.4)),.6);const d=.15+t()*.05;l.spindle(x+.02,u-d-.12,c,d,e?.014:.012,e?[.16,.12,.08]:[.075,.042,.022],1,e?.35:.1),l.spindle(x+.02,u-.12,c,.12,.003,[.15,.12,.07],1,.4,4)}return l.geo()}function J(w){const t=F(w),l=O(),C=24;for(let _=0;_<C;_++){const v=t()*Math.PI*2,h=Math.sqrt(t())*.16,I=Math.cos(v)*h,f=Math.sin(v)*h,N=.9+t()*1.1,x=Math.atan2(f,I)+(t()-.5),c=Math.cos(x),u=Math.sin(x),e=t()<.18,a=V(N,5,c,u,.02+t()*.12,.05+t()*(e?.9:.25)).map(m=>({x:m.x+I,y:m.y,z:m.z+f})),d={x:Math.cos(x+1.57+t()),y:0,z:Math.sin(x+1.57+t())},p=.009+t()*.004,s=e?[.11,.09,.05]:[.03,.05,.02],g=e?[.24,.2,.12]:[.07+t()*.03,.11,.04],S=[.2,.17,.1];if(l.ribbon(a,a.map((m,y)=>p*(1-Math.pow(y/5,3)*.9)),d,a.map((m,y)=>y<4?U(s,g,y/4):U(g,S,(y-3)/2*.7)),a.map((m,y)=>Math.pow(y/5,1.3)),.7),!e&&t()<.45){const m=a[4];l.spindle(m.x+.012,m.y-.03,m.z,.045,.008,[.17,.11,.05],.8,.3,4)}}return l.geo()}function ot(w){const t=F(w),l=O();for(let _=0;_<85;_++){const v=t()*Math.PI*2,h=Math.sqrt(t())*.35,I=Math.cos(v)*h,f=Math.sin(v)*h,N=.9+t()*.8,x=v+(t()-.5)*.6,c=Math.cos(x),u=Math.sin(x),e=t()<.3,a=V(N,7,c,u,.15+t()*.35,1+t()*1.4).map(S=>({x:S.x+I,y:S.y,z:S.z+f})),d={x:-u,y:0,z:c},p=e?[.07,.06,.035]:[.03,.04,.02],s=e?[.16,.13,.08]:[.065,.085,.042],g=[.17,.15,.095];l.ribbon(a,a.map((S,m)=>.01*(1-Math.pow(m/7,2)*.95)),d,a.map((S,m)=>m<5?U(p,s,m/5):U(s,g,(m-4)/3)),a.map((S,m)=>Math.pow(m/7,1.3)),e?.35:.6)}const C=7+Math.floor(t()*4);for(let _=0;_<C;_++){const v=t()*Math.PI*2,h=t()*.2,I=Math.cos(v)*h,f=Math.sin(v)*h,N=1.9+t()*.7,x=Math.cos(v),c=Math.sin(v),u=.04+t()*.14,e=V(N,6,x,c,u,.1).map(s=>({x:s.x+I,y:s.y,z:s.z+f}));l.ribbon(e,e.map(()=>.01),{x:-c,y:0,z:x},e.map((s,g)=>U([.16,.15,.09],[.3,.27,.18],g/6)),e.map((s,g)=>Math.pow(g/6,1.3)),.5);const a=e[6],d=e[4],p=t()<.3?[.3,.25,.19]:[.4,.36,.28];for(let s=0;s<22;s++){const g=Math.pow(t(),.7),S=d.x+(a.x-d.x)*g,m=d.y+(a.y-d.y)*g,y=d.z+(a.z-d.z)*g,A=t()*Math.PI*2,E=(.12+t()*.16)*(1.15-.5*g),R=.22+t()*.3,D=Math.cos(A)*R+x*u,P=Math.sin(A)*R+c*u,o=[0,1,2,3].map(n=>{const i=n/3;return{x:S+D*E*i,y:m+E*i-.04*i*i,z:y+P*E*i}}),r=.75+.35*t();l.ribbon(o,[.003,.006,.005,.0015],{x:-Math.sin(A),y:0,z:Math.cos(A)},o.map((n,i)=>U([p[0]*.6*r,p[1]*.6*r,p[2]*.6*r],[p[0]*r,p[1]*r,p[2]*r],i/3)),o.map(()=>1),.9)}}return l.geo()}const nt=`
#include <common>
#include <fog_pars_vertex>
#include <shadowmap_pars_vertex>
${Y}
varying vec3 vCol;
varying vec3 vNw;
varying vec3 vWp;
void main() {
  ${Z}
  vec4 lp = vec4(transformed, 1.0);
  vec3 nrm = normal;
#ifdef USE_INSTANCING
  lp = instanceMatrix * lp; nrm = mat3(instanceMatrix) * nrm;
#endif
  vec4 worldPosition = modelMatrix * lp;
  vec3 transformedNormal = normalMatrix * nrm;
  vNw = normalize(mat3(modelMatrix) * nrm);
  vWp = worldPosition.xyz;
  vCol = vec3(1.0);
#ifdef USE_COLOR
  vCol = color;
#endif
#ifdef USE_INSTANCING_COLOR
  vCol *= instanceColor;
#endif
  vec4 mvPosition = viewMatrix * worldPosition;
  gl_Position = projectionMatrix * mvPosition;
  #include <shadowmap_vertex>
  #include <fog_vertex>
}`,et=`
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform vec3 uAmbEnv;
varying float vTrans;
varying vec3 vCol;
varying vec3 vNw;
varying vec3 vWp;
${tt}
void main() {
  vec3 V = normalize(cameraPosition - vWp);
  vec3 N = normalize(vNw) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 L = wSunDir(), Lc = wSunCol();
  float sh = wShadow1(vec2(0.0));
  float nl = max(dot(N, L), 0.0);
  float bl = pow(clamp(dot(-V, L), 0.0, 1.0), 3.0);
  vec3 c = vCol * ((Lc * nl * sh + wSkyIrr(N)) * RECIPROCAL_PI + uAmbEnv * 0.75);
  c += vCol * vec3(1.0, 0.86, 0.56) * Lc * sh * (0.35 + 1.6 * bl) * vTrans * 0.55 * (1.0 - nl * 0.5);
  vec3 H = normalize(L + V);
  c += Lc * sh * pow(max(dot(N, H), 0.0), 24.0) * 0.05 * nl;
  gl_FragColor = vec4(c, 1.0);
  #include <fog_fragment>
}`;function at(w,t,l){const C={uAmp:{value:t}},_=new W.ShaderMaterial({uniforms:{...W.UniformsUtils.merge([W.UniformsLib.lights,W.UniformsLib.fog]),...w,...C},vertexShader:nt,fragmentShader:et,lights:!0,fog:!0,vertexColors:!0,side:W.DoubleSide}),v=new W.MeshDepthMaterial({depthPacking:W.RGBADepthPacking,side:W.DoubleSide});return v.onBeforeCompile=h=>{Object.assign(h.uniforms,w,C),h.vertexShader=h.vertexShader.replace("#include <common>",`#include <common>
`+Y).replace("#include <begin_vertex>",Z)},v.customProgramCacheKey=()=>"golfReedD"+l,{mat:_,depth:v}}function ut({scene:w,course:t},l){const{LAKES:C,CREEK:_,heightAt:v,TEES:h}=t,{lobesDist:I,CK:f,centers:N}=l,x={uWT:l.U.uWT,uGNoise:l.U.uGNoise,uGWind:l.U.uGWind,uInteract:{value:Array.from({length:8},()=>new W.Vector4(0,0,0,0))},uAmbEnv:l.U.uAmbEnv,uSunW:l.U.uSunW},c=F(2024),u={totora:[],junco:[],cortadera:[]},e=_.bridge,a=t.BRIDGES||[],d=h.find(o=>o.hole===2),p=t.TREES.filter(o=>o.trunkR),s=(o,r)=>{for(const n of p)if(Math.abs(o-n.x)<3&&Math.abs(r-n.z)<3&&Math.hypot(o-n.x,r-n.z)<n.trunkR+.5)return!0;if(e&&Math.hypot(o-e.x,r-e.z)<e.len/2+1)return!0;for(const n of a){const i=o-n.x,z=r-n.z,G=i*n.dirX+z*n.dirZ,b=-i*n.dirZ+z*n.dirX;if(Math.abs(G)<n.len/2+.8&&Math.abs(b)<n.width/2+.7)return!0}for(const n of _.culverts)for(const[i,z,G]of[[n.a,-1,1.85],[n.b,1,1.4]]){const b=f.pointAt(i.s+z*G);if(Math.hypot(o-b.x,r-b.z)<2||Math.hypot(o-i.x,r-i.z)<1.5)return!0}return!1};C.forEach((o,r)=>{let n=1e9,i=-1e9,z=1e9,G=-1e9;for(const k of o.lobes)n=Math.min(n,k.x-k.r),i=Math.max(i,k.x+k.r),z=Math.min(z,k.z-k.r),G=Math.max(G,k.z+k.r);const b=Math.round((i-n)*(G-z)*2.2),M=d&&r===0?[d.x-o.cx,d.z-o.cz]:null,B=M?Math.hypot(M[0],M[1]):1;for(let k=0;k<b;k++){const T=n-1+c()*(i-n+2),j=z-1+c()*(G-z+2),$=I(o.lobes,T,j);if($<-1.6||$>.6||s(T,j))continue;const H=v(T,j),q=o.level-H;if(M&&((T-o.cx)*M[0]+(j-o.cz)*M[1])/(Math.hypot(T-o.cx,j-o.cz)*B+1e-6)>.55&&c()<.85)continue;const Q=L(T*.11+r*9,j*.11,3,301),X=L(T*.13+40,j*.13-r*7,3,302);if(q>-.06&&q<.32&&Q>.12){c()<.36+Q&&u.totora.push({x:T,z:j,y:H,body:r});continue}if(q>-.04&&q<.24&&X>.18){c()<.3+X&&u.junco.push({x:T,z:j,y:H,body:r});continue}}});for(let o=0;o<(_.pts.length>1?2600:0);o++){const r=_.pts[Math.floor(c()*_.pts.length)],n=r.x+(c()-.5)*3.2,i=r.z+(c()-.5)*3.2,z=f.project(n,i);if(z.k<.9||z.d<-.45||z.d>.15||s(n,i)||C.some(B=>I(B.lobes,n,i)<.8))continue;const G=v(n,i),b=z.wl-G;if(b<-.1||b>.2)continue;const M=L(n*.2,i*.2,2,303);M<.05||(M>.35?u.totora:u.junco).push({x:n,z:i,y:G,body:z.s<l.SPLIT_S?2:3})}{const o=[];C.forEach((r,n)=>{for(let i=0;i<400&&o.filter(z=>z.body===n).length<(n===0?3:2);i++){const z=r.lobes[Math.floor(c()*r.lobes.length)],G=c()*Math.PI*2,b=z.x+Math.cos(G)*(z.r-.2),M=z.z+Math.sin(G)*(z.r-.2),B=I(r.lobes,b,M);if(B<-.45||B>.05||s(b,M))continue;const k=v(b,M);k<r.level+.06||o.some(T=>Math.hypot(T.x-b,T.z-M)<9)||d&&n===0&&(b-r.cx)*(d.x-r.cx)+(M-r.cz)*(d.z-r.cz)>0||o.push({x:b,z:M,y:k,body:n})}}),u.cortadera.push(...o)}for(const o of["totora","junco"]){const r=[];for(const n of u[o])r.some(i=>Math.abs(i.x-n.x)<.22&&Math.abs(i.z-n.z)<.22)||r.push(n);u[o]=r}const g=[{k:"totora",geos:[K(11),K(12),K(13)],amp:.55,s:[.8,1.15]},{k:"junco",geos:[J(21),J(22)],amp:.35,s:[.8,1.2]},{k:"cortadera",geos:[ot(31)],amp:.4,s:[.9,1.15]}],S=[],m=new W.Matrix4,y=new W.Quaternion,A=new W.Vector3,E=new W.Vector3,R=new W.Vector3(0,1,0),D=new W.Color;let P=0;for(const o of g){const{mat:r,depth:n}=at(x,o.amp,o.k);o.geos.forEach((i,z)=>{for(let G=0;G<4;G++){const b=u[o.k].filter((B,k)=>B.body===G&&k%o.geos.length===z);if(!b.length)continue;const M=new W.InstancedMesh(i,r,b.length);b.forEach((B,k)=>{const T=o.s[0]+c()*(o.s[1]-o.s[0]);y.setFromAxisAngle(R,c()*Math.PI*2),m.compose(A.set(B.x,B.y-.03,B.z),y,E.set(T,T*(.9+c()*.2),T)),M.setMatrixAt(k,m),D.setRGB(.85+c()*.3,.85+c()*.3,.8+c()*.25),M.setColorAt(k,D)}),M.instanceMatrix.needsUpdate=!0,M.instanceColor&&(M.instanceColor.needsUpdate=!0),M.computeBoundingSphere(),M.castShadow=!0,M.receiveShadow=!0,M.customDepthMaterial=n,M.name="golfReeds_"+o.k+G,w.add(M),S.push(M),P+=b.length}})}return{meshes:S,counts:{totora:u.totora.length,junco:u.junco.length,cortadera:u.cortadera.length,meshes:S.length},update(o,r,n,i){if(i&&i.uInteract){const z=i.uInteract.value,G=x.uInteract.value;for(let b=0;b<8;b++)G[b].copy(z[b])}}}}export{ut as buildShorePlants,ot as cortaderaGeo,J as juncoGeo,at as plantMaterial,K as totoraGeo};
