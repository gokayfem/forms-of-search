uniform highp sampler2D blocker;uniform mat4 lightSpace;uniform float spread;
float visibility(vec3 x,vec3 normal) {
 vec4 ql=lightSpace*vec4(x+normal*.004*spread,1.);
 vec3 s=ql.xyz*.5+.5;
 if(max(abs(s.x-.5),abs(s.y-.5))>.499||s.z>=.999||s.z<.0)return 1.;
 float k=0.;
 float r=1.35/float(textureSize(blocker,0).x);
 vec2 p=vec2(1.,0.);
 float bias=.000045*spread;
 for(int i=0;i<9;i++){
  vec2 uv=s.xy+r*p*sqrt((float(i)+.5)/9.);
  float dep=texture(blocker,uv).r;
  k+=S(-bias,bias,dep-s.z+bias*2.);
  p=mat2(-.737369,.67549,-.67549,-.737369)*p;
 }
 return mix(k/9.,1.,S(.405,.5,max(abs(s.x-.5),abs(s.y-.5))));
}
vec3 chroma(vec3 c,vec3 p,vec3 n,vec3 V,float z){
 float gain=visibility(p,dot(n,sun)>.0?n:-n);
 float shadow=.22+.78*gain;
 vec3 bounce=vec3(.18,.36,.57);
 float orient=.53+.47*n.y;
 vec3 grad=mix(vec3(.06,.029,.014),vec3(.16,.27,.46),orient);
 vec3 fill=.05*grad;
 if(mode==1||mode==4){
  vec2 leaf=p.xz-p.y*sun.xz/sun.y;
  float dapple=fb(leaf*.59+vec2(.084*tm,.04*tm))+.19*(fb(leaf*2.3-.087*tm)-.5);
  float key=S(.29,.61,dapple)+.1;
  if(mode==1)key=mix(key,1.,.63*(1.-S(1.3,4.5,z)));
  float occ=mode==1?.40:.21;
  vec3 light=vec3(.15,.23,.39)*(.41+.4*orient)+vec3(1.33,1.13,.94)*key*mix(occ,1.,gain);
  c*=light;
  float a=1.-exp(-pow(max(0.,z-.05)*fog,1.37));
  vec3 air=mode==1?vec3(.021,.083,.103):vec3(.31,.236,.217);
  c=mix(c,air*(.45+.74*key),a);
  return c;
 }
 if(mode==2){
  vec2 st=p.xz-.32*p.y;st+=.51*sin(st.yx+tm*.73)+.3*cos(st*.81-tm*.53);
  float ca=no(st*2.62+.33*tm)+.16*fb(st*3.4);
  vec3 sh=vec3(.028,.19,.28)*orient+vec3(.77,1.,1.25)*(.47+.83*ca+.77*G((ca-.64)*18.));
  float f=1.-exp(-z*.111);
  vec3 water=vec3(.003,.061,.103)*(.62+.71*sat(-V.y+.5));
  c*=mix(sh,vec3(1.05),1.-S(.77,2.37,length(p)));
  return mix(c*(.39+.61*gain),water,f);
 }
 if(mode==3){
  c*=mix(vec3(.055,.093,.17),vec3(1.),gain);
  return c;
 }
 if(mode==5){
  gain=mix(gain,.53+.47*gain,S(.78,1.,n.y));c*=mix(vec3(.43,.51,.57),vec3(1.16,1.08,.95),gain);
  return mix(c,vec3(.31,.26,.213),1.-exp(-.00065*z*z));
 }
 if(mode==6)return mist(c*(.58+.42*gain),z);
 if(mode==7)return mix(c*(.39+.61*gain),vec3(.012,.003,.028),1.-exp(-.083*z));
 if(mode==9){
  float window=G((p.x+.88+.27*p.y+sin(p.z*3.)*.12)*.69);
  vec3 boxLight=vec3(.84,.95,1.18)*.56+vec3(1.34,1.05,.83)*window;
  float ao=S(-1.38,.5,p.y);
  return c*(mix(vec3(.12,.22,.35),boxLight,gain)*(.22+.78*ao)+grad*.23);
 }
 return mist(c,z);
}
