import { mat, geo, mesh, mirror } from './core.js'
export function sea(size = 118) {
  const lake = geo(357, 316, (u, v) => [(u - 0.5) * size, 0, (v - 0.5) * size])
  const water = mesh(
    lake,
    mat(
      `uniform mat4 mirrorView; uniform sampler2D reflection;///
 float curl=fb(P.xz*vec2(4.,9.)+tm*vec2(.52,.24));
 vec2 d=P.xz;
 vec4 mp=mirrorView*vec4(P.x,0.,P.z,1.);
 vec2 m=.5+.5*mp.xy/mp.w;
 float delta=no(d*vec2(29.,47.)-tm*.96);
 float rip=no(d*vec2(15.,31.)-vec2(tm,.7*tm))-.5;
 float amplitude=mode==10?.23:1.;
 vec3 surf=normalize(n+vec3(curl-.5,0.,delta-.5+.24*rip)*vec3(.36,0.,.171)*amplitude);
 vec2 off=vec2(surf.x,-surf.z)*vec2(.087,.38)*min(1.,3.3/z+.44);
 vec3 refl=textureLod(reflection,clamp(m+off,.001,.999),1.+.83*delta).rgb;
 vec3 rel=reflect(-V,surf);
 float fre=peak(1.-dot(surf,V),3.);
 float w=G(length(rel-sun)*3.3);
 float star=peak(dot(rel,sun),670.);
 float trail=G(P.z*4.1/(1.+.21*max(0.,-P.x)))*(1.-S(1.1,1.72,P.x))*S(-10.,-1.3,P.x);
 vec3 deep=mix(vec3(.009,.057,.073),vec3(.003,.013,.037),float(mode==10));
 vec3 foam=vec3(.6,.68,.64)*S(.54,.8,curl+.29*delta)*trail;
 c=deep*(.31+1.29*curl)+.44*mix(zen,haze,1.-sat(rel.y*1.61))*(.051+fre)+lamp*(.11*w*(.5+fre)+star*1.3);
 c=mix(c,refl*(.73+.29*delta),.43+.36*fre);
 if(mode==5){
  float wash=G((abs(P.z)-(.23+.21*max(.0,-P.x)))*6.)*S(-8.,.52,P.x)*(1.-S(.61,1.67,P.x));
  float crests=.5+.5*cos(17.*P.x+11.*abs(P.z)+tm*6.+curl*4.);
  foam+=vec3(.92,.98,1.)*S(.22,.94,delta+curl*.26)*(.31+.69*crests)*wash;
  c+=vec3(.68,.97,1.2)*G((P.y-.119)*32.)*pow(delta,4.)*.16;
 }
 if(mode==5)c=(c+foam)*(.16+.84*S(.5,1.44,length(P.xz*vec2(.75,2.))));
 if(mode==10){
 float x=atan(P.x-cameraPosition.x,abs(P.z-cameraPosition.z)+.001);
 float a=no(vec2(x*36.+.75*curl,35.));
 c+=vec3(1.,.24,.033)*peak(a,4.)*(.017+.17*delta)*fre;
 }
 `,
      `
 float amp=mode==10?.21:1.;
 vec2 d=p.xz;
 float u=1.3*d.x+.7*d.y+tm*1.22,v=-1.7*d.y+.93*d.x+tm*1.67,w=2.8*d.y-3.4*d.x-tm*2.31;
 p.y=amp*(.075*sin(u)+.054*sin(v)+.021*sin(w));
 n=normalize(vec3(-amp*(.0975*cos(u)+.0502*cos(v)-.0714*cos(w)),1.,-amp*(.0525*cos(u)-.0918*cos(v)+.0588*cos(w))));
 `,
    ),
  )
  mirror(water)
  return water
}
