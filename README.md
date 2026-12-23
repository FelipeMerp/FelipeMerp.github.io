# Felipe's Archipelago v1.0

Interactive 3D portfolio of Felipe Mérida Palacios. The release tag uses six components. npm uses 1.0 for SemVer compatibility.

## 1.0

Open Quick CV on desktop or scroll the full mobile CV. Select an entry to see its details. Graphics use device-based automatic quality. The island intro plays on first arrival and can be replayed from the entrance through Settings. Drive or walk through a portal. Release movement keys after crossing. Return trips start near the corresponding exit. The trident lights up in ascending order.

## Changes in this revision

Press K to open any of the 16 skill cards. Finish petting an animal to earn Animal Friend. Arrive at the entrance on forward trips. When returning, face away from the destination gate or plane. Hard landings emit dust. Vehicle movement checks the path of the bumper against tree trunks. The key that opens a text challenge is consumed before typing starts.

## Release notes

Press K to see skills and the achievements earned so far. Speak to the University professor to unlock Java / Python and the Developer City guide to unlock REST / Microservices. The three graduation tasks remain independent. Each quiz and short answer activity has five variations. Completing one counts for progression. Repeat an activity to try a different variant without losing progress.

Approach a rabbit, squirrel or resting gull and press E to pet it for 2.5 seconds. The wreck puzzle equips Pirate and unlocks it in Settings. Normal disables powers. Hero alone can fly. Hero, Alien, Skeleton and Statue have unlimited oxygen. Normal and Pirate consume oxygen even while driving. Unlock Skeleton with the bone puzzle and Alien at the UFO. R replaces L for running, flight boost and driving boost. Click outside a panel to dismiss it.

## Run locally

Use Node.js 22.12 or later and npm. Open a terminal in the folder containing package.json.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm run build` for type checking and production bundling, then `npm run preview` to preview the result. The application expects deployment at the web root.

## v1.0 travel and rendering

The air connection is reversible. Finish the five office challenges and press E beside the biplane at the end of the Developer City road. In Bristol the same biplane waits on the circular apron behind the spawn point. Its return flight also uses E.

The loading panel waits for the scene to render. Reef vegetation is generated in a worker and transferred as geometry buffers. The Mustang uses its fitted body, cabin and four tyre colliders in both modes. Wheel motion follows signed distance travelled. Road ends, aircraft and wildlife have updated geometry.

## Challenge route

Move with WASD, hold R to run, press Space once to fly and again to stop after solving the phone box quiz in Bristol and press E at a prompt. Close a challenge with Escape. Failed attempts can be retried immediately. Return to completed locations to review details.

- Beginning — drag four cables to their matching sockets to energise the gate.
- University — solve three fill-in exercises and graduate.
- Developer City — identify all five offices, then travel to Bristol.
- Bristol — complete Arrival, Telephone Box, Intensive English and International Mode. Claim B2 to open the Academy portal.
- Academy — complete the three teaching questions. Finish Teacher Mode for the fireworks. The smart board is optional.

The challenges within each island can be completed in any order. The new route uses its own localStorage key felipe-exe-challenges-v1. Previous saves are kept separately. Settings and viewed intros are shared with the preceding version. Use the same browser and port to resume progress.

The English quiz data is in src/challenges.ts. The desk exercises compare text locally without running user code. The scene uses a batched meadow and an animated gate with an open centre. Font licences are under public.

## Island activities

Walk through an active ring in either direction. The aircraft in Developer City still uses E. Press E at the front of a bench to sit, then E to stand. Approach NPCs within 1.85 world units.

Optional activities are replayable. Use E near the entrances of the Electrical Workshop, Algorithms Lab, Database Lab, University of Córdoba, English Pub, International House, IES, Dabo and ITEC. At the university, walk around the graduation exhibit to the front entrance.

Inside Dev Studio, the three monitors from left to right offer Minefield (8 by 8, ten mines, right-click to flag), Orchard (steer with arrows or WASD) and Prism Break (mouse or left/right). Escape leaves any activity.

The Bristol phone box answer unlocks a custom flight suit across all islands, including for previously saved successes. Ascend above 20 units and look towards the far end of the road to find Krypton. World limits are 78 units vertically and 98 radially. At the edge or ceiling, click the warning to return to the island centre.


## v1.0

Press E beside the Sun (22, 18, -34), Moon (-31, 22, -45) or Krypton (0, 40, -24) to play Solar Relay, Phase Finder or Crystal Echo. You can also land on them. The world holds your position during a challenge. Press Escape to cancel.

Repeat any progression challenge by returning to the same object and pressing E. Only the first successful result counts. The existing save key is unchanged. The phone box still unlocks flight, now with a custom cape and a change out of glasses.

Press Space to toggle flight. Aim up or down by dragging the mouse. Drag the camera and use the wheel to zoom, even while sitting. The camera retracts when a building blocks its line of sight. Turning Developer Mode off also disables Show Colliders.

## Ocean exploration

Anyone can dive. Normal and Pirate have 7 seconds of air. Hold Space to surface. The oxygen gauge refills in roughly 2.6 seconds above water. Running out of air takes you to the nearest safe shore. If Skeleton is still locked, the rescue also unlocks and equips it without completing the bone puzzle. Winning a costume challenge equips a new outfit in place. Replays leave your outfit unchanged. A driven car returns to its parking spot. Complete the Thalia challenge for Statue, which slides in a fixed pose and cannot jump. Statue and Skeleton walk along the seabed and cannot swim. Choose outfits from the Settings dropdown on foot. Solve the Bristol telephone box quiz to unlock unlimited diving and flight, then switch the suit on or off in Settings. Follow the road toward its far end on any island, skirt the travel gate, and keep going into the sea. Release Space to sink, move with WASD and hold Space to surface in normal mode. Press E near each landmark. These repeatable dives are optional.

### Diving route

X and Z are listed clockwise, starting opposite the entrance. Leave the car and press E near each site.

| X | Z | Encounter |
|---:|---:|---|
| 0 | -89 | Shipwreck |
| 56 | -67 | Laboon |
| 65 | -11 | Treasure chest |
| 74 | 43 | Stone house and clarinet |
| 23 | 62 | Kraken |
| -32 | 81 | Trident |
| -57 | 33 | Crashed UFO |
| -65 | -11 | Skeleton |
| -55 | -67 | Muse Thalia |
| 79 | 34 | Rock house |
| 69 | 52 | Pineapple |
| -23 | -80 | Krusty Krab |
| 27 | -81 | Chum Bucket |

The 54 achievements include Ocean Explorer for all thirteen encounters, and Amphibious for entering the water in the Mustang. The vehicle switches automatically and keeps the same controls. Press K to sort achievements by status.

## Model credit

[Laboon](https://sketchfab.com/3d-models/laboon-3b2a15e8b2554944a503012059e36694) by [Cyrone™](https://sketchfab.com/Cyrone), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The supplied laboon.glb is unchanged. The scene scales and orients the model and derives its collision mesh from the pose.

## Controls and language · 1.0

Select Español or English at launch or in Settings. The selection is saved locally. Code fragments, proper names and English-language practice remain in their original form.

- Tap Space on solid ground to jump without the suit. A new jump requires landing and releasing Space.
- With flight unlocked and the Hero outfit equipped, press Space to toggle camera-directed flight. Hold R to boost. S brakes in flight without turning the character around.
- After the Bristol phone box challenge a Mustang is parked on the left of the starting road on each island. Press E to enter or exit. Drive with W/S, steer with A/D and boost with R. Oxygen depends on the equipped outfit. Exit before changing outfits. Exit to start activities or board the plane.
- The aircraft appears after all five office quizzes. Teacher Mode launches fireworks on every successful activation.

## Attribution

"Laboon" (https://skfb.ly/pwVQO) by Cyrone™ is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"Rigged Car Mustang 1965 With Engine 3d model" (https://skfb.ly/pDprw) by Godspeed is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"Earth 3d model" (https://skfb.ly/opN7p) by Aditya Voxel is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

The Mustang uses runtime scale, paint, glazing, wheel motion and a driver. The Earth material has been converted from specular/glossiness to metallic/roughness with the original colour texture. The globe is scaled and rotated in Bristol.


"Stylized Tree" (https://skfb.ly/opZM8) by yonimantz is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"Fortnite plane" (https://skfb.ly/6SYOP) by pafart_ is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"London Phone Booth" (https://skfb.ly/6WUEz) by stovepipe is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"Streetlamp" (https://skfb.ly/oQFFG) by Austin Beaver is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

The tree has a simplified mesh. Models use in-game transforms and collision geometry. The lantern material switches between power states.

## Revision · 1.0

Save keys remain compatible. Each journey starts on the entry disc facing down the road. Bristol leaves extra room for the plane. Use K → Achievements to see earned milestones and hints for locked ones. Solving the treasure puzzle keeps the chest open across islands, replays and reloads. The solar relay accelerates through three stages. Word challenges focus the input when the native dialog is open.

Animal contacts are non-destructive. The Mustang causes local evasive movements and spring-like impact reactions. Trees and buildings return to their resting pose.

"{Minecraft} Fallen Dead Skeleton" (https://skfb.ly/osvYB) by ContinuedOak is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/). The model is scaled and positioned in the underwater scene.

## Underwater model credits

"Statue of the Muse Thalia" (https://skfb.ly/oNJFE) by Samuel F. Angrick-Johanns (Oneironauticus) is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"The Undertaker - Creature Model" (https://skfb.ly/oL9Cx) by RainOnTheMoon is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"Trident" (https://skfb.ly/6Tsyy) by Akshat is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"Spongebob Boatmobile | #SketchfabWeeklyChallenge" (https://skfb.ly/ovYHw) by TheoClarke is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"Crashed UFO" (https://skfb.ly/oY8XU) by horizon man is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

Models are scaled and positioned in the scene. The UFO uses converted metallic-roughness materials for Three.js compatibility.


"Sbfbbr - Krusty Krab" (https://skfb.ly/oZXRU) by SMF Features Developed From Cheryl Hill is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

"Chum Bucket" (https://skfb.ly/6ZPWO) by Hacuub is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).

## Island music

On desktop, Explore starts the island and its soundtrack together. Each outfit has a looping MP3 under public/music. Changing outfits replaces the track. Changing islands keeps the current track playing. Settings controls the master volume. The Normal track is intentionally quieter. Phones and tablets use the CV view without requesting music.

## 1.0

Skills now includes a bilingual outfit comparison. Unlock requirements appear once earned. Both vehicle transitions use an expanded particle burst.

"Free Rigged Sans UnderTale & Deltarune" (https://skfb.ly/oK9Dt) by JackTheOhio is licensed under Creative Commons Attribution (http://creativecommons.org/licenses/by/4.0/).
The original GLB is scaled, posed and animated at runtime for the skeleton outfit.
