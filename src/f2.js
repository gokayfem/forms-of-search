import iris from './iris.glsl'
import {
  T,
  V,
  scene,
  random,
  film,
  dust,
  mesh,
  geo,
  mat,
  group,
  batch,
  ball,
  U,
  s,
  PI,
  tau,
  cos,
  sin,
  env,
  mix,
  frame,
  track,
  orbit,
  sqrt,
  times,
} from './core.js'
import { pop } from '../data/2.json'
const rnd = random(861)
env(2, [0.001, 0.006, 0.013], [0.011, 0.086, 0.147], [-0.32, 0.8, -0.67], [0.96, 3.12, 4.82], 0.069)
U.film.value.set(0.26, 1.08, 0)
dust(6600, 11, 0.23, [0.49, 1.31, 2.17], 0.65)
const skin = mat(
  `
 vec2 st=q*vec2(78.,52.);st.x+=.5*mod(floor(st.y),2.);
 float scale=hash12(st)*.5+.5*S(.0,.64,length(fract(st)-.5));
 float dark=S(-.096,.095,O.y);scale=mix(scale,.51,S(.18,.46,O.x));
 vec3 face=mix(vec3(.63,.7,.73),vec3(.009,.072,.118),dark);
 face+=vec3(.037,.128,.159)*G(17.*O.y)*(.5+sin(18.*O.x));
 float bar=S(.47,.6,q.x)*G(32.*(O.y-.074));
 vec3 shine=mix(vec3(.06,.55,.78),vec3(.19,.21,.71),.5+.5*cos(9.*dot(V,n)));
 float seam=q.x-.709+.043*sq(O.y*6.)+.0012*sin(92.*O.y);
 float gill=G(229.*seam)+.43*G(327.*(seam+.019));
 float pearl=G((length(fract(st)-vec2(.69,.5))-.37)*18.)*S(.22,.38,q.x)*(1.-S(.62,.74,q.x));
 float tissue=fb(vec2(61.,43.)*q+.37*fb(q*27.));
 float stripe=sin(O.x*70.+7.*tissue);
 vec3 irid=mix(vec3(.12,.56,.74),vec3(.36,.11,.39),sat(.4+.6*sin(dot(n,V)*8.+O.x*7.)));
 face+=irid*(.074*tissue+pearl*.21+.023*stripe+.14*G(96.*(seam-.009)));
 face*=.63+.63*tissue;
 float pore=hash12(q*vec2(833.,485.));
 face*=.79+.42*pore;
 float arc=G((O.y-.04-.018*sin(O.x*10.))*83.);
 face+=vec3(.03,.22,.33)*arc;
 
 float mouth=G(213.*(O.y+.016+.24*(O.x-.61)))*S(.5,.55,O.x);
 c=(face+shine*(.08+.33*rim+.27*bar))*(.43+.77*scale)*(.34+.84*lamp*diff);
 c+=lamp*(.32*peak(spec,43.)+rim*.16)*(.29+scale);
 c+=shine*peak(spec,73.)*pearl+vec3(.17,.51,.69)*G((r.y-.54+.07*tissue)*18.);
 c*=1.-.88*sat(max(gill,mouth));
 c+=vec3(.13,.28,.34)*G((O.y+.029+.24*(O.x-.61))*214.)*S(.5,.55,O.x);
 
 c+=vec3(.07,1.55,1.8)*G(126.*(O.y+.054))*G(6.*(O.x-.024))*peak(cos(O.x*100.),2.);
 c+=vec3(2.,.61,.065)*sat(dot(n,normalize(-P)))/(1.+dot(P,P));
 `,
  `float a=uv.x*5.4+tm*5.8+info.x+sin(tm*.92+info.x)*.39;
 p.z+=smoothstep(.21,1.,1.-uv.x)*.102*sin(a);
 n.x+=.27*cos(a)*n.z*(1.-uv.x);`,
)
const body = geo(68, 36, (u, v) => {
  const f = sin(u * PI) ** 0.63 * (0.51 + 0.81 * u) + 0.145 * (1 - u) ** 4
  return [(u - 0.5) * 1.26, 0.167 * f * cos(v * tau), 0.097 * f * sin(v * tau)]
})
const fins = mat(
  `
 float ray=peak(.5+.5*cos(q.y*94.+1.33*sin(q.x*3.)),4.);
 float end=G((q.x-.94)*19.)+G((q.x-.88)*56.);
 float tip=S(.62,.96,q.x);
 vec3 irid=mix(vec3(.025,.066,.104),vec3(.101,.34,.43),.43*tip+.33*ray+.21*fb(q*47.));
 c=irid*(.49+.65*diff*lamp)+vec3(.081,.43,.6)*(.34*ray+.53*end+.25*tip)*(.46+.53*rim)+rim*.071*lamp;
 c+=vec3(.137,.042,.016)*G((q.x-.73)*17.)+.13*lamp*peak(spec,42.);
 alpha=.925-.26*tip;
 `,
  `
 float a=(O.x+.63)*4.286+tm*5.8+info.x+sin(tm*.92+info.x)*.39;
 p.z+=smoothstep(.21,1.,1.-(O.x+.63)/1.26)*.102*sin(a);
 if(O.x<-.56){p.z+=.082*uv.x*sin(a-.33);n.x-=.38*cos(a)*n.z;}
 else {p.y+=.036*uv.x*cos(a*.54);p.z+=.027*uv.x*sin(a*.54)*sign(O.z);}
 `,
  {},
  { transparent: true, depthWrite: true },
)
const geometries = [
  [body, skin],
  [
    geo(24, 56, (u, v) => [
      -0.576 - u * (0.124 + 0.237 * (2 * Math.abs(v - 0.5)) ** 1.49),
      (v - 0.5) * (0.074 + u * 0.395) * (1 - 0.074 * u ** 6),
      0.024 * u,
    ]),
    fins,
  ],
  [
    geo(22, 38, (u, v) => [
      0.17 - 0.55 * v - 0.12 * u,
      0.126 - 0.065 * v + 0.133 * u * sin(v * PI) ** 0.77,
      0,
    ]),
    fins,
  ],
  [
    geo(14, 22, (u, v) => [
      -0.19 - 0.29 * v - 0.094 * u,
      -0.089 + 0.038 * v - 0.076 * u * sin(v * PI),
      0,
    ]),
    fins,
  ],
  ...[-1, 1].flatMap((h) => [
    [
      geo(10, 9, (u, v) => [
        0.19 - u * 0.29,
        -0.026 + 0.105 * (v - 0.5) * sin(u * PI) ** 0.56,
        h * (0.076 + 0.132 * u),
      ]),
      fins,
    ],
    [new T.SphereGeometry(0.041, 42, 26).translate(0.431, 0.033, h * 0.082), mat(iris)],
  ]),
]
const nb = pop[0].length
const fish = geometries.map(([g, m]) => batch(g, m, nb))
const kelp = geo(6, 27, (u, v) => [0.081 * (u - 0.5) * sin(v * PI) ** 0.42, v, 0.028 * sin(v * 18) * u])
batch(
  kelp,
  mat(
    `c=vec3(.005,.027,.027)*(.6+.7*diff+.6*q.y)+.043*lamp*G((q.x-.5)*61.);`,
    `p.x+=uv.y*(.12*sin(tm*.69+info.x+uv.y*6.)+.09*uv.y);p.z+=uv.y*.12*sin(tm*.53+info.y+uv.y*6.);`,
  ),
  1150,
  (i) => {
    let a = rnd(0, tau),
      d = rnd(4.65, 16)
    return [
      [cos(a) * d, -4, sin(a) * d],
      rnd(0.96, 2.82),
      [0, a + 0.46 * rnd(), rnd(-0.43, 0.43)],
      [rnd(0, 5), rnd(0, 7), 0, 0],
    ]
  },
)
const rock = mat(`float f=fb(P.xz*4.+P.y*7.);float reef=fb(P.xy*43.+P.z*12.);float moss=fb(P.xz*7.+P.y);
 
 c=mix(vec3(.012,.019,.017),vec3(.011,.047,.032),moss)*(.17+reef)*(.12+diff*(.22+1.8*f))*lamp+vec3(1.12,.19,.028)*f/(2.+dot(P,P));`)
batch(new T.IcosahedronGeometry(1, 1), rock, 1900, () => {
  let x = rnd(-18, 18),
    z = rnd(-18, 18)
  return [
    [x, -4.1, z],
    [rnd(0.18, 1.44), rnd(0.2, 1.13), rnd(0.42, 1.3)],
    [rnd(), rnd(), rnd()],
  ]
})
const lamp = group()
batch(
  geo(5, 24, (u, v) => [
    0.02 * cos(tau * u) * (1 - v * 0.52) + v * v * 0.36,
    0.81 * v,
    0.02 * sin(tau * u) * (1 - v * 0.52),
  ]),
  mat(
    `
 c=mix(vec3(.068,.003,.025),vec3(3.,.39,.025),q.y*q.y)*(.41+diff)+vec3(3.,1.4,.116)*S(.92,.99,q.y);
 `,
    `p.x+=.09*uv.y*sin(tm*1.84+info.x+uv.y*7.);p.z+=.08*uv.y*cos(tm*1.27+uv.y*4.);`,
  ),
  370,
  (i) => {
    let a = i * 2.4,
      k = rnd(0.47, 1.22)
    return [[0.28 * cos(a), -0.55, 0.28 * sin(a)], k, [0, a, rnd(-0.26, 0.37), 'YXZ'], [a, 0, 0, 0]]
  },
  lamp,
)
ball([0, -2.26, 0], [0.72, 2.1, 0.76], rock, lamp)
const orb = ball(
  [0, 0.09, 0],
  0.26,
  mat(`c=vec3(4.1,.92,.118)*(1.2+.43*sin(tm*2.6)+rim+fb(q*9.+.42*tm));`),
)
dust(470, 0.96, 0.26, [4.6, 0.63, 0.07], 0.38, 1, lamp)
function raw(i, t) {
  let g = s(7, 56, t) * 42.93,
    k = Math.floor(g),
    x = pop[k][i],
    y = pop[k + 1][i],
    p = V(...x).lerp(V(...y), s(0, 1, g - k)),
    a = t * 0.31 + i * 2.4
  let radius = 1.46 + 0.407 * (i % 7)
  let path = V(cos(a) * radius, 0.8 * sin(i * 32.6) + 0.5 + 0.29 * cos(a * 2), sin(a) * radius)
  p.lerp(path, s(11, 31, t))
  p.y += 0.064 * sin(a * 4)
  p.x += 0.34 * sin(a) + 0.86 * (t - 4) * (1 - s(5, 14, t))
  return p
}
function pos(i, t) {
  const a = V()
  for (let j = -9; j <= 9; j++) a.addScaledVector(raw(i, t + j * 0.32), (10 - Math.abs(j)) / 100)
  return a
}
film(2, 'The Sounding', 'Differential Evolution', (t) => {
  const centers = times(nb, (i) => {
    let a = pos(i, t),
      d = pos(i, t + 0.48).sub(pos(i, t - 0.48))
    d.lerp(V(1, 0.014 * sin(t), 0.041 * sin(0.74 * t + i)), 1 - s(6, 14, t)).normalize()
    let h = new T.Quaternion().setFromEuler(
      new T.Euler(0, -Math.atan2(d.z, d.x), Math.asin(Math.min(0.78, Math.max(-0.78, d.y))), 'YXZ'),
    )
    return [
      a.toArray(),
      i === 0 ? 1.11 : 0.44 + 0.27 * (0.5 + 0.5 * cos(i * 39)),
      h,
      [i * 4.62, 0, 0, 0],
    ]
  })
  for (const o of fish) o.update((i) => centers[i])
  orb.scale.setScalar(0.22 + 0.06 * sin(t * 1.83) + 0.03 * s(30, 51, t))
  let [x, y, z, ang, tilt, d, field, ap, ex, follow] = track(t, [
    [
      0,
      [0.46, 0.046, 0.08, 0.26, 0.02, 0.43, 33, 0.018, 1.21, 1],
      [-0.052, 0, 0, -0.28, -0.18, 2.28, 36, 0.028, 1.3, 1],
    ],
    [
      6.8,
      [0, 0, 0, 0.23, -0.5, 2.1, 38, 0.015, 1.14, 1],
      [0, 0.7, 0, 0.58, 0.11, 6.6, 39, 0.012, 1, 0.28],
    ],
    [
      13.5,
      [0, 0.25, 0, 0.23, 0.17, 13.3, 39, 0.016, 1.05, 0],
      [0, 0.6, 0, -0.58, 0.085, 9.6, 41, 0.014, 1, 0],
    ],
    [
      20,
      [0, 0.0, 0, -0.6, 0.11, 3.26, 36, 0.019, 0.89, 0],
      [0, 0, 0, -1.65, 0.28, 1.72, 40, 0.019, 0.81, 0],
    ],
    [
      27,
      [0, 0.1, 0, 1.3, -0.042, 7.75, 38, 0.016, 0.96, 0],
      [0, 1, 0, 2.7, -0.14, 6.51, 38, 0.017, 0.88, 0],
    ],
    [
      36,
      [0, 0, 0, -1.1, 1.32, 10.85, 41, 0.024, 1.08, 0],
      [0, 0, 0, 0.6, 1.51, 7.9, 40, 0.014, 0.95, 0],
    ],
    [
      44,
      [0, 0.11, 0, 0.22, -0.21, 2.58, 36, 0.016, 0.96, 1],
      [0, 0.0, 0, -0.43, -0.12, 3.9, 37, 0.014, 0.96, 0.83],
    ],
    [
      51,
      [0, 0.7, 0, -0.47, 0.02, 7.76, 41, 0.014, 0.98, 0],
      [0, 1.53, 0, 0.11, -0.024, 12.3, 43, 0.017, 1.08, 0],
    ],
  ])
  const tgt = V(...centers[0][0])
    .multiplyScalar(follow)
    .add(V(x, y, z))
  if (t >= 44 && t < 51) ang += Math.atan2(centers[0][0][0], centers[0][0][2])
  orbit(tgt.toArray(), ang, tilt, d, field, ap, ex, 0, 0.054 * sin(t * 0.21))
})
