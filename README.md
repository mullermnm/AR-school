# AR School

Browser-based **Augmented Reality** learning demos powered by **WebXR** and **three.js**. Place interactive 3D models in the real world, switch between lessons from a carousel, zoom, and play narration — all from a phone browser. No native app install required.

This repo currently ships a **solar system / astronomy** lesson pack as the demo content, and is structured so you can swap in your own GLB models, thumbnails, and audio for other subjects.

---

## Features

- Immersive AR via the [WebXR Device API](https://immersiveweb.dev/) (`immersive-ar`, hit-test, DOM overlay)
- Surface placement with a reticle that locks when tracking stabilizes
- Model carousel with lazy-loaded GLB assets (Draco-friendly loader stack included)
- Pinch / button zoom for classroom-scale and tabletop-scale viewing
- Per-model narration audio (play / pause)
- Pure static front-end — host anywhere that serves HTTPS

---

## Requirements

| Need | Why |
| --- | --- |
| **HTTPS** (or `localhost`) | WebXR requires a secure context |
| **AR-capable Android Chrome** (recommended) | Best WebXR AR support today |
| Camera permission | Live camera feed for AR |
| Modern browser with WebGL | three.js rendering |

> **Note:** WebXR immersive AR support varies by device and browser. Desktop browsers will usually show the “unsupported” state unless they expose AR (for example via headset / emulator setups).

---

## Quick start

```bash
git clone https://github.com/mullermnm/AR-school.git
cd AR-school
```

Serve the project root over HTTPS or localhost. Any static server works:

```bash
# Python
python -m http.server 8080

# Node
npx serve .
```

Then open the site on your AR device (same machine for `localhost`, or your LAN / deployed HTTPS URL):

1. Tap **Start Augmented Reality**
2. Allow camera access
3. Move the phone until the reticle appears on a surface
4. Pick a model from the carousel, zoom, and play audio

For a public demo, deploy the folder to GitHub Pages, Netlify, Vercel, Firebase Hosting, or any static host.

---

## Project structure

```text
.
├── index.html          # AR entry UI (start button, zoom, audio, carousel)
├── app.js              # WebXR session, three.js render loop, hit-test
├── icons/              # UI icons (SVG)
├── assets/miniProject/ # GLB models for the astronomy lesson
├── thumbnails/         # Carousel thumbnail images
├── sounds/miniProject/ # Narration audio per model
└── shared/
    ├── utils.js        # Model list, scales, audio, UI wiring
    ├── app.css         # Overlay + control styles
    ├── three.js        # three.js runtime
    ├── GLTFLoader.js
    ├── DRACOLoader.js
    └── DRACO/          # Draco decoder/encoder helpers
```

---

## Customize the lesson

All content wiring lives in `shared/utils.js` on `window.ARApp`:

1. **`glbFilePaths`** — paths to your `.glb` files  
2. **`glbModelsScales`** — initial scale per model (tune until classroom-friendly)  
3. **`sounds`** — matching narration files  
4. **Thumbnails** — PNG paths used by the carousel builder in `initUI()`  
5. **`descriptions`** — optional copy for the descriptions UI

Keep array lengths aligned (model ↔ scale ↔ sound ↔ thumbnail). Prefer compressed GLBs; Draco support is already in the loader stack under `shared/`.

### Icon controls

Overlay controls use crisp SVGs in `icons/`:

| File | Control |
| --- | --- |
| `zoomin.svg` / `zoomout.svg` | Scale model |
| `play.svg` / `pause.svg` | Narration toggle |

---

## How it works (short)

1. `app.js` checks `navigator.xr` for `immersive-ar`
2. On start, it creates a WebGL canvas, three.js scene, and WebXR session with hit-test + DOM overlay
3. When hit-test stabilizes, the reticle locks to a surface and the UI overlay appears
4. `ARApp` loads GLBs on demand, places the selected model at the reticle, and syncs audio / zoom

---

## Screenshots

Screenshots from device testing are included in the repo root (`Screenshot_*.jpg`). Add a polished hero GIF or MP4 to this section when you have one.

---

## Contributing

Contributions are welcome — new lesson packs, accessibility improvements, performance wins, and docs fixes especially.

1. Fork the repo  
2. Create a branch: `git checkout -b feature/your-change`  
3. Commit clearly and open a pull request  

Please keep PRs focused. For large lesson packs, document asset sources and licenses in the PR description.

---

## Roadmap ideas

- Replace leftover placeholder descriptions with real lesson copy  
- Align model / scale / sound array lengths and trim unused assets  
- Progress / quiz overlays for classroom use  
- iOS / WebXR browser support as platform APIs mature  

---

## Credits

- Built on [three.js](https://threejs.org/) and the [WebXR Device API](https://www.w3.org/TR/webxr/)
- Early WebXR demo patterns draw from Google’s WebXR samples (Apache-2.0 notice retained in `shared/app.css`)
- 3D / audio assets in `assets/` and `sounds/` should be attributed per their original licenses when redistributed

---

## License

This project’s code is released under the [MIT License](LICENSE).

Third-party 3D models, textures, and audio under `assets/`, `thumbnails/`, and `sounds/` may use different licenses — verify and credit those sources before redistribution.
