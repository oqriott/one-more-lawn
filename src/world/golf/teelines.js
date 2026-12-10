import*as u from"three";import{getGrassShared as Q}from"../../grass/common.js";import{GRASS as $}from"../../config.js";import{makeRng as ee,noise2 as U}from"../../util/math.js";const i=.1,te=.55,oe=.5,ae=2100,ne=[0,.35,.7,1],I=(B,W)=>{const _=.5+.5*U(B*.9,W*3.7,41),m=.5+.5*U(B*3.1,W*5.3+7,43),M=_*.65+m*.35;return Math.min(1,Math.max(0,(M-.3)/.24))};function ue({scene:B,TEES:W,groundY:_}){const m=[],M=[],P=[],s=ee(10091);let z=0;const F=(e,t,g)=>{const o=m.length/3,n=s();for(const l of ne){const r=l<1?[-1,1]:[0];for(const d of r)m.push(e,_(e,t),t),M.push(l,d,n,g)}for(let l=0;l<2;l++){const r=o+l*2;P.push(r,r+1,r+3,r,r+3,r+2)}P.push(o+4,o+5,o+6)},V=e=>{const t=m.length/3;for(const[g,o,n,l,r]of e)m.push(g,_(g,o),o),M.push(-1,l,r,n);P.push(t,t+1,t+2,t,t+2,t+3)};for(const e of W){const t={x:e.dirX,z:e.dirZ},g={x:-e.dirZ,z:e.dirX},o=e.hl-te,n=e.hw-oe,l=(d,w)=>({x:e.x+t.x*d+g.x*w,z:e.z+t.z*d+g.z*w}),r=[[[-o,-n],[o,-n]],[[o,-n],[o,n]],[[o,n],[-o,n]],[[-o,n],[-o,-n]]];for(const[[d,w],[X,Y]]of r){const k=X-d,R=Y-w,h=Math.hypot(k,R),A=k/h,Z=R/h,x=z*17.3,J=Math.round(ae*(h+i)*i*1.9);for(let b=0;b<J;b++){const f=-i/2+s()*(h+i),v=s()<.9?(s()+s()+s()-1.5)/1.5*(i*.62):(s()-.5)*.26,T=Math.abs(v)/(i/2),S=I(f+x,z),H=T<.75?1:T<1.25?1-(T-.75)/.5*.8:.07;if(s()>H*(.1+.9*S))continue;const L=Math.min(1,(.45+.55*S)*(T<1?1:.7)*(.75+.25*s())),N=l(d+A*f-Z*v,w+Z*f+A*v);F(N.x,N.z,L)}const D=Math.max(2,Math.ceil((h+i)/.25));for(let b=0;b<D;b++){const f=-i/2+(h+i)*b/D,v=-i/2+(h+i)*(b+1)/D,T=I(f+x,z),S=I(v+x,z),H=i*.75,L=(O,K)=>l(d+A*O-Z*K,w+Z*O+A*K),N=L(f,-H),q=L(f,H),E=L(v,H),G=L(v,-H);V([[N.x,N.z,T,-1,f+x],[q.x,q.z,T,1,f+x],[E.x,E.z,S,1,v+x],[G.x,G.z,S,-1,v+x]])}z++}}const y=new u.BufferGeometry;y.setAttribute("position",new u.Float32BufferAttribute(m,3)),y.setAttribute("aB",new u.Float32BufferAttribute(M,4)),y.setIndex(P),y.computeBoundingSphere(),y.boundingSphere.radius+=.6;const C=new u.DataTexture(new Uint8Array([255,255,255,255]),1,1);C.needsUpdate=!0;const a={uCutMap:{value:C},uHeightMap:{value:C},uZoneMap:{value:C},uNoise:{value:C},uRegion:{value:new u.Vector4(0,0,1,1)},uTime:{value:0},uWind:{value:new u.Vector4(1,0,0,1)},uLongH:{value:$.longHeight},uZoneOn:{value:0},uInteract:{value:Array.from({length:8},()=>new u.Vector4(0,0,0,0))}},j=new u.MeshStandardMaterial({color:16777215,roughness:.86,metalness:0,envMapIntensity:.35,side:u.DoubleSide});j.onBeforeCompile=e=>{Object.assign(e.uniforms,a),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
uniform sampler2D uCutMap; uniform sampler2D uHeightMap; uniform sampler2D uZoneMap; uniform sampler2D uNoise;
uniform vec4 uRegion; uniform float uTime; uniform vec4 uWind; uniform float uLongH; uniform float uZoneOn; uniform vec4 uInteract[8];
attribute vec4 aB; varying vec4 vTL; varying vec2 vSt;
float tlHash( float n ) { return fract( sin( n * 91.345 + 3.17 ) * 43758.5453 ); }
float tlGust( vec2 p ) {
  vec2 q = p - uWind.xy * ( uTime * uWind.w );
  float a = textureLod( uNoise, q * 0.021, 0.0 ).b, b = textureLod( uNoise, q * 0.058 + vec2( 0.37, 0.71 ), 0.0 ).g;
  return clamp( ( a - 0.38 ) * 2.1 + ( b - 0.5 ) * 0.55, 0.0, 1.0 );
}`).replace("#include <beginnormal_vertex>",`
  vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );
  vec3 tlPos = position;
  {
    vec2 root = position.xz;
    vec2 uv = ( root - uRegion.xy ) * uRegion.w;
    vec4 cm = textureLod( uCutMap, uv, 0.0 );
    bool isCut = cm.r < 0.995;
    if ( aB.x < 0.0 ) {
      // mancha en el suelo (apenas arriba del suelo dibujado: la tapan las hojas)
      tlPos.y += 0.006;
      vTL = vec4( -1.0, aB.w, isCut ? 1.0 : 0.0, 0.0 ); vSt = aB.yz;
    } else {
      float t = aB.x, side = aB.y, sd = aB.z;
      float r1 = tlHash( sd * 13.1 ), r2 = tlHash( sd * 7.7 + 1.3 ), r3 = tlHash( sd * 3.3 + 2.9 ), r4 = tlHash( sd * 5.9 + 0.7 );
      float gLen = uZoneOn > 0.5 ? textureLod( uZoneMap, uv, 0.0 ).r * 1.6 : 0.46;
      float H = uLongH * gLen * ( 0.62 + 0.36 * r1 );                      // como el pasto de la zona (fairway/tee: parejo)
      if ( isCut ) H = min( H, cm.r * 0.4 * ( 0.72 + 0.42 * r1 ) );         // cortada con el resto
      float Wd = ( 0.0045 + 0.0045 * r2 ) * ( isCut ? 1.15 : 1.0 );
      float phi = r3 * 6.2831853;
      vec2 leanDir = vec2( cos( phi ), sin( phi ) );
      float lean = isCut ? 0.25 + 0.45 * r4 : 0.14 + 0.6 * r4 * r4;
      vec2 T = leanDir * sin( lean ) * H;
      float g = tlGust( root );
      float fl = sin( uTime * ( 2.3 + 2.2 * r1 ) + r2 * 6.28 + dot( root, uWind.xy ) * 0.9 );
      vec2 wperp = vec2( -uWind.y, uWind.x );
      T += ( uWind.xy * ( 0.10 + 0.75 * g ) + wperp * fl * 0.07 + uWind.xy * fl * 0.05 * ( 0.4 + g ) ) * uWind.z * H * ( isCut ? 0.25 : 1.0 );
      vec2 push = vec2( 0.0 ); float flatK = 0.0;
      for ( int i = 0; i < 8; i++ ) {
        vec4 it = uInteract[ i ];
        if ( it.w <= 0.0 ) continue;
        vec2 dv = root - it.xy; float dl = length( dv ) + 1e-4;
        float k = it.w * ( 1.0 - smoothstep( it.z * 0.45, it.z * 1.6, dl ) );
        push += dv / dl * k; flatK = max( flatK, k );
      }
      T += push * H * 1.1;
      float lt = length( T ), maxT = H * 0.97;
      if ( lt > maxT ) { T *= maxT / lt; lt = maxT; }
      float tipY = sqrt( max( H * H - lt * lt, 0.0 ) ) * ( 1.0 - 0.55 * flatK );
      vec3 P1 = vec3( T.x * 0.2, tipY * 0.6, T.y * 0.2 ), P2 = vec3( T.x, tipY, T.y );
      float it_ = 1.0 - t;
      vec3 pc = 2.0 * it_ * t * P1 + t * t * P2;
      vec3 tang = normalize( 2.0 * it_ * P1 + 2.0 * t * ( P2 - P1 ) + vec3( 0.0, 1e-4, 0.0 ) );
      vec2 ld = lt > 1e-4 ? T / lt : leanDir;
      vec3 S = vec3( -ld.y, 0.0, ld.x );
      float dist = length( cameraPosition.xz - root );
      float w = Wd * ( isCut ? 1.0 - 0.25 * t : 1.0 - t * t ) * max( 1.0, pow( dist / 5.0, 0.85 ) );
      float gy = textureLod( uHeightMap, uv, 0.0 ).r - 0.012;
      tlPos = vec3( root.x, gy, root.y ) + pc + S * ( side * w * 0.5 );
      vec3 nb = normalize( cross( S, tang ) );
      if ( nb.y < 0.0 ) nb = -nb;
      objectNormal = normalize( mix( nb, vec3( 0.0, 1.0, 0.0 ), 0.6 ) );
      vTL = vec4( t, aB.w, isCut ? 1.0 : 0.0, sd ); vSt = vec2( side, 0.0 );
    }
  }`).replace("#include <begin_vertex>","vec3 transformed = tlPos;"),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec4 vTL; varying vec2 vSt;
float tlH2( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float tlN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( tlH2( i ), tlH2( i + vec2( 1.0, 0.0 ) ), f.x ), mix( tlH2( i + vec2( 0.0, 1.0 ) ), tlH2( i + 1.0 ), f.x ), f.y ); }`).replace("#include <color_fragment>",`#include <color_fragment>
  {
    vec3 paintC = vec3( 0.6, 0.6, 0.55 );        // látex blanco viejo (no blanco puro: si no, quema con el sol)
    vec3 dirtC = vec3( 0.36, 0.36, 0.25 );
    if ( vTL.x < 0.0 ) {
      // mancha en el suelo/colchón: NO una cinta lisa: salpicado de gotitas de 1–2 cm (la pintura agarró la tierra y los
      // tallitos, entre medio asoma lo verde), borde comido, se corta en los tramos gastados
      float u = vSt.x, s = vSt.y;
      float e = abs( u ) + 0.5 * ( tlN( vec2( s * 11.0, u * 3.0 ) ) - 0.5 ) + 0.3 * ( tlN( vec2( s * 37.0, 5.0 ) ) - 0.5 );
      float sp = tlN( vec2( s * 55.0, u * 9.0 ) ) * 0.6 + tlN( vec2( s * 140.0, u * 23.0 + 3.0 ) ) * 0.4;
      float core = 1.0 - smoothstep( 0.2, 0.85, e );
      float k = core * smoothstep( 0.15, 0.55, vTL.y );
      if ( sp + 0.35 * k < 0.78 || k < 0.05 ) discard;
      float dirt = tlN( vec2( s * 2.7, u * 1.3 + 4.0 ) );
      diffuseColor.rgb = mix( paintC * 0.8, dirtC, 0.3 + 0.45 * dirt + 0.25 * ( 1.0 - sp ) ) * mix( 1.0, 0.88, vTL.z );
    } else {
      // hoja pintada desde arriba: la punta y la cara de arriba blancas, la base sucia y verde (adonde no llegó el aerosol)
      float t = vTL.x, pr = vTL.y, sd = vTL.w;
      float cover = smoothstep( 0.08 + 0.25 * fract( sd * 17.0 ), 0.55, t ) * pr;
      cover *= 0.8 + 0.2 * tlN( vec2( t * 9.0, sd * 50.0 ) );
      if ( vTL.z > 0.5 ) cover = pr * ( 0.55 + 0.25 * t );                // cortada: queda lo de abajo, menos pintado
      vec3 leaf = mix( vec3( 0.07, 0.11, 0.035 ), vec3( 0.2, 0.27, 0.09 ), t );
      vec3 pc = mix( paintC, dirtC, 0.18 + 0.3 * fract( sd * 31.0 ) );
      diffuseColor.rgb = mix( leaf, pc, cover ) * mix( 0.55, 1.0, smoothstep( 0.0, 0.5, t ) );   // oscuro abajo (el pasto lo tapa)
    }
  }`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
  normal = normalize( vNormal ); nonPerturbedNormal = normal;   // sin dar vuelta la normal de la cara de atrás (hoja fina)`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = vTL.x < 0.0 ? 0.95 : 0.8;`)},j.customProgramCacheKey=()=>"golfTeeLines2";const p=new u.Mesh(y,j);p.name="golfTeeLines",p.receiveShadow=!0,p.matrixAutoUpdate=!1,p.visible=!1,B.add(p);let c=null;return{mesh:p,update(){if(c){a.uTime.value=c.uTime.value,a.uLongH.value=c.uLongH.value;return}const e=typeof window<"u"&&window.GAME,t=e&&e.cutmap;t&&t.uniforms&&t.uniforms.uCutMap&&t.uniforms.uHeightMap&&(c=Q(t,e.layout),a.uCutMap.value=t.uniforms.uCutMap.value,a.uHeightMap.value=t.uniforms.uHeightMap.value,a.uRegion.value=t.uniforms.uRegion.value,t.uniforms.uZoneMap&&(a.uZoneMap.value=t.uniforms.uZoneMap.value,a.uZoneOn.value=1),a.uWind.value=c.uWind.value,a.uNoise.value=c.uNoise.value,a.uInteract.value=c.uInteract.value,a.uTime.value=c.uTime.value,a.uLongH.value=c.uLongH.value,p.visible=!0)}}}export{ue as buildTeeLines};
