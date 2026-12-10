import*as r from"three";import{makeRng as le,noise2 as ne,fbm2 as we,clamp as Me}from"../util/math.js";import{YARD as t,CUT_REGION as ue,HOUSE as L,WORLD_RADIUS as be,heightAt as Y,GOLF as H,LAGO as V,CUSTOM as Q,WATER as J,OUT_ZONE as ee,outZoneDist as fe}from"./layout.js";const Ae={value:new r.Vector4(1e4,1e4,0,0)};import{meadow as ye,noise as Ze,gravel as Xe,road as Se,wildGrass as Pe,MEADOW_SCALE as _e,GRAVEL_SCALE as de,ROAD_LEN as Te}from"./textures.js";import{SHARED as pe,WIND_GLSL as De,a2cFragment as ze}from"./gfx.js";import{WILD as ce,WILD_GROUND_PARS as Ie,WILD_GROUND_MAIN as Oe,WILD_LIGHT as Fe,WILD_ENV as Ce}from"../grass/wild.js";const R=H?t.minZ-26:V?V.ROAD_Z:Q?Q.ROAD_Z:-54,ae=7,D=H?H.PADS.find(Z=>Z.id==="club"):null,ie=5,I=H?[[31,R+3],[31.2,R+4.4],[31,ue.minZ+1.5]]:V?V.DRIVE:Q?Q.DRIVE:[[29.5,R+3],[29.6,-40],[29.2,-26],[28.6,-17.5],[27.4,-14.4],[25.3,-13.5]].map(([Z,a])=>[Z+t.maxX-25,a]);ee&&(ee.drive=I);function xe(Z,a,M){const h=[];for(let y=Z;y<=a+1e-6;y+=.5)h.push(+y.toFixed(3));let w=.5,A=a;for(;A<M;)w=Math.min(w*1.11,14),A+=w,h.push(A);for(w=.5,A=Z;A>-M;)w=Math.min(w*1.11,14),A-=w,h.unshift(A);return h}function $e(Z,{anisotropy:a=8}={}){const M=be+25,h=ue,w=h.minX+h.size,A=h.minZ+h.size,y=xe(Math.min(-40,h.minX-4),Math.max(40,w+4),M),z=xe(Math.min(-40,h.minZ-4),Math.max(42,A+4),M),S=y.length,T=z.length,O=new Float32Array(S*T*3);for(let o=0;o<T;o++)for(let c=0;c<S;c++){const l=y[c],m=z[o];let p=Y(l,m);l>h.minX+1e-4&&l<w-1e-4&&m>h.minZ+1e-4&&m<A-1e-4&&(p+=.025);const d=(o*S+c)*3;O[d]=l,O[d+1]=p,O[d+2]=m}const N=[],B=(o,c,l,m)=>!!D&&o>=D.minX-1e-4&&c<=D.maxX+1e-4&&l>=D.minZ-1e-4&&m<=D.maxZ+1e-4,P=(o,c,l,m)=>o>=t.minX-1e-4&&c<=t.maxX+1e-4&&l>=t.minZ-1e-4&&m<=t.maxZ+1e-4||B(o,c,l,m);for(let o=0;o<T-1;o++)for(let c=0;c<S-1;c++){const l=y[c],m=y[c+1],p=z[o],d=z[o+1];if(P(l,m,p,d))continue;const f=(l+m)/2,x=(p+d)/2;if(f*f+x*x>M*M)continue;const u=o*S+c,g=u+1,_=u+S,X=_+1;N.push(u,_,g,g,_,X)}ce.setTerrain({xs:y,zs:z,pos:O,roadZ:R,roadW:ae,drive:I});const E=new r.BufferGeometry;E.setAttribute("position",new r.BufferAttribute(O,3)),E.setIndex(S*T>65535?new r.Uint32BufferAttribute(N,1):new r.Uint16BufferAttribute(N,1)),E.computeVertexNormals(),E.computeBoundingSphere();const k=ye().map,te=Ze().map;k.anisotropy=a;const j=new r.MeshStandardMaterial({color:16777215,roughness:1,metalness:0,envMapIntensity:.3}),$=ce.on,e={value:new r.Vector4(t.minX,t.maxX,t.minZ,t.maxZ)};j.onBeforeCompile=o=>{o.uniforms.uMeadow={value:k},o.uniforms.uNoise={value:te},$&&(Object.assign(o.uniforms,ce.U),o.uniforms.uYardW=e),o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),$&&(o.fragmentShader=o.fragmentShader.replace("#include <lights_fragment_begin>",`#include <lights_fragment_begin>
`+Fe).replace("#include <lights_fragment_maps>",`#include <lights_fragment_maps>
`+Ce)),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWPos;
uniform sampler2D uMeadow, uNoise;`+($?Ie:"")).replace("#include <map_fragment>",`
        vec2 wuv = vWPos.xz;
        vec3 m1 = texture2D(uMeadow, wuv / ${_e.toFixed(2)}).rgb;
        vec3 m2 = texture2D(uMeadow, (mat2(0.8, -0.6, 0.6, 0.8) * wuv) / 8.3 + 0.37).rgb;
        vec3 gcol = mix(m1, m2, 0.45);
        float mac = texture2D(uNoise, wuv / 160.0).r;
        float mac2 = texture2D(uNoise, wuv / 37.0).g;
        float mac3 = texture2D(uNoise, wuv / 9.0).b;
        float dry = smoothstep(0.38, 0.66, mac + (mac2 - 0.5) * 0.5);
        gcol *= mix(vec3(0.86, 1.04, 0.78), vec3(1.42, 1.18, 0.74), dry);
        gcol *= 0.78 + 0.44 * mac2 * (0.8 + 0.4 * mac3);
${H?`        // CANCHA (agente VEGETACIÓN, 2026-10-04): campo natural, sin parcelas ni hileras: manchones de pastizal seco y pastura
        // de muy baja frecuencia (no se ve repetición desde arriba); contra el cerco, pajonal pajizo como el rough de adentro
        float lo = texture2D(uNoise, wuv / 470.0 + vec2(0.31, 0.77)).r, lo2 = texture2D(uNoise, mat2(0.8, -0.6, 0.6, 0.8) * wuv / 215.0 + 0.5).g;
        float pasture = smoothstep(0.3, 0.72, lo * 0.7 + lo2 * 0.5 - 0.1);
        gcol *= mix(vec3(1.2, 1.07, 0.74), vec3(0.88, 1.02, 0.8), pasture);
        vec2 qd = abs(wuv - vec2(${((t.minX+t.maxX)/2).toFixed(1)}, ${((t.minZ+t.maxZ)/2).toFixed(1)})) - vec2(${((t.maxX-t.minX)/2).toFixed(1)}, ${((t.maxZ-t.minZ)/2).toFixed(1)});
        float dB = length(max(qd, 0.0)) + min(max(qd.x, qd.y), 0.0);
        float nearK = 1.0 - smoothstep(2.0, 26.0 + 20.0 * mac2, dB);
        gcol *= mix(vec3(1.0), vec3(1.16, 0.98, 0.66) * (0.8 + 0.35 * mac3), nearK * 0.85);
`:`        // parcelas de campo (lejos del patio): pastura verde, heno cortado con hileras, rastrojo seco
        vec2 fp = mat2(0.94, 0.34, -0.34, 0.94) * wuv;
        vec2 cell = floor(fp / vec2(85.0, 120.0));
        float fh = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
        vec2 fl = fract(fp / vec2(85.0, 120.0));
        float edge = smoothstep(0.0, 0.025, min(min(fl.x, 1.0 - fl.x), min(fl.y, 1.0 - fl.y)));
        float farK = smoothstep(45.0, 80.0, length(wuv - vec2(0.0, 1.0)));
        vec3 fieldTint = vec3(1.0);
        if (fh < 0.3) fieldTint = vec3(0.78, 1.0, 0.72);
        else if (fh < 0.62) { float rows = 0.82 + 0.18 * smoothstep(0.3, 0.7, abs(fract(fp.x / 3.2) - 0.5) * 2.0); fieldTint = vec3(1.55, 1.3, 0.78) * rows; }
        else if (fh < 0.8) fieldTint = vec3(1.25, 1.12, 0.8);
        fieldTint = mix(fieldTint, vec3(0.8, 0.95, 0.75), 1.0 - edge);
        gcol *= mix(vec3(1.0), fieldTint, farK);
`}${$?`        {
          vec2 gdx = dFdx(wuv), gdy = dFdy(wuv);
          vec2 yqT = max(max(vec2(${t.minX.toFixed(2)}, ${t.minZ.toFixed(2)}) - wuv, wuv - vec2(${t.maxX.toFixed(2)}, ${t.maxZ.toFixed(2)})), 0.0);
          float farFadeK = 1.0 - smoothstep(90.0, 140.0, length(yqT));
          float groundK = ${J?`smoothstep(${(J.WL+.1).toFixed(2)}, ${(J.WL+.3).toFixed(2)}, vWPos.y)`:"1.0"};   // (afuera de la región de datos)
${Oe}
        }
`:""}        diffuseColor.rgb *= gcol;
      `)};const n=new r.Mesh(E,j);n.receiveShadow=!0,n.castShadow=!1,n.matrixAutoUpdate=!1,n.updateMatrix(),n.name="terrain",n.renderOrder=ie,Z.add(n);const i=Se().map;i.anisotropy=Math.max(i.anisotropy,a);{const o=[],c=[],l=[],m=Math.sqrt(M*M-R*R)-5;let p=0;for(let x=-m;x<=m;x+=3){for(let u=0;u<=2;u++){const g=R-ae/2+ae*u/2;o.push(x,Y(x,g)+.05,g),c.push(u/2,x/Te)}if(p>0){const u=(p-1)*3,g=p*3;l.push(u,u+1,g,g,u+1,g+1,u+1,u+2,g+1,g+1,u+2,g+2)}p++}const d=new r.BufferGeometry;d.setAttribute("position",new r.Float32BufferAttribute(o,3)),d.setAttribute("uv",new r.Float32BufferAttribute(c,2)),d.setIndex(l),d.computeVertexNormals();const f=new r.Mesh(d,new r.MeshStandardMaterial({map:i,roughness:.92,metalness:0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,envMapIntensity:.4}));f.receiveShadow=!0,f.matrixAutoUpdate=!1,f.name="road",f.renderOrder=ie,Z.add(f)}const s=Xe();{const o=new r.CatmullRomCurve3(I.map(([b,W])=>new r.Vector3(b,0,W))),c=90,l=1.6,m=[],p=[],d=[],f=[],x=new r.Vector3,u=new r.Vector3;let g=0,_=null;for(let b=0;b<=c;b++){const W=b/c;o.getPointAt(W,x),o.getTangentAt(W,u),_&&(g+=x.distanceTo(_)),_=x.clone();const he=-u.z,ve=u.x,me=l*(.92+.12*ne(W*9,1,3));for(let G=0;G<=4;G++){const F=-1+G/2,C=x.x+he*F*me,K=x.z+ve*F*me,ge=C>h.minX&&C<w&&K>h.minZ&&K<A;m.push(C,Y(C,K)+(ge?.045:.03)+(Math.abs(F)<.6?.015:0),K),p.push(C/de,K/de);const re=Math.abs(F)>.9?.55:1,se=Math.abs(F)<.2?.75:1;d.push(re*se,re*se,re*se*.95)}if(b>0)for(let G=0;G<4;G++){const F=(b-1)*5+G,C=b*5+G;f.push(F,C,F+1,F+1,C,C+1)}}const X=new r.BufferGeometry;X.setAttribute("position",new r.Float32BufferAttribute(m,3)),X.setAttribute("uv",new r.Float32BufferAttribute(p,2)),X.setAttribute("color",new r.Float32BufferAttribute(d,3)),X.setIndex(f),X.computeVertexNormals();const U=X.attributes.normal;let oe=0;for(let b=0;b<U.count;b++)oe+=U.getY(b);if(oe<0){for(let b=0;b<f.length;b+=3){const W=f[b+1];f[b+1]=f[b+2],f[b+2]=W}X.setIndex(f),X.computeVertexNormals()}const q=new r.Mesh(X,new r.MeshStandardMaterial({map:s.map,normalMap:s.normal,vertexColors:!0,roughness:.95,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3,envMapIntensity:.4}));q.receiveShadow=!0,q.matrixAutoUpdate=!1,q.name="driveway",q.renderOrder=ie,Z.add(q)}const v=Ee(Z);return{mesh:n,wild:v}}function Ne(Z,a){let M=1e9;for(let h=0;h<I.length-1;h++){const[w,A]=I[h],[y,z]=I[h+1],S=y-w,T=z-A,O=S*S+T*T,N=Me(((Z-w)*S+(a-A)*T)/O,0,1);M=Math.min(M,Math.hypot(Z-w-S*N,a-A-T*N))}return M}function Ee(Z){const a=le(808),M=[],h=(e,n,i=.12)=>{if(e>t.minX-i&&e<t.maxX+i&&n>t.minZ-i&&n<t.maxZ+i||D&&e>D.minX+.7&&e<D.maxX-.7&&n>D.minZ+.7&&n<D.maxZ-.7||e>L.minX-.3&&e<L.maxX+.3&&n>L.minZ-.3&&n<L.maxZ+.3||Math.abs(n-R)<ae/2+.5||Ne(e,n)<1.9||J&&Y(e,n)<J.WL+.12)return!0;if(V&&V.HOUSE_LAGO){const s=V.HOUSE_LAGO;if(e>s.x-s.w/2-1&&e<s.x+s.w/2+1.6&&n>s.z-s.d/2-2.9&&n<s.z+s.d/2+.8)return!0}return!1},w=(e,n,i,s,v,o)=>{const c=Math.hypot(i-e,s-n);for(let l=0;l<c;l+=.13){const m=l/c,p=e+(i-e)*m,d=n+(s-n)*m,f=.55+.45*ne(p*.4,d*.4,5);if(a()>f)continue;const x=.08+Math.pow(a(),2.2)*2.4,u=p+v*x+(a()-.5)*.2,g=d+o*x+(a()-.5)*.2;h(u,g,.08)||M.push({x:u,z:g,s:.5+a()*.45*(1-x/3),h:.45+a()*.55})}};if(w(t.minX,t.maxZ,t.maxX,t.maxZ,0,1),w(t.minX,t.minZ,t.minX,t.maxZ,-1,0),w(t.maxX,t.minZ,t.maxX,t.maxZ,1,0),L.minX<t.maxX?(w(t.minX,t.minZ,L.minX,t.minZ,0,-1),w(L.maxX,t.minZ,t.maxX,t.minZ,0,-1)):w(t.minX,t.minZ,t.maxX,t.minZ,0,-1),D){const e=D,n=(i,s,v,o,c,l)=>{const m=Math.hypot(v-i,o-s);for(let p=0;p<m;p+=.3){const d=p/m,f=i+(v-i)*d,x=s+(o-s)*d;if(a()>.25+.5*Math.max(0,ne(f*.35,x*.35,9)))continue;const u=-.6+Math.pow(a(),1.6)*2.2,g=f+c*u+(a()-.5)*.25,_=x+l*u+(a()-.5)*.25;h(g,_,.08)||M.push({x:g,z:_,s:.4+a()*.4*(u<0?.6:1),h:(.35+a()*.45)*(u<0?.7:1)})}};n(e.minX,e.minZ,e.minX,e.maxZ,-1,0),n(e.minX,e.minZ,e.maxX,e.minZ,0,-1),n(e.maxX,e.minZ,e.maxX,e.maxZ,1,0)}const A=H||Q?Math.hypot(t.maxX,t.maxZ)-8:26;for(let e=0;e<900;e++){const n=a()*Math.PI*2,i=A+Math.pow(a(),2.2)*9,s=Math.cos(n)*i,v=1+Math.sin(n)*i;we(s/9,v/9,3,61)<.08+a()*.25||h(s,v)||M.push({x:s,z:v,s:.6+a()*.7,h:.4+a()*.7})}for(let e=0;e<400;e++){const n=a(),i=Math.min(I.length-2,Math.floor(n*(I.length-1))),s=n*(I.length-1)-i,[v,o]=I[i],[c,l]=I[i+1],m=v+(c-v)*s,p=o+(l-o)*s,d=a()<.5?-1:1,f=m+d*(1.9+a()*.8),x=p+(a()-.5)*.5;h(f,x)||M.push({x:f,z:x,s:.6+a()*.5,h:.35+a()*.45})}if(ee){const e=le(4242),n=ee.poly,i=ee.mud;for(let s=1;s<n.length-2;s++){const[v,o]=n[s],[c,l]=n[s+1],m=Math.hypot(c-v,l-o);let p=(l-o)/m,d=-(c-v)/m;fe((v+c)/2+p*.5,(o+l)/2+d*.5)>0&&(p=-p,d=-d);for(let f=-.6;f<m+.6;f+=.075){const x=f/m,u=v+(c-v)*x,g=o+(l-o)*x,_=.12+Math.pow(e(),1.5)*1.9+.35*ne(u*.6,g*.6,17),X=u+p*_+(e()-.5)*.25,U=g+d*_+(e()-.5)*.25;if(((X-i.x)/(i.rx+.25))**2+((U-i.z)/(i.rz+.25))**2<1||fe(X,U)>-.08||h(X,U,.3))continue;const oe=1-Math.min(1,_/2.2);M.push({x:X,z:U,s:.55+e()*.5,h:.62+e()*.55*(.5+oe)})}}}const y=new r.BufferGeometry,z=[],S=[],T=[],O=[];for(let e=0;e<3;e++){const n=e*Math.PI/3,i=Math.cos(n)*.5,s=Math.sin(n)*.5,v=z.length/3;z.push(-i,0,-s,i,0,s,i,1,s,-i,1,-s),S.push(0,0,1,0,1,1,0,1);for(let o=0;o<4;o++)T.push(0,1,0);O.push(v,v+1,v+2,v,v+2,v+3)}y.setAttribute("position",new r.Float32BufferAttribute(z,3)),y.setAttribute("uv",new r.Float32BufferAttribute(S,2)),y.setAttribute("normal",new r.Float32BufferAttribute(T,3)),y.setIndex(O);const N=Pe().map,B=new r.MeshStandardMaterial({map:N,alphaTest:.45,side:r.DoubleSide,roughness:.9,metalness:0,envMapIntensity:.3});B.alphaToCoverage=!0,B.onBeforeCompile=e=>{e.uniforms.uTime=pe.uTime,e.uniforms.uWind=pe.uWind,e.uniforms.uPush=Ae,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
uniform vec4 uPush;
`+De.replace("attribute float aSway;","")).replace("#include <project_vertex>",`
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
        #endif
        float bend = uv.y * uv.y;
        mvPosition.xyz += windOffset(mvPosition.xyz, bend * 0.22) + vec3(sin(uTime * 3.1 + mvPosition.x * 2.0), 0.0, cos(uTime * 2.7 + mvPosition.z * 2.0)) * 0.025 * bend;
        #ifdef USE_INSTANCING
        if (uPush.w > 0.5) { // (2026-10-22) la camioneta de Chiquito: las matas de abajo se acuestan para los costados
          vec3 base = instanceMatrix[3].xyz; vec2 dd = base.xz - uPush.xy; float pc = cos(uPush.z), ps = sin(uPush.z);
          float lx = dd.x * pc - dd.y * ps, lz = dd.x * ps + dd.y * pc;
          float k = (1.0 - smoothstep(0.85, 1.35, abs(lx))) * (1.0 - smoothstep(2.5, 3.1, abs(lz)));
          mvPosition.y = base.y + (mvPosition.y - base.y) * (1.0 - 0.82 * k);
          mvPosition.xz += vec2(pc, -ps) * sign(lx) * bend * k * 0.45;
        }
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`),e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
varying float vGH;`).replace("#include <uv_vertex>",`#include <uv_vertex>
vGH = uv.y;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying float vGH;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= 0.55 + 0.45 * smoothstep(0.0, 0.6, vGH);`).replace("#include <alphatest_fragment>",`
        #ifdef USE_ALPHATEST
        // cartas casi de canto (vistas de arriba: timelapse, cámara alta) se afinan: antes se veían como "V" oscuras
        { vec3 gN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
          diffuseColor.a *= mix(0.35, 1.0, smoothstep(0.1, 0.4, abs(dot(gN, normalize(vViewPosition))))); }
        diffuseColor.a = clamp((diffuseColor.a - alphaTest) / max(fwidth(diffuseColor.a), 1e-4) + 0.5, 0.0, 1.0);
        if (diffuseColor.a < 0.02) discard;
        #endif`),ze(e)},B.customProgramCacheKey=()=>"wildgrass";const P=new r.InstancedMesh(y,B,M.length),E=new r.Matrix4,k=new r.Quaternion,te=new r.Vector3,j=new r.Vector3,$=new r.Color;return M.forEach((e,n)=>{k.setFromAxisAngle(new r.Vector3(0,1,0),a()*Math.PI),j.set(e.x,Y(e.x,e.z)-.03,e.z),te.set(e.s*1.2,e.h,e.s*1.2),E.compose(j,k,te),P.setMatrixAt(n,E);const i=.75+a()*.45;P.setColorAt(n,$.setRGB(i*(1+(a()-.5)*.15),i,i*(.9+a()*.15)))}),P.instanceMatrix.needsUpdate=!0,P.instanceColor&&(P.instanceColor.needsUpdate=!0),P.castShadow=!1,P.receiveShadow=!0,P.frustumCulled=!1,P.name="wildGrass",P.renderOrder=ie,Z.add(P),P}export{I as DRIVE,ae as ROAD_W,R as ROAD_Z,Ae as WILD_PUSH,$e as buildTerrain};
