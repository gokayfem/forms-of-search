uniform sampler2D pic,title,air;
uniform highp sampler2D dep;
uniform float samples;
varying vec2 uvv;
float grain(vec2 p){return textureLod(rnd,p/512.,.0).g;}
float Z(vec2 q){return .02/(1.-texture(dep,q).r*.999975);}
float coc(float d){return min(26.*R.y/1080.,abs(1.-lens.x/d)*lens.y*R.y);}
vec3 positionAt(vec2 u,float z){return vec3((2.*u-1.)*vec2(aspect,.999)*.338,-1.)*z;}
float occlusion(vec2 uv,float z,vec3 P,vec3 n,float angle){
 float ao=0.,size=.069*z;
 vec2 dir=vec2(cos(angle),sin(angle));
 for(int i=0;i<14;i++){
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  float stepR=(float(i)+.5)/14.;
  vec2 u=uv+dir*(.055*stepR*stepR+.001)/vec2(aspect,1.);
  vec3 rel=positionAt(u,Z(u))-P;
  float len=length(rel);
  ao+=max(0.,dot(n,rel)/max(len,1.e-6)-.112)*G(len/size);
 }
 return max(.29,1.-2.54*ao/14.);
}
vec3 grade(vec3 c){
 float mid=dot(c,vec3(.23,.69,.08));
 vec3 b=tonemapAgX(c);
 b=pow(b,vec3(1.27));
 float Y=dot(b,vec3(.21,.72,.07));
 b=max(vec3(0.),mix(vec3(Y),b,film.y*1.17));
 vec3 toe=vec3(.0022,.006,.0086);
 if(mode==1||mode==4||mode==9||mode==5||mode==10){
  b=b*mix(vec3(.71,.99,1.23),vec3(1.045,.994,.95),smoothstep(.0,.24,Y));
  toe=vec3(.002,.005,.007);
 }
 if(mode==2||mode==8)toe=vec3(.0002,.001,.004);
 if(mode==3||mode==7)toe=vec3(.0005,.0008,.002);
 b+=toe*(1.-S(.0,.03,Y))*.36;
 return 1.034*pow(max(vec3(0.),b),vec3(.45454));
}
void main(){
 vec2 p=uvv-.5;float rad=dot(p,p);
 vec2 uv=(mode==5||mode==10||(mode==1&&params.x>.5))?uvv:uvv-p*.008*rad;
 float z=Z(uv),dof=coc(z);
 float seed=grain(gl_FragCoord.xy);
 vec3 P=positionAt(uv,z);
 vec3 normal=normalize(cross(dFdx(P),dFdy(P))+vec3(0.,0.,.00000001));
 float ao=1.;
 if(z<165.&&mode!=8)ao=occlusion(uv,z,P,normal,seed*6.28);
 vec3 c=textureLod(pic,uv,0.).rgb;
 if(dof>.72){
  float lod=clamp(log2(max(1.,dof*.306)),0.,3.6);
  float r=seed*1.17;
  vec2 a=vec2(cos(r),sin(r));
  vec3 acc=vec3(0.);float total=0.;
  for(int i=0;i<24;i++){
   a=mat2(-.73737,.67549,-.67549,-.73737)*a;
   vec2 pt=uv+vec2(.96,1.08)*a*dof*sqrt((float(i)+.43)/24.)/R.xy;
   vec3 b=textureLod(pic,pt,lod).rgb;
   float w=1.+min(4.,dot(b,vec3(.44)));
   float d=Z(pt);
   if(d<z-.016*z)w*=.17+.83*sat(coc(d)/max(1.,dof));
   acc+=b*w;total+=w;
  }
  c=mix(c,acc/max(.0001,total),S(.72,2.1,dof));
 }
 c*=mix(ao,1.,.65*S(2.,12.,dof));
 float k=log2(R.y/1080.);
 vec3 glow=textureLod(pic,uv,3.2+k).rgb*.23+textureLod(pic,uv,4.6+k).rgb*.32+textureLod(pic,uv,6.3+k).rgb*.32+textureLod(pic,uv,7.8+k).rgb*.13;
 c+=film.x*glow*(.16+smoothstep(.13,.67,max(max(glow.r,glow.b),glow.g)));
 c.r+=.034*max(.0,textureLod(pic,uv,2.86+k).r-.38);
 c+=texture(air,uv).rgb;
 c*=lens.z*(1.-.96*rad);
 vec3 b=grade(c);
 b+=.021*(grain(gl_FragCoord.xy+mod(floor(tm*24.),64.))-.5);
 vec4 logo=texture(title,uvv);float f=(mode==1?1.-params.x:1.)*S(.76,2.,tm)*(1.-S(5.1,6.22,tm));
 b=mix(b,vec3(.012,.016,.019),.57*f*(1.-S(.16,.62,uvv.y))*(1.-S(.16,.68,uvv.x)));
 b=mix(b,logo.rgb,logo.a*f);
 gl_FragColor=vec4(b/samples,1.);
}
