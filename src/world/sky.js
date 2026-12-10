import*as t from"three";import{dataTex as g,tfbm as s}from"./gfx.js";import{SUN as h,SUN_FIXED as v,SUN_FOG_U as F}from"./sun.js";const d=v,m=o=>o.toFixed(5),f=`
uniform vec3 cpSun;
#define CP_SUN (dot(cpSun, cpSun) > 0.5 ? cpSun : vec3(${m(d.x)}, ${m(d.y)}, ${m(d.z)}))
vec3 cpSkyGradient(vec3 d) {
  float yy = clamp(d.y, 0.0, 1.0);
  float mu = dot(d, CP_SUN);
  float muP = clamp(mu, 0.0, 1.0);
  vec2 dz = d.xz / max(length(d.xz), 1e-4);
  float muAz = clamp(dot(dz, normalize(CP_SUN.xz)) * 0.5 + 0.5, 0.0, 1.0);
  float hz = pow(1.0 - yy, 7.0);
  float hz2 = pow(max(1.0 - yy, 0.0), 2.2);
  vec3 c = mix(vec3(0.028, 0.092, 0.345), vec3(0.125, 0.285, 0.610), hz2);
  vec3 horCool = vec3(0.400, 0.545, 0.730);
  vec3 horWarm = vec3(1.300, 0.640, 0.230);
  vec3 hor = mix(horCool, horWarm, pow(muAz, 2.2));
  c = mix(c, hor, hz);
  // banda cálida más ancha del lado del sol
  c = mix(c, vec3(1.05, 0.52, 0.21), pow(1.0 - yy, 3.0) * pow(muAz, 4.0) * 0.5);
  // halo del sol (dispersión hacia adelante)
  c += vec3(1.00, 0.58, 0.24) * (0.24 * pow(muP, 5.0) + 0.75 * pow(muP, 32.0)) + vec3(1.0, 0.78, 0.5) * 2.6 * pow(muP, 500.0);
  // lado opuesto al sol: cinturón rosado apenas sobre el horizonte
  c += vec3(0.11, 0.05, 0.08) * max(-mu, 0.0) * exp(-yy * 12.0);
  return c;
}
// Color de la bruma para un rayo de vista (se aplana hacia el horizonte).
vec3 cpFogColor(vec3 d) {
  vec3 h = normalize(vec3(d.x, max(d.y, 0.0) * 0.3 + 0.02, d.z));
  return cpSkyGradient(h);
}
`;function _(){const o=t.ShaderChunk;o.fog_fragment.includes("cpFogColor")||(o.fog_pars_vertex=`#ifdef USE_FOG
	varying float vFogDepth;
	varying vec3 vFogWDir;
#endif`,o.fog_vertex=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
	vFogWDir = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;
#endif`,o.fog_pars_fragment=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	varying vec3 vFogWDir;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
`+f+"#endif",o.fog_fragment=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float cpFd = fogDensity * 0.72;
		float fogFactor = 1.0 - exp( - cpFd * cpFd * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	// a prueba de shaders que no escriban vFogWDir (nunca NaN)
	vec3 cpFogDir = vFogWDir / max( length( vFogWDir ), 1e-4 );
	// más bruma pegada al suelo, menos mirando hacia arriba
	fogFactor *= 1.0 - 0.55 * smoothstep( 0.05, 0.5, cpFogDir.y );
	// (lago, 2026-10-12) abajo del agua lago/swim.js pone fogColor NEGATIVO: la bruma es ese color (turbio, parejo), no el cielo
	vec3 cpFC = fogColor.r < 0.0 ? -fogColor : cpFogColor( cpFogDir );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, cpFC, fogFactor );
#endif`)}function x(){return g(256,256,(i,l,r)=>{const n=i/256,e=l/256;r[0]=s(n,e,4,5,101)*255,r[1]=s(n,e,8,4,202)*255,r[2]=s(n,e,16,3,303)*255},{srgb:!1,aniso:1})}const y=`
varying vec3 vDir;
void main() {
  vDir = position;
  // centrado en la cámara (sólo rotación de la vista) y siempre en el plano lejano
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = p.xyww;
}`,S=`
uniform sampler2D uNoise;
uniform float uTime;
uniform float uEnv;
varying vec3 vDir;
${f}
float cpCloud(vec2 p) {
  float n = texture2D(uNoise, p).r * 0.58 + texture2D(uNoise, p * 2.31 + vec2(0.31, 0.17)).g * 0.29 + texture2D(uNoise, p * 5.7 + vec2(0.63, 0.41)).b * 0.13;
  return n;
}
void main() {
  vec3 d = normalize(vDir);
  float mu = dot(d, CP_SUN);
  vec3 c = cpSkyGradient(d);
  // nubes: proyección a un plano alto, derivan con el tiempo
  if (d.y > 0.0) {
    vec2 cp = d.xz / (d.y + 0.07);
    vec2 uv = cp * vec2(0.075, 0.11) + uTime * vec2(0.0011, 0.0006);
    float n = cpCloud(uv);
    float cov = smoothstep(0.53, 0.76, n);
    vec2 toSun = normalize(CP_SUN.xz) * 0.035;
    float n2 = cpCloud(uv + toSun * vec2(0.075, 0.11) * 8.0);
    float thick = clamp((n2 - n) * 5.0 + 0.45, 0.0, 1.0);
    float muP = clamp(mu, 0.0, 1.0);
    vec3 lit = vec3(1.15, 0.62, 0.30) * (0.58 + 1.7 * pow(muP, 6.0));
    vec3 pinkish = vec3(0.82, 0.45, 0.41);
    vec3 dark = vec3(0.21, 0.21, 0.34);
    vec3 cc = mix(lit, pinkish, 0.45 * (1.0 - muP));
    cc = mix(cc, dark, thick * 0.85 * smoothstep(0.55, 0.85, n));
    // borde fino brillante a contraluz
    cc += vec3(1.6, 1.0, 0.55) * pow(muP, 12.0) * (1.0 - smoothstep(0.5, 0.65, n)) * 1.5;
    float fade = smoothstep(0.0, 0.16, d.y);
    cc = mix(cpFogColor(d), cc, smoothstep(0.0, 0.35, d.y) * 0.7 + 0.3);
    c = mix(c, cc, cov * fade * 0.92);
  }
  if (uEnv < 0.5) {
    // disco del sol (HDR → bloom) con oscurecimiento del borde
    float disk = smoothstep(0.99983, 0.99991, mu);
    c += vec3(42.0, 30.0, 17.0) * disk;
    // por debajo del horizonte: la misma bruma (nunca se ve, salvo en los bordes del mapa)
    if (d.y < 0.0) c = cpFogColor(d);
  } else {
    // en el mapa de entorno, abajo es pasto/tierra iluminada
    vec3 ground = vec3(0.10, 0.11, 0.05);
    c = mix(c, mix(cpFogColor(d) * 0.6, ground, smoothstep(0.0, 0.25, -d.y)), 1.0 - smoothstep(-0.02, 0.0, d.y));
  }
  gl_FragColor = vec4(max(c, vec3(0.0)), 1.0);
}`;function z(o,i,l){const r=x(),n=a=>new t.ShaderMaterial({uniforms:{uNoise:{value:r},uTime:a?{value:0}:l.uTime,uEnv:{value:a?1:0},cpSun:a?{value:v.clone()}:F()},vertexShader:y,fragmentShader:S,side:t.BackSide,depthWrite:!1,depthTest:!0,fog:!1}),e=new t.Mesh(new t.SphereGeometry(10,48,24),n(!1));e.frustumCulled=!1,e.renderOrder=1e5,e.name="sky",o.add(e);let p=null;try{const a=new t.Scene,c=new t.Mesh(new t.SphereGeometry(10,48,24),n(!0));c.frustumCulled=!1,a.add(c);const u=new t.PMREMGenerator(i);p=u.fromScene(a,0,.1,50).texture,u.dispose(),c.geometry.dispose(),c.material.dispose()}catch(a){console.warn("[mundo] sin mapa de entorno",a)}return{dome:e,envTex:p,sunDir:h.dir,update(a){e.position.copy(a.position)}}}export{f as SKY_FUNCS,z as createSky,_ as installFog};
