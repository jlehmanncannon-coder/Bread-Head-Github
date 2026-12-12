# ch1_fine_craftsmanship: Fine Craftsmanship

| Field | Value |
|---|---|
| Chapter | 1, mission 7 of 10 |
| Giver | Pip (begs to come along) |
| Start | Coyote Elbow camp; destination Brandt's Gunsmithing, Adequate |
| Prerequisites | `ch1_wages_of_sin` |
| Unlocks | `ch1_cordially_invited` (immediately, same visit to town) |
| Teaches | **gun upgrades** (the gunsmith UI: parts, slots, finishes), weapon condition and cleaning, buying ammunition types |
| Length | 10 to 12 minutes |
| Reason to exist | Introduces the upgrade system through the one object that proves who Cash is: his own presentation-grade revolver. Gives Pip a scene with his hero. Puts Wren on screen. |
| Best laugh | Ottilie: "Somebody filed the crest off this. Badly. With love." |

**Gunplay team:** the revolver's base model, parts and stats are yours. This script needs only: Cash's
revolver is a high-grade custom piece with an engraved frame; the shop offers at least four upgrade
slots (barrel, sights, grip, action/spring) and a cosmetic finish; one free starter upgrade is given.
The fictional engravers are **Fennimore & Vasey, Engravers to the Gentry, Grand Terminus** (story-owned
name; use it in item lore if useful).

---

## Opening

**[Camp, morning. CASH is at his tent, working the jammed cylinder with a thumbnail. PIP appears at his
elbow, as Pip always does.]**

> **PIP:** Is it broke?
> **CASH:** Jammed.
> **PIP:** Ottilie in town fixes guns. She fixed Hob's rifle after Turnip sat on it. Can I come? I'll hold the horses. I'll hold anything. I'll hold *you*.
> **CASH:** No.
> **PIP:** I'll stand very still and say nothing like you do.
> **CASH:** *(a beat)* ...Get your hat.

**[Ride to Adequate (5 km). Pip rides a pony called Admiral, who is too small for him. Pip tries to sit
the way Cash sits: very straight, heels down. He looks like a coat hanger.]**

> **PIP:** Lettie says you shot six bottles at once.
> **CASH:** Lettie says a lot of things.
> **PIP:** Lettie never says anything. That's why it's a big deal.

---

## Objectives

### 1. Go to Brandt's Gunsmithing
- A narrow shop on Adequate's main street. Inside: racks of rifles, a workbench under a big window,
  a vice, a tiny forge, and **Ottilie Brandt**, fifties, spectacles pushed up into iron-grey hair, a
  leather apron, an engraver's loupe on a string.
> **OTTILIE:** *(without looking up from a stock she's carving)* Rifles on the left, pistols on the right, don't touch the ones on the bench, those are mine. What've you got?
- Prompt: `[GIVE] revolver.`

### 2. The appraisal
**[OTTILIE takes the revolver and stops carving. She pulls the loupe down. She turns the gun in the
light from the window. A long silence. Pip shifts his weight.]**

> **OTTILIE:** Where'd you get this?
> **CASH:** Had it a while.
> **OTTILIE:** *(still looking)* This is Grand Terminus work. Fennimore and Vasey. Look at the scrollwork under the trigger guard. Nobody west of the river cuts a line like that. Nobody west of the river can *afford* a line like that. *(She tilts the frame.)* And here. Somebody filed the crest off this. *(beat)* Badly. With love.
> **PIP:** *(whispering)* What's a crest?
> **OTTILIE:** It's a little picture rich people put on things so other rich people know whose it is.

**[She looks up at CASH over the loupe. PIP looks up at CASH too.]**

```choice
id: ch1_fine_craftsmanship.provenance
prompt: "OTTILIE: Where does a man in a coat like that get a gun like this?"
witnesses: [chr_pip]
options:
  - key: a
    label: "Won it at cards."
    tag: blame
    line: "CASH: Won it. Poker. Off a duke."
    reply:
      - "OTTILIE: A duke."
      - "CASH: Fella said he was a duke. Lost like one."
      - "PIP: (to himself, awed) Cash beat a DUKE."
      - "OTTILIE: (dry) Lucky duke. He'll have another."
    effects: {cover: 5}
  - key: b
    label: "Took it off a dead man."
    tag: rough
    line: "CASH: Took it off a dead man."
    reply:
      - "OTTILIE: (setting it down very gently) Then he was a dead man who knew what he was buying."
      - "PIP: (pale) Who was he?"
      - "CASH: (quietly, honestly) Nobody you'd have liked."
    effects: {cover: 2, honor: -1}
  - key: c
    label: "It was my father's."
    tag: half_truth
    line: "CASH: It was my father's."
    reply:
      - "OTTILIE: (a long look) Your father had money."
      - "CASH: My father had a gun. I don't know what else he had. Never asked."
      - "PIP: (frowning, working it out) Was your pa a duke?"
      - "CASH: My pa was a man who didn't come to things."
      - "(Pip doesn't know what to say to that. Neither does Ottilie. She goes back to the gun.)"
    effects: {cover: -5, honor: 1, flags_set: [told_pip_about_father]}
```

### 3. Repair and the first upgrade (upgrade tutorial)
> **OTTILIE:** Cylinder pin's bent. Spring's tired. You've been firing this thing like it's cheap. *(She strips it in three movements, beautifully.)* I'll fix the pin for nothing because I want to keep looking at it. *(She hands him a small brass part.)* And this spring's on the house. Lighter pull. You'll like it.
- **Upgrade UI opens** with the revolver on the bench. Tooltip sequence (gunplay team: map these to
  real slots):
  1. *Each weapon has upgrade slots. Parts change how it handles.* (Free part installed: **Ottilie's
     Light Spring**, action slot: the `action_light_trigger` part in `data/weapons/upgrades.json`,
     granted free under this display name.)
  2. *Barrels change range and velocity. Sights change aim. Grips change recoil and draw speed.*
  3. *Finishes are cosmetic... mostly.* (Ottilie offers **Blued**, **Nickel**, **Case-Hardened**, and,
     locked with a price of $400, **Re-cut Crest**: "I could cut the crest back in, if you told me
     whose it was." Cash: "No." The option stays visible and locked all game, a joke for the player.)
     (Builders: Cash's revolver is `ht_presentation_arbiter`, which has no finish slot; show the three
     finishes on a shop gun on the bench. "Re-cut Crest" is a UI-only locked tile, not a data part.)
- The player may buy one more part with their own money (prices per gunplay team; ensure at least one
  part is affordable at ~$20, given Ch1 economy).
- **Weapon condition tooltip:** *Guns get dirty. Dirty guns jam. Clean them with gun oil.* Ottilie
  hands him a tin of gun oil.
> **OTTILIE:** Clean it every night. Like your teeth. *(looks at his teeth)* Which, I see, you do.

### 4. Pip wants a gun
> **PIP:** *(at the pistol rack, breathless)* Cash. Cash. This one. It's little. It's my size.
> **OTTILIE:** That's a lady's muff pistol, sweetheart.
> **PIP:** I don't care what it is. It's *little*.

```choice
id: ch1_fine_craftsmanship.pip_gun
prompt: "PIP: Can I have it? Please? I'll pay you back. I'll pay you back in loyalty."
witnesses: [chr_pip]
options:
  - key: a
    label: "No. Slingshot."
    tag: kind
    line: "CASH: No. (to Ottilie) You sell slingshots?"
    reply:
      - "OTTILIE: (reaching under the counter) Ash fork. Rubber's from Grand Terminus. Best slingshot in the Territory. Twenty cents."
      - "PIP: (holding it like a holy relic) ...It's beautiful."
      - "CASH: Don't aim it at people."
      - "PIP: (already aiming it at people) I won't."
    effects: {money_usd: -0.20, honor: 2, loyalty: {chr_pip: 2}, flags_set: [pip_slingshot]}
  - key: b
    label: "Buy him the pistol."
    tag: cruel
    line: "CASH: How much?"
    reply:
      - "OTTILIE: (not moving) For him? Nothing. Because I'm not selling it. He's a child."
      - "CASH: He's fourteen."
      - "OTTILIE: That's what I said."
      - "PIP: (crushed) ...Can I have a slingshot then?"
    effects: {honor: -3, flags_set: [pip_slingshot]}
  - key: c
    label: "Lecture him."
    tag: refined
    line: "CASH: A gentleman doesn't carry a gun he can't respect, Pip. You earn a gun."
    reply:
      - "PIP: (stunned) A gentleman?"
      - "CASH: An outlaw. A gentleman outlaw. A... man."
      - "OTTILIE: (not looking up) Which one, honey?"
      - "PIP: (deeply impressed, filing it away to repeat at camp) A gentleman outlaw."
    effects: {cover: -2, flags_set: [pip_slingshot, pip_gentleman_outlaw]}
```
- All branches end with Pip owning the slingshot (Ottilie gives it to him free in b and c: "Here. Go
  hurt a can.").
- `pip_gentleman_outlaw`: Pip says "a gentleman outlaw doesn't..." at camp for the rest of Chapter 1
  (tiny ambient Cover hazard, -2 the first time Pratt hears it).

### 5. Outside: the man in the bowler
**[CASH and PIP step out onto the boardwalk. Pip immediately loads a pebble and looks for a target.]**

> **PIP:** Can I try it? One shot. On a can.
> **CASH:** One.

**[Pip draws back. Across the street, a tall, thin GENTLEMAN in a dove-grey suit and bowler stands
perfectly still outside the Reasonable Saloon, reading a newspaper. Pip aims at a tin can on the
hitching rail. He fires. The pebble misses the can by two metres and knocks the bowler clean off the
gentleman's head.]**

**[Silence. The gentleman lowers his newspaper. It is SENIOR AGENT HORACE WREN. He looks at the hat in
the dust. He looks across the street at Cash. He picks up the hat, brushes it twice, replaces it, and
inclines his head to Cash: a small, grave, courteous bow. Then he walks into the saloon.]**

> **PIP:** ...Sorry, mister! *(to Cash)* He *bowed*. Why'd he bow? Do you know him?

```choice
id: ch1_fine_craftsmanship.bowler
prompt: "PIP: He bowed. Do you know him?"
witnesses: [chr_pip]
timer_s: 5
default: c
options:
  - key: a
    label: "Never seen him."
    line: "CASH: Never seen him in my life."
    reply: ["PIP: He looked like he'd seen YOU. He looked like he'd seen you a lot."]
    effects: {cover: -2}
  - key: b
    label: "Undertaker."
    tag: blame
    condition: "flag(told_undertaker_story)"
    line: "CASH: The undertaker. From before."
    reply:
      - "PIP: (gasping) The one you robbed? He's here for his SUIT?"
      - "CASH: Go get the horses, Pip."
    effects: {cover: 5}
  - key: c
    label: "[Bow back.]"
    tag: refined
    line: "(Before he can think about it, CASH returns the bow, exactly as deep, exactly as long. The way you return a bow.)"
    reply:
      - "PIP: (watching, then trying it himself on the empty street) ...Like that?"
      - "CASH: Stop that."
    effects: {cover: -5}
  - key: d
    label: "Go to the saloon."
    tag: deflect
    line: "CASH: Wait with the horses. I need a drink."
    reply: ["PIP: It's ten in the morning. (beat) Can I have one?"]
    effects: {}
```

> **CASH:** *(looking at the saloon doors, still swinging)* Find Pratt. He's at the barber. Tell him I'm buying.
> **PIP:** *You're* buying? With what?
> **CASH:** Go.

**Mission complete.** `ch1_cordially_invited` begins immediately (Cash walks into the Reasonable
Saloon).

---

## Fail conditions
None in normal play. If the player attacks Ottilie, she's a shop NPC with standard protection
(systems); the gunsmith closes for 3 days and Pip is very quiet on the ride home.

## Optional and ambient lines
- **OTTILIE** (shop idle): "I don't sell to drunks, children, or men who call a revolver a 'shooting iron'."
- **OTTILIE:** "Every gun has a voice. Most of 'em are stupid."
- **OTTILIE** (if the player returns later in Chapter 1): "Come to show me the gun again? I'll pay *you*."
- **PIP** (riding into town): "If I was rich I'd buy a gun for every day of the week and name them after the days."
- **PIP:** "Do you think I could be an enforcer? Hob says I'm more of a 'holder'."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Provenance: duke / dead man / father | +5 / +2 / -5 | 0 / -1 / +1 |
| Pip's gun: slingshot / pistol / lecture | 0 / 0 / -2 | +2 / -3 / 0 |
| Bowler: never seen / undertaker / bow back / saloon | -2 / +5 / -5 / 0 | |

## Rewards
- Revolver repaired (condition restored), Ottilie's Light Spring (free action upgrade), gun oil (3).
- Gunsmith unlocked: Brandt's Gunsmithing (upgrades, finishes, ammunition, cleaning).
- Pip's slingshot (Pip uses it in camp ambient animations and, later, once, in a fight).
