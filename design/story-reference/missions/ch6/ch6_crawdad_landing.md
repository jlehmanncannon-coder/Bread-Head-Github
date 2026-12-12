# ch6_crawdad_landing: Honest Work

| Field | Value |
|---|---|
| Chapter | 6, mission 1 (opens the chapter) |
| Giver | Corny Webb |
| Start | The Landing dock, Crawdad Landing, Mudcat Bayou, at dawn (continues from `ch5_the_long_ride`) |
| Prerequisites | `ch5_the_long_ride` |
| Unlocks | `ch6_tea_with_wren` (next morning) |
| Gang present | none. Corny Webb (exiled with Cash). Pip appears once, hiding. |
| Teaches | **boats** (poling a crawfish skiff: push, steer, drift, tie up), **trapping** (bait, set, soak, haul), **economy at the bottom** (selling a catch by weight; the price board), **Trust** (the meter's first on-screen appearance after the reveal) |
| Length | 15 to 20 minutes |
| Reason to exist | Shows who Cash is with nothing: no gang, no name to hide, no money. The first honest wage is the chapter's thesis in forty cents. |
| Best laugh | Cash, holding forty cents: "Is that a lot?" Corny: "No, sir." Cash: "It feels like a lot." |

**Starting state.** Cover is retired (bible 6.1). **Trust** is shown for the first time, computed from
Cover history (expected entry range 20 to 55). Cash's money is whatever he left Chapter 5 with, minus
everything: on arrival the systems layer sets `money_usd` to 0 (the gang kept the bank-job split; Cash
would not take a share, Corny had none). Heirlooms still in his inventory stay there.

**Chapter 6 note for all Chapter 6 scripts.** Habit Checks still fire (the upbringing has not left), but
there is no Cover to lose. A Habit Check in Chapter 6 costs or earns **Trust** only when a gang member
witnesses it, and the sign can flip: manners used on the right people now read as decency, not
disguise. With no gang witness, Habit Checks are flavour only (delta written as `0`).

## Location: Crawdad Landing
A bayou village on pilings where a bayou meets a slow brown river. One long boardwalk (the Landing),
a dozen stilt houses, a church on stilts (**Our Lady of Reasonable Expectations**), **Sump's Skiffs**
(rentals, "They Mostly Float"), and **Grebe's Crawfish Exchange**: a shed, a hanging scale, and a
chalkboard of prices. Village sign: *CRAWDAD LANDING. WE WERE HERE FIRST. THE GATORS WERE HERE BEFORE
THAT. ASK THEM.* Moored at the far end of the Landing, apart from everything: a neat white houseboat
with window boxes of red geraniums. Nobody in the village knows who owns it. It is always tidy.

---

## Opening (cutscene)

**[TITLE CARD, white on black: CHAPTER 6. LOW WATER.]**

**[Grey dawn. Mist on black water. Cypress knees like the backs of drowned chairs. A slow fiddle,
alone, plays the Ballad's tune at half speed. Two riders come down a mud causeway into the village:
CASH on Biscuit, CORNY on his plain brown gelding, Gerald. Both horses are mud to the withers.]**

**[NARRATION, the grim register, over the pan:]**
> Mudcat Bayou. Where the land gives up, and the water hasn't decided.
> A man can lose everything out here. Cash Calloway arrived having done it already.

**[CASH dismounts. Biscuit is filthy. For the first time in five years he did not have to muddy her.
He looks at her coat for a long moment.]**

> **CASH:** *(quietly, in French)* Look at you. Nobody would know.
> **CORNY:** *(dismounting, stiff)* Certainly.

**[Hanging from Cash's saddle horn: a bowl wrapped in a cloth and tied with twine. Dee's stew, from
the trial. It has not been opened. Corny looks at it.]**

> **CORNY:** It's been four days, sir.
> **CASH:** Don't call me sir.
> **CORNY:** It's been four days, Cash.
> **CASH:** It's a different stew.
> **CORNY:** It is going to be.

**[CORNY turns out his pockets. A button, a pencil stub, a silver lapel pin shaped like an open eye.
CASH turns out his. A cufflink. A folded paper. Nothing else.]**

> **CORNY:** We have no money.
> **CASH:** How much is no money?
> **CORNY:** *(gently)* It's the amount we have.

---

## Objectives

### 1. Find work
- Free walk on the Landing. Prompt: `Find work.` The **job board** outside Grebe's Exchange is the
  marker; villagers on the walk give ambient lines.
- **UI: the Trust meter appears** where Cover used to be, with a new label and tooltip: *TRUST: what
  the gang thinks of you now that they know. You can't talk it back. You can only earn it, and word
  travels.*
- The job board (readable, each card a line):
  - *WANTED: man to wrestle gator. Must supply own gator.*
  - *LOST: one hat. Was on my head. Reward: the hat.*
  - *Our Lady of Reasonable Expectations needs a new roof. Or a smaller congregation.*
  - *CRAWFISH WANTED. ANY AMOUNT. BRING THEM ALIVE OR DON'T BRING THEM. Grebe's.*
- Inside the Exchange, **TALLULAH GREBE**, sixty, sleeves rolled, weighing a sack on the hanging scale
  without looking at it.

> **CASH:** Good morning. I understand you're hiring.
> **TALLULAH:** I'm buying. Different thing. Hiring means I pay you. Buying means I pay the crawfish, and you're standing near them.
> **CASH:** What does it pay?
> **TALLULAH:** *(tapping the chalkboard: CRAWFISH 2¢ / LB. OPINIONS FREE.)* Two cents a pound. Live. You get a skiff from Sump and traps from the back. You lose a trap, you owe me a trap.

`[HABIT CHECK: refined (produce a calling card to introduce himself; he has none, so he hands her the folded paper from his pocket with a small bow) / rough (just nod) | 0]`
- If **refined**: **[CASH presents the folded paper with two fingers and a slight bow. TALLULAH unfolds
  it. It's a Plunkett engraved invitation, number 41, soft from his pocket.]**
  > **TALLULAH:** *(reading)* "...cordially invited to the Grand Continental Railway Convention and Exposition." *(She looks him up and down: mud, beard, nothing.)* Well. Don't let me keep you.
  > **CASH:** *(taking it back)* I'm not going.
  > **TALLULAH:** I can see that. Traps are round the back.
- If **rough**: **TALLULAH:** "Traps are round the back. Don't put your fingers where the crawfish can reach. They've got opinions too."

### 2. Get a skiff
- **OBADIAH SUMP**, Sump's Skiffs, sitting in one of his own skiffs on the bank, which is half-sunk.
  The skiff he sits in is the display model.

> **OBADIAH:** Skiff's a dime a day. Dime deposit.
> **CORNY:** We don't have a dime.
> **OBADIAH:** Then you don't have a skiff. That's how dimes work. *(beat)* What you got for collateral?

```choice
id: ch6_crawdad_landing.collateral
prompt: "OBADIAH: What you got for collateral?"
witnesses: []
options:
  - key: a
    label: "Corny's lapel pin."
    tag: kind
    line: "CASH: (looking at Corny) ...Corny?"
    reply:
      - "CORNY: (unpinning the silver eye slowly) It means I'm a detective."
      - "OBADIAH: (biting it) Means you got a pin."
      - "CORNY: I suppose that's all it ever meant."
      - "OBADIAH: (putting it in his hat band) Skiff three. Don't stand up in it."
    effects: {flags_set: [corny_pin_pawned], loyalty: {chr_corny: -1}}
  - key: b
    label: "The last cufflink."
    line: "CASH: (holding out the cufflink: gold, a winged locomotive on it, the H filed off) It's brass."
    reply:
      - "OBADIAH: (squinting) It's got a little train on it."
      - "CASH: It's a very small railroad. It went bankrupt."
      - "OBADIAH: Most of 'em do. Skiff three."
    effects: {flags_set: [cufflink_pawned]}
    condition: "has_item(heirloom_cufflink)"
  - key: c
    label: "Biscuit's papers."
    tag: refined
    line: "CASH: (unfolding a pedigree on vellum with a wax seal) Her registration. She's worth more than your whole fleet."
    reply:
      - "OBADIAH: (reading slowly) 'Harrowgate's... Imperial... Consequence.'"
      - "(He looks at Biscuit, who is standing in mud with a reed in her mane, eating a man's hat.)"
      - "OBADIAH: Deposit just went up. Anybody owns a horse named that can afford two dimes."
      - "CORNY: We can't afford one dime."
      - "OBADIAH: Then I'll hold the paper. Skiff three. And she's not eating my hat, she's eating Ferrier's hat. Ferrier's dead. Go on."
    effects: {flags_set: [biscuit_papers_pawned]}
```
- Whatever was pawned can be redeemed at Sump's for a dime any time this chapter (`[REDEEM]`). If it is
  never redeemed, Obadiah mails it back in Chapter 7 with a note: *"Found this in my hat."*

### 3. Pole the skiff (boat tutorial)
- **Skiff three:** a flat-bottomed crawfish skiff, 4.5 m, Cash standing at the stern with a 4 m push
  pole, Corny sitting in the bow with the trap stack. Controls tutorial (systems owns tuning): push
  (hold and release for stroke strength), steer (pole drag on either side), drift (let go and read the
  current), tie up (at posts). Tooltips appear in order on first use.
- Route: out of the Landing, along **Shallow Mercy Channel** to the trap line (1.2 km, marked by
  floats painted with Tallulah's initials). Herons lift off ahead. A gator watches from a log and
  decides not to bother.

`[HABIT CHECK: refined (punting stance: one hand on the hip between strokes, humming The Harrowgate Quadrille) / rough (shove it like a man pushing a stuck wagon) | 0]`
- If **refined**: the skiff glides beautifully and turns in its own length.
  > **CORNY:** You've done this.
  > **CASH:** On a lake. There was a gramophone in the boat.
  > **CORNY:** Who poled?
  > **CASH:** *(a long pause, pushing)* I'd like to say me.
- If **rough**: the skiff spins once, then goes straight. **CORNY:** "That's the spirit, sir. Cash. That's a very poor spirit. It's working."

### 4. Set the trap line (trapping minigame)
- **Mechanic:** twelve wire traps. At each float: `[BAIT]` (fish heads from a bucket; Cash holds the
  first one at arm's length between finger and thumb, with a face), `[DROP]` (timing ring: drop at the
  bottom of the swing to land on the mud, not the weed), `[MARK]`. Then a **soak**: the traps need
  time. The player can wait in the skiff (time-skip, 2 in-game hours), fish from the skiff, or pole to
  the bank and forage.
- While the traps soak, if the player waits in the skiff, the conversation plays (and can be resumed
  if interrupted).

**[The skiff drifts in a patch of sun. Dragonflies. CORNY sits upright in the bow, eyes wide open,
staring at the water.]**

> **CASH:** You can sleep, you know. There's no watch to keep.
> **CORNY:** I can't.
> **CASH:** You slept through two years of watches.
> **CORNY:** That was cover, sir. Plunkett agents never nap. Nobody suspects a man who naps. *(beat)* Now there's nothing to cover. I lie down and my eyes stay open. I haven't slept since Mild Peril. I think I'm finally the agent they trained.
> **CASH:** I'm sorry.
> **CORNY:** Don't be. It's very restful. Being awake. *(He is clearly not rested.)*

> **CASH:** Did you mean it? At the fire. Standing up.
> **CORNY:** I was a Plunkett agent nine years, Cash. I was a Grim Particular two. *(He looks at the water.)* I was better at the second one.
> **CASH:** You were asleep for most of it.
> **CORNY:** That's what I mean.

**[A long beat. A fish jumps. Neither man says anything. Then:]**

> **CORNY:** May I ask what you're going to do?
> **CASH:** Crawfish.
> **CORNY:** After the crawfish.
> **CASH:** More crawfish. *(beat)* I'm going to be very good at it.

### 5. A visitor on the water
- Midway through the soak (whether waiting or roaming): **[An Ironside patrol launch, grey, iron
  plate on the bow, a steam whistle, putters along the main channel 80 m away. Four men in grey coats
  scan the reeds with field glasses.]**
- Prompt: `Hide.` Pole the skiff under the moss curtain of a leaning cypress (stealth zone) and stay
  still for 30 s. If spotted, the launch turns in; a short skiff-to-launch gunfight (4 Ironside men,
  the launch has a mounted swivel gun the player can disable by shooting its gunner off the bow).
  Either way, the launch leaves eastward.
- Overheard if hidden (on the launch):
  > **IRONSIDE MAN 1:** Superintendent says the heir's in the bayou.
  > **IRONSIDE MAN 2:** Superintendent says a lot of things. Last week he said the swamp was dry.
  > **IRONSIDE MAN 1:** He said the swamp was *going* to be dry. When we're done with it.
- After it leaves:
  > **CORNY:** That's not a Plunkett boat.
  > **CASH:** No. Nobody on it was holding a cake.

### 6. Haul the traps
- Pull the twelve traps (`[HAUL]`, a short tug rhythm; heavier traps need two pulls). Contents are
  randomised within a band so the total catch lands at 18 to 22 lb, then the Exchange rounds to 20.
  One trap holds a small gator (`[SHAKE IT OUT]` or `[KEEP THE TRAP CLOSED AND WALK AWAY]`); one holds
  a boot with a crawfish living in it ("He's got a house," says Corny, "leave him the house").
- Optional: a trap snagged on a sunken gravestone reading *HERE LIES A MAN WHO SAID THE WATER WOULD GO
  DOWN.* (Collectible: Bayou Gravestone 1.)

### 7. Sell the catch
**[Grebe's Exchange. TALLULAH hangs the sack on the scale without looking at either of them.]**

> **TALLULAH:** Twenty pounds. Two cents. Forty cents.

`[HABIT CHECK: refined (haggle like a lord: "Surely, madam, for a catch of this quality—") / rough (take it) | 0]`
- If **refined**:
  > **CASH:** Surely, madam, for a catch of this quality, and with the season what it is—
  > **TALLULAH:** It's crawfish.
  > **CASH:** —a man might expect a consideration—
  > **TALLULAH:** I'll consider it. *(She looks at the sack. She looks at him.)* Considered. Forty cents.
- If **rough**: **TALLULAH:** "Forty cents." *(She counts it into his palm one coin at a time: a quarter, a dime, a nickel.)*

**[CUTSCENE. CASH stands on the boardwalk outside the Exchange holding three coins in his open palm.
A quarter, a dime, a nickel. He looks at them for a long time. The camera holds on his face, then on
his hand, then on his face. The fiddle plays one long note. Herons. Wind in the moss.]**

> **CASH:** Is that a lot?
> **CORNY:** No, sir.
> **CASH:** *(still looking)* It feels like a lot.

**[He closes his hand. Then opens it, to check they're still there.]**

```choice
id: ch6_crawdad_landing.forty_cents
prompt: "Your first forty cents."
witnesses: []
options:
  - key: a
    label: "Keep them."
    line: "CASH: (putting them in his breast pocket, buttoning it, patting it twice) These are mine."
    reply:
      - "CORNY: They are, sir."
      - "CASH: Nobody gave me these."
      - "CORNY: Tallulah gave you those."
      - "CASH: (firmly) In exchange."
    effects: {flags_set: [first_wage_kept]}
  - key: b
    label: "Give them to Corny."
    tag: kind
    line: "CASH: (holding the coins out) You pawned the only thing you had for a skiff. Here."
    reply:
      - "CORNY: (not taking them) I couldn't."
      - "CASH: You stood up at the fire. You didn't have to. Take the forty cents, Corny."
      - "CORNY: (taking them, very carefully) ...I'll buy us supper."
      - "CASH: How much supper is forty cents?"
      - "CORNY: For two? A worrying amount of crawfish."
    effects: {honor: 2, loyalty: {chr_corny: 2}, flags_set: [first_wage_corny]}
  - key: c
    label: "Put them in the church box."
    tag: kind
    line: "(CASH walks to Our Lady of Reasonable Expectations and drops the three coins, one at a time, into the box by the door.)"
    reply:
      - "SISTER VERITY: (from inside, sweeping) That sounded like forty cents."
      - "CASH: It was."
      - "SISTER VERITY: That's the most anyone's given since the flood. Are you sure, child?"
      - "CASH: I've given away more. It never sounded like that."
      - "SISTER VERITY: (leaning on the broom) That's because it was never yours."
    effects: {honor: 3, flags_set: [first_wage_church]}
```

### 8. Somebody saw
**[As CASH turns back toward the skiff, the camera pulls up and along the boardwalk to the general
store, where a small figure with a too-big hat and Dee's shopping list is ducking behind a pickle
barrel. PIP. He has seen all of it.]**

**[PIP, behind the barrel, mouths the words "forty cents" to himself in horror and wonder. He tucks
the list into his hat and runs for a mule tied at the end of the causeway.]**

- The player can spot Pip if they look back (he is visible for 4 s). If Cash calls his name, Pip
  freezes, then runs harder. Cash cannot catch him (the mule is fast and Pip is shameless). Line if
  called: **PIP:** *(over his shoulder, outraged)* "I'M NOT HERE! I'M SHOPPING!"

**[CUTSCENE, cut away: STILTWATER, that evening. The gang's stilt village deep in the swamp (first
glimpse; the player can't go there yet). Lantern light. PIP climbs a ladder out of a pirogue, breathless,
into the cook shack where DEE is stirring the pot and HEN is cleaning a rifle.]**

> **PIP:** He's in Crawdad Landing.
> **DEE:** *(not looking up)* Who is.
> **PIP:** He's *working*. With his *hands*. He caught twenty pounds of crawfish and they gave him forty cents and he looked at it like it was a baby.
> **HEN:** *(still cleaning)* Forty cents is about right for twenty pounds.
> **PIP:** He didn't know that! He *asked*!
> **DEE:** *(stirring, a beat too long)* Did he eat?
> **PIP:** I don't know.
> **DEE:** *(to the pot)* Hm.

**[Trust +2 floats up beside the meter, labelled "Word gets back".]**

### 9. Night at the Landing
- Prompt: `Find somewhere to sleep.` Options: the skiff (free, damp), Sister Verity's church porch
  (free if the coins went in the box; otherwise she allows it anyway), or a room over the Exchange
  (a dime; only if the coins were kept or given to Corny, who pays).
- **[Final shot of the mission: night. Cash lies on his back, hands folded on his chest, like a man
  laid out for a viewing. Corny lies beside him, eyes wide open, staring at the stars. At the far end of
  the Landing, the white houseboat's window glows. Through it: a tall, thin silhouette sets out two
  teacups on two saucers, and adjusts the handle of one a quarter-turn.]**

**Mission complete.**

---

## Fail conditions
- Skiff sunk (by the Ironside launch or by standing on the gunwale): restart from the last checkpoint
  (trap line or channel). Obadiah, on restart: "That one floated, didn't it? They mostly float."
- Cash killed in the optional launch fight: standard death.
- Losing more than four traps (shot, dropped, eaten): Tallulah charges a trap each, which reduces the
  forty cents. If the catch would drop below 40 cents, the mission still pays forty (Tallulah, gruffly:
  "Forty. Don't argue. You'll lose.") so the scene always plays.

## Optional and ambient lines
- **OBADIAH** (as Cash poles past): "Don't stand up in it!" / "You're standing up in it!" / "Well, you're
  standing up in it very well."
- **TALLULAH** (if visited before the catch): "Live crawfish. Not tired crawfish. Not sad crawfish. Live."
- **SISTER VERITY** (sweeping the church steps): "We're named for the reasonable expectations, child.
  The unreasonable ones go to the Methodists."
- **VILLAGER** (on the Landing): "That's a nice horse. Under there."
- **VILLAGER 2:** "Grey boats have been up and down all week. They don't buy crawfish. I don't trust a
  boat that doesn't buy crawfish."
- **CORNY** (in the skiff, every few minutes): "Nothing to report. Some herons." *(beat)* "Habit."
- **CASH** (to Biscuit, at the hitching post, in French): "We're employed, ma chère. Don't tell your
  mother."
- **Dee's stew bowl:** interactable on the saddle (`[OPEN]`). Cash's hand goes to the twine and stops.
  Prompt greys out. Tooltip: *Not yet.* (It is opened in `ch6_the_vote`.)

## Cover / honor / Trust

| Event | Trust | Honor |
|---|---|---|
| Word gets back (Pip) | +2 | |
| Mission complete (honest work) | | +2 |
| Forty cents: keep / Corny / church box | 0 / 0 / 0 | 0 / +2 / +3 |
| Collateral (all options) | 0 | 0 |
| Habit Checks (no gang witness) | 0 | |
| Killing Ironside men in the optional fight | | -2 each (standard) |

Expected Trust leaving this mission: 22 to 57.

## Rewards
- **Skiff** (rented; becomes owned after `ch6_bottomfeeders`), boat controls live.
- **Trapping** activity unlocked at Crawdad Landing (repeatable; prices on Tallulah's board change with
  the season).
- Forty cents (unless given away).
- Collectible: Bayou Gravestone 1.
- Wren's houseboat becomes visible on the map as "Houseboat (tidy)".

## Notes for builders
- The forty-cents cutscene is the chapter's straight beat in miniature. Hold the shot. No music sting,
  no comic sound on "It feels like a lot". The laugh lands by itself.
- Pip's sighting must be scripted to happen even if the player never looks back; the cut to Stiltwater
  is mandatory and is the player's first view of the hideout (place a landmark: the water tower with a
  painted "GP" that someone has tried to scrub off).
- Corny cannot sleep for all of Chapter 6 until `ch6_the_vote`. His idle animation is "lying down, eyes
  open". This pays off at the vote.
- The `ch1` gunsmith's line about the filed crest has a mirror here: the cufflink's H is filed off too.

## New named characters (this mission)
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_tallulah` | Tallulah Grebe | crawfish buyer, Grebe's Crawfish Exchange | Mudcat Bayou / Crawdad Landing | unhurried, flat, weighs everything including people; never looks at the scale | `ch6_crawdad_landing` |
| `chr_obadiah` | Obadiah Sump | skiff renter, Sump's Skiffs | Mudcat Bayou / Crawdad Landing | sits in a sinking boat, explains how dimes work, "They mostly float" | `ch6_crawdad_landing` |
| `chr_verity_ladd` | Sister Verity Ladd | keeper of Our Lady of Reasonable Expectations | Mudcat Bayou / Crawdad Landing | warm, practical, sweeping; calls everyone "child"; theology of modest hopes | `ch6_crawdad_landing` |
