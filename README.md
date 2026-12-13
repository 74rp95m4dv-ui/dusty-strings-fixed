# Dusty Strings

A country and blues career simulator built with React and Vite. This edition runs an interactive Blender studio in WebGL 2 with an animated lightweight fallback.

## Play

Open the standalone Dusty-Strings.html in a desktop browser, or serve the web build from the root of a site. The game saves locally. Use the same browser profile and the same site address to continue a previous career. A downloaded file has separate browser storage, and moving or renaming the file may change the storage used by your browser. Keep your existing installation until you have verified your save.

Choose New Career, name your act and select Start Career. Choose Record, Start Recording and Auto-fill or enter your own track title. End the writing week to start the recording pass. The Home header and Studio show active reels, mixer lights and meters in the recording pass. Try Studio → Tape deck → Test transport outside recording. The meters are visual simulations. Settings and your device's reduced-motion preference both disable motion.

## Development

Use Node 22 or 24 and npm. Run these commands from the extracted directory.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run offline
```

The web build is in dist. The offline command writes dist/Dusty-Strings.html with embedded artwork, font files and notices. Run the offline command after any web build since Vite clears dist.

For browser tests, install the Playwright browser and run npm run test:e2e. The default phone profile uses WebKit. Set PW_CHANNEL to msedge or PW_BINARY to a Chromium executable path to use Chromium. To use an already-running server set PW_EXTERNAL_SERVER to 1 and PW_URL to its address.

## Studio artwork

The optimized files in public/studio ship with the source. To regenerate them with Blender 5.3, run the following from the project root.

```sh
blender -b --factory-startup -P scripts/studio.py
```

The renderer exports the camera projection to src/components/scene/projection.json. The same geometry aligns the moving reel spokes, VU needles and 24 mixer channels in the fallback.

## Interactive mobile studio

Serve the web build at the root of an HTTPS site and open it on your phone. Drag to orbit, pinch to zoom, and tap equipment to inspect it. Tap again to return, or choose Reset view. Studio also has labeled controls. Tap 3D on to switch to the lightweight version. Enable 3D restores the interactive room. This preference is stored separately from your career.

The phone title screen, Home and Studio use WebGL 2. On a desktop the interactive room is in Studio. The mobile renderer uses a compressed Z-up vertex and index buffer exported from Blender, with baked ambient occlusion and separate moving parts. The geometry is shared between views. The engine draws only when visible, on input and during playback. Browsers without WebGL 2 or gzip DecompressionStream use the lightweight version. Serve mobile.bin as a binary file without adding a Content-Encoding header for its internal gzip compression.

Rebuild the interactive model from the same scene with the following command.

```sh
blender -b --factory-startup -P scripts/studio.py -- mobile
```

 The room variants share a control surface, with different treatments for the home, garage and commercial studio tiers.

The save envelope, storage keys, simulation and economic rules are unchanged.

