import*as c from"three";import{makePlan as ve,ATLAS_N as K,GRAIN_N as mt,GRAIN_F as ie,lobeDist as bt,lobeGrad as we,invadedAt as ge,lipHeightAt as zt}from"./bunkerplan.js";import{SHARED as ce,WIND_GLSL as ye}from"../gfx.js";import{runIdle as le}from"../fruitbowl.js";import{makeRng as Me,clamp as be}from"../../util/math.js";import{createSandTracks as ze}from"./sandtracks.js";const W=.012,N=typeof location<"u"&&(/[?&]bunker=([abx])/.exec(location.search)||[])[1]||"a",L=.25,Ae=48,Ce=.4,At=[[0,5136428,.85],[.12,4608042,.9],[.25,4733994,.95],[.37,9864808,.96],[.5,13483418,.96],[.6,11839118,.86],[.68,7364425,.8],[.77,5916212,.75],[.88,8413252,.72],[1,10124882,.72]];function Be({scene:Ct,renderer:st,batch:it,course:I}){if(typeof location<"u"&&/[?&]bunkers=0/.test(location.search))return{};const{heightAt:j,REGION:Pt}=I,D=ve(),pt=D.S,H=Pt.minX,O=Pt.minZ,q=(e,t)=>j(H+e*L,O+t*L),P=(e,t)=>{const o=(e-H)/L,n=(t-O)/L,r=Math.floor(o),i=Math.floor(n),u=o-r,a=n-i,l=q(r,i),h=q(r+1,i),p=q(r,i+1),x=q(r+1,i+1);return u+a<=1?l+(h-l)*u+(p-l)*a:x+(p-x)*(1-u)+(h-x)*(1-a)},Et=(e,t,o=[0,1,0])=>{const r=j(e+.15,t)-j(e-.15,t),i=j(e,t+.15)-j(e,t-.15),u=Math.hypot(r,2*.15,i);return o[0]=-r/u,o[1]=2*.15/u,o[2]=-i/u,o},ht=new Uint8Array(K*K*4);for(let e=0;e<K*K;e++)ht[e*4]=128,ht[e*4+1]=128,ht[e*4+2]=167,ht[e*4+3]=128;const Ft=(e,t,o)=>{const n=new c.DataTexture(e,t,t,c.RGBAFormat,c.UnsignedByteType);return n.wrapS=n.wrapT=t===mt?c.RepeatWrapping:c.ClampToEdgeWrapping,n.generateMipmaps=!0,n.minFilter=c.LinearMipmapLinearFilter,n.magFilter=c.LinearFilter,n.anisotropy=Math.min(o,st.capabilities.getMaxAnisotropy()),n.needsUpdate=!0,n},St=Ft(ht,K,8),xt=new Uint8Array(mt*mt*4);for(let e=0;e<mt*mt;e++)xt[e*4]=128,xt[e*4+1]=128,xt[e*4+2]=128,xt[e*4+3]=128;const Gt=Ft(xt,mt,4),ue=(()=>{const t=new Uint8Array(1024),o=new c.Color,n=new c.Color;for(let i=0;i<256;i++){const u=i/255;let a=0;for(;a<At.length-2&&At[a+1][0]<u;)a++;const[l,h,p]=At[a],[x,g,M]=At[a+1],b=be((u-l)/(x-l),0,1);o.setHex(h,c.NoColorSpace),n.setHex(g,c.NoColorSpace),o.lerp(n,b),t[i*4]=o.r*255,t[i*4+1]=o.g*255,t[i*4+2]=o.b*255,t[i*4+3]=(p+(M-p)*b)*255}const r=new c.DataTexture(t,256,1,c.RGBAFormat,c.UnsignedByteType);return r.colorSpace=c.SRGBColorSpace,r.minFilter=r.magFilter=c.LinearFilter,r.needsUpdate=!0,r})(),V=new c.MeshStandardMaterial({map:St,roughness:.95,metalness:0,envMapIntensity:.55});V.polygonOffset=!0,V.polygonOffsetFactor=N==="x"?-1:0,V.polygonOffsetUnits=N==="x"?-2:-3,V.onBeforeCompile=e=>{e.uniforms.uGrain={value:Gt},e.uniforms.uRamp={value:ue},e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute float aKind;
attribute float aEdge;
varying float vKind;
varying float vEdge;
varying vec3 vWPos;
varying vec3 vWNrm;`).replace("#include <fog_vertex>",`#include <fog_vertex>
vKind = aKind;
vEdge = aEdge;
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
vWNrm = normalize(mat3(modelMatrix) * objectNormal);`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform sampler2D uGrain;
uniform sampler2D uRamp;
varying float vKind;
varying float vEdge;
varying vec3 vWPos;
varying vec3 vWNrm;
vec3 gSandN = vec3(0.0, 1.0, 0.0);
float gRough = 0.95;
bool gUseN = true;`).replace("#include <map_fragment>",`
  vec4 at = texture2D( map, vMapUv );
  vec2 wq = vWPos.xz;
  vec4 g1 = texture2D( uGrain, wq * ${ie.toFixed(3)} );
  vec4 g2 = texture2D( uGrain, wq.yx * ${(ie*.29).toFixed(4)} + vec2( 0.37, 0.71 ) );
  float detK = 1.0 - smoothstep( 3.0, 24.0, distance( cameraPosition, vWPos ) );
  vec4 rp = texture2D( uRamp, vec2( at.a * ( 255.0 / 256.0 ) + 0.5 / 256.0, 0.5 ) );
  float sandK = 1.0 - smoothstep( 0.07, 0.2, abs( at.a - 0.52 ) );     // arena y limo: granos de color
  vec3 alb = rp.rgb * at.b * 1.25;
  float gr = g1.b * 0.7 + g2.b * 0.3;
  alb *= mix( 1.0, 0.68 + 0.64 * gr, mix( 0.3, 1.0, sandK ) * mix( 0.45, 1.0, detK ) );
  alb = mix( alb, alb * vec3( 0.7, 0.6, 0.5 ), smoothstep( 0.36, 0.18, g1.a ) * sandK * 0.85 * detK );   // granos/piedritas oscuros
  alb = mix( alb, alb * vec3( 1.1, 1.08, 1.03 ), smoothstep( 0.68, 0.9, g1.a ) * sandK * 0.6 );         // cuarzo
  gRough = rp.a;
  vec3 tn = vec3( at.rg * 2.0 - 1.0, 0.0 );
  vec2 gn = ( g1.rg * 2.0 - 1.0 ) * 0.5 + ( g2.gr * 2.0 - 1.0 ) * 0.22;
  tn.xy += gn * detK * mix( 0.35, 1.0, sandK );
  tn.z = sqrt( max( 0.08, 1.0 - dot( tn.xy, tn.xy ) ) );
  if ( vKind > 0.999 && vKind < 1.999 ) {
    // cara del labio: tierra con raíces; abajo, arena que salpicó
    float t = fract( vKind );
    float rt = texture2D( uGrain, vec2( wq.x * 0.6 + wq.y * 0.6, vWPos.y * 2.2 ) ).b;
    vec3 soil = vec3( 0.075, 0.056, 0.038 ) * ( 0.7 + 0.6 * g2.b );
    soil = mix( soil, vec3( 0.26, 0.22, 0.16 ), smoothstep( 0.72, 0.92, rt ) * 0.6 );
    soil = mix( soil, rp.rgb * 0.75, smoothstep( 0.4, 0.0, t ) * 0.75 );
    alb = soil * mix( 1.0, 0.75, smoothstep( 0.5, 1.0, t ) );
    gRough = 0.97; gUseN = false;
  }${N==="x"?"":`
  else if ( vKind < 0.5 ) {
    // (2026-10-10) se lee POZO: la arena junto al borde, a la sombra del pasto que cuelga y más húmeda (oscura); ${N==="b"?"el fondo, apagado; las caras (en pendiente), más claras":"el resto igual"}
    float rimK = 1.0 - smoothstep( 0.0, 0.45, -vEdge );
    alb *= 1.0 - ${N==="b"?"0.4":"0.3"} * rimK * rimK;${N==="b"?`
    float flatK = smoothstep( 0.93, 0.995, normalize( vWNrm ).y );
    alb *= mix( 1.06, 0.86, flatK * smoothstep( 0.6, 1.6, -vEdge ) );`:""}
  }`}
  diffuseColor.rgb *= alb;
  vec3 Nw = normalize( vWNrm );
  vec3 Tw = normalize( vec3( 1.0, 0.0, 0.0 ) - Nw * Nw.x );
  vec3 Bw = cross( Tw, Nw );
  gSandN = normalize( Tw * tn.x + Bw * tn.y + Nw * tn.z );
`).replace("#include <roughnessmap_fragment>","float roughnessFactor = gRough;").replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
material.specularF90 = 0.3;
material.specularColor *= 0.55;`+(N==="x"?"":`
material.specularColor *= smoothstep( 0.03, 0.4, clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ) ); // (2026-10-10) a ras no brilla (era el "canto claro")`)).replace("#include <normal_fragment_maps>","if ( gUseN ) normal = normalize( ( viewMatrix * vec4( gSandN, 0.0 ) ).xyz );")},V.customProgramCacheKey=()=>"golfSand1"+N;const k=[],Kt=[],Wt=[],Ht=[],Ot=[],wt=[],_t=[],kt=[];let gt=wt;const $=[0,1,0],Rt=[0,0];let Lt=0;const J=(e,t,o,n,r,i,u,a)=>(k.push(e,t,o),Kt.push(n,r,i),Wt.push((u.ax+(e-u.x0)/pt)/K,(u.ay+(o-u.z0)/pt)/K),Ht.push(a),Ot.push(Lt),k.length/3-1),X=(e,t,o,n,r,i)=>{const u=gt,a=k[e*3],l=k[e*3+1],h=k[e*3+2],p=k[t*3]-a,x=k[t*3+1]-l,g=k[t*3+2]-h,M=k[o*3]-a,b=k[o*3+1]-l,_=k[o*3+2]-h,C=x*_-g*b,s=g*M-p*_,f=p*b-x*M;C*n+s*r+f*i>=0?u.push(e,t,o):u.push(e,o,t)},qt=new Map,Vt=[];for(const e of D.bunkers){const t=e.tile,o=Math.floor((t.x0-H)/L),n=Math.ceil((t.x0+t.w*pt-H)/L),r=Math.floor((t.z0-O)/L),i=Math.ceil((t.z0+t.h*pt-O)/L),u=n-o+1,a=new Float32Array(u*(i-r+1)),l=new Int32Array(u*(i-r+1)).fill(-1);for(let s=r;s<=i;s++)for(let f=o;f<=n;f++)a[(s-r)*u+(f-o)]=bt(e,H+f*L,O+s*L);const h=(s,f)=>{const m=(f-r)*u+(s-o);if(l[m]<0){const d=H+s*L,v=O+f*L;Et(d,v,$),Lt=Math.min(0,a[m]),l[m]=J(d,q(s,f)+W,v,$[0],$[1],$[2],t,0),Lt=0}return l[m]},p=(s,f,m,d)=>s<m||s===m&&f<d?`${s},${f},${m},${d}`:`${m},${d},${s},${f}`,x=new Map,g=(s,f,m,d)=>{const v=p(s,f,m,d);let y=x.get(v);if(y)return y;const z=a[(f-r)*u+(s-o)],w=a[(d-r)*u+(m-o)],B=z/(z-w),A=H+(s+(m-s)*B)*L,R=O+(f+(d-f)*B)*L,U=q(s,f)+(q(m,d)-q(s,f))*B;return Et(A,R,$),y={v:J(A,U+W,R,$[0],$[1],$[2],t,0),x:A,y:U,z:R},x.set(v,y),y},M=[],b=(s,f,m)=>{const v=[s,f,m].map(([A,R])=>a[(R-r)*u+(A-o)]).map(A=>A<=0),y=v.filter(Boolean).length;if(y===0)return;const z=[s,f,m];if(y===3){X(h(...s),h(...f),h(...m),0,1,0);return}const w=[],B=[];for(let A=0;A<3;A++){const R=z[A],U=z[(A+1)%3],et=v[A],ot=v[(A+1)%3];if(et&&w.push(h(...R)),et!==ot){const F=g(R[0],R[1],U[0],U[1]);w.push(F.v),B.push(F)}}for(let A=1;A<w.length-1;A++)X(w[0],w[A],w[A+1],0,1,0);B.length===2&&M.push(B)};for(let s=r;s<i;s++)for(let f=o;f<n;f++){const m=[f,s],d=[f+1,s],v=[f,s+1],y=[f+1,s+1];b(m,d,v),b(d,y,v)}const _=s=>{const f=s.v;let m=qt.get(f);if(m)return m;we(e,s.x,s.z,Rt);const d=Rt[0],v=Rt[1],y=N==="x"?zt(e,s.x,s.z):Math.min(.035,zt(e,s.x,s.z)),z=.022+.45*y,w=s.y,B=s.x-d*z,A=s.z-v*z,R=w+y,U=s.x+d*.13,et=s.z+v*.13,ot=P(U,et)+y*.72,F=s.x+d*.42,ut=s.z+v*.42,vt=P(F,ut)-.01,at=-d*.9,ft=.25,dt=-v*.9,G=Math.hypot(at,ft,dt);return m={ox:d,oz:v,f0:J(s.x-d*.004,w+W*.4,s.z-v*.004,at/G,ft/G,dt/G,t,1),f1:J(B,R,A,at/G,ft/G,dt/G,t,1.98),t1:J(B,R,A,d*.15,.99,v*.15,t,2),tm:J(U,ot,et,d*.3,.95,v*.3,t,2.5),t2:J(F,vt,ut,d*.2,.98,v*.2,t,2.98),x:s.x,y:w,z:s.z,lh:y,ov:z},qt.set(f,m),m},C=[];for(const[s,f]of M){const m=_(s),d=_(f),v=-(m.ox+d.ox)*.5,y=-(m.oz+d.oz)*.5;gt=_t,X(m.f0,d.f0,d.f1,v,.2,y),X(m.f0,d.f1,m.f1,v,.2,y),gt=kt,X(m.t1,d.t1,d.tm,0,1,0),X(m.t1,d.tm,m.tm,0,1,0),X(m.tm,d.tm,d.t2,0,1,0),X(m.tm,d.t2,m.t2,0,1,0),gt=wt,C.push([m,d])}Vt.push({b:e,rimPts:C})}const E=new c.BufferGeometry;E.setAttribute("position",new c.Float32BufferAttribute(k,3)),E.setAttribute("normal",new c.Float32BufferAttribute(Kt,3)),E.setAttribute("uv",new c.Float32BufferAttribute(Wt,2)),E.setAttribute("aKind",new c.Float32BufferAttribute(Ht,1)),E.setAttribute("aEdge",new c.Float32BufferAttribute(Ot,1));const Bt={sand:wt.length,face:_t.length,lomo:kt.length},$t=wt.concat(_t,kt);E.setIndex(k.length/3>65535?new c.Uint32BufferAttribute($t,1):new c.Uint16BufferAttribute($t,1)),N!=="x"&&E.setDrawRange(0,Bt.sand+Bt.face),E.computeBoundingSphere();const tt=new c.Mesh(E,V);tt.name="golfSand",tt.receiveShadow=!0,tt.castShadow=!1,tt.matrixAutoUpdate=!1,tt.renderOrder=5,Ct.add(tt);const Y=e=>new c.Color(e),Xt={uCBase:{value:Y(2968090)},uCMid:{value:Y(5207080)},uCTip:{value:Y(8822855)},uCDry:{value:Y(10393698)},uCDead:{value:Y(9206354)},uCSeed:{value:Y(9402968)},uCRosA:{value:Y(3428382)},uCRosB:{value:Y(5929530)}},ct={uCutMap:{value:new c.DataTexture(new Uint8Array([255,255,255,255]),1,1)},uRegion:{value:new c.Vector4(0,0,1,1)},uCutOn:{value:0},uFar:{value:Ae}};ct.uCutMap.value.needsUpdate=!0;const Yt=new c.ShaderMaterial({uniforms:Object.assign(c.UniformsUtils.merge([c.UniformsLib.lights,c.UniformsLib.fog]),ct,Xt,{uTime:ce.uTime,uWind:ce.uWind}),lights:!0,fog:!0,side:c.DoubleSide,vertexShader:`
#include <common>
#include <packing>
#include <fog_pars_vertex>
#include <lights_pars_begin>
${ye}
attribute vec4 aRoot;
attribute float aLod;
attribute vec3 color;
uniform sampler2D uCutMap;
uniform vec4 uRegion;
uniform float uCutOn;
uniform float uFar;
uniform vec3 uCBase, uCMid, uCTip, uCDry, uCDead, uCSeed, uCRosA, uCRosB;
varying vec3 vColor;
vec3 tuftPal( float p ) {
  if ( p < 0.2 ) return mix( uCBase, uCMid, p * 5.0 );
  if ( p < 0.4 ) return mix( uCMid, uCTip, ( p - 0.2 ) * 5.0 );
  if ( p < 0.6 ) return mix( uCTip, uCDry, ( p - 0.4 ) * 5.0 );
  if ( p < 0.8 ) return mix( uCDry, uCDead, ( p - 0.6 ) * 5.0 );
  if ( p < 1.25 ) return mix( uCDead, uCSeed, clamp( ( p - 0.8 ) * 5.0, 0.0, 1.0 ) );
  return mix( uCRosA, uCRosB, clamp( ( p - 1.5 ) * 2.0, 0.0, 1.0 ) );
}
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
  uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
  struct DirectionalLightShadow { float shadowBias; float shadowNormalBias; float shadowRadius; vec2 shadowMapSize; };
  uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
  float shadowAt( vec3 wp ) {
    vec4 sc = directionalShadowMatrix[ 0 ] * vec4( wp, 1.0 );
    sc.xyz /= sc.w;
    if ( sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0 ) return 1.0;
    float z = sc.z + directionalLightShadows[ 0 ].shadowBias - 0.0008;
    vec2 size = directionalLightShadows[ 0 ].shadowMapSize, p = sc.xy * size - 0.5, i = floor( p ), f = p - i, ts = 1.0 / size, uv0 = ( i + 0.5 ) * ts;
    float a = step( z, unpackRGBAToDepth( textureLod( directionalShadowMap[ 0 ], uv0, 0.0 ) ) );
    float b = step( z, unpackRGBAToDepth( textureLod( directionalShadowMap[ 0 ], uv0 + vec2( ts.x, 0.0 ), 0.0 ) ) );
    float c = step( z, unpackRGBAToDepth( textureLod( directionalShadowMap[ 0 ], uv0 + vec2( 0.0, ts.y ), 0.0 ) ) );
    float d = step( z, unpackRGBAToDepth( textureLod( directionalShadowMap[ 0 ], uv0 + ts, 0.0 ) ) );
    return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
  }
#else
  float shadowAt( vec3 wp ) { return 1.0; }
#endif
void main() {
  vec3 transformed = position;
  float dc = distance( aRoot.xyz, cameraPosition );
  float k = 1.0 - smoothstep( uFar * 0.7, uFar, dc );
  if ( aLod > 1.0 - 0.75 * smoothstep( 7.0, uFar * 0.7, dc ) ) k = 0.0;   // de lejos, menos hojas (las que quedan alcanzan)
  if ( k <= 0.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); vColor = vec3( 0.0 );
  #ifdef USE_FOG
    vFogDepth = 0.0; vFogWDir = vec3( 0.0, 1.0, 0.0 );
  #endif
    return; }
  if ( uCutOn > 0.5 ) {
    float r = textureLod( uCutMap, ( aRoot.xz - uRegion.xy ) * uRegion.w, 0.0 ).r;
    if ( r < 0.995 ) k *= clamp( r * ${Ce.toFixed(2)} / max( aRoot.w, 0.01 ), 0.06, 1.0 );
  }
  transformed = aRoot.xyz + ( transformed - aRoot.xyz ) * k;
  transformed += windOffset( transformed, aSway * 0.07 * k );
  vec4 mvPosition = viewMatrix * vec4( transformed, 1.0 );
  gl_Position = projectionMatrix * mvPosition;
  // luz
  vec3 N = normalize( normal );
  vec3 alb = mix( tuftPal( color.g ), tuftPal( color.b ), pow( color.r, 0.8 ) ) * ( 0.62 + 0.5 * color.r );
  vec3 L = vec3( 0.0, 1.0, 0.0 ), Lc = vec3( 0.0 );
  #if NUM_DIR_LIGHTS > 0
    L = normalize( ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz ); Lc = directionalLights[ 0 ].color;
  #endif
  float sh = shadowAt( transformed + N * 0.02 );
  vec3 irr = ambientLightColor;
  #if NUM_HEMI_LIGHTS > 0
    vec3 hd = normalize( ( vec4( hemisphereLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz );
    irr += mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, 0.5 * dot( N, hd ) + 0.5 );
  #endif
  float diff = max( ( dot( N, L ) + 0.35 ) / 1.35, 0.0 );
  vec3 V = normalize( transformed - cameraPosition );
  float back = pow( max( dot( V, L ), 0.0 ), 4.0 );
  vColor = alb * RECIPROCAL_PI * ( Lc * diff * sh * ( 1.0 + 1.1 * back * color.r ) + irr * ( 0.7 + 0.3 * color.r ) );
  #include <fog_vertex>
}`,fragmentShader:`
#include <common>
#include <fog_pars_fragment>
varying vec3 vColor;
void main() {
  gl_FragColor = vec4( vColor, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`}),fe=()=>({pos:[],nrm:[],col:[],root:[],sway:[],lod:[],idx:[]});function Z(e,t,o,n,r,i,u,a,l,h,p,x,g,M,b,_,C=4,s=0){const f=e.pos.length/3,m=-i,d=r,v=Math.sin(f*12.9898+.731)*43758.5453%1,y=v<0?v+1:v;for(let z=0;z<=C;z++){const w=z/C,B=u*a*w*w,A=u*(w-l*w*w*w)*(1+.25*l),R=t+r*B,U=o+A,et=n+i*B,ot=h*(1-.88*w)*.5,F=s*w,ut=m*Math.cos(F),vt=d*Math.cos(F),at=Math.sin(F),ft=r*2*a*w,dt=(1-3*l*w*w)*(1+.25*l),G=i*2*a*w;let nt=at*G-vt*dt,Q=vt*ft-ut*G,rt=ut*dt-at*ft;const Ut=Math.hypot(nt,Q,rt)||1;nt/=Ut,Q/=Ut,rt/=Ut,Q<0&&(nt=-nt,Q=-Q,rt=-rt),nt=nt*.45,Q=Q*.45+.55,rt=rt*.45;for(const It of[-1,1])e.pos.push(R+ut*ot*It,U+at*ot*It,et+vt*ot*It),e.nrm.push(nt,Q,rt),e.col.push(w,p,x),e.root.push(g,M,b,_),e.sway.push(Math.pow(w,1.6)*u*2.2),e.lod.push(y)}for(let z=0;z<C;z++){const w=f+z*2;e.idx.push(w,w+1,w+2,w+1,w+3,w+2)}}const Zt=(e,t=.3)=>{const o=e();return o<t?.4+.2*e():o<t+.08?.8:.24+.16*e()};function Qt(e,t,o,n,r,i,u,a){const l=7+Math.floor(t()*5),h=(.32+.26*t())*a;for(let p=0;p<l;p++){const x=t()<.15,g=Math.atan2(u,i)+(t()-.5)*(x?3:1.3),M=Math.cos(g),b=Math.sin(g),_=h*(.55+.45*t()),C=x?.1+.25*t():.75+.6*t(),s=x?.1+.25*t():1.1+.4*t();Z(e,o+(t()-.5)*.06,n-.012,r+(t()-.5)*.06,M,b,_,C,s,.008+.006*t(),0,Zt(t),o,n,r,h,x?3:4,(t()-.5)*1.4)}}function Dt(e,t,o,n,r,i,u){const a=4+Math.floor(t()*4);for(let l=0;l<a;l++){const h=t()*Math.PI*2,p=.04+.06*t();Z(e,o+(t()-.5)*.04,n-.005,r+(t()-.5)*.04,Math.cos(h),Math.sin(h),p,.9+.8*t(),.55,.006,.05,.22+.15*t(),o,n,r,.06,3)}if(t()<.7){const l=.15+.3*t(),h=Math.atan2(u,i)+(t()-.5)*1,p=Math.cos(h),x=Math.sin(h),g=Math.max(2,Math.round(l/.07));Z(e,o,n-.002,r,p,x,.012,l/.012*.95,0,.004,.8,.2,o,n,r,.02,3);for(let M=1;M<=g;M++){const b=o+p*l*M/g,_=r+x*l*M/g,C=n+.003;for(const s of[-1,1]){const f=h+s*(.8+t()*.5);Z(e,b,C,_,Math.cos(f),Math.sin(f),.03+.02*t(),.9,.5,.005,.15,.3,b,C,_,.04,2)}}}}function de(e,t,o,n,r,i){const u=6+Math.floor(t()*4),a=t()*6.28;for(let l=0;l<u;l++){const h=a+l/u*Math.PI*2+(t()-.5)*.4,p=(.07+.07*t())*i;Z(e,o,n-.004,r,Math.cos(h),Math.sin(h),p,1.4+t()*.8,.8,(.028+.016*t())*i,1.5,t()<.25?.75:1.85+.15*t(),o,n,r,.05,4,(t()-.5)*.6)}}function me(e,t,o,n,r,i){const u=7+Math.floor(t()*5),a=(.22+.2*t())*i;for(let h=0;h<u;h++){const p=t()*6.28;Z(e,o+(t()-.5)*.04,n-.01,r+(t()-.5)*.04,Math.cos(p),Math.sin(p),a*(.5+.5*t()),.25+.3*t(),.3+.3*t(),.008,0,Zt(t,.45),o,n,r,a)}const l=2+Math.floor(t()*4);for(let h=0;h<l;h++){const p=t()*6.28,x=a*(1.2+.5*t()),g=.08+.15*t();Z(e,o,n-.01,r,Math.cos(p),Math.sin(p),x,g,.05,.004,.75,.95,o,n,r,x,4);const M=o+Math.cos(p)*g*x,b=r+Math.sin(p)*g*x,_=n+x*.96;for(const C of[0,Math.PI/2])Z(e,M,_-.005,b,Math.cos(p+C),Math.sin(p+C),.06+.03*t(),g*1.5,.15,.016,1,.9,o,n,r,x,2)}}const jt=[];let Jt=0;for(const{b:e,rimPts:t}of Vt){const o=fe(),n=Me(777+e.seed*31);let r=0;for(const[a,l]of t){const h=Math.hypot(l.x-a.x,l.z-a.z);for(r+=h;r>.085;){if(r-=.085+n()*.04,n()<.1)continue;const p=n(),x=a.x+(l.x-a.x)*p,g=a.z+(l.z-a.z)*p,M=a.ox+(l.ox-a.ox)*p,b=a.oz+(l.oz-a.oz)*p,_=a.lh+(l.lh-a.lh)*p,C=n()*.07,s=x+M*C,f=g+b*C,m=N==="x"?a.y+(l.y-a.y)*p+_*(C<.06?.95:.8):Math.max(P(s,f),a.y+(l.y-a.y)*p+_*.9)-.004;if(Qt(o,n,s,m,f,-M+(n()-.5)*.3,-b+(n()-.5)*.3,.85+.5*n()),n()<.2){const v=.15+n()*.15,y=x+M*v,z=g+b*v;Qt(o,n,y,P(y,z)+_*.5,z,-M,-b,1.2+.4*n())}const d=ge(e,x,g);if(d>.35&&n()<d){const v=.04+n()*.55*d,y=x-M*v,z=g-b*v;bt(e,y,z)<-.02&&Dt(o,n,y,P(y,z)+W,z,-M,-b)}}}for(const a of e.weeds){const l=P(a.x,a.z)+W;a.type===0?de(o,n,a.x,l,a.z,a.s):a.type===1?me(o,n,a.x,l,a.z,a.s):(Dt(o,n,a.x,l,a.z,Math.cos(a.yaw),Math.sin(a.yaw)),Dt(o,n,a.x+.06,l,a.z-.04,-Math.cos(a.yaw),-Math.sin(a.yaw)))}if(!o.pos.length)continue;const i=new c.BufferGeometry;i.setAttribute("position",new c.Float32BufferAttribute(o.pos,3)),i.setAttribute("normal",new c.Float32BufferAttribute(o.nrm,3)),i.setAttribute("color",new c.Float32BufferAttribute(o.col,3)),i.setAttribute("aRoot",new c.Float32BufferAttribute(o.root,4)),i.setAttribute("aSway",new c.Float32BufferAttribute(o.sway,1)),i.setAttribute("aLod",new c.Float32BufferAttribute(o.lod,1)),i.setIndex(o.pos.length/3>65535?new c.Uint32BufferAttribute(o.idx,1):new c.Uint16BufferAttribute(o.idx,1)),i.computeBoundingSphere(),i.boundingSphere.radius+=.5;const u=new c.Mesh(i,Yt);u.name="golfBunkerGrass_"+e.id,u.receiveShadow=!0,u.castShadow=!1,u.matrixAutoUpdate=!1,Ct.add(u),jt.push(u),Jt+=o.pos.length/3}const pe=new c.Matrix4,Tt=new c.Quaternion,te=new c.Vector3,ee=new c.Vector3(1,1,1),oe=(e,t,o,n,r,i,u,a=new c.Vector3(0,1,0))=>{Tt.setFromUnitVectors(a,u.clone().normalize()),it.add(t,e,pe.compose(te.set(n,r,i),Tt,ee),o)},S=typeof location<"u"&&/[?&]rake=0/.test(location.search)?D.RAKE:null;if(S){const e=D.bunkers.find(g=>g.id===S.bunker),t=P(S.x,S.z)+W,o=zt(e,S.ex,S.ez),n=P(S.ex,S.ez)+o+.016,r=new c.Vector3(S.ex-S.x,n-(t+.03),S.ez-S.z).normalize(),i=1.5,u=S.x+r.x*i/2,a=t+.03+r.y*i/2,l=S.z+r.z*i/2;oe(new c.CylinderGeometry(.0135,.0135,i,10,1),"metal",9341828,u,a,l,r),oe(new c.CylinderGeometry(.017,.016,.16,10,1),"plastic",1841946,S.x+r.x*(i-.08),t+.03+r.y*(i-.08),S.z+r.z*(i-.08),r);const h=new c.Vector3(-r.z,0,r.x).normalize(),p=Math.atan2(-h.z,h.x),x=new c.Matrix4().compose(te.set(S.x,t+.008,S.z),Tt.setFromEuler(new c.Euler(.25,p,.04,"YXZ")),ee);it.add("plastic",new c.BoxGeometry(.56,.032,.036),x,10257460),it.add("plastic",new c.BoxGeometry(.54,.006,.06).translate(0,.012,-.03),x,9337398);for(let g=0;g<14;g++)it.add("plastic",new c.BoxGeometry(.008,.05,.01).translate(-.25+g*.5/13,-.03,.006),x,9074226);it.add("plastic",new c.CylinderGeometry(.02,.022,.06,8).rotateX(Math.PI/2).translate(0,.02,.03),x,9073704)}for(const e of D.bunkers)for(const t of e.balls){const o=P(t.x,t.z)+W,n=t.kind==="egg"?-.003:t.kind==="half"?-.008:.012;it.add("plastic",new c.SphereGeometry(.0214,16,12),new c.Matrix4().makeTranslation(t.x,o+n,t.z),t.kind==="half"?14209728:15131350)}const lt={grainAt:0,atlasAt:0,workerMs:0,verts:{sand:k.length/3,grass:Jt},S:pt};function*ae(e,t,o=128){const n=st.properties.get(e),r=n&&n.__webglTexture,i=e.image.width,u=e.image.height;if(!r||n.__version!==e.version){e.image.data=t,e.needsUpdate=!0;return}const a=st.getContext();for(let l=0;l<u;l+=o){const h=Math.min(o,u-l);st.state.bindTexture(a.TEXTURE_2D,r),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.pixelStorei(a.UNPACK_ALIGNMENT,4),a.pixelStorei(a.UNPACK_ROW_LENGTH,0),a.pixelStorei(a.UNPACK_SKIP_PIXELS,0),a.pixelStorei(a.UNPACK_SKIP_ROWS,0),a.texSubImage2D(a.TEXTURE_2D,0,0,l,i,h,a.RGBA,a.UNSIGNED_BYTE,t,l*i*4),yield"frame"}st.state.bindTexture(a.TEXTURE_2D,r),a.generateMipmap(a.TEXTURE_2D),e.image.data=t}const Nt=[];let ne=null;try{const e=new Worker(new URL("./bunkerpaint-worker.js",import.meta.url),{type:"module"});e.onmessage=t=>{const{type:o,data:n,ms:r}=t.data;lt.workerMs=Math.round(r),o==="grain"?Nt.push(le((function*(){yield*ae(Gt,n,256),lt.grainAt=performance.now()})(),300)):o==="atlas"&&(Nt.push(le((function*(){yield*ae(St,n),lt.atlasAt=performance.now()})(),300)),e.terminate())},e.onerror=t=>console.warn("[bunkers] worker",t.message),e.postMessage({}),ne=e}catch(e){console.warn("[bunkers] sin worker",e)}let re=!1,yt=null;const he=[["uCBase","uCLongBase"],["uCMid","uCLongMid"],["uCTip","uCLongTip"],["uCDry","uCDry"],["uCDead","uCDead"],["uCSeed","uCSeed"]],Mt=ze({scene:Ct,renderer:st,atlasTex:St,plan:D,info:lt,course:I,N:K,dist:(e,t,o)=>bt(D.bunkers[e],t,o)}),T=D.RAKE,se=T&&D.bunkers.find(e=>e.id===T.bunker),xe=T?{sand:Mt.api,plan:D,N:K,mat:V,off:W,gx0:H,gz0:O,heightAt:j,deckAt:I.deckAt?(e,t)=>I.deckAt(e,t):null,firm:(e,t)=>(I.deckAt?I.deckAt(e,t)!=null:!1)||I.zoneAt(e,t)!=="water",dist:I.bunkerDist,at:I.bunkerAt,near:(e,t,o)=>bt(D.bunkers[e],t,o),home:{bunker:T.bunker,x:T.x,z:T.z,ex:T.ex,ez:T.ez,ey:j(T.ex,T.ez)+W+(se?zt(se,T.ex,T.ez):.05)+.03}}:null;return typeof window<"u"&&(window.__golfBunkers={variant:N,ranges:Bt,info:lt,plan:D,sand:tt,tuftMeshes:jt,sandMat:V,tuftMat:Yt,cutU:ct,paintNow:()=>Nt.forEach(e=>e.now()),worker:ne,tracks:Mt.api,site:xe}),{stats:lt,onEvent:e=>Mt.onEvent(e),update(e){if(Mt.update(e||0),!re){const t=typeof window<"u"&&window.GAME,o=t&&t.cutmap,n=t&&t.scene&&t.scene.getObjectByName("grassLOD0");o&&o.uniforms&&n&&n.material.uniforms&&(ct.uCutMap.value=o.uniforms.uCutMap.value,ct.uRegion.value=o.uniforms.uRegion.value,ct.uCutOn.value=1,yt=n.material.uniforms,re=!0)}if(yt)for(const[t,o]of he)yt[o]&&Xt[t].value.copy(yt[o].value)}}}export{Be as buildBunkers};
