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
  box,
  line,
  alloy,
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
  lerp,
} from './core.js'
import { history } from '../data/3.json'
env(3, [0.0005, 0.0009, 0.003], [0.026, 0.044, 0.092], [-0.81, 0.28, 0.34], [3.62, 2.67, 1.69], 0)
const r = random(310)
U.film.value.set(0.21, 1.07, 0)
const giant = ball(
  [-6, -8, -32],
  20,
  mat(`
 float u=O.y+.034*sin(O.x*4.+O.z*2.);
 vec2 w=vec2(3.*O.x+.013*tm,u*18.);
 float k=fb(w*vec2(3.,2.));float y=u+.025*fb(w*1.8)+.003*fb(w*16.);
 float weather=fb(w*vec2(15.,9.)+k*6.3);y+=.009*(weather-.5);float stripe=no(vec2(45.*y,12.))* .45+no(vec2(187.*y,10.))*.25+no(vec2(12.*y,66.))*.30;
 vec3 color=mix(vec3(.052,.089,.141),vec3(.96,.71,.43),stripe+.24*(k-.58));
 color=mix(color,vec3(.83,.35,.115),G((y-.42)*22.)*.74);
 float shadow=S(-.004,.049,dot(n,sun));
 c=color*(.0035+lamp*diff*(.33+.31*shadow)*(.62+.67*weather));
 c+=vec3(.16,.3,.68)*peak(1.-dot(n,V),5.)*(.08+.73*diff);
 c+=vec3(.72,.72,.65)*peak(1.-dot(n,V),17.)*diff;
 `),
  scene,
  160,
)
giant.rotation.z = -0.31
const belt = mesh(
  new T.RingGeometry(24, 39, 300, 2),
  mat(
    `
 float d=length(O.xy);
 if(abs(d-33.)<.74||abs(d-27.)<.22)discard;
 float stripes=no(vec2(9.1*d,4.))*.6+.25*no(vec2(75.*d,4.))+.15*no(vec2(2.*d,11.));
 vec3 rel=P-vec3(-6.,-8.,-32.);
 float occ=smoothstep(19.,20.,length(rel-sun*min(0.,dot(rel,sun))));
 c=vec3(.63,.56,.46)*(.04+occ*.58)*stripes;
 alpha=.22+.77*stripes;
 `,
    '',
    {},
    { transparent: true, depthWrite: false },
  ),
)
belt.position.copy(giant.position)
belt.rotation.set(1.47, 0.06, -0.31, 'ZXY')
belt.renderOrder = -5
batch(
  new T.IcosahedronGeometry(1, 0),
  mat(`c=vec3(.37,.39,.45)*(.016+diff*lamp)+.044*rim;`),
  6500,
  () => {
    let a = r(0, tau),
      d = r(24, 38),
      p = V(d * cos(a), d * sin(a), r(-0.87, 0.87))
        .applyEuler(belt.rotation)
        .add(belt.position)
    return [p.toArray(), r(0.009, 0.053), [r(), a, r()]]
  },
)
const gold = alloy(0xd88c2e, 0.24),
  silver = alloy(0xbac3bf),
  coal = alloy(0x202431)
const cell =
  mat(`vec2 j=fract(q*vec2(12.,17.));float d=min(abs(j.x-.5),abs(j.y-.5));float line=1.-S(.011,.025,d);
 c=mix(vec3(.003,.014,.086)*(.4+.62*diff),vec3(.45,.62,.78),.37*line)+vec3(.064,.18,.52)*peak(r.y,3.)+lamp*peak(spec,44.);
 `)
const beacon = mat(`c=vec3(.21,2.7,4.1)*(.31+peak(cos(tm*3.+O.x),5.));`)
function probe(full) {
  const g = group()
  box([0, 0, 0], [0.47, 0.36, 0.42], gold, g)
  for (let h of [-1, 1]) {
    box([h * 0.72, 0, 0], [0.87, 0.042, 0.54], coal, g)
    box([h * 0.72, 0.0, 0], [0.819, 0.048, 0.509], cell, g)
    if (full) {
      for (let j = 0; j < 4; j++) box([h * (0.33 + j * 0.257), 0.0, 0], [0.014, 0.059, 0.54], silver, g)
      box([h * 0.31, 0.0, 0], [0.28, 0.064, 0.066], silver, g)
    }
  }
  if (full) {
    for (let j = 0; j < 5; j++) box([0, 0.023 + j * 0.024, 0.211], [0.38, 0.015, 0.033], coal, g)
    const dish = geo(64, 20, (u, v) => [
      cos(u * tau) * v * 0.284,
      0.068 * v * v,
      sin(u * tau) * v * 0.284,
    ])
    const o = mesh(dish, silver, g, [0, 0.216, 0])
    o.rotation.z = 0.29
    line(
      [
        [0, 0, 0],
        [0, 0.15, 0],
        [0, 0.23, 0],
      ],
      0.012,
      silver,
      o,
    )
    ball([0, 0.196, 0], 0.033, gold, o)
    for (let j = 0; j < 3; j++)
      line(
        [
          [cos(j * 2.094) * 0.26, 0.062, sin(j * 2.094) * 0.26],
          [0, 0.213, 0],
        ],
        0.005,
        silver,
        o,
        5,
        2,
      )
    for (let h of [-1, 1]) {
      ball([h * 0.165, -0.104, 0.218], 0.04, beacon, g)
      line(
        [
          [h * 0.184, 0, -0.155],
          [h * 0.24, 0.18, -0.19],
          [h * 0.51, 0.69, -0.35],
        ],
        0.007,
        gold,
        g,
        5,
        5,
      )
    }
  }
  ball([0, -0.207, 0], 0.052, beacon, g, 10)
  return g
}
const main = probe(true),
  scouts = times(25, () => probe(false))
const crumple = mat(`
 vec2 v=q*10.;
 float crease=abs(sin(v.x+fb(v*1.07)*4.2)*cos(v.y*.58+no(v*2.4)));
 float fold=G((crease-.28)*17.);
 float cr=fb(v*3.1+crease*2.1);
 vec3 m=normalize(n+.71*vec3(crease-.5,cr-.5,no(v)-.5));
 vec3 rr=reflect(-V,m);
 c=vec3(.94,.473,.089)*(.047+.84*sat(rr.y)+fold*.44+2.7*G((rr.y-.47)*9.));
 c*=.39+.76*cr;
 `)
for (let side of [-1, 1]) {
  box([0, 0.019, 0.22 * side], [0.395, 0.252, 0.024], crumple, main)
  for (let j = 0; j < 12; j++)
    box([0.028 * j - 0.161, -0.095, 0.246 * side], [0.012, 0.11, 0.026], silver, main)
  for (let x of [-1, 1]) {
    line(
      [
        [0.21 * x, 0.12, 0.21 * side],
        [0.28 * x, 0.18, 0.24 * side],
        [0.38 * x, 0.027, 0.17 * side],
      ],
      0.0074,
      coal,
      main,
      6,
      15,
    )
    box([0.718 * side, 0.023, 0.26 * x], [0.86, 0.024, 0.016], gold, main)
    box([0.218 * side, 0.029, 0.193 * x], [0.03, 0.37, 0.03], silver, main)
    for (let j = 0; j < 6; j++) ball([0.216 * side, 0.144 - j * 0.057, 0.212 * x], 0.009, coal, main, 8)
  }
  mesh(new T.TorusGeometry(0.042, 0.009, 6, 36), gold, main, [0.174 * side, -0.112, 0.249])
}
const ring = geo(220, 6, (u, v) => [
  cos(u * tau) * (1 + 0.009 * cos(v * tau)),
  sin(u * tau) * (1 + 0.009 * cos(v * tau)),
  0.007 * sin(v * tau),
])
const ell = mesh(
  ring,
  mat(
    `c=vec3(.2,1.27,2.1)*(.36+.48*peak(cos(12.*q.x-1.34*tm),2.));alpha=.36*S(8.,11.,tm)*(1.-S(42.,46.,tm));`,
    '',
    {},
    { transparent: true, depthWrite: false },
  ),
)
let target = ball([2.7, 1.2, 0], 0.21, mat(`c=vec3(3.71,.79,.16)*(.75+rim*3.); `))
const rocks = batch(
  new T.IcosahedronGeometry(1, 0),
  mat(`c=vec3(.3,.26,.24)*(.035+diff*lamp)+.06*rim;`),
  1700,
  (i) => {
    let a = r(0, tau),
      d = r(8, 23)
    return [[cos(a) * d, sin(a) * d, r(-9, 4)], r(0.011, 0.09), [a, r(), r()]]
  },
)
film(3, 'A Narrow Orbit', 'CMA-ES', (t) => {
  const f = 7 * s(4, 37, t) + 13 * s(34, 56, t),
    i = Math.floor(f),
    j = i + 1,
    k = s(0, 1, f - i),
    a = history[i],
    b = history[j]
  const u0 = f - i
  function glide(fn) {
    const x = fn(history[Math.max(0, i - 1)]),
      p = fn(a),
      q = fn(b),
      y = fn(history[i + 2])
    return p.map(
      (v, l) =>
        (x[l] * (1 - u0) ** 3 +
          v * (4 - 6 * u0 * u0 + 3 * u0 ** 3) +
          q[l] * (1 + 3 * u0 + 3 * u0 * u0 - 3 * u0 ** 3) +
          y[l] * u0 ** 3) /
        6,
    )
  }
  const mid = glide((rec) => rec.mu),
    cov = glide((rec) => rec.cov.flat())
  const [u, v, _, w] = cov
  let alpha = 0.5 * Math.atan2(2 * v, u - w),
    diff = Math.hypot(u - w, 2 * v)
  let maj = sqrt((u + w + diff) * 0.5),
    min = sqrt((u + w - diff) * 0.5)
  ell.scale.set(2.45 * maj + 0.44, 2.45 * min + 0.44, 1)
  ell.position.set(...mid, 0)
  ell.rotation.z = alpha
  ell.visible = t < 46 && t > 7.9
  for (let l = 0; l < 25; l++) {
    const m = scouts[l],
      [x, y] = glide((rec) => rec.samples[l]),
      angle = t * 0.236 + l * 2.4,
      scale = 0.49 + 0.07 * l
    let h = s(18, 49, t)
    m.position.set(x + cos(angle) * scale * h, y + sin(angle) * scale * h, ((l % 7) - 3) * 0.186)
    m.rotation.set(0.5 + sin(angle) * 0.6, t * 0.22 + l, 0.39 * sin(t * 0.48 + l))
    m.scale.setScalar(0.108 + 0.018 * sin(l))
  }
  main.position.set(
    mid[0] + 0.37 * cos(t * 0.4),
    mid[1] + 0.43 * sin(t * 0.4),
    1.27 + 1.76 * s(47, 60, t),
  )
  main.rotation.set(0.48 + 0.164 * sin(0.36 * t), 0.57 * cos(t * 0.21), 0.143 * sin(t * 0.19))
  rocks.rotation.z = 0.009 * t
  const [x, y, z, yaw, tilt, d, fov, ap, e, h] = track(t, [
    [
      0,
      [0.2, 0.18, 0, 1.28, 0.36, 1.05, 36, 0.028, 1.3, 1],
      [0, 0, 0, 0.04, 0.21, 2.8, 34, 0.023, 1.35, 1],
    ],
    [8, [0, 0, 0, 0.27, 0.32, 8, 42, 0.009, 1.17, 1], [0.22, 0, 0, 0.03, 0.096, 16, 39, 0.006, 1.2, 1]],
    [16, [0, 0, 0, -0.43, -0.48, 10, 36, 0.004, 1.3, 0], [0, 0, 0, 0.09, -0.19, 11, 41, 0.007, 1.3, 0]],
    [
      23,
      [0, 0, 0, 1.9, -0.31, 3.8, 40, 0.011, 1.26, 1],
      [0, 0, 0, 3.13, 0.16, 2.95, 37, 0.018, 1.25, 1],
    ],
    [
      30,
      [0, 0, 0, -0.17, 0.31, 9.4, 37, 0.009, 1.13, 0],
      [0, 0, 0, 0.0, 0.0, 6.55, 40, 0.008, 1.25, 0],
    ],
    [
      38,
      [0, 0, 0, -1.04, 0.22, 5.2, 37, 0.007, 1.11, 0],
      [0, 0, 0, -0.41, -0.15, 7.66, 38, 0.006, 1.28, 0],
    ],
    [
      46,
      [0, 0.14, 0, 0.84, 0.26, 1.88, 36, 0.018, 1.31, 1],
      [0, 0, 0, 0.25, 0.12, 3.78, 36, 0.007, 1.33, 1],
    ],
    [
      53,
      [0, 0, 0, 0.07, 0.19, 7, 38, 0.005, 1.22, 0.4],
      [0, 0, 0, -0.22, 0.23, 18.5, 42, 0.002, 1.12, 0.22],
    ],
  ])
  const c = V(...mid, 0)
    .lerp(main.position, h)
    .add(V(x, y, z))
  orbit(c.toArray(), yaw, tilt, d, fov, ap, e, 0, 0.13 * sin(t * 0.13 + 0.7))
})
