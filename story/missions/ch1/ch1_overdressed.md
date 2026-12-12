# ch1_overdressed: Overdressed

| Field | Value |
|---|---|
| Chapter | 1, mission 2 of 10 |
| Giver | none (continues from `ch1_rude_awakening`) |
| Start | Riverbank below Coyote Bridge, Big Lonesome |
| Prerequisites | `ch1_rude_awakening` |
| Unlocks | `ch1_where_have_you_been` |
| Teaches | run, sprint, stamina; inventory and **looting** (his own pockets); selling at a shop; buying clothes; calling a horse; **riding** (mount, gaits, stop, dismount) |
| Length | 12 to 18 minutes |
| Reason to exist | Gets Cash from the train back to his life, shows the town, and sets up the first Cover decision (what he's wearing when he walks into camp). |
| Best laugh | "These are real." "They're not." "They are. I can tell by how they're making me feel." |

---

## Opening

**[Coyote Creek. A wide, sad shot of the prairie. Mournful harmonica. CASH wades out of the water in
white tie and top hat, streaming. He stands on the bank and looks at the horizon like a man who has
lost everything. Water pours out of his hat.]**

**CASH:** *(to himself)* Three days.

**[He checks his pockets. Water. A small fish. He returns the fish to the creek with care.]**

**CASH:** Sorry.

**[Control to player.]**

---

## Objectives

### 1. Walk to Adequate
- Adequate is 2.4 km south-west along the stage road. The road is visible from the bank; town smoke on
  the horizon.
- Prompts in order as the player moves: `[RUN]`, then `[SPRINT]` and the **stamina** bar. Status
  **Soaked** (cosmetic drip; stamina regen -20% for 3 minutes) is applied here and explains why he gets
  winded. Cash, when stamina empties the first time: "Tails. Wet tails. Weigh a ton."
- **Roadside encounter (scripted, 600 m in): Mr. Gilbert Nettles.** A corset salesman in a buggy comes
  the other way, sees a man in black, and immediately raises his hands.

> **NETTLES:** Oh! Is it Tuesday? It's Wednesday. Is it a special one? Cash is in the left saddlebag and there's a pie on the right.
> **CASH:** I'm not robbing you, Mr. Nettles.
> **NETTLES:** *(lowering his hands, wounded)* ...Oh. Are you feeling all right?

```choice
id: ch1_overdressed.nettles
prompt: "NETTLES: Are you feeling all right?"
witnesses: []
options:
  - key: a
    label: "Funeral."
    tag: deflect
    line: "CASH: Been to a funeral."
    reply:
      - "NETTLES: Oh, I'm sorry. Whose?"
      - "CASH: Mine. Nearly."
      - "NETTLES: Well, you look lovely for it. Take the pie. Take it. Grief is a hungry business."
    effects: {flags_set: [has_nettles_pie]}
  - key: b
    label: "Rob him anyway."
    tag: rough
    line: "CASH: ...Actually. Left saddlebag, you said."
    reply:
      - "NETTLES: (delighted, handing over a purse) There he is! I thought you'd gone soft. That's four dollars and a button."
      - "CASH: Thank you."
      - "NETTLES: Thank YOU. Same time Tuesday?"
    effects: {honor: -2, money_usd: 4}
  - key: c
    label: "Ask for a ride."
    line: "CASH: Going to Adequate?"
    reply:
      - "NETTLES: Other way, I'm afraid. But I'll tell you what, I'll pretend you robbed me. Makes a better story at home."
      - "(He waves, and drives off shouting 'Help! Help!' cheerfully.)"
    effects: {honor: 1}
```

- **Ambient on the road (proximity triggers):** a cowhand on horseback tips his hat: "Evening." (It's
  noon.) A prairie dog stands up and stares. Cash, to the prairie dog: "Don't."

### 2. Enter Adequate
**[As Cash crests the last rise: Adequate. One wide street, a water tower, a white church, the
Reasonable Saloon. A painted sign at the town line:]**
> **ADEQUATE**
> *It'll do.*
> *Pop. 412*

- Townsfolk react to the evening dress with barks (see Ambient). Children follow him at a distance.
- **Sheriff Dalby "Dab" Fitch** steps off the boardwalk as Cash passes the jail. He opens a little
  pocket book.

> **FITCH:** Afternoon. Sir. You're aware of Ordinance Fourteen.
> **CASH:** No.
> **FITCH:** No evening dress before evening. *(taps the book)* Adequate's a working town. Folks see a man in tails at noon, they think there's been a death, they stop working. Twenty-five-cent fine.
> **CASH:** I've got no money.
> **FITCH:** *(writing)* I'll put it on your account.
> **CASH:** I have an account?
> **FITCH:** Everybody's got an account with the law, sir. Some folks just haven't looked at it.

- Fine is added as a 25-cent debt at the sheriff's office (systems: fines). No Cover effect.

### 3. Reclaim Biscuit
- Objective marker: **Crump's Livery**. Inside, **Wendell Crump**, livery keeper, holds up a hand.

> **CRUMP:** If you're here for the gold mare, mister, she's three days' board. A dollar fifty. And she ate a man's hat.
> **CASH:** Whose?
> **CRUMP:** Mine. Two bits for the hat. Dollar seventy-five.

- On-screen: **Money: $0.00**. A small tooltip: *Cash has no cash. As usual.*
- New objective: **Find some money.**

### 4. Check your pockets (looting tutorial)
- Prompt: `Open [INVENTORY] and search your outfit.` This uses the standard loot UI, aimed at himself.
  Items found:

| Item | Type | Notes |
|---|---|---|
| Gold cufflinks (pair) | valuable | Sellable. Real gold. |
| Silver card case | **heirloom** (Cover item) | Contains twelve engraved cards: *Cornelius P. Harrowgate IV*. |
| Christening pocket watch | **heirloom** (Cover item) | Engraved: *To Cornelius, from the Board, on the occasion of his Christening.* Still keeps time. |
| Engraved Invitation No. 1 | collectible | (if picked up in ch1_rude_awakening) |
| Damp handkerchief | junk | Monogrammed. |

- Tooltip on first heirloom: *Heirlooms are worth a fortune and can betray your **Cover** if the gang
  finds them. Sell them, stash them, or keep them at your own risk.*
- Cash, examining the watch: "From the Board." *(beat)* "The Board never came."

### 5. Sell something
- **Haverty's General Store.** **Lyle Haverty**, a thin man in sleeve garters, watches Cash drip on his
  floor.

> **CASH:** I want to sell these. *(cufflinks on the counter)*
> **HAVERTY:** *(picks one up, bites it, stares at it for a long time)* These are real.
> **CASH:** They're not.
> **HAVERTY:** They are. I can tell by how they're making me feel.
> **CASH:** How much?
> **HAVERTY:** *(a calculation crosses his face, and a decision)* Fourteen dollars.
> **CASH:** Is that a lot?
> **HAVERTY:** *(without blinking)* It's a fortune.

- Sale: +$14.00. (They're worth about $200. The player is not told; a later collectible receipt in
  Haverty's safe, in a side mission, is.)
- Shop opens (systems: general store). Then the scripted choice about the heirlooms, which Haverty
  notices when Cash empties his pockets:

> **HAVERTY:** That a card case? Silver? I'd give you six for that.

```choice
id: ch1_overdressed.heirlooms
prompt: "HAVERTY: That a card case? Silver? I'd give you six for that."
witnesses: []
options:
  - key: a
    label: "Sell the card case."
    line: "CASH: Take it."
    reply:
      - "HAVERTY: (opens it, reads a card, looks up slowly) Harrowgate. Like the railroad."
      - "CASH: Like the railroad."
      - "HAVERTY: ...Lot of Harrowgates about, I expect."
      - "CASH: Thousands."
      - "HAVERTY: (pockets it, very carefully not asking anything) Six dollars."
    effects: {money_usd: 6, flags_set: [sold_card_case, haverty_curious]}
  - key: b
    label: "Keep it."
    tag: refined
    line: "CASH: Not for sale."
    reply:
      - "HAVERTY: Sentimental?"
      - "CASH: Practical. You can hide a lot behind a calling card."
      - "HAVERTY: I don't know what that means."
      - "CASH: Neither do I. Not for sale."
    effects: {flags_set: [kept_card_case]}
  - key: c
    label: "Throw it in the trough."
    tag: rough
    line: "(CASH walks outside and drops the card case into the horse trough. A horse drinks around it.)"
    reply:
      - "HAVERTY: (from the doorway) That was SILVER."
      - "CASH: It was heavy."
    effects: {honor: 0, flags_set: [trough_card_case]}
```
- `kept_card_case` matters in `ch1_penny_ante` (Virgil may see it). `trough_card_case` creates a
  collectible: the case can be fished out later by anyone; in Chapter 2 it turns up in Pip's pocket.
- The christening watch has no scripted choice; the player may sell it ($9, "It's a fortune") or keep
  it. Kept watches are a generic Cover risk if the gang searches his things (systems).

### 6. Optional: change clothes
- Haverty's stock includes **Work Clothes (Plain)** for $3.50 and cartridges for the revolver ($0.80
  per box; Haverty: "Ammunition? For *that*? Lord. That's a gentleman's gun.").
- If the player buys and equips work clothes, Evening Dress goes to the satchel (it can be sold for $5;
  Haverty: "I'll hang it in the window. Give people something to aspire to.").
- Tooltip on purchase: *What you're wearing affects what the gang thinks.*
- Cash, changing behind the shop's curtain, a muffled line: "...How do you do up a shirt that doesn't
  have a man to do it up?"
- The mission does **not** force this. If the player leaves town in white tie, the next mission handles
  it (and it's funnier).

### 7. Pay the livery and call Biscuit
- Pay Crump $1.75 (Habit Check fires: Cash tries to give the whole fourteen dollars).
  `[HABIT CHECK: refined (overtip: pay $14) / rough (pay $1.75) | no Cover effect, no witnesses; overtip honor +1, -$12.25]`
  > If overtipped: **CRUMP:** *(staring at the money)* Mister. That's... I'm gonna name a son after you.
  > **CASH:** Don't.
- Crump leads the way to the back paddock.

> **CRUMP:** Fair warning: she won't come for anybody. Bit me twice, kicked the farrier, ate my hat. Wouldn't eat oats. Ate the *hat*.

- Prompt: `[CALL HORSE]` (whistle). The first time, Biscuit ignores him. Text: *Biscuit is ignoring you.*
- Prompt again (scripted): Cash whistles four specific notes, a waltz phrase (the *Harrowgate
  Quadrille*). **[Biscuit, a golden Akhal-Teke mare whose coat shines like a new coin, lifts her head and
  trots to him, delighted. She puts her nose against his white waistcoat.]**

> **CRUMP:** Huh. She shines like... like a new dollar.
> **CASH:** Bad light.
> **CRUMP:** It's noon.
> **CASH:** *(quietly, into her mane)* Ma chère. They'll see you being beautiful. *(He scoops a handful of mud from the paddock and rubs it down her neck.)*

- Tooltip: *A clean horse in camp can raise questions. Biscuit's **Shine** is lowered by mud and dust
  and raised by brushing.* (Horse agent: `shine` is defined in design/horses.md f, from cleanliness and
  the metallic coat finish.)

### 8. Ride out of Adequate (riding tutorial)
- Prompts in order, each advancing on success: `[MOUNT]`, `[WALK]`, `[TROT]` (tap), `[CANTER]`
  (tap again), `[GALLOP]` (tap again), `[PUSH]` (hold, uses horse stamina), `[STOP]`, `[CALM HORSE]`.
  (Gait ladder and keys: design/horses.md b.9 and data/systems/controls.json.)
- Objective: **Ride to Coyote Elbow camp** (marker 5 km north-east). The mission completes when Cash
  passes the town line; the ride continues into `ch1_where_have_you_been`.
- On the town-line crossing, Biscuit snorts at the wanted-poster board. Close-up: an old poster.
  > **WANTED: CASH CALLOWAY**
  > *of the Grim Particulars. Robbery, Insolence.*
  > *$200*
  > The sketch looks like a potato in a hat.
  > **CASH:** *(to Biscuit)* Good likeness.

---

## Fail conditions
| Trigger | Result |
|---|---|
| Player attacks townsfolk or the sheriff | Standard wanted response (systems). Mission does not fail; Fitch adds counts to the "account". |
| Player kills Crump | Mission fails: "You can't get your horse back from a dead man's paddock. Well. You can. You shouldn't." Restart at Objective 3. |
| Player leaves without Biscuit | Objective persists; Biscuit can be called from up to 200 m after the scripted whistle. |

## Optional and ambient lines

**Townsfolk seeing the evening dress (one per person, random):**
- "Somebody die?"
- "Is there a wedding? Nobody tells me about weddings."
- "Mama, it's a penguin man."
- "Afternoon, Senator." *(There is no senator.)*
- "That's a twenty-five-cent suit if I ever saw one. Twenty-five *hundred*, I mean."
- "Fella's dressed for church on a Wednesday. Bad sign."
- "You lost, friend? The opera's back east."
- "Don't stand near the trough in that, you'll scare the mules."

**Cash, walking through town (idle, 15 s):**
- "Smells like horses. Thank God."
- "Nobody's holding an umbrella. Good. Weak. Terrible. Miss it."

**Haverty, if the player browses:**
- "Beans, coffee, cartridges, rope. Everything a man needs and nothing he wants."
- "You can't buy on account. You've already got an account. With the sheriff. He told me."

## Cover / honor

| Event | Cover | Honor | Notes |
|---|---|---|---|
| Nettles: rob anyway | | -2 | |
| Nettles: ask for a ride | | +1 | |
| Overtip Crump | | +1 | -$12.25 |
| Leaving town in evening dress | (applied next mission) | | flag `outfit == evening_dress` |

## Rewards
- $14 from cufflinks (+$6 card case, +$9 watch, +$4 Nettles, if chosen).
- Biscuit recovered; horse call unlocked.
- Shops unlocked: Haverty's General Store, Crump's Livery (stabling), Adequate sheriff's office (fines).
- Optional: Work Clothes (Plain), cartridges, Nettles' pie (restores health and "Spirits").
