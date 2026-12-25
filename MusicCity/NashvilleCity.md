# Nashville City 2025

Open Explore-Nashville.cmd or MusicCity.uproject in Unreal Engine 5.9. The startup level is /Game/NashvilleCity2025. Choose Play in Selected Viewport and click inside the viewport. Allow time for shaders on first launch.

You start on Lower Broadway looking toward downtown. Walk straight to reach the central venues. Turn left at the river and follow the quay to the red iron bridge. Pass the parked truck on the left to reach the observation wheel. The two truss bridges and the new northern footbridge also cross the Cumberland.

| Control | Action |
| --- | --- |
| WASD and arrow keys | Walk and look |
| Hold Left Shift | Run outdoors |
| E or Enter | Enter the named business or return to the street |
| M or Space outdoors | Open the aerial map, then click a street or venue to travel. Press again to return |
| 1 to 6 outdoors | Broadway, downtown, iron bridge, East Bank, Midtown, north footbridge |
| N and P | Next or previous business, staying indoors if already inside |
| V indoors | Go to the next room, area or view |
| F on Broadway indoors | Face the stairs |
| Hold R or T on Broadway | Go up or down one floor from the entry or center aisle. Release and hold again for another floor |
| Space indoors | Exit to street |
| Escape | Stop Play |

There are 18 downtown interiors and 14 Broadway businesses, with 24 additional upstairs areas. Union Green is outdoors. Surrounding blocks are scenery. The expanded streets use the existing Nashville block designs. The grid spans roughly 459 by 313 metres, including the river. Vehicles and buildings obstruct movement. The street ends at the outside edge of the model.

This is an editor prototype. Entrances switch to furnished sets in the same level. Above-ground rooftop sets sit beyond the south boundary in the editor and appear during play when their building is occupied.

## Preservation and checks

VisitLive2025, VisitLive1990 and BroadwayWalkLevelsLive2025 remain separate selectable levels. The combined map reads its meshes from the same project. Keep the entire Content folder, including Python.

Tools/build_nashville.py builds the combined level from the two 2025 worlds and replaces only NashvilleCity2025. Run on a copy if you have edited the combined level. Tools/test_nashville.py checks movement, doors, crowd activity, manual stairs and guided climbs in Play in Editor. Tools/survey_city.py captures exterior views. Each script uses a dedicated UE 5.9 editor process with -ExecutePythonScript and closes that process. No rebuild is needed to play.
