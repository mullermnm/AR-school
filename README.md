# AR School · Astronomy in augmented reality

Point a phone at a table, choose Saturn and bring its rings closer with a pinch. Switch to the Moon and the narration follows the new lesson. AR School pairs 14 animated astronomy models with audio in a mobile browser using WebXR and three.js.

[Run the demo](#run-the-demo) · [Lesson switching](#keeping-the-picture-and-narration-together) · [Run the tests](#run-the-tests) · [Read the study](https://github.com/mullermnm/interactive-software-studies/blob/main/ARSchool.md)

<p>
  <img src="Screenshot_20241030-221913_Chrome.jpg" width="27%" alt="Saturn and its rings above a desk with the lesson selector below">
  <img src="Screenshot_20241031-215416_Chrome.jpg" width="27%" alt="A close view of the Moon with zoom and audio controls">
  <img src="Screenshot_20241031-215444_Chrome.jpg" width="27%" alt="Mars selected in the mobile astronomy carousel">
</p>

*Original device captures from the astronomy prototype.*

## Run the demo

The site is static. Serve the repository root on a trusted HTTPS origin so the browser can request an immersive AR session. A phone with a WebXR-capable browser, camera permission, hit testing and DOM overlays is required for the full experience.

```sh
git clone https://github.com/mullermnm/AR-school.git
cd AR-school
python -m http.server 8080 --bind 127.0.0.1
```

Open [localhost](http://localhost:8080) on the same device to inspect the page. A desktop without immersive AR support shows the fallback. To test on a phone, use an HTTPS deployment at the site root or forward the local port to the phone's localhost over USB. Plain HTTP on a LAN address generally fails the secure-context requirement.

Choose **Start Augmented Reality** and move the camera slowly over a well-lit, textured surface. When the selector appears, tap a thumbnail. Use the zoom controls or pinch to change the model’s size. Use play and pause to control narration. If sound is blocked, tap the audio control after the model appears.

## Keeping the picture and narration together

Imagine choosing Earth and then Jupiter before Earth has loaded. Earth may finish last and replace Jupiter. Even when Jupiter wins the race, Earth’s audio can still start after the second tap.

The [lesson selector](shared/utils.js) gives each tap a unique token, including taps on cached models. When a download finishes, only the current token can change the scene and start audio. Older downloads can populate the cache without taking over the lesson.

| Behavior across 728 simulated switches per revision | [Earlier selector](https://github.com/mullermnm/AR-school/tree/c32201757486d5d96eddcfe98ac9f3f3a8a1fdf6) | [Revised selector](https://github.com/mullermnm/AR-school/tree/335943c8df7b43a3860e69bd8500398e1dba8712) |
| --- | ---: | ---: |
| Wrong model at the end | 364 | 0 |
| Obsolete narration requested | 546 | 0 |

The harness tries 182 ordered lesson pairs under four loading schedules. It records model changes and playback requests. These figures describe code behavior under controlled timing. Actual sound playback, tracking quality and student learning require separate evaluation.

## Run the tests

Use Node.js 22 or 24 from the repository root. No npm install or AR device is needed for these checks.

```sh
node --test tests/lesson-switching.test.cjs
```

The [tests](tests/lesson-switching.test.cjs) cover both load orders, a cached second choice and returning to a pending lesson. The [full experiment](https://github.com/mullermnm/interactive-software-studies/blob/main/astronomy.cjs) compares two pinned revisions. See the [reproduction instructions](https://github.com/mullermnm/interactive-software-studies#reproduce-the-checks) and [event counts](https://github.com/mullermnm/interactive-software-studies/blob/main/astronomy.csv).

## Adapt a lesson

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Session entry, overlay, playback and zoom controls |
| [app.js](app.js) | WebXR session, surface detection and rendering |
| [shared/utils.js](shared/utils.js) | Model paths, initial scales, narration, selection and animation |
| [shared/app.css](shared/app.css) | Mobile overlay and fallback layout |

Keep the model, scale and narration at the same index in `glbFilePaths`, `glbModelsScales` and `sounds`. A model at `assets/miniProject/earth.glb` uses `thumbnails/assets/miniProject/earth.png`. The player expects an animation clip. Check the model’s first clip and scale, then switch quickly between a new lesson and one already loaded.

## Research and credit

AR School began as group coursework at Mekelle University. The later [lesson-switching study](https://github.com/mullermnm/interactive-software-studies/blob/main/ARSchool.md) is part of Mulugeta Gebrekirstos Berhe’s *Testing interactive software under changing conditions* (2026), [version 1.0 on Zenodo](https://doi.org/10.5281/zenodo.25666293).

The project uses [three.js](https://threejs.org/) and [WebXR](https://www.w3.org/TR/webxr/). Early implementation patterns draw on Google’s WebXR samples. The Apache 2.0 notice remains in [shared/app.css](shared/app.css). The [MIT license](LICENSE) covers the project code. Verify the original licenses for models, textures, thumbnails and audio before redistribution.
