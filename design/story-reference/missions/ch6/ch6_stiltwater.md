# ch6_stiltwater: Stiltwater

★ **SET PIECE: the bayou siege.**

| Field | Value |
|---|---|
| Chapter | 6, mission 7 |
| Giver | Hen Okafor (or, if `wren_alliance` and Hen's warning is skipped, Agent Barty Finch in costume) |
| Start | Crawdad Landing, Friday dusk; then the channels; then Stiltwater |
| Prerequisites | `ch6_bligh` |
| Unlocks | `ch6_the_vote` (dawn, same night) |
| Gang on the job | everyone at Stiltwater: the Captain, Lettie, Deacon, Pratt, Hob, Dee, Pip, Goldie, Rufus, Amos, Absalom, Nell, Wick, Hen, Sergeant the dog. Corny comes with Cash. (Virgil is with Ironside.) |
| Allies (conditional) | Bottomfeeders (`bottomfeeders_fair`), Plunkett agents (`wren_alliance`, or "by coincidence" if `wren_alliance_refused`), Marshal Bligh's posse (`bligh_holds_gullet`) |
| Teaches | **defence** (hold-points with collapsing cover), **vertical gunfight** (rooftops, stilts, rope bridges; shooting up and down through plank floors), **fire spread** on a timber village, **boat chase** in narrow channels at night |
| Length | 35 to 45 minutes |
| Reason to exist | Cash fights for the people who threw him out, in front of them, without being asked. Trust is earned by what he does here, not by anything he says. |
| Best laugh | Dee, firing a shotgun from a stilt house: "It's a different stew tonight! It's got LEAD in it!" |

## Location: Stiltwater
An abandoned fishing village in a cypress lagoon deep in Mudcat Bayou, 60 m by 140 m of open water
ringed by drowned pines. One entrance: the **Lagoon Bar**, a sandbar at the mouth that only clears a
launch at high water. A back way out: the **Drowned Pines channel** to the north, narrow, twisting,
shallow (skiffs and pirogues only).

Built on stilts 2 to 5 m above the water, in three rows linked by boardwalks and rope bridges:
- **West Row** (nearest the bar): six shacks, the twins' lookout platform on poles, Wick's porch.
- **Middle Row:** eight shacks, Dee's **cook shack**, the smokehouse, Pratt's "library" (a shack full of
  encyclopaedias A to M), the **water tower** (8 m, painted *GP*, the paint half-scrubbed off).
- **North Row:** the **boathouse** (two storeys, the gang's powder, the pirogues, Nell's thresher-
  launch), the **net loft** (tallest stilts, the Captain's command post and the last refuge), the
  **horse barge** moored behind it (eleven horses, Hob).
Rope bridges between rows: 5 (labelled RB1 to RB5 in the builder map; RB3 is the long one).

**Destruction design.** Shacks are kit buildings with three damage states (intact, holed, collapsing).
Fire spreads along boardwalks and between shacks within 4 m, downwind. Scripted collapses happen at
fixed beats (marked ⚠ below); systemic damage adds more.

---

## Part 0: The warning (Crawdad Landing, Friday dusk)

**[The rain has passed. The bayou is high and fast, brown water up to the Landing's planks. CASH and
CORNY are at the Exchange. TALLULAH looks at the river.]**

> **TALLULAH:** Water's up a yard. Never seen it come so fast. *(beat)* Launches could get anywhere tonight.

**[Hooves on the causeway. A horse at full gallop, mud to the girth. HEN OKAFOR, who never gallops.
She pulls up beside them and doesn't dismount.]**

- If `heard_stiltwater`:
  > **HEN:** You knew.
  > **CASH:** Since Thursday.
  > **HEN:** Lettie told the Captain. The Captain said it came from you, so it was a lie. *(beat)* Then the water came up. Eleven launches on the Gullet. Two barges. Coldwell's boat. Virgil's in the first one, pointing.
- If not:
  > **HEN:** Ironside. Eleven launches on the Gullet. Two barges. Coldwell's boat. *(beat)* Virgil's in the first one. Pointing.
  > **CASH:** Pointing where?
  > **HEN:** Home.
- *(If `wren_alliance` and the player has been slow: Barty arrives instead, disguised as a mailbag, and
  delivers the same information from inside it. "I am not Agent Finch. I am an urgent parcel.")*

> **HEN:** Captain doesn't know I came. *(beat)* Nobody sent me.
> **CASH:** Why are you here?
> **HEN:** Middling Crossing. I watched you walk in. *(She looks at him.)* Nobody walks into a Marshal's camp without a gun. I've been tracking you five years. That's the first thing you ever did that I didn't see coming.
> **HEN:** *(turning her horse)* They'll be at the bar in forty minutes. Skiff's faster than a horse in this. Go through the Drowned Pines. I'll show you the turns.

```choice
id: ch6_stiltwater.go
prompt: "HEN: Skiff's faster than a horse in this."
witnesses: [chr_hen]
options:
  - key: a
    label: "Go."
    line: "CASH: (already moving to the skiff) Corny. Pole."
    reply:
      - "CORNY: (picking up the second pole, wide awake) Certainly."
      - "HEN: (a nod; she almost smiles) That's what I'd have said."
    effects: {}
  - key: b
    label: "\"Will they want me?\""
    tag: half_truth
    line: "CASH: Will they want me there?"
    reply:
      - "HEN: No."
      - "CASH: Alright."
      - "HEN: (already riding) That's never once stopped you showing up anywhere."
    effects: {trust: 1}
```

---

## Part 1: The race through the Drowned Pines

- **Skiff run, 2.4 km, against a 40-minute in-world clock compressed to about 4 minutes of play.**
  Cash poles at the stern; Corny poles in the bow (doubling speed when the player times strokes to his,
  shown as a rhythm hint). Hen rides the bank where there is bank, calling turns.
- High water has turned the forest into a maze: drowned pines, fallen trunks to duck under
  (`[DUCK]`), shallow riffles where the skiff grinds (`[PUSH OFF]`), a gator crossing.
- Halfway, through a gap in the trees, the player sees the **Gullet**: eleven Ironside launches in
  line, lanterns on their bows, steam, the heavy thump of their engines, two barges behind, and,
  last, a longer, lower, black steam launch with an iron prow: **Coldwell's launch**, the *Reckoner*.
  On the lead launch, a thin figure in a new suit, standing, pointing. Virgil.
- No combat in the race. The tension is the line of lanterns moving parallel to you, behind the trees,
  slightly faster.

> **HEN** *(from the bank)*: Left at the split pine! Left! *(beat)* Your other left, Cash. You were raised by people who had men for that.
> **CORNY:** *(poling hard, breathless, delighted)* I haven't been this awake in eleven years!

**[CUTSCENE. The skiff bursts out of the Drowned Pines channel into the north end of the lagoon. Ahead,
Stiltwater: lanterns in windows, the water tower, the twins on their lookout platform. At the far,
south end, the first launch's lantern noses over the Lagoon Bar. A flare goes up from it, red-white,
lighting the whole lagoon like noon.]**

**[On the lookout platform, AMOS sees the launch. ABSALOM sees the skiff. They both shout at once.]**

> **AMOS:** IRONSIDE!
> **ABSALOM:** CASH!
> **AMOS:** *(turning)* What?
> **ABSALOM:** *(turning)* What?
> **AMOS AND ABSALOM:** *(together, to the village)* IRONSIDE AND CASH!

---

## Part 2: Arrival

**[CASH ties the skiff at the boathouse and climbs a ladder onto the North Row walk. The gang is
spilling out of shacks with rifles. Everyone stops. The CAPTAIN steps out of the net loft with her
spyglass. She looks at him, through it, from four metres away, for effect. Then she lowers it.]**

> **CAPTAIN:** You're exiled.
> **CASH:** I know. *(He checks his revolver's cylinder and snaps it shut.)* I'm exiled from over here.

```choice
id: ch6_stiltwater.arrival
prompt: "CAPTAIN: You're exiled."
witnesses: [chr_captain, chr_lettie, chr_deacon, chr_pratt, chr_hob, chr_dee, chr_pip, chr_goldie, chr_rufus, chr_amos, chr_absalom, chr_nell, chr_wick]
timer_s: 5
default: c
options:
  - key: a
    label: "\"I'm not here for you.\""
    line: "CASH: I'm not here for you, Captain. I'm here for Step Eleven. It was mine too."
    reply:
      - "CAPTAIN: (a long beat) Step Eleven got us all shot at, Cash."
      - "CASH: Then I'll finish it."
      - "CAPTAIN: (turning away, to the gang) He's on the West Row. Nobody talks to him. Everybody shoots near him."
    effects: {trust: 1}
  - key: b
    label: "\"Tell me where you want me.\""
    tag: kind
    line: "CASH: Tell me where you want me."
    reply:
      - "CAPTAIN: (staring at him) I don't want you anywhere."
      - "CASH: Then tell me where you don't want Ironside."
      - "CAPTAIN: (a twitch, at the corner of her mouth, that she kills at once) ...West Row. They'll hit it first. (louder) He's on the West Row, children."
    effects: {trust: 2}
  - key: c
    label: "[Start shooting.]"
    tag: rough
    line: "(CASH turns his back on her, walks to the end of the walk, and fires at the lead launch's lantern 200 m away. It shatters.)"
    reply:
      - "LETTIE: (from the water tower) Show-off."
      - "CAPTAIN: (to the gang, flat) Well. He's on the West Row."
    effects: {trust: 2}
```

> **DEE:** *(leaning out of the cook shack with a double-barrelled scattergun)* You've lost weight.
> **CASH:** I've been crawfishing.
> **DEE:** I know. Forty cents. *(beat)* Did you eat the stew?
> **CASH:** Not yet.
> **DEE:** *(closing the shutter)* Then don't die.

- **If `bottomfeeders_fair`:** prompt on the water tower: `[SIGNAL] Send up a red lantern.` Cash
  climbs the tower ladder (Lettie is at the top with her rifle; she moves her feet for him without
  looking) and hangs a red lantern from the tank rim.
  > **LETTIE:** What's that for?
  > **CASH:** A chicken boat.
  > **LETTIE:** *(nodding, as if this makes sense)* Alright.

---

## Part 3: Phase A, hold the West Row

**Objective:** `Hold the West Row.` (Waves: 3 launches, then 4, then 4; each launch carries 6 Ironside
riflemen; launches 2 and 7 mount swivel guns.)

- **Beat A1.** Launches cross the bar and fan out across the lagoon. Cover on the West Row: shack
  walls (wood: holed by rifle fire after ~8 hits), rain barrels (stop bullets), the lookout platform's
  sandbags. Launches circle at 30 to 80 m and fire up. Shooting a launch's boiler (glowing hatch, small
  target) makes it vent steam and drift. Shooting a helmsman makes a launch circle uncontrolled and ram
  stilts.
- **Beat A2. Goldie's floating charges.** Goldie has moored eight "fishing floats" across the lagoon:
  dynamite in tar-sealed jugs. The player can shoot them when a launch is near.
  > **GOLDIE:** *(from the boathouse ramp, through cupped hands)* The jugs! Shoot the JUGS! Not the green one! The green one's actually moonshine!
  > **GOLDIE:** *(after the first one goes)* That's not a big bang! You'll know a big bang!
- **⚠ Beat A3. The lookout platform.** A swivel gun saws through the lookout's poles. The platform
  tilts with the twins on it.
  - **PROTECT (the twins):** `[GRAB THE ROPE]` QTE as the platform falls: Cash catches the lashing
    rope and holds; the twins slide down it onto the West Row walk.
    > **AMOS:** *(landing)* Verse eleven!
    > **ABSALOM:** *(landing)* We haven't written ten!
  - If failed, the twins fall into the water and swim to a ladder (they survive; no honor bonus).
- **Beat A4. Wick's porch.** Old Wick sits in his rocking chair on the end shack's porch, firing a
  very old rifle very slowly, as launches close in.
  > **WICK:** *(to an Ironside launch, mid-story)* —and that's how I held the Ninemile ferry with a broom handle. Second time.
  - **PROTECT (Wick):** the shack behind him catches fire. Wick will not leave the chair. Cash must
    `[CARRY]` the chair, with Wick in it, along the West Row walk to RB1 (movement slowed; Wick keeps
    firing from the chair as Cash carries it; he hits things).
    > **WICK:** *(being carried, firing)* I knew your father.
    > **CASH:** *(straining)* I know, Wick.
    > **WICK:** No, I *knew* him. *(beat; fires)* Bad hat. Good teeth.
- **Beat A5. The Bottomfeeders** (if the red lantern was hung). At the end of wave 2, a conch horn
  from the Drowned Pines. Eleven flatboats and a dozen pirogues pour out of the north channel, poled
  hard, Ophelia standing on the card barge with a shotgun, Teeny at the sweep, Dodie in the bow of the
  chicken boat with her frog gig.
  > **OPHELIA:** *(across the water)* Evening, sugar! You owe us a chicken boat! We're collecting!
  > **TEENY:** *(firing, mournful)* I wish this was cards.
  - They take the east side of the lagoon; wave 3 is halved.
  - If `bottomfeeders_cheated`, no lantern prompt; no Bottomfeeders. Wave 3 at full strength.

- **Habit Check, mid-gunfight.** The first time a woman steps onto Cash's stretch of walk during
  Phase A (Ophelia, climbing up from the card barge, if the Bottomfeeders came; otherwise Hen, arriving
  by the back ladder), the oldest tell fires.
  `[HABIT CHECK: refined (stand up from cover because a lady has arrived) / rough (stay down) | trust +1 / 0, witnesses: chr_lettie, chr_captain]`
  - If **refined**: **[CASH stands bolt upright behind the rain barrel. A bullet takes his hat off.]**
    > **LETTIE:** *(from the tower)* Get DOWN, you— *(beat)* ...Fine. That's him. That's always been him.
    > **OPHELIA / HEN:** *(crouching beside him)* Sit down, sugar. / Sit down.
  - If **rough**: he stays down. **LETTIE:** *(from the tower, almost disappointed)* "Huh. He stayed down."

**Ambient barks (Phase A):**
- **LETTIE** *(from the water tower)*: "Launch three, helmsman's down!" / "Cash! Swivel on seven!" / "That's mine. That one's mine. Don't count it."
- **HOB** *(on the horse barge)*: "Easy, friends. Easy. It's only men. Men are mostly noise."
- **PRATT** *(firing from his library window)*: "Sic semper tyrannosaurus!"
- **CASH** *(automatically)*: "Tyrannis." *(Pratt, firing, without looking)*: "I know, Cash. I'm doing it on purpose. It's for morale."
- **RUFUS:** "I've been shot in the hat!" *(beat)* "Same hat as last time!"
- **NELL** *(from the boathouse)*: "Two minutes ten for that launch to cross the lagoon. Their pilot's terrible. I could do it in fifty."
- **IRONSIDE MAN:** "Which one's the heir?" / "The one who's winning!"
- **IRONSIDE MAN** *(seeing Wick carried by in a chair)*: "...Is that allowed?"

---

## Part 4: Phase B, the rooftops

**[CUTSCENE. Ironside launches ram the Middle Row's stilts. Grappling hooks. Ladders. Grey coats swarm
up onto the boardwalks. The fight comes into the village.]**

**Objective:** `Clear the Middle Row.`

- **Vertical gunfight.** Ironside men on the walks, on the roofs, and *under* the shacks on the
  cross-braces of the stilts. Plank floors can be shot through in both directions (systems: wood
  penetration; enemies beneath show as shadows through the gaps). Rope bridges sway when crossed at a
  run (aim penalty while swaying). Roofs are reached by ladders and by `[CLIMB]` on shack corners.
- **Beat B1. Dee's cook shack.** The famous line. Dee holds the cook shack's doorway with the
  scattergun while three Ironside men come up the ladder below her.
  > **DEE:** *(firing down through the trapdoor)* It's a different stew tonight! It's got LEAD in it!
  > **IRONSIDE MAN:** *(from below)* That's not even a recipe!
  > **DEE:** *(reloading)* Everything's a recipe!
- **Beat B2. Deacon on RB3.** Deacon, slowed by his Chapter 2 wound, is halfway across the long rope
  bridge to the North Row when Ironside men reach both ends.
  - **PROTECT (Deacon):** Cash must clear both ends of RB3 while Deacon crosses (a timed defend; the
    bridge's far-end lashing takes damage from stray fire and the player must stop the men shooting at
    it).
    > **DEACON:** *(crossing slow, one hand on the rope)* That reminds me of a man I knew. Crossed a bridge like this once. Under fire. On the H.T. line at Gully Nine.
    > **CASH:** *(firing)* Was it you?
    > **DEACON:** *(still crossing)* Let me get to it.
    > **DEACON** *(at the far end, safe, breathing hard)*: ...It was me. *(beat)* Somebody held the bridge for me that time too. Never got his name. *(He looks at Cash.)* Well. I've got this one's.
- **⚠ Beat B3. Rufus goes through.** Rufus, running across a holed roof, falls through it, through the
  floor below, and hangs by his belt from a stilt cross-brace over the water. Of course he does.
  - **PROTECT (Rufus):** drop through the same hole (`[DROP]`), fight two Ironside men on the stilt
    braces underneath (close-quarters, cramped, under the floor), and haul Rufus up.
    > **RUFUS:** *(hanging, upside down, cheerful)* Evening, Cash! It's a good belt! I bought it off a man who said it was lucky!
    > **CASH:** *(hauling)* Was he lucky?
    > **RUFUS:** He was hanged.
- **Beat B4. Pratt's library.** Ironside men set the library alight. Pratt runs *in*.
  - **PROTECT (Pratt):** follow him into the burning shack. He's trying to save the encyclopaedias.
    He can carry one volume. Cash grabs one off the burning shelf at random (`[GRAB]`); the volume
    letter is randomised from A to M and becomes Pratt's "favourite" for the rest of the game. (Script
    shows F; swap the letter and subtitle in the line below.)
    > **PRATT:** *(clutching volume F)* Not F! F was the *best*! "Falconry to Furniture"!
    > **CASH:** *(dragging him out by the collar)* I'll buy you a new F.
    > **PRATT:** *(as the roof comes down behind them)* You'll buy me N, Cash. You'll buy me N through Z.
    > **CASH:** I will.
    > **PRATT:** *(stopping dead, in the smoke)* ...You actually will, won't you.

**Ambient barks (Phase B):**
- **GOLDIE:** "Is anyone smoking near the boathouse? Everyone's smoking near the boathouse! THE WHOLE VILLAGE IS SMOKING!"
- **PIP** *(running ammunition along the walks)*: "Shells! Who wants shells! Cash! Cash, I've got your size!" *(beat)* "I'm not talking to you!"
- **HEN** *(arriving by the back ladder)*: "Four under the smokehouse. Two on the tower ladder. One on the roof pretending to be a chimney."
- **CORNY:** *(sniping from the net loft, eyes wide open)* "Nothing to report. *(fires)* One fewer thing to report."
- **IRONSIDE MAN:** "This isn't a village, it's a ladder with opinions!"

---

## Part 5: Phase C, fire and the fall of Stiltwater

**[CUTSCENE. The two Ironside barges come over the bar. On each, men with kerosene drums and a
pump. They spray the West Row. A torch. The West Row goes up in a single sheet of flame, the
reflection doubling it on the water. The wind is from the south.]**

> **CAPTAIN:** *(from the net loft, through a speaking trumpet)* Children! North Row! Everybody to the North Row! Leave it! Leave all of it!

**Objective:** `Cover the retreat.`

- **Scripted collapse sequence** (⚠ each is a set beat; the player holds a moving defensive line
  behind them, row by row):
  1. ⚠ The West Row end shack (Wick's) folds into the water, porch first. The rocking chair, if left
     behind, floats away, rocking.
  2. ⚠ The smokehouse collapses sideways onto RB2, cutting it. The only route north from the Middle
     Row is now RB3 (the long bridge) and RB4.
  3. ⚠ The water tower's south stilts burn through. It leans. Lettie, at the top, rides it down,
     firing all the way, and jumps to the cook-shack roof as it falls. The tank bursts across the
     Middle Row and puts out a third of the fire. (Systems: the water extinguishes fire in a 12 m
     radius; this is the player's breather.)
     > **LETTIE:** *(rolling onto the roof, standing, reloading)* I meant to do that.
     > **CASH:** You did not.
     > **LETTIE:** Don't say it.
  4. ⚠ Pratt's library (if not already gone) and two Middle Row shacks fall together; the walk under
     the player tilts 20 degrees (a slide; `[JUMP]` to RB4).
  5. ⚠ RB4 is cut by Ironside fire behind the last gang member across. Cash is on the wrong side.
     `[SWING]`: he takes the severed bridge rope and swings across the gap to the North Row stilts,
     climbing up the hanging planks like a ladder.
- **The gang retreats across RB3 and RB4** in order (scripted NPC paths): Hob's horses already safe on
  the barge; Nell and Goldie to the boathouse; Deacon (if not already), Wick, Rufus, Pratt, the twins,
  Lettie, Hen, Corny to the net loft. Dee and Pip to the boathouse, for the powder.
- **Plunkett (if `wren_alliance`).** Midway through Phase C, a white houseboat with geraniums glides
  into the lagoon through the Drowned Pines. Mabel's Lasso Brigade stands along its rail. They do
  not shoot. They lasso Ironside men out of launches one at a time, and drop them, gently, in the
  shallows.
  > **MABEL:** *(swinging a rope)* Tonight's theme is Waterfront Rescue! Ropes UP, ladies and gentlemen! We are lassoing the *grey* gentlemen! Not the Particulars! We are NOT doing the Particulars!
  > **WREN** *(at the houseboat's tiller, to Cash across the water)*: The client is never to be harmed, sir. You're the client. *(beat)* They're near the client.
  - If `wren_alliance_refused`: the houseboat appears anyway, and Mabel calls, "What a coincidence! We were just fishing for grey men!"
- **Marshal Bligh (if `bligh_holds_gullet`).** A cutaway: the Lagoon Bar. Three more Ironside launches,
  the reinforcement wave, come up the Gullet. Across the bar, in a line of skiffs and the rope ferry
  hauled downriver, thirty deputies with new rifles. Bligh stands in the ferry with her own ledger.
  > **BLIGH:** *(to the lead launch)* Territory Marshal Service. Count one: you're in my channel. Count two: you don't have a warrant. Count three: I bought my own coffee today. *(She cocks the lever.)* Turn around.
  - The reinforcement wave turns back. If not, it arrives during Phase C as an extra wave of 3 launches.

---

## Part 6: The choice

**[CUTSCENE. Two things at once, on opposite sides of the lagoon.]**

**[ONE: in the middle of the lagoon, the CAPTAIN, alone in a pirogue, poling straight at the lead
Ironside launch, where VIRGIL STANDS in his new suit. She left the net loft when no one was looking.
She is unarmed. She is shouting.]**

> **CAPTAIN:** VIRGIL STOKES! You come out here and tell me the sum! What did we cost? Tell me the number, Virgil! You always know the number!

**[VIRGIL, on the launch, doesn't move. Behind him, the black launch, the *Reckoner*, swings out of the
smoke. A grappling hook arcs out. It catches the pirogue. Ironside men haul the Captain aboard. EZRA
COLDWELL, grey coat, iron badge, stands at the *Reckoner*'s wheel. The launch heads for the bar.]**

**[TWO: the boathouse. Fire on its roof. Inside, a muffled bang: a powder keg, small. Through a window,
PIP, trapped by a fallen beam, holding SERGEANT the dog. DEE, beside him, trying to lift the beam,
can't.]**

> **PIP:** *(through the window)* CASH! The beam! Sergeant went in after a slipper! I went in after Sergeant! Dee went in after me!
> **DEE:** *(heaving at the beam)* Nobody went in after the powder, so we've got about four minutes!

```choice
id: ch6_stiltwater.who_first
prompt: "The Captain on Coldwell's launch. Dee and Pip in the burning boathouse."
witnesses: [chr_lettie, chr_hen, chr_deacon, chr_goldie]
timer_s: 6
default: b
options:
  - key: a
    label: "The Captain."
    line: "CASH: (already running for skiff three) LETTIE, HEN! THE BOATHOUSE!"
    reply:
      - "LETTIE: (dropping from the cook-shack roof onto the boathouse ramp) Go!"
      - "HEN: (right behind her) Go."
      - "(Lettie and Hen reach the boathouse. Goldie arrives with a crowbar. They lift the beam. Dee and Pip and Sergeant come out through the smoke, alive, as the powder room goes behind them.)"
    effects: {flags_set: [stiltwater_first_captain]}
  - key: b
    label: "Dee and Pip."
    line: "CASH: (running for the boathouse) GOLDIE, NELL! THE CAPTAIN! GET ON HER!"
    reply:
      - "NELL: (already firing up the thresher-launch) Two minutes, Goldie! I can catch anything in two minutes!"
      - "GOLDIE: (jumping in with a satchel of sticks) Little stick for the boat, big stick for the feelings!"
      - "(Cash goes into the boathouse. See Part 7b. Nell and Goldie chase the Reckoner and keep it in sight until Cash catches up.)"
    effects: {flags_set: [stiltwater_first_dee_pip]}
```
Both survive in both branches. The order changes one line at `ch6_the_vote` and who is waiting on the
North Row when Cash gets back.

---

## Part 7a / 7b: The boathouse (played first or second)

- The boathouse is burning: interior fire hazards, smoke that blinds beyond 3 m, falling roof planks.
  Two Ironside men inside, setting a second fire at the powder room door.
- **PROTECT (Dee and Pip):** reach the beam, `[LIFT]` (a strength hold; Dee helps if the player holds
  the input long enough, shown as two hands on the beam). Pip scrambles out with Sergeant.
  > **DEE:** *(lifting with him, through her teeth)* You lift like a man who's had people lift for him.
  > **CASH:** *(through his teeth)* I'm learning.
  > **DEE:** *(the beam rising)* You're learning *now*?
- Out through the water door with seconds to spare: the powder room goes up behind them, lifting the
  boathouse roof clean off and dropping it in the lagoon. Pip, soaked, clutching the dog, looks up at
  Cash. **PIP:** "Sergeant found you a slipper." *(Sergeant drops a velvet slipper, from nowhere, at
  Cash's feet. It is on fire. Cash stamps it out. Nobody laughs. Then everybody does.)*
- If played **first** (option b), the Captain is now 400 m down the lagoon. If played **second**
  (option a), Lettie and Hen have already done this; Cash arrives back to find Dee and Pip sitting on
  the boathouse ramp, scorched, sharing a blanket. **DEE:** *(not looking up)* "You went after her
  first." **CASH:** "Yes." **DEE:** "Good." *(beat)* "Don't tell Pip I said good."

## Part 8: The *Reckoner* (boat chase)

- **Boat chase, 3 km**, out over the Lagoon Bar and down the side channels of the Gullet toward the
  open river. The *Reckoner* is faster in a straight line; skiff three (with Corny poling, or Nell's
  thresher-launch if option b) is faster in the turns. Two escort launches. Burning debris on the
  water. Low branches. Gators drawn by the noise (the *Union* mechanic: shoot the water near an escort
  to set gators on it).
- If `bottomfeeders_fair`: Ophelia's pirogues cut across the escorts' path at the second bend; one
  escort rams a flatboat and stops.
- If `wren_alliance`: at the third bend, a large, still figure stands waist-deep at the channel's
  narrowest point. **QUIET.** *(card)* "THIS CHANNEL IS ALSO MR. QUIET." The second escort is netted.
- **Coldwell** fires from the *Reckoner*'s wheelhouse with a lever rifle and taunts across the water:
  > **COLDWELL:** Plunkett sends invitations. I send men.
  > **COLDWELL:** The heir's a property matter, rich boy. Properties get *cleared*.
  > **COLDWELL:** *(seeing who's poling)* You brought the *napping* one?
  > **CORNY:** *(poling)* I'm awake now, Superintendent. You'll find it's worse.
- **Climax.** Cash closes on the *Reckoner*'s stern. `[JUMP]` aboard. A short close fight on the
  afterdeck with two Ironside men. The **Captain** is tied to the stern rail. Virgil is not on this
  boat (he stayed on the lead launch, which is already gone down the Gullet).
  **[COLDWELL steps out of the wheelhouse. He doesn't fire. He looks at Cash, then at the Captain, then
  at the gang's lights coming down the channel behind.]**
  > **COLDWELL:** You and me both know how this ends, rich boy. One of us stops being a problem.
  > **CASH:** Not tonight.
  > **COLDWELL:** No. *(He cuts the Captain's rope with one stroke of a knife and shoves her, still bound at the wrists, over the rail into the channel.)* Not tonight.
  - **[He spins the wheel. The *Reckoner* heels away into the dark. Cash goes over the side after the
    Captain.]**
  - Underwater: `[SWIM]` down, grab her, surface. (A short swimming sequence; gators held back by the
    noise of the launch.)

**[CASH surfaces with the CAPTAIN. She is gasping, furious, alive. He gets her onto a cypress knee.
They cling to it together, up to their chests in the black water, the *Reckoner*'s wake slapping
over them. Burning Stiltwater glows on the trees a kilometre back.]**

> **CAPTAIN:** *(coughing)* I had him. I was going to make him say the number.
> **CASH:** I know.
> **CAPTAIN:** *(after a while, not looking at him)* What was it? The number. For the farm.
> **CASH:** You know what it was.
> **CAPTAIN:** I know what you said at the fire. *(beat)* I want to know if it's the same.
> **CASH:** Eleven hundred dollars. It's on page four. He wrote your husband in as an obstruction. In pencil.

**[The CAPTAIN closes her eyes. The straight beat. Nothing for four seconds but water. Then:]**

> **CAPTAIN:** *(eyes still closed)* You read it.
> **CASH:** I stole it. Off his boat. Last night.
> **CAPTAIN:** *(opening her eyes, looking at him properly for the first time since Last Resort)* ...Step Twelve, I suppose.
> **CASH:** What's Step Twelve?
> **CAPTAIN:** I don't know yet. *(beat)* Get me out of this water, Cash. I'm a Captain. I'm not a fish.

## Part 9: Dawn

**[CUTSCENE. Grey dawn over the lagoon. Stiltwater is half gone: the West Row is black stumps in the
water, the Middle Row a tangle of burnt planks, the water tower lying on its side. The North Row and the
net loft stand. The horse barge is safe; Hob is still talking to the horses. Smoke. The gang sits on the
net loft's walk and on the boathouse ramp, scorched and soaked, counting each other.]**

**[Nell's thresher-launch, or skiff three, comes in through the smoke with CASH and the CAPTAIN. The
gang stands up. Nobody says anything. The CAPTAIN steps onto the walk and keeps walking, past all of
them, into the net loft. At the door she stops.]**

> **CAPTAIN:** *(not turning round)* Everybody sleep. We vote when the sun's up.

**[She goes in. The gang looks at Cash. HEN, from the end of the walk, says the last line of the
mission, to nobody:]**

> **HEN:** Rider. One. Tired. *(beat)* Stayed.

- **Hen marks Virgil.** As the gang settles, Hen points down the Gullet, where a single small skiff
  is visible far off in the dawn haze, rowed by a thin man, heading for the back channels. "He didn't
  go with them. He's going somewhere of his own." (Sets up `ch6_settling_accounts`.)

**Mission complete.**

---

## Fail conditions
- Cash killed: standard death. Checkpoints: arrival, start of Phase B, start of Phase C, the choice,
  start of the chase.
- **A gang member killed** during the PROTECT beats: the beat fails and restarts from its checkpoint
  (no gang member can die in this mission; plot needs all of them at the vote). A failed PROTECT QTE
  that is not lethal (the twins' fall) simply forfeits the honor.
- The *Reckoner* reaches the open river (3 km) before Cash boards it: fail. Restart at the chase.
- Running out of time in the boathouse (4 min): fail. Restart at the choice.

## Optional and ambient lines
- **HOB** *(to the horses, after)*: "That's it, friends. That's all of it. They've gone. It was only men."
- **GOLDIE** *(looking at the boathouse roof floating in the lagoon)*: "*That* was a big bang. I didn't
  do it. I'm very jealous."
- **NELL:** "Eighteen minutes forty for the whole siege. The *Reckoner* did three km in four ten. I want
  that engine. I want it so much."
- **RUFUS** *(to anyone)*: "I fell through two floors and a man's hat and I'm *fine*! Lucky!"
- **PIP** *(to Cash, at dawn, trying very hard not to be talking to him)*: "...You've got soot on your
  face." *(beat)* "Not in a bad way."
- **AMOS:** "Verse eleven." **ABSALOM:** "He caught the rope." **AMOS:** "That's not a verse, that's what
  happened." **ABSALOM:** "Same thing, tonight."
- **PRATT** *(holding his surviving volume)*: "Cash. When you buy me N." *(beat)* "Get the good binding."

## Cover / honor / Trust

| Event | Trust | Honor |
|---|---|---|
| Mission complete (he came, he stayed) | +15 | |
| "Will they want me?" (Hen) | +1 | |
| Arrival: Step Eleven / where do you want me / start shooting | +1 / +2 / +2 | |
| Habit Check: standing for a lady mid-gunfight (refined) | +1 | |
| PROTECT: the twins (one beat) | | +5 |
| PROTECT: Wick | | +5 |
| PROTECT: Deacon | | +5 |
| PROTECT: Rufus | | +5 |
| PROTECT: Pratt | | +5 |
| PROTECT: Dee and Pip (boathouse) | | +5 |
| PROTECT: the Captain (pulled from the water) | | +5 |
| Killing Ironside men | | 0 (defence of others; no standard penalty in this mission) |

Expected Trust leaving this mission: 57 to 100 (cap).

## Rewards
- Gang reunited physically (not yet formally: that's the vote). Stiltwater becomes the camp hub for the
  rest of the chapter, damaged (camp stations reduced until repaired in side content).
- Pratt's surviving encyclopaedia volume (random A to M; stored as `pratt_volume`).
- The burnt velvet slipper (collectible; Sergeant's last, and best).
- Flags: `stiltwater_first_captain` or `stiltwater_first_dee_pip`; `virgil_fled_south`.

## Notes for builders
- The siege must feel like losing a home while winning a fight. Every collapse is a place the player
  walked through earlier in the mission. Give each shack one dressed detail that burns (Dee's ladles,
  Pratt's books, Wick's chair, the twins' sheet music).
- Ironside never shouts the word "heir" when the gang can hear in a way that implies they don't know.
  They know. Everyone knows now. The joke is that it doesn't change the shooting.
- Plunkett agents must never fire a gun. Nets, lassos, and Mr. Quiet only.
- Coldwell escapes. He is needed for Chapter 7's turntable duel.
- The Captain's cypress-knee scene is the mission's straight beat. Hold it.

## New named characters (this mission)
None. All speakers are in `characters.md` or were introduced earlier in Chapter 6 (Ophelia's crew in
`ch6_bottomfeeders`).
