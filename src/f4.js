import {
  T,
  V,
  U,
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
} from './core.js'
import { history } from '../data/4.json'
const r = random(14)
env(4, [0.051, 0.118, 0.247], [0.34, 0.17, 0.121], [-0.34, 0.22, -1], [3.49, 2.12, 1.21], 0.027)
const tree = group()
const wood = mat(
  `float h=fb(q*vec2(32.,5.));vec3 wood=mix(vec3(.042,.014,.008),vec3(.20,.09,.04),h*h);
 float striation=fb(q*vec2(87.,21.)+h*1.94);
 c=wood*(.54+lamp*diff)*(.34+1.36*striation)+.18*rim*lamp*h;
 c+=vec3(.13,.142,.063)*S(.59,.75,striation+no(P.xy*44.)*.067); `,
  `
 float g=S(info.x,info.x+2.22,tm);p.y=(p.y+.5)*g-.5;p.xz*=max(.001,g);p.x+=.41*sin(uv.y*PI)*g*(info.y-.55)+.102*sin(uv.y*8.)*g;
 p.z+=.21*sin(uv.y*PI*2.)*g*cos(info.y*14.);
 p.xz*=1.-.94*S(.74,1.,uv.y)*(1.-S(.67,1.,g));p.xz*=.69+.29*g+.1*sin(uv.x*19.+uv.y*3.)+.038*sin(uv.x*55.);
 `,
)
const stems = [],
  buds = []
function plant(i, off, ang, scale) {
  const tree = history[i].lines,
    prev = new Map()
  let az = ang
  for (const [x, y, X, Y, d] of tree) {
    let key = x + ',' + y
    const [start, old] = prev.get(key) || [V(...off), az]
    let a = old + (d > 0 ? r(-0.73, 0.73) : 0),
      v = V((X - x) * cos(a), Y - y, (X - x) * sin(a)).multiplyScalar(scale)
    let end = start.clone().add(v)
    prev.set(X + ',' + Y, [end, a])
    let m = start.clone().lerp(end, 0.5),
      len = v.length(),
      q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v.clone().normalize()),
      rad = 0.116 * scale * 0.698 ** d
    let born = off[0] === 0 ? d * 2.21 - 0.97 : -6.0
    stems.push([m.toArray(), [rad, len * 1.079, rad], q, [born, r(), 0, 0]])
    if (d >= 4) {
      for (let j = 0; j < (i === 38 ? 5 : 2); j++) {
        let v0 = end
          .clone()
          .add(V(r(-0.102, 0.102), r(-0.066, 0.129), r(-0.082, 0.082)).multiplyScalar(scale))
        let b = off[0] === 0 ? 21 + (v0.y - 1) * 3.6 + r(0, 8) : 15 + r(0, 28)
        let twig = v0.clone().sub(end)
        stems.push([
          end.clone().lerp(v0, 0.5).toArray(),
          [scale * 0.006, twig.length() * 1.15, scale * 0.006],
          new T.Quaternion().setFromUnitVectors(V(0, 1, 0), twig.normalize()),
          [born + 2, 0, 0, 0],
        ])
        buds.push([
          v0.toArray(),
          scale * r(0.052, 0.104),
          [r(0.29, 1.65), r(-2.3, 2.3), r(0, tau), 'YXZ'],
          b,
        ])
      }
    }
  }
}
plant(38, [0, 0, 0], 0, 1)
plant(38, [0, 0, 0], 1.34, 0.91)
plant(38, [0, 0, 0], 2.5, 0.93)
for (let j = 0; j < 14; j++)
  plant(Math.floor(j * 2.64), [(j - 7) * 2.65 + 0.25, -0.6, -r(6.3, 13.9)], r(0, 3), r(0.78, 1.37))
batch(new T.CylinderGeometry(0.69, 1, 1, 9, 6), wood, stems.length, (i) => stems[i], tree)
const petal = geo(9, 10, (u, v) => [
  (u - 0.5) * 1.18 * sin(PI * v) ** 0.52 * (0.74 + 0.49 * v),
  0.12 * v + 0.34 * (u - 0.5) ** 2 + 0.18 * sin(v * PI) + 0.032 * sin(u * 23) * v * v,
  v * 0.82 + 0.065 - 0.06 * v ** 6 * cos((u - 0.5) * PI * 3),
])
const rose = mat(
  `
 float f=fb(q*vec2(64.,12.));float rib=sin(q.x*114.+q.y*6.+no(q*14.)*1.7);
 float line=G((fract(q.x*8.+f*.12)-.5)*24.);
 
 float h=S(.06,.88,q.y+.054*rib+.16*info.w);
 vec3 rose=mix(vec3(.53,.027,.064),vec3(1.,.75,.69),h);
 c=rose*(.22+lamp*(.16+.44*diff+.46*peak(-dot(sun,V),3.)))*(.61+.59*data.y);
 c*=.86+.25*f+.18*line;
 c+=.17*rim*lamp+.24*vec3(1.,.26,.15)*peak(-dot(sun,V),2.1)*q.y;
 
 `,
  `float f=S(info.x,info.x+5.2,tm);
 float roll=-1.38*(1.-f)+.081*sin(tm*1.6+info.y)+.176*(info.w-.51);
 p.yz=rot(roll)*p.yz;n.yz=rot(roll)*n.yz;
 p*=S(info.x-3.6,info.x,tm)*.11+.89*f;data.y=f;`,
)
batch(
  petal,
  rose,
  buds.length * 5,
  (i) => {
    let [p, k, rot, b] = buds[Math.floor(i / 5)]
    let q = new T.Quaternion()
      .setFromEuler(new T.Euler(...rot))
      .multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), (i * 2 * PI) / 5))
    return [p, k, q, [b, i, 0, r()]]
  },
  tree,
)
batch(
  new T.SphereGeometry(1, 8, 6),
  mat(
    `c=mix(vec3(.269,.035,.075),vec3(1.,.31,.021),data.x)*(.25+lamp*diff);`,
    `data.x=S(info.x,info.x+3.,tm);p*=S(info.x-5.,info.x-1.,tm);`,
  ),
  buds.length,
  (i) => {
    let [p, k, rot, b] = buds[i]
    return [p, k * 0.158, rot, [b, 0, 0, 0]]
  },
  tree,
)
const filaments = []
for (const [p, k, rot, b] of buds.slice(0, 1800)) {
  let basis = new T.Quaternion().setFromEuler(new T.Euler(...rot))
  for (let j = 0; j < 11; j++) {
    let a = j * 2.4,
      ray = V(0.13 * sin(a), 0.26 + r(0, 0.135), 0.13 * cos(a))
        .multiplyScalar(k)
        .applyQuaternion(basis)
    filaments.push([
      V(...p)
        .addScaledVector(ray, 0.65)
        .toArray(),
      [k * 0.015, ray.length() * 0.62, k * 0.015],
      new T.Quaternion().setFromUnitVectors(V(0, 1, 0), ray.normalize()),
      [b, 0, 0, 0],
    ])
  }
}
batch(
  new T.CylinderGeometry(1.45, 0.62, 1, 4),
  mat(
    `c=mix(vec3(.69,.24,.054),vec3(1.,.68,.09),q.y)*(.34+lamp*diff);`,
    `p*=S(info.x+.65,info.x+4.,tm);`,
  ),
  filaments.length,
  (i) => filaments[i],
)
const seedR = random(214)
const sprigs = stems.filter((q) => q[0][2] > -5 && q[1][1] < 0.16)
batch(
  geo(5, 8, (u, v) => [
    (u - 0.5) * 0.68 * sin(v * PI) ** 0.83,
    0.17 * (u - 0.5) ** 2 + 0.19 * v * v,
    v,
  ]),
  mat(
    `
 float mid=G((q.x-.5)*64.);
 float x=abs(q.x-.5);
 float rib=G((fract((q.y-.41*x)*9.)-.5)*25.);
 c=mix(vec3(.009,.024,.011),vec3(.19,.35,.032),info.z*(.69+.24*fb(39.*q)+.16*rib+.24*mid))*(.33+lamp*(.71*diff+.41*peak(-dot(sun,V),3.)));
 `,
    `float u=S(info.x,info.x+7.,tm);p*=u;p.y+=uv.y*.092*sin(tm+info.y);`,
  ),
  sprigs.length,
  (i) => [
    sprigs[i][0],
    seedR(0.059, 0.173),
    [seedR(-1, 0.78), seedR(0, tau), seedR(-0.87, 0.87)],
    [seedR(18, 29), i, seedR(0.19, 0.79), 0],
  ],
  tree,
)
const earth = geo(210, 210, (u, v) => [
  (u - 0.5) * 59,
  -0.16 + 0.09 * sin(v * 47) * cos(u * 71) + r(-0.044, 0.035),
  (v - 0.5) * 59,
])
mesh(
  earth,
  mat(
    `float a=fb(P.xz*.91);c=mix(vec3(.009,.024,.022),vec3(.111,.098,.038),a*a)*(.25+diff*lamp)*S(.0,4.,length(P.xz));`,
  ),
)
batch(
  geo(2, 4, (u, v) => [(u - 0.5) * 0.067 * (1 - v), v, v * v * 0.43]),
  mat(
    `c=mix(vec3(.023,.033,.01),vec3(.43,.35,.061),q.y*info.x)*(.4+.81*diff*lamp);`,
    `p.x+=.19*uv.y*uv.y*sin(2.*B[3].x+tm*1.7);`,
  ),
  10500,
  () => [[r(-9, 9), -0.23, r(-11, 7)], r(0.28, 0.72), [0, r(0, tau), r(-0.46, 0.46)], [r(), 0, 0, 0]],
)
batch(
  petal.clone(),
  mat(
    `c=vec3(.72,.31,.34)*(.52+.72*lamp*diff);`,
    `float f=S(35.,48.,tm);p.xy=rot(tm*info.x)*p.xy;p*=f;
 B[3].y=mod(B[3].y-tm*.48,6.);B[3].x+=sin(tm+info.y)*.47+1.5*f;
 `,
  ),
  910,
  (i) => [
    [r(-7, 7), r(0, 6), r(-6, 4)],
    r(0.024, 0.071),
    [r(0, 6), r(0, 6), r(0, 6)],
    [r(0.8, 3.2), i, 0, 0],
  ],
)
dust(1650, 7, 0.17, [3.51, 1.76, 0.53], 0.43)
// A shared wind displacement for wood, leaves, stamens and flowers.
scene.traverse((o) => {
  if (!o.isInstancedMesh || o === undefined || o.material.userData.bent) return
  if (o.parent !== tree && o.count !== filaments.length) return
  o.material.userData.bent = true
  o.material.vertexShader = o.material.vertexShader.replace(
    'P=(B*vec4(p,1.)).xyz;',
    `P=(B*vec4(p,1.)).xyz;
 float hgt=max(.0,P.y);
 P.x+=.0039*hgt*hgt*(sin(.96*tm+.31*hgt+.41*P.z)+.36*sin(tm*1.73+P.x));
 P.z+=.006*hgt*sin(tm*1.42+P.x*.72);
 `,
  )
})
const focus = buds
  .filter(
    (v) =>
      v[0][2] > 0.3 &&
      v[0][2] < 1.6 &&
      v[3] > 26 &&
      v[3] < 28 &&
      v[2][0] > 1 &&
      Math.abs(v[2][1]) < 0.6,
  )
  .sort((a, b) => b[0][2] - a[0][2])[0]
film(4, 'Orchard of Rules', 'Genetic Programming', (t) => {
  const [x, y, z] = focus[0]
  if (t >= 25 && t < 33.8) {
    let a = s(25, 33.8, t)
    orbit([x, y, z], -0.41 + 0.61 * a, 0.22 + 0.19 * a, 0.61 - 0.182 * a, 35, 0.018, 1.05)
    return
  }
  frame(t, [
    [
      0,
      [0.015, 0.19, 0, -0.52, 0.17, 0.93, 32, 0.027, 1.26],
      [0, 0.76, 0, 0.65, 0.18, 2.52, 34, 0.026, 1.26],
    ],
    [
      6.63,
      [0, 1.07, 0, 0.68, -0.15, 3.73, 39, 0.024, 1.12],
      [0, 1.55, 0, -0.26, 0.24, 5.68, 38, 0.019, 1.14],
    ],
    [
      13.6,
      [0, 1.74, 0, 0.36, 0.91, 6.25, 38, 0.021, 1.14],
      [0, 1.89, 0, 1.63, 1.21, 6.31, 37, 0.016, 1.04],
    ],
    [
      19.6,
      [0, 1.8, 0, -0.57, -0.24, 5.56, 37, 0.018, 1.05],
      [0, 1.79, 0, -0.2, -0.13, 6.96, 38, 0.014, 1.05],
    ],
    [25, [0, 2, 0, 0, 0.17, 7, 37, 0.02, 1], [0, 2, 0, 0, 0.17, 7, 37, 0.02, 1]],
    [
      33.8,
      [0, 2.08, 0, -0.88, -0.14, 5.89, 37, 0.012, 0.94],
      [0, 1.91, 0, 0.47, -0.19, 7.82, 37, 0.016, 0.95],
    ],
    [42.2, [x, y, z, 0.47, 0.28, 0.62, 34, 0.029, 0.93], [x, y, z, 0.07, 0.23, 2.3, 34, 0.024, 1]],
    [
      49,
      [0, 1.84, 0, 0.22, 0.18, 6.44, 41, 0.016, 0.99],
      [0, 1.53, 0, -0.42, 0.05, 11.34, 35, 0.013, 0.98],
    ],
  ])
})
