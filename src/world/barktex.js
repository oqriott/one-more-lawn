import*as o from"three";const U={oak:0,maple:1,spruce:2,apple:3,twig:4},v=5,w=`
// ── ruido periódico (la textura repite sin costura en u y en v) ──
float h12(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vnoise(vec2 x, vec2 per) {
  vec2 i = floor(x), f = fract(x), u = f * f * (3.0 - 2.0 * f);
  float a = h12(mod(i, per)), b = h12(mod(i + vec2(1.0, 0.0), per)), c = h12(mod(i + vec2(0.0, 1.0), per)), d = h12(mod(i + 1.0, per));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm2(vec2 uv, vec2 b) { return (vnoise(uv * b, b) * 0.5 + vnoise(uv * b * 2.0 + 17.0, b * 2.0) * 0.25) / 0.75; }
float fbm3(vec2 uv, vec2 b) { return (vnoise(uv * b, b) * 0.5 + vnoise(uv * b * 2.0 + 17.0, b * 2.0) * 0.25 + vnoise(uv * b * 4.0 + 34.0, b * 4.0) * 0.125) / 0.875; }
`,_=`
precision highp float;
uniform float uLayer;
varying vec2 vUv;
${w}
// Worley periódico: (d1, d2, id de la celda)
vec3 worley(vec2 x, vec2 per) {
  vec2 i = floor(x), f = fract(x);
  float d1 = 9.0, d2 = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int xx = -1; xx <= 1; xx++) {
    vec2 o = vec2(float(xx), float(y));
    vec2 c = mod(i + o, per);
    vec2 r = o + h22(c) - f;
    float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = h12(c + 7.31); } else if (d < d2) { d2 = d; }
  }
  return vec3(sqrt(d1), sqrt(d2), id);
}
// Corteza con surcos: crestas verticales que serpentean, se juntan y se separan (cada surco aparece y
// desaparece a lo largo) y se cortan en bloques con rajas finas. N crestas alrededor, M bloques a lo largo.
// Devuelve (cresta 0..1, raja 0..1, azar del bloque, profundidad del surco).
vec4 ridges(vec2 uv, float N, float M, float wk, float fw0, float open) {
  vec2 wv = vec2(fbm3(uv, vec2(3.0, 2.0)), fbm2(uv + 0.5, vec2(6.0, 5.0))) - 0.5;
  float x = uv.x * N + wv.x * wk + wv.y * wk * 0.45;
  float id = mod(floor(x), N), fx = fract(x);
  // cada surco (borde entre crestas) tiene su propio "abierto/cerrado" a lo largo
  float sL = smoothstep(open - 0.18, open + 0.12, vnoise(vec2(id, uv.y * 5.0), vec2(N, 5.0)));
  float sR = smoothstep(open - 0.18, open + 0.12, vnoise(vec2(mod(id + 1.0, N), uv.y * 5.0), vec2(N, 5.0)));
  float y = uv.y * M + h12(vec2(id, 3.0)) * 5.0;
  float bid = mod(floor(y), M), fy = fract(y);
  float rnd = h12(vec2(id, bid) + 0.71);
  float fw = fw0 * (0.7 + 0.6 * rnd);
  float eL = 1.0 - sL * (1.0 - smoothstep(0.0, fw, fx));
  float eR = 1.0 - sR * (1.0 - smoothstep(1.0, 1.0 - fw, fx));
  float ridge = eL * eR;                                                 // cresta con surco en U
  ridge = ridge * (1.6 - 0.6 * ridge);                                   // lomo redondeado
  float crack = smoothstep(0.0, 0.05, fy) * smoothstep(1.0, 0.95, fy);   // rajas horizontales
  crack = mix(1.0, crack, step(0.55, rnd) * step(0.3, eL * eR));         // pocas, y sólo arriba de la cresta
  return vec4(ridge, crack, rnd, max(sL * (1.0 - smoothstep(0.0, fw, fx)), sR * (1.0 - smoothstep(1.0, 1.0 - fw, fx))));
}
void main() {
  vec2 uv = vUv;
  int L = int(uLayer + 0.5);
  // parámetros por capa: así hay UNA sola llamada a cada función de ruido (el shader compila rápido)
  // crestas: N, M, warp, ancho del surco, "abierto"; Worley: celdas y warp
  vec4 rp = vec4(12.0, 6.0, 4.2, 0.4); float ropen = 0.4; // roble: crestas que serpentean más (antes parecían tablas)
  vec2 cells = vec2(16.0, 40.0), wb = vec2(4.0, 3.0); float wk = 0.0;
  if (L == 1) { rp = vec4(24.0, 5.0, 3.0, 0.14); ropen = 0.55; }
  else if (L == 2) { cells = vec2(18.0, 26.0); wb = vec2(6.0, 4.0); wk = 0.9; }
  else if (L == 3) { cells = vec2(20.0, 17.0); wb = vec2(7.0, 5.0); wk = 2.3; }
  vec4 r = ridges(uv, rp.x, rp.y, rp.z, rp.w, ropen);
  vec2 w = vec2(fbm2(uv, wb), fbm2(uv + 0.21, wb)) - 0.5;
  vec3 c = worley(uv * cells + w * wk, cells);
  float e = c.y - c.x;
  float fine = fbm3(uv, vec2(40.0, 30.0));
  float blot = fbm3(uv + 0.11, vec2(4.0, 3.0));
  vec4 o;
  if (L == 0) {        // ROBLE: surcos hondos y anchos, crestas en bloques (con la cara de cada bloque rugosa, no lisa)
    float top = r.x * mix(1.0, r.y, 0.45);
    float rough = 0.8 + 0.3 * fbm2(uv + r.z, vec2(18.0, 10.0));   // sólo el relieve (el color del surco sigue con top)
    o = vec4(top * rough * (0.78 + 0.22 * r.z) + fine * 0.24, r.w * 0.7 + smoothstep(0.45, 0.75, blot) * 0.6, r.z, 1.0 - top);
  } else if (L == 1) { // ARCE: liso, fisuras finas y poco hondas que se entrelazan
    float top = r.x * mix(1.0, r.y, 0.3);
    o = vec4(0.35 + top * 0.45 + fine * 0.2, (1.0 - top) * 0.6 + smoothstep(0.5, 0.8, blot) * 0.6, r.z, (1.0 - top) * 0.8);
  } else if (L == 2) { // ABETO: escamas finas, redondeadas
    float sc = 1.0 - smoothstep(0.1, 0.62, c.x);
    float edge = smoothstep(0.0, 0.07, e);
    o = vec4(sc * 0.55 * edge + 0.3 * edge + fine * 0.15, (1.0 - edge) * 0.5 + smoothstep(0.55, 0.8, blot) * 0.5, c.z, 1.0 - edge);
  } else if (L == 3) { // MANZANO: escamas irregulares que se pelan. 2026-10-03: antes cada placa tenía el MISMO borde oscuro
    // alrededor (parecía piel de víbora); ahora el ancho de la raja cambia por zonas (muchas placas quedan pegadas y forman
    // escamas más grandes y desparejas), cada placa tiene su abombado y hay fisuras verticales suaves.
    float gw = mix(0.01, 0.12, smoothstep(0.46, 0.8, blot * 0.55 + fine * 0.45));
    float open = smoothstep(0.035, 0.09, gw);                 // donde no se abre, la raja desaparece (placas pegadas)
    float plate = 1.0 - open * (1.0 - smoothstep(0.0, gw, e));
    float lift = smoothstep(gw * 1.8, gw * 0.3, e) * step(0.6, c.z) * open;
    float bulge = smoothstep(0.0, 0.35, e) * (0.5 + 0.5 * c.z) * (0.4 + 0.6 * open);
    float fis = r.w * (1.0 - r.x) * 0.35;
    o = vec4(plate * (0.32 + 0.22 * bulge) + lift * 0.28 + fine * 0.26 - fis * 0.25, (1.0 - plate) * 0.5 * open + smoothstep(0.5, 0.78, blot) * 0.7, c.z, clamp((1.0 - plate) * (1.0 - lift) * (0.35 + 0.65 * open) + fis, 0.0, 1.0));
  } else {             // RAMITA JOVEN: lisa, con lenticelas (rayitas horizontales)
    float len = 1.0 - smoothstep(0.0, 0.16, c.x * (0.6 + 0.4 * c.z));
    o = vec4(0.5 + fine * 0.25 + len * 0.18 * step(0.55, c.z), fine * 0.6, c.z, 0.0);
  }
  gl_FragColor = o;
}`,q=`
precision highp float;
precision highp sampler2DArray;
uniform float uLayer;
uniform sampler2DArray uH;
varying vec2 vUv;
${w}
void main() {
  vec2 uv = vUv;
  int L = int(uLayer + 0.5);
  vec4 b = texelFetch(uH, ivec3(ivec2(gl_FragCoord.xy), L), 0);
  float big = fbm3(uv + 0.43, vec2(3.0, 2.0));
  float gr = fbm2(uv + 0.77, vec2(64.0, 48.0));
  float lichN = fbm3(uv + 0.05, vec2(7.0, 5.0));
  vec3 col;
  if (L == 0) {
    vec3 top = mix(vec3(0.38, 0.35, 0.31), vec3(0.47, 0.44, 0.39), b.z);      // cresta: gris pardo
    top = mix(top, vec3(0.36, 0.30, 0.25), smoothstep(0.45, 0.75, big) * 0.7); // zonas más marrones
    col = mix(top, vec3(0.15, 0.11, 0.085), smoothstep(0.1, 0.8, b.w));        // fondo del surco
    col = mix(col, vec3(0.46, 0.49, 0.41), smoothstep(0.66, 0.72, lichN) * (1.0 - b.w) * 0.3); // liquen
  } else if (L == 1) {
    vec3 top = mix(vec3(0.39, 0.37, 0.33), vec3(0.46, 0.43, 0.39), b.z);
    top = mix(top, vec3(0.36, 0.32, 0.27), big * 0.6);
    col = mix(top, vec3(0.19, 0.15, 0.12), b.w * 0.85);
    col = mix(col, vec3(0.46, 0.49, 0.42), smoothstep(0.67, 0.72, lichN) * 0.25);
  } else if (L == 2) {
    vec3 top = mix(vec3(0.36, 0.27, 0.21), vec3(0.44, 0.34, 0.27), b.z);
    top = mix(top, vec3(0.37, 0.33, 0.30), big * 0.6);                         // escamas viejas, grises
    col = mix(top, vec3(0.12, 0.08, 0.06), b.w * 0.9);
  } else if (L == 3) {
    vec3 top = mix(vec3(0.37, 0.34, 0.30), vec3(0.46, 0.43, 0.38), b.z);
    top = mix(top, vec3(0.33, 0.29, 0.25), smoothstep(0.4, 0.8, big) * 0.4);   // zonas más oscuras / pardas
    col = mix(top, vec3(0.47, 0.35, 0.24), step(0.87, b.z) * 0.5);             // donde se peló: más pardo
    col = mix(col, vec3(0.17, 0.13, 0.10), b.w * 0.6);
    col = mix(col, vec3(0.46, 0.49, 0.41), smoothstep(0.66, 0.72, lichN) * 0.3);
  } else {
    col = mix(vec3(0.31, 0.27, 0.22), vec3(0.39, 0.35, 0.29), big);
    col = mix(col, vec3(0.55, 0.50, 0.42), smoothstep(0.62, 0.7, b.x) * 0.6);   // lenticelas claras
  }
  col *= 0.86 + 0.28 * gr;
  gl_FragColor = vec4(pow(col, vec3(2.2)), clamp(b.y, 0.0, 1.0));   // lineal: el destino sRGB codifica solo
}`,E=`
precision highp float;
precision highp sampler2DArray;
uniform float uLayer;
uniform sampler2DArray uH;
uniform vec2 uSize;
varying vec2 vUv;
void main() {
  int L = int(uLayer + 0.5);
  ivec2 p = ivec2(gl_FragCoord.xy), S = ivec2(uSize);
  float hx1 = texelFetch(uH, ivec3((p.x + 1) % S.x, p.y, L), 0).x, hx0 = texelFetch(uH, ivec3((p.x + S.x - 1) % S.x, p.y, L), 0).x;
  float hy1 = texelFetch(uH, ivec3(p.x, (p.y + 1) % S.y, L), 0).x, hy0 = texelFetch(uH, ivec3(p.x, (p.y + S.y - 1) % S.y, L), 0).x;
  // profundidad del relieve por especie (m); u: 1 m por textura, v: 2 m
  float depth = L == 0 ? 0.028 : L == 1 ? 0.007 : L == 2 ? 0.012 : L == 3 ? 0.014 : 0.003;
  float sx = (hx1 - hx0) * 0.5 * uSize.x * depth;
  float sy = (hy1 - hy0) * 0.5 * uSize.y * depth / 2.0;
  vec3 n = normalize(vec3(-sx, -sy, 1.0));
  gl_FragColor = vec4(n * 0.5 + 0.5, texelFetch(uH, ivec3(p, L), 0).x);
}`,M=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;function h(e,s,{srgb:r=!1,half:l=!1,mips:c=!0}={}){const t=new o.WebGLArrayRenderTarget(e,s,v,{depthBuffer:!1,stencilBuffer:!1}),a=t.texture;return a.format=o.RGBAFormat,a.type=l?o.HalfFloatType:o.UnsignedByteType,a.colorSpace=r?o.SRGBColorSpace:o.NoColorSpace,a.wrapS=a.wrapT=o.RepeatWrapping,a.generateMipmaps=!1,a.minFilter=c?o.LinearMipmapLinearFilter:o.NearestFilter,a.magFilter=c?o.LinearFilter:o.NearestFilter,t}function C(){const e=[[96,89,80],[100,94,86],[94,72,58],[98,91,82],[86,76,64]],s=new Uint8Array(v*4),r=new Uint8Array(v*4);e.forEach((c,t)=>{s.set([c[0],c[1],c[2],90],t*4),r.set([128,128,255,128],t*4)});const l=(c,t)=>{const a=new o.DataArrayTexture(c,1,1,v);return a.colorSpace=t?o.SRGBColorSpace:o.NoColorSpace,a.magFilter=a.minFilter=o.NearestFilter,a.wrapS=a.wrapT=o.RepeatWrapping,a.needsUpdate=!0,a};return{color:l(s,!0),normal:l(r,!1)}}function k(e,{w:s=512,h:r=1024}={}){const l=performance.now(),c=e.extensions.has("EXT_color_buffer_float")||e.extensions.has("EXT_color_buffer_half_float"),t=h(s,r,{half:c,mips:!1}),a=h(s,r,{srgb:!0}),f=h(s,r),L=Math.min(8,e.capabilities.getMaxAnisotropy());a.texture.anisotropy=f.texture.anisotropy=L;const y={uLayer:{value:0},uH:{value:t.texture},uSize:{value:new o.Vector2(s,r)}},R=p=>new o.ShaderMaterial({vertexShader:M,fragmentShader:p,uniforms:y,depthTest:!1,depthWrite:!1}),b=new o.PlaneGeometry(2,2),d=[_,q,E].map(p=>{const u=new o.Mesh(b,R(p));return u.frustumCulled=!1,u}),m=new o.Scene;m.add(...d);const g=new o.OrthographicCamera(-1,1,1,-1,0,1),z=e.getRenderTarget();e.setRenderTarget(t,0);const S=e.compileAsync(m,g);return e.setRenderTarget(z),S.then(()=>{const p=e.getRenderTarget(),u=e.autoClear,A=e.xr.enabled,T=e.shadowMap.autoUpdate;e.autoClear=!1,e.xr.enabled=!1,e.shadowMap.autoUpdate=!1,[[t,0],[a,1],[f,2]].forEach(([n,F])=>{d.forEach((i,N)=>{i.visible=N===F});for(let i=0;i<v;i++)y.uLayer.value=i,e.setRenderTarget(n,i),e.render(m,g)}),e.setRenderTarget(p),e.autoClear=u,e.xr.enabled=A,e.shadowMap.autoUpdate=T;const x=e.getContext();for(const n of[a,f])e.state.bindTexture(x.TEXTURE_2D_ARRAY,e.properties.get(n.texture).__webglTexture),x.generateMipmap(x.TEXTURE_2D_ARRAY),e.state.unbindTexture();return b.dispose(),d.forEach(n=>n.material.dispose()),t.dispose(),{color:a.texture,normal:f.texture,ms:performance.now()-l}})}export{U as BARK_LAYERS,k as generateBarkAsync,C as placeholderBark};
