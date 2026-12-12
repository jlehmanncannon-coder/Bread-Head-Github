# ch4_dividend_day: Dividend Day

| Field | Value |
|---|---|
| Chapter | 4, mission 9 of 14 (new; slots after `ch4_double_entry`, before `ch4_mabels_wedding`) |
| Giver | the Captain |
| Start | The map table at Frostbite Ridge; then the Sky Line aerial tramway over Bitterwater Gorge |
| Prerequisites | `ch4_double_entry`; uses `miners_trust` from `ch4_the_grievance` if set |
| Unlocks | `ch4_mabels_wedding` (the wedding invitation arrives at camp the next morning) |
| Gang present | Goldie (lower angle station), Hen (ridge overwatch), Hob (mules at the bottom); the Captain at the map table and the split |
| Teaches | **aerial tramway traversal** (riding buckets, hand-over-hand on the track cable), **swinging-platform gunfight** (both shooter and target moving), **lowering loot by rope**, a camp **split** choice |
| Length | 20 to 25 minutes |
| Reason to exist | The chapter's biggest open-air action before the mine. Cash robs a shipment that is partly his own money, from a company that is short-weighing men he has met. It is the clearest version of the game's knife (bible theme 4): he could fix this with a signature, and instead he is hanging off a wire. |
| Best laugh | Cash, hanging under a bucket 80 m above the gorge, to the guard inside: "Don't. Those are my coupons." |

---

## Part 1: Step Six and a Half

**[INT. MILL, night. The CAPTAIN's map table is a stamp-mill feed table. On it, a hand-drawn map of
the Sky Line: a cable tramway running 1.8 km from the Glory Hole head-frame, across Bitterwater
Gorge, down to the railhead at Pickaxe. Iron towers like gallows on stilts. Buckets the size of
bathtubs.]**

> **CAPTAIN:** First Monday of the quarter, the Glory Hole sends its dividend down the Sky Line. Refined gold. One iron bucket, bolted shut, with an Ironside man in the bucket in front and another in the one behind. At the railhead it goes on the H.T. to Grand Terminus, to the shareholders. *(beat)* People who have never seen this mountain, children. People who think gold comes from a bank.
- If `miners_trust`:
> **CAPTAIN:** Our information comes from Mr. Isaac Thrale, who sends his regards and says the tram-house brakeman is a friend.
- Else:
> **HEN:** I watched it go down last quarter. Two guards. One bucket that rides lower than the others. That's the one.

> **CAPTAIN:** Step Seven is the vault. Step Seven costs money: powder, horses, Goldie. So, Step Six. *(beat)* And a half.
> **GANG:** *(flat)* Step Six and a half.
> **AMOS:** Can you chant a half?
> **ABSALOM:** We just did.

> **GOLDIE:** If I blow the haul-rope grip at the lower angle station, the whole line stops. Every bucket hangs wherever it is. *(happily)* Little stick for the grip.
> **CAPTAIN:** And the bucket with the gold stops over the gorge.
> **HEN:** Over the snowfield. I'll time it. *(to Cash)* Then somebody goes out on the wire.
> **CASH:** How much gold?

**[A pause. Nobody knows. Then CASH, looking at the map, says it anyway.]**

> **CASH:** *(absently)* Fourth quarter's the fat one. Nine hundred-odd ounces. They hold the third quarter back so the annual reads better.
> **GOLDIE:** *(delighted)* How do you know *that*?

```choice
id: ch4_dividend_day.how_much
prompt: "GOLDIE: How do you know THAT?"
witnesses: [chr_goldie, chr_captain, chr_hen, chr_hob, chr_virgil]
timer_s: 6
default: c
options:
  - key: a
    label: "Overheard a banker."
    tag: blame
    line: "CASH: Banker in Pickaxe. Crale. Talked the whole time Virgil and I were robbing him."
    reply:
      - "VIRGIL: (from his ore cart, not looking up) He did talk a great deal."
      - "GOLDIE: (disappointed) Oh. I thought you'd done a sum. I love a sum."
    effects: {cover: 5, flags_set: [blamed_crale]}
  - key: b
    label: "Chemistry."
    tag: half_truth
    line: "CASH: Assay figures. Glory Hole runs about an ounce and a half a ton. They crush six hundred tons a quarter. The rest is arithmetic."
    reply:
      - "GOLDIE: (seizing his arm, thrilled) You know the ASSAY RATIO."
      - "HEN: (quietly, to no one) He knows a lot of ratios."
      - "GOLDIE: Cash. Cash. Do you know what we could MAKE if—"
      - "CAPTAIN: Goldie."
      - "GOLDIE: (letting go) Later. We'll talk later. About ratios."
    effects: {cover: -5, loyalty: {chr_goldie: 2}}
  - key: c
    label: "Guessed."
    tag: deflect
    line: "CASH: Guessed. Big mountain. Big number."
    reply:
      - "HOB: (nodding slowly) That's how I guess too. With horses. Big horse, big number."
      - "CAPTAIN: (moving on) Then we'll find out."
    effects: {cover: 2}
```

---

## Part 2: The upper terminal

**[EXT. GLORY HOLE HEAD-FRAME, dawn. The tram house: a great timber shed where the cable comes in
round a horizontal bullwheel the size of a carousel. Buckets clank in on the rail, are filled with ore
from a chute, and swing back out over the drop. Ironside on the platform. And, on a special bucket
fitted with a buttoned leather seat and a fur rug: SUPERINTENDENT LYLE-RANSOME, riding down to
see the dividend off at the railhead.]**

### 1. Get on the line (stealth)
- Objective: board an empty ore bucket behind the dividend bucket without being seen. Approach through
  the ore bins and under the loading chute. Guard patrols; the bullwheel's noise masks footsteps when
  it's turning (it stops for 6 s each time a bucket is filled; freeze then).
- If `miners_trust`: **ENOCH RUDD**, the tram-house brakeman, 60s, deaf in one ear from the bullwheel,
  is at the brake lever. He doesn't look at Cash. He says, loudly, to nobody:
> **ENOCH:** Bucket eleven's empty. Nobody in bucket eleven. Nobody'd *ever* be in bucket eleven.
  (Marks the right bucket; skips the stealth search.)
- The dividend bucket, painted maroon with a gilt H, clanks out over the edge. Guard bucket ahead.
  Guard bucket behind. Lyle-Ransome's leather bucket two behind that. Then Cash's empty one.

### 2. Ride out
**[EXT. THE SKY LINE. Cash crouches in a swaying iron bucket as it leaves the terminal and the
ground falls away: 20 m, 50 m, 80 m. The gorge opens below, white and blue. Wind. The cable sings.]**

- Ride for 40 s (the player can look around; first-person is recommended by a prompt).
- Ahead, Lyle-Ransome, in his leather bucket, pours himself a coffee from a flask, turns, and sees
  Cash two buckets behind. They look at each other across 30 m of air.
> **LYLE-RANSOME:** *(calling back, puzzled more than alarmed)* You. The expensive jaw.
> **CASH:** Morning.
> **LYLE-RANSOME:** *(to the guard bucket ahead, without hurry)* Corporal Brann. There is a man in bucket eleven.

---

## Part 3: The gorge

### 3. Goldie's stick
**[EXT. LOWER ANGLE STATION, far down the line. GOLDIE, on the tower, wedges a short stick of
dynamite into the cable grip, lights it, and climbs down very fast, singing.]**
> **GOLDIE** *(faint, from far below)*: STAND BACK! Further! Further than you THINK!
- The grip blows. A sound like a church bell dropped down a well. The whole line jerks and stops.
  Every bucket swings wildly on its hanger. Cash's bucket stops 25 m behind the dividend bucket, over
  the deepest part of the gorge. Hen, on the ridge, a tiny figure:
> **HEN** *(distant, carried on the wind; she doesn't shout, it just arrives)*: Over the rocks. Not the snowfield. Goldie was early.
> **GOLDIE** *(distant)*: I was ENTHUSIASTIC.

### 4. Hand over hand (traversal)
- Objective: reach the dividend bucket. Climb out of the bucket onto its hanger arm, then go
  hand-over-hand along the track cable (stamina bar; rest by hooking a leg over the cable; wind gusts
  push you, shown by the cable's sway). On the way, pass Lyle-Ransome's leather bucket.
> **LYLE-RANSOME:** *(as Cash goes hand over hand directly above him)* I'd offer you a coffee, but you'd have to let go.
> **CASH:** I'll have it later.
> **LYLE-RANSOME:** *(sipping)* There won't be a later. The company is very thorough about later.

```choice
id: ch4_dividend_day.superintendent
prompt: "(LYLE-RANSOME is directly below you, in a leather seat, with a coffee and a pocket pistol on the rug.)"
witnesses: []
options:
  - key: a
    label: "Take his pistol."
    tag: rough
    line: "(CASH hooks his legs on the cable, hangs upside down, plucks the pistol off the rug, and throws it into the gorge.)"
    reply:
      - "LYLE-RANSOME: (watching it fall for a long time) That was a gift."
      - "CASH: From who?"
      - "LYLE-RANSOME: Myself."
    effects: {flags_set: [ransome_disarmed]}
  - key: b
    label: "Tell him about the scales."
    tag: kind
    line: "CASH: Your scales are short by one in eight, Mr. Lyle-Ransome. Twelve and a half percent off every man who goes down that hole."
    reply:
      - "LYLE-RANSOME: (looking up, genuinely interested for the first time) You checked?"
      - "CASH: I checked."
      - "LYLE-RANSOME: (thoughtful) Twelve and a half is very high. The board approved ten. (sipping) Someone's been greedy. I'll look into it. (beat) Not for them. For the board."
    effects: {honor: 2, flags_set: [ransome_told_scales]}
  - key: c
    label: "Drink his coffee."
    tag: refined
    line: "(CASH reaches down, takes the cup out of his hand, drinks it, and gives it back.)"
    reply:
      - "CASH: (grimacing) Bitter. Over-roasted. You're being robbed by your grocer."
      - "LYLE-RANSOME: (staring at the cup) ...I am, aren't I. (beat) Where did you learn coffee?"
      - "CASH: (moving on, hand over hand) Same place you did."
    effects: {flags_set: [ransome_suspects]}
```
- No gang witnesses: no Cover change. `ransome_suspects` gives Lyle-Ransome a line in Chapter 7 if he
  appears among Convention delegates (optional cameo).

### 5. Bucket to bucket (swinging gunfight)
- **Corporal Brann** in the guard bucket ahead of the dividend bucket and **a second guard** in the one
  behind open fire. **Mechanic:** every bucket is a pendulum. Firing, being hit, and wind all make
  them swing. The player on the cable can only shoot one-handed (high sway); from inside a bucket
  (after reaching the guard-behind bucket and knocking the guard out over the rim onto the snowfield
  20 m below: he lands in a drift, unhurt, swearing) the player can brace and shoot two-handed.
- **Hen's overwatch:** Hen fires from the ridge at whichever guard is exposed when his bucket swings
  out. The player can time it: shoot Brann's bucket hanger to swing him into Hen's line.
- **FOCUS** here is strongly encouraged: the pendulum timing is the puzzle.
> **FONTCOURT** *(in FOCUS)*: The target moves. You move. The world moves. Only the elbow is still, young master.
- Brann, hit or disarmed, surrenders by throwing his rifle out of the bucket and putting his hands up,
  which makes the bucket swing so much he has to grab the rim again.
> **BRANN:** I surrender! *(swinging)* I take it back! I need my hands!

### 6. The gold
- Climb onto the dividend bucket. It is bolted shut with a padlocked iron lid. Options (player's
  choice in play, not a dialogue choice): shoot the padlock (three hits; ricochets), or use the
  bucket's own release lever (the strongbox lid is designed to be opened at the railhead by tripping
  a dog; Cash knows where the dog is because he had a tin model of this exact tramway at eight.
  If he uses it: `[HABIT CHECK: refined (trip the release dog) / rough (shoot the lock) | 0, witness: chr_hen (suspicion only; see notes)]`.)
> **HEN** *(if Cash trips the dog)*: You knew where the catch was.
- Inside: canvas bags of small gold bars, each stamped HCM and an assay number. Twelve bags.
- **Lower the gold.** Prompt: tie each bag to the bucket's hoisting rope and pay it out to Hob, who
  waits 80 m below on the snowfield (the bucket is now over it after the swinging fight walked the
  line a little) with four mules. Twelve bags, a short repeated action with rope tension feedback.
  Ironside riders appear on the gorge road during the last four bags: cover Hob from the bucket with
  the rifle (Brann's, if he dropped it into Cash's bucket; otherwise Cash's own).
> **HOB** *(far below, to the mules, while bullets kick snow)*: Easy, friends. It's just money. Money's not scary. *(beat)* It's a little scary.

### 7. Down
- The line won't move. Cash slides down the hoisting rope to the snowfield (traversal: hand brake on
  the rope; friction heat if he goes too fast; gloves matter: the fleece-lined coat's gloves from
  `ch4_cold_comfort` remove the burn).
- Mount up with Hob. Ride out along the gorge bottom with the mules while Ironside fire from the line
  and the gorge road. Hen and Goldie join at the lower angle station; Goldie is sooty and joyful.

**[A moment on the ride, at the mouth of the gorge. Cash looks back up at the line: the maroon bucket
with the gilt H, swinging empty over the gorge, 80 m up.]**

- If **Hen is In the Know** (`hen_in_the_know` from `ch4_snow_tracks`):
> **HEN:** *(riding beside him, low)* Some of that's yours.
> **CASH:** Twelve percent of the common. In trust. Since I was nine.
> **HEN:** So you robbed yourself.
> **CASH:** I robbed myself to pay back the men I was robbing.
> **HEN:** *(after a while)* That's either the best thing you've done or the stupidest.
> **CASH:** It can be both.
> **HEN:** It's usually both. With you.
- Else:
> **HEN:** *(riding beside him, looking at his face)* You look like a man who lost something.
> **CASH:** Long way down.
> **HEN:** It wasn't the drop you were looking at.

---

## Part 4: The split

**[INT. MILL, night. Twelve canvas bags on the stamp-mill feed table. The gang crowds round. VIRGIL
is weighing bars on a little brass balance he swears is honest. The CAPTAIN stands at the head of the
table.]**

> **VIRGIL:** Nine hundred and fourteen ounces. *(he looks at Cash; Cash looks at the ceiling)* That's a great deal of Step Seven.
> **CAPTAIN:** It is. *(beat)* It's also the miners' eighth. One bar in eight on that table was short-weighed off a man in Pickaxe.
> **DEACON:** *(from his pallet, quiet)* Heard.
> **CAPTAIN:** *(to Cash)* You were at the Hall. You tell me.

```choice
id: ch4_dividend_day.split
prompt: "CAPTAIN: One bar in eight is the miners'. You were at the Hall. You tell me."
witnesses: [chr_captain, chr_virgil, chr_deacon, chr_lettie, chr_goldie, chr_hen, chr_hob, chr_pratt, chr_dee]
options:
  - key: a
    label: "Give them their eighth."
    tag: kind
    line: "CASH: Give them their eighth. Isaac Thrale. The Benevolent Hall. Tonight."
    reply:
      - "CAPTAIN: (a long breath) That's a hundred and fourteen ounces of Step Seven."
      - "CASH: It was never Step Seven. It was theirs."
      - "CAPTAIN: (nodding slowly, then louder, to the room) Step Six and a Half, children. Give it back."
      - "GANG: (for once, nearly together) Step Six and a Half."
      - "VIRGIL: (writing) Less a hundred and fourteen ounces. We're four dollars short. And a hundred and fourteen ounces."
    effects: {honor: 10, loyalty: {chr_deacon: 2, chr_captain: 1, chr_virgil: -1}, flags_set: [miners_paid]}
  - key: b
    label: "Keep it for Step Seven."
    tag: rough
    line: "CASH: Keep it. The vault's bigger. We pay them back out of the vault."
    reply:
      - "CAPTAIN: (looking at him a long moment) That's a promise to pay in more of this."
      - "DEACON: (quietly) Now you're learning economics."
      - "(Nobody laughs.)"
    effects: {cover: 2, loyalty: {chr_captain: 1, chr_deacon: -1}, flags_set: [miners_promised]}
  - key: c
    label: "Give them my share."
    tag: refined
    line: "CASH: Keep the gang's. Take my share to the Hall. All of it."
    reply:
      - "VIRGIL: (pen stopping) Nobody gives up their whole share."
      - "LETTIE: He does. He always does. He gave away a boot once."
      - "VIRGIL: (writing, slowly) Nobody gives up their whole share twice, Cash. Not unless they've got another one somewhere."
      - "DEE: (loudly, banging the pot) Eat. All of you. Before Virgil turns it into a sum."
    effects: {cover: -2, honor: 5, flags_set: [miners_paid_by_cash]}
```

### 8. Delivery (only if a or c)
- Ride down to the Benevolent Hall at shift change. Isaac and Mrs. Durrow are there; the miners are
  coming up, black-faced, lamps lit. Cash puts the bags on the trestle table.
> **ISAAC:** *(not touching it)* They'll say we stole it.
> **CASH:** You did. Twelve years ago. A bit at a time. *(beat)* We're just giving it back slower than they took it.
> **MRS. DURROW:** *(opening the Book of the Mountain at the back page, writing a line, turning it to show him)* "Visitors returned." *(beat)* It's in now.
- If `miners_paid_by_cash`, Isaac adds: "This is your share. Just yours. I can count, son." **CASH:**
  "Then you know it's not enough." **ISAAC:** "No. But it's a start. Most men never start."

**Mission complete.** The next morning, a wedding invitation (hand-lettered, not engraved) is found
pinned to the mill door. (`ch4_mabels_wedding` opens.)

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash falls from the cable or a bucket | Death fail (the gorge is 80 m). Restart at the last bucket checkpoint. |
| Hob or the mules are lost during the lowering | Fail. Restart at Objective 6. |
| Lyle-Ransome is shot | Blocked: Ironside's own guards will not fire near him and neither will Cash's crosshair (the game treats him as a protected story NPC this chapter). |
| All twelve bags dropped (rope cut) | Not a fail: bags land in the snowfield; Hob must collect them under fire (longer, harder). |

## Optional and ambient lines
- **ENOCH** (if `miners_trust`, when the grip blows): "Bless me. The line's stopped. I wonder who could have stopped the line. *(pulling his cap over his eyes)* I'm deaf in this ear."
- **BRANN** (in the bucket, after surrendering, to Cash): "How long are we up here?" **CASH:** "Until someone fixes the grip." **BRANN:** "Who fixes the grip?" **CASH:** "You'll find out."
- **GOLDIE** (riding home): "That was a medium bang. You'll know a big bang. The vault. The VAULT, Cash."
- **HOB** (to the mules, at camp): "You carried gold today, friends. You're the richest mules in the mountains. Don't let it change you."
- **PRATT** (at the split): "As the Romans said, *aurum est mobile*." **CASH:** *(automatically)* "That's—" `[HABIT CHECK: refined / rough | -5, witness: chr_pratt]` If refined: "—actually rather good." **PRATT:** "Is it? (beat) What did I say?"
- **DEACON** (late, if `miners_paid`): "Twenty years I laid their track. Never once saw a railroad give anything back. (beat) I still haven't. But I saw *you*."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| How much: banker / assay / guessed | +5 / -5 / +2 | |
| Superintendent: pistol / scales / coffee | 0 | 0 / +2 / 0 |
| Habit Check: release dog (refined; Hen only) | 0 (Hen suspicion +, systems) | |
| Split: give eighth / keep / my share | 0 / +2 / -2 | +10 / 0 / +5 |
| Habit Check: Pratt's Latin (refined) | -5 | |

## Rewards
- Camp funds: 914 oz less the chosen split (camp economy converts at the systems' bullion rate). Cash's
  personal share, unless given away.
- **Brann's rifle** (an Ironside-issue lever rifle; historical basis and stats from the gunplay agent's
  Ironside loadout).
- Sky Line unlocked as a fast-travel/traversal route between Pickaxe and the Glory Hole (ride the
  buckets; Ironside guard it after this mission).
- Flags: `miners_paid` / `miners_promised` / `miners_paid_by_cash`, `ransome_suspects`,
  `ransome_told_scales`, `blamed_crale`.

## Notes for builders
- Buckets are rigid bodies on a pendulum joint hanging from a carriage that is fixed to the cable once
  the line stops. Keep pendulum periods around 3 to 4 s so FOCUS timing is learnable.
- The release-dog Habit Check has no Cover effect because Hen is the only witness and she is either
  already In the Know or already knows (bible: she knew from his boots). Use it to raise Hen's
  per-member suspicion only if she is not In the Know.
- `miners_promised` should pay off: if the gang reaches the vault in `ch4_glory_hole` and Cash spends
  any of his personal funds afterward at the Pickaxe Benevolent Hall (a donate interaction), the flag
  becomes `miners_paid`. If never paid, Isaac has one line in the epilogue's Hickory Hollows mail
  sack: a letter that says only "Still waiting. G.T."

## New named characters
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_enoch` | Enoch Rudd | tram-house brakeman on the Sky Line; miners' friend | Glory Hole head-frame / Sky Line | Deaf in one ear from the bullwheel; says helpful things loudly to nobody | `ch4_dividend_day` |
| `chr_brann` | Corporal Brann | Ironside guard riding the dividend line | Sky Line over Bitterwater Gorge | Short, flustered, surrenders and un-surrenders in the same breath | `ch4_dividend_day` |
