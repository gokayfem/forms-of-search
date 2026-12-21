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
} from './core.js'
import { history } from '../data/7.json'
env(7, [0.001, 0.001, 0.009], [0.052, 0.011, 0.054], [-0.82, 0.65, -1], [0.46, 1.2, 2.71], 0.067)
U.film.value.set(0.37, 1.15, 0)
const r = random(701)
dust(5500, 9, 0.165, [2.1, 0.41, 0.06], 0.59)
dust(1850, 7, -0.26, [0.31, 0.82, 1.57], 0.72, 1)
const loc = {
  '-1': [-3, 1.35, 0.05],
  '-2': [-3, -1.35, -0.16],
  0: [3, 0.0, 0],
  441: [0.69, -0.39, 0.14],
  656: [-1.19, 0.96, -0.4],
  2081: [-0.3, 1.91, 0.32],
  4011: [-0.8, -1.72, -0.23],
  2627: [0.02, 1.36, 0.71],
}
const stages = [0, 21, 49, 87, 150, 175, 188].map((i) => history[i]),
  timesAt = [0, 8.5, 16.8, 24.2, 31.35, 39.4, 47]
const neurons = [],
  axons = []
function neuron(center, key, back = false) {
  const g = group(scene, ...center)
  const tissue = mat(
    `
 uniform float outputLevel,phase;
 ///
 float net=.48*noise3(O*24.+phase)+.52*noise3(O*11.+phase);
 float fine=fb(q*197.+net);
 float signal=peak(.5+.5*cos(tm*4.31+phase-4.*q.x),6.);
 float lines=G((net-.58)*51.);
 vec3 base=mix(vec3(.024,.007,.041),vec3(.19,.027,.064),net);
 vec3 glow=mix(vec3(.025,.37,.76),vec3(2.4,.31,.021),outputLevel);
 c=base*(.5+diff*lamp)*(fine+.35)+glow*(.018+.21*lines+.57*rim+.26*signal)*(.5+fine);
 vec3 gleam=reflect(-V,normalize(n+.129*(vec3(net,fine,noise3(O*68.))-.5)));
 c+=peak(spec,39.)*lamp*1.51*net+vec3(.17,.45,.69)*G((gleam.y-.31)*19.)*net;
 c+=glow*peak(sin(net*61.),16.)*.066+vec3(.64,.167,.028)*peak(fine,5.)*1.45;
 `,
    `uniform float phase;///
 float f=noise3(p*7.+phase);p*=.81+.34*f+.038*sin(6.*p.z+phase+tm*1.52);
 p.x+=.018*sin(8.*p.y+phase+tm*1.34);
 `,
    { outputLevel: 0, phase: r(0, 6) },
  )
  const orb = ball([0, 0, 0], back ? 0.25 : 0.46, tissue, g, back ? 14 : 64)
  const fibers = []
  let depth = back ? 2 : 3
  function fork(p, a, b, l, w, k) {
    let bend = V(r(-0.1, 0.1), r(-0.1, 0.1), r(-0.13, 0.13)),
      d = V(sin(a) * cos(b), cos(a) * cos(b), sin(b))
    let end = p.clone().addScaledVector(d, l).add(bend)
    let v = end.clone().sub(p)
    fibers.push([
      end.clone().lerp(p, 0.5).toArray(),
      [w, v.length() + 0.01, w],
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.normalize()),
      [a, r(), b, r()],
    ])
    if (k > 0) {
      fork(end, a + r(-0.43, 0.43), b + r(-0.46, 0.46), l * 0.76, w * 0.62, k - 1)
      if (k >= depth - 1 || r() < 0.58)
        fork(end, a + (r() > 0.5 ? 1.14 : -1.16), b + r(-0.46, 0.46), l * 0.68, w * 0.45, k - 1)
    }
  }
  for (let i = 0; i < (back ? 9 : 26); i++) {
    let a = i * 2.4,
      b = r(-1.31, 1.31)
    fork(V(0, 0, 0), a, b, r(0.37, 0.71), r(0.019, 0.061), depth)
  }
  batch(
    new T.CylinderGeometry(0.54, 1, 1, 7, 8),
    mat(
      `
 uniform float outputLevel;
 ///
 float pulse=peak(cos(tm*3.04+info.x*3.-q.y*.72),12.);
 c=vec3(.093,.015,.026)*(.41+diff)+mix(vec3(.038,.31,.51),vec3(.84,.16,.022),outputLevel)*((.083+.43*rim+.27*diff+1.42*pulse)*(.42+fb(q*vec2(29.,9.))));
 `,
      `p.x+=sin(PI*uv.y)*(.64*sin(tm*.46+info.x)+.68*sin(uv.y*5.));p.z+=sin(PI*uv.y)*(.92*sin(uv.y*4.+info.y*6.+.34*tm));p.xz*=.86+.32*cos(uv.y*14.+info.z);`,
      { outputLevel: 0.3 },
    ),
    fibers.length,
    (i) => fibers[i],
    g,
  ).material.uniforms.outputLevel = tissue.uniforms.outputLevel
  if (!back) neurons.push({ key, g, tissue })
  else {
    g.scale.setScalar(r(0.71, 2.5))
    tissue.uniforms.outputLevel.value = r(0.0, 0.42)
  }
}
for (let k in loc) neuron(loc[k], +k)
for (let j = 0; j < 64; j++) {
  let a = r(0, tau),
    d = r(6, 16)
  neuron([cos(a) * d, sin(a) * d, r(-11, -5)], j, true)
}
const pairs = new Set(stages.flatMap((st) => st.edges.map((e) => e[0] + ',' + e[1])))
for (const pair of pairs) {
  const [a, b] = pair.split(',').map(Number)
  const start = V(...loc[a]),
    end = V(...loc[b]),
    dir = end.clone().sub(start)
  let ar = times(8, (i) => {
    let f = i / 7
    return start
      .clone()
      .lerp(end, f)
      .addScaledVector(V(0.1 * sin(f * 9), 0.52 * sin(f * 5 + a), 0.63 * cos(f * 4 + b)), sin(PI * f))
      .toArray()
  })
  const m = mat(
    `uniform float strength,warm;///
 float wave=peak(cos((q.x-tm*.43)*TAU),32.);
 vec3 fire=mix(vec3(.026,.86,2.3),vec3(3.22,.46,.043),warm);
 c=fire*(.096+rim*.44+diff*.31+wave*3.)*strength*(.38+fb(q*vec2(110.,7.)));
 c+=vec3(2.4,1.4,.44)*peak(cos((q.x-tm*.43)*TAU),92.)*strength;`,
    `uniform float strength;///
 p+=normal*(.027*strength*(1.+.19*sin(uv.x*112.))-.033*(1.-S(.01,.47,strength)));`,
    { strength: 1, warm: 1 },
  )
  const tube = line(ar, 0.034, m, scene, 10, 94)
  const route = new T.CatmullRomCurve3(ar.map((p) => V(...p)))
  const nodes = batch(new T.SphereGeometry(1, 10, 6), mat(`c=vec3(4.1,1.24,.14)*(.45+rim);`), 5)
  axons.push({ a, b, tube, m, nodes, route })
}
film(7, 'A Third Signal', 'NEAT', (t) => {
  const i = timesAt.filter((v) => v <= t).length - 1,
    prev = stages[Math.max(0, i - 1)],
    now = stages[i],
    k = i ? s(0, 1.64, t - timesAt[i]) : 1
  const note = Math.floor(t / 1.46) % 4,
    last = (note + 3) % 4,
    blend = s(0.0, 0.38, t % 1.46)
  const value = (h, key, j) =>
    key === 0 ? h.y[j] : key === -1 ? Math.floor(j / 2) : key === -2 ? j % 2 : 0.57
  for (const { key, g, tissue } of neurons) {
    let active = (stage) => (stage.edges.flatMap((e) => [e[0], e[1]]).includes(key) ? 1 : 0)
    let f = mix(active(prev), active(now), k)
    g.visible = f > 0.01
    g.scale.setScalar(f * (key > 0 ? 0.68 : 1) * (0.95 + 0.043 * cos(tm2(t, key))))
    const response = (h) => mix(value(h, key, last), value(h, key, note), blend)
    let v = mix(response(prev), response(now), k)
    tissue.uniforms.outputLevel.value = v
  }
  for (let { a, b, tube, m, nodes, route } of axons) {
    const wt = (stage) => stage.edges.find((e) => e[0] === a && e[1] === b)?.[2] || 0
    const w = mix(wt(prev), wt(now), k)
    m.uniforms.strength.value = s(0.0, 0.94, Math.abs(w)) + 0.077 * Math.abs(w)
    m.uniforms.warm.value = s(-0.42, 0.42, w)
    tube.visible = nodes.visible = Math.abs(w) > 0.041
    nodes.update((j) => [
      route.getPointAt((t * 0.43 + 1 - j * 0.018) % 1).toArray(),
      m.uniforms.strength.value * 0.077 * (1 - 0.14 * j),
    ])
  }
  frame(t, [
    [
      0,
      [-3.18, 1.39, 0.1, -0.31, 0.14, 1.28, 37, 0.026, 1.08],
      [-2.63, 1.18, 0, 0.6, 0.19, 2.96, 37, 0.027, 1.18],
    ],
    [7.2, [0, 0, 0, -0.11, 0.14, 7.97, 39, 0.021, 1.28], [0, 0, 0, 0.35, -0.28, 6.83, 38, 0.017, 1.32]],
    [
      14.4,
      [0.56, -0.3, 0, 1.61, 0.46, 2.58, 36, 0.018, 1.01],
      [-0.91, 0.71, 0, 0.39, 0.06, 2.52, 33, 0.027, 1.09],
    ],
    [
      22,
      [0, 0.61, 0, 0.81, 0.69, 6.34, 39, 0.022, 1.14],
      [0, 0.34, 0, -0.48, 0.12, 8.36, 39, 0.023, 1.31],
    ],
    [
      30,
      [-0.82, -1.61, -0.14, 0.43, -0.17, 3.41, 36, 0.024, 1.08],
      [0.32, -0.84, 0.04, -0.41, 0.03, 3.07, 37, 0.031, 1.31],
    ],
    [
      37,
      [2.64, 0.03, -0.05, 1.46, -0.51, 1.74, 39, 0.028, 1.02],
      [2.92, 0.07, 0, 0.16, 0.41, 2.12, 32, 0.023, 1.26],
    ],
    [
      44,
      [0, 0, 0, -0.34, 0.28, 7.88, 43, 0.018, 1.26],
      [0, 0.17, 0, 0.277, 0.26, 7.05, 41, 0.016, 1.33],
    ],
    [
      53,
      [0, 1.31, 0.46, 0.65, 0.41, 2.02, 37, 0.028, 1.18],
      [0, 0, 0, -0.01, 0.014, 10.41, 37, 0.018, 1.33],
    ],
  ])
})
function tm2(t, k) {
  return t * 4.31 + k
}
