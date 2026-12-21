uniform vec3 tint;uniform float rough,bright;
vec3 studio(vec3 v,vec3 p,float w) {
 // Two skylights, flag cutters, the pale reflector at camera right, and walnut bounce.
 vec3 env=mix(vec3(.104,.049,.029),vec3(.012,.017,.031),smoothstep(-.25,.08,v.y));
 float sky=G((v.y-.52)/(.11+w*.34))*(.21+.79*S(-.62,.69,v.z));
 float rail=(.145+.855*G((v.x-.41)*1.2))*G((v.y+.22)/(.026+w*.131));
 vec2 a=v.xz/(.28+abs(v.y))+.12*p.xz;
 float f=S(-.21,.43,v.y)*S(-1.3,-.6,-abs(a.y+.3));
 float key=(1.-S(.29,.31+w*.53,abs(a.x+.22)))*(1.-S(.61,.68+w*.32,abs(a.y+.36)))*f;
 float cut=1.-.86*G((a.x+.18)*17.)-.76*G((a.y+.31)*18.);
 env+=vec3(1.,.94,.83)*key*(.53+max(.0,cut)*1.25);
 env+=vec3(1.37,1.23,1.06)*sky+vec3(.86,1.32,2.46)*rail;
 env+=vec3(.37,.61,1.)*G((v.x-.775)/(.044+.29*w))*(.25+sat(v.y+.09));
 env+=vec3(1.,.42,.19)*G((v.y+.44+.11*v.z)*3.)*.54;
 env+=vec3(1.,.88,.67)*G((v.x+.86)/(.024+w*.102))*G(v.y*2.)*2.7;
 return env;
}
///
vec2 uvM=vec2(atan(O.z,O.x+1.e-5),O.y);
vec2 brush=vec2((O.x+O.z)*62.,O.y*610.);
float cut1=fb(q*14.1+48.*info.x);
float cut2=no(brush*5.6);
float scratch=no(brush*vec2(.44,1.63)+3.1*cut1);
float fine=no(rot(.19)*brush*2.);
float tarnish=S(.45,.78,fb(vec2(13.,25.)*q+no(104.*q)*.071));
float streak=G((scratch-.19)*68.)*S(.25,.59,fine);
vec3 dirt=mix(tint,tint*vec3(.46,.55,.49),tarnish);
vec3 F=mix(dirt,vec3(1.),.11+.74*rim);
float roughness=rough*(.42+cut1)+.36*tarnish;
vec3 noiseDir=vec3(fine,cut2,scratch)-.5;
vec3 reflected=normalize(r+noiseDir*(.024+.035*tarnish)+.046*streak+vec3(.0,.003*cos(brush.y*18.),.0));
vec3 reflectedLight=studio(reflected,P,roughness);
vec3 ambient=vec3(.039,.045,.058)*dirt;
float luster=peak(dot(normalize(V+sun),normalize(n+noiseDir*.024)),max(11.,7.1/(roughness*roughness)));
vec3 bounce=(.13*diff+.038)*lamp*F;
c=(ambient+bounce*.65+F*(reflectedLight+lamp*luster*1.52))*(.63+.28*cut2+.16*scratch-.26*streak)*bright;
if(mode==9){
 float gap=length(P.yz)-.877;
 if(abs(gap)<.006&&abs(P.x)<1.52){
   float pitch=abs(fract(P.x/.43+.5)-.5);
   float occ=exp(-.8*sq(pitch*7.)-sq((fract(uvM.x*5.093-.25)-.5)*8.));
   c*=1.-.74*occ;
   c+=F*G((pitch-.49)*51.)*.14;
 }
 c+=vec3(.061,.093,.136)*G((reflected.z-.18)*5.);
}

