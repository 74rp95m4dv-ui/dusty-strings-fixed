# Under the Lights • First playable edition

## Try it now

Choose Live → Tour → Rehearse. The Copper Rail has two rehearsal crowds. Tap the attendance button in the photo to try the other audience. Pick an opener, respond to the room, then finish the set. Sound is optional. Rehearsal does not spend money, energy or a career week.

## Play in a career

In Live → Tour, choose Featured show or Every show. Select the city to feature if several dates fall in the upcoming week. Launch the tour as usual, then End Week. The default is Simulate. Automatic play also uses the crowd and set model. The simulated band favors an on-time finish. Studio review and tour cancellation rules still apply.

In Live → Setlist, the three optional named song picks save immediately. Save the counts separately for the existing six- or 22-song mix. With no releases, the band can play a cover or instrumental. Named picks come from your released catalog. A finished unreleased project also allows a preview. Only the featured moments are tracked at song level. An especially well-received closer can be requested on a later visit to the same room in the same city while that show remains in your career’s last 50 tour results.

A show has three untimed decisions. Attendance and ticket terms are settled at doors. The way you perform can affect fans, superfans, merchandise, reputation, energy and strain. When an encore is offered, the extra energy cost carries into the next stop. The energy display reserves the basic cost of playing the gig. Recovery is applied at the end of the week.

Simulate show finishes the current date. Simulate week also hands off the remaining dates. Reloading during a performance restores the choice. The last committed week stays unchanged until all the decisions are in. The simulation uses that week's saved seed and the stored choices to reproduce the route on a private copy, then commits a single settlement.

## Scope and development

This build covers regular tour dates. The first two tiers share the new Blender bar with four crowd levels. Larger rooms use the existing venue images. The images are prerendered. The optional sounds are synthesized cues. Festivals and opening slots retain their previous systems.

Use the same browser and site address for an existing save. Separate offline files may have different local storage. Keep the previous game until your save is confirmed.

Run npm ci, npm run typecheck, npm test, npm run build and npm run offline. Regenerate the eight bar images from the project root with Blender 5.3 in background mode using scripts/honky.py. The script loads the material and mesh helpers from scripts/bluehour/instruments.py. The images ship in public/venues. Blender is not needed to play.
