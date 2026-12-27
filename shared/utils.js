window.ARApp = {
  gltfLoader: new THREE.GLTFLoader(),
  glbFilePaths: [
    "assets/miniProject/solar_system.glb",
    "assets/miniProject/andromeda.glb",
    "assets/miniProject/galaxy.glb",
    "assets/miniProject/various_planets.glb",
    "assets/miniProject/the_planetary_system_of__hd_3167.glb",
    "assets/miniProject/sun.glb",
    "assets/miniProject/moon.glb",
    "assets/miniProject/earth.glb",
    "assets/miniProject/jupiter.glb",
    "assets/miniProject/mercury.glb",
    "assets/miniProject/neptune.glb",
    "assets/miniProject/plenet_mars.glb",
    "assets/miniProject/planet_uranus.glb",
    "assets/miniProject/saturn_planet.glb",
  ],

  // Starting widths in metres. Imported assets use different coordinate systems.
  widths: [.58, .46, .48, .54, .45, .32, .3, .34, .46, .3, .34, .3, .42, .5],
  models: [],
  mixers: [],
  currentlyShownModel: null,
  currentlyShownModelMixer: null,
  currentlyShownModelIndex: 0,
  reticle: null,
  rootScene: null,
  currentlyPlayingAudio: null,

  sounds: [
    "sounds/miniProject/Solar.m4a",
    "sounds/miniProject/Andromeda.m4a",
    "sounds/miniProject/Galaxy.m4a",
    "sounds/miniProject/Planet.m4a",
    "sounds/miniProject/Planetry_system.m4a",
    "sounds/miniProject/Sun.m4a",
    "sounds/miniProject/Moon.m4a",
    "sounds/miniProject/Earth.m4a",
    "sounds/miniProject/Jupiter.m4a",
    "sounds/miniProject/Mercury.m4a",
    "sounds/miniProject/Neptun.m4a",
    "sounds/miniProject/Mars.m4a",
    "sounds/miniProject/Urans.m4a",
    "sounds/miniProject/Saturn.m4a",
  ],
  pendingModels: [],
};

window.ARApp.init = function() {

  this.initTouchZoom();
  this.initUI();
};

window.ARApp.zoomModel = function(zoomIn) {
  if (!this.currentlyShownModel) return;

  const currentScale = this.currentlyShownModel.scale.x;
  const base = this.widths[this.currentlyShownModelIndex];
  const newScale = Math.max(base / 8, Math.min(base * 8, currentScale * (zoomIn ? 1.2 : 1 / 1.2)));

  this.currentlyShownModel.scale.set(newScale, newScale, newScale);
};

window.ARApp.modelFrame = function(index, object) {
  object.updateMatrixWorld(true);
  // Frame Saturn's rings and Jupiter's body rather than their distant moons.
  const target = index === 13 ? object.getObjectByName('Saturn_Rings_Material_#63_0') : object;
  const bounds = new THREE.Box3().setFromObject(target || object);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  if (index === 8) center.z = 342;
  return { center, width: Math.max(size.x, size.y, size.z) || 1 };
};

window.ARApp.loadModel = function(index) {
  if (!this.pendingModels[index]) {
    this.pendingModels[index] = new Promise((resolve, reject) => {
      this.gltfLoader.load(this.glbFilePaths[index], resolve, undefined, reject);
    }).then(({scene, animations}) => {
      const {center, width} = this.modelFrame(index, scene);
      const model = new THREE.Group();
      const factor = (index === 8 ? 3.2 : 1) / width;
      scene.position.sub(center).multiplyScalar(factor);
      scene.scale.multiplyScalar(factor);
      model.add(scene);
      model.scale.setScalar(this.widths[index]);
      model.animations = animations;
      this.models[index] = model;
      this.mixers[index] = new THREE.AnimationMixer(scene);
    }).finally(() => { this.pendingModels[index] = null; });
  }
  return this.pendingModels[index];
};

window.ARApp.showModelFromMemory = function(index, position, scene) {
  const i = index < 0 ? this.models.length -1 : index >= this.models.length ? 0 : index;

  if(this.currentlyShownModel != null){
    scene.remove(this.currentlyShownModel);
    this.currentlyShownModelMixer.stopAllAction();
  }

  this.currentlyShownModel = this.models[i];
  this.currentlyShownModel.position.copy(position);
  this.currentlyShownModelIndex = i;
  this.currentlyShownModelMixer = this.mixers[i];
  const clip = this.currentlyShownModel.animations[0];
  if (clip) this.currentlyShownModelMixer.clipAction(clip).reset().play();
  scene.add(this.currentlyShownModel);
};
window.ARApp.playSoundForCurrentModel = function() {
  this.currentlyPlayingAudio?.pause();
  this.currentlyPlayingAudio = new Audio(this.sounds[this.currentlyShownModelIndex]);
  this.toggleAudio(true);
};

window.ARApp.toggleAudio = function(shouldPlay) {
  const audio = this.currentlyPlayingAudio;
  if (!audio) return;
  const icon = document.getElementById('soundIcon');
  audio.onpause = audio.onended = () => {
    if (audio === this.currentlyPlayingAudio) icon.src = 'icons/play.svg';
  };
  if (!shouldPlay) return audio.pause();
  audio.play().then(() => {
    if (audio === this.currentlyPlayingAudio) icon.src = 'icons/pause.svg';
  }).catch(() => {
    if (audio === this.currentlyPlayingAudio) icon.src = 'icons/play.svg';
  });
};

window.ARApp.initTouchZoom = function() {
  let initialDistance = 0;
  let currentScale = 1;

  document.addEventListener('touchstart', (e) => {
      if (this.currentlyShownModel && document.body.classList.contains("ar") && e.touches.length === 2) {
          initialDistance = Math.hypot(
              e.touches[0].pageX - e.touches[1].pageX,
              e.touches[0].pageY - e.touches[1].pageY
          );
          currentScale = this.currentlyShownModel.scale.x;
      }
  });

  document.addEventListener('touchmove', (e) => {
      if (this.currentlyShownModel && document.body.classList.contains("ar") && e.touches.length === 2) {
          const distance = Math.hypot(
              e.touches[0].pageX - e.touches[1].pageX,
              e.touches[0].pageY - e.touches[1].pageY
          );

          const scale = (distance / initialDistance) * currentScale;
          const base = this.widths[this.currentlyShownModelIndex];
          const clampedScale = Math.min(Math.max(scale, base / 8), base * 8);

          if (this.currentlyShownModel) {
              this.currentlyShownModel.scale.set(clampedScale, clampedScale, clampedScale);
          }
      }
  });
};


window.ARApp.initUI = function() {

  const zoomInBtn = document.getElementById('zoomIn');
  const zoomOutBtn = document.getElementById('zoomOut');

  zoomInBtn.onclick = () => this.zoomModel(true);
  zoomOutBtn.onclick = () => this.zoomModel(false);

  const carousel = document.getElementById('modelCarousel');
  this.glbFilePaths.forEach((path, index) => {
    const buttonImageName = path.replace(".glb", "");
    const button = document.createElement('button');
    const label = this.labels?.[index] || 'Model ' + (index + 1);
    button.innerHTML = '<img src="thumbnails/' + buttonImageName + '.png" alt="' + label + '">';
    button.onclick = async () => {
      // A cached selection also supersedes any models still loading.
      const selection = Symbol();
      this.latestSelection = selection;
      this.currentlyPlayingAudio?.pause();
      if (!this.models[index]) {
        document.getElementById('arStatus').textContent = 'Loading ' + label + '…';
        try { await this.loadModel(index); }
        catch {
          if (this.latestSelection === selection) document.getElementById('arStatus').textContent = 'Could not load this lesson. Tap to retry.';
          return;
        }
        if (selection !== this.latestSelection) return;
      }
      document.getElementById('arStatus').textContent = label;
      for (const item of carousel.children || []) item.setAttribute('aria-pressed', String(item === button));
      this.showModelFromMemory(index, this.reticle.position, this.rootScene);
      this.playSoundForCurrentModel();
    };
    carousel.appendChild(button);
  });

  const soundButton = document.getElementById('playSound');
  soundButton.className = 'round-button'
  soundButton.onclick = () => {
    this.toggleAudio(this.currentlyPlayingAudio?.paused);
  };

};

class Reticle extends THREE.Object3D {
  constructor() {
    super();

    this.loader = new THREE.GLTFLoader();
    this.loader.load("assets/reticle.glb", (gltf) => {
      const glbreticle = gltf.scene;
      glbreticle.scale.set(1,1,1);
      gltf.scene.traverse(function(child){
        if(child.isMesh === true){
          child.material.transparent = true;
          child.material.opacity = 0.5;
        }
      })
      //set the scene transparent
      this.add(glbreticle);
    })

    this.visible = false;
  }
}

window.DemoUtils = {
  createLitScene() {
    const scene = new THREE.Scene();
    const light = new THREE.AmbientLight(0xffffff, 1);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 15, 10);
    directionalLight.castShadow = true;

    const planeGeometry = new THREE.PlaneGeometry(2000, 2000);
    planeGeometry.rotateX(-Math.PI / 2);

    const shadowMesh = new THREE.Mesh(planeGeometry, new THREE.ShadowMaterial({
      color: 0x111111,
      opacity: 0.2,
    }));

    shadowMesh.name = "shadowMesh";
    shadowMesh.receiveShadow = true;
    shadowMesh.position.y = 10000;

    scene.add(shadowMesh);
    scene.add(light);
    scene.add(directionalLight);

    return scene;
  }
};

function onNoXRDevice() {
  document.getElementById('reason').textContent = 'An AR session could not start here. You can still rotate the model and play the lesson in this browser.';
  document.getElementById('guide').showModal();
}
