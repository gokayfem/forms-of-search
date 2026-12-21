uniform mat4 world;
uniform highp sampler2D dep;
varying vec2 uvv;
void main(){
 vec3 p0=cameraPosition;
 vec4 d=world*vec4(2.*uvv-1.,1.,1.);
 vec3 rd=normalize(d.xyz/d.w-p0);
 float z=.02/(1.-texture(dep,uvv).r*.999975);
 float reach=min(z,mode==1?29.:42.);
 float phase=dot(rd,sun);
 vec3 ambient=vec3(0.);
 float scatter=0.;
 float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int j=0;j<24;j++){
  float u=(float(j)+seed)/24.;
  vec3 x=p0+reach*u*rd;
  vec3 pos=(lightSpace*vec4(x,1.)).xyz*.5+.5;
  float activeLight=1.;
  if(mode!=8&&max(abs(pos.x-.5),abs(pos.y-.5))<.499)
     activeLight=S(-.00041,.00041,texture(blocker,pos.xy).r-pos.z);
  float tint=.61+.39*no(x.xz*.4+tm*.02);
  if(mode==1||mode==4){
   vec2 uv=x.xz-sun.xz*x.y/sun.y;
   float f=no(uv*1.1+.06*tm)+.2*no(uv*3.9-.05*tm);
   tint*=S(.41,.89,f);
  }
  if(mode==2||mode==8){
   vec2 uv=x.xz-sun.xz*x.y/sun.y;
   float f=no(uv*.86+.11*tm)+.2*no(uv*3.1-.016*tm);
   tint*=S(.48,.91,f)*.96;
  }
  scatter+=activeLight*tint*exp(-.039*u*reach);
 }
 float amount=scatter*(1./24.)*reach;
 if(mode==1)ambient=amount*vec3(.78,.66,.32)*(.006+.041*peak(phase,5.));
 if(mode==4)ambient=amount*vec3(1.,.59,.33)*(.004+.041*peak(phase,6.));
 if(mode==2||mode==8)ambient=amount*vec3(.023,.33,.62)*(.008+.029*peak(phase,4.));
 if(mode==5)ambient=amount*vec3(.89,.61,.42)*(.0011+.008*peak(phase,10.));
 if(mode==9)ambient=amount*vec3(.95,.63,.26)*(.002+.013*peak(phase,4.));
 if(mode==10)ambient=amount*vec3(.23,.34,.57)*.0018;
 gl_FragColor=vec4(ambient,1.);
}
