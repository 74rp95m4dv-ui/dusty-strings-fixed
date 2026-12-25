// World-space coordinates in the room rigs. One point per prop.
const song=['First draft','The paper has a chorus, two verses and a blank where the title should go. A natural place to open the songbook.']
const mic=['Vocal mic','Stand at the mic to choose a take. Stepping back would let more of the room into the recording.']
const tape=['Original four-track','There’s a strip of tape over the broken counter. The pencil marks on the side still line up with the start of the chorus.']
const piano=['Upright piano','The middle keys are worn smooth. This is where a song can start as a melody before it has a title.']
const awards=['Gold on the wall','A gold record, a release date and a small engraving for everyone who played on it. A way back to the catalog.']
const desk=['Control desk','Every channel is labeled in masking tape. This is the seat for comparing takes and approving a mix.']
const kit=['House kit','The kick drum stays on the rug. A drummer can move the cymbals and bring a snare to change the character of a set.']
const guitar=['The road guitar','A strip of dark tape holds down the end of the strap. The back of the headstock is covered in old venue stickers.']
const records=['Record bin','Nashville releases share a bin with old blues singles. A thumb through the sleeves could reveal who played on a favorite track.']
const phone=['Office phone','The red line is for incoming offers. Names and promises are penciled into the book beside it.']
const booth=['House seats','These are the first seats to sell and the last people to leave. The room is small enough to hear every request.']
const reel=['Master reel','An engineer has written the speed, session date and take number on the leader. Choose a master here before scheduling a release.']
const offer=['Contract folder','The first page has the advance in big type. Royalty shares, creative approvals and the option for another album are on the next page.']
export const details={
 home90:[[2.22,1.85,1.51,...tape],[.092,-1.663,.14,'First cassette','One tape, two sides. Side A holds a scratch vocal. Side B still has a weather report picked up through the wall.'],[-1.86,.422,.81,'Borrowed bed','A place to end the week and recover. The blinds face the morning shift at the bakery.']],
 home00:[[-.83,-.59,.59,...song],[1.214,-1.58,.901,...guitar],[1.865,1.12,.73,'A room of your own','The bed no longer shares a wall with the neighbor’s kitchen. There is enough space for a guest and a guitar case.']],
 home10:[[1.813,1.531,1.103,...piano],[1.76,2.432,2.482,...awards],[-.93,-.547,.61,...song]],
 home25:[[2.565,-1.733,1.13,...tape],[1.765,2.442,2.533,...awards],[-.91,-.569,.615,'A new verse','This notebook is for the next record. The first page starts with a bus, a radiator and a third-floor walk-up.']],
 dottie:[[-.042,1.31,1.023,...desk],[1.445,-1.11,1.795,...mic],[2.547,1.551,1.345,...reel]],
 smoke:[[.941,1.214,.888,...kit],[-2.293,.256,.918,...piano],[1.331,-1.431,1.893,'Room microphone','This mic picks up the whole band. It also catches the sound of an old chapel door closing two seconds after the last chord.']],
 ridge10:[[-.378,.786,1.081,...desk],[2.399,1.317,1.361,...reel],[-2.456,-1.727,.86,...guitar]],
 ridge25:[[-.35,1.681,1.585,'Session calendar','The client schedule shares this screen with the current session. The August production calendar is almost full.'],[-2.96,.927,2.351,...awards],[-2.493,-1.442,.586,'Producer’s couch','Visitors sit here to hear a first mix. A spare guitar pick is wedged between the cushions.']],
 cafe:[[-1.408,-.772,.979,...song],[1.829,1.516,1.631,'Espresso machine','The last order before a set is always written down. Once the first song starts the grinder stays off.'],[1.306,2.392,2.169,'Sign-up board','Writers at six. Two songs each. If the list is full, Ruth can put your name on a table for next week.']],
 press:[[-1.935,2.035,1.794,'Pitch library','Each spine names a writer and each folder has a list of artists who passed. The tab at the back is for songs on hold.'],[.889,-.213,.884,...song],[2.396,-.293,.917,'Demo guitar','When a publisher asks how a song goes, the fastest answer is to pull this guitar off the stand.']],
 radio:[[-1.537,.264,1.121,'Turntable A','A grease-pencil mark by the first groove tells the host where the vocal comes in.'],[-.44,-.332,1.535,'Broadcast mic','The station asks every artist the same opening question. Who was in the room the first time you played the song?'],[2.491,-1.412,.583,'Request crate','Local singles are filed by the number of calls they got this week. One hand-lettered sleeve is moving up.']],
 agents:[[-.319,2.32,2.256,'Route map','Colored thread connects tentative dates. The longest drives are circled so the band can ask for a rest day.'],[-.612,.776,1.184,...phone],[.374,.344,.951,'Manager’s notes','Three names, three approaches. An old contact, a hungry new agent and a senior manager with less room on the roster.']],
 hard:[[.027,.53,.899,...offer],[-1.091,.747,1.164,'Road manager’s line','A call here would put a tentative tour together. Two dates are holds, and the headliner has final approval.'],[2.491,2.399,2.244,...awards]],
 wheel:[[.023,.569,.918,...offer],[-1.076,.76,1.179,'Promotion desk','A wall calendar outside this office tracks the single the label is pushing each month.'],[-3.024,-.159,2.12,...awards]],
 guitars:[[-2.158,2.256,1.618,'Cumberland ’58','A small repair below the bridge is the only sign that someone played this guitar for thirty years.'],[.314,-.761,.64,'Test amplifier','A short cable, three knobs and a worn grille. A spot to compare equipment before buying.'],[2.212,.206,1.425,'Shop counter','The cash drawer shares a shelf with a notebook of trade-ins. Arthur has marked two guitars as available on consignment.']],
 pawn:[[-1.874,-1.019,1.392,'Used recorder','The transport works. The counter needs a belt. The price comes down if you take it today.'],[-.403,-2.27,.597,...records],[-1.211,1.596,.584,'Window amp','The cloth on the left edge has torn loose. Inside the cabinet is an envelope of old repair bills.']],
 vinyl:[[.257,-.764,.648,...records],[2.144,2.351,2.054,'Local pressings','These were cut in town and brought back by hand. The shop saves the first copy of each pressing for the wall.'],[-2.738,.499,1.441,'Back catalog','The owner keeps a copy of each release that went out of print. A paper sleeve is all that remains of one long-lost single.']],
 palace:[[-.254,-.667,1.942,'Center stage','The band can see the front row from the microphone. Everything behind it disappears under the lights.'],[1.562,1.389,.986,...guitar],[-1.712,-2.09,.79,...booth]],
 stag:[[-1.13,1.138,1.181,...kit],[1.499,.969,1.191,...guitar],[-1.269,-1.188,1.24,'Bar counter','The bartender counts tips after every change of band. Small bills go toward fuel.']],
 rose:[[-.893,.599,1.758,'Writer’s microphone','Three people take turns telling the story behind each song. The host leaves the final verse for the newest writer.'],[1.422,1.491,1.173,...guitar],[1.671,-1.746,1.014,...booth]],
 blue:[[-1.496,1.367,1.388,...piano],[.826,1.219,1.175,...kit],[1.53,-1.813,1.021,...booth]],
 green:[[-.213,-1.091,1.893,'Bandstand microphone','There’s no cover here. A good place to try a new song and watch how many passersby stop.'],[-.113,1.335,.921,...kit],[1.701,-.569,.881,...guitar]],
 depot:[[-3.012,-.031,2.06,'Intercity map','Memphis is the next music stop west. Austin is the long haul. Both are destinations for a later city study.'],[-1.69,1.643,1.359,'Ticket window','The clerk can hold seats until noon. A guitar takes one baggage tag and the amplifier takes two.'],[2.134,-1.349,.585,'Tour cases','The smallest case has the emergency kit. Strings, a soldering iron, spare fuses and a roll of black tape.']],
 queen:[[.742,1.079,1.766,...mic],[-2.212,.321,.929,...piano],[.041,2.292,1.956,'Port window','The bridge appears on the starboard side twenty minutes into the return trip. That’s the cue for the last number.']],
 freight:[[-2.234,.118,1.576,'Cotton bales','Painted initials on the cargo show which river landing it came from. The stamp on the last crate is from Memphis.'],[.164,2.237,1.717,'Loading doors','A full band could load through here without taking the drum kit apart.']],
 lease:[[-2.159,.101,.719,'Left behind','The last tenant left two boxes and some packing blankets. Someone has already hung one up to deaden the echo.'],[1.207,-.751,1.079,'Floor plan','The proposed control room faces the river. A penciled square marks space for the piano wing.']]
}
// Marker positions in the room photographs, as percentages. A title and text here replace the ones above.
export const markers={
 home90:[[47,50],[55,75],[22,61]],
 home25:[[76,57,'House piano','The middle keys are worn smooth. Most of the last record started on this bench before anyone else was awake.'],[50.5,28],[33,64]],
 dottie:[[40,54],[81,38],[49,36]],
 guitars:[[85,66],[30,59],[81,49]],
 cafe:[[92,63],[64,42],[31,29,'Open mic','Writers at six. Two songs each. If the list is full, Ruth can put your name on a table for next week.']],
 press:[[68,36],[51,48],[79,56,'Demo piano','When a publisher asks how a song goes, the fastest answer is to sit down here and play it.']],
 radio:[[64,52],[51,43],[94,75]],
 wheel:[[51,52],[41,51],[33,36]],
 hard:[[22,75],[47,37,'The number wall','Streams, radio and tour dates share one screen. The dates only turn solid when the headliner signs off.'],[83,28]],
 agents:[[47,34],[31,52],[66,54]],
 smoke:[[45,46],[24,54],[62,40]],
 pawn:[[32,44,'Used speakers','The left one buzzes under a low E. The price comes down if you take the pair today.'],[73,72],[40,56]],
 vinyl:[[73,59],[84,38],[29,36]],
 depot:[[50,30,'Departure board','Memphis, Atlanta, Chicago, Austin and St. Louis. The bus for New Orleans is already at the curb.'],[33,33],[68,33,'Baggage window','The smallest case has the emergency kit. Strings, a soldering iron, spare fuses and a roll of black tape.']],
 freight:[[11,39,'Shelved cargo','Painted initials show which river landing each crate came from. The stamp on the last one is from Memphis.'],[50,32]],
 ridge25:[[51,36,'Live room window','The glass looks onto the live room. The August production calendar is almost full.'],[85,61,'Outboard rack','Every knob has a strip of tape beside it with the setting from the last session.'],[13,61]],
 palace:[[50,62],[65,61],[26,82,'Orchestra seats','Sixteen rows flank the center aisle. Another 140 seats overlook the stage from the balcony.']],
 rose:[[50,51],[62,51],[15,76]],
 stag:[[50,56],[65,52],[12,63]],
 blue:[[37,54],[50,54],[86,74]],
 queen:[[50,52],[40,54],[81,48,'River view','Watch the shoreline pass through the tall windows.']]
}
export function position(id,[x,y,z]){
  const high=id==='smoke',span=high?11.49:10.316
  const a=Math.atan2(7.6,14.81),e=Math.atan2(9.414,Math.hypot(7.6,14.81))
  const u=Math.cos(a)*x+Math.sin(a)*(y-.016)
  const v=(-Math.sin(a)*x+Math.cos(a)*(y-.016))*Math.sin(e)+(z-(high?1.979:1.534))*Math.cos(e)
  return [50+u*100/span,50-v*100/(span*.828)]
}
