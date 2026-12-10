import{SHARED as y}from"../gfx.js";import{WIND as g}from"../../grass/wind.js";import*as L from"three";const E=`
  vec3 clothRow( vec3 B, vec3 A, vec3 W, float L, float u, float v, float s, float P ) {
    vec3 S = cross( A, W );
    float limp = 1.0 - smoothstep( 0.18, 0.85, s );                 // 1 = sin viento: cuelga
    float amp = mix( 0.36, 0.72, limp ) + 0.1 * ( 1.0 - smoothstep( 0.6, 1.3, s ) );
    float amp2 = mix( 0.32, 0.06, limp );
    float lam = mix( 0.82, 0.52, limp );                            // largo de onda (en largos de tela)
    float dv = v * mix( 0.95, 0.12, limp );                          // ondas en diagonal; colgando, todas las filas iguales
    float droop = mix( 0.04, 1.45, limp );
    const int N = 12;
    float du = u / float( N );
    vec3 p = B;
    for ( int i = 0; i < N; i ++ ) {
      float uu = ( float( i ) + 0.5 ) * du;
      float ph = amp * ( 0.16 + 0.84 * uu ) * sin( 6.2832 * uu / lam - P + dv )
               + amp2 * uu * uu * sin( 12.566 * uu / lam - 1.9 * P + dv * 2.3 );
      float be = droop * uu * ( 0.6 + 0.4 * uu );
      p += ( cos( be ) * ( cos( ph ) * W + sin( ph ) * S ) - sin( be ) * A ) * ( du * L );
    }
    return p;
  }`;function b(m,v,M,x){const o=m.width,w=m.data,p=v*o-.5,e=M*o-.5,a=Math.floor(p),n=Math.floor(e),i=p-a,u=e-n,l=(c,f)=>w[((f%o+o)%o*o+(c%o+o)%o)*4+x]/255,s=l(a,n),t=l(a+1,n),r=l(a,n+1),h=l(a+1,n+1);return(s+(t-s)*i)*(1-u)+(r+(h-r)*i)*u}function S(m){const v=m.map(()=>new L.Vector4(g.dirX,g.dirZ,.6,0)),M=m.map((e,a)=>({s:.6,P:a*2.39+.7,k:a*1.73+.4})),x={value:v};let o=null;const w=(e,a,n)=>{if(!o){const c=typeof window<"u"&&window.GAME,f=c&&c.scene&&c.scene.getObjectByName("grassLOD0"),d=f&&f.material&&f.material.uniforms;d&&d.uNoise&&d.uNoise.value&&d.uNoise.value.image&&d.uNoise.value.image.data&&(o=d)}if(!o)return .35+.3*Math.sin(n*.7+e*.1)*Math.sin(n*.23+a*.1);const i=o.uWind.value,u=o.uTime.value,l=o.uNoise.value.image,s=e-i.x*u*i.w,t=a-i.y*u*i.w,r=b(l,s*.021,t*.021,2),h=b(l,s*.058+.37,t*.058+.71,1);return Math.min(1,Math.max(0,(r-.38)*2.1+(h-.5)*.55))},p={uniform:x,flags:M,force:null,update(e,a){if(!(e>0))return;const n=y.uWind.value.z/.75,i=Math.hypot(g.dirX,g.dirZ)||1,u=g.dirX/i,l=g.dirZ/i;for(let s=0;s<m.length;s++){const t=M[s],r=m[s],h=w(r.x,r.z,a),c=p.force!=null?p.force:Math.min(1.3,Math.max(0,n*(.28+1.05*h)));t.g=h,t.s+=(c-t.s)*(1-Math.exp(-e*(c>t.s?3.5:1.1)));const f=.55+2.7*t.s;t.P=(t.P+e*6.2832*f)%(Math.PI*20);const N=(.08+.42*(1-Math.min(1,Math.max(0,(t.s-.18)/.67))))*(.7*Math.sin(a*.23+t.k)+.3*Math.sin(a*.61+2.3*t.k)),P=Math.cos(N),W=Math.sin(N);v[s].set(u*P-l*W,u*W+l*P,t.s,t.P)}}};return p}export{E as CLOTH_GLSL,S as createFlagWind};
