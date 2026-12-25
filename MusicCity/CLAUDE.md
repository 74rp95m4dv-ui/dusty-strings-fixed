# Dusty Strings | MusicCity

This folder is the Unreal Engine 5.9 Nashville and New Orleans project inside the game repository. Work from here. The browser game is in the parent tree. Check git status before editing and keep unrelated work intact.

## Explore the world

- Read Editing.md and Interiors.md. Open MusicCity.uproject with UE 5.9. On Mason's PC the editor is at `%USERPROFILE%\Epic Games\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe`.
- The startup world is **Content/NashvilleCity2025.umap**. Use Explore-Nashville.cmd and read NashvilleCity.md. Play in the selected viewport, click to focus, walk with WASD, look with arrows and press M for the city map. E enters and exits businesses, V changes views and R/T guide you upstairs and downstairs.
- VisitLive2025 and VisitLive1990 preserve the original city tours. BroadwayWalkLevelsLive2025 preserves Claude's standalone Broadway. These are source levels for editing. The combined map includes the landmark additions, crowds, 18 downtown interiors, 14 Broadway businesses and 24 upper areas. Preserve those levels and their source art.
- For New Orleans, open **Content/NewOrleans.umap** in this same project or use Explore-New-Orleans.cmd. Read NewOrleans.md. Use 1, 2 and 3 to check the galleries, bandstand and river, then M to mute or restore the music.
- For browser work see ../CLAUDE.md and ../Nashville/Game.md. Check the browser export separately after Unreal changes.

## Find the implementation

- Content/Python/nashville_city.py connects broadway_walk.py, strip_plan.py, gig.py and tour.py. Tools/build_nashville.py rebuilds the combined level from the 2025 sources. Tools/test_nashville.py runs the combined Play in Editor checks.
- Content/Python/bend_walk.py controls New Orleans. Content/Crescent holds its assets. Tools/NewOrleans contains source geometry, original audio, build tools and a playtest.

- Content/Python/init_unreal.py and tour.py handle editor startup and the tour. places.py defines exterior locations. rooms_nav.py and venue_plan.py describe interiors and venues.
- footpaths.py, pavement*.json and stroll.py support moving pedestrians. Keep Walker_ actor labels intact. streetmix.py handles ambience.
- SourceArt holds source assets. Tools/Rooms contains Blender generators. Check script paths and dependencies before running them.

## Edit and verify

Use Unreal Editor or its Python API for binary .umap and .uasset files. Save a backup before rebuilding. Generation and import scripts can replace actors, maps and assets across both eras. Run those on a working copy. Opening the world requires no rebuild.

For a smoke test enter Six Strings, exit, then enter the Palace and cycle through all four areas with V. Repeat in the other era. Tools/test_footpaths.py checks pedestrians outside Unreal. Tools/test_rooms.py and Tools/test_streets.py are editor checks. Inspect them first and use a separate editor process because scripts may close the session.
