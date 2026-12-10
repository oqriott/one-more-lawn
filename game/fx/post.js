import*as i from"three";import{EffectComposer as U}from"three/addons/postprocessing/EffectComposer.js";import{RenderPass as D}from"three/addons/postprocessing/RenderPass.js";import{ShaderPass as M}from"three/addons/postprocessing/ShaderPass.js";import{UnrealBloomPass as R}from"three/addons/postprocessing/UnrealBloomPass.js";import{Pass as z,FullScreenQuad as C}from"three/addons/postprocessing/Pass.js";import{SUN as w}from"../world/sun.js";class P extends R{render(e,c,u){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const l=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),this.highPassUniforms.tDiffuse.value=u.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let r=this.renderTargetBright;for(let o=0;o<this.nMips;o++){const t=this.separableBlurMaterials[o];this.fsQuad.material=t,t.uniforms.colorTexture.value=r.texture,t.uniforms.direction.value=R.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[o]),e.clear(),this.fsQuad.render(e),t.uniforms.colorTexture.value=this.renderTargetsHorizontal[o].texture,t.uniforms.direction.value=R.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[o]),e.clear(),this.fsQuad.render(e),r=this.renderTargetsVertical[o]}this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=l}}const B=w.dir,_=1.4,k="varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",F=`
  uniform sampler2D tScene; uniform vec2 uSun; uniform vec2 uPx; uniform float uAsp;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tScene, vUv + uPx * vec2(-1.0, -1.0)).rgb + texture2D(tScene, vUv + uPx * vec2(1.0, -1.0)).rgb
           + texture2D(tScene, vUv + uPx * vec2(-1.0, 1.0)).rgb + texture2D(tScene, vUv + uPx * vec2(1.0, 1.0)).rgb;
    if (any(greaterThanEqual(floatBitsToUint(c) & 0x7fffffffu, uvec3(0x7f800000u)))) c = vec3(0.0); // NaN/Inf: nada
    c = min(c * 0.25, vec3(RAYS_CLAMP));
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    vec2 d = (vUv - uSun) * vec2(uAsp, 1.0);
    float d2 = dot(d, d);
    gl_FragColor = vec4(c * smoothstep(RAYS_T0, RAYS_T1, l) * (exp(-d2 * RAYS_FALL) + 0.06 * exp(-d2 * 2.5)), 1.0);
  }`,Y=`
  uniform sampler2D tSrc; uniform vec2 uSun; uniform float uSpan; uniform float uJit; uniform float uAsp; uniform vec2 uUp;
  varying vec2 vUv;
  void main() {
    // hacia el sol, pero como mucho RAYS_LEN pantallas (de alto): el haz se va apagando con la distancia y lo que está lejos del
    // sol en la pantalla (el piso, el cerco de abajo) no queda velado
    vec2 dir = uSun - vUv;
    float dist = length(dir * vec2(uAsp, 1.0));
    dir *= uSpan * min(dist, RAYS_LEN) / max(dist, 1e-5);
    // sin tramado: la segunda pasada promedia justo el hueco entre dos lecturas de la primera (8 x 8 = 64 pasos parejos)
    const float j = 0.5;
    vec3 acc = vec3(0.0); float ws = 0.0;
    for (int i = 0; i < 8; i++) {
      float t = (float(i) + j) * 0.125;
      vec2 p = vUv + dir * t;
      vec2 q = abs(p - 0.5);
      float w = 1.0 - 0.97 * t * uJit; w *= 0.35 + 0.65 * w;             // lo de cerca pesa más (sólo en la pasada larga): el haz se apaga a lo largo
      acc += texture2D(tSrc, p).rgb * (w * step(max(q.x, q.y), 0.5)); // fuera de la pantalla no hay luz
      ws += w;
    }
    // (etapa 2) el sol va bajo: justo debajo de él en la pantalla está el paisaje del horizonte, y a cielo abierto el velo lo
    // tapaba. Hacia abajo (uUp = hacia dónde queda "arriba" del mundo en la pantalla) el haz queda en 1 - RAYS_DOWN; a los costados
    // y hacia arriba (las copas), entero. Sólo en la pasada final (uJit 0).
    vec2 sp = (vUv - uSun) * vec2(uAsp, 1.0);
    float down = smoothstep(0.15, 0.85, -dot(sp, uUp) / max(dist, 1e-5)) * smoothstep(0.02, 0.12, dist);
    gl_FragColor = vec4(acc / ws * (1.0 - RAYS_DOWN * down * (1.0 - uJit)), 1.0);
  }`,T=(n,e,c)=>{const u=Math.min(1,Math.max(0,(n-e)/(c-e)));return u*u*(3-2*u)};class j extends z{constructor(e,c){super(),this.needsSwap=!1,this.camera=e,this.fu=c,this.on=!0,this.under=0,this.k=0;const u={type:i.HalfFloatType,depthBuffer:!1};this.rtA=new i.WebGLRenderTarget(4,4,u),this.rtA.texture.name="post.rays.a",this.rtB=new i.WebGLRenderTarget(4,4,u),this.rtB.texture.name="post.rays.b";const l=new i.Vector2,r=(o,t,x)=>new i.ShaderMaterial({uniforms:o,vertexShader:k,fragmentShader:t,defines:x,depthTest:!1,depthWrite:!1,toneMapped:!1});this.mask=r({tScene:{value:null},uSun:{value:l},uPx:{value:new i.Vector2},uAsp:{value:1}},F,{RAYS_CLAMP:"6.0",RAYS_T0:"0.6",RAYS_T1:"1.8",RAYS_FALL:"13.0"}),this.blur=r({tSrc:{value:null},uSun:{value:l},uSpan:{value:1},uJit:{value:1},uAsp:{value:1},uUp:{value:new i.Vector2(0,1)}},Y,{RAYS_LEN:"0.65",RAYS_DOWN:"0.85"}),this.v2=new i.Vector3,this.sun=l,this.quad=new C(null),this.v=new i.Vector3,c.tRays.value=this.rtA.texture}setSize(e,c){const u=Math.min(.25,360/Math.max(1,c)),l=Math.max(2,Math.round(e*u)),r=Math.max(2,Math.round(c*u));this.rtA.setSize(l,r),this.rtB.setSize(l,r),this.mask.uniforms.uPx.value.set(1/Math.max(1,e),1/Math.max(1,c)),this.mask.uniforms.uAsp.value=this.blur.uniforms.uAsp.value=e/Math.max(1,c)}render(e,c,u){const l=this.fu;if(l.uRays.value=0,this.k=0,!this.on||this.under>.6)return;const r=this.camera,o=this.v.copy(B).transformDirection(r.matrixWorldInverse);if(o.z>-.05)return;const t=r.projectionMatrix.elements,x=(t[0]*o.x+t[8]*o.z)/-o.z,f=(t[5]*o.y+t[9]*o.z)/-o.z,h=(1-T(Math.max(Math.abs(x),Math.abs(f)),1,2.1))*(1-T(this.under,0,.6));if(h<.004)return;this.sun.set(x*.5+.5,f*.5+.5);const d=this.blur.uniforms.uUp.value,s=this.v2.set(0,1,0).transformDirection(r.matrixWorldInverse).multiplyScalar(.02).add(o).normalize();s.z<-.02&&d.set(((t[0]*s.x+t[8]*s.z)/-s.z-x)*this.blur.uniforms.uAsp.value,(t[5]*s.y+t[9]*s.z)/-s.z-f),s.z>=-.02||d.lengthSq()<1e-12?d.set(0,1):d.normalize();const p=this.quad,S=e.autoClear;e.autoClear=!1,this.mask.uniforms.tScene.value=u.texture,p.material=this.mask,e.setRenderTarget(this.rtA),p.render(e);const v=this.blur.uniforms;v.tSrc.value=this.rtA.texture,v.uSpan.value=1,v.uJit.value=1,p.material=this.blur,e.setRenderTarget(this.rtB),p.render(e),v.tSrc.value=this.rtB.texture,v.uSpan.value=1/8,v.uJit.value=0,e.setRenderTarget(this.rtA),p.render(e),e.autoClear=S,this.k=h,l.uRays.value=h*_}dispose(){this.rtA.dispose(),this.rtB.dispose(),this.mask.dispose(),this.blur.dispose(),this.quad.dispose()}}const I={name:"CPFinal",uniforms:{tDiffuse:{value:null},tBloom:{value:null},uBloom:{value:1},tRays:{value:null},uRays:{value:0},uRes:{value:new i.Vector2(1,1)},uTime:{value:0},uDrunk:{value:0},uInhale:{value:0},uImpact:{value:0},uGrain:{value:.045},uCA:{value:1},uVig:{value:1},uUnder:{value:0},uWet:{value:0}},vertexShader:`
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform sampler2D tBloom;
    uniform float uBloom;
    uniform sampler2D tRays;
    uniform float uRays;
    uniform vec2 uRes;
    uniform float uTime, uDrunk, uInhale, uImpact, uGrain, uCA, uVig, uUnder, uWet;
    varying vec2 vUv;
    float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    // gotas en la cámara (lago, 2026-10-12): celdas con una gota cada tanto (algunas se escurren despacio); adentro de la gota la
    // imagen se ve corrida y dada vuelta (lente) y el borde de abajo brilla. Devuelve el corrimiento (xy) y el brillo (z).
    vec3 lensDrops(vec2 uv, float wet, float t) {
      vec3 acc = vec3(0.0);
      float asp = uRes.x / max(uRes.y, 1.0);
      for (int L = 0; L < 2; L++) {
        float fl = float(L);
        vec2 grid = vec2(5.5 * asp, 5.5) * (1.0 + fl * 0.9);
        vec2 st = uv * grid;
        vec2 cell = floor(st), f = fract(st);
        float h = hash12(cell + fl * 37.1);
        if (h > wet * (0.75 - fl * 0.2)) continue;
        float h2 = hash12(cell * 1.7 + 11.3 + fl), h3 = hash12(cell * 2.3 - 5.1 + fl);
        vec2 c = vec2(0.28 + 0.44 * h2, 0.3 + 0.45 * h3);
        c.y -= fract(t * (0.015 + 0.04 * h) + h3) * 0.22 * step(0.55, h2); // algunas se escurren
        vec2 d = f - c;
        float r = (0.1 + 0.13 * h2) * (1.0 - fl * 0.3);
        float len = length(d * vec2(1.0, 1.15));
        float k = 1.0 - smoothstep(r * 0.8, r, len);
        if (k <= 0.0) continue;
        float s = clamp(wet * 1.6, 0.0, 1.0);
        acc.xy += -d / grid * 2.6 * k * s;
        acc.z += smoothstep(r * 0.5, r * 0.95, len) * k * 0.25 * s * smoothstep(0.0, r, -d.y + r * 0.3);
      }
      return acc;
    }
    // escena + bloom (lo que antes quedaba en el target después del blend aditivo: rgb + bloom.rgb · bloom.a)
    vec3 scn(vec2 uv) {
      vec3 c = texture2D(tDiffuse, uv).rgb;
      if (uBloom > 0.5) { vec4 b = texture2D(tBloom, uv); c += b.rgb * b.a; }
      return c;
    }
    float scnG(vec2 uv) {
      float c = texture2D(tDiffuse, uv).g;
      if (uBloom > 0.5) { vec4 b = texture2D(tBloom, uv); c += b.g * b.a; }
      return c;
    }
    vec3 sampleCA(vec2 uv, float ca) {
      vec2 off = (uv - 0.5) * ca;
      return vec3(scn(uv + off).r, scnG(uv), scn(uv - off).b);
    }
    void main() {
      vec2 c0 = vUv - 0.5;
      // golpe: zoom corto hacia el centro
      vec2 uv = 0.5 + c0 * (1.0 - uImpact * 0.03);
      float dr = uDrunk;
      if (dr > 0.002) {
        float t = uTime;
        uv += vec2(sin(uv.y * 7.0 + t * 1.3), cos(uv.x * 6.0 + t * 1.1)) * 0.0045 * dr;
        float a = sin(t * 0.6) * 0.014 * dr;
        vec2 cc = uv - 0.5;
        uv = 0.5 + mat2(cos(a), sin(a), -sin(a), cos(a)) * cc * (1.0 - 0.012 * dr * sin(t * 0.8));
      }
      // (lago) abajo del agua: todo ondula despacio · gotas en la cámara
      float un = uUnder;
      if (un > 0.002) uv += vec2(sin(uv.y * 16.0 + uTime * 2.0) + 0.5 * sin(uv.y * 31.0 - uTime * 2.9), cos(uv.x * 13.0 + uTime * 1.6)) * 0.0028 * un;
      vec3 drop = vec3(0.0);
      if (uWet > 0.002) { drop = lensDrops(vUv, uWet, uTime); uv += drop.xy; }
      float r2 = dot(c0, c0);
      float ca = uCA * 0.012 * r2 * (1.0 + uImpact * 5.0 + dr * 2.0 + un * 3.0);
      vec3 col = ca > 1e-7 ? sampleCA(uv, ca) : scn(uv); // (sin efectos de cámara: una sola lectura)
      if (uRays > 0.0) {
        // rayos de sol (dorados): se ven sobre lo oscuro (copas, troncos); sobre el cielo, que ya es claro, casi no suman (así a
        // cielo abierto el sol no encandila ni borra las nubes)
        float rl = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col += texture2D(tRays, uv).rgb * (uRays * (1.0 - 0.85 * smoothstep(0.35, 1.2, rl))) * vec3(1.0, 0.82, 0.54);
      }
      if (uWet > 0.002) col += drop.z * vec3(0.9, 0.95, 1.0) * (0.3 + dot(col, vec3(0.3)));
      // NaN/Inf → negro (comparación de bits: el compilador de D3D no la puede "optimizar")
      if (any(greaterThanEqual(floatBitsToUint(col) & 0x7fffffffu, uvec3(0x7f800000u)))) col = vec3(0.0);
      if (dr > 0.002) {
        vec2 ghost = vec2(sin(uTime * 0.71), cos(uTime * 0.53) * 0.5) * 0.016 * dr + vec2(0.007 * dr, 0.0);
        vec3 g = sampleCA(uv + ghost, ca);
        vec2 px = (1.5 + 3.5 * dr) / uRes;
        vec3 b = scn(uv + vec2(px.x, 0.0)) + scn(uv - vec2(px.x, 0.0))
               + scn(uv + vec2(0.0, px.y)) + scn(uv - vec2(0.0, px.y));
        col = mix(col, b * 0.25, 0.55 * smoothstep(0.15, 1.0, dr));
        col = mix(col, g, 0.45 * smoothstep(0.05, 0.6, dr));
      }
      if (un > 0.002) { // (lago) abajo del agua: borroso, verdoso, sin rojos
        vec2 px = 3.5 / uRes;
        vec3 b = scn(uv + px) + scn(uv - px) + scn(uv + vec2(px.x, -px.y)) + scn(uv - vec2(px.x, -px.y));
        col = mix(col, b * 0.25, 0.65 * un);
        float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(col, l * vec3(0.55, 1.0, 0.86) * 1.05 + vec3(0.002, 0.007, 0.006), 0.72 * un);
      }
      // ── gradación (lineal, antes del tone mapping) ──
      col = max(col, 0.0);
      col *= vec3(1.05, 1.0, 0.92);                       // balance cálido
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      float sh = 1.0 - smoothstep(0.0, 0.22, lum);        // sombras → frías
      float hi = smoothstep(0.3, 1.6, lum);               // altas → cálidas
      col *= mix(vec3(1.0), vec3(0.92, 0.98, 1.09), sh * 0.55);
      col *= mix(vec3(1.0), vec3(1.08, 1.0, 0.86), hi * 0.55);
      lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(lum), col, 0.9);                     // un poco desaturado
      vec3 lc = log2(col + 1e-4);                         // contraste en log alrededor del gris medio
      col = exp2((lc - log2(0.18)) * 1.08 + log2(0.18));
      col *= 1.0 + uInhale * vec3(0.07, 0.025, -0.03);    // pitada: más cálido
      col *= 1.0 + uImpact * 0.25;
      // viñeta (se cierra un poco al pitar y con la borrachera)
      float d = length(c0 * vec2(1.0, 0.82)) * (1.0 + dr * 0.18 + uInhale * 0.16 + uUnder * 0.3);
      col *= mix(1.0, 0.6, smoothstep(0.32, 0.9, d) * max(uVig, max(uUnder, max(dr, uInhale))));
      // grano de película (más visible en los medios)
      float n = hash12(vUv * uRes + fract(uTime * 7.31) * 517.0) - 0.5;
      if (uGrain > 0.0) col *= 1.0 + n * uGrain;
      gl_FragColor = vec4(col, 1.0);
      // ACES + sRGB (three los agrega porque esta pasada dibuja a la pantalla, como hacía OutputPass)
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`},A=n=>n&&n.msaa!=null?n.msaa:4;function N({renderer:n,scene:e,camera:c,quality:u}){const l=n.getSize(new i.Vector2),r=n.getPixelRatio(),o=new i.WebGLRenderTarget(Math.max(1,l.x*r),Math.max(1,l.y*r),{type:i.HalfFloatType,samples:A(u)});o.texture.name="post.rt";const t=new U(n,o);t.setPixelRatio(r),t.setSize(l.x,l.y);const x=new D(e,c),f=new P(new i.Vector2(l.x,l.y),.28,.6,1.7),h=new M(I);h.needsSwap=!1,t.addPass(x),t.addPass(f);const d=new j(c,h.uniforms);t.addPass(d),t.addPass(h),f.materialHighPassFilter.fragmentShader=f.materialHighPassFilter.fragmentShader.replace("vec4 texel = texture2D( tDiffuse, vUv );","vec4 texel = texture2D( tDiffuse, vUv ); uvec3 tb = floatBitsToUint(texel.rgb) & 0x7fffffffu; if (any(greaterThanEqual(tb, uvec3(0x7f800000u)))) texel = vec4(0.0); texel.rgb = clamp(texel.rgb, 0.0, 64.0);"),f.materialHighPassFilter.needsUpdate=!0;const s=h.uniforms;s.uRes.value.set(l.x*r,l.y*r),s.tBloom.value=f.renderTargetsHorizontal[0].texture;const p=a=>{f.enabled=a,s.uBloom.value=a?1:0,d.on=a};p(!!(u&&u.bloom));const S=a=>{s.uGrain.value=a?.045:0,s.uCA.value=a?1:0,s.uVig.value=a?1:0};S(!(u&&u.camFx===!1));let v=0,y=0,b=0;return{composer:t,uniforms:s,rays:d,render(a,g,m={}){a=Math.min(a||.016,.1),v+=((m.drunk||0)-v)*(1-Math.exp(-2.5*a)),y+=((m.inhale||0)-y)*(1-Math.exp(-6*a)),b=Math.max(b*Math.exp(-7*a),m.impact||0),s.uTime.value=g||0,s.uDrunk.value=v<.002?0:v,s.uInhale.value=y,s.uImpact.value=b<.002?0:b,s.uUnder.value=m.under>.002?Math.min(1,m.under):0,s.uWet.value=m.wet>.002?Math.min(1,m.wet):0,d.under=s.uUnder.value,t.render(a)},setSize(a,g){const m=n.getPixelRatio();t.setPixelRatio(m),t.setSize(a,g),s.uRes.value.set(a*m,g*m)},setQuality(a){p(!!(a&&a.bloom)),S(!(a&&a.camFx===!1)),o.samples!==A(a)&&(o.samples=A(a),o.dispose());const g=n.getSize(new i.Vector2);this.setSize(g.x,g.y)},onEvent(a){a&&a.type==="impact"&&(b=Math.max(b,Math.min(1,a.strength||.5)))}}}export{N as createPost};
