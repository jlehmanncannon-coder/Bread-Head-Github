# ch5_mild_peril: Mild Peril

| Field | Value |
|---|---|
| Chapter | 5, outline mission 1 of 8 (chapter opener) |
| Giver | the Captain |
| Start | the mouth of the Gullet (slot canyon), the Scorch; ends at Mild Peril hideout |
| Prerequisites | `ch4_down_the_mountain` (Chapter 4 complete) |
| Unlocks | `ch5_fort_contrition`; Mild Peril camp; Last Resort as a free-roam hub (shops, spa exterior, bank exterior) |
| Gang present | the Captain, Cash, Lettie, Hen, Pratt, Dee, Deacon (on the chuck wagon, slowed), Nell, Rufus, Amos, Absalom, Corny, Old Wick, Sergeant. Absent: the pair captured in the Glory Hole (`cave_saved`). |
| Teaches / showcases | canyon traversal (rope ladders, a slot canyon on horseback, a natural arch), camp set-up and the three Mild Peril camp upgrades (vault, lookout, spring), social |
| Length | 15 to 20 minutes |
| Reason to exist | Lands the gang somewhere hot and hopeless after the cold of Chapter 4, shows the two empty bedrolls, and puts the words "Harrowgate Savings & Trust" in the Captain's mouth so that every scene after this one is a countdown. Plants the coffee can. |
| Best laugh | Wick: "I dug this canyon." Hen: "With what?" Wick: "Patience." |

## Location: Mild Peril
A box canyon at the end of a 900 m slot canyon called **the Gullet**, 14 km west of Last Resort. Inside:
the ruins of a one-street mining settlement built into the canyon wall (abandoned after a flash flood of,
per the town ledger, "mild severity"). The sign at the top of the street still stands: **MILD PERIL.
"Some risk."** Features: a cave with an iron door (**the Vault**), a chimney of rock with a ladder to the
rim (**the Lookout**), a fern-lined pool under an overhang (**the Spring**), and a flat red rock the
size of a dinner table that the Captain claims at once for maps. The way in is a natural sandstone arch
over the Gullet's last bend, which Wick calls the Bridge of Moderate Concern.

---

## Part 1: The Gullet

**[FADE IN. The Scorch at noon. White sky. A long shot of the gang's wagons, small as toys, crawling
across a red flat toward a crack in a mesa wall. Heat shimmer. A sad fiddle, played by somebody who is
very hot.]**

**TITLE CARD:** *Chapter Five. Dry Spell.*

**[CLOSER. The gang rides in silence. Two horses are on lead reins with empty saddles. Nobody looks at
them. The CAPTAIN rides at the front with her spyglass up, looking at a crack in the rock that is
about thirty metres away and needs no spyglass.]**

> **CAPTAIN:** There. The Gullet. Wick swears there's a hideout at the end.
> **WICK:** *(from the chuck wagon, beside Dee)* —and that's why you never trust a Prussian with a shovel. *(beat)* What?
> **HEN:** The hideout, Wick.
> **WICK:** Mild Peril. Best hideout in the Territory. Nobody's found me there in forty years.
> **HEN:** Has anybody looked?
> **WICK:** Not once. That's how good it is.

### 1. Ride the Gullet
- Objective: **Lead the wagons through the Gullet.** Cash rides point. The slot narrows to 2.4 m;
  wagons scrape both walls. Teach the slow-walk horse gait (hold `[WALK]`) and leading a horse on foot
  through the two tightest bends.
- Hazards: a rockfall at bend three (scripted, avoidable), a dry waterfall where the wagons must be
  winched up on Wick's "old winch", which is a rope tied round a rock. Cash and Nell rig it.
- Ambient on the ride:
  > **NELL:** Two point four metres. I measured with the wagon. The wagon's two point three nine.
  > **RUFUS:** *(slapping his neck)* Something bit me. *(examining it)* Lizard. Little fella. *(cheerfully)* First lizard. Got horses, goose, snake, two horses. Never had a lizard.
  > **DEACON:** *(from the wagon bed, pale but talking)* That reminds me of a man I knew who was bit by a lizard...
  > **LETTIE:** Is it you?
  > **DEACON:** It's always going to be me, Lettie. Let me have the lizard.
  > **PRATT:** *(fanning himself with his hat)* As the Romans said: *in vino, veritas*. In the heat, also veritas. The veritas is I'm dying.
- `[HABIT CHECK: refined ("In vino veritas is about wine, Pratt. Heat would be in aestu.") / rough (say nothing; fan yourself) | -5, witness chr_pratt]`
  > If refined: **PRATT:** *(slowly lowering the hat)* *Aestu*. *(He writes it on his cuff.)* Where do you even get an *aestu*, Cash?
  > **CASH:** Prison. Very hot prison.

### 2. The Bridge of Moderate Concern
**[The Gullet opens. A sandstone arch spans the last bend thirty metres up. Beyond it, a box canyon:
green ferns, a crumbling street of adobe and plank built into the wall, a tilted sign.]**

> **WICK:** *(with enormous satisfaction)* Mild Peril.
> **CAPTAIN:** It's beautiful, Wick.
> **WICK:** I dug it.
> **HEN:** The canyon.
> **WICK:** I dug this canyon.
> **HEN:** With what?
> **WICK:** Patience.

- Objective: **Climb to the arch and drop the rope ladder.** (Traversal tutorial: handholds, a short
  ledge shimmy, a rope ladder bolted under the arch by someone "mildly" long ago.) From the arch, the
  player can see the whole hideout and, 14 km east through a notch, the white dome of the **Last Resort
  Grand Thermal Spa** catching the sun. Cash stops on the arch and looks at it a beat too long.
- If Hen is with the player on the arch (she follows by default):
  > **HEN:** That's a spa.
  > **CASH:** Is it.
  > **HEN:** You looked at it like a man looks at a house he used to live in.
  > **CASH:** I looked at it like a man who's hot.
  > **HEN:** *(beat)* Mm.

---

## Part 2: Making camp

**[The wagons roll into the canyon. Mrs. Doyle Catherine, the Shire, stops in the shade and refuses to
go further, which is how the gang decides where the camp is.]**

### 3. Set up Mild Peril (three camp jobs, any order)
Camp upgrades unlock as each job is done. The player picks the order; gang members comment.

**a) The Spring (with Dee).** Find the water. Dee leads Cash along the canyon wall to the fern pool.
> **DEE:** Water. Good. Taste it.
> **CASH:** *(sips from a cupped hand; pauses)* Iron. A little sulphur. Cold, so it's coming from deep. It's good water.
> **DEE:** *(watching him)* You talk about water like the man at the hotel talked about wine.
> **CASH:** What man?
> **DEE:** A man I used to cook for. He was very rich and very rude and he could tell you which hill the grapes grew on. *(She fills her pot.)* Taste the stew later. Tell me which hill.
- If `flag(dee_knows)`: Dee adds, quietly, not looking at him: "You can stop sipping like that when it's only me."
- Unlocks: **Spring** camp upgrade (free bathing; removes **Scrubbed** status; also lets Biscuit be
  washed, which is a Cover hazard the game will now remind you of).

**b) The Vault (with the Captain and Wick).** A cave with an iron door in the canyon wall.
> **WICK:** The Vault. Built it myself, for the gold from the '49 job.
> **CAPTAIN:** Which '49 job?
> **WICK:** *The* '49 job. Combination's my birthday.
> **CAPTAIN:** What's your birthday, Wick?
> **WICK:** *(long pause)* Spring.
- Objective: **Open the Vault.** It's a three-dial lock (systems: lockpicking). The answer is printed
  on the inside of the door, which can be read through a crack: *"IF FOUND, COMBINATION IS 18-49-00. —W."*
- Inside: a camp stash slot, two crates of very old dynamite (Goldie will want them; they are
  "sweating", which is bad), and a framed newspaper clipping on the wall: **"OUTLAW 'WICK' AND GANG
  DIG CANYON; LAWMEN 'BAFFLED', 'IMPRESSED'."** (Collectible; confirms nothing in dialogue.)
- Unlocks: **Vault** camp upgrade (secure stash; money stored here is safe from camp raids).

**c) The Lookout (with Hen).** Climb the rock chimney to the rim. Hen sets a spyglass on a tripod.
> **HEN:** You can see Last Resort. And the road. And the stockade south of it. *(She hands him the glass.)* Fort Contrition. Marshal's.
- **[INSERT, spyglass: Fort Contrition, a desert stockade of adobe and timber. In the yard, tiny
  figures. One very large one, or two small ones, depending on `cave_saved`.]**
  - If `cave_saved == 'virgil_goldie'` (Hob and Pip are inside): Cash sees a big man in the yard brushing a fort mule. Next to him, a small figure doing a bow, badly, to a guard.
  - If `cave_saved == 'hob_pip'` (Virgil and Goldie are inside): Cash sees a woman in the yard waving both hands at a guard, eight fingers. A second figure in a cell window, writing.
> **HEN:** They're alive.
> **CASH:** They're alive.
> **HEN:** That's the good news. *(beat)* The bad news is a hill.
- Unlocks: **Lookout** camp upgrade (Hen warns of posses, Ironside and agency teams approaching camp
  in free roam; barks such as "Two Plunketts on the Gullet road. One has a parasol." only fire if
  `in_the_know(chr_hen)`).

### 4. The empty bedrolls
**[Evening. The fire. Dee's stew. As the gang settles, the CAPTAIN unrolls two extra bedrolls and lays
them out by the fire, side by side, neat, with the blankets turned down. Nobody says anything. She
goes back to her rock. This plays completely straight. Hold on the empty bedrolls for four seconds.
Then SERGEANT walks over, turns round three times, and lies down on one of them.]**

> **DEACON:** *(quietly)* He's keeping it warm.

---

## Part 3: Step Eleven

### 5. The map rock
**[Night. The CAPTAIN stands at the flat red rock with a lantern. On it: a hand-drawn map of Last
Resort, three tin cups, a sugar lump, and a cartridge. The gang gathers.]**

> **CAPTAIN:** Children. We have been robbed of two of our own. We will get them back. That's Step Ten, and it's tomorrow.
> **GANG:** *(without enthusiasm)* Step Ten.
> **CAPTAIN:** And then. *(She sets down the cartridge on the map.)* Step Eleven. The last job.
> **NELL:** We say that every time.
> **CAPTAIN:** This time I'm saying it with a capital L. *(She taps the map.)* After the Gilded Comet, the H.T. moved the Consolidation fund off the rails. They didn't want it on a train any more. I can't think why.
> **RUFUS:** *(proudly)* Because of us.
> **CAPTAIN:** Because of us. They moved it here. Last Resort. A town with one spa, one hotel, nine people, and the biggest vault south of the mountains. *(She lifts her chin.)* The Harrowgate Savings and Trust.

`[HABIT CHECK: refined (flinch at the name, as if someone stepped on a family grave) / rough (spit in the dirt) | resolved by the choice below; the choice is timed and defaults to the refined reaction]`

```choice
id: ch5_mild_peril.savings_and_trust
prompt: "CAPTAIN: The Harrowgate Savings and Trust."
witnesses: [chr_captain, chr_lettie, chr_hen, chr_pratt, chr_dee, chr_deacon, chr_nell, chr_rufus, chr_amos, chr_absalom, chr_corny, chr_wick]
timer_s: 3
default: a
options:
  - key: a
    label: "(Flinch.)"
    tag: refined
    line: "(CASH flinches. A small, involuntary straightening, like a man hearing his full name in church.)"
    reply:
      - "HEN: (not looking up) You flinched."
      - "CASH: Heat."
      - "HEN: It's night."
      - "CASH: Leftover heat."
      - "CORNY: (helpfully, from his bedroll) It's very well insulated, the desert. Certainly."
    effects: {cover: -5}
  - key: b
    label: "Spit."
    tag: rough
    line: "(CASH spits in the dirt. It is not a good spit. It is a spit performed by a man who has read about spitting.)"
    reply:
      - "CAPTAIN: (approving) That's the spirit."
      - "RUFUS: Got a bit on your boot, Cash."
      - "CASH: Meant to."
    effects: {cover: 2}
  - key: c
    label: "Banks are where money sleeps."
    tag: deflect
    line: "CASH: (low, grave, to the fire) Banks are where the money sleeps."
    reply:
      - "(A pause. The fire crackles.)"
      - "PRATT: (scrambling for a pencil) Say that again."
      - "CASH: I'd rather not."
      - "PRATT: (writing) 'Banks... are where... the money... sleeps.' That's going on my stone."
      - "LETTIE: Where's yours going, then?"
      - "PRATT: On the money. Sleeping. With it."
    effects: {cover: 0, flags_set: [banks_where_money_sleeps]}
```

> **CAPTAIN:** We go in quiet. Pratt's found that the spa next door has steam tunnels. Steam tunnels go under things. Banks are things.
> **PRATT:** I have a brochure. *(He unfolds a faded handbill: "LAST RESORT GRAND THERMAL SPA. Restorative Waters. Recently Restored. Please Come.")* It says "please". I've never seen a business say "please". They must be desperate. Desperate people are my favourite people to help.
> **CAPTAIN:** And after this, children... *(Her voice drops. Everyone leans in without meaning to.)* ...after this we buy back the land. Not take. *Buy.* With a receipt. I want them to have to *sign* for it.
> **DEACON:** *(softly)* Thorne's Crossing.
> **CAPTAIN:** *(a beat; she doesn't look at him)* All of it, Deacon. Every farm on the list.

```choice
id: ch5_mild_peril.the_list
prompt: "CAPTAIN: Every farm on the list."
witnesses: [chr_captain, chr_lettie, chr_hen, chr_pratt, chr_deacon, chr_corny]
options:
  - key: a
    label: "\"How much is a farm?\""
    tag: half_truth
    line: "CASH: How much does a farm cost? Roughly."
    reply:
      - "CAPTAIN: More than you've ever held, son."
      - "CASH: (to the fire, honestly) That's true."
      - "LETTIE: (laughing) He can't tell a nickel from a dime, Captain. Ask him what a farm costs, he'll say 'a horse'."
    effects: {cover: 5}
  - key: b
    label: "\"Step Eleven.\""
    tag: kind
    line: "CASH: (with real enthusiasm, the first in Grim Particulars history) Step Eleven."
    reply:
      - "(Silence. Everyone looks at him.)"
      - "CAPTAIN: (touched, suspicious) ...That was nearly enthusiastic."
      - "GANG: (catching it, a little) Step Eleven."
      - "CAPTAIN: (blinking) Well. Well, now."
    effects: {cover: 0, loyalty: {chr_captain: 2}, flags_set: [step_eleven_enthusiasm]}
  - key: c
    label: "\"What if it goes wrong?\""
    line: "CASH: What if it goes wrong?"
    reply:
      - "CAPTAIN: Then it goes wrong together. That's the only promise in the Plan."
      - "WICK: Every job goes wrong. I knew a fella robbed a bank in '51. Went perfect. Worst day of his life."
      - "HEN: Why?"
      - "WICK: Nobody believed him."
    effects: {cover: 0, flags_set: [cash_warned_last_job]}
```

---

## Part 4: Night at the spring

### 6. The coffee can
**[Late. The camp asleep. If the player walks to the spring, they find the CAPTAIN sitting on a rock
by the pool, a dented coffee can between her boots. She is counting coins into it by moonlight. She
hears Cash and doesn't hide it.]**

> **CAPTAIN:** Can't sleep?
> **CASH:** Too quiet.
> **CAPTAIN:** *(dropping a coin in; it clinks)* Rainy-day money.
> **CASH:** It hasn't rained here in three years.
> **CAPTAIN:** Then it's a very long rainy day. *(She puts the lid on.)* Go to bed, Cash. Tomorrow we get our people back.

- Flag set: `saw_coffee_can` (pays off at the trial in `ch5_the_long_ride`).
- If the player instead looks inside the can when she's gone to bed: Prompt `[LOOK]`; she took it with
  her. On the rock, a paper scrap with a sum on it: **$412.** Below it, in pencil, a much bigger number,
  crossed out several times.

### 7. Hen at the spring (conditional)
`condition: flag(hen_ask_in_spring)` (Cash answered "Ask me in the spring" in `ch4_snow_tracks`).

**[As the Captain leaves, HEN is sitting on the far side of the pool, in the dark, where she has
clearly been the whole time.]**

> **HEN:** This is a spring.
> **CASH:** *(closing his eyes)* Hen.
> **HEN:** You said ask you in the spring. *(She points at the water.)* Spring.
> **CASH:** I meant the season.
> **HEN:** I know what you meant. I'm asking anyway.

```choice
id: ch5_mild_peril.hen_spring
prompt: "HEN: I'm asking anyway."
witnesses: [chr_hen]
condition: "flag(hen_ask_in_spring)"
options:
  - key: a
    label: "Tell her."
    tag: confess
    line: "CASH: (sitting down on the rock, very tired) My name is Cornelius Harrowgate. The bank is my family's. The gold in it is, technically, some of it, mine. I'd rather die than go and get it."
    reply:
      - "HEN: (a long time) Took you long enough."
      - "CASH: You knew."
      - "HEN: Your boots. First week. (beat) Thank you for saying it, though. It's different, said."
      - "HEN: Don't go in that bank, Cash. Somebody in there will know your face."
      - "CASH: I have to go in. If I don't, they'll know something's wrong."
      - "HEN: Something is wrong."
    effects: {cover: 0, flags_set: [hen_in_the_know, hen_told_at_spring], loyalty: {chr_hen: 3}}
  - key: b
    label: "\"Ask me in the fall.\""
    tag: deflect
    line: "CASH: Ask me in the fall."
    reply:
      - "HEN: (standing, brushing off her knees) There's nothing to fall here. No leaves."
      - "CASH: Then I'm safe."
      - "HEN: (walking away) That's what you think the word means."
    effects: {cover: 2, loyalty: {chr_hen: -1}, flags_set: [hen_asked_twice]}
  - key: c
    label: "Blame the water."
    tag: blame
    line: "CASH: I didn't say spring. I said 'string'. Ask me in the string."
    reply:
      - "HEN: (a very long look)"
      - "HEN: That's the worst one you've ever done."
      - "CASH: I know."
      - "HEN: (almost smiling) I'll give it a five. Out of a hundred."
    effects: {cover: 5, loyalty: {chr_hen: -2}, flags_set: [hen_asked_twice]}
```
- `hen_in_the_know` sets Hen In the Know (bible 6.1) with no Hard Questions encounter; Cover is not
  reset (she was already the member most likely to trigger one).

**Mission complete.** Free roam: Mild Peril camp and Last Resort hub open. `ch5_fort_contrition`
available at the map rock.

---

## Fail conditions
| Trigger | Result |
|---|---|
| A wagon is lost at the dry waterfall winch (rope breaks after 3 bad pulls) | Fail: "Mild Peril became moderate." Restart at Objective 1 checkpoint (dry waterfall). |
| Cash falls from the arch (traversal) | Standard checkpoint at the foot of the ladder. |

## Optional and ambient lines
- **WICK** (at the sign, if the player reads it): "Some risk. I wrote that. They wanted 'Considerable Risk'. I said nobody'd move here."
- **NELL** (at the dry waterfall): "If we had a locomotive we could just go *through* the mesa." **LETTIE:** "We don't have a locomotive." **NELL:** *(sadly)* We never have a locomotive.
- **RUFUS** (camp, night 1): "Lizard bite's gone a bit purple. Purple's a royal colour. So that's something."
- **PRATT** (camp, reading his brochure): "'Hydrotherapy'. *Hydro*, water. *Therapy*, from the Latin *therapeus*, 'a man who charges you'."
- **AMOS / ABSALOM** (by the fire, trying to start a new verse): **AMOS:** "Out in the Scorch where the—" **ABSALOM:** "Nothing rhymes with Scorch." **AMOS:** "Porch." **ABSALOM:** "There's no porch." **AMOS:** "There's a *torch*." **ABSALOM:** "We're not singing about a torch, Amos."
- **CORNY** (on watch, the first night): "Nothing to report. Some lizards. One bit Rufus. I've noted it."
- **DEACON** (to Cash, if the player sits by him): "Desert's honest. It's trying to kill you and it tells you so. Better than some places."
- **SERGEANT** (if the player is near the empty bedrolls at night): he is asleep on Hob's (or Virgil's) bedroll, holding a slipper that is not Hob's (or Virgil's). Cash takes it. Nobody sees. This time.

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: correcting "in vino veritas" | -5 (refined) / 0 | |
| Savings & Trust: flinch / spit / "where the money sleeps" | -5 / +2 / 0 | |
| The list: "How much is a farm?" / "Step Eleven." / "What if it goes wrong?" | +5 / 0 / 0 | |
| Hen at the spring: tell her / "ask me in the fall" / "string" | 0 (Hen In the Know) / +2 / +5 | |
| Clean Biscuit in camp (systemic, now possible at the spring) | -2 (systems) | |

## Rewards
- Mild Peril camp with three upgrades: **Spring**, **Vault**, **Lookout**.
- Collectible: *"OUTLAW 'WICK' AND GANG DIG CANYON"* clipping (Old Wick's collection, see `jokes.md`).
- Collectible: Last Resort Grand Thermal Spa brochure (Pratt drops a spare).
- Last Resort fast-travel point; shops open (gunsmith, general store, telegraph, undertaker).

## Notes for builders
- **Ch4 flag dependencies:** reads `cave_saved` (`'hob_pip'` | `'virgil_goldie'`) and
  `hen_ask_in_spring` (set by the "Ask me in the spring" option in `ch4_snow_tracks`). If the Chapter 4
  scripter names that flag differently, alias it.
- The two lead-rein horses in the opening are the captured pair's horses (Turnip Augustine is always
  one if Hob was captured).
- The view from the arch to the spa dome is the first sightline to the chapter's climax: keep that
  notch clear in the world layout.
- Sergeant on the empty bedroll is a hard-scripted animation; do not let systemic dog AI override it.
- The coffee can scene is optional (player must walk to the spring between 22:00 and 02:00 on the
  first night). If missed, the trial line that references it falls back to the default (see
  `ch5_the_long_ride`).

## New named characters in this mission
None (canon cast only).
