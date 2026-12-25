# New Orleans | Crescent Bend

Open Explore-New-Orleans.cmd on Windows or select Content/NewOrleans in MusicCity.uproject with UE 5.9. Press Play in Selected Viewport and click inside. NashvilleCity2025 remains the default map.

WASD walks and the arrows turn. Press 1 for Gallery Row, 2 for Second Line Social, 3 for the river and M for mute. The original 32-second brass recording grows louder as you approach the stage.

This prototype has 14 original storefronts, static musicians and an outdoor walking route. It uses editor Python and has no browser version or enterable rooms.

## Source files

- Content/NewOrleans.umap references Content/Crescent. Keep those package paths together.
- Content/Python/init_unreal.py registers bend_walk.py, which activates only in NewOrleans.
- Tools/NewOrleans/quarter.py generates Bend.fbx and palette.json with Blender 5.3. Tools/NewOrleans/SecondLine.wav is the original recording.
- Tools/NewOrleans/build.py calls finish.py in Unreal Editor to replace the generated level and assets. Rebuild on a working copy only.
- Tools/NewOrleans/check.py runs in a dedicated rendering editor process via -ExecutePythonScript. It saves previews under Saved/NewOrleans/Preview, tests travel and audio controls, and closes that process.
