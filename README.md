# Forms of Search

**[Open the gallery](https://gokayfem.github.io/forms-of-search/)** · [Watch all ten films](https://gokayfem.github.io/forms-of-search/#watch/all) · [Flight in 4K](https://gokayfem.github.io/forms-of-search/#watch/flight) · [Offline players and source](https://gokayfem.github.io/forms-of-search/Source.zip)

[![The blue butterfly at the start of The Colour of Inheritance](covers/title.jpg)](https://gokayfem.github.io/forms-of-search/)

Ten one-minute films about evolutionary optimisation. In the first shot a butterfly rests on an orange flower. Forty-eight inherited switches decide how much of that colour reappears in its wings. By the end of the cycle, the search has changed the wings of an entire population.

**Flight** is an alternate, uninterrupted staging of the first film. It opens at the flower, follows the release of the feet and climbs into the canopy. For a close look at the motion, pause near 15 seconds and use Shift with the right arrow.

## Watch offline

[Download the offline bundle](https://gokayfem.github.io/forms-of-search/Source.zip) from the gallery.

Extract the ZIP, then open **Watch.html** in a desktop browser with WebGL 2. All ten players include the geometry, shaders, recorded populations and stereo scores. They work offline. For the continuous take, choose **Flight** in the player list.

| Key | Live player |
| --- | --- |
| Space or click | Play or pause |
| Left or right | Seek one second |
| Shift + left or right | Step by 1/48 second while paused |
| Home | Return to the start |
| M | Mute |
| F | Full screen |

The WebGL players follow the audio clock. Heavy scenes can skip display frames if the GPU falls behind. For a screening, choose the rendered MP4s in the gallery. Each main film has 2,880 frames, a brief opening title and an optional English track called *Algorithm notes*. The ten-minute cut has chapters. Flight has a full minute at 3840 × 2160 with no type.

## From a solver to a shot

Python records populations or best candidates. At each time the scene reads the trace, moves its geometry and updates its materials. Lighting, water, surface detail, atmosphere, focus, grain and grading run in shaders. The camera, staging, rhythms and scores are composed for the films. The solvers optimise small mathematical problems. The ships and swimmers illustrate the solutions. Their motions are artistic interpretations.

| Film | What drives the image |
| --- | --- |
| [01 · The Colour of Inheritance](https://gokayfem.github.io/forms-of-search/#watch/01)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/1.html) · [Scene](src/f1.js) | A genetic algorithm favours ones in a 48-bit string. Selection tournaments, uniform crossover, mutation and an elite copy produce 33 populations of 26. Twenty-three ranked butterflies carry the visible traits. The lead tracks the best design across generations. |
| [02 · The Sounding](https://gokayfem.github.io/forms-of-search/#watch/02)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/2.html) · [Scene](src/f2.js) | Differential evolution compares trial coordinates with 41 existing positions in a rippled three-dimensional field. The early trajectories follow the search. An authored orbit keeps converging fish separate around the vent. |
| [03 · A Narrow Orbit](https://gokayfem.github.io/forms-of-search/#watch/03)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/3.html) · [Scene](src/f3.js) | CMA-ES takes 25 samples per round in a curved valley. The large probe follows the mean and the ellipse follows the covariance. The camera covers the early convergence. The ring has a minimum display radius and the smaller probes gain separation for legibility. |
| [04 · Orchard of Rules](https://gokayfem.github.io/forms-of-search/#watch/04)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/4.html) · [Scene](src/f4.js) | Genetic programming evolves binary branching programs by exchanging subtrees and growing new ones. Distinct canopy cells score points. Three spatial interpretations of the winning program form the main tree. The distant orchard shows earlier winners. |
| [05 · Trade Winds](https://gokayfem.github.io/forms-of-search/#watch/05)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/5.html) · [Scene](src/f5.js) | NSGA-II selects 36 designs across two opposing quadratic objectives. The sail height, the hull and the formation show design parameters and scores. Sorted slots provide continuity as the population changes. |
| [06 · Six Below](https://gokayfem.github.io/forms-of-search/#watch/06)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/6.html) · [Scene](src/f6.js) | A (1+1) evolution strategy changes nine branch widths. Every ten trials the success rate changes the mutation scale. The accepted widths animate a sixfold crystal with a separately timed growth front. |
| [07 · A Third Signal](https://gokayfem.github.io/forms-of-search/#watch/07)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/7.html) · [Scene](src/f7.js) | NEAT evolves small feed-forward networks for XOR. Seven checkpoints across 189 generations supply connection weights and responses. The inputs cycle through four cases. Colours change with activation and the sign of a connection. The layout is keyed to this run. |
| [08 · Many Ways to Swim](https://gokayfem.github.io/forms-of-search/#watch/08)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/8.html) · [Scene](src/f8.js) | MOEA/D applies 25 weighting directions to the same objectives as film 05. Each group of nearby weights can share discoveries. Bell width, height and pigment encode the solution. The contraction and trailing motion have separate phases. |
| [09 · The Last Two Notes](https://gokayfem.github.io/forms-of-search/#watch/09)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/9.html) · [Scene](src/f9.js) | Evolutionary programming mutates 82 finite-state predictors. Five winning pitch sequences drive the pins and the score at one note every 375 ms. Accuracy climbs from 10 to 30 correct notes out of 32. |
| [10 · The Floating Sky](https://gokayfem.github.io/forms-of-search/#watch/10)<br>[Live shader](https://gokayfem.github.io/forms-of-search/players/10.html) · [Scene](src/f10.js) | NSGA-III uses 91 directions across three objectives. A matching pass pairs positions in objective space between rounds to keep motion legible. Width, lift and brightness suggest the spread of solutions. |

## Motion and shading

The moth in *After Rain* informed the timing study for the butterfly. In `src/fold.glsl`, span, wing pair and distance from the leading edge each delay the local wing angle. The wing sweeps and bends in three dimensions. In `src/f1.js`, the legs hold a contact point in world space, release in a staggered sequence and tuck under the thorax. The body follows the wing impulse. The camera tracks the slower flight arc independently of the wing beat.

`src/core.js` sets up the scene buffers, light view, reflected water view, shutter samples and controls. `src/atmosphere.glsl` samples light along each view ray. `src/post.glsl` handles focus, occlusion, highlights, grain and the final colour transform. The encoded versions accumulate multiple evaluations per output frame. Live playback takes one sample. A canvas supplies typography.

## Rebuild

The gallery uses the recorded JSON traces in `data`, the original stereo scores in `audio` and stills from the finished films. To build it locally, install Node.js 22 or later and Python 3, then run these commands from the project root.

```sh
npm ci
npm run site
```

Open `dist/index.html`. The gallery streams the rendered movies listed in [media.json](media.json). Every `dist/players/*.html` file works independently without a network connection. Append `?longtake` to the first player's URL to follow the uninterrupted camera move. The download button serves the self-contained players and source in `dist/Source.zip`.

The [Pages workflow](.github/workflows/pages.yml) rebuilds the site on pushes to main. Only the gallery, covers, credits, players and source archive go into that deployment. If a video moves, update its URL in `media.json`. To use locally rendered films in the gallery, run `LOCAL_FILMS=1 node build.cjs` after rendering.

### Render the masters

The capture uses Google Chrome with WebGL 2 and WebCodecs H.264 support, Python 3.12 and FFmpeg with ffprobe. The release was rendered on macOS.

To inspect stills or render the films, run the following from the project root. Use a drive with several GB of free space. The full set with its intermediate files can take over 8 GB.

```sh
WIDTH=960 SNAPS='[0,10,15.25,35,57]' node tools/render.cjs 1
SS=3 node tools/render.cjs 1 2 8
SS=2 node tools/render.cjs 3 4 5 6 7 9 10
python3 tools/finish.py
python3 tools/anthology.py
TAKE=1 WIDTH=3840 SS=3 node tools/render.cjs 1
python3 tools/flight.py
python3 tools/archive.py
```

The renderer writes local Annex B streams in `frames`. Finishing copies the encoded video, adds the matching score, authors the optional captions and extracts covers. The anthology joins the picture streams without another video encode. A separate audio pass joins sample-trimmed scores. The capture requires a working H.264 encoder at the requested resolution and frame rate. The browser and GPU affect fine details of the render.

### Recompute the populations and audio

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python tools/search.py
python tools/traces.py
python tools/score.py
node build.cjs
```

These commands replace the data and scores in the working copy. Keep the packaged files to preserve the exact release run. Changing the NEAT configuration or seed may change the network IDs, which need corresponding positions in `src/f7.js`. Changing the note sequence calls for rebuilding the ninth score too. The audio is synthesized with NumPy and SciPy.

### Check a build

```sh
python tools/audit.py dist/films
node tools/check.cjs
```

The audit requires local MP4s. It decodes every main film, checks its frame count, reports frame differences and writes contact sheets to `review`. The browser check opens the gallery, tests captions, plays the live scenes and steps each one by a frame.

## References and credits

- [After Rain](https://github.com/gokayfem/after-rain), [Winter Mail](https://github.com/gokayfem/winter-mail) and [First Song](https://github.com/gokayfem/first-song) informed the motion, lighting and shot design.
- [Shader Skills](https://github.com/gokayfem/shader-skills) at `6b5b79a` and [GLSL Studies](https://github.com/gokayfem/glsl-studies) at `fbd8580` provided shader references. See `src/lib` for the hash and tonemapping functions, their attribution comments and the third-party licence texts. AgX is by Troy Sobotka, with the polynomial fit by Benjamin Wrensch. The hash routines reference Jarzynski and Olano.
- Three.js supplies the WebGL scene layer. CMA, pymoo and neat-python implement the corresponding solvers. The remaining searches are in `tools/search.py` and `tools/traces.py`.

## Citation

If you use this repository in your work, please cite it using the BibTeX below or the [citation metadata](CITATION.cff). Please also cite any third-party work you use.

Repository maintained by [Gökay Aydoğan](https://www.researchgate.net/profile/Goekay-Aydogan-2) at [fal.ai](https://fal.ai) ([ORCID](https://orcid.org/0000-0002-2343-9433) · [gokay@fal.ai](mailto:gokay@fal.ai)).

<details>
<summary>📚 <i>BibTeX</i></summary>

```bibtex
@misc{aydogan2026formsofsearch,
  author       = {Gökay Aydoğan},
  title        = {{Forms of Search}},
  year         = {2026},
  howpublished = {\url{https://github.com/gokayfem/forms-of-search}},
  note         = {GitHub repository, fal.ai},
  url          = {https://github.com/gokayfem/forms-of-search}
}
```

</details>
