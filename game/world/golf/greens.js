import*as r from"three";import"../gfx.js";import*as ye from"../layout.js";import{runIdle as we}from"../fruitbowl.js";import{uploadStrips as Be}from"../texstrip.js";import{makeRng as Z,clamp as Ne,noise2 as Re}from"../../util/math.js";import{CLOTH_GLSL as Te,createFlagWind as He}from"./flagcloth.js";import{buildTeeLines as De}from"./teelines.js";import{holeSignMaterial as Ve,addHoleBoard as Ee,paintHoleSigns as Ie}from"./mapsign.js";const se=.054,ce=.125,Oe=2.6,K=.78,Q=.56,Y=.0115;function at({scene:U,renderer:Se,batch:M,course:I}){if(typeof location<"u"&&/[?&]greens=0/.test(location.search))return{};const{GREENS:J,TEES:ee,FAIRWAYS:ze,BUNKERS:We,LAKES:$e,TREES:je,heightAt:N,REGION:de}=I,O=.25,fe=de.minX,pe=de.minZ,W=(e,t)=>N(fe+e*O,pe+t*O),z=(e,t)=>{const n=(e-fe)/O,o=(t-pe)/O,l=Math.floor(n),c=Math.floor(o),i=n-l,d=o-c,a=W(l,c),s=W(l+1,c),h=W(l,c+1),f=W(l+1,c+1);return i+d<=1?a+(s-a)*i+(h-a)*d:f+(h-f)*(1-i)+(s-f)*(1-d)},qe=(e,t)=>{const o=N(e+.15,t)-N(e-.15,t),l=N(e,t+.15)-N(e,t-.15);return new r.Vector3(-o,2*.15,-l).normalize()},A=Z(31337),m=(e,t)=>e+(t-e)*A(),C=[];for(const e of J)if(e.practice){const t=Math.cos(e.rot),n=Math.sin(e.rot);for(const[o,l,c]of[[-2.6,.6,1],[1.2,-1.6,1],[2.9,1.2,0]])C.push({g:e,x:e.x+o*t+l*n,z:e.z-o*n+l*t,hole:0,stick:!!c,practice:!0,lean:{x:m(-.03,.03),z:m(-.03,.03)},ball:!1,water:!1})}else{const t=e.hole===2?{x:.17,z:-.12}:e.hole===1?{x:-.03,z:.025}:{x:.02,z:.03};C.push({g:e,x:e.pin.x,z:e.pin.z,hole:e.hole,stick:!0,lean:t,ball:e.hole===1,water:e.hole===2})}for(const e of C)e.y=z(e.x,e.z);const $=new r.ShaderMaterial({uniforms:r.UniformsUtils.merge([r.UniformsLib.lights,r.UniformsLib.fog]),lights:!0,fog:!0,vertexShader:`
      #include <common>
      #include <fog_pars_vertex>
      #include <shadowmap_pars_vertex>
      attribute vec4 aCup;   // centro (x, y del borde, z), radio
      attribute vec4 aCupS;  // pendiente del borde (gx, gz), inclinación del asta (lx, lz)
      attribute vec4 aCupF;  // asta (0/1), pelota (0/1), agua (0/1), semilla
      varying vec3 vWp;
      varying vec4 vCup, vCupS, vCupF;
      void main() {
        vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
        vec3 transformedNormal = normalMatrix * normal;
        vWp = worldPosition.xyz; vCup = aCup; vCupS = aCupS; vCupF = aCupF;
        vec4 mvPosition = viewMatrix * worldPosition;
        gl_Position = projectionMatrix * mvPosition;
        #include <shadowmap_vertex>
        #include <fog_vertex>
      }`,fragmentShader:`
      #include <common>
      #include <packing>
      #include <fog_pars_fragment>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      varying vec3 vWp;
      varying vec4 vCup, vCupS, vCupF;
      float h21( vec2 p ) { p = fract( p * vec2( 123.34, 456.21 ) ); p += dot( p, p + 45.32 ); return fract( p.x * p.y ); }
      float vn( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
        return mix( mix( h21( i ), h21( i + vec2( 1, 0 ) ), f.x ), mix( h21( i + vec2( 0, 1 ) ), h21( i + vec2( 1, 1 ) ), f.x ), f.y ); }
      void main() {
        float R = vCup.w, D = ${ce.toFixed(3)};
        vec3 P = vWp - vCup.xyz;
        P.y -= vCupS.x * P.x + vCupS.y * P.z;             // relativo al plano del borde
        vec3 rd = normalize( vWp - cameraPosition );
        // pared: salida del rayo por el cilindro vertical de radio R
        float a = max( dot( rd.xz, rd.xz ), 1e-6 ), b = dot( P.xz, rd.xz ), c = dot( P.xz, P.xz ) - R * R;
        float t = ( - b + sqrt( max( b * b - a * c, 0.0 ) ) ) / a;
        vec3 H = P + rd * t;
        int kind = 0;                                       // 0 pared · 1 fondo · 2 asta · 3 pelota
        if ( H.y < - D && rd.y < -1e-4 ) { t = ( - D - P.y ) / rd.y; H = P + rd * t; kind = 1; }
        vec3 N = kind == 1 ? vec3( 0.0, 1.0, 0.0 ) : normalize( vec3( - H.x, 0.0, - H.z ) );
        // el asta: cilindro desde el centro del fondo, inclinado (lx, lz) por metro
        if ( vCupF.x > 0.5 ) {
          vec3 A = normalize( vec3( vCupS.z, 1.0, vCupS.w ) ), O = vec3( 0.0, - D, 0.0 );
          vec3 oc = P - O; vec3 dp = rd - A * dot( rd, A ), op = oc - A * dot( oc, A );
          float qa = dot( dp, dp ), qb = 2.0 * dot( dp, op ), qc = dot( op, op ) - 0.0085 * 0.0085;
          float disc = qb * qb - 4.0 * qa * qc;
          if ( disc > 0.0 ) {
            float ts = ( - qb - sqrt( disc ) ) / ( 2.0 * qa );
            vec3 S = P + rd * ts;
            if ( ts > 0.0 && ts < t && S.y < 0.0 && S.y > - D ) { t = ts; H = S; kind = 2; vec3 q = S - O; N = normalize( q - A * dot( q, A ) ); }
          }
        }
        // pelota olvidada en el fondo
        if ( vCupF.y > 0.5 ) {
          vec3 C = vec3( 0.022, - D + 0.0214, - 0.012 ), oc = P - C;
          float hb = dot( oc, rd ), hc = dot( oc, oc ) - 0.0214 * 0.0214, hd = hb * hb - hc;
          if ( hd > 0.0 ) { float tb = - hb - sqrt( hd ); if ( tb > 0.0 && tb < t ) { t = tb; H = P + rd * tb; kind = 3; N = normalize( H - C ); } }
        }
        // material
        float ang = atan( H.z, H.x ), sd = vCupF.w;
        vec3 alb; float rough = 1.0;
        float soilB = - 0.022 - 0.006 * vn( vec2( ang * 4.0, sd ) );     // tierra arriba, la copa abajo
        if ( kind == 0 ) {
          if ( H.y > soilB ) {
            alb = vec3( 0.075, 0.056, 0.04 ) * ( 0.7 + 0.6 * vn( vec2( ang * 30.0, H.y * 400.0 ) ) );
            float root = smoothstep( 0.86, 0.95, vn( vec2( ang * 55.0 + sd, H.y * 90.0 ) ) );
            alb = mix( alb, vec3( 0.3, 0.26, 0.19 ), root * 0.7 );
            alb = mix( alb, vec3( 0.1, 0.13, 0.05 ), smoothstep( -0.006, 0.0, H.y ) * 0.8 );   // pasto y raíces del borde
          } else {
            float rim = smoothstep( soilB - 0.008, soilB - 0.004, H.y );                     // borde pintado de blanco
            float chip = step( 0.55, vn( vec2( ang * 18.0, H.y * 300.0 + sd ) ) );
            vec3 cup = vec3( 0.42, 0.42, 0.4 ) * ( 0.85 + 0.3 * vn( vec2( ang * 9.0, H.y * 60.0 ) ) );
            cup = mix( cup, vec3( 0.16, 0.13, 0.1 ), smoothstep( 0.4, 0.8, vn( vec2( ang * 14.0, H.y * 25.0 + sd ) ) ) * 0.7 );   // chorreaduras
            cup = mix( cup, vec3( 0.12, 0.1, 0.08 ), smoothstep( - D * 0.55, - D, H.y ) * 0.6 );                                  // barro abajo
            alb = mix( cup, mix( vec3( 0.8, 0.79, 0.74 ), vec3( 0.35, 0.33, 0.3 ), chip ), rim );
            rough = 0.7;
          }
        } else if ( kind == 1 ) {
          alb = vec3( 0.09, 0.07, 0.05 ) * ( 0.7 + 0.6 * vn( H.xz * 300.0 ) );
          alb = mix( alb, vec3( 0.32, 0.22, 0.12 ), smoothstep( 0.6, 0.8, vn( H.xz * 70.0 + sd ) ) * 0.8 );                     // hojita
        } else if ( kind == 2 ) {
          alb = vec3( 0.62, 0.6, 0.55 );
        } else {
          alb = vec3( 0.7, 0.68, 0.6 ) * ( 0.9 + 0.1 * vn( N.xy * 40.0 ) );
          rough = 0.5;
        }
        // luz: el sol entra sólo por la boca; el cielo, menos cuanto más hondo
        vec3 L = vec3( 0.0, 1.0, 0.0 ), Lc = vec3( 0.0 );
        #if NUM_DIR_LIGHTS > 0
          L = normalize( ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz ); Lc = directionalLights[ 0 ].color;
        #endif
        float lit = 0.0;
        if ( L.y > 0.02 ) { vec2 q = H.xz + L.xz * ( - H.y / L.y ); lit = step( length( q ), R * 0.98 ); }
        if ( kind == 2 || kind == 3 ) lit *= 1.0;
        float sh = 1.0;
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
          DirectionalLightShadow ds = directionalLightShadows[ 0 ];
          sh = receiveShadow ? getShadow( directionalShadowMap[ 0 ], ds.shadowMapSize, ds.shadowBias, ds.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
        #endif
        vec3 amb = ambientLightColor;
        #if NUM_HEMI_LIGHTS > 0
          vec3 hd2 = normalize( ( vec4( hemisphereLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz );
          amb += mix( hemisphereLights[ 0 ].groundColor, hemisphereLights[ 0 ].skyColor, 0.5 * dot( N, hd2 ) + 0.5 );
        #endif
        float sky = clamp( 1.0 + H.y / ( R * 1.6 ), 0.06, 1.0 );
        sky *= sky;
        vec3 col = alb * RECIPROCAL_PI * ( Lc * max( dot( N, L ), 0.0 ) * lit * sh + amb * sky );
        // agua de lluvia en el fondo: espejo oscuro del cielo
        if ( kind == 1 && vCupF.z > 0.5 ) col = mix( col * 0.5, amb * 0.06 * sky + vec3( 0.006, 0.008, 0.009 ), 0.6 );
        gl_FragColor = vec4( col, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`});$.polygonOffset=!0,$.polygonOffsetFactor=-2,$.polygonOffsetUnits=-4;{const e=[],t=[],n=[],o=[],l=[],c=[];C.forEach((s,h)=>{const f=(z(s.x+.1,s.z)-z(s.x-.1,s.z))/.2,p=(z(s.x,s.z+.1)-z(s.x,s.z-.1))/.2,u=e.length/3,x=(g,v)=>{e.push(g,z(g,v)+.004,v),t.push(0,1,0),n.push(s.x,s.y,s.z,se),o.push(f,p,s.lean.x,s.lean.z),l.push(s.stick?1:0,s.ball?1:0,s.water?1:0,h*3.7+1.3)};x(s.x,s.z);for(let g=0;g<28;g++){const v=g/28*Math.PI*2;x(s.x+Math.cos(v)*se,s.z+Math.sin(v)*se)}for(let g=0;g<28;g++)c.push(u,u+1+(g+1)%28,u+1+g)});const d=new r.BufferGeometry;d.setAttribute("position",new r.Float32BufferAttribute(e,3)),d.setAttribute("normal",new r.Float32BufferAttribute(t,3)),d.setAttribute("aCup",new r.Float32BufferAttribute(n,4)),d.setAttribute("aCupS",new r.Float32BufferAttribute(o,4)),d.setAttribute("aCupF",new r.Float32BufferAttribute(l,4)),d.setIndex(c),d.computeBoundingSphere();const a=new r.Mesh(d,$);a.name="golfCups",a.receiveShadow=!0,a.matrixAutoUpdate=!1,a.renderOrder=5,U.add(a)}M.material("golf_pin",new r.MeshStandardMaterial({vertexColors:!0,roughness:.42,metalness:0,envMapIntensity:.6}),{cast:!0,receive:!0});const R=[],ue=new r.Vector3(0,1,0),he=(e,t,n,o,l,c)=>{const i=new r.CylinderGeometry(t*.9,t,e,10,24,!1);i.translate(0,e/2,0);const d=i.attributes.position,a=new Float32Array(d.count*3),s=new r.Color,h=new r.Color(o),f=new r.Color(l),p=new r.Color(5917240);for(let u=0;u<d.count;u++){const x=d.getY(u),g=Math.atan2(d.getZ(u),d.getX(u));s.copy(h),n&&Math.floor(x/.305)%2===1&&s.copy(f),s.lerp(p,Ne(1-x/.6,0,1)*.55+.12*(.5+.5*Re(g*2,x*9,c))),a[u*3]=s.r,a[u*3+1]=s.g,a[u*3+2]=s.b}return i.setAttribute("color",new r.BufferAttribute(a,3)),i},L=new r.Quaternion,Xe=new r.Vector3,G=new r.Vector3(1,1,1),j=new r.Matrix4;for(const e of C){if(!e.stick)continue;const t=new r.Vector3(e.lean.x,1,e.lean.z).normalize(),n=new r.Vector3(e.x,e.y-ce+.005,e.z),o=e.practice?.62:Oe+ce,l=e.hole===2?14073968:14867920,c=e.hole===1?11553338:e.hole===3?2828840:l;L.setFromUnitVectors(ue,t),M.add("golf_pin",he(o,e.practice?.0065:Y,!e.practice&&e.hole!==2,l,c,e.hole*7+1),j.compose(n,L,G),16777215);const i=n.clone().addScaledVector(t,o);M.add("golf_pin",new r.SphereGeometry(e.practice?.012:Y+.002,8,6),j.compose(i,L,G),e.practice?13123628:14605008);{const d=e.practice?.42:1,a=(e.practice?.0065:Y)*.9;for(const s of[.012*d,(.012+Q-.01)*d]){const h=new r.TorusGeometry(a+.0026,e.practice?.0014:.0021,5,12);h.rotateX(Math.PI/2),M.add("golf_pin",h,j.compose(i.clone().addScaledVector(t,-s),L,G),e.hole===2?7234648:9079428)}}R.push({top:i,axis:t,kind:e.practice?3:e.hole===1?0:e.hole===2?1:2,small:!!e.practice})}{const e=C.find(t=>t.practice&&!t.stick);if(e){const n=new r.Vector3(Math.cos(.9),.05,Math.sin(.9)).normalize(),o=new r.Vector3(e.x+.35,z(e.x+.35,e.z+.2)+.012,e.z+.2);L.setFromUnitVectors(ue,n),M.add("golf_pin",he(.62,.0065,!1,14867920,14867920,77),j.compose(o,L,G),16777215),e.fallen={p0:o,dir:n}}}const T=document.createElement("canvas");T.width=1024,T.height=768;const te=T.getContext("2d",{willReadFrequently:!0});te.fillStyle="#a03026",te.fillRect(0,0,1024,768);const k=new r.CanvasTexture(T);k.colorSpace=r.SRGBColorSpace,k.anisotropy=4;const oe=[[0,0],[512,0],[0,384],[512,384]],H=He([...R.map(e=>({x:e.top.x,z:e.top.z})),...C.filter(e=>e.fallen).map(e=>({x:e.fallen.p0.x,z:e.fallen.p0.z}))]),ae=H.uniform.value.length,ne=new r.MeshStandardMaterial({map:k,side:r.DoubleSide,alphaTest:.5,roughness:.84,metalness:0,envMapIntensity:.5,emissive:16777215,emissiveMap:k,emissiveIntensity:.28}),Me=`
    uniform vec4 uFlagSt[${ae}];   // dirX, dirZ, fuerza, fase (flagcloth.js)
    attribute vec4 aF0;   // punta del asta (x, y, z), índice de la bandera
    attribute vec4 aF1;   // eje del asta (x, y, z), escala
    attribute vec2 aFUV;  // u (del asta a la punta), v (de abajo a arriba)
    ${Te}
    vec3 flagPos( float u, float v ) {
      vec4 st = uFlagSt[ int( aF0.w + 0.5 ) ];
      vec3 A = aF1.xyz, top = aF0.xyz;
      float sc = aF1.w;
      vec3 wd = vec3( st.x, 0.0, st.y );
      vec3 W = normalize( wd - A * dot( wd, A ) );
      // borde del asta: el dobladillo abraza el asta (afuera del radio), entre las dos argollas; no se mueve
      vec3 B = top - A * ( 0.012 * sc + ( 1.0 - v ) * ${(Q-.01).toFixed(3)} * sc ) + W * ( sc > 0.5 ? ${(Y*.82).toFixed(4)} : 0.0052 );   // radio del asta (0,95 / 0,65 cm) un poco adentro: el dobladillo la abraza
      return clothRow( B, A, W, ${K.toFixed(2)} * sc, u, v, st.z, st.w );
    }`,ge=(e,t)=>{e.uniforms.uFlagSt=H.uniform,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
`+Me),t?e.vertexShader=e.vertexShader.replace("#include <beginnormal_vertex>",`
          vec3 flagP = flagPos( aFUV.x, aFUV.y );
          vec3 objectNormal = normalize( cross( flagPos( aFUV.x, aFUV.y + 0.08 ) - flagP, flagPos( aFUV.x + 0.03, aFUV.y ) - flagP ) );`).replace("#include <begin_vertex>","vec3 transformed = flagP;"):e.vertexShader=e.vertexShader.replace("#include <begin_vertex>","vec3 transformed = flagPos( aFUV.x, aFUV.y );")};ne.onBeforeCompile=e=>{ge(e,!0),e.fragmentShader=e.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
  { vec3 Ld = directionalLights[ 0 ].direction;
    float bk = pow( max( dot( normalize( - vViewPosition ), Ld ), 0.0 ), 2.0 ) * max( - dot( normal, Ld ), 0.0 );
    reflectedLight.indirectDiffuse += diffuseColor.rgb * directionalLights[ 0 ].color * bk * 0.35; }
#endif`)},ne.customProgramCacheKey=()=>"golfFlag2";const re=new r.MeshDepthMaterial({depthPacking:r.RGBADepthPacking,map:k,alphaTest:.5,side:r.DoubleSide});re.onBeforeCompile=e=>ge(e,!1),re.customProgramCacheKey=()=>"golfFlagDepth2";{const n=[],o=[],l=[],c=[],i=[],d=[];R.forEach((h,f)=>{const[p,u]=oe[h.kind],x=n.length/3,g=h.small?.42:1;for(let v=0;v<=6;v++)for(let y=0;y<=20;y++){const w=y/20,S=v/6;n.push(h.top.x+w*K*g,h.top.y-(1-S)*Q*g,h.top.z),o.push((p+8+w*496)/1024,1-(u+8+(1-S)*352)/768),l.push(h.top.x,h.top.y,h.top.z,f),c.push(h.axis.x,h.axis.y,h.axis.z,g),i.push(w,S)}for(let v=0;v<6;v++)for(let y=0;y<20;y++){const w=x+v*21+y,S=w+1,F=w+20+1,B=F+1;d.push(w,F,S,S,F,B)}});const a=new r.BufferGeometry;a.setAttribute("position",new r.Float32BufferAttribute(n,3)),a.setAttribute("normal",new r.Float32BufferAttribute(n.map((h,f)=>f%3===2?1:0),3)),a.setAttribute("uv",new r.Float32BufferAttribute(o,2)),a.setAttribute("aF0",new r.Float32BufferAttribute(l,4)),a.setAttribute("aF1",new r.Float32BufferAttribute(c,4)),a.setAttribute("aFUV",new r.Float32BufferAttribute(i,2)),a.setIndex(d),a.computeBoundingSphere(),a.boundingSphere.radius+=1;const s=new r.Mesh(a,ne);s.customDepthMaterial=re,s.name="golfFlags",s.castShadow=!0,s.receiveShadow=!0,s.matrixAutoUpdate=!1,s.frustumCulled=!1,U.add(s)}{const e=C.find(t=>t.fallen);if(e){const{p0:t,dir:n}=e.fallen,o=.42,l=10,c=4,[i,d]=oe[3],a=new r.Vector3(-n.z,0,n.x).normalize(),s=[],h=[],f=[],p=[];for(let v=0;v<=c;v++)for(let y=0;y<=l;y++){const w=y/l,S=v/c,F=.6-.015-(1-S)*Q*o,B=t.x+n.x*F+a.x*w*K*o,be=t.z+n.z*F+a.z*w*K*o,Ge=z(B,be)+.03+.01*Math.sin(w*7+S*3)+.018*w*(1-S);s.push(B,Ge,be),f.push(w,S),h.push((i+8+w*496)/1024,1-(d+8+(1-S)*352)/768)}for(let v=0;v<c;v++)for(let y=0;y<l;y++){const w=v*(l+1)+y,S=w+1,F=w+l+1,B=F+1;p.push(w,F,S,S,F,B)}const u=new r.BufferGeometry;u.setAttribute("position",new r.Float32BufferAttribute(s,3)),u.setAttribute("uv",new r.Float32BufferAttribute(h,2)),u.setAttribute("aFU",new r.Float32BufferAttribute(f,2)),u.setIndex(p),u.computeVertexNormals(),u.computeBoundingSphere();const x=new r.MeshStandardMaterial({map:k,side:r.DoubleSide,alphaTest:.5,roughness:.86,metalness:0,envMapIntensity:.4});x.onBeforeCompile=v=>{v.uniforms.uFlagSt=H.uniform,v.vertexShader=v.vertexShader.replace("#include <common>",`#include <common>
uniform vec4 uFlagSt[${ae}];
attribute vec2 aFU;`).replace("#include <begin_vertex>",`#include <begin_vertex>
            { vec4 st = uFlagSt[ ${ae-1} ]; float s = clamp( st.z, 0.0, 1.3 );
              transformed.y += aFU.x * aFU.x * ( 0.004 + 0.035 * s * s ) * ( 0.65 + 0.35 * sin( st.w * 0.5 - aFU.x * 5.0 + aFU.y * 2.0 ) ); }`)},x.customProgramCacheKey=()=>"golfFlagFallen2";const g=new r.Mesh(u,x);g.name="golfFlagFallen",g.receiveShadow=!0,g.matrixAutoUpdate=!1,U.add(g)}}const D=document.createElement("canvas");D.width=256,D.height=128;{const e=D.getContext("2d"),t=Z(99);e.fillStyle="#000",e.fillRect(0,0,256,128);for(let o=0;o<60;o++){const l=t()*256,c=20+t()*108,i=3+t()*t()*18;e.fillStyle="rgba(255,0,0,0.9)",e.beginPath();for(let d=0;d<9;d++){const a=d/9*Math.PI*2,s=i*(.6+.5*t());e[d?"lineTo":"moveTo"](l+Math.cos(a)*s,c+Math.sin(a)*s*.8)}e.closePath(),e.fill()}e.globalCompositeOperation="lighter";const n=e.createLinearGradient(0,64,0,128);n.addColorStop(0,"rgba(0,0,0,0)"),n.addColorStop(1,"rgba(0,200,0,1)"),e.fillStyle=n,e.fillRect(0,0,256,128);for(let o=0;o<200;o++)e.fillStyle=`rgba(0,${t()*160|0},0,0.5)`,e.fillRect(t()*256,t()*128,1+t()*3,1+t()*3)}const Ce=new r.CanvasTexture(D),le=new r.MeshStandardMaterial({vertexColors:!0,map:Ce,roughness:.62,metalness:0,envMapIntensity:.6});le.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace("#include <map_fragment>","").replace("#include <color_fragment>",`#include <color_fragment>
  { vec4 ch = texture2D( map, vMapUv );
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.42, 0.4, 0.36 ), ch.r );
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.16, 0.18, 0.08 ), ch.g * 0.55 ); }`)},le.customProgramCacheKey=()=>"golfTeeMark1",M.material("golf_teemark",le,{cast:!0,receive:!0});const me={red:11024428,white:14210248,blue:3100554,yellow:13215802},q=[];for(const e of ee){const t={x:e.dirX,z:e.dirZ},n={x:e.dirZ,z:-e.dirX},o=(i,d)=>({x:e.x+t.x*i+n.x*d,z:e.z+t.z*i+n.z*d}),l=[[e.hl-.55,e.hole===2?me.yellow:me.red]];let c=0;for(const[i,d]of l)for(const a of[-1,1]){let s=o(i+m(-.06,.06),a*(e.hw*.5+m(-.12,.12))),h=.012,f=m(-.08,.08);e.hole===3&&c===1&&(s=o(e.hl+1.6,-e.hw-1.2),h=.02,f=1.2),c++;const p=z(s.x,s.z)-h,u=new r.LatheGeometry([[0,0],[.046,0],[.05,.006],[.049,.014],[.042,.03],[.03,.045],[.014,.053],[0,.055]].map(([x,g])=>new r.Vector2(x,g)),16);u.rotateX(f),u.rotateY(m(0,6.28)),M.add("golf_teemark",u,new r.Matrix4().makeTranslation(s.x,p,s.z),d)}q.push({t:e,f:t,left:n,at:o})}const Fe=De({scene:U,TEES:ee,groundY:z});{const e=new r.CylinderGeometry(.0055,.0018,.034,6,1);e.rotateZ(Math.PI/2);const t=new r.MeshStandardMaterial({roughness:.6,metalness:0,envMapIntensity:.5}),n=22*ee.length,o=new r.InstancedMesh(e,t,n),l=[15262938,14729280,14182954,12095850,13122610,4094656],c=new r.Color,i=new r.Object3D;let d=0;for(const a of q)for(let s=0;s<22;s++){const h=a.t.hl-m(.5,5.5),f=m(-a.t.hw*.8,a.t.hw*.8),p=a.at(h,f);i.position.set(p.x,z(p.x,p.z)+.004,p.z),i.rotation.set(m(-.15,.15),m(0,6.28),m(-.2,.2));const u=A()<.6?m(.45,.75):1;i.scale.set(u,1,1),i.updateMatrix(),o.setMatrixAt(d,i.matrix),o.setColorAt(d,c.setHex(l[Math.floor(A()*l.length)])),d++}o.count=d,o.instanceMatrix.needsUpdate=!0,o.instanceColor.needsUpdate=!0,o.computeBoundingSphere(),o.name="golfBrokenTees",o.receiveShadow=!0,o.castShadow=!1,U.add(o)}const V=document.createElement("canvas");V.width=512,V.height=512;const ve=new r.CanvasTexture(V),b={pitch:0,pitch2:1,plug:2,divot:3,divotOld:4,worn:5,sandFill:6,dry:7,dog:8},Ae=new r.ShaderMaterial({uniforms:{uMap:{value:ve}},transparent:!0,depthWrite:!1,blending:r.CustomBlending,blendEquation:r.AddEquation,blendSrc:r.DstColorFactor,blendDst:r.ZeroFactor,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4,vertexShader:`
      varying vec2 vUv; varying float vD;
      void main() { vUv = uv; vec4 wp = modelMatrix * vec4( position, 1.0 ); vD = distance( wp.xyz, cameraPosition ); gl_Position = projectionMatrix * viewMatrix * wp; }`,fragmentShader:`
      uniform sampler2D uMap; varying vec2 vUv; varying float vD;
      void main() {
        vec3 t = texture2D( uMap, vUv ).rgb * 2.0;
        vec3 m = mix( vec3( 1.0 ), t, 1.0 - smoothstep( 18.0, 38.0, vD ) );
        gl_FragColor = vec4( m, 1.0 );
      }`}),X=[],P=(e,t,n,o,l,c=m(0,6.28))=>X.push({x:e,z:t,yaw:c,sx:n,sz:o,cell:l});for(const e of C){if(e.practice)continue;const t=e.g;for(let o=0;o<26;o++){const l=m(0,6.28),c=.8+5.5*Math.pow(A(),.8),i=e.x+Math.cos(l)*c*1.1,d=e.z+Math.sin(l)*c;if(I.zoneAt(i,d)!=="green")continue;const a=m(.035,.06);P(i,d,a,a*m(.85,1.2),A()<.5?b.pitch:b.pitch2)}for(let o=0;o<4;o++){const l=m(0,6.28),c=m(1.5,Math.min(t.rx,t.rz)*.8),i=t.x+Math.cos(l)*c,d=t.z+Math.sin(l)*c;I.zoneAt(i,d)==="green"&&P(i,d,.13,.13,b.plug)}const n=Math.atan2(t.z-e.z,t.x-e.x)+m(-.6,.6);for(let o=0;o<5;o++){const l=Math.max(t.rx,t.rz)*(.75+o*.12);P(t.x+Math.cos(n)*l,t.z+Math.sin(n)*l,m(.7,1),m(.45,.7),b.worn)}for(let o=0;o<3;o++){const l=m(0,6.28),c=m(1,5);P(t.x+Math.cos(l)*c,t.z+Math.sin(l)*c,m(.5,1.1),m(.5,1),o===0?b.dog:b.dry)}}for(const e of q){const t=e.t;for(let n=0;n<40;n++){const o=t.hl-1.3-Math.pow(A(),1.6)*(t.hl*1.2),l=m(-t.hw*.75,t.hw*.75),c=e.at(o,l),i=Math.atan2(t.dirZ,t.dirX)+m(-.25,.25),d=A()<.35?b.sandFill:A()<.5?b.divotOld:b.divot;P(c.x,c.z,m(.09,.15),m(.045,.07),d,i)}for(let n=0;n<4;n++){const o=e.at(t.hl-m(1,3),m(-1.2,1.2));P(o.x,o.z,m(.9,1.5),m(.7,1.2),b.worn)}{const n=e.at(-t.hl+.6,m(-.5,.5));P(n.x,n.z,1.2,.8,b.worn)}for(let n=0;n<2;n++){const o=e.at(m(-t.hl,t.hl),m(-t.hw,t.hw)*.8);P(o.x,o.z,m(.6,1),m(.6,1),b.dry)}}{const e=[],t=[],n=[];for(const i of X){const d=Math.cos(i.yaw),a=Math.sin(i.yaw),s=i.cell%4*.25,h=Math.floor(i.cell/4)*.25,f=e.length/3;for(let p=0;p<=3;p++)for(let u=0;u<=3;u++){const x=(u/3-.5)*i.sx*2,g=(p/3-.5)*i.sz*2,v=i.x+x*d-g*a,y=i.z+x*a+g*d;e.push(v,z(v,y)+.006,y),t.push(s+.004+u/3*.242,1-(h+.004+p/3*.242))}for(let p=0;p<3;p++)for(let u=0;u<3;u++){const x=f+p*4+u,g=x+1,v=x+3+1,y=v+1;n.push(x,v,g,g,v,y)}}const l=new r.BufferGeometry;l.setAttribute("position",new r.Float32BufferAttribute(e,3)),l.setAttribute("uv",new r.Float32BufferAttribute(t,2)),l.setIndex(n),l.computeBoundingSphere();const c=new r.Mesh(l,Ae);c.name="golfMarks",c.matrixAutoUpdate=!1,c.renderOrder=7,c.frustumCulled=!1,U.add(c)}Ve(M,Se);const _=.62,ie=.43,Pe=.035,E=[],ke=(e,t)=>{const n=ze.find(c=>c.hole===e.hole);if(!n||e.hole===2)return Math.hypot(t.pin.x-e.x,t.pin.z-e.z);const o=n.pts;let l=Math.hypot(o[0].x-e.x,o[0].z-e.z);for(let c=1;c<o.length;c++)l+=Math.hypot(o[c].x-o[c-1].x,o[c].z-o[c-1].z);return l+Math.hypot(t.pin.x-o[o.length-1].x,t.pin.z-o[o.length-1].z)},xe=(e,t,n,o,l,c,i)=>{const d=z(e,t),a=new r.Vector3(Math.sin(n),0,Math.cos(n)),s=new r.Vector3(a.z,0,-a.x);for(const p of[-1,1]){const u=e+s.x*p*(_*.36),x=t+s.z*p*(_*.36),g=.95+(p>0?c*.12:0),v=new r.BoxGeometry(.075,g,.075);v.translate(0,g/2-.12,0);const y=new r.Matrix4().compose(new r.Vector3(u,z(u,x),x),new r.Quaternion().setFromEuler(new r.Euler(-l*.15,n,c*.25*p,"YXZ")),G);M.add("wood",v,y,9075300)}const h=new r.Matrix4().compose(new r.Vector3(e,d+.6+ie/2,t),new r.Quaternion().setFromEuler(new r.Euler(-l,n,c*.22,"YXZ")),G);Ee(M,o,h,_,ie,Pe);const f=new r.BoxGeometry(_+.14,.012,.18);f.translate(0,ie/2+.058,.035),M.add("rust",f,h,10128508),E.push({x:e,z:t,y0:d,cell:o,info:i,yaw:n}),ye.OBSTACLES.push({id:"sign",type:"box",x:e,z:t,hw:(_+(c?.14:.02))/2,hd:.1,rot:n,trimUnder:!0});for(const p of[-1,1])ye.OBSTACLES.push({id:"sign",type:"circle",x:e+s.x*p*(_*.36),z:t+s.z*p*(_*.36),r:.05,walkOnly:!0,noGrass:!0})};for(const e of q){const t=e.t,n=J.find(s=>s.hole===t.hole&&!s.practice),o=e.at(-t.hl-1.1,t.hw*.75),l=Math.atan2(-t.dirX,-t.dirZ)+.35,c=ke(t,n),i=(I.HOLES||[]).find(s=>s.n===t.hole),d=i?i.par:t.hole===2?3:4,a=i&&i.par===3?i.m:c;xe(o.x,o.z,l,t.hole-1,.35,t.hole===2?1:0,{hole:t.hole,par:d,m:Math.round(a/5)*5,mRed:Math.round(a*.88/5)*5,hcp:t.hole===1?2:t.hole===2?1:3,t,g:n})}{const e=J.find(t=>t.practice);e&&xe(e.x+e.rx+1.6,e.z-1.2,Math.atan2(-1,.25),3,.3,0,{practice:!0})}function*_e(){const e=te,t=512,n=368;e.clearRect(0,0,1024,768),[{bg:"#d42a1c",fade:.1,num:"1",torn:0},{bg:"#f2c40c",fade:.1,num:"2",torn:1},{bg:"#b4423a",fade:.22,num:"3",torn:0},{bg:null,fade:.25,num:"",torn:0,check:!0}].forEach((l,c)=>{const[i,d]=oe[c],a=Z(1200+c*31);if(e.save(),e.translate(i+8,d+8),l.check)for(let f=0;f<4;f++)for(let p=0;p<6;p++)e.fillStyle=(p+f)%2?"#e8e4d8":"#b83a30",e.fillRect(p*496/6,f*352/4,496/6+1,352/4+1);else e.fillStyle=l.bg,e.fillRect(0,0,496,352);if(e.fillStyle="rgba(255,255,255,0.18)",e.fillRect(0,0,34,352),e.strokeStyle="rgba(0,0,0,0.25)",e.lineWidth=2,e.beginPath(),e.moveTo(34,0),e.lineTo(34,352),e.stroke(),l.num){e.fillStyle="#efe9da",e.beginPath(),e.arc(270,176,112,0,6.3),e.fill(),e.fillStyle=l.torn?"#5c4a2a":"#8a2a22",e.font='bold 190px Georgia, "Times New Roman", serif',e.textAlign="center",e.textBaseline="middle",e.fillText(l.num,270,186),e.save(),e.setLineDash([7,5]),e.lineWidth=2.2,e.strokeStyle="rgba(70,60,45,0.55)",e.beginPath(),e.arc(270,176,104,0,6.3),e.stroke(),e.restore(),e.strokeStyle="rgba(0,0,0,0.18)",e.lineWidth=3,e.beginPath(),e.arc(270,176,112,0,6.3),e.stroke();for(let f=0;f<90;f++){const p=a()*6.28,u=a()*95;e.fillStyle=`rgba(239,233,218,${.25+a()*.4})`,e.fillRect(270+Math.cos(p)*u,176+Math.sin(p)*u,1+a()*5,1+a()*1.5)}}e.save(),e.setLineDash([6,4]),e.lineWidth=1.6,e.strokeStyle="rgba(40,30,20,0.35)";for(const f of[28,39])e.beginPath(),e.moveTo(f,2),e.lineTo(f+(a()-.5)*2,350),e.stroke();e.restore();for(let f=0;f<352;f+=3)e.fillStyle=`rgba(0,0,0,${.03+.03*a()})`,e.fillRect(0,f,496,1);const s=e.createLinearGradient(0,0,496,352);s.addColorStop(0,`rgba(240,230,215,${l.fade*.6})`),s.addColorStop(1,`rgba(240,230,215,${l.fade})`),e.fillStyle=s,e.fillRect(0,0,496,352);for(let f=0;f<14;f++){const p=a()*496,u=a()*352,x=10+a()*40,g=e.createRadialGradient(p,u,0,p,u,x);g.addColorStop(0,`rgba(70,58,40,${.08+a()*.1})`),g.addColorStop(1,"rgba(70,58,40,0)"),e.fillStyle=g,e.fillRect(p-x,u-x,x*2,x*2)}{const f=e.createLinearGradient(0,352,0,200);f.addColorStop(0,"rgba(60,50,35,0.22)"),f.addColorStop(1,"rgba(60,50,35,0)"),e.fillStyle=f,e.fillRect(0,200,496,152)}e.globalCompositeOperation="destination-out",e.fillStyle="#000",e.beginPath(),e.moveTo(496,-2);const h=[];for(let f=0;f<=352;f+=6){const p=496-(6+a()*26+(a()<.12?a()*40:0));h.push([p,f]),e.lineTo(p,f)}if(e.lineTo(500,356),e.closePath(),e.fill(),l.torn){e.beginPath(),e.moveTo(500,40);let f=500,p=40;for(;p<360;)f-=6+a()*14,p+=8+a()*10,e.lineTo(f+(a()-.5)*18,p);e.lineTo(500,360),e.closePath(),e.fill();for(let u=0;u<6;u++)e.beginPath(),e.ellipse(120+a()*260,a()*352,4+a()*12,3+a()*8,a()*3,0,6.3),e.fill()}for(let f=0;f<4;f++)e.beginPath(),e.ellipse(80+a()*380,a()*352,2+a()*5,2+a()*4,0,0,6.3),e.fill();if(e.globalCompositeOperation="source-over",!l.torn)for(const[f,p]of h){e.strokeStyle="rgba(40,30,20,0.25)",e.lineWidth=3,e.beginPath(),e.moveTo(f-3,p-3),e.lineTo(f-3,p+3),e.stroke();const u=a()<.6?2:1;for(let x=0;x<u;x++){const g=p+(a()-.5)*6,v=6+a()*22;e.strokeStyle=l.check?a()<.5?"rgba(200,190,170,0.95)":"rgba(160,60,48,0.95)":l.bg,e.lineWidth=1.6+a(),e.beginPath(),e.moveTo(f-4,g),e.lineTo(f+v,g+(a()-.5)*7),e.stroke()}}e.restore()}),yield,yield*Be(k),typeof window<"u"&&(window.__golfFlagsAt=performance.now())}function*Ue(){const e=V.getContext("2d"),t=128;e.fillStyle="rgb(128,128,128)",e.fillRect(0,0,512,512);const n=Z(4040),o=(i,d)=>{e.save(),e.translate(i%4*t,Math.floor(i/4)*t),e.beginPath(),e.rect(2,2,t-4,t-4),e.clip(),d(),e.restore()},l=(i,d,a,s,h,f=12,p=.35)=>{e.fillStyle=h,e.beginPath();for(let u=0;u<f;u++){const x=u/f*6.283,g=1+(n()-.5)*p*2;e[u?"lineTo":"moveTo"](i+Math.cos(x)*a*g,d+Math.sin(x)*s*g)}e.closePath(),e.fill()},c=(i,d,a,s)=>{const h=e.createRadialGradient(i,d,0,i,d,a);h.addColorStop(0,s),h.addColorStop(1,s.replace(/[\d.]+\)$/,"0)")),e.fillStyle=h,e.fillRect(i-a,d-a,a*2,a*2)};for(const i of[b.pitch,b.pitch2])o(i,()=>{c(64,64,58,"rgba(150,120,70,0.75)"),l(64,64,34,30,"rgba(85,70,48,0.85)",14,.25),l(60,66,20,16,"rgba(60,48,34,0.9)",10,.3),i===b.pitch2&&l(76,50,10,8,"rgba(165,140,90,0.7)")});o(b.plug,()=>{e.strokeStyle="rgba(95,88,60,0.45)",e.lineWidth=3,e.beginPath(),e.arc(64,64,46,0,6.3),e.stroke(),e.fillStyle="rgba(150,150,105,0.3)",e.beginPath(),e.arc(64,64,44,0,6.3),e.fill()}),o(b.divot,()=>{l(64,64,54,26,"rgba(70,52,34,0.95)",16,.18),l(64,64,40,16,"rgba(58,42,28,0.9)",12,.25)}),o(b.divotOld,()=>{l(64,64,52,24,"rgba(110,98,62,0.7)",16,.2);for(let i=0;i<30;i++)c(20+n()*88,45+n()*38,6,"rgba(120,135,80,0.6)")}),o(b.sandFill,()=>{l(64,64,52,24,"rgba(196,176,128,0.9)",16,.18);for(let i=0;i<25;i++)c(20+n()*88,45+n()*38,4,"rgba(120,128,82,0.5)")}),o(b.worn,()=>{for(let i=0;i<40;i++)c(18+n()*92,18+n()*92,14+n()*26,`rgba(${150+n()*25|0},${130+n()*20|0},${85+n()*20|0},${.08+n()*.12})`)}),o(b.dry,()=>{for(let i=0;i<26;i++)c(25+n()*78,25+n()*78,16+n()*26,`rgba(${175+n()*20|0},${150+n()*20|0},${90+n()*20|0},${.12+n()*.14})`)}),o(b.dog,()=>{e.strokeStyle="rgba(80,110,60,0.5)",e.lineWidth=16,e.beginPath(),e.arc(64,64,44,0,6.3),e.stroke(),c(64,64,42,"rgba(190,160,90,0.7)")}),ve.needsUpdate=!0,yield}const Le=[we(Ue()),we(_e())];return Ie(E),typeof window<"u"&&(window.__golfFlagWind=H),typeof window<"u"&&(window.__golfGreens={cups:C,flags:R,signs:E,decals:X.length,canvases:{flag:T,decal:V,chip:D},paintNow:()=>Le.forEach(e=>e.now())}),{contact:E.map(e=>({x:e.x,z:e.z,w:.9,d:.5,k:.35})),stats:{cups:C.length,flags:R.length,decals:X.length,signs:E.length},update(e,t){H.update(e,t),Fe.update()}}}export{at as buildGreens};
