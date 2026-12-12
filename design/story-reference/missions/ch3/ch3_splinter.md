# ch3_splinter: Splinter

| Field | Value |
|---|---|
| Chapter | 3, mission 1 (of the 10 outlined in `plot.md`) |
| Giver | Hob Gallagher |
| Start | Sawdust Hollow camp at dawn (chapter opening); then the Lumber Days fair on Splinter's green, by the millpond |
| Prerequisites | `ch2_orchard_fire` (chapter start) |
| Unlocks | `ch3_company_town` (Deacon, next morning) and `ch3_flume_ride` (fires when the player next rides near the flume after `ch3_company_town`) |
| Gang on the job | Hob (saw partner), Pip (supposed to mind the horses; minds the log-rolling instead), Pratt (running a book on Cash), Dee (at camp, with Deacon) |
| Teaches / showcases | three fair minigames: **axe throw** (aim with arc and wind), **two-man saw** (rhythm), **log rolling** (balance); Splinter as the chapter hub; social |
| Length | 18 to 24 minutes |
| Reason to exist | Opens the chapter on a wounded gang that needs money it can't steal fast enough, and shows that the upbringing Cash hides (twelve years of dancing lessons) is a superpower on a spinning log. |
| Best laugh | Ingeborg: "Where'd you learn feet like that?" Cash: "Fights." Ingeborg: "What kind?" Cash: "...Cotillions." |

**State carried in:** Deacon is wounded (`ch2_orchard_fire`), `dee_knows` is set. Cover is whatever the
player left Chapter 2 with. The gang is short of everything: horses are tired, the chuck wagon lost a
wheel, Virgil's strongbox is "light", and Dee's needle and thread have done all they can.

## Locations
- **Sawdust Hollow:** an abandoned logging camp in a bowl of giant conifers, 3 km north-west of Splinter.
  Bunkhouse with half a roof (Deacon's sickroom), cookhouse (Dee's), a rusted log deck, a dry flume
  stub, a narrow-gauge spur that runs past camp to the H.T. logging yard (see `ch3_footplate`).
  Corny's lookout is a stump the size of a dinner table.
- **Splinter:** a company town on a millpond. Town-line sign: SPLINTER. "Mind your hands." The great
  water-driven sawmill (later `ch3_sawmill`) dominates the east bank. Everything is made of wood,
  including the fire bucket.
- **The Lumber Days green:** bunting, a grandstand of fresh planks that weeps sap, an axe-throw range,
  sawing horses, and the millpond with a log-rolling course roped off on it.

---

## Opening cutscene: the Whisperpines

**[Title card, white on black: CHAPTER THREE. TALL TIMBER.]**

**[Dawn. Fog in the trees, trunks wide as houses, the gang's wagons small and dirty among them. No fiddle.
No harmonica. Hooves on needles make no sound at all.]**

> **NARRATION (title card):** The Whisperpines. Trees older than the railroad. Older than money.
> The railroad is working on that.

**[Sawdust Hollow. The CAPTAIN walks the empty bunkhouse with her spyglass shut. HOB leads horses to the
old corral and tests every rail with his hand before he trusts it. In the half-roofed sickroom, DEACON
lies on a cot with his shoulder bound. DEE sits beside him with a basin.]**

> **DEACON:** *(eyes shut)* That reminds me of a man I knew. Got shot in an orchard.
> **DEE:** Don't.
> **DEACON:** Fine fella. Brave. Handsome, for his age.
> **DEE:** *(wringing a cloth)* Ezekiel. Save it for when you've got blood to spare.

**[CASH in the doorway. Dee comes out to him and lowers her voice.]**

> **DEE:** I got the ball out. I can't get the fever out. He needs a real sawbones, with real medicine, by tomorrow night.
> **CASH:** Then we get one.
> **DEE:** With what? Virgil's box rattles.
> **VIRGIL:** *(from his crate, not looking up)* It doesn't rattle. Rattling would mean there's something in it.

**[HOB walks up holding a handbill, very gently, the way he holds a foal's hoof.]**

> **HOB:** Friend. Look here.

**[INSERT: the handbill. SPLINTER LUMBER DAYS. AXE! SAW! BIRLING! Grand Purse $40 for the Champion
Log-Roller. Entrance 50 cents. "Courtesy of H.T. Splinter Lumber Division. Mind Your Hands."]**

> **HOB:** Doctor in town takes real money. Fair pays real money. I figure we win it.
> **CASH:** Rob the fair.
> **HOB:** No, friend. Win it. *(beat)* Loggers'll remember who robbed their fair. They'll remember who won it, too. Different kind of remembering.
> **CAPTAIN:** *(from the bunkhouse step)* Hob's right. We're new here, children. We need the town before we need its money. Go and win. *(to Cash)* And don't show off.

## Objectives

### 1. Ride to Splinter with Hob and Pip
- 3 km ride through old growth. Hob talks to the trees ("Morning, friend.") and gives the first
  Whisperpines lore beats (systems hooks: the fog lowers sight lines in this region).
- **PIP** rides double behind Hob, talking.
> **PIP:** What's birling?
> **HOB:** Log rolling. Two folks on a floating log. Spin it with your feet. First one in the water loses.
> **PIP:** Cash'll win that. Cash never falls in anything.
> **CASH:** I fell in a bath once.
> **PIP:** *(delighted)* Whose?
> **CASH:** Not this again.

### 2. Register (social)
**[The green. The grandstand is full of loggers in red flannel and their families. A brass horn plays a
tune that may be a march. THURLOW BIGSBY, Master of Ceremonies, in a sash, shouts through a megaphone
made from a hollowed branch.]**

> **THURLOW:** Fifty cents a contest, gentlemen and ladies, and a lifetime of being talked about! Axe at ten! Saw at eleven! Birling when the pond's warm, which it never is!

- At the entry table, Thurlow takes names in a ledger.
> **THURLOW:** Name?
> **CASH:** Calloway.
> **THURLOW:** First name?
> **CASH:** Cash.
> **THURLOW:** *(writing)* Real name?
> **CASH:** ...That is my real name.
> **THURLOW:** Nobody's real name is Cash. My real name's Thurlow and I'd change it tomorrow if a man would let me.
- **Paying the fee.** Cash has coins (or Hob gives him a handful). The UI asks the player to pick 50 cents
  from a palm of mixed coins (the coin-picker from `ch1_penny_ante`).
  - Correct: Thurlow: "Exact. A man of business."
  - Wrong: Thurlow: "That's a nickel, friend. A nickel and a button." HOB quietly pays. (Cover -2 if
    Pip sees, which he does: "Cash can't count money. It's his whole thing.")

**[In the grandstand, a large, delighted woman in a straw hat with a pine-cone hatband is taking notes on
a score card. It is AGENT MABEL TUTTLE, off duty, scouting. She waves at Cash with the card. He looks
away so fast his hat moves.]**

> **PRATT:** *(appearing at Cash's shoulder with a chalk board)* Who's the lady with the numbers?
> **CASH:** No idea.
> **PRATT:** She's scoring you. You haven't done anything yet. She gave you a nine for *walking*.
- Pratt is running a book. His board reads: CALLOWAY, AXE 3 TO 1. SAW 2 TO 1. BIRLING 9 TO 1 ("He's never
  stood on a log, gentlemen, I've seen him stand on a porch and it was touch and go").

### 3. The axe throw (minigame)
- Five throws at a target at 6 m, then 9 m. Aim reticle has an arc; a wind flag shows drift (systems:
  share the thrown-object arc with hatchets and dynamite).
- Rival: **CALVIN "NOTCH" PRUITT**, 22, the reigning axe champion, who carves a notch in the target's
  frame for every bullseye and has nearly run out of frame.
> **NOTCH:** You throw a hatchet before, mister?
> **CASH:** Not at anything that couldn't move.
> **NOTCH:** *(squinting)* That's a no, isn't it. That's a no dressed up.
- `[HABIT CHECK: refined (take a fencer's stance and salute the target with the axe) / rough (just throw) | -2, witnesses: Hob, Pip]`
> If refined: **NOTCH:** Did you just bow to a stump? **CASH:** It's a big stump. **HOB:** *(kindly)* He's polite to everything, friend.
- Result lines:
  - Beat Notch: **NOTCH:** "Huh. Fair. *(he carves a notch in Cash's side of the frame)* You get one. Don't get used to it."
  - Lose: **NOTCH:** "Ten years I've been throwing. You've been throwing ten minutes. Don't feel bad. Feel *informed*."
- Prize: $3 for a win (enough to keep the morning honest; the real money is the birling).

### 4. The two-man saw with Hob (rhythm minigame)
- A 1.2 m pine log, a crosscut saw, two men. Rhythm prompt: pull on Hob's beat, never push. Hob sets the
  tempo by humming; the player matches. Six cuts against the clock and against a pair of Swedish
  brothers who do not speak (systems: they're generic, unnamed).
- **HOB's coaching lines** (one per beat window, with variations on misses):
  - "Pull, friend. Don't push. Saw's like a horse. Push it and it sulks."
  - "Easy. She's telling you where she wants to go."
  - (miss) "You're fighting her. Nobody wins a fight with a saw."
  - (streak) "There it is. There it is. You feel that?"
- **The waltz gag, first beat.** When the player hits eight beats in a row, Cash, unbidden, starts
  counting under his breath: "One two three, one two three." Hob's humming, without either noticing,
  turns into three-four time. The saw sings.
> **HOB:** *(after, wiping his brow, puzzled)* That was the best cut I ever made. What were you counting?
```choice
id: ch3_splinter.counting
prompt: "HOB: What were you counting?"
witnesses: [chr_hob, chr_pip]
options:
  - key: a
    label: "Teeth on the saw."
    tag: blame
    line: "CASH: Teeth. On the saw. Keeps me steady."
    reply:
      - "HOB: (looking at the saw, which has eighty teeth) You only got to three."
      - "CASH: Then I start over."
      - "HOB: Huh. That's a good way to count. I'll tell Turnip."
    effects: {cover: 5}
  - key: b
    label: "A tune my mother liked."
    tag: half_truth
    line: "CASH: Tune my mother liked. Goes in threes."
    reply:
      - "HOB: (soft) My ma sang in threes. Hymns, mostly. Slow ones."
      - "PIP: Was it a dancing tune? Can I learn it?"
      - "CASH: No."
      - "PIP: (already counting) One two three, one two three..."
    effects: {cover: -2, flags_set: [pip_learning_waltz]}
  - key: c
    label: "[Shrug. Sharpen the saw.]"
    tag: deflect
    line: "(CASH takes the file from Hob's belt and starts dressing the saw teeth, very correctly, as if somebody once paid a man to show him how.)"
    reply:
      - "HOB: (watching) ...Where'd you learn to set a saw?"
      - "CASH: Watched a fella."
      - "HOB: You watched a good fella."
    effects: {}
```
- Prize: $5 if they beat the brothers (split; Hob gives Cash his half and Cash gives it back; Hob gives
  it back; this happens twice; Hob keeps it).

### 5. The log rolling (minigame): heats
- **Mechanic:** the player stands on a floating log on the millpond. Left/right inputs control foot
  speed; the log's spin and the opponent's spin fight each other. A balance arc shows lean. Stopping the
  log dead (a "check") and reversing it are the advanced moves. Two heats against generic loggers, then
  the final.
- Cash is naturally excellent: his balance arc is half the normal width of wobble. **Builders:** this
  is the story reason for an easy minigame. Make the heats a little too easy, on purpose.
- **Fontcourt does not speak here.** This is a different teacher. On the first perfect check, a new,
  brief voice-only line from Cash's childhood dancing master (unnamed; credited as DANCING MASTER, V.O.;
  one line only, never recurs):
> **DANCING MASTER (V.O.):** *(thin, exasperated)* And the *lady* is not a barrel, Master Cornelius.
- **Crowd barks during heats** (loggers, unnamed):
  - "Look at his feet! Look at his feet go!"
  - "He's not rolling it, he's *escorting* it."
  - "Fella moves like he's being paid by the step."
- **Mabel** (from the grandstand, holding up a card that reads 9.5): "Deportment!"

### 6. The final: Ingeborg "Undertow" Lund
**[The crowd hushes. INGEBORG LUND, 38, champion birler of the Whisperpines eleven years running, walks
onto the dock in caulked boots. She does not wave. The loggers take their hats off. Pip takes his off,
then puts it back on, then takes it off again.]**

> **THURLOW:** Ladies and gentlemen! Undefeated since the year the mill burned! The only woman ever to roll a log *up* a waterfall! Ingeborg "Undertow" Lund!
> **INGEBORG:** *(to Cash, as they step onto the log)* I watched your heats.
> **CASH:** And?
> **INGEBORG:** Where'd you learn feet like that?

```choice
id: ch3_splinter.feet
prompt: "INGEBORG: Where'd you learn feet like that?"
witnesses: [chr_hob, chr_pip, chr_pratt]
timer_s: 6
default: a
options:
  - key: a
    label: "Fights."
    tag: half_truth
    line: "CASH: Fights."
    reply:
      - "INGEBORG: What kind?"
      - "CASH: (a long pause in which he cannot think of a lie) ...Cotillions."
      - "INGEBORG: (nodding, gravely) I've heard those are rough."
      - "CASH: You have no idea."
      - "PRATT: (from the bank, to his customers) Cotillion. That's a sort of French knife fight."
    effects: {cover: 5, flags_set: [cotillion_fights]}
  - key: b
    label: "River drives. Back east."
    tag: blame
    line: "CASH: River drives. Back east. Rolled logs all one spring."
    reply:
      - "INGEBORG: Which river?"
      - "CASH: The wet one."
      - "INGEBORG: (a very small smile) That narrows it."
    effects: {cover: 2}
  - key: c
    label: "[Say nothing. Spin the log.]"
    tag: deflect
    line: "(CASH starts the log turning under them both, smooth as a carriage wheel, and says nothing at all.)"
    reply:
      - "INGEBORG: (matching him without looking down) Fine. Feet talk."
    effects: {}
```

- **The final is best of three falls.** Ingeborg's AI uses checks and reversals; on the deciding fall,
  she begins to win. Whatever the player's skill, the final fall arrives at a scripted balance point
  (both on the log, spinning hard, Ingeborg pressing). Time slows, but this is not FOCUS; it is the
  three choices.
- **The waltz step.** The first option is the Habit Check made into a choice: Cash's feet already want
  to do it.

```choice
id: ch3_splinter.final_fall
prompt: "(The log spins. Ingeborg presses. Your feet know a step that would win this.)"
witnesses: [chr_hob, chr_pip, chr_pratt]
options:
  - key: a
    label: "Waltz her into the pond."
    tag: refined
    line: "(CASH lets his feet go: a box step, a turn, a rise and fall, one two three, in perfect time on a spinning log. The brass horn, by accident, falls into three-four with him. INGEBORG, for the first time in eleven years, has no idea what is happening under her, and steps politely into the millpond.)"
    reply:
      - "THURLOW: (megaphone, voice cracking) THE CHAMPION! IS! WET!"
      - "INGEBORG: (surfacing, spitting pond) ...That was a waltz."
      - "CASH: Fight move."
      - "INGEBORG: (treading water, with dignity) It was a good waltz."
      - "MABEL: (from the grandstand, on her feet, holding up a card that reads 10) BRAVO!"
    effects: {cover: -2, money_usd: 40, flags_set: [won_birling, waltzed_on_log]}
  - key: b
    label: "Lose on purpose."
    tag: kind
    line: "(CASH lets his heel slip a fraction. It is the most graceful fall into a millpond anyone in Splinter has ever seen. He goes in like a man who meant it.)"
    reply:
      - "INGEBORG: (looking down at him from the log, not fooled for a second) You let me."
      - "CASH: (in the water) Slipped."
      - "INGEBORG: You slipped like a man stepping off a carriage. (she offers him a hand up) Eleven years. Nobody's ever let me. (beat) I'll remember it."
      - "PRATT: (to his customers, sadly) The house regrets."
    effects: {money_usd: 15, honor: 2, flags_set: [lost_birling_kindly, loggers_friendly]}
  - key: c
    label: "Shoulder her off."
    tag: cruel
    line: "(CASH drops his shoulder into her. It isn't a birling move. It isn't any move. INGEBORG goes into the pond sideways.)"
    reply:
      - "CROWD: (a long, low noise of disapproval, like a forest leaning)"
      - "THURLOW: (megaphone, uncertain) ...The judges... are conferring. (beat) The judges are me. (beat) Winner. I suppose."
      - "INGEBORG: (climbing out, quiet) Hope it was worth forty dollars to you."
      - "HOB: (very softly, to Cash) Friend."
    effects: {honor: -2, money_usd: 40, flags_set: [won_birling, birling_foul], loyalty: {chr_hob: -1}}
```

- **If lost on purpose ($15 only):** at the purse table, Ingeborg drops twenty-five dollars of her own winnings into Hob's hat.
> **INGEBORG:** For your doctor. *(Hob stares)* Whole town knows you've got a man shot. Sorrel told everybody. She tells everybody everything.
> **HOB:** ...Thank you, friend.
> **INGEBORG:** Don't thank me. Come back next year and don't let me.
- Every branch ends with $40 or more in hand for the doctor. (Systems: route the purse, or the purse plus
  Ingeborg's gift, straight to the mission's "doctor's fee" item so the player can't spend it.)

### 7. Fetch the doctor
**[Main street. A narrow office with a sign: DR. P. SORREL. SPLINTERS, SAWS, SUNDRIES. In the window, a
large glass jar full of splinters, with a paper label: 11,406.]**

> **DR. SORREL:** *(not looking up from a logger's palm and a pair of tweezers)* Shot or splinter?
> **CASH:** Shot. Shoulder. Two days.
> **DR. SORREL:** Fever?
> **CASH:** Since last night.
> **DR. SORREL:** Company man?
> **HOB:** No, ma'am.
> **DR. SORREL:** Good. Company men pay in scrip and I can't eat scrip. I've tried. *(she extracts a splinter, holds it to the light, drops it in the jar)* Eleven thousand four hundred and seven. Forty dollars, cash, before I get on a horse.
- Cash pays. Prompt: `[PAY $40]`.
- `[HABIT CHECK: refined (hand over the money folded once, presented, with a slight bow) / rough (push it across the desk) | -2, witness: Hob]`
> If refined: **DR. SORREL:** *(taking it, eyebrow up)* You pay like a man tipping a headwaiter. **CASH:** I've seen it done. **DR. SORREL:** Where? There isn't a headwaiter for four hundred miles.

### 8. Deacon's bedside (camp, evening)
**[Sawdust Hollow. DR. SORREL works by lantern. The gang waits outside the bunkhouse in a ragged half
circle. Nobody talks. She comes out, wiping her hands.]**

> **DR. SORREL:** He'll keep. He'll be slow. He'll complain. *(beat)* Who stitched him?
> **DEE:** Me.
> **DR. SORREL:** Good work. Tight. You've sewn something expensive before.
> **DEE:** *(flat)* Tablecloths.

**[CASH goes in. DEACON is awake, grey, smiling.]**

> **DEACON:** Heard you won.
> **CASH:** *(if he lost on purpose)* Heard wrong.
> **DEACON:** Heard you lost, then. Heard you lost *real nice*. *(beat)* That reminds me of a man I knew. Lost a race on purpose so a boy could win. Boy never knew.
> **CASH:** What happened to the man?
> **DEACON:** Got shot in an orchard. *(he closes his eyes)* I'll tell you the rest. Not now. You'll find out.
- This scene plays straight. No Cover deltas. If `birling_foul`, Deacon's line is instead: "Heard you put a woman in the pond with your shoulder." **CASH:** "For your doctor." **DEACON:** "I know, son. That's why I'm not saying anything else about it." *(He doesn't.)*

### 9. Camp: Pip's new move
**[Night. The campfire. The twins play for the first time since the orchard: slow. PIP stands up on a
log by the fire and does Cash's waltz step, exactly, three times, arms held out for an invisible lady.
He has been practising all afternoon.]**

- Plays only if `waltzed_on_log` or `pip_learning_waltz`. Cover -2 (witnesses: all at the fire).
> **PIP:** This is how Cash beat the champion. One two three, one two three. You gotta hold your arms like there's a lady.
> **GOLDIE:** Why's there a lady?
> **PIP:** For balance.
> **PRATT:** *(slowly, chalk in hand)* That is the *step* of a *waltz*.
> **HEN:** *(not looking up from her knife)* Box step. Rise and fall. Taught.
> **DEE:** *(handing Pip a plate)* Sit down before you fall in the fire with your lady.
- **If Corny is at the fire** (always, this scene): Corny, mildly, before anyone can go on: "My mother did that step at the harvest dance. Everybody did it back east. Certainly." Cover +1 (it isn't much, but it's something). *Builders: this is one of Corny's quiet decoys; don't make a fuss of it. `ch3_corny_on_watch` pays it off.*

**Mission complete.**

---

## Fail conditions
- None for the minigames (losses change prize money and lines; the doctor is always paid, see 6).
- Attacking fairgoers or drawing a gun on the green: Thurlow: "No firearms on the green! This is a *family* fair!" Wanted level rises; mission fails if the doctor's office is shot at.
- Abandoning Splinter before paying the doctor: Hob: "Friend. Deacon." Objective persists.

## Optional and ambient lines
- **THURLOW** (megaphone, between events): "Lost and found: one axe, one boy, one boy's axe. Will the boy come and get his axe." / "Pie tent closing in ten minutes. Pie tent is not closing. I'm told I'm not to say that again."
- **NOTCH** (if Cash beat him, later, at the pie tent): "I'm carving your notch bigger. People need to know it was a real one."
- **INGEBORG** (on the green after the final, any branch): "Birling's not about the log. It's about the other fella's feet. Yours were thinking about somebody else's feet."
- **PRATT** (paying out, if Cash won the birling at 9 to 1): "I took bets *against* you, Cash. I'm going to have to sell a volume. I'll sell 'D'. Nobody needs 'D'."
- **MABEL** (if Cash walks within 5 m of the grandstand): "Lovely to see you, Mr.— *(sees Pip)* —ister. Mister! Generic mister. Carry on! See you *soon*." *(Seeds `ch3_flume_ride`. Agency never blows Cover; she corrects herself.)*
- **Logger children** chasing each other in a box step: "One two three! I'm Cash!" "You can't both be Cash!"
- **Sign on the pie tent:** "PIES 5 CENTS. SCRIP NOT ACCEPTED AT THE FAIR. — Lumber Days Committee." (Seeds `ch3_company_town`.)

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Wrong coins at registration (Pip sees) | -2 | |
| Habit Check: salute the stump (refined) | -2 | |
| Counting: teeth / mother's tune / sharpen | +5 / -2 / 0 | |
| Feet: "Cotillions" / river drives / silence | +5 / +2 / 0 | |
| Final: waltz win / lose on purpose / shoulder | -2 / 0 / 0 | 0 / +2 / -2 |
| Habit Check: paying the doctor (refined) | -2 | |
| Pip's waltz at the fire | -2 | |
| Corny's "back east" decoy | +1 | |

Expected net: -6 to +6.

## Rewards
- $3 to $8 from axe and saw; $40 or $15 (+ Ingeborg's $25) from the birling, which goes to the doctor.
- Deacon recovers slowly through the chapter (Deacon is bedridden until `ch3_receipts`; see `ch3_company_town`).
- Lumber Days minigames (axe throw, saw, birling) unlocked as repeatable activities in Splinter.
- Flags: `won_birling` / `lost_birling_kindly` / `birling_foul`, `loggers_friendly` (used in `ch3_company_town`), `cotillion_fights`.
- Collectible: Lumber Days ribbon ("CHAMPION BIRLER" or "A GOOD SPORT" or "WINNER (DISPUTED)").

## Notes for builders
- The birling log should feel heavy and alive: inertia on the spin, a slight bob, water splash on
  checks. Same physics module can later drive floating logs in `ch3_flume_ride` and `ch3_sawmill`.
- The brass horn falling into three-four time on the waltz option is a music cue (`cue_waltz_accidental`).
  Reuse the Harrowgate Quadrille melody, played badly on one horn.
- Mabel is in the grandstand as set dressing and as a promise. She does not act in this mission.
- The DANCING MASTER V.O. is a one-off; it should not become a second FOCUS voice.
