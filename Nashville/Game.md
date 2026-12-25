# Explore Nashville

Open the game, start or resume a career and choose **Home → Explore Nashville**. Click a building or select **Places → Six Strings → Walk inside**. The map opens in the latest available era up to the career year, with 1990 as the earliest option. Select a year to see different tenants. Touring is optional and does not spend money or advance time. The exhibits tell the sample story of June Ellis.

- Walk with WASD or the phone direction pad. Drag to look or use arrow keys.
- Choose **Exit room** or press E to return to the map. **Back to career** closes the city.
- **Inspect room** has interactive details and works when WebGL 2 is unavailable.
- The expanded 3D city opens at night. Choose Walk to start on Lower Broadway. Drag to turn, use the phone pad or WASD to move, and tap the venue name or press E to enter. Use the floor buttons inside Broadway venues, or climb the stairs. Exit room returns to the street. City map returns to the aerial view.
- The map icon switches to the original illustrated district. This smaller map is also the fallback when WebGL 2 is unavailable. The expanded outer neighbourhoods and Broadway businesses are shared across years, while the original downtown tenants change with each era.

## Building

Run npm install and npm run dev from the game root. The predev, prebuild and preoffline scripts build the city in public/city. Keep the city folder next to Dusty-Strings.html for offline play. Use npm run build for a web deployment.

The browser uses the Nashville map and 25 room designs exported from the MusicCity room generator. Blender 5.3 can regenerate the room geometry and collision grids from the repository root with the following command.

    blender -b --factory-startup --python-exit-code 1 --python Nashville/source/export_walk.py -- room=home90

Rebuild the city after changing source assets. The browser loads district.gz and grid.gz with the era model and loads each Broadway venue on demand. export_district.py uses Blender 5.3 with the original After Hours SourceArt folder as its final argument (AfterHours.blend and Study.json). The checked-in assets are ready to serve. MusicCity/Tools/export_city_grid.py samples the combined level in UE 5.9. The original standalone Nashville.html and the Unreal project are separate applications.

The Palace has a main floor, stage, balcony and lobby. Use the area buttons or V to switch areas. Walk up the illuminated side steps to reach the stage. The balcony is a separate viewing aisle. The other four expanded performance venues have floor and stage buttons.

After exporting the standard rooms, run the command again with halls appended after room=home90. Run python Nashville/source/test_halls.py to check the routes through the five venues. The Inspect room photographs use Unreal captures from Tools/room_views.py.
