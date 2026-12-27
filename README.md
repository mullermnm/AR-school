# AR School

Explore 14 narrated astronomy lessons in the browser. Rotate a planet on screen or place it in the room with WebXR.

[Run locally](#run-locally) · [Explore in AR](#explore-in-ar) · [Lesson design](#lesson-design) · [Research and tests](#research-and-tests)

![AR School showing a rotatable Saturn model, narration player and astronomy lesson selector](docs/saturn.png)

## Run locally

The site uses three.js and ships its models, thumbnails and narration with the source. There is no build step.

```sh
git clone https://github.com/mullermnm/AR-school.git
cd AR-school
python -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://localhost:8080). Select a lesson, then drag the model or focus it and use the arrow keys. **Reset view** restores its starting angle. **Play narration** starts the recording. Use the slider to replay a section.

The viewer loads a model when you select it. A thumbnail stays visible while the file loads and remains available if WebGL fails.

## Explore in AR

Open the site on a phone with immersive WebXR, hit testing and DOM overlays. Use a trusted HTTPS origin or forward the local server to the phone’s localhost over USB.

Choose **View in AR**, allow camera access and point at a well-lit surface. The selected lesson appears after the first surface detection. Pinch or use the zoom buttons to change its size. Switch lessons from the carousel or choose **Exit AR** to return to the browser viewer.

<details>
<summary><strong>Original mobile AR captures</strong></summary>

<p>
  <img src="Screenshot_20241030-221913_Chrome.jpg" width="30%" alt="Saturn above a desk">
  <img src="Screenshot_20241031-215416_Chrome.jpg" width="30%" alt="The Moon with zoom controls">
  <img src="Screenshot_20241031-215444_Chrome.jpg" width="30%" alt="Mars in the mobile carousel">
</p>

These captures show the earlier prototype. The image at the top shows the current browser viewer.

</details>

## Lesson design

| Source | Responsibility |
| --- | --- |
| [atlas.js](atlas.js) | Lesson prompts, model framing, rotation, keyboard controls and audio playback |
| [app.js](app.js) | Immersive session, surface detection and frame rendering |
| [shared/utils.js](shared/utils.js) | Model and audio manifest, AR selection, animation and zoom |
| [index.html](index.html) and [shared/app.css](shared/app.css) | Responsive viewer and in-session controls |

To add a lesson, give the model, starting width in metres and narration the same index in `glbFilePaths`, `widths` and `sounds`. Add the matching ID and prompt in `atlas.js`. The thumbnail follows the model path. For example, `assets/miniProject/earth.glb` maps to `thumbnails/assets/miniProject/earth.png`.

## Research and tests

A student selects Earth and immediately switches to Jupiter. Earth finishes loading late. Even if the final picture shows Jupiter, the student may already have heard the wrong narration.

The selector assigns each choice a unique token. A completed download can update the scene and start narration only if its token is still current. Choosing a cached lesson also invalidates older requests.

| Recorded event · 728 simulated switches per revision | [Earlier version](https://github.com/mullermnm/AR-school/tree/c32201757486d5d96eddcfe98ac9f3f3a8a1fdf6) | [Revised version](https://github.com/mullermnm/AR-school/tree/335943c8df7b43a3860e69bd8500398e1dba8712) |
| --- | ---: | ---: |
| Wrong model at the end | 364 | 0 |
| Obsolete narration requested | 546 | 0 |

Run the current [selection tests](tests/lesson-switching.test.cjs) with Node.js 22 or 24.

```sh
node --test tests/lesson-switching.test.cjs
```

The [published experiment](https://github.com/mullermnm/interactive-software-studies/blob/main/ARSchool.md) used 182 ordered lesson pairs and four loading schedules on two pinned revisions. It recorded calls to display models and play audio. It did not measure device tracking, audible playback or learning outcomes.

## Credits

AR School began as group coursework at Mekelle University. Mulugeta Gebrekirstos Berhe documented the later selector experiment in [Testing interactive software under changing conditions](https://doi.org/10.5281/zenodo.25666293).

[MIT license](LICENSE) · [three.js](https://threejs.org/) · [WebXR](https://www.w3.org/TR/webxr/) · [Google WebXR sample notice](shared/app.css)

Models, textures, audio and thumbnails retain their original licensing terms. Check those terms before redistributing the assets.
