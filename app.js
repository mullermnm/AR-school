/**
 * Container class to manage connecting to the WebXR Device API
 * and handle rendering on every frame.
 */
class App {
  /**
   * Run when the Start AR button is pressed.
   */
  activateXR = async () => {
    try {
      // Initialize a WebXR session using "immersive-ar".
      this.xrSession = await navigator.xr.requestSession("immersive-ar", {
        requiredFeatures: ['hit-test', 'dom-overlay'],
        domOverlay: { root: document.body }
      });

      this.xrSession.addEventListener('end', () => {
        ARApp.latestSelection = null;
        ARApp.currentlyPlayingAudio?.pause();
        this.hitTestSource = null;
        this.renderer?.dispose();
        this.canvas?.remove();
        this.stabilized = false;
        document.getElementById('uiContainer').style.display = '';
        document.body.classList.remove('ar', 'stabilized');
        this.xrSession = null;
        document.getElementById('enter-ar').focus();
      }, {once:true});
      this.createXRCanvas();

      await this.onSessionStarted();
    } catch(e) {
      await this.xrSession?.end();
      onNoXRDevice();
    }
  }

  createXRCanvas() {
    this.canvas = document.createElement("canvas");
    document.body.appendChild(this.canvas);
    this.gl = this.canvas.getContext("webgl", {xrCompatible: true});

    this.xrSession.updateRenderState({
      baseLayer: new XRWebGLLayer(this.xrSession, this.gl)
    });
  }

  /**
   * Called when the XRSession has begun. Here we set up our three.js
   * renderer, scene, and camera and attach our XRWebGLLayer to the
   * XRSession and kick off the render loop.
   */
  onSessionStarted = async () => {
    document.body.classList.add('ar');

    this.setupThreeJs();

    this.localReferenceSpace = await this.xrSession.requestReferenceSpace('local');

    this.viewerSpace = await this.xrSession.requestReferenceSpace('viewer');
    // Perform hit testing using the viewer as origin.
    this.hitTestSource = await this.xrSession.requestHitTestSource({ space: this.viewerSpace });

    // Start a rendering loop using this.onXRFrame.
    this.xrSession.requestAnimationFrame(this.onXRFrame);

  }

  onXRFrame = (time, frame) => {
    if (frame.session !== this.xrSession) return;
    this.xrSession.requestAnimationFrame(this.onXRFrame);

    // Update model animations
    this.updateSceneAnimation();

    // Bind the graphics framebuffer to the baseLayer's framebuffer.
    const framebuffer = this.xrSession.renderState.baseLayer.framebuffer
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, framebuffer)
    this.renderer.setFramebuffer(framebuffer);

    // Retrieve the pose of the device.
    const pose = frame.getViewerPose(this.localReferenceSpace);
    if (pose) {
      const view = pose.views[0];

      const viewport = this.xrSession.renderState.baseLayer.getViewport(view);
      this.renderer.setSize(viewport.width, viewport.height)

      this.camera.matrix.fromArray(view.transform.matrix)
      this.camera.projectionMatrix.fromArray(view.projectionMatrix);
      this.camera.updateMatrixWorld(true);

      const hitTestResults = frame.getHitTestResults(this.hitTestSource);

      const firstHit = !this.stabilized && hitTestResults.length > 0;
      if (firstHit) {
        this.stabilized = true;
        document.body.classList.add('stabilized');
        const uiContainer = document.getElementById('uiContainer');
        uiContainer.style.display = "flex";
      }
      if (hitTestResults.length > 0) {
        const hitPose = hitTestResults[0].getPose(this.localReferenceSpace);

        // Update the reticle position
        this.reticle.visible = true;
        this.reticle.position.set(hitPose.transform.position.x, hitPose.transform.position.y, hitPose.transform.position.z)
        this.reticle.updateMatrixWorld(true);
        if (firstHit) document.getElementById("modelCarousel").children[ARApp.initialLesson].click();
      }

      // Render the scene with THREE.WebGLRenderer.
      this.renderer.render(this.scene, this.camera)
    }
  }

  updateSceneAnimation() {
    if(window.ARApp.currentlyShownModelMixer && window.ARApp.currentlyShownModelMixer.update){
      const deltatime = this.clock.getDelta();
      window.ARApp.currentlyShownModelMixer.update(deltatime);
    }
  }

  setupThreeJs() {
    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      preserveDrawingBuffer: true,
      canvas: this.canvas,
      context: this.gl
    });
    this.renderer.autoClear = false;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Initialize our demo scene.
    this.scene = DemoUtils.createLitScene();
    this.reticle = new Reticle();
    this.scene.add(this.reticle);
    ARApp.rootScene = this.scene;
    ARApp.reticle = this.reticle;

    // We'll update the camera matrices directly from API, so
    // disable matrix auto updates so three.js doesn't attempt
    // to handle the matrices independently.
    this.camera = new THREE.PerspectiveCamera();
    this.camera.matrixAutoUpdate = false;
    this.clock = new THREE.Clock();

    if (!ARApp.initialized) {
      ARApp.init();
      ARApp.initialized = true;
    }
  }
};

window.app = new App();

navigator.xr?.isSessionSupported?.('immersive-ar').then(supported => {
  window.app.supported = supported;
}).catch(() => { window.app.supported = false; });
