# Dusty Strings — Blue Hour
Based on dusty-strings-fixed revision 8017060. This copy is independent of the original checkout.

## Play
Open Dusty-Strings-Studio.html in a current browser. Choose New Career, then Record on Home. Use Songs to name songs or preview Auto-fill. Open Room to interact with the equipment, Schedule to allocate time, Team for direction, production costs and bookings. Select the week to see session notes and the ledger. Once finished, use Studio to choose your lead and release.

Saves use browser storage. An offline file and a hosted site have different storage. Keep a backup of existing saves before moving a career. The game never uploads saves.

## Development
Use Node 22 or later. Run npm ci, npm run dev, npm run typecheck and npm test. Run npm run build for the web distribution. Run npm run offline after the web build for dist/Dusty-Strings.html. Running the web build again replaces dist.
The production scheduler is in src/production.ts. The project interface is in src/components/drawers/StudioDrawer.tsx. Automatic estimates assume productive sessions. They will change with cuts, spending, bookings, light weeks, holds and events.

## Art
The six environments share a modeled desk. Each has a separate wide and portrait camera render. Detail images cover the writing desk, mic, mixing desk and master recorder. The interactive inspection mode still uses the lightweight real-time model.
The included Blue-Hour.blend is the final flagship setup. The instrument library and procedural set builder are in scripts/bluehour. Rebuild using Blender 5.3 from this directory.

    blender -b -P scripts/bluehour/render.py -- proof room-home voice
    blender -b -P scripts/bluehour/render.py -- all

The proof option writes smaller images into ../Proofs. The all option regenerates the 16 WebP plates in public/studio. The optional save argument writes the last scene to ../Blue-Hour.blend. The scene uses local Windows Ink Free and Courier New for tiny inscription details with fallback fonts on other machines. The pre-rendered game requires no Blender installation.
