# Find a technique from a bad frame

Start at [Three.js World](https://maniengine.com/threejsworld/#explore). For a small change with instant feedback use its [editable playground](https://maniengine.com/threejsworld/playground/). For independent comparisons, [Water](https://maniengine.com/threejsworld/work/c08-r0072), [Galaxy](https://maniengine.com/threejsworld/work/c01-r0190) and [Globe](https://maniengine.com/threejsworld/work/c28-r0003) make useful starting points. The questions below are our own tests. A gallery link leads to an example whose code and assets may have different authors.

| Guide | What to test |
|---|---|
| [Character motion](https://maniengine.com/threejsworld/technique/character-animation/) | Does the foot return to the same paving stone when changing direction? |
| [Collision and weight](https://maniengine.com/threejsworld/technique/physics/) | Can the landing compress a soft prop without crossing the floor? |
| [Material and light](https://maniengine.com/threejsworld/technique/materials-lighting/) | Does the reflected strip stay wide on enamel and sharp on polished metal? |
| [Water](https://maniengine.com/threejsworld/technique/fluid-simulation/) | At the bow, how far apart are the drawn crest and the sampled height? |
| [Sky](https://maniengine.com/threejsworld/technique/sky-volumetrics/) | Does fog grade the same tower the same way in adjacent shots? |
| [Terrain](https://maniengine.com/threejsworld/technique/procedural-terrain/) | Do silhouettes survive a tile boundary and a return trip? |
| [Flow](https://maniengine.com/threejsworld/technique/noise-flow-fields/) | Can a viewer see the source and direction of every puff? |
| [Distance fields](https://maniengine.com/threejsworld/technique/raymarching-sdf/) | Check the edge of a curved stamp at macro range. |
| [Fractals](https://maniengine.com/threejsworld/technique/fractals/) | Can you keep a legible foreground in front of a dense pattern? |
| [Transport](https://maniengine.com/threejsworld/technique/path-tracing/) | Use a small, clean reference crop to judge missing bounce and contact. |
| [Graphic finish](https://maniengine.com/threejsworld/technique/toon-npr/) | Does the ink weight stay consistent when the camera doubles its distance? |
| [Asset import](https://maniengine.com/threejsworld/technique/gltf-loaders/) | Re-import one rig and one transparent prop. Check scale and pivot. |
| [Repeated objects](https://maniengine.com/threejsworld/technique/instancing/) | Can one lamp flicker without duplicating a thousand draw calls? |
| [WebGPU and TSL](https://maniengine.com/threejsworld/technique/webgpu-tsl/) | Which node or compute pass actually needs this backend? |
| [Finishing](https://maniengine.com/threejsworld/technique/post-processing/) | Cut a bright lamp to black. Does an earlier image leak into the new one? |
| [Sound](https://maniengine.com/threejsworld/technique/audio-visualization/) | Does the accent land on the waveform peak and the same output frame? |
| [Captured space](https://maniengine.com/threejsworld/technique/gaussian-splatting/) | Can a near object pass behind the captured foreground edge? |
| [Map scale](https://maniengine.com/threejsworld/technique/maps-3d-tiles/) | Test a close-up, a skyline and a long navigation path for precision loss. |
| [Immersive](https://maniengine.com/threejsworld/technique/webxr/) | Test a real headset for scale, comfort and reach. |

## Widen the search

| Question | Start here | Continue here |
|---|---|---|
| Can I inspect the exact code? | [Three.js examples](https://threejs.org/examples/) | [Source](https://github.com/mrdoob/three.js/tree/dev/examples), [React versions](https://github.com/pmndrs/react-three-examples) |
| Is the technique tied to an engine? | [WebGL samples](https://webglsamples.org/) | [WebGPU samples](https://webgpu.github.io/webgpu-samples/), [GPU showcase](https://webgpu.com/showcase/) |
| Does an engine already ship the systems I need? | [Babylon community](https://www.babylonjs.com/community/) | [PlayCanvas projects](https://playcanvas.com/explore), [Godot assets](https://godotengine.org/asset-library/asset) |
| Can I adapt the pattern to a film? | [The Book of Shaders](https://thebookofshaders.com/) | [Three.js links](https://github.com/NzJulien/awesome-threejs), [Web shaders](https://github.com/owenob1/awesome-web-shaders) |
| How do other people organize the work? | [Creative coding](https://github.com/terkelg/awesome-creative-coding) | [Tools for games](https://github.com/ellisonleao/magictools), [cross-engine directory](https://github.com/Amarel-Taylor-Scott/creative-technology-directory) |

“Realistic” is hard to search. Instead try “foot skate” → “foot pinning” → “gait phase” → “stride warping” → “root motion IK”. Follow the issue where a technique failed. Rebuild the smallest failing condition using your own material. Record the exact package version, rendering backend, device, test input, licence and result. Check a fresh start and replay at a different frame rate.
