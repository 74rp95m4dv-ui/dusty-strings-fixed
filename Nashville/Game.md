# Explore Nashville

Open the game, start or resume a career and choose **Home → Explore Nashville**. Click a building or select **Places → Six Strings → Walk inside**. The map opens in the latest available era up to the career year, with 1990 as the earliest option. Select a year to see different tenants. Touring is optional and does not spend money or advance time. The exhibits tell the sample story of June Ellis.

- Walk with WASD or the phone direction pad. Drag to look or use arrow keys.
- Choose **Exit room** or press E to return to the map. **Back to career** closes the city.
- **Inspect room** has interactive details and works when WebGL 2 is unavailable.
- The 3D city view supports orbit and zoom. First-person walking is inside buildings.

## Building

Run npm install and npm run dev from the game root. The predev, prebuild and preoffline scripts build the city in public/city. Keep the city folder next to Dusty-Strings.html for offline play. Use npm run build for a web deployment.

The browser uses the Nashville map and 25 room designs exported from the MusicCity room generator. Blender 5.3 can regenerate the room geometry and collision grids from the repository root with the following command.

    blender -b --factory-startup --python-exit-code 1 --python Nashville/source/export_walk.py -- room=home90

Rebuild the city after changing source assets. The original standalone Nashville.html and the Unreal project are separate applications.

The Palace has a main floor, stage, balcony and lobby. Use the area buttons or V to switch areas. Walk up the illuminated side steps to reach the stage. The balcony is a separate viewing aisle. The other four expanded performance venues have floor and stage buttons.

After exporting the standard rooms, run the command again with halls appended after room=home90. Run python Nashville/source/test_halls.py to check the routes through the five venues. The Inspect room photographs use Unreal captures from Tools/room_views.py.
