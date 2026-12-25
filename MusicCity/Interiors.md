# Nashville • Entering buildings

For the combined 2025 city, see [Nashville City](NashvilleCity.md). The instructions below cover the original levels.

Open MusicCity.uproject in Unreal Engine 5.9. Choose Play in the selected viewport. Click a building from the city view. Click again anywhere in the viewport or press **E** or **Enter** to go inside. You can do this while the camera moves. Try Six Strings first.

| Control | Action |
| --- | --- |
| W S | Walk forward or backward |
| A D | Sidestep |
| Arrow keys | Turn or look up and down |
| V | Go to the next room or area |
| E or Enter | Return to the building exterior from anywhere inside |
| Space or right click | Return to the city overview |

Open VisitLive2025 for the original downtown tour. Open VisitLive1990 in the Content Browser for the earlier city. Both live maps have 18 furnished interiors. Union Green is an outdoor bandstand. Every interior has three to six rooms joined by real doorways, so you can walk through the whole place or press V to jump. The earlier non-live maps retain the exterior tour.

The home, pawn shop / record store and freight warehouse / Ridgeline studio change with the era. The rooms are separate 3D spaces below the streets. The camera switches between them and the exterior, so you can keep using the original building meshes. The doors are decorative. The tour uses Python in Play in Editor and requires the editor.

## Editing

Find each room and its lights under Interiors in the Outliner. Select an Interior actor and press F to focus. The mesh uses complex collision. The tour sweeps a capsule through the room and keeps the camera at a fixed eye height. Keep room positions in sync with Content/Python/rooms_nav.py.

Tools/Rooms/interiors.py builds SourceArt/Suites.fbx in Blender 5.3 using the Nashville room designs. Run Blender in background with --python Tools/Rooms/interiors.py -- room=home90 from the project directory. Tools/install_rooms.py reimports the meshes and replaces the generated Interiors folders in both live levels and NashvilleCity2025. Commit first, because it saves those maps. Tools/test_rooms.py runs Play in Editor checks. Tools/room_views.py captures a sample of entry views. Each Unreal script closes its own session. Use a dedicated editor process.

The first room of each place has a design function in Tools/Rooms/looks.py. The rooms behind it are in homes.py, studios.py, offices.py and shops.py, with the venues' rooms in annexes.py. parts.py holds their furniture and suites.py joins them. A suite() line lists each room's outline and doorways. Doorways are cut through walls and trim on their own, and stand() sets the arrival point. The generator writes the outlines, arrival points, doors and lamps to Content/Python/suites, which the Unreal walk, the installer and the browser all read. Tools/Rooms/preview.py photographs a place in Blender and checks that every room can be reached (only=cafe plan to=folder). Shared floors, wall finishes, ceilings and props are in finishes.py, and the first room's lights are in room_lights.py. Material slots named Paint_<hex> with _lit, _metal or _gloss become instances of /Game/Interiors/M_Interior on import.

Tools/survey_rooms.py photographs the rooms (-Year=2025 -Out=folder -Only=Rose,Blue). Tools/test_interiors.py -Year=2025 or 1990 checks every entrance, a walk into every room, stage stairs, V views and exit.

## Performance venues

The Palace, The Stag, The Rose, Blue Hour and River Queen have independent floor plans. Press V to change areas. The Palace cycles through the main floor, stage, balcony and lobby, then backstage, two dressing rooms, the family room and the hall of fame. You can also walk from the center aisle to either staircase, climb onto the stage and walk behind the curtain. The balcony has its own viewing aisle accessed with V.

The hall generator uses Tools/Rooms/stages.py for each venue's design, halls.py for the Palace architecture and Content/Python/venue_plan.py for floor plans and lights. Keep the floor plan in step with the stage and stairs. Run Blender 5.3 with --python Tools/Rooms/interiors.py -- room=home90 halls to generate SourceArt/Halls.fbx. Run Tools/install_rooms.py with -InstallHalls in a dedicated editor session. The installer replaces these five venues and their lights on the same maps. Use -AllRooms to reimport every room and venue in one session. Tools/test_rooms.py checks every area and the climb up the Palace steps.
