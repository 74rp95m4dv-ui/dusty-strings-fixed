import type { StoryBook } from "./storyBook";

export type Response = "call" | "listen";
export type Cut = "wedding" | "studio" | "engineer";

export function broadcastCut(book: StoryBook): Cut {
  if (book.broadcastScene?.live) return "wedding";
  return book.waiting.some(t => t.id === "wedding" && t.path[0] === 1 && t.song === book.broadcastScene?.song)
    ? "engineer" : "studio";
}

export function broadcastLines(cut: Cut, song: string, artist: string) {
  const intro = {
    wedding: "“Somebody left a recorder running at a wedding. Listen when the guitar drops out.”",
    studio: "“The couple who danced to this sent me the wedding tape. Tonight we’ve got the studio cut.”",
    engineer: "“An engineer called me twice today. Second time, he just held the phone up to the speakers.”",
  }[cut];
  const recognition = {
    wedding: "Right where you missed the change, a roomful of people carries the chorus for you.",
    studio: "You hear the little catch in your voice on the last line. You nearly sang it over.",
    engineer: "Two taps on the guitar. The engineer left them in, just like you asked.",
  }[cut];
  return [
    { at: 2.9, who: "Mile 9 Diner", text: "June said eleven forty. You wrote it on the check and took your coffee out to the truck." },
    { at: 7.1, who: "June  /  98.1 FM", text: intro },
    { at: 11.6, who: "In the cab", text: recognition },
    { at: 15.3, who: "June  /  98.1 FM", text: "“That was ‘" + song + "’ by " + artist + ".”" },
  ];
}

export function broadcastEnding(cut: Cut, answer: Response) {
  if (answer === "call") return {
    heading: "The kitchen radio",
    body: "You call home. Before you can say what station, you hear June through the receiver. “Hush a second,” a voice says. “She’s saying your name again.”",
    memory: "You called home. They were already listening.",
    callback: "June laughs. “Somebody from your house called to make sure I spelled your name right.”",
  };
  return {
    heading: "One more cup",
    body: cut === "wedding"
      ? "You stay for the requests. The first caller says he was stacking chairs at the wedding. He wants to hear the last chorus again. This time, you sing along."
      : "You stay through the weather. Inside the diner, the woman who poured your coffee is wiping down the counter, singing the last line to herself.",
    memory: cut === "wedding"
      ? "You stayed in the cab and sang along with the replay."
      : "You heard a stranger singing your last line at the diner.",
    callback: cut === "wedding"
      ? "The man who stacked the chairs has called back. This time he wants to sing the high part for you."
      : "The waitress at Mile 9 left a request on June’s machine. She’s got the whole chorus down now.",
  };
}

// Finish only the presentation. The original simulation has already settled the broadcast.
export function finishBroadcast(book: StoryBook, answer: Response): StoryBook {
  const scene = book.broadcastScene;
  if (!scene) return book;
  const ending = broadcastEnding(broadcastCut(book), answer);
  const next = { ...book };
  delete next.broadcastScene;
  next.waiting = book.waiting.map(t => t.id === "wedding" && t.path.length === 2 && t.song === scene.song
    ? { ...t, radioAnswer: answer } : t);
  next.history = book.history.map(entry =>
    entry.title === "On the air" && entry.week === scene.week && entry.choice === scene.song
      ? { ...entry, detail: entry.detail + " " + ending.memory } : entry);
  return next;
}

// A coda belongs to the last decision already in the journal.
export function coda(kept:boolean, second:boolean, declined:boolean) {
  if (declined) return "The engineer puts the reel back in its sleeve. On the box, in pencil, he writes “When you’re ready.”";
  if (kept) return second
    ? "The apprentice asks for one more listen. Two taps on the arm of the chair, right in time with yours."
    : "A week later a little envelope arrives. The apprentice sent a first draft. You can hear two taps before the music starts.";
  return second
    ? "They send you a recording from the kitchen. The last thing you hear is a chair scraping back to make room to dance."
    : "June reads their names. Somewhere in town two chairs get pushed against a wall, and the kitchen becomes a dance floor again.";
}
