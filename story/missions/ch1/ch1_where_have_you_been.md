# ch1_where_have_you_been: Where Have You Been?

| Field | Value |
|---|---|
| Chapter | 1, mission 3 of 10 |
| Giver | the Captain |
| Start | Riding into Coyote Elbow camp (continues from `ch1_overdressed`) |
| Prerequisites | `ch1_overdressed` |
| Unlocks | `ch1_bottles_and_manners`, `ch1_horse_sense` (both available next morning, any order) |
| Teaches | **camp** (tent/sleep/save, stew pot, ledger, horse line, supplies), **Cover** (the meter and the cover story), **Habit Check** |
| Length | 12 to 15 minutes |
| Reason to exist | Introduces the family Cash is lying to and the cost of the lie, in a single campfire evening. |
| Best laugh | Pip: "Why do you smell like a lady's hankie?" Cash: "Fell in a bath." Pip: "Whose?" |

**Starting state:** Cover = 70 (bible 6.1). The Cover meter is hidden until Objective 2, then revealed.

## Camp layout (Coyote Elbow)
A bend in Coyote Creek under cottonwoods. Stations: lookout chair on the ridge (Corny), the Captain's
tent and map table, Dee's cook fire and stew pot, Virgil's ledger desk (a crate), Hob's horse line, the
supply wagon, Goldie's powder tent (a good distance away, flagged red), Cash's tent, the central
campfire, the twins' log, Wick's rocking chair (on the bare ground; it rocks unevenly).

---

## Objectives

### 1. Ride into camp
- As Cash approaches the ridge: **Corny Webb**, the lookout, sits in a kitchen chair with his hat over
  his eyes and his rifle across his knees, apparently asleep.
  > **CORNY:** *(without moving)* Evening, Cash.
  > **CASH:** You're asleep.
  > **CORNY:** I'm resting my eyes in a vigilant manner. Certainly.
- **Hen** stands at the edge of camp, reading him as he rides in.
  > **HEN:** *(calling back to camp, flat)* Rider. One. Tired horse. *(beat)* Overdressed. *(only if `outfit == evening_dress`; otherwise:)* Smells of soap.
- **[CUTSCENE: the camp turns to look. The fiddle stops mid-note. Absalom's harmonica takes one more
  breath and stops. Dee stands with a ladle. Goldie peeks out of the powder tent. The CAPTAIN steps out
  of her tent, spyglass in hand, and looks at him through it from six metres away, for effect.]**

> **CAPTAIN:** Three days.
> **CASH:** Thereabouts.
> **CAPTAIN:** We sent you for coffee.
> **CASH:** They were out.
> **CAPTAIN:** *(lowering the spyglass)* For three days.
> **CASH:** Popular coffee.

**[Every gang member is now in frame. LETTIE leans on a cottonwood, arms crossed, saying nothing. PIP
runs toward him and stops two metres away, sniffing.]**

### 2. Explain yourself (Cover tutorial)
- **UI: the Cover meter appears** (top left, beside honor) at 70, with the tier label **Snug**.
  Tooltip: *COVER: how sure the gang is that you're who you say you are. Slips lower it. Good lies,
  rough living and dumb luck raise it. If it runs out, someone will ask Hard Questions.*
- Branch A if Cash is in evening dress; Branch B otherwise.

**Branch A: in evening dress.**

> **CAPTAIN:** And you're dressed like an undertaker's dream.

```choice
id: ch1_where_have_you_been.excuse_tails
prompt: "CAPTAIN: And you're dressed like an undertaker's dream."
condition: "outfit == evening_dress"
witnesses: [chr_captain, chr_lettie, chr_pratt, chr_virgil, chr_pip, chr_dee, chr_hen]
options:
  - key: a
    label: "Robbed an undertaker."
    tag: blame
    line: "CASH: Robbed an undertaker."
    reply:
      - "CAPTAIN: ...Was he wearing it?"
      - "CASH: He was not happy about it."
      - "GOLDIE: (from the powder tent) HA!"
      - "CAPTAIN: (a twitch of a smile) Fair."
    effects: {cover: 5, flags_set: [told_undertaker_story]}
  - key: b
    label: "A wedding. Not mine."
    tag: half_truth
    line: "CASH: Wedding. Not mine."
    reply:
      - "LETTIE: Whose?"
      - "CASH: Fella I didn't know. Seemed like a nice wedding."
      - "PRATT: You attended a stranger's nuptials. For three days."
      - "CASH: Long wedding."
      - "DEE: Did they feed you?"
      - "CASH: (truthfully, with feeling) Eggs. With little soldiers."
      - "DEE: (squinting) ...Soldiers?"
    effects: {cover: -2}
  - key: c
    label: "Lost a bet."
    line: "CASH: Lost a bet."
    reply:
      - "VIRGIL: With what money? You've got no money. I'd know. I've got a column for it. It's empty."
      - "CASH: Bet my dignity."
      - "VIRGIL: (writing) Not an asset."
    effects: {cover: -5}
  - key: d
    label: "[Stare at the horizon.]"
    tag: deflect
    line: "(CASH says nothing. He looks past them all at the sunset with the long, haunted stare of a man who has seen things. The harmonica, unprompted, plays one sad note.)"
    reply:
      - "CAPTAIN: (quietly) ...Alright. Alright, son."
      - "PRATT: (whispering) What happened to him?"
      - "HEN: (not whispering) He's wearing tails."
    effects: {cover: 2}
```

**Branch B: in work clothes.**

> **CAPTAIN:** And you come back in new clothes, smelling like a barber's window.

```choice
id: ch1_where_have_you_been.excuse_plain
prompt: "CAPTAIN: Smelling like a barber's window."
condition: "outfit != evening_dress"
witnesses: [chr_captain, chr_lettie, chr_pratt, chr_virgil, chr_pip, chr_dee, chr_hen]
options:
  - key: a
    label: "Adequate jail."
    tag: blame
    line: "CASH: Sheriff Fitch. Ordinance something. They hose you down in there."
    reply:
      - "CAPTAIN: Fitch held you three days?"
      - "CASH: He's very thorough."
      - "HEN: That's true. He fined me for whistling."
    effects: {cover: 5, flags_set: [told_jail_story]}
  - key: b
    label: "A woman."
    tag: half_truth
    line: "CASH: There was a woman."
    reply:
      - "LETTIE: (one eyebrow, the whole eyebrow) Was there."
      - "CASH: Older lady. Very insistent. Had a list."
      - "DEE: Must've been a clean woman. You smell like a soap shop fell on you."
    effects: {cover: -2}
  - key: c
    label: "Don't want to talk about it."
    tag: deflect
    line: "CASH: (low, grim) Don't want to talk about it."
    reply:
      - "CAPTAIN: (nods slowly, with respect) Alright."
      - "PIP: (whispering, thrilled) He doesn't want to talk about it."
      - "LETTIE: (not thrilled) He never does."
    effects: {cover: 2, loyalty: {chr_lettie: -1}}
```

**Both branches converge.** Pip reaches him first.

> **PIP:** *(sniffing)* Why do you smell like a lady's hankie?
> **CASH:** Fell in a bath.
> **PIP:** Whose?

- If **Scrubbed** is active: Cover -2 (shown as a floating "-2 Scrubbed" next to the meter, so the
  player learns statuses feed Cover).

> **CAPTAIN:** *(ending it)* Well. You're back. That's the main thing. *(louder, to the camp)* He's back, children. Somebody give the man some stew before Dee does it by force. Go on, say your hellos. Then come find me. There's work.

**[Music resumes. The camp goes back to life.]**

### 3. Settle in (camp tour, any order)
Each station has a short scripted exchange and teaches one camp function. All five must be visited;
then the dinner bell rings.

**a) Dee's stew pot (eating, provisions).**
> **DEE:** Sit. Eat. You're thin as a rich man's promise.
> `[EAT]` (restores health and stamina cores; systems)
> **CASH:** *(tasting)* ...It's good.
> **DEE:** It's a different stew.
> **CASH:** Different from what?
> **DEE:** From the one you had before. I put a different thing in it.
> **CASH:** What thing?
> **DEE:** *(holding his eyes)* A *different* thing.
- Tooltip: *Donate food and supplies to Dee to keep the camp fed.*

**b) Virgil's ledger (camp funds, upgrades).**
> **VIRGIL:** *(not looking up)* Your share from the Ferris job came to eleven dollars. Less camp, less ammunition, less that hat you lost in the creek...
> **CASH:** I've got the hat.
> **VIRGIL:** *(looking at it, then back at the ledger)* Less *that* hat. Six dollars. Contribution?
```choice
id: ch1_where_have_you_been.ledger
prompt: "VIRGIL: Contribution?"
witnesses: [chr_virgil]
options:
  - key: a
    label: "Give five dollars."
    tag: kind
    line: "CASH: Five."
    reply: ["VIRGIL: (writing) Five. Generous. We're still four dollars short. I don't know how. I never know how."]
    effects: {money_usd: -5, honor: 1, flags_set: [ledger_contributed]}
  - key: b
    label: "Give all of it."
    tag: refined
    line: "CASH: All of it. Take all of it."
    reply:
      - "VIRGIL: (pen stops) Nobody gives all of it."
      - "CASH: It's only money."
      - "VIRGIL: (slowly) That is the most dangerous sentence I've ever heard in this camp."
    effects: {money_usd: -14, honor: 2, cover: -2, flags_set: [ledger_contributed]}
  - key: c
    label: "Later."
    line: "CASH: Later."
    reply: ["VIRGIL: (writing) 'Later.' I'll put it with the others. It's a big column."]
    effects: {}
```
- `money_usd` is capped by what the player has. If the player has less than $5, option a gives what he has.

**c) Hob's horse line (stabling, hitching).**
> **HOB:** *(stroking Biscuit's neck)* Evening, friend. *(to Cash)* She's been fretting. Wouldn't eat.
> **CASH:** She was at the livery in town.
> **HOB:** I know. I went and looked at her through the fence. She wouldn't eat there either. She ate a man's hat.
- `[HITCH HORSE]` prompt. If Biscuit's **Shine** is high (not muddied in the last mission, or brushed):
> **HOB:** *(squinting)* Funny. Under that mud she's... gleaming. Like a church plate.
> **CASH:** Good grass up north.
> **HOB:** Hm.
> (Cover -2, `[tiny slip]`.)

**d) Pratt at the campfire (camp banter, Habit Check intro).**
> **PRATT:** Cash! The prodigal returns! As the Romans said: *veni, vidi, vamoose*.
- `[HABIT CHECK: refined (correct him: "Vīcī.") / rough (let it go) | -5, witness: chr_pratt]`
  This is the first Habit Check. On-screen tooltip appears the first time: *Habits: your upbringing
  will try to act for you. Act first, or it will.*
> If **refined**: **CASH:** *(automatically)* Vīcī. "I conquered." *(Pratt stares.)* **CASH:** ...Is what a fella told me once. In jail.
> **PRATT:** *(narrowing his eyes, intrigued)* Hm. Hm! A fella. In jail.
> If **rough**: **CASH:** Vamoose. **PRATT:** Vamoose! *(clinks his tin cup against Cash's)*

**e) Your tent (sleep and save).**
- Inside: cot, footlocker, a small mirror. `[REST]` saves the game. Interacting with the footlocker
  opens the stash (heirlooms can be stashed here, **but** the tooltip warns: *Stashed items are safer
  than pocketed items. Safer is not safe.*).
- **Pip** is sitting on the cot.
> **PIP:** I kept your bed warm. Not *in* it. Near it. Hob said you were dead. Rufus said you fell down a well. I said you'd come back.
> **CASH:** I came back.
> **PIP:** *(serious)* Was it a lady? You can tell me. I'm fourteen.
> **CASH:** Get off my cot, Pip.

### 4. Dinner at the fire
**[CUTSCENE: dusk. The gang around the campfire with tin plates. The twins play softly. Old Wick rocks.
Sergeant the dog lies at Cash's feet. Everyone eats with their hands or a spoon.]**

> **WICK:** *(mid-story, to no one)* —and that's how I lost the ear. The other ear I lost honest.
> **RUFUS:** Got bit by a goose today. Not a mean goose. Just a goose doing its job.
> **NELL:** That's the third goose this month.
> **RUFUS:** Lucky it wasn't a swan.

**[DEE hands Cash a plate. Steam rises. He reaches for the edge of his shirt.]**

- `[HABIT CHECK: refined (tuck a napkin into his collar: he has no napkin, so he tucks in a page of Pratt's encyclopaedia) / rough (eat off the plate with the spoon) | -5, witnesses: all]`
> If **refined**: **[CASH tucks a torn encyclopaedia page into his collar like a bib and lays his spoon
> beside the plate, bowl up. The fire crackles. Everyone looks at him.]**
> **PRATT:** That's "Gall bladder to Gazelle."
> **CASH:** *(removing it)* Drafty.
> **DEE:** *(quietly, to herself)* Hm.
> If **rough**: **[CASH shovels stew. A drop lands on his shirt. He looks at it with real pain and
> doesn't wipe it.]** **LETTIE:** *(watching him)* You alright? **CASH:** Fine. *(beat)* It's a good shirt.

> **CAPTAIN:** *(standing, raising her tin cup)* Children. To Cash. Who came back.
> **ALL:** *(raggedly)* To Cash.
> **CAPTAIN:** And to Step Two. Day after tomorrow, the H.T. paymaster's coach comes through Coffin Bend with wages for the track gangs and a strongbox for the company. We take the company's share and leave the men's.
> **VIRGIL:** That's a *lot* less.
> **CAPTAIN:** It's a lot more *right*, Virgil. Step Two.
> **GANG:** *(without enthusiasm)* Step Two.

**[LETTIE sits beside Cash. She doesn't look at him.]**

> **LETTIE:** Dry Wash. Sunup. Bring that fancy gun. *(beat)* If you've still got the arm for it.
> **CASH:** I've got the arm.
> **LETTIE:** *(standing)* We'll see.

### 5. Sleep
- Prompt: `Go to your tent and [REST]`.
- **[CUTSCENE: night. DEE passes Cash's tent with a lantern. He's asleep on his back, hands folded on his
  chest, perfectly straight, like a man laid out for a viewing. She stops. Watches. Puts down a blanket
  over him, tucks it at the corners the way a hotel would. Leaves.]**
- **Mission complete.** Text: *Cover can be checked any time in the pause menu. Every member of the
  gang notices different things.*

---

## Fail conditions
None. The mission cannot fail. If the player rides away from camp during the tour, the Captain's voice
calls after him: "Cash. You've been gone three days. Don't make it four." The objective marker persists.

## Optional and ambient lines (camp, this evening only)
- **GOLDIE** *(from the powder tent)*: "Welcome back! Don't come in here! For your own safety! I've got a new recipe!"
- **NELL:** "Biscuit's lost a step. Three days in a livery. It shows in the hocks."
- **AMOS:** "Verse one's done." **ABSALOM:** "Verse one's terrible." **AMOS:** "It's done, though."
- **HEN** *(to nobody, as Cash passes)*: "New boots? No. Old boots. Polished."
- **CORNY** *(from the ridge, every few minutes)*: "Nothing to report. Some birds."
- **WICK** *(to Cash)*: "I knew your father." **CASH:** "...You did?" **WICK:** "Bad hat. Good teeth." *(He says this to everybody. The player doesn't know that yet.)*
- **SERGEANT** (the dog) trots up with a velvet slipper in his mouth, from nowhere, and drops it at
  Cash's feet. Cash kicks it under the wagon. (Systemic gag: Sergeant fetches "slippers" that cannot
  exist; tiny Cover hazard if a gang member sees, -2.)

## Cover / honor

| Event | Cover | Honor |
|---|---|---|
| Excuse (tails): undertaker / wedding / bet / stare | +5 / -2 / -5 / +2 | |
| Excuse (plain): jail / woman / won't talk | +5 / -2 / +2 | |
| Scrubbed on arrival | -2 | |
| Ledger: five / all / later | 0 / -2 / 0 | +1 / +2 / 0 |
| Biscuit shining at the horse line | -2 | |
| Habit Check: Pratt's Latin (refined) | -5 | |
| Habit Check: napkin (refined) | -5 | |
| Sergeant's slipper seen | -2 | |

Expected range leaving this mission: Cover 55 to 77.

## Rewards
- Camp unlocked: rest/save, stew, ledger contributions, horse line, footlocker stash.
- Cover and Habit Check systems live.
- Next morning: `ch1_bottles_and_manners` (Lettie) and `ch1_horse_sense` (Hob) both open.
