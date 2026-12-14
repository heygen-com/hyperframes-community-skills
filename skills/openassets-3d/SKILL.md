---
name: openassets-3d
description: >
  Add deterministic, photoreal, pure-TypeScript Three.js / WebGPU 3D assets
  from OpenAssets-3D (smartphones, laptops, AI chips, server racks, 3D charts,
  network globes, drones, studio cycloramas, camera dolly rigs) into HyperFrames
  compositions without binary .glb blobs. Trigger on: "3D product reveal",
  "3D device in HyperFrames", "3D bar chart", "Three.js asset",
  "procedural 3D prop", "OpenAssets-3D", "openassets".
---

# OpenAssets-3D for HyperFrames

Install self-contained, frame-deterministic procedural Three.js / WebGPU 3D
assets into a HyperFrames project via **`OpenAssets-3D`** — the flagship 3D
registry in the `OpenAssets` open-source family (MIT-licensed, 20 assets across
7 categories, 1.1–3.5 KB gzipped per asset, zero external `.glb` or texture
binaries).

## When to use / when not to use

- **Use for**: Product launch films (phones, laptops, headphones, mechanical
  keyboards, fintech metal cards), AI/cloud explainers (AI tensor chips, server
  racks, 3D microservice topologies, network arc globes), 3D data charts,
  architectural plinths, drones, rovers, and studio cycloramas rendered
  deterministically inside HyperFrames HTML/Three.js scenes.
- **Do NOT use for**: Photoreal organic human/character animation, scanned
  photogrammetry environments, or projects that already mandate an external
  `.glb` CAD file supplied by the user.

## Required inputs, tools, dependencies, and credentials

- **Inputs**: Asset slug (or category/keyword query) and target output directory
  inside the HyperFrames project (e.g. `src/3d/openassets-3d`).
- **Tools & runtime**: Node.js 20+ (`npx`), and `three` (`>=0.180.0`) in the
  target HyperFrames composition.
- **Credentials & cost**: None. All assets and CLI/MCP operations are free,
  open-source (MIT), and require no API keys, accounts, or paid services.

## Network calls, file changes, and side effects

- **Read-only network calls**:
  - `npx -y @whytan/openassets-3d@0.3.0 ...` downloads the pinned `0.3.0`
    open-source package from npm (`https://www.npmjs.com/package/@whytan/openassets-3d`,
    source at `https://github.com/WhyTan00/openassets-3d`) and installs its
    runtime dependencies from the npm registry.
  - Optional static index lookup fetches public read-only files from
    `https://whytan00.github.io/openassets-3d/llms.txt` or `registry.json`.
  - No user data, prompts, or local files are ever uploaded.
- **File changes**:
  - `add <slug> --out <dir>` writes only `<dir>/<slug>.ts` and minimal helper
    modules under `<dir>/_core/` (`types.ts`, `deterministic.ts`, `geometry.ts`,
    `materials.ts`, `studio.ts`, `index.ts`).
  - Does not modify existing project files outside `<dir>`.

## Workflow

### 1. Discover matching assets (ranked Tier S > A > B)

Run the pinned CLI (zero local clone required):

```bash
npx -y @whytan/openassets-3d@0.3.0 list
npx -y @whytan/openassets-3d@0.3.0 list --tier S --category devices
npx -y @whytan/openassets-3d@0.3.0 list --query "bar chart"
```

Or connect the read-only stdio MCP server (`openassets-3d-mcp`, exposing
`search_assets`, `get_asset`, `fetch_asset`, `list_taxonomy`):

```json
{
  "mcpServers": {
    "openassets-3d": {
      "command": "npx",
      "args": ["-y", "@whytan/openassets-3d@0.3.0", "mcp"]
    }
  }
}
```

### 2. Copy standalone source into the HyperFrames project

```bash
npx -y @whytan/openassets-3d@0.3.0 add flagship-phone --out src/3d/openassets-3d
```

### 3. Wire deterministic frame seeking in HyperFrames

Every asset implements the `SceneAssetFactory` contract (Y-up, grounded at
`y = 0`, L1/L2 normalized to `1m`, strictly deterministic `update(time, progress)`
with zero `Math.random()` / `Date.now()` / `requestAnimationFrame()`):

```ts
import * as THREE from 'three';
import flagshipPhone from './3d/openassets-3d/flagship-phone.js';
import { createStudioRig } from './3d/openassets-3d/_core/index.js';

const durationSec = 5.0;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1920, 1080);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.05, 50);
camera.position.set(1.14, 0.66, 1.65);
camera.lookAt(0, 0.5, 0);

const studio = createStudioRig('apple-keynote');
scene.add(studio.group);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromEquirectangular(studio.envEquirect).texture;
scene.background = new THREE.Color(studio.preset.background);

const phone = flagshipPhone.create({
  bodyColor: '#8d9299',
  accentColor: '#38bdf8',
});
scene.add(phone.group);

// Bind directly to HyperFrames frame/time seek clock
export function seekTo(timeSec: number) {
  const progress = Math.max(0, Math.min(1, timeSec / durationSec));
  phone.update(timeSec, progress);
  renderer.render(scene, camera);
}
```

### Expected outputs

- Self-contained TypeScript asset source in `<out>/<slug>.ts` and `<out>/_core/`.
- Deterministic, repeatable Three.js frames for any timestamp `timeSec` when
  HyperFrames seeks and encodes the composition via FFmpeg.

## Verification

1. Confirm the copied files exist and import cleanly with only `three`:
   ```bash
   ls src/3d/openassets-3d
   ```
2. Verify determinism by calling `seekTo(2.2)` -> `seekTo(0)` -> `seekTo(2.2)`
   and confirming identical visual output and zero browser console errors.
3. Optional interactive preview of all 20 assets (including Realtime PBR vs.
   WebGPU Path-Traced studio): https://whytan00.github.io/openassets-3d/
