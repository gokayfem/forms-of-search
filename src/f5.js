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
} from './core.js'
import { sea } from './sea.js'
import { history } from '../data/5.json'
env(5, [0.021, 0.087, 0.179], [0.44, 0.199, 0.115], [-0.32, 0.18, -1], [6.4, 3.37, 1.21], 0.014)
sea(147)
const r = random(72),
  rope = alloy(0x442a1b),
  gold = alloy(0xd88b39)
const hull = geo(51, 20, (u, v) => {
  let x = (u - 0.5) * 3.2,
    y = v * PI
  return [x, 0.25 - 0.48 * sin(y) + 0.18 * x * x * 0.46, cos(y) * (0.055 + 0.344 * sin(PI * u) ** 0.72)]
})
const bottom = mat(`float g=fb(q*vec2(11.,85.));float board=1.-S(.01,.085,abs(fract(17.*q.y)-.5));
 c=vec3(.121,.036,.012)*(.29+g)*(.21+diff*lamp)*(.89-.67*board);
 c+=vec3(.57,.34,.14)*G((P.y-.21)*96.);c+=lamp*rim*.034;`)
const cloth = mat(
  `uniform vec3 tint;///
 float st=abs(fract(q.x*7.)-.5);float f=fb(q*vec2(7.,4.));
 float fray=no(q*vec2(113.,712.));
 float seam=1.-S(.005,.027,st);
 float broad=peak(-dot(V,sun),4.);
 c=tint*(.37+lamp*(.076+.41*diff+.32*broad))*(.64+.42*f+.088*fray)*(.93-.44*seam);
 c*=.83+.17*S(.0,.081,min(q.y,1.-q.y));
 c+=rim*.063*lamp;c*=.84+.21*fb(24.*q+f)+.05*cos(q.x*154.);`,
  `float deform=sin(q.y*5.+tm*1.93+.43*B[3].z);float crease=sin(79.*q.x+3.*q.y+tm*.78);
 p.z+=.068*deform*sin(q.x*PI)*(1.-q.y)+.006*crease;
 n.x+=.105*crease;n.z+=.047*deform;`,
  { tint: V(0.87, 0.74, 0.51) },
)
const fire = cloth.clone()
Object.assign(fire.uniforms, U)
fire.uniforms.tint.value.set(0.83, 0.109, 0.018)
const deck = geo(19, 7, (u, v) => [
  (u - 0.5) * 3.2,
  0.26 + 0.207 * (2 * u - 1) ** 2,
  (v - 0.5) * (0.11 + 0.688 * sin(PI * u) ** 0.72),
])
const sail = geo(32, 31, (u, v) => [
  (u - 0.5) * (1 - 0.21 * v),
  v + 0.041 * sin(u * PI),
  0.25 * sin(u * PI) * sin(0.38 + 2.43 * v),
])
const flag = geo(17, 5, (u, v) => [
  -0.58 * u,
  0.19 * (v - 0.5) * (1 - 0.65 * u),
  0.064 * u * sin(u * 8),
])
const wave = mat(
  `c=vec3(.72,.038,.009)*(.37+diff*lamp);`,
  `p.z+=.074*uv.x*sin(tm*6.21-uv.x*8.);p.y+=uv.x*.053*cos(tm*4.1-uv.x*5.);`,
)
const fleet = times(36, (i) => {
  const g = group(),
    hero = i === 18
  mesh(hull, bottom, g)
  mesh(deck, rope, g)
  const sails = group(g)
  for (let j = 0; j < 2; j++) {
    let x = j === 0 ? -0.61 : 0.54,
      h = j === 0 ? 2.51 : 2.07
    mesh(new T.CylinderGeometry(0.017, 0.032, h + 0.16, 9), rope, sails, [x, 0.32 + h * 0.5, 0])
    for (let l = 0; l < 3; l++) {
      let y = 0.47 + l * 0.304 * h,
        b = 0.78 - 0.13 * l
      let o = mesh(
        sail,
        (j === 0 && l === 2) || i % 4 === 0 ? fire : cloth,
        sails,
        [x, y, 0],
        [b * 1.26, 0.277 * h, 0.86],
      )
      o.rotation.y = -0.26
      mesh(new T.CylinderGeometry(0.013, 0.015, 0.87 * b * 1.26, 7), gold, sails, [
        x,
        y + 0.277 * h,
        0,
      ]).rotation.set(0, -0.26, 1.571, 'YXZ')
    }
    mesh(flag, wave, sails, [x, 0.28 + h, 0])
    if (hero || i % 3 === 1) {
      for (let side of [-1, 1]) {
        for (let strand = 0; strand < 4; strand++) {
          const xx = x - 0.19 + strand * 0.128
          line(
            [
              [x, 0.29 + h, 0.0],
              [mix(x, xx, 0.52), h * 0.53 + 0.29, side * 0.21],
              [xx, 0.31, side * 0.37],
            ],
            0.003,
            rope,
            sails,
            5,
            10,
          )
        }
        for (let a = 0; a < 8; a++) {
          let u = a / 15
          line(
            [
              [x - 0.194 + 0.194 * u, 0.31 + h * u, 0.37 * (1 - u) * side],
              [x + 0.194 - 0.194 * u, 0.31 + h * u, 0.37 * (1 - u) * side],
            ],
            0.0032,
            rope,
            sails,
            4,
            2,
          )
        }
      }
      for (let side of [-1, 1]) {
        line(
          [
            [x, 0.26 + h, 0],
            [x + side * 0.32, h * 0.52, 0.15],
            [j ? 1.62 : -1.59, 0.47, 0],
          ],
          0.005,
          rope,
          sails,
          5,
          10,
        )
        line(
          [
            [x, 0.23 + h, 0],
            [x - 0.18, 0.35, side * 0.38],
          ],
          0.005,
          rope,
          sails,
          5,
          4,
        )
      }
    }
  }
  if (hero) {
    for (let side of [-1, 1]) {
      for (let j = 0; j < 17; j++) {
        let x = (j - 8) * 0.18,
          z = 0.055 + 0.338 * sin((x / 3.2 + 0.5) * PI) ** 0.72
        box([x, 0.296 + 0.083 * x * x, side * z], [0.014, 0.111, 0.014], gold, g)
      }
      for (let y of [0.035, 0.103])
        line(
          times(18, (j) => {
            let x = (j - 8.5) * 0.174
            return [
              x,
              0.253 + y + 0.083 * x * x,
              side * (0.051 + 0.343 * sin((x / 3.2 + 0.5) * PI) ** 0.72),
            ]
          }),
          0.009,
          rope,
          g,
          6,
          24,
        )
    }
    line(
      [
        [1.15, 0.4, 0],
        [2.01, 0.69, 0],
      ],
      0.026,
      rope,
      g,
      7,
      3,
    )
    line(
      [
        [2.01, 0.69, 0],
        [0.54, 2.339, 0],
      ],
      0.004,
      rope,
      sails,
      5,
      3,
    )
    box([-0.98, 0.479, 0], [0.46, 0.23, 0.46], rope, g)
    box([-0.98, 0.622, 0], [0.51, 0.064, 0.51], gold, g)
    for (let a of [-1, 1])
      for (let k = 0; k < 9; k++)
        ball(
          [-0.96 + 0.229 * k, 0.197, (0.073 + 0.34 * sin((0.2 + 0.07 * k) * PI) ** 0.72) * a],
          0.032,
          gold,
          g,
          10,
        )
  }
  return { g, sails }
})
const gull = geo(14, 5, (u, v) => [
  (u - 0.5) * 1.2,
  0.12 * sin(u * 2 * PI) ** 2,
  (v - 0.5) * (0.019 + 0.185 * sin(u * PI)),
])
batch(
  gull,
  mat(
    `c=vec3(.034,.029,.021)+.12*diff*lamp;`,
    `p.y+=.24*sin(tm*3.48+info.x)*abs(p.x*1.8);B[3].x+=6.*sin(tm*.17+info.x);`,
  ),
  42,
  (i) => [
    [r(-13, 13), r(3.6, 6.66), r(-16, -9)],
    r(0.28, 0.63),
    [0, r(-0.66, 1.2), r(-0.53, 0.53)],
    [i, 0, 0, 0],
  ],
)
film(5, 'Trade Winds', 'NSGA-II', (t) => {
  const curve = smoothHistory(history, s(3, 54, t))
  fleet.forEach(({ g: boat, sails }, i) => {
    const [a, b, c] = curve((p) => p.x[i])
    const [f1, f2] = curve((p) => p.f[i])
    let j = i - 18,
      dist = i % 7
    let dx = j === 0 ? 0 : (a - 0.54) * 13 + ((i % 6) - 2.5) * 4.4 + 3.2 * (0.44 - f1) * s(0, 44, t)
    let z = j === 0 ? 0 : -4 - Math.floor(i / 6) * 3.4 + 1.44 * f2
    boat.position.set(
      dx,
      0.035 + 0.061 * sin(t * 1.22 + 1.3 * dx + 0.7 * z) + 0.039 * sin(-1.7 * z + 0.93 * dx + t * 1.67),
      z,
    )
    boat.rotation.set(
      0.061 * sin(t * 1.36 + i * 2.2) + 0.09 * b,
      -0.09 * sin(i) + 0.018 * sin(t * 0.88 + i),
      0.054 * cos(t * 1.22 + dx * 1.3 + z * 0.7) + 0.021 * cos(-1.7 * z + 0.93 * dx + t * 1.67),
    )
    sails.scale.y = 0.68 + 0.59 * a
    sails.rotation.x = -0.031 * sin(1.36 * t + i * 2.2 - 0.63)
    sails.rotation.z = 0.013 * sin(1.22 * t + dx * 1.3 + z * 0.7 - 0.58)
    boat.scale.set(1, 0.93 + 0.1 * b, 0.71 + 0.71 * c)
  })
  frame(t, [
    [
      0,
      [0.47, 1.61, 0, 1.09, -0.23, 1.46, 35, 0.024, 0.85],
      [0.11, 1.72, 0, 0.55, -0.19, 3.51, 37, 0.031, 0.89],
    ],
    [
      6.77,
      [-0.58, 0.44, 0, -1.15, 0.06, 3.6, 39, 0.025, 0.91],
      [0.12, 1.14, 0, 0.03, 0.0, 5.23, 42, 0.016, 0.89],
    ],
    [
      14,
      [0, 1.45, -0.3, 0.66, 0.32, 8.1, 38, 0.018, 0.91],
      [-1, 1.11, -4.2, -0.27, 0.4, 13.8, 40, 0.012, 0.91],
    ],
    [
      22,
      [0, 1.32, 0, 1.63, 0.015, 6.16, 38, 0.014, 0.92],
      [0, 1.25, 0, 2.65, -0.08, 5.35, 39, 0.014, 0.94],
    ],
    [29, [0, 0, -9, 0.32, 0.79, 21, 43, 0.007, 1], [0, 0.41, -11, 0.95, 1.19, 26, 42, 0.006, 0.97]],
    [
      37,
      [0.59, 2.03, 0, -0.4, -0.07, 2.23, 36, 0.028, 0.91],
      [-0.67, 2.48, 0, 0.28, -0.21, 2.48, 35, 0.02, 0.93],
    ],
    [
      44,
      [0.01, 0.89, 0, 0.89, 0.06, 5.15, 40, 0.016, 0.96],
      [0.02, 1.4, 0, -0.46, -0.09, 6.72, 42, 0.016, 0.92],
    ],
    [
      51.4,
      [0, 1.3, -0.1, -0.39, 0.045, 7.34, 39, 0.011, 0.93],
      [0.61, 1.2, -4.74, -0.48, 0.33, 21.55, 38, 0.009, 0.84],
    ],
  ])
})
