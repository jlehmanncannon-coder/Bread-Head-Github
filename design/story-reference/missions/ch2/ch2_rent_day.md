# ch2_rent_day: Rent Day

| Field | Value |
|---|---|
| Chapter | 2, mission 5 of 15 (new; slots after `ch2_the_stud_book`) |
| Giver | Virgil Stokes (the Captain signs off) |
| Start | Applejack Orchard camp, Virgil's ledger table; then the Lantern Lane, a sunken lane between hedgerows 4 km east of Humble Pie |
| Prerequisites | `ch2_the_stud_book` |
| Unlocks | `ch2_the_long_furrow` |
| Teaches / showcases | spyglass observation, ambush planning (pick a firing position), hedgerow gunfight with shelter, shooting a vehicle's wheel or horse-team traces, lasso a fleeing driver, looting a strongbox; honor choice with money |
| Length | 18 to 24 minutes |
| Reason to exist | Shows the Plan of Consolidation biting in Buttermilk Valley: rents called in early to pay for the Harvest Ball. Gives Cash the first proof that his family's money comes off these farms, and his first try at steering the gang from the Hall toward another target. |
| Best laugh | Erasmus Thrupp, hands up: "This is highly irregular. Robbery isn't scheduled until the fourth quarter." |

---

## Opening: four dollars short

**[Camp, early. VIRGIL sits at a packing-crate desk under an apple tree, ledger open, glasses on his
nose. He calls Cash over without looking up.]**

> **VIRGIL:** We're four dollars short.
> **CASH:** Of what?
> **VIRGIL:** Of everything, Cash. Step Four wants waiter's coats, a hired wagon, two kegs of lamp oil for the fireworks distraction, and Goldie says "a little something extra", which is never little and never extra. *(taps a letter)* So. Rent day.
> **CASH:** We don't pay rent.
> **VIRGIL:** *We* don't. The valley does. *(he holds up the letter)* An old friend from the Savings & Trust. Still a clerk, poor man. He says the Bank has moved Quarter Day up a fortnight in Buttermilk. Every farm pays this week. The collector's doing his rounds today with a strongbox.
> **CASH:** Why would they move Quarter Day?
> **VIRGIL:** *(finally looking up)* Why does a bank do anything early, Cash? Somebody wants the money for something.

**[THE CAPTAIN wanders over with her coffee.]**

> **CAPTAIN:** A bank collector. On a country lane. With a box.
> **VIRGIL:** Six hundred, maybe seven.
> **CASH:** *(too quickly)* We should do this instead.
> **CAPTAIN:** Instead of what?
> **CASH:** Instead of the Hall. A box on a lane. Simple. Nobody gets hurt. Nobody's mother— *(stops)* Nobody's... silver. Gets.
> **CAPTAIN:** *(studying him)* We'll do both, Cash. Step Four and a half. *(to Virgil)* Take Hen and Nell. And take Cash before he starts writing Steps of his own.

---

## Objectives

### 1. Ride out with Hen, Nell and Virgil
- Four riders. Nell drives an empty buckboard ("for the box; boxes don't ride well"). Virgil rides a
  mule called Interest, which he insists is a fine name for a mule.
- **Hen (scouting ahead):** "Gig. Two-wheeled. One horse, overworked. Driver's in black. Two outriders.
  Shotguns. Four more on foot at the farms, walking ahead with papers." *(beat)* "Papers make men walk
  stiff."

### 2. Watch the Ambler farm (spyglass)
- Hen leads them to a copse above **Ambler's Rest**, a small orchard farm with a stone house, a cider
  shed and a hand-painted sign: AMBLER. APPLES. ASK.
- Prompt: `[SPYGLASS]`. Mark the collector, the outriders, and the bailiffs on foot (marked targets
  stay highlighted in the ambush).
- **Through the glass:** the collector, **ERASMUS THRUPP**, thin, black frock coat, a ledger under his
  arm like a hymnal, stands at the farmhouse door. An old man, **ELIAS AMBLER**, and his daughter
  **RUTH** are arguing with him. A boy, **BENJY**, about ten, watches from the cider shed. The audio comes
  in through the glass, thin and far away:

> **THRUPP:** —an acceleration, Mr. Ambler, not an eviction. Quarter Day has simply arrived early, like a guest who is very keen.
> **ELIAS:** That's my seed money. That's next year.
> **THRUPP:** Next year is a matter for next year, sir. This is a matter for this year. *(he holds out a hand)* Sixty-one dollars.
> **RUTH:** And if we don't have sixty-one?
> **THRUPP:** Then the Savings & Trust will be delighted to take the orchard instead. We have a form for that. It's green.

**[Ruth goes inside. Comes out with a tobacco tin. Counts it into Thrupp's hand. He counts it again.
He writes a receipt with great care and nails a notice to the door: NOTICE OF ACCELERATION.]**

> **VIRGIL:** *(quietly, beside Cash)* I used to write those. Green form for land. White for money. Pink for "we're sorry", which we never used. *(beat)* Nine years. He's holding the pen wrong.

```choice
id: ch2_rent_day.virgil_pen
prompt: "VIRGIL: Nine years. He's holding the pen wrong."
witnesses: [chr_virgil, chr_hen]
options:
  - key: a
    label: "How do you hold it?"
    tag: kind
    line: "CASH: Show me how you'd hold it."
    reply:
      - "VIRGIL: (surprised; nobody has ever asked. He takes a pencil from his coat and holds it, delicately, precisely, and for a second looks like a different man.) Like that. Light. You let the pen do the sum."
      - "CASH: Looks right."
      - "VIRGIL: (putting it away, curt again) It IS right. Not that anybody cares. Watch the outriders."
    effects: {loyalty: {chr_virgil: 1}}
  - key: b
    label: "He's holding it fine."
    tag: refined
    line: "CASH: That's a standard clerk's grip. Thumb's a touch high, but the bank teaches it that way."
    reply:
      - "VIRGIL: (very slowly turning his head) The bank teaches it that way."
      - "CASH: So I'm told."
      - "VIRGIL: By who?"
      - "HEN: (without lowering her glass) Outriders are mounting."
    effects: {cover: -5}
  - key: c
    label: "Say nothing."
    tag: deflect
    line: "(CASH says nothing. He watches the old man stand in his doorway, looking at a nail.)"
    reply:
      - "VIRGIL: (to himself) Sixty-one. I'd have made it sixty and called it kindness. Nobody would have known. That's the trick."
    effects: {}
```

- **Reading the notice.** When the gig moves on, the player can ride down and read the notice on the
  Amblers' door (optional; Ruth watches from the window and does not come out). It is signed in print:
  *By authority of the Acting Chairman, T. Harrowgate, under the Plan of Consolidation, Phase Two.
  Proceeds applied to the general account and to the Harvest Ball Fund.* Cash reads it twice. No
  Cover effect (no witnesses near the door). Journal: *"They're paying for the fireworks."*

### 3. Choose the ambush point
- The gig's route runs down the **Lantern Lane**: a sunken lane two metres deep between old hedgerows,
  with a stone bridge at the bottom and an iron lantern-post at each end. Three positions are offered
  on the map; each changes the fight:
  - **The bridge** (head-on): Nell blocks it with the buckboard. Easiest stop, hardest fight; the
    outriders have the lane walls.
  - **The hedgerow** (flank): Cash and Hen in the hedge on the high side. Good shelter, but the gig can
    bolt.
  - **The lantern-post** (Goldie-style: cut the post so it falls across the lane). Virgil: "That's
    Harrowgate property. Is it? Everything's Harrowgate property. Cut it."
- **Hen:** "Pick. They're three minutes out. Two and a half. They've a tired horse; it's three."

### 4. The ambush (gunfight)
- Enemies: 2 mounted outriders (shotguns), 4 **bailiffs** on foot (revolvers and one rifle), led by
  **GROVER MALLORY**, a big bailiff foreman in a bowler, who fights like a man who has had a lot of
  doors slammed on him.
- **Gunplay notes:** the lane is a corridor with a high side and a low side; elevation matters. The
  hedgerows are *soft* shelter: they stop sight, not bullets (gunplay agent: penetration on hedge
  material). Stone sections of wall are hard shelter. Shooting the lane's lantern glass in the dusk
  drops a pool of light and blinds the bailiffs near it for 3 s. Put that on a hint after 40 s.
- **Grover barks:**
  - "This is a BANK matter! You can't rob a bank matter!"
  - "I've been shot at by farmers, I've been shot at by widows, I'm not scared of a man in a hedge!"
  - *(reloading)* "Mr. Thrupp, stay in the gig! Stay in the gig, sir! ...He's not in the gig."
  - *(knocked flat)* "I'm going to write a strongly worded receipt about this."
- **Virgil** fights from behind his mule, which is not happy about it. "Interest! Stand still! Interest
  never stands still. I should have known that."
- **Nell** (if the bridge was chosen): "Buckboard's taking hits! The buckboard is taking HITS, Cash, I just
  painted the tailboard!"

### 5. The gig bolts
- When the last bailiff falls, Thrupp whips the gig's horse into a gallop and bolts down the lane with
  the strongbox. Chase on Biscuit, 800 m along the lane and out across a stubble field.
- Options to stop it (any works):
  - **Shoot the wheel** (spokes break after 3 hits; the gig slews into a haystack).
  - **Shoot the traces** (the leather straps; the horse runs free and the gig stops in a furrow).
    Gunplay: small target, high reward; FOCUS recommended.
  - **Lasso Thrupp** off the seat.
  - **Do not shoot the horse.** Hits on the gig horse are blocked in this mission (shots go wide). Hen:
    "Horse didn't call in any mortgages."

### 6. Erasmus Thrupp
**[Thrupp, dazed, sitting in the stubble with his ledger clutched to his chest. He raises his hands
and is very offended.]**

> **THRUPP:** This is highly irregular. Robbery isn't scheduled until the fourth quarter.
> **NELL:** You have robbery *scheduled*?
> **THRUPP:** We budget for it, madam. Everyone budgets for it. *(to Virgil, squinting)* Do I know you?
> **VIRGIL:** *(very still)* No.
> **THRUPP:** You look like a man who was let go from the Grand Terminus branch in eighty-eight.
> **VIRGIL:** I look like a man who's robbing you, Erasmus.
> **THRUPP:** *(pause)* ...Stokes? Virgil Stokes? Oh, Stokes. Oh, they never should have let you go. Your columns were *beautiful*.

**[Virgil, for a moment, doesn't know what to do with that. Then he takes the ledger out of
Thrupp's hands.]**

### 7. The strongbox
- The strongbox is locked. Prompts: shoot the lock (fast, loud) or have Virgil pick it (slow, quiet; he
  knows the bank's model: "Merriweather-type. Two tumblers. They saved money on the third.").
- Inside: **$640** in notes and coin, in neatly banded paper envelopes, one per farm, each with the
  family's name on it. AMBLER. $61. HOLLOWELL. $44. PRUITT. $38. THE WIDOW CREE. $19. Thirty-nine more.
- Virgil reads the ledger's front page aloud, with professional interest.

> **VIRGIL:** "Accelerated collections, Buttermilk district. Phase Two." *(turning a page)* "Applied: forty percent to the Harvest Ball Fund." *(beat)* They're robbing the valley to pay for the party we're robbing.
> **HEN:** That's tidy.
> **VIRGIL:** *(turning another page; his voice changes)* "Remainder held in abeyance to the Heir's Trust, pending the Convention." *(he looks up)* The Heir's Trust. There's some Harrowgate brat sitting in a big chair somewhere getting fat on sixty-one dollars of Elias Ambler's seed money.
> **CASH:** *(very still)*
> **VIRGIL:** I'd like to meet him. I'd like to show him this column.

```choice
id: ch2_rent_day.heirs_trust
prompt: "VIRGIL: I'd like to meet him. I'd like to show him this column."
witnesses: [chr_virgil, chr_hen, chr_nell]
timer_s: 8
default: c
options:
  - key: a
    label: "Heir's probably dead."
    tag: blame
    line: "CASH: Heir's probably dead. Ran off, the papers say. Bet he fell in a river."
    reply:
      - "VIRGIL: Then who's the trust FOR?"
      - "CASH: The river."
      - "NELL: (laughing) The river's getting sixty-one dollars."
      - "VIRGIL: (closing the ledger, not laughing) Rich men don't fall in rivers, Cash. Rivers move out of their way."
    effects: {cover: 5, honor: -1}
  - key: b
    label: "Maybe he doesn't know."
    tag: half_truth
    line: "CASH: Maybe he doesn't know it's coming off farms. Maybe nobody told him."
    reply:
      - "VIRGIL: (staring) You're defending him."
      - "CASH: I'm guessing about him."
      - "HEN: (quietly, looking at Cash's boots) It's a good guess."
      - "VIRGIL: Nobody tells a rich man anything, Cash. That's not innocence. That's the service they pay for."
    effects: {cover: -5, flags_set: [virgil_saw_heirs_trust]}
  - key: c
    label: "Tear the page out."
    tag: rough
    line: "(CASH takes the ledger from Virgil, tears out the page, crumples it and stuffs it in Thrupp's mouth.)"
    reply:
      - "THRUPP: (muffled) Mmf. That's bank property."
      - "CASH: Now it's lunch."
      - "VIRGIL: (outraged, as a clerk) That was a PRIMARY RECORD."
      - "HEN: (to Cash, flat) You didn't like that page."
      - "CASH: Didn't like his face."
    effects: {cover: 2, flags_set: [virgil_saw_heirs_trust, heirs_trust_page_destroyed]}
```

### 8. The money
**[Forty-three envelopes in a box on a stubble field. Each with a name. Nell looks at them. Hen looks
at Cash. Virgil looks at the total.]**

> **VIRGIL:** Six hundred and forty. Less the bridge. Step Four's paid for. Twice.
> **NELL:** *(picking up the Ambler envelope)* Sixty-one. That's the old man with the door.
> **HEN:** Kid was watching from the shed.

```choice
id: ch2_rent_day.envelopes
prompt: "(Forty-three envelopes. Each one has a family's name on it.)"
witnesses: [chr_virgil, chr_hen, chr_nell]
options:
  - key: a
    label: "Give it all back."
    tag: kind
    line: "CASH: We take them back. Every door. Tonight."
    reply:
      - "VIRGIL: (making a sound like a kettle) That's SIX HUNDRED AND FORTY DOLLARS. That's not four dollars short. That's six hundred and FORTY—"
      - "HEN: Captain says leave a receipt."
      - "VIRGIL: She means for the BANK."
      - "NELL: (already loading envelopes into the buckboard, timing herself) Forty-three farms. Midnight to dawn. I can do forty-three farms in five hours. Four fifty if Rufus isn't with us."
    effects: {honor: 5, loyalty: {chr_virgil: -2, chr_nell: 1, chr_hen: 1}, flags_set: [rent_returned]}
  - key: b
    label: "Keep it. Step Four."
    tag: rough
    line: "CASH: Captain needs it. The farms'll get theirs when the Hall pays up."
    reply:
      - "VIRGIL: (writing, satisfied) That's the first sensible sentence you've said since Adequate."
      - "NELL: (putting the Ambler envelope in the box, slowly) Sure."
      - "HEN: (saying nothing, which from Hen is a speech)"
    effects: {honor: -5, money_usd: 160, loyalty: {chr_virgil: 1}, flags_set: [rent_kept]}
  - key: c
    label: "Return the Ambler money."
    tag: half_truth
    line: "CASH: We keep the bank's cut. The Amblers get theirs back. We saw the door."
    reply:
      - "VIRGIL: (calculating) Five hundred and seventy-nine. (beat) I can live with five hundred and seventy-nine."
      - "NELL: What about the other forty-two doors?"
      - "CASH: We didn't see the other doors."
      - "HEN: They're still there."
    effects: {honor: 1, money_usd: 140, flags_set: [rent_ambler_returned]}
```

- **If `rent_returned`:** a short night montage objective: ride with Nell's buckboard to 6 of the 43
  farms (the rest happen in the montage). At each, slip the envelope under the door with a receipt in
  Virgil's handwriting, which he writes anyway, furious, beautifully: *Received from the Bank, the sum of
  $44, on behalf of the Hollowell family. With compliments. The Grim Particulars.* At one farm a dog
  wakes and must be calmed (`[CALM]`). At the Ambler farm, a lamp comes on upstairs as they ride away.
- **Thrupp's fate:** Cash ties him to the Lantern Lane post (or what's left of it). Before the last knot,
  Thrupp extends a hand, out of sheer habit: "As one man of business to another."
  `[HABIT CHECK: refined (shake it, firm, two pumps, a slight inclination of the head, "Mr. Thrupp") / rough (tie the hand to the post with the rest of him) | -2, witnesses chr_hen, chr_nell]`
  If refined: **NELL:** "You *shook his hand*?" **CASH:** "Checking him for a derringer." **HEN:** "Was there one?"
  **CASH:** "...No." Thrupp, tied: "I'll need a receipt for myself. For the file. 'One collector, bound.' I'll
  need it in triplicate."

**Mission complete.** Journal: *"Forty percent to the Harvest Ball Fund."*

---

## Fail conditions
| Trigger | Result |
|---|---|
| The gig escapes the stubble field (1.2 km from the lane) | Fail: "The collector got away. The valley pays twice." Restart at Objective 5. |
| Player kills Thrupp | Not a fail. Honor -10. Virgil, quietly: "He liked my columns." Thrupp's replacement in later Buttermilk encounters is worse. |
| Hen, Nell or Virgil downed | Standard companion-downed rules. |

## Optional and ambient lines
- **VIRGIL** (riding): "A bank's just a ledger with a building round it. Burn the building, the ledger's fine. Burn the ledger, the building's just a house."
- **HEN** (if the player takes too long choosing a position): "Two minutes. Tired horse. Driver humming. Badly."
- **THRUPP** (tied): "Do you know what the paperwork is for a robbery? Do you have any idea? Somebody has to file you."
- **NELL** (on the night ride, if `rent_returned`): "Thirty-one farms. Three hours ten. Rufus would have fallen in a well by now."
- **BAILIFF** (knocked flat): "I'm a bailiff. I'm supposed to be the one who takes things."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Pen: show me / standard grip / nothing | 0 / -5 / 0 | |
| Shake Thrupp's hand (Habit Check refined) | -2 | |
| Heir's Trust: dead in a river / he doesn't know / tear the page | +5 / -5 / +2 | -1 / 0 / 0 |
| Envelopes: all back / keep / Ambler only | | +5 / -5 / +1 |
| Kill Thrupp | | -10 |

## Rewards
- $160 (Cash's share if kept), $140 (Ambler-only), or $0 and a lot of Virgil's opinions (returned).
- The ambush adds the **Savings & Trust bailiff** enemy set to Buttermilk Valley's systemic encounters
  (rent-day convoys appear on country lanes until the end of Chapter 2; robbing them is optional side
  content).
- Flags: `rent_returned` / `rent_kept` / `rent_ambler_returned`, `virgil_saw_heirs_trust`,
  `heirs_trust_page_destroyed`.

## Notes for builders
- `virgil_saw_heirs_trust` is a soft plant for `ch3`'s "C.P.H." slip: if set, Virgil's Ch3 bark on the
  receipt can be "C.P.H. Heir's Trust. I had a column for you once."
- The Notice of Acceleration is a world prop: from this mission until `ch2_orchard_fire` it appears on
  farm doors across Buttermilk Valley. If `rent_returned`, half of them have a Grim Particulars receipt
  pinned underneath.
- Interest (Virgil's mule) is a horse-agent entity with the mule rig if one exists; otherwise Virgil
  rides a generic mule and still calls it Interest.
