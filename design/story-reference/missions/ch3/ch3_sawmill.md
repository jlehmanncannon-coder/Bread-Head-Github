# ch3_sawmill: The Sawmill

| Field | Value |
|---|---|
| Chapter | 3, mission 15 of 15 (finale) |
| Giver | Hen (a warning, at dawn) |
| Start | the mill pond behind the Great Splinter Mill, at first light (continues from `ch3_hollow_logs`) |
| Prerequisites | `ch3_hollow_logs` (expanded order; in the original order, `ch3_receipts`) |
| Unlocks | Chapter 4 (`ch4_pickaxe`) |
| Gang on the job | everyone. Deacon rides in the wagon. Pip with Nell. |
| Teaches | **large-arena gunfight with environmental hazards** (spinning saws, moving log carriages, live rolls, steam); **vertical combat** on catwalks; **non-lethal takedowns** against lawmen (systems) while Ironside shoots to kill: the three-pursuer contrast in one room |
| Length | 25 to 35 minutes |
| Reason to exist | The chapter ends with both halves of the law in one building: Bligh, who wants to arrest him, and Ironside, who wants him dead. The player learns, in a single fight, to treat them differently. Then the gang climbs into the snow. |
| Best laugh | **BLIGH** (through a megaphone): "Count nine: robbery of a scrip store. Count ten: that was actually decent of you. Not a crime. Noting it." |

## Location: the Great Splinter Mill
The biggest building in the Whisperpines: a water-powered sawmill on Hush Creek at the south edge of
Splinter, three storeys of timber and iron. Layout, ground to roof:

| Zone | What's there | Combat notes |
|---|---|---|
| **Mill pond** | a 150 m pond of floating logs behind a dam; a boom; the gang's six branded "gold logs" (from `ch3_hollow_logs`) | log-running; open sightlines from the yard |
| **Jack ladder** | an inclined chain conveyor that drags logs from the pond up into the mill's second floor | ride a log up it into the mill (traversal entry) |
| **Mill floor (2nd storey)** | the **head rig**: a 2 m double circular **head saw**; the **log carriage** on rails, driven by a **shotgun feed** (a long steam piston) that slams it back and forth past the saw; the **edger**, the **trimmer**, the **live rolls** (powered rollers) and the **green chain** (sorting table) | moving cover, hazards that knock you flat, steam leaks that hide you |
| **Catwalks (3rd storey)** | line-shaft and belt walkways, the filing room (where saws are sharpened), a hoist hatch | Ironside riflemen; vertical shootouts |
| **Lumber yard** | stacked lumber in alleys, a planer shed, the slab burner (a 15 m iron cone) | Bligh's posse's approach |
| **Tailrace trestle** | a narrow wagon trestle over the mill's tailrace at the north end | the gang's way out to the old ore road |

---

## Part 1: The warning

**[Grey dawn. The mill pond, mist on the water. The mill is quiet: Sunday, no shift, the great wheel
still. The gang works in silence with pike poles, nudging their six branded logs out of the boom toward
the jack ladder: each log bored hollow, plugged, sealed with pitch, stamped with Virgil's mark, a neat
"V". NELL has the wagon behind the planer shed. DEACON sits in it, wrapped in a blanket, watching. SIGURD
BRANDVOLD, the mill's head sawyer, a broad grey man with sawdust in his beard, stands at the jack ladder
lever, smoking.]**

> **SIGURD:** Six logs. Six minutes. Then I never saw you. *(beat)* I don't see much on Sundays.
> **VIRGIL:** *(on the bank, counting logs, ledger under his arm)* Four. Five. *(squinting)* ...Five.
> **HOB:** Six, friend. One's under the others.
> **VIRGIL:** *(relieved)* Six. Of course. I'd have been one log short.
> **RUFUS:** *(waist-deep in the pond, pushing)* Of WHAT, Virgil?
> **VIRGIL:** *(glaring)* Of *gold*, Rufus.

**[HEN comes down the mill roof ladder, fast, rifle in hand. She doesn't run. She never runs. This is
the closest she gets.]**

> **HEN:** Riders. Two outfits. *(pointing east, then south)* Grey coats on the Splinter road, thirty. Posse on the river road, twenty. Woman at the front reading from a book. *(beat)* They're coming here. Both of them. Together.
> **CAPTAIN:** Together?
> **HEN:** Riding apart. Arriving together. *(beat)* They don't like each other.
> **CAPTAIN:** *(to everyone)* Get the logs inside. Nell, wagon to the tailrace trestle. Goldie, I want a way out the north end and I want nobody following us through it. *(to Sigurd)* We'll need your mill, sir.
> **SIGURD:** *(looking at Cash; he knows him from the walkout, or he doesn't)* It's not my mill. That's the whole trouble with it.

- If `walkout_backed` (from `ch3_the_walkout`): **SIGURD:** "Kaz's boys are in the bunkhouse. They'll
  come if I ring for them." *(Mill hands become friendly NPCs in Part 3: they jam the yard doors with
  timber, and two of them work the shotgun feed for Cash.)* Otherwise: "I'll start her up for you. That's all
  I'll do. Then I'm going home to my breakfast."

### 1. The jack ladder
- Ride a gold log up the jack ladder into the mill (traversal; 40 m incline). Sigurd throws the lever;
  the great water wheel groans, the line shafts turn, the whole building wakes up around you: belts
  slapping, rollers spinning, the head saw winding up to a scream.
- The other five logs follow up behind on the chain, spaced out. They roll onto the log deck at the top.

---

## Part 2: The counts

**[The mill floor. The gang spreads out among the machines. Through the big yard doors, across the lumber
yard: riders. On the left, grey coats, rifles, LIEUTENANT GIDEON HASK at their head, and behind him on a
tall grey horse, SUPERINTENDENT EZRA COLDWELL. On the right, a posse in mismatched coats, and a buckboard
with MARSHAL TEMPERANCE BLIGH standing in it, ledger open, speaking trumpet raised. DEPUTY GAGE holds the
reins. A second deputy, a stern young woman, WILMA COBBOLD, rides beside them with a shotgun.]**

`[HABIT CHECK: refined (Cash, behind the edger, straightens and touches his hat brim to the Marshal across the yard, as you do when a lady stands up in a carriage) / rough (keep loading) | -2, witnesses: chr_lettie, chr_pratt]`
If refined: **PRATT** *(beside him, scandalised)*: "Did you just *tip your hat* to the *law*?" **CASH:** "Checking the wind."

> **BLIGH:** *(through the trumpet)* GRIM PARTICULARS. This is Federal Marshal Temperance Bligh. You are surrounded by two outfits, one of which I'm proud of.
> **COLDWELL:** *(not raising his voice; it carries anyway)* Marshal. This is H.T. property. My men will clear it.
> **BLIGH:** *(lowering the trumpet; not looking at him)* This is a federal arrest, Superintendent. You'll clear what I tell you to clear.
> **COLDWELL:** *(a thin smile)* Of course. *(beat)* After you.

**[BLIGH raises the trumpet again. GAGE holds up the ledger page so she can see it.]**

> **BLIGH:** Cash Calloway. Count nine: robbery of a scrip store.
> **GAGE:** *(reading over her shoulder)* Count ten, Marshal: he gave the goods to the loggers.
> **BLIGH:** *(a beat)* ...Count ten: that was actually decent of you. Not a crime. Noting it. Count eleven: robbery of the Gilded Comet, on a federal trestle, with a *bishop*.
> **GAGE:** Twelve: the bishop was fake.
> **BLIGH:** Twelve, impersonating clergy. Thirteen: whatever happened to that train's *portrait*.
> **PRATT:** *(from behind the edger, offended)* He SHOT it!
> **BLIGH:** *(trumpet)* Fourteen: shooting a portrait. Not a crime. *(beat)* Bit odd.
> **BLIGH:** Come out with your hands empty and I'll see you all get a fair trial and a hot meal. *(beat)* The trial will be fair. I can't speak to the meal.

```choice
id: ch3_sawmill.bligh_terms
prompt: "BLIGH: Come out with your hands empty and I'll see you all get a fair trial."
witnesses: [chr_captain, chr_lettie, chr_hen, chr_pratt, chr_goldie]
options:
  - key: a
    label: "\"Who's paying for your posse, Marshal?\""
    tag: kind
    line: "CASH: (calling across the yard) Marshal! Those grey coats beside you. Who's paying them?"
    reply:
      - "BLIGH: (a pause; the trumpet lowers an inch) The railroad pays the railroad's police, Calloway."
      - "CASH: And who's paying for yours?"
      - "(A long silence in the yard. BLIGH doesn't look at Coldwell. GAGE does.)"
      - "BLIGH: (trumpet up again, harder) Count fifteen: asking questions. Not a crime. (beat) I'm noting it twice."
    effects: {flags_set: [bligh_seed_doubt]}
  - key: b
    label: "\"Fair trial in an H.T. court?\""
    tag: rough
    line: "CASH: A fair trial! In a courthouse the H.T. built, with a judge the H.T. pays!"
    reply:
      - "CAPTAIN: (beside him, fierce, approving) Tell her, Cash."
      - "BLIGH: (unmoved) The courthouse in Grand Terminus was built by the Territory, Calloway. The H.T. only paid for the *dome*."
      - "CASH: (before he can stop himself) And the west wing. And the—"
      - "LETTIE: (from her firing position) Cash. How do you know about the *west wing*?"
      - "CASH: (rough, quick) Robbed it. Once."
    effects: {cover: -2}
  - key: c
    label: "Shoot the trumpet."
    tag: rough
    line: "(CASH puts one round through the bell of the speaking trumpet. It rings like a church bell and spins out of Bligh's hand.)"
    reply:
      - "BLIGH: (looking at her empty hand; then, without a trumpet, every word still reaching the mill) Count fifteen. Assaulting a federal trumpet."
      - "GAGE: (writing) Is that a crime, Marshal?"
      - "BLIGH: It is now. (beat) Take them."
      - "GOLDIE: (from the log deck, delighted) I LIKE her! I still don't want to be caught by her, but I LIKE her!"
    effects: {cover: 1}
```

- `bligh_seed_doubt` is read in `ch6_bligh` (Bligh: "You asked me once who paid for my posse. I've been
  doing sums ever since.").

**[COLDWELL raises a gloved hand. HASK's men dismount and spread into the lumber alleys. BLIGH's posse
fans out on the other side. Nobody fires. Then COLDWELL drops his hand, and Ironside does.]**

---

## Part 3: The mill

### 2. Hold the mill floor (arena gunfight)
- **Two enemy types, one room.** The HUD marks **lawmen** (blue badge outline) and **Ironside** (grey).
  Systems: lawmen can be downed with non-lethal takedowns (fists, rifle butt, the lasso, a log on the live
  rolls) for **honor +1 each, up to +5** (plot); killing lawmen adds Bligh counts and costs honor.
  Ironside shoot to kill and will use dynamite on the yard doors.
- **Bligh's posse barks:** "Federal posse! Hands where we can see 'em!" / "Marshal says *alive*, boys!" /
  "Which one's Calloway? The one in the *good* coat?" / "Don't hit the saw, Earl, it's *spinning*."
- **Ironside barks:** "Don't take prisoners. The Marshal can have what's left." / "Superintendent wants
  the tall one." / "Mind the saw. Or don't. Doesn't matter."
- **Deputy Wilma Cobbold** (shotgun, a capable mini-boss among the posse): "Deputy Cobbold, Territory Marshal
  Service. You're under arrest. *(beat)* That's not a request, it's a description."
- **Hazards (learn by watching enemies get them first):**
  - **Live rolls:** powered rollers along the floor; stand on them and you're carried (and knocked flat at
    the end). Push an enemy onto them: non-lethal takedown, sends them into the trimmer chute (a pile of
    sawdust).
  - **Shotgun feed:** the log carriage slams back and forth past the head saw every 6 s. Standing in its
    path: knocked flat (heavy damage). Cover behind it moves.
  - **Steam leaks:** shoot a feed pipe to fill a zone with steam (vision blocker, 10 s).
  - **The head saw** itself is never a death trap for anyone: it's guarded by an iron hood at body height.
    It only threatens *logs*. (Bible: no gore. Builders: do not let ragdolls near the blade.)
- **Gang AI on the floor:** Lettie on the log deck with the rifle; Goldie behind the edger with "little
  sticks"; Hob holding the jack ladder; the Captain directing; Pratt with the crozier (he kept it).
  - **LETTIE:** "Sixty-nine. Seventy. That one was a deputy, I only knocked his hat off. Does that count?"
  - **CAPTAIN:** "Grey coats first, children! The Marshal's men want us *alive*! Return the favour!"
  - **GOLDIE:** "I've got a stick for the yard doors and a stick for the catwalk. Which one, Captain? Both? *Both*!"
  - **PRATT:** *"Dominus vobiscum!"* *(knocks a posse man flat with the crozier)* "That's 'go with God'. Roughly."

### 3. The catwalks (vertical combat)
- Ironside get above the floor via the hoist hatch: riflemen on the catwalks and the line-shaft walkways.
  Hask among them.
- **Objective: clear the catwalks.** Routes up: the filing-room stair, the hoist chain (climb), or the
  carriage (see Objective 4). Line-shaft belts can be shot through to drop a belt and knock a catwalk
  rifleman off his feet.
  > **HASK:** *(from above; flat)* Calloway. You took a train and gave its baron's money to a widow. *(beat)* Mr. Coldwell finds that untidy.

### 4. The carriage (SET PIECE)
**[The gold logs. Five lie on the log deck; Hob has two on a dolly. The sixth, the big one, has rolled off
the jack ladder onto the head rig's log carriage. The carriage dogs have clamped it. SIGURD is at the
setter's lever, ducking bullets. The shotgun feed hisses.]**

> **SIGURD:** *(shouting over the saw)* I can't get it off! The dogs have it! It's going through!
> **VIRGIL:** *(from behind a lumber stack, a cry of real pain)* THAT'S THREE HUNDRED DOLLARS!
> **CASH:** *(climbing onto the carriage)* Then I'll ride it.

- **The ride.** Cash stands on the carriage beside the gold log. Sigurd works the feed: the carriage slams
  forward toward the head saw (stop just short; the log isn't advanced into the blade until the setter moves
  it), then back, then forward, at 6 m/s, every 3 s. On each forward pass the carriage runs under the
  catwalks, and Cash has a clean, close shot upward at the Ironside riflemen there (they can't depress
  their aim fast enough). On each back pass he's exposed to the yard doors.
- **Goal:** clear the remaining catwalk Ironside (6) from the carriage while Sigurd tries to free the dogs.
  FOCUS is especially strong here (the carriage's rhythm is the beat).
  > **FONTCOURT** *(in FOCUS)*: The piste moves, young master. Let it carry you. A gentleman never runs toward his opponent when the floor will bring him there.
- **The setter jams.** On the last pass, a bullet hits the setter lever. The log advances. Into the saw.

**[The head saw bites the gold log end-on. A scream of steel. Then a bright, impossible sound, like a
church bell being poured down a staircase: gold coins, hundreds of them, spray out of the cut in a
glittering fan across the mill floor, bouncing off machines, rolling under the green chain, ringing
across the planks to the feet of the mill hands crouched by the doors (or, if `walkout_backed` is not set,
to the empty floor and the bunkhouse door, where three loggers in nightshirts have come to see what the
noise is).]**

**[Everybody stops shooting. For two seconds, in a gunfight, the whole mill watches the money roll.]**

> **RUFUS:** *(somewhere)* ...Oh, that's lucky.

```choice
id: ch3_sawmill.gold_on_the_floor
prompt: "(Gold coins everywhere. The mill hands are staring at it. So is Virgil.)"
witnesses: [chr_captain, chr_virgil, chr_deacon]
timer_s: 6
default: c
options:
  - key: a
    label: "\"Leave it. It's theirs.\""
    tag: kind
    line: "CASH: (from the carriage, to the mill hands) Leave it, Captain. It's theirs. Every coin on the floor. (to the loggers) Pick it up! It's wages! Back pay!"
    reply:
      - "VIRGIL: (a wail) Cash!"
      - "CAPTAIN: (a beat; then, loud, to the whole mill) You heard him! Back pay! From the H.T.!"
      - "(The mill hands start scooping coins into their caps. One of them, an old man, holds a coin up to the light and starts to cry.)"
      - "DEACON: (from the wagon, through the doorway, very quietly) That's it, son. That's the one."
    effects: {honor: 10, money_usd: 0, loyalty: {chr_virgil: -3, chr_deacon: 2, chr_captain: 1}, flags_set: [mill_gold_given]}
  - key: b
    label: "Scoop it up."
    tag: rough
    line: "CASH: Virgil! Sacks! Get it all!"
    reply:
      - "VIRGIL: (already scrambling across the floor on his knees with an open sack, under fire, happier than he has ever been) I'm getting it! I'm GETTING it!"
      - "(The loggers by the doors watch them do it. Nobody stops them. Nobody helps.)"
      - "SIGURD: (watching; flat) Same as the last lot."
    effects: {honor: -3, money_usd: 0, loyalty: {chr_virgil: 2}, flags_set: [mill_gold_taken]}
  - key: c
    label: "\"Half for the mill.\""
    line: "CASH: Half's yours! Half's ours! Don't argue, there isn't time!"
    reply:
      - "SIGURD: (catching a coin) Half's more than the company ever split."
      - "VIRGIL: (scooping, aggrieved, doing sums under his breath) Half. Half. Who says half? Cash Pays Half. He's actually DOING it now."
      - "CAPTAIN: (covering them both) Quick, Virgil."
    effects: {honor: 4, loyalty: {chr_virgil: -1}, flags_set: [mill_gold_split]}
```

- Gold totals (for systems): the sawn log held $1,400. **a:** $0 recovered; **b:** $1,400; **c:** $700. The
  other five logs ($6,650 total, after the Comet split and Virgil's carry) leave on Hob's dolly regardless.
- If **a** and `walkout_backed`: the mill hands, pockets full, pick up pike poles and peaveys and drive the
  last Ironside out of the yard doors on their own. Builders: a short, joyful crowd charge; no weapons fire
  from the loggers.

### 5. The Marshal under the carriage
**[GOLDIE's "stick for the yard doors" goes off too early. The blast throws the yard doors in and knocks
the second log carriage (the trimmer carriage, half a tonne of iron) off its rails. It slides across the
floor and pins a figure in a long coat against the live rolls. The rolls are still turning. Grinding,
slowly, toward the trimmer chute. It's BLIGH. Her rifle is two metres away. Her ledger is under her arm.
She doesn't let go of the ledger.]**

> **GAGE:** *(from the doors, pinned down by Ironside fire)* MARSHAL!
> **BLIGH:** *(not shouting; teeth gritted; to nobody)* Count sixteen. *(beat)* I've lost count.

**[CASH is closest. Across the floor, COLDWELL, in the doorway on his grey horse, looks at Bligh under the
carriage, and at Cash beside her, and lifts his rifle to his shoulder, at neither of them in particular.
HASK, on the catwalk, is reloading.]**

```choice
id: ch3_sawmill.bligh_pinned
prompt: "(Marshal Bligh, pinned under the carriage, the live rolls grinding toward the chute. Coldwell's rifle is up.)"
witnesses: [chr_captain, chr_lettie, chr_hen]
timer_s: 8
default: b
options:
  - key: a
    label: "Free her."
    tag: kind
    line: "(CASH throws the roller clutch lever to stop the rolls, puts his shoulder under the carriage, and lifts. It's half a tonne. He lifts it about four centimetres. Enough. BLIGH rolls out.)"
    reply:
      - "(A shot from the doorway: COLDWELL's bullet takes the carriage wheel where Cash's head had been. LETTIE's answering shot takes COLDWELL's hat. He doesn't flinch. He turns his horse and is gone.)"
      - "BLIGH: (on her back on the planks, looking up at Cash, breathing hard; her ledger still under her arm) ...Calloway."
      - "CASH: Marshal."
      - "BLIGH: That doesn't change a single count."
      - "CASH: Wouldn't want it to."
      - "BLIGH: (a long look; then, quietly, only to him) That grey man was aiming at both of us. (beat) Get out of my mill. You've got about a minute before I remember I'm awake."
    effects: {honor: 10, flags_set: [bligh_owes], loyalty: {chr_captain: 1}}
  - key: b
    label: "Leave her to her deputies."
    line: "CASH: (shouting to the doors) GAGE! Your Marshal! Under the trimmer carriage! (and he runs for the tailrace)"
    reply:
      - "(GAGE and WILMA COBBOLD break cover under fire to reach her. Wilma throws the roller clutch. They haul the carriage off together. BLIGH is out, bruised, furious, alive.)"
      - "BLIGH: (to Gage, rising, ledger in hand, already looking for Cash) Where is he?"
      - "GAGE: He told us where you were, Marshal."
      - "BLIGH: (a pause) ...Count sixteen, Gage. (beat) No. Strike that. Write 'told us where I was'. Don't number it."
    effects: {flags_set: [bligh_told_where]}
```

---

## Part 4: Timber

### 6. The tailrace trestle (escape)
- Objective: **Get everyone out the north end.** Nell's wagon (Deacon, Pip, the gold logs on Hob's dolly)
  crosses the narrow tailrace trestle while the gang holds the mill's north doors. Then Goldie's last stick.
  > **GOLDIE:** *(running across the trestle last, lighting a long fuse that runs back into the log deck)* Everybody across? Is everybody across? *(nobody answers; she counts on her eight fingers)* Everybody's across!
  > **CAPTAIN:** What did you do, Goldie?
  > **GOLDIE:** *(beaming)* Nothing much. *(beat)* You'll know.

**[The log deck at the mill's north end lets go: a hundred logs, freed by a small, precise bang at the
chocks, thunder down the ramp and pile up across the tailrace trestle and the north doors, a wooden
avalanche, completely blocking pursuit. Sawdust rises in a golden cloud in the morning light. Somewhere
inside the mill the water wheel keeps turning. Nobody is hurt.]**

> **GOLDIE:** *(quietly, with deep satisfaction)* *That* was a big bang.

### 7. The ore road
- Ride north out of Splinter up the **old ore road** into the foothills of the Hollerhorn Mountains
  (3 km; a short pursuit by two Ironside outriders, then nothing). The firs thin. The air goes thin and
  blue. The road switchbacks up out of the Whisperpines.

**[CUTSCENE. Late afternoon. A switchback high above the forest. The gang stops to rest the horses.
Below them, the Whisperpines go on forever, dark green, with the thread of the logging railway, the grey
smudge of Splinter, a thin line of smoke from the mill's slab burner. Above them, the first snow on the
road.]**

**[DEACON, in the wagon, has been quiet all day. He looks back down at the forest a long time.]**

> **DEACON:** Laid that line. *(He points, barely, at the thread of the H.T. main line far below, crossing the gorge on the tiny matchstick of Widowmaker Trestle.)* Seventy-nine she opened. Thirty-one men, that trestle. I knew most of 'em. *(beat)* That reminds me of a man I knew.
> **PIP:** Was it you?
> **DEACON:** *(a long pause)* No. Not that one. *(beat)* That one was somebody else.

**[No undercut. A beat of wind. Then the CAPTAIN puts her hat back on and turns her horse uphill.]**

> **CAPTAIN:** Children. *(The gang looks at her.)* We're going up. *(beat)* Step Seven and a half.
> **GANG:** *(tired, ragged, almost fond)* Step Seven and a half.

**[The gang rides up into the snow. CASH last, as always. At the top of the switchback he stops Biscuit
and looks back down at the forest one more time. A single snowflake lands on her golden mane and doesn't
melt for a moment, because she's cold too.]**

> **CASH:** *(to Biscuit, in French, very low)* Allez, ma chère. Plus haut.

**TITLE CARD:** *Timber.*

**CHAPTER THREE COMPLETE.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| A gang member is downed and not revived within 30 s | Fail: "The Particulars leave nobody in a sawmill." Restart at last checkpoint. |
| Bligh dies (only by Cash's hand or by ignoring the choice and leaving no one to free her; in **b** the deputies always reach her) | Fail: "Count one: murder of a federal marshal. There are no more counts." Restart at Objective 5. |
| Cash knocked flat on the live rolls into the trimmer chute | Not a fail: Cash lands in sawdust, stunned 3 s. *(Lettie: "You're covered in sawdust. You look like a biscuit.")* |
| Cash downed | Standard. Checkpoints at Objectives 1, 2, 4, 5, 6. |

## Optional and ambient lines
- **SIGURD** (if spoken to before the fight): "Thirty-one years at this saw. Never lost a finger. Lost a lot of
  friends to the company, though. *(beat)* Not the same thing. Feels the same."
- **WILMA COBBOLD** (if non-lethally downed): "*(on the floor, cuffed with her own cuffs)* That's my set. *(beat)*
  You put them on the right way round. Nobody puts them on the right way round."
- **GAGE** (if non-lethally downed): "Count... count... I've lost the page again, Marshal."
- **IRONSIDE** (seeing coins fly): "Is that *gold*?" / "Don't pick it up! Don't— oh, he's picking it up."
- **CASH** (riding the carriage, idle): "I had a model of this. *(beat)* It didn't have people."
- **PRATT** (on the ore road, still holding the crozier): "I'm keeping this. I've been a bishop for three days.
  It's grown on me." **HEN:** "Nothing grows on you, Scholar. Not even a beard."
- **RUFUS** (on the ore road, a snowflake landing on his nose): "First snow! *(beat)* I've been frostbitten
  four times. Four's my number. *(happily)* Can't happen again till spring."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Hat brim to the Marshal (Habit Check refined) | -2 | |
| Bligh's terms: who's paying / fair trial (west wing slip) / trumpet | 0 / -2 / +1 | |
| Non-lethal takedowns on lawmen (systemic, cap) | | up to +5 |
| Killing lawmen (systemic) | | per systems; Bligh adds counts |
| Gold on the floor: give / scoop / split | | +10 / -3 / +4 |
| Bligh: free her / leave her to the deputies | | +10 / 0 |

## Rewards
- The five surviving gold logs ($6,650) reach the Chapter 4 camp; plus $0 / $1,400 / $700 from the sawn log.
- Flags for later chapters: `bligh_owes` or `bligh_told_where`, `bligh_seed_doubt` (optional),
  `mill_gold_given` / `_taken` / `_split`.
- Chapter 4 opens: Frostbite Ridge and Pickaxe.
- Collectibles: Bligh's dropped ledger page ("Count fourteen: shooting a portrait. Not a crime. Bit odd.");
  a sawn half-coin from the head saw (a gold coin cut neatly in two: Virgil insists on keeping both halves
  separately, in different pockets, "for accounting").

## Notes for builders
- **The three-pursuer contrast is the point.** Lawmen take non-lethal damage states (stagger, knock-down,
  surrender) and are worth honor to spare; Ironside do not surrender and do not stop. The HUD outline colours
  must be readable at a glance in sawdust and steam.
- **Shotgun feed** (historically accurate term for a steam-piston carriage drive): carriage travel 12 m,
  peak 6 m/s, 3 s cycle in the set piece; the hazard version (Objective 2) runs a slower 6 s cycle.
- **No gore near the saw.** The head saw hood stops at chest height; ragdolls are pushed away from the
  blade by a volume. Only logs go through it.
- **Coin spray:** physics coins (~400) for 3 s, then swap to a decal-and-pickup layer. The clink should be
  one of the best sounds in the chapter.
- **The final switchback** reuses the Chapter 4 approach terrain. The snow starts exactly as the title card
  fades in.
