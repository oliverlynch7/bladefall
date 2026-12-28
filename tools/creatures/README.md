# Bladefall combat models

The browser reads the committed files in public/3d/enemy-assets/sculpt. Run `node check.cjs` from this directory to validate bind order, sided weights, triangle budgets and file bounds without dependencies.

## Rebuilding assets

Use Node 22 or later and Python 3.12. Install the repo's harness dependencies for RoundedBoxGeometry. The build uses the game's own Three.js module. In an isolated Python environment and with a temporary npm prefix, run these commands from tools/creatures.

```powershell
python -m pip install numpy scipy scikit-image fast-simplification
$deps = Join-Path $env:TEMP bladefall-creature-build
npm install --prefix $deps --no-save esbuild@0.25.5 meshoptimizer@0.24.0
$env:NODE_PATH = Join-Path $deps node_modules
python bodies.py
python fauna.py
python familiars.py
python portraits.py
python wildboar.py
python ox.py
node build.cjs
node check.cjs
```

The Python scripts produce intermediate surfaces in the ignored cache directory. Set SCULPT_CACHE to use a different scratch directory. To iterate on one model after generating the surfaces, use `node build.cjs archer`. Review changes to the baked files before staging. When replacing models, bump the fetch query in creature-cast.js and refresh its import map entry. The cast and Crownfall share a single module. The query does not change the key in the source cache.

The fauna and portrait fields supply species bodies and faces. The bake applies contact shading from neighbouring parts and fits the three distance budgets. For journal images use the browser function in portrait-render.mjs on a blank page under /3d/ with the game's Three import map. Pass the existing portrait basenames except dummy, which remains a prop. Each result is a base64 WebP for the matching file in bestiary-portraits. Pass the pet_ keys to the same renderer for transparent companion art in icons/pets. Keep the pet_ prefix.

## Runtime

Each gzip stream holds a one-line JSON header and three meshes in descending resolution. A vertex holds three signed 16-bit coordinates, three signed normal bytes, three color bytes and four pairs of bone indices and byte weights stored in separate groups. Indices are unsigned 16-bit. Multi-byte values are little-endian.

The browser decodes the smallest mesh first, shares geometry and clip templates, and gives individual actors their own skeletons and materials. Use creature-motion.js for joint animation and creature-cast.js for selecting details and encounter poses. Gameplay owns movement, damage and timing. The Storm Coast Hydra uses a continuous procedural neck for each independently targeted head in hydra-art.js. The practice dummy remains a training prop.
