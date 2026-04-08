import '/style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import gsap from 'gsap'
import GUI from 'lil-gui'
import { createTrajectory } from '/trajectory.js'
import { createPhaseLabels, createBodyLabel } from '/labels.js'

// ─── Config ───
const MOON_POS = new THREE.Vector3(40, 0, 5)
const TEXTURES = {
  earth: '/earth.jpg',
  moon: '/moon.jpg',
}

// ─── Scene ───
const canvas = document.querySelector('canvas.webgl')
const scene = new THREE.Scene()

// ─── Camera ───
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 500)
camera.position.set(20, 25, 50)

// ─── Renderers ───
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.toneMapping = THREE.ACESFilmicToneMapping

const labelRenderer = new CSS2DRenderer()
labelRenderer.setSize(window.innerWidth, window.innerHeight)
labelRenderer.domElement.style.position = 'fixed'
labelRenderer.domElement.style.top = '0'
labelRenderer.domElement.style.left = '0'
labelRenderer.domElement.style.pointerEvents = 'none'
document.body.appendChild(labelRenderer.domElement)

// ─── Controls ───
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.target.set(MOON_POS.x * 0.4, 0, 0)

// ─── Lighting ───
const sunLight = new THREE.DirectionalLight(0xffffff, 2)
sunLight.position.set(50, 20, 30)
scene.add(sunLight)

const ambientLight = new THREE.AmbientLight(0x8888aa, 1.2)
scene.add(ambientLight)

// ─── Texture loader ───
const textureLoader = new THREE.TextureLoader()

function loadTexture(url, fallbackColor) {
  return new Promise(resolve => {
    textureLoader.load(
      url,
      tex => {
        tex.colorSpace = THREE.SRGBColorSpace
        resolve(tex)
      },
      undefined,
      () => resolve(null)
    )
  })
}

// ─── Earth ───
const earthGeo = new THREE.SphereGeometry(1, 64, 64)
const earthMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
const earth = new THREE.Mesh(earthGeo, earthMat)
scene.add(earth)

loadTexture(TEXTURES.earth).then(tex => {
  if (tex) earthMat.map = tex
  earthMat.needsUpdate = true
})

// Earth label
const earthLabel = createBodyLabel('Earth', 'label--earth')
earthLabel.position.set(0, 1.5, 0)
earth.add(earthLabel)

// ─── Moon ───
const moonGeo = new THREE.SphereGeometry(0.27, 32, 32)
const moonMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
const moon = new THREE.Mesh(moonGeo, moonMat)
moon.position.copy(MOON_POS)
scene.add(moon)

loadTexture(TEXTURES.moon).then(tex => {
  if (tex) moonMat.map = tex
  moonMat.needsUpdate = true
})

// Moon label
const moonLabel = createBodyLabel('Moon', 'label--moon')
moonLabel.position.set(0, 0.7, 0)
moon.add(moonLabel)

// ─── Starfield ───
const starCount = 2500
const starPositions = new Float32Array(starCount * 3)
for (let i = 0; i < starCount; i++) {
  const theta = Math.random() * Math.PI * 2
  const phi = Math.acos(2 * Math.random() - 1)
  const r = 180 + Math.random() * 20
  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
  starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
  starPositions[i * 3 + 2] = r * Math.cos(phi)
}
const starGeo = new THREE.BufferGeometry()
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3, sizeAttenuation: true })
scene.add(new THREE.Points(starGeo, starMat))

// ─── Trajectory ───
const { curve, points, phases } = createTrajectory(MOON_POS)

// Trajectory line
const lineGeo = new THREE.BufferGeometry().setFromPoints(points)
const lineMat = new THREE.LineBasicMaterial({ color: 0x00ccff, transparent: true, opacity: 0.6 })
const trajectoryLine = new THREE.Line(lineGeo, lineMat)
scene.add(trajectoryLine)

// Glowing trail (thicker, dimmer duplicate)
const trailMat = new THREE.LineBasicMaterial({ color: 0x0066ff, transparent: true, opacity: 0.2 })
scene.add(new THREE.Line(lineGeo, trailMat))

// ─── Spacecraft ───
const craftGroup = new THREE.Group()
const bodyGeo = new THREE.ConeGeometry(0.08, 0.3, 8)
const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff6600, emissive: 0xff3300, emissiveIntensity: 0.3 })
const body = new THREE.Mesh(bodyGeo, bodyMat)
body.rotation.x = Math.PI / 2
craftGroup.add(body)

// Engine glow
const glowGeo = new THREE.SphereGeometry(0.06, 8, 8)
const glowMat = new THREE.MeshBasicMaterial({ color: 0x00aaff, transparent: true, opacity: 0.6 })
const glow = new THREE.Mesh(glowGeo, glowMat)
glow.position.z = 0.2
craftGroup.add(glow)

scene.add(craftGroup)

// ─── Phase Labels ───
const phaseLabels = createPhaseLabels(phases, curve)
phaseLabels.forEach(label => scene.add(label))

// ─── Animation ───
const progress = { t: 0 }
const tl = gsap.timeline({ repeat: -1 })
tl.to(progress, { t: 1, duration: 15, ease: 'none' })

const params = {
  speed: 1,
  playing: true,
  showLabels: true,
  earthRotation: 0.2,
  togglePlay() {
    params.playing = !params.playing
    tl.paused(!params.playing)
  },
  viewOverview() {
    gsap.to(camera.position, { x: 20, y: 25, z: 50, duration: 1.5, ease: 'power2.inOut' })
    gsap.to(controls.target, { x: MOON_POS.x * 0.4, y: 0, z: 0, duration: 1.5, ease: 'power2.inOut' })
  },
  viewEarth() {
    gsap.to(camera.position, { x: 0, y: 2, z: 5, duration: 1.5, ease: 'power2.inOut' })
    gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 1.5, ease: 'power2.inOut' })
  },
  viewMoon() {
    gsap.to(camera.position, {
      x: MOON_POS.x, y: 2, z: MOON_POS.z + 3,
      duration: 1.5, ease: 'power2.inOut'
    })
    gsap.to(controls.target, {
      x: MOON_POS.x, y: 0, z: MOON_POS.z,
      duration: 1.5, ease: 'power2.inOut'
    })
  },
}

// ─── GUI ───
const gui = new GUI()
gui.add(params, 'togglePlay').name('Play / Pause')
gui.add(params, 'speed', 0.1, 5, 0.1).name('Speed').onChange(v => tl.timeScale(v))
gui.add(params, 'showLabels').name('Show Labels').onChange(v => {
  phaseLabels.forEach(l => { l.visible = v })
})
gui.add(params, 'earthRotation', 0, 1, 0.01).name('Earth Rotation')

const cameraFolder = gui.addFolder('Camera Presets')
cameraFolder.add(params, 'viewOverview').name('Overview')
cameraFolder.add(params, 'viewEarth').name('Earth Close-up')
cameraFolder.add(params, 'viewMoon').name('Moon Close-up')

// ─── Resize ───
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
  labelRenderer.setSize(window.innerWidth, window.innerHeight)
})

// ─── Render Loop ───
const clock = new THREE.Clock()

function tick() {
  requestAnimationFrame(tick)

  const delta = clock.getDelta()

  // Rotate Earth
  earth.rotation.y += delta * params.earthRotation

  // Update spacecraft position along trajectory
  const t = Math.max(0, Math.min(progress.t, 0.999))
  const pos = curve.getPointAt(t)
  craftGroup.position.copy(pos)

  // Orient spacecraft along trajectory tangent
  const tangent = curve.getTangentAt(t)
  const lookTarget = pos.clone().add(tangent)
  craftGroup.lookAt(lookTarget)

  // Pulse engine glow
  glow.material.opacity = 0.4 + Math.sin(clock.elapsedTime * 8) * 0.3

  controls.update()
  renderer.render(scene, camera)
  labelRenderer.render(scene, camera)
}

tick()
