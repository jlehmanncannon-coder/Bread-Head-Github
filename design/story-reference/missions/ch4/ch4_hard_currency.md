# ch4_hard_currency: Hard Currency

| Field | Value |
|---|---|
| Chapter | 4 ("The Deep Dark"), outlined mission 6 of 8; mission 12 of 14 in the revised order |
| Giver | the Captain |
| Start | Captain's map table, Frostbite Ridge; then the Glory Hole Mine head-frame (night shift) |
| Prerequisites | `ch4_roped_in` (revised order; originally the chapter's earlier outlined missions) |
| Unlocks | `ch4_glory_hole` (next night) |
| Teaches | **mine cage** (riding the shaft; level bells), **mine carts** (push, ride, brake, lean, switch junction levers), **miner's lamp** (oil, wick, the dark as a mechanic), light stealth underground |
| Length | 15 to 22 minutes |
| Reason to exist | Builds the arena for the chapter's set piece so the player knows every gallery before it is full of Ironside. Gives the Captain her one quiet scene of the chapter, underground, by a lake. |
| Best laugh | Goldie, in the dynamite store: "Oh, this is the happiest I've been since the bridge." |

**Crew:** the Captain, Goldie, Cash. (Lettie and Hen watch the head-frame from the ridge; not seen.)

## The Glory Hole Mine (arena reference for this mission and `ch4_glory_hole`)
| Level / place | Depth | What's there |
|---|---|---|
| Head-frame and hoist house | surface | timber head-frame, steam hoist (Freya, night shift), powder store (Silas), Ironside guard hut, company office annex |
| Main shaft | 0 to 1,000 m | two-deck cage, level stations every 110 m, ladderway alongside (the emergency route) |
| Level 9 station | ~1,000 m | cage tender's post (Isaiah Kroll), lamp room, the **dynamite store** |
| Vault gallery (level 9) | ~1,000 m | the company vault: a steel strongroom door set in rock at the end of a 120 m timbered gallery; Ironside sentry post |
| Main haulage (level 9) | ~1,000 m | 1.4 km of double track with ore carts, two junctions, a long downgrade toward the old workings |
| The crystal caves | ~1,050 m | natural caverns broken into by the miners in '86: walls of quartz and calcite crystal; every sound returns three times |
| The underground lake | ~1,080 m | a black lake 200 m long under a high roof; an ore barge on a chain ferry; ledges and old timber staging on both sides |
| Lower workings (flooded) | ~1,100 m | old stopes, half-flooded, pumped by a failing engine; leads to the **lower adit** |
| Lower adit | exits on the far (south) face | a drainage and haulage tunnel to the company ore-train siding on the south side of the mountain |

---

## Briefing (cutscene)

**[Frostbite Ridge, night. The map table on the ore-feed platform. PENHALLOW's linen survey plans are
pinned flat with four of Goldie's (empty) dynamite crates. The CAPTAIN stands over them with a lantern.
The whole gang is gathered.]**

> **CAPTAIN:** Children. Step Seven.
> **GANG:** Step Seven.
> **CAPTAIN:** The Glory Hole Mine. Deepest hole in the Territory. Owned by the Hollerhorn Consolidated Mining Company, which is owned by the H.T., which is owned by a man who has never been further underground than his wine cellar. *(She taps the plans.)* Level nine. A kilometre down. The company vault.
> **GOLDIE:** We did the dividend. The dividend was in a *bucket*.
> **CAPTAIN:** The dividend was Step Six and a Half, and the dividend was for shareholders. *(beat)* This is the other money. The Consolidation reserve. What the company uses to buy up every claim in the Hollerhorns, one miner at a time. It goes down on the ore train Friday, to the bank in Grand Terminus, so they can buy the next mountain.
> **VIRGIL:** How much?
> **CAPTAIN:** *(beat)* Sixty thousand dollars in bullion.

**[Silence. Even Wick stops rocking.]**

> **NELL:** *(softly)* And the ore train. There's an ore train.
> **CAPTAIN:** There's an ore train, Nell.
> **NELL:** *(even softer)* I've seen her. She's a little saddle-tank. She's called the *Persistence*. She has *opinions*.
> **PRATT:** Where did we get these plans, Captain?
> **CAPTAIN:** Cash found them.
> **PRATT:** *(slowly turning to Cash)* Found them.
> **CASH:** In a hat.

- **If `pratt_professor_theory`:** **PRATT** *(nodding, satisfied)*: "Academic contacts." *(to the gang)* "He has *academic contacts*. Leave it."

> **CAPTAIN:** Tonight we look. Me, Goldie, Cash. Night shift. We ride the cage down, see the vault, walk the routes out, and come back up before the bell. *(She looks at Cash.)* Can you look like a miner?
> **CASH:** I can look like anything.
> **CAPTAIN:** Can you look *tired*?
> **DEE:** *(from the stew pot)* He was born looking tired.

---

## Objectives

### 1. The head-frame
**[The Glory Hole head-frame: a timber tower against the stars, sheave wheels turning, steam from the hoist
house. A line of night-shift miners with lamps on their hats. An Ironside guard hut with a stove and two
grey-coated men. The CAPTAIN, GOLDIE and CASH in borrowed miners' clothes, lamps on their hats, join the
line.]**

- **Light stealth / blend:** keep your head down in the line past the Ironside checkpoint. **SERGEANT
  HARLAN TEAGUE**, Ironside, grey coat, iron badge, checks each miner's tally tag.
  > **TEAGUE:** Tag.
  > **CAPTAIN:** *(handing over a tag Pratt forged)* Relief shift. Level nine.
  > **TEAGUE:** *(to Goldie)* Tag.
  > **GOLDIE:** *(loud, cheerful)* WHAT?
  > **TEAGUE:** *(louder)* TAG.
  > **GOLDIE:** OH. *(handing it over, beaming)* Lovely night for it.
  > **TEAGUE:** *(to Cash, looking at him a long moment)* Tag.
- `[HABIT CHECK: refined (hand him the tag with a small, polite "Thank you, Sergeant") / rough (shove it at him) | 0 Cover (no gang witnesses beyond the Captain, who doesn't notice); Teague suspicion +1 if refined]`
  > If refined: **TEAGUE:** *(staring after him)* Miners don't say thank you. *(to the other guard)* Write him down. Tall one. Said thank you. **IRONSIDE GUARD:** Write him down as what? **TEAGUE:** Polite. *(Flag `teague_noticed_cash`: in `ch4_glory_hole`, Teague recognises him: "It's the POLITE one!")*

### 2. The cage
**[The hoist house window. FREYA BRUNVOLL (now Pennock; she hasn't decided), at the hoist levers, sees the
three of them step into the cage. She knows them from her wedding. A long look. Then she rings the bell for
level nine, and leans to the speaking tube.]**

> **FREYA:** *(through the tube, flat, to the cage)* Wedding guests are welcome in my cage. *(beat)* Don't tell me why.
> **CAPTAIN:** *(into the tube)* Thank you, ma'am.
> **FREYA:** And whoever ate the topper. *(beat)* That was the best part.

- **The cage drop:** 1,000 m in about two minutes. A riding beat: the cage rattles down the shaft, level
  stations flash past (lamplit, empty, a miner eating a sandwich), the temperature UI rises (rock heat).
  The **lamp mechanic** is introduced: oil gauge, wick (trim for brightness vs duration), and the dark as
  a real thing: turn the lamp down and the world goes black.
  > **GOLDIE:** *(watching the stations flash past, beaming)* I've never been this far down! It's like being *inside* a bang!
  > **CAPTAIN:** *(quietly, gripping the cage bar)* I don't like it.
  > **CASH:** Heights?
  > **CAPTAIN:** Depths. *(beat)* They put Jacob in the ground. Then they ran a train over him. I've thought a lot about the ground since.

**[No one says anything for a while. The cage goes down.]**

### 3. Level nine
**[Level nine station: a cavern of timber, rails and lamplight. The cage tender, ISAIAH KROLL, an old man
with a bell rope, a stool and a fifty-year-old cough, waves them out. Down the gallery to the left, a steel
door glints. Two Ironside sentries beside it.]**

> **KROLL:** Relief shift? Nobody told me about a relief shift. *(beat)* Nobody tells me anything. I'm a kilometre down. *(coughs)* Go on.

- **Foreman NILS BREKKE**, enormous, gentle, white-bearded, sees them and walks over with his lamp held
  high. He is the night foreman and has run this level for twenty years.
  > **BREKKE:** New faces. *(He looks at their hands. Goldie's eight fingers. The Captain's calluses. Cash's hands.)* You're not miners.
  > **CAPTAIN:** *(hand drifting to her coat)* We're—
  > **BREKKE:** *(gently)* I don't mind. The company bought my claim in '88 and gave me a lamp and a wage. *(beat)* Whatever you are, don't hurt any of my boys. And stay out of the crystal caves. They talk back.

```choice
id: ch4_hard_currency.brekke
prompt: "BREKKE: Whatever you are, don't hurt any of my boys."
witnesses: [chr_captain, chr_goldie]
options:
  - key: a
    label: "\"You have my word.\""
    tag: kind
    line: "CASH: You have my word. Nobody on your shift gets hurt. Not by us."
    reply:
      - "BREKKE: (a long look; then a nod) I'll hold you to it."
      - "CAPTAIN: (low, after he goes) That was a promise, Cash."
      - "CASH: I know what it was."
    effects: {honor: 3, flags_set: [promised_brekke]}
  - key: b
    label: "\"We're just looking.\""
    line: "CASH: We're just looking. Sightseeing. Very interested in... rock."
    reply:
      - "BREKKE: (dry) Lot of it to see. (beat) Mind the third junction. It's loose."
      - "GOLDIE: (to Cash, delighted) He LIKES us."
    effects: {}
  - key: c
    label: "Let the Captain answer."
    line: "(CASH looks at the Captain.)"
    reply:
      - "CAPTAIN: Your boys work for a railroad that took your claim, Mr. Brekke. We work against it. Nobody on your shift is our enemy."
      - "BREKKE: (quietly) Pretty speech."
      - "CAPTAIN: I make a lot of them. (beat) That one I mean."
    effects: {loyalty: {chr_captain: 1}}
```

- If `promised_brekke`: in `ch4_glory_hole`, Brekke helps the gang at one beat (see that script) and
  honor is lost if any of his miners are hurt during the battle.

### 4. The vault gallery
- Walk the 120 m vault gallery under the lamps, light stealth past the two Ironside sentries (they are
  bored; they play cards on a powder keg, which Goldie finds unbearable). The goal: look at the vault door
  and the gallery layout.
- **The vault door:** a Brummage & Sons strongroom door, set in the rock with a steel frame. The H.T.
  crest is painted on it: a winged locomotive over a capital H.
  > **GOLDIE:** *(eyeing it with professional love)* That's a good door. That's a *proud* door. *(beat)* That door's going to be so surprised.
  > **CAPTAIN:** *(looking at the crest; flat)* There they are. *(to Cash)* Look at that thing. Flying train. Who puts wings on a *train*?
- `[HABIT CHECK: refined (correct her: "It's a locomotive volant, technically. In heraldry.") / rough ("Somebody with too much money.") | -5, witness chr_captain, chr_goldie]`
  > If refined: **CAPTAIN:** *(slowly)* A what? **CASH:** ...Volant. It's French. For... stupid. **GOLDIE:** *(delighted)* I didn't know you knew French! Say something else! **CASH:** *(firmly)* No.
  > If rough: **CAPTAIN:** *(a short laugh)* Somebody with too much money. *(She spits on the floor of the gallery. Then, after a moment, she spits on the crest.)*
- Overheard (stealth): two Ironside sentries:
  > **SENTRY 1:** Super says the reserve goes down on the Persistence Friday.
  > **SENTRY 2:** Coldwell's men are all over in Splinter, chasing those train robbers. And Gault's in Pickaxe with his leg up, adding to his list. Leaves just us down here.
  > **SENTRY 1:** Good. Coldwell gives me the creeps. He looks at you like you're on a list.
  > **SENTRY 2:** You *are* on a list. We all are. It's called payroll.

### 5. The dynamite store
**[A side chamber off the station: brick-lined, a heavy door, shelves of crated dynamite, coils of fuse,
caps in padded boxes, a sign: NO NAKED LIGHTS. NO SMOKING. NO WHISTLING (FOREMAN'S ORDERS). GOLDIE stands
in the doorway and puts a hand over her heart.]**

> **GOLDIE:** *(hushed)* Oh. *(beat)* Oh, this is the happiest I've been since the bridge.
> **CAPTAIN:** Goldie.
> **GOLDIE:** *(walking in among the crates like a woman in a cathedral)* Look at the *quality*. That's forty percent. That's sixty percent. That's... *(she picks up a stick and reads it like a vintage)* Brummage Special Gelatin. I've only read about this.
> **CASH:** *(automatically, reading the crate)* Nitroglycerin absorbed in collodion cotton. Very stable. Very wet. Very loud.
> **GOLDIE:** *(spinning round, eyes shining)* "Collodion." You said "collodion."
> **CASH:** I read it on the crate.
> **GOLDIE:** *(peering at the crate)* It doesn't say collodion on the crate, Cash. It says "BANG. THIS WAY UP."

- This is a scripted Cover beat with Goldie and the Captain present: **-2** (tiny slip; Goldie is thrilled,
  not suspicious: per characters.md she'd be delighted to learn he had tutors).
- Silas Pennock's powder logbook is on the desk. If the player reads it: *"Remember to count the fuses twice.
  Remember Freya. Remember to count Freya twice."*

> **GOLDIE:** Captain. The vault gallery. The rock behind the vault's all soft shale, I saw it in the timbering. If I put one stick of this in the back wall of the gallery, *now*, tonight, small, just to see the rock... it'd open a crawlway through to the main haulage. A back door. *(beat)* For the day we need one.

```choice
id: ch4_hard_currency.test_charge
prompt: "GOLDIE: One little stick. Tonight. A back door, for the day we need one."
witnesses: [chr_captain, chr_goldie]
options:
  - key: a
    label: "Let her."
    line: "CASH: Do it. Small. Muffled. Under the noise of the stamps when the shift changes."
    reply:
      - "GOLDIE: (beaming; already crimping a cap with her teeth) Little stick for the lock, big stick for the feelings. This is a tiny stick for a tiny feeling."
      - "(Later, under the boom of the shift-change ore dump: a small, deep THUMP in the gallery wall. Dust. A fist-sized hole of daylight-coloured lamplight from the haulage beyond.)"
      - "GOLDIE: (peering through it, delighted) There's our back door. (beat) It's a very small door. It'll be bigger on the night. Everything's bigger on the night."
      - "CAPTAIN: (dry) That's what I'm afraid of."
    effects: {flags_set: [goldie_shortcut]}
  - key: b
    label: "Forbid it."
    line: "CASH: No. Anybody finds a fresh hole in that wall, they'll know somebody's coming."
    reply:
      - "GOLDIE: (deflating, then rallying) That's very sensible. I hate it. (putting the stick back, gently, like a kitten) Next time, darling."
      - "CAPTAIN: (approving) Good."
      - "GOLDIE: (to Cash, under her breath) If we need a back door on the night, I'm saying 'I told you so' while I make one."
    effects: {flags_set: [goldie_no_shortcut]}
  - key: c
    label: "\"Captain's call.\""
    line: "CASH: Captain's call."
    reply:
      - "CAPTAIN: (looking at the wall, at the crates, at Goldie's face) ...Small."
      - "GOLDIE: (whooping, then remembering the sign) Sorry. Sorry. No whistling. That wasn't whistling, that was joy."
      - "(The small, deep THUMP under the ore dump. The fist-sized hole.)"
    effects: {loyalty: {chr_captain: 1}, flags_set: [goldie_shortcut]}
```

### 6. The main haulage (mine-cart tutorial)
- The Captain wants to walk the route out. Brekke's warning about the third junction applies. **Mine-cart
  tutorial:** the three of them push an empty ore cart onto the downgrade of the main haulage and ride it.
  - Controls: `[PUSH]` to start, `[BRAKE]` (a wooden lever on the side), `[LEAN]` left/right on curves (lean
    wrong and the cart tips onto two wheels; lean wrong twice and it derails), and **shoot or kick a
    junction lever** to switch track. Lamps on the walls blur past.
  - **Junction 3 is loose:** if the player takes it at speed without braking, the cart jumps the points
    and nearly goes into the sump (a scripted near-miss; Goldie: "THAT'S THE LOOSE ONE!").
  > **GOLDIE:** *(arms up, cart flying)* WHEEEEE!
  > **CAPTAIN:** *(gripping the side, eyes shut)* Step Seven. Step Seven. Step Seven.
  > **CASH:** *(braking, perfectly, into a curve)* Lean left.
  > **GOLDIE:** WHICH left?
  > **CASH:** *Everyone's* left.
- The run ends at the haulage's end, where the old workings begin: a wooden barrier, a sign (DANGER: OLD
  WORKINGS. CRYSTAL CAVES. NO ADMITTANCE. THEY TALK BACK.) and a breath of cold, wet air from below.

### 7. The crystal caves
**[Past the barrier, the miners' tunnel breaks into a natural cavern. The lamplight hits the walls and
the walls throw it back: quartz and calcite crystals, a cathedral of them, blades and columns, white and
pale gold. The three of them stop.]**

> **GOLDIE:** *(whispering)* Oh.
> **ECHO:** *(...oh... oh...)*
> **CAPTAIN:** *(whispering)* Don't talk.
> **ECHO:** *(...talk... talk...)*

- **Echo mechanic introduction:** every sound repeats three times from different places. A brief tutorial
  card (the first ping on the minimap is the real one). Cash can **[CALL]** (a short shout) off a crystal
  face to make the echo appear to come from somewhere else (a voice-throw: aim at a crystal face, call; the
  echo emerges from its reflection point). Tutorial target: make the Captain turn the wrong way.
  > **CASH** *(calls off a crystal column)*: "Captain."
  > **ECHO** *(from behind her)*: "...Captain... Captain..."
  > **CAPTAIN:** *(spinning round, revolver up, at nothing; then, very slowly, turning back to Cash)* Don't you ever do that again.
  > **CASH:** *(trying not to smile)* No, ma'am.
  > **GOLDIE:** Do it to ME! Do it to ME!
- **Foreshadowing (do not explain):** in a side alcove, a small pile of very fresh crystal dust on the floor,
  a dove-grey bowler hat hung neatly on a crystal blade, and a folded pocket handkerchief with a silver
  open-eye pin. Nobody is there. If Cash [STUDY]s it: "Somebody's been working. Somebody tidy." The
  Captain and Goldie don't notice (they're looking at the ceiling).

### 8. The lake (the Captain's scene)
**[The caves open onto a ledge above the underground lake: black, still, enormous. Far across it, old
timber staging and the dark mouth of the lower workings. An ore barge sits at the near landing on a chain
ferry that runs across the water into the dark. The roof is lost in shadow. Drips fall a very long way.
The CAPTAIN sits on the edge of the landing. After a moment CASH sits beside her. Goldie, behind them, is
whispering at the crystals to make them echo, and giggling.]**

**[This scene plays straight. Only the drips and, far off, Goldie.]**

> **CAPTAIN:** Sixty thousand dollars.
> **CASH:** That's a lot of Steps.
> **CAPTAIN:** *(not smiling)* It's all of them. *(beat)* You know what I've got in my coffee can, Cash?
> **CASH:** *(carefully)* Coffee?
> **CAPTAIN:** Four hundred and twelve dollars. Every share I didn't need for five years. *(She looks at the water.)* Thorne's Crossing is two hundred acres. The bank'll sell it back to me for eleven thousand. They told me so. They were laughing when they said it. *(beat)* Sixty thousand dollars, Cash. I could buy the farm. I could buy every farm on the branch.
> **CASH:** And the line.
> **CAPTAIN:** *(a breath; almost a laugh)* And the line. The People's Line. Running everywhere nobody's ever wanted to go. *(She looks at him.)* What would you do with yours? Your share. Don't say nothing. You always say nothing.

```choice
id: ch4_hard_currency.your_share
prompt: "CAPTAIN: What would you do with your share? Don't say nothing. You always say nothing."
witnesses: [chr_captain]
options:
  - key: a
    label: "\"Give it to you.\""
    tag: kind
    line: "CASH: Give it to you. For the farm."
    reply:
      - "CAPTAIN: (a long look) That's not a share, Cash, that's charity."
      - "CASH: It's a loan."
      - "CAPTAIN: (softening) At what interest?"
      - "CASH: (before he can help it) Four percent, compounded."
      - "CAPTAIN: (blinking) ...You sounded like a bank, just then."
      - "CASH: (recovering) Virgil's rubbing off on me."
    effects: {cover: -2, honor: 2, loyalty: {chr_captain: 2}}
  - key: b
    label: "\"Buy you the railroad.\""
    tag: half_truth
    line: "CASH: Buy you the railroad."
    reply:
      - "CAPTAIN: (laughing out loud, for real, the echo carrying it round the cavern three times) With your share? Cash. Darling. You could rob the H.T. every day for a hundred years and not buy one of their engines."
      - "CASH: (quietly) You'd be surprised."
      - "CAPTAIN: (still laughing, wiping her eyes) I would. I'd be very surprised. (beat; softer) Thank you, though."
    effects: {cover: 5, loyalty: {chr_captain: 1}, flags_set: [promised_captain_railroad]}
  - key: c
    label: "\"Nothing.\""
    tag: deflect
    line: "CASH: (beat) Nothing."
    reply:
      - "CAPTAIN: (sighing) I said don't."
      - "CASH: I know. (beat) It's true, though. I don't want anything I haven't got. I've got this. (he gestures: the lake, the dark, her, Goldie giggling at the crystals)"
      - "CAPTAIN: (looking at him a long time) That's the richest thing anybody's ever said to me."
      - "(CASH's face does something complicated. The Captain doesn't see it; she's looking at the water.)"
    effects: {loyalty: {chr_captain: 1}}
```

> **CAPTAIN:** *(standing, brushing off)* We cross the lake on the barge on the night, out through the lower workings to the adit. Nell will have the *Persistence* waiting at the south siding. *(beat)* Nine minutes in the vault, Cash. Ten at most. Then we're gone.
> **CASH:** Nine minutes.
> **CAPTAIN:** If it goes wrong down here...
> **CASH:** It won't.
> **CAPTAIN:** *(looking up into the dark, where the roof should be)* Everything goes wrong down here. It's the only direction they know.

### 9. Back up
- Return by the haulage (cart ride, uphill: the player pumps a lever; Goldie narrates), past the sentries
  (light stealth), and up in the cage. In the cage, Kroll rings the bell and coughs and says "Night."
- At the top, **Teague** is waiting at the cage gate with his tally book.
  > **TEAGUE:** Short shift.
  > **CAPTAIN:** Rock fell. Foreman sent us up.
  > **TEAGUE:** *(writing; to Cash)* You. Polite one. *(if `teague_noticed_cash`)* What's your name?
  > **CASH:** Bodkin.
  > **TEAGUE:** *(writing it down)* Bodkin. *(beat)* You don't look like a Bodkin.
  > **GOLDIE:** *(cheerfully)* Nobody does! That's the trouble with Bodkins!

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Spotted by Ironside sentries in the vault gallery (detection bar fills) | Fail: "Nine minutes started early." Restart at Objective 4. |
| Cart derails into the sump at junction 3 | Fail: "Brekke said." Restart at Objective 6. |
| Lamp oil runs out | Not a fail: total dark; the Captain strikes a match and refills it, grumbling. Teaches the oil gauge. |
| Cash draws a weapon underground | Captain: "Put that away. We're *looking*." Weapon holstered; no fail. |

## Optional and ambient lines
- **ISAIAH KROLL** (cage tender, if spoken to): "Forty-one years on the bell. I can tell a man's weight by how the cage sits. *(to Cash)* You're carrying something heavy. Not in your pockets." / "I'll ring you up. Two bells for up, three for 'I've changed my mind'."
- **NILS BREKKE** (if spoken to again): "The lake's older than the mine. The mine thinks it owns it. The lake doesn't think about the mine at all." / "There was a fella in a grey suit down in the crystal caves this week. Big fella. Didn't say a word. Gave me a card." *(He shows it: "MR. QUIET IS NOT HERE.")*
- **MINERS (level nine, ambient):** "Company says sixty thousand by Friday. Company says we'll get a bonus. Company said that last quarter." / "Don't whistle in the dynamite store. Foreman's rule. Last fella whistled in there, he's still whistling. Different key."
- **GOLDIE** (in the cart, uphill): "Going UP in a mine cart is like going DOWN in a mine cart but sad."
- **IRONSIDE SENTRY** (card game, overheard): "Raise you a stick." "That's a stick of *dynamite*." "It's all I've got."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Polite tag (refined) | 0 (flag `teague_noticed_cash`) | |
| Brekke: word / sightseeing / Captain's speech | | +3 / 0 / 0 |
| "Locomotive volant" (refined) | -5 | |
| "Collodion" (scripted) | -2 | |
| Test charge: let her / forbid / Captain's call | | |
| Your share: give it / buy the railroad / nothing | -2 / +5 / 0 | +2 / 0 / 0 |

## Rewards
- Arena knowledge: the Glory Hole map is filled in for level nine, the crystal caves, the lake and the
  lower workings (persistent map layer).
- Mine-cart and lamp systems unlocked (free roam: other Hollerhorn mines now usable).
- Flags: `goldie_shortcut` or `goldie_no_shortcut`, optional `promised_brekke`, optional
  `teague_noticed_cash`, optional `promised_captain_railroad` (pays off at the People's Line ending: the
  Captain says "You said you'd buy me a railroad. I thought you were joking." Cash: "I was. Then I wasn't.").

## Notes for builders
- The Glory Hole Mine is not yet in world data. Suggest a POI between Pickaxe and Thin Air (around x 9000,
  z 1750), head-frame on the north face; the lower adit and the company ore siding on the south face, with
  a private company ore line ("the Glory Hole Ore Line") descending the south side of the Hollerhorns.
- Every space in this mission is used again in `ch4_glory_hole`. Lighting, sightlines and cart physics
  tuned here must hold up under combat there.
- The lake scene is the Captain's straight beat for the chapter. No music.

---

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_brigham` | Sergeant Brigham Teague | Ironside sergeant, Glory Hole guard detail | Glory Hole head-frame | flat, procedural, writes everyone down; distrusts politeness | `ch4_hard_currency` |
| `chr_isaiah` | Isaiah Kroll | cage tender, level nine | Glory Hole, level 9 station | forty-one years on the bell; cough; reads people by how the cage sits | `ch4_hard_currency` |
| `chr_nils` | Nils Brekke | night foreman, level nine; dispossessed claim owner | Glory Hole | enormous, gentle, white-bearded; protective of "my boys" | `ch4_hard_currency` |
