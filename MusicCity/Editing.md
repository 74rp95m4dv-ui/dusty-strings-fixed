# Dusty Strings • Nashville

For the combined 2025 city, see [Nashville City](NashvilleCity.md). The instructions below cover the original levels.

Extract the entire MusicCity folder. Open MusicCity.uproject in Unreal Engine 5.9. Allow shader compilation to finish. Use Play in Editor in the selected viewport. On VisitLive2025 or VisitLive1990, click a building and click again to enter. Use WASD to walk, the arrow keys to look around, E to step outside and Space to return to the city. See Interiors.md.

In the Content Browser open Visit2025 or Visit1990. Use File > Save Current Level As to keep a copy before editing. Keep Visit in the new level name and include the year for the camera script.

In the Outliner look under Nashville for parcels, Street detail for trim and lettering, Practicals for lamps, Atmosphere for lighting and Views for cameras. The numbered Overview camera is reused in Play. Material overrides live on the actors. Change them in Details or duplicate a finish in Content/Finishes before changing it.

The buildings are grouped into parcel meshes. SourceArt includes FBX files for geometry changes. Some adjoining shops share a parcel. Moving a building may require moving its signs and lights separately and updating its center, bounds and camera in Content/Python/places.py. Play in Editor uses the Python Script Plugin and Editor Scripting Utilities. This is an editor prototype. A standalone game needs runtime controls.

The Tools folder contains generation scripts. Opening the project does not require running them. Rebuilding can replace edited maps and assets.

## Live levels

NashvilleCity2025 opens by default. Select VisitLive2025 for the original guided tour. Open VisitLive1990 for the daytime version. Visit2025 and Visit1990 preserve the earlier scene. Press Play in the selected viewport to run the walkers and soundscape. Use Space to pull back to the city.

The Pedestrians folder contains one group per walker. Keep the Walker_ labels intact because the controller uses them to locate joints. Adjust navigation in Content/Python/footpaths.py and gait in Content/Python/stroll.py. Content/Python/streetmix.py controls the near and far sound levels. Content/Ambience contains four looping Sound Waves and three boot samples. SourceArt/Ambience contains the corresponding WAVs edited from original Sound recordings. The standing patrons baked into venue meshes remain static. Moving pedestrians are a separate layer.

For edits to walker counts, regenerate the live maps from Visit1990 and Visit2025 with Tools/life.py in a copy. Save manual changes first. Use Unreal's reference viewer before removing assets. Source WAVs are included, so use Reimport With New File if an original import path points outside the extracted folder.

## Shop landmarks

The upper storeys and rooftop signs that set the shops apart (the Blue saxophone, Verse coffee cup, Strings banjo and others) are separate actors in the Landmarks folder of both live maps. Tools/Rooms/city_landmarks.py has one function per shop and writes SourceArt/CityLandmarks.fbx in Blender 5.3 with -- room=strip halls. Tools/install_landmarks.py imports them and replaces the Landmarks folder in both live maps. The record shop's piece appears in 2025 and the pawn shop's in 1990. Run it on a copy. It also applies the night sky in Content/Finishes/M_NightSky.

## Collision fixes

VisitLive1990 and VisitLive2025 use the corrected Palace meshes in Content/Entrances. The earlier levels retain their original Palace. Static scenery used by the live levels uses Use Complex Collision As Simple. Shared mesh collision applies in any map that uses the asset. Walkers choose destinations on the sidewalk network, cross at marked corners and yield to one another. They do not block the player. Rebuild the pavement data after adding obstacles.

Tools/clearance.py checks source meshes in Blender against the pedestrian paths and camera approaches. It uses the original parcel transforms. SIGHT entries identify objects along the view toward a building, including its own signs and canopies. Review the corresponding camera when changing the layout.

Tools/final_test.py runs the Unreal checks and Play in Editor tests in an unattended editor session. Use a separate editor process for the tests because the script closes that session on completion. Tools/collisions.py without -FixWorld is a read-only check. With -FixWorld it resaves the live maps, resets walker starting positions, and applies mesh collision. Tools/palace.py and Tools/replace_palace.py regenerate the theater geometry from the original city export and replace it in the live maps. These are build tools and are unnecessary for opening or playing.

## Streetlight repair

The VisitLive maps use Content/Fixtures for the corrected lamps, street signs, traffic signals and affected parcels. No additional installation is needed. The lamp and signal assemblies span multiple meshes because they use different material sets. For layout changes edit the dimensions in Tools/fixtures.py, regenerate the fixture FBXs with Blender and reimport with Tools/install_fixtures.py on a project copy. The installer replaces the related live actors' meshes, saves both maps and captures corner views. Reapply it after regenerating the live maps from scratch. The earlier Visit, District and Nashville studies retain their original layout.

## Editing the crowd

VisitLive1990 has 32 walkers and VisitLive2025 has 38. In the Outliner, expand Pedestrians and a Walker folder. Part 0 contains the head, torso and accessories. Parts 1 and 4 are sleeves, 2 and 5 are thighs, and 3 and 6 are footwear. Change colors through the component material overrides using Content/Fashion. Keep the Walker labels intact for Play. SourceArt/Wardrobe.json lists the 24 body designs in Content/Fine/Neighbors. Content/Python/stroll.py controls stride, movement and posture. The existing footsteps follow the same pace.

Patron details is a single decorative mesh for the stationary customers in each era. Their underlying bodies are joined into the venue geometry. Moving a venue with people in it requires updating the corresponding coordinates in SourceArt/Patrons1990.json or Patrons2025.json and rebuilding the details.

To rebuild on a project copy, run Tools/wardrobe.py through Blender, then Tools/install_neighbors.py in a separate unattended Unreal editor session. This replaces walker meshes and colors, updates Patron details, saves both live maps and renders previews. The cast lineup is staged for the camera after saving and does not affect Play.

## Signs and building details

The VisitLive levels use three meshes per era in Content/Signwork. Fronts_Shopfronts contains the shop panels, window signs and upper floors. Fronts_BoxOffice contains theatre frames, pavement boards and entrance details. Fronts_Typography holds their lettering. These are grouped meshes, so moving one shop in Unreal requires separating its details first.

For poster edits, change the copy list in Tools/individual_fronts.py. Each entry sets the headline, second line and illustration. The identity function controls the eight storefronts. Run Blender in background with --python Tools/individual_fronts.py -- 1990 and repeat for 2025. This uses the Windows fonts named in the script and writes SourceArt/Signs1990.fbx and Signs2025.fbx. Keep Tools/fronts.py and Tools/ornament.py as geometry dependencies.

On a project copy run Tools/install_signs.py in a separate unattended Unreal editor process to reimport both sets, update the three Fronts actors per live level and save. The script takes preview images and closes the editor session. Opening the supplied live maps requires no rebuild.

## Pedestrian navigation

Both VisitLive maps start the crowd on sidewalks. Play in Editor randomizes destinations and speed. Walkers take short local trips and longer trips between blocks, briefly pause at destinations and choose new ones. They plan around scenery on a grid sampled at 33.75 cm intervals. A local search lets them pass or retreat when another pedestrian blocks a narrow section. Distance traveled drives the leg animation and footsteps. Stationary venue customers are part of the original building artwork.

After editing street geometry, run Tools/bake_pavement.py in a separate Unreal editor session using -ExecutePythonScript. This uses Play in Editor capsule traces to update Content/Python/pavement1990.json and pavement2025.json. Restart the editor to reload the data. Tools/test_streets.py checks the live crowd and entry to The Verse in each era. Add -SaveSpawnPoints only to update the saved starting poses on both maps. These scripts close the editor session when done.

Run Tools/test_footpaths.py with Python 3.13 to simulate six minutes of pedestrian traffic in both eras without launching Unreal.
