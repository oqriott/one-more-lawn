import*as D from"three";import{createRakeLayer as ce}from"./sandrake.js";import{MOWER as J}from"../../config.js";const le=4,fe=90,Ft=70,Kt=170,ue=9.8;function de({scene:Vt,renderer:lt,atlasTex:yt,plan:ft,info:ut,course:B,N:Q,dist:Ot,global:Wt="__golfSand",rakedA:_t=!1}){const U=ft.S,jt=ft.bunkers,V={stamps:0,flushes:0,ms:0,particles:0},C=jt.map(t=>({T:t.tile,D:null,orig:null,dirty:null,touched:!1})),ht=()=>yt.image.data;function mt(t){const o=C[t];if(o.D)return!0;if(!ut.atlasAt)return!1;const{w:a,h:e,ax:n,ay:r}=o.T,i=ht();o.D=new Float32Array(a*e),o.orig=new Uint8Array(a*e*4);for(let c=0;c<e;c++)o.orig.set(i.subarray(((r+c)*Q+n)*4,((r+c)*Q+n+a)*4),c*a*4);return!0}let Z=!1,dt=0,q=null;const I={n:0,frames:0,ms:0,maxFrames:0,maxMs:0,flushMs:0,flushMax:0,reset(){this.n=this.frames=this.ms=this.maxFrames=this.maxMs=this.flushMs=this.flushMax=0}};V.lat=I;const pt=(t,o,a,e,n)=>{Z=!0,q||(q={f:dt,t:performance.now()});const r=t.dirty;r?(r[0]=Math.min(r[0],o),r[1]=Math.min(r[1],a),r[2]=Math.max(r[2],e),r[3]=Math.max(r[3],n)):t.dirty=[o,a,e,n],t.touched=!0},F=(t,o,a)=>{const e=Math.min(1,Math.max(0,(a-t)/(o-t)));return e*e*(3-2*e)},bt=[],O=ce({plan:ft,S:U,B:C,ensure:mt,mark:pt,st:V,dist:Ot,onDone:(t,o)=>{for(const a of bt)a(t,o)}}),W=[];function at(t,o,a,e,n,r,i,c,d){if(!mt(t)){W.length<800&&W.push(()=>at(t,o,a,e,n,r,i,c,d));return}const s=C[t],f=s.T,m=s.D,p=s.orig,u=r/2,l=.065,v=u+l,b=e-o,M=n-a,A=b*b+M*M,T=Math.sqrt(A)||1e-6,h=b/T,w=M/T;let x=Math.floor((Math.min(o,e)-v-f.x0)/U),g=Math.ceil((Math.max(o,e)+v-f.x0)/U),_=Math.floor((Math.min(a,n)-v-f.z0)/U),k=Math.ceil((Math.max(a,n)+v-f.z0)/U);if(x=Math.max(1,x),_=Math.max(1,_),g=Math.min(f.w-2,g),k=Math.min(f.h-2,k),!(g<x||k<_)){for(let R=_;R<=k;R++){const L=f.z0+(R+.5)*U;for(let S=x;S<=g;S++){const y=R*f.w+S,E=p[y*4+3];if(E<Ft||E>Kt)continue;const K=f.x0+(S+.5)*U-o,N=L-a;let z=(K*b+N*M)/(A||1);z=z<0?0:z>1?1:z;const G=K-b*z,j=N-M*z,nt=Math.hypot(G,j);if(nt>v)continue;const Y=nt/u;if(Y<1){const H=c+z*T,$=-G*w+j*h,It=(H+Math.abs($)*.6)/.085%1,se=F(.1,.25,It)*(1-F(.5,.65,It))*(1-F(.82,.98,Y)),Gt=-i*(1-F(.5,1,Y))*(.7+.7*d*se);Gt<m[y]&&(m[y]=Gt),O.flatten(s,y,1-F(.7,1,Y))}else{const H=(nt-u)/l,$=i*.38*Math.sin(Math.PI*H)*(1-.3*H);m[y]>-.004&&$>m[y]&&(m[y]=$)}}}pt(s,x-1,_-1,g+1,k+1),V.stamps++}}function vt(t,o,a,e,n,r){if(!mt(t)){W.length<800&&W.push(()=>vt(t,o,a,e,n,r));return}const i=C[t],c=i.T,d=i.D,s=i.orig,f=-Math.sin(e),m=-Math.cos(e),p=Math.cos(e),u=-Math.sin(e),l=.22,v=r?.02:.015;let b=Math.max(1,Math.floor((o-l-c.x0)/U)),M=Math.min(c.w-2,Math.ceil((o+l-c.x0)/U)),A=Math.max(1,Math.floor((a-l-c.z0)/U)),T=Math.min(c.h-2,Math.ceil((a+l-c.z0)/U));if(M<b||T<A)return;const h=(w,x,g,_,k,R)=>Math.hypot((w-g)/k,(x-_)/R)-1;for(let w=A;w<=T;w++){const x=c.z0+(w+.5)*U;for(let g=b;g<=M;g++){const _=w*c.w+g,k=s[_*4+3];if(k<Ft||k>Kt)continue;const R=c.x0+(g+.5)*U,L=R-o,S=x-a,y=L*f+S*m,E=(L*p+S*u)*n,P=h(y,E,.06,.008,.085,.052),K=h(y,E,-.085,0,.055,.042),N=Math.min(P,K,.5*(P+K)+.12)*.05;if(N<0){const z=F(-.05,.12,y),G=Math.abs((y+.3)/.022%1-.5)<.18?1:0,j=-v*(.75+.45*z)*F(0,-.012,N)*(1-.12*G);j<d[_]&&(d[_]=j),O.flatten(i,_,.35+.6*F(0,-.01,N))}else if(N<.03){const z=N/.03,G=v*(.45+.5*F(0,.12,y))*Math.sin(Math.PI*z)*(1-.4*z);d[_]>-.003&&G>d[_]&&(d[_]=G)}}}pt(i,b-1,A-1,M+1,T+1),V.stamps++}const X=new Uint8Array(512*512*4);function Bt(t){const o=t.T,a=t.D,e=t.orig,n=ht(),[r,i,c,d]=t.dirty,s=1/(2*U),f=t.RK,m=t.RM,p=t.CN,u=t.CB,l=o.w,v=O.V.gain*.6,b=O.V.cav/(U*U),M=f?A=>a[A]+f[A]:A=>a[A];for(let A=Math.max(1,i);A<=Math.min(o.h-2,d);A++)for(let T=Math.max(1,r);T<=Math.min(o.w-2,c);T++){const h=A*l+T,w=a[h],x=((o.ay+A)*Q+o.ax+T)*4,g=h*4,_=m?m[h]:0;if(!_&&w===0&&a[h-1]===0&&a[h+1]===0&&a[h-l]===0&&a[h+l]===0){n[x]=e[g],n[x+1]=e[g+1],n[x+2]=e[g+2],_t&&(n[x+3]=e[g+3]);continue}let k=e[g]/127.5-1,R=e[g+1]/127.5-1,L=e[g+2];_&&(k=p[h*2]/127,R=p[h*2+1]/127,L=u[h]);let S,y,E;if(f){const K=M(h),N=M(h-1),z=M(h+1),G=M(h-l),j=M(h+l),nt=(z-N)*s,Y=(j-G)*s,H=_?v:.6;S=k-nt*H,y=R-Y*H;const $=_?(N+z+G+j-4*K)*b:0;E=(w<0?1+Math.max(-.24,w*9):1+Math.min(.08,w*10))*(1-Math.max(-.12,Math.min(.16,$)))}else{const K=(a[h+1]-a[h-1])*s,N=(a[h+l]-a[h-l])*s;S=k-K*.6,y=R-N*.6,E=w<0?1+Math.max(-.24,w*9):1+Math.min(.08,w*10)}const P=Math.hypot(S,y);P>.92&&(S*=.92/P,y*=.92/P),n[x]=Math.round((S+1)*127.5),n[x+1]=Math.round((y+1)*127.5),n[x+2]=Math.min(255,Math.round(L*E)),_t&&(n[x+3]=_?200:e[g+3])}}function Pt(t){const o=lt.properties.get(yt),a=o&&o.__webglTexture;if(!a)return;const e=lt.getContext(),n=t.T,r=ht();let[i,c,d,s]=t.dirty;i=Math.max(0,i)+n.ax,c=Math.max(0,c)+n.ay,d=Math.min(n.w-1,d)+n.ax,s=Math.min(n.h-1,s)+n.ay,lt.state.bindTexture(e.TEXTURE_2D,a),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_ALIGNMENT,1),e.pixelStorei(e.UNPACK_ROW_LENGTH,Q),e.pixelStorei(e.UNPACK_SKIP_PIXELS,i),e.pixelStorei(e.UNPACK_SKIP_ROWS,c),e.texSubImage2D(e.TEXTURE_2D,0,i,c,d-i+1,s-c+1,e.RGBA,e.UNSIGNED_BYTE,r),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0);for(let f=1;f<=le;f++){const m=1<<f,p=i>>f,u=c>>f,l=d>>f,v=s>>f,b=l-p+1,M=v-u+1;if(b*M*4>X.length)break;const A=m*m;for(let T=0;T<M;T++)for(let h=0;h<b;h++){let w=0,x=0,g=0,_=0;const k=(p+h)*m,R=(u+T)*m;for(let S=0;S<m;S++){let y=((R+S)*Q+k)*4;for(let E=0;E<m;E++,y+=4)w+=r[y],x+=r[y+1],g+=r[y+2],_+=r[y+3]}const L=(T*b+h)*4;X[L]=w/A,X[L+1]=x/A,X[L+2]=g/A,X[L+3]=_/A}e.texSubImage2D(e.TEXTURE_2D,f,p,u,b,M,e.RGBA,e.UNSIGNED_BYTE,X.subarray(0,b*M*4))}e.pixelStorei(e.UNPACK_ALIGNMENT,4)}let At=0;function ot(t){const o=performance.now();if(!t&&o-At<fe)return;let a=!1;for(const e of C)if(e.dirty){const n=performance.now();Bt(e),Pt(e),e.dirty=null,a=!0,V.ms=Math.round((performance.now()-n)*100)/100}if(a&&(At=o,V.flushes++,q)){const e=dt-q.f,n=performance.now()-q.t,r=performance.now()-o;I.n++,I.frames+=e,I.ms+=n,I.maxFrames=Math.max(I.maxFrames,e),I.maxMs=Math.max(I.maxMs,n),I.flushMs+=r,I.flushMax=Math.max(I.flushMax,r)}q=null}function Tt(){ct++,st=null,Z=!1,O.clear();for(const t of C)t.D&&t.touched&&(t.D.fill(0),t.dirty=[0,0,t.T.w-1,t.T.h-1],t.touched=!1);ot(!0)}const Ht=640,qt=40,tt={value:0},Xt={value:new D.Vector2(.25,.12)},Yt=D.UniformsUtils.merge([D.UniformsLib.lights,D.UniformsLib.fog]),Ut=`
vec3 litColor( vec3 alb, vec3 N ) {
  vec3 irr = ambientLightColor, L = vec3( 0.0, 1.0, 0.0 ), Lc = vec3( 0.0 );
  #if NUM_DIR_LIGHTS > 0
    L = normalize( ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz ); Lc = directionalLights[ 0 ].color;
  #endif
  #if NUM_HEMI_LIGHTS > 0
    vec3 hd = normalize( ( vec4( hemisphereLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz );
    irr += mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, 0.5 * dot( N, hd ) + 0.5 );
  #endif
  return alb * RECIPROCAL_PI * ( Lc * ( 0.45 + 0.55 * max( dot( N, L ), 0.0 ) ) + irr );
}`;function St(t,o,a,e,n){const r=new D.InstancedBufferGeometry;r.setAttribute("position",new D.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)),r.setIndex([0,1,2,1,3,2]);const i=f=>{const m=new D.InstancedBufferAttribute(new Float32Array(t*4),4);return m.setUsage(D.DynamicDrawUsage),r.setAttribute(f,m),m},c={p:i("aP0"),v:i("aV"),m:i("aMisc")};for(let f=0;f<t;f++)c.p.array[f*4+3]=-1e6,c.v.array[f*4+3]=.01;r.instanceCount=t,r.boundingSphere=new D.Sphere(new D.Vector3,1e5);const d=new D.ShaderMaterial({uniforms:Object.assign({},Yt,{uTime:tt,uWindV:Xt}),vertexShader:o,fragmentShader:a,lights:!0,fog:!0,transparent:e,depthWrite:!e}),s=new D.Mesh(r,d);return s.frustumCulled=!1,s.visible=!1,s.name=n,s.renderOrder=e?21:0,Vt.add(s),{mesh:s,A:c,n:t,head:0,up0:-1,upN:0,until:0}}const kt=St(Ht,`
#include <common>
#include <fog_pars_vertex>
#include <lights_pars_begin>
attribute vec4 aP0; attribute vec4 aV; attribute vec4 aMisc;
uniform float uTime;
varying vec3 vCol; varying vec2 vUv; varying float vA;
${Ut}
void main() {
  float t = uTime - aP0.w;
  if ( t < 0.0 || t > aV.w ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); vCol = vec3( 0.0 ); vUv = vec2( 0.0 ); vA = 0.0;
  #ifdef USE_FOG
    vFogDepth = 0.0;
  #endif
    return; }
  vec3 p = aP0.xyz + aV.xyz * t;
  p.y -= 0.5 * ${ue.toFixed(1)} * t * t;
  p.y = max( p.y, aMisc.y + 0.004 );
  vec4 mv = viewMatrix * vec4( p, 1.0 );
  float s = aMisc.x * ( 1.0 - smoothstep( aV.w * 0.75, aV.w, t ) );
  mv.xy += position.xy * s;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy; vA = 1.0;
  vCol = litColor( vec3( 0.62, 0.54, 0.4 ) * aMisc.z, vec3( 0.0, 1.0, 0.0 ) );
  vec4 mvPosition = mv;
  #include <fog_vertex>
}`,`
#include <common>
#include <fog_pars_fragment>
varying vec3 vCol; varying vec2 vUv; varying float vA;
void main() {
  if ( vA < 0.5 || dot( vUv, vUv ) > 1.0 ) discard;
  gl_FragColor = vec4( vCol, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,!1,"golfSandGrains"),zt=St(qt,`
#include <common>
#include <fog_pars_vertex>
#include <lights_pars_begin>
attribute vec4 aP0; attribute vec4 aV; attribute vec4 aMisc;
uniform float uTime; uniform vec2 uWindV;
varying vec3 vCol; varying vec2 vUv; varying float vA;
${Ut}
void main() {
  float t = uTime - aP0.w, k = t / aV.w;
  if ( t < 0.0 || k > 1.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); vCol = vec3( 0.0 ); vUv = vec2( 0.0 ); vA = 0.0;
  #ifdef USE_FOG
    vFogDepth = 0.0;
  #endif
    return; }
  float e = 1.0 - exp( -2.2 * t );
  vec3 p = aP0.xyz + aV.xyz * e / 2.2 + vec3( uWindV.x, 0.0, uWindV.y ) * t;
  vec4 mv = viewMatrix * vec4( p, 1.0 );
  float r = mix( aMisc.x, aMisc.y, sqrt( k ) );
  float a = aMisc.w * 6.28 + t * 0.4;
  mat2 R = mat2( cos( a ), sin( a ), -sin( a ), cos( a ) );
  mv.xy += R * position.xy * r;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vA = aMisc.z * smoothstep( 0.0, 0.12, k ) * ( 1.0 - smoothstep( 0.35, 1.0, k ) );
  vCol = litColor( vec3( 0.6, 0.52, 0.4 ), vec3( 0.0, 1.0, 0.0 ) );
  vec4 mvPosition = mv;
  #include <fog_vertex>
}`,`
#include <common>
#include <fog_pars_fragment>
varying vec3 vCol; varying vec2 vUv; varying float vA;
void main() {
  float d = dot( vUv, vUv );
  if ( d > 1.0 || vA <= 0.0 ) discard;
  float n = 0.75 + 0.25 * sin( vUv.x * 7.0 + vUv.y * 5.0 );
  gl_FragColor = vec4( vCol, vA * ( 1.0 - d ) * ( 1.0 - d ) * n );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,!0,"golfSandDust"),$t=(t,o)=>{t.up0<0&&(t.up0=o,t.upN=0),t.upN=Math.min(t.n,t.upN+1)};function Rt(t,o,a,e,n,r,i,c,d,s,f,m){const p=t.head;t.head=(t.head+1)%t.n;const u=p*4,l=t.A;l.p.array[u]=o,l.p.array[u+1]=a,l.p.array[u+2]=e,l.p.array[u+3]=tt.value,l.v.array[u]=n,l.v.array[u+1]=r,l.v.array[u+2]=i,l.v.array[u+3]=c,l.m.array[u]=d,l.m.array[u+1]=s,l.m.array[u+2]=f,l.m.array[u+3]=m,$t(t,p),t.until=Math.max(t.until,tt.value+c+.1),t.mesh.visible=!0,V.particles++}function Jt(t){if(!(t.up0<0)){for(const o of[t.A.p,t.A.v,t.A.m])o.clearUpdateRanges(),t.up0+t.upN<=t.n?o.addUpdateRange(t.up0*4,t.upN*4):(o.addUpdateRange(t.up0*4,(t.n-t.up0)*4),o.addUpdateRange(0,(t.up0+t.upN-t.n)*4)),o.needsUpdate=!0;t.up0=-1,t.upN=0}}const Mt=B.heightAt;function rt(t,o,a,e,n,r,i,c,d,s){for(let f=0;f<r;f++){const m=(Math.random()-.5)*d,p=Math.cos(m),u=Math.sin(m),l=(e*p-n*u)*i*(.5+Math.random()),v=(n*p+e*u)*i*(.5+Math.random()),b=t+(Math.random()-.5)*.08,M=a+(Math.random()-.5)*.08;Rt(kt,b,o,M,l,c*(.4+Math.random()),v,.6+Math.random()*.5,.004+Math.random()*.006,Mt(b+l*.25,M+v*.25)+.01,.8+.4*Math.random(),0)}s>0&&Math.random()<s&&Rt(zt,t,o+.05,a,e*i*.4,.25+.2*Math.random(),n*i*.4,1.1+Math.random()*.8,.1,.38+.25*Math.random(),.12+.08*Math.random(),Math.random())}const gt=[{lx:-J.rearTrack/2,lz:0,w:.2,d:.026,rear:!0},{lx:J.rearTrack/2,lz:0,w:.2,d:.026,rear:!0},{lx:-J.frontTrack/2,lz:-J.wheelbase,w:.13,d:.017,rear:!1},{lx:J.frontTrack/2,lz:-J.wheelbase,w:.13,d:.017,rear:!1}],Qt=gt.map(()=>({x:0,z:0,ok:!1,s:0})),Zt=gt.map(()=>({g:0,d:0}));let xt=0;const it=new D.Vector3,et=new D.Vector3,Dt=new Map;function te(t,o,a,e){let n=Dt.get(t);n||(n={x:o,z:a,ok:!1,s:0},Dt.set(t,n));const r=B.bunkerDist(o,a);if(r<0&&n.ok){const i=Math.hypot(o-n.x,a-n.z);if(i>.004&&i<.6){const c=B.bunkerAt(o,a);c>=0&&at(c,n.x,n.z,o,a,e*1.3,.012,n.s,.35),n.s+=i}else if(i<=.004)return}n.x=o,n.z=a,n.ok=!0,r>=.3&&(n.s=0)}function ee(t){const o=window.GAME;if(!o||!o.physics)return;tt.value+=t;const a=o.physics.state;if(o.game&&o.game.state==="play"&&t>0){const n=Math.sin(a.yaw),r=Math.cos(a.yaw),i=-n,c=-r,d=Math.abs(a.speed),s=a.sandSpin||0;for(let m=0;m<4;m++){const p=gt[m],u=a.x+p.lx*r+p.lz*n,l=a.z-p.lx*n+p.lz*r,v=Qt[m],b=B.bunkerDist(u,l);if(b<0&&v.ok){const M=Math.hypot(u-v.x,l-v.z);if(M>.004&&M<.6){const w=B.bunkerAt(u,l),x=p.rear?1+.5*s:1;w>=0&&at(w,v.x,v.z,u,l,p.w,p.d*x,v.s,p.rear?1-.8*s:1),v.s+=M}const A=p.rear?14*d+160*s:5*d,T=Zt[m];T.g+=A*t;let h=Math.floor(T.g);if(T.g-=h,h=Math.min(h,12),h>0){const w=u-i*(p.rear?.27:.18),x=l-c*(p.rear?.27:.18),g=Math.sign(a.speed||1);rt(w,Mt(w,x)+.03,x,-i*g,-c*g,h,.5+1.6*s+.25*d,.8+1.4*s,1.1,p.rear?.05+.3*s:.02)}}v.x=u,v.z=l,v.ok=!0,b>=.3&&(v.s=0)}if(o.wagons&&o.wagons.wheelSpots&&o.wagons.wheelSpots(te),a.cutHeight<=.036&&a.bladesOn&&a.bladeSpin>.5&&o.mower&&o.mower.parts.chuteOutlet){const m=a.x-.6*n,p=a.z-.6*r;if(B.bunkerDist(m,p)<-.1){xt+=t*(a.cutHeight<.03?90:35)*a.bladeSpin;let u=Math.floor(xt);if(xt-=u,u=Math.min(u,10),u>0){o.mower.parts.chuteOutlet.getWorldPosition(it),et.set(1,0,0).transformDirection(o.mower.parts.chuteOutlet.matrixWorld);const l=Math.hypot(et.x,et.z)||1;rt(it.x,it.y,it.z,et.x/l,et.z/l,u,3.2,1.4,.7,.35)}}}}for(const n of[kt,zt])Jt(n),n.mesh.visible&&tt.value>n.until&&(n.mesh.visible=!1);if(W.length&&ut.atlasAt){const n=W.splice(0);for(const r of n)r()}ot(!1),re(),dt++}function ne(t){if(t.type==="foot:step"&&t.surface==="sand"){const o=B.bunkerAt(t.x,t.z),a=window.GAME,e=t.yaw!=null?t.yaw:a&&a.walker?a.walker.state.yaw:0;o>=0&&vt(o,t.x,t.z,e,t.sd||1,!!t.run);const n=-Math.sin(e),r=-Math.cos(e);rt(t.x-n*.12,Mt(t.x,t.z)+.02,t.z-r*.12,-n,-r,t.run?7:3,t.run?.9:.5,t.run?1.1:.6,1.6,t.run?.35:.08)}else t.type==="game:restart"&&(W.length=0,Tt())}let st=null,wt=!1,Nt=0,ct=0;const Ct=async(t,o)=>{if(typeof CompressionStream>"u")return o==="c"?t:null;const a=new Blob([t]).stream().pipeThrough(o==="c"?new CompressionStream("gzip"):new DecompressionStream("gzip"));return new Uint8Array(await new Response(a).arrayBuffer())};async function Lt(){wt=!0,Z=!1,Nt=performance.now();try{const t=[];for(let o=0;o<C.length;o++){const a=C[o];if(!a.D||!a.touched)continue;const e=a.T.w*a.T.h,n=new Uint8Array(e*3),r=a.D,i=a.RK,c=a.RM,d=a.FR;for(let s=0;s<e;s++)n[s*3]=Math.max(-127,Math.min(127,Math.round(r[s]*4e3)))&255,i&&(n[s*3+1]=Math.max(-127,Math.min(127,Math.round(i[s]*1e4)))&255,n[s*3+2]=(c[s]?1:0)|(d[s]?2:0)),(s&262143)===262143&&await new Promise(f=>setTimeout(f,0));t.push({i:o,w:a.T.w,h:a.T.h,z:await Ct(n,"c")})}st=t.length?{v:1,S:U,b:t}:null}catch(t){console.warn("[arena] guardado",t)}wt=!1}function ae(){return st}async function oe(t){const o=++ct;if(!t||t.v!==1||!Array.isArray(t.b)||Math.abs((t.S||0)-U)>1e-6)return!1;const a=[];for(const n of t.b){const r=C[n.i];if(!r||n.w!==r.T.w||n.h!==r.T.h||!n.z)continue;const i=await Ct(n.z,"d");!i||i.length!==n.w*n.h*3||a.push({i:n.i,u:i})}if(o!==ct)return!1;const e=()=>{if(o===ct){for(const{i:n,u:r}of a){if(!O.ensureRake(n))return;const i=C[n],c=i.T.w*i.T.h;let d=0;for(let s=0;s<c;s++){i.D[s]=(r[s*3]<<24>>24)/4e3,i.RK[s]=(r[s*3+1]<<24>>24)/1e4;const f=r[s*3+2];i.RM[s]=f&1?255:0,i.FR[s]=f&2?1:0,i.FR[s]&&i.IN[s]&&d++}i.fresh=d,i.done=i.inside>0&&d>=i.inside*O.DONE_AT,i.dirty=[0,0,i.T.w-1,i.T.h-1],i.touched=!0}st=t,Z=!1,ot(!0)}};return ut.atlasAt?e():W.push(e),!0}function re(){Z&&!wt&&performance.now()-Nt>5e3&&Lt()}function ie(t,o,a){const e=C[t];if(!e||!e.D)return 0;const n=e.T,r=Math.floor((o-n.x0)/U),i=Math.floor((a-n.z0)/U);if(r<0||i<0||r>=n.w||i>=n.h)return 0;const c=i*n.w+r;return e.D[c]+(e.RK?e.RK[c]:0)}const Et={st:V,clear:Tt,stampTire:at,stampFoot:vt,flush:ot,B:C,rake:O,puff:rt,onRakeDone:t=>bt.push(t),saveState:ae,loadState:oe,pack:Lt,defAt:ie};return typeof window<"u"&&(window[Wt]=Et),{update:ee,onEvent:ne,api:Et}}export{de as createSandTracks};
