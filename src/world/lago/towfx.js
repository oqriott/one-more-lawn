import*as c from"three";import{WATER as b}from"../layout.js";const u=384,P=b.WL;function T({scene:U,camera:k,renderer:g}){const a=new Float32Array(u*3),v=new Float32Array(u*2),d=[];for(let e=0;e<u;e++)d.push({k:-1,vx:0,vy:0,vz:0,t:0,life:0,s0:0,s1:0,a0:0}),a[e*3+1]=-999;const p=new c.BufferGeometry,A=new c.BufferAttribute(a,3),y=new c.BufferAttribute(v,2);A.setUsage(c.DynamicDrawUsage),y.setUsage(c.DynamicDrawUsage),p.setAttribute("position",A),p.setAttribute("aSA",y);const w={uScale:{value:400}},z=new c.ShaderMaterial({uniforms:w,transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec2 aSA; uniform float uScale; varying float vA; varying float vK;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vA = aSA.y; vK = aSA.x < 0.0 ? 1.0 : 0.0; // (tamaño negativo = espuma)
        gl_PointSize = aSA.y > 0.002 ? max(1.5, abs(aSA.x) * uScale / max(0.3, -mv.z)) : 0.0;
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:`
      varying float vA; varying float vK;
      void main() {
        vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0;
        if (r > 1.0) discard;
        float a; vec3 col;
        if (vK < 0.5) { a = 1.0 - smoothstep(0.45, 1.0, r); col = mix(vec3(0.66, 0.74, 0.76), vec3(0.96, 0.98, 1.0), smoothstep(0.6, -0.4, d.y)); }
        else { float ang = atan(d.y, d.x); float n = 0.5 + 0.25 * sin(ang * 3.0 + vA * 40.0) + 0.25 * sin(ang * 5.0 - vA * 23.0); a = (1.0 - smoothstep(0.15 + 0.35 * n, 1.0, r)) * 0.85; col = vec3(0.9, 0.93, 0.92); }
        a *= vA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`}),f=new c.Points(p,z);f.frustumCulled=!1,f.renderOrder=9,f.name="towSpray",U.add(f);let x=0,h=0;const S={spawned:0};function M(){const e=x;return x=(x+1)%u,e}function E(e,m,n,t,s,i,l=.045){const o=M(),r=d[o];r.k=0,r.vx=t,r.vy=s,r.vz=i,r.t=0,r.life=2.5,r.s0=r.s1=l,r.a0=.85,a[o*3]=e,a[o*3+1]=m,a[o*3+2]=n,v[o*2]=l,v[o*2+1]=r.a0,S.spawned++}function D(e,m,n=.35,t=1.1,s=P+.03,i=.45){const l=M(),o=d[l];o.k=1,o.vx=(Math.random()-.5)*.1,o.vy=.02,o.vz=(Math.random()-.5)*.1,o.t=0,o.life=t,o.s0=n*.55,o.s1=n,o.a0=i,a[l*3]=e,a[l*3+1]=s,a[l*3+2]=m,v[l*2]=-o.s0,v[l*2+1]=i,S.spawned++}function F(e){const m=g&&g.domElement?g.domElement.height:720;w.uScale.value=m/(2*Math.tan(c.MathUtils.degToRad(k.fov)/2)),h=0;for(let n=0;n<u;n++){const t=d[n];if(t.k<0)continue;if(t.t+=e,t.t>=t.life){t.k=-1,v[n*2+1]=0,a[n*3+1]=-999;continue}h++;const s=n*3;if(t.k===0){t.vy-=9.8*e,a[s]+=t.vx*e,a[s+1]+=t.vy*e,a[s+2]+=t.vz*e;const i=Math.max(P,b.heightAt(a[s],a[s+2]));a[s+1]<=i&&t.vy<0&&(t.life=Math.min(t.life,t.t+.05),a[s+1]=i),v[n*2+1]=t.a0}else{const i=t.t/t.life;a[s]+=t.vx*e,a[s+1]+=t.vy*e,a[s+2]+=t.vz*e,v[n*2]=-(t.s0+(t.s1-t.s0)*Math.sqrt(i)),v[n*2+1]=t.a0*Math.min(1,i*8)*(1-i)*(1-i)}}f.visible=h>0,h&&(A.needsUpdate=!0,y.needsUpdate=!0)}return{drop:E,foam:D,update:F,stats:S,mesh:f}}export{T as createTowFx};
