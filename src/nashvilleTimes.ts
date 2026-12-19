import { awardDates, prize } from "./gameSystems/awards";
import { GameState, hasStreaming, buildChart, getTheme, fmtMoney, MANAGERS, fmtDuration, fmtPercent } from "./gameLogic";
import { getSceneHeadlineEvents } from "./gameSystems/livingScene";

export interface NewspaperStory {
  section: "Front Page" | "Country" | "Blues" | "Industry" | "Scene" | "Charts" | "Local";
  headline: string;
  byline: string;
  body: string;
  isPlayer?: boolean;
  reputation?: StoryReputationImpact;
}

export interface StoryReputationImpact {
  type: "automatic" | "choice";
  repDelta?: number;
  choices?: { label: string; repDelta: number; detail: string }[];
  resolvedChoice?: number;
}

export interface LetterToEditor {
  signature: string;
  city: string;
  body: string;
  tone: "praise" | "critical" | "fan" | "industry" | "weird";
}

export interface ChartWatchEntry {
  pos: number;
  title: string;
  artist: string;
  isPlayer?: boolean;
}

export type NewspaperEdition = "extra" | "special" | "final";

export interface NewspaperIssue {
  volume: number;
  issue: number;
  week: number;
  weather: string;
  stories: NewspaperStory[];
  letters?: LetterToEditor[];
  automaticRepDelta?: number;
  edition?: NewspaperEdition;
  chartWatch?: ChartWatchEntry[];
}

const NPC_ARTISTS = [
  "Hank Monroe","Waylon Rhodes","Cody Tucker","Lainey Harlow","Beau Travis",
  "Earl Frizzell III","Lefty Acuff","Travis Boone","Wade Owens","Garth Macon",
  "Charlie Cobb","Rosie Webb","Stella Lane","Dale Doss","Lyle Hayes","Junior Tubb",
  "Mae Carter Williams","Reverend Otis King","Howlin' Sam Cross","Lightnin' Joe Waters",
  "Blind Roy Davis","Magic Slim Turner","Delta Pearl","Iris Holloway","Buddy Sims",
  "Dock Frizzell","Floyd Gentry","Glen Boone","Jessie Cline","Porter Sayles",
  "Stonewall Lovett","Muddy Black","Son Bayou","Elmore Crockett","Buck Tucker",
  "The Hellbenders","The Crossroad Kings","The Backroad Saints","The Honky Tonk Outfit",
  "The Delta Moan","The Bottle Rockets","The Midnight Riders","The Dust Devils",
  "The Gospel Train","The Ramblin' Ghosts","Sister Mae & The Holy Rollers",
  "The Gravel Yard","The Tin Roof Choir","Cordelia & the Hard Lines",
];

const VENUES = [
  "the Ryman","the Bluebird Cafe","Tootsie's","Robert's Western World","the Exit/In",
  "the Station Inn","Brooklyn Bowl Nashville","the Basement East","3rd & Lindsley",
  "Antone's in Austin","the Continental Club","Buddy Guy's Legends","the House of Blues",
  "the Apollo","the Beacon","Red Rocks","the Hollywood Bowl","the Fillmore",
  "the Fox Theatre","the Cain's Ballroom","the Grand Ole Opry","the Ascend Amphitheater",
];

const CITIES = [
  "Nashville","Memphis","Austin","Muscle Shoals","New Orleans","Chicago","Tulsa",
  "Bakersfield","Asheville","Atlanta","Houston","Macon","Clarksdale","Lubbock",
];

const LABELS = [
  "Big Loud","Mercury Nashville","Sony Music Nashville","Capitol Nashville",
  "Stoney Creek","Triple Tigers","Thirty Tigers","New West","Easy Eye Sound",
  "Alligator Records","Concord","Nonesuch","Single Lock","Dualtone",
];

const PRODUCERS = [
  "Dave Cobb","Jay Joyce","Shooter Jennings","T Bone Burnett","Rick Rubin",
  "Daniel Tashian","Joe Henry","Buddy Miller","Tom Schick","Cassidy Turbin",
];

const FESTIVALS = [
  "Bonnaroo","Stagecoach","Pilgrimage","CMA Fest","Bourbon & Beyond",
  "Newport Folk Festival","Telluride Bluegrass","King Biscuit Blues Festival",
  "Crossroads Festival","Hardly Strictly Bluegrass","Americanafest",
];

const WEATHER = [
  "Cool morning, low fog over the Cumberland.",
  "Hot week ahead — sweet tea weather across the South.",
  "Storms rolling through East Tennessee. Mind the back roads.",
  "Crisp air, neon sharp. Boots-on-the-floor weather.",
  "First frost in the holler. Coffee tastes better.",
  "Long shadows, longer setlists. Festival season is here.",
  "Honky-tonk humidity. Pedal steels are crying.",
  "Dry winds out of Texas. Whiskey cures everything.",
];

const NPC_RELEASE_TITLES = [
  "Porchlight Arithmetic","Low Water Gospel","The Quiet Side of Leaving","Railroad Ashes",
  "Halfway to the County Line","Paper Moon Motel","Cinder & Clover","Sunday in the Rearview",
  "Little Things Burning","Salt on the Dashboard","Blacktop Benediction","A Room Full of Weather",
  "Wildflower Static","The Long Way Through","Mercy at the Mile Marker","Lanterns in the Rain",
];

const FIRST = ["Annie","Bobby","Carla","Darlene","Earl","Frank","Gracie","Hank","Iris","Jesse","Kay","Lena","Mae","Otis","Pearl","Ruby","Sonny","Tommy","Vera","Willie"];
const LAST = ["Monroe","Cash","Williams","Stone","King","Waters","Walker","Brown","Hayes","Cobb","Holt","Boone","Sims","Frizzell","Tubb","Wills","Wells","Lynn"];
const REPORTERS = Array.from({length:14},() =>
  FIRST[Math.floor(Math.random()*FIRST.length)] + " " + LAST[Math.floor(Math.random()*LAST.length)]
);

function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }
function pickOther<T>(a: T[], not: T): T { let v = pick(a); let n=0; while(v===not && n<6){ v=pick(a); n++; } return v; }
function num(min:number,max:number){ return Math.floor(min+Math.random()*(max-min+1)); }
function ord(n:number){ const s=["th","st","nd","rd"], v=n%100; return n+(s[(v-20)%10]||s[v]||s[0]); }

// ── COUNTRY STORY TEMPLATES ────────────────────────────────
const COUNTRY_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => { const a=pick(NPC_ARTISTS); const n=num(2,12);
    return { section:"Country", headline:`${a.toUpperCase()} ANNOUNCES ${ord(n).toUpperCase()} ALBUM`,
      byline:`By ${pick(REPORTERS)}`,
      body:`${a} confirmed a new full-length, "${pick(["Backroad Hymns","Dust on the Dashboard","Hard County Light","Whiskey & Wire","Last Cigarette","The Long Way Down","Tennessee Bones","Cold Coffee Sundays"])}", due out next quarter through ${pick(LABELS)}. Producer ${pick(PRODUCERS)} is at the boards.`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Country", headline:`${a.toUpperCase()} & ${b.toUpperCase()} TEAM UP FOR DUET`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A surprise studio session in ${pick(CITIES)} produced what insiders are calling "the heartbreak duet of the year." Single drops Friday.`}; },
  () => { const a=pick(NPC_ARTISTS); const n=num(8,40);
    return { section:"Country", headline:`${a.toUpperCase()} SELLS OUT ${n}-DATE TOUR IN HOURS`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The "${pick(["Hard Country","Honky Tonk Heaven","Ride or Cry","Down Home","No Quitter"])}" Tour moved nearly half a million tickets before lunch. Resale prices are already brutal.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Country", headline:`${a.toUpperCase()} ARRESTED OUTSIDE BROADWAY HONKY-TONK`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Police were called to ${pick(VENUES)} after a 2 a.m. altercation. ${a}'s publicist released a statement calling it "a misunderstanding involving a borrowed cowboy hat."`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Country", headline:`${a.toUpperCase()} LEAVES ${pick(LABELS).toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`After three records and a famously testy renegotiation, ${a} is going independent. "I'm done asking permission," the artist said in a one-line statement.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Country", headline:`${a.toUpperCase()} CANCELS REMAINING TOUR DATES`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Citing "exhaustion and the long road," ${a} pulled the plug on ${num(4,18)} remaining shows. Refunds are processing this week.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Country", headline:`${a.toUpperCase()} DEBUTS AT #${num(1,15)} ON COUNTRY CHART`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The single "${pick(["Half a Heart","Cold Beer Sunday","Two-Lane Lord","She Took the Truck","Honky Tonk Hangover"])}" pulled ${num(3,22)} million streams in its first week.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Country", headline:`${a.toUpperCase()} OPENS BAR ON LOWER BROADWAY`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Yet another artist-branded honky-tonk opens its doors next month. Locals are not amused.`}; },
];

// ── BLUES STORY TEMPLATES ──────────────────────────────────
const BLUES_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => { const a=pick(NPC_ARTISTS); const n=num(3,11);
    return { section:"Blues", headline:`${a.toUpperCase()} RELEASES ${ord(n).toUpperCase()} STUDIO RECORD`,
      byline:`By ${pick(REPORTERS)}`,
      body:`${a}'s new album "${pick(["Delta Reckoning","Hellhound's Lament","Crossroads at Midnight","Twelve Bars Down","Mississippi Smoke","Slide & Sin","Hill Country Holler"])}" is being called the artist's most stripped-back work since their debut.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues", headline:`${a.toUpperCase()} HONORED AT ${pick(["BLUES MUSIC AWARDS","HANDY AWARDS","CHICAGO BLUES HALL OF FAME"])}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The lifetime nod recognizes ${num(20,55)} years on the road. ${a} performed three songs and gave a five-word acceptance speech: "I just love the music."`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues", headline:`${a.toUpperCase()} ACCUSES MAJOR LABEL OF "STEALING THE BLUES"`,
      byline:`By ${pick(REPORTERS)}`,
      body:`In a long open letter posted overnight, ${a} accused ${pick(LABELS)} of marketing watered-down blues to mainstream audiences. The label has not responded.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues", headline:`LEGENDARY GUITARIST ${a.toUpperCase()} JOINS ${pick(NPC_ARTISTS).toUpperCase()}'S BAND`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The collaboration was unveiled at a surprise late-night set at ${pick(VENUES)}. The room reportedly went dead quiet during the slow numbers.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues", headline:`${a.toUpperCase()} TO RECORD LIVE ALBUM AT ${pick(VENUES).toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Two nights only, capacity capped, no phones allowed. Tickets went on sale at noon and were gone by 12:04.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues", headline:`BLUES PIONEER REMEMBERED AT ${pick(CITIES).toUpperCase()} TRIBUTE`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A packed house turned out to honor a generation of players. ${a} closed the night with a slow burner that left no dry eyes in the building.`}; },
];

// ── INDUSTRY STORY TEMPLATES ───────────────────────────────
const INDUSTRY_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => ({ section:"Industry", headline:`${pick(LABELS).toUpperCase()} ANNOUNCES NEW NASHVILLE A&R PUSH`,
    byline:`By ${pick(REPORTERS)}`,
    body:`The label is opening a Music Row office and reportedly signing ${num(3,8)} new acts before year-end. Indies are quietly worried.`}),
  () => ({ section:"Industry", headline:`STREAMING PAYOUTS DROP AGAIN, ARTISTS PUSH BACK`,
    byline:`By ${pick(REPORTERS)}`,
    body:`A coalition of mid-tier touring acts is calling for transparent per-stream rates. The platforms responded with a press release nobody read.`}),
  () => ({ section:"Industry", headline:`${pick(PRODUCERS).toUpperCase()} OPENS NEW STUDIO IN ${pick(CITIES).toUpperCase()}`,
    byline:`By ${pick(REPORTERS)}`,
    body:`The room is wired with a vintage console pulled from a closed studio in ${pick(CITIES)}. Booking is "by phone only — no email."`}),
  () => ({ section:"Industry", headline:`MERGER TALKS HEAT UP BETWEEN ${pick(LABELS).toUpperCase()} & ${pick(LABELS).toUpperCase()}`,
    byline:`By ${pick(REPORTERS)}`,
    body:`Sources close to the talks say the deal could reshape the country and Americana landscape. Several artist contracts are reportedly already in renegotiation.`}),
  () => ({ section:"Industry", headline:`AI-GENERATED COUNTRY SONGS DRAW BACKLASH`,
    byline:`By ${pick(REPORTERS)}`,
    body:`A handful of synthetic tracks cracked the lower end of the country chart this week. Songwriter unions are demanding disclosure rules. Listeners say they "could just tell."`}),
  () => ({ section:"Industry", headline:`VINYL OUTSELLS DIGITAL FOR ${ord(num(3,9)).toUpperCase()} STRAIGHT QUARTER`,
    byline:`By ${pick(REPORTERS)}`,
    body:`Pressing plants remain backed up. Indie acts are reportedly waiting up to nine months for runs of 500 LPs.`}),
];

// ── SCENE STORY TEMPLATES ──────────────────────────────────
const SCENE_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => ({ section:"Scene", headline:`${pick(FESTIVALS).toUpperCase()} ANNOUNCES ${num(60,140)}-ARTIST LINEUP`,
    byline:`By ${pick(REPORTERS)}`,
    body:`Headliners include ${pick(NPC_ARTISTS)}, ${pick(NPC_ARTISTS)}, and ${pick(NPC_ARTISTS)}. Single-day passes are already moving.`}),
  () => ({ section:"Scene", headline:`${pick(VENUES).toUpperCase()} CLOSES AFTER ${num(20,80)} YEARS`,
    byline:`By ${pick(REPORTERS)}`,
    body:`Owners cite rising rents and "the changed shape of live music." A final tribute show is being planned for next month.`}),
  () => ({ section:"Scene", headline:`NEW LISTENING ROOM OPENS IN ${pick(CITIES).toUpperCase()}`,
    byline:`By ${pick(REPORTERS)}`,
    body:`200 seats. No talking. The waiting list for songwriter slots is already two months deep.`}),
  () => ({ section:"Scene", headline:`SONGWRITER ROUND AT ${pick(VENUES).toUpperCase()} GOES VIRAL`,
    byline:`By ${pick(REPORTERS)}`,
    body:`A late-night clip of an unsigned artist trading verses with ${pick(NPC_ARTISTS)} has been viewed over ${num(3,40)} million times.`}),
  () => ({ section:"Scene", headline:`${pick(NPC_ARTISTS).toUpperCase()} DONATES TOUR PROCEEDS TO ${pick(["FLOOD RELIEF","TORNADO RECOVERY","MUSICIANS' HEALTH FUND","RURAL ARTS PROGRAM"])}`,
    byline:`By ${pick(REPORTERS)}`,
    body:`The total came to roughly $${num(40,400)},000, paid out across ${num(3,12)} regional organizations. Quietly, no press conference.`}),
  () => ({ section:"Scene", headline:`UNDERGROUND BLUES NIGHT GROWS INTO MONTHLY EVENT`,
    byline:`By ${pick(REPORTERS)}`,
    body:`What started as a basement jam in ${pick(CITIES)} now draws ${num(150,500)} people. Organizers swear they're "not turning it into a brand."`}),
];

// ── CHART / TREND STORIES ──────────────────────────────────
const CHART_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  (s) => { const trendC=s.trends?.Country??1, trendB=s.trends?.Blues??1;
    const hot = trendC>trendB ? "Country" : "Blues";
    const cool = hot==="Country" ? "Blues" : "Country";
    return { section:"Charts", headline:`${hot.toUpperCase()} STREAMS UP, ${cool.toUpperCase()} HOLDS STEADY`,
      byline:`By ${pick(REPORTERS)}`,
      body:`This month's tracking shows ${hot.toLowerCase()} listeners driving the bulk of growth. Analysts blame "${pick(["a TikTok cycle","tour season","the algorithm","seasonal nostalgia","that one viral cover"])}" for the swing.`}; },
  () => ({ section:"Charts", headline:`${pick(NPC_ARTISTS).toUpperCase()} HOLDS #1 FOR ${ord(num(2,11)).toUpperCase()} STRAIGHT WEEK`,
    byline:`By ${pick(REPORTERS)}`,
    body:`No challenger came close. Industry watchers are now openly asking when, if ever, the song will get knocked off.`}),
  () => ({ section:"Charts", headline:`SURPRISE INDIE RELEASE CRACKS TOP ${num(10,40)}`,
    byline:`By ${pick(REPORTERS)}`,
    body:`Self-released, no marketing budget, no label. ${pick(NPC_ARTISTS)}'s new single is the kind of story Music Row pretends it loves.`}),
  (s) => {
    const th = getTheme(s.currentTrendTheme);
    const themeName = th?.name ?? "heartbreak";
    const lc = themeName.toLowerCase();
    const flavors: Record<string,string> = {
      heartbreak:`Programmers say the breakup ballads are testing through the roof — A&R reps are scrambling to find the next torch song.`,
      whiskey:   `Bar-tab anthems are dominating playlists. Distilleries can't seem to keep up either.`,
      hometown:  `Small-town pride songs are landing hard. Co-writers are pitching nothing but porch-light imagery this month.`,
      road:      `Highway songs are back. Festival bookers are leaning into the wide-open feeling for summer slates.`,
      faith:     `Sunday-morning material is moving units. Gospel-tinged country is back on the major-label radar.`,
      loss:      `Eulogy ballads and grief songs are cutting through. Listeners want catharsis, apparently.`,
      outlaw:    `The black-hat songs are charting again. Programmers are talking about a new outlaw cycle.`,
      workingman:`Working-class anthems are pulling huge streams. Truck-stop jukeboxes are spinning nothing else.`,
      love:      `Sweet love songs are back in fashion. Wedding playlists are driving streams hard.`,
      nostalgia: `Throwback country is having a moment. Listeners want the sound of a transistor radio.`,
      redemption:`Comeback and second-chance songs are landing — playlists are full of them.`,
      freedom:   `Wide-open songs about freedom are spiking. The driving-with-the-windows-down energy is back.`,
    };
    const body = flavors[s.currentTrendTheme ?? ""] ?? `${themeName} songs are having a moment in Nashville this cycle.`;
    return {
      section:"Charts",
      headline:`${lc.toUpperCase()} SONGS ARE WHAT NASHVILLE WANTS RIGHT NOW`,
      byline:`By ${pick(REPORTERS)}`,
      body,
    };
  },
];

// ── LOCAL / COLOR STORIES ──────────────────────────────────
const LOCAL_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => ({ section:"Local", headline:`BROADWAY NEON OUTAGE LEAVES BANDS PLAYING IN THE DARK`,
    byline:`By ${pick(REPORTERS)}`,
    body:`A transformer fire knocked out three blocks for ${num(2,7)} hours Saturday night. Several bands kept playing acoustic. Tips were reportedly excellent.`}),
  () => ({ section:"Local", headline:`HISTORIC ${pick(["RECORDING STUDIO","DANCE HALL","RADIO STATION","JUKEBOX"])} GETS LANDMARK STATUS`,
    byline:`By ${pick(REPORTERS)}`,
    body:`Preservationists are calling it a long-overdue win. The owner just wants the parking situation fixed.`}),
  () => ({ section:"Local", headline:`SONGWRITER FOUND ASLEEP IN ${pick(VENUES).toUpperCase()} BOOTH`,
    byline:`By ${pick(REPORTERS)}`,
    body:`Staff didn't have the heart to wake them. The notebook on the table contained, witnesses said, "the saddest line anybody had ever read."`}),
  () => ({ section:"Local", headline:`STRAY DOG ADOPTED BY HOUSE BAND AT ${pick(VENUES).toUpperCase()}`,
    byline:`By ${pick(REPORTERS)}`,
    body:`The dog, now named "Reverb," sleeps under the pedal steel and has reportedly never once barked during a slow song.`}),
  () => ({ section:"Local", headline:`MUSIC ROW PARKING METER PRICES SPARK PROTEST SONGS`,
    byline:`By ${pick(REPORTERS)}`,
    body:`At least ${num(3,12)} new tunes about the city's parking enforcement have been registered with the songwriter's guild this month.`}),
];

// ── NPC RIVALRY & FEUD STORIES ─────────────────────────────
const NPC_RIVALRY_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Front Page",
      headline:`${a.toUpperCase()} CALLS OUT ${b.toUpperCase()} IN ROLLING STONE INTERVIEW`,
      byline:`By ${pick(REPORTERS)}`,
      body:`In an interview that has Music Row buzzing, ${a} described ${b}'s recent output as "plastic country for people who've never left the suburbs." ${b}'s camp has not responded officially, though a cryptic Instagram post appeared and was deleted within the hour.`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Country",
      headline:`TWITTER FEUD BETWEEN ${a.toUpperCase()} AND ${b.toUpperCase()} SPILLS INTO REAL LIFE`,
      byline:`By ${pick(REPORTERS)}`,
      body:`What started as a subtweet about "authenticity" escalated when the two artists found themselves at the same songwriter showcase in ${pick(CITIES)}. Witnesses say the handshake was "technically a handshake." Both camps declined to comment.`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Industry",
      headline:`${a.toUpperCase()} AND ${b.toUpperCase()} FIGHT OVER ${pick(["PUBLISHING RIGHTS","A SONG CREDIT","A PRODUCERS CHAIR","A CO-WRITE"])}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Legal filings obtained this week reveal a months-long dispute over a ${pick(["hit single","Grammy-nominated track","unreleased album cut","viral livestream clip"])}. Both artists insist they wrote it alone. The songwriting community is divided.`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Scene",
      headline:`${a.toUpperCase()} REFUSES FESTIVAL SLOT AFTER LEARNING ${b.toUpperCase()} IS HEADLINING`,
      byline:`By ${pick(REPORTERS)}`,
      body:`${pick(FESTIVALS)} organizers confirmed they had to rebuild the entire Saturday lineup after ${a} pulled out. "Creative and personal differences" was the only statement issued. ${b} has since posted three sun-is-shining photos and called it "a great week."`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Country",
      headline:`OLD BEEF RESURFACES: ${a.toUpperCase()} SAMPLES ${b.toUpperCase()} WITHOUT ASKING`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A ${num(3,15)}-year-old recording by ${b} appears — unlicensed, sources say — on ${a}'s newest release. ${b} issued a terse statement: "My lawyer is aware." ${a}'s camp called it "an homage."`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Scene",
      headline:`${a.toUpperCase()} AND ${b.toUpperCase()} PATCH THINGS UP ONSTAGE AT ${pick(VENUES).toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`After ${num(1,4)} years of very public silence, the two appeared side by side for a surprise closing number at ${pick(FESTIVALS)}. They sang a Hank Williams cover and left separately. Industry insiders called it "progress, maybe."`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Front Page",
      headline:`${a.toUpperCase()} AND ${b.toUpperCase()} BOOKED FOR SAME BENEFIT CONCERT`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The pair will share a bill at a flood-relief benefit in ${pick(CITIES)} after organizers reportedly convinced them to leave old grudges at the door. Rehearsals are being described as "cordial, with supervision."`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Industry",
      headline:`${a.toUpperCase()} DENIES REPLACING ${b.toUpperCase()} ON NEW RECORD`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Rumors spread after a studio photo showed ${a} holding a lyric sheet that fans recognized from ${b}'s shelved project. Both camps insist the collaboration was never finalized. The internet remains unconvinced.`}; },
];

// ── NPC COMEBACK STORIES ────────────────────────────────────
const NPC_COMEBACK_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Front Page",
      headline:`${a.toUpperCase()} RETURNS AFTER ${num(2,8)}-YEAR SILENCE`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The artist who walked off a ${pick(FESTIVALS)} stage in ${2025-num(2,8)} and disappeared has resurfaced with a new single and a one-paragraph statement: "I needed to hear silence for a while." The song is the best thing they've ever recorded.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Country",
      headline:`${a.toUpperCase()} BACK ON THE ROAD AFTER HEALTH BATTLE`,
      byline:`By ${pick(REPORTERS)}`,
      body:`After a ${num(6,24)}-month recovery that was never publicly confirmed, ${a} returned to the stage at ${pick(VENUES)} in ${pick(CITIES)}. The standing ovation lasted through the full intro. "I missed it more than I can say," the artist told the crowd.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues",
      headline:`LEGEND ${a.toUpperCase()} ANNOUNCES FINAL TOUR, AGAIN`,
      byline:`By ${pick(REPORTERS)}`,
      body:`This marks the ${pick(["third","fourth","second","fifth"])} farewell run announced by ${a} in the past ${num(10,20)} years. Nobody is complaining. The shows reportedly still destroy.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Industry",
      headline:`${a.toUpperCase()} SIGNS WITH ${pick(LABELS).toUpperCase()} AFTER DECADE ON OWN`,
      byline:`By ${pick(REPORTERS)}`,
      body:`"The terms are different now," ${a} told the Times. After ${num(8,14)} years releasing music independently and building a fiercely loyal fanbase, the artist says the label finally agreed to their terms — not the other way around.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Scene",
      headline:`${a.toUpperCase()}'S UNEXPECTED LIVESTREAM DRAWS ${num(80,600)}K VIEWERS`,
      byline:`By ${pick(REPORTERS)}`,
      body:`With no announcement, no promotion, and no set list, ${a} played ${num(2,4)} hours from what appeared to be a kitchen in ${pick(CITIES)}. The stream became the most-clipped music moment of the month.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Front Page",
      headline:`${a.toUpperCase()} RETURNS TO STUDIO WITH ORIGINAL ROAD BAND`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The reunion session brings back the players from ${a}'s first ${pick(["two","three","four"])} records. A source says the room has been "laughing more than working," but the first takes sound promising.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues",
      headline:`${a.toUpperCase()} TURNS ABANDONED THEATER INTO POP-UP VENUE`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The one-night event in ${pick(CITIES)} featured local openers, a borrowed PA, and ${num(300,900)} fans on folding chairs. ${a} says the space may become a permanent room if the city approves the permits.`}; },
];

// ── NPC PERSONAL LIFE STORIES ──────────────────────────────
const NPC_PERSONAL_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Scene",
      headline:`${a.toUpperCase()} MARRIES IN SURPRISE CEREMONY AT ${pick(VENUES).toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Guests believed they were attending a "private listening party." The couple exchanged vows between the second and third sets. The band played on.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Scene",
      headline:`${a.toUpperCase()} AND PARTNER ANNOUNCE SPLIT`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A joint statement described the separation as "mutual, loving, and boring to explain." The next album will reportedly be about it.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Local",
      headline:`${a.toUpperCase()} OPENS ANIMAL SHELTER IN ${pick(CITIES).toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The facility can house ${num(40,120)} animals and is funded entirely by ${a}'s touring income. "I'm on the road enough," the artist said. "Least I can do is give somebody a bed."`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Scene",
      headline:`${a.toUpperCase()} CHECKS INTO REHABILITATION FACILITY`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A statement from the artist's team said the decision was voluntary and that upcoming shows would be rescheduled. "Health first" was the full text of the announcement. The music community responded with overwhelming support.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Scene",
      headline:`${a.toUpperCase()} WELCOMES FIRST CHILD, TAKES TOURING HIATUS`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The announcement was made in a hand-written note posted to social media. The remaining ${num(8,22)} tour dates have been postponed to next year. "Some things are louder than an arena," the post read.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues",
      headline:`${a.toUpperCase()} RETURNS TO HOMETOWN FOR FIRST SHOW IN ${num(10,35)} YEARS`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The sold-out show at a ${num(200,600)}-seat venue in ${pick(CITIES)} lasted ${num(2,4)} hours. Childhood friends filled the first three rows. The encore was a song the artist has never performed live before.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Local",
      headline:`${a.toUpperCase()} PAYS OFF EVERY TAB AT FAVORITE ROADHOUSE`,
      byline:`By ${pick(REPORTERS)}`,
      body:`After a surprise late-night stop in ${pick(CITIES)}, ${a} covered the room's entire bar tab and left a note asking the owner to "keep the music loud." Regulars say nobody checked whether the receipt was real until morning.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Scene",
      headline:`${a.toUpperCase()} OPENS WRITERS RETREAT FOR UNSIGNED ARTISTS`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The three-day retreat outside ${pick(CITIES)} offers a bunk, a meal, and a quiet room to ${num(8,16)} emerging songwriters. There is no fee and, according to the invitation, "no pitch deck required."`}; },
];

// ── NPC LEGAL & BUSINESS STORIES ───────────────────────────
const NPC_LEGAL_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => { const a=pick(NPC_ARTISTS), l=pick(LABELS);
    return { section:"Industry",
      headline:`${a.toUpperCase()} SUES ${l.toUpperCase()} FOR MASTERS`,
      byline:`By ${pick(REPORTERS)}`,
      body:`In a filing that legal observers are calling aggressive but not unprecedented, ${a} is seeking full ownership of ${num(2,7)} studio albums recorded between ${2005+num(0,12)} and ${2015+num(0,8)}. The label has not commented. Industry attorneys are circling.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Industry",
      headline:`${a.toUpperCase()} LAUNCHES INDEPENDENT LABEL`,
      byline:`By ${pick(REPORTERS)}`,
      body:`"I spent years making ${pick(["them","the suits","those people"])} rich," ${a} said on a podcast this week. The imprint, called ${pick(["Hard Miles","Two-Lane","Iron Holler","Dirt Floor","Low Cotton","Red River"])} Records, will sign ${num(3,8)} acts in its first year.`}; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a);
    return { section:"Industry",
      headline:`${a.toUpperCase()} HIT WITH PLAGIARISM CLAIM FROM ${b.toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`${b} claims a ${pick(["chord progression","bridge melody","lyric hook","song structure"])} from their ${num(4,18)}-year-old album appears verbatim in ${a}'s current chart single. Music scholars who reviewed both recordings are split on the merits.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Industry",
      headline:`${a.toUpperCase()}'S ESTATE DISPUTE GOES PUBLIC`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Family members and former management are fighting over royalty rights to ${num(3,6)} decades of recordings. A court date has been set. The music, meanwhile, continues to stream.`}; },
  () => { const a=pick(NPC_ARTISTS), l=pick(LABELS);
    return { section:"Industry",
      headline:`${a.toUpperCase()} WINS RIGHT TO REISSUE FIRST ALBUM`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A judge ruled that ${a} may remaster and re-release the debut after a contract dispute with ${l}. The new edition will include ${num(3,7)} demos and a handwritten essay about the record's chaotic sessions.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Industry",
      headline:`${a.toUpperCase()} HIRES ACCOUNTANT AFTER ROYALTY SURPRISE`,
      byline:`By ${pick(REPORTERS)}`,
      body:`An audit reportedly uncovered years of missing performance royalties from regional radio and college stations. The artist's team would not name the total, calling it "enough to make the phone call worthwhile."`}; },
];

// ── NPC ODDBALL / COLOR STORIES ────────────────────────────
const NPC_ODD_STORIES: ((s:GameState)=>NewspaperStory)[] = [
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Local",
      headline:`${a.toUpperCase()} SPOTTED WASHING DISHES AT ${pick(CITIES).toUpperCase()} DINER`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A patron who recognized the platinum-selling artist says ${a} "just sort of showed up, put on an apron, and worked the lunch rush." The owner confirmed the visit but refused to say whether money changed hands.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Local",
      headline:`${a.toUpperCase()} CAUGHT BUSKING ON LOWER BROADWAY — NOBODY NOTICED`,
      byline:`By ${pick(REPORTERS)}`,
      body:`For ${num(30,90)} minutes, a ${pick(["two-time Grammy winner","platinum artist","touring headliner","Country Hall inductee"])} played original songs to passing tourists. Tips earned: $${num(7,42)}. The video has since gone mildly viral.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Scene",
      headline:`${a.toUpperCase()} PLAYS SURPRISE SET AT TRUCK STOP OUTSIDE ${pick(CITIES).toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The ${num(45,90)}-minute set happened in the parking lot of a Love's Travel Stop off I-${num(40,81)}. One attendee recorded it on a flip phone. The crowd topped out at ${num(20,60)} people. Everyone who was there says it was the best show they've ever seen.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Local",
      headline:`${a.toUpperCase()} LEAVES ${pick(["$500","$1,000","$2,000","entire tour rider"])} TIP AT ${pick(CITIES).toUpperCase()} DINER`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The server, a single parent of ${num(2,4)}, described the moment as "surreal." ${a}'s people confirmed the visit and said the tip was "the least we could do after four plates of biscuits."`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues",
      headline:`${a.toUpperCase()} RECORDS ENTIRE ALBUM IN ONE TAKE, IN A GAS STATION`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A mobile recording rig, two microphones, and a cooperative clerk in ${pick(CITIES)} produced what ${a} is calling "the only honest record I've made in years." Release date TBD; the artist says they're "still deciding if the world deserves it."`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Local",
      headline:`${a.toUpperCase()} FINDS LOST DEMO TAPES IN ATTIC`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The tapes, recorded on a four-track in ${pick(CITIES)} nearly ${num(12,30)} years ago, contain six songs the artist had forgotten entirely. A rough mix of one track is already making the rounds among collectors.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Scene",
      headline:`MYSTERY GUITAR APPEARS ON ${a.toUpperCase()} TOUR BUS`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A sunburst electric guitar with no case, note, or obvious owner was found behind the drum riser after a show at ${pick(VENUES)}. The band has posted a photo asking the public for help. Nobody has claimed it yet.`}; },
  () => { const a=pick(NPC_ARTISTS);
    return { section:"Blues",
      headline:`${a.toUpperCase()} PLAYS THREE-HOUR ENCORE AFTER POWER CUT`,
      byline:`By ${pick(REPORTERS)}`,
      body:`When the lights failed at ${pick(VENUES)}, ${a} kept the room quiet with an unplugged set and stories from the road. The audience held up phone lights until the grid came back.`}; },
];


// ── PLAYER PUBLISHING STORIES ──────────────────────────────
function playerPublishingStories(s: GameState): NewspaperStory[] {
  const out: NewspaperStory[] = [];
  const me = s.artistName || "You";

  if (s.currentPublishing) {
    const pub = s.currentPublishing;
    const typeLabel = pub.type === "admin" ? "admin deal" : pub.type === "co_pub" ? "co-publishing agreement" : "full catalog assignment";
    out.push({ section: "Industry", isPlayer: true,
      headline: `${me.toUpperCase()} SIGNS ${typeLabel.toUpperCase()} WITH ${pub.publisherName.toUpperCase()}`,
      byline: `By ${pick(REPORTERS)}`,
      body: `The ${typeLabel} gives ${pub.type === "full_assignment" ? "the publisher full ownership" : pub.type === "co_pub" ? "shared copyright control" : "collection rights while retaining copyright"}. ${pub.advance > 0 ? `A ${fmtMoney(pub.advance)} advance was part of the package.` : "No advance — just collection services."}` });
  }

  if (s.pendingPublishingOffers && s.pendingPublishingOffers.length > 0) {
    out.push({ section: "Industry", isPlayer: true,
      headline: `${me.toUpperCase()} FIELDING PUBLISHING OFFERS`,
      byline: `By ${pick(REPORTERS)}`,
      body: `Multiple publishers are circling the catalog. Sources say ${me} is weighing admin deals against co-pub proposals. The decision could reshape royalty flow for years.` });
  }

  return out;
}

// ── PLAYER SYNC STORIES ────────────────────────────────────
function playerSyncStories(s: GameState): NewspaperStory[] {
  const out: NewspaperStory[] = [];
  const me = s.artistName || "You";

  if (s.pendingSyncOffers && s.pendingSyncOffers.length > 0) {
    for (const sync of s.pendingSyncOffers) {
      const tone = sync.showType === "prestige" ? "prestigious" : sync.showType === "embarrassing" ? "controversial" : "lucrative";
      out.push({ section: sync.showType === "prestige" ? "Front Page" : "Industry", isPlayer: true,
        headline: `${sync.showName.toUpperCase()} WANTS ${me.toUpperCase()} FOR ${tone.toUpperCase()} SYNC PLACEMENT`,
        byline: `By ${pick(REPORTERS)}`,
        body: `"${sync.songTitle}" is under consideration for ${sync.showName}. The ${tone} placement would pay ${fmtMoney(sync.payout)} and ${sync.showType === "prestige" ? "elevate the artist's profile significantly." : sync.showType === "embarrassing" ? "has some fans questioning the move." : "provide steady income without much reputational risk."}` });
    }
  }

  return out;
}

// ── PLAYER BRAND / SELLOUT STORIES ─────────────────────────
function playerBrandStories(s: GameState): NewspaperStory[] {
  const out: NewspaperStory[] = [];
  const me = s.artistName || "You";
  const sellout = s.selloutScore || 0;

  if (sellout > 60) {
    out.push({ section: "Scene", isPlayer: true,
      headline: `FANS QUESTION ${me.toUpperCase()}'S AUTHENTICITY AMID BRAND DEALS`,
      byline: `By ${pick(REPORTERS)}`,
      body: `Social media is buzzing with accusations that ${me} has "sold out." The sellout meter is reading ${Math.round(sellout)}%, and the hardcore fanbase is starting to push back. "Used to be real," one comment read. "Now it's just ads."` });
  } else if (sellout > 30) {
    out.push({ section: "Scene", isPlayer: true,
      headline: `${me.toUpperCase()} WALKS THE LINE BETWEEN ART AND COMMERCE`,
      byline: `By ${pick(REPORTERS)}`,
      body: `The brand deals are piling up, but ${me} hasn't crossed the line yet. Purists are watching closely. "One more truck commercial and I'm out," a longtime fan posted.` });
  }

  const activeBrands = s.activeBrandDeals || [];
  if (activeBrands.length > 0) {
    const bigDeal = activeBrands[activeBrands.length - 1];
    out.push({ section: "Industry", isPlayer: true,
      headline: `${me.toUpperCase()} INKS DEAL WITH ${bigDeal.name.toUpperCase()}`,
      byline: `By ${pick(REPORTERS)}`,
      body: `The ${bigDeal.name} partnership adds ${fmtMoney(bigDeal.weeklyIncome)} weekly to the balance sheet. ${sellout > 40 ? "Some fans are calling it a cash grab." : "Fans seem supportive of the alignment."}` });
  }

  return out;
}

// ── PLAYER MANAGER STORIES ─────────────────────────────────
function playerManagerStories(s: GameState): NewspaperStory[] {
  const out: NewspaperStory[] = [];
  const me = s.artistName || "You";

  if (s.currentManager) {
    const mgr = s.currentManager;
    const def = MANAGERS.find(m => m.id === mgr.managerId);
    if (def) {
      let clash = false;
      if (def.type === "aggressive" && s.rep < 30) clash = true;
      if (def.type === "legend" && s.fame < 60) clash = true;
      if (def.type === "old_school" && s.themeCounts && Object.keys(s.themeCounts).some(t => t === "experimental")) clash = true;

      if (clash) {
        out.push({ section: "Industry", isPlayer: true,
          headline: `TENSIONS RISE BETWEEN ${me.toUpperCase()} AND MANAGER ${def.name.toUpperCase()}`,
          byline: `By ${pick(REPORTERS)}`,
          body: `Sources close to the camp describe "creative differences" between ${me} and ${def.name}. The manager's aggressive approach is reportedly clashing with the artist's vision. "They're butting heads on every decision," one insider said.` });
      } else {
        out.push({ section: "Industry", isPlayer: true,
          headline: `${me.toUpperCase()} AND ${def.name.toUpperCase()} BUILDING STRONG PARTNERSHIP`,
          byline: `By ${pick(REPORTERS)}`,
          body: `${def.name} is reportedly opening doors that were previously closed. The manager's industry connections are paying off, with better tour slots and label meetings on the horizon.` });
      }
    }
  }

  if (s.pendingManagerOffers && s.pendingManagerOffers.length > 0) {
    out.push({ section: "Industry", isPlayer: true,
      headline: `MANAGERS COURTING ${me.toUpperCase()}`,
      byline: `By ${pick(REPORTERS)}`,
      body: `Multiple management firms are making pitches. The right manager could accelerate ${me}'s trajectory significantly — or derail it if the fit is wrong.` });
  }

  return out;
}

// ── PLAYER RECORDING STORIES ───────────────────────────────
function playerRecordingStories(s: GameState): NewspaperStory[] {
  const out: NewspaperStory[] = [];
  const me = s.artistName || "You";

  // Active recording project
  if (s.project && s.project.weeksLeft > 0) {
    const p = s.project;
    const studio = p.studioId === "home_studio" ? "a home setup" : "a proper studio";
    const modeLabel = p.mode === "rush" ? "at a breakneck pace" : p.mode === "deliberate" ? "methodically, take by take" : "on schedule";
    out.push({ section:"Scene", isPlayer:true,
      headline:`${me.toUpperCase()} SPOTTED IN ${studio.toUpperCase()} — NEW MUSIC INCOMING`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Sources close to the project say ${me} is cutting ${p.type.toLowerCase()} material ${modeLabel}. ${p.tracks.length} track${p.tracks.length===1?"":"s"} in the can so far. Expected to wrap in ${p.weeksLeft} week${p.weeksLeft===1?"":"s"}.`});
  }

  // Recently finished but unreleased
  const recentUnreleased = (s.unreleased ?? []).filter(u => s.week - (u as any).recordedWeek < 4);
  if (recentUnreleased.length > 0) {
    const u = recentUnreleased[0];
    out.push({ section:"Industry", isPlayer:true,
      headline:`${me.toUpperCase()} HAS NEW MATERIAL IN THE CAN`,
      byline:`By ${pick(REPORTERS)}`,
      body:`A ${(u as any).type?.toLowerCase() ?? "project"} titled "${(u as any).title}" is finished and awaiting release. Insiders describe the quality as "${(u as any).avgQuality > 75 ? "career-best" : (u as any).avgQuality > 60 ? "solid" : "a grower"}."`});
  }

  return out;
}

// ── PLAYER STORIES ─────────────────────────────────────────
function playerStories(s: GameState): NewspaperStory[] {
  const out: NewspaperStory[] = [];
  const me = s.artistName || "You";
  const publicTitle = s.currentCareerIdentity ? ({ critic_darling:"Critic Darling", radio_favorite:"Radio Favorite", road_warrior:"Road Warrior", independent_spirit:"Independent Spirit", crossover_act:"Crossover Act" } as const)[s.currentCareerIdentity] : null;

  // Recent release (within last 4 weeks)
  const recent = (s.discography ?? []).filter(d => s.week - d.releasedWeek <= 4 && s.week - d.releasedWeek >= 0);
  if (recent.length > 0) {
    const r = recent[recent.length - 1];
    const verdict = r.outcome === "Viral" ? "a stone-cold smash" :
                    r.outcome === "Hit" ? "a legitimate hit" :
                    r.outcome === "Moderate" ? "a modest success" :
                    r.outcome === "Flop" ? "a commercial disappointment" : "a quiet release";
    const fmtType = r.type === "Single" ? "single" : r.type === "EP" ? "EP" : r.type === "Live Album" ? "live album" : "album";
    out.push({ section:"Front Page", isPlayer:true,
      headline:`${me.toUpperCase()} RELEASES "${r.title.toUpperCase()}" — CRITICS CALL IT ${verdict.toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`The ${fmtType} pulled ${r.peakStreams.toLocaleString()} ${hasStreaming(s.currentYear) ? "weekly streams" : "listeners per week"} at peak. ${publicTitle ? `The public has increasingly tagged ${me} as a ${publicTitle.toLowerCase()}. ` : ""}${r.criticHeadline ? `One critic wrote: "${r.criticHeadline}"` : "Reviews are still rolling in."}`,
      reputation: r.outcome === "Viral" || r.outcome === "Hit"
        ? { type:"automatic", repDelta:1 }
        : r.outcome === "Flop" ? { type:"automatic", repDelta:-1 } : undefined });
    out.push({ section:"Industry", isPlayer:true,
      headline:`TRADE PRESS REQUESTS STATEMENT FROM ${me.toUpperCase()}`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Following the release, reporters are waiting to hear how ${me} wants to frame the next chapter.`,
      reputation:{ type:"choice", choices:[
        { label:"Talk about the songs", repDelta:2, detail:"Earn respect for keeping the focus on the work." },
        { label:"Make it a victory lap", repDelta:-2, detail:"Some listeners read the tone as getting ahead of the story." },
      ] } });
  }

  // Tour activity
  if (s.tourActive) {
    out.push({ section:"Scene", isPlayer:true,
      headline:`${me.toUpperCase()} ON THE ROAD — ${s.tourActive.shows.length}-DATE RUN UNDERWAY`,
      byline:`By ${pick(REPORTERS)}`,
      body:`Sources close to the camp say crowds are "${s.fame > 40 ? "selling out fast" : s.fame > 20 ? "showing up dependable" : "small but loyal"}." Next stop: ${s.tourActive.shows[s.tourActive.progress]?.cityName ?? "TBA"}.`});
  } else if (s.tourHistory && s.tourHistory.length > 0) {
    const last = s.tourHistory[0];
    if (s.week - last.week <= 4) {
      out.push({ section:"Scene", isPlayer:true,
        headline:`${me.toUpperCase()} WRAPS RUN AT ${last.venueName.toUpperCase()}`,
        byline:`By ${pick(REPORTERS)}`,
        body:`The ${last.cityName} date drew ${last.attendancePct}% capacity. ${last.attendancePct >= 80 ? "The room was packed wall to wall." : last.attendancePct >= 50 ? "Solid turnout, solid set." : "A quiet crowd, but the band played hard."}`,
        reputation: last.attendancePct >= 80 ? { type:"automatic", repDelta:1 } : last.attendancePct < 40 ? { type:"automatic", repDelta:-1 } : undefined });
    }
  }

  // Milestones
  if (s.totalReleases === 5)  out.push(milestone(me, "FIVE RELEASES DEEP", "Half a decade's worth of work in the catalog. The arc is starting to show."));
  if (s.totalReleases === 10) out.push(milestone(me, "TEN RELEASES — A REAL BODY OF WORK", "A full discography. Critics are starting to write the long retrospectives."));
  if (s.totalReleases === 20) out.push(milestone(me, "TWENTY RELEASES — VETERAN STATUS", "The kind of catalog younger artists name-drop in interviews."));
  if (s.fame >= 50 && s.fame < 60) out.push(milestone(me, "BREAKING THROUGH", "Industry chatter has shifted. Booking agents who didn't return calls last year are calling first."));
  if (s.fame >= 80) out.push(milestone(me, "HEADLINER STATUS CONFIRMED", "Festival posters list the name in the top tier. The career trajectory is no longer a question."));
  if (s.fans >= 100000 && s.fans < 110000) out.push(milestone(me, "PASSES 100,000 FAN MARK", "Six figures of dedicated listeners. The door is open."));
  if ((s.currentLabel || s.labelSigned) && s.week % 12 === 0) out.push({ section:"Industry", isPlayer:true,
    headline:`${me.toUpperCase()}'S LABEL DEAL CONTINUES TO PAY OFF`,
    byline:`By ${pick(REPORTERS)}`,
    body:`Insiders describe the relationship as "productive, mostly." The next album is reportedly already in pre-production.`});
  if (s.activePromotion && s.week % 4 === 0) {
    out.push({ section:"Industry", isPlayer:true,
      headline:`${me.toUpperCase()} CAMPAIGN DRAWS INDUSTRY ATTENTION`,
      byline:`By ${pick(REPORTERS)}`,
      body:`With the release campaign underway, a trade reporter has asked for a quote on what comes next.`,
      reputation:{ type:"choice", choices:[
        { label:"Credit the team and the fans", repDelta:2, detail:"The grounded answer travels well around town." },
        { label:"Promise to change the whole game", repDelta:-2, detail:"The quote makes a few veteran bookers roll their eyes." },
      ] } });
  }

  return out;
}

// ── EXPANDED WORLD DESK ───────────────────────────────────
// These additions deliberately reuse the existing section pools so every issue
// keeps its established rhythm while drawing from a much deeper newsroom.
COUNTRY_STORIES.push(
  () => ({ section:"Country", headline:`${pick(NPC_ARTISTS).toUpperCase()} REVEALS "LOST" ${pick(["DEMO","DUET","LIVE SET","SONGWRITER TAPE"])}`,
    byline:`By ${pick(REPORTERS)}`, body:`The newly surfaced recording, titled "${pick(NPC_RELEASE_TITLES)}," was cut years ago in ${pick(CITIES)}. Fans are already asking for a full archive release.` }),
  () => ({ section:"Country", headline:`${pick(NPC_ARTISTS).toUpperCase()} BRINGS SONGWRITER ROUND TO ${pick(CITIES).toUpperCase()}`,
    byline:`By ${pick(REPORTERS)}`, body:`The monthly night will pair established writers with local openers. No backing tracks, no phones, and a strict two-song limit.` }),
  () => ({ section:"Country", headline:`${pick(NPC_ARTISTS).toUpperCase()} ANNOUNCES BENEFIT 45 AT ${pick(VENUES).toUpperCase()}`,
    byline:`By ${pick(REPORTERS)}`, body:`Proceeds from the one-night show will support ${pick(["working musicians","flood recovery","a rural arts fund","the local food bank"])}.` }),
  () => ({ section:"Country", headline:`RADIO PROGRAMMERS BACK ${pick(["SLOW BALLADS","TWO-STEP ANTHEMS","STEEL-GUITAR SINGLES","STRIPPED-BACK STORY SONGS"])}`,
    byline:`By ${pick(REPORTERS)}`, body:`Several regional stations say listener calls are pushing the sound back into regular rotation.` }),
);

BLUES_STORIES.push(
  () => ({ section:"Blues", headline:`${pick(NPC_ARTISTS).toUpperCase()} FINDS NEW AUDIENCE AT LATE-NIGHT RESIDENCY`, byline:`By ${pick(REPORTERS)}`,
    body:`The ${pick(CITIES)} run started as four quiet Thursdays. It now has a line around the block before soundcheck.` }),
  () => ({ section:"Blues", headline:`JUKEBOX LABEL LAUNCHES ${pick(["DELTA","HILL COUNTRY","ELECTRIC","GULF COAST"])} SERIES`, byline:`By ${pick(REPORTERS)}`,
    body:`The first release, "${pick(NPC_RELEASE_TITLES)}," will be pressed in a small run with hand-numbered sleeves.` }),
  () => ({ section:"Blues", headline:`${pick(NPC_ARTISTS).toUpperCase()} HOSTS GUITAR CLINIC FOR YOUNG PLAYERS`, byline:`By ${pick(REPORTERS)}`,
    body:`The artist spent an afternoon at a community center discussing tone, timing, and why the wrong note can be the right one.` }),
  () => ({ section:"Blues", headline:`ARCHIVISTS RESTORE TAPES FROM CLOSED ${pick(CITIES).toUpperCase()} CLUB`, byline:`By ${pick(REPORTERS)}`,
    body:`More than ${num(20,90)} sets are being cleaned up for a public listening night this fall.` }),
);

INDUSTRY_STORIES.push(
  () => ({ section:"Industry", headline:`INDEPENDENT DISTRIBUTOR OPENS DOOR TO REGIONAL ACTS`, byline:`By ${pick(REPORTERS)}`,
    body:`The company promises transparent statements and a shorter path from a merch table to a wider release.` }),
  () => ({ section:"Industry", headline:`${pick(LABELS).toUpperCase()} STARTS SONGWRITER RETREAT PROGRAM`, byline:`By ${pick(REPORTERS)}`,
    body:`Selected writers will spend a week off-grid with producers, co-writers, and more coffee than anyone should drink.` }),
  () => ({ section:"Industry", headline:`SMALL VENUES ASK FOR FAIRER TOURING TERMS`, byline:`By ${pick(REPORTERS)}`,
    body:`Club owners and independent artists are negotiating guarantees that leave room for both gas money and a future.` }),
  () => ({ section:"Industry", headline:`CATALOG SALES RISE AS LISTENERS DIG FOR DEEP CUTS`, byline:`By ${pick(REPORTERS)}`,
    body:`Older albums are finding a second life through playlists built by fans rather than marketing departments.` }),
);

SCENE_STORIES.push(
  () => ({ section:"Scene", headline:`MIDNIGHT PICKERS TURN ${pick(CITIES).toUpperCase()} PARKING LOT INTO JAM SESSION`, byline:`By ${pick(REPORTERS)}`,
    body:`Nobody is certain who started the first chorus. By dawn, a crowd had formed around a borrowed upright bass.` }),
  () => ({ section:"Scene", headline:`${pick(VENUES).toUpperCase()} ADDS WEEKLY LOCAL-OPENER SLOT`, byline:`By ${pick(REPORTERS)}`,
    body:`The venue will pay each opener and keep the room open long enough for a proper second set.` }),
  () => ({ section:"Scene", headline:`FANS REVIVE HAND-PAINTED SHOW POSTERS`, byline:`By ${pick(REPORTERS)}`,
    body:`Screen printers across the region say small-run posters are selling before the headliner takes the stage.` }),
  () => ({ section:"Scene", headline:`SUNDAY AFTERNOON LISTENING CLUB SELLS OUT AGAIN`, byline:`By ${pick(REPORTERS)}`,
    body:`The rule remains simple: bring a record, tell a story, and let the whole side play.` }),
);

LOCAL_STORIES.push(
  () => ({ section:"Local", headline:`${pick(CITIES).toUpperCase()} DINER ADDS SONGWRITER SPECIAL TO MENU`, byline:`By ${pick(REPORTERS)}`,
    body:`A late-night plate, an open booth, and coffee that keeps arriving until the last verse is finished.` }),
  () => ({ section:"Local", headline:`COMMUNITY RADIO MARATHON RAISES MONEY FOR MUSIC CLASSES`, byline:`By ${pick(REPORTERS)}`,
    body:`Requests ran from tearjerkers to barn burners, with every pledge matched by a local business.` }),
  () => ({ section:"Local", headline:`NEIGHBORS SAVE OLD NEON SIGN FROM THE SCRAP YARD`, byline:`By ${pick(REPORTERS)}`,
    body:`The restored sign will hang above a new all-ages room with a small stage and a stubbornly cheap cover.` }),
  () => ({ section:"Local", headline:`RAIN DELAYS OUTDOOR SET, CROWD SINGS THROUGH IT`, byline:`By ${pick(REPORTERS)}`,
    body:`The band never made it onstage, but the audience knew every word by the time the clouds cleared.` }),
);

CHART_STORIES.push(
  () => ({ section:"Charts", headline:`LISTENER-MADE PLAYLISTS SEND STORY SONGS CLIMBING`, byline:`By ${pick(REPORTERS)}`,
    body:`The month’s fastest-growing lists are built around lyrics, live takes, and songs that take their time getting somewhere.` }),
  () => ({ section:"Charts", headline:`${pick(NPC_ARTISTS).toUpperCase()} GAINS GROUND WITH A B-SIDE`, byline:`By ${pick(REPORTERS)}`,
    body:`The overlooked cut has become a crowd singalong after clips from the road began circulating online.` }),
  () => ({ section:"Charts", headline:`VINYL PREORDERS LIFT INDIE RELEASE INTO TOP ${num(15,50)}`, byline:`By ${pick(REPORTERS)}`,
    body:`A limited pressing and patient word of mouth did what a giant marketing budget could not.` }),
);

NPC_RIVALRY_STORIES.push(
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a); return { section:"Front Page", headline:`${a.toUpperCase()} AND ${b.toUpperCase()} COMPETE FOR SAME PRODUCER`, byline:`By ${pick(REPORTERS)}`, body:`Both camps booked time with ${pick(PRODUCERS)} within days of each other. The producer’s answer was reportedly, "Send the songs."` }; },
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a); return { section:"Scene", headline:`${a.toUpperCase()} ANSWERS ${b.toUpperCase()} WITH SURPRISE COVER`, byline:`By ${pick(REPORTERS)}`, body:`The choice of song felt pointed, though neither artist has said a word about it publicly.` }; },
);
NPC_COMEBACK_STORIES.push(
  () => ({ section:"Front Page", headline:`${pick(NPC_ARTISTS).toUpperCase()} RETURNS TO THE ROAD WITH SMALL-ROOM TOUR`, byline:`By ${pick(REPORTERS)}`, body:`The comeback run skips arenas in favor of rooms where every seat is close enough to hear the pick scrape.` }),
  () => ({ section:"Country", headline:`${pick(NPC_ARTISTS).toUpperCase()} REISSUES CULT FAVORITE "${pick(NPC_RELEASE_TITLES).toUpperCase()}"`, byline:`By ${pick(REPORTERS)}`, body:`The new edition includes live cuts, liner notes, and a promise that no one touched the original mix.` }),
);
NPC_PERSONAL_STORIES.push(
  () => ({ section:"Scene", headline:`${pick(NPC_ARTISTS).toUpperCase()} OPENS DOORS FOR YOUNG WRITERS`, byline:`By ${pick(REPORTERS)}`, body:`A new monthly workshop gives unsigned writers a room, a mentor, and an honest critique.` }),
  () => ({ section:"Country", headline:`${pick(NPC_ARTISTS).toUpperCase()} TAKES A QUIET MONTH OFF THE GRID`, byline:`By ${pick(REPORTERS)}`, body:`The artist’s camp says the break is for rest, family, and a stack of songs that can wait.` }),
);
NPC_LEGAL_STORIES.push(
  () => ({ section:"Industry", headline:`${pick(NPC_ARTISTS).toUpperCase()} SETTLES ROYALTY DISPUTE WITH FORMER PARTNER`, byline:`By ${pick(REPORTERS)}`, body:`Both sides called the agreement private and fair, which is about as close to peace as Music Row gets.` }),
  () => ({ section:"Industry", headline:`VENUE OWNERS PUSH BACK ON TICKET-BOT BILL`, byline:`By ${pick(REPORTERS)}`, body:`The proposed rules would limit bulk purchases and make more face-value tickets available to fans.` }),
);
NPC_ODD_STORIES.push(
  () => ({ section:"Local", headline:`TOWN NAMES STREET AFTER ${pick(NPC_ARTISTS).toUpperCase()}'S TOUR BUS`, byline:`By ${pick(REPORTERS)}`, body:`The bus broke down there twice, which locals say is enough history for a plaque.` }),
  () => ({ section:"Scene", headline:`${pick(NPC_ARTISTS).toUpperCase()} RECORDS ENTIRE EP IN A GRAIN SILO`, byline:`By ${pick(REPORTERS)}`, body:`The natural echo was the point. The engineer still has questions about the dust.` }),
);

// A second desk of evergreen stories keeps recurring issues varied without
// changing their size, player coverage, or mechanical effects.
COUNTRY_STORIES.push(
  () => ({ section:"Country", headline:`${pick(NPC_ARTISTS).toUpperCase()} CUTS ACOUSTIC VERSION OF FAN FAVORITE`, byline:`By ${pick(REPORTERS)}`,
    body:`The stripped-back session was taped after midnight at ${pick(VENUES)} with one microphone, a borrowed upright piano, and no second takes.` }),
  () => ({ section:"Country", headline:`${pick(NPC_ARTISTS).toUpperCase()} REVIVES OLD-FASHIONED RADIO REQUEST LINE`, byline:`By ${pick(REPORTERS)}`,
    body:`Listeners can call in one song and one reason it matters. The station says the stories have become as popular as the records.` }),
);

BLUES_STORIES.push(
  () => ({ section:"Blues", headline:`${pick(NPC_ARTISTS).toUpperCase()} BRINGS JUKE JOINT REVUE TO ${pick(CITIES).toUpperCase()}`, byline:`By ${pick(REPORTERS)}`,
    body:`The traveling bill features three bands, a horn section, and a promise that nobody will leave before the last slow blues.` }),
  () => ({ section:"Blues", headline:`HAND-BUILT AMPLIFIER SHOP BECOMES PILGRIMAGE STOP`, byline:`By ${pick(REPORTERS)}`,
    body:`Players from across the region are lining up for custom repairs and the owner’s famously blunt advice about tone.` }),
);

INDUSTRY_STORIES.push(
  () => ({ section:"Industry", headline:`REGIONAL RADIO GROUP EXPANDS LOCAL-MUSIC HOURS`, byline:`By ${pick(REPORTERS)}`,
    body:`Program directors say the new evening block will favor requests, local sessions, and songs that have already proved themselves in rooms.` }),
  () => ({ section:"Industry", headline:`SMALL PRESSING PLANT ADDS NIGHT SHIFT FOR INDIE ORDERS`, byline:`By ${pick(REPORTERS)}`,
    body:`The added capacity will not end the backlog, but it may get a few patient artists their records before the next tour.` }),
);

SCENE_STORIES.push(
  () => ({ section:"Scene", headline:`${pick(FESTIVALS).toUpperCase()} ADDS SUNRISE SONGWRITER STAGE`, byline:`By ${pick(REPORTERS)}`,
    body:`The new set begins before the gates fully open, with coffee, folding chairs, and no production beyond a quiet PA.` }),
  () => ({ section:"Scene", headline:`TOUR BUS BOOK EXCHANGE BECOMES ROAD TRADITION`, byline:`By ${pick(REPORTERS)}`,
    body:`A dog-eared novel left in a green room in ${pick(CITIES)} has now traveled through twelve venues and collected handwritten notes in the margins.` }),
);

LOCAL_STORIES.push(
  () => ({ section:"Local", headline:`${pick(CITIES).toUpperCase()} LIBRARY OPENS LISTENING BOOTH FOR LOCAL DEMOS`, byline:`By ${pick(REPORTERS)}`,
    body:`The small archive includes self-released CDs, cassette recordings, and a handwritten sign asking visitors to leave the cases where they found them.` }),
  () => ({ section:"Local", headline:`OLD THEATER MARQUEE LIGHTS UP FOR COMMUNITY SING`, byline:`By ${pick(REPORTERS)}`,
    body:`No headliner was announced. By nightfall, half the neighborhood had brought a chair and somebody had found a pedal steel.` }),
);

CHART_STORIES.push(
  () => ({ section:"Charts", headline:`LIVE VERSIONS OUTPACE STUDIO CUTS ON REGIONAL PLAYLISTS`, byline:`By ${pick(REPORTERS)}`,
    body:`Listeners are gravitating toward crowd noise, missed notes, and performances that sound like someone had to be there.` }),
  () => ({ section:"Charts", headline:`${pick(NPC_ARTISTS).toUpperCase()} CLIMBS AFTER COLLEGE-RADIO BREAKOUT`, byline:`By ${pick(REPORTERS)}`,
    body:`A late-night host played the song once, then twice more after callers would not stop asking for it.` }),
);

NPC_RIVALRY_STORIES.push(
  () => { const a=pick(NPC_ARTISTS), b=pickOther(NPC_ARTISTS,a); return { section:"Industry", headline:`${a.toUpperCase()} AND ${b.toUpperCase()} BOTH CLAIM SAME CO-WRITE`, byline:`By ${pick(REPORTERS)}`, body:`The disputed song has not been released, but two sets of social posts suggest the chorus has already become a point of pride.` }; },
);
NPC_COMEBACK_STORIES.push(
  () => ({ section:"Blues", headline:`${pick(NPC_ARTISTS).toUpperCase()} RETURNS WITH SUNDAY-NIGHT RESIDENCY`, byline:`By ${pick(REPORTERS)}`, body:`The weekly set is deliberately small, long on stories, and already impossible to get into after 8 p.m.` }),
);

// ── LETTERS TO THE EDITOR ──────────────────────────────────
const LETTER_CITIES = [
  "Nashville, TN","Memphis, TN","Knoxville, TN","Chattanooga, TN","Bowling Green, KY",
  "Asheville, NC","Birmingham, AL","Tuscaloosa, AL","Macon, GA","Athens, GA","Atlanta, GA",
  "Lubbock, TX","Austin, TX","Houston, TX","Dallas, TX","Oklahoma City, OK","Tulsa, OK",
  "Little Rock, AR","Jackson, MS","Clarksdale, MS","Shreveport, LA","New Orleans, LA",
  "St. Louis, MO","Branson, MO","Louisville, KY","Roanoke, VA","Charleston, WV",
  "Bakersfield, CA","Boise, ID","Cheyenne, WY","Bismarck, ND","Topeka, KS",
];
const LETTER_FIRST = ["Wilma","Earl","Doris","Hank","Ruby","Cletus","Mabel","Otis","Eunice","Buck","Loretta","Dwayne","Pearl","Reba","Travis","Bonnie","Jerry","Lila","Ronnie","Gladys","Burl","Tammy","Roscoe","Naomi","Cleve","Willa","Joe Bob","Ladonna","Merle","Sue Ellen"];
const LETTER_LAST = ["Pickens","Hatfield","McCoy","Gentry","Strait","Buford","Boudreaux","Tatum","Whitley","Combs","Pruitt","Yoakum","Tisdale","Doolittle","Hargrove","Sutter","Bullard","Wainwright","Skaggs","Hollis"];

function letterSignature(): string {
  return `${pick(LETTER_FIRST)} ${pick(LETTER_LAST)}`;
}

type LetterFn = (s: GameState, me: string) => LetterToEditor;

const PRAISE_LETTERS: LetterFn[] = [
  (_s,me) => ({ tone:"praise", signature:letterSignature(), city:pick(LETTER_CITIES),
    body:`Editor — I drove three hours through a thunderstorm to catch ${me} at a roadhouse last spring, and I'd drive thirty more. This is the real stuff. Tell the suits in town we don't need any more polish.` }),
  (_s,me) => ({ tone:"praise", signature:letterSignature(), city:pick(LETTER_CITIES),
    body:`Sir or Madam — My grandfather played pedal steel for forty years and he says ${me} reminds him of the old days, before everybody started singing about pickup trucks like they were people. High compliment from a hard man.` }),
  (_s,me) => ({ tone:"praise", signature:letterSignature(), city:pick(LETTER_CITIES),
    body:`To Whom It May Concern — Put me down as a lifetime subscriber to anything ${me} ever does. That voice could talk a barn cat off a hot tin roof.` }),
  (_s,me) => ({ tone:"praise", signature:letterSignature(), city:pick(LETTER_CITIES),
    body:`Editor — Heard ${me} on the radio while driving home from a double shift. Sat in my truck in the driveway until the song ended. That's the highest compliment a working person can pay an artist.` }),
];

// Letters should make the paper feel like a community publication, not a fan
// inbox. These react to the wider scene and do not mention the player.
const WORLD_LETTERS: LetterFn[] = [
  (_s,_me) => ({ tone:"industry", signature:letterSignature()+", Promoter", city:pick(LETTER_CITIES), body:`Editor — Everybody is arguing about ticket prices, but nobody is talking about the little rooms keeping music alive. Give me a packed club and a fair bar tab over another sponsored arena any night.` }),
  (_s,_me) => ({ tone:"critical", signature:letterSignature()+", Listener", city:pick(LETTER_CITIES), body:`To the Editor — If one more label announces a "roots revival" with a pop star in a denim jacket, I may move to the woods. The real songs are already being played in rooms nobody is filming.` }),
  (_s,_me) => ({ tone:"fan", signature:letterSignature()+", Festival Volunteer", city:pick(LETTER_CITIES), body:`Editor — The new festival grounds need shade, water, and fewer VIP fences. The bands are doing their part. Maybe the people selling the $18 lemonade could do theirs.` }),
  (_s,_me) => ({ tone:"industry", signature:letterSignature()+", Record Store Owner", city:pick(LETTER_CITIES), body:`Dear Editor — Customers still want something they can hold. They ask for old records, local demos, and liner notes. Streaming is convenient; a good record has a pulse.` }),
  (_s,_me) => ({ tone:"weird", signature:letterSignature()+", Concerned Neighbor", city:pick(LETTER_CITIES), body:`Editor — The songwriter round down the street ends at midnight on paper and at 2 a.m. in reality. I support the arts. I also support sleep. Please print both sides.` }),
  (_s,_me) => ({ tone:"critical", signature:letterSignature()+", Former Roadie", city:pick(LETTER_CITIES), body:`Sir or Madam — Every band says the road builds character. The road builds potholes, unpaid invoices, and a deep knowledge of truck-stop coffee. Still, I miss it.` }),
];

function generateLetters(s: GameState): LetterToEditor[] {
  const me = s.artistName || "the artist";
  const fame = s.fame ?? 0;
  if (fame < 10) return [];

  const pools: LetterFn[][] = [];
  // World letters are the default voice of the paper.
  pools.push(WORLD_LETTERS);
  // Player-directed praise/criticism/fan mail is selected separately below so
  // the main column remains about the wider community.

  const targetCount = fame >= 60 ? 4 : fame >= 30 ? 3 : 2;
  const out: LetterToEditor[] = [];
  const usedBodies = new Set<string>();
  let attempts = 0;
  while (out.length < targetCount && attempts < 35) {
    attempts++;
    const pool = pick(pools);
    const letter = pick(pool)(s, me);
    const key = letter.body.slice(0, 40);
    if (usedBodies.has(key)) continue;
    usedBodies.add(key);
    out.push(letter);
  }
  // Add one player letter only when the artist is established enough to have
  // public mail, and never let it displace the wider community voice.
  if (fame >= 20 && out.length < targetCount + 1) {
    const letter = pick(PRAISE_LETTERS)(s, me);
    if (!out.some(item => item.body.slice(0, 40) === letter.body.slice(0, 40))) out.push(letter);
  }
  return out;
}

function milestone(me: string, title: string, body: string): NewspaperStory {
  return { section:"Front Page", isPlayer:true,
    headline:`${me.toUpperCase()}: ${title}`,
    byline:`By ${pick(REPORTERS)}`,
    body };
}

   // ─── GENERATOR ──────────────────────────────────────────────
   export function generateNashvilleTimes(s: GameState): NewspaperIssue {
     const stories: NewspaperStory[] = [];
     const used = new Set<string>();

     function tryAdd(story: NewspaperStory): boolean {
       if (!hasStreaming(s.currentYear) && /\b(?:streams?|streaming|playlists?|spotify|livestream)\b/i.test(story.headline + " " + story.body)) return false;
       const key = story.headline.slice(0, 40);
       if (used.has(key)) return false;
       used.add(key);
       stories.push(story);
       return true;
     }

     const dates=awardDates(s.week);
     const ceremony=s.week===dates.ceremony;
     const awards=ceremony?s.awardState?.history[0]:s.awardState?.season;
     if(awards && awards.year===dates.year && (ceremony || s.week===dates.nominations)) {
       const list=awards.ballots.filter(b=>b.nominees.length);
       const mine=list.filter(b=>ceremony?b.nominees[0].player:b.nominees.some(n=>n.player));
       const headline=mine.length
         ? s.artistName+(ceremony?" wins ":" nominated for ")+mine.map(b=>prize(b.category).name).join(", ")
         : dates.year+(ceremony?" jury names the winners":" awards shortlist announced");
       const body=list.map(b=>{
         const n=b.nominees[0];
         const upset=ceremony && b.nominees.some(other=>other.merit>n.merit);
         return n.artist+(ceremony?(upset?" pulls off an upset in ":" wins "):" leads the field for ")+prize(b.category).name+" with “"+n.title+"”.";
       }).join(" ");
       if(body) tryAdd({section:"Front Page",headline,body,byline:"Awards desk",isPlayer:mine.length>0});
     }

     // Player stories are selective: the paper is about the whole Nashville
     // scene, with room reserved for the player's genuinely important news.
     const player = playerStories(s);
     const rec = playerRecordingStories(s);
     const pub = playerPublishingStories(s);
     const sync = playerSyncStories(s);
     const brand = playerBrandStories(s);
     const mgr = playerManagerStories(s);
     const playerCandidates = [...rec, ...player, ...pub, ...sync, ...brand, ...mgr]
       .map((story, index) => ({ story, index, score: (story.section === "Front Page" ? 4 : 0) + (story.reputation ? 3 : 0) + (story.section === "Charts" ? 2 : 0) - index * 0.001 }))
       .sort((a, b) => b.score - a.score);
     for (const entry of playerCandidates.slice(0, 3)) tryAdd(entry.story);

     // Always one chart/trend story
     const news = s.industry?.news.filter(item=>item.week>s.week-4) ?? [];
     const lead = news.find(item=>item.headline.endsWith("takes the top spot")) ?? news[0];
     if (lead) {
       tryAdd({section:"Industry",byline:"National desk",headline:lead.headline,body:lead.body});
       const feature = news.find(item=>item!==lead && /bows out|returns to|signs with|goes independent/.test(item.headline));
       if (feature) tryAdd({section:"Industry",byline:"Label desk",headline:feature.headline,body:feature.body});
     } else tryAdd(pick(CHART_STORIES)(s));

     // ── GUARANTEED NPC WORLD STORIES ───────────────────────────
     // Each issue always has at least one rivalry/feud, one personal/comeback,
     // and one oddball — so the paper feels like a real publication.
     const npcSpotlightPools = [NPC_RIVALRY_STORIES, NPC_COMEBACK_STORIES, NPC_PERSONAL_STORIES, NPC_LEGAL_STORIES, NPC_ODD_STORIES];
     // Pick 4 distinct NPC spotlight stories from different categories (increased from 3)
     const shuffledNpc = [...npcSpotlightPools].sort(() => Math.random() - 0.5);
     for (const pool of shuffledNpc.slice(0, 4)) {
       let added = false, att = 0;
       while (!added && att++ < 6) added = tryAdd(pick(pool)(s));
     }

     // ── GENRE / INDUSTRY / SCENE FILLER ───────────────────────
     // Fill remaining slots with the classic pools
     const fillerPools = [COUNTRY_STORIES, BLUES_STORIES, INDUSTRY_STORIES, SCENE_STORIES, LOCAL_STORIES];
      const sceneStories = getSceneHeadlineEvents(s, 2);
      sceneStories.forEach((event, index) => {
        tryAdd({
          section: index === 0 ? "Scene" : "Local",
          headline: event.headline,
          byline: "Scene Desk",
          body: event.body,
        });
      });
     const target = 18; // aim for ~18 total stories per issue (increased from 9)
     let attempts = 0;
     while (stories.length < target && attempts++ < 60) { // increased attempts
       tryAdd(pick(pick(fillerPools))(s));
     }

     const monthsIn = Math.floor(s.week / 4);
     const automaticRepDelta = stories.reduce((total, story) =>
       total + (story.reputation?.type === "automatic" ? story.reputation.repDelta ?? 0 : 0), 0);

     const chart = buildChart(s.catalog, s.week, s.regularFans===undefined ? undefined : s.rivals, s.industry);
     const playerAtNumberOne = chart.some(entry => entry.isMe && entry.pos === 1);
     const justSignedLabel = !!s.currentLabel && s.week - s.currentLabel.signedAtWeek <= 1;
     const firstReleaseWindow = s.totalReleases === 1 && s.weeksSinceRelease <= 1;
     const edition: NewspaperEdition | undefined = playerAtNumberOne
       ? "extra"
       : justSignedLabel || firstReleaseWindow
         ? "special"
         : undefined;
     const topChart = chart.slice(0, 5).map(entry => ({
       pos: entry.pos,
       title: entry.title,
       artist: entry.artist,
       isPlayer: !!entry.isMe,
     }));
     const playerEntry = chart.find(entry => entry.isMe);
     const chartWatch = playerEntry && playerEntry.pos > 5
       ? [...topChart, { pos: playerEntry.pos, title: playerEntry.title, artist: "You", isPlayer: true }]
       : topChart;

     return {
       volume: 1 + Math.floor(monthsIn / 12),
       issue: (monthsIn % 12) + 1,
       week: s.week,
       weather: pick(WEATHER),
       stories,
       letters: generateLetters(s),
       automaticRepDelta,
       edition,
       chartWatch,
     };
   }
