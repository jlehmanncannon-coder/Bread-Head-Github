# ch4_down_the_mountain: Down the Mountain

| Field | Value |
|---|---|
| Chapter | 4 ("The Deep Dark"), outlined mission 8 of 8; mission 14 of 14 in the revised order (chapter finale) |
| Giver | Nell Barlow |
| Start | Glory Hole lower adit, the company ore siding on the south face of the Hollerhorns (continuous from `ch4_glory_hole`) |
| Prerequisites | `ch4_glory_hole` |
| Unlocks | Chapter 5 (`ch5_mild_peril`) |
| Gang aboard | Cash, the Captain, Lettie, Nell (driving), and the pair Cash saved (`cave_saved`: Hob and Pip, or Virgil and Goldie). The job horses, Biscuit included, in an empty ore gondola. **Not aboard:** Hen and Corny, bringing the camp wagons down the south road with everyone else. |
| Teaches | **train escape on a switchback line** (reversing legs, throwing switches under fire), gunfight from a moving train against **handcars and mounted riders**, a runaway-train brake crisis |
| Length | 15 to 22 minutes |
| Reason to exist | The chapter's release valve after the cave, and its last word. The gang goes down the mountain with two empty places on the train, and the snow turns to sand. |
| Best laugh | Nell, as they drop 400 metres in ninety seconds: "She's not braking. She's thinking about braking." |

## The line
**The Glory Hole Ore Line** (company, 914 mm narrow gauge): from the south ore siding down the south face of
the Hollerhorns to the foothill water stop at **Not Far Now** on the edge of the Scorch.
| Section | Length | Feature |
|---|---|---|
| The siding | 200 m | ore bins, a coal stage, a water tank, a snowshed over the points |
| The Zigzags | 3 km | four switchback legs with **reversing points** (dead-end tails where the train stops and backs down the next leg; each needs a switch thrown by hand) |
| The Long Shed | 400 m | a timber avalanche shed: dark, a single track, lanterns |
| The Chute | 1.1 km | the steepest grade on the line (the "400 metres in ninety seconds" drop, if nothing brakes) |
| The Run-Out | 4 km | foothills: snow thinning to scrub, then sand |
| Not Far Now | stop | a water tank, a shack, a sign; the rendezvous with the wagons |

**The train:** the saddle-tank engine **Persistence** (small, green, dented, with opinions), its coal in a
bunker behind the cab; five loaded ore cars; one empty gondola with the horses; a little four-wheel
caboose at the back.

---

## Opening (continuous from the adit)

**[The south ore siding at dawn: snow, steam, the sky going from black to a hard pale blue. PERSISTENCE
stands panting at the head of her train. NELL on the footplate, wild-haired, coal-black to the elbows,
beaming like a bride. A thin, mild, soot-faced man in a fireman's cap stands beside her with a shovel and
both hands slightly raised: WENCESLAS "WENCE" HRUBY, the company fireman, who was asleep in the cab when
Nell stole it.]**

> **NELL:** EVERYBODY ON! *(beat)* She's built up a lot of steam and she's got a lot of *feelings* about it!

- **Boarding under fire** (45 s): Coldwell's first riders crest the ridge above the siding as the gang
  runs down from the adit. The player covers the others as they board (the Captain helps the rescued pair
  up; Lettie takes the caboose roof with her rifle). Cash throws the siding switch himself (first switch
  tutorial: run to the lever, `[THROW]`, run back; the train is already moving).
- **The horses:** Biscuit and the others stand in the empty ore gondola behind the engine, packed in with
  straw by Hen before dawn. Biscuit looks at Cash over the gondola's iron lip with the expression of a
  thoroughbred who has been loaded into an ore car.
  > **CASH:** *(swinging up past her)* I know. I know. *(beat; low)* Pardon, ma chère.
  > *(If Hob is aboard)* **HOB:** "She's not angry, friend. She's *offended*. It's different. It lasts longer."
- In the cab:

> **WENCE:** *(to Cash, very politely, shovel still raised)* Sir. Before we go any further. Am I being robbed, or employed?

```choice
id: ch4_down_the_mountain.wence
prompt: "WENCE: Am I being robbed, or employed?"
witnesses: [chr_nell, chr_captain]
options:
  - key: a
    label: "\"Employed.\""
    tag: kind
    line: "CASH: Employed. Fireman's rate, and a bonus if we live. (He presses his last two bills into Wence's coal-black hand.)"
    reply:
      - "WENCE: (looking at the money, then at Cash, moved) The company's never given me a bonus. The company gave me a ham once. It was the company's ham. They took it back."
      - "NELL: (opening the regulator) Shovel, Wence."
      - "WENCE: (shovelling with sudden passion) Shovelling!"
    effects: {honor: 2, money_usd: -2, flags_set: [wence_employed]}
  - key: b
    label: "\"Robbed.\""
    tag: rough
    line: "CASH: Robbed. Shovel."
    reply:
      - "WENCE: (shovelling, mild) Right you are. I'm paid by the shovel either way. (beat) Funny. It feels the same."
      - "CAPTAIN: (from the gondola, dry) That's the railroad for you."
    effects: {}
  - key: c
    label: "\"Both.\""
    tag: half_truth
    line: "CASH: Both. Welcome to the Grim Particulars, Mr. Hruby. Today only."
    reply:
      - "WENCE: (enormously pleased) I've never been in a gang. Is there a handshake?"
      - "NELL: (pulling the whistle cord) THAT'S the handshake."
      - "(PERSISTENCE screams. The train lurches. WENCE shovels with the joy of a man who has joined something.)"
    effects: {loyalty: {chr_nell: 1}, flags_set: [wence_honorary]}
```

- If `nell_drove_old_contrary` (from `ch4_the_long_slide`): **NELL:** *(patting the boiler)* "Old Contrary had more pull. This one's got more *persistence*." *(beat)* "That's her name. I didn't make that up. She came like that."

---

## Objectives

### 1. The Zigzags (switchbacks under fire)
- **The mechanic:** the line drops down the face in four legs. At the bottom of each leg is a reversing
  point: the train runs onto a dead-end tail, stops, a switch is thrown behind it, and it backs down the
  next leg (caboose first). Nell drives; **Cash throws every switch** (jump off, run to the lever under
  fire, `[THROW]`, sprint back and swing aboard as the train starts the next leg: a timing beat with
  grab windows on the caboose and gondola ladders).
- **Ironside cuts the corners.** Mounted Ironside riders come straight down the fall line between the
  legs, much faster than the train, arriving at each reversing point first. Each switch is a firefight at
  close range. The pursuers on horseback are led by **Lieutenant Corwin Grist**; Coldwell is seen above,
  on the ridge, watching through field glasses, not hurrying.
- **Leg-by-leg beats:**
  - **Leg 1 (forward):** riders on the slope above, firing down. Lettie on the caboose roof. Learn to
    shoot from a swaying ore car (sway affects aim if the gunplay team chooses).
  - **Reverse 1:** first switch under fire, two riders at the points.
  - **Leg 2 (backward):** the caboose leads. The player fights from the caboose's rear platform, now the
    front of the train, with riders galloping alongside on the uphill side. A rider tries to board the
    gondola: Biscuit kicks him off. (Unscripted-looking, scripted.)
  - **Reverse 2:** the switch lever is jammed with ice. Shoot the ice off the lever (aim prompt), then throw.
  - **Leg 3 (forward):** first **handcars** appear on the rails behind, coming down from the siding:
    two handcars, four Ironside pumpers each, plus **Orla Thole** on the second, with a satchel.
  - **Reverse 3:** the handcars arrive at the reversing point at the same time as the train. Close fight
    across the points. Cash can throw the switch *early* to send a handcar onto the dead-end tail, where
    it hits the buffer and its crew go flying into the snow.
- **Nell's barks (driving):**
  - "Reversing! Everybody hold on to something that isn't a horse!"
  - "Switch, Cash! SWITCH! I'm not stopping twice, she hates stopping twice!"
  - "Forty seconds a leg. We can do thirty-five. We could do thirty if *people would throw switches faster*."
  - "Wence, more coal! No. Less coal. No. The *right* amount of coal!"
  - "She's lovely. She's so lovely. Somebody shoot that man, he's shooting at her *paint*."
- **Wence's barks:** "Shovelling!" / "Are those men shooting at *me*? I'm only the fireman!" / *(if `wence_honorary`)* "Is this what a gang's like every day? I'd have joined years ago." / *(ducking)* "My union will hear about this. I'll start one."
- **Captain's barks:** "Riders on the slope! Uphill side!" / "Switch, Cash! *Now*!" / "Children, stay *down*!" / *(to the empty places in the gondola, once, quietly, between legs)* "Hold on. We're coming."
- **Lettie's barks:** "Fifty-five. Fifty-six." / "They're cutting the corner! Cash, they'll be at the points before you!" / "Rider on the lever. *Was* on the lever."
- **Branch barks (`cave_saved == hob_pip`):**
  - **HOB** *(in the gondola, holding the horses' heads)*: "Easy, friends. Easy. It's only falling. We do it slow." / "Biscuit, don't kick the nice man. *(Biscuit kicks the Ironside man.)* ...He wasn't a nice man."
  - **PIP** *(handing Cash cartridges from a box)*: "Loaded! LOADED! Here! I'm not holding the lamps, I'm holding the *bullets*!" / *(quietly, once)* "Are Goldie and Virgil all right? Will they be all right, Cash?"
- **Branch barks (`cave_saved == virgil_goldie`):**
  - **GOLDIE** *(in the gondola, rummaging in the engine's tool box)*: "There's no dynamite on this train. There's no DYNAMITE on this TRAIN. What kind of train has no—" *(finds a can of lamp oil and a rag)* "Oh, that'll do." / *(throwing a burning rag-bottle at a handcar)* "That's not a big bang. That's a *medium* bang. I'm *improvising*."
  - **VIRGIL** *(in the caboose, counting the rounds he hands out, hollow)*: "That's your thirtieth. That's twelve cents' worth of lead. I'm still counting. I don't know how to stop." / *(quietly, once, not looking at Cash)* "You picked me. *(beat)* I don't know why you picked me."
- **Ironside barks:**
  - **GRIST:** "Cut the corner! Take the points before they reach 'em!" / "Shoot the switchman! The tall one!" / "Coldwell wants the tall one *alive*." **IRONSIDE RIDER:** "He does?" **GRIST:** "So he can do it himself."
  - **THOLE** *(on the handcar)*: "I've got ONE stick! I saved it! I'm using it for something SPECIAL!" / "Pump faster! I want to throw this while I can still see her!" *(if Goldie aboard)* "Is that HER? Is that the CHEMIST? *(delighted)* Oh, I've got a stick for YOU!"
  - **IRONSIDE (generic):** "Train's backing up! Why's it backing up?" / "It's a switchback, you idiot, they *all* back up!" / "My horse won't go down that!" / "Handcar's off the rails! HANDCAR'S OFF THE—"

### 2. The Long Shed
- **Darkness beat (reprise of the cave):** the train enters a 400 m timber avalanche shed. Black inside
  except for the engine's headlamp ahead and the handcars' lanterns behind. Ironside men drop onto the
  ore cars from the shed's roof hatches. Close-quarters fight along the tops of the ore cars and in the
  gondola among the horses.
- **Thole's special stick.** Halfway through the shed, Thole's handcar closes to ten metres. She lights
  her last stick.
  > **THOLE:** For the ROOF! I've done a roof before! I'll do it AGAIN!
  - **Timed `[SHOOT]` in FOCUS:** shoot the stick out of her hand as she throws. It drops onto her own
    handcar's track behind her. The handcar runs over it. The shed's roof behind the train comes down
    in a cascade of timber and snow, sealing the shed. The handcars are cut off.
  > **FONTCOURT (V.O., in FOCUS):** "Patience, young master. Let the lady throw. A gentleman always lets a lady finish."
  > *(If Goldie is aboard)* **GOLDIE:** *(watching the roof come down behind them; wistful)* "She did do a lovely roof."
- Ironside on horseback are still coming down the slope outside. Grist rides alongside the shed's open
  downhill side, firing through the gaps between the timbers (strobe-lit gunfight: the timbers flick
  past like a zoetrope).

### 3. The Chute (the brake crisis)
**[The train bursts out of the shed into daylight at the top of the Chute: the steepest stretch of the
line, a straight, terrifying drop down the last of the mountain toward the foothills, kilometres of air on
either side. The train tips over the crest. NELL reaches for the brake. Something under the cab goes
*bang*: a lucky shot from Grist has cut the brake rigging. The brake handle swings loose in Nell's hand.]**

> **NELL:** *(staring at the brake handle)* ...Oh.
> **CASH:** Nell.
> **NELL:** *(very calm, the speed climbing under her)* She's not braking.
> **CASH:** NELL.
> **NELL:** *(the trees blurring)* She's thinking about braking.

**[The speed indicator in the HUD climbs: 15, 20, 25 m/s. The ore cars behind the engine are pushing it
down the hill. Ironside riders on the road alongside are flat out and losing ground. Coldwell, on the
ridge above, lowers his field glasses for the first time.]**

> **CAPTAIN:** *(gripping the gondola, horses screaming)* NELL, WHAT DO WE DO?
> **NELL:** Two ways! I give her the reverse and open her up and she fights herself all the way down and maybe she holds and maybe she *jumps the rails*! Or we lose the weight! The ore cars are pushing us! Somebody pull the pin behind the horses and let 'em go!
> **CASH:** Where do they go?
> **NELL:** *(looking back up the track, at the handcars and riders on the line behind them)* ...*Back*.

```choice
id: ch4_down_the_mountain.the_brakes
prompt: "NELL: Give her the reverse and pray, or pull the pin and let the ore cars go back up the line at them!"
witnesses: [chr_nell, chr_captain, chr_lettie]
timer_s: 8
default: a
options:
  - key: a
    label: "\"Do the regulator trick.\""
    line: "CASH: Your engine, Nell. Do it."
    reply:
      - "NELL: (a huge, holy grin) I've wanted to do this my whole LIFE. (She slams the reverse lever over and hauls the regulator wide open.)"
      - "(PERSISTENCE screams. Her wheels spin backward against the rails in a fountain of sparks. The whole train shudders like a dog shaking off water. The speed climbs, then holds, then, slowly, begins to fall.)"
      - "WENCE: (shovelling like a man possessed) THIS IS NOT IN THE RULE BOOK!"
      - "NELL: (weeping with joy) THERE IS NO RULE BOOK FOR THIS, WENCE! THERE'S JUST HER!"
    effects: {loyalty: {chr_nell: 3}, flags_set: [nell_regulator_trick]}
    goto: regulator_run
  - key: b
    label: "\"Pull the pin.\""
    tag: rough
    line: "CASH: I'll pull it. Hold her on the rails."
    reply:
      - "NELL: (white) The coupling's between the gondola and the ore cars! You'll have to climb back over the horses!"
      - "CASH: (already climbing) Biscuit's used to me."
      - "(Biscuit, as he climbs over her, bites his hat off.)"
    effects: {flags_set: [ore_cars_uncoupled]}
    goto: pull_the_pin
```

#### 3a. The regulator run (label `regulator_run`)
- **Survival ride (40 s):** the train fights itself down the Chute. The player keeps the gang alive while
  the train judders: Ironside riders on the road alongside close in as the speed falls, and the player
  must hold them off from the swaying gondola while also pressing `[HOLD ON]` on the worst shudders (miss
  one and Cash is thrown to the gondola floor among the horses; three misses and a gang member is hit).
- **Nell's run barks:** "Hold, girl. Hold. *Hold.*" / "Forty-one seconds. FORTY-ONE SECONDS, CASH, I'm going to remember this number when I'm DEAD." / "Feel that? That's her *thinking*. That's her deciding to live."
- The train comes off the Chute onto the run-out at a speed that is merely insane. The pursuing riders,
  their horses blown, pull up one by one.

#### 3b. Pull the pin (label `pull_the_pin`)
- **Traversal under fire (40 s):** Cash climbs back over the horses in the gondola (Biscuit bites his
  hat; Hob, if present, steadies him; Goldie, if present, holds his belt), down into the gap above the
  coupling between the gondola and the first ore car, and pulls the pin with a `[MASH]` while riders
  fire from the road.
- **The pin comes out.** The five loaded ore cars, freed from the engine, slow, stop and then, as the
  engine and the gondola run away from them, start to roll *back* up and then down the far side of the
  hump at the head of the Chute, onto the main line, toward the handcars and riders following on the
  track.
  > **LETTIE:** *(from the caboose roof, watching them go)* Oh, that's... that's a lot of rock going a lot of places.
  > **IRONSIDE (distant):** "ORE CARS! ORE CARS COMING DOWN! GET OFF THE— GET OFF THE TRACK—"
- **Wait:** the caboose is behind the ore cars. **Lettie is on it.** Scripted beat: as the cars part,
  Lettie runs the length of the last ore car and jumps the widening gap onto the gondola, Cash catching
  her by the wrist. (If the player fails the catch prompt: she catches the gondola's lip herself and
  hauls up: "I had it." "You had it." "*I had it.*")
  > **LETTIE:** *(lying on the gondola floor, breathing hard)* That's a point. That's a point for *me*, for not dying.
  > **CASH:** That's fair.
- The lighter train (engine and gondola only) brakes on its tender's hand brake (Wence, hauling the wheel
  with his whole body: "I'm braking! I'm braking! This is what I'm *for*!"). The ore cars thunder back
  toward the pursuit: Ironside riders scatter off the line; a handcar coming down meets them and ceases to
  be a handcar. The road behind is blocked by tumbled ore.

### 4. Snow to sand
**[CUTSCENE, no dialogue for 30 seconds. The Persistence, alone or with her cars, runs out of the last
of the Hollerhorns into the foothills. The snow on the ground thins. Patches of brown. Then scrub. Then the
first pale, sandy earth, red rock, a long view south over a land the colour of a lion. The light warms
from blue to gold. The steam from the engine stops looking like breath. LETTIE, on the gondola's edge,
takes off her scarf. The horses lift their heads to a smell none of them know.]**

**[Up on the last ridge, far behind, a single rider sits his horse at the edge of the snow line, not
coming any further: EZRA COLDWELL. He watches the train go. He takes out a small notebook and writes
something in it.]**

> **COLDWELL:** *(to Grist, beside him, flat)* Let the desert have them for a while. *(beat)* Desert gives things back. Dry.

### 5. Not Far Now
**[A water tank, a tin shack, a sign on a post: NOT FAR NOW. "Keep going." The Persistence coasts in and
stops with a long sigh. Waiting by the tank, dusty from the south road: the wagons. HEN on her horse,
DEE on the chuck wagon, DEACON propped in the back, RUFUS with his crutches across his knees, PRATT, the
TWINS, WICK, CORNY. Mrs. Doyle Catherine, unhurried. Everybody turns to look at the train.]**

**[The survivors climb down. The camp counts them. You can watch each face do the sum.]**

- **Variant `cave_saved == hob_pip`:** Hob climbs down with Pip on his shoulders. Dee drops her ladle.
  Rufus whoops. Then the Captain says it:
  > **CAPTAIN:** Goldie and Virgil. The Marshal's got them. Alive.
  > **PRATT:** *(after a long pause)* Virgil will be counting the bars on the window.
  > **RUFUS:** *(quietly)* Goldie'll be counting the bricks. For later.
- **Variant `cave_saved == virgil_goldie`:** Goldie climbs down, hugs Dee, then Rufus, then Mrs. Doyle
  Catherine. Virgil climbs down alone and goes and stands by the chuck wagon, not speaking. Then the
  Captain says it:
  > **CAPTAIN:** Hob and Pip. The Marshal's got them. Alive.
  > **DEE:** *(very still)* The boy.
  > **CAPTAIN:** The boy.
  > **DEE:** *(turning back to her pot; her voice perfectly level)* Then we go and get the boy.

**[Night. A fire by the water tank, the first warm night in a month. Nobody plays. The CAPTAIN stands at
the fire with her hat off, the way she held it at the wedding.]**

> **CAPTAIN:** Children. *(She looks round the circle. At the two gaps in it.)* Step Seven failed. *(beat)* There's no Step for that. I don't have one. I've had one for everything, and I haven't got one for this.
> **DEACON:** *(from the wagon, slow)* That reminds me of a woman I knew. Lost two of her people in a mine once. Stood by a fire and said she didn't have a plan.
> **CAPTAIN:** What did she do?
> **DEACON:** *(beat)* I'll let you know. I think she's about to do it.

**[The CAPTAIN looks at the fire a long time. Then at CASH.]**

> **CAPTAIN:** Step Eight.

```choice
id: ch4_down_the_mountain.step_eight
prompt: "CAPTAIN: Step Eight. (The whole gang is looking at you.)"
witnesses: [chr_captain, chr_lettie, chr_hen, chr_dee, chr_pratt, chr_deacon, chr_rufus, chr_corny, chr_nell]
options:
  - key: a
    label: "\"We get them back.\""
    tag: kind
    line: "CASH: Step Eight. We get them back."
    reply:
      - "CAPTAIN: (nodding slowly) We get them back."
      - "GANG: (not chanting it; saying it, each in their own time, like a promise) Step Eight."
      - "HEN: (low, to Cash) Fort Contrition. Federal stockade. Two days south. (beat) I'll find the road."
    effects: {loyalty: {chr_captain: 2}, flags_set: [step_eight_rescue]}
  - key: b
    label: "\"I'll go alone.\""
    line: "CASH: Let me go. Alone. I chose who to leave. I'll bring them back."
    reply:
      - "CAPTAIN: (sharply) You chose who to SAVE, Cash. Don't you dare say it the other way."
      - "LETTIE: (from across the fire) Nobody's going anywhere alone. Not in the desert. Not you."
      - "CAPTAIN: (quieter) Step Eight. We get them back. All of us."
      - "GANG: Step Eight."
    effects: {honor: 2, loyalty: {chr_lettie: 2}, flags_set: [step_eight_rescue, cash_blamed_himself]}
  - key: c
    label: "[Say nothing. Stand up.]"
    line: "(CASH says nothing. He stands up, picks up his rifle, and starts checking the action.)"
    reply:
      - "(One by one, around the fire, the others stand up too. Lettie. Hen. Nell. Dee, with her ladle. Rufus, on his crutches. Even Deacon, slowly, holding the wagon wheel.)"
      - "CAPTAIN: (looking round at them, her eyes wet) ...Step Eight."
      - "GANG: Step Eight."
    effects: {cover: 2, flags_set: [step_eight_rescue]}
```

**[Later. The fire low. AMOS and ABSALOM, apart from the others, with the fiddle and the harmonica, very
quietly working out a verse. CASH, passing, stops to listen.]**

> **AMOS:** *(singing, low, to the fiddle)* Down in the dark where the cold waters flow,
> **ABSALOM:** *(harmonica, then singing)* He chose who to save...
> **AMOS:** ...and he'll never let go.
> **ABSALOM:** *(beat)* It's not funny.
> **AMOS:** No.
> **ABSALOM:** We don't do ones that aren't funny.
> **AMOS:** *(playing the line again, softly)* We do now.

**[CASH walks out to the edge of the firelight, where Biscuit is picketed, still faintly offended. He puts
his forehead against her neck. Beyond them, the desert under more stars than the mountains ever showed.]**

**TITLE CARD:** *Down.*

**CHAPTER FOUR COMPLETE.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash fails to re-board after a switch (train leaves him behind by 30 m) | Fail: "The Persistence persisted without you." Restart at that reversing point. |
| A switch is not thrown in time (the train runs off a dead-end tail) | Fail: "End of the line." Restart at that reversing point. |
| 3a: three `[HOLD ON]` misses in a row | Fail: "She didn't decide to live." Restart at the Chute. |
| 3b: Lettie's jump fails and the catch prompt is missed twice | Not a fail: she makes it herself (see above). |
| Biscuit is shot | Not possible: the gondola's iron sides protect the horses; Ironside shoots at people. |
| Cash downed | Standard; restart at last checkpoint (siding, each reversing point, the shed, the Chute). |

## Optional and ambient lines
- **WENCE** (at Not Far Now, if `wence_employed`): "Fireman's rate and a bonus. I'm going to buy a hat. A hat the company doesn't own." / (if `wence_honorary`): "Do I give the handshake back? Is it like a badge?"
- **NELL** (at the tank, patting the Persistence): "Forty-one seconds. I'm going to put that on my gravestone." **RUFUS:** "Under your name?" **NELL:** "*Instead* of my name."
- **HEN** (meeting the train): "Rider. Two days north. Iron badge. Not hurrying." *(beat)* "Coldwell. He wrote something down."
- **CORNY** (private, to Cash, at the tank): "There'll be an agency telegram at Last Resort by now, sir. Mr. Wren writes very fast when he's worried." *(beat)* "He's worried."
- **PRATT** (to the desert): "*Sic transit gloria mundi.*" `[HABIT CHECK: refined ("That's right, actually.") / rough (let it go) | -2, witness chr_pratt]` If refined: **PRATT:** *(stunned, then quietly delighted)* "It's *right*? I got one *right*?" (No Cover change if `pratt_professor_theory`: "Professors encourage their students. It's in the frocking.")
- **DEE** (handing out stew by the tank): "It's a different stew." *(Nobody says anything. She sets aside two bowls and covers them with a cloth.)*
- **WICK:** "I was at a mine once where we lost two. We went and got 'em." *(beat)* "I knew their fathers."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Wence: employed / robbed / both | | +2 / 0 / 0 |
| The brakes: regulator trick / pull the pin | | |
| Step Eight: get them back / go alone / stand up | 0 / 0 / +2 | 0 / +2 / 0 |
| Pratt's Latin (refined, not covered by professor theory) | -2 | |

## Rewards
- The gang reaches the Scorch; Chapter 5 opens at `ch5_mild_peril`.
- The **Persistence** is left at Not Far Now with Wence; if `wence_employed` or `wence_honorary`, Wence
  becomes a recurring friendly NPC on the Glory Hole Ore Line who leaves the water-tank ladder down for
  the gang.
- Collectible: **The Ballad of Cash Calloway, verse 4** (joke_ballad_04, sung complete here for the first
  time).
- Collectible (found on the water tank at Not Far Now): an engraved card, slightly singed at one corner.
  *"Mr. Harrowgate: two of your party are in federal custody at Fort Contrition. They have blankets. We saw
  to the blankets. — H. W."*
- Flags: `nell_regulator_trick` or `ore_cars_uncoupled`; `step_eight_rescue` (always); optional
  `cash_blamed_himself` (Chapter 5: Lettie's first line at Mild Peril is "You still blaming yourself?").

## Notes for builders
- **Switchback reversals** are the mission's signature. Riders cutting straight down the slope must
  visibly arrive at each reversing point first; that's the whole tension of the Zigzags.
- The Chute's "400 m in ninety seconds" is a figure of speech from Nell (and a real-feeling drop): tune
  speed for drama, with a hard cap where the regulator trick visibly works.
- Coldwell does not follow into the Scorch. Ironside's next appearance is Chapter 5's bank.
- World: the **Glory Hole Ore Line** and **Not Far Now** are new. Suggest the ore line runs from the
  Glory Hole's south face down toward the north-east edge of the Scorch, and Not Far Now (bible 9.3 house
  style: "Keep going.") sits where the line meets the desert. The world agent may prefer to route it to
  the existing P.&P. narrow gauge and make the "Scorch" edge a dry foothill basin; the script needs only
  snow at the top and sand at the bottom.
- Chapter close per plot.md: "two of them are in irons." Title card: **"Down."**

---

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_wenceslas` | Wenceslas "Wence" Hruby | company fireman on the Persistence; accidental gang member for a day | Glory Hole Ore Line; Not Far Now | mild, soot-faced, polite, paid by the shovel; finds sudden joy in belonging | `ch4_down_the_mountain` |
| `chr_corwin` | Lieutenant Corwin Grist | Ironside mounted lieutenant, Coldwell's second on the pursuit | Hollerhorns, south face | clipped, hard, practical; "Coldwell wants the tall one alive. So he can do it himself." | `ch4_down_the_mountain` |
