uniform mat4 world;
varying vec2 uvv;
void main(){
 vec4 a=world*vec4(uvv*2.-1.,.6,1.);
 vec3 d=normalize(a.xyz/a.w-cameraPosition);
 float y=d.y;
 float h=length(d-sun);
 vec2 p=vec2(atan(d.x,-d.z+1.e-7),asin(clamp(y,-1.,1.)));
 vec2 q=d.xz/(.3+abs(y))+.06*cameraPosition.xz;
 float misty=fb(p*vec2(3.,15.)+vec2(.028*tm,2.));
 vec3 color=mix(zen,haze,exp(-abs(y)*3.5));
 if(mode==1||mode==4||mode==6||mode==10||mode==5){
  float clouds=fb(q*vec2(2.,7.)+vec2(.03*tm,.013*tm));
  color*=.46+clouds*.9+misty*.24;
  color+=lamp*(.09*G(h*2.3)+.14*G(h*6.)+.24*G(h*17.))*(.4+.7*clouds);
  color+=lamp*(2.6+1.4*clouds)*(1.-S(.034,.036,h));
  for(int i=0;i<5;i++){
   float f=float(i);
   float x=p.x*(1.8+f*.78)+cameraPosition.x*(.008+.002*f)+f*17.;
   float height=.225-.066*f-.35*h*G(h*3.)+.29*(fb(vec2(x,4.1*f))-.5)+.148*(no(vec2(x*.51,57.))-.5);
   if(mode==5)height*=.59;
   if(mode==10)height*=.63;
   if(mode==1)height+=.14;if(mode==6)height-=.41-.26*(fb(vec2(x*1.95,5.+f*42.))-.5);
   float dy=height-y;
   float trees=(mode==5?0.:.02+.005*f)*(no(vec2(x*99.,.7*f))-.5);
   vec3 ridge=mix(zen*.23,haze+lamp*.09*G(h*3.),.74-.15*f);
   if(mode==6)ridge+=vec3(.054,.099,.16)*(1.-S(.015,.18,dy))*(.4+.65*clouds);
   color=mix(color,ridge*(.84+.31*misty),S(-.003,.003,dy+trees));
  }
  if(mode==1||mode==4)color+=lamp*(.023+.14*G(h*2.5))*S(.16,.86,fb(p*5.+tm*.027));
 }
 if(mode==2||mode==8){
  vec2 surf=d.xz/(.24+max(y,0.))+.065*cameraPosition.xz;
  vec2 st=surf*6.+vec2(.06*tm,0.);
  st+=.76*sin(st.yx*.8+.26*tm)+.27*cos(2.*st+tm*.5);
  float ca=fb(st*2.+fb(st*.7+tm*.085)*6.);
  float water=peak(y*.5+.5,3.);
  color=mix(zen,haze,water)*(.59+.54*misty);
  float shafts=fb(vec2(16.*p.x+sin(tm*.19)+.86*sin(p.y*3.),p.y*1.2+.2*tm));
  color+=lamp*(.029+.22*pow(max(0.,shafts),3.))*G(h*1.86);
  color+=lamp*G(h*5.8)*(.03+ca*ca*ca)*S(.14,.83,y);
  color+=haze*peak(ca,3.)*S(.1,.72,y)*4.8;
 }
 if(mode==3||mode==10){
  vec2 st=p*380.;vec3 r=hash32(floor(st));float k=length(fract(st)-.5);
  if(mode==3){
   float band=p.y+.37*sin(p.x+.4);
   float fleck=fb(p*6.2+fb(p*5.)*3.);
   color=zen+haze*G(band*3.4)*(.11+3.4*sq(fleck)*fleck)*(1.-.61*G(21.*band));
   color+=lamp*(.019*G(h*2.)+.46*G(h*17.)+6.*G(h*106.));
  }
  color+=mix(vec3(.62,.78,1.),vec3(1.,.72,.51),r.y)*S(.985,1.,r.x)*G(k*6.)*(.12+2.7*pow(r.z,8.))*S(-.13,.25,y+float(mode==3));
 }
 if(mode==7||mode==9)color=zen+haze*(.3+1.9*misty*misty)*(.2+.8*G(h*1.6));
 gl_FragColor=vec4(max(color,vec3(.00001)),1.);
}
