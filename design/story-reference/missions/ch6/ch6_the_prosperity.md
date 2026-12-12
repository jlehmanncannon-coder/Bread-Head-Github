# ch6_the_prosperity: The Prosperity

| Field | Value |
|---|---|
| Chapter | 6, mission 4 |
| Giver | Winifred "Winnie" Harrowgate (with Wren, if `wren_alliance`) |
| Start | Teeny's flatboat in the bayou channel off Bonehead Bar, night |
| Prerequisites | `ch6_bottomfeeders` |
| Unlocks | `ch6_rain_check` (Thursday, in the rain) |
| Gang present | none. Allies: Winnie, Teeny Ruddock (boat), Corny (lookout on the flatboat). Distraction: Lady Clementine Ashbury if `romance_clementine`, otherwise Agent Barty Finch. |
| Teaches | **riverboat stealth** (three decks, crew patrols, steam cover), **paddle-wheel traversal** (timed climbing on a turning wheel), **social stealth in evening dress** (the first mission where refined Habit Checks are the *safe* answer) |
| Length | 25 to 35 minutes |
| Reason to exist | Gets the Consolidation Ledger into Cash's hands, shows the villain at home, and lets the player hear Virgil sell the gang a second time. |
| Best laugh | Thaddeus, to Virgil: "Vice-President of Relocations. It's a real title. I made it this morning." |

## Location: the *Prosperity*
An Ironside sternwheeler, 70 m, three decks, painted Ironside grey with H.T. maroon trim. Thaddeus's
floating office for his branch-line tour.
- **Lower (boiler) deck:** firebox, two boilers, wood and coal bunkers, stokers, steam. Open sides.
- **Main deck:** the **card salon** (chandeliers, six brag tables, a bar), the purser's office, the
  galley and service pantry, a private dining room at the stern.
- **Texas deck:** staterooms, including the **Chairman's stateroom**; the pilot house above.
- **Stern:** the paddle wheel, 8 m across, 18 buckets, turning at 11 revolutions a minute while
  moored to keep station against the current (it's showing off).
- Crew: 16 Ironside guards in shifts, 6 stokers, 3 stewards, a dealer per table, the captain (never
  seen; always "in the pilot house").

---

## Opening

**[Evening, Crawdad Landing. The mail packet ties up. Down the gangplank, carrying a valise in each
hand and wearing sensible boots, comes WINNIE HARROWGATE. She sees CASH, muddy, bearded, holding a
crawfish trap. She puts down the valises.]**

> **WINNIE:** Cornelius.
> **CASH:** Winnie.
> **WINNIE:** You look like a Tuesday.
> **CASH:** You look exactly the same.
> **WINNIE:** I am exactly the same. That's my whole problem. *(She opens a valise. It's full of paper.)* I've brought Father's travel itinerary. Also his correspondence, his tailor's bills, and a timetable of the Gulf and Lesser Western that has nothing to do with anything. I panicked and stole everything.
> **CASH:** You stole from your father.
> **WINNIE:** You robbed your mother's house. We're a very well-adjusted family.

**[On Teeny's flatboat, later. Lantern. OPHELIA's deck plan unrolled. WINNIE reads from the itinerary,
in her father's hand.]**

> **WINNIE:** "Thursday. *Prosperity* moored Bonehead Bar for coaling. Nine o'clock: cards, salon, with the delegation from the Gulf and Lesser Western. Ten o'clock: Mr. Stokes. Relocations. Ten-thirty: bed." *(beat)* He writes his itinerary in the same hand as his ledger. Neither has any adjectives.
> **CASH:** Where's the Ledger?
> **WINNIE:** Chained to his secretary. Mr. Ormsby-Lyle. Father doesn't trust safes. He says safes are for people who can't afford a man.

> *(If `wren_alliance`)* **WREN** *(standing on the bank, having arrived without a sound)*: Mr. Ormsby-Lyle retires at nine-fifteen, sir. He sleeps very soundly. He is the only man on that boat who naps.
> **CORNY:** *(quietly, with feeling)* Lucky man.

**Wardrobe:** Winnie's second valise holds a set of her father's spare evening tails. They are two
sizes too large. Cash puts them on (outfit swap; the player keeps them as **Uncle's Tails**).
> **WINNIE:** You're the only man in the Territory who looks *relieved* to put on evening dress.
> **CASH:** *(adjusting the cuffs, which come to his knuckles)* I didn't think I'd ever want to again.
> **WINNIE:** Do you?
> **CASH:** *(honestly)* It's very comfortable, Winnie. That's what nobody tells you.

---

## Objectives

### 1. The distraction
- Teeny poles the flatboat into the shadow of a cypress 60 m off the *Prosperity*'s stern. The
  distraction begins on the main deck gangway, in view.

**Branch A: `romance_clementine`.**
**[LADY CLEMENTINE ASHBURY strides up the gangway in a riding habit and a bandolier, dragging a
trussed and indignant Bottomfeeder (TEENY's cousin, who volunteered) on a rope.]**
> **CLEMENTINE:** *(to the Ironside guard)* Bounty. Bayou pirate. Wanted in three parishes and one convent. I'll want my money and a receipt, and I'll want them from a man with a better moustache than yours.
> **GUARD:** Ma'am, this is a private vessel—
> **CLEMENTINE:** *(a torrent of filthy French, delivered with total composure)*
> **GUARD:** *(who did not understand a word and is now very frightened)* I'll get the purser.
> **CLEMENTINE:** Get everyone. *(She glances, once, toward the dark water where Cash is.)* Particularly the ones with eyes.
- Guards converge on the gangway for 4 minutes (an on-screen timer: *Distraction*). Every guard
  that walks to the gangway leaves a patrol route open.

**Branch B: no romance.**
**[AGENT BARTY FINCH, in a striped deckhand's shirt and a false beard that is mostly on one side,
coils a rope on the main deck with enormous concentration.]**
> **IRONSIDE DECK BOSS (JORY BRACK):** You. New?
> **BARTY:** I am not Agent Finch. I am a local deckhand.
> **BRACK:** *(peering)* You were a cactus. At Adequate. I put my hand on you.
> **BARTY:** *(stiffly)* A great many cactuses look alike, sir.
> **BRACK:** *(shouting)* PLUNKETT! It's the CACTUS!
> **BARTY:** *(dropping the rope and running, delighted)* It's working!
- Barty leads half the deck guards on a chase around the main deck for 4 minutes (same timer). His
  barks carry across the water: "I am a local mop!" / "I am a local life ring!" / "I am a local man
  jumping in the river!" *(splash)*

### 2. Climb the paddle wheel
- Swim (or pole, with Teeny) to the stern. The wheel turns. Each bucket rises out of the water and
  over the top in about 5.5 seconds.
- **Traversal:** `[GRAB]` a rising bucket, ride it up, `[JUMP]` to the next handhold on the wheel
  housing at the top of the arc, then onto the main-deck stern rail. Miss the timing and you go over
  the top and down the other side into the water (restart from the water, no damage).
- Winnie calls timing from the flatboat (subtitles; audible to Cash only at close range in-world, but
  always shown):
  > **WINNIE:** Eleven revolutions a minute, eighteen buckets: three point oh three seconds a bucket, five and a half from the waterline to the top. Grab the one with the dent. The dent's on every bucket. Grab *a* dent.
  > **WINNIE** *(if he goes over)*: That's the problem with a wheel, Cornelius. It keeps going.

### 3. The boiler deck
- The stern rail drops Cash onto the boiler deck (the main-deck rail is watched). Steam vents every
  8 s give 2 s of visual cover. Stokers are not combatants; Ironside guards are.
- **The stoker.** At the coal bunker, a big grey-haired stoker, **LEMUEL ARCHER**, turns with a shovel
  and sees him. Tails, beard, dripping.

> **LEMUEL:** You're not a guest.
> **CASH:** I'm a very wet guest.
> **LEMUEL:** Guests don't come up the wheel.

```choice
id: ch6_the_prosperity.stoker
prompt: "LEMUEL: Guests don't come up the wheel."
witnesses: []
timer_s: 6
default: b
options:
  - key: a
    label: "Knock him out."
    tag: rough
    line: "(CASH steps in fast and lays him out with one punch. He catches him on the way down and lowers him onto the coal.)"
    reply:
      - "(LEMUEL, out cold, snores.)"
      - "CASH: (quietly) Sorry."
    effects: {flags_set: [stoker_knocked_out]}
  - key: b
    label: "Ask about Deacon Moss."
    tag: kind
    line: "CASH: You laid track before this. Your back says so. Did you know a man called Ezekiel Moss? They call him Deacon."
    reply:
      - "LEMUEL: (slowly lowering the shovel) Deacon Moss. Big Lonesome, the seventies. Rail fell on him at Coffin Bend."
      - "CASH: He's a friend of mine."
      - "LEMUEL: He sat at the back of every room. Even the tent. (beat) He alive?"
      - "CASH: He's alive."
      - "LEMUEL: (turning back to the bunker, shovelling) I didn't see a wet man. Stair's behind the second boiler. Third step squeals."
    effects: {honor: 2, flags_set: [stoker_knew_deacon]}
  - key: c
    label: "Bribe him."
    condition: "money_usd >= 0.4"
    line: "CASH: (holding out forty cents) For your trouble."
    reply:
      - "LEMUEL: (looking at the coins) Forty cents."
      - "CASH: It's all I've got. I worked a day for it."
      - "LEMUEL: (taking a nickel, pushing the rest back) That's a stoker's nickel. Keep your day. Stair's behind the second boiler."
    effects: {money_usd: -0.05}
```

### 4. The card salon (social stealth)
- Up the stair (avoid the third step, or it squeals and a guard investigates) into the service
  pantry, then out into the **card salon**. Chandeliers. Six tables. The Gulf and Lesser Western
  delegation. Planters. A string trio. Ironside guards at each door.
- **Mechanic: social stealth, reversed.** In tails, Cash can walk the salon openly if he behaves like
  a guest. Guards and stewards have *Suspicion* cones; rough behaviour fills them, refined behaviour
  empties them. For five chapters the upbringing was the danger. Here it is the disguise.
- Three Habit Checks fire as he crosses the room. Refined is now the safe answer.
  - `[HABIT CHECK: refined (accept a glass from a steward's tray without looking at the steward) / rough (thank the steward and ask his name) | 0]` Rough: the steward, **DABNEY LUSK**, is so startled to be thanked that he stares after Cash (suspicion +).
  - `[HABIT CHECK: refined (bow to a delegate's wife who nods at him) / rough (nod back) | 0]` Rough: "Who was *that*? He nodded at me like a *farmer*."
  - `[HABIT CHECK: refined (correct the trio's tempo with a small, pained gesture) / rough (let it go) | 0]` Refined: the trio, chastened, slows to the proper tempo. The leader mouths "thank you". Suspicion drops to zero for 20 s.
- **Optional: the deed.** At table four, a farmer in his only suit, **EPHRAIM TULLY** of Humble Pie, is
  playing brag against the house for his own mortgage, which lies on the table in a Harrowgate
  Savings and Trust envelope. He is losing. Cash can sit in (`[SIT]`; a short Tell Brag hand: the
  house dealer has three tells, which Cash reads using Ophelia's lessons).
  > **EPHRAIM:** *(as Cash sits)* Mister, I wouldn't. They always win.
  > **CASH:** *(arranging his cards by suit, then by rank, on purpose)* I know. I've seen the books.
  - Win: the envelope goes back to Ephraim. **EPHRAIM:** *(holding it in both hands)* "That's my farm.
    That's my whole farm in an envelope." Honor +3. (Dabney the steward quietly brings Ephraim a
    brandy on the house, and Cash a nod.)
  - Lose: Ephraim loses the deed anyway; no penalty but the line: "...Thank you for trying, mister.
    Nobody's ever tried."

### 5. The Chairman's stateroom
- Texas deck via the grand stair (two guards; social stealth continues) or via the outside gallery
  (stealth; four guards on patrol; takedowns available).
- The stateroom. Lamplight. Polished brass. On a chaise, asleep, **CRISPIN ORMSBY-LYLE**, Thaddeus's
  private secretary: thin, forty, an ink-stained cuff, a steel bracelet on his left wrist chained to a
  black dispatch box. The box is stamped in gilt: *CONSOLIDATION. PRIVATE.* Crispin is snoring very
  softly. He has a sleep mask embroidered *DO NOT WAKE FOR ANYTHING UNDER A MILLION*.

```choice
id: ch6_the_prosperity.secretary
prompt: "The Ledger is chained to a sleeping secretary."
witnesses: []
options:
  - key: a
    label: "Pick the lock."
    line: "(CASH kneels and starts on the bracelet with a hairpin from Winnie's valise.)"
    reply:
      - "(Lockpick minigame, 3 pins. Each failed pin: Crispin murmurs in his sleep. Three fails: he wakes; go to option c's lines.)"
      - "CRISPIN: (murmuring, asleep) ...the four o'clock to Humble Pie is to be discontinued... with regret... no regret..."
      - "(The bracelet opens. CASH lifts the box. CRISPIN sighs and rolls over, lighter.)"
    effects: {flags_set: [ledger_stolen]}
  - key: b
    label: "Take the secretary too."
    tag: rough
    line: "(CASH lifts the entire sleeping secretary, chaise cushion and all, over his shoulder.)"
    reply:
      - "CRISPIN: (waking, upside down, very calm) Ah. Is this a kidnapping?"
      - "CASH: It's a delivery."
      - "CRISPIN: (resigned) Of course it is. Everything is. Mind the box, it bruises."
    effects: {flags_set: [ledger_stolen, crispin_taken]}
  - key: c
    label: "Wake him and ask."
    tag: refined
    line: "CASH: (a hand on his shoulder, gently) Mr. Ormsby-Lyle. I'm so sorry to wake you. I've come for the Ledger."
    reply:
      - "CRISPIN: (lifting the mask, looking at him, then at the tails) You're the nephew."
      - "CASH: I'm the nephew."
      - "CRISPIN: (holding out his chained wrist) Key's in my left shoe. I've wanted somebody to take this for four years, sir. Do you know what it's like, sleeping chained to four hundred farms?"
      - "CASH: No."
      - "CRISPIN: (lying back down, pulling the mask over his eyes) It's heavy. Close the door on your way out. If anyone asks, I fought you."
    effects: {honor: 2, flags_set: [ledger_stolen, crispin_cooperated]}
```

### 6. The private dining room
- The way back to the stern passes the service pantry behind the private dining room. Through the
  dumbwaiter hatch: voices. Prompt: `[LISTEN]`. The camera moves to the hatch's crack.

**[THADDEUS HARROWGATE, beautifully dressed, at the head of a table laid for two, peeling a pear with a
silver knife. Across from him, in a new suit that doesn't fit, VIRGIL STOKES, with a ledger of his own
open beside his plate.]**

> **THADDEUS:** Mr. Stokes, I want you to know how much the company values you.
> **VIRGIL:** How much?
> **THADDEUS:** *(smiling)* You'll be Vice-President of Relocations. It's a real title. I made it this morning.
> **VIRGIL:** *(writing it down)* What does it pay?
> **THADDEUS:** Three thousand a year, a desk, and a door with your name on it in gilt.
> **VIRGIL:** *(not looking up)* Gilt is a cost. Who pays for the gilt?
> **THADDEUS:** *(delighted)* You see? That's why I hired you. Nobody on my Board has asked me who pays for anything in nine years.

> **THADDEUS:** Your former colleagues.
> **VIRGIL:** The Grim Particulars.
> **THADDEUS:** I can never remember the name. It sounds like a firm of undertakers.
> **VIRGIL:** It was the Captain's first speech. Somebody wrote it on a flag.

```choice
id: ch6_the_prosperity.overhear
prompt: "Thaddeus and Virgil, through the hatch."
witnesses: []
options:
  - key: a
    label: "Reveal yourself now."
    tag: rough
    line: "(CASH kicks open the pantry door and steps into the dining room in his uncle's evening tails, holding his uncle's Ledger.)"
    reply:
      - "THADDEUS: (not even standing) Cornelius! You look dreadful. Is that my coat?"
      - "CASH: It's two sizes too big."
      - "THADDEUS: It's tailored for a man of substance. Sit. Have a pear."
      - "VIRGIL: (frozen, pen in the air) Cash."
      - "CASH: Virgil. Four dollars short?"
      - "VIRGIL: (very quietly) Not any more."
      - "THADDEUS: (ringing a small silver bell) I'm not a villain, Cornelius. I'm a spreadsheet. Villains have feelings. (to the door) Gentlemen. My nephew is leaving with something of mine."
    effects: {flags_set: [prosperity_loud]}
    goto: loud_escape
  - key: b
    label: "Listen to the end."
    line: "(CASH stays at the hatch. He doesn't breathe.)"
    reply:
      - "THADDEUS: Where are they, Mr. Stokes?"
      - "VIRGIL: (turning his ledger round) Stiltwater. A stilt village in the deep swamp, east of the Gullet. Old fishing camp. They've been there two weeks. Fourteen souls, a dog, eleven horses on a raft barge."
      - "THADDEUS: And they can't be reached?"
      - "VIRGIL: Not at low water. The bar at the lagoon mouth draws eighteen inches. Your launches draw three feet. (beat) It's going to rain Thursday. By Friday night the water'll be up a yard."
      - "THADDEUS: (peeling the pear in one long ribbon) Then Superintendent Coldwell goes in Friday night. Clear it."
      - "VIRGIL: (a pause that is very nearly a feeling) They'll want to know who told."
      - "THADDEUS: Nobody will be left to want anything, Mr. Stokes. That's what clearing means. (He offers a slice of pear on the knife.) Pear?"
      - "VIRGIL: (after a long moment, taking it) ...Thank you."
    effects: {flags_set: [heard_stiltwater]}
```

### 7a. Quiet exit (option b)
- Back through the pantry, down the squealing stair (avoid the third step), out along the boiler deck
  in steam cover, and over the stern into the water. If `crispin_taken`, Crispin swims beside him,
  holding the box above his head: "I was captain of swimming at Saint Somebody's. It's the only thing
  I've ever been captain of."
- Teeny hauls Cash onto the flatboat. They drift away into the dark. Nobody aboard the *Prosperity*
  notices until Crispin's alarm clock rings at six.

### 7b. Loud escape (option a; label `loud_escape`)
- Ironside guards pour into the dining room. Thaddeus continues peeling his pear, unbothered,
  throughout. Fight back through the pantry and the card salon (guests dive under tables; the string
  trio keeps playing, faster; Ephraim Tully, if his deed was won, trips a guard with his chair).
- Out onto the main deck. Jump to Teeny's flatboat (or into the water and swim). **Boat chase:** two
  Ironside launches pursue through the channels off Bonehead Bar. Teeny poles; Cash shoots. Winnie
  shouts navigation. If `bottomfeeders_fair`, Ophelia's people throw a fishing net across the channel
  behind them and the lead launch fouls its screw in it.
- If `wren_alliance`: as the second launch closes, **AGENT QUIET** rises out of the shallows ahead of
  it holding the net cannon. *(card, held up as the launch passes)* "MR. QUIET REGRETS THE
  INCONVENIENCE." *(The launch is netted, bow to stern.)*
- Thaddeus, at the rail as they escape, calls after them, not loudly: "Do write to your mother,
  Cornelius! She worries!"
- Consequence of `prosperity_loud`: Cash did **not** hear the target. `heard_stiltwater` stays false.
  In `ch6_stiltwater` Hen brings the warning instead.

### 8. Page four
**[The flatboat, an hour later, moored under moss. Lantern. WINNIE opens the dispatch box. Inside, a
fat book bound in black, every page in Thaddeus's tiny precise hand. She turns pages fast, like a
woman who reads ledgers for pleasure. She stops.]**

> **WINNIE:** Page four. Thorne's Crossing. *(She reads, flatly.)* "Parcel 118. Mortgage called, eleven hundred dollars. Line laid. Obstruction, sentimental, one. Removed."
> **CASH:** *(very quietly)* That's her husband.
> **WINNIE:** *(closing the book)* He wrote the grave in as an obstruction. *(beat)* He wrote it in pencil, Cornelius. So he could rub it out if anyone asked.

**[A long silence. The straight beat. Frogs. Then CORNY, from the stern, where he has been sitting up
watching the water all night:]**

> **CORNY:** Nothing to report. *(beat)* Some herons. One of them is Barty.

- If `heard_stiltwater`:
  > **CASH:** Friday night. When the water's up.
  > **WINNIE:** *(looking at the sky; clouds over the moon)* It's going to rain Thursday. *(beat)* Will they let you help?
  > **CASH:** No.
  > **WINNIE:** Will you help anyway?
  > **CASH:** *(a long pause)* I've got till Friday.

**Mission complete.**

---

## Fail conditions
- Raising a full alarm before the Ledger is taken (any guard's suspicion cone completes, or a body is
  found): the mission continues as the loud escape but the dispatch box is still in the stateroom;
  the player must fight to it. (Not a fail; a harder path.)
- Cash killed: standard death; checkpoint at the stateroom or the dining room.
- Losing the Ledger in the water (loud escape, if Cash is knocked overboard while carrying it and
  doesn't recover it in 30 s): fail. Restart at the last checkpoint.

## Optional and ambient lines
- **DABNEY LUSK** *(steward, to Cash, if thanked)*: "Sir. Nobody says thank you on this boat. I'm going
  to have to sit down."
- **PLANTER** *(at a table)*: "I lost my cotton gin here last year. I've come back for the atmosphere."
- **DELEGATE** *(Gulf and Lesser Western)*: "Harrowgate's nephew? They say he's a train robber now.
  Imagine. A Harrowgate doing honest work."
- **IRONSIDE GUARD** *(patrol, Texas deck)*: "Superintendent says no Plunketts aboard." / "What if
  they're in disguise?" / "Have you SEEN their disguises?"
- **CLEMENTINE** *(branch A, on the gangway as Cash slips past behind her, without turning)*: "You
  still walk like a man being announced, Cornelius." *(beat)* "I've missed it."
- **WINNIE** *(on the flatboat, reading Father's correspondence)*: "He's written to his tailor four
  times this month and to me once. The tailor got the longer letters."

## Cover / honor / Trust

| Event | Trust | Honor |
|---|---|---|
| No-kill run (no Ironside deaths) | | +5 |
| Stoker: knock out / Deacon / bribe | | 0 / +2 / 0 |
| Secretary: pick / take / wake | | 0 / 0 / +2 |
| Winning Ephraim's deed back | | +3 |
| Killing Ironside men | | -2 each (standard) |
| Habit Checks in the salon (refined is safe here) | 0 | |

No Trust movement: the gang doesn't know he's here. (Pip does not see this one.)

## Rewards
- **The Consolidation Ledger** (key item; `ledger_stolen`). Readable in the inventory: 412 pages,
  each a farm or a branch line. Selected pages are readable as collectibles (page 4, Thorne's
  Crossing; page 211, a branch line closed "for want of sufficient vulgarity"; page 412, blank except
  for the heading *Grand Terminus, Phase III*).
- **Uncle's Tails** (outfit; evening dress, two sizes too big; the gang will recognise it as evening
  dress, which no longer matters in the same way).
- Ephraim Tully's thanks (if won): side encounter in Buttermilk Valley later.
- Flags: `heard_stiltwater` or `prosperity_loud`; `crispin_taken` / `crispin_cooperated`;
  `stoker_knew_deacon`.

## Notes for builders
- The social-stealth inversion is the mission's design point. Suspicion cones and Habit Check outcomes
  should reuse the Cover-era systems with the sign reversed: here a refined action *lowers* guard
  suspicion.
- Thaddeus never raises his voice, never stands, and never stops peeling the pear in the loud branch.
  The pear peel is a single continuous ribbon; animators: it must not break.
- If `crispin_taken`, Crispin stays at Crawdad Landing for the rest of the chapter (ambient: he takes
  a job weighing crawfish for Tallulah, who says he's "very accurate and very sad") and appears in
  Chapter 7 as a witness if Ch7 writers want him.
- Page four is the chapter's second straight beat. No music. Corny's line undercuts it gently and only
  after a full four seconds.

## New named characters (this mission)
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_crispin` | Crispin Ormsby-Lyle | Thaddeus's private secretary, chained to the Ledger | Mudcat Bayou / the *Prosperity* (later Crawdad Landing) | exhausted, precise, polite to kidnappers; sleeps in a mask; speaks timetable cancellations in his sleep | `ch6_the_prosperity` |
| `chr_lemuel` | Lemuel Archer | stoker on the *Prosperity*, ex-H.T. track layer | Mudcat Bayou / the *Prosperity* boiler deck | big, slow, grey; knew Deacon at Coffin Bend; gives directions instead of trouble | `ch6_the_prosperity` |
| `chr_jory_brack` | Jory Brack | Ironside deck boss on the *Prosperity* | Mudcat Bayou / the *Prosperity* | barking, suspicious, remembers every Barty disguise because he once touched the cactus | `ch6_the_prosperity` |
| `chr_dabney` | Dabney Lusk | salon steward on the *Prosperity* | Mudcat Bayou / the *Prosperity* | whispery, formal, undone by being thanked | `ch6_the_prosperity` |
| `chr_ephraim` | Ephraim Tully | farmer from Humble Pie gambling for his own mortgage | Buttermilk Valley (met aboard the *Prosperity*) | plain, tired, Sunday suit; "they always win" | `ch6_the_prosperity` |
