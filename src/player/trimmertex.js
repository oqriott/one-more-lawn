import*as p from"three";import{makeRng as y}from"../util/math.js";import{T as u,T2 as T,onLangChange as L}from"../i18n.js";function E(e,s){const t=y(s),i=new Float32Array(e*e);for(let f=0;f<e*e;f++)i[f]=t();return i}function D(e,s,t,i){const f=t*s,c=i*s,d=Math.floor(f),a=Math.floor(c);let l=f-d,o=c-a;l=l*l*(3-2*l),o=o*o*(3-2*o);const r=(d%s+s)%s,n=(a%s+s)%s,m=(r+1)%s,h=(n+1)%s,g=e[n*s+r],v=e[n*s+m],A=e[h*s+r],R=e[h*s+m];return g+(v-g)*l+(A+(R-A)*l-(g+(v-g)*l))*o}function x(e,s,t,i,f=.5){const c=new Float32Array(e*e),d=[];for(let l=0;l<t;l++)d.push(E(s<<l,i+l*31));let a=0;for(let l=0,o=1;l<t;l++,o*=f)a+=o;for(let l=0;l<e;l++)for(let o=0;o<e;o++){let r=0,n=1;for(let m=0;m<t;m++)r+=n*D(d[m],s<<m,o/e,l/e),n*=f;c[l*e+o]=r/a}return c}let C=null;function N(){if(C)return C;const e=256,s=x(e,4,5,501,.55),t=x(e,8,4,533,.5),i=x(e,32,2,577,.5),f=document.createElement("canvas");f.width=f.height=e;const c=f.getContext("2d");c.fillStyle="#000",c.fillRect(0,0,e,e);const d=y(77);c.lineCap="round";for(let n=0;n<170;n++){const m=d()*e,h=d()*e,g=d()<.65?d()*.5-.25:d()*Math.PI,v=4+d()*d()*60,A=.25+d()*.75,R=.4+d()*1.1;for(const O of[-e,0,e])for(const w of[-e,0,e])c.strokeStyle=`rgba(255,255,255,${A})`,c.lineWidth=R,c.beginPath(),c.moveTo(m+O,h+w),c.lineTo(m+O+Math.cos(g)*v,h+w+Math.sin(g)*v),c.stroke()}for(let n=0;n<40;n++){const m=d()*e,h=d()*e,g=1+d()*4;c.fillStyle=`rgba(255,255,255,${.5+d()*.5})`;for(const v of[-e,0,e])for(const A of[-e,0,e])c.beginPath(),c.ellipse(m+v,h+A,g,g*(.5+d()*.5),d()*3,0,Math.PI*2),c.fill()}const a=c.getImageData(0,0,e,e).data,l=new Uint8Array(e*e*4),o=n=>Math.max(0,Math.min(255,n));for(let n=0;n<e*e;n++)l[n*4]=o((s[n]-.18)/.64*255),l[n*4+1]=a[n*4],l[n*4+2]=o((t[n]-.2)/.6*255),l[n*4+3]=o((i[n]-.15)/.7*255);const r=new p.DataTexture(l,e,e,p.RGBAFormat);return r.wrapS=r.wrapT=p.RepeatWrapping,r.magFilter=p.LinearFilter,r.minFilter=p.LinearMipmapLinearFilter,r.generateMipmaps=!0,r.anisotropy=4,r.needsUpdate=!0,C=r,r}const _=`
attribute vec2 wear;
varying vec3 tObj;
varying vec3 tNrm;
varying vec2 tWear;
`,W=`
varying vec3 tObj;
varying vec3 tNrm;
varying vec2 tWear;
uniform sampler2D tGr;
uniform vec4 tA; // mugre, rayones, sol, relieve (m)
uniform vec4 tB; // tierra, pasto, variación de rugosidad, escala
uniform vec4 tC; // rugosidad del pulido, brillo del pulido, metal de los rayones, polvo
uniform vec3 tDirtCol, tGrassCol, tScrCol;
vec4 tTri( vec3 p, vec3 b ) {
  return texture2D( tGr, p.zy ) * b.x + texture2D( tGr, p.xz ) * b.y + texture2D( tGr, p.xy ) * b.z;
}
vec3 tPerturb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDir ) {
  vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
  vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
  vec3 R1 = cross( vSigmaY, surf_norm );
  vec3 R2 = cross( surf_norm, vSigmaX );
  float fDet = dot( vSigmaX, R1 ) * faceDir;
  vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
  return normalize( abs( fDet ) * surf_norm - vGrad );
}
`,U=`
#include <color_fragment>
vec3 tn = normalize( tNrm );
vec3 tb = pow( abs( tn ), vec3( 4.0 ) ); tb /= ( tb.x + tb.y + tb.z );
vec3 tp = tObj * tB.w;
vec4 tg1 = tTri( tp, tb );
vec4 tg2 = tTri( tp * 0.29 + vec3( 0.17, 0.41, 0.73 ), tb );
float tPol = clamp( tWear.y, 0.0, 1.0 );
float tTop = smoothstep( 0.2, 0.9, tn.y );
float tGrime = ( tg1.b * 0.6 + tg2.b * 0.4 ) * tA.x * ( 1.0 - 0.85 * tPol );
float tScr = smoothstep( 0.3, 0.85, tg1.g ) * tA.y * ( 1.0 - 0.4 * tPol );
float tFade = tA.z * ( 0.35 + 0.65 * tTop ) * smoothstep( 0.15, 0.85, tg2.a * 0.5 + tg2.r * 0.5 );
float tZone = clamp( tWear.x, 0.0, 1.0 );
float tDirt = smoothstep( 0.35, 0.75, tg2.r * 0.6 + tg1.b * 0.5 + tZone * 0.35 - 0.2 ) * tZone * tB.x;
float tGrass = smoothstep( 0.55, 0.85, tg1.a * 0.45 + tg1.b * 0.35 + tg2.a * 0.3 + tZone * 0.25 - 0.1 ) * tZone * tB.y;
vec3 tc = diffuseColor.rgb;
float tLum = dot( tc, vec3( 0.333 ) );
tc = mix( tc, mix( vec3( tLum ), tc, 0.55 ) * 1.35 + 0.025, clamp( tFade, 0.0, 1.0 ) );
tc *= 1.0 - tGrime * 0.5;
tc = mix( tc, tScrCol * ( 0.7 + 0.5 * tg1.a ), tScr * 0.75 );
tc = mix( tc, tDirtCol * ( 0.65 + 0.7 * tg1.b ), tDirt );
tc = mix( tc, tGrassCol * ( 0.55 + 0.9 * tg2.a ), tGrass );
float tDust = tTop * smoothstep( 0.35, 0.75, tg2.b * 0.6 + tg1.a * 0.5 ) * clamp( tZone * 1.6, 0.0, 1.0 ) * tC.w * ( 1.0 - tPol );
tc = mix( tc, tDirtCol * 1.75, tDust * 0.7 );
tc *= 1.0 + tPol * tC.y;
diffuseColor.rgb = tc;
float tH = tDirt * 1.0 + tGrass * 1.3 + tg1.a * 0.12 * ( 1.0 - tPol ) - tScr * 0.35 + tg2.b * 0.08;
`,H=`
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, tC.x, tPol );
roughnessFactor += ( tg1.a - 0.5 ) * tB.z + ( tg2.r - 0.5 ) * tB.z * 0.6 + tGrime * 0.12 + tFade * 0.18;
roughnessFactor = mix( roughnessFactor, 0.35 + 0.4 * ( 1.0 - tC.z ), tScr * 0.6 );
roughnessFactor = mix( roughnessFactor, 0.97, max( max( tDirt, tGrass * 0.85 ), tDust * 0.8 ) );
roughnessFactor = clamp( roughnessFactor, 0.05, 1.0 );
`,$=`
#include <metalnessmap_fragment>
metalnessFactor = mix( metalnessFactor, tC.z, tScr * 0.8 );
metalnessFactor = mix( metalnessFactor, 0.0, max( tDirt, max( tGrass, tGrime * 0.3 ) ) );
`,z=`
#include <normal_fragment_maps>
normal = tPerturb( - vViewPosition, normal, vec2( dFdx( tH ), dFdy( tH ) ) * tA.w, faceDirection );
`;function V(e={}){const s=new p.MeshStandardMaterial({color:e.color??16777215,roughness:e.rough??.6,metalness:e.metal??0,vertexColors:e.vertexColors??!0,map:e.map||null,alphaTest:e.alphaTest??0,envMapIntensity:e.env??1,polygonOffset:!!e.polyOffset,polygonOffsetFactor:e.polyOffset?-2:0,polygonOffsetUnits:e.polyOffset?-2:0,side:e.side||p.FrontSide});s.defaultAttributeValues={wear:[0,0]};const t=f=>new p.Color(f),i={tGr:{value:N()},tA:{value:new p.Vector4(e.grime??.45,e.scratch??.35,e.fade??.25,e.bump??.0012)},tB:{value:new p.Vector4(e.dirt??.9,e.grass??.8,e.roughVar??.15,e.scale??9)},tC:{value:new p.Vector4(e.polRough??.32,e.polBright??.25,e.scrMetal??0,e.dust??.6)},tDirtCol:{value:t(e.dirtCol??5917237)},tGrassCol:{value:t(e.grassCol??6122028)},tScrCol:{value:t(e.scrCol??9078656)}};return s.onBeforeCompile=f=>{Object.assign(f.uniforms,i),f.vertexShader=f.vertexShader.replace("#include <common>",`#include <common>
`+_).replace("#include <begin_vertex>",`#include <begin_vertex>
tObj = transformed; tNrm = objectNormal; tWear = wear;`),f.fragmentShader=f.fragmentShader.replace("#include <common>",`#include <common>
`+W).replace("#include <color_fragment>",U).replace("#include <roughnessmap_fragment>",H).replace("#include <metalnessmap_fragment>",$).replace("#include <normal_fragment_maps>",z)},s.customProgramCacheKey=()=>"cpToolGrime",s.userData.grime=i,s}function Z(e,s,t){const i=new p.Color(e);return new p.ShaderMaterial({transparent:!0,depthWrite:!1,side:p.DoubleSide,uniforms:{uAng:{value:0},uGhost:{value:0},uSmear:{value:.3},uOp:{value:0},uCol:{value:i},uR:{value:new p.Vector2(s,t)},uSeed:{value:0}},vertexShader:`
      varying vec2 vP;
      void main() { vP = vec2( position.x, -position.z ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,fragmentShader:`
      varying vec2 vP;
      uniform float uAng, uGhost, uSmear, uOp, uSeed;
      uniform vec3 uCol;
      uniform vec2 uR;
      const float TAU = 6.28318530718;
      float h1( float n ) { return fract( sin( n * 91.345 + uSeed ) * 43758.5453 ); }
      void main() {
        float r = length( vP );
        float a = atan( vP.y, vP.x );
        float t = clamp( ( r - uR.x ) / ( uR.y - uR.x ), 0.0, 1.0 );
        float lag = t * t * 0.35;            // los hilos se curvan para atrás hacia la punta
        float s = 0.0, g = 0.0;
        for ( int k = 0; k < 2; k++ ) {
          float d = mod( uAng - lag + float( k ) * 3.14159265 - a, TAU );
          s += exp( - d / max( uSmear, 1e-3 ) );
          float dg = mod( uGhost - lag * 1.6 + float( k ) * 3.14159265 - a, TAU );
          g += exp( - dg / 0.3 ) + exp( - ( TAU - dg ) / 0.08 );
        }
        s /= 1.0 + uSmear * 0.9;
        float full = smoothstep( 0.6, 3.0, uSmear );
        float ring = 0.7 + 0.3 * h1( floor( r * 480.0 ) );          // el hilo no pasa siempre por el mismo radio
        float radial = smoothstep( 0.0, 0.08, t ) * ( 1.0 - smoothstep( 0.93, 1.0, t ) ) * ( 0.3 + 0.7 * t );
        float tip = exp( - pow( ( t - 0.955 ) / 0.028, 2.0 ) );     // la punta deshilachada marca un anillo
        float al = s * ring * radial * ( 1.0 - 0.4 * full ) + g * ring * radial * 0.22 * full + tip * 0.25 * full;
        al = clamp( al * uOp, 0.0, 0.7 );
        vec3 c = mix( uCol, vec3( 1.0, 0.9, 0.75 ), 0.3 ) * ( 0.75 + 0.35 * t );
        gl_FragColor = vec4( c, al );
        #include <colorspace_fragment>
      }`})}const F={shaftBrand:[0,0,1024,140],sideBrand:[0,148,384,256],warn:[392,148,192,448],badge:[592,148,240,240],stop:[840,148,176,88],choke:[840,244,88,88],tank:[936,244,80,160],guard:[592,396,400,168],mix:[0,412,384,150],model:[0,570,384,96],gauge:[392,604,192,96]};function q(e,s=1024){const[t,i,f,c]=F[e];return[t/s,1-(i+c)/s,f/s,c/s]}function M(e,s,t){e.save(),e.scale(s,s),e.fillStyle=t,e.beginPath(),e.moveTo(-1,-.05),e.bezierCurveTo(-.7,-.45,-.35,-.35,-.12,-.12),e.lineTo(-.05,-.32),e.quadraticCurveTo(.05,-.42,.14,-.3),e.lineTo(.22,-.28),e.lineTo(.14,-.2),e.lineTo(.1,-.1),e.bezierCurveTo(.35,-.35,.72,-.42,1,-.12),e.bezierCurveTo(.7,-.1,.4,.05,.12,.12),e.lineTo(.2,.5),e.lineTo(0,.42),e.lineTo(-.2,.5),e.lineTo(-.12,.12),e.bezierCurveTo(-.4,.05,-.7,-.05,-1,-.05),e.closePath(),e.fill(),e.restore()}function S(e,s,t,i,f,c,d='Impact, "Arial Black", sans-serif',a="900",l=0){if(e.save(),e.translate(t,i),e.scale(c,1),e.font=`${a} ${f}px ${d}`,e.textAlign="center",e.textBaseline="middle",l){const o=e.measureText(s).width*c;o>l&&e.scale(l/o,1)}e.fillText(s,0,0),e.restore()}function b(e,[s,t,i,f],c,d={}){e.save(),e.beginPath(),e.rect(s,t,i,f),e.clip(),e.globalCompositeOperation="source-atop",e.fillStyle=`rgba(235,225,200,${d.fade??.12})`,e.fillRect(s,t,i,f);for(let a=0;a<(d.dirt??60);a++){const l=s+c()*i,o=t+c()*f,r=2+c()*c()*22,n=e.createRadialGradient(l,o,0,l,o,r);n.addColorStop(0,`rgba(70,55,35,${.12+c()*.25})`),n.addColorStop(1,"rgba(70,55,35,0)"),e.fillStyle=n,e.fillRect(l-r,o-r,r*2,r*2)}e.globalCompositeOperation="destination-out",e.lineCap="round";for(let a=0;a<(d.scratches??40);a++){const l=s+c()*i,o=t+c()*f,r=(c()-.5)*.8+(c()<.3?Math.PI/2:0),n=5+c()*c()*i*.5;e.strokeStyle=`rgba(0,0,0,${.5+c()*.5})`,e.lineWidth=.6+c()*1.8,e.beginPath(),e.moveTo(l,o),e.lineTo(l+Math.cos(r)*n,o+Math.sin(r)*n),e.stroke()}for(let a=0;a<(d.chips??5);a++){const l=Math.floor(c()*4),o=l===0?s:l===1?s+i:s+c()*i,r=l===2?t:l===3?t+f:t+c()*f,n=(.04+c()*.12)*Math.min(i,f);e.fillStyle="#000",e.beginPath();for(let m=0;m<10;m++){const h=m/10*Math.PI*2,g=n*(.5+c()*.7);e.lineTo(o+Math.cos(h)*g,r+Math.sin(h)*g)}e.closePath(),e.fill()}for(let a=0;a<(d.pits??140);a++)e.fillStyle=`rgba(0,0,0,${.3+c()*.7})`,e.fillRect(s+c()*i,t+c()*f,1+c()*2,1+c()*1.5);e.restore()}function P(e,s,t,i,f,c){e.save(),e.globalCompositeOperation="destination-out",e.beginPath(),e.moveTo(s,t),e.lineTo(s+i*c,t),e.lineTo(s,t+f*c),e.closePath(),e.fill(),e.globalCompositeOperation="source-over",e.strokeStyle="rgba(225,215,190,0.95)",e.lineWidth=3,e.beginPath(),e.moveTo(s+i*c,t),e.lineTo(s,t+f*c),e.stroke(),e.restore()}let G=null;function K(){if(G)return G;const e=document.createElement("canvas");e.width=e.height=1024,B(e);const s=new p.CanvasTexture(e);return s.colorSpace=p.SRGBColorSpace,s.anisotropy=8,L(()=>{B(e),s.needsUpdate=!0}),G=s}function B(e){const t=e.getContext("2d");t.setTransform(1,0,0,1,0,0),t.globalAlpha=1,t.globalCompositeOperation="source-over",t.clearRect(0,0,1024,1024);const i=y(4242),f=F,c=6,d=a=>{const[l,o,r,n]=f[a];return[l+c,o+c,r-c*2,n-c*2]};{const[a,l,o,r]=d("shaftBrand");t.fillStyle="#121110",t.fillRect(a,l,o,r),t.fillStyle="#e2661c",t.fillRect(a,l+r*.08,o,r*.07),t.fillRect(a,l+r*.85,o,r*.07),t.save(),t.translate(a+70,l+r*.5),M(t,52,"#e2661c"),t.restore(),t.fillStyle="#f0e8d4",S(t,"CHIMANGO",a+330,l+r*.52,96,.92),t.fillStyle="#e2661c",t.beginPath(),t.moveTo(a+545,l+r*.24),t.lineTo(a+600,l+r*.24),t.lineTo(a+585,l+r*.78),t.lineTo(a+530,l+r*.78),t.closePath(),t.fill(),t.fillStyle="#f0e8d4",S(t,"BX-430",a+720,l+r*.5,74,.85),t.font="bold 22px Arial, sans-serif",t.textAlign="left",t.textBaseline="middle",t.fillStyle="#bdb6a6",t.fillText(u("43 cc · 2T · PROFESIONAL","43 cc · 2-STROKE · PRO"),a+830-10,l+r*.36,o-828),t.fillText(u("INDUSTRIA ARGENTINA","MADE IN ARGENTINA"),a+830-10,l+r*.64,o-828),b(t,f.shaftBrand,i,{scratches:70,chips:7,dirt:70}),P(t,a+o,l+r,-1,-1,46)}{const[a,l,o,r]=d("sideBrand");t.fillStyle="#141312",t.beginPath(),t.moveTo(a+18,l),t.lineTo(a+o,l),t.lineTo(a+o-18,l+r),t.lineTo(a,l+r),t.closePath(),t.fill(),t.save(),t.translate(a+o*.5,l+r*.3),M(t,70,"#e2661c"),t.restore(),t.fillStyle="#f0e8d4",S(t,"CHIMANGO",a+o*.5,l+r*.66,78,.9),t.fillStyle="#e2661c",t.fillRect(a+30,l+r*.8,o-60,5),t.fillStyle="#d9d0bb",t.font="bold 26px Arial, sans-serif",t.textAlign="center",t.fillText("BX-430  ·  43 cc",a+o*.5,l+r*.9),b(t,f.sideBrand,i,{scratches:55,chips:6})}{const[a,l,o,r]=d("warn");t.fillStyle="#e8b81c",t.fillRect(a,l,o,r),t.fillStyle="#121110",t.fillRect(a,l,o,8),t.fillRect(a,l+r-8,o,8);const n=a+o/2;t.beginPath(),t.moveTo(n,l+22),t.lineTo(n+52,l+108),t.lineTo(n-52,l+108),t.closePath(),t.fill(),t.fillStyle="#e8b81c",t.font="900 64px Impact, sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText("!",n,l+78),t.fillStyle="#121110",t.font="bold 21px Arial, sans-serif",t.fillText(u("PELIGRO","DANGER"),n,l+132,o-12),t.fillText(T("PELIGRO","DANGER"),n,l+155,o-12),t.beginPath(),t.arc(n,l+222,44,0,Math.PI*2),t.lineWidth=5,t.strokeStyle="#121110",t.stroke(),t.beginPath(),t.arc(n,l+218,30,Math.PI,0),t.stroke(),t.fillRect(n-36,l+212,16,26),t.fillRect(n+20,l+212,16,26),t.fillRect(n-20,l+226,40,8),t.beginPath(),t.arc(n-40,l+300,9,0,Math.PI*2),t.fill(),t.fillRect(n-45,l+310,10,30),t.beginPath(),t.moveTo(n-25,l+325),t.lineTo(n+45,l+325),t.lineWidth=4,t.stroke(),t.beginPath(),t.moveTo(n+50,l+325),t.lineTo(n+38,l+317),t.lineTo(n+38,l+333),t.closePath(),t.fill(),t.font="900 34px Impact, sans-serif",t.fillText("15 m",n+8,l+357),t.font="bold 15px Arial, sans-serif",t.fillText(u("LEER MANUAL","READ MANUAL"),n,l+398,o-12),t.fillText(T("LEER MANUAL","READ MANUAL"),n,l+416,o-12),b(t,f.warn,i,{scratches:60,chips:6,dirt:50,fade:.18}),P(t,a,l,1,1,40)}{const[a,l,o,r]=d("badge"),n=a+o/2,m=l+r/2,h=o/2;t.fillStyle="#e2661c",t.beginPath(),t.arc(n,m,h,0,Math.PI*2),t.fill(),t.fillStyle="#121110",t.beginPath(),t.arc(n,m,h-12,0,Math.PI*2),t.fill(),t.save(),t.translate(n,m-34),M(t,62,"#e2661c"),t.restore(),t.fillStyle="#f0e8d4",S(t,"CHIMANGO",n,m+30,46,.9),t.strokeStyle="#f0e8d4",t.lineWidth=6,t.beginPath(),t.arc(n,m,h-30,Math.PI*.62,Math.PI*.9),t.stroke(),t.font="bold 18px Arial, sans-serif",t.fillStyle="#d9d0bb",t.textAlign="center",t.fillText("BX-430",n,m+66),b(t,f.badge,i,{scratches:45,chips:3,dirt:40})}{const[a,l,o,r]=d("stop");t.fillStyle="#b81e14",t.fillRect(a,l,o,r),t.fillStyle="#f2ece0",S(t,"STOP",a+o*.5,l+r*.42,50,.95),t.font="bold 16px Arial, sans-serif",t.textAlign="center",t.fillText("I  ·  O",a+o*.5,l+r*.82),b(t,f.stop,i,{scratches:25,chips:2,dirt:15,pits:40})}{const[a,l,o,r]=d("choke");t.fillStyle="#f0e8d4",t.lineWidth=5,t.strokeStyle="#f0e8d4",t.strokeRect(a+18,l+10,o-36,r-20),t.beginPath(),t.moveTo(a+18,l+r*.7),t.lineTo(a+o-18,l+r*.3),t.stroke(),t.beginPath(),t.arc(a+o/2,l+r/2,5,0,Math.PI*2),t.fill(),b(t,f.choke,i,{scratches:10,chips:1,dirt:8,pits:20})}{const[a,l,o,r]=d("tank");t.fillStyle="rgba(245,240,230,0.95)",t.font="bold 20px Arial, sans-serif",t.textAlign="center",t.fillText("MAX",a+o/2,l+16),t.fillRect(a+6,l+30,o-12,4);for(let n=1;n<6;n++)t.fillRect(a+o-30,l+30+n*22,22,3);t.fillText("½",a+22,l+30+66+2),b(t,f.tank,i,{scratches:14,chips:1,dirt:10,pits:30})}{const[a,l,o,r]=d("guard");t.fillStyle="#e8b81c",t.fillRect(a,l,o,r),t.fillStyle="#121110",t.fillRect(a+6,l+6,o-12,5),t.fillRect(a+6,l+r-11,o-12,5),t.lineWidth=9,t.strokeStyle="#121110",t.beginPath(),t.arc(a+78,l+r/2,44,-Math.PI*.9,Math.PI*.55),t.stroke();const n=a+78+44*Math.cos(Math.PI*.55),m=l+r/2+44*Math.sin(Math.PI*.55);t.fillStyle="#121110",t.beginPath(),t.moveTo(n-20,m-6),t.lineTo(n+12,m+14),t.lineTo(n+10,m-22),t.closePath(),t.fill(),t.textAlign="left",t.textBaseline="middle",t.font="900 46px Impact, sans-serif",t.fillText(u("¡CUIDADO! 15 m","CAUTION! 15 m"),a+140,l+52,o-150),t.font="bold 22px Arial, sans-serif",t.fillText(u("Objetos despedidos","Thrown objects"),a+140,l+94,o-150),t.fillText(`${T("Objetos despedidos","Thrown objects")} · 15 m`,a+140,l+122,o-150),b(t,f.guard,i,{scratches:70,chips:7,dirt:90,fade:.2}),P(t,a+o,l,-1,1,50)}{const[a,l,o,r]=d("mix");t.fillStyle="#efe6cf",t.fillRect(a,l,o,r),t.fillStyle="#121110",t.fillRect(a,l,o,34),t.fillStyle="#efe6cf",t.font="bold 22px Arial, sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText(`${u("MEZCLA","MIX")} · ${T("MEZCLA","MIX")}`,a+o/2,l+18,o-16),t.fillStyle="#121110",S(t,"2T  25:1",a+o*.56,l+80,66,.95),t.fillRect(a+22,l+52,30,52),t.fillRect(a+17,l+100,40,8),t.fillStyle="#efe6cf",t.fillRect(a+27,l+58,20,14),t.fillStyle="#121110",t.font="bold 17px Arial, sans-serif",t.fillText(u("GASOLINA + ACEITE 2T · 40 ml / L","GAS + 2-STROKE OIL · 40 ml / L"),a+o/2,l+r-22,o-16),b(t,f.mix,i,{scratches:45,chips:5,dirt:70,fade:.2})}{const[a,l,o,r]=d("model");t.fillStyle="#c9c4b6",t.fillRect(a,l,o,r),t.fillStyle="#121110",t.font="bold 20px Arial, sans-serif",t.textAlign="left",t.textBaseline="middle",t.fillText("CHIMANGO  BX-430",a+14,l+22),t.fillText(u("N° 0174 / 98","No. 0174 / 98"),a+14,l+50),t.font="bold 15px Arial, sans-serif",t.fillText(u("1,25 kW · 7500 rpm · BUJÍA L7T","1.25 kW · 7500 rpm · PLUG L7T"),a+14,l+74,o-24),b(t,f.model,i,{scratches:30,chips:3,dirt:40,pits:60})}{const[a,l,o,r]=d("gauge");t.fillStyle="#121110",t.fillRect(a,l,o,r),t.fillStyle="#f0e8d4",t.font="bold 26px Arial, sans-serif",t.textAlign="center",t.textBaseline="middle",t.fillText(u("CEBAR ×6","PRIME ×6"),a+o/2,l+r*.36,o-12),t.font="bold 18px Arial, sans-serif",t.fillText(T("CEBAR ×6","PRIME ×6"),a+o/2,l+r*.72,o-12),b(t,f.gauge,i,{scratches:15,chips:2,dirt:25,pits:30})}}let I=null;function Y(){if(I)return I;const e=document.createElement("canvas");e.width=512,e.height=256,k(e);const s=new p.CanvasTexture(e);return s.colorSpace=p.SRGBColorSpace,s.anisotropy=8,L(()=>{k(e),s.needsUpdate=!0}),I=s}function k(e){const i=e.getContext("2d");i.setTransform(1,0,0,1,0,0),i.globalAlpha=1,i.globalCompositeOperation="source-over";const f=y(99);i.fillStyle="#e8dcc0",i.fillRect(0,0,512,256),i.fillStyle="#1d1a16",i.fillRect(0,0,512,48),i.fillRect(0,208,512,48),i.fillStyle="#c8331f",i.fillRect(0,48,512,8),i.fillRect(0,200,512,8),i.fillStyle="#1d1a16",S(i,u("GASOLINA","GASOLINE"),512/2+36,256/2+4,112,.74,void 0,void 0,360),i.save(),i.translate(70,256/2+2),i.scale(46,46),i.fillStyle="#c8331f",i.beginPath(),i.moveTo(0,.9),i.quadraticCurveTo(-.7,.75,-.55,0),i.quadraticCurveTo(-.35,-.45,0,-.95),i.quadraticCurveTo(.12,-.35,.35,-.3),i.quadraticCurveTo(.7,.25,.5,.55),i.quadraticCurveTo(.35,.9,0,.9),i.fill(),i.restore(),i.fillStyle="#e8dcc0",i.font="bold 26px Arial, sans-serif",i.textAlign="center",i.textBaseline="middle",i.fillText(`${u("INFLAMABLE","FLAMMABLE")} · ${T("INFLAMABLE","FLAMMABLE")} · 5 L`,512/2,25,492),i.fillText(`${u("NO FUMAR","NO SMOKING")} · ${T("NO FUMAR","NO SMOKING")}`,512/2,232,492),b(i,[0,0,512,256],f,{scratches:70,chips:6,dirt:120,fade:.2,pits:260}),i.save(),i.translate(380,92),i.rotate(-.08),i.font='italic bold 30px "Comic Sans MS", "Segoe Print", cursive',i.fillStyle="rgba(25,30,80,0.85)",i.fillText(u("mezcla!!","mix!!"),0,0,124),i.restore()}export{F as TRIM_ATLAS,q as atlasRect,S as condensed,V as grimeMat,M as hawk,Z as lineBlurMat,Y as makeCanLabel,N as makeToolGrunge,K as makeTrimmerAtlas,P as peel,b as weather};
