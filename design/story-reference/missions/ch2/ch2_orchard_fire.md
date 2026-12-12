# ch2_orchard_fire: The Orchard Fire

| Field | Value |
|---|---|
| Chapter | 2, mission 9 of 9 (plot.md order); 15 of 15 with the new Chapter 2 missions (finale) |
| Giver | the Captain |
| Start | Applejack Orchard camp, dusk into night, the evening after `ch2_hard_cider` |
| Prerequisites | `ch2_hard_cider` (if the new missions are cut, `ch2_a_civic_donation`) |
| Unlocks | Chapter 3 (`ch3_splinter`) |
| Gang present | everyone |
| Teaches | **camp defence** (waves against a perimeter), **fire** as a dynamic hazard (spreads tree to tree, blocks lanes, spooks horses), **horse calming under panic** (approach, soothe, cut, lead), **wagon escort** at night |
| Length | 20 to 30 minutes |
| Reason to exist | The chapter's straight beat. The farce ends: the uncle's men burn the gang out, Deacon is shot, and the gang flees in the dark. The last scene has no joke. Dee learns the truth by watching Cash's hands. |
| Best laugh (earlier in the fight) | Rufus, on fire, briefly: "It's fine! It's fine. It's out. I'm lucky." |

**Inherited state:** `hob_wounded` or `hob_saved` (from `ch2_a_civic_donation`); `silver_kept` /
`silver_half_lost`; `winnie_correspondence`; Harrowgate heirloom rifle in inventory; from
`ch2_hard_cider`: `camp_prepared` or `camp_fortified`, the Clearance Book, the Captain's full cup on the
press. The silver (whatever survived) is buried under the third row; dig-up is part of Objective 5.

## Location: Applejack Orchard at night
The clearing at the top of the slope: the Captain's tent and cider-barrel map table, Dee's cook fire and
chuck wagon, Virgil's ledger crate, the **horse line** (a rope strung between two old apple trees at the
clearing's east edge), Goldie's **powder tent** (red flag, 40 m downhill, downwind; it matters), the
supply wagon, Cash's tent, the twins' log. Below: the long rows, dry grass between them knee high after
a hot September. Exit: the north track, past the pond and the cider house, onto the Whisperpines road.

**Gang horses on the line (six):** Turnip Augustine (Hob), Mrs. Doyle Catherine (the chuck-wagon Shire),
Sermon Abigail (the Captain's grey), Steady Margaret (Lettie's dun), Button Elizabeth (Pip's pony),
Parsnip Marguerite (the mule). Biscuit is not tethered; she comes when called. (Hob named them all.
Horse agent: confirm breeds; none speak.)

---

## Objectives

### 1. Dusk
**[CUTSCENE. Applejack Orchard, the evening after the cider press. The light going gold, then red. Nobody
has said aloud that Ironside is coming tonight, and everybody knows. The Captain's cup of cider still
stands full on the press where she left it (Dee: "Leave it. She'll want it."). If `hob_wounded`, Hob's
arm is in a sling and he is brushing Turnip one-handed, slowly, because he will not let anyone else do
it.]**

*(If `camp_prepared`: the wagons are half loaded, the horses on the line are saddled, and the gang is
eating standing up. If `camp_fortified`: rifles are laid at every row end, Goldie has "a little
something" buried at the gate, and Hen is up the tall tree. If neither flag, because the new missions
were skipped: the camp is as it was, and Hen is on watch.)*

> **VIRGIL:** *(counting the satchel, then counting it again)* ...We're four dollars short.
> **EVERYONE:** *(tired, fond)* Of *what*, Virgil?
> **VIRGIL:** *(looking at Hob's sling, or at Deacon's bad back, quietly, for once)* I don't know. Of something.
> **CAPTAIN:** *(at the map table, to everyone and no one)* Step Six, children. We wait. *(beat)* I don't like Step Six.

**[The CAPTAIN comes down from the map table into the firelight.]**
- `[HABIT CHECK: refined (stand when she reaches the fire) / rough (stay seated) | -2, witness chr_hen]`
  - **Refined:** **HEN:** "You stood up." **CASH:** "Cramp." **HEN:** *(not looking away from the dark)* "Every time she walks in. Five years of cramp."
  - **Rough:** **CAPTAIN:** *(sitting heavily beside him)* "Good. Nobody stand up tonight unless somebody's shooting." 

**[PIP finds Cash at the edge of the firelight. He has his slingshot in one hand and the silver fork from
the Ball in the other, like a knight with a very small sword.]**

> **PIP:** Hen says they're coming tonight. Can I stay up with you? I can shoot. I got the slingshot. I got the *fork*.

```choice
id: ch2_orchard_fire.wait_with_pip
prompt: "PIP: Can I stay up with you? I got the slingshot. I got the fork."
witnesses: [chr_pip]
options:
  - key: a
    label: "\"Hold the horses.\""
    tag: kind
    line: "CASH: If anything happens tonight, you go to the horse line and you hold the horses. That's your job."
    reply:
      - "PIP: (crushed) I ALWAYS hold the horses."
      - "CASH: Tonight it's the most important job there is. Hob's got one arm. (or: Hob can't hold eleven by himself.) You hold them, and you don't go anywhere else. Promise."
      - "PIP: (solemn, slingshot over his heart) I promise. (beat) Even if you need me?"
      - "CASH: Especially then."
    effects: {flags_set: [pip_promised_horses]}
  - key: b
    label: "\"Go to sleep, Pip.\""
    tag: rough
    line: "CASH: Go to sleep, Pip."
    reply:
      - "PIP: (scowling) Enforcers don't sleep."
      - "CASH: This one does. On his back. Hands folded. Dee says I look like a man laid out for a viewing."
      - "PIP: (trudging off, then turning) That's how I'm gonna sleep, then."
      - "(He lies down by the wagon on his back with his hands folded on the fork. He is asleep in a minute.)"
    effects: {}
  - key: c
    label: "Tell him a story."
    tag: half_truth
    line: "CASH: Sit. (Pip sits.) There was a boy once. Lived in a big house. Ninety-six rooms. Every one of them quiet. One night he took his horse and rode out the gate and never went back."
    reply:
      - "PIP: (enthralled) Was he a duke?"
      - "CASH: Near enough."
      - "PIP: Why'd he go?"
      - "CASH: (looking at the fire) He wanted somebody to need him for something other than his name."
      - "PIP: (thinking hard about it) ...Did they? Out here?"
      - "CASH: (beat) They did."
      - "PIP: (leaning on him, yawning) Is ninety-six a lot of rooms?"
      - "CASH: It's too many."
      - "(Pip is asleep against his arm. Across the fire, Dee is looking at them. She looks away.)"
    effects: {cover: -2, flags_set: [told_pip_the_story]}
```

- **Free roam at camp, 2 to 4 minutes** (optional; the player can skip to night by sleeping). Last
  conversations, all short and warm, because the player will remember them:
  - **DEACON** (by the fire, whittling): "That reminds me of a man I knew. Worked a track gang through
    orchard country like this. Every night he'd go out and stand among the trees. Said they were the only
    things on the line that grew back." *(beat)* "Was it you?" *(Pip asks.)* "Let me get to it."
  - **PIP** (holding the silver fork): "Deacon says when I'm a duke I have to give it all away or it
    doesn't count. Is that true, Cash?" *(Cash: "...Yes.")*
  - **GOLDIE** (at her powder tent): "I've moved it downwind! Fire safety! Dee made me. Dee's very
    frightening about fire." *(If `camp_fortified`:)* "And I've put a little something at the gate. Little. Mostly little."
  - **THE CAPTAIN** (at the press, looking at the full cup; if spoken to): "Leave it, Cash. It's for after."
  - **THE TWINS** play something slow. They don't sing.
- **[Night. The camp sleeps. CASH lies on his back with his hands folded. HEN is on watch at the top of
  the rows. CORNY is in his chair, eyes closed. His eyes open.]**

### 2. Fire
**[CUTSCENE. HEN, standing on the watch rock, sniffing the wind. Then flat, carrying, the fastest
anyone has ever heard her speak:]**

> **HEN:** Riders. South rows. Twenty. *(beat)* Kerosene.

**[Below, among the dark rows, lights bloom: torches, one, then ten, then a line of them, and the dry
grass between the trees goes up with a sound like a sheet being torn. The fire comes up the slope
faster than a man can run. In the light of it, on a black horse at the bottom of the orchard, sits a man
in a long grey coat, not moving: EZRA COLDWELL.]**

> **CAPTAIN:** *(out of her tent, coat over her nightshirt, rifle in hand)* UP! Up, children! Wagons and horses! Lettie, the ridge! Goldie, your *tent*!
> **GOLDIE:** *(already running)* I KNOW about my tent!

- **Objective panel:**
  1. **Hold the south edge** while the gang wakes (60 s; 35 s if `camp_fortified`: the first Ironside
     wave walks into rifles at every row end and Goldie's gate charge, and breaks early).
  2. **Save the horses** (0 of 6).
  3. **Get the wagons onto the north track.**
- **Fire behaviour:** the fire front advances uphill row by row (about 1 row every 20 s), jumping lanes
  where trees touch. Burning trees drop branches (visible creak first, then a fall; knockdown on hit).
  Smoke reduces visibility and makes the player cough when sprinting. Burning rows block movement;
  the map of passable lanes changes every 30 s.

**Phase A: the south edge.** Ironside on foot advance up the rows behind the fire, using the flames as
a screen, in pairs as before. Torchmen carry kerosene cans; shooting a can sets the carrier's row alight
in front of him and turns him back.
- **Ironside barks:** **THRALL:** "Push to the tents. Pairs." / **SERGEANT VOSS** (from `ch2_hard_cider`, if he survived it): "Every tenth tree. Like the book says." / **TOBIN STOYLE** (torchman): "More oil on the left. Let it run uphill." / **WES CRAKE:** "Tall one. Gold horse. Priority."
- **Gang barks:** **LETTIE** *(from the ridge, rifle)*: "Two by the third row. *(crack)* One by the third row. That's not a contest. I'm not counting these." / **GOLDIE:** "Nobody shoot near the red tent! Nobody shoot NEAR the red tent!" / **VIRGIL** *(running past with the ledger in both arms)*: "Not the ledger! Not the LEDGER!"
- **The Rufus beat (scripted, 40 s in).** **[RUFUS runs past Cash carrying two buckets. His coat-tail is
  on fire. He doesn't notice. Then he does. He stops. He looks at it. He sits down calmly in one of the
  buckets.]**
  > **RUFUS:** *(steam rising)* It's fine! It's fine. *(beat)* It's out. *(standing up, the bucket still on)* I'm lucky.

**Coldwell's call.** **[At the end of Phase A, the shooting pauses. From the bottom of the burning
orchard, COLDWELL's voice, not shouting, carrying anyway, flat as a rail.]**

> **COLDWELL:** Grim Particulars. The railroad wants its property. Send down the silver, and the rich boy who carried it, and the rest of you can walk out of this.

**[Every head in the clearing turns. Not to Cash; to each other. Then, one by one, to Cash, because
he carried the silver. PRATT is the first to say it.]**

> **PRATT:** *(panting, sooty)* He means you. You carried the silver out. Rich boy. *(beat)* He thinks you're *rich*.

```choice
id: ch2_orchard_fire.rich_boy
prompt: "PRATT: He thinks you're rich.  (The whole gang is looking at you. The fire is coming.)"
witnesses: [chr_pratt, chr_captain, chr_lettie, chr_hen, chr_goldie]
timer_s: 5
default: c
options:
  - key: a
    label: "\"I've got eleven dollars.\""
    tag: half_truth
    line: "CASH: (shouting down the slope) I'VE GOT ELEVEN DOLLARS, COLDWELL. COME AND GET 'EM."
    reply:
      - "LETTIE: (from the ridge, almost laughing) Six. Virgil took the hat."
      - "CASH: (shouting) SIX DOLLARS."
      - "(Down the slope, a pause. Then a single rifle shot that cracks the cider barrel beside Cash's head.)"
      - "CAPTAIN: (dragging him down) I believe that was a 'no', Cash."
    effects: {cover: 5}
  - key: b
    label: "\"He means Pratt.\""
    tag: blame
    line: "CASH: He means Pratt. Pratt carried the good spoons."
    reply:
      - "PRATT: (outraged, flattered) I did carry the good spoons!"
      - "GOLDIE: Pratt's not rich, he's just *educated*."
      - "PRATT: (straightening, in the firelight) A through M."
      - "CAPTAIN: Nobody's sending ANYBODY down that hill. (She fires twice into the dark, loud, defiant.) Step Five, Coldwell! We leave a RECEIPT!"
    effects: {cover: 5, loyalty: {chr_pratt: 1}}
  - key: c
    label: "Shoot at his voice."
    tag: rough
    line: "(CASH steps to the edge of the firelight and empties his revolver down the slope at the voice.)"
    reply:
      - "(Far below, the black horse sidesteps. COLDWELL does not.)"
      - "COLDWELL: (unhurried) Missed, rich boy."
      - "HEN: (quietly, beside Cash, watching him reload) He said it to you. Not to us. To you."
      - "CASH: He's guessing."
      - "HEN: (a long look) Men like that don't guess."
    effects: {cover: -5}
```

### 3. Deacon and the horse line
**[CUTSCENE. The fire has jumped into the apple trees at the east edge of the clearing, the two trees
that hold the horse line. Six horses rearing and screaming on a rope between two torches. And at the
same moment, across the clearing: PIP, who was told to get in the wagon, is running the wrong way,
back toward Cash's tent, which is burning at one corner.]**

> **PIP:** *(over his shoulder)* Your things, Cash! I'll get your things!

*(If `pip_promised_horses`: "I'll be quick! It's on the way to the horses! Mostly!")*

**[He dives into the tent. He comes out with Cash's saddlebag (the one with Biscuit's papers in it)
clutched to his chest, and the heirloom rifle in its sacking wrap, half dragged. He runs straight into
the open, toward the wagons. Two Ironside men at the edge of the rows raise their rifles at the running
figure.]**

**[DEACON, who has been helping Dee with the chuck wagon, sees it. He doesn't run; he can't, at
sixty-three. He walks, fast, into the open, and puts himself between the rifles and the boy, and fires
his old pistol at them, once, twice, steady. Then the rifles answer. DEACON sits down on the grass,
quite slowly, as if he has decided to rest.]**

> **PIP:** *(skidding to a stop)* Deacon?

**[Across the clearing, the first of the horse-line trees cracks and leans. The rope goes taut. The
horses are screaming.]**

```choice
id: ch2_orchard_fire.deacon_or_horses
prompt: "Deacon is down in the open. The horse line is burning. You can reach one first."
witnesses: [chr_pip, chr_hob, chr_dee]
timer_s: 6
default: b
options:
  - key: a
    label: "Deacon."
    tag: kind
    line: "(CASH runs to DEACON, firing at the rows as he goes, and drops beside him.)"
    reply:
      - "DEACON: (breathing hard; a hand pressed to his side; annoyed, of all things) You didn't need to come for me, son."
      - "CASH: Shut up, Deacon."
      - "DEACON: The horses can't walk out on their own. I can. (He can't.) I can."
      - "CASH: (hauling Deacon's arm over his shoulder) Then walk."
      - "(Behind them, HOB is already at the horse line. If he's wounded he does it one-handed, swearing at the knots in a soft voice.)"
    effects: {flags_set: [deacon_first]}
  - key: b
    label: "The horses."
    line: "(CASH turns from DEACON and runs for the burning horse line. Behind him, LETTIE comes down off the ridge at a sprint, and the CAPTAIN is already there, dragging DEACON by the collar toward the wagon.)"
    reply:
      - "DEACON: (as he's hauled away, calling after Cash, voice thin but clear) You go on. You go on, son. That's right. That's right."
    effects: {flags_set: [horses_first]}
```

### 4. Save the horses (calming under panic)
- Each tethered horse has a **panic** meter. A panicked horse rears and kicks (knockdown if Cash is
  behind it). **Approach from the front** at a walk (sprinting raises panic), hold `[CALM]` (Cash
  murmurs in French; this is the one time it doesn't matter who hears), then `[CUT]` the tether, then
  either `[LEAD]` it out or `[SEND]` it (slap, it bolts north; only works on a calmed horse).
- **Time pressure:** the second horse-line tree falls 50 s after the choice (`horses_first`) or 35 s
  after (`deacon_first`). Any horse still tethered when it falls breaks free in full panic and runs into
  the fire rows; it can still be caught and calmed, but it's much harder (chase through burning lanes).
- **`camp_prepared`:** the horses are already saddled and the line is tied with quick-release knots
  (`[CUT]` is instant), and the second tree falls 20 s later than listed above. Two more horses are
  realistically saveable.
- **Pip:** if `pip_promised_horses`, Pip is at the horse line holding Button Elizabeth's halter when the
  player arrives (he still ran for Cash's things first, in Part 3, because Cash's tent was on fire and
  "things" counted, in his head, as horses). He helps: Button Elizabeth is calmed automatically.
- **Hob:** if `hob_saved`, Hob saves two horses himself (Turnip Augustine and Mrs. Doyle Catherine; he
  goes to his own first). If `hob_wounded`, he saves one, slowly, and the player must do the other five.
- **Parsnip Marguerite** is the last on the line and refuses to move toward fire under any
  circumstances. She must be led backwards. **HOB:** "She don't like bridges, and she don't like this.
  Back her out, friend. She'll go backwards anywhere."
- **Barks while calming (Cash, low, French):** "Doucement. Doucement, ma belle." / "Je sais. Je sais. Moi aussi." / "Regarde-moi. Pas le feu. Moi."
- **Hob** (wherever he is): "Talk to 'em, Cash! Don't matter what you say! They just want to know somebody's not afraid!" / "You're doing it right! I don't know what language that is but you're doing it right!"
- **Honor +5 per horse saved by Cash** (not by Hob). Biscuit is never at risk: call her at any time and
  she comes through the smoke, and calmed horses will follow her.

### 5. The wagons and the red tent
- **The silver under the third row:** Virgil is already digging with his hands. One `[DIG]` prompt (5 s,
  under fire) gets the hampers into the supply wagon. **VIRGIL:** "I am NOT leaving the silver for the
  railroad! It's THEIR silver! That's the POINT!" If the player skips it, the silver is lost
  (`silver_lost_in_fire`) and Virgil does not speak for the whole ride.
- **Nell** has the chuck wagon (Mrs. Doyle Catherine in the traces if saved; if not, two of the gang's
  saddle horses, badly). **Objective:** escort the wagons down the north track past the pond while
  Ironside riders try to cut across from the burning rows.
- **Goldie's powder tent.** The fire is two rows from it.
  > **GOLDIE:** *(riding up beside Cash, black-faced, delighted and terrified)* Cash! My tent! When that goes up it's not going to be a big bang!
  > **CASH:** I know!
  > **GOLDIE:** It's going to be a *very* big bang! Lead them across it!
  - **Objective:** draw the Ironside riders across the lower rows by the red tent (ride close past it,
    firing, so they follow), then get clear. A 6 s fuse-like countdown appears when the fire reaches
    the tent.
  - **[The powder tent goes up. A fist of light. The three burning trees round it go over like
    dominoes, across the track behind the wagons, a wall of fire between the gang and the pursuit.
    The Ironside riders rein in.]**
  > **GOLDIE:** *(looking back at it, quietly, almost reverent)* ...*That* was a big bang.
- **[As the wagons pass the old cider press, it is burning. The Captain's cup is still on it. She sees it
  as she rides by. She doesn't stop.]**
- **[At the bottom of the orchard, through the flames, COLDWELL watches the wagons go. THRALL rides up
  beside him.]**
  > **THRALL:** Go round, sir? We can catch the wagons on the Whisperpines road.
  > **COLDWELL:** No. Let them run. *(He turns his horse.)* Fire does the paperwork.

### 6. The ride (the straight beat)
**[CUTSCENE. No music at first. The Whisperpines road, north-west, the dark. Behind them, the sky over
Buttermilk Valley is orange and getting smaller. The gang's two wagons and a string of horses, moving
at a walk because the horses can't do more. Nobody is talking.]**

**[In the back of the chuck wagon, DEACON lies on sacks with his head in DEE's lap. The bandage on his
side has come through red. DEE is holding pressure with both hands. CASH rides alongside. He looks at
the bandage. He ties Biscuit's reins to the tailboard and climbs into the wagon.]**

**[He kneels. He takes over from Dee without asking. And for the first time in the game, we see Cash's
hands do something he was taught by somebody very expensive. He unwinds the soaked bandage. He folds a
clean pad from a shirt, square, exact. He packs the wound and presses with the heel of his hand, his
arm straight, his weight behind it. With the other hand he finds the pulse at Deacon's wrist with two
fingers, not his thumb, and counts it against his own breathing, lips moving. He ties the fresh bandage
off with a flat knot that sits under the ribs where it won't rub, and checks it, and checks it again.]**

**[DEE watches his hands. She watches the whole thing. She watched the way the hotel doctor did this,
once, in Grand Terminus, for a Board member who choked on a fishbone, and she watched it from the
kitchen door. She looks at Cash's face. She looks back at his hands. She says nothing.]**

*(Sets `dee_knows`. No Cover change. No prompt. This is not a Cover event; it is a person deciding.)*

> **DEACON:** *(eyes half open)* That reminds me... of a man I knew...
> **DEE:** *(quietly)* Tell it tomorrow.
> **DEACON:** *(a long breath)* ...I will.

**[DEE takes off her shawl and puts it over Deacon. Then, after a moment, she reaches over and puts
her hand, briefly, on Cash's hand on the bandage. Then she takes it away.]**

*(If `deacon_first`: **PIP**, at the tailboard, holding the saddlebag he saved, says to Cash: "You came
for him." That is all he says. If `horses_first`: **HOB**, riding alongside with the string of horses,
says: "Every one of 'em's alive, Cash. Every one." That is all he says. Neither line is a joke.)*

**[The twins ride at the back. AMOS has his fiddle across his saddle. He lifts it. ABSALOM shakes his
head, once. AMOS lowers it. They don't play.]**

**[Wide. The wagons small on the dark road. The glow behind them. The pines ahead.]**

**TITLE CARD:** *Old money burns slow.*

**CHAPTER TWO COMPLETE.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash downed | Fail: restart at the current objective's checkpoint. ("Ironside doesn't send invitations.") |
| More than three gang horses lost | Fail: "Hob would have gone back in. You'd have had to stop him." Restart at Objective 4. |
| The chuck wagon destroyed or stopped by fire for 20 s | Fail: restart at Objective 5. |
| Ironside reach the wagons before the red tent goes up | Fail: restart at Objective 5. |
| Deacon is never fail-able; he is scripted. | |

## Optional and ambient lines
- **CORNY** (Phase A, firing calmly from his chair, which he has carried to the treeline): "Certainly not." *(bang)* "Certainly not." *(bang)* He is a very good shot. Nobody notices, because it's Corny.
- **VIRGIL** (carrying the ledger and the satchel through the smoke): "If anyone dies, I'm not taking it off their share. I want that noted. In the *ledger*."
- **WICK** (sitting in his rocking chair as the fire comes up the slope, being lifted, chair and all, into the supply wagon by Hob): "I was at the burning of— *(the chair tilts)* —of a lot of places, son. This one's pretty."
- **SERGEANT** (the camp dog) barks at the Ironside line, then runs to Cash's tent and comes out with a velvet slipper, which he drops at Cash's feet in the middle of the fight. **CASH:** *(kicking it into the fire)* "Not now, Sergeant." (No Cover change: nobody is looking.)
- **LETTIE** (on the ride, if the player rides beside her): she doesn't speak. She hands Cash her canteen. He drinks. She takes it back.
- **CAPTAIN** (on the ride, if the player rides beside her; quietly, to no one): "Thorne's Crossing burned like that. In the dark. Twenty men and kerosene." *(beat)* "They always come at night, children. They don't like to watch."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Standing for the Captain (Habit Check refined / rough) | -2 / 0 | |
| Waiting with Pip: hold the horses / go to sleep / the story | 0 / 0 / -2 | |
| Rich boy: six dollars / blame Pratt / shoot at his voice | +5 / +5 / -5 | |
| Each gang horse saved by Cash (max 6; Hob's own saves don't count) | | +5 each |
| Deacon first / horses first | | 0 / 0 (sets who thanks you) |
| The bandage (Dee) | none: sets `dee_knows` | |

## Rewards
- Chapter 3 opens. The gang relocates to the Whisperpines (`ch3_splinter`); Applejack Orchard becomes a
  burned landmark in free roam (blackened rows; by Chapter 5 the stumps have green shoots; Deacon's
  line about the trees growing back is true).
- **Persistent states:** Deacon wounded (slower for the rest of the story, per `characters.md`); Hob's
  arm if `hob_wounded`; the heirloom rifle and Biscuit's papers are safe because Pip saved them (Pip has
  no idea what's in the saddlebag; a Cover irony to pay off in Chapter 5: at the trial, Pip says "I
  saved his *things*. I didn't *look*.").
- Flags: `dee_knows`, `deacon_first` or `horses_first`, `deacon_wounded`, `horses_saved_count` (0 to 6),
  `orchard_burned`.
- Lost: whatever wasn't in the wagons (systems: camp upgrades bought in Chapter 2 reset to basic;
  Virgil's ledger survives).
- Collectible: **A Burned Apple Branch** (from the horse-line tree; Hob carves it into a horseshoe nail
  box in Chapter 3).

## Notes for builders
- This mission's last scene is **completely straight**. No barks, no slips, no jokes, no music until the
  title card. If a systemic bark tries to fire on the ride (camp_idle, horse_praise, anything), suppress
  it. That is a hard rule for this scene.
- **Fire system:** grass fire spreads uphill fast and downhill slow; trees ignite from neighbours
  within 4 m; branches fall 8 to 15 s after ignition. Lanes close and open as fuel burns out. The player
  must be able to read the fire: bright orange is coming, dull red is spent and passable.
- **Horse panic and calming** is an extension of `ch1_horse_sense`'s calming. Panicked horses must be
  dangerous from behind and safe from the front. Make the French murmurs audible; they are the point.
- **Coldwell never fires at Cash himself** in this mission. He watches. His only shot is the warning
  one in the "six dollars" reply.
- **Deacon's wound** is scripted regardless of player choice; both options must feel right. The
  thank-you lines on the ride are the only difference, and they should land quietly.
- The bandage cutscene should be animated with care: the precision is the story. The flat knot, two
  fingers at the wrist, the straight arm. Dee's eyes go to the hands, then the face, then the hands.
