# Explore Nashville

Open the game, start or resume a career and choose **Home → Explore Nashville**. Click a building or select **Places → Six Strings → Walk inside**. The map opens in the latest available era up to the career year, with 1990 as the earliest option. Select a year to see different tenants. Touring is optional and does not spend money or advance time. The exhibits tell the sample story of June Ellis.

- Walk with WASD or the phone direction pad. Drag to look or use arrow keys.
- Choose **Exit room** or press E to return to the map. **Back to career** closes the city.
- **Inspect room** has interactive details and works when WebGL 2 is unavailable.
- The expanded 3D city opens at night. Choose Walk to start on Lower Broadway. Drag to turn, use the phone pad or WASD to move, and tap the venue name or press E to enter. Use the floor buttons inside Broadway venues, or climb the stairs. Exit room returns to the street. City map returns to the aerial view.
- Choose a place and pick **Walk the street here** to start outside its door. On the street, N and P jump between venues.
- Bands, bartenders, dancers and guests are in the rooms, and people walk the streets. The speaker button turns the city sound on or off and remembers the choice on this device. It is separate from the career save.
- **Places → Visit New Orleans** or the bus at Union Depot opens Crescent Bend. Gallery Row, Second Line Social and River Walk are buttons at the top.
- The map icon switches to the original illustrated district. This smaller map is also the fallback when WebGL 2 is unavailable. The expanded outer neighbourhoods and Broadway businesses are shared across years, while the original downtown tenants change with each era.

## Building

Run npm install and npm run dev from the game root. The predev, prebuild and preoffline scripts build the city in public/city. Keep the city folder next to Dusty-Strings.html for offline play. Use npm run build for a web deployment.

The browser uses the Nashville map and 25 room designs exported from the MusicCity room generator. Blender 5.3 can regenerate the room geometry and collision grids from the repository root with the following command.

    blender -b --factory-startup --python-exit-code 1 --python Nashville/source/export_walk.py -- room=home90

Rebuild the city after changing source assets. The browser loads district.gz and grid.gz with the era model and loads each Broadway venue on demand. export_district.py uses Blender 5.3 with the original After Hours SourceArt folder as its final argument (AfterHours.blend and Study.json). The checked-in assets are ready to serve. MusicCity/Tools/export_city_grid.py samples the combined level in UE 5.9. The original standalone Nashville.html and the Unreal project are separate applications.

The Palace has a main floor, stage, balcony and lobby. Use the area buttons or V to switch areas. Walk up the illuminated side steps to reach the stage. The balcony is a separate viewing aisle. The other four expanded performance venues have floor and stage buttons. Every venue, shop, studio, office and home also has rooms behind the first one, and each Broadway bar has a back room. Walk through the doorways, use the room buttons or press V.

After exporting the standard rooms, run the command again with halls appended after room=home90. Run python Nashville/source/test_halls.py to check the routes through the five venues and into every added room.

## Shared with Unreal

The browser reads the same sources as the MusicCity project. Run these from the repository root after changing them, in this order, then build.

| Script | Run with | Makes |
| --- | --- | --- |
| export_walk.py | Blender | Room geometry, floor grids, room plans and the seat list in work/seats. suite_grid.py adds the rooms behind the first one. Add only=cafe,press for some rooms. home00, home10, lease and ridge10 are browser-only designs. |
| export_nightlife.py | Python 3 | nightlife.json. Room lights, bands, guests and walking routes. |
| export_district.py | Blender | The city, with the roofs and rear walls from broadway_roofs.py, and the Broadway rooms. Add rooms before the folder to export only the rooms. |
| export_bend.py | Blender | New Orleans, from Tools/NewOrleans/quarter.py. |
| export_sound.py | Blender | Compressed ambience in art/sound. |
| room_photos.cjs | Node | The Inspect room photographs, taken in the built city. Marker positions are in details.js. |

people.js is a port of gig.py and gig_mesh.py. The corner shop shows the pawnbroker sign in 1990 and 2000 and the record store sign from 2010.
