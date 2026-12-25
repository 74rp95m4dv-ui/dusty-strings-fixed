// A fictional sample career. No player state, saves or simulation rules are read.
export const years=[1990,2000,2010,2025]
export const eras=['First keys','A name on the bill','Your own studio','A street in your name']
export const hours=['sun','dusk','night'],times=['12:00 PM','6:00 PM','11:00 PM']
export const seasons=['summer','fall','winter','spring'], weather=['Clear','Falling leaves','Snow','Rain']
export const areas=['West End','Music Row','Broadway','Riverfront']
const data={}
function place(id,area,name,role,open,tenant,story,action,preview,room=id){
  data[id]={id,area:areas[area],name,role,open,tenant,story,action,preview,room}
}
const all='111',office='100',late='011',day='110'
place('home',0,
 ['Apartment 3B','The bungalow','The porch house','Ellis House'],'Home',all,
 ['June Ellis · renter','June Ellis · owner','June Ellis · owner','Ellis family'],
 ['The radiator keeps time. There’s a mattress, one good microphone and enough tape left for a song.','The advance bought a small house and a quiet room facing the backyard. You kept the four-track.','Your first gold record hangs over the piano. Neighbors bring folding chairs when you play on the porch.','There’s a studio across town with your name on the door. Most songs still start here, before breakfast.'],
 'Look through the tapes',
 ['On the label, in blue ink, “County Line · take 1.” There’s a bus braking under the last chorus.','A second voice comes in halfway through “County Line.” Dottie wrote the harmony on the back of the box.','The bus is still there, just before ten thousand people sing the last chorus back.','A handwritten note is tucked inside the original cassette. “Keep the bus. That’s what gets her out of town.”'],
 ['home90','home00','home10','home25'])
place('smoke',0,'Smokehouse','Chapel studio',day,'Smokehouse Recordings',
 'The pews are gone. The pine floor and the high timber ceiling give the drums a long, warm tail. The label runs out of the vestry.',
 'Scout the live room','The band fits in a semicircle under the rafters. Put the vocal mic in the side aisle and you can cut an entire take together.')
place('radio',0,'WDST 98.3','Radio station',all,['Independent radio','River County Radio','Central Broadcast','WDST Community Trust'],
 ['The night DJ keeps a milk crate of local demos beside the console. No cover letters. Just a tape and a phone number.','A new owner gives local music one hour on Sunday night. The milk crate is still there.','The midnight show comes from another state. The morning host still books short acoustic sets.','Listeners bought the license back. A new weekly program pairs unsigned writers with touring musicians.'],
 'Read the request log','11:14 PM · A trucker on I-40 asks for “the one about two people passing the same county sign.”')
place('dottie',1,'Dottie Mae Sounds','Recording studio',day,['Dottie Mae','Dottie Mae','Mae & daughters','Mae Family Sessions'],
 ['An eight-track machine, two ribbon mics and a pedal steel that lives here. Dottie likes to start with the voice.','Dottie cut a window between the tracking room and the hall. Three singers can fit around the old ribbon mic.','The daughters have brought in a digital desk. Dottie still prints every keeper to tape.','Students run the afternoon sessions. The original eight-track gets booked months in advance.'],
 'Check the session sheet','Studio A · Vocals and pedal steel. The room is small enough for a single microphone to catch the players breathing together.')
place('guitars',1,'Six Strings','Instrument shop',day,'Arthur Bell · luthier',
 'Repaired guitars hang on the left. On the right are instruments still waiting for someone to come back with the balance.',
 'Inspect the acoustic','Cumberland ’58 · Spruce top, rosewood back. The worn patch below the bridge came from a thumbpick, according to Arthur.')
place('cafe',1,'The Verse','Songwriter café',day,['Ruth Boone','Ruth Boone','Writers’ Cooperative','Writers’ Cooperative'],
 'Every table has a pencil and a stack of order pads. Put a second cup upside down if you’re looking for a co-writer.',
 'Turn over a cup','Someone slides into the opposite seat with a line for “Sunday Shoes.” You have until the lunch crowd comes back to find a chorus.')
place('press',1,'Paper Moon','Publishing house',office,['Lou Grant','Paper Moon Music','Big Wheel Publishing','Paper Moon Music'],
 'A shelf of demo cassettes faces a wall of framed lyric sheets. The song plugger wants to know who else could sing your chorus.',
 'Read the pitching brief','A country duo needs a song with two points of view. “County Line” is circled twice in the margin.')
place('wheel',1,'Big Wheel Records','Record label',office,'Big Wheel Records',
 'A national radio team occupies the whole second floor. The label wants its producers involved before the first arrangement is final.',
 'Read the offer notes','The pitch promises a wide radio campaign in return for approval over singles and producers. Hard Country has a different offer.')
place('hard',1,'Hard Country','Record label',office,'Hard Country Records',
 'The brass plaque is new. The handshake is old-fashioned. A shelf of truck-stop compilations shows exactly who this label reaches.',
 'Read the offer notes','The label will bring its touring network and recover its costs from the early checks. Big Wheel puts more of its budget into radio.')
place('agents',1,'The Booking Line','Management office',day,['Earl McAllister','Bobby Crandall','Crandall & Quinn','Marisol Quinn'],
 'Colored pins on a road atlas mark the rooms that still owe the agency a favor. A second phone rings whenever a headliner cancels.',
 'Check the route board','Nashville to Memphis, then Little Rock. The Friday guarantee will cover gas if the band shares two rooms.')
place('rose',2,'The Rose','Listening room',late,'Vivian Price',
 'Red velvet behind the stage, two dozen tables in front. The owner turns off the blender when a writer starts a quiet verse.',
 'Read the chalkboard','Writers in the round · Bring one finished song and one you’re still afraid to play.')
place('stag',2,'The Stag','Honky-tonk',all,['Wayne Dale','Wayne Dale','Broadway Nights','Broadway Nights'],
 'A bright guitar hangs above a doorway barely wide enough for a bass case. The early shift plays for tips and supper.',
 'See the set list','Three covers, one original, then a fast two-step before the break. The late band shares the backline.')
place('blue',2,'Blue Hour','Blues club',late,['Marlene King','Marlene King','King & Son','King & Son'],
 ['The drummer plays with brushes until ten. After that, everyone in the room has to raise their voice.','A new organ has taken the place of two front tables. The organist knows every song on the jukebox.','The upstairs office is gone. A stairway behind the bar leads to the first rooftop show.','On Sundays the rooftop belongs to the house band. The original blue sign still hums above the stairs.'],
 'Peek at the guest book','A Memphis guitarist left a number under a sketch of the bridge. “Call if you need a slide player.”')
place('pawn',2,['Second Chance Pawn','Second Chance Pawn','Side B Records','Side B Records'],
 ['Pawn shop','Pawn shop','Record shop','Record shop'],[day,'000',day,day],['Ray Sanders','Lease available','Nina Brooks','Nina Brooks'],
 ['A small amp in the window has a torn grille and one working input. There’s a price on every case.','The last auction was on Saturday. The lease sign covers a patch where somebody scratched their initials.','A record dealer bought the old shop. The glass jewelry case holds first pressings now.','A row of Nashville debuts fills the front window. There’s a familiar apartment on one sleeve.'],
 ['Inspect the amp','Read the lease','Browse local releases','Browse local releases'],
 ['A five-watt combo with a scratchy volume knob. Just loud enough for a one-room café.','The landlord will keep the original wood bins if the next tenant can use them.','Side B files its Nashville records by the street where each artist lived.','The sleeve photo is Apartment 3B, right down to the crooked aerial.'],['pawn',null,'vinyl','vinyl'])
place('palace',2,'The Palace','Concert theater',late,'Palace Theatre Company',
 ['Tonight’s bill has six writers and one shared microphone. Your name would fit on the bottom line.','The singer on the marquee needs an opener. There’s space for a twenty-minute acoustic set.','June Ellis · Sold out. A stagehand kept your first sign-up sheet in a drawer.','The marquee carries your name again. This time the first slot goes to a new writer from The Verse.'],
 'Look backstage','Take either staircase beside the stage, then slip behind the curtain to find the flight cases and stage door.')
place('green',3,'Union Green','Bandstand',day,'City parks department',
 'The green sits halfway between Music Row and the water. A brass plate on the bandstand lists everyone who paid for the roof.',
 'Find a busking spot','The path by the bench catches people on their way to the depot. At sunset the bandstand throws your voice across the lawn.','green')
place('depot',3,'Union Depot','Tour departure',all,'Cumberland Motor Lines',
 'A tour bus waits beside the old freight office. New Orleans is boarding now. Memphis is the first stop west, and Austin is a much longer ride.',
 'Unfold the timetable','New Orleans · Now boarding for Crescent Bend. Memphis, Austin, Los Angeles and New York come later.')
place('queen',3,'River Queen','Showboat',late,'Cumberland Packet Co.',
 'A floating dance hall with a red paddle wheel. The show has to finish before the boat reaches the bridge.',
 'Read the call sheet','Board at the lower landing. Keep the drum cases clear of the gangway. The captain wants one waltz on the return trip.','queen')
place('ridge',3,['Cumberland Freight','Warehouse for sale','Ridgeline Studio','Ridgeline Complex'],
 ['Warehouse','Vacant property','Artist-owned studio','Recording complex'],[office,'000',day,all],
 ['Cumberland Freight','Riverside Realty','June Ellis','June Ellis · Ridgeline'],
 ['Bales of cotton occupy a warehouse beside the bridge. Clap outside the loading door and hear it come back from across the street.','The last tenant moved out. The listing mentions high ceilings, a loading dock and room for two live floors.','Your first commercial room is open. Mae Collins is threading tape while the first client unloads a piano.','The new wing faces the river. Out by the depot, the city has put up a sign for June Ellis Way.'],
 ['Inspect the dock','Read the listing','Check the bookings','See the dedication'],
 ['The timber frame could support a control room above the main floor.','Two loading doors, clear span, concrete slab. A songwriter has penciled a console into the floor plan.','Monday · June Mercer. Wednesday · The Harlan Sisters. Friday is still yours.','“June Ellis Way · For the songs that carried this city home.” The street runs in front of Union Depot.'],['freight','lease','ridge10','ridge25'])
import broadway from './broadway.json'
areas.push('Lower Broadway')
for(const {id,name,address,levels} of broadway){
  place(id,4,name,'Lower Broadway',all,address+' Broadway',
    levels.length?'Upstairs · '+levels.join(' · '):'Explore the ground floor on Lower Broadway.',
    'Find your way','Use the floor buttons inside or follow the stairs at the back of the room.')
}
export const places=Object.values(data)
export function describe(id,i){
  let p=data[id]
  return Object.fromEntries(Object.entries(p).map(([key,v])=>[key,Array.isArray(v)?v[i]:v]))
}
