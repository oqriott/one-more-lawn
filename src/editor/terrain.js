import{RES as me,heightAt as ze}from"../maps/format.js";import{layerDescs as _e,surfaceCanvas as be,descKey as Ce,N_LAYERS as pe}from"./palette.js";import{ART as te}from"../config.js";import{SKY_FUNCS as We}from"../world/sky.js";const q=We+`
vec3 edTone(vec3 c) { return 1.0 - exp(-c * 1.25); }
vec3 edFogCol(vec3 w) { return edTone(cpFogColor(normalize(w - cameraPosition))); }
`,b=256,Z=`
  uniform sampler2D uH; uniform vec2 uN; uniform float uRes; uniform vec2 uHalf;
  float Hc(ivec2 c) { c = clamp(c, ivec2(0), ivec2(uN) - 1); return texelFetch(uH, c, 0).r; }
  float Hb(vec2 xz) { // altura bilineal entre centros de celda (= heightAt de format.js)
    vec2 f = clamp((xz + uHalf) / uRes - 0.5, vec2(0.0), uN - 1.0); ivec2 i = ivec2(floor(f)); vec2 t = f - vec2(i);
    return mix(mix(Hc(i), Hc(i + ivec2(1, 0)), t.x), mix(Hc(i + ivec2(0, 1)), Hc(i + ivec2(1, 1)), t.x), t.y);
  }
`,Pe=`
  ${Z}
  uniform float uStep;
  attribute vec2 aCell;
  varying vec3 vW; varying vec3 vN; varying float vAO;
  void main() {
    ivec2 c = ivec2(aCell); int s = int(uStep);
    float h = Hc(c);
    float hx = Hc(c + ivec2(s, 0)) - Hc(c - ivec2(s, 0)), hz = Hc(c + ivec2(0, s)) - Hc(c - ivec2(0, s));
    vN = normalize(vec3(-hx * 1.7, 2.0 * uStep * uRes, -hz * 1.7)); // (relieve exagerado para la luz: que se lean las lomas suaves)
    int s2 = s * 3;
    float lap = (Hc(c + ivec2(s2, 0)) + Hc(c - ivec2(s2, 0)) + Hc(c + ivec2(0, s2)) + Hc(c - ivec2(0, s2))) * 0.25 - h;
    vAO = clamp(1.0 - lap * 0.9, 0.6, 1.08);
    vec3 p = vec3(position.x, h, position.z);
    vW = (modelMatrix * vec4(p, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
  }
`,Ae=`
  precision highp float; precision highp sampler2DArray;
  ${Z}
  uniform sampler2D uS; uniform sampler2DArray uTex;
  uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogD;
${q}

  uniform float uWater; uniform float uGrid; uniform vec4 uBrush; uniform vec3 uBrushCol; uniform float uBrushOn;
  uniform sampler2D uPaint; uniform float uPaintOn; uniform vec3 uPaintR; // (2026-11-08, EDITOR_CHIQUITO.md) la pintura del aerosol de la prueba
  varying vec3 vW; varying vec3 vN; varying float vAO;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
  float layerOf(ivec2 c) { c = clamp(c, ivec2(0), ivec2(uN) - 1); float s = floor(texelFetch(uS, c, 0).r * 255.0 + 0.5); return s < 4.0 ? s : s < 16.0 ? s + 8.0 : s - 12.0; } // (2026-11-06, PISOS: códigos 4..7 = capas 12..15; palette.js layerOfCode)
  vec3 texL(float l, vec2 uv, vec2 gx, vec2 gy) { return textureGrad(uTex, vec3(uv, l), gx, gy).rgb; }
  void main() {
    vec2 xz = vW.xz;
    vec2 uv = xz * 0.5, gx = dFdx(uv), gy = dFdy(uv);
    // las 4 celdas vecinas y su mezcla con borde irregular (la pintura no queda en cuadraditos de 25 cm)
    vec2 warp = vec2(vnoise(xz * 1.9), vnoise(xz * 1.9 + 17.3)) - 0.5 + (vec2(vnoise(xz * 5.3 + 5.1), vnoise(xz * 5.3 + 9.7)) - 0.5) * 0.6;
    vec2 cc = (xz + warp * 0.42 + uHalf) / uRes - 0.5; ivec2 i0 = ivec2(floor(cc)); vec2 f = cc - vec2(i0);
    f = smoothstep(0.15, 0.85, f);
    float l00 = layerOf(i0), l10 = layerOf(i0 + ivec2(1, 0)), l01 = layerOf(i0 + ivec2(0, 1)), l11 = layerOf(i0 + ivec2(1, 1));
    vec3 col;
    if (l00 == l10 && l00 == l01 && l00 == l11) col = texL(l00, uv, gx, gy);
    else col = mix(mix(texL(l00, uv, gx, gy), texL(l10, uv, gx, gy), f.x), mix(texL(l01, uv, gx, gy), texL(l11, uv, gx, gy), f.x), f.y);
    // variación grande (que no se note la baldosa de 2 m)
    float big = vnoise(xz * 0.11) * 0.6 + vnoise(xz * 0.37) * 0.4;
    col *= 0.84 + big * 0.3;
    // (2026-11-08) el piso pintado con aerosol en la prueba (RGBA premultiplicada sobre el cuadrado de corte, como grass/shaders.js uFPaint)
    if (uPaintOn > 0.5) {
      vec4 fpv = texture2D(uPaint, (xz - uPaintR.xy) / uPaintR.z);
      if (fpv.a > 0.004) { vec3 fpc = pow(clamp(fpv.rgb / fpv.a, 0.0, 1.0), vec3(2.2)); col = mix(col, fpc * 0.92, smoothstep(0.08, 0.3, fpv.a)); }
    }
    // luz
    vec3 N = normalize(vN);
    float ndl = max(dot(N, uSun), 0.0);
    vec3 hemi = mix(uGround, uSky, N.y * 0.5 + 0.5);
    col = col * (uSunCol * ndl * 1.05 + hemi * 0.5) * vAO;
    // agua: el fondo se ve verdoso y oscuro con la profundidad; la orilla mojada, más oscura
    float depth = uWater - vW.y;
    if (depth > 0.0) col = mix(col * vec3(0.72, 0.85, 0.86), vec3(0.03, 0.10, 0.12), 1.0 - exp(-depth * 0.9));
    else col *= mix(0.72, 1.0, smoothstep(0.0, 0.18, -depth));
    // cuadrícula: cada 1 m finita, cada 10 m más marcada
    if (uGrid > 0.5) {
      vec2 g1 = abs(fract(xz + 0.5) - 0.5) / fwidth(xz), g10 = abs(fract(xz / 10.0 + 0.5) - 0.5) / fwidth(xz / 10.0);
      float l1 = 1.0 - min(min(g1.x, g1.y), 1.0), l10 = 1.0 - min(min(g10.x, g10.y), 1.0);
      float fade = 1.0 - smoothstep(30.0, 120.0, distance(cameraPosition, vW));
      col = mix(col, vec3(0.97, 0.94, 0.85), l1 * 0.16 * fade + l10 * 0.42);
    }
    // borde del mapa: una línea clara
    vec2 e = uHalf - abs(xz); float edge = 1.0 - smoothstep(0.0, 0.08 + fwidth(xz.x) * 1.5, min(e.x, e.y));
    col = mix(col, vec3(0.95, 0.88, 0.7), edge * 0.7);
    // pincel: el círculo apoyado en el terreno + un relleno suave que muestra cuánto pinta
    if (uBrushOn > 0.5) {
      float d = distance(xz, uBrush.xy), r = uBrush.z, w = fwidth(d) * 1.6;
      float ring = 1.0 - smoothstep(0.0, w, abs(d - r) - w * 0.6);
      float core = r * (1.0 - uBrush.w);
      float fill = d < r ? (1.0 - smoothstep(core, r, d)) : 0.0;
      col = mix(col, uBrushCol, fill * 0.22);
      col = mix(col, vec3(0.04), ring * 0.55 * smoothstep(0.0, 1.0, r / max(w, 1e-3)));
      float ring2 = 1.0 - smoothstep(0.0, w, abs(d - r + w * 2.2) - w * 0.5);
      col = mix(col, uBrushCol * 1.15 + 0.1, ring2 * 0.9);
      if (core > 0.05) { float rc = 1.0 - smoothstep(0.0, w, abs(d - core) - w * 0.3); col = mix(col, uBrushCol, rc * 0.35); }
    }
    // niebla (lejos)
    float fd = distance(cameraPosition, vW);
    col = mix(col, edFogCol(vW), 1.0 - exp(-fd * uFogD));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,Be=`
  ${Z}
  uniform float uBase;
  attribute vec2 aCell; attribute float aTop;
  varying vec3 vW; varying float vTop;
  void main() {
    float h = Hc(ivec2(aCell));
    vec3 p = vec3(position.x, aTop > 0.5 ? h : uBase, position.z);
    vTop = aTop;
    vW = (modelMatrix * vec4(p, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
  }
`,De=`
  uniform vec3 uFog; uniform float uFogD;
${q}
 uniform float uWater; uniform vec3 uSun;
  varying vec3 vW; varying float vTop;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    // tierra en capas (vetas horizontales), más oscura hacia abajo; el agua se ve en el corte
    float y = vW.y;
    float band = hash(floor(y * 3.0)) * 0.18 + hash(floor(y * 9.0 + 3.0)) * 0.08;
    vec3 col = vec3(0.36, 0.27, 0.19) * (0.78 + band);
    col *= 0.55 + 0.45 * smoothstep(-12.0, 2.0, y);
    float n = abs(dFdx(vW.x)) > abs(dFdx(vW.z)) ? 0.0 : 1.0;
    col *= 0.82 + 0.18 * n;
    float fd = distance(cameraPosition, vW);
    col = mix(col, edFogCol(vW), 1.0 - exp(-fd * uFogD));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,Ne=`
  varying vec3 vW;
  void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }
`,Oe=`
  precision highp float;
  ${Z}
  uniform float uWater; uniform float uTime; uniform vec3 uSun; uniform vec3 uSky; uniform vec3 uFog; uniform float uFogD;
${q}

  varying vec3 vW;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
  void main() {
    if (any(greaterThan(abs(vW.xz), uHalf))) discard;
    float d = uWater - Hb(vW.xz);
    if (d < -0.005) discard;
    // olitas: normal con dos ruidos que se mueven
    vec2 p = vW.xz;
    float e = 0.12;
    float h0 = vnoise(p * 1.3 + uTime * vec2(0.21, 0.13)) + 0.5 * vnoise(p * 3.7 - uTime * vec2(0.17, 0.27));
    float hx = vnoise((p + vec2(e, 0)) * 1.3 + uTime * vec2(0.21, 0.13)) + 0.5 * vnoise((p + vec2(e, 0)) * 3.7 - uTime * vec2(0.17, 0.27));
    float hz = vnoise((p + vec2(0, e)) * 1.3 + uTime * vec2(0.21, 0.13)) + 0.5 * vnoise((p + vec2(0, e)) * 3.7 - uTime * vec2(0.17, 0.27));
    vec3 N = normalize(vec3(-(hx - h0) * 0.6, 1.0, -(hz - h0) * 0.6));
    vec3 V = normalize(cameraPosition - vW);
    float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
    vec3 shallow = vec3(0.16, 0.42, 0.42), deep = vec3(0.03, 0.14, 0.2);
    vec3 col = mix(shallow, deep, smoothstep(0.0, 3.0, d));
    col = mix(col, uSky * 0.9, fres * 0.75);
    vec3 R = reflect(-V, N);
    col += vec3(1.0, 0.92, 0.75) * pow(max(dot(R, uSun), 0.0), 140.0) * 1.6;
    float a = mix(0.45, 0.88, smoothstep(0.0, 1.8, d));
    a = max(a, fres * 0.9);
    // espuma en la orilla
    float foam = (1.0 - smoothstep(0.0, 0.12, d)) * (0.55 + 0.45 * vnoise(p * 6.0 + uTime * 0.4));
    col = mix(col, vec3(0.93, 0.95, 0.92), foam * 0.8);
    a = max(a, foam * 0.85);
    float fd = distance(cameraPosition, vW);
    col = mix(col, edFogCol(vW), 1.0 - exp(-fd * uFogD));
    gl_FragColor = vec4(col, a * smoothstep(-0.005, 0.02, d));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,Ue=`
  varying vec3 vDir;
  ${q}
  void main() {
    vec3 d = normalize(vDir);
    vec3 col = d.y > 0.0 ? cpSkyGradient(d) + vec3(30.0, 22.0, 13.0) * smoothstep(0.99983, 0.99991, dot(d, CP_SUN)) : cpFogColor(d);
    col = edTone(col);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function Ke({THREE:t,renderer:T,scene:I,map:s}){const d=s.nx,S=s.nz,w=s.w,F=s.d,l=T.getContext(),P=new t.DataTexture(s.height,d,S,t.RedFormat,t.FloatType);P.minFilter=P.magFilter=t.NearestFilter,P.generateMipmaps=!1,P.unpackAlignment=1,P.needsUpdate=!0;const A=new t.DataTexture(s.surf,d,S,t.RedFormat,t.UnsignedByteType);A.minFilter=A.magFilter=t.NearestFilter,A.generateMipmaps=!1,A.unpackAlignment=1,A.needsUpdate=!0;const oe=new Uint8Array(b*b*4*pe),p=new t.DataArrayTexture(oe,b,b,pe);p.format=t.RGBAFormat,p.type=t.UnsignedByteType,p.colorSpace=t.SRGBColorSpace,p.wrapS=p.wrapT=t.RepeatWrapping,p.generateMipmaps=!0,p.minFilter=t.LinearMipmapLinearFilter,p.magFilter=t.LinearFilter,p.anisotropy=Math.min(8,T.capabilities.getMaxAnisotropy());const ae=[];function ne(){const e=_e(s);let o=!1;e.forEach((a,n)=>{const i=Ce(a);if(ae[n]===i)return;ae[n]=i,o=!0;const r=be(a,b,11+(a.t==="pasto"?100+n:n));oe.set(r.getContext("2d").getImageData(0,0,b,b).data,n*b*b*4)}),o&&(p.needsUpdate=!0)}ne();const X=new t.Vector3(te.sunDir.x,te.sunDir.y,te.sunDir.z).normalize(),ie=new t.Color(.5,.6,.68),M={uH:{value:P},uN:{value:new t.Vector2(d,S)},uRes:{value:me},uHalf:{value:new t.Vector2(w/2,F/2)},uSun:{value:X},uFog:{value:ie},uFogD:{value:.0011},uWater:{value:s.water},cpSun:{value:X}},$=Math.max(1,Math.ceil(Math.max(d,S)/320)),u=[],v=[];for(let e=0;e<d;e+=$)u.push(e);u[u.length-1]!==d-1&&u.push(d-1);for(let e=0;e<S;e+=$)v.push(e);v[v.length-1]!==S-1&&v.push(S-1);const U=(e,o,a,n)=>o===0?-n/2:o===a-1?n/2:-n/2+(e+.5)*me,re=u.length*v.length,J=new Float32Array(re*3),R=new Float32Array(re*2);let L=0;for(let e=0;e<v.length;e++)for(let o=0;o<u.length;o++,L++)J[L*3]=U(u[o],o,u.length,w),J[L*3+2]=U(v[e],e,v.length,F),R[L*2]=u[o],R[L*2+1]=v[e];const B=new Uint32Array((u.length-1)*(v.length-1)*6);let G=0;for(let e=0;e<v.length-1;e++)for(let o=0;o<u.length-1;o++){const a=e*u.length+o,n=a+1,i=a+u.length,r=i+1;B[G++]=a,B[G++]=i,B[G++]=n,B[G++]=n,B[G++]=i,B[G++]=r}const k=new t.BufferGeometry;k.setAttribute("position",new t.BufferAttribute(J,3)),k.setAttribute("aCell",new t.BufferAttribute(R,2)),k.setIndex(new t.BufferAttribute(B,1)),k.boundingSphere=new t.Sphere(new t.Vector3(0,0,0),Math.hypot(w,F)/2+60);const z=new t.ShaderMaterial({vertexShader:Pe,fragmentShader:Ae,uniforms:{...M,uStep:{value:$},uS:{value:A},uTex:{value:p},uSunCol:{value:new t.Color(1.8,1.5,1.1)},uSky:{value:new t.Color(.58,.7,.88)},uGround:{value:new t.Color(.42,.38,.3)},uGrid:{value:0},uBrush:{value:new t.Vector4(0,0,3,.5)},uBrushCol:{value:new t.Color(1,.8,.3)},uBrushOn:{value:0},uPaint:{value:null},uPaintOn:{value:0},uPaintR:{value:new t.Vector3(0,0,1)}}}),H=new t.Mesh(k,z);H.frustumCulled=!1,I.add(H);const _={pos:[],cell:[],top:[],idx:[]},Y=e=>{const o=_.pos.length/3;for(const[a,n,i,r]of e)for(const f of[1,0])_.pos.push(a,0,n),_.cell.push(i,r),_.top.push(f);for(let a=0;a<e.length-1;a++){const n=o+a*2;_.idx.push(n,n+1,n+2,n+2,n+1,n+3)}};Y(u.map((e,o)=>[U(e,o,u.length,w),-F/2,e,0]).reverse()),Y(u.map((e,o)=>[U(e,o,u.length,w),F/2,e,S-1])),Y(v.map((e,o)=>[-w/2,U(e,o,v.length,F),0,e])),Y(v.map((e,o)=>[w/2,U(e,o,v.length,F),d-1,e]).reverse());const K=new t.BufferGeometry;K.setAttribute("position",new t.Float32BufferAttribute(_.pos,3)),K.setAttribute("aCell",new t.Float32BufferAttribute(_.cell,2)),K.setAttribute("aTop",new t.Float32BufferAttribute(_.top,1)),K.setIndex(_.idx);const le=new t.ShaderMaterial({vertexShader:Be,fragmentShader:De,uniforms:{...M,uBase:{value:-4}},side:t.DoubleSide}),E=new t.Mesh(K,le);E.frustumCulled=!1,I.add(E);const he=new t.ShaderMaterial({uniforms:{uFog:M.uFog,uFogD:M.uFogD,uHalf:M.uHalf,cpSun:M.cpSun},vertexShader:"varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW,1.0); }",fragmentShader:`uniform vec3 uFog; uniform float uFogD;
${q}
 uniform vec2 uHalf; varying vec3 vW;
      float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
      void main(){ vec2 q = abs(vW.xz) - uHalf; float out_ = max(q.x, q.y);
        vec3 col = vec3(0.10, 0.13, 0.06) * (0.9 + 0.1 * hash(floor(vW.xz * 0.5)));
        col *= mix(0.55, 1.0, smoothstep(0.0, 6.0, out_)); // sombra de la maqueta
        float fd = distance(cameraPosition, vW); col = mix(col, edFogCol(vW), 1.0 - exp(-fd * uFogD * 1.6));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}),ce=new t.Mesh(new t.PlaneGeometry(6e3,6e3).rotateX(-Math.PI/2),he);I.add(ce);const ue=new t.ShaderMaterial({vertexShader:Ne,fragmentShader:Oe,transparent:!0,depthWrite:!1,uniforms:{...M,uTime:{value:0},uSky:{value:new t.Color(.7,.8,.9)}}}),V=new t.Mesh(new t.PlaneGeometry(w,F,1,1).rotateX(-Math.PI/2),ue);V.position.y=s.water,V.renderOrder=2,I.add(V);const ee=new t.Mesh(new t.SphereGeometry(2500,32,16),new t.ShaderMaterial({side:t.BackSide,depthWrite:!1,uniforms:{uTop:{value:new t.Color(.36,.55,.8)},uHor:{value:ie.clone()},uBot:{value:new t.Color(.5,.52,.48)},uSun:{value:X},cpSun:M.cpSun},vertexShader:"varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }",fragmentShader:Ue}));ee.renderOrder=-1,ee.frustumCulled=!1,I.add(ee);const x={h:null,s:null},se=(e,o,a,n,i)=>e?[Math.min(e[0],o),Math.min(e[1],a),Math.max(e[2],n),Math.max(e[3],i)]:[o,a,n,i];function de(e,o,a,n,{h:i=!0,s:r=!0}={}){e=Math.max(0,e|0),o=Math.max(0,o|0),a=Math.min(d-1,a|0),n=Math.min(S-1,n|0),!(a<e||n<o)&&(i&&(x.h=se(x.h,e,o,a,n)),r&&(x.s=se(x.s,e,o,a,n)))}function ve(e,o,a,n,i){const r=T.properties.get(e);if(!r.__webglTexture||e.version===0||e.needsUpdate){e.needsUpdate=!0;return}const f=T.state;f.activeTexture(l.TEXTURE0),f.bindTexture(l.TEXTURE_2D,r.__webglTexture),l.pixelStorei(l.UNPACK_FLIP_Y_WEBGL,!1),l.pixelStorei(l.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),l.pixelStorei(l.UNPACK_ALIGNMENT,1),l.pixelStorei(l.UNPACK_ROW_LENGTH,d),l.pixelStorei(l.UNPACK_SKIP_PIXELS,a[0]),l.pixelStorei(l.UNPACK_SKIP_ROWS,a[1]),l.texSubImage2D(l.TEXTURE_2D,0,a[0],a[1],a[2]-a[0]+1,a[3]-a[1]+1,n,i,o),l.pixelStorei(l.UNPACK_ROW_LENGTH,0),l.pixelStorei(l.UNPACK_SKIP_PIXELS,0),l.pixelStorei(l.UNPACK_SKIP_ROWS,0)}function xe(){x.h&&(ve(P,s.height,x.h,l.RED,l.FLOAT),x.h=null),x.s&&(ve(A,s.surf,x.s,l.RED,l.UNSIGNED_BYTE),x.s=null)}function fe(){let e=1/0;for(let a=0;a<s.height.length;a+=7)s.height[a]<e&&(e=s.height[a]);const o=Math.min(e,s.water)-3;le.uniforms.uBase.value=o,ce.position.y=o}fe();function ge(e){M.uWater.value=e,V.position.y=e}function ye(e){z.uniforms.uGrid.value=e?1:0}let C=null;function Se(e,o){if(C&&(C.dispose(),C=null),z.uniforms.uPaintOn.value=0,!e||!e.tiles.length)return;const a=e.fn,n=Math.max(1,a/2048),i=a/n,r=a/64,f=new Uint8Array(i*i*4),D=new Float32Array(i*i*4);for(const[h,c]of e.tiles){const N=h%r,O=Math.floor(h/r);for(let m=0;m<4096;m++){if(!c[m*4+3])continue;const g=Math.floor((N*64+m%64)/n),y=Math.floor((O*64+Math.floor(m/64))/n),Q=(y*i+g)*4;for(let W=0;W<4;W++)D[Q+W]+=c[m*4+W]}}const j=n*n;for(let h=0;h<D.length;h++)f[h]=Math.min(255,Math.round(D[h]/j));C=new t.DataTexture(f,i,i,t.RGBAFormat,t.UnsignedByteType),C.magFilter=t.LinearFilter,C.minFilter=t.LinearFilter,C.needsUpdate=!0,z.uniforms.uPaint.value=C,z.uniforms.uPaintR.value.set(o.minX,o.minZ,o.size),z.uniforms.uPaintOn.value=1}function we({x:e=0,z:o=0,r:a=2,soft:n=.5,on:i=!0,color:r=[1,.8,.3]}={}){z.uniforms.uBrush.value.set(e,o,a,n),z.uniforms.uBrushOn.value=i?1:0,z.uniforms.uBrushCol.value.setRGB(r[0],r[1],r[2])}function Fe(e){ue.uniforms.uTime.value=e}function Me(e,o){const n=w/2,i=F/2;let r=0,f=3e3;for(const[c,N,O,m]of[[e.x,o.x,-n,n],[e.z,o.z,-i,i],[e.y,o.y,-60,120]]){if(Math.abs(N)<1e-9){if(c<O||c>m)return null;continue}let g=(O-c)/N,y=(m-c)/N;g>y&&([g,y]=[y,g]),r=Math.max(r,g),f=Math.min(f,y)}if(r>f)return null;const D=c=>e.y+o.y*c-ze(s,e.x+o.x*c,e.z+o.z*c);let j=r,h=D(r);if(h<0)return{x:e.x+o.x*r,y:e.y+o.y*r,z:e.z+o.z*r};for(let c=r;c<=f;){const N=Math.max(.08,Math.min(1.5,h*.5));c=Math.min(f,c+N);const O=D(c);if(O<=0){let m=j,g=c;for(let Q=0;Q<18;Q++){const W=(m+g)/2;D(W)>0?m=W:g=W}const y=(m+g)/2;return{x:e.x+o.x*y,y:e.y+o.y*y,z:e.z+o.z*y}}if(c>=f)break;j=c,h=O}return null}return{mesh:H,water:V,skirt:E,sun:X,setBrush:we,setGrid:ye,setPaint:Se,setWater:ge,setLayers:ne,markDirty:de,flush:xe,refreshBase:fe,update:Fe,hit:Me,step:$}}export{Ke as createTerrain};
