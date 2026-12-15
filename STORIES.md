# Dusty Strings • Story edition

Open the standalone Dusty-Strings.html in a browser or serve the extracted web edition at your site root. Saves live in browser storage. Keep the old copy and browser profile until you have checked your save. For site updates, serve the game at the same origin. Opening a new local HTML file may start with separate storage.

## Play

- Stories arrive between weeks. The same story can take different paths on another run.
- To qualify for the wedding, write a song and have a recording pass scheduled with at least 8 energy and no conflicting tour or opening act. The offer is random. If you play, the studio pauses one week. Reserved rent stays due and the original target stands.
- Follow the song to the radio, or finish the master to hear from the engineer. The studio version requires a finished song. Scrapping an unfinished recording closes the engineer pitch.
- Check Career → Stories for the last 100 decisions and quiet follow-ups. Some memories return one or two years later. Long scenes scroll on compact phones.

## Development

The story engine lives in src/gameSystems/storyBook.ts and storyChapters.ts. The weekly simulation owns random draws. The existing action journal posts cash changes. The web and standalone builds share the same photo sheet and source. Run npm ci, npm run typecheck, npm test, npm run build and npm run offline in that order. The web build clears dist.
