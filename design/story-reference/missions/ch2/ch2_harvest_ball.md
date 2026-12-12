# ch2_harvest_ball: The Harvest Ball

★ **SET PIECE: the gala heist.**

| Field | Value |
|---|---|
| Chapter | 2, mission 6 of 9 (plot.md order); 10 of 15 with the new Chapter 2 missions |
| Giver | the Captain |
| Start | Harrowgate Hall, servants' entrance, 7:40 pm; job briefing at the Applejack Orchard map table beforehand |
| Prerequisites | `ch2_below_stairs` (and, through it, `ch2_humble_pie`, `ch2_the_stud_book`, `ch2_casing_the_hall`) |
| Unlocks | `ch2_clementine` (next morning) |
| Gang on the job | inside: the Captain (kitchen, running the clock), Dee (head cook, by right of the bake-off), Pratt and Lettie (waiters), Pip (page boy), Corny (cloakroom); outside: Goldie (fireworks), Nell and Hob (carriage house), Hen (park wall) |
| Teaches | **social stealth** (disguise, per-NPC suspicion meters, the waiter's tray as a cover action), the **Grisewood helpfulness meter**, the **dance minigame** (rhythm plus "drift" steering), **timed blast under fireworks**, the **getaway carriage chase** (Nell drives, player shoots), **heirloom items** (Cover items with gameplay value) |
| Length | 40 to 55 minutes |
| Reason to exist | The chapter's showpiece and the most Cover-dangerous mission in the game. Every person from his old life is in one building, and so is every person from his new one. It must feel like a farce run at the pace of a heist. It also plants Winnie, the correspondence, Thaddeus's recognition, and Clementine's pursuit. |
| Best laugh | Honoria, offering her hand: "Have we met?" Cash: "No, madam." Honoria: "Pity. You look like someone who'd write to his mother." |

**Inherited state (from `ch2_humble_pie`, `ch2_casing_the_hall`, `ch2_below_stairs`):**
- `mother_forewarned` / `mother_not_told` / `mother_told_well` (+ `mother_writes_more`): changes Honoria's
  lines in Part 6, never the outcome.
- `ball_dead_end_kitchens`, `ball_dead_end_silver`, `ball_dead_end_route`: each wrong-on-purpose guess in
  `ch2_casing_the_hall` writes one dead end into the Captain's plan. Cash fixes each, alone, in Part 3.
- `strongroom_best_silver` / `strongroom_bishops_silver` / `strongroom_as_is` (+
  `grisewood_mentioned_thaddeus_drawer`): what Grisewood has put in the strongroom (Part 7).
- `ate_bridies_plate`, `hall_ghost_rumour`, `kitty_thinks_burglar`: Hall staff behaviour (Parts 2 and 7).
- Dee won the bake-off (`hall_kitchen_hired`), so the gang is hired as extra kitchen staff. Grisewood is
  recruited and will stand on the south terrace at ten "facing the lake, with very great concentration".

## Locations: Harrowgate Hall, ground and first floor
- **Servants' entrance and kitchens:** a flagged yard, the scullery, the great kitchen (two ranges, a
  copper wall of pans), the servery hatch to the dining room, the back stair.
- **The Ballroom:** gilt, mirrors, a musicians' gallery, French windows onto the terrace. Harvest
  decorations: sheaves of wheat, pyramids of pears, a cornucopia the size of a rowboat, and a
  harvest tableau of six "scarecrows" by the far wall (this is the Lasso Brigade).
- **The Long Gallery:** portraits of four generations of Cornelius Harrowgates, ending in an empty
  hook (Part 4 of `ch2_below_stairs` showed Cash his portrait at twelve; it has since been moved to the
  library "for the evening" by Grisewood, who thought it would be safer there. It is not).
- **The Library:** double height, a fireplace with the family motto carved in the mantel: **EX FERRO,
  PECUNIA**. A bookcase door to the back stair (dead end 2).
- **First floor:** the steward's office, and behind the steward's desk the **strongroom** (iron door, a silver
  cabinet with a time lock, a desk, a filing cabinet, the servants' wage box). Beside it, the
  **armoury** (gun room, locked by combination).
- **Terrace and the poplar avenue:** the south terrace runs the length of the house above the lake; the
  avenue runs 1.2 km from the north forecourt to the lodge gates (visible from the terrace's west end), double-lined with poplars, with a fountain roundabout halfway.

## Systems in this mission (for builders)
- **Disguise:** Cash wears a waiter's coat. Carrying a tray is the "blend" stance (slower walk, NPC
  suspicion gain halved). Putting the tray down to run, climb or open things raises nearby suspicion.
- **Suspicion meters** appear over named NPCs when Cash is within their awareness cone:

| NPC | Meter fills when | If it fills |
|---|---|---|
| Honoria | never (scripted safe) | n/a. She watches him all night. Her meter is shown, permanently at half, and never moves. This is a joke for the player. |
| Winnie | Cash is upstairs | She is already upstairs. Triggers Part 7 early, no penalty. |
| Lady Clementine | Cash is in her line of sight without a tray, or dances | She closes on him. If she reaches him while any gang member is within 8 m: Cover -10, scripted "Hello, Cornelius" (Part 5 variant). Otherwise she only smiles and says it to his back. |
| Agent Wren | always slowly; faster near exits | He raises his teacup to Cash. Nothing else. Wren is a tease here, not a threat. |
| Agent Tuttle | Cash runs, or comes within 6 m of the harvest tableau | The Lasso Brigade "comes to life". Lasso struggle QTE; fail = Plunketted (see Fail conditions). |
| Grisewood (**helpfulness**) | Cash is within 10 m and not moving | Grisewood arrives with something on a tray (see Part 2). If a gang member is within 8 m: Cover -10 ("Master Cornelius"). |
| Osborne Quale (footman) | Cash serves *too well* or *too badly* (Habit Checks) | He reports the "strange waiter" to Mrs. Abernethy; she sends Cash on a pointless errand (lose 60 s on the clock). |

- **The clock.** Fireworks begin at 10:00 pm (Grisewood's arrangement in `ch2_below_stairs`; in-game, about 28 real minutes from the doors opening). The whole household goes out onto the south terrace above the lake to watch.
  The Captain's kitchen clock is on the HUD. Objectives must be done before the first shell.

---

## Briefing (cutscene)

**[Applejack Orchard. Late afternoon. The CAPTAIN's map table is a cider barrel. On it, a floor plan
of Harrowgate Hall that is more accurate than it has any right to be, in Cash's handwriting, with
the Captain's arrows over it. The gang stands round it in borrowed black and white. They look like a
funeral that has been told it will be paid.]**

> **CAPTAIN:** Step Four. Dee's pie got us in the kitchen door. Pratt, Lettie and Cash carry trays. Pip carries whatever Pip is given. Corny takes the coats.
> **CORNY:** Certainly.
> **CAPTAIN:** Goldie is the fireworks.
> **GOLDIE:** *(eight fingers up, beaming)* The real fireworks man is having a lovely afternoon in Humble Pie with ten dollars and directions to the wrong house.
> **CAPTAIN:** At ten the sky lights up. Every soul in that house walks out on the terrace to say "ooh". While they say "ooh", Cash goes up the back stair to the strongroom and we take the silver. Nell brings a carriage round. We leave down the avenue like the gentry.
> **NELL:** Not a carriage. A landau. Folding hood, four-in-hand, C-springs. I've seen it. I've *dreamed* it.
> **CAPTAIN:** Hen on the park wall. Hob with the horses, because there will be bangs.
> **HOB:** I'll talk to them about the bangs, friend.
> **LETTIE:** *(holding up a white apron between finger and thumb)* Captain. I'm a sharpshooter.
> **CAPTAIN:** Tonight you're a sharpshooter with an apron. At ten you lose the apron and go up on the glasshouse roof.
> **LETTIE:** *(to Cash)* If anybody asks me "is there any more of the little fish", I'm shooting them.
> **CASH:** They're called— *(stops)* ...little fish. Good name.
> **CAPTAIN:** We go where the money is. We take what's ours. *(She stabs the plan with a knife, right through the word STRONGROOM.)* We leave a receipt. Step Four.
> **GANG:** *(with real feeling, for the first time all game)* Step Four!
> **CAPTAIN:** *(startled, touched)* ...Well. That was nice.

---

## Objectives

### 1. The servants' entrance
**[CUTSCENE. Dusk. The servants' yard at Harrowgate Hall. Lanterns. Hired staff in a line: the
gang among twenty others. MRS. ABERNETHY, the housekeeper, walks the line with a chatelaine of keys
and a face like a closed ledger. PIP, at the end of the line, is standing like a guardsman, chin up,
heels together. He has learned it from watching Cash.]**

> **MRS. ABERNETHY:** *(stopping at Pip)* Now *this* is a page boy. Who trained you, child?
> **PIP:** *(proudly, nodding down the line)* Him.

**[Every head turns to Cash.]**

- `[HABIT CHECK: refined (heels together, chin level, hands behind back: inspection posture) / rough (slouch, scratch) | -2, witnesses chr_captain, chr_dee]`
  - **Refined:** **MRS. ABERNETHY:** *(a long look)* Hm. Somebody's had you in service. *(moves on)* **DEE** *(barely moving her lips)*: Stand worse.
  - **Rough:** **MRS. ABERNETHY:** *(to Pip)* Learn from someone else, dear. **PIP:** *(betrayed)* He was standing better *yesterday*.

**[The inner door opens. GRISEWOOD descends the three steps into the yard: seventy-four, silver, immaculate. He sees Cash. Something enormous passes behind his eyes. He masters it in the way a dam masters a flood: visibly, with great structural strain.]**

> **GRISEWOOD:** Good evening. I am Grisewood. You are the extra staff. You are all very welcome, and you will all touch nothing. *(arriving at Cash)* And you are. Master Corn—

```choice
id: ch2_harvest_ball.grisewood_greeting
prompt: "GRISEWOOD: And you are. Master Corn—  (The Captain and Dee are right there.)"
witnesses: [chr_captain, chr_dee, chr_pip]
timer_s: 4
default: d
options:
  - key: a
    label: "\"Cornflour. Sir.\""
    tag: blame
    line: "CASH: Cornflour, sir. You'll be wanting cornflour. For the sauces. I'll fetch it."
    reply:
      - "GRISEWOOD: (gratefully, seizing the rope) Cornflour. Yes. That is exactly what I was saying. Master Cornflour. Fetch it. Fetch a great deal of it."
      - "DEE: (to the Captain, low) We brought cornflour."
      - "CAPTAIN: Let the man fetch more. It's a big house."
    effects: {cover: 5}
  - key: b
    label: "\"Calloway.\""
    line: "CASH: Calloway. Waiter. Ordinary."
    reply:
      - "GRISEWOOD: (with tremendous effort) Mister. Calloway. Ordinary waiter. (He looks at Cash's collar, which is crooked, and his hand twitches toward it. He wins. Barely.) Welcome to Harrowgate Hall, Mister... Person."
      - "CAPTAIN: (watching him go) That old man likes you."
      - "CASH: Butlers like everybody. It's the training."
    effects: {cover: -2}
  - key: c
    label: "Fix his collar first."
    tag: refined
    line: "(Before Grisewood can finish, CASH reaches up and straightens GRISEWOOD's cravat, which is perfect, by a quarter of an inch.)"
    reply:
      - "GRISEWOOD: (after a silence in which forty years go by) ...Thank you. It has wanted that since the spring."
      - "DEE: (squinting) Why'd you fix the butler?"
      - "CASH: It was crooked."
      - "DEE: It was not crooked. I've been looking at it. It's the straightest thing I ever saw."
    effects: {cover: -5, flags_set: [grisewood_moved]}
  - key: d
    label: "[Say nothing.]"
    line: "(CASH says nothing. GRISEWOOD says the rest of it.)"
    reply:
      - "GRISEWOOD: —cob. Corn cob. We require a corn cob. For the harvest tableau. (beat) The tableau is short of a cob. I am very tired. Welcome, all."
      - "CAPTAIN: (to Dee) Is he all right?"
      - "DEE: Rich folks' butlers. They go strange in the autumn."
    effects: {cover: 0}
```

- If `grisewood_moved`, Grisewood's helpfulness meter fills 25% faster all mission. He has been
  reminded of who he works for.

### 2. Into the house (social stealth tutorial)
- **Kitchen.** **MRS. BRIDIE COYLE**, the Hall's cook, rules the ranges; Dee has been given the pastry
  end of the kitchen and the two of them circle each other like cats. Bridie turns with three plates of
  quail, sees Cash in the waiter's coat, and for one second her whole face opens.
  > **BRIDIE:** Pup— *(She catches it. Dee and the Captain are four feet away.)* ...*Puppet.* You look like a puppet in that coat, standing there. Take these. Three plates. You'll drop them. Everyone drops them.
- `[HABIT CHECK: refined (three plates in one hand, footman's grip, the third on the forearm) / rough (two hands, one plate, wobble) | -2, witness chr_lettie]`
  - **Refined:** **BRIDIE:** *(very quietly, eyes wet, to the quail)* Forearm. Course you do. **LETTIE:** *(picking up one plate, flatly)* I'll take mine one at a time and hate it. *(Osborne's meter +25%: too good.)*
  - **Rough:** **BRIDIE:** *(briskly, to cover)* You see? Everyone. *(She turns back to the range so nobody sees her face.)*
- If `ate_bridies_plate`: every tray Dee sends up has extra gravy on it. **DEE:** "Who's putting gravy on my trays?" **BRIDIE:** "Somebody ate a plate of my lamb at three in the morning a week ago. I'm making up for it." **DEE:** "Who?" **BRIDIE:** *(not looking at Cash at all)* "A ghost."
- **The ballroom (cutscene).** **[The doors open. Light, music, two hundred guests. At the head of the
  stair, MR. QUINTUS FAIRLEIGH-GELL, Master of Ceremonies, raps an ebony staff on the marble and announces
  arrivals in a voice that could call cattle across a county.]**
  > **QUINTUS:** *(rap)* Lady Euphemia Pennywhistle, of Pennywhistle Park, and eleven companions!
  > **PENNYWHISTLE:** *(with one pug under each arm and nine more on leads)* Only four are dancing.
  > **QUINTUS:** *(rap)* The Right Reverend Aldwin Treadgold, Bishop of Grand Terminus!
  > **BISHOP TREADGOLD:** *(to no one, wistfully)* I christened the boy, you know. Screamed through the whole thing. In perfect time with the orchestra. *(beat)* I may have dropped him. Briefly. He bounced beautifully.
  > **QUINTUS:** *(rap)* Mr. Thaddeus Harrowgate, Acting Chairman of the Harrowgate Transcontinental, Guardian of the Timetable, Rationaliser of Branch Lines!
  > **THADDEUS:** *(pleasantly, descending)* I asked for "Mr. Harrowgate". *(beat)* But do go on.
  > **QUINTUS:** *(rap)* And... a gentleman from the Plunkett National Detective Agency, who has asked me not to announce him!
  > **WREN:** *(at the foot of the stair already, holding a cup of tea)* Thank you, Mr. Fairleigh-Gell. That was perfect.
- Cash takes a tray of champagne from the servery. **Objective panel appears:**
  1. **Get the strongroom key from Grisewood** (he has promised to leave it "somewhere discreet").
  2. **Fix the plan** (one line per `ball_dead_end_*` flag; see Part 3).
  3. **Be at the back stair by ten.**

**The Grisewood problem.** Grisewood is everywhere. Every time his helpfulness meter fills, he glides up
with a silver tray. Roll from this list, in order, then randomly:

| # | On the tray | Grisewood | Rescue if gang is near |
|---|---|---|---|
| 1 | A boiled egg, cut into soldiers | "You'll not have eaten, sir. You never do at a ball." | **CASH:** "Is this for the bishop?" **GRISEWOOD:** "...Yes. For the bishop. Who is very small." |
| 2 | His own riding gloves, from 1887 | "I laid these out. I didn't know which party you'd be at." | **CASH:** "Lost property?" **GRISEWOOD:** "Found property, sir. Long lost." |
| 3 | A glass of milk, warmed | "Nine o'clock, sir." | **CASH:** "I'm not a child." **PRATT** (if near): "He thinks you're a child, Cash. That's sweet." |
| 4 | The strongroom key | "Somewhere discreet, sir." (The tray is in the middle of the ballroom.) | This is the key. Take it fast. Each second it is on display near a gang member: tiny slip -2. |
| 5+ | Cash's own christening spoon | "I thought you might like it, sir. It's the one you threw at the bishop." | **CASH:** "Must be another waiter's." |

- `[DISMISS]` prompt (a small flick of two fingers, the gesture a lord uses to send a servant away)
  sends Grisewood off at once. It is the fastest fix and itself a tiny slip (-2) if a gang member sees
  it. **PRATT:** "Did you just *wave* the butler away? Like a duke? Do it again. Teach me that."

**Running gag: the prices.** At four scripted moments something breaks near Cash. He murmurs its
price, automatically, without looking. Pratt hears every one and takes out a pencil.

1. An ice swan, clipped by a waltzing colonel's elbow: **CASH:** *(quietly)* "Four hundred." **PRATT:** "What?" **CASH:** "Floor's cold. ...Four hundred degrees. Of cold." **PRATT:** *(writes it down)*
2. The champagne tower, which Pip walks into while bowing to a duchess: **CASH:** "Eleven hundred." **PIP:** "Sorry, Cash!" **PRATT:** *(writes)* "Eleven... hundred."
3. A painted porcelain vase, knocked over by a pug: **CASH:** "That was a wedding gift. Nine." **PRATT:** "Nine *what?*" **CASH:** "Nine... pugs. Nine pugs knocked that over." *(There is one pug.)*
4. (**The turn.** In the Long Gallery, a display cabinet. A guest's elbow taps it; a small, lumpy clay
   horse on the bottom shelf falls and breaks. Clearly made by a child. It is labelled in Honoria's hand:
   *C., aged 7*.) **CASH:** *(crouching, holding the two halves; long beat; very quietly)* "...That one was free."
   **PRATT** *(pencil ready, then lowering it; he doesn't write this one down)*: "...You all right, Cash?"
   **CASH:** "Fine." *(He pockets the halves. The item "Clay Horse (broken)" enters his inventory. It is a
   Cover item, -5 if found. He keeps it anyway.)*

### 3. The dead ends (one per `ball_dead_end_*` flag)
Each wrong-on-purpose guess Cash gave the Captain in `ch2_casing_the_hall` has made her plan wrong in a
way only he can fix, quietly, tonight, without explaining how he knows. The objective panel lists each
as a line in the Captain's handwriting, with Cash's correction appearing beneath it when fixed.

- **`ball_dead_end_kitchens`: "Hampers out by the north kitchen door. (per Cash)"** There is no north
  kitchen door. The north front is the library, the chapel and a blank wall. The Captain has told Nell to
  wait there with the landau at ten, and Dee to send the silver "out the north door" in pie hampers.
  **Fix:** open a library French window on the north front (locked from inside; the key is in the
  library desk) so the hamper chain can run kitchen, servants' passage, library, window, landau. This
  dead end puts Part 4 (Pratt in the library) on the critical path.
  > **CAPTAIN:** *(passing him in the servery, low)* Nell says she can't find the north door.
  > **CASH:** It's a small door. Very discreet. I'll show her.
  > **CAPTAIN:** You said north, Cash.
  > **CASH:** It's a north-ish door.
- **`ball_dead_end_silver`: "Silver in the cellar. Pratt and Lettie take it at ten. (per Cash)"** The
  cellar is forty years of wine and a foot of standing water. If nobody stops them, Pratt and Lettie
  will wade about in the dark while the silver sits upstairs. **Fix:** let Grisewood's helpfulness meter
  fill on purpose and accept the tray: this time it holds a pen and a card. Grisewood writes; Cash pins
  the card to the cellar door before ten. The card, in the most beautiful copperplate in the Territory:
  *"Silver removed to the first-floor strongroom for the Ball, by order. Cellar flooded. Do not attempt.
  — G."*
  > **LETTIE:** *(reading the card at the cellar door, deadpan)* Butler's moved it upstairs. And says the cellar's flooded.
  > **PRATT:** Lucky.
  > **LETTIE:** *(looking at Cash for a long moment)* Isn't it.
- **`ball_dead_end_route`: "Up the ivy, east front. (per Cash)"** It is Virginia creeper, planted in
  1871, and will not hold a cat. **Fix:** use the servants' stair, which the gang does not know about.
  The green baize door at the bottom (off the servery) is locked on ball nights. The key is on **Osborne
  Quale**, junior footman, who is suspicious of everyone and especially of good waiters. Options:
  pickpocket him while he lectures you (stealth prompt in conversation), or ask Grisewood (fills his
  helpfulness meter: it's the only thing he's wanted all night).
  > **OSBORNE:** You hold that tray like you were born holding it. Nobody's born holding a tray.
  > **CASH:** I was. Difficult birth.

  Then the Captain must be given the new route without being told how Cash knows it:
  > **CAPTAIN:** *(in the servery, eyeing the green baize door)* What happened to the ivy?
  > **CASH:** It's creeper.
  > **CAPTAIN:** What's the difference?
  > **CASH:** About forty feet.
- With **no** dead-end flags, the objective line reads "Plan sound. Well guessed." and the Captain's
  voice adds: "Too well. I'm proud and a bit worried." The Pratt library scene (Part 4) is then optional,
  and the green baize door is propped open by Grisewood with a doorstop shaped like a pug.
- The dance (Part 5) is mandatory in every case. Nobody escapes Lady Pennywhistle.

### 4. The library (Pratt, the motto and the portrait)
**[The library. PRATT is in front of the fireplace with a tray of untouched canapés, reading the
mantel aloud with enormous satisfaction. Above the mantel, newly hung, slightly askew: a portrait of a
boy of twelve in a velvet suit, one hand on a small fat pony, the other on a Latin grammar, not smiling (*Master Cornelius Phineas Harrowgate IV, aged twelve, with Pony and Latin Grammar*, seen in `ch2_below_stairs`). It is very obviously Cash.]**

> **PRATT:** *(reading the motto)* "Ex ferro, pecunia." Ah. "From iron... a pecan." *(nodding)* It's about their orchards. Rich folks love a nut.

- `[HABIT CHECK: refined ("'From iron, money.' Pecunia. It's the founder's joke; he bought a ferry.") / rough (let it go) | -5, witness chr_pratt]`
  - **Refined:** **PRATT:** *(very slowly turning)* You knew that was the ablative. *(beat)* You *knew* it. *(Cover -5.)* And then: **CASH:** "Fella in jail told me." **PRATT:** "What fella?" **CASH:** "Latin fella. He was in for... conjugating."
  - **Rough:** **PRATT:** *(pleased)* A pecan. You can tell from the curly bit. *(He points at an acanthus leaf.)*
- **The portrait.** Pratt has not looked up. The player must keep him from looking up: move to stand
  between him and the painting, or hand him a book from the shelf (a "distract" prompt; there are three
  books: *Pliny*, *Ovid*, and a bound volume of the *Terminus Clarion* society pages, 1875). If Pratt
  finishes his canapé (a 20 s timer) while the portrait is in his line of sight:
  > **PRATT:** *(looking up, squinting)* Now that's a sad little rich boy. *(looking at Cash; looking back at the portrait; back at Cash)* ...Huh.
  > **CASH:** What.
  > **PRATT:** He's got your *chin*. Isn't that funny? Some little lord with your chin.

  Cover -10 unless the player uses the Blame answer: **CASH:** "Lots of chins like this back east. It's
  a common chin." **PRATT:** "It is a *very* aristocratic chin, Cash." **CASH:** "I stole it." (Cover 0;
  Pratt laughs for a full ten seconds.)
- **The north window (if `ball_dead_end_kitchens`):** the window key is in the library desk, and the
  servants' passage comes out behind a bookcase that only opens if you pull the right volume. Cash knows
  which. Handing Pratt the *Ovid* opens the bookcase (it's the lever volume). Pratt, staring into the
  dark passage: "How'd you know which book?" **CASH:** "Always the Ovid." **PRATT:** *(writing it down
  under the prices)* "Always... the Ovid." (Without this dead end, the bookcase still opens on the Ovid;
  it's just not required.)

### 5. The dance (minigame)
**[The orchestra, led by MR. EMRYS DAUBNEY at the first violin, strikes up a waltz. The opening bars are
unmistakable to one person in the room: it is the Harrowgate Quadrille, arranged for waltz time. Cash
stops dead. Under his breath, he hums the next bar before the orchestra plays it.]**

> **LADY PENNYWHISTLE:** *(seizing his wrist with a grip like a rail clamp)* You. Waiter. I require a partner and you have the legs for it. Lancelot, sit. *(A pug sits.)* Not you, Gawain.

- **Minigame.** A waltz in three-four time. Prompts on the beat (step, turn, lead). The player also
  steers: every eight bars, choose a direction to "drift" across the floor toward the target (the
  servery corner by the green baize door if `ball_dead_end_route`; else the library doors if
  `ball_dead_end_kitchens`; else the back of the ballroom by the servery). Missing
  beats lowers a **Grace** bar; empty Grace means a pug gets trodden on and the dance restarts with a
  more vindictive pug.
- `[HABIT CHECK: refined (lead perfectly: the reverse turn, the hesitation step) / rough (count out loud, plod) | -2, witness chr_pratt if he is serving at the edge of the floor (he is, 50% of the time)]`
- **Partners and barks.** The dance changes partners at bars 32 and 64.
  - **Lady Pennywhistle** (bars 1 to 32):
    > **PENNYWHISTLE:** You dance like the Harrowgate boy. He trod on Lancelot's grandmother in 1879. She never forgave him. She held a grudge in her teeth until the day she died.
    > **CASH:** Dogs forgive, ma'am.
    > **PENNYWHISTLE:** Pugs do not. Pugs *remember*. *(peering at him)* Railroads are just very long dogs, if you think about it.
    > **CASH:** I try not to.
  - **Agent Mabel Tuttle** (cuts in at bar 32, in a gown the colour of a pumpkin, a sash of coiled rope round her waist):
    > **MABEL:** Good evening, Mr. Harrowgate! Don't be alarmed, I'm only *dancing*. Tonight's theme is Autumn Harvest. *(nodding toward the tableau of six scarecrows by the wall; one of them waves)* Those are my sheaves.
    > **CASH:** You can't take me in the middle of a waltz.
    > **MABEL:** Oh, I wouldn't dream of it. Rule one: the client is never embarrassed. *(beaming)* I'll take you during the fireworks, when everyone's looking up. It's going to be *gorgeous*.
    > **CASH:** *(spinning her, so he's facing the door)* Then I'll be gone before the fireworks.
    > **MABEL:** *(delighted)* So will I! Isn't this fun? *(Mabel's meter now fills 50% faster for the rest of the mission.)*
  - **Lady Clementine Ashbury** (bar 64; only if her meter is above half; otherwise **Mrs. Merriam Grisby-Toye**, a society gossip, who talks the whole time and notices nothing):
    > **CLEMENTINE:** *(taking his hand before he can refuse; low)* You still turn left on the reverse. Mademoiselle Royer used to hit you with a fan for it.
    > **CASH:** I don't know who you are, madam.
    > **CLEMENTINE:** Yes, you do. You've owed me an engagement party since 1869. *(smiling over his shoulder at someone)* Your friend with the little pencil is watching us. Shall I say your name loudly, or shall we keep dancing?
    > **CASH:** Keep dancing.
    > **CLEMENTINE:** *(as he spins her away into the crowd)* À tout à l'heure, Cornelius. *(Sets `clementine_at_ball`. If Pratt is within 8 m when she says the name: Cover -10, and the scripted rescue is Corny, from the cloakroom door, without opening his eyes: "Yes?" Pratt turns to Corny. Cover +10 instead. Decoy.)*
  - **Merriam** (alternative partner): *"They say Lady Clementine Ashbury has come back from Switzerland with a rope. They say the heir is in Patagonia. They say the bishop's wig is a pug. I say things too, but nobody writes them down."*
- Arriving at the drift target ends the dance. Lady Pennywhistle, from across the room: "Waiter! You owe me a gavotte!"

### 6. "Have we met?"
**[9:45. CASH crosses the foot of the grand stair with a fresh tray, heading for the servery. PRATT is
two steps behind him with a tray of his own, still writing. And at the foot of the stair, in grey silk
and the Harrowgate pearls, stands HONORIA HARROWGATE. She has been standing there for some time. She
has been watching him all night. Her suspicion meter, which has sat at exactly half all evening, does
not move.]**

**[She steps into his path. CASH stops. The music goes on. PRATT stops behind him and looks from one
to the other.]**

*(If `mother_forewarned`: she is perfectly composed and has been looking forward to this. If not: as he
turns, her glass tilts, two drops of champagne fall, and she rights it with no expression whatsoever.
That is the only sign she gives in the entire game that she was surprised.)*

> **HONORIA:** *(offering her hand, palm down)* Have we met?

```choice
id: ch2_harvest_ball.have_we_met
prompt: "HONORIA: Have we met?  (Pratt is right behind you.)"
witnesses: [chr_pratt]
options:
  - key: a
    label: "\"No, madam.\""
    tag: deflect
    line: "CASH: No, madam."
    reply:
      - "HONORIA: Pity. You look like someone who'd write to his mother."
      - "CASH: (a beat too long) I'm sure he means to."
      - "HONORIA: I'm sure he does. (She takes a glass from his tray. She looks at Pratt.) And you, young man. Do you write to yours?"
      - "PRATT: (startled into honesty) Every Christmas, ma'am. She can't read. I draw her a horse."
      - "HONORIA: (genuinely) How lovely. (to Cash, dry) You see? It can be done."
      - "(She moves away into the crowd. She does not look back. Pratt stares after her.)"
      - "PRATT: Fine lady. Fine. Talks to waiters. (beat) Bit sad round the eyes."
    effects: {cover: 2, flags_set: [honoria_no_madam]}
  - key: b
    label: "\"Not since you stood me in a corner.\""
    tag: half_truth
    line: "CASH: Not since you last stood me in a corner, madam."
    reply:
      - "HONORIA: (without a flicker) Then you were very small and very rude, and I expect you deserved it."
      - "CASH: I expect I did."
      - "HONORIA: Did it do any good?"
      - "CASH: (looking at her) No, madam."
      - "HONORIA: (the smallest smile) No. It never did. (She takes a glass.) Carry on robbing— serving. Carry on serving."
      - "PRATT: (after she's gone, delighted) She stood you in a corner? Where'd you know a rich lady from?"
      - "CASH: Did a job on her house. Years ago. She caught me. Made me stand in a corner."
      - "PRATT: And you STAYED?"
      - "CASH: She's very frightening."
      - "PRATT: (writing it down, under the Ovid) She is. She really is."
    effects: {cover: 5, flags_set: [honoria_corner]}
  - key: c
    label: "Kiss her hand."
    tag: refined
    line: "(CASH sets down the tray, takes his mother's hand, and bows over it exactly as he was taught at six: a breath above the glove, not touching. A perfect, old-fashioned salute.)"
    reply:
      - "(From the doorway to the servery comes a sound like a kettle being strangled. It is GRISEWOOD, weeping, audibly, into a napkin.)"
      - "HONORIA: (looking at the top of her son's head; very quietly, for him alone) Stand up straight."
      - "(He does.)"
      - "HONORIA: (aloud, for the room) What charming staff. (She walks away. Her hand, at her side, is shaking very slightly. She closes it.)"
      - "PRATT: (thunderstruck) Cash. You kissed a duchess."
      - "CASH: She's not a duchess."
      - "PRATT: You kissed her like she was one! Like a— like a CAVALIER. Where in God's name did a train robber learn to kiss a hand like that?"
      - "CASH: (picking up the tray) ...Dime novel."
      - "PRATT: Which one?"
      - "CASH: Volume N."
      - "PRATT: (stricken; reverently) Nobody knows what's in N."
    effects: {cover: -10, honor: 2, flags_set: [honoria_kissed_hand]}
```

- If `mother_writes_more`: as Honoria walks away she drops a folded letter on Cash's tray without
  breaking stride. *Cornelius. Week 213. You said to stop writing. Here is a letter about that.*
  (Collectible; joke_letter extension. Cover -2 if read at camp near anyone.)

### 7. The strongroom
- **Route:** the servants' stair behind the green baize door, then the first-floor corridor (two footmen
  on patrol; crouch-stealth, or walk past carrying a tray of "something for the Acting Chairman"), the
  steward's office, the strongroom door behind the steward's desk. Use Grisewood's key.
  - If `hall_ghost_rumour`: a maid on the servants' stair glimpses Cash, screams "THE YOUNG MASTER!" and
    flees downstairs. Nobody follows up; the maids have screamed eleven times tonight. **OSBORNE**
    (distant): "It's the *ghost* again, Mrs. Abernethy." **MRS. ABERNETHY:** "Then tell it to use the
    front stair, like family."
  - If `kitty_thinks_burglar`: **KITTY MARSH** is on the first-floor landing with an armful of linen. She
    sees Cash, puts a finger to her lips, and holds the steward's office door for him with a tiny curtsey.
    **KITTY:** *(whispering)* "Part Five. The gentleman burglar returns." *(beat)* "I never saw you."
  - At the top of the servants' stair, a narrow door to the roof leads stands open a hand's width, a lamp
    lit just inside it. (`ch2_below_stairs`: Honoria had it left open "not for any reason".) Cash stops
    and looks at it. He doesn't go up. No line. Hold two seconds.
- **[The strongroom. Iron and walnut. A desk with a green-shaded lamp, lit. A silver cabinet the size of
  a wardrobe with a brass time lock. A steel filing cabinet. A wooden box stencilled STAFF WAGES. And at
  the desk, in an evening gown with the sleeves pushed up and ink on her fingers, reading a stack of
  letters, WINIFRED HARROWGATE. She looks up. She is not alarmed.]**

> **WINNIE:** You're stealing the silver.
> **CASH:** I'm a waiter.
> **WINNIE:** You're a waiter with my uncle's chin and a key Grisewood would only give to God. *(standing, looking at the silver cabinet; then at him)* You're stealing the silver. That's adorable. *(beat)* Hello, Cornelius.
> **CASH:** Winnie.
> **WINNIE:** Winifred, now. I'm twenty-six. I read the accounts. *(tapping the time lock)* This opens at nine tomorrow morning. You'll need Goldie's stick. Yes, I know about Goldie. She's been trying the terrace doors all evening and calling them "darling".
> **CASH:** You're not going to shout.
> **WINNIE:** I never shout. Nobody on the Board can hear me when I shout either, so I've stopped. *(She picks up the letters.)* The silver's worth nothing, Cornelius. Steal the filing cabinet.

**[She holds up the bundle: letters on H.T. letterhead in Thaddeus's neat hand, tied with a maroon
ribbon. The top one is addressed to "Fed. Marshal T. Bligh, Re: A Civic Donation (Proposed)".]**

> **WINNIE:** Father's correspondence. Three months of it. Marshals. A firm called Ironside. Something he calls "the Consolidation" and won't discuss at dinner. I can read it, but I can't take it; he counts the ribbons. You can take it. You're a thief. It's *legal* for you.
> **CASH:** That's not what legal means.
> **WINNIE:** I know what legal means. I'm being encouraging.

```choice
id: ch2_harvest_ball.correspondence
prompt: "WINNIE: You're a thief. Take my father's letters."
witnesses: []
options:
  - key: a
    label: "Take the letters."
    tag: kind
    line: "CASH: Give them here."
    reply:
      - "WINNIE: (handing them over, briskly) Read them in order. He numbers them. He numbers everything. He numbered me; I'm 'item four'."
      - "CASH: What happens when he finds the ribbon's gone?"
      - "WINNIE: He'll blame the outlaws who robbed the house. (beat) Which will be true. I like it when things are true. It happens so rarely here."
    effects: {flags_set: [winnie_correspondence, winnie_ally]}
  - key: b
    label: "\"I steal silver. Not mail.\""
    line: "CASH: I rob houses, Win. I don't read other people's mail."
    reply:
      - "WINNIE: You read Mother's. Aunt Honoria's. Grisewood says you used to steam them open at nine."
      - "CASH: I was nine."
      - "WINNIE: (putting them back in the drawer, unhurried) They'll be here. I'll keep reading. When you want them, rob us again. Use the kitchen door; Mrs. Coyle leaves it open on Thursdays to air the fish."
    effects: {flags_set: [winnie_ally, correspondence_left]}
  - key: c
    label: "\"Come with us.\""
    line: "CASH: Come with us. Tonight. Nobody here listens to you. Out there people listen. Mostly because of the guns."
    reply:
      - "WINNIE: (genuinely surprised; then genuinely tempted; then not) No. Someone has to stay and read the minutes. If we both run, Cornelius, who's left? Father, and the dog."
      - "CASH: Which dog?"
      - "WINNIE: Father's the dog. (She pushes the letters into his hands anyway.) Take these. And go. You have nine minutes until your friend sets fire to the sky."
    effects: {honor: 2, flags_set: [winnie_correspondence, winnie_ally, winnie_asked_to_run]}
```

- **The wage box.** The STAFF WAGES box is unlocked: quarter-day wages for forty servants, $640 in
  labelled envelopes. Propped against it is a card in Grisewood's copperplate. (Grisewood himself is on
  the south terrace from ten, facing the lake, with very great concentration, as promised.)
  > *(card)* "The staff's wages, sir. I mention them only because I have been a member of the staff for fifty-one years. Mrs. Abernethy is in there. And Osborne, who is ungrateful, but young. — G."

```choice
id: ch2_harvest_ball.wage_box
prompt: "(Grisewood's card, propped against the STAFF WAGES box.)"
witnesses: []
options:
  - key: a
    label: "Leave it."
    tag: kind
    line: "(CASH puts the box back on the shelf, turns the card over and writes on the back with the desk pen: 'Give Osborne a raise. Tell him it's from the outlaws.')"
    reply:
      - "WINNIE: (reading it over his shoulder) He'll be insufferable."
      - "CASH: He already is."
      - "WINNIE: (propping the card back against the box, carefully) Grisewood will frame this. You know that. He'll frame it and hang it in the pantry and never mention it to a living soul."
    effects: {honor: 5, flags_set: [hall_wage_box_left]}
  - key: b
    label: "Take it. The gang's broke."
    tag: rough
    line: "CASH: (to nobody; to the card) The people I ride with haven't had wages in five years."
    reply:
      - "(He takes the box. He turns the card face down. He doesn't look at it again.)"
      - "WINNIE: (quietly, from the desk) I'll replace it from the household account. Father will never notice; it's the only one he doesn't read."
      - "CASH: Thank you."
      - "WINNIE: Don't. I'm not doing it for you. I'm doing it for Osborne. Somebody has to."
    effects: {honor: -5, money_usd: 640, flags_set: [hall_wage_box_taken]}
```

- **The armoury.** Winnie opens the gun-room combination ("It's Great-grandfather's birthday. It's always
  Great-grandfather's birthday.") On a velvet rack: the **Harrowgate heirloom rifle**, a lever rifle
  presented to Cornelius Harrowgate I at the opening of the mainline, engraved with the winged
  locomotive and the motto.
  > **WINNIE:** Take Great-grandfather's rifle. Father means to give it to a Prussian railway minister as a "gesture". It's the only thing in this house that has ever done an honest day's work.
  > **CASH:** It's got the crest on it.
  > **WINNIE:** So have you.

### 8. Fireworks: the blast
**[9:59. Through the strongroom window: the terrace, crowded, every face turned up. Far out on the
lawn, a small figure with eight fingers raised in the dark.]**

- **Objective:** plant Goldie's "little stick" on the silver cabinet's time lock, light the fuse, and
  get behind the desk. The fuse must be lit **after the first shell bursts** and **before the third**
  (timing window ~6 s; the fireworks cover the blast if it goes off between shells 3 and 5).
- **GOLDIE** (from the lawn, through the open window, shouting, because she is slightly deaf and
  because she is happy): "SHELL ONE! THAT'S A CHRYSANTHEMUM! SHELL TWO! THAT'S A WILLOW! SHELL THREE IS
  FOR *YOU*, CASH!"
- **[BOOM. The time lock flies across the room. Below, two hundred people say "ooooh" at a pink
  willow and do not hear a thing.]**
- **Load the silver.** The cabinet door hangs open. Inside, Grisewood has, of course, already packed it,
  before the time lock was set at six. Six crates, labelled by course: FISH, ENTRÉE, GAME, DESSERT,
  CONDIMENTS, AND THE GOOD SPOONS. On top, a card: *"I took the liberty, sir. The fish knives are on
  top. You'll want to start with those; the outlaws always do it backwards. — G."* What is in the
  crates depends on `ch2_below_stairs`:
  - `strongroom_best_silver`: the Best (Cash's grandmother's), less his mother's wedding forks; the gap
    is filled with forks bearing a smiling bishop. **PRATT** (later, at camp): "Why's there a priest on
    this fork?"
  - `strongroom_bishops_silver`: the Bishop's service, entire, every spoon engraved with the face of the
    Bishop of Grand Terminus, smiling. It is heavier than it looks. **CASH:** *(lifting the crate)*
    "He was a very sorry bishop."
  - `strongroom_as_is`: the Second Best (which is better than anyone else's Best), and in the steward's
    desk, second drawer, a fat envelope of **H.T. bearer bonds** in Thaddeus's name. **WINNIE:** "Those
    aren't his. They're the railroad's. He keeps them here so the auditors in Grand Terminus can't count
    them. Take them; they're numbered, nobody will fence them, but they *prove* something." (Key item;
    adds to the correspondence evidence thread.)
- Carry the crates (two trips each, encumbered walk) to the dumbwaiter, which goes to the kitchen, where
  Dee and the Captain load them into "empty" pie hampers. **Lettie** appears on the glasshouse roof
  outside the window with her rifle and covers the yard: "Footman on the stair. *(crack)* Footman
  asleep on the stair. Forty-four."
- **Tilley's flash.** As Cash carries the last crate past the open window, a magnesium flash
  bursts from the terrace below: **MR. AMBROSE TILLEY**, society photographer, photographing the fireworks.
  > **TILLEY:** *(from under his hood)* Marvellous! Hold still, sir, you in the window! You with the crate! You look like a painting! Why do you look like that?

  (Collectible: **Tilley's Plate No. 14, "Waiter with Silver, Harrowgate Hall"**. It is a Cover hazard
  later; the systems team may surface it in a newspaper.)

### 9. Getaway down the poplar avenue (chase)
**[CUTSCENE. The forecourt. The fireworks are at full roar. Out of the carriage-house arch comes a
maroon-and-gilt landau, hood down, four greys at a gallop, NELL standing on the box like a
charioteer, HOB on Turnip alongside. The gang piles in with pie hampers. CASH runs out last, the rifle
over his shoulder.]**

> **NELL:** *(radiant)* Listen to her. *Listen* to her. C-springs. She doesn't run, she *floats*. Get in, I'm timing.
> **CASH:** *(swinging up beside her)* Go.
> **NELL:** I've been going for nine seconds.

**[On the terrace, AGENT TUTTLE lifts her skirts and blows a silver whistle. The six harvest scarecrows
throw off their straw: the Lasso Brigade. From behind the stables, three Plunkett carriages, dove grey,
decorated with sheaves of wheat and little gourds, rattle out in pursuit.]**

> **MABEL:** Positions! Autumn Harvest, everybody! We are lassoing the *gentleman*, not the horses! We are not doing the horses again!

- **Chase (1.2 km, 90 s target).** Nell drives; the player shoots from the landau. Plunkett agents
  never fire; they throw lassos from carriage steps and from horseback. Targets:
  - **Lasso throwers** on the carriage steps (knock them off with shots to the step bracket or the lamp
    above them; agents are laid flat, never killed: they bounce, apologise, and wave).
  - **Carriage wheels** (three hits each; a wheel comes off and the carriage pirouettes gently into a
    poplar).
  - **Ropes**: when a lasso lands on the landau, shoot the rope (FOCUS recommended; Fontcourt: "The
    rope is a gentleman. Cut him politely.") or it drags a hamper out.
  - **The fountain roundabout** halfway: Nell takes it on two wheels. "THREE FIFTY! WE CAN DO THREE FORTY!"
- **Gang barks (chase):**
  - **CAPTAIN:** "Don't shoot the agents, children! They never shoot us! It's *rude*!"
  - **PIP:** *(waving a fish knife at a pursuing carriage)* "STAND BACK! I'M ARMED! WITH THE FISH!"
  - **DEE:** *(holding the hampers down)* "If one pie basket falls out of this carriage, Nell, I will be the next thing that falls out."
  - **PRATT:** *(reading his list by the light of a rocket)* "Four hundred, eleven hundred, nine, free... Cash. Cash, these add up to something."
  - **HOB:** *(galloping beside the greys, to them)* "Easy, friends. Them's just bangs. Bangs can't hurt you. Except some of the bangs."
- **Agent barks:** "Mr. Harrowgate! Your fish knives are in the wrong order!" / "Wheel! Wheel! WHEEL! ...Wheel's gone." / "Agent Dove has been lassoed by Agent Dove!" / **MABEL:** "Oh, he's *good*. Isn't he good? He's so good."
- **The big bang.** At the lodge gates, **HEN** has the gates open and is waving them through. Behind
  them, Goldie's finale: she has laid the last six shells in the avenue itself.
  > **GOLDIE:** *(from the lodge roof)* That's not a big bang. *(lights it)* You'll know a big bang.

  **[The avenue behind the landau erupts in a wall of gold and crimson stars and coloured smoke, fifty
  metres high. The Plunkett carriages rein in, very correctly, at a safe distance. Nobody is hurt. The
  sheaves of wheat on Mabel's carriage catch, briefly. She puts them out with her hat.]**
  > **MABEL:** *(watching them go, glowing in the light)* ...That was the best Autumn Harvest we've *ever* had.

- **At the gate (Clementine).** If `clementine_at_ball`: a lone rider in evening dress sits a tall black
  horse in the lane outside the lodge, sidesaddle, a coiled rope on her pommel. As the landau thunders
  past, CLEMENTINE raises two fingers to her hat. Cash looks back. She is not following. Yet. If not
  `clementine_at_ball`: she is there anyway, but Cash only sees the rope, and the horse, and a flash of
  silk; Hen says "Rider. Woman. Rope. *Very* rich." (Both branches lead to `ch2_clementine`.)

### 10. The terrace (cutscene)
**[Harrowgate Hall, terrace. The last stars fall. Guests drift back in, applauding the fireworks,
unaware. At the balustrade, THADDEUS HARROWGATE stands with a glass, watching the coloured smoke settle
over the avenue. Beside him, a man in a long grey coat with an iron badge on the lapel, who was not on
any guest list: EZRA COLDWELL.]**

> **THADDEUS:** *(pleasantly)* Mr. Coldwell. I believe my nephew has just robbed me.
> **COLDWELL:** The waiter.
> **THADDEUS:** The waiter. He served me a quail at nine fifteen. He offered me the mustard and he did not pass it, he *presented* it. Nobody in this Territory presents mustard any more. *(sips)* He's got the silver. He's got Grandfather's rifle. And I'm told my daughter's study is missing a ribbon.
> **COLDWELL:** Want him back?
> **THADDEUS:** *(a small, genuine laugh)* Heavens, no. *(He sets down his glass.)* I want him convicted, Mr. Coldwell. And if he can't be convicted, I want him... *(considering the word)* ...rationalised.
> **COLDWELL:** Plunkett'll be in my way.
> **THADDEUS:** Plunkett sends invitations.
> **COLDWELL:** *(putting on his hat)* I send men.

**[Behind them, unseen, at the French window, AGENT WREN stands with his tea. He has heard all of
it. He sets the cup down on its saucer without a sound. It is the first time we have seen him not
finish a cup of tea.]**

*(Sets `thaddeus_saw_cash`, `ironside_engaged`.)*

### 11. Camp: the count
**[Applejack Orchard. 2 am. The hampers are open. Silver everywhere: on the barrels, on the cider
press, on Wick, who is asleep under a soup tureen. VIRGIL is counting with tears in his eyes. The
twins are playing. RUFUS, who stayed behind, has a bandaged hand.]**

> **VIRGIL:** One hundred and forty pieces. Hallmarked. Estimated, conservative, four thousand two hundred dollars. *(beat)* We're four dollars short.
> **EVERYONE:** *Of WHAT, Virgil?*
> **RUFUS:** *(holding up the bandage, cheerfully)* Bitten by a pear. Not the pear's fault. There was a wasp in it. The wasp's fault. Lucky it wasn't a bigger pear.
> **CAPTAIN:** *(raising a silver goblet)* Step Four, children!
> **GANG:** *(roaring)* STEP FOUR!
> **CAPTAIN:** *(to herself, very pleased)* Twice in one night.

**[PRATT sits down next to Cash at the fire with his little notebook. He has a fish knife behind his ear like a pencil. He is very quiet, for Pratt.]**

> **PRATT:** Cash. *(He opens the notebook.)* Swan, four hundred. Champagne, eleven hundred. Vase, nine. The Ovid. "Stood in a corner." *(beat)* I asked Virgil what an ice swan costs. He doesn't know. I asked Dee. Dee knows. *(beat)* Dee says four hundred.

```choice
id: ch2_harvest_ball.pratt_list
prompt: "PRATT: Dee says four hundred.  (He's waiting. Dee is stirring the pot and not looking at you.)"
witnesses: [chr_pratt, chr_dee]
timer_s: 7
default: b
options:
  - key: a
    label: "\"I priced it before the job.\""
    tag: blame
    line: "CASH: I cased the place, Pratt. The Captain wanted a number. I asked around Humble Pie what rich folks pay for things. Swans, vases. You'd be amazed what a barber knows."
    reply:
      - "PRATT: (slowly) ...You researched."
      - "CASH: I researched."
      - "PRATT: (closing the notebook, profoundly moved) That's what I do. That's what *I* do, Cash. With the encyclopaedia. (He clasps Cash's shoulder.) A fellow scholar."
      - "DEE: (from the pot, not turning) The barber in Humble Pie is blind."
      - "PRATT: (not listening, happy) A fellow scholar."
    effects: {cover: 5, loyalty: {chr_pratt: 1}}
  - key: b
    label: "Ask about the stew."
    tag: deflect
    line: "CASH: Dee. Is that a different stew?"
    reply:
      - "DEE: It's a celebration stew."
      - "CASH: What's different about it?"
      - "DEE: (handing him a bowl, and looking straight at him for the first time all night) I'm celebrating."
      - "PRATT: (writing) 'Asked... about... the stew.' (beat) That's what you always do, Cash. When you don't want to talk. I'm putting that in the book too."
    effects: {cover: 0, flags_set: [pratt_price_list]}
  - key: c
    label: "\"I used to be rich.\""
    tag: half_truth
    line: "CASH: (staring into the fire) I used to be rich, Pratt. For about a week. Won a hand of cards in Grand Terminus. Bought a swan."
    reply:
      - "PRATT: (enchanted) You bought a SWAN."
      - "CASH: Four hundred dollars. Melted by Tuesday."
      - "PRATT: (laughing until he has to lie down) An ICE swan! He bought an ICE swan!"
      - "(Every head at the fire turns. Pratt tells it. It gets better each time. By the third telling it is a swan made of diamonds and Cash gave it to an orphan. Cash lets him.)"
    effects: {cover: 5, flags_set: [pratt_swan_story]}
    condition: "cover >= 40"
```

**[The twins strike up. AMOS on fiddle, ABSALOM on harmonica.]**

> **AMOS & ABSALOM:** *(singing)* He robbed a great house where the silver was kept, / and the lady of the manor just stood there and wept.
> **AMOS:** She didn't weep.
> **ABSALOM:** She looked like she wanted to.

**[CASH, at the edge of the firelight, takes the two halves of a clay horse out of his pocket and
looks at them. Then he puts them away.]**

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Not at the back stair (or strongroom) by the first shell (10:00) | Fail: "The fireworks went off. So did the guests. The silver stayed." Restart at Part 5 (the dance) with the clock at 9:30. |
| Fuse lit before shell 1 or after shell 5 | Fail: "Two hundred people heard that." Restart at Part 8. |
| Lasso struggle lost (Tuttle meter full, QTE failed) | **Plunketted.** This is a story fail with a joke: the card reads "PLUNKETTED (AUTUMN HARVEST)". The Courtesy escape variant plays (the car is parked at Harrowgate Hall's private station; Pomfrey: "Sir. I heard you were in the house. I've laid out the *other* evening clothes."). Then restart at Part 7. |
| Landau loses all six hampers during the chase | Fail: "Mabel's going to have a lovely silver service." Restart at Part 9. |
| Any guest, servant or agent killed | Fail: "That's not how you rob your mother." Restart at last checkpoint. (Firearms are holstered inside the house; drawing one indoors before Part 9 is blocked: "Not in the house." The prompt is in Grisewood's voice.) |

## Optional and ambient lines
- **BISHOP TREADGOLD** (if Cash serves him): "You remind me of a baby I christened. Screamed in perfect time with the Quadrille. I always said he'd be a musician. Or a tyrant."
- **SIR TANCRED HYTHE-VENNING** (proposing his sixth toast): "To the harvest! To the Harrowgates! To this tray! Very good tray, waiter. Is it yours? To his tray!"
- **MERRIAM GRISBY-TOYE** (gossip, to anyone): "They say the heir's been seen in a circus." / "They say the Acting Chairman has never once been surprised." / "They say that waiter has very good bones. I say it too. I'm saying it now."
- **EMRYS DAUBNEY** (first violin, if Cash lingers by the gallery): "Requests? No requests. We play the Quadrille. We always play the Quadrille. Mrs. Harrowgate asked for it tonight particularly. I don't know why. She never does."
- **OSBORNE QUALE** (if his meter fills): "Mrs. Abernethy! The new waiter's folding napkins into *swans*." **MRS. ABERNETHY:** "Then send him to fold the bishop's."
- **BRIDIE** (if Cash returns to the kitchen): "Your friend the cook has put cayenne in my gravy. *(beat)* It is better. I will kill her." / **DEE** (same visit): "Your cook puts nutmeg in nothing. It's unnatural. I like her."
- **CORNY** (cloakroom, asleep on a pile of furs; if woken): "Nothing to report. Some coats."
- **ELPHICK** (the night footman, on duty at the gallery doors tonight, asleep on his feet with a candle; announces in his sleep): "The quail... is served." / "Lady Pennywhistle... and some of her dogs." / *(if Cash passes within 2 m)* "The young master... is carrying a tray." *(Nobody pays any attention. Elphick has been announcing things in his sleep for nine years.)*
- **OSBORNE** (if the player straightened the old master's portrait in `ch2_below_stairs`): "Somebody straightened Mr. Cornelius's portrait in the gallery. Mr. Grisewood says it wasn't him. Nobody in this house straightens anything without Mr. Grisewood."
- **KITTY MARSH** (housemaid, if `hall_ghost_rumour`, to another maid on the stairs): "Mrs. Coyle saw a plate empty itself. *Lamb.* Ghosts don't eat lamb. Unless it's *his* ghost. He'd eat lamb."
- **WREN** (if approached; he never moves from the punch bowl until Part 10): "Good evening. Do give my regards to the catering firm. I hear it was founded this week." / "No, no, carry on. I'm off duty until ten. Then I'm on duty, but I shan't enjoy it."
- **HEN** (over the wall, at intervals, to Cash if he passes a terrace window): "Two Plunketts by the fountain. One has a cake." / "Woman in blue silk with a rope under her shawl. She's not a guest. She's a *hunter*."
- **LADY PENNYWHISTLE** (if Cash passes her again): "Waiter! Gawain has been sick in the Acting Chairman's hat. I thought you should be the first to know."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Inspection posture (refined / rough) | -2 / 0 | |
| Grisewood greeting: cornflour / Calloway / fix collar / silence | +5 / -2 / -5 / 0 | |
| Three plates (refined / rough) | -2 / 0 | |
| Grisewood's tray reaching Cash in earshot of gang ("Master Cornelius") | -10 each | |
| `[DISMISS]` seen by gang | -2 each | |
| The key on display near gang | -2 per second (max -6) | |
| Motto Latin (refined / rough) | -5 / 0 | |
| Pratt sees the portrait (unless blamed: "I stole it") | -10 / 0 | |
| Dance Habit Check, Pratt watching (refined / rough) | -2 / 0 | |
| Clementine says "Cornelius" near Pratt; Corny's "Yes?" decoy | -10, then +10 | |
| Have we met: no madam / corner / kiss hand | +2 / +5 / -10 | 0 / 0 / +2 |
| Correspondence: take / leave / ask her to run | | 0 / 0 / +2 |
| Wage box: leave / take | | +5 / -5 |
| Pratt's list: researched / stew / ice swan | +5 / 0 / +5 | |
| Killing anyone | (fail) | |

## Rewards
- **Harrowgate silver:** $4,200 to the camp ledger (fenced in `ch2_a_civic_donation`; the actual cash
  depends on that mission). Cash's share is recorded but not paid until fenced.
- **Harrowgate heirloom rifle** (`weapon_heirloom_lever_rifle`; gunplay agent assigns base model,
  suggested basis: an 1873-pattern lever rifle in presentation grade). Unlocks **engraving and custom
  parts** at gunsmiths. **Cover item:** carrying it into camp uncovered is a slip (-5) every time a gang
  member inspects weapons ("That's got a *crest* on it." "Bought it off a dead Prussian."). A **rifle
  wrap** (sacking, $1 at any general store) hides it.
- **Clay Horse (broken)** (Cover item, -5 if found; can be mended by Ottilie Brandt in Adequate for
  $0 and one line of dialogue, side content).
- If `winnie_correspondence`: **Thaddeus's Correspondence** (key item; read in camp at night for six
  short collectible letters; one mentions "Fed. Marshal T. Bligh, civic donation, $20,000"; one
  mentions "Superintendent Coldwell, Ironside, retained for property clearance". This is the first
  thread of the Consolidation Ledger plot; Wren references it in `ch6_tea_with_wren`).
- If `hall_wage_box_taken`: $640.
- Collectibles: **Tilley's Plate No. 14**; Wren's Itinerary, page 4 (found on the punch table):
  *"7:40 Mr. H. arrives (kitchen door). 8:15 Mr. H. presents mustard. 9:45 Mrs. H.: 'Have we met?' (I
  had to leave the room.) 10:00 Fireworks. 10:01 Mrs. T. commences. 10:04 Mrs. T. concludes. 10:09
  Mr. T.H. and Mr. Coldwell on the terrace. Note: inform Mrs. Plunkett. Note: this is no longer a
  recovery."*; Honoria's Week 213 letter (if `mother_writes_more`).
- Flags set: `clementine_at_ball` (optional), `thaddeus_saw_cash`, `ironside_engaged`,
  `winnie_ally` (always, from any correspondence option), plus choice flags above.

## Notes for builders
- **Social stealth** is a new system; this mission is its showcase. The ballroom must feel *crowded*:
  target 120 or more NPC figures, most on waltz or mingle loops. Named NPCs carry meters; generic guests
  carry none. The tray is the core verb: pick up from servery, "offer" to a guest (they take a glass;
  some say a line), and hold to blend.
- **Grisewood** should be pathed to find Cash from anywhere in the house within ~40 s of his meter
  filling. Make him slightly too fast. He must never be harmable; melee on him produces "Sir." and a
  polite step back (shared with Pomfrey's rule).
- **Honoria's suspicion meter** is a deliberate joke: show it at exactly 50% all night and never animate
  it. If QA reports it as a bug, it's not.
- **The dance** reuses the Habit Check prompt style, but on a beat. Keep the timing window generous
  (~180 ms); the drift steering is where the skill is. Pug count increases by one per restart (cap 11).
- **The price gag** is four scripted breakages triggered by proximity; the fourth (the clay horse) is in
  the Long Gallery and must always fire on the route to the strongroom, even with zero dead ends. Do not
  play music under it.
- **Fireworks:** the shells are a timed sequence (one every ~2.5 s, 12 shells). The blast must be audible
  to the player but the crowd does not react if it lands between shells 3 and 5.
- **Chase:** Plunkett carriages use the systemic Tuttle-team behaviours, mounted. No lethal damage is
  possible from either side; agents are knocked flat and bounce back up with a wave. Plunkett carriages
  that lose a wheel spin into poplars at low speed; nobody is hurt.
- **Inside the house, weapons are holstered** by script until Part 9. Lettie's roof shots are scripted
  "asleep on the stair" knockdowns (rock salt; she says so if asked: "Salt. It's a party.").
- The Part 10 terrace scene is the first time the player sees Coldwell. Play it with no music.
- **Dependencies on earlier Chapter 2 missions:** `mother_*` and `mother_writes_more`, the three
  `ball_dead_end_*` flags, the three `strongroom_*` flags, `ate_bridies_plate`, `hall_ghost_rumour`,
  `kitty_thinks_burglar`. All are set in `ch2_casing_the_hall` and `ch2_below_stairs`.
