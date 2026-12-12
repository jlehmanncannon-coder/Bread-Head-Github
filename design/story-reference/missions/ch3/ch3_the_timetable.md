# ch3_the_timetable: The Timetable

| Field | Value |
|---|---|
| Chapter | 3, mission 4 (of the 10 outlined in `plot.md`) |
| Giver | the Captain |
| Start | the map table, Sawdust Hollow (briefing); the job is at Splinter depot, 1 a.m. |
| Prerequisites | `ch3_flume_ride` |
| Unlocks | `ch3_footplate` (Nell, the next night) |
| Gang on the job | Cash (inside), Pratt (lookout across the street, in the window of the shuttered barbershop) |
| Teaches / showcases | night **stealth** (light pools, a dog, a sleeping building), **lockpicking** (systems) with a story shortcut, the **telegraph room** (reading and sending Morse), a social stand-off |
| Length | 14 to 20 minutes |
| Reason to exist | The quiet before the Comet. Cash volunteers for a job for the first time, and the past he's robbing turns out to have kept a little station light burning for him. |
| Best laugh | Stationmaster, saluting: "Never saw you, sir. Never saw you at your christening, either. Lovely day." |

## Locations
- **Splinter depot:** a two-storey timber station on the H.T. Whisperpines Branch, maroon and gilt,
  with a covered platform, a freight shed, a water tower, and a lamp that burns all night over the
  door. Ground floor: waiting room, ticket office, the **stationmaster's office** (with the depot safe).
  Upper floor: the **dispatcher's and telegraph room** at the front (bay window over the tracks), and
  the **stationmaster's quarters** at the back (a bedroom, a washstand, forty years of railway
  calendars).
- **The barbershop opposite:** shuttered; Pratt's lookout post. Its upstairs window looks straight into
  the telegraph room's bay window and down the platform.

---

## Briefing (cutscene)

**[Night. The map table, lit by two lanterns. The CAPTAIN has carved a small train out of pine: an
engine and seven cars, painted gold with something that is probably mustard. The gang stands around
the table. DEACON is propped in a chair at the back, under a blanket. It's the first time he's been
outside.]**

> **CAPTAIN:** Children. The *Gilded Comet.* *(she sets the little train on the map, on a line drawn across a gorge)* The H.T.'s finest. Seven cars, the length of a church. Runs once a month from the mountains to Grand Terminus with every branch line's takings in its strongroom, so the Convention can count it on a table and feel good about itself.
> **GOLDIE:** How much?
> **CAPTAIN:** More than we've ever stolen. More than we've ever *seen.* Enough to buy a farm. Enough to buy a few. *(she doesn't look at anyone)* Step Seven.
> **GANG:** *(and for the first time it is almost, very nearly, together)* Step Seven.
> **VIRGIL:** When does it run?
> **CAPTAIN:** That's the trouble, Virgil. The Comet's timetable is sealed. Railroad doesn't print it. Every depot on the line keeps one copy in its safe, so the stationmaster knows when to clear the track. *(she taps Splinter)* Here's ours.
> **PRATT:** A depot safe. At night. Who's going in?

```choice
id: ch3_the_timetable.volunteer
prompt: "PRATT: Who's going in?"
witnesses: [chr_captain, chr_lettie, chr_pratt, chr_virgil, chr_hen, chr_goldie, chr_nell, chr_deacon]
options:
  - key: a
    label: "I am."
    line: "CASH: (before anyone else can move) Me."
    reply:
      - "CAPTAIN: (looking up from the map) ...That's twice in a week you've asked me for a job."
      - "CASH: Store's still on my mind."
      - "CAPTAIN: (a long look; then she nods) Good. Keep it there."
      - "HEN: (from the fire, to nobody) He wants this one."
      - "DEACON: (quietly, from his chair) Let him."
    effects: {loyalty: {chr_captain: 1}, flags_set: [volunteered_timetable]}
  - key: b
    label: "Pratt should. He's the forger."
    line: "CASH: Pratt. He can copy it and put it back. Nobody'll know."
    reply:
      - "PRATT: (flattered) I could. I could indeed. I have the hand for it. (beat) I can't open safes."
      - "CAPTAIN: Then Cash opens it and you copy it. Both of you. Step Seven."
    effects: {}
  - key: c
    label: "I know depots. I'll go."
    tag: half_truth
    line: "CASH: I know depots. Grew up around trains."
    reply:
      - "NELL: (instantly interested) Which trains?"
      - "CASH: (realising) ...Passing ones."
      - "NELL: Everybody grew up around passing trains, Cash. That's what trains do. They pass."
      - "VIRGIL: (writing something small in the margin of his ledger)"
    effects: {cover: -2, flags_set: [volunteered_timetable]}
```

> **CAPTAIN:** Pratt watches from the barbershop. One whistle, somebody's coming. Two whistles, get out. Three whistles—
> **PRATT:** —*alea iacta est.*
> **CAPTAIN:** What's that mean?
> **PRATT:** "The die is cast." Very famous. Caesar said it on a bridge.
- `[HABIT CHECK: refined ("A river. The Rubicon. He was crossing a river.") / rough (say nothing) | -5, witnesses: Pratt, Captain, gang]`
> If refined: **PRATT:** *(slowly)* A river is a sort of bridge, Cash, if you're Caesar and you've got enough men. *(He chalks a mark on his cuff. He now has two marks.)*
> If rough: **PRATT:** *(proudly)* A bridge. Over the Rubicon. Which is a famous bridge.

## Objectives

### 1. Get to the depot (stealth approach)
**[1 a.m. Splinter is asleep. Fog on the millpond. The depot lamp is the only light on main street.
PRATT climbs the barbershop's back stairs with a bottle of something and a blanket.]**

> **PRATT:** *(at the barbershop window, whispering, which carries)* In position. Lovely view. I can see into the telegraph room. There's a girl up there tapping away like a woodpecker.
> **CASH:** Night operator.
> **PRATT:** She's laughing. At the machine. Who laughs at a machine?

- Stealth rules (systems): pools of lamplight, fog that reduces sight range, footstep noise on
  boardwalk vs mud. One roaming threat outside: **LORNE DORSEY**, depot night watchman, and his dog,
  **Pudding**, a basset hound with no sense of urgency.
- Pudding can smell Cash at 6 m. If Pudding finds him, Pudding sits on his foot and does not bark.
  Lorne follows the dog slowly. Cash has 5 seconds to move the dog (pick him up: he's heavy).
- **LORNE barks (patrol):**
  - "Come on, Pudding. Round the shed. Round the shed, Pudding."
  - "Fog. Every night fog. Who ordered all this fog."
  - (to the dog, sitting down) "Fine. We'll rest. We'll rest *vigilantly.* Don't tell the company."
- Entry options: the freight shed's loose board (crawl), the ticket window (pick), or the drainpipe
  to the upper floor (climb; lands you in the stationmaster's quarters, which matters, see 4).

### 2. The ticket office and the safe
- The safe is a squat maroon box with the winged-locomotive crest and a brass dial. Interact:
  **[PICK LOCK]** (systems minigame), or the story shortcut, which appears only on inspection:

```choice
id: ch3_the_timetable.safe
prompt: "(An H.T. depot safe. A Harrowgate dial. You know this dial.)"
witnesses: []
options:
  - key: a
    label: "Pick it."
    tag: rough
    line: "(CASH kneels and puts his ear to the dial like the gang taught him.)"
    reply:
      - "(Lockpicking minigame. On success: the bolt slides.)"
    effects: {}
  - key: b
    label: "Try the Old Man's birthday."
    tag: refined
    line: "(CASH turns the dial without looking: right to 3, left to 11, right to 18. The day, month and year of his great-grandfather's birth. Every H.T. safe since 1851. The Old Man of the Rails was sentimental about exactly one thing.)"
    reply:
      - "(Click. The door swings open. CASH looks at it for a moment, as if it has said something to him.)"
      - "CASH: (barely aloud) Still. After all this time."
    effects: {flags_set: [knew_ht_combination]}
```
- *Builders: the combination is not a Cover event (no witnesses), but set the flag; later writers can use
  it (Virgil, in Chapter 5, wonders how the gang opened a depot safe in under a minute).*
- Inside: cash box (scrip and $11 in silver), a bundle of waybills, and a long cream envelope sealed
  with maroon wax: *THE GILDED COMET. WORKING TIMETABLE. CONFIDENTIAL. STATIONMASTERS ONLY.*
- **[TAKE TIMETABLE].** Pratt's plan was to copy and return it. The envelope is sealed; copying means
  steaming the seal open somewhere with hot water. The only kettle is upstairs in the stationmaster's
  quarters. *(Builders: this is the reason the player goes upstairs. If the player came in by the
  drainpipe, they're already there.)*
> **PRATT:** *(whisper-carrying, from across the street)* Kettle's upstairs. I can see it. Little blue one. On a little stove. Some people live very nicely.

### 3. The telegraph room
- Upstairs front room. **VERITY VOSBURGH**, night operator, 19, sits at the key with her back to the
  door, tapping, giggling. The sounder clicks back. On-screen, if the player stands close enough, the
  Morse **decodes as subtitles** (systems: Cash can read Morse; the gang can't, so this is never a Cover
  event; it is just Cash knowing).
> **VERITY'S CONVERSATION** (subtitled, she's talking to the Pickaxe night operator, "PX"):
> *VERITY:* HE BROUGHT ME A PINE CONE STOP
> *PX:* A PINE CONE STOP
> *VERITY:* A BIG ONE STOP HE SAID IT REMINDED HIM OF ME STOP
> *PX:* IS THAT GOOD STOP
> *VERITY:* I DONT KNOW STOP *(she giggles)*
> *PX:* LINE NOISE FROM SAWDUST HOLLOW AGAIN TONIGHT STOP SOMEBODY TAPS THE WIRE OUT THERE STOP SENDS ONE TEST LETTER AND STOPS STOP EVERY SUNDAY STOP
> *VERITY:* GHOSTS STOP
> *PX:* LOGGERS STOP
> *VERITY:* SAME THING STOP
- *(Builders: the Sawdust Hollow tap is Corny. `ch3_corny_on_watch` opens with Cash following him to the
  telegraph line. Don't highlight it; it should be noticed only on a replay.)*
- Cash must cross behind Verity to the stationmaster's door. She turns her head every 10 to 14 s, on
  the sounder's rhythm. Light stealth. If she sees him: she screams, Pratt whistles twice, and the
  mission goes loud (see Fail conditions).
- **Optional: the key.** When Verity steps out to the privy (she does once, at a fixed time, carrying
  the pine cone), the key is free for 40 seconds.

```choice
id: ch3_the_timetable.telegram
prompt: "(The telegraph key. Forty seconds. The whole H.T. wire, all the way to Grand Terminus.)"
witnesses: []
options:
  - key: a
    label: "Wire your mother."
    tag: kind
    line: "(CASH taps, fast and clean, the way a boy learns on a toy set at Christmas: TO MRS H HARROWGATE HARROWGATE HALL STOP ALIVE STOP EATING STOP DONT SEND ANYBODY STOP C)"
    reply:
      - "(The sounder clicks back almost at once: RECEIVED HALL STOP. Then, after a pause that is longer than it needs to be: MESSAGE FROM MRS H STOP THEY ARE ALREADY SENT STOP STAND UP STRAIGHT STOP)"
      - "CASH: (staring at the sounder) ...How is she awake."
    effects: {honor: 1, flags_set: [wired_mother]}
  - key: b
    label: "Send a false Comet alert."
    line: "(CASH taps a dispatcher's warning down the line: COMET DELAYED 24 HRS STOP ROCKFALL STOP)"
    reply:
      - "(The sounder clicks back: WHO IS THIS STOP. CASH, without thinking, signs it the way the dispatchers at the Hall station used to: H.T. SUPT. The sounder pauses. Then: YES SIR STOP SORRY SIR STOP.)"
      - "CASH: (quietly) Sorry, Verity."
    effects: {honor: -1, flags_set: [false_comet_alert]}
  - key: c
    label: "Leave it alone."
    line: "(CASH looks at the key for a long moment, and leaves it.)"
    reply:
      - "(Verity comes back with her pine cone and sits down, humming. She never knows.)"
    effects: {}
```
- *Builders: `false_comet_alert` is cosmetic for the Comet writer (a delayed timetable means the Comet
  runs in fog at dawn instead of in the dark, if they want it). It has no Cover effect. `wired_mother`
  gives Wren a line in his next scene: "Your mother says you're eating. She was so pleased she told
  the Board."*

### 4. The stationmaster
**[The back room. A narrow bed, a washstand, a little blue kettle on a little stove, and forty years of
H.T. calendars on the walls, each with a different engine. CASH fills the kettle and holds the envelope
to the spout. The seal softens. He opens it.]**

- **INSERT: the timetable.** A single sheet. *The Gilded Comet. Up working. Depart Pickaxe Junction
  Thursday 11:40 p.m. ... Widowmaker Trestle (north switch) 3:52 a.m. ... Consist: locomotive, tender,
  dining car, observation car, library car, parlour car, strongroom car. SPECIAL: one private car
  (agency), to be coupled at the rear at Pickaxe Junction. Authority: P.N.D.A.*
- Cash reads the last line twice. *(Builders: this is the Courtesy. See the next choice.)*

**[Behind him, a bedspring creaks. In the bed, propped on one elbow, nightcap askew, is PTOLEMY
ASHGROVE, 77, stationmaster of Splinter, formerly stationmaster of the Harrowgate Hall private halt for
thirty-one years. He looks at Cash in the light of the stove. He looks for a long time.]**

> **PTOLEMY:** *(slowly, getting up, in his nightshirt)* Well.
> **CASH:** *(not moving)* Evening.
> **PTOLEMY:** *(standing very straight, which takes him a while)* I put a red carpet on the platform for your christening train. Twelve yards. Had it beaten twice. *(beat)* You were sick on it.

**[He brings his hand up, trembling a little, and salutes. A railwayman's salute, two fingers to the
cap he isn't wearing.]**

> **PTOLEMY:** Never saw you, sir. Never saw you at your christening, either. Lovely day.

**[Across the street, in the barbershop window, PRATT has his face pressed to the glass, trying to see
why Cash has stopped moving.]**

> **PRATT:** *(whisper-carrying)* Cash? Cash. There's a man in a nightshirt. Is he armed? Is he *saluting?*

```choice
id: ch3_the_timetable.salute
prompt: "(PTOLEMY stands at attention in his nightshirt, saluting. PRATT is watching from across the street.)"
witnesses: [chr_pratt]
timer_s: 6
default: a
options:
  - key: a
    label: "Return the salute."
    tag: refined
    line: "(CASH comes to attention and returns the salute, exactly, two fingers, as he was taught at seven on a platform with a red carpet.)"
    reply:
      - "PTOLEMY: (his eyes wet) Thank you, sir. (beat) Back to bed, then."
      - "PRATT: (across the street, so loud he forgets to whisper) He SALUTED him BACK."
      - "PRATT: (to himself, a third chalk mark on his cuff) Stationmasters salute professors? No. No, they don't."
    effects: {cover: -10, flags_set: [saluted_mortimer]}
  - key: b
    label: "Tie him up."
    tag: rough
    line: "CASH: Sorry. (He takes the cord from the window blind and ties the old man to his bedpost, as gently as anyone has ever been tied to anything.)"
    reply:
      - "PTOLEMY: (sitting on the bed, wrists bound, unbothered) Not too tight, sir. (beat) That's very good. Who taught you knots?"
      - "CASH: Fella I rob with."
      - "PTOLEMY: (approving) Good teacher. (beat) Leave the kettle on, would you."
      - "PRATT: (across the street) He's tying him up! Good! Good. That's normal."
    effects: {honor: -2, cover: 1}
  - key: c
    label: "Ask him to go back to bed."
    tag: kind
    line: "CASH: (quietly) Go back to bed, Mr. Lanyard."
    reply:
      - "PTOLEMY: (the name lands; he hasn't heard it from that voice in twenty years) ...Yes, sir."
      - "(He lowers his hand. He gets back into bed. He pulls the blanket up. He closes his eyes. He opens one.)"
      - "PTOLEMY: Kettle's still on."
      - "PRATT: (across the street, baffled) He went back to bed. Cash told him to go to bed and he went. (beat) That's how you talk to a dog."
    effects: {flags_set: [mortimer_back_to_bed]}
```

- **The consist line.** Before resealing, Cash can choose what the Captain gets.

```choice
id: ch3_the_timetable.consist
prompt: "(The last line: SPECIAL: one private car (agency), coupled at the rear.)"
witnesses: []
options:
  - key: a
    label: "Leave it in."
    line: "(CASH copies the timetable into Pratt's notebook in full, every line.)"
    reply:
      - "(At camp the Captain reads it aloud. See objective 6.)"
    effects: {flags_set: [comet_consist_known]}
  - key: b
    label: "Leave the agency car out."
    line: "(CASH copies everything but the last line.)"
    reply:
      - "(The Captain never knows the Courtesy is coming. Neither does anyone else, until it does.)"
    effects: {honor: -1, flags_set: [comet_consist_hidden]}
```
- Reseal with the kettle, return the envelope to the safe (or don't; Pratt was clear that it should
  look untouched, but the mission accepts either. If the envelope is kept, `timetable_stolen`: the H.T.
  will know, and the Comet runs with extra Ironside guards. Comet writer: optional hook).

### 5. Get out
- Pratt: one whistle (Lorne and Pudding are coming round the shed). Exit by any route. Pudding, if
  met again, sits on Cash's foot again. Lorne, if he sees Cash: "Evening." Cash: "Evening." Lorne:
  "Fog." Cash: "Fog." *(Lorne walks on. Builders: one free pass with Lorne per run. Second time he
  blows his whistle.)*

### 6. Camp
**[Dawn. The map table. PRATT unfolds his notebook. The CAPTAIN reads.]**

> **CAPTAIN:** Three fifty-two on the north switch. Thursday. *(she sets the little mustard train at the end of Widowmaker)* Goldie, that switch is yours. Nell, I want something behind it to block the line. *(beat)* Something big.
> **NELL:** *(standing up so fast her chair falls over)* How big?
> **CAPTAIN:** Train big.
> **NELL:** *(to Cash, eyes shining)* Tomorrow night. You and me. Don't say no.

- **If `comet_consist_known`:**
> **CAPTAIN:** *(reading)* "Special. One private car. Agency." *(she looks up)* Agency.
> **HEN:** Plunkett. Plaid. Pine cones.
> **CAPTAIN:** Plunkett's guarding the Comet now? *(she thinks)* Then they'll be at the back. And we'll be at the front. *(to Cash)* Your bounty hunters, son. You want to stay home Thursday?
> **CASH:** No.
> **CAPTAIN:** No. You don't. *(a slow smile)* You want this one. I've never seen you want anything.
- **If `comet_consist_hidden`:** the Captain says nothing about the agency. Corny, at the edge of the
  table, glances once at the notebook and once at Cash, and says nothing either. *(Builders: Corny can
  tell a line was left off; Corny has read a great many Plunkett timetables.)*

- **PRATT, as the gang breaks up** (always, if `saluted_mortimer`; otherwise only if Pratt has 2 or more
  chalk marks this chapter):
> **PRATT:** *(holding up his cuff, very quietly, to Cash alone)* Ablative. Spelling. Rubicon. Salute. *(beat)* I'm keeping a list, Cash. *(beat)* Professors get fired for all sorts of things. I don't judge. I want to know which university.
> **CASH:** *(after a moment)* A small one.
> **PRATT:** *(nodding, satisfied, wrong)* I knew it.

**Mission complete.**

---

## Fail conditions
- Verity or Lorne raises the alarm and Cash is caught or identified: the depot bell rings, company
  bulls arrive in 60 s. Cash can still grab the timetable and run (mission continues as **loud**: a
  short chase through fog to the horses, Pratt shooting out the depot lamp), but the H.T. learns the
  timetable was taken: `timetable_stolen` is set and the Comet carries extra guards. The mission only
  truly fails if Cash dies or is arrested.
- Killing Ptolemy, Verity, Lorne or Pudding: immediate fail. *(Captain: "We don't. Not for paper.")*

## Optional and ambient lines
- **PRATT** (lookout barks, whisper-carrying): "Watchman, east. With a dog. A sort of long, sad dog." / "The girl's laughing again. It's a pine cone. She's laughing at a pine cone." / "I've had some of this bottle. For warmth. It's a professional bottle."
- **PTOLEMY** (if Cash leaves the kettle on and comes back through his room on the way out): "Mind the third stair, sir. It's always been the third stair. Even at the Hall."
- **PTOLEMY** (any later day, on the Splinter platform, to Cash in passing, never turning his head): "Lovely weather for it, sir."
- **VERITY** (on the platform, any later day, holding the pine cone): "He brought me another one. I've got two now. I don't know what that means."
- **LORNE** (any later day, to Pudding): "There's that fella again, Pudding. Sit on his foot. No. Don't."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Volunteer: me / Pratt / "grew up around trains" | 0 / 0 / -2 | |
| Habit Check: the Rubicon (refined) | -5 | |
| Telegram: mother / false alert / leave it | | +1 / -1 / 0 |
| Stationmaster: salute / tie / back to bed | -10 / +1 / 0 | 0 / -2 / 0 |
| Consist: keep / hide | | 0 / -1 |

## Rewards
- The Comet timetable (key item; opens the Comet planning board at the map table).
- $11 in silver and $40 in scrip from the cash box (optional).
- Flags: `volunteered_timetable`, `knew_ht_combination`, `wired_mother` / `false_comet_alert`,
  `saluted_mortimer` / `mortimer_back_to_bed`, `comet_consist_known` / `comet_consist_hidden`,
  `timetable_stolen` (if loud or kept).
- Pratt's cuff marks (hidden counter `pratt_marks`, this chapter; feeds his Chapter 4 "defrocked
  professor" scene).

## Notes for builders
- **The Steps:** this file uses Step Six and a Half (`ch3_company_town`) and Step Seven (the Comet). If
  the Chapter 2 writer used more Steps, renumber both here; keep the "half".
- The Morse subtitles are a lovely cheap trick: render the dots and dashes on the sounder as a
  stream of glyphs that resolve into text when Cash is within 3 m. Nobody but Cash ever sees them.
- Ptolemy's room should feel like a shrine: a framed photograph on the washstand of a red carpet on a
  country platform, a crowd, a christening party, a nurse holding a baby. The baby is crying. On
  inspection, Cash says nothing; the inspect text is only: *"A red carpet. Twelve yards."*
- Pratt's whisper-carrying voice: mix it as a whisper at full volume. He thinks he's being quiet.
