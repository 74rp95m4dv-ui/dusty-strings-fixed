# Lower Broadway at night

For the combined 2025 city, see [Nashville City](NashvilleCity.md). The instructions below cover the original levels.

Open Content/BroadwayWalkLevelsLive2025 in Unreal Engine 5.9 and press Play in the selected viewport. Click in the viewport so it receives keys. You start facing Tootsie's. The project opens on NashvilleCity2025 by default.

| Control | Action |
| --- | --- |
| W A S D, arrow keys | Walk and look |
| E or Enter | Enter or leave a business |
| N, P | Next or previous address |
| R, T (hold) | Guided walk up or down one floor. Release and hold again for the next. Start from the center aisle |
| F | Face the stairs |
| V | Change view |
| Space | Leave the building |

Fourteen businesses are open and twelve have upper floors, with 24 upstairs areas in all. Each also has a back room through a side door on the main floor, such as the bootmaker's workshop at Big Time Boots, the bull ring at Friends in Low Places and the duckpin lanes at AJ's. Layouts are approximations of the real venues.

## Editing

- Content/Python/strip_plan.py holds the addresses, room sizes, floors and stairs. The room generator and the walk controller both use it.
- Content/Python/broadway_walk.py is the walk controller. gig.py animates the people and gig_mesh.py models them. The people need the ProceduralMeshComponent plugin, which MusicCity.uproject enables.
- Every address has its own design. Tools/Rooms/broadway_fronts.py holds one function per street front, and Tools/Rooms/broadway_suites.py holds one per ground floor, upstairs room, gallery and rooftop. broadway_inside.py, upstairs.py and backdrops.py supply the shared shell, stairs and skyline. Tools/broadway.py builds the pavements in SourceArt/NightStrip.fbx.
- Tools/Rooms/build_broadway.sh runs them all in Blender 5.3 and writes SourceArt/BroadwayFronts.fbx and BroadwayRooms1 to 4.fbx.
- Tools/Rooms/backrooms.py holds the 14 back rooms and the bar and stage details. Their sizes and doors are in strip_plan.backs. Outlines and lamps are written to Content/Python/suites/bw<address>.json.
- Tools/Rooms/broadway_lights.py sets each room's light colors and strength.
- Tools/rig.py creates the character part Blueprint. Tools/populate.py starts from LowerBroadway2025, imports the rooms and fronts, and saves BroadwayWalkLevelsLive2025. Add -Parts=2,4 to refresh only those room files in both BroadwayWalkLevelsLive2025 and NashvilleCity2025, -Fronts for the street fronts too, or -Lights for only the lamps. Commit first, because it saves those maps.
- Tools/test_night.py checks every address, back room, floor, staircase and guided walk in Play. Tools/survey_broadway.py photographs the rooms (-Only=410,401 for some) and Tools/survey_fronts.py the street fronts. Each closes its own editor session.
