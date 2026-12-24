# Nashville • Entering buildings

Open MusicCity.uproject in Unreal Engine 5.9. Choose Play in the selected viewport. Click a building from the city view. Click again anywhere in the viewport or press **E** or **Enter** to go inside. You can do this while the camera moves. Try Six Strings first.

| Control | Action |
| --- | --- |
| W S | Walk forward or backward |
| A D | Sidestep |
| Arrow keys | Turn or look up and down |
| V | Switch areas inside a performance venue |
| E or Enter | Return to the building exterior from anywhere inside |
| Space or right click | Return to the city overview |

VisitLive2025 opens by default. Open VisitLive1990 in the Content Browser for the earlier city. Both live maps have 18 furnished interiors. Union Green is an outdoor bandstand. The earlier non-live maps retain the exterior tour.

The home, pawn shop / record store and freight warehouse / Ridgeline studio change with the era. The rooms are separate 3D spaces below the streets. The camera switches between them and the exterior, so you can keep using the original building meshes. The doors are decorative. The tour uses Python in Play in Editor and requires the editor.

## Editing

Find each room and its three lights under Interiors in the Outliner. Select an Interior actor and press F to focus. The mesh uses complex collision. The tour sweeps a capsule through the room and keeps the camera at a fixed eye height. Keep room positions in sync with Content/Python/rooms_nav.py.

Tools/Rooms/interiors.py builds SourceArt/Suites.fbx in Blender 5.3 using the Nashville room designs. Run Blender in background with --python Tools/Rooms/interiors.py -- room=home90 from the project directory. Tools/install_rooms.py reimports the meshes and replaces generated Interiors folders in both live levels. Run only on a copy. Tools/test_rooms.py runs Play in Editor checks. Tools/room_views.py captures a sample of entry views. Each Unreal script closes its own session. Use a dedicated editor process.

## Performance venues

The Palace, The Stag, The Rose, Blue Hour and River Queen have independent floor plans. Press V to change areas. The Palace cycles through the main floor, stage, balcony and lobby. You can also walk from the center aisle to either staircase, climb onto the stage and walk behind the curtain. The balcony has its own viewing aisle accessed with V.

The hall generator uses Tools/Rooms/halls.py and Content/Python/venue_plan.py. Run Blender 5.3 with --python Tools/Rooms/interiors.py -- room=home90 halls to generate SourceArt/Halls.fbx. Run Tools/install_rooms.py with -InstallHalls in a dedicated editor session on a copy. The installer replaces these five venues and their lights on both live maps. Tools/test_rooms.py checks every area and the climb up the Palace steps.
