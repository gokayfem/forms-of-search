import {
  smoothHistory,
  T,
  V,
  PI,
  tau,
  sin,
  cos,
  mix,
  lerp,
  random,
  scene,
  geo,
  mat,
  mesh,
  group,
  batch,
  line,
  ball,
  box,
  film,
  dust,
  orbit,
  track,
  times,
  env,
  alloy,
  U,
  s,
  frame,
  sqrt,
  abs,
} from './core.js'
import { history } from '../data/6.json'
env(6, [0.007, 0.024, 0.076], [0.031, 0.087, 0.146], [-0.66, 0.28, -1], [1.92, 3.13, 4.17], 0.038)
U.film.value.set(0.27, 0.96, 0)
const r = random(622),
  root = group()
const ice = mat(
  `
 float serration=no(q*vec2(27.,183.));
 float h=fb(P.xy*27.+.23*P.z);float band=G((q.y-.96)*83.)+.6*G((q.y-.86)*126.);
 vec3 rr=refract(-V,n,.76);
 float win=G((r.y-.43)*14.)+.7*G((r.x+.74)*37.)+.23*G((r.y+.31)*48.);
 float cloud=fb(rr.xy*3.+P.xy*.24+vec2(0.,.04*tm));
 vec3 brine=mix(vec3(.014,.047,.126),vec3(.54,.92,1.),sat(.82*cloud+.78*rr.y+.11*h));
 c=brine*(.37+.33*serration+.19*diff)+vec3(.18,.56,.93)*peak(spec,33.)+lamp*(.039+win*.38+rim*.43+band*.16+peak(spec,219.)*3.4);
 float fissure=fb(q*vec2(39.,11.));
 float hair=G((fissure-.51)*91.);
 float glint=peak(dot(normalize(r),normalize(vec3(.58,.61,.45))),161.);
 vec3 ref=vec3(.27,.57,.91)*G((rr.z+.71)*21.)+vec3(.87,.41,.18)*G((rr.x-.62)*27.);
 c=c*(.51+.68*h)+.4*ref+hair*vec3(.11,.28,.31)+vec3(6.,5.,3.)*glint;
 c*=.77+.22*S(.03,.153,q.y)+.14*G((q.y-.75)*26.);
 `,
  `
 float g=S(info.x,info.x+info.y,tm);
 p.y=(p.y+.5)*g-.5;
 p.xz*=max(.0001,g);
 `,
)
const crystal = geo(6, 6, (u, v, i, j) => {
  const a = tau * u,
    rad = [0, 0.57, 1, 1, 1, 0.68, 0][j],
    y = [-0.5, -0.485, -0.4, 0.0, 0.409, 0.48, 0.5][j]
  return [cos(a) * rad, y, sin(a) * rad]
}).toNonIndexed()
crystal.computeVertexNormals()
const dendrites = []
function branch(x, y, z, a, l, w, b, d, tag) {
  let c = cos(a),
    h = sin(a)
  dendrites.push([
    [x + (c * l) / 2, y + (h * l) / 2, z],
    [w, l, w * 0.79],
    [0, 0, a - PI / 2],
    [b, d, tag, 0],
  ])
}
for (let j = 0; j < 6; j++) {
  const a = (tau * j) / 6
  for (let i = 0; i < 15; i++) {
    const len = 0.129 + i * 0.128,
      k = i % 9,
      end = 0.16
    branch(len * cos(a), len * sin(a), 0, a, end, 0.088 - i * 0.0027, 0.6 + i, 1.1, 0)
    for (const side of [-1, 1]) {
      let angle = a + (side * PI) / 3
      let prop = (i < 3 ? 0.071 : 0.41 * sin((i * PI) / 15) ** 0.88 + 0.12) * (i % 3 === 0 ? 1.2 : 0.7)
      let b = 3 + i * 1.26
      for (let h = 0; h < 9; h++) {
        const x = cos(a) * len + cos(angle) * prop * h * 0.11,
          y = sin(a) * len + sin(angle) * prop * h * 0.11
        const offset = 0.026 * sin(i * 1.8) * side,
          dl = prop * 0.132
        branch(x, y, offset, angle, dl, 0.028 - h * 0.001, b + h * 0.41, 0.46, k)
        if (h % 2 === 0 && i > 2 && i < 14)
          for (let direction of [-1, 1]) {
            let aa = angle + (direction * PI) / 3
            branch(x, y, offset, aa, 0.01 + prop * (0.14 + 0.016 * h), 0.012, b + 5 + 0.44 * h, 4, k)
            if (i % 2 !== 0 && h >= 2) {
              let len2 = (0.01 + prop * (0.14 + 0.016 * h)) * 0.63
              branch(
                x + cos(aa) * len2,
                y + sin(aa) * len2,
                offset,
                aa + (direction * PI) / 3,
                0.011 + prop * 0.089,
                0.0057,
                b + 8 + 0.44 * h,
                2.7,
                k,
              )
            }
          }
      }
    }
  }
}
const shell = batch(crystal, ice, dendrites.length, null, root)
const hub = mesh(
  new T.CylinderGeometry(0.29, 0.29, 0.094, 6),
  mat(`
 vec2 q2=O.xz;float a=atan(q2.x,q2.y+1.e-6),b=cos(mod(a+PI/6.,PI/3.)-PI/6.)*length(q2);
 float star=G((b-.18)*257.)+G((b-.23)*303.)+G((b-.118)*145.)+.44*peak(cos(6.*a),52.);
 float glass=fb(q2*26.+.61*r.xy);
 float spine=peak(cos(a*6.),6.)*G((b-.163)*11.);
 float veins=abs(sin(b*571.+1.53*glass));
 float ca=G((r.x+.63)*11.)+G((r.x-.49)*19.)+.47*G((r.y+.2)*23.);
 c=mix(vec3(.014,.062,.11),vec3(.105,.31,.56),sat(1.+.71*r.y-1.29*glass));
 c+=lamp*(.28*star+rim*.36+.51*peak(spec,31.)+.065*spine+.044*veins*glass)+vec3(.41,.8,1.3)*ca*(.42+spine);
 c+=vec3(.14,.34,.49)*G((fb(q2*82.)-.51)*61.);
 `),
  root,
)
hub.rotation.x = PI / 2
for (let h = 0; h < 3; h++) {
  const ring = mesh(
    new T.TorusGeometry(0.112 + h * 0.066, 0.004, 5, 6),
    alloy(0xc2edff),
    root,
    [0, 0, 0.053],
  )
  ring.rotation.z = 0.52
}
const drift = group()
dust(4800, 6.5, -0.38, [1.53, 2.72, 4.1], 0.67, 0, drift)
batch(
  new T.CylinderGeometry(1, 1, 0.29, 6),
  mat(
    `c=vec3(.46,.69,.94)*(.1+diff)+rim*.49*lamp+lamp*peak(spec,27.);`,
    `
 B[3].y=mod(B[3].y-tm*info.x+14.,28.)-14.;
 p.yz=rot(tm*.74+info.y)*p.yz;n.yz=rot(tm*.74+info.y)*n.yz;
 `,
  ),
  3200,
  (i) => {
    let a = r(0, tau),
      d = r(3.6, 18)
    return [
      [cos(a) * d, r(-14, 14), sin(a) * d],
      r(0.008, 0.046),
      [r(0, tau), a, r(0, tau)],
      [r(0.4, 1), i, 0, 0],
    ]
  },
)
film(6, 'Six Below', 'Evolution Strategies', (t) => {
  const val = smoothHistory(history, s(5, 52, t))((x) => x)
  shell.update((i) => {
    let [p, b, a, k] = dendrites[i],
      h = 0.38 + val[k[2]] * 0.91
    return [p, [b[0] * h, b[1], b[2] * h], a, k]
  })
  root.rotation.set(
    0.185 * sin(t * 0.195) + 0.32 * s(47, 56, t),
    0.31 * cos(t * 0.218),
    t * 0.058 + 0.46 * s(43, 60, t),
  )
  const [x, y, z, a, h, d, f, ap, e, rx] = track(t, [
    [
      0,
      [0, 0, 0, 0.66, -0.29, 0.63, 35, 0.024, 0.92, 0.1],
      [0, 0, 0, -0.31, 0.05, 1.86, 35, 0.026, 1, 0.52],
    ],
    [
      7,
      [0, 0, 0, -0.34, 0.31, 2.71, 36, 0.022, 0.98, 0.52],
      [0, 0, 0, 0.57, -0.36, 5.9, 38, 0.024, 1, 0.31],
    ],
    [
      15,
      [0, 0, 0, 1.08, 0.36, 3.25, 32, 0.019, 0.98, 0.86],
      [0, 0, 0, 0.38, 0.45, 2.6, 37, 0.018, 1, 1.34],
    ],
    [
      22,
      [0, 0, 0, -0.13, 0.05, 6.24, 41, 0.02, 0.94, 0],
      [0, 0, 0, 0.065, 0.17, 7.16, 40, 0.024, 0.94, 0],
    ],
    [
      30,
      [0, 0, 0, -0.24, 0.41, 1.25, 36, 0.026, 0.96, 1.36],
      [0, 0, 0, -1.04, 0.24, 2.69, 34, 0.021, 1, 1.66],
    ],
    [
      38,
      [0, 0, 0, -1.45, -0.11, 5.47, 38, 0.024, 1, 0],
      [0, 0, 0, 0.08, -0.11, 6.63, 40, 0.019, 0.92, 0],
    ],
    [
      46,
      [0, 0, 0, 0.184, 0.3, 0.87, 37, 0.019, 1, 0.41],
      [0, 0, 0, -0.46, 0.21, 3.66, 35, 0.016, 0.94, 0.91],
    ],
    [
      52,
      [0, 0, 0, -0.46, 0.21, 6.29, 40, 0.014, 0.94, 0],
      [0, 0, 0, -0.06, -0.13, 8.93, 40, 0.016, 1.12, 0],
    ],
  ])
  let spot = V(rx, 0, 0).applyEuler(root.rotation)
  orbit(spot.toArray(), a, h, d, f, ap, e)
})
