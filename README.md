# Three.js Studio Atlas

A working reference desk for directing a film, designing a procedural set and building a game in the same world. Start with a problem you can see in a frame. Open an upstream example. Keep the intervention small enough to evaluate.

**December 2026** · [8,683 repositories](data/projects.csv) · [622 official Three.js examples](guide/examples.md) · [19 technique pages](data/techniques.csv) · [247 curated trials](https://github.com/Amarel-Taylor-Scott/creative-technology-directory) · [Evidence and limits](guide/records.md)

[Shot and systems guide](guide/production.md) · [Find a technique](guide/discovery.md) · [Run the experiments](https://github.com/Amarel-Taylor-Scott/threejs-scene-lab)

## Search the snapshot

Download [Studio-Atlas.html](Studio-Atlas.html) and open the file locally in a modern browser. The interface, diagram and data fit in one self-contained file. GitHub's file view can show a size warning. Use **Download raw file** to get a copy.

![Desktop view of the catalogue, subject filters and evidence panel](guide/desktop.png)

Press `/` to start a search. Try **walk**, **three.js**, **softbody**, **explainer** or the name of a project. The **Related terms** toggle expands a query through a short subject dictionary. Switch it off for literal matches. The first filter narrows the results to production, checked-out source, trials, licence review and other evidence groups. Filter and export without installing code. The **Shortlist** is private to this browser. Browser storage for local files varies, so export the shortlist to keep it. External references open online.

The checked file is 3,337,523 bytes. SHA-256 is `cdc1356efe708d5dec6e45bfc80bf1f4a57c499421c966f57a54bccc8f7bc4a2`. To rebuild or check it, use Python 3.10+ at the repository root.

```sh
python3 tools/catalogue.py --html build/Studio-Atlas.html
python3 tools/catalogue.py --check --html Studio-Atlas.html
```

Optional browser tests use Playwright with Chromium. [Five viewport checks](guide/browser-checks.jsonl) exercised offline search, result filtering, the walk example, detail navigation, bookmarking, persistence and CSV export. Supply the executable path on your machine or omit `--browser` for Playwright's configured Chromium.

```sh
python3 tools/browser_check.py Studio-Atlas.html --browser /usr/bin/google-chrome
```

## Where to start

| What needs work | First source | Decision |
|---|---|---|
| A foot moves after it lands | [Walking](https://threejs.org/examples/#webgl_animation_walk) | Measure the distance a planted sole slips when changing speed. |
| A brushed surface looks like plastic | [Three.js physical materials](https://threejs.org/docs/pages/MeshPhysicalMaterial.html) | Hold illumination still. Change roughness, then fibre direction. |
| A wave passes through the boat | [Three.js water](https://threejs.org/docs/pages/Water.html) | Use one sampled surface for the waterline and the hull. |
| A world feels repetitive | [Geometry Nodes](https://docs.blender.org/manual/en/latest/modeling/geometry_nodes/index.html) | Vary density by slope, moisture and path access. Save the seed. |
| Dialogue feels timed to the subtitles | [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) | Mark jaw closures by ear and compare to an envelope-driven mouth. |
| A game needs a richer engine | [Babylon.js Playground](https://playground.babylonjs.com/) | Compare a real interaction with the same objects, resolution and timing. |

This index joins earlier studio research and new searches by numeric project ID. The GitHub lookup checks identity and licence metadata. A successful lookup carries no execution or reuse claim. Keep private inputs, clips and chat history outside this repository.

## Refresh a few names

With Python 3.10 or newer and an authenticated GitHub CLI, run this from the project root.

```sh
printf '%s\n' mrdoob/three.js BabylonJS/Babylon.js > names.txt
python3 tools/refresh.py names.txt .cache/lookup.jsonl
```

The command uses GitHub GraphQL to check repository IDs, forks, the default branch, the last push date and GitHub's licence classification. It leaves the catalogue untouched. Use a new file for a new dated check or the same file with `--resume` after a partial check. Membership of a list is never a licence. See the [GitHub licence documentation](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) and the project's own terms before using code, art, audio, model weights or data.
