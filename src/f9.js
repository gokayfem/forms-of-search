import {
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
  alloy,
} from './core.js'
import { history } from '../data/9.json'
const r = random(309)
env(9, [0.008, 0.004, 0.009], [0.064, 0.048, 0.036], [0.38, 0.76, -0.56], [2.97, 2.08, 1.61], 0.026)
U.film.value.set(0.116, 0.95, 0)
const brass = alloy(0xd3903b, 0.23),
  gold = alloy(0xf7b649, 0.18),
  steel = alloy(0x94a6ac, 0.24),
  oil = alloy(0x242632, 0.36),
  copper = alloy(0x9b431d, 0.34)
const walnut = mat(`
 vec2 p=P.xz+vec2(P.y*.4,P.y);float x=fb(p*vec2(1.,7.));
 float k=fb(p*vec2(7.,51.)+2.2*x)+.2*sin(114.*p.y+34.*x);
 c=mix(vec3(.022,.005,.004),vec3(.32,.046,.014),k*k)*(.23+lamp*diff)+.16*lamp*peak(spec,51.)+.072*rim*lamp;
 `)
function shaft(o, p, r, len, m, n = 48) {
  let q = mesh(new T.CylinderGeometry(r, r, len, n), m, o, p)
  q.rotation.z = PI / 2
  return q
}
function ring(o, p, rad, w, m) {
  let q = mesh(new T.TorusGeometry(rad, w, 10, 86), m, o, p)
  q.rotation.y = PI / 2
  return q
}
function gear(o, p, r, n, m) {
  let g = group(o, ...p)
  shaft(g, [0, 0, 0], r * 0.18, 0.169, brass)
  ring(g, [0, 0, 0], r * 0.86, r * 0.1, m)
  for (let i = 0; i < 8; i++) {
    let a = (i * tau) / 8
    box([0, 0.53 * r * cos(a), 0.53 * r * sin(a)], [0.1, r * 0.72, r * 0.109], m, g).rotation.x = a
  }
  const tooth = geo(n * 6, 10, (u, v, i, j) => {
    let h = [0.934, 0.934, 0.949, 1.055, 1.055, 0.949][i % 6],
      k = [0.795, 0.795, 0.809, h - 0.03, h, h, h, h - 0.03, 0.809, 0.795, 0.795][j]
    return [
      [-0.031, -0.051, -0.062, -0.062, -0.044, 0, 0.044, 0.062, 0.062, 0.051, 0.031][j],
      r * k * cos(u * tau),
      r * k * sin(u * tau),
    ]
  }).toNonIndexed()
  tooth.computeVertexNormals()
  mesh(tooth, m, g)
  for (let k = 0; k < 8; k++) {
    let a = k * PI * 0.25
    shaft(g, [0.047, 0.74 * r * cos(a), 0.74 * r * sin(a)], 0.035 * r, 0.048, steel, 12)
  }
  for (let side of [-1, 1])
    for (let x of [0.887, 0.84]) ring(g, [0.066 * side, 0, 0], x * r, 0.011 * r, gold)
  return g
}
const roll = group()
shaft(roll, [0, 0, 0], 0.876, 3.32, brass, 144)
for (let i = 0; i < 30; i++)
  ring(
    roll,
    [-1.57 + i * 0.108, 0, 0],
    0.876,
    i % 4 === 0 ? 0.006 : 0.0027,
    i % 4 === 0 ? copper : gold,
  )
for (let h of [-1, 1]) {
  shaft(roll, [h * 1.61, 0, 0], 0.948, 0.16, copper)
  for (let j = 0; j < 4; j++)
    ring(roll, [h * (1.53 + j * 0.054), 0, 0], 0.939, 0.016, j === 0 ? steel : gold)
  for (let j = 0; j < 15; j++) {
    let a = (tau * j) / 15
    shaft(roll, [h * 1.695, 0.761 * cos(a), 0.761 * sin(a)], 0.035, 0.026, steel, 10)
  }
  ring(roll, [h * 1.7, 0, 0], 0.664, 0.039, brass)
  shaft(roll, [h * 1.76, 0, 0], 0.36, 0.21, oil)
  shaft(roll, [h * 1.96, 0, 0], 0.146, 0.84, steel)
  box([h * 2.24, -0.51, 0], [0.19, 1.33, 0.57], oil)
  shaft(scene, [h * 2.24, 0, 0], 0.315, 0.209, brass)
  shaft(scene, [h * 2.36, 0, 0], 0.189, 0.064, steel)
}
const gearbox = gear(roll, [1.94, 0, 0], 1.22, 48, brass)
const small = gear(scene, [1.94, -0.29, 1.807], 0.61, 24, steel)
const tiny = gear(scene, [1.94, -0.29, 2.718], 0.303, 12, gold)
for (let g of [small, tiny]) {
  let p = g.position
  shaft(scene, [1.91, p.y, p.z], 0.061, 0.66, oil)
  box([2.21, -0.72, p.z], [0.133, 1.051, 0.22], brass)
}
const pins = times(32, (i) => {
  let g = group(roll)
  g.rotation.x = 0.7 - (tau * i) / 32
  const o = mesh(new T.CylinderGeometry(0.024, 0.035, 0.128, 9), gold, g, [0, 0.927, 0])
  ball([0, 0.066, 0], 0.025, gold, o, 10)
  mesh(new T.TorusGeometry(0.047, 0.009, 8, 18), copper, g, [0, 0.88, 0]).rotation.x = PI / 2
  mesh(new T.CylinderGeometry(0.051, 0.061, 0.022, 18), oil, g, [0, 0.879, 0])
  return g
})
const comb = times(7, (i) => {
  let x = (i - 3) * 0.43,
    o = group(scene, x, 0.723, 2.2)
  box([0, 0, -0.77], [0.287, 0.04, 1.54], steel, o)
  box([0, 0.021, -0.258], [0.293, 0.016, 0.51], brass, o)
  box([0, 0.012, -1.51], [0.173, 0.044, 0.06], gold, o)
  return o
})
box([0, 0.443, 2.391], [3.21, 0.56, 0.58], oil)
box([0, -0.4, 2.39], [3.03, 1.79, 0.45], oil)
box([0, 0.796, 2.27], [3.23, 0.121, 0.35], brass)
for (let j = 0; j < 7; j++) {
  let x = (j - 3) * 0.43
  mesh(new T.CylinderGeometry(0.098, 0.09, 0.097, 26), steel, scene, [x, 0.872, 2.25])
  box([x, 0.922, 2.25], [0.18, 0.009, 0.021], oil).rotation.y = j * 7.134
}
for (let side of [-1, 1]) {
  for (let j = 0; j < 5; j++) ring(roll, [side * (1.23 + j * 0.048), 0, 0], 0.88, 0.006, copper)
  for (let k of [-2.9, 2.9]) {
    mesh(new T.CylinderGeometry(0.128, 0.13, 0.86, 18), brass, scene, [side * 2.95, -0.866, k])
    for (let d = 0; d < 5; d++)
      mesh(new T.TorusGeometry(0.131, 0.014, 8, 32), gold, scene, [
        side * 2.95,
        -0.69 + 0.05 * d,
        k,
      ]).rotation.x = PI / 2
    ball([side * 2.95, -0.39, k], [0.129, 0.097, 0.129], gold)
  }
  box([0, -1.22, 3.17 * side], [6.27, 0.038, 0.039], gold)
  box([side * 3.13, -1.22, 0], [0.039, 0.038, 6.31], gold)
}
for (let k = 0; k < 9; k++) {
  const a = (tau * k) / 9
  line(
    times(45, (i) => {
      let f = (i / 44) * tau,
        w = 0.68 + 0.54 * cos(f * 2 + a)
      return [1.82 * w * cos(f), 1.44 + 0.959 * w * sin(f), -3.3 - 0.235 * (0.36 + 0.959 * w * sin(f))]
    }),
    0.009,
    brass,
    scene,
    4,
    86,
  )
}
for (let x of [-3, 3]) box([x, 1.21, -3.36], [0.028, 4.22, 0.041], gold).rotation.x = -0.24
box([0, -1.39, 0], [6.71, 0.21, 7.3], walnut)
for (let h of [-1, 1]) {
  box([3.43 * h, -1, 0], [0.25, 0.93, 7.5], walnut)
  box([3.43 * h, -0.51, 0], [0.26, 0.04, 7.51], gold)
  box([0, -1, 3.62 * h], [6.7, 0.94, 0.27], walnut)
}
box([0, 1.08, -3.51], [6.86, 4.48, 0.27], walnut).rotation.x = -0.24
for (let i = 0; i < 100; i++) {
  let a = r(0, tau),
    d = r(7, 17)
  ball([sin(a) * d, r(-2, 8), d * cos(a)], r(0.014, 0.079), matBulb(), scene, 8)
}
function matBulb() {
  return mat(`c=vec3(6.25,1.91,.36)*(.71+.31*sin(tm+P.x));`)
}
dust(1550, 5, 0.087, [2.25, 0.91, 0.19], 0.37)
let seq = [0, 17, 45, 92, 177].map((j) => history[j].notes)
film(9, 'The Last Two Notes', 'Evolutionary Programming', (t) => {
  let tick = t / 0.375,
    k = Math.floor(tick),
    f = tick - k,
    phase = (t * tau) / 12
  roll.rotation.x = phase
  let phi = (72 * Math.atan2(1.807, -0.29) - (tau * 2) / 3) / 24
  small.rotation.x = -phase * 2 + phi
  tiny.rotation.x = phase * 4 + (36 * PI * 0.5 - 24 * phi - (tau * 2) / 3) / 12
  pins.forEach((p, i) => {
    const j = Math.min(4, Math.max(0, Math.floor((tick - i + 16) / 32)))
    p.position.x = (seq[j][i] - 3) * 0.43
  })
  comb.forEach((o, i) => {
    let act = 0
    for (let j = 0; j < 4; j++) {
      if (k >= j && seq[Math.floor((k - j) / 32)][(k - j) % 32] === i)
        act += 0.046 * sin((f + j) * 37) * Math.exp(-4 * (f + j))
    }
    o.rotation.x = act
  })
  frame(t, [
    [
      0,
      [-0.81, 0.75, 0.62, -0.73, 0.416, 1.35, 31, 0.025, 0.97],
      [-0.87, 0.76, 0.62, 0.31, 0.24, 1.73, 34, 0.032, 1.1],
    ],
    [
      6.55,
      [1.97, -0.22, 1.19, 1.24, 0.31, 1.63, 37, 0.02, 1.22],
      [1.97, 0.066, 0.56, 1.76, 0.35, 2.48, 33, 0.021, 1.07],
    ],
    [
      13.4,
      [0.24, 0.58, 0.26, 0.75, 0.43, 3.43, 36, 0.023, 1.07],
      [-0.12, 0.04, 0.57, 0.19, 0.66, 6.17, 38, 0.019, 1.18],
    ],
    [
      21,
      [-1.43, 0.71, 0.37, -0.19, 0.94, 2.06, 33, 0.027, 1.12],
      [1.51, 0.64, 0.44, -0.35, 0.46, 2.17, 33, 0.031, 1.1],
    ],
    [
      28,
      [1.96, -0.31, 2.21, 1.22, 0.38, 0.91, 34, 0.028, 1.21],
      [1.84, -0.12, 1.58, 1.37, 0.65, 3.12, 39, 0.024, 1.11],
    ],
    [
      35.7,
      [0.12, 0.43, 0.71, 0.32, 1.51, 6.67, 41, 0.019, 1.08],
      [-0.33, 0.51, 0.29, -0.63, 1.25, 5.25, 36, 0.017, 1.08],
    ],
    [
      43.8,
      [-0.86, 0.774, 0.63, -1.25, 0.17, 1.83, 34, 0.018, 1.11],
      [0.3, 0.76, 0.69, -0.49, 0.39, 1.67, 37, 0.023, 1.14],
    ],
    [
      51,
      [0.66, 0.54, 0.65, 0.49, 0.53, 3.2, 41, 0.023, 1.2],
      [0.13, -0.052, 0.56, 0.52, 0.64, 9.48, 40, 0.019, 1.06],
    ],
  ])
})
