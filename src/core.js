import brassCode from './brass.glsl'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import hashes from './lib/hash.glsl'
import tone from './lib/tonemap.glsl'
import lightCode from './light.glsl'
import airCode from './atmosphere.glsl'
import sky from './sky.glsl'
import post from './post.glsl'
export { T }
export const { sin, cos, sqrt, pow, PI, abs, floor, min, max, exp, atan2 } = Math,
  tau = PI * 2
export const V = (...p) => new T.Vector3(...p),
  C = (hex) => new T.Color(hex),
  mix = (x, y, t) => x + (y - x) * t,
  sat = (x) => min(1, max(0, x)),
  s = (a, b, t) => {
    let f = sat((t - a) / (b - a))
    return f * f * (3 - 2 * f)
  }
export const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t)),
  span = (a, i, t) => lerp(a[i], a[min(i + 1, a.length - 1)], t)
export function random(seed = 5) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return mix(a, b, seed / 4294967296)
  }
}
export function times(n, f) {
  return Array.from({ length: n }, (_, i) => f(i, i / n))
}
export function shot(t, times) {
  const i = times.filter((v) => v <= t).length - 1
  const u = sat((t - times[i]) / ((times[i + 1] || 60) - times[i]))
  return [i, 0.17 * u + 0.83 * (u * u * u * (10 + u * (-15 + 6 * u))), u]
}
export function track(t, cues) {
  let [i, u] = shot(
    t,
    cues.map((q) => q[0]),
  )
  let [, a, b] = cues[i]
  return lerp(a, b, u)
}
export function group(parent = scene, ...p) {
  let g = new T.Group()
  parent.add(g)
  if (p.length) g.position.set(...p)
  return g
}
export function geo(n, m, fn) {
  let pos = [],
    indices = [],
    uv = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      let u = i / n,
        v = j / m
      pos.push(...fn(u, v, i, j))
      uv.push(u, v)
      if (i < n && j < m) {
        let a = j * (n + 1) + i
        indices.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
      }
    }
  let g = new T.BufferGeometry()
  g.setIndex(indices)
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}
const canvas = document.querySelector('#scene'),
  render = location.search.includes('render')
export const oneTake = location.search.includes('longtake')
const samples = render ? Number(new URLSearchParams(location.search).get('ss') || 1) : 1
const W = render
    ? innerWidth
    : Math.round(
        Math.min(1920, innerWidth * devicePixelRatio, (innerHeight * devicePixelRatio * 16) / 9),
      ),
  H = render ? innerHeight : Math.round((W * 9) / 16)
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(37, W / H, 0.02, 800),
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: render,
    powerPreference: 'high-performance',
  })
renderer.setSize(W, H, false)
const z = new T.WebGLRenderTarget(W, H, {
  type: T.HalfFloatType,
  generateMipmaps: true,
  minFilter: T.LinearMipMapLinearFilter,
  samples: render && samples === 1 ? 2 : 0,
})
z.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType)
const depthN = render ? 2048 : 1536
let lampCam = new T.OrthographicCamera(-8, 8, 8, -8, 0.02, 110)
const lightRT = new T.WebGLRenderTarget(depthN, depthN, {
  magFilter: T.NearestFilter,
  minFilter: T.NearestFilter,
})
lightRT.depthTexture = new T.DepthTexture(depthN, depthN, T.UnsignedIntType)
const pixel = V(W, H, 0)
let rn = random(271)
let tex = new T.DataTexture(
  Uint8Array.from({ length: 512 * 512 * 4 }, () => rn() * 256),
  512,
  512,
)
tex.wrapS = tex.wrapT = T.RepeatWrapping
tex.magFilter = T.LinearFilter
tex.minFilter = T.LinearMipMapLinearFilter
tex.generateMipmaps = true
tex.needsUpdate = true
export const U = {
  blocker: { value: lightRT.depthTexture },
  lightSpace: { value: new T.Matrix4() },
  spread: { value: 1 },
  tm: { value: 0 },
  R: { value: pixel },
  rnd: { value: tex },
  sun: { value: V(-0.4, 0.6, -1).normalize() },
  lamp: { value: V(2.4, 1.75, 1) },
  haze: { value: V(0.15, 0.2, 0.25) },
  fog: { value: 0.06 },
  zen: { value: V(0.01, 0.04, 0.08) },
  mode: { value: 0 },
  aspect: { value: W / H },
  world: { value: new T.Matrix4() },
  lens: { value: V(5, 0.02, 1) },
  film: { value: V(0.15, 1, 0) },
  params: { value: new T.Vector4() },
}
export function env(mode, zen, haze, sun, lamp, fog) {
  Object.assign(U.mode, { value: mode })
  U.zen.value.set(...zen)
  U.haze.value.set(...haze)
  U.sun.value.set(...sun).normalize()
  U.lamp.value.set(...lamp)
  U.fog.value = fog
}
export function look(eye, target, fov = 38, ap = 0.02, exposure = 1, focus = 0, roll = 0) {
  camera.position.set(...eye)
  let a = V(...target)
  camera.lookAt(a)
  camera.rotateZ(roll)
  camera.fov = fov
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  U.world.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
  U.lens.value.set(focus || camera.position.distanceTo(a), ap, exposure)
}
export function orbit(c, y, a, d, ...rest) {
  look([c[0] + d * sin(y) * cos(a), c[1] + d * sin(a), c[2] + d * cos(y) * cos(a)], c, ...rest)
}
export function frame(t, cues) {
  let [x, y, z, a, b, d, f, ap, ex, roll = 0] = track(t, cues)
  orbit([x, y, z], a, b, d, f, ap, ex, 0, roll)
}
const base = `uniform float tm,fog,aspect;uniform vec3 R,zen,haze,lamp,sun,lens,film;uniform vec4 params;uniform int mode;uniform sampler2D rnd;
const float PI=3.141592654, TAU=6.283185307;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float G(float x){return exp(-x*x);}
float peak(float x,float k){return pow(clamp(x,0.,1.),k);}
float S(float a,float b,float x){return smoothstep(a,b,x);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float no(vec2 p){return texture(rnd,(p+.5)/512.).r;}
float noise3(vec3 p){float l=floor(p.z);vec2 q=p.xy+vec2(131.,17.)*l;return mix(no(q),no(q+vec2(131.,17.)),smoothstep(0.,1.,fract(p.z)));}
float fb(vec2 p){return no(p)*.49+no(p*2.07)*.26+no(p*4.13)*.14+no(p*8.42)*.07+no(p*17.81)*.04;}
vec3 mist(vec3 c,float z){float a=1.-exp(-max(z-1.,0.)*fog);return mix(c,haze,a);}
`
export function mat(frag, vert = '', vars = {}, options = {}) {
  const uniforms = { ...U }
  for (let k in vars) uniforms[k] = { value: vars[k] }
  const [dh, df] = frag.includes('///') ? frag.split('///') : ['', frag]
  const [vh, vf] = vert.includes('///') ? vert.split('///') : ['', vert]
  const shared =
    base +
    `varying vec3 P,N,O;varying vec2 q;varying vec4 info;varying vec4 data;varying vec4 col;
 #ifdef USE_INSTANCING
 attribute vec4 attributes4;
 #endif
 `
  return new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader:
      shared +
      vh +
      `
 void main(){vec3 p=position,n=normal;O=p;q=uv;info=vec4(0.);data=vec4(0.);col=vec4(1.);
 mat4 B=modelMatrix;
 #ifdef USE_INSTANCING
 B=modelMatrix*instanceMatrix;info=attributes4;
 #endif
 ` +
      vf +
      `
 P=(B*vec4(p,1.)).xyz;
 mat3 normalM=mat3(B);N=normalize(normalM*(n/vec3(max(dot(normalM[0],normalM[0]),1.e-15),max(dot(normalM[1],normalM[1]),1.e-15),max(dot(normalM[2],normalM[2]),1.e-15))));
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader:
      shared.replace('attribute vec4 attributes4;', '') +
      hashes +
      lightCode +
      dh +
      `
 void main(){
 vec3 V=normalize(cameraPosition-P);float z=1./gl_FragCoord.w;
 vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;
 float diff=sat(dot(n,sun)),rim=peak(1.-abs(dot(n,V)),3.);
 vec3 r=reflect(-V,n),halfV=normalize(V+sun+1.e-6);float spec=sat(dot(n,halfV));
 float alpha=1.;vec3 c=vec3(1.);
 ` +
      df +
      `
 gl_FragColor=vec4(max(${options.transparent ? 'mist(c,z)' : 'chroma(c,P,n,V,z)'},vec3(0.)),alpha);}`,
    ...options,
  })
}
export function mesh(g, m, par = scene, p = [0, 0, 0], size = [1, 1, 1]) {
  let o = new T.Mesh(g, m)
  par.add(o)
  o.position.set(...p)
  o.scale.set(...size)
  o.frustumCulled = false
  return o
}
export const ball = (p, r, m, o = scene, n = 32) =>
  mesh(new T.SphereGeometry(1, n, n / 2), m, o, p, Array.isArray(r) ? r : [r, r, r])
export const box = (p, r, m, o) => mesh(new RoundedBoxGeometry(...r, 2, Math.min(...r) * 0.12), m, o, p)
export function line(path, r, m, par = scene, res = 6, n = 32) {
  return mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(path.map((q) => V(...q))), n, r, res, false),
    m,
    par,
  )
}
export function batch(g, m, n, fn, parent = scene) {
  const o = new T.InstancedMesh(g, m, n),
    d = new T.Object3D(),
    a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)
  g.setAttribute('attributes4', a)
  o.frustumCulled = false
  parent.add(o)
  o.update = (cb) => {
    for (let i = 0; i < n; i++) {
      const [p, h = 1, rot = [0, 0, 0], x = [0, 0, 0, 0]] = cb(i)
      d.position.set(...p)
      if (Array.isArray(h)) d.scale.set(...h)
      else d.scale.setScalar(h)
      if (rot.isQuaternion) d.quaternion.copy(rot)
      else d.rotation.set(...rot)
      d.updateMatrix()
      o.setMatrixAt(i, d.matrix)
      a.setXYZW(i, ...x)
    }
    o.instanceMatrix.needsUpdate = true
    a.needsUpdate = true
  }
  if (fn) o.update(fn)
  return o
}
export function alloy(hex, rough = 0.28, k = 1) {
  return mat(brassCode, '', { tint: C(hex), rough, bright: k })
}
export function dust(
  count = 1600,
  size = 12,
  rate = 0.15,
  color = [2, 1, 0.4],
  radius = 1,
  style = 0,
  parent = scene,
) {
  const r = random(63)
  const m = mat(
    `uniform vec3 tint;///
 float d=length(q*2.-1.);float a=exp(-d*d*4.)*.43+1.6*exp(-d*d*24.);c=tint*(.28+info.x);alpha=a*data.w;
 `,
    `uniform float size,rate,radius,style;///
 vec3 A=B[3].xyz;vec3 origin=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
 float tt=tm*rate;A.y=origin.y+mod(A.y-origin.y+tt*(.35+.55*info.x)+size,size*2.)-size;
 A.x+=.32*sin(tt*1.57+info.z)+.16*cos(tt*.74+info.y);A.z+=.17*sin(tt*1.23+info.z);
 float rad=.008*radius*(.53+info.x*2.);
 data.w=(.44+.38*sin(tm*.71+info.y))*(1.-S(.87,1.,abs(A.y-origin.y)/size));
 if(style>.5){rad*=1.8;data.w*=peak(.5+.5*sin(2.78*tm+info.y),3.);}
 if(style>1.5){A=B[3].xyz;data.w=.27+.9*info.x;rad*=.78;}
 p=A+transpose(mat3(viewMatrix))*vec3(position.xy*rad*2.7,0.);
 B=mat4(1.);
 `,
    { tint: V(...color), size, rate, radius, style },
    { depthWrite: false, blending: T.AdditiveBlending, transparent: true },
  )
  const b = batch(
    new T.PlaneGeometry(),
    m,
    count,
    () => [
      [r(-size, size), r(-size, size), r(-size, size)],
      1,
      [0, 0, 0],
      [r(), r(0, 56), r(0, 60), r()],
    ],
    parent,
  )
  b.renderOrder = 5
  return b
}
const fullVert = 'varying vec2 uvv;void main(){uvv=uv;gl_Position=vec4(position.xy,0.,1.);}'
const bg = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: U,
    depthTest: false,
    depthWrite: false,
    vertexShader: fullVert,
    fragmentShader: base + hashes + sky,
  }),
)
bg.renderOrder = -1000
bg.frustumCulled = false
scene.add(bg)
const cmp = new T.Scene(),
  flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
const plate = document.createElement('canvas')
plate.width = 1920
plate.height = 1080
const titles = new T.CanvasTexture(plate)
titles.colorSpace = T.NoColorSpace
const air = new T.Scene(),
  glow = new T.WebGLRenderTarget(Math.floor(W / 4), Math.floor(H / 4), {
    type: T.HalfFloatType,
    depthBuffer: false,
  })
const medium = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: { ...U, dep: { value: z.depthTexture } },
    fragmentShader: base + lightCode + airCode,
    vertexShader: fullVert,
  }),
)
medium.frustumCulled = false
air.add(medium)
const accumulation = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, depthBuffer: false })
const output = new T.Scene()
const finish = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: { frame: { value: accumulation.texture } },
    vertexShader: fullVert,
    fragmentShader:
      'varying vec2 uvv;uniform sampler2D frame;void main(){gl_FragColor=vec4(texture2D(frame,uvv).rgb,1.);}',
  }),
)
finish.frustumCulled = false
output.add(finish)
const compositor = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: {
      ...U,
      air: { value: glow.texture },
      samples: { value: samples },
      pic: { value: z.texture },
      dep: { value: z.depthTexture },
      title: { value: titles },
    },
    vertexShader: fullVert,
    fragmentShader: base + tone + post,
  }),
)
compositor.frustumCulled = false
cmp.add(compositor)
const casters = new WeakMap()
function shadowPass(id) {
  const width = [0, 8, 10, 9, 6.7, 14, 3.4, 5.7, 10, 4.55, 14][id],
    origin = V(0, 0, 0)
  if (id === 4) origin.y = 1.99
  if (id === 1)
    origin.copy(camera.position).addScaledVector(camera.getWorldDirection(V()), U.lens.value.x)
  if (id === 5) origin.z = -3
  if (id === 10) origin.y = 6
  if (id === 3) origin.x = 1
  U.spread.value = width / 7
  lampCam.position.copy(origin).addScaledVector(U.sun.value, 48)
  lampCam.lookAt(origin)
  lampCam.left = lampCam.bottom = -width
  lampCam.top = lampCam.right = width
  lampCam.updateProjectionMatrix()
  lampCam.updateMatrixWorld()
  U.lightSpace.value.copy(lampCam.projectionMatrix).multiply(lampCam.matrixWorldInverse)
  if (id === 8) return
  const swaps = []
  scene.traverseVisible((obj) => {
    if (!obj.isMesh) return
    const lit = obj.material
    swaps.push([obj, lit])
    if (obj === bg || lit.transparent || obj.userData.noShadow) {
      obj.visible = false
      return
    }
    if (!casters.has(lit))
      casters.set(
        lit,
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: lit.uniforms,
          vertexShader: lit.vertexShader,
          colorWrite: false,
          fragmentShader: 'void main(){gl_FragColor=vec4(0.);}',
        }),
      )
    obj.material = casters.get(lit)
  })
  renderer.setRenderTarget(lightRT)
  renderer.render(scene, lampCam)
  for (const [o, m] of swaps) {
    o.material = m
    o.visible = true
  }
}
let waterSurface, reflected
export function mirror(m) {
  waterSurface = m
  m.userData.noShadow = true
  reflected = new T.WebGLRenderTarget(Math.floor(W * 0.58), Math.floor(H * 0.58), {
    type: T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
  })
  m.material.uniforms.mirrorView = { value: new T.Matrix4() }
  m.material.uniforms.reflection = { value: reflected.texture }
}
const otherCam = new T.PerspectiveCamera(37, W / H, 0.02, 800)
function waterPass() {
  if (!waterSurface) return
  const a = V(1, -1, 1)
  const dir = camera.getWorldDirection(V()).multiply(a)
  otherCam.position.copy(camera.position).multiply(a)
  otherCam.up.copy(V(0, 1, 0).applyQuaternion(camera.quaternion)).multiply(a)
  otherCam.lookAt(dir.add(otherCam.position))
  otherCam.fov = camera.fov
  otherCam.updateProjectionMatrix()
  otherCam.updateMatrixWorld()
  waterSurface.visible = false
  waterSurface.material.uniforms.mirrorView.value
    .copy(otherCam.projectionMatrix)
    .multiply(otherCam.matrixWorldInverse)
  U.world.value.copy(otherCam.matrixWorld).multiply(otherCam.projectionMatrixInverse)
  renderer.setRenderTarget(reflected)
  renderer.render(scene, otherCam)
  waterSurface.visible = true
  U.world.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
}
export function film(id, name, algo, anim) {
  const ctx = plate.getContext('2d')
  document.title = name + ' · ' + algo
  if (oneTake) ctx.globalAlpha = 0
  ctx.fillStyle = '#fdf5df'
  ctx.shadowColor = 'rgba(0,0,0,.85)'
  ctx.shadowBlur = 15
  ctx.shadowOffsetY = 2
  ctx.font = '500 23px Helvetica Neue,Arial'
  ctx.letterSpacing = '5px'
  ctx.fillText(String(id).padStart(2, '0') + '    /    ' + algo.toUpperCase(), 125, 822)
  ctx.font = '92px Georgia,Times'
  ctx.letterSpacing = '-2px'
  ctx.fillText(name, 120, 933)
  window.draw = (t) => {
    if (samples > 1) {
      renderer.setRenderTarget(accumulation)
      renderer.clear()
      compositor.material.blending = T.AdditiveBlending
      compositor.material.transparent = true
      compositor.material.depthTest = false
    }
    for (let h = 0; h < samples; h++) {
      const dt = (((h + 0.5) / samples - 0.5) * 0.62) / 48
      U.tm.value = max(0, t + dt)
      anim(U.tm.value)
      if (samples > 1) {
        camera.projectionMatrix.elements[8] += (1.3 * (((h * 0.618033 + 0.34) % 1) - 0.5)) / W
        camera.projectionMatrix.elements[9] += (1.3 * (((h * 0.414214 + 0.12) % 1) - 0.5)) / H
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
        U.world.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
      }
      if (h === 0) {
        shadowPass(id)
        waterPass()
      }
      renderer.setRenderTarget(z)
      renderer.render(scene, camera)
      renderer.setRenderTarget(glow)
      renderer.render(air, camera)
      renderer.setRenderTarget(samples > 1 ? accumulation : null)
      renderer.autoClear = samples === 1
      renderer.render(cmp, flat)
      renderer.autoClear = true
    }
    if (samples > 1) {
      renderer.setRenderTarget(null)
      renderer.render(output, flat)
    }
  }
  if (render) return
  const $ = (x) => document.querySelector('#' + x),
    audio = $('music'),
    ui = $('ui')
  if (location.protocol.startsWith('http')) $('gallery').hidden = false
  let timer,
    prev = -1
  function wake() {
    ui.classList.remove('hide')
    clearTimeout(timer)
    if (!audio.paused) timer = setTimeout(() => ui.classList.add('hide'), 1750)
  }
  function toggle() {
    if (audio.paused) audio.play()
    else audio.pause()
  }
  function play() {
    wake()
    $('play').textContent = audio.ended ? 'Replay' : audio.paused ? 'Play' : 'Pause'
  }
  function muted() {
    audio.muted = !audio.muted
    $('mute').textContent = audio.muted ? 'Unmute' : 'Mute'
    wake()
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen?.()
  }
  audio.onplay = audio.onpause = audio.onended = play
  $('bar').oninput = (e) => {
    audio.currentTime = +e.target.value
    wake()
  }
  $('play').onclick = canvas.onclick = toggle
  $('mute').onclick = muted
  $('full').onclick = fullscreen
  window.onpointermove = wake
  ui.onfocusin = wake
  window.onpagehide = () => audio.pause()
  window.onkeydown = (e) => {
    if (e.code === 'Space') {
      e.preventDefault()
      toggle()
    }
    if (e.key === 'f') fullscreen()
    if (e.key === 'm') muted()
    if (e.key === 'Home') audio.currentTime = 0
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      audio.currentTime += (e.shiftKey ? 1 / 48 : 1) * (e.key === 'ArrowRight' ? 1 : -1)
      wake()
    }
  }
  function tick() {
    const t = audio.currentTime,
      idx = min(2879, Math.floor(t * 48))
    if (idx !== prev) {
      prev = idx
      window.draw(idx / 48)
      $('bar').value = t
      $('time').textContent = Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
    }
    requestAnimationFrame(tick)
  }
  tick()
}
// Cubic B-spline, clamped at either end so the first and last designs are exact.
export function smoothHistory(array, phase) {
  const a = phase * (array.length + 1) - 1,
    i = Math.floor(a),
    u = a - i
  const weights = [
    (1 - u) ** 3,
    4 - 6 * u * u + 3 * u * u * u,
    1 + 3 * u + 3 * u * u - 3 * u * u * u,
    u ** 3,
  ]
  const values = weights.map((_, j) => array[min(array.length - 1, max(0, i + j - 1))])
  return (pick) => {
    const rows = values.map(pick)
    return rows[0].map(
      (_, j) =>
        (weights[0] * rows[0][j] +
          weights[1] * rows[1][j] +
          weights[2] * rows[2][j] +
          weights[3] * rows[3][j]) /
        6,
    )
  }
}
