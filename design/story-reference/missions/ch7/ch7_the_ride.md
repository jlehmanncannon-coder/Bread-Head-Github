# ch7_the_ride: The Ride

| Field | Value |
|---|---|
| Chapter | 7, mission 10 of 10 in plot.md order (finale) |
| Giver | none |
| Start | Outside the Palace of Progress, Grand Terminus, 6:20 PM (straight on from `ch7_roll_call`) |
| Prerequisites | `ch7_roll_call` |
| Unlocks | Epilogue (`ep_second_thoughts`), played as `epilogue_as` |
| Teaches / showcases | the cinematic ride (player-controlled, no combat, the camera and music do the work); the final verse of the Ballad; the ending's last image |
| Length | 6 to 12 minutes, ending-dependent |
| Reason to exist | The game has been a long ride toward a room. This is the ride away from it. Let the player hold the reins while the ending sinks in. |
| Best laugh | People's Line: Cash, braking the train two hundred metres short of the station: "Is that a lot?" Nell: "Yes." |

## How the mission is built
- One ride per `ending` value. Each is a short authored route through or out of Grand Terminus with the
  player in control of the horse (or, in the People's Line, standing on the brake platform with the brake
  wheel as the only control).
- No enemies, no wanted level (cleared at mission start: "*The city has other things to read about
  tonight.*"). Plunkett teams are gone from the map for the first time in the game.
- The **ride-beside choice** comes first in every ending except `chairman_low`, which has its own.
- The twins' **final verse** plays near the end of every ride. The verse depends on the ending.
- Each ride ends on a title card and **CHAPTER SEVEN COMPLETE**, then a black card: *One year later.*

## Lettie's last line (used in every ending except `chairman_low`)
Read from `ch6_the_vote` (`vote_choice`: `confessed`, `bought`, `silent`):
| `vote_choice` | Lettie's line, wherever the ride places it |
|---|---|
| `confessed` | "You told me the name of the river. *(She licks her thumb and rubs the whole score off her hat band.)* Nothing to nothing. We start again." |
| `bought` | "You bought us back, Cash. Fair price. *(beat)* I'd have come for free. You never asked what anything cost. That was always your trouble." |
| `silent` | "You didn't say a word at that vote and we followed you anyway. *(beat)* Don't make a habit of it." |

---

## The ride-beside choice (all endings except `chairman_low`)

**[Outside the Palace. The Exposition lamps coming on one by one down the avenues. Brick dust still in the
air. Hob is leading the horses out through the hole in the wall. The gang mounting up. CASH stands
with his hand on his saddle. Somebody is going to ride beside him.]**

```choice
id: ch7_the_ride.beside
prompt: "(The gang is mounting up. Who rides beside you?)"
condition: "ending != 'chairman_low'"
witnesses: [chr_captain, chr_lettie, chr_hob, chr_dee, chr_pip]
options:
  - key: a
    label: "Lettie."
    condition: "trust >= 50"
    line: "(CASH looks across at LETTIE. She's already bringing her horse round.)"
    reply:
      - "LETTIE: (falling in beside him, not looking at him) Fifty-one."
      - "CASH: Fifty."
      - "LETTIE: Don't."
    effects: {flags_set: [ride_lettie]}
  - key: b
    label: "The Captain."
    condition: "trust >= 50"
    line: "CASH: Captain. Ride with me?"
    reply:
      - "CAPTAIN: (swinging up; adjusting her hat; looking at him for a long time) You asked. (beat) Five years and you never once asked. You just turned up."
      - "CASH: I'm asking."
      - "CAPTAIN: (falling in) Then I'm riding."
    effects: {flags_set: [ride_captain]}
  - key: c
    label: "Clementine."
    condition: "romance_clementine == true"
    line: "(CLEMENTINE is already mounted, bounty hunter's coat over the ball gown, waiting at the gate as if she'd booked the spot.)"
    reply:
      - "CLEMENTINE: I'm not riding beside you, Cornelius. You're riding beside me. It's a small distinction. It's everything."
      - "CASH: Where are we going?"
      - "CLEMENTINE: Wherever's least appropriate. I'll know it when I see it."
    effects: {flags_set: [ride_clementine]}
  - key: d
    label: "Ride alone."
    line: "(CASH swings up. He rides out ahead of them, alone, and then, a hundred metres on, slows and lets them come up behind him.)"
    reply:
      - "HOB: (to the horses, softly) Give him a minute, friends. He's never ridden out of a city before without running."
    effects: {flags_set: [ride_alone]}
```
- In the Horse ending, option d's line is "(CASH looks at the stable door where Biscuit is being led away
  by two directors and a groom in H.T. livery. He swings up onto Mrs. Doyle Catherine, who is not built
  for this, and rides out alone, very slowly.)" and Hob's reply is the same.
- The chosen companion rides at Cash's left all the way and gets the companion lines marked
  **[BESIDE]** below.

---

## Ride: The Chairman, high honor (`ending == 'chairman_high'`)

**Route:** the Palace avenue, the Grand Boulevard, the canal bridge, the edge of the city where the
Big Lonesome road begins (3.5 km). At the city line, the gang rides on; Cash turns back.

**[Dusk. The Boulevard lit by gas. Crowds on the pavements who have heard. They don't cheer. They watch,
the way people watch a funeral or a coronation, unsure which.]**

- Ambient on the ride:
  > **PRATT:** He'll need a motto. Every chairman needs a motto. *Nihil sine labore.*
  > **CASH:** That's not bad, Pratt.
  > **PRATT:** *(appalled)* It's *right*? I got one *right*?
  > **DEE:** You'll eat at the Hall, now. Proper food. Fish knives.
  > **CASH:** I'll miss the stew.
  > **DEE:** *(a long pause)* It's a different stew on Fridays. I'll send some. In the robbery.
- **[BESIDE] Lettie:** "Every Friday. You sit in that caboose and you watch me shoot your guards' hats off. *(beat)* Bring a cup. Hold it properly. I want to see you."
- **[BESIDE] Captain:** "You know what you're doing, keeping it. You're keeping the thing I hate so I can rob it nicely." **CASH:** "Is that bad?" **CAPTAIN:** "*(a long beat)* It's Step Fifteen. I wrote it down. I don't cross out Steps."
- **[BESIDE] Clementine:** "Chairman. *(she tastes the word)* I'll come to the dinners. I'll wear dreadful things. I'll ask the bishop about his feet."
- **Lettie's last line** (table above) as they reach the city line.
- **Deacon** (at the city line; he rides up last, slowly, because of his leg):
  > **DEACON:** That reminds me of a man I knew. *(beat)* Opening of the Mile 40 line, '79. A man in a grey coat walked the whole length of the gang, sixty men, and shook every hand. Asked every name. Thanked me by name. *(beat)* Ezekiel. Nobody'd called me that in thirty years.
  > **CASH:** *(quietly)* My father.
  > **DEACON:** Your father. I hated him for twenty years after the rail fell on me. Never could hate the handshake. *(He puts out his hand.)* Shake it, son. See if it's the same.
  > **CASH:** *(he does)*
  > **DEACON:** *(holding on a moment)* Better. Bit rougher. *(He lets go.)* Go on. You've got a railroad.

**[At the city line the gang rides on into the dark toward Big Lonesome. CASH sits his horse and watches
until they're gone. Then he turns back toward the lights.]**

**[The Palace siding. The Courtesy, dove grey, lace at the windows, steam up. POMFREY on the step with a
towel over his arm.]**

> **POMFREY:** Sir. I've drawn you a bath. *(beat)* It's the same one. I've kept it warm since Tuesday.

**[CUT TO: a Friday, some weeks later. A Big Lonesome cutting. An H.T. express stopped at Halfway Tank. The
Grim Particulars, masked, robbing it with great efficiency. In the caboose at the back, in a good coat,
with a tin cup held exactly as it should not be, CASH sits and watches through the window. LETTIE rides past
and shoots the hat off the guard on the roof. CASH raises his cup. The CAPTAIN, at the express car door,
hands the messenger a receipt.]**

**THE BALLAD, final verse** (the twins, on the roof of the express car, mid-robbery):
> **AMOS:** *(singing)* He rode in from the east with no money at all,
> **ABSALOM:** *(singing)* Now he owns every train, and he's robbed in them all.
> **AMOS:** *(not singing)* He's not robbed *in* them, he's robbed *of*—
> **ABSALOM:** It *scans*, Amos. For once in his *life*, it *scans*.

**TITLE CARD:** *Present.*

---

## Ride: The Chairman, low honor (`ending == 'chairman_low'`)

**Route:** none. The Palace siding is 200 m from the door. He walks it.

**[The Palace empties. The gang is gone; they left through the hole in the wall and nobody looked back,
except Lettie, once. CASH stands outside in the evening dress Pomfrey has brought him. Someone has
already washed the coal off his hands. He doesn't remember them doing it.]**

**[DEACON is the last of the gang. He's been waiting at the corner of the Palace, leaning on his stick.]**

> **CASH:** You said you'd tell me. After. About the man you knew.
> **DEACON:** *(looking at him a long time)* I won't tell you how that story ends, son. *(beat)* You'll find out. Everybody does. *(He goes.)*

```choice
id: ch7_the_ride.alone
prompt: "(The Courtesy is two hundred metres away. Pomfrey is on the step.)"
condition: "ending == 'chairman_low'"
witnesses: []
options:
  - key: a
    label: "Walk to the Courtesy."
    line: "(CASH walks to the car. He doesn't hurry.)"
    reply:
      - "POMFREY: Sir. I've drawn you a bath."
      - "CASH: (stepping up past him) Thank you, Pomfrey."
      - "POMFREY: (a pause; he has never been thanked by a Harrowgate on this step before) ...Sir."
    effects: {}
  - key: b
    label: "Ask Pomfrey to walk with you."
    line: "CASH: (stopping) Pomfrey. Walk with me. Just to the car."
    reply:
      - "(POMFREY comes down the step and walks beside him. Two hundred metres. Neither of them says anything. At the step, POMFREY goes up first, out of habit, and holds the door.)"
      - "POMFREY: (as he passes) You were twelve, sir, the last time you asked me that. You'd had a bad dream."
      - "CASH: Did you walk with me?"
      - "POMFREY: Up and down the long gallery until four in the morning, sir. (beat) I'd do it again. (He closes the door.)"
    effects: {honor: 1}
  - key: c
    label: "Look for the gang."
    line: "(CASH turns away from the car and looks down the Exposition avenue toward the hole in the wall and the dark beyond it.)"
    reply:
      - "(Nothing. The avenue lamps. A sweeper with a broom. A pug that got left behind, sitting in the road.)"
      - "(Far away, past the edge of the city, so faint it might be anything: a fiddle and a harmonica, arguing.)"
      - "POMFREY: (gently, from the step) Sir. The bath."
    effects: {}
```

**[The Courtesy. Velvet, gilt, a copper bath steaming behind a lacquered screen. CASH sits in the
armchair in evening dress, scrubbed, shaved, scented. On the side table, Dee's wrapped bowl of stew from
the dais, gone cold. He looks at it. He doesn't eat it. He doesn't throw it away.]**

[HABIT CHECK: set the bowl square on the table, spoon laid at four o'clock / leave it as Dee wrapped it | no Trust (there is no one left to see); refined: he does it, perfectly, and then looks at what he has done for a long time; rough: he puts his hand on the cloth over it and leaves it there]

**THE BALLAD, final verse** (heard faintly, far off, over the slow pull of the Courtesy's wheels; somewhere
out on Big Lonesome, at a fire he isn't at):
> **AMOS:** *(slow)* He rode in from the east with no money at all,
> **ABSALOM:** *(slow)* And he left with the millions, and nobody at all.
> *(No argument about the rhyme. Neither of them says anything after it.)*

**[The Courtesy pulls out onto the main. CASH, alone in the window, lit gold, perfectly dressed, looking
out at the dark. Hold. Hold longer than is comfortable.]**

**TITLE CARD:** *Scrubbed.*

---

## Ride: The Cousin (`ending == 'cousin'`)

**Route:** through the city at night to the gang's flatboat; a few hours' sleep, unseen; then at dawn,
out of Grand Terminus on the Big Lonesome road (4 km, ending at the first rise where the prairie opens).

**[Night. The ride to the canal through the Merchants' Quarter. Windows lit. People leaning out.]**

- Ambient:
  > **GOLDIE:** We gave away a railroad. *(beat)* Couldn't we have blown it up first? Just a *bit*?
  > **HOB:** Biscuit's happy. Look at her. She knows.
  > **PIP:** Cash. Cash. If you're not a chairman and you're not a duke, what are you?
  > **CASH:** Your enforcer, Pip.
  > **PIP:** *(deeply satisfied)* I *knew* it had better hats.
- **[BESIDE]** lines (Lettie / Captain / Clementine / alone) as the Chairman high, swapping "railroad" for
  "cousin":
  - **Lettie:** "You gave it to her. *(beat)* Good. She'll keep it on time. You'd have kept it on fire."
  - **Captain:** "Thaddeus's girl running the H.T. *(shaking her head)* If she calls one mortgage in Big Lonesome, I'm robbing her personally." **CASH:** "She won't." **CAPTAIN:** "I'll rob her anyway. On principle. She'll understand. She's a Harrowgate."
  - **Clementine:** "You gave a fortune to the only sensible person in your family. That's the most romantic thing I've ever seen. I'm furious."
- **Trust reaction at dawn** (the gang assembles on the Big Lonesome road):
  - **Trust >= 70:** the gang waits for him at the city line. They ride out together. The Captain puts her
    spyglass to her eye, looks at the prairie, hands it to Cash. "Step Sixteen. You choose."
  - **Trust 40 to 69:** they ride out; Cash rides in the middle, not at the front. Dee drops back to give
    him a biscuit (the food, not the horse). "Eat. You're thin as a rich man's promise. Well. Thin as a
    *poor* man's now."
  - **Trust < 40:** they ride out; Cash rides at the back, where he rode on the long ride. Halfway up the
    rise, Lettie drops back to ride beside him without a word (unless she's already beside him). It's a
    start.
- **Lettie's last line** (table above) at the top of the rise.
- **Deacon's handshake** (as in the Chairman high ride, but on the road at dawn, and his last line is:
  "Better. Bit rougher. Go on. You've got nothing. Suits you.").

**THE BALLAD, final verse** (`joke_ballad_07`, the twins riding behind):
> **AMOS:** He rode in from the east with no money at all,
> **ABSALOM:** And he had forty million and none of it mattered at all.
> **AMOS:** "At all" twice.
> **ABSALOM:** It's true twice.

**[The prairie opening gold. The gang small against it. A sad, slow fiddle, played straight.]**

**TITLE CARD:** *Absent, but present.*

---

## Ride: The People's Line (`ending == 'peoples_line'`) (canonical)

**Route:** by rail. The *Iron Sovereign* (Winnie: "Take her. Call it a running-rights deposit. Miss Vole
will want her back. Miss Vole will have to *come and get her*.") hauls the gang, every horse, and three
borrowed H.T. coaches out of Grand Terminus overnight and onto the Big Lonesome Branch at dawn, bound for
Thorne's Crossing. The player rides on the **brake platform of the last coach**, with the brake wheel.

**[Dawn. Big Lonesome. Tallgrass to the horizon. The *Sovereign* at the front, Nell in the cab with her
re-engraved plate (if `nell_has_plate`). Behind her, the coaches, every window open, horses' heads out of
half of them. Chalked on the side of every car, in the Captain's hand: **PEOPLE'S LINE. COMPANY RULE ONE:
HORSES RIDE FREE.**]**

**[On a horse alongside the train at a flat gallop, standing upright on the saddle with her arms out, a
woman of sixty in a riding habit: HONORIA HARROWGATE. Grisewood, in a buggy far behind, is holding on to his
hat.]**

> **HONORIA:** *(shouting across to the brake platform)* Cornelius! Stand up *straight*!
> **CASH:** *(at the brake wheel; he does)* Mother, sit *down*!
> **HONORIA:** I haven't sat down on a horse since 1861! *(She drops back into the saddle, laughing, and peels away across the grass.)*
> **PIP:** *(hanging out of a window, awed)* Your *mum's* a *trick rider*?
> **CASH:** Apparently.

- **[BESIDE]** (on the brake platform with him):
  - **Lettie:** "Brakeman. *(she looks at the brake wheel)* Do you know how it works?" **CASH:** "You turn it." **LETTIE:** "Which way?" **CASH:** *(a long pause)* "I'll know it when it happens."
  - **Captain:** "*(looking out at the grass, her grass, her line)* Five years ago they laid track through my husband's grave. Next week, we lift it. *(beat)* You'll help." **CASH:** "I'll carry the rails." **CAPTAIN:** "You'll carry *one*. Deacon says you'll do your back."
  - **Clementine:** "A *brakeman*. *(delighted)* My mother will die. My *actual* mother. Of *joy*. She always said I'd marry beneath me."
- **Lettie's last line** (table above).
- **Deacon's handshake** (on the coach steps beside the brake platform; his last line: "Better. Bit rougher.
  Brakeman's hands. *(beat)* Don't let go of that wheel.").

**The stop.** Prompt: `Brake for Thorne's Crossing.` The station (a halt with a water tower and a new
board, freshly painted THORNE'S CROSSING) comes up ahead. The player turns the brake wheel. However the
player brakes, the scripted result is the same: the train stops **two hundred metres short of the
platform**, in the grass.

**[Silence. A meadowlark. The CAPTAIN looks out of a window. NELL leans out of the cab and looks back the
whole length of the train at CASH on the brake platform.]**

> **CASH:** Is that a lot?
> **NELL:** Yes.

**[Beat. Then the whole train laughs, every window, the horses too, somehow. They get out and walk the two
hundred metres to the station in a long, untidy line through the grass, leading the horses. The CAPTAIN
walks at the front. At the platform she stops, takes off her hat, and looks at the place where the track
runs over a low mound with a wooden marker beside it. JACOB THORNE. HUSBAND. FARMER. UNDER THE TRACK.
Nobody says anything. Nobody makes a joke. CASH stands beside her, a step back.]**

> **CAPTAIN:** *(eventually)* Step One.
> **CASH:** Step One.

**THE BALLAD, final verse** (`joke_ballad_07`, on the platform):
> **AMOS:** He rode in from the east with no money at all,
> **ABSALOM:** And he had forty million and none of it mattered at all.
> **AMOS:** "At all" twice.
> **ABSALOM:** It's true twice.
> **AMOS:** *(beat)* Then add one.
> **ABSALOM:** *(singing, soft)* He sold it for a dollar, and he's bad at the brakes,
> **AMOS:** *(singing)* and it's the first thing he's earned, and the last that he'll take.

**TITLE CARD:** *Horses ride free.*

---

## Ride: The Walk-Out (`ending == 'walk_out_ledger'` or `'walk_out_bleak'`)

**Route:** out through the Exposition grounds at night as the newspapers come off the presses, down the
Grand Boulevard at a gallop, and out of the city on the Big Lonesome road (4.5 km). The gang rides
together, at speed, laughing.

**[The Boulevard at nine at night. Newsboys running out of every alley with the late *Clarion*, bundles
under their arms, shouting. KIT MULVANEY, the newsboy from the terminal, on the corner.]**

> **KIT:** EXTRA! EXTRA! HEIR APPEARS! HEIR SAYS NOTHING! HEIR LEAVES! *(seeing Cash ride past)* MISTER! YOU'RE ON PAGE ONE AGAIN! YOU LOOK *HAPPY*!

- The **newspapers** roll out behind them as they ride: the player can see the front pages blowing down the
  Boulevard in the horses' wake (`walk_out_ledger`: HEIR WALKS; UNCLE WALKS FURTHER, IN IRONS;
  `walk_out_bleak`: HEIR DECLINES; CONSOLIDATION "REGRETTABLE BUT NECESSARY," SAYS CHAIRMAN).
- Ambient (galloping, laughing):
  > **GOLDIE:** We went to all that trouble and he didn't say *anything*!
  > **PRATT:** *Silentium est aureum!* Silence is golden!
  > **CASH:** That one's right too, Pratt.
  > **PRATT:** *(despairing)* Two in a day. I'm *losing my touch*.
  > **RUFUS:** Best day of my life! Nothing fell on me since half past five!
  *(A newspaper wraps itself round his face.)*
  > **RUFUS:** *(muffled, delighted)* Since *now*!
- **[BESIDE] Lettie:** "You stood in front of four hundred people and didn't say a word. *(beat)* Five years you couldn't stop correcting Pratt. Tonight you held your tongue for a railroad. *(beat)* I'm a little proud. Don't."
- **[BESIDE] Captain** (`walk_out_ledger`): "Winnie'll get it in the morning. Bligh's got him. *(a beat)* You let everybody else fix it." **CASH:** "They were better at it." **CAPTAIN:** "*(a long look)* That's not running, Cash. I don't know what it is. But it's not running."
- **[BESIDE] Captain** (`walk_out_bleak`): "He'll do it all again." **CASH:** "And we'll rob every train he runs." **CAPTAIN:** "*(the old grin, sad and real)* It's a living."
- **[BESIDE] Clementine:** "You didn't get convicted *and* you didn't get the Chair. *(beat)* I've never been so attracted to anyone in my life."
- **Lettie's last line** (table above) at the city line.
- **Deacon's handshake** (at the city line; his last line: "Better. Bit rougher. *(beat)* Your father'd have hated tonight. *(he grins)* I loved it.").

**THE BALLAD, final verse** (the twins, galloping, shouting it):
> **AMOS:** He rode to the city to answer his name,
> **ABSALOM:** and he stood there in silence and rode home again!
> **AMOS:** That's a *good* one!
> **ABSALOM:** It's *accurate*!
> **AMOS:** Is that why it's good?
> **ABSALOM:** I don't know! *Keep riding!*

**[Out on the prairie under the stars. The gang a long line of riders against the sky. Laughing.]**

**FINAL CARD** (a telegram form, typed, on screen, before the title):
- `walk_out_bleak`: **PROUD OF YOU. STILL CROSS. WRITE.** *(`joke_letter_10`)*
- `walk_out_ledger`: **PROUD OF YOU. STILL CROSS. WRITE. WINNIE SENDS LIST.**

**TITLE CARD:** *Mostly settled.*

---

## Ride: The Horse (`ending == 'horse'`) (secret)

**Route:** out of the city at night, at a walk. Cash is on Mrs. Doyle Catherine, the shire, because his
horse is in a board meeting.

**[The Boulevard. CASH on Mrs. Doyle, who walks. Only walks. The gang rides around him at a walk too, out of
solidarity. HOB leads Mrs. Doyle by the bridle and talks to her the whole way.]**

> **HOB:** You're doing beautifully, Mrs. Doyle Catherine. He's a lot of man. It's not your fault.
> **CASH:** She'll be all right? Biscuit?
> **HOB:** Friend. She's the Chairman of the biggest railroad in the country. *(beat)* She'll be the best one they ever had. She'll sleep through the meetings and she'll bite Brassington.
> **WINNIE:** *(riding up beside them, with a portfolio)* She already has. He's put it in the minutes.

- **[BESIDE]** lines as in the Cousin ride.
- **Lettie's last line** (table above). **Deacon's handshake** (last line: "Better. Bit rougher. *(beat)* Your
  father'd have named a horse too. He'd have wanted it in writing.").

**[The city line. Dawn. The gang turns onto the Big Lonesome road. Behind them, from the city, a sound: a
single horse, at a gallop, flat out, coming down the empty Boulevard. Golden. Shining like money. A torn
H.T. ribbon in her mane. BISCUIT.]**

> **PIP:** She's *escaped*!
> **HOB:** *(taking off his hat; overcome)* No, friend. *(beat)* She's *resigned*.

**[BISCUIT slows to a trot, comes up beside CASH, and stops. He slides off Mrs. Doyle and onto Biscuit's
back in one movement. Mrs. Doyle sighs enormously with relief.]**

> **CASH:** *(to Biscuit, quietly, in French)* Ma chère. Tu as démissionné? *(beat)* Bien.

**THE BALLAD, final verse:**
> **AMOS:** He rode in from the east on a horse made of gold,
> **ABSALOM:** and the horse got the railroad, and the horse got bored.
> **AMOS:** "Gold" and "bored" don't rhyme.
> **ABSALOM:** *(beat)* Verse one was *true*, Amos.
> **AMOS:** *(slowly realising)* ...Verse one was *always* true.

**[CREDITS roll over the sepia photograph from the Convention: BISCUIT in the Chair, in a top hat.]**

**TITLE CARD:** *Of sound character.*

(Epilogue plays as `cousin`: Winnie is Chairman, appointed by the Board "as interpreter to the Chair, and
then, after the Chair resigned by galloping, as the Chair.")

---

## Fail conditions
None. The ride cannot be failed. If the player rides away from the route, the gang waits, and after 60 s
the companion says "*(the beside character)* We're this way, Cash." and the route marker returns. In the
People's Line, the brake wheel is the only control and every input produces the same stop.

## Optional and ambient lines
- **Wren** (standing at the Palace gate, umbrella furled, as the gang rides out; every ending except
  `chairman_low`): "Good evening, Mr. Harrowgate. *(beat)* Mr. Calloway. *(He raises his hat.)* You are, for the moment, not surrounded."
  [HABIT CHECK: return the bow from the saddle, as taught / touch your hat brim and ride on | refined: Wren, very slightly, smiles: "Elbow, sir." rough: Wren nods, satisfied: "Better." No Trust either way]
- **Wren** (`chairman_low`, on the Courtesy step beside Pomfrey): "Good evening, Mr. Chairman." *(He doesn't raise his hat. He just goes.)*
- **Bligh** (at the city line, on her horse, every ending where she wasn't given his word): "Calloway. *(beat)* I'm patient." *(She lets them pass.)*
- **Corny** (riding at the back, eyes closed, perfectly upright in the saddle): "I'm awake. I'm resting my eyes in a vigilant manner. *(beat)* I'm not, actually. I'm asleep. I've decided to stop pretending. *(He snores, once.)*"
- **Dee** (to Cash, at the city line): "There's stew at the camp. *(beat)* It's a different stew." **CASH:** "What's different about it?" **DEE:** "*(a long look at him)* You."
- **Séverine** (if met in `ch7_the_big_city`; on a balcony on the Boulevard, champagne glass): "Darling. You held the Chair like a fish knife. *(raising the glass)* Do come and rob me sometime."

## Trust / honor
| Event | Trust | Honor |
|---|---|---|
| Ride-beside choice | 0 (flavour) | 0 |
| Chairman low: Pomfrey walks with you | | +1 |
| Ending (bookkeeping for the epilogue; applied at mission end) | People's Line +10; Cousin +5; Walk-Out +5; Horse +5; Chairman high 0; Chairman low sets Trust to 0 | |

## Rewards
- **CHAPTER SEVEN COMPLETE.** Epilogue unlocked: `ep_second_thoughts`, *One year later*, played as
  `epilogue_as`.
- The open world unlocks fully (systems: all regions, all activities, Plunkett patrols retired from the
  map in every ending except `chairman_low`, where Plunkett agents now protect *him*, politely, at a
  distance, forever).
- Collectibles by ending: the Friday Receipt (Chairman high), the cold bowl (Chairman low), the dawn
  spyglass (Cousin), the Company Rule One chalk (People's Line), the telegram (Walk-Out), Biscuit's torn
  ribbon (Horse).
- Flags: `ride_lettie` / `ride_captain` / `ride_clementine` / `ride_alone`; `ending` (final).

## Notes for builders
- `vote_choice` (values `confessed`, `bought`, `silent`) is assumed to be set by `ch6_the_vote`; if that
  script names it differently, map it here.
- The ride-beside choice hides Lettie and the Captain at Trust < 50, so at low Trust the block may show
  only d (and c, with the romance). If only one option is visible, auto-select it and skip the prompt.
- Deacon's handshake is the game's last straight beat in every ending except `chairman_low`, where its
  absence is the beat. Do not score it with comic music.
- The People's Line brake stop is a fixed point: 200 m short, every time. The joke depends on it.
- Biscuit's return in the Horse ending is what makes the epilogue-as-Cousin coherent. Keep it.
