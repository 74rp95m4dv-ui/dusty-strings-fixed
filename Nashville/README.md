# Dusty Strings • Nashville

Open **Nashville.html** in a desktop browser. It contains the entire city study and needs no server. On a phone use a browser that runs JavaScript in local files. A file previewer may only show a blank page.

**Places → Follow June** follows eight stops from her first apartment in 1990 to the street dedication in 2025. Select the sign at the last stop to see the street-level render.

## Explore

- Drag the illustrated map. Zoom with the wheel or a pinch. The button between minus and plus fits the city. Select a building directly or open Places and search by name or activity.
- Step inside and use the gold plus signs to inspect objects. Closed rooms allow a preview. The vacant pawn shop has a lease notice. Esc steps back.
- Select 1990, 2000, 2010 or 2025 to compare a sample career. On desktop you can keep a place open as you change years. Season and time controls are under the clock. Cycle time advances between noon, dusk and night.
- **3D view** uses local WebGL 2. Drag to orbit, Shift-drag or use two fingers to pan. Arrow keys turn the model. Press 0 to reset. The moving vehicles and pedestrians are illustrative. The rendered map has more detailed seasonal artwork. A modern browser and hardware acceleration are recommended.
- The 19 locations and 26 cutaway scenes use fictionalized, compressed geography. Building ownership and June’s success are examples. Hours, contracts and actions are mockups. Home upgrades illustrate increasing wealth on this particular timeline. No gameplay, saves, audio, purchases, or other cities are connected.

## Design handoff

| Place | Later gameplay connection |
| --- | --- |
| Apartment 3B and later homes | Home, rest, songbook, collection and wealth |
| Dottie Mae Sounds, Smokehouse | Studio selection, arrangement and recording |
| The Verse, Paper Moon | Music Row writing partners, demos and publishing |
| Big Wheel, Hard Country, Booking Line | Office offers, representation, label terms and touring |
| WDST, Six Strings, Second Chance / Side B | Promotion, gear and catalog |
| Rose, Stag, Blue Hour, Palace | Live booking, audience, set list and settlement |
| Union Green, River Queen, Union Depot | Street shows, specialty engagements and tour departure |
| Freight warehouse and Ridgeline | Real estate, commercial studio appointments and upgrades |

Keep location IDs stable when a tenant changes. Treat the timeline in source/places.js as art direction. During implementation read the actual artist, year, owned rooms, wealth and bookings from the game. Previewing a locked venue should never spend a week. Keep the original tabs and accessible list as alternate navigation.

## Assets

The studies directory contains four editable city snapshots, 26 room studies and six later lighting passes. Open them in Blender 5.3. For a fast comparison open 1990-summer-sun.blend and 2025-summer-night.blend. Collections organize major blocks. For independent editing, some adjoining shopfronts share a mesh batch. Text is converted to meshes in the saved studies.

The exchange directory holds matching binary glTF models. City exports scale each art unit to 2.7 metres. Room units are metres. City nodes named Visit_ plus a location ID carry approximate selection bounds in extras. The exports are visual models. Collision, navigation, events, and runtime lighting still need to be built in an engine. Import into an empty scene for evaluation. An Unreal project is not included. All GLBs were reimported in Blender to check geometry and scale.

The two HTML camera modes share artwork but serve different purposes. Keep the illustrated map for precise composition on modest devices. Use the real-time model for evaluating camera angles, movement and building scale. An Unreal prototype would make sense for free walking, continuous interiors or complex crowds.

## Rebuild

Run npm ci from this directory and then node source/pack.cjs to create the HTML using the included assets. The GLB and Blender archives are independent of the viewer. Three.js and IBM Plex Sans license notices are embedded in the HTML.

The art scripts use Blender 5.3, Windows fonts and the local Blender executable path shown in the PowerShell scripts. source/main.py loads the shared modeling toolkit, then city or room geometry. source/city.ps1 produces 48 map renders. source/models.ps1 exports the four live meshes and hit coordinates. source/rooms.ps1 produces the room views. Scripts skip existing rendered assets, so use a fresh output folder for art revisions. The room script also runs the later light rig for the six after-dark variants. source/closeup.py renders the sign from the saved 2025 study. source/interchange.py accepts study basenames following Blender’s double dash. Verification scripts use the adjacent game workspace’s Playwright installation and local Chromium. They are not needed to play the preview.

