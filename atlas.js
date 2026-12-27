// IDs match the model and narration manifests in shared/utils.js.
const lessons = [
  [13, 'Saturn', 'Ringed planet', 'Follow the rings out from the planet. Turn the model edge-on and watch how a broad band becomes a thin line.'],
  [7, 'Earth', 'Rocky planet', 'Turn the globe until you find Africa. Follow the coastline from the Red Sea to the southern tip of the continent.'],
  [6, 'Moon', 'Natural satellite', 'Look for the dark plains between the craters. Rotate the model and compare the two sides of the Moon.'],
  [11, 'Mars', 'Rocky planet', 'Look for the bright polar caps and the dark patches that break up the rusty surface.'],
  [8, 'Jupiter', 'Gas giant', 'Trace the bands of clouds around the planet. Look for an oval storm interrupting the stripes.'],
  [10, 'Neptune', 'Ice giant', 'Compare the blue atmosphere with the bands on Jupiter. What surface details can you pick out?'],
  [5, 'Sun', 'Star', 'Explore the star at the center of our solar system. Look for places where its surface appears brighter.'],
  [9, 'Mercury', 'Rocky planet', 'Compare this cratered surface with the Moon. Look for small impacts inside larger craters.'],
  [12, 'Uranus', 'Ice giant', 'Look at the angle of the rings. How does the view change when you rotate the planet?'],
  [0, 'Solar system', 'Our neighborhood', 'Start at the Sun and follow the planets outward. Compare the inner group with the more distant giants.'],
  [3, 'Planets', 'Comparative view', 'Compare the planets side by side. Which features help you tell a rocky planet from a gas giant?'],
  [4, 'HD 3167', 'Planetary system', 'Explore a planetary system around another star. Compare the arrangement of its orbits with our own.'],
  [2, 'Galaxy', 'Galactic structure', 'Look down at the center, then turn the galaxy sideways to see the thickness of its disk.'],
  [1, 'Andromeda', 'Spiral galaxy', 'Trace a spiral arm from the bright center toward the edge. Turn the disk to see how its appearance changes.'],
]

ARApp.labels = Object.fromEntries(lessons.map(([id, label]) => [id, label]))
const $ = id => document.getElementById(id)
const scene = $('scene')
const audio = new Audio()
audio.preload = 'metadata'
let selected = 0
let pending = 0
let renderer, camera, world, model
const orientation = new THREE.Group()
const thumbnails = id => 'thumbnails/' + ARApp.glbFilePaths[id].replace('.glb', '.png')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')

function drawStars() {
  const stars = document.createElement('canvas')
  stars.id = 'stars'
  $('atlas').prepend(stars)
  const brush = stars.getContext('2d')
  new ResizeObserver(([{contentRect}]) => {
    stars.width = contentRect.width
    stars.height = contentRect.height
    let seed = 52
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < stars.width * stars.height / 1100; i++) {
      const x = random() * stars.width, y = random() * stars.height
      brush.fillStyle = 'rgba(231,241,255,' + (random() * .78 * (x / stars.width + .15)) + ')'
      brush.beginPath()
      brush.arc(x, y, random() * 1.1, 0, Math.PI * 2)
      brush.fill()
    }
  }).observe($('atlas'))
}

function render() {
  if (!renderer || !model || !scene.clientHeight || !scene.clientWidth) return
  const aspect = scene.clientWidth / scene.clientHeight
  const half = Math.max(.57, .55 / aspect)
  if (lessons[selected][0] === 13) model.scale.setScalar(Math.min(1.75, aspect * 1.04) / model.userData.width)
  camera.top = half
  camera.bottom = -half
  camera.left = -aspect * half
  camera.right = aspect * half
  camera.updateProjectionMatrix()
  renderer.render(world, camera)
}

function reset() {
  const id = lessons[selected][0]
  orientation.rotation.set(({ 13:.43, 1:.8, 2:.96, 3:.6, 4:.45, 12:.6 })[id] || 0, 0, id === 13 ? .32 : 0, 'ZXY')
  render()
}

function setup() {
  renderer = new THREE.WebGLRenderer({ alpha:true, antialias:true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  scene.appendChild(renderer.domElement)
  world = new THREE.Scene()
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 100)
  camera.position.z = 5
  const sun = new THREE.DirectionalLight(0xffefda, 1.55)
  sun.position.set(-5, 4, 3)
  world.add(orientation, new THREE.AmbientLight(0xe0eaff, .52), sun)
  const resize = () => {
    renderer.setSize(scene.clientWidth, scene.clientHeight, false)
    render()
  }
  resize()
  new ResizeObserver(resize).observe(scene)
}

function release(object) {
  object.traverse(node => {
    node.geometry?.dispose()
    for (const material of [node.material].flat().filter(Boolean)) {
      for (const texture of Object.values(material)) if (texture?.isTexture) texture.dispose()
      material.dispose()
    }
  })
}

async function preview(id) {
  const ticket = ++pending
  if (model) {
    orientation.remove(model)
    release(model)
    model = null
    renderer.domElement.hidden = true
  }
  $('hint').textContent = 'Loading model…'
  $('fallback').src = thumbnails(id)
  $('fallback').hidden = false
  try {
    if (!renderer) setup()
    const object = await new Promise((resolve, reject) =>
      ARApp.gltfLoader.load(ARApp.glbFilePaths[id], file => resolve(file.scene), undefined, reject))
    if (ticket !== pending) return release(object)
    const {center, width} = ARApp.modelFrame(id, object)
    const scale = ({ 8: 3.2, 1: 1.25, 0: 1.3, 2: 1.3, 12: 1.25 })[id] || 1
    object.position.sub(center)
    model = new THREE.Group()
    model.userData.width = width
    model.add(object)
    model.scale.setScalar(scale / width)
    orientation.add(model)
    renderer.domElement.hidden = false
    $('fallback').hidden = true
    $('hint').textContent = 'Drag to rotate'
    reset()
    if (!reduced.matches) renderer.domElement.animate([{opacity:0}, {opacity:1}], {duration:360})
  } catch {
    if (ticket === pending) $('hint').textContent = 'Image preview · 3D unavailable'
  }
}

function select(index, scroll = true) {
  selected = (index + lessons.length) % lessons.length
  const [id, name, kind, description] = lessons[selected]
  $('position').textContent = 'Lesson ' + String(selected + 1).padStart(2,'0')
  $('title').textContent = name
  $('title').classList.toggle('long', name.length >= 8)
  $('description').textContent = description
  $('kind').textContent = kind
  $('fallback').alt = name
  scene.setAttribute('aria-label', name + ' model. Drag or use the arrow keys to rotate.')
  $('audioNote').textContent = ''
  audio.pause()
  audio.src = ARApp.sounds[id]
  $('seek').disabled = true
  $('seek').value = 0
  $('duration').textContent = '0:00'
  for (const [i, button] of Array.from($('lessons').children).entries()) {
    button.setAttribute('aria-current', String(i === selected))
    if (i === selected && scroll) {
      $('lessons').scrollTo({left:button.offsetLeft - ($('lessons').clientWidth - button.offsetWidth) / 2,
        behavior: reduced.matches ? 'instant' : 'smooth'})
    }
  }
  ARApp.initialLesson = id
  preview(id)
}

$('lessons').style.position = 'relative'
$('count').textContent = lessons.length
lessons.forEach(([id, name], index) => {
  const button = document.createElement('button')
  const image = new Image()
  image.src = thumbnails(id)
  image.alt = ''
  button.append(image, name)
  button.onclick = () => select(index)
  $('lessons').append(button)
})
$('prev').onclick = () => select(selected - 1)
$('next').onclick = () => select(selected + 1)
$('reset').onclick = reset
scene.onpointerdown = e => scene.setPointerCapture(e.pointerId)
scene.onpointermove = e => {
  if (scene.hasPointerCapture(e.pointerId)) {
    orientation.rotation.y += e.movementX * .012
    orientation.rotation.x += e.movementY * .012
    render()
  }
}
scene.onkeydown = event => {
  if (!event.key.startsWith('Arrow')) return
  event.preventDefault()
  const axis = ['ArrowLeft','ArrowRight'].includes(event.key) ? 'y' : 'x'
  orientation.rotation[axis] += ['ArrowLeft','ArrowUp'].includes(event.key) ? -.18 : .18
  render()
}
audio.onloadedmetadata = () => {
  $('duration').textContent = clock(audio.duration)
  $('seek').disabled = !Number.isFinite(audio.duration)
}
audio.ontimeupdate = () => {
  if (!Number.isFinite(audio.duration)) return
  $('seek').value = 100 * audio.currentTime / audio.duration
  $('duration').textContent = clock(audio.currentTime || audio.duration)
}
audio.onplay = audio.onpause = () => {
  $('listen').classList.toggle('playing', !audio.paused)
  $('listenText').textContent = audio.paused ? 'Play narration' : 'Pause'
}
$('seek').oninput = e => { audio.currentTime = audio.duration * e.target.value / 100 }
$('listen').onclick = () => {
  if (!audio.paused) return audio.pause()
  audio.play().catch(error => {
    if (error.name !== 'AbortError') $('audioNote').textContent = 'Audio unavailable. Try a browser that plays M4A files.'
  })
}
$('exit').onclick = () => window.app.xrSession?.end()
$('enter-ar').onclick = async () => {
  audio.pause()
  if (window.app.supported) await window.app.activateXR()
  else onNoXRDevice()
}
drawStars()
select(0, false)
