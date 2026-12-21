import { T, V, scene, mesh, mat, batch, geo, random, tau, sin, cos, PI, sqrt } from './core.js'
export function grove(oldGrowth = false) {
  const r = random(43)
  const wood = mat(
    `float grain=fb(q*vec2(100.,9.));c=vec3(.067,.046,.028)*(.28+grain*grain)*(.29+diff*lamp)+.19*lamp*rim;`,
  )
  if (!oldGrowth)
    batch(new T.CylinderGeometry(0.4, 0.56, 1, 13), wood, 174, () => {
      let a = r(0, tau),
        d = r(11, 36),
        k = r(0.38, 1.3)
      return [
        [cos(a) * d, 4, sin(a) * d],
        [k, r(24, 36), k],
        [r(-0.23, 0.23), a, r(-0.24, 0.24)],
      ]
    })
  const leaf = geo(6, 5, (x, y) => [
    2 * (x - 0.5) * sin(y * PI) ** 0.78,
    y * 2,
    0.4 * (x - 0.5) ** 2 - 0.37 * y * y,
  ])
  const green = mat(
    `
 float vein=G((q.x-.5)*60.);float tip=.5+.5*q.y;
 vec3 leaf=mix(vec3(.009,.026,.017),vec3(.26,.37,.05),info.x)*tip;
 c=leaf*(.12+.41*diff+lamp*(.09+peak(-dot(V,sun),4.)*.82))+.035*vein+.077*peak(spec,24.);
 `,
    `p.x+=.18*sin(tm*.68+info.z)*uv.y;`,
  )

  if (oldGrowth) {
    const trunks = [],
      branches = [],
      canopy = []
    const bark = mat(`
   vec2 barkUV=q*vec2(13.,4.);
   float detail=fb(barkUV+fb(4.*q)*.82);
   float furrow=fb(q*vec2(66.,12.)+detail+.5*fb(P.xy*2.));
   float moss=fb(P.xy+.53*P.z);
   vec3 surface=mix(vec3(.068,.033,.018),vec3(.27,.19,.088),detail);
   surface=mix(surface,vec3(.069,.138,.024),S(.46,.74,moss));
   c=surface*(.33+furrow)*(.19+diff*lamp+.17*rim*lamp);
 `)
    const cylinder = geo(17, 34, (u, v) => {
      let a = u * tau,
        rad =
          (0.51 +
            0.044 * sin(6 * a + 6 * v) +
            0.024 * sin(3 * a + 7 * v) +
            0.028 * sin(10 * a + 3 * v)) *
          (1 - 0.58 * v)
      return [
        rad * cos(a) + 0.26 * cos(10 * v) + 0.17 * sin(16 * v),
        v,
        0.25 * sin(9 * v) + rad * sin(a),
      ]
    })
    for (let i = 0; i < 135; i++) {
      let a = r(0, tau),
        d = r(14.5, 36),
        k = r(0.72, 1.88)
      const x = cos(a) * d,
        z = sin(a) * d
      const gap = z < 0 && Math.abs((x - 0.65) / (z + 8.7) - 0.34) < 0.43
      if (gap && d < 27) continue
      trunks.push([
        [x, -6, z],
        [k, r(23, 37), k],
        [0, a, 0],
      ])
      for (let b = 0; b < 6; b++) {
        const az = tau * r(),
          len = r(1.7, 5.25),
          y = r(2, 15)
        const dir = V(cos(az) * len, r(0.73, 4.83), sin(az) * len)
        const st = V(x, y, z)
        const rot = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize())
        branches.push([
          st.clone().addScaledVector(dir, 0.5).toArray(),
          [k * 0.14, dir.length(), k * 0.14],
          rot,
        ])
        for (let j = 0; j < 25; j++) {
          let scale = r(0.13, 0.46),
            pos = st
              .clone()
              .addScaledVector(dir, r(0.61, 1.3))
              .add(V(r(-0.86, 0.86), r(-0.63, 0.96), r(-0.95, 0.95)))
          canopy.push([
            pos.toArray(),
            [0.49 * scale, scale, scale],
            [r(-2, 2), az + r(-1.22, 1.22), r(-2, 2)],
            [r(0.18, 0.67), 0, r(0, 24), 0],
          ])
        }
      }
    }
    batch(cylinder, bark, trunks.length, (i) => trunks[i])
    batch(new T.CylinderGeometry(0.08, 1.02, 1, 7), bark, branches.length, (i) => branches[i])
    batch(leaf, green, canopy.length, (i) => canopy[i])
  } else
    batch(leaf, green, 11500, () => {
      let a = r(0, tau),
        d = r(12, 26),
        k = r(0.13, 0.76)
      return [
        [cos(a) * d, r(3.5, 15.8), sin(a) * d],
        [k * 0.48, k, k],
        [r(0, tau), a, r(0, tau)],
        [r(0.08, 0.46), 0, r(0, 24), 0],
      ]
    })
  batch(leaf.clone(), green, 4500, () => {
    let a = r(0, tau),
      d = r(0.85, 14)
    return [
      [cos(a) * d, r(-4.3, -2.73), sin(a) * d],
      [r(0.018, 0.16), r(0.42, 1.1), 0.4],
      [r(-0.52, 0.52), a, r(-0.53, 0.53)],
      [r(0.068, 0.357), 0, r(0, 12), 0],
    ]
  })
}
export function flowers(n = 85, pink = 0) {
  const r = random(182)
  const a = Array.from({ length: n }, (_, i) => {
    let t = r(0, tau),
      d = r(1.2, 13)
    return i ? [d * cos(t), r(-2.5, -0.93), d * sin(t), r(0.22, 0.59)] : [0, -0.56, 0, 0.51]
  })
  const petals = geo(10, 13, (u, v) => {
    let w = sin(v * PI) ** 0.44 * (0.28 + 0.21 * v)
    return [
      (u * 2 - 1) * w,
      0.17 * v + 0.51 * v * v - 0.36 * v ** 4 + 0.1 * (u - 0.5) ** 2 + 0.025 * sin(u * 30) * v,
      v + 0.05,
    ]
  })
  const m = mat(
    `uniform float pink;///
 float f=.5+.5*sin(q.x*162.+7.*q.y+fb(vec2(q.x*85.,q.y*13.))*6.);
 vec3 red=mix(vec3(.28,.008,.003),vec3(1.,.27,.014),q.y*.98);
 vec3 rose=mix(vec3(.42,.014,.028),vec3(.98,.66,.6),q.y*.89);
 vec3 base=mix(red,rose,pink);
 c=base*(.25+.53*q.y)*(.81+.22*f)*(.46+lamp*(.62*diff+.47*peak(-dot(sun,V),2.)+.31));
 c+=lamp*(.29*peak(spec,24.)+.09*rim);
 `,
    `p.y+=.037*sin(tm+info.x+uv.y*5.)*uv.y;`,
    { pink },
  )
  batch(petals, m, n * 26, (i) => {
    let [x, y, z, k] = a[Math.floor(i / 26)],
      j = i % 26
    return [
      [x, y, z],
      k * (1 - j * 0.018),
      [-j * 0.027 + r(-0.13, 0.13), j * 2.4, r(-0.2, 0.2), 'YXZ'],
      [j, 0, 0, 0],
    ]
  })
  let brown = mat(`c=vec3(.27,.057,.002)*(.39+diff*lamp)+peak(spec,23.)*.52*lamp;`)
  batch(new T.SphereGeometry(1, 16, 10), brown, n, (i) => {
    let [x, y, z, k] = a[i]
    return [
      [x, y + 0.32 * k, z],
      [0.28 * k, 0.21 * k, 0.28 * k],
    ]
  })
  batch(new T.SphereGeometry(1, 6, 4), mat(`c=vec3(1.,.49,.024)*(.32+diff*lamp);`), n * 66, (i) => {
    let [x, y, z, k] = a[Math.floor(i / 66)],
      j = i % 66,
      f = sqrt(j / 66)
    return [
      [
        x + cos(j * 2.4) * k * 0.28 * f,
        y + k * (0.52 - 0.089 * f * f),
        z + sin(j * 2.4) * k * 0.28 * f,
      ],
      [k * 0.035, k * 0.077, k * 0.034],
    ]
  })
  batch(new T.CylinderGeometry(0.014, 0.028, 1, 7), mat(`c=vec3(.05,.18,.031)*(.26+diff);`), n, (i) => {
    let [x, y, z] = a[i]
    return [
      [x, (y - 4) * 0.5, z],
      [1, y + 4, 1],
    ]
  })
}
