# ch4_glory_hole: The Glory Hole

★ **SET PIECE: the cave battle.**

| Field | Value |
|---|---|
| Chapter | 4 ("The Deep Dark"), outlined mission 7 of 8; mission 13 of 14 in the revised order (chapter set piece) |
| Giver | the Captain |
| Start | Frostbite Ridge (briefing); Glory Hole Mine head-frame, night shift |
| Prerequisites | `ch4_hard_currency` |
| Unlocks | `ch4_down_the_mountain` (continuous: begins the moment this mission ends) |
| Gang on the job | **Underground:** the Captain, Cash, Lettie, Goldie, Hob, Pip (lamps), Virgil (counting). **Surface:** Hen and Corny (overwatch on the head-frame ridge), Nell (the *Persistence*, at the south ore siding). **Camp, breaking down to move:** Pratt, Dee, Deacon, Rufus, the twins, Wick. |
| Teaches / showcases | cave gunfight in darkness (lamps as light and as target), cart combat, echo combat and voice-throwing, barge combat under a collapsing roof, swimming and diving in flooded workings, a branching rescue |
| Length | 35 to 50 minutes, five stages with checkpoints; no cutscene longer than 60 seconds once the shooting starts |
| Reason to exist | The chapter's question ("who can he trust underground?") answered with a gun in his hand. The best action sequence in the game, and the choice that decides who is in irons in Chapter 5. |
| Best laugh | Mr. Quiet's carved wall: "MR. QUIET REGRETS THE INCONVENIENCE. RSVP." |

**Flags read:** `goldie_shortcut`, `promised_brekke`, `teague_noticed_cash`, `bligh_owes` (from
`ch3_sawmill`), `hen_in_the_know`, `pratt_professor_theory`; from the Chapter 4 additions (all optional):
`miners_trust` (`ch4_the_grievance`), `fieldfare_route` (`ch4_roped_in`), `miners_promised` /
`miners_paid` (`ch4_dividend_day`).
**Flags set:** `cave_saved` = `hob_pip` | `virgil_goldie`; `rsvp_*`; `gold_dumped` (optional);
`quiet_helped_ferry`.

## Stage map (arena reference: see `ch4_hard_currency`)
| Stage | Space | Checkpoint | Signature mechanic | Duration |
|---|---|---|---|---|
| 0 | Head-frame, cage | yes | stealth descent | 2 min |
| 1 | Vault gallery and level-9 station | yes, at "lights out" | the Nine Minutes; holding in the dark by lamplight | 7 to 10 min |
| 2 | Main haulage | yes, at cart launch | runaway ore-cart combat | 5 to 7 min |
| 3 | Crystal caves | yes, at the barrier | echo combat; voice-throwing; Quiet's wall | 6 to 9 min |
| 4 | Underground lake | yes, at the landing | barge on a chain ferry under fire, roof falling | 6 to 9 min |
| 5 | Flooded lower workings | yes, at the cave-in | rising water; the choice; the rescue | 5 to 8 min |

---

## Stage 0: Briefing and descent

**[Frostbite Ridge. Dusk. The whole gang at the map table. Snow coming down in big, slow flakes. Camp half
packed: the plan is that by morning, rich or not, they'll be gone from the Hollerhorns.]**

> **CAPTAIN:** Children. Step Seven.
> **GANG:** Step Seven.
> **CAPTAIN:** Cage down at ten. Goldie on the door. Nine minutes in the vault. Hob carries. Lettie watches the gallery. Pip holds the lamps.
> **PIP:** I *always* hold the lamps.
> **HOB:** Lamps don't hold themselves, friend.
> **PIP:** That's what you said about the HORSES.
> **CAPTAIN:** Virgil counts.
> **VIRGIL:** *(already standing, coat buttoned)* I count at the source. Sixty thousand dollars doesn't come up a mine shaft without somebody watching it every metre. *(He looks at Cash.)* Somebody careful.
> **CAPTAIN:** Then out across the lake, through the lower workings, to the adit. Nell's waiting with the *Persistence*. Hen and Corny on the ridge. Everybody else: be packed. *(beat)* By sunrise we're out of these mountains with enough to buy back every acre they took.
> **GANG:** *(meaning it)* Step Seven.

- **Private beat (optional; if the player talks to Hen before leaving):**
  - If `hen_in_the_know`: **HEN:** "Eleven grey horses at the Pickaxe livery since noon. Iron badges. Not Plunkett. *(beat)* I told the Captain. She said Ironside's in Splinter. She said it like a prayer."
  - Otherwise: **HEN:** "Livery's full. Grey horses. *(beat)* Don't take long down there."
- **Private beat (optional; Corny on the lookout):** **CORNY:** "Sir. An agency carriage came into Pickaxe this afternoon. A big one. With a very large gentleman in it who didn't say anything. *(beat)* I'd look for engraving."

**[The head-frame. Night. FREYA in the hoist house. She rings the cage bell as they step in, and leans to
the tube.]**

> **FREYA:** *(through the tube, low)* The Super had visitors this afternoon. Grey coats. *(beat)* Be quick. *(beat)* Don't tell me why.

- **The descent** (riding beat, no combat, 90 s). Kroll at the bottom. Brekke's night shift in the
  station. The two vault sentries at their powder-keg card game.
- **Stealth takedown** of the two sentries (or Lettie puts them to sleep with the rifle butt if the player
  holds back; the Captain ties them with their own suspenders). If `promised_brekke`, Brekke quietly moves
  his miners into the lamp room and shuts the door: "My boys are having their supper. A long supper."

---

## Stage 1: The Nine Minutes / Lights Out

### 1a. The vault (the job goes well)
- HUD: **9:00**, counting down. The job's own clock, not a fail timer; it is the Captain's.
- **Goldie on the door:** escort and cover while she packs the hinges (three charges, 45 s, the player
  hands her caps from Pip's satchel on her callouts).
  > **GOLDIE:** Cap. Cap. Fuse. *(beat)* Not that fuse, the *loving* fuse.
  > **GOLDIE:** Stand back. No. Further. No, further than that. Further than you think. *(Cash is now in the station.)* There.
  > **GOLDIE:** *(the door blows inward with a deep, satisfying WHUMP; dust)* That's not a big bang. You'll know a big bang.
- **Inside the vault:** a rock chamber lined with steel shelving. Bullion. Ingots stamped with the
  winged locomotive. Pip lifts his lamp and the gold lights up his face.
  > **PIP:** *(whispering)* Cash. *Cash.* It's *real*.
  > **CASH:** *(looking at the crest on every bar)* It's real.
  > **PIP:** You ever seen this much money?
- `[HABIT CHECK: refined ("Once. It was dull.") / rough ("Never.") | -2, witnesses chr_pip, chr_virgil]`
  > If refined: **PIP:** "Dull? *DULL?*" **VIRGIL:** *(not looking up from his tally, quiet)* "Once."
- **Loading:** Hob loads ingots onto an ore cart from the station (hold `[LOAD]` alongside him; each
  stack is satisfyingly heavy, the cart sinks on its springs). Lettie at the gallery mouth. Virgil counts
  every bar aloud.
  > **VIRGIL:** Fifty-eight thousand. Fifty-nine. Sixty thousand. *(the last bar)* Sixty thousand and four dollars. *(He stops. He counts again. He goes pale.)* We're four dollars *over*.
  > **CAPTAIN:** Virgil.
  > **VIRGIL:** I've never been *over*. *(very quietly)* Something's wrong.
- At **0:00** on the Captain's clock, Stage 1b begins whatever the player is doing.

### 1b. Lights out
**[CUTSCENE, 20 s. Every lamp in the station and down the gallery dies at once: somebody at the surface
has shut the level's oil feed and the lamp-room door. Black. Then, far up the shaft, a bell: three rings.
"I've changed my mind." Then a sound like a giant's harp-string snapping: the cage cable, cut at the top.
The empty cage falls past the station in the dark with a scream of iron and smashes into the sump below.
Silence. Pip's lamp is the only light in the world.]**

**[The station's speaking tube whistles. A voice comes down it: a shovel in gravel.]**

> **COLDWELL (V.O., tube):** Evening, Grim Particulars. Ezra Coldwell, Ironside Protective Services. *(beat)* I'm told Plunkett sends invitations. *(beat)* I sent men.

**[A second voice, crisp, reading.]**

> **BLIGH (V.O., tube):** Federal Marshal Temperance Bligh. Augusta Thorne, Cash Calloway, and assorted. Count thirty-one: robbery of a company vault. Count thirty-two: conspiracy to rob a company vault. Count thirty-three: doing it a kilometre underground, which is not a crime, but I'm noting it because it's *ridiculous*.
> **COLDWELL (V.O.):** Marshal.
> **BLIGH (V.O.):** Superintendent.
> **COLDWELL (V.O.):** You're on my tube.
> **BLIGH (V.O.):** It's a company tube, and the company asked for the law. *(into the tube)* The mine is sealed, Calloway. Ladderway, haulage, both. Come up and you'll hang fair. Stay down and Mr. Coldwell's men will come and get you, and I can't promise you fair from *them*.

> **CAPTAIN:** *(in the dark, very calm)* Lamps low. Pip, hood it. Lettie, gallery. Hob, the cart. *(beat)* Children. We're going out the other way.

### 1c. Holding the gallery in the dark (combat)
- **Darkness rules:** the level is black. Light sources: Pip's lamp (hooded/unhooded), each gang member's
  hat-lamp (on/off toggled by them on Captain's orders), muzzle flashes, sparks, and Ironside's own lamps.
  **A lit lamp is a target.** Enemies fire at lamps; the player can shoot theirs out. Muzzle flashes
  reveal shooters for 0.4 s. FOCUS works in the dark and shows the last flash positions as ghosts.
  > **FONTCOURT (V.O., first FOCUS in the dark):** "You do not need to see the blade, young master. You need to know where it must be."
- **Waves:** Ironside comes two ways: down the ladderway into the station (rope-and-lamp descents; shoot the
  rope or the lamp), and up the main haulage on a handcar. Three waves, about 14 men, Sergeant Teague leading
  the station push.
- **If `goldie_shortcut`:** after wave 1, Goldie blows the back-door crawlway into a real tunnel (her "I
  told you so" is not needed: "See? Back door. Everybody through the back door. Mind the gold, mind the
  edges, mind *me*."). The gang and the gold cart reach the haulage behind wave 3, skipping it, and launch
  in a better position (Stage 2 starts with a 10 s lead).
- **If `goldie_no_shortcut`:** all three waves, then a push through the station to the haulage; Goldie
  makes the back door anyway, under fire, and says it: "I TOLD you so. *(BOOM)* I'm saying it *while* I make one!"
- **If `teague_noticed_cash`:** **TEAGUE** *(spotting him in a muzzle flash)*: "It's the POLITE one! It's BODKIN! I wrote you DOWN!"
- **If `promised_brekke`:** mid-wave 2, the lamp-room door opens a crack and Brekke's voice: "Cart road's clear on track two! My boys are staying put!" (marks the launch track; all miners stay out of the fight; if any miner is hit by the player, honor -5 and Brekke's later help is withdrawn).

### Stage 1 callout barks
**Gang:**
- **CAPTAIN:** "Lamps LOW! If you can see it, they can see it!" / "Ladderway! They're coming down the ladderway!" / "Hob, keep that cart behind the timbers!" / "Hold. *Hold.* Let them light themselves." / "That's one lamp. Count the lamps, not the men."
- **LETTIE:** "Lamp on the ladder, third rung." *(shot)* "Not any more." / "Forty-four." / "That one counts double, he had a lantern *and* a moustache." / "I can't see you, Cash. Say something so I know where not to shoot." / *(when Cash scores in FOCUS)* "Don't. Don't say anything. I saw it."
- **GOLDIE:** "If somebody shoots near the powder keg I'm going to be VERY disappointed in them!" / "Cap! Pip! CAP!" / "That's a little bang. That was a polite little bang." / "I can't hear anything! This is wonderful! I mean awful! It's both!"
- **HOB:** "Easy. Easy. Everybody's all right. Nobody's all right. Easy." / "I've got the cart. The cart's got sixty thousand dollars. I've got the cart." / *(hit)* "Ow. *(beat)* That's all right, friend. You're scared."
- **PIP:** "Lamp's hooded! Lamp's UN-hooded! Sorry! Hooded!" / "Cash, there's one by the timbers, I can hear him breathing! He breathes like Rufus!" / "I'm not scared! I'm holding the lamp *very still*!"
- **VIRGIL:** *(behind the gold cart, counting bullets)* "That's eleven rounds you've fired, Cash. At a dollar a box." / "If they hit the cart, they're shooting our *money*!" / "I'm the treasurer! I'm not supposed to be *near* the money when it's being shot!"
- **CASH:** "Lamp, left. Taking it." / "Down." / "Stay behind me, Pip." / "Gentlemen. You're standing in my light." *(shoots the lamp)* "Thank you." / *(low health)* "That one stung." / *(reload)* "One moment."

**Ironside:**
- **SERGEANT GAULT** (the Chapter 4 Ironside heavy, limping, leading the ladderway push; see `plot-additions/ch4`): "Calloway! Benches! Tables! A *glacier*! And now a *mine*! I'm writing it ALL down!" / "Down the ladder! I'll be last! *(beat)* My leg! Not because I'm scared!" / *(hit)* "Add it to the list. ADD IT TO THE LIST." / "Nobody shoots the rich one but Coldwell! Shoot everybody else!"
- **TEAGUE:** "Clear the station! Lamps on the ladder!" / "Don't bunch on the rungs! DON'T BUNCH—" / "They're behind the gold! Shoot the gold!" **IRONSIDE GRUNT:** "Shoot the GOLD?" **TEAGUE:** "It's insured!"
- **PRIVATE DUDLEY PASK:** "I can't see! Can anybody see? Who's got a match?" / "Somebody touched me. Was that you, Sarge? Tell me that was you." / *(his lamp shot out)* "I was USING that!"
- **IRONSIDE (generic):** "Lamp! I see a lamp!" / "That's OUR lamp, you idiot!" / "Ladder's slick! Ladder's slick!" / "Man down on the rungs!" / "They've got a woman with dynamite!" / "Which woman?" / "The LOUD one!"

**Tube interjections (between waves):**
- **BLIGH (V.O.):** "Count thirty-four: firing on officers of a private company. That's not a federal count. I'm doing it as a courtesy." / "Gage, which count?" **GAGE (V.O.):** "Thirty-four, Marshal. Or thirty-six. I think Mr. Coldwell's men are doing some of their own counting."
- **COLDWELL (V.O.):** "Thorne. You've got a boy down there. Send the boy up and I'll let him live." **CAPTAIN:** *(to the dark)* "You come down and *ask* him." **PIP:** *(very small)* "I'm not going up." **CAPTAIN:** "No, baby, you're not."

---

## Stage 2: The main haulage (runaway carts)

**[The gang reaches the haulage. The gold cart and two empty ore carts on the downgrade. Down the long
tunnel behind them, Ironside lamps bobbing. On the parallel track, a handcar with four men. Further back,
something big and grey on a flatcar.]**

> **CAPTAIN:** Into the carts!
> **GOLDIE:** *(climbing into the lead cart, beaming)* Again! We get to do it *again*!
> **CAPTAIN:** *(into the second)* Step Seven, Step Seven, Step Seven...

- **Setup:** Cart 1 (lead): Cash (shooter), Goldie (thrower), Pip (lamp). Cart 2: the gold cart, Hob
  braking, Virgil on the gold, the Captain. Lettie in Cart 1's tail facing back (her own fire, AI).
- **Controls** (from `ch4_hard_currency`): `[LEAN]`, `[BRAKE]`, shoot junction levers to switch. Cash
  shoots 270° from the cart. **Goldie's throw:** the player paints a target; Goldie throws on the
  player's **[NOW!]** prompt; a good call means a perfect throw, a late call means "about there".
- **Pursuit:** Ironside handcars on the parallel track (shoot the pumpers or the track switch ahead of
  them); a cart full of men behind; and **the crank gun**: the company's hand-cranked rapid-fire gun
  mounted on a flatcar, pushed by a small mine engine, crewed by **Orla Thole** (Ironside's sapper, who
  also throws dynamite) and two cranks.
- **Hazards:** low timbers (duck prompt), a water curtain from a broken pipe, junction 3 (the loose one: if
  the player remembers Brekke's warning and switches away, a clean run; if not, the gold cart jumps the
  points and nearly tips: a 4 s rescue beat where Cash shoots the next lever to drop it back on), and an
  ore chute dumping rock across the line ahead of the pursuers (shoot the chute gate: it buries a handcar).
- **The weight problem.** Halfway down, the downgrade eases. The gold cart, carrying sixty thousand
  dollars of bullion, starts to slow. The crank-gun flatcar gains. Bullets chew the timbers above Hob's
  head.

> **HOB:** *(braking, then not braking)* She's too heavy! She's slowing!
> **VIRGIL:** She's not too heavy! She's *exactly* sixty thousand dollars heavy!

```choice
id: ch4_glory_hole.lighten_the_cart
prompt: "HOB: She's too heavy! (The crank gun is gaining. Virgil is lying across the gold.)"
witnesses: [chr_hob, chr_virgil, chr_captain]
timer_s: 6
default: b
options:
  - key: a
    label: "\"Dump half the gold!\""
    tag: rough
    line: "CASH: Dump it! Half of it! Throw it at them!"
    reply:
      - "HOB: (already heaving ingots over the side by the armful) Sorry, friends! Sorry!"
      - "(A stream of gold bars bounces down the track behind them. The crank-gun flatcar hits them, bucks, and the crank gunners are thrown flat. The Ironside men behind it stop to pick up gold. Two of them start fighting each other over a bar.)"
      - "VIRGIL: (screaming, reaching back toward the tunnel) THIRTY THOUSAND DOLLARS! THIRTY THOUSAND DOLLARS, CASH!"
      - "CASH: Count it later."
      - "VIRGIL: (white with fury, very quietly) I will."
    effects: {loyalty: {chr_virgil: -3}, flags_set: [gold_dumped]}
  - key: b
    label: "\"Keep it. I'll stop the gun.\""
    line: "CASH: Keep it! Goldie, the gun. On my word."
    reply:
      - "GOLDIE: (lighting two sticks, eyes squeezed shut) Say it LOUD. With your FACE."
      - "(Stage continues with the crank-gun duel: Goldie throws on the player's [NOW!] call; a perfect call blows the flatcar's front axle and it ploughs into the ballast; two late calls mean Cash must shoot the gun's crank handle off in FOCUS.)"
      - "VIRGIL: (clutching a bar to his chest) Thank you. Thank you. I'll remember that."
    effects: {loyalty: {chr_virgil: 2}}
  - key: c
    label: "\"Captain's call!\""
    line: "CASH: Captain! Your call!"
    reply:
      - "CAPTAIN: (looking at the gold, then at Pip in the lead cart, then at the gun) ...The farm or the boy. (beat) Dump it! DUMP IT, HOB!"
      - "HOB: (heaving) Sorry, friends!"
      - "(As in a. The gold bounces back down the tunnel. The Captain watches it go, Thorne's Crossing going with it, bar by bar, and doesn't say anything at all.)"
    effects: {loyalty: {chr_captain: 2, chr_virgil: -2}, flags_set: [gold_dumped]}
```

### Stage 2 callout barks
- **CASH:** "Lever, right. Switching." / "Lean. LEAN." / "Low timber! Heads!" / "Goldie, on my word. *Now.*" / *(cart on two wheels)* "Everybody, think heavy thoughts." / *(handcar buried by the chute)* "Mind the gap."
- **GOLDIE:** "THROWING! Two fuses! Did it hit? NOD IF IT HIT!" / *(perfect call)* "That was a perfect throw. I'm opening my eyes. *(opens them, sees the speed, shuts them)* Never mind." / *(late call)* "I threw it at the ceiling! IS THE CEILING ANGRY?" / *(spotting Thole's dynamite)* "She's got sticks! She's using the CHEAP sticks! *(offended)* Who TAUGHT her?"
- **LETTIE:** *(facing backward, firing)* "Handcar, two pumpers. One pumper." / "Forty-six. Forty-seven." / "I'm shooting backward in a bucket in the dark, Cash, I'm counting these *double*."
- **PIP:** "Lamp's up! Lamp's DOWN! I dropped the— no I've got it!" / "This is the best and worst thing that's ever happened!" / "Cash, is that the loose one? Brekke said the third one's loose!"
- **HOB:** "Braking! Not braking! I don't know which!" / "Steady, cart. Easy. Good cart."
- **CAPTAIN:** "Junction coming! Left track!" / *(gold cart near-tip)* "HOB!" / "Step Seven, Step Seven, STEP SEVEN—"
- **VIRGIL:** "Every bullet that hits this cart costs a dollar in dents!" / "Don't lean on the GOLD, Hob, it's SOFT!"
- **ORLA THOLE (Ironside sapper):** "Crank it! Crank it! Lead cart, the one with the woman!" / "She's throwing at me? She's throwing at ME?" / "Fuse is short! Everybody duck! Not you, Pask, you're pumping!" / *(flatcar wrecked)* "That was a company engine! That comes out of my *pay*!"
- **PASK (on a handcar):** "Pump! Pump! They're getting away!" / "My arms are rope!" / *(buried by the chute)* "...I'm all right! I'm *under* it, but I'm all right!"
- **IRONSIDE (generic):** "Lead cart's turning!" / "Shoot the lever before they do!" / "Duck! Low ceiling!" / "They've got dynamite!" *(boom)* "They HAD dynamite!"

**[The haulage ends at the old workings barrier. The carts crash through it and stop dead in a heap of
broken boards. Ahead, in lamplight, the walls start to glitter.]**

---

## Stage 3: The crystal caves (echo combat)

**[The crystal caves. The lamps hit the walls and the walls throw light back in a hundred directions.
Every sound returns three times. The gang drags the gold cart (or what's left) along the miners' plank
road through the cavern. Behind them, boots. Ahead, more boots: Ironside came round by the old ladder from
the surface. The gang is between two parties in a room made of mirrors and voices.]**

> **COLDWELL:** *(somewhere in the cavern; his voice from four places)* Calloway.
> **ECHO:** *(...Calloway... Calloway...)*
> **COLDWELL:** I know what you are.
> **ECHO:** *(...what you are... you are...)*

- **Echo combat rules** (introduced in `ch4_hard_currency`):
  - Every gunshot and shout repeats three times from reflection points; the minimap shows ghost pings;
    the **first** ping is real.
  - Ironside AI turns toward the **loudest** ping, not the first: they are fooled by echoes for about
    2 s. Gang AI (Lettie, Hen-trained) is not.
  - **Voice-throwing:** aim at a crystal face and **[CALL]**. Cash's shout emerges from the reflection
    point. Ironside men turn toward it, shout "WHO SAID THAT?", and often shoot at each other. This is the
    stage's toy: splitting squads, drawing them into crossfire, pulling them off Hob and the cart.
  - **Cobb** (Ironside sharpshooter) is the exception: he fires only at first pings. He is a hunt within
    the stage: find him by his calm.
- **Cash's [CALL] lines** (cycle; each with three echoes):
  - "Gentlemen, you're surrounded!" *(...surrounded... surrounded...)*
  - "Over here! No, over there! I'm everywhere, like taxes!"
  - "Do put your weapons down, it's for your own good!"
  - "Has anybody seen my hat? It's large and I'm fond of it!"
  - "Sergeant Teague, your mother's on the tube!"
  - *(refined variant, only fires once, Habit Check)* `[HABIT CHECK: refined ("Quis custodiet ipsos custodes?") / rough ("HEY!") | -2, witnesses: gang in earshot (Pratt is not here; the Latin goes over their heads unless chr_virgil is within 10 m)]`
    > If refined and Virgil hears: **VIRGIL:** *(from behind the cart, cold)* "What was that?" **CASH:** "Echo." **VIRGIL:** "Echoes don't speak *Latin*, Cash."

### 3a. The rich-boy echo (scripted Cover beat)
**[Mid-stage. COLDWELL, somewhere up in the crystal gallery, loses patience. His voice carries everywhere.]**

> **COLDWELL:** You can hide in the rocks all night, rich boy—

- **Quick-time beat:** the moment "rich" begins, prompt **[CALL]**. If the player calls within 1 s, Cash's
  own shout collides with Coldwell's in the echoes, and the gang hears only:
  > **ECHO:** *(...ditch boy... ditch boy... DITCH boy...)*
  > **LETTIE:** *(firing)* "Who's he calling a ditch boy?" **PIP:** *(outraged)* "CASH ISN'T FROM A DITCH! *(beat)* Are you, Cash?" **CASH:** "Little bit."
  > No Cover change.
- If the player misses the prompt:
  > **ECHO:** *(...rich boy... rich boy... RICH boy...)*
  > **LETTIE:** *(pausing; a strange look)* "Rich boy?"
  > **VIRGIL:** *(very quietly, writing in the margin of his tally book in the dark)* "...Rich boy."
  > **CASH:** *(firing)* "He means the gold. We've got the gold. We're all rich boys."
  > **GOLDIE:** *(delighted)* "I'M a rich boy!"
  > Cover **-5**; `virgil_suspects` +1.

### 3b. Mr. Quiet's wall
**[The plank road turns a corner into a smooth, broad face of pale crystal, five metres high, polished
flat. Carved into it, deep and perfect, in the most beautiful engraved capitals any of them has ever seen,
each letter gilded, framed in a border of carved laurel leaves and tiny locomotives:]**

> **MR. QUIET REGRETS THE INCONVENIENCE.**
> **R.S.V.P.**

**[No name. No crest. Discretion is a courtesy owed to all parties. Below it, on a small crystal ledge, a
single engraved card in a dove-grey envelope, addressed in copperplate: "THE GENTLEMAN."]**

> **LETTIE:** *(lowering her rifle, staring)* ...Who's Mr. Quiet?
> **CAPTAIN:** *(staring)* How long did that *take*?
> **GOLDIE:** It's GILDED. Somebody GILDED a CAVE.
> **PIP:** *(sounding it out)* R. S. V. P. *(turning to Cash)* Cash, what's R.S.V.P. mean?

**[A bullet sings off the crystal beside the carving. The gilding chips. Somewhere, very far away, someone
large is sad about it.]**

```choice
id: ch4_glory_hole.rsvp
prompt: "PIP: Cash, what's R.S.V.P. mean? (Bullets are hitting the wall.)"
witnesses: [chr_pip, chr_lettie, chr_captain, chr_goldie, chr_virgil]
timer_s: 5
default: d
options:
  - key: a
    label: "Translate it."
    tag: refined
    line: "CASH: (automatically, in an immaculate accent) Répondez s'il vous plaît."
    reply:
      - "PIP: (delighted) What's THAT mean?"
      - "CASH: (firing over the cart; hearing himself too late) ...It means 'please reply'. In French. (beat) Fella in a ditch told me."
      - "LETTIE: (reloading, not looking at him) You keep meeting very educated fellas in ditches."
      - "CASH: It's a big Territory. Lot of ditches."
    effects: {cover: -5, flags_set: [rsvp_translated]}
  - key: b
    label: "\"Run, Very Speedily, Pip.\""
    tag: rough
    line: "CASH: Run. Very. Speedily. Pip. RUN, VERY SPEEDILY, PIP!"
    reply:
      - "PIP: (already running, lamp swinging, thrilled) THAT'S what it means? It's a NOTE for ME?"
      - "CAPTAIN: (running) Everybody R.S.V.P.!"
      - "GOLDIE: (running, laughing) R.S.V.P.! R.S.V.P.!"
      - "(The whole gang runs on past the wall, shouting it. The echoes shout it back. Ironside men somewhere in the dark, baffled: 'WHO'S PIP?')"
    effects: {cover: 3, flags_set: [rsvp_run]}
  - key: c
    label: "\"Ironside's. Their motto.\""
    tag: blame
    line: "CASH: Ironside. It's their motto. Ruthless, Savage, Very Persistent."
    reply:
      - "LETTIE: (looking at the laurel leaves, the tiny locomotives, the gilding) Ironside did *this*?"
      - "CASH: They've got a sensitive side."
      - "COLDWELL: (from the dark, hearing it in the echo, genuinely offended) WE DID NOT DO THAT."
      - "ECHO: (...did not do that... did not...)"
      - "GOLDIE: (impressed) He sounds embarrassed. I'd be embarrassed. It's very pretty."
    effects: {cover: 5, honor: -1, flags_set: [rsvp_blamed_ironside]}
  - key: d
    label: "[Pocket the card. Keep shooting.]"
    line: "(CASH palms the dove-grey envelope into his coat without a word and returns fire.)"
    reply:
      - "PIP: (persisting) Cash. CASH. What's it MEAN?"
      - "CASH: It means get down, Pip."
      - "PIP: (getting down) ...That's not what it means."
      - "VIRGIL: (watching Cash's hand come out of his coat empty) What was in the envelope?"
      - "CASH: Nothing."
      - "VIRGIL: (quietly) It was addressed to a gentleman, Cash. Why would you take a letter addressed to a gentleman?"
    effects: {cover: -2, flags_set: [rsvp_pocketed]}
```

- The card (collectible, readable later in any branch where Cash takes it; in branches a/b/c he scoops it
  up while running): *"Sir: the lower adit is clear. The left-hand staging on the lake is sound; the right
  is not. The barge chain has a weak link at the eleventh fathom. Do not drown. You are expected. — L. Q."*
  Builders: this is real, accurate tactical information. The left staging is safer in Stage 4.
  If `fieldfare_route`, the card has a second line in a different, rounder hand: *"P.S. Agent Fieldfare
  sends her regards and reminds you of the Number Nine adit. It is not sealed. It has never been sealed.
  The company is very bad at seals."*

### Stage 3 callout barks
**Ironside (echo-confused):**
- **PASK:** "WHO SAID THAT?" / "Behind us! No, above! No, behind!" / "It's coming from everywhere! Is the CAVE shooting at us?" / "Sarge, there's four of you. Which one's you?"
- **TEAGUE:** "Hold your fire, you're shooting at echoes!" **ECHO:** *(...shooting at echoes...)* **TEAGUE:** "WHO SAID THAT?" *(beat)* "...I said that."
- **GARRICK COBB (sharpshooter, very calm):** "I only shoot the first sound. Everyone else is an amateur." / "Hm." *(the glint of a scope)* / *(reloading)* "One moment." / *(when Cash finds him)* "...Ah."
- **IRONSIDE (generic):** "How many are there?" / "Sounds like forty!" / "It's six and a boy!" / "Then why does it sound like forty?" / "There's a DOG!" *(there isn't; it's Pip, barking, because Hob told him to)*

**Gang:**
- **CAPTAIN:** "First sound's the real one! Don't chase the echo!" / "Cash, throw your voice left, pull them off Hob!" / "Keep the cart MOVING!"
- **LETTIE:** "Calm one on the high shelf. He's not falling for it. Mine." / *(Cobb down)* "Forty-nine. He was good. I'm better. He was good." / "The echo's telling me five places to shoot. I'm shooting all five."
- **GOLDIE:** "I can't throw in here! The echo's telling me where to throw and it's LYING!" / "Big crystal over their heads! Somebody make it fall that isn't me!"
- **HOB:** "Cart's stuck on a plank! Give me a minute! Give me a big minute!" / "Pip, bark again. Good. Like a big dog. Bigger."
- **PIP:** "WOOF. *(echo: woof woof woof)* They think we've got NINE DOGS!"
- **VIRGIL:** "That's the fortieth shot, Cash! I'm counting! I'm *always* counting!"

### FOCUS in the crystal caves
- In FOCUS, the crystals refract the slowed muzzle flashes into frozen stars. **FONTCOURT (V.O.):** "A
  hall of mirrors, young master. Every one of them is lying to you except the first." / "Listen with the
  elbow."

**[At the far end of the caves, the plank road drops to a landing. Cold air. Water sounds. The
lake.]**

---

## Stage 4: The underground lake (the climax)

**[The landing. The black lake, two hundred metres across. The ore barge at the chain ferry: a flat iron
pontoon with rails for an ore cart, a winch, and a chain that runs out across the water into the dark.
Timber staging climbs the cavern walls on both sides: ledges, ladders, platforms from the old workings,
all of them, now, full of Ironside lamps. High above, in the dark, someone is laying dynamite in the roof.]**

> **CAPTAIN:** *(looking at the lamps on the staging, counting)* ...Twenty. Thirty.
> **LETTIE:** Thirty-one.
> **CAPTAIN:** We go *across* them.
> **GOLDIE:** On the BOAT?
> **CAPTAIN:** It's a barge.
> **GOLDIE:** On the BARGE?
> **CAPTAIN:** *(grim, magnificent)* Children. Step Seven goes over the water. Get the gold aboard.

**[On the far landing, a figure walks into a pool of lamplight: tall, grey coat, iron badge, a rifle held
like a farm tool. EZRA COLDWELL. He doesn't shout this time. His voice carries flat across the water.]**

> **COLDWELL:** Come on, then. I'll be here.

### 4a. The crossing
- **Barge combat on a chain ferry.** The barge moves when someone works the winch (the Captain, then Hob,
  then the player if the winchman is pinned). Crossing time about 3 minutes at full winch. Ironside fire
  from **both** stagings, the high galleries and the far landing. Cover on the barge: the gold cart,
  the winch housing, a stack of ore buckets, and a sheet-iron shield on the bow.
- **The left staging is sound, the right is not** (Quiet's card): shooting the right-hand staging's main
  timbers collapses whole platforms of Ironside into the lake (they swim, angrily). The left staging is
  where Cobb was (if still alive) and the best Ironside riflemen are.
- **Orla Thole's dynamite in the roof.** Thole and two sappers on a high gallery are blowing the cavern
  roof in sections to sink the barge. Telegraphed: a fizz, a falling spark, a crack, then a slab or a
  shower of stalactites. The player must (a) shoot her sappers, (b) shoot lit charges out of their hands
  (FOCUS) or (c) have Goldie answer her. Each falling slab makes a wave that rocks the barge (aim sway,
  cart slides).
- **The Goldie and Thole duel.** On the player's [NOW!] calls, Goldie throws at Thole's gallery; Thole
  throws back at the barge. Three exchanges. Their barks escalate into a professional argument across
  the water.
  > **THOLE:** *(throwing)* Here's one for your *feelings*!
  > **GOLDIE:** *(throwing back, eyes shut)* That's not a big bang! *(BOOM)* THAT's a big bang!
  > **THOLE:** Who taught you to crimp like that? You crimp like a *chemist*!
  > **GOLDIE:** *(enormously flattered)* I WAS a chemist's assistant!
  > **THOLE:** *(throwing)* I CAN TELL!
  > **GOLDIE:** *(final throw; Thole's gallery comes down in a cascade of timber and she leaps into the lake)* ...I hope she's all right. I *liked* her.
- **The chain breaks** at the eleventh fathom (two-thirds across), whether or not the player read the
  card (reading it gives a 5 s warning: the Captain sees the link straining). The barge drifts free,
  turning slowly, into open water under fire. The winch spins uselessly.

> **HOB:** Chain's gone!
> **CAPTAIN:** We're drifting! We're DRIFTING!
> **VIRGIL:** *(lying on the gold)* Of course we are.

**[On the far landing, behind Coldwell's line, in the shadow at the foot of the left staging: an enormous
dove-grey figure. He bends, takes the trailing end of the broken chain in two huge hands, and, without
hurrying, begins to haul it in, hand over hand. The barge, turning, comes slowly back onto its line.]**

> **LETTIE:** *(staring)* There's a man pulling us in.
> **CAPTAIN:** *(firing)* Who?
> **LETTIE:** Big. Grey. Not shooting. *(beat)* He looks *sorry*.

**[A small white card spins out of the dark and lands on the barge deck at Cash's feet: "MR. QUIET IS NOT
HELPING." Flag `quiet_helped_ferry`. Coldwell's men, busy with the barge, don't see him. Coldwell does.]**

> **COLDWELL:** *(turning, rifle up, toward the shadow)* PLUNKETT.
> **ECHO:** *(...Plunkett... Plunkett...)*

**[The shadow is gone. The chain stops moving. The barge has momentum enough.]**

### 4b. The roof comes down
**[The barge, hauled back on line, runs at the far landing. Coldwell's men on the landing. Then a sound
none of them have heard before: the whole roof of the cavern groaning. Thole's charges, Goldie's charges,
three stages of fighting: the lake cave has had enough.]**

- **Climax beat (60 s, the hardest fighting in the game so far):** the barge's last 40 m under the
  collapsing roof. Stalactites the size of trees plunge into the lake around the barge. Each impact is a
  wave. Ironside on the landing fire point-blank. The player fights from the bow while the Captain and Hob
  pole. FOCUS is at its most useful here: the falling rock slows into a cathedral of hanging stone.
  - **FONTCOURT (V.O.):** "Breathe out, young master. Even the sky is only falling at its own speed."
- **Coldwell on the landing.** He stands his ground at the top of the landing steps, firing deliberately,
  never ducking. He can be hit and staggered (he wears an iron-plated vest under the coat) but not killed:
  at 30% health a slab falls between him and the barge, and he is seen behind it, through the dust,
  reloading, unhurried. Builders: Coldwell survives to Chapter 7 (characters.md).
  > **COLDWELL:** *(through the dust, to Cash alone, flat)* You and me both know how this ends, rich boy. *(No echo carries it: the roof is louder than he is. Nobody but Cash hears.)* One of us stops being a problem.
- **The landing.** The barge rams the far landing as the last of the roof behind it comes down into the
  lake in one enormous slab. The wave lifts the barge bodily onto the landing steps. Everyone is thrown.
  The gold cart rolls off the barge and onto the rails of the lower workings, by itself, as if it has
  somewhere to be.

> **GOLDIE:** *(lying on her back, soaked, staring up at where the roof used to be)* ...THAT'S a big bang.

### Stage 4 callout barks
- **CAPTAIN:** "Winch! Somebody take the winch!" / "Left staging! Shoot the right one down!" / "Get the gold behind the shield!" / *(barge rocking)* "Hold ON, children!" / "Step Seven, you son of a— STEP SEVEN!"
- **LETTIE:** "High gallery, sapper, lit stick." *(shot)* "Not lit." / "Fifty-one. Fifty-two." / "Cash, the stick in her hand! The stick! Take the stick!" / "I'm out. I'm OUT. Cash, cover me, I'm OUT."
- **GOLDIE:** "Look at her crimp! She crimps like a SAILOR!" / "Big rock! Big rock! Bigger than big rock!" / "I'm SOAKED! My fuses are SOAKED! I'm using my HAIR fuses!" *(beat)* "Don't ask about my hair fuses."
- **HOB:** "Easy, barge. Easy." / *(poling)* "I've got her. I've got her. I haven't got her." / *(a wave)* "Pip, hold my belt. Hold it. Don't let go of my belt."
- **PIP:** "I'm holding your belt!" / "The lamp went in the lake! I'm sorry! Is it a lot of money?" / "Cash, a rock's falling on you! A BIG one! *(beat)* It missed! You're so lucky! You're as lucky as RUFUS!"
- **VIRGIL:** "Mind the GOLD! Mind the— oh, it's rolling. It's rolling by itself. Somebody stop it rolling!" / *(to Cash, under fire, cold)* "Who's the big grey man, Cash? Why is he pulling *us*?"
- **CASH:** "Down!" / "Taking the stick." / "Hob, pole left!" / "Captain, get *down*." / *(to the falling roof)* "Not now." / *(when Coldwell staggers)* "Iron vest. Course it is."
- **COLDWELL:** "Hold the landing. Nobody gets off that barge." / "Shoot the Thorne woman. Leave Calloway for me." / "Plunkett. PLUNKETT. I'll have your licence for this." / *(staggered)* "...Again."
- **THOLE:** "Roof's going! Whose idea was the roof?" / "MINE. The roof was MINE. I'm very *proud* of the roof."
- **IRONSIDE (generic):** "They're coming across!" / "Chain's broke! They're drifting!" / "Chain's moving! Who's pulling the chain?" / "Roof! ROOF!" / "Get off the right staging! It's going!" / *(swimming)* "I can't swim! *(beat)* Oh, I can. I'm doing it. I can."
- **BLIGH (from the near landing, behind them, through her speaking trumpet, arriving with the posse via the crystal caves):** "Count thirty-nine: piracy. Is it piracy on a lake? Gage, is it piracy on a lake?" / **GAGE:** "It's a barge, Marshal. Bargery?" / **BLIGH:** "Count thirty-nine: bargery. Not a crime. *Should* be."

---

## Stage 5: The flooded lower workings (the choice)

**[The lower workings. Old stopes and timbered drifts, water ankle-deep and rising: the roof-fall has
cracked the lake bed and the lake is pouring into the workings. The old pump engine on the landing coughs
and dies. The gang runs along the rails after the gold cart, splashing, lamps swinging. Behind them, on the
landing, Ironside regrouping and Bligh's posse coming across on the right staging that's left.]**

- **If `miners_trust`:** chalk arrows and the words THIS WAY OUT, FRIEND are marked on the timbers at
  every fork in the lower workings (Isaac Thrale's miners marked the route the day before). They show the
  fastest line through the flooding drifts to the junction, and later the swim route in 5a.
- **Running fight** (90 s): rising water (knee, then waist; swimming in the deep sections; holding breath
  under low timbers), Ironside stragglers in side drifts, Teague's squad pushing behind. The gold cart has
  stopped against a buffer at a junction where the workings fork: the **adit** drift (up, toward the
  south face) and the **old stope** (down, flooding). The adit drift's mouth is 30 m ahead.

**[Then: ORLA THOLE, soaked, furious, on a ledge above the junction, with one last stick.]**

> **THOLE:** *(lighting it)* Company property. *(she throws it at the timbered roof of the junction)*

**[CUTSCENE, 15 s. The junction roof comes down. Dust and water. When it clears, the gang is split three
ways by fallen timber and rock:]**
- **Adit side (with Cash):** the Captain, Lettie. The way out is open behind them.
- **The old stope (left, through a gap in the fall, going down):** HOB, his leg pinned under a fallen
  cap-timber, chest-deep in rising water, holding PIP up above it with both arms. Pip's lamp is still lit.
  The water is coming in fast.
- **The gold cart (right, through a different gap):** VIRGIL and GOLDIE behind the gold cart, pinned there
  by TEAGUE's squad, which has come round the far side. Goldie is out of dynamite. Virgil will not let go of
  the cart.

> **PIP:** *(from the stope, high, trying not to sound scared)* CASH! Hob's stuck! The water's coming *up*!
> **HOB:** *(calm, enormous, lifting Pip higher)* It's all right, friend. I've got him. I've got him. Take your time. *(beat; quieter)* Not too much time.
> **GOLDIE:** *(from behind the cart, under fire)* Cash! Cash, I've got nothing! I've got NOTHING! I've got a *hairpin*!
> **VIRGIL:** *(clutching the cart)* Don't you leave the gold, Cash! Don't you leave *us*!
> **CAPTAIN:** *(at Cash's shoulder, looking both ways, white)* Cash. *(She can't choose. She looks at him.)* I can hold the adit. Lettie can hold the adit. *(beat)* You can reach one of them.
> **LETTIE:** *(firing at Teague's men through the gap)* Whichever you pick, pick it NOW.

**[Behind them, at the far end of the drift, a lamp held high and a voice reading.]**

> **BLIGH:** *(arriving, posse at her back, rifle up)* Federal Marshal. Everyone stays where they are. Count forty.

```choice
id: ch4_glory_hole.cave_in
prompt: "(The cave-in. Hob and Pip are drowning in the stope. Virgil and Goldie are pinned at the gold cart. You can reach one.)"
witnesses: [chr_captain, chr_lettie, chr_hob, chr_pip, chr_virgil, chr_goldie]
timer_s: 10
default: a
options:
  - key: a
    label: "Hob and Pip."
    tag: kind
    line: "CASH: (already moving, shedding his gun belt into Lettie's hands) Hold the adit."
    reply:
      - "LETTIE: (catching the belt) Go."
      - "(CASH dives through the gap into the stope.)"
    effects: {honor: 5, flags_set: [cave_saved_hob_pip]}
    goto: rescue_hob_pip
  - key: b
    label: "Virgil and Goldie."
    line: "CASH: (drawing both guns, walking toward the gap) Captain, I need your rifle."
    reply:
      - "CAPTAIN: (throwing it to him) Bring them back."
      - "(CASH goes through the gap toward Teague's squad.)"
    effects: {honor: 5, flags_set: [cave_saved_virgil_goldie]}
    goto: rescue_virgil_goldie
```

- **Writers' note:** both choices are right. The default on timeout is Hob and Pip, because the water is
  the more frightening clock and a player frozen by the choice should be pulled toward the child. The
  `cave_saved` value is `hob_pip` or `virgil_goldie` for downstream scripts.

### 5a. Rescue: Hob and Pip (label `rescue_hob_pip`)
- **Swimming/diving rescue** (60 s): the stope is filling. Cash swims to them; Pip is lifted onto a ledge
  above the water by Hob ("Up you go, friend."). Then Hob goes under, still pinned.
- **The dive:** hold breath, find the timber in murky lamp-light (Pip's lamp from above, swinging),
  grab a length of rail from the flooded track, lever the cap-timber (mash `[LEVER]` with breath
  draining). The timber shifts. Hob comes up like a whale.
  > **HOB:** *(coughing, laughing, enormous)* Hello, friend.
  > **PIP:** *(throwing himself onto both of them)* I KNEW it! Hob said take your time. I said he'll *hurry*.
  > **CASH:** *(holding on to both of them)* I hurried.
- **Back to the adit** through the stope's upper drift (swim, climb). If `fieldfare_route`, the stope's
  upper drift connects to the old Number Nine adit cross-cut, and the swim back is 20 s shorter.
  (Never changes `cave_saved`.) As they come out on the adit side,
  through the gap in the fall, Cash sees the other side:

**[THE OTHER PAIR, CAPTURED. Across the rubble, at the gold cart: TEAGUE's squad has Virgil and Goldie on
their knees in the water. COLDWELL wades up, rifle on his shoulder. Then BLIGH, with her posse, steps
between them and Coldwell.]**

> **BLIGH:** These are federal prisoners, Superintendent. Anybody puts a hand on them, that's a count.
> **COLDWELL:** *(a long look)* Marshal.
> **BLIGH:** *(to Gage)* Irons.
> **GOLDIE:** *(as Gage puts the irons on her, cheerfully, through tears)* That was the biggest bang I've ever been in. Tell the Captain. Tell her it was BIG.
> **COLDWELL:** *(looking down at Virgil, who still has one arm round the gold cart)* You're the bookkeeper.
> **VIRGIL:** *(white, precise)* Treasurer.
> **COLDWELL:** *(a thin interest)* Somebody'll want to meet you.

**[VIRGIL looks across the rubble, through the gap, and meets Cash's eyes. He doesn't shout. He doesn't
say anything at all. He just looks, the way he looks at a column of figures that doesn't add up.]**

- If `bligh_owes`: **BLIGH** *(looking across the water at Cash, the only one who sees him)*: "We're square, Calloway. For the log." *(beat)* "Next time I read you the whole list."

### 5b. Rescue: Virgil and Goldie (label `rescue_virgil_goldie`)
- **Close-quarters fight** (60 to 90 s) through the gap against Teague's squad (6 men, Teague), waist-deep in
  rising water, around the gold cart. The Captain's rifle (lever action) plus Cash's revolvers. Shots
  kick up water; the water slows everyone (movement and reload both slowed; the gunplay team should
  make it feel like wading through a dream).
- **Goldie's hairpin:** mid-fight, Goldie, out of dynamite, picks the lock of an Ironside sapper's powder
  satchel with a hairpin. Prompt: **[NOW!]** on her throw. "I'VE GOT A STICK! I'VE GOT A *STICK*!" One last
  small bang scatters Teague's squad.
- **Teague** (if `teague_noticed_cash`): "BODKIN! I knew you weren't a Bodkin!" Downed and disarmed, not
  killed (scripted: he goes under, comes up spluttering, and swims away).
- **The gold:** the cart won't move through the fall. Virgil won't leave it.
  > **CASH:** Leave it.
  > **VIRGIL:** It's sixty— it's *thirty*— it's ALL of it, Cash—
  > **CASH:** *(taking him by the collar, not unkindly)* Virgil. It's metal.
  > **VIRGIL:** *(letting go; a strange, sick look)* ...Spoken like a man who's never been without it.
- Back through the gap to the adit, Goldie under one arm, Virgil stumbling behind. As they come through,
  Cash sees the other side:

**[THE OTHER PAIR, CAPTURED. Across the rubble, through the gap into the stope: the water has stopped
rising, just below the ledge. HOB, freed by Bligh's posse with a rope and six deputies, sits on the ledge,
soaked, holding PIP. Deputy RHODA SHARPE wraps a blanket round Pip. BLIGH looks down at them.]**

> **BLIGH:** *(to Hob, not unkindly)* You held that boy up for six minutes.
> **HOB:** *(gently)* He doesn't weigh anything, friend. He's mostly elbows.
> **BLIGH:** *(to Gage)* Irons. Gently. *(beat)* Gently, Gage, he's a *child*.
> **PIP:** *(as they lead him away; looking back through the gap, finding Cash's face)* CASH! It's all right! I'm not scared! *(beat; smaller)* Come and get us. You always come.
> **HOB:** *(to Pip, as they go)* He'll come, friend. *(He looks back once, at Cash, and nods: it's all right. It is the kindest thing anyone does in the chapter, and it is unbearable.)*

- If `bligh_owes`: **BLIGH** *(looking across at Cash, the only one who sees him)*: "We're square, Calloway. For the log." *(beat)* "The big one and the boy. They'll be fed. I give you my word." *(beat)* "Next time I read you the whole list."

### 5c. The adit (both branches converge)
**[The lower adit: a long, low drainage tunnel with rails, sloping up. At the end of it, a square of
grey-blue: snow light. The survivors stumble out of the mountain onto a snowy shelf above the company ore
siding on the south face. Dawn. Below them, steam: the little saddle-tank engine PERSISTENCE, a string
of ore cars behind it, and NELL on the footplate waving both arms.]**

**[The CAPTAIN stops at the adit mouth and turns, and counts them. She counts with her finger, the way she
counts the Steps.]**

> **CAPTAIN:** *(quietly)* One. Two. Three. Four. *(Her finger stops. It stays in the air a long time. She lowers it.)*

**[Nobody speaks. The wind. LETTIE puts a hand on the Captain's back. The Captain lets it stay there for
one breath, then steps away.]**

> **CAPTAIN:** *(to the snow, to herself)* That's not Step Seven. *(beat)* That's not any Step.

- Gold recovered: only what was in pockets and satchels (see Rewards). The cart is gone in either branch.
- If `gold_dumped`: **LETTIE** *(looking back at the mountain)*: "Half of it's lying in a tunnel." **CAPTAIN:** "Ironside can have it. They'll fight over it. *(beat)* I hope they all get rich."

- If `miners_promised` (the Captain promised the miners their eighth "out of the vault" in
  `ch4_dividend_day`): **CAPTAIN:** *(quietly)* "We promised Thrale's people their eighth out of that
  vault." **LETTIE:** "Vault's under a lake." **CAPTAIN:** "Then we owe it from somewhere else. *(beat)* Write
  it down." *(If Virgil is present:)* **VIRGIL:** *(writing, hollow)* "We're fifty-seven thousand six hundred
  dollars short, and we owe the miners." If `miners_paid`: no line; Lettie, looking back at the mountain:
  "At least the miners got theirs."

**[From down the mountain, a steam whistle that isn't the Persistence's: two handcars, and riders,
coming up the ore line through the snow. Grey coats.]**

> **NELL:** *(from the footplate, shouting up)* EVERYBODY ON! *(beat)* She's built up a lot of steam, and she's got a lot of *feelings* about it!

**Mission ends. `ch4_down_the_mountain` begins immediately (no load screen if streaming allows).**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash downed | Standard; restart at the last stage checkpoint. |
| Pip downed (Stages 1 to 4; Pip can be downed, revive window 20 s) | Fail if not revived: "Pip held the lamp too high." Restart at checkpoint. |
| Gold cart destroyed by the crank gun (Stage 2, option b, two failed [NOW!] calls and no FOCUS crank shot) | Not a fail: the cart is riddled and slow; Stage 2 gets harder; Virgil's barks get worse. |
| Barge sinks (Thole's charges land 3 times on the barge) | Fail: "The lake kept the gold. And the gang." Restart at Stage 4. |
| 5a: breath runs out | Fail: "Not today." Restart at the dive with 10 s more breath. |
| 5b: Virgil or Goldie downed | Revive window 15 s; fail if not: restart at the cave-in. |
| Brekke's miners hit by the player (if `promised_brekke`) | Not a fail. Honor -5 each; Brekke's help withdrawn. |

## Optional and ambient lines
- **KROLL** (if alive and reached during Stage 1 at the station; he is hiding under his stool): "Three bells. Three bells is 'I've changed my mind'. Somebody up top's changed their mind about *you*."
- **BREKKE** (if `promised_brekke`, from the lamp room): "You kept your word. My boys are eating supper in the dark. It's the best supper they've had in years."
- **FREYA** (on the tube, Stage 1, if the player gets to it before Coldwell does again): "They made me ring three. I'm sorry. I'm so sorry. Go out the bottom."
- **IRONSIDE GRUNT** (Stage 3, wounded, sitting against a crystal): "They don't pay us enough for caves. They don't pay us enough for anything. They pay us for *payroll*."
- **CASH** (Stage 4, idle on the barge): "Technically this is a ferry. Technically I paid the fare." *(beat)* "I didn't."
- **QUIET** (if the player looks into the shadow at the foot of the left staging during 4a after the chain): a second card, on a nail: *"MR. QUIET WAS NEVER HERE. MR. QUIET IS VERY WET."*
- **GAGE** (Stage 5, wading): "Count forty-one, Marshal? Flooding a mine?" **BLIGH:** "That was Ironside, Gage." **GAGE:** "Can we count it against *them*?" **BLIGH:** *(a long pause)* "...Write it down. Separately."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| "Once. It was dull." (refined) | -2 | |
| Lighten the cart: dump / keep / Captain's call | 0 | 0 (loyalty only) |
| Latin [CALL] (refined, Virgil within 10 m) | -2 | |
| Rich-boy echo: drowned out / missed | 0 / -5 (`virgil_suspects` +1) | |
| RSVP: translate / Run Very Speedily / blame Ironside / pocket | -5 / +3 / +5 / -2 | 0 / 0 / -1 / 0 |
| The cave-in: either rescue | | +5 |
| Brekke's miners hurt (if promised) | | -5 each |
| Ironside kills | | systemic (Ironside kills carry no honor penalty: they shoot to kill; bible 4.9) |

## Rewards
- **Gold:** the vault is lost. Recovered in pockets and satchels: $2,400 (Pip's lamp satchel stuffed with
  two bars, if Pip is saved) or $2,400 (Goldie's apron, if Goldie is saved). If `gold_dumped`, -$600.
  Virgil (if present): "Sixty thousand dollars. Two thousand four hundred. *(beat)* We're fifty-seven
  thousand six hundred dollars short." Nobody says "of what".
- Collectible: **Mr. Quiet's card** ("Sir: the lower adit is clear...") and, if found, "MR. QUIET IS VERY WET."
- Collectible: **Wren's Itinerary, page 9** (found later at the Persistence siding, pinned to the water
  tank): *"10:00 Mr. H. descends. 10:09 Ironside. Regrettable. 10:31 Mr. Quiet carves. 10:44 Mr. Quiet
  carves faster. 11:12 Chain. 11:13 Mr. Quiet pulls. 11:40 Two of Mr. H.'s friends in federal custody.
  Have written to the Marshal re: blankets."*
- Flags: `cave_saved` (`hob_pip` | `virgil_goldie`), the RSVP flag, `quiet_helped_ferry`, optional
  `gold_dumped`.
- Downstream: if `cave_saved == hob_pip`, Virgil and Goldie are in Fort Contrition (`ch5_fort_contrition`);
  Virgil meets Thaddeus in custody (his betrayal is sealed earlier; his Chapter 5 lines change). If
  `cave_saved == virgil_goldie`, Hob and Pip are in Fort Contrition; Pip's jailbreak line is "You came. You
  always come. Why do you always come?" (Keep that line out of this mission so it lands fresh in
  Chapter 5; here Pip only says "Come and get us. You always come.")

## Notes for builders
- **Darkness is the design.** Stage 1 must be genuinely dark. The lamp trade-off (see vs be seen) is the
  whole fight. Do not add a bright fallback.
- **Echoes:** the "first ping is real" rule must be consistent; Ironside's confusion window (2 s) and
  Cobb's immunity are the stage's two tuning knobs.
- **Ironside shoot to kill.** Plunkett is present only as courtesy (the carving, the card, the chain).
  Quiet never touches a weapon, never touches an Ironside man, and is never seen clearly by the gang.
- **Coldwell must survive** (iron vest, scripted roof-fall separation). He is the Chapter 7 duel.
- **Bligh takes the captured pair** in both branches so that they live; she will not hand prisoners to
  Ironside (her honesty, characters.md). This is also why they can be broken out of a federal stockade in
  Chapter 5.
- The crank gun is a hand-cranked rapid-fire gun of the period; the gunplay agent should give it an
  original in-game name and maker, as with every weapon (BRIEF section 3).
- Salvage note: the echo gag, darkness-by-muzzle-flash, the cart chase with eyes-shut dynamite throws, and
  the "WHO SAID THAT?" bark set are converted from the earlier draft's cave sequence, with every name and
  place changed to this canon.

---

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_dudley` | Private Dudley Pask | Ironside private, Glory Hole assault | Glory Hole | frightened, loud, always the one who shouts "WHO SAID THAT?" | `ch4_glory_hole` |
| `chr_garrick` | Garrick Cobb | Ironside sharpshooter | Glory Hole | very calm; "I only shoot the first sound"; says "Hm" before every shot | `ch4_glory_hole` |
| `chr_orla` | Orla Thole | Ironside sapper (dynamite) | Glory Hole; returns in `ch4_down_the_mountain` | proud of her roof; professional rival to Goldie; crimps "like a sailor" | `ch4_glory_hole` |
| `chr_rhoda` | Deputy Rhoda Sharpe | Territory Marshal Service deputy (Bligh's posse) | roving with Bligh | brisk, kind with blankets; the posse's practical one | `ch4_glory_hole` |
