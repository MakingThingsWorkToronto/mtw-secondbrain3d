# Second brain in 3D

An independent Making Things Work experiment: https://secondbrain3d.makingthings.work/.

## Run

Node 24 or later, with no npm dependencies:

```sh
npm test
npm run dev
npm run build
```

The player runs on http://127.0.0.1:9100/. `npm run dev`, `npm run all`, `npm run studio` and the VS Code Run and Debug play button start both the player and an asset preview on port 9101. The asset preview serves the same static files; author by editing the sources or using Blender. Both ports are fixed. A foreign busy port stops startup, and Ctrl+C stops only this launcher's servers. Vercel serves the static `dist/` folder.

The original HTML, scripts, models and bundled licences are included. The Blender generator is in `blender/brain_build.py`; install Blender separately to regenerate geometry.

[All experiments](https://www.makingthings.work/experiments/).

## Regenerate the brain

Choose a new output version to preserve the supplied model:

```sh
blender -b --factory-startup -P blender/brain_build.py -- assets/versions/v2
node scripts/embed-brain.mjs assets/versions/v2/brain.glb assets/versions/v2/brain.embedded.js
```

After inspecting it, update the embedded-script URL in `index.html`. The included embedded asset also supports opening the page directly from disk.
