import silk from './silk.glsl'
import fold from './fold.glsl'
import {
  oneTake,
  V,
  T,
  U,
  PI,
  tau,
  sin,
  cos,
  s,
  mix,
  lerp,
  random,
  scene,
  geo,
  mat,
  mesh,
  ball,
  batch,
  line,
  film,
  group,
  dust,
  orbit,
  track,
  times,
  env,
  abs,
  sqrt,
} from './core.js'
import { pop } from '../data/1.json'
import { grove, flowers } from './garden.js'
env(1, [0.018, 0.058, 0.072], [0.029, 0.079, 0.068], [-0.38, 0.39, -1], [4.3, 2.9, 1.45], 0.037)
if (oneTake) {
  U.sun.value.set(-0.336, 0.427, -1).normalize()
  U.film.value.set(0.194, 1.037, 0)
  U.params.value.x = 1
}
grove(oneTake)
flowers(oneTake ? 114 : 85)
dust(oneTake ? 5900 : 3900, 7, 0.17, [4.8, 2.6, 0.7], 0.72)
const r = random(729),
  bodies = times(23, (i) => group()),
  wings = []
const wing = mat(silk, fold)
const chitin = mat(
  `float f=no(q*vec2(128.,78.));c=vec3(.034,.021,.015)*(.38+f)*(.4+diff*2.)+.12*rim*lamp+.17*peak(spec,74.)*lamp;`,
)
const eye =
  mat(`c=vec3(.003,.009,.011)+vec3(.084,.16,.11)*(.16+.63*diff)*no(q*184.)+.15*rim*lamp+.86*peak(spec,81.)*lamp;
 vec2 p=q*vec2(98.,59.);p.x+=.5*mod(floor(p.y),2.);
 c+=vec3(.19,.31,.38)*G(length(fract(p)-.5)*3.)*hash12(p)*(.36+rim);
 c+=vec3(.12,.32,.49)*peak(r.y,4.)+lamp*.64*peak(dot(r,normalize(vec3(.31,.73,.5))),63.);
 `)
for (let j = 0; j < 2; j++)
  for (const side of [-1, 1]) {
    const g = geo(43, 87, (u, v) => {
      let a = mix(j ? -1.48 : -0.29, j ? -0.064 : 0.843, v)
      let radius = j ? 0.53 + 0.24 * sin(PI * v) ** 0.51 : 0.64 + 0.46 * sin(PI * v) ** 0.52 + 0.19 * v
      radius *= 0.99 + 0.013 * cos(v * 2 * PI * (j ? 8 : 10))
      let z = 0.09 * u * u + 0.023 * sin(v * PI * 6) * u + 0.033 * j
      return [side * (0.029 + cos(a) * radius * u), 0.1 + sin(a) * radius * u - 0.175 * j, z]
    })
    wings.push({ o: batch(g, wing, bodies.length), side, j })
  }
const feelers = []
for (let i = 0; i < bodies.length; i++) {
  const g = bodies[i]
  ball([0, -0.074, 0], [0.038, 0.225, 0.041], chitin, g, 20)
  ball([0, 0.11, 0], [0.058, 0.116, 0.068], chitin, g, 22)
  ball([0, 0.216, 0], [0.056, 0.051, 0.055], chitin, g, 18)
  for (const h of [-1, 1]) {
    ball([0.044 * h, 0.224, 0.015], [0.032, 0.035, 0.041], eye, g, 16)
    let base = group(g, 0.019 * h, 0.233, 0)
    feelers.push([base, h, i])
    let tip = [0.186 * h, 0.296, 0.082]
    line([[0, 0, 0], [0.045 * h, 0.126, 0.042], tip], 0.0032, chitin, base, 4, 9)
    ball(tip, [0.007, 0.022, 0.007], chitin, base, 8).rotation.z = -h * 0.62
  }
}
const fiber = mat(`
 vec3 body=mix(vec3(.101,.047,.014),vec3(.86,.61,.27),info.x);
 c=body*(.14+lamp*(.29*diff+rim*.16)+.37*peak(spec,18.))*q.y;
 `)
const plush = batch(
  new T.CylinderGeometry(0.021, 1, 1, 3, 2),
  fiber,
  4200,
  (i) => {
    let a = r(0, tau),
      h = r(-1, 1),
      rad = sqrt(1 - h * h),
      face = i < 1450
    let v = V(cos(a) * rad, h, sin(a) * rad),
      p = v.clone().multiply(V(...(face ? [0.054, 0.049, 0.057] : [0.058, 0.12, 0.067])))
    p.y += face ? 0.216 : 0.11
    let shaft = v.clone().multiplyScalar(r(0.005, 0.019))
    shaft.y -= r(0.002, 0.011)
    return [
      p.addScaledVector(shaft, 0.39).toArray(),
      [0.00081, shaft.length(), 0.00081],
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), shaft.normalize()),
      [r() ** 2, r(), 0, 0],
    ]
  },
  bodies[0],
)
let proboscis
if (oneTake) {
  const face = bodies[0]
  proboscis = group(face, 0, 0.256, -0.021)
  const tongue = mat(
    `c=vec3(.038,.013,.007)*(.47+diff*lamp)+rim*.08*lamp;`,
    `
 float phase=S(10.6,14.4,tm);
 float u=q.x,k=6.17*u,rad=.049*(1.-.72*u);
 vec3 spir=vec3(.004*sin(k),rad*sin(k),rad*cos(k)-.049-.023*u);
 vec3 mid=p+vec3(0.,.082*sin(u*PI),-.114*sin(u*PI*.86));
 p=mix(mix(p,mid,phase),mix(mid,spir+normal*.00286,phase),phase);
 `,
  )
  line(
    [
      [0, 0, 0],
      [0.005, 0.038, -0.049],
      [0.007, 0.032, -0.091],
      [0.016, -0.02, -0.133],
      [0.011, -0.101, -0.138],
      [0.005, -0.199, -0.124],
      [0.004, -0.245, -0.11],
    ],
    0.0033,
    tongue,
    proboscis,
    9,
    46,
  )
  for (const side of [-1, 1]) {
    const palp = ball([side * 0.012, 0.258, -0.019], [0.006, 0.037, 0.007], fiber, face, 13)
    palp.rotation.set(-0.74, 0, -0.14 * side)
  }
}
const joints = []
for (const side of [-1, 1])
  for (let k = 0; k < 3; k++) {
    const root = V(side * 0.019, 0.127 - k * 0.056, -0.023)
    const knee = oneTake
      ? V(side * (0.093 + 0.021 * k), 0.24 - 0.158 * k, -0.066 + 0.012 * k)
      : V(side * (0.125 + 0.024 * k), 0.129 - 0.075 * k, -0.046)
    const foot = V(side * (0.065 + 0.024 * k), -0.282 + 0.009 * (1 - k), -0.122 + 0.112 * k)
    const limb = times(3, (i) =>
      mesh(
        new T.CylinderGeometry(oneTake ? 0.0021 : 0.0039, oneTake ? 0.0039 : 0.0059, 1, 7),
        chitin,
        bodies[0],
      ),
    )
    joints.push({ root, knee, foot, side, k, limb })
  }
const move = (obj, p, v) => {
  let ray = v.clone().sub(p)
  obj.position.copy(p).addScaledVector(ray, 0.5)
  obj.scale.y = ray.length()
  obj.quaternion.setFromUnitVectors(V(0, 1, 0), ray.normalize())
}
const seeds = bodies.map((_, i) => [r(-7.2, 7.2), r(-1.4, 3.8), r(-8.4, -2.26), r(0, 14), r(0.28, 0.8)])
const arch = (t, k, w) => Math.exp(-(((t - k) / w) ** 2))
film(1, 'The Colour of Inheritance', 'Genetic Algorithm', (t) => {
  const lift = s(14.98, 15.65, t),
    leave = s(42, 59, t),
    u = t * 0.39
  let time = Math.max(0, t - 15.1),
    a = (time * time) / (time + 0.65)
  const beat =
    tau * (0.835 * (t - 15.15) + 0.055 * sin((t - 15.15) * 1.47) + 0.037 * sin((t - 15.15) * 0.57)) +
    0.73
  let travel = s(15.1, 24, t)
  let h = [
    (0.68 * sin(a * 0.52) + 0.24 * sin(a * 0.86)) * s(0, 4, a) + leave * 0.91,
    -0.158 -
      0.039 * arch(t, 14.77, 0.21) +
      0.44 * s(15.04, 15.87, t) +
      travel * 0.69 +
      0.19 * sin(a * 0.69) +
      0.068 * a +
      leave * 1.24,
    -0.209 * a - 0.21 * sin(0.48 * a),
  ]
  const gen = s(6, 51, t) * 31.99,
    b = Math.floor(gen),
    ids = []
  bodies.forEach((obj, i) => {
    const [x, y, z, ph, sc] = seeds[i],
      span = i > 0 ? s(10, 36, t) : 1
    if (i) {
      obj.position.set(
        x + sin(u + ph) * (1.04 + 0.86 * span),
        y + 0.54 * sin(0.38 * t + ph) + leave * 2.86,
        z - 0.18 * a,
      )
      obj.rotation.set(-1.02 + 0.27 * sin(u + ph), sin(0.19 * t + ph) * 0.91, 0.28 * cos(ph + u))
    } else {
      obj.position.set(h[0], h[1] + lift * 0.024 * sin(beat - 2.36), h[2])
      obj.rotation.set(
        -1.09 +
          0.013 * sin(1.74 * t) +
          0.17 * s(13, 15, t) +
          lift * (-0.18 + 0.11 * cos(a * 0.78) + 0.028 * sin(beat + 0.3)),
        0.043 * sin(t * 0.73) + lift * (0.41 * sin(a * 0.48) - 0.14 * sin(a * 0.79)),
        0.035 * sin(t * 0.91) + lift * (0.236 * cos(a * 0.62) + 0.036 * sin(beat)),
      )
    }
    obj.scale.setScalar(i ? sc : 1)
    obj.updateMatrix()
    ids.push(lerp(pop[b][i], pop[b + 1][i], s(0, 1, gen - b)))
  })
  if (oneTake)
    proboscis.rotation.set(0.019 * sin(t * 2.41), 0.064 * cos(t * 1.46), 0.064 * sin(t * 1.09))
  for (const [antenna, side, index] of feelers)
    antenna.rotation.set(
      0.092 * sin(t * 1.43 + 0.4 * side + index),
      side * 0.18 * cos(t * 1.56 + index),
      0.089 * cos(t * 1.11 + side + index) - 0.18 * lift * side,
    )
  for (let { root, knee, foot, side, k, limb } of joints) {
    let settle = s(14.91 + 0.08 * k, 15.91 + 0.09 * k, t)
    let tip = foot
      .clone()
      .applyMatrix4(bodies[0].matrix.clone().invert())
      .lerp(V(0.078 * side, -0.109 - k * 0.063, -0.093), settle)
    let thigh = knee.clone().add(V(0.018 * settle * side, -0.064 * settle, 0))
    let ankle = tip
      .clone()
      .lerp(thigh, 0.39)
      .add(oneTake ? V(side * 0.029, 0.025 * cos(k * 3.14), -0.035) : V(side * 0.039, 0, -0.024))
    move(limb[0], root, thigh)
    move(limb[1], thigh, ankle)
    move(limb[2], ankle, tip)
  }
  for (let { o, j } of wings) {
    let attr = o.geometry.attributes.attributes4
    bodies.forEach((body, i) => {
      let col = ids[i]
      attr.setXYZW(i, col[0], col[1], col[2] * 0.65 + 0.35 * col[3], j)
      o.setMatrixAt(i, body.matrix)
    })
    attr.needsUpdate = true
    o.instanceMatrix.needsUpdate = true
  }
  if (oneTake) {
    // A floating dolly path. Easing runs over the entire sequence with
    // independent arcs for lens height, yaw, parallax and the focus point.
    const approach = 1 - s(0, 12.8, t),
      flying = s(11.3, 21, t)
    const sail = s(21, 32, t),
      close = s(30, 39, t),
      final = s(43, 58, t)
    let dist =
      0.765 +
      2.03 * s(1.5, 13, t) +
      1.24 * flying -
      0.84 * sail -
      0.53 * close +
      0.69 * s(40, 49, t) +
      3.63 * s(49, 60, t)
    let azimuth =
      -2.91 +
      1.48 * s(-1.1, 10, t) +
      1.06 * s(5.1, 18, t) +
      0.83 * s(16, 28, t) -
      1.09 * s(25, 40, t) +
      0.94 * s(38, 57, t)
    let elevation =
      0.345 +
      0.725 * s(-1, 10, t) -
      0.62 * s(8.1, 16.9, t) +
      0.61 * s(16.8, 28, t) -
      0.21 * s(27.4, 37.7, t) -
      1.14 * s(36, 53, t) -
      0.092 * final
    const offset = V(0.017 * approach, 0.092 * approach + 0.015, -0.187 * approach)
    offset.x += 0.175 * sin(0.31 * t) * s(9, 19, t)
    offset.y += -0.108 * arch(t, 15.65, 1.18) + 0.094 * sin(0.32 * t) * flying
    offset.z += -0.173 * sin(0.25 * t) * flying
    orbit(
      offset.add(V(...h)).toArray(),
      azimuth,
      elevation,
      dist,
      35 + 0.66 * sin(0.3 * t),
      0.015 + 0.007 * flying + 0.005 * approach,
      1.19 - 0.26 * final - 0.29 * approach,
      0,
      0.054 * cos(0.32 * t) + 0.018 * sin(t * 0.74),
    )
    return
  }
  const [x, y, z, yaw, tilt, d, f, ap, ex, roll] = track(t, [
    [
      0,
      [0.292, 0.22, -0.14, 0.52, 1.14, 0.61, 34, 0.016, 1.16, 0.137],
      [0.069, 0.166, -0.149, -0.36, 0.94, 0.85, 35, 0.018, 1.2, -0.06],
    ],
    [
      6.6,
      [0.009, 0.168, -0.21, -2.53, 0.34, 0.91, 31, 0.013, 1.28, -0.11],
      [0.01, 0.04, 0, -0.62, 0.99, 2.81, 34, 0.022, 1.12, 0.041],
    ],
    [
      12.75,
      [0.01, -0.04, 0.0, -0.99, 0.31, 3, 37, 0.024, 1.19, 0.036],
      [0.18, 0.26, -0.26, -0.31, 0.12, 4.8, 37, 0.022, 1.2, -0.03],
    ],
    [
      20.4,
      [-0.21, 0.19, 0, 0.46, 1.0, 2.67, 36, 0.019, 1.12, -0.07],
      [0.08, 0.17, 0, -0.21, 1.17, 3.42, 35, 0.022, 1.24, 0.07],
    ],
    [
      28,
      [0.41, 0, -0.16, -0.22, -0.12, 5.6, 39, 0.016, 1.24, 0.03],
      [0, 0.26, -1.11, -0.84, -0.08, 6.94, 39, 0.017, 1.25, -0.028],
    ],
    [
      36,
      [-0.16, 0.09, 0.018, -0.76, 0.46, 1.97, 35, 0.019, 1.16, -0.09],
      [0.25, 0.04, 0, 0.26, 0.63, 2.43, 37, 0.021, 1.22, 0.036],
    ],
    [
      44,
      [0.0, 0.063, 0, -0.51, -0.29, 3.93, 36, 0.025, 1.25, 0.031],
      [0.0, 0.15, -0.3, -0.13, -0.23, 5.36, 38, 0.024, 1.16, -0.045],
    ],
    [
      52,
      [0, 0.09, -0.5, -0.04, -0.31, 6, 37, 0.015, 1.19, -0.04],
      [0, -0.2, 0, 0.35, -0.31, 9.91, 38, 0.014, 1.2, 0.064],
    ],
  ])
  orbit(
    [x + h[0], y + h[1] - 0.13 * s(15, 16, t) + 0.13 * s(16, 20, t), z + h[2]],
    yaw,
    tilt,
    d,
    f,
    ap,
    ex,
    0,
    roll,
  )
})
