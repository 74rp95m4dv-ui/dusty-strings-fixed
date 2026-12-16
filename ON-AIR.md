# Dusty Strings • On the Air

Open dist/On-the-Air.html. Play the story follows County Line through a year of decisions, starting with a wedding booking. The sample artist finishes the studio master between the booking and the next offer. Choose Play the wedding for either the guest recording or the finished version. Choose Keep the session to meet the engineer. Keeping the master back ends the story without a broadcast. Play scene jumps to the live tape. Neither path touches your career save.

In a career the scene follows June's broadcast in the wedding story. Approve the live tape for an immediate broadcast, or approve the finished studio version for a broadcast the following week. Declining the broadcast skips the scene. The game applies the original rewards in broadcast() before showing the scene. Reloading an unfinished scene starts the take again with no additional rewards. Call home and Keep listening lead to separate endings. Continue saves the memory in the existing broadcast journal entry and carries it into the phone call and interview. The anniversary or apprentice decision closes the story in the journal. The later interview remains a separate decision.

June's introduction is captioned using the current artist and the broadcast song. The audio is original synthesized guitar and rain. Artist recordings are not part of the game's catalog. If the browser blocks sound after a reload, press Sound. Pause holds the scene. Skip and Escape go straight to the decision. Read scene opens the complete transcript at the decision. Reduce motion shows the final composition with the caption and choices.

## Building

Run npm ci, npm run typecheck, npm test, npm run build, npm run offline, then node scripts/offline.mjs --screening. Run the offline commands last because the web build clears dist. For independent browser verification set PW_BINARY to a Chromium or Edge executable, then run node scripts/air-check.mjs from the project root. Set OFFLINE=1 to exercise the single-file game. The test uses temporary browser contexts and a fixture at the live broadcast decision. Create a frames folder first for captures.

## Recreating the original assets

The encoded assets in public/air ship with the game. To regenerate on Windows with Blender 5.3, OptiX and FFmpeg on PATH, create frames and run the following in PowerShell.

~~~powershell
blender -b --factory-startup -t 10 --python-exit-code 1 -P scripts/air.py -- film
blender -b --factory-startup -t 10 --python-exit-code 1 -P scripts/air.py -- portrait film
./scripts/encode-air.ps1
~~~

Both passes build the same cab from centimeter measurements with a separate camera path. Blender uses Windows Arial Bold for molded markings, Segoe Print Bold for handwriting and Courier New Bold for the diner receipt. Keep the system font available when opening the editable files. To iterate, replace film with frame numbers such as 1 156 266 432. The renderer writes its frames and editable scenes under frames. The encoder also runs scripts/broadcast.mjs to synthesize the soundtrack. The web build serves the chosen camera on demand. The offline builds embed both angles.
