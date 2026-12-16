import type { GameState } from "../gameLogic";

export type Reward = Partial<Record<"money" | "fans" | "rep" | "hype" | "energy" | "burnout", number>>;
export type Option = [label: string, reward: Reward, detail?: string];
export type Scene = [photo: number, title: string, body: string, left: Option, right: Option];
export type Thread = {
  id: string;
  due: number;
  started: number;
  path: number[];
  city: string;
  song: string;
  track?: string;
  release?: string;
  contact?: string;
  anniversaryOnly?: boolean;
  radioAnswer?: import("./onAirStory").Response;
};
type Chapter = {
  ready: (s: GameState) => boolean;
  scenes: (t: Thread) => Scene[];
};
// Each scene remembers earlier choices. Location, people and song names belong
// to the original encounter even after the artist changes their working team.
export const chapters: Record<string, Chapter> = {
  lantern: {
    ready: (s) => s.totalShows >= 1,
    scenes: ({ city, path: [help, poster, night] }) => [
      [
        5,
        "The last light",
        "The Lantern back in " +
          city +
          " has a bucket under the stage lights. Ruth can cover the electric bill or fix the roof. She asks for a hand.",
        ["Pay the roofer", { money: -180, rep: 3 }],
        ["Work the benefit door", { energy: -12, fans: 35 }],
      ],
      [
        5,
        "A name on the wall",
        help
          ? "Ruth saved your handwritten door list. Half those names want to hear you play."
          : "The roof held through a week of rain. Ruth wants to hang your picture over the bar.",
        ["Put the whole crew on it", { rep: 3 }],
        ["Send a signed portrait", { hype: 6 }],
      ],
      [
        3,
        "Standing room",
        poster
          ? "Your portrait is in the local paper. A line curls around the block."
          : "Everyone in the crew photo brought family. Ruth is out of folding chairs.",
        ["Leave room for locals", { fans: 55 }],
        ["Sell the last tables", { money: 210 }],
      ],
      [
        5,
        "The spare key",
        night
          ? "The table money bought a new lock. Ruth mails you the spare key."
          : "The regulars cut you a key. Ruth says the Lantern is yours on quiet nights.",
        ["Host a writers’ night", { energy: -8, rep: 5 }],
        ["Keep it for rehearsals", { energy: 12 }],
      ],
    ],
  },
  opener: {
    ready: (s) => s.totalShows >= 4,
    scenes: ({ path: [loan, credit, offer] }) => [
      [
        7,
        "A string short",
        "Kit Bell is about to play a first paid set. The bridge on Kit’s guitar has come loose.",
        ["Lend your guitar", { rep: 3 }],
        ["Pay for a rental", { money: -65, fans: 28 }],
      ],
      [
        8,
        "Three chords",
        loan
          ? "Kit sends back the rental receipt with a verse on the back."
          : "You find a verse tucked between the strings when Kit returns your guitar.",
        ["Write the next verse", { energy: -8, hype: 6 }],
        ["Tell Kit to finish it solo", { rep: 3 }],
      ],
      [
        3,
        "The bigger name",
        credit
          ? "Kit’s solo tune is all over local radio. Now Kit wants you on the bill."
          : "The song you wrote together landed Kit a headline show. There’s a spot for you.",
        ["Take the guest verse", { fans: 80, energy: -10 }],
        ["Watch from the wings", { burnout: -6 }],
      ],
      [
        7,
        "The other side",
        offer
          ? "Kit spots you in the wings and brings you a backstage pass."
          : "Kit keeps the guest mic up for the encore. The new opening act looks terrified.",
        ["Introduce the opener", { rep: 5 }],
        ["Join the curtain call", { hype: 9 }],
      ],
    ],
  },
  home: {
    ready: (s) => s.week >= 3,
    scenes: ({ city, path: [visit, verse, permission] }) => [
      [
        11,
        "The kitchen piano",
        "Your aunt in " +
          city +
          " is clearing out her house. She found a piano roll with your grandfather’s name penciled on it.",
        ["Go help her pack", { energy: -8, burnout: -6 }],
        ["Send for the roll", { money: -25, energy: 4 }],
      ],
      [
        8,
        "A missing measure",
        visit
          ? "The package arrives bent at one end. The last few notes are gone."
          : "At the kitchen piano, your aunt hums the ending. The paper runs out a bar early.",
        ["Finish the melody", { energy: -5, hype: 4 }],
        ["Leave the silence", { rep: 2 }],
      ],
      [
        11,
        "The family copy",
        verse
          ? "That pause has everyone leaning closer. A local historian asks for the roll."
          : "Your aunt says the new ending sounds just like him. A local historian asks for the roll.",
        ["Donate the original", { rep: 4 }],
        ["Keep it in the family", { burnout: -8 }],
      ],
      [
        8,
        "Sunday afternoon",
        permission
          ? "Your cousins gather to hear the roll again. Someone sets a recorder on the piano."
          : "The archive invites the family to hear the restored roll. A recorder is running.",
        ["Share the recording", { fans: 45 }],
        ["Keep a private copy", { energy: 10 }],
      ],
    ],
  },
  roads: {
    ready: (s) => !!s.tourActive,
    scenes: ({ path: [ride, film, cut] }) => [
      [
        4,
        "Exit 41",
        "A photographer at the truck stop is documenting touring musicians. She asks for a ride to the county line.",
        ["Make room for Jo", { energy: -6, rep: 3 }],
        ["Buy her a bus ticket", { money: -32, hype: 3 }],
      ],
      [
        4,
        "Contact sheet",
        ride
          ? "Jo shot your van through the bus window. One frame looks like a record sleeve."
          : "Jo caught the whole crew asleep at a rest stop. She sends you the negatives.",
        ["License the picture", { money: -90, hype: 8 }],
        ["Ask for a small print", { rep: 2 }],
      ],
      [
        9,
        "Roadside America",
        film
          ? "Your print is the centerpiece of Jo’s first gallery show."
          : "Jo asks to borrow the picture you licensed for her gallery show.",
        ["Record the gallery guide", { fans: 50, energy: -6 }],
        ["Let the picture speak", { rep: 3 }],
      ],
      [
        4,
        "Last mile",
        cut
          ? "The silent exhibit won a local prize. Jo asks for a closing caption."
          : "Your voice plays at the gallery exit. Jo needs one last line.",
        ["Name the whole crew", { rep: 4 }],
        ["Dedicate it to the fans", { fans: 64 }],
      ],
    ],
  },
  single: {
    ready: (s) => !!s.currentLabel && s.catalog.length > 0,
    scenes: ({ song, contact, path: [push, edit, spin] }) => [
      [
        6,
        "The second single",
        contact +
          " wants another push for “" +
          song +
          "”. Your first instinct is to give a different song a chance.",
        ["Back the label", { hype: 6 }],
        ["Make your own pitch", { energy: -6, rep: 4 }],
      ],
      [
        2,
        "Thirty seconds",
        push
          ? "Your pitch got the team listening. They want a short proof of concept."
          : "A campaign for “" + song + "” needs a short introduction.",
        ["Cut a spoken intro", { energy: -8, fans: 42 }],
        ["Hire a session player", { money: -160, hype: 9 }],
      ],
      [
        1,
        "The listening room",
        edit
          ? "Listeners keep asking who played that intro."
          : "The spoken intro split the listening panel down the middle.",
        ["Invite the panel backstage", { energy: -9, rep: 4 }],
        ["Release the outtakes", { fans: 60 }],
      ],
      [
        6,
        "Fine print",
        spin
          ? "The outtakes brought in a request for an advertising license."
          : "A producer in the panel wants a few seconds for an ad.",
        ["License the intro", { money: 450, rep: -2 }],
        ["Keep it off commercials", { rep: 4 }],
      ],
    ],
  },
  press: {
    ready: (s) => s.fame >= 8 && s.totalReleases > 0,
    scenes: ({ city, path: [talk, reply, truth] }) => [
      [
        9,
        "Off the record",
        "Mara from the weekly paper has a story about your early days in " +
          city +
          ". She wants your side before it runs.",
        ["Talk over breakfast", { energy: -6, hype: 6 }],
        ["Send a short statement", { rep: 2 }],
      ],
      [
        9,
        "The headline",
        talk
          ? "Your statement made the front page. The headline makes you sound homesick."
          : "Mara printed your joke about leaving town. Nobody can tell you were kidding.",
        ["Write a correction", { rep: 3 }],
        ["Laugh along", { hype: 8 }],
      ],
      [
        11,
        "Letters to the editor",
        reply
          ? "Readers send jokes of their own. One is from your old neighbor."
          : "The correction brought a letter from your old neighbor backing you up.",
        ["Read the letter aloud", { fans: 55 }],
        ["Thank them privately", { burnout: -5 }],
      ],
      [
        9,
        "The follow-up",
        truth
          ? "Mara respects your silence and offers you the last paragraph."
          : "The reading makes Mara rethink the piece. She hands you the last paragraph.",
        ["Write about home", { rep: 4 }],
        ["Plug your music", { hype: 9 }],
      ],
    ],
  },
  rest: {
    ready: (s) => s.burnout >= 35,
    scenes: ({ path: [breaks, coach, rest] }) => [
      [
        8,
        "A note gone thin",
        "Your voice drops out on a high note you used to hit without thinking. A friend hands you a vocal coach’s number.",
        ["Book a lesson", { money: -110, burnout: -12 }],
        ["Spend a quiet evening", { energy: 9 }],
      ],
      [
        11,
        "No talking",
        breaks
          ? "The quiet evening helped. Your friend suggests making it a habit."
          : "Your coach prescribes one wordless morning every week.",
        ["Keep mornings quiet", { burnout: -8 }],
        ["Practice softer songs", { energy: -4, rep: 3 }],
      ],
      [
        8,
        "Lower key",
        coach
          ? "One of the quiet arrangements really suits your voice."
          : "In the quiet you hear a lower harmony you missed before.",
        ["Try it for listeners", { fans: 48, energy: -4 }],
        ["Keep it as a warmup", { energy: 10 }],
      ],
      [
        7,
        "Pass it on",
        rest
          ? "A singer hears your warmup through the wall."
          : "A singer asks how you got that soft sound in front of a crowd.",
        ["Teach them the part", { rep: 4 }],
        ["Recommend the coach", { burnout: -5 }],
      ],
    ],
  },
  catalog: {
    ready: (s) => s.catalog.some((r) => r.weeksActive >= 12),
    scenes: ({ song, path: [copy, cover, price] }) => [
      [
        8,
        "The long shelf",
        "A record shop has a handwritten request for “" +
          song +
          "” pinned behind the till. The ink is fading.",
        ["Mail a signed copy", { money: -20, fans: 30 }],
        ["Call the shop", { rep: 2 }],
      ],
      [
        5,
        "Window display",
        copy
          ? "The owner remembers your call. She wants a few words for the window."
          : "Your signed copy is in the front window. The owner wants a caption.",
        ["Tell the song’s story", { fans: 60 }],
        ["Let the staff write it", { rep: 3 }],
      ],
      [
        8,
        "Collector’s item",
        cover
          ? "The clerk’s caption starts a bidding war over an early pressing."
          : "A detail in your story makes an early pressing worth a small fortune.",
        ["Authenticate it for a fee", { money: 250 }],
        ["Sign it for charity", { rep: 4 }],
      ],
      [
        3,
        "Side two",
        price
          ? "The charity buyer wants to hear the B-side live."
          : "The collector pays up and asks about the B-side.",
        ["Play an acoustic version", { fans: 90, energy: -10 }],
        ["Send handwritten chords", { rep: 4 }],
      ],
    ],
  },
  legacy: {
    ready: (s) => s.totalShows >= 15 && s.totalReleases >= 5,
    scenes: ({ city, path: [box, room, guest] }) => [
      [
        11,
        "A box of stubs",
        "A music teacher in " +
          city +
          " saved ticket stubs from your shows. Her class is making a local music exhibit.",
        ["Send a stage jacket", { money: -60, rep: 4 }],
        ["Record a greeting", { fans: 55 }],
      ],
      [
        5,
        "Opening day",
        box
          ? "Your greeting plays at the door. The students want a second recording."
          : "The jacket looks tiny under glass. The students ask for a story about it.",
        ["Tell the embarrassing one", { hype: 10 }],
        ["Talk about the band", { rep: 4 }],
      ],
      [
        7,
        "After class",
        room
          ? "A student wants to know how to start a band."
          : "The shyest student writes you a funny song in reply.",
        ["Offer a lesson", { energy: -9, rep: 5 }],
        ["Sponsor the class", { money: -200, fans: 110 }],
      ],
      [
        3,
        "Class of their own",
        guest
          ? "The class bought a PA with your donation. Tonight they put it to use."
          : "Your student has a band now. They invite you to their first concert.",
        ["Join the encore", { fans: 180, energy: -12 }],
        ["Give them the spotlight", { rep: 6 }],
      ],
    ],
  },
};
