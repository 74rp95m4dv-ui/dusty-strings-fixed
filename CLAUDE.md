# Dusty Strings city projects

Branch `2` contains the current cities. Check the active branch and working tree before editing. Keep unrelated local changes intact.

- For Unreal Engine 5.9, read [MusicCity/CLAUDE.md](MusicCity/CLAUDE.md). The shared project is `MusicCity/MusicCity.uproject`. Open `/Game/NashvilleCity2025` for expanded Nashville or `/Game/NewOrleans` for Crescent Bend.
- For the phone and browser game, read [Nashville/Game.md](Nashville/Game.md). The live career iframe uses `Nashville/source/app.js`, `orbit.js`, `street.js`, `walk.js`, `people.js`, `sound.js`, and `bend.js`. The build script generates `public/city`. Editing the standalone Nashville.html or an Unreal level alone will not update the browser.
- Nashville's expanded browser view arrived in commit `f18bdbb`. The small illustrated map remains an optional view and WebGL fallback. New Orleans (Crescent Bend) opens from Places or Union Depot and lives in `Nashville/source/bend.js`.
- Build from the repository root with `npm run build`. Test Explore Nashville in a career, choose Walk, enter Tootsie's, switch to Rooftop, exit and return to the same career week.
