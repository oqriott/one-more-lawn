import*as r from"three";import{airAt as E,anyAir as T}from"./air.js";import{WIND as h}from"../../grass/wind.js";const c=192,V=`
attribute vec4 aA;   // r, g, b, alfa
attribute float aR;  // radio (m)
attribute float aSeed;
varying vec4 vA;
varying vec2 vUv;
varying float vSeed;
#include <fog_pars_vertex>
void main() {
  vA = aA; vUv = position.xy; vSeed = aSeed;
  vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float a = aSeed * 6.2831;
  vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * position.xy;
  mvPosition.xy += q * aR;
  gl_Position = projectionMatrix * mvPosition;
  vA.a *= smoothstep(0.35, 1.1, -mvPosition.z); // (pegado a la cámara se apaga: si no, el borde de la bocanada se ve contra lo que tiene adelante)
  #include <fog_vertex>
}`,W=`
varying vec4 vA;
varying vec2 vUv;
varying float vSeed;
uniform vec3 uSun;
#include <fog_pars_fragment>
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() {
  float r = length(vUv);
  if (r > 1.0) discard;
  vec2 o = vec2(vSeed * 17.0, vSeed * 31.0);
  float puff = 0.55 * n2(vUv * 2.2 + o) + 0.3 * n2(vUv * 4.7 + o * 1.7) + 0.15 * n2(vUv * 9.0 + o);
  float a = pow(smoothstep(1.0, 0.1, r), 1.4) * pow(max(puff - 0.12, 0.0) * 1.35, 1.6);
  a *= vA.a;
  if (a < 0.004) discard;
  vec3 c = vA.rgb * uSun * (0.62 + 0.3 * (1.0 - vUv.y * 0.5 - r * 0.3));
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;function G(z){const d=new r.PlaneGeometry(2,2),g=new r.InstancedBufferAttribute(new Float32Array(c*4),4),x=new r.InstancedBufferAttribute(new Float32Array(c),1),M=new r.InstancedBufferAttribute(new Float32Array(c),1);g.setUsage(r.DynamicDrawUsage),x.setUsage(r.DynamicDrawUsage),d.setAttribute("aA",g),d.setAttribute("aR",x),d.setAttribute("aSeed",M);const S=new r.ShaderMaterial({vertexShader:V,fragmentShader:W,transparent:!0,depthWrite:!1,fog:!0,uniforms:r.UniformsUtils.merge([r.UniformsLib.fog,{uSun:{value:new r.Color(1.05,.98,.88)}}])}),i=new r.InstancedMesh(d,S,c);i.instanceMatrix.setUsage(r.DynamicDrawUsage),i.frustumCulled=!1,i.count=0,i.renderOrder=4,i.name="soplahojasFx",z.add(i);const u=[];for(let n=0;n<c;n++)u.push({on:!1,kind:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,age:0,life:1,r0:.05,r1:.3,a0:.2,c:[1,1,1],drag:2,seed:0});let l=0,b=0;function _(){for(let o=0;o<c;o++){const s=(l+o)%c;if(!u[s].on)return l=(s+1)%c,u[s]}const n=u[l];return l=(l+1)%c,n}const A=[.5,.55,.66],w=[.62,.55,.42];function P(n,o,s=1){const t=_();t.on=!0,t.kind=0,t.x=n.x,t.y=n.y,t.z=n.z;const v=.5+Math.random()*.6;t.vx=o.x*v+(Math.random()-.5)*.15,t.vy=o.y*v+.12+Math.random()*.1,t.vz=o.z*v+(Math.random()-.5)*.15,t.age=0,t.life=1.3+Math.random()*1.2,t.r0=.03,t.r1=.22+.22*s,t.a0=.05+.1*s;const e=.9+Math.random()*.15;t.c=[A[0]*e,A[1]*e,A[2]*e],t.drag=2.5,t.seed=Math.random()}function k(n,o,s,t,v,e,m=1){const a=_();a.on=!0,a.kind=1,a.x=n,a.y=o,a.z=s,a.vx=t,a.vy=v,a.vz=e,a.age=0,a.life=.7+Math.random()*.9,a.r0=.04,a.r1=.2+.25*m,a.a0=.07+.11*m;const f=.85+Math.random()*.3;a.c=[w[0]*f,w[1]*f,w[2]*f*(.9+Math.random()*.2)],a.drag=3.2,a.seed=Math.random()}const D=new r.Matrix4,y={x:0,y:0,z:0},q=h.dirX*h.strength*.4,X=h.dirZ*h.strength*.4;function I(n,o){const s=T();let t=0;for(let v=0;v<c;v++){const e=u[v];if(!e.on)continue;if(e.age+=n,e.age>=e.life){e.on=!1;continue}let m=q,a=e.kind===0?.18:-.05,f=X;if(s){const C=o(e.x,e.z);E(e.x,e.y,e.z,C,y)>.2&&(m=y.x*.8,a=y.y*.8+(e.kind===1?.25:.1),f=y.z*.8)}const U=1-Math.exp(-e.drag*n);e.vx+=(m-e.vx)*U,e.vy+=(a-e.vy)*U,e.vz+=(f-e.vz)*U,e.x+=e.vx*n,e.y+=e.vy*n,e.z+=e.vz*n;const F=o(e.x,e.z);e.y<F+.03&&(e.y=F+.03,e.vy<0&&(e.vy=0));const p=e.age/e.life,R=e.r0+(e.r1-e.r0)*(1-(1-p)*(1-p)),B=e.a0*Math.min(1,e.age/.12)*(1-p)*(1-p);D.makeTranslation(e.x,e.y,e.z),i.setMatrixAt(t,D),g.setXYZW(t,e.c[0],e.c[1],e.c[2],B),x.setX(t,R),M.setX(t,e.seed),t++}b=t,i.count=t,t&&(i.instanceMatrix.needsUpdate=!0,g.needsUpdate=!0,x.needsUpdate=!0,M.needsUpdate=!0)}return{smoke:P,dust:k,update:I,get count(){return b},dispose(){z.remove(i),d.dispose(),S.dispose()}}}export{G as createBlowerFx};
