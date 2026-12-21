
// Side-specific lags delay each hindwing, tip and trailing edge.
float a=tm-15.15,h=info.w,d=abs(p.x),side=sign(p.x),id=float(gl_InstanceID);
float flight=id==0.?S(-.32,.31,a):1.;
float spread0=S(5.3+side*.18,12.5+side*.13,tm);
float rest=.62-.56*spread0+.051*sin(tm*.95+side*.26-p.y);
rest+=.23*G((tm-14.66)*3.7);
float b=6.28318*(.835*a+.055*sin(a*1.47)+.037*sin(a*.57))+.73;
if(id!=0.)b=tm*(5.08+.68*sin(id*2.341))+id*4.38;
float localLag=.46*d*d+.13*h+.16*(1.-uv.y)+.23*h*d;
float sweep=.05*(1.-spread0)+flight*(.09*cos(b-d*.72)+.067);
float cycle=b-localLag+.062*side+.05*sin(.53*b+id);
float flutter=.77+.17*sin(.31*b+id)-.29*G((tm-39.)*.47);
float stroke=.213+flutter*sin(cycle)+.047*sin(2.*cycle);
float angle=mix(rest,stroke,flight);
float camber=(.056+.12*flight*cos(cycle))*d*d;
p.y-=d*sweep;
p.xz=rot(side*angle)*vec2(p.x,p.z-camber+.082*sin(4.7*p.y+tm*1.3)*d*d);
n.xz=rot(side*(angle-.42*flight*d*d*cos(cycle)))*n.xz;
n.y+=.16*sin(5.7*p.y+tm*1.3)*d*d;
