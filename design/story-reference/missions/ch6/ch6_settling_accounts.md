# ch6_settling_accounts: Settling Accounts

| Field | Value |
|---|---|
| Chapter | 6, mission 9 (chapter finale) |
| Giver | Hen Okafor |
| Start | Stiltwater, afternoon after the vote; then the wreck of the *Good Intentions* in Sorrowless Slough |
| Prerequisites | `ch6_the_vote` |
| Unlocks | Chapter 7 (`ch7_the_big_city`) |
| Gang on the job | Cash, Hen, the Captain. (If `gang_follows_late`: Hen only, the rest arrive at the end.) |
| Teaches | **wreck combat**: tilted floors (sliding, cover that shifts), flooded passages (swimming, breath meter, shooting from the water), fighting up through a ship toward the one dry room |
| Length | 18 to 25 minutes |
| Reason to exist | The traitor, cornered, explains himself the only way he can: in sums. Cash decides what a man is worth, which is the question the whole game asks about Cash. |
| Best laugh | Virgil: "We're four dollars short. It was me. It was always me. I'm sorry. Here." *(hands over four dollars)* |

## Location: the *Good Intentions*
A paddle steamer that sank in Sorrowless Slough twenty years ago and settled on a mudbank with a
30-degree list to starboard. The starboard side is underwater to the main deck; the port side stands
clear. Cypress grows through the hurricane deck.
- **Lower deck:** flooded. Swimmable passages between the engine room and the forward hold.
- **Main deck:** the old saloon, tilted, its chandelier hanging at an angle and swinging when hit; card
  tables slid into one corner; a piano half in the water.
- **Texas deck:** staterooms, mostly dry on the port side.
- **The purser's office:** on the port side of the Texas deck, the highest dry room. Virgil is there.
The wreck's nameboard reads *GOOD INTENTIONS*. Locals say the road to it is paved.

---

## Opening

**[Afternoon. Stiltwater. The gang is packing what the fire left. HEN comes down the ladder from the
net loft with her rifle and saddlebags, already dressed for a ride. She stops beside CASH.]**

> **HEN:** Virgil. *(beat)* Didn't go with Ironside. Rowed south at dawn. Sorrowless Slough. There's a wreck there. He's been fixing it up for months.
> **CASH:** Months?
> **HEN:** Rainy-day money has to live somewhere.

**[The CAPTAIN, behind them, buckling on a gun belt she hasn't worn since the orchard fire.]**

> **CAPTAIN:** I'm coming.
> **HEN:** *(not looking at her)* Yes.
> **CASH:** Captain—
> **CAPTAIN:** He sold us twice, Cash. He sold you once. *(beat)* I'm coming to watch who you are about it.

- If `gang_follows_late`: Hen alone finds Cash on the slough road. **HEN:** "Captain sent me." *(beat)*
  "She didn't. I'm lying. I learned it off you." The Captain arrives at Objective 6 with the gang.

---

## Objectives

### 1. Ride to Sorrowless Slough
- 4 km ride, Cash, Hen and the Captain abreast. Hen reads tracks aloud as they go (systemic tracking
  highlights: scuffed mud, a dropped glove, a receipt).

> **HEN:** Skiff. One man. Light. Rowing badly. *(She leans from the saddle and picks a slip of paper out of the reeds.)* He's leaving receipts.
> **CAPTAIN:** *(taking it, reading)* "Rope, two fathoms, eleven cents. Lamp oil, four cents. Lock, padlock, twenty-two cents." *(beat)* He's itemising his own escape.
> **CASH:** That's Virgil.
> **CAPTAIN:** *(handing it back, quiet)* That *was* Virgil. Every week for six years.

**Ride conversation** (plays if the three ride together for 60 s):
> **CAPTAIN:** He kept our minutes, you know. Since the first meeting. "Present: A. Thorne, E. Moss, V. Stokes. Motion: to rob the railroad. Seconded. Carried." *(beat)* He wrote "carried" like it was the best word he knew.
> **HEN:** It was.
> **CAPTAIN:** He wanted a vice-presidency. *(She laughs, not kindly, not unkindly.)* We'd have given him a title. We'd have called him anything he liked. Nobody asked.

### 2. The wreck
**[The slough opens up. The *Good Intentions* lies on its mudbank, tilted, half drowned, cypress
growing through its decks. A new padlock shines on the main-deck door. Smoke from a single stovepipe
on the Texas deck. And on the port rail, lounging with a rifle, a hired gun in a bowler hat checking a
pocket watch.]**

> **KNOCK HASKINS:** *(calling down, bored)* Mr. Stokes ain't receiving!
> **CAPTAIN:** Who are you?
> **KNOCK:** Knock Haskins. Mr. Stokes pays by the hour. *(checking the watch)* And it's after four, so this is time-and-a-half.

```choice
id: ch6_settling_accounts.knock
prompt: "KNOCK: This is time-and-a-half."
witnesses: [chr_captain, chr_hen]
options:
  - key: a
    label: "Outbid Virgil."
    line: "CASH: What's he paying?"
    reply:
      - "KNOCK: Thirty cents an hour. Forty-five after four."
      - "CASH: (reaching into his pocket; if he has coins, he holds them up; if not, he holds up Dee's silver spoon) I'll give you this for the rest of the day off."
      - "KNOCK: (squinting) ...Is that a hotel spoon?"
      - "CASH: It's a very good hotel."
      - "KNOCK: (pocketing whatever it was, climbing down the far side, walking off into the swamp) Tell Mr. Stokes I resigned. He'll want it in writing. He can bill me."
      - "(Two hired guns remain inside who were not consulted.)"
    effects: {flags_set: [knock_bought_off]}
  - key: b
    label: "Ask him to read his contract."
    tag: refined
    line: "CASH: Did he give you a contract?"
    reply:
      - "KNOCK: (producing it, proudly) Course he did. Mr. Stokes does everything proper."
      - "CASH: Read clause nine."
      - "KNOCK: (reading, lips moving) '...the Contractor shall not be required to engage persons of the surname Harrowgate, the Contractor's rate not being sufficient for such engagement.' (beat) Huh. He put that in."
      - "CASH: He knew I'd come."
      - "KNOCK: (folding the contract) Then I'm not required. (to the wreck) Mr. Stokes! Clause nine! (He walks off.)"
      - "VIRGIL: (from inside, faint, furious) That's a *standard clause*!"
    effects: {honor: 2, flags_set: [knock_clause_nine]}
  - key: c
    label: "Draw."
    tag: rough
    line: "(CASH draws. KNOCK draws. Cash is faster.)"
    reply:
      - "(Cash shoots the rifle out of Knock's hands. Knock looks at his empty hands, then at his watch.)"
      - "KNOCK: That's a quarter-hour. I'm billing him for a quarter-hour. (He sits down on the rail and stays out of it.)"
    effects: {flags_set: [knock_disarmed]}
```

### 3. Into the wreck (wreck combat)
- **Main deck, the saloon.** Floor tilted 30 degrees. Two hired guns (**THE CARVER BROTHERS**,
  unnamed in dialogue, generic hired-gun barks) behind the slid-down card tables on the low side.
  - Mechanics: on tilted floors, crouch-walking is slow; sprinting downhill risks a slide (`[SLIDE]`
    can be used deliberately to cross the room fast, firing). Loose objects (bottles, chairs, the piano
    stool) slide when shot. The **chandelier** hangs at an angle on one chain; shooting the chain drops
    it onto the low side.
  - The Captain fights from the doorway (high side). Hen goes round the outside along the port rail
    and fires in through the windows.
- **Lower deck, flooded.** The stair to the Texas deck is padlocked from above. The only way up is
  through the flooded engine room: dive, swim 25 m under the drowned boilers (breath meter, two air
  pockets), surface in the forward hold, climb the cargo ladder.
  - One hired gun waits in the forward hold with a lantern. Fighting from the water: Cash can fire his
    revolver from chest-deep water (one-handed, slow reload; systems: wet powder chance after 30 s
    submerged).
- **Texas deck.** Staterooms on the port (dry) side, starboard side flooded to the waist. A corridor
  with doors. Virgil has rigged one door with a shotgun on a string (spot the string or take a hit:
  heavy damage, not fatal). The others have notes pinned to them, in Virgil's hand:
  - *"PRIVATE."*
  - *"PRIVATE. I MEAN IT."*
  - *"THIS ONE IS THE SHOTGUN. I AM TELLING YOU BECAUSE IT WOULD BE UNFAIR NOT TO. — V.S."*
  *(The note is on the correct door. Virgil always kept honest books, except the one.)*

**Barks (wreck):**
- **CAPTAIN** *(on the slope)*: "Five years robbing railroads and I never once had to fight uphill on a boat!"
- **HEN:** "Two in the saloon. One under the piano. The piano's not on his side."
- **HIRED GUN:** "Is it the heir? Mr. Stokes said if it's the heir it's double." / "Double what?" / "He didn't say. He said it was in the contract."
- **HIRED GUN** *(sliding downhill)*: "I CAN'T STOP! THE FLOOR WON'T STOP!"
- **CASH** *(surfacing in the hold)*: "Captain, I'm up the forward ladder. Don't shoot the ladder."
- **CAPTAIN:** "I never shoot a ladder, Cash. Step Four."

### 4. The purser's office
**[The last door. No note on it.]**

`[HABIT CHECK: refined (knock) / rough (kick it in) | 0]`
- If **refined**: CASH knocks, twice, politely. From inside, automatically, a clerk's voice: "Come in."
  **CAPTAIN:** *(behind him, under her breath)* "You knocked." **CASH:** "He said come in." 
- If **rough**: the door bangs open. From inside: "There's a *handle*."

**[CASH pushes it open. Late sun through a slanted porthole. A tidy
desk, bolted to the floor, which is tilted, so VIRGIL STOKES sits with one leg braced against the
desk to keep his chair from sliding. His new suit. A lamp. A cashbox. And a ledger, open, his pen in
his hand. A derringer lies beside the ledger. He doesn't pick it up.]**

> **VIRGIL:** *(not looking up)* You're early. I had you at half past five. *(He makes a mark.)*
> **CASH:** Virgil.
> **VIRGIL:** Cash. *(beat)* Cornelius. I don't know what to put in the column.
> **CAPTAIN:** *(in the doorway, gun in hand, very quiet)* Hello, Virgil.

**[VIRGIL looks up for the first time. At the CAPTAIN. Something in his face fails, and he puts it back
very fast.]**

> **VIRGIL:** Captain. *(He closes the ledger.)* I suppose you want an accounting.
> **CAPTAIN:** I wanted the number. At Stiltwater. I asked you.
> **VIRGIL:** I heard you. *(beat)* I'll give you all of them.

**[THE SUMS. VIRGIL speaks fast and flat, reading nothing; he knows them by heart. The camera stays on
him. This is his only big speech in the game; play it straight, and let it be pitiable without
being excused.]**

> **VIRGIL:** Nine years a clerk at the Harrowgate Savings and Trust. Nine dollars a week. Never late. Never wrong. Fired in the first Consolidation with eleven dollars severance, less the cost of the pen. *(beat)* The pen was mine. They charged me for it anyway.
> **VIRGIL:** Six years with the Grim Particulars. I skimmed four percent. Every split. You all knew somebody was. You never asked. I'd have told you. Nobody asked.
> **VIRGIL:** One thousand and ninety-six dollars. *(He pats the cashbox.)* In here. Every cent. I never spent any.
> **CASH:** What was it for?
> **VIRGIL:** *(looking at the Captain)* Thorne's Crossing.

**[Silence. The CAPTAIN's gun lowers an inch.]**

> **VIRGIL:** Eleven hundred dollars. That's what it was called in for. I looked it up when I was still at the bank. I was going to buy it back. Me. Not the Plan, not a Step. Me. I was going to put the deed on your map table one morning and say "We're not four dollars short any more."
> **VIRGIL:** *(to Cash, and the flatness cracks)* And then you walked into a vault with your name on the gold. Six years of four percent. You could have bought it with what was in your *christening silver*. *(beat)* She'd have loved you for it anyway. She already did. Everybody already did. I did the arithmetic. I'm very good at arithmetic.
> **VIRGIL:** So I sold it. All of it. To the only man in the Territory who's ever valued me. *(beat)* At three thousand a year and a door with my name on it in gilt. *(beat)* He wrote you down as an obstruction, Captain. He wrote me down as an asset. I'd never been an asset before.

**[He opens the cashbox. He counts out four silver dollars onto the desk, one at a time. He pushes
them across toward the CAPTAIN.]**

> **VIRGIL:** We're four dollars short. *(beat)* It was me. It was always me. I'm sorry. Here.

**[The CAPTAIN looks at the four dollars for a long time.]**

> **CAPTAIN:** *(not taking them)* You kept the minutes, Virgil.
> **VIRGIL:** I did.
> **CAPTAIN:** "Motion to rob the railroad. Seconded. Carried." *(beat)* You were the second.
> **VIRGIL:** *(very quietly)* I know.

**[He slides the ledger across the desk too. His own book: six years, every split, every skim, and,
in the back, every meeting with Thaddeus's men since Chapter 3, dated, timed, with amounts.]**

> **VIRGIL:** Everything he paid me. Everything he asked. When, where, who was in the room. I keep honest books. It's the only thing I was ever good at. *(beat)* It would hang him. If anybody were to read it out. In a hall. In front of everyone.

### 5. Virgil's fate
**[The CAPTAIN holsters her gun. She steps back to the doorway.]**

> **CAPTAIN:** He sold you once, Cash. He sold us twice. *(beat)* I said I came to watch who you are about it. Go on.

```choice
id: ch6_settling_accounts.virgil
prompt: "CAPTAIN: Go on."
witnesses: [chr_captain, chr_hen]
options:
  - key: a
    label: "Spare him. He testifies."
    tag: kind
    line: "CASH: You're coming to Grand Terminus, Virgil. You're going to stand up in front of the whole Convention and read your books out loud."
    reply:
      - "VIRGIL: (staring) In front of everyone?"
      - "CASH: Every railroad in the country. The Board. My mother. The newspapers."
      - "VIRGIL: (a long pause; then, almost to himself) ...They'd have to listen. To the numbers. All of them would have to sit there and listen to the numbers."
      - "CASH: Yes."
      - "VIRGIL: (closing the cashbox, standing, straightening his terrible suit) I'll need a clean copy. I'll need a lectern."
      - "CAPTAIN: (from the door) You'll need a chaperone. (to Hen) Rope."
    effects: {honor: 5, flags_set: [virgil_spared, virgil_testifies]}
  - key: b
    label: "Kill him."
    tag: cruel
    line: "(CASH draws. VIRGIL doesn't reach for the derringer. He looks at the ledger, not at the gun.)"
    reply:
      - "(One shot. The chair slides slowly down the tilted floor and comes to rest against the wall.)"
      - "(The CAPTAIN doesn't move. HEN looks away, which she has never done.)"
      - "CAPTAIN: (after a long time, quietly) That's who you are about it, then."
      - "(She picks up the four dollars. She picks up the ledger. She leaves.)"
    effects: {honor: -15, trust: -10, flags_set: [virgil_killed]}
  - key: c
    label: "Hand him to Bligh."
    line: "CASH: The Marshal's camped at the mouth of the Gullet. She's been bought by the same man. She'd like to meet another of his assets."
    reply:
      - "VIRGIL: (almost a laugh) The Marshal. She's going to read me my counts."
      - "CASH: All of them."
      - "VIRGIL: (standing, tucking the ledger under his arm) Good. Somebody should. (beat) I'd like to hear them. I'd like to know what I add up to."
      - "HEN: (from the window) She's already here. Followed your tracks. She reads a trail like a ledger."
      - "(Outside, the sound of a rope ferry's pulley. MARSHAL BLIGH's voice, carrying across the slough: 'Virgil Stokes. Count one.')"
    effects: {honor: 5, flags_set: [virgil_to_bligh, bligh_joined]}
```

- **Option a** sets `virgil_testifies`: Virgil appears at the Convention (`ch7_roll_call`) to read his
  ledger aloud. The Captain keeps him in her own tent until then. His camp barks are all sums.
- **Option b:** the honor and Trust hit applies. The Captain takes Virgil's ledger (it still exists as
  evidence) but there is no witness to read it in Chapter 7.
- **Option c** sets `bligh_joined`: Bligh switches sides now and joins the gang's ride to Grand
  Terminus in Chapter 7 (plot.md). Virgil testifies in her custody as her witness. If `ledger_kept`,
  Bligh says, taking Virgil: "And the other book, Calloway?" The player may hand over the Consolidation
  Ledger here too (`ledger_delivered`, honor +10), via a one-option prompt `[GIVE THE LEDGER]` that can
  be ignored.

### 6. The four dollars
**[Whatever was chosen. Outside, on the port rail, in the low sun. The CAPTAIN stands looking at the
slough. In her hand: the four silver dollars, if she took them (option b), or, in options a and c, CASH
picks them up off the desk and brings them out to her.]**

> **CASH:** Your four dollars.
> **CAPTAIN:** *(looking at them in her palm)* Six years, I said it every week. "Of what, Virgil?" *(beat)* Of this.

**[She takes a battered coffee can out of her saddlebag. She opens it. Inside, folded bills and coins.
She drops the four dollars in. Then, after a moment, she tips the cashbox (options a and c: Virgil
handed it over; option b: it's on the desk) into the coffee can too.]**

> **CAPTAIN:** Four hundred and twelve dollars. I've been saving it since Thorne's Crossing. *(beat)* Plus one thousand and ninety-six. *(She does the sum. She can't believe it.)* Plus four.
> **CASH:** *(automatically)* Fifteen hundred and twelve.
> **CAPTAIN:** *(a look)* I know what it adds up to, Cash. I can add. *(beat)* It's more than the farm.
> **CASH:** It's more than the farm.
> **CAPTAIN:** *(closing the can)* Virgil saved up a farm. *(beat)* For me. And then he sold me. *(She puts the can away.)* People are a terrible arithmetic.

```choice
id: ch6_settling_accounts.coffee_can
prompt: "CAPTAIN: It's more than the farm."
witnesses: [chr_captain, chr_hen]
options:
  - key: a
    label: "\"Buy it back.\""
    tag: kind
    line: "CASH: Buy it back, then. The farm. When this is done."
    reply:
      - "CAPTAIN: (shaking her head slowly) Not with this. Not with his money and mine in one can. (beat) I'll buy it back when I've got a railroad to run past it."
      - "CASH: That's a long way off."
      - "CAPTAIN: Step Thirteen. (beat) Don't tell the children there's a Thirteen."
    effects: {flags_set: [captain_step_thirteen]}
  - key: b
    label: "Say nothing."
    tag: deflect
    line: "(CASH says nothing. He stands beside her at the rail.)"
    reply:
      - "CAPTAIN: (after a while) You've got better at that."
      - "CASH: At what?"
      - "CAPTAIN: Not saying something rich."
    effects: {trust: 2}
```

**[HEN comes along the rail, rifle on her shoulder. She looks at them both. She looks north, toward
Stiltwater, toward the Delta, toward Grand Terminus.]**

> **HEN:** Riders. Thirteen. Tired horses. *(beat)* Ours.

- If `gang_follows_late`: this is where the gang arrives; the Captain's Step Twelve speech from
  `ch6_the_vote` Objective 6 plays here, on the wreck's tilted port rail, with Wren's houseboat and the
  Courtesy offer after it.

**Mission complete.**

---

## Chapter close (cinematic)

**[The road out of Mudcat Bayou. Morning. The whole gang on horseback in a long line, wagons behind,
Mrs. Doyle Catherine pulling the chuck wagon, Sergeant on the seat beside Dee. Cash rides in the middle
of the line, not at the back. Corny rides beside him, asleep in the saddle, perfectly upright.]**

**[Off to one side, at a polite distance, keeping pace on a mule: WREN, bowler on, reading. Further
back, a white houseboat on the river, keeping pace with the road. If `bligh_joined`, Bligh rides with
the gang, beside Gage, with Virgil on a lead rein reading his ledger in the saddle. If
`virgil_testifies`, Virgil rides in the Captain's wagon, under a tarp, still writing.]**

**[AMOS and ABSALOM, riding side by side, start to play. Fiddle and harmonica together, for once not
fighting. Not the slow Ballad from the long ride. The fast one. The camera pulls up and away over the
cypress and the brown water and the long road north-east toward the Delta.]**

> **AMOS:** Verse twelve.
> **ABSALOM:** We haven't written twelve.
> **AMOS:** *(looking at the line of riders)* We're writing it.

**[TITLE CARD, white on black: "Low water. Rising."]**

---

## Fail conditions
- Cash killed: standard death; checkpoints at the saloon, the flooded engine room, the Texas deck.
- Drowning in the engine room (breath meter empty): restart at the engine room.
- The Captain or Hen killed: restart at the last checkpoint (neither can die here).
- Shooting Virgil before the sums finish: not possible (weapons are holstered in the office until the
  choice; the draw happens only as option b).

## Optional and ambient lines
- **HEN** *(reading Virgil's receipts on the desk)*: "He bought a padlock and a lamp and four candles
  and a chair. He bought one chair." *(beat)* "Nobody was coming."
- **CAPTAIN** *(finding the gang's minutes book among Virgil's things, all six years, perfectly kept)*:
  "...He kept them after he left. He's been writing them up. From memory." *(She reads the last entry.)*
  "'Present: everybody. Absent: V. Stokes. Motion: to fight Ironside at Stiltwater. Carried.'" *(beat)*
  "He wasn't there. He wrote it anyway."
- **VIRGIL** *(option a, bound, on the ride out, to anyone)*: "Your share of the Stiltwater salvage is
  nothing, less smoke damage, less the cost of rope." / "I'm still keeping the books. Nobody told me to
  stop."
- **KNOCK HASKINS** *(if bought off, found later at Crawdad Landing)*: "I've retired. On a spoon."

## Cover / honor / Trust

| Event | Trust | Honor |
|---|---|---|
| Knock: outbid / clause nine / draw | 0 | 0 / +2 / 0 |
| Habit Check: knock (no Trust effect post-vote) | 0 | |
| Virgil: spare / kill / Bligh | 0 / -10 / 0 | +5 / -15 / +5 |
| Coffee can: buy it back / say nothing | 0 / +2 | |
| (Option c, if `ledger_kept`) give the Consolidation Ledger to Bligh | | +10 |

Expected Trust leaving Chapter 6: roughly 40 to 100, most players 65 to 85.

## Rewards
- **Virgil's ledger** (key item, all branches; Chapter 7 evidence).
- The gang's minutes book (collectible, readable; six years of motions, all "Carried").
- The Captain's coffee can now holds $1,512 (story state, not player money; `captain_can_usd = 1512`).
- Flags: `virgil_spared` + `virgil_testifies` / `virgil_killed` / `virgil_to_bligh` + `bligh_joined`;
  `captain_step_thirteen` (optional).
- Chapter 7 unlocks.

## Notes for builders
- The wreck's 30-degree list is a physics feature, not a texture: loose props slide, ragdolls slide,
  shell casings roll downhill. Use the same tilted-surface movement rules as roofs.
- Virgil never fires the derringer. It's on the desk because a clerk keeps a derringer on the desk.
  Do not let AI pick it up.
- The sums speech is the chapter's last straight beat. The four dollars are the turn of the gang's
  oldest running gag (bible 4.5: the fourth time it must turn; it pays off and becomes sad at once).
- The coffee-can total ($412 + $1,096 + $4 = $1,512) is canon from here on. Chapter 7 and epilogue
  writers: the gang never spends it on anything but Thorne's Crossing.
- Canon addition: Virgil's 4% skim was saved, unspent, to buy back Thorne's Crossing himself. It is
  compatible with characters.md ("skimming 4% for six years 'for a rainy day'") and recasts his envy.

## New named characters (this mission)
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_knock` | Knock Haskins | hired gun, paid by the hour | Mudcat Bayou / the *Good Intentions* (later Crawdad Landing) | bored, union-minded, checks his watch mid-standoff; bills for everything | `ch6_settling_accounts` |
