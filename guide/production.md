# How the current studio makes an image

This records a working film pipeline. Related repositories below offer separate experiments. The private films and actors are kept outside the catalogue.

## A shot from story to projection

**How to Land a Whale** is a release-timing puzzle. A carriage stops before a red lip. The whale keeps swinging. Cutting from the carriage to a close-up too soon hides the cause of the successful shot, so the release and lip stay together. The scene uses one event clock for the mechanism, camera, foley and instruction. A second camera composes for phones.

| Stage | What actually runs | Observable result |
|---|---|---|
| Direction and stage | A timed script, a custom puppet rig, [Three.js](https://github.com/mrdoob/three.js) 0.187.0 objects, cameras, hierarchy and indexed geometry | The same time request returns the same pose after a seek. |
| Play | WebGL2 and custom GLSL for the interactive viewer. [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) 0.10.1 for spatial queries. The separate ride uses Three.js WebGLRenderer. | Select a surface and recover a face, actor and material. |
| Contact | [Rapier](https://github.com/dimforge/rapier) JS package 0.21.0 baked the blueberry spill. A separate fixed-step pendulum governs the whale. | Restart from the same input. Compare the release outcome at two sampling rates. |
| Materials | Original GLSL, physically based surface maps and environments from [Poly Haven](https://polyhaven.com/), seeded fibre placement | Compare a moving edge and a close-up. A still alone hides sparkling fibres. |
| Film | [ModernGL](https://github.com/moderngl/moderngl) drives OpenGL rasterization, four exposure samples and four-sample antialiasing at 30 fps | Separate 1920×1080 and 1080×1920 compositions. Preserve pause lengths across both. |
| Sound | [Kokoro](https://github.com/hexgrad/kokoro) synthetic speech, original music and effects. A speech envelope drives small facial motions. | Check jaw closure and eye focus in real time. The amplitude proxy cannot distinguish a closed lip from an open vowel of similar loudness. |
| Export | [FFmpeg](https://ffmpeg.org/) plus decode checks and picture and sound reviews | Inspect timing, loudness, dialogue, joins, captions and the last frame. |

The production path does not yet simulate multiple scattering in fur, render full global illumination or solve facial articulation from phonemes. A heavy mesh can still have a weak silhouette. In *Captain Pudding* the recorded stage had 1,338,676 mesh triangles, 1,703 parts and 1,109,168 tuft instances. Those counts describe different units. Multiplying them is meaningless.

## A surface ledger that survives animation

Use a versioned geometry table. Each instance records a local-to-world matrix, geometry ID, material group range, actor, pivot, draw mode and visibility interval. A mesh revision stores its units, draw index, attribute buffers, UV sets, tangent convention and any parent-face mapping after simplification. Each material records its shader revision, texture identifiers and checksums, UV transforms, colour handling, alpha behaviour and roughness range. Store the deformed state or the inputs required to regenerate it.

At a shutter sample, unproject the pixel, hit the evaluated geometry and retain the instance, face and barycentric weights. For a standard indexed triangle list, the three index entries beginning at three times the face index identify the vertices. Match the offset to the material's draw group. Interpolate the UV and normal, then apply texture transforms and normal mapping. Record the actual lighting and lens. Instancing, draw ranges, skinning and vertex displacement need their own mapping. A BVH built from the original CPU positions cannot reconstruct arbitrary GPU deformation.

A shaded pixel may combine coverage from several samples, transparent objects, a reflected scene and post-processing. Preserve an unfiltered object-ID pass separately. Pair it with normal, UV, depth, roughness, albedo and lighting views when available. A face pick answers a narrower question than full light transport.

## Experiments worth running

- [Three.js walk](https://threejs.org/examples/#webgl_animation_walk) and [upstream source](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_animation_walk.html). Carry normalized cycle phase across a walk-to-run transition. Use public animation APIs. Direct the feet and camera separately. Test diagonal motion and a rapid reversal.
- [React Three Fiber](https://github.com/pmndrs/react-three-fiber) and [Drei](https://github.com/pmndrs/drei). Useful candidates for a React editing interface. Retain a deterministic shot clock below the component tree.
- [Takram](https://github.com/takram-design-engineering/three-geospatial), [EZ Tree](https://github.com/dgreenheck/ez-tree), [CSG](https://github.com/gkjohnson/three-bvh-csg) and [postprocessing](https://github.com/pmndrs/postprocessing). Present in the wider development environment. Their presence alone tells us nothing about the current film's pixels.
- [Three.js GPU path tracer](https://github.com/gkjohnson/three-gpu-pathtracer). Use a small reference crop to judge bounce, shadow leakage and roughness. Compare after matching exposure, environment, scale and colour transform.
- [Kenney racing starter](https://github.com/KenneyNL/Starter-Kit-Racing), its [Three.js port](https://github.com/mrdoob/Starter-Kit-Racing) and [Crashcat](https://github.com/isaac-mason/crashcat). Inspect how the two versions separate steering, vehicle response and camera motion. Keep the original artwork, route and rules for a new game.
- [Polygonjs](https://github.com/polygonjs/polygonjs) has a v1 maintenance notice. Record which generation an existing example targets before taking a dependency. Compare [Threepipe](https://github.com/repalash/threepipe) for a plug-in based viewer.
- [Babylon.js](https://github.com/BabylonJS/Babylon.js). Test the inspector, animation and physics integration on a real scene. Record the physics backend separately. A rank on one browser cannot establish an engine-wide speed advantage.

For tool selection and reuse, see [the directory](https://github.com/Amarel-Taylor-Scott/creative-technology-directory) and [studio skills](https://github.com/Amarel-Taylor-Scott/creative-production-skills).
