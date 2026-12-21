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
  lerp,
} from './core.js'
import { history } from '../data/8.json'
env(8, [0.00032, 0.0015, 0.014], [0.005, 0.051, 0.144], [0.52, 0.89, -0.56], [0.33, 1.37, 3.29], 0.032)
U.film.value.set(0.22, 1.15, 0)
const r = random(427),
  items = [],
  nb = 25
dust(4300, 11, 0.125, [0.46, 1.11, 2.35], 0.74)
dust(660, 6, 0.28, [0.32, 1.74, 2.95], 0.72, 1)
const blend = { transparent: true, depthWrite: false, blending: T.AdditiveBlending }
const flex = `
 float t=tm*(1.42+.232*sin(info.x*3.49))+info.x+.114*sin(tm*.7+info.x);
 float stage=t-.53*(.98-p.y);
 float pulse=.5+.5*sin(stage+.27*cos(stage));
 float k=.894+.178*pulse;
 float curtain=max(.0,-.335-p.y);
 float band=S(.2,1.,length(p.xz));
 p.xz*=k*(1.+.017*sin(6.1*p.y+.84*t+3.*p.x)*band);
 float w=1.145-.218*pulse;
 p.y*=mix(w,1.,S(.0,1.3,curtain));
 p.x+=.041*sin(t*.67+p.y*3.)*max(.0,-p.y);
 n=normalize(n/vec3(k,w,k));
 data.x=pulse;data.y=t;
`
const head = geo(128, 47, (u, v) => {
  let a = tau * u,
    b = v * 1.91,
    h = sin(b) * (1 + 0.021 * cos(16 * a) * v * v)
  return [h * sin(a), 0.97 * cos(b) + 0.058 * v ** 6 * sin(a * 32), h * cos(a)]
})
let pigment = `
 vec3 tone=mix(vec3(.11,.57,1.42),vec3(2.23,.28,.113),info.y);
 vec3 hot=mix(vec3(.27,1.81,2.42),vec3(2.47,.45,.31),info.y);
 `
const hood = mat(
  pigment +
    `
 float a=q.x*TAU;float f=fb(q*vec2(52.,27.)+info.x);
 float meridian=q.x*16.+.24*sin(q.y*9.+a*4.);
 float veins=peak(cos(TAU*meridian),34.)*.41;
 float branch=meridian*3.+.36*sin(q.y*21.+a*16.)+.16*sin(17.*a+q.y*16.);
 veins+=peak(cos(TAU*branch),28.)*.31*S(.35,.95,q.y);
 float veil=.68+sin(201.*a+f*4.)*.24;
 float bd=S(.89,.99,q.y);
 float glint=G((q.y-.922)*180.)+G((q.y-.987)*160.);
 float lacery=peak(.5+.5*cos(67.*a+2.1*sin(40.*q.y)),8.);
 float strobe=peak(cos(q.y*6.28-data.y),6.);
 c=tone*((.15+.87*rim+.16*diff+veins*(.71+.48*strobe))*(.5+.59*f)+.19*f)+hot*(.45*bd*(lacery+.24)+.39*glint)*veil;
 c+=lamp*(.51*peak(spec,42.)+.16*peak(spec,8.));
 vec2 st=P.xz*.53+.32*P.y+tm*.056;
 st+=.29*cos(st.yx*1.9+.25*tm);
 float caustic=G((fb(st*5.71)-.51)*36.);
 float cells=peak(no(q*vec2(347.,163.)+.3*f),16.);
 c*=.89+.39*caustic+.22*data.x;
 c+=hot*(cells*(.26+.44*rim)+.049*G((f-.51)*63.));
 c+=vec3(.16,.73,.97)*G((r.y-.79)*12.)*rim*.47;
 alpha=.287+.16*rim;
 `,
  flex,
  {},
  blend,
)
items.push(batch(head, hood, nb))
for (let j = 0; j < 4; j++) {
  let a = j * PI * 0.5 + 0.67
  let organ = geo(38, 13, (u, v) => {
    let rad = 0.225 + 0.039 * cos(tau * v),
      x = 0.317 + rad * sin(5.54 * u + 0.4 - PI),
      z = 0.65 * rad * cos(5.54 * u + 0.4 - PI)
    return [cos(a) * x - sin(a) * z, 0.38 + 0.056 * sin(v * tau) - x * 0.31, cos(a) * z + sin(a) * x]
  })
  items.push(
    batch(
      organ,
      mat(
        pigment +
          `c=mix(hot,vec3(2.48,.47,.121),.43)*(.32+rim+.43*data.x)*(.62+.58*no(q*vec2(55.,16.)));alpha=.44;`,
        flex,
        {},
        blend,
      ),
      nb,
    ),
  )
}
const strands = mat(
  pigment +
    `
 float lace=.46+.56*no(q*vec2(48.,80.));
 c=hot*lace*(.42+.5*rim+.4*peak(sin(q.y*24.+tm),8.));alpha=(1.-S(.32,1.,q.y))*.31;
 `,
  flex +
    `
 float f=uv.y,phase=uv.x*2.399963;
 p.xz*=1.+.16*sin(t-f*3.1)*f;
 p.xz+=f*vec2(sin(3.*f-t*.69+phase)*.42,cos(f*5.+t*.54+phase)*.21);
 p.x+=f*f*.38*sin(info.z+t*.83-f*4.);
 `,
  {},
  blend,
)
const legs = geo(3, 58 * 46, (u, v, i, j) => {
  let k = Math.min(57, Math.floor(j / 46)),
    a = k * 2.399963,
    f = (j - k * 46) / 45
  let len = 1.39 + 2.14 * (0.5 + 0.5 * sin(31.684 * k)),
    rad = (sin(1.91) - 0.52 * f) * (1 + 0.021 * cos(16 * a) + 0.061 * f * sin(9 * f + k))
  let b = u * tau,
    sz = 0.009 * (1 - f * 0.57)
  return [
    cos(a) * rad + cos(b) * sz,
    0.97 * cos(1.91) - len * f - 0.058 * sin(a * 32),
    sin(a) * rad + sin(b) * sz,
  ]
})
function cut(g, n, m, bands) {
  let idx = []
  for (let j = 0; j < bands; j++)
    for (let v = 0; v < m - 1; v++)
      for (let i = 0; i < n; i++) {
        let h = (j * m + v) * (n + 1) + i
        idx.push(h, h + 1, h + n + 1, h + 1, h + n + 2, h + n + 1)
      }
  g.setIndex(idx)
  let uv = g.attributes.uv
  for (let j = 0; j < uv.count; j++)
    uv.setXY(j, Math.floor(j / ((n + 1) * m)), (Math.floor(j / (n + 1)) % m) / (m - 1))
  g.computeVertexNormals()
}
cut(legs, 3, 46, 58)
items.push(batch(legs, strands, nb))
for (let k = 0; k < 4; k++) {
  let g = geo(7, 93, (u, v) => {
    let a = k * 1.571 + 2.83 * v + u * 0.46 * sin(v * 81),
      rad = 0.174 + (u - 0.5) * (0.25 + 0.087 * cos(64 * v)) + 0.055 * sin(v * 12)
    return [sin(a) * rad, 0.18 - v * (2.27 + 0.28 * sin(k * 4.12)), cos(a) * rad]
  })
  items.push(
    batch(
      g,
      mat(
        pigment +
          `float wave=peak(cos(q.x*27.+q.y*33.),6.);c=hot*(.15+.23*wave+.37*rim+.27*peak(sin(q.y*106.),5.));alpha=.41*(1.-S(.48,1.,q.y));`,
        flex + `p.x+=uv.y*sin(tm*.96+info.x+uv.y*8.)*.22;p.z+=uv.y*cos(tm*.86+uv.y*6.)*.11;`,
        {},
        blend,
      ),
      nb,
    ),
  )
}
film(8, 'Many Ways to Swim', 'MOEA/D', (t) => {
  const curve = smoothHistory(history, s(3, 56, t))
  let data = times(nb, (i) => {
    let v = curve((p) => p.x[i])
    const [a, b, c] = v,
      j = i - 12,
      y = 0.56 * sin(0.47 * t + i) + 0.058 * t - 1.5
    const phase = t * (1.42 + 0.232 * sin(i * 1.8 * 3.49)) + i * 1.8 + 0.114 * sin(t * 0.7 + i * 1.8)
    const lift = 0.118 * cos(phase - 0.75) + 0.021 * sin(phase * 2 - 0.54)
    const p =
      i === 12
        ? [0.11 * sin(t * 0.39), lift, 0.036 * cos(0.49 * t)]
        : [
            (j % 6) * 3.86 + sin(i) * 1.56 + 1.9 * sin(t * 0.21 + i),
            y + lift + sin(i * 21) * 4.85 + s(35, 60, t) * (3 - a * 5.6),
            -4.51 - ((i * 7) % 4) * 3.31 + 0.72 * cos(0.2 * t + i),
          ]
    return [
      p,
      [0.86 + 0.67 * c, 0.93 + 0.67 * b, 0.86 + 0.67 * c],
      [
        0.117 * sin(0.43 * t + i),
        0.157 * t + 0.58 * i + 0.061 * cos(0.57 * t),
        0.19 * sin(i + t * 0.39),
      ],
      [i * 1.8, a, b, c],
    ]
  })
  items.forEach((o) => o.update((i) => data[i]))
  frame(t, [
    [
      0,
      [0.31, 0.39, 0.22, 0.71, 0.17, 1.91, 34, 0.009, 0.99],
      [0, 0.14, 0.04, -0.34, 0.19, 3.22, 33, 0.011, 1.12],
    ],
    [
      7,
      [0, -0.44, 0, -0.67, -0.47, 4.68, 41, 0.014, 1.02],
      [0, -0.84, 0, 0.66, -0.69, 6.94, 37, 0.012, 1.04],
    ],
    [
      15,
      [0, 0.5, -3, 0.4, 0.23, 10.2, 37, 0.012, 1.13],
      [-0.71, 1.2, -6, -0.35, 0.014, 15.7, 38, 0.008, 1.19],
    ],
    [
      23.5,
      [0, -1.94, 0, 1.42, 0.13, 2.96, 33, 0.009, 1.12],
      [0, -0.53, 0, 2.73, -0.16, 3.46, 36, 0.009, 1.08],
    ],
    [
      31,
      [0, 0.09, 0, 2.62, 0.74, 4.84, 37, 0.009, 1.22],
      [0, 0.41, 0, 1.29, 1.39, 3.68, 38, 0.008, 1.09],
    ],
    [
      38,
      [0.21, -0.56, 0, 0.13, -0.84, 3.14, 39, 0.011, 1.08],
      [-0.39, -0.3, 0, -0.71, -0.01, 4.41, 41, 0.012, 1.21],
    ],
    [
      45,
      [0, -0.31, -1, -0.74, 0.04, 7.27, 39, 0.012, 1.09],
      [0, 0.0, -1, 0.19, -0.23, 8.63, 36, 0.014, 1.16],
    ],
    [
      52,
      [0, 0, -2.8, 0.19, -0.23, 12.2, 38, 0.012, 1.17],
      [0.15, 1.68, -4, 0.59, -0.48, 18, 38, 0.006, 1.12],
    ],
  ])
  U.lens.value.y = 0.00108
  U.lens.value.z *= 0.79
})
