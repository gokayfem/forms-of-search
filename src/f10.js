import {
  smoothHistory,
  T,
  V,
  U,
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
  s,
  PI,
  tau,
  cos,
  sin,
  env,
  mix,
  frame,
  orbit,
  sqrt,
  times,
  scene,
  lerp,
  track,
  abs,
} from './core.js'
import { history } from '../data/10.json'
import { sea } from './sea.js'
env(10, [0.003, 0.005, 0.023], [0.057, 0.085, 0.16], [-0.49, 0.36, -1], [0.72, 1.14, 1.97], 0.024)
sea(180)
U.film.value.set(0.32, 1.04, 0)
const r = random(208),
  n = history[0].x.length,
  art = []
const paper = geo(72, 32, (u, v) => {
  let w = (0.39 + 0.13 * sin(PI * v) ** 0.59) * (0.977 + 0.023 * cos(tau * u * 12))
  return [w * cos(u * tau), 1.32 * v - 0.55, w * sin(u * tau)]
})
art.push([
  paper,
  mat(`
 float u=q.x*12.,v=q.y;float flicker=.88+.073*sin(tm*8.74+info.w)+.066*sin(tm*4.16+3.*info.w);
 float weave=fb(q*vec2(167.,91.))*.55+.37*no(q*vec2(526.,256.));
 float rib=G((fract(u+.5)-.5)*29.);
 float seam=G((v-.033)*222.)+G((v-.955)*202.);
 float band=1.-S(.024,.037,min(v,1.-v));
 float label=G((v-.75)*195.)+G((v-.141)*193.);
 vec2 st=vec2(fract(u*.5+.5)-.5,(v-.46)*1.63);
 float a=atan(st.y,st.x+1.e-6);
 float stamp=G((length(st)-.124)*117.)+G((length(st)-(.061+.02*cos(6.*a)))*131.);
 float glow=G((v-.058)*2.57)*flicker;
 vec3 base=mix(vec3(.86,.042,.006),vec3(1.,.547,.084),info.y);
 c=(base*(.82+glow*3.)+vec3(1.65,.51,.041)*glow*glow)*(.47+.76*weave)*(.21+1.14*info.x);
 c*=1.-.49*rib;c*=1.-.86*max(band,seam);c*=1.-.56*sat(stamp+label);
 float fiber=peak(no(q*vec2(117.,417.)+weave*.21),10.);
 float crease=G((fb(q*vec2(17.,11.))-.54)*49.);
 c*=(.89+.23*weave+.072*crease+.19*fiber);
 c+=vec3(.21,.061,.012)*rim+vec3(1.,.66,.29)*G((v-.146)*8.1)*glow*.23;
 `),
])
const trim = mat(`c=vec3(.27,.072,.018)*(.27+diff+rim*.73)+vec3(.41,.115,.028)*peak(spec,35.);`)
for (let y of [-0.53, 0.747]) {
  art.push([new T.TorusGeometry(0.406, 0.016, 6, 48).rotateX(PI * 0.5).translate(0, y, 0), trim])
}
art.push([
  new T.CylinderGeometry(0.403, 0.4, 0.02, 39).translate(0, 0.765, 0),
  mat(
    `float rad=length(O.xz);c=vec3(.76,.162,.011)*(.44+.56*diff+.32*fb(q*87.))*(.6+.57*info.x);c*=1.-.64*G((rad-.354)*147.);`,
  ),
])
for (let j = 0; j < 2; j++)
  art.push([
    new T.CylinderGeometry(0.007, 0.007, 0.79, 5)
      .rotateX(PI * 0.5)
      .rotateY(PI * 0.5 * j)
      .translate(0, -0.56, 0),
    trim,
  ])
art.push([new T.CylinderGeometry(0.104, 0.081, 0.065, 18).translate(0, -0.59, 0), trim])
art.push([
  new T.SphereGeometry(1, 18, 16).scale(0.073, 0.157, 0.073).translate(0, -0.404, 0),
  mat(
    `c=vec3(6.,2.46,.25)*(.74+diff);`,
    `p.x+=.053*uv.y*sin(12.2*tm+info.x);p.y+=.049*uv.y*cos(tm*7.53+info.w);`,
  ),
])
const lamps = art.map(([g, m]) => batch(g, m, n))
const shadow = mat(`c=vec3(.008,.009,.022)*(.37+diff)+lamp*rim*.021;`)
const glow = mat(`c=vec3(2.21,.63,.084)*(.67+.14*sin(2.*tm+3.*P.x));`)
const lights = []
function temple(x, z, h) {
  let base = group(scene, x, 0, z)
  base.scale.setScalar(h)
  const roof = geo(28, 28, (u, v) => {
    let x = u * 2 - 1,
      z = v * 2 - 1,
      d = Math.max(Math.abs(x), Math.abs(z))
    return [x * 1.85, 0.77 * (1 - d) ** 2 + 0.26 * x * x * z * z, z * 1.85]
  })
  for (let i = 0; i < 5; i++) {
    let k = 1 - 0.11 * i,
      y = 1.19 + 1.17 * i
    box([0, y - 0.49, 0], [1.94 * k, 0.97, 1.94 * k], shadow, base)
    mesh(roof, shadow, base, [0, y, 0], [k, 1, k])
    for (let j = 0; j < 6; j++)
      for (let side of [-1, 1])
        lights.push([
          [x + (j - 2.5) * 0.31 * k * h, (y - 0.43) * h, z + side * 0.986 * k * h],
          [0.106 * k * h, 0.23 * h, 0.034],
        ])
  }
  mesh(new T.CylinderGeometry(0.012, 0.058, 1.39, 10), shadow, base, [0, 6.67, 0])
}
temple(-7.6, -16, 1.31)
temple(13, -24, 1.64)
temple(2, -37, 1.43)
temple(-25, -34, 1.59)
batch(new T.BoxGeometry(), glow, lights.length, (i) => lights[i])
const spruce = geo(12, 32, (u, v, i, j) => {
  let rad = Math.max(0.015, (1 - v) * (0.59 + 0.37 * (1 - (j % 4) / 4) + 0.12 * sin(45 * u + 98 * v)))
  return [cos(tau * u) * rad, v - 0.5, sin(tau * u) * rad]
})
batch(spruce, shadow, 1450, () => {
  let x = r(-56, 56),
    y = r(1.4, 6.3),
    z = r(-43, -20)
  return [
    [x, y * 0.39, z],
    [r(0.51, 1.37), y, r(0.63, 1.32)],
  ]
})
batch(new T.SphereGeometry(1, 6, 4), glow, 550, (i) => [
  [r(-46, 46), r(0.56, 2.27), r(-25, -16)],
  r(0.019, 0.071),
])
dust(2400, 10, 0.4, [2.95, 0.79, 0.12], 0.5, 1)
const seed = times(n, (i) => [r(-14, 14), r(-20, -3.6), r(0.46, 0.98), r(0, 15)])
film(10, 'The Floating Sky', 'NSGA-III', (t) => {
  const curve = smoothHistory(history, s(4, 55, t))
  let y0 = 1.16 + 8.65 * s(8, 55, t),
    u = s(8, 48, t)
  let coords = times(n, (i) => {
    const [a, b, c, d] = curve((h) => h.x[i])
    let [x, z, k, ph] = seed[i]
    const y = mix(0.92, 4.22, s(3, 24, t - ph)) + (6.1 + 9 * a) * s(4 + ph, 59, t)
    const wind = 0.65 * sin(0.43 * t + ph) + 0.33 * cos(0.57 * t + 0.17 * z)
    const p =
      i === 0
        ? [0.117 * wind, y0 + 0.056 * cos(0.87 * t + ph), 0]
        : [
            x + 2.1 * (b - 0.5) + sin(t * 0.23 + ph) * u + 0.29 * wind,
            y + 0.174 * cos(t * 0.69 + ph),
            z - 3 * c + 0.21 * cos(0.34 * t + ph),
          ]
    if (i === 0) k = 1.25
    return [
      p,
      [k * (0.89 + 0.32 * b), k * (0.84 + 0.43 * c), k * (0.89 + 0.32 * b)],
      [
        0.094 * cos(t * 0.42 + ph),
        0.081 * t + ph + 0.097 * wind,
        0.094 * sin(0.43 * t + ph - 0.61) + 0.037 * cos(0.57 * t + 0.17 * z - 0.52),
      ],
      [0.33 + 0.83 * c, b, d, ph],
    ]
  })
  for (let o of lamps) o.update((i) => coords[i])
  let [x, y, z, yaw, tilt, d, f, ap, ex, h] = track(t, [
    [
      0,
      [0, -0.52, 0.023, -0.82, -0.39, 1.58, 32, 0.012, 0.68, 1],
      [0, -0.14, 0.02, 0.26, -0.18, 3.41, 35, 0.018, 0.79, 1],
    ],
    [
      6.6,
      [0, 0.26, 0, 0.51, -0.067, 4.8, 36, 0.03, 0.77, 1],
      [0, 0.34, 0, -0.37, -0.251, 6.21, 41, 0.017, 0.82, 1],
    ],
    [
      14,
      [0, 0.1, 0, -0.73, 0.12, 5.45, 38, 0.019, 0.91, 1],
      [0, 0.37, -1, 0.24, 0.21, 9.28, 37, 0.014, 0.91, 1],
    ],
    [
      21,
      [0, 2.47, -4, 0.09, 0.1, 11.12, 41, 0.015, 0.91, 0.31],
      [0, 3.21, -4, -0.59, -0.24, 12.77, 40, 0.011, 0.94, 0.31],
    ],
    [
      29,
      [0, 0.25, 0, -0.33, -0.61, 2.83, 37, 0.02, 0.86, 1],
      [0, -0.05, 0, 0.78, -0.49, 4.72, 37, 0.016, 0.89, 1],
    ],
    [
      36,
      [0, 0.37, -4.4, 0.44, 0.3, 14, 41, 0.014, 0.96, 1],
      [0, -0.41, -4.9, 0.09, 0.51, 16.89, 36, 0.01, 0.98, 1],
    ],
    [
      43.6,
      [0.12, 0.067, 0.19, -0.67, 0.03, 1.94, 34, 0.027, 0.78, 1],
      [0, 0.08, 0.0, 0.62, -0.08, 4.71, 32, 0.023, 0.86, 1],
    ],
    [
      50.2,
      [0, 0.44, -1, 0.22, -0.15, 7.06, 38, 0.014, 0.93, 1],
      [1, -0.81, -6, 0.11, 0.084, 26.3, 42, 0.008, 0.98, 1],
    ],
  ])
  orbit([x, y + h * y0, z], yaw, tilt, d, f, ap, ex)
})
