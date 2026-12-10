import*as a from"three";import{ART as b}from"../config.js";import{makeGrunge as k,makeDecal as B,makeDash as O,makeAtlas as T,makeTireText as W,makeGrille as z,makeSticker as A,makeRag as I,makeBungee as V,makeMarble as E,makeVinyl as H,makeBladeBlur as N,makePuff as j}from"./textures.js";const P=`
varying vec3 vObjPos;
varying vec3 vObjNrm;
attribute vec2 wear;
varying vec2 vWear;
`,F=`
varying vec3 vObjPos;
varying vec3 vObjNrm;
varying vec2 vWear;
uniform sampler2D uGrunge;
uniform vec4 uW4; // cantos (saltaduras/óxido en bordes), rugosidad del pulido, gastado hasta la chapa, brillo del pulido
#ifdef W_MAPH
uniform float uMapH;
#endif
uniform vec4 uW1; // óxido, rayones, mugre, polvo
uniform vec4 uW2; // altura del barro (local), caída del barro, barro, decoloración
uniform vec4 uW3; // chorreaduras, pasto pegado, las saltaduras muestran metal (0/1), relieve (m)
uniform vec3 uRustCol, uPrimerCol, uFadeCol, uMudCol, uGrassCol;
uniform float uScale;
#ifdef W_DECAL
uniform sampler2D uDecal;
uniform vec4 uDecalBox; // z0, z1, y0, y1 (espacio local)
uniform float uDecalX;
#endif
#ifdef W_VINYL
uniform sampler2D uVinyl;
uniform float uFoam;
#endif
vec3 wPerturb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDir ) {
  vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
  vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
  vec3 R1 = cross( vSigmaY, surf_norm );
  vec3 R2 = cross( surf_norm, vSigmaX );
  float fDet = dot( vSigmaX, R1 ) * faceDir;
  vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
  return normalize( abs( fDet ) * surf_norm - vGrad );
}
vec4 wTri( vec3 p, vec3 b ) {
  return texture2D( uGrunge, p.zy ) * b.x + texture2D( uGrunge, p.xz ) * b.y + texture2D( uGrunge, p.xy ) * b.z;
}
`,G=`
#include <color_fragment>
vec3 wN = normalize( vObjNrm );
vec3 wB = pow( abs( wN ), vec3( 4.0 ) ); wB /= ( wB.x + wB.y + wB.z );
vec3 wP = vObjPos * uScale;
vec4 wG1 = wTri( wP, wB );
vec4 wG2 = wTri( wP * 0.37 + vec3( 0.21, 0.53, 0.77 ), wB );
float wTop = smoothstep( 0.35, 0.95, wN.y );
float wSide = 1.0 - wB.y;
float wStk = ( texture2D( uGrunge, vec2( wP.z * 2.7, wP.y * 0.16 ) ).b * wB.x + texture2D( uGrunge, vec2( wP.x * 2.7 + 0.3, wP.y * 0.16 ) ).b * wB.z ) / max( wB.x + wB.z, 1e-3 );
float wStreak = smoothstep( 0.6, 0.85, wStk ) * wSide * uW3.x;
// cantos (vWear.x): las aristas pierden pintura y se oxidan primero; uso (vWear.y): manos y botas pulen
float wEdge = vWear.x * uW4.x;
float wPol = clamp( vWear.y, 0.0, 1.0 );
float wEdgeN = wEdge * smoothstep( 0.3, 0.7, wG1.g * 0.45 + wG2.r * 0.45 + wG1.a * 0.35 );
float wRust = smoothstep( 1.0 - uW1.x, 1.08 - uW1.x, wG2.r * 0.72 + wG1.r * 0.28 );
wRust = max( wRust, wEdgeN * smoothstep( 0.38, 0.6, wG1.r * 0.7 + wG2.a * 0.3 ) * min( 1.0, uW1.x * 2.5 ) );
float wChip = smoothstep( 0.5, 0.78, wG1.g ) * uW1.y * smoothstep( 0.3, 0.75, wG2.a );
wChip = max( wChip, smoothstep( 0.15, 0.45, wEdgeN ) * min( 1.0, uW1.y * 1.6 ) );
float wChipRust = wChip * smoothstep( 0.45, 0.62, wG1.r ) * min( 1.0, uW1.x * 3.0 );
float wMud = smoothstep( uW2.x, uW2.x - uW2.y, vObjPos.y ) * smoothstep( 0.4, 0.62, wG2.b * 0.75 + wG1.a * 0.35 ) * uW2.z;
float wDust = wTop * uW1.w * smoothstep( 0.2, 0.8, wG2.b * 0.7 + wG1.b * 0.3 ) * ( 1.0 - wPol );
float wGrime = ( wG1.b * 0.6 + wG2.b * 0.4 ) * uW1.z * ( 1.0 - 0.8 * wPol );
float wFade = uW2.w * ( 0.25 + 0.75 * wTop ) * mix( 0.5, 1.15, smoothstep( 0.25, 0.75, wG2.a * 0.6 + wG2.b * 0.4 ) ); // PULIDO: más manchones de pintura quemada
float wGrass = uW3.y * smoothstep( 0.8, 0.88, wG1.a * 0.7 + wG2.b * 0.4 ) * smoothstep( uW2.x + 0.15, uW2.x - 0.1, vObjPos.y );
float wThru = smoothstep( 0.42, 0.78, wPol * ( 0.55 + 0.75 * wG2.a ) + wG1.g * 0.15 ) * uW4.z;
vec3 wCol = diffuseColor.rgb;
wCol = mix( wCol, uFadeCol, clamp( wFade, 0.0, 1.0 ) );
wCol *= 1.0 - wGrime * 0.45;
float wDecalA = 0.0;
#ifdef W_DECAL
if ( abs( vObjPos.x ) > uDecalX && abs( wN.x ) > 0.55 ) {
  vec2 duv = vec2( ( vObjPos.z - uDecalBox.x ) / ( uDecalBox.y - uDecalBox.x ), ( vObjPos.y - uDecalBox.z ) / ( uDecalBox.w - uDecalBox.z ) );
  if ( vObjPos.x < 0.0 ) duv.x = 1.0 - duv.x;
  if ( duv.x > 0.0 && duv.x < 1.0 && duv.y > 0.0 && duv.y < 1.0 ) {
    vec4 dc = texture2D( uDecal, duv );
    wDecalA = dc.a * ( 1.0 - smoothstep( 0.3, 0.55, wG1.g ) ) * ( 1.0 - smoothstep( 0.62, 0.75, wG2.a * 0.6 + wG1.r * 0.5 ) );
    wCol = mix( wCol, dc.rgb * ( 0.82 + 0.18 * wG1.b ) * mix( vec3( 1.0 ), vec3( 1.0, 0.93, 0.82 ), wFade ), wDecalA );
  }
}
#endif
vec3 wBare = mix( uPrimerCol, vec3( 0.40, 0.39, 0.37 ), step( 0.55, wG1.a ) * uW3.z );
wCol = mix( wCol, wBare, wChip );
float wR = max( wRust, wChipRust );
wCol = mix( wCol, uRustCol * ( 0.55 + 0.9 * wG1.r ), wR );
wCol = mix( wCol, uRustCol * 0.75, wStreak * 0.55 * ( 1.0 - wR ) );
wCol = mix( wCol, mix( uPrimerCol, vec3( 0.47, 0.46, 0.44 ), smoothstep( 0.6, 0.9, wPol ) ), wThru * ( 1.0 - wR ) );
wCol *= 1.0 + wPol * uW4.w;
#ifdef W_VINYL
vec4 wV = texture2D( uVinyl, wP.zy * 0.8 ) * wB.x + texture2D( uVinyl, wP.xz * 0.8 ) * wB.y + texture2D( uVinyl, wP.xy * 0.8 ) * wB.z;
float wCrack = smoothstep( 0.25, 0.7, wV.r );
wCol = mix( wCol, wCol * 0.35 + vec3( 0.03 ), wCrack );
wCol = mix( wCol, vec3( 0.62, 0.52, 0.22 ), smoothstep( 0.3, 0.7, wV.g ) * uFoam );
wCol = mix( wCol, wCol * 1.6 + 0.02, wTop * smoothstep( 0.55, 0.85, wG2.a ) * 0.6 ); // brillo de gastado
#endif
wCol = mix( wCol, uMudCol * ( 0.75 + 0.5 * wG1.b ), wMud );
wCol = mix( wCol, uGrassCol * ( 0.65 + 0.7 * wG2.a ), wGrass );
wCol = mix( wCol, uMudCol * 1.35, wDust * 0.55 );
diffuseColor.rgb = wCol;
float wHeight = wR * ( 0.45 + 0.55 * wG1.r ) + wMud * 1.1 - wChip * 0.4 + wGrass * 0.9 + wG1.a * 0.06 * ( 1.0 - wPol ) + wStreak * 0.1 - wDecalA * 0.15 - wThru * 0.25;
#ifdef W_VINYL
wHeight -= wCrack * 0.9;
#endif
#ifdef W_MAPH
wHeight += dot( sampledDiffuseColor.rgb, vec3( 0.333 ) ) * uMapH;
#endif
`,D=`
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.95, max( wR, wMud ) );
roughnessFactor = mix( roughnessFactor, 0.38, wChip * uW3.z * ( 1.0 - wR ) );
roughnessFactor = mix( roughnessFactor, 0.35, wDecalA * 0.5 );
roughnessFactor = mix( roughnessFactor, uW4.y, wPol * ( 1.0 - wR ) );
roughnessFactor = mix( roughnessFactor, 0.32, wThru * ( 1.0 - wR ) * step( 0.6, wPol ) );
roughnessFactor = clamp( roughnessFactor + wDust * 0.3 + wGrime * 0.1 + wFade * 0.28 + ( wG2.a - 0.5 ) * 0.12, 0.04, 1.0 ); // PULIDO: lo quemado/polvoriento, mate
`,S=`
#include <metalnessmap_fragment>
metalnessFactor = mix( metalnessFactor, 0.0, max( wR, max( wMud, wDust * 0.6 ) ) );
metalnessFactor = mix( metalnessFactor, 0.8, wChip * uW3.z * ( 1.0 - wR ) );
metalnessFactor = mix( metalnessFactor, 0.75, wThru * ( 1.0 - wR ) * smoothstep( 0.6, 0.9, wPol ) * uW3.z );
`,R=`
#include <normal_fragment_maps>
normal = wPerturb( - vViewPosition, normal, vec2( dFdx( wHeight ), dFdy( wHeight ) ) * uW3.w, faceDirection );
`;function U(g){const h=new a.Scene,n=new a.SphereGeometry(10,48,24),o=new a.Color(6262724),i=new a.Color(13222058),v=new a.Color(3817762),d=new a.Color(16763015),r=new a.Vector3(b.sunDir.x,b.sunDir.y,b.sunDir.z).normalize(),p=n.attributes.position,M=new Float32Array(p.count*3),f=new a.Color,m=new a.Vector3;for(let e=0;e<p.count;e++){m.set(p.getX(e),p.getY(e),p.getZ(e)).normalize(),m.y>=0?f.copy(i).lerp(o,Math.pow(m.y,.55)):f.copy(i).lerp(v,Math.min(1,Math.pow(-m.y,.4)*1.3));const s=Math.max(0,m.dot(r));f.lerp(d,Math.pow(s,4)*.5*(m.y>-.05?1:0)),M[e*3]=f.r,M[e*3+1]=f.g,M[e*3+2]=f.b}n.setAttribute("color",new a.BufferAttribute(M,3)),h.add(new a.Mesh(n,new a.MeshBasicMaterial({vertexColors:!0,side:a.BackSide})));const x=new a.Mesh(new a.SphereGeometry(.5,16,8),new a.MeshBasicMaterial({color:new a.Color(b.sunColor).multiplyScalar(18)}));x.position.copy(r).multiplyScalar(9),h.add(x);const t=new a.PMREMGenerator(g),w=t.fromScene(h,.02);return t.dispose(),n.dispose(),w.texture}const _=new Map,c=(g,h)=>{let n=_.get(g);return n||(n=h(),_.set(g,n)),n};function K(g,{zt:h=!1}={}){const n=c("grunge",k),o=c("env",()=>U(g)),i=[],v=[],d=e=>new a.Color(e);function r(e){const s=new a.MeshStandardMaterial({color:e.color,roughness:e.rough??.6,metalness:e.metal??0,envMap:o,envMapIntensity:e.env??.8,map:e.map||null,side:e.side||a.FrontSide,vertexColors:!!e.vertexColors,alphaTest:e.alphaTest??0,transparent:!!e.transparent,depthWrite:!e.transparent,polygonOffset:!!e.polyOffset,polygonOffsetFactor:e.polyOffset?-2:0,polygonOffsetUnits:e.polyOffset?-2:0});s.defaultAttributeValues={wear:[0,0]},e.bumpMap&&(s.bumpMap=e.bumpMap,s.bumpScale=e.bumpScale??1);const u={uGrunge:{value:n},uW1:{value:new a.Vector4(e.rust??.2,e.scratch??.4,e.grime??.4,e.dust??.5)},uW2:{value:new a.Vector4(e.mudY??.42,e.mudFade??.25,e.mud??.8,e.fade??.3)},uW3:{value:new a.Vector4(e.streak??.4,e.grass??.4,e.chipMetal??1,e.bump??.003)},uW4:{value:new a.Vector4(e.edge??0,e.polRough??.3,e.wearThru??0,e.polBright??0)},uMapH:{value:e.mapH??0},uRustCol:{value:d(e.rustCol??6960408)},uPrimerCol:{value:d(e.primer??9211783)},uFadeCol:{value:d(e.fadeCol??11034964)},uMudCol:{value:d(e.mudCol??5654063)},uGrassCol:{value:d(e.grassCol??7306540)},uScale:{value:e.scale??1.4}};e.decal&&(u.uDecal={value:e.decal.tex},u.uDecalBox={value:new a.Vector4(...e.decal.box)},u.uDecalX={value:e.decal.minX}),e.vinyl&&(u.uVinyl={value:e.vinyl},u.uFoam={value:e.foam??1});const C=(e.decal?`#define W_DECAL
`:"")+(e.vinyl?`#define W_VINYL
`:"")+(e.mapH?`#define W_MAPH
`:"");return s.onBeforeCompile=l=>{Object.assign(l.uniforms,u),l.vertexShader=l.vertexShader.replace("#include <common>",`#include <common>
`+P).replace("#include <begin_vertex>",`#include <begin_vertex>
vObjPos = transformed; vObjNrm = objectNormal; vWear = wear;`),l.fragmentShader=C+l.fragmentShader.replace("#include <common>",`#include <common>
`+F).replace("#include <color_fragment>",G).replace("#include <roughnessmap_fragment>",D).replace("#include <metalnessmap_fragment>",S).replace("#include <normal_fragment_maps>",R)},s.customProgramCacheKey=()=>"cpMowerW"+C.length+(e.decal?"D":"")+(e.vinyl?"V":"")+(e.mapH?"H":""),s.userData.w=u,!e.map&&!e.decal&&!e.vinyl&&!e.mapH&&!e.bumpMap&&!e.transparent&&!e.alphaTest&&!e.polyOffset&&!e.side&&!e.vertexColors&&(s.userData.uni=v.length,v.push(s)),i.push(s),s}const p={color:b.mowerPaint,rough:.57,metal:.04,rust:.2,scratch:.45,grime:.45,dust:.42,mudY:.42,mudFade:.22,mud:.85,fade:.26,fadeCol:8667962,streak:.75,grass:.5,chipMetal:1,bump:.003,env:.5},M=c("Decal",B),f=c("Vinyl",H),m=c("Atlas",T),x={color:1513238,rough:.9,metal:0,rust:0,scratch:.08,grime:.25,dust:.75,mudY:.3,mudFade:.6,mud:.55,fade:.35,fadeCol:4013113,primer:2763306,chipMetal:0,streak:0,grass:.18,grassCol:7170611,bump:.003,env:.4},t={env:o,grunge:n,paint:r({...p,edge:.9,wearThru:1,polRough:.3}),hood:r({...p,rust:.16,scratch:.34,edge:.75,decal:{tex:M,box:[-.83,-1.19,.555,.655],minX:.2}}),deckPaint:r({...p,rust:.42,scratch:.7,mudY:.2,mudFade:.18,mud:1,grass:1,fade:.35,dust:.9,scale:1.7,edge:1}),black:r({color:1907999,rough:.6,metal:0,rust:.05,scratch:.35,grime:.45,dust:.85,mud:.7,fade:.25,fadeCol:5657935,primer:5000008,chipMetal:0,streak:.15,bump:.002,edge:.6,polRough:.35,polBright:.5}),frame:r({color:2302757,rough:.55,metal:.1,rust:.4,scratch:.5,grime:.55,dust:.6,mud:.9,mudY:.5,fade:.2,fadeCol:4868678,streak:.6,bump:.004,edge:1}),steel:r({color:9408136,rough:.42,metal:.85,rust:.38,scratch:.2,grime:.55,dust:.4,mud:.6,fade:0,streak:.5,chipMetal:1,bump:.003,env:1}),alu:r({color:6184796,rough:.6,metal:.6,rust:.05,scratch:.2,grime:.7,dust:.5,mud:.8,mudY:.45,fade:0,chipMetal:1,bump:.002}),cream:r({color:10128230,rough:.62,metal:.05,rust:.5,scratch:.6,grime:.85,dust:.6,mudY:.06,mudFade:.2,mud:.9,fade:.15,fadeCol:10720368,streak:.6,bump:.003,env:.5,scale:4.2,edge:.8}),chrome:r({color:13224388,rough:.24,metal:1,rust:.12,scratch:.2,grime:.35,dust:.3,mud:.2,fade:0,chipMetal:1,bump:.0015,env:1.2}),rubber:r({...x,polRough:.5,polBright:.6}),tire:r({...x,color:2763304,map:c("TireText",W),mapH:.9,bump:.0035,scale:3.2,mud:.85,mudFade:.5,mudCol:6181440,dust:.95,grass:.38,fade:.45,fadeCol:4604991}),rubberClean:r({color:1579032,rough:.75,metal:0,rust:0,scratch:.1,grime:.4,dust:.3,mud:0,fade:.2,fadeCol:3881527,primer:3355443,chipMetal:0,streak:0,grass:0,bump:.0015,env:.5}),grip:r({color:1381653,rough:.55,metal:0,rust:0,scratch:.25,grime:.6,dust:.25,mud:0,fade:.22,fadeCol:4077618,primer:3813417,chipMetal:0,streak:0,grass:0,bump:.002,env:.6,vinyl:f,foam:0,scale:5.5,polRough:.22,polBright:.55}),vinyl:r({color:1315860,rough:.36,metal:0,rust:0,scratch:.15,grime:.5,dust:.45,mud:0,fade:.35,fadeCol:3814961,primer:3025446,chipMetal:0,streak:0,grass:.3,mudY:.75,bump:.0025,vinyl:f,scale:2.2,env:.75}),yellow:r({color:14260756,rough:.42,metal:0,rust:0,scratch:.3,grime:.6,dust:.3,mud:0,fade:.3,fadeCol:13215077,primer:7035450,chipMetal:0,streak:0,grass:0,bump:.001}),tape:r({color:8224636,rough:.6,metal:.3,rust:0,scratch:.1,grime:.8,dust:.6,mud:0,fade:0,chipMetal:0,streak:0,grass:0,bump:.002}),wire:r({color:9051154,rough:.5,metal:0,rust:0,scratch:.1,grime:.5,dust:.4,mud:0,fade:.2,chipMetal:0,streak:0,grass:0,bump:.001}),blackClean:r({color:1776413,rough:.5,metal:0,rust:0,scratch:.3,grime:.5,dust:.25,mud:0,grass:0,fade:.25,fadeCol:5065542,primer:5000008,chipMetal:0,streak:0,bump:.0015,edge:.5,polRough:.3,polBright:.4}),dash:r({color:16777215,map:c("Dash",O),rough:.66,metal:0,rust:0,scratch:.12,grime:.3,dust:.7,mud:0,fade:.08,fadeCol:7828330,primer:3947580,chipMetal:0,streak:0,grass:0,bump:.0012,env:.6,scale:3}),decal:r({color:16777215,map:m,alphaTest:.45,polyOffset:!0,rough:.45,metal:0,rust:0,scratch:.25,grime:.35,dust:.35,mud:.6,fade:.18,fadeCol:14207144,primer:8007720,chipMetal:0,streak:.2,grass:.3,bump:.002,env:.6}),chromeClean:r({color:12895422,rough:.26,metal:1,rust:.1,scratch:.25,grime:.45,dust:.1,mud:0,grass:0,fade:0,chipMetal:1,streak:0,bump:.001,env:1.2}),...h?{ztPaint:r({...p,color:14263572,fadeCol:14205562,primer:9079424,rust:.12,scratch:.35,edge:.8,wearThru:1,polRough:.3}),ztDeck:r({...p,color:13211152,fadeCol:13217898,rust:.38,scratch:.7,mudY:.2,mudFade:.18,mud:1,grass:1,fade:.3,dust:.9,scale:1.7,edge:1}),ztFrame:r({color:2105378,rough:.52,metal:.12,rust:.2,scratch:.5,grime:.5,dust:.55,mud:.75,mudY:.26,mudFade:.18,fade:.2,fadeCol:4868678,primer:5920850,streak:.4,bump:.004,edge:.85,chipMetal:1,polRough:.3,polBright:.6}),ztOrange:r({color:12866076,rough:.42,metal:0,rust:0,scratch:.35,grime:.6,dust:.45,mud:.2,fade:.25,fadeCol:12618336,primer:7031354,chipMetal:0,streak:0,grass:0,bump:.001}),ztAmber:r({color:13208090,rough:.18,metal:0,rust:0,scratch:.05,grime:.3,dust:.2,mud:0,fade:0,chipMetal:0,streak:0,grass:0,bump:5e-4,env:1.1}),ztTire:r({...x,color:2763304,map:c("ZtTireText",()=>W(["TROMPO","TURF TRAC","22x10.50-12","4 PLY  TUBELESS"])),mapH:.9,bump:.0035,scale:3.2,mud:.85,mudFade:.5,mudCol:6181440,dust:.95,grass:.38,fade:.45,fadeCol:4604991})}:{},steelClean:r({color:9408136,rough:.4,metal:.85,rust:.2,scratch:.2,grime:.5,dust:.2,mud:0,grass:0,fade:0,streak:.2,chipMetal:1,bump:.002,env:1}),marble:new a.MeshStandardMaterial({map:c("Marble",E),roughness:.22,metalness:0,envMap:o,envMapIntensity:1}),lens:new a.MeshStandardMaterial({color:15920863,roughness:.12,metalness:.1,envMap:o,envMapIntensity:1.4}),lensDark:new a.MeshStandardMaterial({color:10130308,roughness:.3,metalness:.2,envMap:o,envMapIntensity:1}),reflector:new a.MeshStandardMaterial({color:7998474,roughness:.22,metalness:.1,emissive:1704450,envMap:o,envMapIntensity:1.2}),glass:new a.MeshStandardMaterial({color:987152,roughness:.04,metalness:0,envMap:o,envMapIntensity:1.8,transparent:!0,opacity:.28,depthWrite:!1}),stain:new a.MeshStandardMaterial({map:m,transparent:!0,depthWrite:!1,roughness:.32,metalness:0,envMap:o,envMapIntensity:.9,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),lamp:new a.MeshStandardMaterial({color:9053202,map:m,emissive:16734750,emissiveMap:m,emissiveIntensity:0,roughness:.15,metalness:0,envMap:o,envMapIntensity:1.3}),needle:new a.MeshStandardMaterial({color:15226396,roughness:.45,metalness:0,envMap:o,envMapIntensity:.6}),grille:new a.MeshStandardMaterial({map:c("Grille",z),roughness:.7,metalness:.3,envMap:o,envMapIntensity:.6}),rag:new a.MeshStandardMaterial({map:c("Rag",I),roughness:.95,metalness:0,side:a.DoubleSide,envMap:o,envMapIntensity:.4}),bungee:new a.MeshStandardMaterial({map:c("Bungee",V),roughness:.75,metalness:0,envMap:o,envMapIntensity:.5}),clump:new a.MeshStandardMaterial({vertexColors:!0,roughness:.95,metalness:0,envMap:o,envMapIntensity:.3}),blur:new a.MeshBasicMaterial({map:c("BladeBlur",N),transparent:!0,depthWrite:!1,opacity:0,side:a.DoubleSide,forceSinglePass:!0}),puff:new a.MeshBasicMaterial({map:c("Puff",j),transparent:!0,depthWrite:!1,color:9079432,opacity:.5}),sticker:e=>new a.MeshStandardMaterial({map:c("sticker:"+e,()=>A(e)),alphaTest:.35,roughness:.55,metalness:0,side:a.DoubleSide,envMap:o,envMapIntensity:.6,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})};for(const e of["marble","lens","lensDark","reflector","glass","grille","rag","bungee","clump","stain","lamp","needle"])i.push(t[e]);Object.assign(t,Y(v,n,o)),i.push(t.uni),t.bungee.map.repeat.set(6,1),t.all=i,h&&(t.ztMapped=e=>{if(!e.map&&!e.decal&&!e.vinyl)throw new Error("ztMapped: sin textura");return r(e)}),t.mapped=e=>{if(!e.map&&!e.decal&&!e.vinyl)throw new Error("mapped: sin textura");return r(e)};let w=!0;return t.syncEnv=e=>{const s=!e.environment;if(s!==w){w=s;for(const u of i)u.envMap=s?o:null,u.needsUpdate=!0}},t}const y=11;function Y(g,h,n){const o=Math.max(1,g.length),i=new Float32Array(y*o*4),v=(t,w,e,s,u,C)=>{const l=(t*y+w)*4;i[l]=e,i[l+1]=s,i[l+2]=u,i[l+3]=C};g.forEach((t,w)=>{const e=t.userData.w;v(w,0,t.color.r,t.color.g,t.color.b,t.roughness),v(w,1,t.metalness,t.envMapIntensity,e.uScale.value,0);const s=(C,l)=>v(w,C,l.x,l.y,l.z,l.w);s(2,e.uW1.value),s(3,e.uW2.value),s(4,e.uW3.value),s(5,e.uW4.value);const u=(C,l)=>v(w,C,l.r,l.g,l.b,0);u(6,e.uRustCol.value),u(7,e.uPrimerCol.value),u(8,e.uFadeCol.value),u(9,e.uMudCol.value),u(10,e.uGrassCol.value)});const d=new a.DataTexture(i,y,o,a.RGBAFormat,a.FloatType);d.minFilter=d.magFilter=a.NearestFilter,d.generateMipmaps=!1,d.needsUpdate=!0;const r=new a.MeshStandardMaterial({color:16777215,roughness:1,metalness:0,envMap:n,envMapIntensity:1});r.name="mower_uni";const p={uGrunge:{value:h},uWP:{value:d}},M=F.replace(/uniform (vec4 uW[1-4];)/g,"$1").replace("uniform vec3 uRustCol, uPrimerCol, uFadeCol, uMudCol, uGrassCol;","vec3 uRustCol, uPrimerCol, uFadeCol, uMudCol, uGrassCol;").replace("uniform float uScale;",`float uScale;
uniform highp sampler2D uWP;
varying float vMid;`),f=`
{
  int wi = int( vMid + 0.5 );
  vec4 t0 = texelFetch( uWP, ivec2( 0, wi ), 0 ), t1 = texelFetch( uWP, ivec2( 1, wi ), 0 );
  diffuse = t0.rgb; roughness = t0.a; metalness = t1.x; uScale = t1.z;
  #ifdef USE_ENVMAP
  envMapIntensity = t1.y;
  #endif
  uW1 = texelFetch( uWP, ivec2( 2, wi ), 0 ); uW2 = texelFetch( uWP, ivec2( 3, wi ), 0 );
  uW3 = texelFetch( uWP, ivec2( 4, wi ), 0 ); uW4 = texelFetch( uWP, ivec2( 5, wi ), 0 );
  uRustCol = texelFetch( uWP, ivec2( 6, wi ), 0 ).rgb; uPrimerCol = texelFetch( uWP, ivec2( 7, wi ), 0 ).rgb;
  uFadeCol = texelFetch( uWP, ivec2( 8, wi ), 0 ).rgb; uMudCol = texelFetch( uWP, ivec2( 9, wi ), 0 ).rgb;
  uGrassCol = texelFetch( uWP, ivec2( 10, wi ), 0 ).rgb;
}
#include <clipping_planes_fragment>
`;r.onBeforeCompile=t=>{Object.assign(t.uniforms,p),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
`+P+`attribute float aMid;
varying float vMid;
`).replace("#include <begin_vertex>",`#include <begin_vertex>
vObjPos = transformed; vObjNrm = objectNormal; vWear = wear; vMid = aMid;`),t.fragmentShader=t.fragmentShader.replace("uniform vec3 diffuse;","vec3 diffuse;").replace("uniform float roughness;","float roughness;").replace("uniform float metalness;","float metalness;").replace("#include <envmap_common_pars_fragment>",a.ShaderChunk.envmap_common_pars_fragment.replace("uniform float envMapIntensity;","float envMapIntensity;")).replace("#include <common>",`#include <common>
`+M).replace("#include <clipping_planes_fragment>",f).replace("#include <color_fragment>",G).replace("#include <roughnessmap_fragment>",D).replace("#include <metalnessmap_fragment>",S).replace("#include <normal_fragment_maps>",R)},r.customProgramCacheKey=()=>"cpMowerUni",r.userData.uniMats=g;const m={value:1},x=new a.MeshDepthMaterial({depthPacking:a.RGBADepthPacking});return x.onBeforeCompile=t=>{t.uniforms.uMinCast=m,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute float aCast;
uniform float uMinCast;`).replace("#include <project_vertex>",`#include <project_vertex>
if ( aCast < uMinCast ) gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 );`)},x.customProgramCacheKey=()=>"cpMowerUniDepth",{uni:r,uniDepth:x,setUniCast:t=>{m.value=t?2:1}}}export{K as createMaterials};
