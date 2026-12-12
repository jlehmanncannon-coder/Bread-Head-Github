# OFF THE RAILS: Companion Questlines

Owner: side-content (story). Sits under `repo-canon/bible.md`, `characters.md` and `plot.md`. Every
questline here is optional, unlocks across chapters, and is written in a shortened bible Section 10
format: header table, numbered beats with dialogue, fail conditions, optional and ambient lines,
Cover / Trust / honor table, rewards, notes for builders. Each part runs about 800 to 1,500 words.

## How to read this file

- **Quest ids:** `cq_<member>_<n>` (companion quest, member id without `chr_`, part number). Choice ids
  are `<quest_id>.<slug>`. Nothing here collides with a `ch<N>_` or `ep_` mission id.
- **Unlocks:** each part names the main mission after which it becomes available, and the window in
  which it can be played (it closes when the gang changes region unless noted). A part that is still
  open when its window closes is **not lost**: it moves to the epilogue free-roam as a "Letter" variant
  (a short readable with the same honor effect), so no player is punished for rushing the main story.
- **Before the reveal** (anything ending before `ch5_one_last_job`): effects use **Cover** (bible 6.1
  sizes: tiny -2, slip -5, big -10, disaster -20, cover story +5, roughing it +1 to +3, decoy +10).
- **After the reveal** (from `ch5_the_long_ride` on): Cover is retired and effects use **Trust**.
  Writers' scale for Trust in side content: small gesture +2, real act +5, a scene that changes a
  relationship +8 (max one +8 per questline). Trust losses: -2 / -5.
- **Honor** uses the standard -100 to +100 scale. Side-content honor deltas stay between -10 and +10.
- **Loyalty** is per member, small integers (systems decide the scale).
- **Hard Questions and In the Know:** every gang questline lists the member's "If they learned the
  truth" behaviour from `characters.md` as an **In the Know variant**: replacement lines that fire if
  that member is In the Know when the part is played. The Captain, Lettie and Virgil are never eligible
  (bible 6.1), so they have none before Chapter 5. Dee is In the Know by script from `ch2_orchard_fire`
  (`dee_knows`). Corny knows all along and is In the Know with Cash from `ch3_corny_on_watch`.
- **Chapter 6 exile:** between `ch5_the_long_ride` and `ch6_the_vote`, Cash is not welcome at camp.
  Gang parts set in that window are written as members who come to find him, secretly, and they raise
  Trust. Parts after `ch6_the_vote` assume the gang took him back; if the player chose "say nothing
  and leave" and Trust was under 60, those parts play in the epilogue instead with the same lines.
- **Endings:** epilogue parts are written to work in all five endings (bible 7). Where a line depends
  on the ending, the variant is given. If one must be picked, The People's Line is canon.
- **New characters** have ids `chr_<firstname or nickname>` and appear in the table at the end.
  Canon characters are never re-listed.

## Questline index

| # | Member | Questline | Parts | Unlock window |
|---|---|---|---|---|
| 1 | The Captain | The Coffee Can | 4 | Ch1, Ch2, Ch4, Ch7 |
| 2 | Lettie Crane | A Reader Writes | 4 | Ch1, Ch3, Ch4, Ch7 |
| 3 | Deacon Moss | That Reminds Me of a Man | 3 | Ch1, Ch3, Ch7 |
| 4 | Scholar Pratt | Volumes N to Z | 4 | Ch1, Ch2, Ch4, Ch7 |
| 5 | Hob Gallagher | The Book of Imaginary Horses | 3 | Ch1, Ch3, Epilogue |
| 6 | Dee Ruiz | Soup Nobody Ordered | 3 | Ch1, Ch3, Ch6 (exile) |
| 7 | Pip Lockwood | A Gentleman Outlaw | 3 | Ch2, Ch3, Ch7 |
| 8 | Virgil Stokes | Four Dollars Short | 3 | Ch1, Ch3, Ch6/7 (fate-dependent) |
| 9 | Goldie Pike | Exothermic | 3 | Ch2, Ch4, Ch7 |
| 10 | Lucky Rufus Bell | Available to Misfortune | 3 | Ch1, Ch3, Ch6 (exile) |
| 11 | Amos and Absalom Hart | Verse Unknown | 3 | Ch2, Ch4, Ch7 |
| 12 | Nell Barlow | Three Fifty | 3 | Ch1, Ch3, Epilogue |
| 13 | Corny Webb | Resting My Eyes | 4 | Ch3, Ch4, Ch6 (exile), Epilogue |
| 14 | Old Wick | I Knew Your Father | 3 | Ch1, Ch5, Ch7 |
| 15 | Hen Okafor | Tired Horse, Owes Money | 4 | Ch1, Ch2, Ch5, Ch6 (exile) |
| 16 | Senior Agent Wren | The Itinerary | 4 | Ch2, Ch3, Ch5, Epilogue |
| 17 | Agent Mabel Tuttle | Tonight's Theme | 3 | Ch2, Ch4, Ch7 |
| 18 | Agent Barty Finch | A Local Noun | 3 | Ch1, Ch3, Ch6 |
| 19 | Agent Lazarus Quiet | Mr. Quiet Regrets | 3 | Ch2, Ch4, Ch6 |
| 20 | Mr. Pomfrey | One Last Item | 3 | Ch1, Ch3, Ch7 |

Totals: 20 questlines (Amos and Absalom share one, as they share everything), 66 parts.

---

# 1. The Captain: "The Coffee Can"

**Theme:** the Plan was never about money. The Captain is saving every spare share in a coffee can to
buy back Thorne's Crossing. It holds $412. Cash could buy the whole creek with the change in his
trust fund, and every part of this questline makes him stand next to that can and do nothing.
**Questline reward:** the **Receipt Book** (camp item; after any robbery, leaving a receipt grants
+1 honor once per day) and, at the end, the Captain's spyglass, which she has never let anyone touch.
**In the Know variant:** none. The Captain is never eligible for Hard Questions; she learns at the
reveal. From Chapter 5 on, her lines use the post-reveal variants given in Part 4.

## cq_captain_1: Leave a Receipt

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | the Captain |
| Start | Coyote Elbow camp, the Captain's map table |
| Prerequisites | `ch1_wages_of_sin` |
| Window | Chapter 1 |
| Unlocks | `cq_captain_2` (Chapter 2) |
| Showcases | social, stealth (light), Habit Check |
| Length | 15 minutes |
| Reason to exist | Introduces Step Four's receipts, the coffee can, and the H.T. land office in Adequate. |
| Best laugh | Cash's receipt is so beautifully written the land agent frames it. |

### 1. Dictation
**[The Captain's tent. A crate for a desk. A stub of pencil, a pad of brown paper, and a dented
coffee can she moves out of the lamplight when Cash comes in.]**

> **CAPTAIN:** Step Four, Cash. "We go where the money is, we take what's ours, we leave a receipt." Everybody remembers the first two parts.
> **CASH:** Nobody leaves receipts.
> **CAPTAIN:** That's why the railroad thinks we're thieves. *(She holds out the pencil.)* Rufus writes like a hen walked through ink. You write.
> **CASH:** What am I writing?
> **CAPTAIN:** A receipt for the paymaster's coach. Itemised. And a letter to the H.T. land office in Adequate, asking the price of a farm.

`[HABIT CHECK: refined (write in a flawless copperplate hand) / rough (print in capitals, badly) | -5, witness chr_captain]`

- If refined: **CAPTAIN:** *(holding the paper to the lamp)* Lord. That's handwriting. That's handwriting like a wedding. **CASH:** Prison. They make you copy things. **CAPTAIN:** Which prison? **CASH:** A strict one.
- If rough: **CAPTAIN:** *(squinting)* Is that a W or a cow? **CASH:** It's a W. **CAPTAIN:** It's a good cow.

### 2. The letter
The Captain dictates. Cash writes. The player picks how Cash turns her dictation into a letter.

> **CAPTAIN:** "To the railroad. You took my farm. How much do you want for it back. Signed, A. Thorne. P.S. Go to hell."

```choice
id: cq_captain_1.letter
prompt: "CAPTAIN: Read it back to me."
witnesses: [chr_captain]
options:
  - key: a
    label: "Read it as she said it."
    tag: rough
    line: "CASH: 'To the railroad. You took my farm. How much do you want for it back. Go to hell.'"
    reply:
      - "CAPTAIN: Good. Short. They'll understand short."
      - "CASH: They'll throw it away."
      - "CAPTAIN: Then they'll throw away something true."
    effects: {cover: 2, loyalty: {chr_captain: 1}}
  - key: b
    label: "Read what you actually wrote."
    tag: refined
    line: "CASH: 'To the Superintendent of Lands, Harrowgate Transcontinental, Adequate Office. Sir. I write regarding the parcel at Thorne's Crossing, lately foreclosed. I should be obliged to learn the sum at which the Company would consider its return. I remain, sir, your servant, A. Thorne.'"
    reply:
      - "CAPTAIN: (a long silence) I am not his servant."
      - "CASH: It's a form of words."
      - "CAPTAIN: It's a lie in a nice coat. (beat) Send it anyway. They'll answer a coat."
    effects: {cover: -5, flags_set: [captain_letter_formal]}
  - key: c
    label: "Keep the P.S."
    line: "CASH: I kept the part about hell."
    reply:
      - "CAPTAIN: Where?"
      - "CASH: In Latin. 'Abi in malam rem.' It's politer. It's also worse."
      - "CAPTAIN: (delighted, then suspicious) Where'd a man like you get Latin?"
      - "CASH: Off a gravestone."
    effects: {cover: -2}
```

### 3. Deliver it in person
- Ride to Adequate. The **H.T. Land Office** is a narrow clapboard building beside the depot with a
  maroon-and-gilt sign. The Captain will not go in ("If I go in there I'll come out with a fire").
  Cash goes alone.
- Inside, **Mr. Wilberforce Tamsett**, Assistant Superintendent of Lands, a pale man with ledgers to
  his chin, reads the letter.

> **TAMSETT:** Thorne's Crossing. Parcel nineteen. Foreclosed eighty-eight. *(He runs a finger down a column.)* The Company will not sell. The Company does not sell back. It is a matter of policy.
> **CASH:** Whose policy?
> **TAMSETT:** *(lowering his voice, almost reverent)* The Acting Chairman's. *(beat)* If it were for sale, sir, it would be nine hundred and forty dollars. But it is not for sale.

- Objective: **find the parcel file** (Tamsett goes to the back for a stamp; the player has 40
  seconds to open the cabinet marked 17 to 24 and read or pocket parcel nineteen). The file has the
  survey plat, the foreclosure notice, and a clerk's pencilled note: *"grave on parcel, cottonwood; Mr.
  T.H. says lay straight."* Cash can pocket the note (sets `has_grave_note`, used in `cq_captain_3`).
- If Tamsett returns in time and catches him: **TAMSETT:** "That cabinet is Company property." **CASH:**
  "So's the farm." Tamsett blinks and decides he didn't see it. ("I have eleven years to my pension,
  sir. I see nothing that isn't in a column.")

### 4. Receipt
- On the way out Cash can leave the Captain's receipt for the paymaster's coach on Tamsett's desk.
  If written refined, Tamsett reads it twice and pins it to the wall: "Nobody's ever written to us
  that nicely. Even the people we owe."
- Back at camp: the Captain asks the number.

> **CASH:** Nine hundred and forty.
> **CAPTAIN:** *(nods; looks at the coffee can; doesn't open it)* Four hundred and twelve. *(beat)* Well. That's Step Five, then. Get the rest.
> **CASH:** *(watching her put the can away; he has a monogrammed cufflink in his pocket worth more than the farm)* ...Step Five.

**[If the player has an heirloom in inventory, a prompt appears: `Offer the cufflink.` Choosing it
plays: CASH reaches into his pocket. Stops. Takes his hand out empty. No effect. The prompt exists
only to be refused; it cannot be completed before Chapter 5.]**

### Fail conditions
- Shoot Tamsett: mission fails ("The Captain wanted a price, not a widow.").
- Burn the land office: allowed, but the parcel file is lost; the part completes with honor -5.

### Optional and ambient lines
- **HEN** *(as Cash returns)*: "Land office. You smell of ink and floor polish. You were in there a while."
- **PRATT** *(if the letter was refined and he reads the copy)*: "'I remain, sir, your servant.' Beautiful. I'm stealing that. I'll remain everybody's servant."
- **VIRGIL:** "Nine hundred and forty? We're four dollars short of that too."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Copperplate Habit Check failed | -5 | |
| Letter: as dictated / formal / Latin | +2 / -5 / -2 | |
| Leave the receipt | | +2 |
| Burn the land office | | -5 |

### Rewards
- Receipt Book (camp item). Flags: `captain_knows_price_940`, optional `has_grave_note`.
- Readable: the Thorne's Crossing plat (a map pin at the creek bend north of Adequate).

### Notes for builders
- The coffee can is a physical prop in the Captain's tent. From now on, interacting with it gives a
  single line from the Captain ("Leave it.") and nothing else, until Part 4.
- Tamsett reappears in the epilogue at the H.T. land office in Second Thoughts in every ending.

---

## cq_captain_2: Going Once

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | the Captain |
| Start | Humble Pie town green, a foreclosure auction |
| Prerequisites | `cq_captain_1`, `ch2_casing_the_hall` |
| Window | Chapter 2, before `ch2_orchard_fire` |
| Unlocks | `cq_captain_3` (Chapter 4) |
| Showcases | social minigame (auction bidding), chase, honor choice |
| Length | 20 minutes |
| Reason to exist | The Captain's grievance meets Buttermilk Valley money. Cash is very good at auctions. |
| Best laugh | Cash bids with a raised eyebrow, which is how it's done, and wins a cow by accident. |

### 1. The notice
**[The Humble Pie green. Bunting. A trestle stage. A sign: HARROWGATE SAVINGS & TRUST, SALE BY
AUCTION OF FORECLOSED PROPERTIES, BY ORDER. A crowd of farmers who are not bidding, and three men in
good coats who are.]**

> **CAPTAIN:** Widow Pell's farm. Lot six. Forty acres and a well. The bank called her note on Tuesday. *(She holds up the coffee can.)* I'm buying it for her.
> **CASH:** With the farm money.
> **CAPTAIN:** With *a* farm's money. Hers needs it this week. Mine's been waiting five years. It can wait.
> **CASH:** You're spending Thorne's Crossing on a stranger.
> **CAPTAIN:** She's not a stranger. She's next.

### 2. The auction (bidding minigame)
- The auctioneer, **Mr. Barnaby Gannaway**, a Harrowgate Savings & Trust officer, chants at speed.
  Bidding is by paddle, by voice, or (the player discovers) by **gesture**: Cash knows the old-money
  conventions without thinking. Each lot shows a bid ladder; the Captain whispers her limit ($412).
- The three coats are speculators from the east. The lead one, **Mr. Ormsby Vantreight**, bids by
  touching his hat brim.
- **The joke mechanic:** whenever the camera is on Cash for more than a second, his face does
  something an auctioneer reads as a bid. Lots one to five go by while the player learns to keep still.
  If the player doesn't, Cash wins one of them:
  - Lot 2, a cow: **GANNAWAY:** "Sold, to the gentleman with the eyebrow!" **CAPTAIN:** "Did you buy a cow?" **CASH:** "I moved my face." (He now owes $14. The Captain pays it out of the can, grimly. The cow, **Mrs. Pell's Second Best**, follows the gang to camp. Cover -2.)
- **Lot six.** Bidding opens at $200. Vantreight climbs. At $410 the Captain is out.

```choice
id: cq_captain_2.lot_six
prompt: "GANNAWAY: Four hundred and twenty, to the gentleman from the east. Do I hear four-thirty?"
witnesses: [chr_captain]
timer_s: 8
default: d
options:
  - key: a
    label: "Bid like a gentleman."
    tag: refined
    line: "(CASH lifts two fingers from his lapel, the smallest movement in the world. Gannaway reads it instantly.)"
    reply:
      - "GANNAWAY: Five hundred, to the gentleman in the... (squints) ...duster."
      - "VANTREIGHT: (turning, appraising Cash, then deciding something) Withdrawn. One doesn't bid against that."
      - "CAPTAIN: (low) We don't HAVE five hundred."
      - "CASH: No. But he doesn't know that."
    effects: {cover: -5}
    goto: fraud
  - key: b
    label: "Shoot the gavel."
    tag: rough
    line: "(CASH draws and shoots the gavel out of Gannaway's hand.)"
    reply:
      - "GANNAWAY: (staring at his empty hand) ...Sale suspended."
      - "CAPTAIN: (already moving) Step Five and a Half, children!"
    effects: {cover: 3}
    goto: chase
  - key: c
    label: "Talk to the speculator."
    line: "CASH: (sliding along the bench to Vantreight) You don't want lot six. The well's sour. Drainage runs the wrong way. You want the Pennywhistle water meadow, it floods beautifully."
    reply:
      - "VANTREIGHT: (genuinely grateful) How on earth do you know the drainage?"
      - "CASH: I've drunk from it."
      - "VANTREIGHT: Withdrawn. (to Gannaway) Withdrawn!"
    effects: {cover: -2, flags_set: [captain_won_lot_six]}
    goto: won
  - key: d
    label: "Let it go."
    line: "(CASH does nothing. The gavel falls.)"
    reply:
      - "GANNAWAY: Sold, at four-twenty."
      - "CAPTAIN: (very quietly, closing the coffee can) Next one, then."
    effects: {honor: -2}
    goto: chase
```

### 3a. Label `fraud`: the deposit
- Winning at $500 means paying a 10% deposit now. The Captain pays $50 from the can. The rest is
  due in thirty days. Cash has thirty days and no money. The Captain looks at him.
  > **CAPTAIN:** That was Step Five and a Half. Step Six is you finding four hundred and fifty dollars.
  > **CASH:** I'll find it.
  > **CAPTAIN:** Where?
  > **CASH:** *(sincerely)* I'll rob a bank.
- Sets `pell_note_owed`. It is paid automatically by the Harvest Ball silver; if the player skips
  that, by Hob in a camp scene ("Sold Turnip's saddle. Don't tell Turnip."). Goes to label `won`.

### 3b. Label `chase`: the sale-book
- The deeds are in Gannaway's **sale-book**, which leaves in a Savings & Trust buggy toward the
  river road. Chase it (horse), shoot the buggy's traces, take the book. Tearing out lot six's page
  returns the farm to Widow Pell "on a technicality" (the bank cannot prove the sale). Bank guards: 4.
- **GANNAWAY** *(as the book is taken)*: "That is a Harrowgate document!" **CASH:** *(without
  thinking)* "No it isn't, it's a Savings & Trust document, they're a subsidiary." Habit Check
  window closes too late: Cover -2.

### 4. Label `won`: Widow Pell
**[The Pell farm at sundown. MRS. ROSANNA PELL, sixties, on her porch with a shotgun across her knees,
because the last people up her lane were from the bank.]**

> **MRS. PELL:** You're not from the bank.
> **CAPTAIN:** No, ma'am. We're from the other thing.
> **MRS. PELL:** *(lowering the gun)* There isn't another thing.
> **CAPTAIN:** There is now. *(She hands over the deed, or the torn page.)*

- Mrs. Pell offers supper. `[HABIT CHECK: refined (stand when she sits) / rough (keep sitting) | -2, witness chr_captain]`
- Riding home the Captain says nothing for a long time, then: "Four hundred and twelve, less fifty, less a cow. *(beat)* Best money I ever spent."

### Fail conditions
- Kill a bank guard in front of Mrs. Pell's lane: honor -5, she refuses the deed ("Not with blood on it.").

### Optional and ambient lines
- **GANNAWAY** *(chanting)*: "Forty acres, a well, a barn, a view, and the memories, which convey."
- **VANTREIGHT** *(to a fellow speculator)*: "Out here they don't know what land is worth." **CAPTAIN** *(loudly)*: "We know exactly. That's the problem."
- **Mrs. Pell's Second Best** (cow) moos whenever Cash raises an eyebrow for the rest of the chapter.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Accidental cow | -2 | |
| Lot six: gentleman bid / gavel / drainage / let go | -5 / +3 / -2 / 0 | 0 / 0 / 0 / -2 |
| "Subsidiary" slip | -2 | |
| Farm returned to Mrs. Pell | | +5 |
| Stand for Mrs. Pell | -2 | |

### Rewards
- Mrs. Pell becomes a Buttermilk Valley safe house (rest, resupply, one hidden stash).
- Loyalty: the Captain +1. Coffee can drops to $362 or $348 (tracked as `captain_can_usd`).

### Notes for builders
- The cow is real and stays at camp until Chapter 3, when Dee "finds her a good home" (she does).

---

## cq_captain_3: Step Eleven Is Step Four

| Field | Value |
|---|---|
| Chapter | 4 |
| Giver | the Captain |
| Start | Frostbite Ridge, the Captain's chalkboard |
| Prerequisites | `cq_captain_2`, `ch4_snow_tracks` |
| Window | Chapter 4, before `ch4_glory_hole` |
| Unlocks | `cq_captain_4` (Chapter 7) |
| Showcases | snow riding, ambush, straight scene |
| Length | 20 minutes |
| Reason to exist | The one time before the reveal the Captain doubts the Plan, and says so to Cash. |
| Best laugh | The Captain renumbers her Steps and gets the same plan twice. |

### 1. The chalkboard
**[The stamp mill. Wind through the slats. The Captain stands in front of a slate on which every
Step is written, numbered, crossed out and renumbered. Steps Four and Eleven are identical.]**

> **CAPTAIN:** Cash. Read me Step Four.
> **CASH:** "Go where the money is. Take what's ours. Leave a receipt."
> **CAPTAIN:** Read me Step Eleven.
> **CASH:** *(beat)* "Go where the money is. Take what's ours. Leave a receipt."
> **CAPTAIN:** *(sitting down on a crate, hard)* Five years, children. I've been walking in a circle and numbering the footprints.

### 2. The surveyor
- She wants something to put on the board that isn't the same Step. An H.T. survey party is camped
  at a line-shack below the pass, marking the Hollerhorn branch for closure (the Consolidation,
  phase two). Their chief, **Mr. Selwyn Harbage**, carries the master plat book of every branch
  line in the Territory scheduled for closure.
- Ride down in the snow (deep drifts slow the horse; follow the Captain's track). Ambush or sneak.
  4 Ironside escorts. The Captain fights beside Cash; her barks:
  - "Step... whatever it is! Take the book!"
  - "Mind the theodolite, it's the only honest thing they own."
- **HARBAGE** *(surrendering, offering the book)*: "Please, it's only paper. They'll print more."
  **CASH:** *(reading a page at a glance)* "Not with these figures. These are the originals. Your
  copies are in the Grand Terminus office, third floor, the safe behind the map of the Delta."
  **HARBAGE:** "How do you—" **CAPTAIN:** "How DO you?" (Cover -5 if she hears, unless the player
  picks the rough Habit Check on reading.)
  `[HABIT CHECK: refined (read the plat book aloud, fluently) / rough (hand it straight to the Captain) | -5, witness chr_captain]`

### 3. By the stove (straight scene)
**[The line-shack, the survey party tied up politely in a corner. A stove. The Captain turns pages.
She stops at Big Lonesome. Parcel nineteen is marked in red: "CLEARED." This scene plays straight.]**

> **CAPTAIN:** There was a cottonwood. On the bend. He liked the shade. *(beat)* That's all I'm saying about it.
> **CASH:** You don't have to say anything.
> **CAPTAIN:** I know I don't. That's why I'm saying that much.

- If `has_grave_note` (from Part 1), the player can give her the clerk's note.

```choice
id: cq_captain_3.stove
prompt: "CAPTAIN: (closing the book) What do I write on the board, Cash? What's Step Twelve?"
witnesses: [chr_captain]
options:
  - key: a
    label: "Give her the clerk's note."
    condition: "flag(has_grave_note)"
    tag: kind
    line: "CASH: (holding out the pencilled note from the land office) This was in the file. I didn't know when to give it to you."
    reply:
      - "(She reads it. 'Mr. T.H. says lay straight.' She reads it again.)"
      - "CAPTAIN: T.H."
      - "CASH: Thaddeus Harrowgate."
      - "CAPTAIN: (folding it into her coat, very carefully) Then Step Twelve has a name in it. Thank you."
    effects: {honor: 3, loyalty: {chr_captain: 2}, flags_set: [captain_has_th_note]}
  - key: b
    label: "\"Stop numbering.\""
    line: "CASH: Maybe stop numbering them. Just do the next right thing."
    reply:
      - "CAPTAIN: (a dry laugh) That's what Jacob used to say."
      - "CASH: Was he right?"
      - "CAPTAIN: He was always right. It was unbearable."
    effects: {loyalty: {chr_captain: 1}}
  - key: c
    label: "\"Make it bigger.\""
    tag: half_truth
    line: "CASH: Bigger. Not a farm. Not a branch line. The whole thing. Go after the man at the top."
    reply:
      - "CAPTAIN: (looking at him a long time) You say that like you've met him."
      - "CASH: I've met men like him."
      - "CAPTAIN: Where?"
      - "CASH: (beat) Trains."
    effects: {cover: -2, flags_set: [captain_step_twelve_big]}
  - key: d
    label: "Offer to hold the coffee can."
    line: "CASH: If anything happens down there in the mine, I'll keep the can safe."
    reply:
      - "CAPTAIN: (she takes the can out of her coat, where it has apparently been the whole time) Nothing's going to happen."
      - "CAPTAIN: (handing it to him anyway) Three hundred and sixty-two. Count it."
      - "CASH: (he counts it. He gets it wrong.) Four hundred?"
      - "CAPTAIN: (taking it back) God help us."
    effects: {cover: -2, loyalty: {chr_captain: 1}}
```

### 4. Back up the mountain
- The Captain writes Step Twelve on the slate (variant text: "T.H." / "the next right thing" /
  "THE TOP" / "Count better"). The gang chants it back without enthusiasm. She seems happier.
- The survey party is released. Harbage, freed, says: "I'll tell them you were very civil." The
  Captain: "Tell them we left a receipt." Cash leaves one (honor +2 if written).

### Fail conditions
- Lose the plat book in the river crossing (a timed ford): retry from the ford.

### Optional and ambient lines
- **CAPTAIN** *(riding)*: "Five years. You know what I'd do if I had money, Cash? Real money?" **CASH:** "Every day." **CAPTAIN:** "Not like I do."
- **HARBAGE** *(tied up, to his assistant)*: "Write down that they were civil. In case it comes up."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Read plat aloud / knows the Terminus safe | -5 / -5 | |
| Give the T.H. note | | +3 |
| "Make it bigger" / count the can | -2 / -2 | |
| No surveyor killed | | +3 |
| Receipt | | +2 |

### Rewards
- The **Branch Closure Plat Book** (key item). In `ch7_roll_call`, if Cash holds it, one extra line
  is available to Judge Stroud ("Every closure in this book is improperly noticed under Article VI.")
  with no mechanical effect except that Stroud is thrilled.

### Notes for builders
- The note flag `captain_has_th_note` is read at the `ch5_the_long_ride` trial: the Captain's line
  becomes "You gave me his initials in the snow. You knew whose they were." (Writers of Ch5: optional.)

---

## cq_captain_4: What It Cost

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | the Captain |
| Start | Grand Terminus, the H.T. Lands Department, Harrowgate Building, after hours |
| Prerequisites | `cq_captain_3`, `ch7_mother` |
| Window | Chapter 7, before `ch7_terminus_by_night` (moves to the epilogue if missed) |
| Unlocks | Captain's spyglass |
| Showcases | stealth in an office building, Trust, a straight scene |
| Length | 20 minutes |
| Reason to exist | After the reveal, the Captain asks for one thing, and it isn't money. |
| Best laugh | The night watchman salutes Cash, then the Captain, "to be safe". |

### 1. The ask
**[A Grand Terminus rooftop at dusk, the gang's temporary perch. The Captain sits with the coffee can
on her knees. Post-reveal; she no longer hides it.]**

> **CAPTAIN:** At the trial I asked you what the farm cost your family.
> **CASH:** Nine hundred and forty dollars.
> **CAPTAIN:** That's what it costs *me*. I asked what it cost *them*.
> **CASH:** *(beat)* Eleven dollars and a signature. It was bundled with nineteen others. The clerk's time was the biggest expense.
> **CAPTAIN:** *(nodding slowly)* I want the signature.

- She doesn't want the deed back from his hand ("I'll take it off the railroad, or not at all"). She
  wants the original foreclosure order from the Lands Department vault, the one with "T.H." on it,
  so she can burn it herself.

### 2. The Harrowgate Building
- Stealth through the Lands Department: clerks working late, a night watchman, and Cash's own
  portrait in the third-floor corridor (he can turn it to the wall: tradition). The Captain comes
  too. She has never been inside a railroad building.
- **The night watchman, Radford "Rad" Oakhurst**, sixties, catches them on the stair.

> **RAD:** *(raising a lantern, recognising Cash, standing to attention)* Mr. Cornelius, sir. *(He looks at the Captain, in her officer's hat from no army. He salutes her too.)* Ma'am. To be safe.
> **CAPTAIN:** *(returning the salute without thinking)* At ease.

- The vault: a combination dial. Cash knows the combination (his own birthday: "They never change
  it. Nobody here has ever had an original thought."). The Captain watches him dial it.

### 3. The signature (straight scene)
**[The vault. Rows of tin boxes. Parcel nineteen. A single page: ORDER OF FORECLOSURE, signed in a
large confident hand, "T. Harrowgate, for the Board". The Captain holds it. Plays straight.]**

```choice
id: cq_captain_4.signature
prompt: "CAPTAIN: (holding the page) You could tear this up. You could sign a new one. Tonight. Couldn't you."
witnesses: [chr_captain]
options:
  - key: a
    label: "\"Yes. Want me to?\""
    tag: kind
    line: "CASH: Yes. I could write you the farm back on the next page. Do you want me to?"
    reply:
      - "CAPTAIN: (a long time) No."
      - "CASH: Why?"
      - "CAPTAIN: Because then you gave it to me. And I'd owe a Harrowgate. (She holds the page over the lamp.) This way I took it. Step Four."
      - "(The order burns. She watches every inch of it.)"
    effects: {trust: 8, honor: 5, flags_set: [captain_burned_order]}
  - key: b
    label: "\"Only at roll call.\""
    line: "CASH: Not tonight. If I'm going to do it, I'll do it on the floor, in front of all of them."
    reply:
      - "CAPTAIN: (folding the page into her coat with the T.H. note, if she has it) Then I'll be in the gallery. With this. In case you forget."
      - "CASH: I won't forget."
      - "CAPTAIN: Your family's very good at forgetting, Cash. It's their best thing."
    effects: {trust: 5, flags_set: [captain_holds_order]}
  - key: c
    label: "Hand her the pen."
    line: "CASH: (taking a fountain pen from the clerk's desk and holding it out) You sign it. Cancel it. Who's going to check?"
    reply:
      - "CAPTAIN: (taking the pen; writing, in her large plain capitals across the order: CANCELLED. RECEIPT TO FOLLOW. A. THORNE.)"
      - "CAPTAIN: (looking at it) That's the first thing I've ever signed in this building."
      - "CASH: It won't hold up."
      - "CAPTAIN: Neither did his."
    effects: {trust: 5, honor: 2, flags_set: [captain_signed_cancel]}
```

### 4. Out
- Rad lets them out the front door, holding it. Cash, by reflex, waits for it to be held. The
  Captain notices and, for the first time, laughs at it instead of filing it away.
  > **CAPTAIN:** Five years I thought you were a strange man. You're just a very well-trained one.
- On the roof again, she gives him the spyglass. "I never used it to see anything. It's for looking
  like you can. Your turn."

### Fail conditions
- Raise the building alarm: Ironside arrive; fight out; the order is still taken but the straight
  scene is shortened (no choice; the order burns, Trust +5).

### Optional and ambient lines
- **RAD** *(as they leave)*: "Will you be wanting the building back, sir? Only, some of us have been here a long time." **CASH:** "Keep it warm, Rad."
- Post-reveal variant camp bark, Captain: "Step Twelve, children. Deliver the heir. I hate it. Say it back." **GANG:** *(with real enthusiasm, for the first time)* "Step Twelve!"

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Burn it / hold it / sign it | +8 / +5 / +5 | +5 / 0 / +2 |
| Alarm raised | -2 | |

### Rewards
- The Captain's spyglass (cosmetic; doubles zoom, and the Captain comments if he uses it on her).
- Flags as above. `captain_burned_order` adds one line to The People's Line epilogue: the Captain
  hangs the ashes, in a jar, in the first carriage.

### Notes for builders
- Any ending: the epilogue shows the coffee can on a shelf. People's Line: it is empty and holds
  pencils. Chairman (high honor): it holds $412 and a receipt from Cash. Others: still $362.

---

# 2. Lettie Crane: "A Reader Writes"

**Theme:** Lettie can read and write beautifully and hides it. The Adequate Ledger has printed one
letter a week for a year from "A READER", the best prose in the Territory, and nobody knows who it is.
It's Lettie. Cash finds out. He keeps her secret while she can't see his. This questline is the
mirror the main story pays off in `ch6_rain_check`.
**Questline reward:** the **Hat Band** (a cosmetic that shows the running score; Part 4 sets the
final number) and Lettie's letters as readables.
**In the Know variant:** none. Lettie is never eligible for Hard Questions. Her barks lampshade it:
"Cash? Rich? He doesn't even own socks."

## cq_lettie_1: Forty to Forty

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Lettie |
| Start | Adequate, the stockyard fairground |
| Prerequisites | `ch1_bottles_and_manners` |
| Window | Chapter 1 |
| Unlocks | `cq_lettie_2` (Chapter 3) |
| Showcases | shooting contest (pairs), social |
| Length | 15 minutes |
| Reason to exist | Introduces the pairs shooting contest and Lettie's secret: she can read. |
| Best laugh | Lettie, "sounding out" a word she then spells correctly. |

### 1. The poster
**[Adequate's stockyard, bunting, a painted sign: ADEQUATE STOCK SHOW & PAIRS SHOOT. Prize $25.
Lettie stands in front of the rules board with her arms folded.]**

> **LETTIE:** Read me the rules.
> **CASH:** You can't read them?
> **LETTIE:** I can read 'em. I want to hear how you read 'em. You read like you're arguing with the page.

- The rules: pairs; bottles, then tossed cans, then "the Clothesline" (a line of hanging tin plates
  that swing). The host is **Mr. Sefton Deverick**, the Adequate stock show's announcer, who
  announces even when nothing is happening.
- `[HABIT CHECK: refined (read the rules aloud, correcting the grammar) / rough (read them flat) | -2, witness chr_lettie]`
  - Refined: **LETTIE:** "'Contestants shall not discharge firearms in the direction of the judges, *who are* not to be shot.' You added a 'who are'." **CASH:** "It needed one." **LETTIE:** *(oddly pleased)* "It did."

### 2. Pairs shoot (minigame)
- Three rounds. Lettie and Cash alternate. The score goes on her hat band in pencil. The rival pair:
  **the Morrow sisters, Jessamy and Briony**, cattle-ranch daughters who shoot in matching aprons
  and are very good.
- Lettie's barks: "Thirty-eight. Don't you dare miss." / "That one doesn't count, a fly moved it." /
  (if Cash uses FOCUS) "You did the thing again. The slow thing. Your face goes like a church."
- Rufus heckles from the rail if he followed them: "Go, Cash! Go, Lettie! Go, small boy who's
  standing too close— oh, he's fine."

### 3. The ribbon
- Win or lose, Deverick reads the results from a card. He stumbles on "inaugural". Lettie, under
  her breath, says "in-AW-gyuh-ral" perfectly, then catches Cash looking at her.

```choice
id: cq_lettie_1.inaugural
prompt: "(Lettie just pronounced 'inaugural' perfectly, under her breath. She's looking at you like a cornered deer.)"
witnesses: [chr_lettie]
options:
  - key: a
    label: "Say nothing."
    tag: kind
    line: "(CASH looks back at the stage as if he heard nothing.)"
    reply:
      - "LETTIE: (after a moment, quietly) Thanks."
      - "CASH: For what?"
      - "LETTIE: (tapping the hat band) For forty-one to forty. I'm counting the cans twice."
    effects: {loyalty: {chr_lettie: 2}, flags_set: [lettie_secret_kept_1]}
  - key: b
    label: "\"You can read.\""
    line: "CASH: You can read."
    reply:
      - "LETTIE: (flat) I can read a ribbon. Everybody can read a ribbon."
      - "CASH: That's a long word for a ribbon."
      - "LETTIE: (walking off) It's a long ribbon."
    effects: {loyalty: {chr_lettie: -1}}
  - key: c
    label: "Mispronounce it louder."
    tag: rough
    line: "CASH: (loudly) IN-NOGGLE-RAL. Is that it? Inn-noggle?"
    reply:
      - "LETTIE: (a startled bark of a laugh) That's it. That's exactly it."
      - "DEVERICK: (from the stage, relieved) Thank you, sir. Inn-noggle-ral."
    effects: {cover: 2, loyalty: {chr_lettie: 1}, flags_set: [lettie_secret_kept_1]}
```

### 4. The Ledger office
- On the way out of town Lettie stops at the *Adequate Ledger* office, alone, "to buy a newspaper",
  and is inside for four minutes. Cash can wait with the horses or look through the window. Through
  the window: Lettie handing an envelope to the editor, **Mrs. Prunella Fells**, who takes it like
  something precious.
- Back on the trail Lettie has a newspaper under her arm, folded to the letters page. One letter is
  signed "A READER". She doesn't mention it. Neither does Cash (no choice; just a look).

### Fail conditions
- None. Losing the contest is fine; Lettie adds the points to her hat band anyway.

### Optional and ambient lines
- **DEVERICK** *(announcing to nobody)*: "And the wind... is... still! Folks! Still wind!"
- **JESSAMY MORROW** *(to Cash)*: "You shoot like a man who learned on a lawn." **BRIONY MORROW:** "With a butler holding the targets." **CASH:** "...With a gardener."
- **LETTIE** *(riding home)*: "Forty-one to forty." **CASH:** "Forty to forty." **LETTIE:** "Write it down, then. If you're so good at writing."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Read rules refined | -2 | |
| Inaugural: silent / call out / mispronounce | 0 / 0 / +2 | |

### Rewards
- $25 if won. Hat Band (cosmetic). Pairs shooting unlocked at the Adequate stockyard (activities.md).
- Readable: *Adequate Ledger*, letters page: "SIR, MAY I SAY THE NEW WANTED POSTER IS VERY HANDSOME.
  — A READER" (`joke_news_18`; this questline reveals who wrote it).

### Notes for builders
- The Ledger letters page updates weekly through Chapter 4; each letter by A READER is a readable
  (six total, text in Part 2 notes).

---

## cq_lettie_2: Letters Page

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Lettie (indirectly: she asks Cash to come to Splinter "for cartridges") |
| Start | Splinter, the *Whisperpines Courier* print shop |
| Prerequisites | `cq_lettie_1`, `ch3_company_town` |
| Window | Chapter 3 |
| Unlocks | `cq_lettie_3` (Chapter 4) |
| Showcases | stealth (night, print shop), social, honor choice |
| Length | 20 minutes |
| Reason to exist | Lettie needs a letter back before it's printed. Cash is the only one she can ask without explaining. |
| Best laugh | Cash proofreading the letter he's stealing. |

### 1. The ask
**[Splinter, dusk, outside the general store. Lettie is not buying cartridges.]**

> **LETTIE:** I need a thing out of the print shop. Tonight.
> **CASH:** What thing?
> **LETTIE:** An envelope. On the editor's spike. It says "Letters". Don't read it.
> **CASH:** Why don't you get it?
> **LETTIE:** Because if I go in there and get caught, they'll ask me why. If you go in there and get caught, they'll just assume you're robbing it. *(beat)* You've got a face for being assumed.

### 2. The print shop (stealth)
- The *Whisperpines Courier* is printed overnight. The printer, **Mr. Angus "Gus" Ambler**, works
  the press with his apprentice, **Tolly Vance**, who sings. Cash must cross the composing room,
  avoid the press arm, and lift the envelope from the spike before the type for the letters page is
  set. Shadows, a moving press, ink-slick floors (sliding is loud).
- The letter is already half set in type. Cash can read it from the type tray, mirror-reversed, as a
  Habit Check: `[HABIT CHECK: refined (read the reversed type fluently) / rough (squint and give up) | 0, no witnesses; sets read_lettie_letter]`

### 3. The letter
If he reads it (from the type, or the envelope later), the player sees it:
> *Sir. There is a man in our company who will not tell anyone where he is from, and I have decided
> that this is a kindness to us and not a lie, because whatever it is would make him less ours. I
> write it here because I cannot say it to him. I would rather he were a mystery we keep than a fact
> we lose. — A READER*

```choice
id: cq_lettie_2.envelope
prompt: "(The envelope is in your hand. The letter is half set in type. Gus is coming back from the ink room.)"
witnesses: []
options:
  - key: a
    label: "Take it. Don't read it."
    tag: kind
    line: "(CASH folds the envelope into his coat without looking at it, and pies the half-set type with one sweep of his hand so it can't be printed.)"
    reply:
      - "GUS: (returning, staring at the scattered type) Tolly. Did you pie my letters page?"
      - "TOLLY: (singing, from the back) I'm on the BALLADS, Gus."
    effects: {honor: 3, flags_set: [lettie_letter_unread]}
  - key: b
    label: "Take it. Fix the grammar."
    tag: refined
    line: "(CASH reads it, slowly. Then he takes a pencil and corrects one comma. Then puts it back in the envelope and takes it.)"
    reply:
      - "(Outside, the comma will cost him. See section 4.)"
    effects: {honor: -2, flags_set: [lettie_letter_read, lettie_comma]}
  - key: c
    label: "Leave it. Let it print."
    line: "(CASH puts the envelope back on the spike.)"
    reply:
      - "(Lettie will see it in print on Saturday. See section 4.)"
    effects: {honor: -3, flags_set: [lettie_letter_printed]}
```

### 4. On the porch
- `lettie_letter_unread`: Cash hands her the envelope. She checks the seal. It's unbroken. She looks
  at him for a long time. **LETTIE:** "You didn't read it." **CASH:** "You said don't." **LETTIE:**
  "Nobody does what I say." **CASH:** "I do. It's a character flaw." She burns it in the stove.
  Loyalty +2.
- `lettie_comma`: she opens it, reads it, and stops. **LETTIE:** "Somebody fixed my comma." **CASH:**
  "...Gus?" **LETTIE:** "Gus can't spell comma." *(beat)* "It was a good fix." She doesn't speak to him
  until morning. Then she does, as if nothing happened. Loyalty 0; sets `lettie_knows_cash_reads`.
- `lettie_letter_printed`: Saturday's *Courier* runs it. At camp, Pratt reads it aloud as an example
  of fine prose. Lettie walks out. Hen looks at Cash. Loyalty -2. Cover 0.

### Fail conditions
- Caught by Gus: he assumes robbery (as Lettie said), shouts, and the Splinter wanted level rises by
  one. The envelope can still be taken; retry the porch scene.

### Optional and ambient lines
- **TOLLY** *(singing at the press)*: "Oh the ink is black and the night is long, and the editor's
  wrong in the second song..."
- **GUS** *(to the press)*: "Come on, old girl. Two thousand copies and nobody reads past the
  headlines."
- **LETTIE** *(as they ride back)*: "You ever write anything, Cash?" **CASH:** "Receipts." **LETTIE:**
  "Good receipts?" **CASH:** "The best in the Territory."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Unread / comma / printed | 0 / 0 / 0 | +3 / -2 / -3 |

### Rewards
- Lettie's letters (readables 2 to 6 by A READER, found in later *Ledger* and *Courier* copies). Text:
  2. *"Sir. Is it a crime to rob a train that has robbed you first? Asking for eleven people."*
  3. *"Sir. The new poster has noble cheekbones. I have seen the man. They are accurate."*
  4. *"Sir. The snow this year is the kind that keeps secrets. I would like it to keep one more."*
  5. *"Sir. I have a friend who holds a tin cup as if it owes him an apology. I would like it noted that
     the cup does not."*
  6. *(Chapter 6, never sent; found in Lettie's things in the epilogue)* *"Sir. He told me the name of
     the river. I am keeping it."*

### Notes for builders
- `lettie_knows_cash_reads` adds one line to `ch6_rain_check`: "You fixed my comma in Splinter. I
  should have known then."

---

## cq_lettie_3: Cold Hands

| Field | Value |
|---|---|
| Chapter | 4 |
| Giver | Lettie |
| Start | Frostbite Ridge, night |
| Prerequisites | `cq_lettie_2`, `ch4_pickaxe` |
| Window | Chapter 4, before `ch4_glory_hole` |
| Unlocks | `cq_lettie_4` (Chapter 7) |
| Showcases | night sniping in snow, wolves, straight-ish scene |
| Length | 15 minutes |
| Reason to exist | The last time they are just friends with a secret each. Wolves are the frame. |
| Best laugh | Lettie's "Cash? Rich?" line, delivered to Hen, who says nothing. |

### 1. The wolves
**[Frostbite Ridge, a clear night. The horse line is uneasy. Lettie, wrapped in two blankets, rifle
across her knees, at the edge of the firelight.]**

> **LETTIE:** Wolves. Four. They've been round twice. Hob's worried for the horses.
> **CASH:** You want help.
> **LETTIE:** I want company. The help is a side effect.

- Climb to the rock shelf above the horse line. Wind, snow, cold (stamina drains; Cash's hands
  shake when cold, which adds sway to aim). Lettie and Cash take turns spotting and shooting.
- Non-lethal option: fire over the wolves' heads to turn them (honor +2 if no wolf is killed).
  Lettie's preference: "Turn 'em. They're only hungry. Same as us."

### 2. On the shelf
- Between waves, they talk. A short idle conversation with three topics the player picks in any
  order; each gives one exchange.
  - **Her father:** **LETTIE:** "He said I put on airs. Every time I read a word out loud. So I stopped reading out loud." **CASH:** "Did you stop reading?" **LETTIE:** "No. I just got quiet about it."
  - **His father:** **CASH:** "My father was... in transport." **LETTIE:** "You always say that like it's a confession." **CASH:** "It's a long story." **LETTIE:** "Everything about you is a long story with the middle cut out."
  - **Hen:** **LETTIE:** "Hen thinks you're hiding something. Hen thinks everyone's hiding something." **CASH:** "Am I?" **LETTIE:** *(laughing)* "Cash. You don't own socks."

- Hen, passing below on watch, hears the last line. She stops. She looks up at them. She says nothing
  and walks on. (No Cover effect. It's for the player.)

### 3. Cold hands

```choice
id: cq_lettie_3.hands
prompt: "LETTIE: (blowing on her fingers) My hands are gone. I can't feel the trigger."
witnesses: [chr_lettie]
options:
  - key: a
    label: "Give her your gloves."
    tag: refined
    line: "CASH: (pulling off his gloves and holding them out, palms up, the way you hand a lady her gloves at a ball)"
    reply:
      - "LETTIE: (taking them, slowly) You hand a glove like there's a band playing."
      - "CASH: There's a wolf playing."
      - "LETTIE: (putting them on; they're too big) These are lined with silk, Cash."
      - "CASH: Stole them."
      - "LETTIE: From who?"
      - "CASH: A man with cold hands."
    effects: {cover: -2, loyalty: {chr_lettie: 1}}
  - key: b
    label: "Hold her hands."
    tag: kind
    line: "CASH: Here. (He takes both her hands in his and holds them still, the way you'd hold a bird.)"
    reply:
      - "(Neither of them says anything for a while. Below, a wolf howls and nobody shoots it.)"
      - "LETTIE: (finally) Forty-two to forty-one."
      - "CASH: You haven't fired."
      - "LETTIE: I'm counting this."
    effects: {loyalty: {chr_lettie: 2}, flags_set: [lettie_cold_hands]}
  - key: c
    label: "\"Sit on them.\""
    tag: rough
    line: "CASH: Sit on 'em. Old cavalry trick."
    reply:
      - "LETTIE: (sitting on her hands, glaring) You were never cavalry."
      - "CASH: I sat near some."
    effects: {cover: 1}
```

### 4. Dawn
- The last wolf turns away. Lettie writes the night's score on the hat band, then takes it off her
  hat and starts stitching a new one from a strip of red flannel, because the old one is full.
  **LETTIE:** "New band. New count. Starts at zero." **CASH:** "Zero to zero." **LETTIE:** "Don't get
  used to it."

### Fail conditions
- Wolves reach the horse line and kill a horse: retry. (They never touch Biscuit; she kicks.)

### Optional and ambient lines
- **HOB** *(from the horse line)*: "Easy, friends. Easy. Nobody's eating anybody tonight."
- **LETTIE** *(if Cash hits at long range)*: "Three hundred yards, uphill, in the dark. Who taught you that?" **CASH:** "The dark."

### Camp echoes (after completion)
- **LETTIE** *(next morning, at the fire, wearing the too-big gloves if given)*: "These are mine now. Stolen goods. I stole them off a man who stole them."
- **HEN** *(to Cash, passing, low)*: "Silk-lined." *(She walks on. That's all.)*
- **HOB** *(at the horse line)*: "Not one horse lost, friend. Not one wolf neither. That's a good night's shooting. That's a church night."
- **PRATT** *(if the gloves were given)*: "Lettie's wearing gentleman's gloves. Is that a fashion? Should I be wearing gentleman's gloves?" **DEE:** "You should be wearing a muzzle.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Silk gloves | -2 | |
| Sit on them | +1 | |
| No wolves killed | | +2 |

### Rewards
- New hat band (cosmetic, red flannel). Loyalty as above.

### Notes for builders
- If `lettie_cold_hands`, in `ch6_rain_check` she says: "Your hands were warm. On the ridge. I
  thought, rich men have warm hands. Then I thought, don't be stupid, Lettie."

---

## cq_lettie_4: Final Score

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Lettie |
| Start | Grand Terminus, the roof of the Exposition Rifle Gallery |
| Prerequisites | `cq_lettie_3`, `ch6_rain_check`, `ch7_measured` |
| Window | Chapter 7, before `ch7_union_terminal` (moves to the epilogue if missed) |
| Unlocks | the Hat Band's final number; Lettie's letter 6 |
| Showcases | shooting contest, Trust, a straight scene |
| Length | 15 minutes |
| Reason to exist | After the rain check, a lighter coda. They are friends again; the score is finally settled. |
| Best laugh | Lettie reads Cash his own wanted poster in a perfect society-page voice. |

### 1. The gallery
**[The Exposition's Precision Rifle Gallery, closed for the night. Mechanical targets: brass ducks,
a rotating locomotive, a tin bishop who bows. Lettie has broken in. She's sitting on the counter.]**

> **LETTIE:** I read the sign. Out loud. Nobody hit me.
> **CASH:** What did it say?
> **LETTIE:** "No firearms after closing." *(She cocks her rifle.)* I read it beautifully.

- A three-round contest on the gallery's clockwork targets (activities.md, shooting). The score on
  her hat band at the start is the sum of every pairs and camp contest the player has done in the
  game (systems: `lettie_score_cash`, `lettie_score_lettie`).

### 2. Between rounds
- Lettie, holding a looted copy of the *Terminus Clarion* society page, reads Cash's wanted poster
  aloud in the voice of a society columnist.
  > **LETTIE:** "Mr. Cornelius Harrowgate, the Fourth of his line, was seen this season in a moth-eaten duster with a revolver of no particular distinction. Gentlemen are advised that the cheekbones are accurate."
  > **CASH:** You read like you've been doing it all your life.
  > **LETTIE:** I have. Just not where anyone could hear. *(beat)* You?
  > **CASH:** Same. Just the other way round.

### 3. The last shot
- The final target is the tin bishop, which bows every eight seconds. Lettie offers Cash the shot.

```choice
id: cq_lettie_4.last_shot
prompt: "LETTIE: Last target. It's tied. Your shot."
witnesses: [chr_lettie]
options:
  - key: a
    label: "Take the shot."
    line: "(CASH takes it. The game decides if he hits.)"
    reply:
      - "LETTIE: (if hit) Well. Damn. Write it down."
      - "LETTIE: (if missed) There's no wind. Don't say it was a cross wind."
    effects: {trust: 2}
  - key: b
    label: "Give it back to her."
    tag: kind
    line: "CASH: (handing her the rifle) Your score. Your hat. Your shot."
    reply:
      - "LETTIE: (she fires without seeming to aim. The bishop's mitre rings like a bell.) Forty-two to forty-one."
      - "CASH: It's always forty-two to forty-one."
      - "LETTIE: It's always going to be. I like it there."
    effects: {trust: 5, flags_set: [lettie_final_score_hers]}
  - key: c
    label: "Shoot together."
    line: "CASH: Together. On three."
    reply:
      - "(Two shots, one sound. The bishop spins all the way round and stops, facing the wall.)"
      - "LETTIE: (looking at it) That's a tie."
      - "CASH: That's a tie."
      - "LETTIE: (taking off her hat, writing on the band in pencil: TIE) Don't you dare tell anybody."
    effects: {trust: 5, flags_set: [lettie_final_score_tie]}
```

### 4. The letter
- Lettie hands him an envelope, unsealed. **LETTIE:** "I wrote you a letter. You can read it.
  You're allowed." It's letter 6 ("He told me the name of the river. I am keeping it."), or, if the
  player did not tell her the river in `ch6_rain_check`: *"Sir. He hasn't told me the name of the
  river yet. I am patient. I have been patient for five years. I can do six."*

### Fail conditions
- None. The Exposition watchman, if alerted, shrugs: "Rifle gallery. People shoot in it."

### Optional and ambient lines
- **LETTIE** *(to the tin bishop)*: "Sorry, Your Grace."
- Post-reveal Lettie bark (any time in Ch7): "Cash? Rich? *(beat)* I said that. I said that out loud. To Hen."

### Camp echoes (after completion)
- **LETTIE** *(walking back through the Exposition, hat band in hand)*: "Do you know what I'm going to do when this is over?" **CASH:** "Shoot something." **LETTIE:** "Read a newspaper. In a café. Out loud. Where everybody can hear me." **CASH:** "That's the bravest thing I've ever heard." **LETTIE:** "I know."
- **GALLERY WATCHMAN** *(from the gate, too late)*: "Gallery's closed!" **LETTIE:** *(not turning round)* "We read the sign."
- **PIP** *(at the rooftop camp, seeing her hat band)*: "Is that the final score?" **LETTIE:** "It's the final score." **PIP:** "Who won?" **LETTIE AND CASH:** *(together, pointing at each other)* "Her." / "Him.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Take / give / together | +2 / +5 / +5 | |

### Rewards
- The Hat Band's final number, shown in `ch7_the_ride` and the epilogue (systems compute it, unless
  the flags force "42 to 41" or "TIE").

### Notes for builders
- In every ending, Lettie's hat in the epilogue carries the final band. In the Chairman (low honor)
  ending, the band is in an envelope on Cash's desk, returned without a note.

---

# 3. Deacon Moss: "That Reminds Me of a Man"

**Theme:** Deacon laid H.T. track for twenty years. He met Cornelius Harrowgate III once, and the man
thanked him by name, and that has complicated his hate ever since. His stories never end; in this
questline, one finally does.
**Questline reward:** **Deacon's Spike** (a rail spike on a cord; while carried, camp rest restores
+10% more health) and the end of one story.
**In the Know variant (Hard Questions):** "I know whose hands those are, son. Held a spike maul twenty
years for 'em." From then on, in any Deacon part, when Cash slips in front of others Deacon starts a
story that runs long on purpose, and the slip's Cover cost is halved (rounded toward zero).

## cq_deacon_1: The Gandy Dancers

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Deacon |
| Start | Coyote Elbow camp, then the H.T. Halfway track camp |
| Prerequisites | `ch1_wages_of_sin` |
| Window | Chapter 1 |
| Unlocks | `cq_deacon_2` (Chapter 3) |
| Showcases | rhythm minigame (spike driving), social, honor |
| Length | 15 minutes |
| Reason to exist | Shows the men the wages were for, and Cash's soft hands. |
| Best laugh | The track boss asks Cash to "hold it like a working man", and he holds it like a croquet mallet. |

### 1. The walk
**[Coyote Elbow, morning. DEACON is lacing his boots, slowly, because his back is bad.]**

> **DEACON:** Walk with me to Halfway. I want to see the men. See if the envelopes got there.
> **CASH:** You could ride.
> **DEACON:** I laid every foot of that line from here to the tank. I'll walk it while I can. *(beat)* That reminds me of a man I knew. Walked everywhere. Said a horse was just a chair with opinions.
> **CASH:** What happened to him?
> **DEACON:** I'll tell you when we get there.

- A walk along the track (conversation on the move; the player can lead Biscuit). Deacon points
  out sleepers he laid, a culvert he dug, a rail with a dent where "Big Moses Lacey" swung and missed.

### 2. Halfway track camp
- The track gang: a dozen men driving spikes in rhythm, led by the caller, **Jothan Peake**, who
  sings the time. If the wage envelopes were returned in `ch1_wages_of_sin`, the men greet Deacon
  like a saint, and greet Cash with suspicion and then a handshake. If not, the men are short, sore
  and quiet, and one of them, **Orson Brannock**, says so.
  - Returned: **JOTHAN:** "Somebody gave us our money back. Wasn't the company. Company never gave anybody anything back but a cough."
  - Kept: **ORSON:** "Paymaster's coach got robbed. Robbers kept it. We're eating flour and hope."
- **The spike-driving minigame:** a rhythm game to Jothan's call. Each beat: swing (input on the
  beat). Cash is good at rhythm (dancing lessons) and terrible at the grip.
  `[HABIT CHECK: refined (hold the maul like a croquet mallet, one hand low, little finger out) / rough (choke up, two fists) | -2, witness chr_deacon]`
  - Refined: **JOTHAN:** "Son, you hold that like you're about to hit a ball through a little hoop." **CASH:** "...Bocce." **JOTHAN:** "Bless you."

### 3. The story
**[Lunch on the embankment. Coffee from a tin pot. Deacon sits with the men he worked with.]**

> **DEACON:** That man I knew. Walked everywhere. *(He looks at the rails.)* He was on a crew like this. Twenty years. Then a rail came off a flatcar and landed on his back, and the company gave him a dollar and a letter saying they were sorry for his inconvenience.
> **CASH:** That's you.
> **DEACON:** I told you I'd tell you when we got here. *(beat)* That's not the end of the story.
> **CASH:** What's the end?
> **DEACON:** I'll tell you when we get there.

```choice
id: cq_deacon_1.envelope
prompt: "ORSON: (if the wages were kept) Somebody's got our money. If I knew who, I'd—"
condition: "!flag(wages_returned)"
witnesses: [chr_deacon]
options:
  - key: a
    label: "Give him your share."
    tag: kind
    line: "CASH: (taking his whole purse out and putting it in Orson's hand) Here. Found it on the road."
    reply:
      - "ORSON: (counting) That's eleven dollars."
      - "CASH: Is that a lot?"
      - "ORSON: (staring at him) It's two weeks."
      - "DEACON: (quietly, not looking at Cash) Found it on the road. Hm."
    effects: {honor: 5, money_usd: -11, loyalty: {chr_deacon: 2}}
  - key: b
    label: "Blame the Tallgrass Boys."
    tag: blame
    line: "CASH: Tallgrass Boys. Rustlers. They hit the coach."
    reply:
      - "ORSON: Them kids? (spitting) I'll have words with Orville Puckett."
      - "DEACON: (a long look at Cash) That's a lie, son, and it's a small one, and it'll grow."
    effects: {honor: -3, loyalty: {chr_deacon: -1}}
  - key: c
    label: "Promise to make it right."
    line: "CASH: The money'll come back to you. I give you my word."
    reply:
      - "ORSON: Your word. What's that worth?"
      - "CASH: (meaning it) More than you'd think."
      - "(If Cash returns $20 to the Halfway camp box before the end of Chapter 1, honor +5; if not, honor -2 at the chapter close.)"
    effects: {flags_set: [halfway_promise]}
```

### 4. Walking back
- On the way back Deacon stops at a sleeper and puts his palm flat on it.
  > **DEACON:** A man shook my hand once. At a line-opening. A rich man. Thanked me by name. *(beat)* I'll tell you about him another time.
- If Deacon is **In the Know** (only possible later; this line is for replays and Chapter 3 echoes):
  > **DEACON:** You've got his hands, son. Soft. He had soft hands too. He shook mine like it mattered.

### Fail conditions
- None.

### Optional and ambient lines
- **JOTHAN** *(calling time)*: "Oh the H.T. pays on Friday, boys, (*clang*), but Friday's far away (*clang*)..."
- **ORSON** *(to Cash, watching his swing)*: "You ever work a day in your life?" **CASH:** "Several. Consecutively, once."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Croquet grip | -2 | |
| Give share / blame / promise | | +5 / -3 / 0 (+5 or -2 later) |

### Rewards
- Halfway track camp becomes a friendly location (track workers warn of Ironside patrols in Big
  Lonesome). Flag read by bible 7: Big Lonesome track workers help in Chapter 7 if `wages_returned` or
  if Cash gave his share here (`deacon_share_given`).

### Notes for builders
- Track worker names here can recur in `ch7_through_the_wall` (the Big Lonesome men at the switch).

---

## cq_deacon_2: Bedside Manner

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Deacon (from his sickbed) |
| Start | Sawdust Hollow, Deacon's tent; then the Splinter apothecary |
| Prerequisites | `cq_deacon_1`, `ch3_splinter` |
| Window | Chapter 3 |
| Unlocks | `cq_deacon_3` (Chapter 7) |
| Showcases | errand, robbery (small), Latin Cover hazard, straight scene |
| Length | 20 minutes |
| Reason to exist | Deacon, shot in the orchard, tells Cash about the man who shook his hand. |
| Best laugh | Cash reading the apothecary's Latin labels aloud and fixing his dosage. |

### 1. The errand
**[Deacon's tent. He's propped on flour sacks. The Splinter doctor's prescription is on a crate,
unreadable.]**

> **DEACON:** Doc wrote me a list. I can't read his hand. Nobody can read his hand. I think that's how they charge you.
> **CASH:** *(picking it up; it's in abbreviated Latin)* Tincture of laudanum, five drops, *ter in die*. Willow bark. Something for sleep.
> **DEACON:** You read that like the man who wrote it.
> **CASH:** I read it like a man who wants you to sleep.

`[HABIT CHECK: refined (read the prescription fluently) / rough (hold it upside down and say "drops of something") | -5 if Pratt or Pip is in the tent, else 0]`

### 2. The apothecary
- Splinter's apothecary is owned by the company. Prices in scrip. Cash dollars at triple. The
  apothecary, **Mr. Ignace Crickmore**, a thin man behind a brass counter,
  won't sell laudanum to "a logger's friend" without a company chit.
- Options (open approach): rob it at gunpoint (Splinter wanted +1), sneak into the back room
  through the coal hatch, or talk him round.
  - Talk: Cash corrects Crickmore's own label ("That's not *Salix alba*, that's *Salix nigra*, it's
    half the strength, you're cheating the loggers"). Crickmore, shamed, sells at the honest price.
    Cover 0 (no gang witness), honor +2.
- Bring the medicine back.

### 3. The story (straight scene)
**[Night. The tent. A lamp. Deacon is drowsy from the willow bark. This scene plays straight.]**

> **DEACON:** That man who shook my hand. You want to hear?
> **CASH:** I want to hear.
> **DEACON:** Line opening at Halfway. Eighty-one. Brass band, bunting. Big man in a silk hat walks down the line of us. Stops at me. Reads my name off the foreman's list. "Mr. Moss. Thank you. This is your railroad as much as mine." *(beat)* Harrowgate. The old man's son. The one that just died.
> **CASH:** *(very still)* What did you think of him?
> **DEACON:** I thought he meant it. *(beat)* Seven years later his brother put a rail on my back and his bank took Augusta's farm. And I still think he meant it. That's what I can't forgive him for. It'd be easier if he hadn't.

```choice
id: cq_deacon_2.handshake
prompt: "DEACON: (eyes closing) You ever meet a man you were supposed to hate, and didn't?"
witnesses: [chr_deacon]
options:
  - key: a
    label: "\"My father.\""
    tag: half_truth
    line: "CASH: My father. I was supposed to love him. I didn't know him well enough to do either."
    reply:
      - "DEACON: (opening one eye) What was he?"
      - "CASH: In transport."
      - "DEACON: (closing it again) Hm. That's the third time you've said that. Same words every time. Like a man reading a card."
    effects: {cover: -2, loyalty: {chr_deacon: 1}, flags_set: [deacon_heard_father]}
  - key: b
    label: "\"He meant it. Your man.\""
    tag: kind
    line: "CASH: He meant it. The man with the silk hat. I'd bet my life on it."
    reply:
      - "DEACON: (a long breath) How would you know?"
      - "CASH: Because you remember it. Men don't remember lies twelve years."
      - "DEACON: (asleep, or nearly) ...That's a good answer. That's a better answer than you've got any right to."
    effects: {honor: 2, loyalty: {chr_deacon: 2}}
  - key: c
    label: "Let him sleep."
    line: "(CASH turns the lamp down and doesn't answer.)"
    reply:
      - "DEACON: (from the dark) That reminds me of a man I knew. Never answered a question. (beat) I'll tell you the end another time."
    effects: {}
```

### 4. In the Know variant
If Deacon is In the Know when this part is played, section 3 replaces the first exchange:
> **DEACON:** Your father shook my hand once, son. Did you know that?
> **CASH:** *(quietly)* No.
> **DEACON:** He thanked me by name. You've got his hands. *(beat)* I'm not telling the gang that story. It's ours now.

and the choice adds option d: **"Tell me about him."** (Deacon tells it all, the band, the silk hat,
the name read off the list. Cash listens. Honor +2, loyalty +2. No Cover cost.)

### Fail conditions
- Kill Crickmore: Deacon refuses the medicine ("Not with that on it.") and the part ends, honor -5.

### Optional and ambient lines
- **CRICKMORE** *(on scrip)*: "Scrip's legal tender, sir. At this counter. Between these two pillars."
- **DEACON** *(half asleep, any time this chapter)*: "That reminds me of a man... no. Never mind. It's you. It's always me. Go away."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Read prescription with witnesses | -5 | |
| Crickmore: rob / sneak / talk | | -2 / 0 / +2 |
| "My father" / "He meant it" | -2 / 0 | 0 / +2 |

### Rewards
- Deacon heals faster (he joins Chapter 3 camp activities two days earlier). Deacon's Spike (gift).

### Notes for builders
- `deacon_heard_father` adds a Deacon line to the `ch5_the_long_ride` trial: "He told me his father
  was in transport. Three times. Same words. I should've counted."

---

## cq_deacon_3: The End of the Story

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Deacon |
| Start | Grand Terminus, the H.T. Founders' Hall (the railroad's museum lobby) |
| Prerequisites | `cq_deacon_2`, `ch7_the_big_city` |
| Window | Chapter 7, before `ch7_roll_call` (moves to the epilogue if missed) |
| Unlocks | the end of a story |
| Showcases | social, light stealth, Trust |
| Length | 15 minutes |
| Reason to exist | Deacon finishes a story. His name goes on a wall. |
| Best laugh | The museum guide's speech about "the men who built the line", none of whom are named. |

### 1. The visit
**[The Founders' Hall, a marble lobby in the Harrowgate Building. A brass engine in a glass case.
Portraits of the founder and his son and grandson. A long bronze plaque: THE MEN WHO BUILT THE LINE,
under which there are no names, only a relief of anonymous figures with mauls.]**

> **DEACON:** I wanted to see it. Before you do whatever you're going to do.
> **CASH:** It's just a lobby.
> **DEACON:** It's my lobby. I laid the line it's in.

- The museum guide, **Miss Perdita Haskell**, gives a tour to a school party. Her speech: "The
  Harrowgate Transcontinental was built by the vision of one man, the Old Man of the Rails, and the
  labour of many hands, whose names are lost to history but whose spirit lives on in this bronze."
  Deacon, at the back of the room as always, raises his hand.
  > **DEACON:** They're not lost. I know about four hundred of them.
  > **HASKELL:** *(kindly)* I'm sure you do, sir.

### 2. The plaque
- After closing, Cash and Deacon come back (stealth past one watchman, or Cash just asks the
  watchman, who recognises him and goes for a walk). Cash has a chisel from Goldie's kit.

```choice
id: cq_deacon_3.plaque
prompt: "DEACON: (looking at the blank bronze) What are you doing with that chisel, son?"
witnesses: [chr_deacon]
options:
  - key: a
    label: "Carve his name."
    tag: kind
    line: "CASH: Spell Moss for me."
    reply:
      - "DEACON: (a long pause) M. O. S. S. Ezekiel. With a Z."
      - "(CASH carves it, badly, under the bronze men. EZEKIEL MOSS. 1861 TO 1881. Then he hands Deacon the chisel.)"
      - "CASH: Who else?"
      - "DEACON: (taking it, hands shaking) Moses Lacey. Moses had a terrible swing. (He starts to carve.)"
    effects: {trust: 8, honor: 3, flags_set: [deacon_names_carved]}
  - key: b
    label: "\"I'll have it cast properly.\""
    line: "CASH: Not with a chisel. I'll have it cast. Every name you remember. In bronze, properly, with a ceremony."
    reply:
      - "DEACON: (shaking his head slowly) That's a Harrowgate answer, son."
      - "CASH: I am a Harrowgate."
      - "DEACON: (beat) I know. That's why I'm going to let you. (He takes out a notebook. It has four hundred names in it. He's had it for twelve years.)"
    effects: {trust: 5, flags_set: [deacon_names_cast]}
  - key: c
    label: "Give him the chisel."
    line: "CASH: (holding out the chisel) It's your wall."
    reply:
      - "DEACON: (taking it; turning it over) My wall. (He carves one word, not a name: THANKS. Then, under it, smaller: YOU MEANT IT.)"
      - "CASH: (reading it) Who's that for?"
      - "DEACON: Your father. (beat) And the men. Both. It's a big word, thanks. Holds a lot."
    effects: {trust: 5, honor: 2, flags_set: [deacon_carved_thanks]}
```

### 3. The end of the story (straight scene)
**[On the steps outside, under the gaslamps. Deacon sits on the bottom step. This plays straight,
then lets one line undercut it gently.]**

> **DEACON:** You asked me how the story ends. The man who walked everywhere.
> **CASH:** He got a rail on his back and a dollar.
> **DEACON:** That's the middle. *(beat)* The end is, he met a boy who couldn't count coins, and the boy was the son of the man who shook his hand, and the boy carved his name on a wall. *(beat)* That's how it ends. I didn't know till tonight.
> **CASH:** That's a good ending.
> **DEACON:** It's all right. *(standing, stiffly)* That reminds me of a man I knew. Ended every story too early.

### Fail conditions
- Alert the watchman with a fight: Ironside arrive; the carving is interrupted (Trust +2 only).

### Optional and ambient lines
- **HASKELL** *(to the school party)*: "And here is the Old Man of the Rails's own pocket watch, which he set seven minutes fast, so that the railroad would always be early." **CASH** *(under his breath)*: "Nine minutes." (Deacon hears. Deacon smiles.)
- Epilogue variant, any ending: the plaque has names on it now. People's Line: Deacon unveils it.
  Chairman: a bronze plate is installed by order of the Chair. Walk-Out: the chisel marks are still
  there; someone has added more names.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Carve / cast / thanks | +8 / +5 / +5 | +3 / 0 / +2 |

### Rewards
- Deacon's notebook of 400 names (readable; a few named entries reward players who remember Ch1:
  Jothan Peake, Orson Brannock, Moses Lacey).

### Notes for builders
- The plaque is a persistent world object; the names added are visible in the epilogue.

---

# 4. Scholar Pratt: "Volumes N to Z"

**Theme:** Pratt has read the encyclopaedia, A to M. He wants the rest. Cash, who had a tutor for every
letter, is the obstacle and the answer. Pratt suspects him early and misreads it: until Chapter 4 he
believes Cash is a defrocked professor.
**Questline reward:** the **Complete Encyclopaedia** (camp library item; unlocks Pratt's late-game
barks that are *correct*, which the gang finds unsettling) and **Pratt's Forged Credentials** (a
disguise layer for town social scenes).
**In the Know variant (Hard Questions):** Pratt asks for lessons. Cash tutors him at night. In any
Pratt part after that, Pratt's Latin in public gets *worse* on purpose ("Et tu, brucellosis") and his
Latin in private is correct; a one-line private exchange is added to each part.

## cq_pratt_1: Carpe Per Diem

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Pratt |
| Start | the Reasonable Saloon, Adequate |
| Prerequisites | `ch1_penny_ante` |
| Window | Chapter 1 |
| Unlocks | `cq_pratt_2` (Chapter 2) |
| Showcases | con minigame (social), Habit Checks, honor choice |
| Length | 15 minutes |
| Reason to exist | Pratt's dream (volume N), Pratt's con style, and the Latin Habit Check as a mechanic. |
| Best laugh | The bookseller selling Pratt "Volume N" which is a hymnal with a new cover. |

### 1. The pitch
**[The Reasonable Saloon. PRATT has a corner table and a travelling bookseller pinned to it with
charm.]**

> **PRATT:** Cash! Sit. This gentleman sells the *Universal Compendium of Knowledge*, fourteen volumes, A through Z. And I have A through M. You understand what this means?
> **CASH:** You want N.
> **PRATT:** I want N. I want O. I want the whole back half of human understanding, Cash, and he wants twenty-six dollars per volume, which is robbery, so naturally I intend to rob him.

- The bookseller, **Mr. Bertrand Crabtree**, a cheerful drummer with a sample case. Pratt's con: pose
  as the Adequate school board and "order a set for the schoolhouse" on credit.

### 2. The con (social minigame)
- Pratt talks. Cash plays the silent second, the "board treasurer". The minigame is Pratt's Latin:
  every time Pratt misuses a phrase, a Habit Check fires. Cash must keep his mouth shut.
  1. **PRATT:** "Knowledge, sir, is *quid pro quo*: the more you know, the more you... quo."
     `[HABIT CHECK: refined ("That's not what quid pro quo means.") / rough (nod gravely) | -5, witness chr_pratt]`
  2. **PRATT:** "Our motto at the schoolhouse: *in vino veritas*. In the children, truth."
     `[HABIT CHECK: refined ("In wine, truth. Vino is wine.") / rough (cough) | -5, witness chr_pratt]`
  3. **PRATT:** "*Caveat emptor*, as we say to the children. Beware of the empty."
     `[HABIT CHECK: refined (correct him) / rough (say "Amen") | -5, witness chr_pratt]`
- Crabtree is delighted with the school board. He'll ship fourteen volumes. Then he notices Cash.
  > **CRABTREE:** And you, sir, the treasurer. You're very quiet.
  > **PRATT:** He's in mourning.
  > **CRABTREE:** For whom?
  > **PRATT:** *(grave)* For Latin.

### 3. Volume N
- Crabtree only has samples: Volume A and Volume N in his case. Pratt can have N tonight "as a token
  of good faith". Cash, picking it up, recognises the binding: it's a hymnal with a new
  spine. The real N doesn't exist; Crabtree's set is a fraud too.

```choice
id: cq_pratt_1.volume_n
prompt: "PRATT: (holding 'Volume N' like a newborn) Cash. Cash. Look at it."
witnesses: [chr_pratt]
options:
  - key: a
    label: "Tell him it's a hymnal."
    line: "CASH: Pratt. Open it."
    reply:
      - "PRATT: (opening it; reading) 'Nearer, my God, to thee.' (beat) ...N."
      - "CRABTREE: (already running)"
      - "PRATT: (drawing) CRABTREE."
    effects: {cover: -2, loyalty: {chr_pratt: 1}}
    goto: chase
  - key: b
    label: "Let him have his N."
    tag: kind
    line: "(CASH says nothing. Pratt puts the book in his coat and pats it.)"
    reply:
      - "PRATT: (later, at camp, reading it by the fire, slowly, frowning) The N section is very... spiritual."
      - "DEE: That's a hymnal, Ignatius."
      - "PRATT: It's an ENCYCLOPAEDIA of HYMNS, Dolores."
    effects: {honor: -1, flags_set: [pratt_has_hymnal]}
  - key: c
    label: "Con the conman."
    tag: refined
    line: "CASH: (to Crabtree, mildly) The school board will want to see your bona fides. Your printer's licence. Your bond. In Latin, if you have it."
    reply:
      - "CRABTREE: (sweating) My... bona... fides..."
      - "CASH: Fides. Faith. Good faith. You've got the hymnal for it."
      - "PRATT: (staring at Cash, then at Crabtree, then at Cash) Who taught you 'bona fides'?"
      - "CASH: You did. Just now. You said it in your sleep."
    effects: {cover: -5, money_usd: 30}
    goto: chase
```

### 4. Label `chase`
- Crabtree bolts on a buggy with his sample case; a short street chase through Adequate. Stop him
  (shoot a wheel, lasso). In his case: $30 of other people's deposits and a list of eleven towns he's
  sold "school sets" to. Return the deposits to the towns (a map pin each, chapter-long errand: honor
  +1 per town up to +5) or keep them.
- Pratt, holding the hymnal: "You know what, I'm keeping it. It's still a book."

### In the Know variant (private line, added at the end)
> **PRATT:** *(low)* "Quid pro quo." Something for something. I knew that. I've always known that.
> **CASH:** I know you did.
> **PRATT:** It gets a laugh, Cash. A man with half an encyclopaedia needs a laugh.

### Fail conditions
- Kill Crabtree: Pratt is appalled ("Over a HYMNAL?"), honor -5, part ends.

### Optional and ambient lines
- **ELIAS TUBB** *(the barman, slowly)*: "You boys want another round, or are you still being a school board."
- **PRATT** *(at camp)*: "As the Romans said, *veni, vidi, vamoose*. Which I did."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Each Latin Habit Check failed (3) | -5 each | |
| Hymnal: tell / let him keep / bona fides | -2 / 0 / -5 | 0 / -1 / 0 |
| Return deposits | | +1 per town (max +5) |

### Rewards
- Volume "N" (hymnal) at camp; Crabtree's town list (map pins).

### Notes for builders
- The three Latin Habit Checks reuse one UI and three timers (2.5 s each; the refined line auto-fires).

---

## cq_pratt_2: Ex Libris

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | Pratt |
| Start | Applejack Orchard camp; then Pennywhistle Grange library, Buttermilk Valley |
| Prerequisites | `cq_pratt_1`, `ch2_humble_pie` |
| Window | Chapter 2, before `ch2_orchard_fire` |
| Unlocks | `cq_pratt_3` (Chapter 4) |
| Showcases | night burglary of a country house, Cover, pugs |
| Length | 20 minutes |
| Reason to exist | The real Volumes N to Z are in a dowager's library. Cash knows the house. |
| Best laugh | Cash shelving the books back in the right order while robbing them. |

### 1. The target
**[Applejack Orchard. PRATT spreads out a stolen society page: LADY PENNYWHISTLE'S LIBRARY, "THE
FINEST IN BUTTERMILK VALLEY, UNREAD."]**

> **PRATT:** Unread, Cash. Fourteen volumes of the *Compendium*, gilt-edged, and nobody has opened them. They are *suffering*.
> **CASH:** Lady Pennywhistle has eleven pugs.
> **PRATT:** How do you know that?
> **CASH:** *(beat)* It's in the article.
> **PRATT:** *(checking)* ...It is in the article. Good. Good reading, Cash.

### 2. Pennywhistle Grange
- Lady Euphemia Pennywhistle (Board, canon) is in Grand Terminus. The Grange is minded by her
  housekeeper, **Mrs. Hesper Drane**, and eleven pugs on patrol. Pugs bark at movement and are
  attracted to Pratt specifically ("They can smell an encyclopaedia salesman").
- Stealth through the ground floor. Cash knows the house (he went to a children's party here at
  eight and bit the Colonel's nephew). Optional Habit Check at the drawing room door:
  `[HABIT CHECK: refined (wipe boots on the mat) / rough (don't) | -2, witness chr_pratt]`
- **The library.** Volumes A to Z, gilt. Pratt takes N to Z, seven volumes. They're heavy. The gap
  on the shelf is obvious.

```choice
id: cq_pratt_2.shelf
prompt: "(There's a seven-volume gap on the shelf. Pratt is already at the window with the books.)"
witnesses: [chr_pratt]
options:
  - key: a
    label: "Fill the gap."
    tag: refined
    line: "(CASH takes seven matching volumes of sermons from another shelf and fills the gap so neatly no one will ever notice, spines aligned, a quarter-inch from the shelf edge, as a footman would.)"
    reply:
      - "PRATT: (watching from the window) Why are you tidying?"
      - "CASH: So they don't notice for a year."
      - "PRATT: Cash. How do you know they'll leave it a year?"
      - "CASH: Nobody reads in these houses. It's the first rule."
    effects: {cover: -5, flags_set: [grange_theft_unnoticed]}
  - key: b
    label: "Leave a receipt."
    line: "(CASH writes on a library card: RECEIVED, VOLUMES N TO Z, FOR THE USE OF A SCHOLAR. STEP FOUR.)"
    reply:
      - "PRATT: (reading it over his shoulder) 'For the use of a scholar.' (He has to look away for a second.) ...Spelt right and everything."
    effects: {honor: 2, loyalty: {chr_pratt: 1}}
  - key: c
    label: "Take the pugs' attention."
    tag: rough
    line: "(CASH opens the larder and throws a ham into the hall.)"
    reply:
      - "(Eleven pugs. One ham. A noise like a small war.)"
      - "MRS. DRANE: (from upstairs) GAWAIN! Is that the ham?"
      - "PRATT: (out the window, books clutched) As the Romans said: run."
    effects: {cover: 2}
```

### 3. The escape
- If Mrs. Drane sees Cash in the hall, she freezes. She knows him (she was a maid at the children's
  party). **MRS. DRANE:** "...Master Cornelius? You bit the Colonel's nephew." **CASH:** "He started
  it." She lets him go, and Pratt, from the window, hears only "Cornelius". Pratt: "She called you
  Cornelius." **CASH:** "She was calling the dog." **PRATT:** "Which dog?" **CASH:** "There are
  eleven, Pratt, one of them's bound to be Cornelius." (Cover -2.)
- Ride back with seven heavy books on two horses.

### 4. By the fire
- Pratt opens Volume N by firelight. He reads the first entry aloud: "Nabob." He is so happy.
- **In the Know variant:** Pratt, privately: "Read me the pronunciation guide, Cash. Just this
  once. I want to say 'Nebuchadnezzar' right one time before I say it wrong forever."

### Fail conditions
- Harm a pug: the part fails instantly. ("No. Absolutely not.")

### Optional and ambient lines
- **MRS. DRANE** *(to the pugs)*: "Lancelot. Galahad. Bedivere. Bed. All of you. Bed."
- **PRATT** *(reading)*: "'Nadir. The lowest point.' Cash, that's where we live."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Boot-wiping | -2 | |
| Fill gap / receipt / ham | -5 / 0 / +2 | 0 / +2 / 0 |
| "Cornelius" overheard | -2 | |

### Rewards
- Volumes N to Z in the camp library. Pratt's barks from now include entries N to Z (wrong).

### Notes for builders
- Pratt's late-letter barks: "Ostrich: a bird that hides its head. Like Virgil." / "Zebra: a horse in
  prison." He has the books; he still misreads them.

---

## cq_pratt_3: The Defrocked Professor

| Field | Value |
|---|---|
| Chapter | 4 |
| Giver | Pratt |
| Start | Pickaxe, the Miners' Lyceum (a lecture hall in a tin shed) |
| Prerequisites | `cq_pratt_2`, `ch4_pickaxe` |
| Window | Chapter 4, before `ch4_glory_hole` |
| Unlocks | `cq_pratt_4` (Chapter 7) |
| Showcases | social (public lecture minigame), Cover decoy |
| Length | 20 minutes |
| Reason to exist | Pratt's theory gets a test: he tricks Cash into giving a lecture. It's the decoy that saves Cover. |
| Best laugh | Cash's lecture is too good, and Pratt is thrilled because it proves the professor theory. |

### 1. The trap
**[Pickaxe. A painted board outside a tin shed: TONIGHT AT THE LYCEUM. "THE CLASSICAL WORLD AND THE
MINER." A LECTURE BY PROF. C. CALLOWAY, LATE OF A UNIVERSITY.]**

> **CASH:** Pratt.
> **PRATT:** I put your name down. You can't back out, the miners paid a nickel each.
> **CASH:** I'm not a professor.
> **PRATT:** *(gently, a hand on his arm)* Cash. I know. It's all right. A man can be defrocked. It happens in the best universities. Did you drink? Was it a woman? Was it Greek?

### 2. The lecture (social minigame)
- Fifty miners, a lantern, a blackboard. The Lyceum's secretary, **Mr. Bram Udall**, introduces him.
  The lecture is three "topics" with a choice each of how to deliver it: **properly** (Cover -2
  each, audience delight), **badly on purpose** (Cover +1 each, audience restless), or **Pratt-style**
  (wrong but confident; audience delighted *and* Cover +1, but needs a successful timing input).
  1. Romans: why they built roads. 2. Latin: three useful phrases for a miner. 3. Q&A.
- **Q&A:** a miner, **Hosmer Banning**, asks: "Professor, what's the Latin for 'the company owes me
  three weeks'?" Cash answers in perfect Latin before he can stop himself (Habit Check, -5, witness
  chr_pratt). The miners cheer and write it on the blackboard.

### 3. The verdict

```choice
id: cq_pratt_3.verdict
prompt: "PRATT: (after, outside, glowing) Admit it. Admit it, Cash. A university. Which one?"
witnesses: [chr_pratt]
options:
  - key: a
    label: "\"Yes. Defrocked.\""
    tag: blame
    line: "CASH: (grave, staring into the snow) Yes. Defrocked. I don't talk about it."
    reply:
      - "PRATT: (overjoyed, then instantly solemn) Of course not. Of course you don't. Was it Greek?"
      - "CASH: It was Greek."
      - "PRATT: I KNEW it was Greek. (He tells the whole gang by morning. Every one of them now believes Cash was a professor who did something unspeakable with Greek.)"
    effects: {cover: 10, honor: -1, flags_set: [professor_theory_confirmed]}
  - key: b
    label: "\"No. I just read a lot.\""
    tag: half_truth
    line: "CASH: No. I just read a lot. When I was young. There wasn't much else to do."
    reply:
      - "PRATT: (thinking about it) A lot. How much is a lot?"
      - "CASH: (beat) A library."
      - "PRATT: Whose library has that much?"
      - "CASH: A strict uncle's."
    effects: {cover: -5}
  - key: c
    label: "\"You should give the next one.\""
    tag: kind
    line: "CASH: Doesn't matter where I learned it. They paid a nickel to hear somebody who's read things. You've read A through Z now. Give the next one."
    reply:
      - "PRATT: (very quietly) I've never been to a school."
      - "CASH: Neither have half of them. They want somebody who loves it. You love it."
      - "PRATT: (after a long moment) 'Professor Pratt.' (beat) It's got a ring."
    effects: {cover: 0, honor: 2, loyalty: {chr_pratt: 2}, flags_set: [pratt_lectures]}
```

### 4. Aftermath
- `pratt_lectures`: Pratt gives a lecture the following night ("The Encyclopaedia from A to Z, with
  Omissions"). Fifty miners attend. It's wrong. They love it. He is never happier in the game.
- `professor_theory_confirmed`: decoy. For the rest of Chapter 4, gang barks reference it ("Ask the
  professor, he'll know." / Hen: "He's not a professor." / Pratt: "Hen, a man's past is his own.").

### In the Know variant
If Pratt is In the Know, he has set the lecture up not as a trap but as a cover: "If they think
you're a professor, they'll stop thinking you're anything worse." Option a costs no honor and gives
+10 anyway; Pratt winks. Private line: "*Ad astra per aspera*, Cash. I looked it up. Correctly."

### Fail conditions
- Walk out of the lecture: the miners demand their nickels back (pay $2.50 or brawl).

### Optional and ambient lines
- **UDALL** *(introducing)*: "Prof. Calloway comes to us from... Pratt, where does he come to us from?" **PRATT:** "Disgrace."
- **HOSMER** *(after)*: "Best nickel I ever spent. Second best. First was on a mule."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Lecture properly / badly / Pratt-style (x3) | -2 / +1 / +1 each | |
| Q&A Latin | -5 | |
| Defrocked / read a lot / Pratt lectures | +10 (decoy) / -5 / 0 | -1 / 0 / +2 |

### Rewards
- Pratt's Forged Credentials (disguise layer: "Professor"). $2.50 share of the door.

### Notes for builders
- Plot.md: Pratt's professor theory is canon until Chapter 4; this part is where it peaks. At the
  reveal (`ch5_the_long_ride`) his line remains "A professor I could not have forgiven."

---

## cq_pratt_4: A Reader's Ticket

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Pratt |
| Start | Grand Terminus, the Athenaeum (the city's great subscription library) |
| Prerequisites | `cq_pratt_3`, `ch7_the_velvet_hand` |
| Window | Chapter 7, before `ch7_roll_call` (moves to the epilogue if missed) |
| Unlocks | the Complete Encyclopaedia |
| Showcases | social, Trust, a little heist |
| Length | 15 minutes |
| Reason to exist | After the reveal, Pratt wants one thing from the rich boy: to walk into a library through the front door. |
| Best laugh | The Athenaeum's membership form asks for "Father's College". |

### 1. The steps
**[The Athenaeum: columns, a dome, a porter in a gold-buttoned coat. PRATT stands at the bottom of
the steps and does not go up.]**

> **PRATT:** I've robbed eleven libraries. I've never been inside one in daylight.
> **CASH:** Come in, then.
> **PRATT:** They'll know.
> **CASH:** Know what?
> **PRATT:** That I learned it all out of order.

### 2. The form
- The porter, **Mr. Garrard Pyle**, presents the membership form: Name, Address, Father's College,
  Two Sponsors (Members in Good Standing). Cash is a life member (his grandfather endowed the
  reading room). The player chooses how to get Pratt a ticket.

```choice
id: cq_pratt_4.ticket
prompt: "PYLE: And the gentleman's sponsors, sir?"
witnesses: [chr_pratt]
options:
  - key: a
    label: "Sponsor him yourself."
    tag: kind
    line: "CASH: Me. Cornelius Harrowgate. And my mother, Honoria Harrowgate, who will be delighted. Put him down as 'Scholar'."
    reply:
      - "PYLE: (writing, impressed) 'Mr. Ignatius Pratt. Scholar.' Father's college?"
      - "PRATT: (before Cash can answer) The encyclopaedia. Volumes A to Z. Self-administered."
      - "PYLE: (a pause; then, to his own surprise) ...That will do, sir."
    effects: {trust: 8, flags_set: [pratt_athenaeum_member]}
  - key: b
    label: "Forge it together."
    line: "CASH: (taking Pratt's forger's pen from his coat and handing it to him) You do the signatures. I'll do the Latin."
    reply:
      - "(They forge the form together, at the porter's own desk, while Cash distracts Pyle with a question about the dome. Pratt's forgery is excellent. Cash's Latin motto at the bottom is perfect.)"
      - "PRATT: (looking at the finished card) It's a fake."
      - "CASH: It's a fake that works. That's most of my life."
    effects: {trust: 5, honor: -1, flags_set: [pratt_athenaeum_member]}
  - key: c
    label: "Ask Pratt what he wants."
    line: "CASH: What do you actually want, Pratt? A ticket, or a reason?"
    reply:
      - "PRATT: (a long time) I want somebody to ask me a question I know the answer to. In there. Where it counts."
      - "CASH: (to Pyle) Mr. Pyle. Who built the first Roman road?"
      - "PYLE: (baffled) I couldn't say, sir."
      - "PRATT: Appius Claudius. Via Appia. Three hundred and twelve before Christ. Volume A, page forty. (beat) I'd like a ticket, please."
    effects: {trust: 8, loyalty: {chr_pratt: 2}, flags_set: [pratt_athenaeum_member]}
```

### 3. The reading room
- Inside, Pratt walks the length of the reading room without touching anything. At the end he picks
  up one book, sits down, and reads the first line out loud, correctly, in the quiet room. A
  librarian shushes him. It's the best thing that's ever happened to him.
  > **PRATT:** *(whispering)* She shushed me. Cash. I've been shushed in a library.
  > **CASH:** Congratulations.
  > **PRATT:** *Gaudeamus igitur.* *(beat)* That's right, isn't it?
  > **CASH:** That's exactly right.

### Fail conditions
- None.

### Optional and ambient lines
- **PYLE** *(as they leave)*: "Mr. Pratt. Your ticket admits one and a guest." **PRATT:** "Then I'll bring the dog."
- Post-reveal Pratt bark: "A professor I could not have forgiven. A duke I can work with."

### Camp echoes (after completion)
- **PRATT** *(on the Athenaeum steps, coming out, blinking in the daylight)*: "I asked for Volume N, Cash. The real one. The librarian brought it on a little cart. A CART. For one book."
- **PYLE** *(to Cash, privately, as Pratt reads)*: "Your friend, sir. He's been at the same page for an hour." **CASH:** "Which page?" **PYLE:** "'Nadir'. He keeps laughing."
- **PRATT** *(at camp, that night, to the gang)*: "As the Romans said: *labor omnia vincit*. Work conquers all." *(Silence.)* **HEN:** "...That was right." **PRATT:** *(terrified)* "Was it?" **CASH:** "It was right." **PRATT:** "Don't tell anyone. I've a reputation."
- **DEE:** "What's in your hat band, Ignatius?" **PRATT:** "A ticket, Dolores. To everything.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Sponsor / forge / question | +8 / +5 / +8 | 0 / -1 / 0 |

### Rewards
- The Complete Encyclopaedia (camp item). Pratt's barks after this are occasionally correct; the
  gang reacts ("Pratt's right." "...Don't tell him.").

### Notes for builders
- Epilogue, every ending: Pratt has a reader's ticket in his hatband and lectures at the Second
  Thoughts schoolhouse on Saturdays.

---

# 5. Hob Gallagher: "The Book of Imaginary Horses"

**Theme:** Hob has kept a notebook of imaginary breeding pairs for twenty years. This questline makes
some of them real, and ends at the stables Cash grew up in.
**Questline reward:** **Hob's Notebook** (horse-breeding UI shows Hob's forecasts for any pair, with
his naming suggestions) and a foal named by Hob, with a middle name.
**In the Know variant (Hard Questions):** Hob asks, only, if he could visit the Harrowgate stables one
day. Then he keeps the secret better than anyone, because he has no interest in it. In any Hob part
after that, Hob's only reference to it is "When we go to the stables" and nothing else.

## cq_hob_1: Turnip Augustine's Cousin

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Hob |
| Start | the Adequate stockyards, horse auction day |
| Prerequisites | `ch1_horse_sense` |
| Window | Chapter 1 |
| Unlocks | `cq_hob_2` (Chapter 3); a broodmare at camp |
| Showcases | horse inspection, auction, rescue, horse care |
| Length | 15 minutes |
| Reason to exist | Introduces the notebook and gets the gang its first broodmare. |
| Best laugh | Cash reading a horse's teeth and announcing her age, her breeder, and her grandmother's name. |

### 1. The notebook
**[The horse line. HOB, sitting on an upturned bucket, writing in a cracked leather notebook with a
pencil stub. Turnip watches.]**

> **HOB:** Twenty years I been writing pairs, friend. *(He shows Cash a page: two horses' names, a line between them, a third name underneath with a middle name.)* "Mrs. Doyle Catherine and a good Morgan. Foal: Thunder Elsbeth." Never happened. They're all like that.
> **CASH:** Why not make one happen?
> **HOB:** Need a mare. Need money. *(He looks at Biscuit.)* Need that one, but she's yours, and she looks at me like I'm staff.

### 2. Auction day
- The Adequate auction pen, run by **Mr. Delbert Barrowman**, auctioneer and horse-coper. Hob wants a
  sound mare with good bone. There are six lots; the player inspects each (horse inspection UI:
  teeth, hooves, legs, eye, temperament). Cash reads them perfectly.
  `[HABIT CHECK: refined (check the teeth properly and announce her age to the month) / rough (pat her nose and say "nice horse") | -2, witness chr_hob]`
  - Refined: **CASH:** "Seven, rising eight. Eastern-bred, then sold west. Her dam was a trotter."
    **HOB:** *(slowly)* "How'd you get the dam?" **CASH:** "The way she stands." **HOB:** "...She
    does stand like a trotter's girl." *(Hob is not suspicious. Hob is impressed.)*
- Lot four is a lame-looking bay that Barrowman is selling to the knacker. Cash (or Hob) sees she
  isn't lame: a stone bruise and a bad shoe.

```choice
id: cq_hob_1.lot_four
prompt: "HOB: (low) That bay's not lame, friend. Barrowman's selling her for dog meat. Twelve dollars."
witnesses: [chr_hob]
options:
  - key: a
    label: "Buy her."
    tag: kind
    line: "CASH: (to Barrowman) Twelve dollars. (He doesn't have twelve dollars.) ...Hob. Have you got twelve dollars?"
    reply:
      - "HOB: (counting out coins from a sock) Nine. And a half."
      - "BARROWMAN: Sold for nine and a half, she's dog meat either way."
      - "HOB: (taking the halter, to the mare) Hello, friend. You're not dog meat. You're Penny Marguerite."
    effects: {honor: 2, money_usd: 0, loyalty: {chr_hob: 2}, flags_set: [has_penny_marguerite]}
  - key: b
    label: "Expose Barrowman."
    line: "CASH: (loudly, to the crowd) That mare's got a stone bruise and a bad shoe. Barrowman shod her badly to sell her cheap to his cousin the knacker."
    reply:
      - "BARROWMAN: (purple) That's slander!"
      - "CROWD: (murmuring; a farmer lifts the hoof; finds the bruise)"
      - "BARROWMAN: (defeated) ...Free to a good home."
    effects: {honor: 3, loyalty: {chr_hob: 1}, flags_set: [has_penny_marguerite, barrowman_exposed]}
  - key: c
    label: "Steal her tonight."
    tag: rough
    line: "CASH: We'll come back tonight."
    reply:
      - "HOB: (uneasy) I don't steal horses, friend. I steal FROM horses' owners. It's different."
      - "CASH: How?"
      - "HOB: (thinking hard) ...The horse agrees."
    effects: {cover: 2, honor: -2, flags_set: [has_penny_marguerite]}
    goto: night
```

### 3. Label `night` (only for option c)
- Night stealth in the stockyard pens. Hob talks to the mare to keep her quiet; Cash opens the gate.
  A night guard, **Elmo Spurgeon**, wakes. Talk him down or knock him out. Ride out.

### 4. Shoeing
- At camp, Hob pulls the bad shoe and Cash holds the hoof. A short horse-care tutorial (cleaning the
  hoof, poultice). Penny Marguerite is the gang's first broodmare.
  > **HOB:** *(writing in the notebook, then showing Cash)* "Penny Marguerite and Sir Somebody. Foal: Hope Something." I'll do the middle names when I meet the father.

### Fail conditions
- None.

### Optional and ambient lines
- **BARROWMAN** *(chanting)*: "Sound in wind and limb, sound in wind and limb, sound in wind... mostly in wind."
- **HOB** *(to Biscuit, after)*: "Don't look at me like that. She's not staff either."

### Camp echoes (after completion)
- **HOB** *(at the horse line, that night, writing)*: "Penny Marguerite. Seven, rising eight. Stands like a trotter's girl. Kind eye. Bad shoe, fixed." *(beat)* "First page I ever wrote about a horse I own, friend."
- **RUFUS** *(trying to pat Penny Marguerite)*: "Hello, Penny!" *(She steps on his foot, gently, and leaves it there.)* **RUFUS:** "She likes me!"
- **TURNIP** *(non-speaking)*: bites Rufus, out of jealousy.
- **BARROWMAN** *(next time Cash passes the stockyards, if exposed)*: "You cost me a mare, mister." **CASH:** "I saved you from your cousin." **BARROWMAN:** "...My cousin is a terrible man. Fair.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Teeth reading | -2 | |
| Buy / expose / steal | 0 / 0 / +2 | +2 / +3 / -2 |

### Rewards
- Broodmare Penny Marguerite (horse agent: a sound bay mare with good bone; eastern trotter line).

### Notes for builders
- Penny Marguerite is eligible for the breeding system from `ch2_the_stud_book` on.

---

## cq_hob_2: The Wild Meadow

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Hob |
| Start | Sawdust Hollow, then the high meadow at Elk Stair |
| Prerequisites | `cq_hob_1`, `ch2_the_stud_book` |
| Window | Chapter 3 |
| Unlocks | `cq_hob_3` (Epilogue) |
| Showcases | wild horse roundup, lasso, horse calming, rival wranglers |
| Length | 20 minutes |
| Reason to exist | A wild stallion from Hob's dreams is real. So are the men who want him for the company mills. |
| Best laugh | Cash calming the wild stallion by doing dressage at him. |

### 1. The rumour
> **HOB:** There's a grey running wild in the Elk Stair meadow. Mustang and something. Loggers say he's three hands taller than he ought to be and twice as mad. *(He opens the notebook to a page from 1879. It says, in a younger hand: "A grey stallion, wild, sixteen hands, grey as rain. Never seen one. Someday.")*
> **CASH:** You wrote him before he was born.
> **HOB:** I wrote him before he was born.

### 2. The roundup
- Ride to Elk Stair, a high meadow above the Whisperpines. A herd of wild horses and the grey
  stallion. Company wranglers from the Splinter lumber mill, led by **Roscoe Thane**, are there to
  catch the grey for a skidding team (hauling logs till he dies).
- Gameplay: a roundup (lasso, herd driving) racing Thane's men. Then the grey breaks away and Cash
  must ride him down and **calm** him (horse-calming input, held).
  `[HABIT CHECK: refined (collected trot, perfect seat, talk to him in French) / rough (hang on and yell) | -2, witness chr_hob]`
  - Refined: the grey, astonished by a man riding a perfect half-pass at him, stops. **HOB:**
    *(awed)* "Friend. What did you just do?" **CASH:** "Asked him nicely." **HOB:** "In what?"
    **CASH:** "...Horse."

### 3. Thane

```choice
id: cq_hob_2.thane
prompt: "THANE: That grey's company property. Everything up here is. Hand him over."
witnesses: [chr_hob]
options:
  - key: a
    label: "\"He's nobody's.\""
    tag: kind
    line: "CASH: He's nobody's. That's the point of him."
    reply:
      - "THANE: (hand on his gun) Then he's mine."
      - "(Gunfight: 5 wranglers. Non-lethal option: shoot their lassos and saddle girths.)"
      - "HOB: (after, holding the grey's head) Nobody's. I'll write that. Middle name: Nobody's."
    effects: {honor: 2, loyalty: {chr_hob: 2}, flags_set: [grey_free]}
  - key: b
    label: "Buy him from the company."
    tag: refined
    line: "CASH: I'll purchase him. Name your price and I'll have the company paid by draft."
    reply:
      - "THANE: (staring) By draft."
      - "CASH: (beat) By... draught horse. I'll trade you a draught horse."
      - "HOB: We haven't got a draught horse."
      - "CASH: We've got Mrs. Doyle."
      - "HOB: (horrified) We are NOT trading Mrs. Doyle."
    effects: {cover: -5}
  - key: c
    label: "Let him go wild again."
    line: "(CASH slips the rope off the grey's neck.)"
    reply:
      - "(The grey stands for a moment, looks at Hob, and goes. The company wranglers shout and ride after him, and lose him in the trees.)"
      - "HOB: (watching him go; long silence) That's the right ending, friend. That's the one I'd write."
    effects: {honor: 3, loyalty: {chr_hob: 1}, flags_set: [grey_released]}
```

### 4. The name
- `grey_free`: the grey follows the gang (not rideable by anyone but Hob). Hob names him: **Rain
  Nobody's**. He sires one foal with Penny Marguerite in Chapter 4 (horse system).
- `grey_released`: the grey appears in the epilogue's wild herd in Hickory Hollows, with a foal.
- Hob writes in the notebook. For the first time, under a pair, he writes: "HAPPENED."

### Fail conditions
- The grey is shot (by the player): part fails, honor -10, Hob does not speak to Cash for a day.

### Optional and ambient lines
- **THANE** *(as he flees)*: "You'll answer to the mill!" **HOB:** "The mill can't talk, friend. I've tried."
- **HOB** *(at camp)*: "Rain Nobody's. It's got a ring."

### Camp echoes (after completion)
- **HOB** *(that night, not writing, just looking at the notebook page from 1879)*: "Grey as rain. I got the colour right, friend. Twenty years ago. Before he was born." *(beat)* "Maybe the book's not imaginary. Maybe it's just early."
- **NELL** *(timing the grey across the meadow)*: "Forty seconds a furlong. Uphill. Hob. HOB. Can I drive him?" **HOB:** "Nobody drives him, friend. He's not a wagon." **NELL:** "Everything's a wagon if you believe."
- **PRATT** *(on the name)*: "'Rain Nobody's.' It's very poetic. It's in the ablative, I think." **CASH:** *(Habit Check fires: refined "It isn't" / rough say nothing | -2)*
- **THANE** *(on a Splinter wanted poster the next day)*: "WANTED for interference with Company horses: a tall man who rides like a dancing master. Reward: $5.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Dressage calming | -2 | |
| Fight / "draft" / release | 0 / -5 / 0 | +2 / 0 / +3 |

### Rewards
- The grey stallion (Hob's horse) or the released herd; first "HAPPENED" page in the notebook.

### Notes for builders
- If the player chose option b and does trade a horse, it can't be Mrs. Doyle; the game refuses.

---

## cq_hob_3: The Stables

| Field | Value |
|---|---|
| Chapter | Epilogue |
| Giver | Hob |
| Start | Harrowgate Hall stables, Buttermilk Valley |
| Prerequisites | `cq_hob_2`, `ep_second_thoughts` |
| Window | Epilogue free-roam |
| Unlocks | Hob's foal; the end of the notebook |
| Showcases | horse breeding showcase, a quiet scene, Trust |
| Length | 15 minutes |
| Reason to exist | Hob's only wish, paid off. One hundred and forty horses. |
| Best laugh | The Harrowgate stud groom and Hob discover they have the same notebook. |

### 1. The gate
**[Harrowgate Hall's stable yard: a clock tower, a weathervane in the shape of a winged locomotive,
long brick stables. One hundred and forty horses. HOB stands in the gate with his hat in his hands.]**

> **HOB:** Friend.
> **CASH:** I know.
> **HOB:** Friend, there's a hundred and forty of them.
> **CASH:** A hundred and forty-two. Two foals in the spring.
> **HOB:** *(not moving)* I'm going to need a minute.

- In the Chairman ending, Cash owns all of it. In other endings, it is his mother's, and she has sent
  a note: *"Mr. Gallagher may have the run of the stables. He may NOT have Imperial Consequence's
  mother. — H.H."*

### 2. The stud groom
- The Hall's stud groom, **Mr. Yardley Kettering**, seventy, the man who put Cash on his first pony.
  He shows Hob the stud book. Hob shows Kettering his notebook. They discover that Kettering has
  been keeping a book of imaginary pairs too, for forty years, "for when they let me".

> **KETTERING:** "Consequence and the Hackney. Foal: Something Elegant."
> **HOB:** *(reading)* "Biscuit and a wild grey. Foal: Something With a Middle Name." *(beat)* We had the same idea.
> **KETTERING:** We've been waiting for the same boy.

### 3. The pair

```choice
id: cq_hob_3.pair
prompt: "KETTERING: Mr. Gallagher may choose any pair in the stables. The Hall will raise the foal. Any pair, sir."
witnesses: [chr_hob]
options:
  - key: a
    label: "\"Let Hob choose.\""
    tag: kind
    line: "CASH: It's Hob's book. Hob chooses."
    reply:
      - "HOB: (turning the pages of twenty years; stopping at 1874, the first page) 'A Harrowgate mare and a horse nobody wanted.' (He looks up.) Penny Marguerite. And your mother's best."
      - "KETTERING: (writing) Foal to be named by Mr. Gallagher."
      - "HOB: Already named. Been named nineteen years. 'Settled Augusta.' After the Captain."
    effects: {trust: 8, honor: 2, flags_set: [hob_foal_settled]}
  - key: b
    label: "Offer Hob a job."
    line: "CASH: Kettering is seventy. The Hall needs a stud groom who'll be here another thirty years."
    reply:
      - "HOB: (very quietly) I'm an outlaw, friend."
      - "KETTERING: So was I. Rustled for a living till '51. Your grandfather hired me off a wanted poster."
      - "HOB: (to the horses, not to Cash) I'll think about it. (He has already decided. He'll split the year.)"
    effects: {trust: 5, flags_set: [hob_hall_job]}
  - key: c
    label: "\"Biscuit chooses.\""
    line: "CASH: Biscuit's been here before. Let her choose."
    reply:
      - "(They lead Biscuit down the row. She ignores every stallion until the last box, where an old Cleveland Bay, retired, half asleep, lifts his head. She stops.)"
      - "KETTERING: That's Old Tom. He pulled your christening carriage, sir."
      - "HOB: (writing) 'Biscuit and Old Tom. Foal: Christening.' Middle name: Tom."
    effects: {trust: 5, flags_set: [biscuit_chose_tom]}
```

### 4. The last page
- Hob writes in the notebook, then closes it. He gives it to Cash.
  > **HOB:** Full. Twenty years. Every page. *(beat)* Start me a new one. You've got good handwriting.

### Fail conditions
- None.

### Optional and ambient lines
- **KETTERING** *(to Cash)*: "You still sit too far back, Master Cornelius." **CASH:** "I'm an outlaw now." **KETTERING:** "Outlaws sit too far back as well, sir. It's a national problem."
- **HOB** *(to every horse in the row)*: "Hello, friend. Hello, friend. Hello, friend." (140 times; the player can skip.)

### Camp echoes (after completion)
- **KETTERING** *(walking Hob round the yard)*: "We name the foals in the stud book with three names. The Hall's name, the dam's name, and a virtue." **HOB:** "What virtue?" **KETTERING:** "Usually 'Consequence'." **HOB:** "We use middle names." **KETTERING:** *(writing it down)* "Middle names. Yes. That's better."
- **BISCUIT** *(non-speaking)*: walks into her old box, stands in it for a full minute, and walks out again, satisfied.
- **HOB** *(at the gate, leaving, hat back on)*: "A hundred and forty-two, friend. I said hello to every one. Some of them said hello back. The ones that didn't were thinking about it."
- **CASH:** "Will you come back?" **HOB:** "Spring and autumn. For the foaling and the sales. The rest of the year I'm an outlaw." *(beat)* "Turnip wouldn't like it here. Too many people who'd want him to behave.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Hob chooses / job / Biscuit chooses | +8 / +5 / +5 | +2 / 0 / 0 |

### Rewards
- A foal (horse system: genetics from the chosen pair), named by Hob. Hob's Notebook (new, blank).

### Notes for builders
- Hob's In the Know payoff: if Hob was In the Know before the reveal, Kettering's first line is
  "Mr. Gallagher. You must be the one who never asked him anything." Hob: "Didn't need to."

---

# 6. Dee Ruiz: "Soup Nobody Ordered"

**Theme:** Dee cooked twelve years in an H.T. hotel in Grand Terminus and was fired for serving the
board soup they didn't order. She knows what rich men eat and how. She has known about Cash since the
orchard (`dee_knows`). This questline is the stew, and the other thing she never says.
**Questline reward:** **Dee's Stew (Actually Different)**: a camp meal that restores full health and
stamina and grants +10% damage resistance for one in-game hour. It tastes, per the item text, "of a
different thing".
**In the Know variant:** Dee is In the Know by script from `ch2_orchard_fire`. Her Hard Questions
scene (if Cover ever triggers one with Dee as the top suspect) is the line: "You can stop pretending
to like the stew." Parts 2 and 3 are written for a Dee who knows.

## cq_dee_1: A Different Thing

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Dee |
| Start | Coyote Elbow camp, the chuck wagon |
| Prerequisites | `ch1_where_have_you_been` |
| Window | Chapter 1 |
| Unlocks | `cq_dee_2` (Chapter 3); camp provisions upgrade |
| Showcases | foraging, hunting (small game), cooking (camp), Habit Checks |
| Length | 15 minutes |
| Reason to exist | Teaches foraging and camp cooking; establishes that Dee notices everything and says nothing. |
| Best laugh | Cash finds a truffle and, catching himself, calls it "a dirt potato". |

### 1. The list
**[The chuck wagon. DEE stirs the stew with a paddle the size of an oar. MRS. DOYLE, the Shire, eats
hay beside it.]**

> **DEE:** You. Eat.
> **CASH:** I ate.
> **DEE:** You moved stew around a bowl like it owed you an apology. Eat. *(She hands him a bowl and a list.)* Then get me these. Wild onion. Sage. Two rabbits. Something that isn't rabbit.
> **CASH:** What's the stew for?
> **DEE:** It's a different stew.
> **CASH:** Different how?
> **DEE:** I'll put a different thing in it.

- `[HABIT CHECK: refined (taste the stew, pause, and suggest a little salt) / rough (eat it fast) | -2, witness chr_dee]`
  - Refined: **CASH:** "Does it want a little salt?" **DEE:** *(the paddle stops)* "Wants." **CASH:**
    "...Need. Wants, needs. Same thing." **DEE:** *(resuming)* "Get out of my kitchen."

### 2. Foraging (open area: Coyote Creek bottoms)
- Foraging tutorial: wild onion (by smell), sage (on the slope), rabbits (snares or a light rifle).
  "Something that isn't rabbit" can be anything: a prairie hen, a catfish, a wild turkey.
- Under an oak by the creek, Biscuit noses something out of the ground. It's a black truffle (a
  rare forage item worth $15 to the right buyer). Cash knows instantly what it is.

```choice
id: cq_dee_1.truffle
prompt: "(Biscuit has dug up a black truffle. Pip, who followed you, is looking at it.)"
witnesses: [chr_pip]
options:
  - key: a
    label: "\"It's a dirt potato.\""
    tag: rough
    line: "CASH: Dirt potato. Useless. Smells like a cellar."
    reply:
      - "PIP: Can you eat it?"
      - "CASH: (putting it in his pocket very carefully) No. Never. Poison."
      - "PIP: Then why are you keeping it?"
      - "CASH: To... warn people."
    effects: {cover: 2, flags_set: [has_truffle]}
  - key: b
    label: "\"It's a truffle.\""
    tag: refined
    line: "CASH: (reverently) Black winter truffle. Out here. On a cattle creek. That's... not possible."
    reply:
      - "PIP: What's a truffle?"
      - "CASH: It's... (catching himself) ...a kind of mushroom rich folks pay for. I read about it."
      - "PIP: Where?"
      - "CASH: On a menu."
      - "PIP: (at camp, to everyone, later) Cash read a MENU."
    effects: {cover: -5, flags_set: [has_truffle]}
  - key: c
    label: "Give it to Pip."
    tag: kind
    line: "CASH: Here. Take it to Dee. Tell her you found it."
    reply:
      - "PIP: (holding it up like a gold nugget) DEE! I found a THING!"
      - "(Later, Dee, turning it over in her hands, looks across the camp at Cash. Just once. Then she shaves it into the stew.)"
    effects: {cover: 0, loyalty: {chr_pip: 1}, flags_set: [dee_got_truffle]}
```

### 3. The stew
- Bring everything back. Camp cooking minigame: Dee directs, Cash chops. Knife Habit Check:
  `[HABIT CHECK: refined (julienne the onion perfectly) / rough (hack it) | -2, witness chr_dee]`
- If `dee_got_truffle`: the stew is genuinely different. The gang notices.
  > **RUFUS:** This stew's different!
  > **DEE:** *(flatly)* I told you it was a different stew.
  > **HOB:** What's in it?
  > **DEE:** A different thing.
  > *(Dee looks at Cash across the fire. He looks away first.)*

### 4. Dee, alone
- After supper, Dee scrubs pots. If the player brings her the last bowl, she says the only thing
  she'll say about it in Chapter 1:
  > **DEE:** You know what rich men do with their soup spoon? They push it away from them. Away. Like the soup's going to bite. *(She looks at his bowl. His spoon is resting pointed away from him.)* Funny thing to know.
  > **CASH:** *(turning the spoon round)* Funny thing.

### Fail conditions
- None.

### Optional and ambient lines
- **DEE** *(to Mrs. Doyle)*: "Don't you look at me. You had the carrots."
- **GOLDIE** *(eating)*: "Is that... is that a whole flavour? Dee, it's got a whole extra flavour."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Salt / julienne Habit Checks | -2 / -2 | |
| Truffle: dirt potato / truffle / Pip | +2 / -5 / 0 | |

### Rewards
- Camp provisions upgrade (foraged items can be donated to Dee for meal buffs). $15 if the truffle is
  sold (the Reasonable Saloon's cook, Tubb's sister-in-law, buys it and asks no questions).

### Notes for builders
- Soup-spoon direction is a hidden Cover tell for systems: at camp meals, if the player doesn't
  input during the meal, Cash's spoon rests pointing away (tiny slip -2 if Dee is not In the Know and
  any member is at the fire; once `dee_knows`, Dee turns it round for him when she passes).

---

## cq_dee_2: The Board's Soup

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Dee |
| Start | Splinter, the Whisperpines Lumber Club (the mill owners' dining room) |
| Prerequisites | `cq_dee_1`, `ch2_orchard_fire` (`dee_knows`), `ch3_company_town` |
| Window | Chapter 3 |
| Unlocks | `cq_dee_3` (Chapter 6) |
| Showcases | kitchen infiltration, cooking under pressure, a private scene |
| Length | 20 minutes |
| Reason to exist | Dee's past and Cash's, in a kitchen. She tells him she knows without telling him. |
| Best laugh | The H.T. director tasting Dee's soup and weeping because it's his mother's. |

### 1. The menu
**[Sawdust Hollow. DEE has a printed menu, stolen from a logging boss's pocket: WHISPERPINES LUMBER
CLUB, DINNER IN HONOUR OF THE VISITING DIRECTOR OF TIMBER, H.T. CONSOMMÉ OLGA. SOLE. A SADDLE OF
VENISON.]**

> **DEE:** Consommé Olga. *(She holds the menu like a snake.)* That's my soup. That's the soup I served the board in eighty-nine, the night they fired me. They didn't order it. I made it anyway. It's the best thing I ever cooked and they sent it back because it wasn't on the card.
> **CASH:** And now it's on the card.
> **DEE:** Now it's on the card, served by the man who took my job. *(beat)* Chef Aurelien Brisebois. He's at the Club tonight. I want my recipe back. It's in his book.

### 2. The kitchen
- Dee and Cash get hired as kitchen help (the Club is short-handed: the loggers' strike). Stealth
  and cooking: keep up with orders on the pass while Dee hunts for Brisebois's recipe book.
- **Chef Aurelien Brisebois**, a magnificent tyrant in a tall toque: "Faster! The director has the
  palate of a bishop and the patience of a wasp!"
- Cash, carrying plates into the dining room, must not be recognised by the visiting director, **Mr.
  Gresham Ferrant**, H.T. Director of Timber, who dined at Harrowgate Hall twice a year for a decade.
  `[HABIT CHECK: refined (serve from the left, clear from the right, never reach across) / rough (plonk) | 0 Cover (no gang); if refined, Brisebois praises him and Ferrant looks up]`
  - If Ferrant looks up: a stealth beat (turn away, drop a napkin, duck behind the sideboard) or
    Ferrant says "Young man. Have we... met? At... the Hall?" and Cash says "I'm from a lot of
    halls, sir." (no Cover cost; Ferrant is not gang.)

### 3. The soup
- Dee finds the book. The recipe for Consommé Olga is in Brisebois's hand, word for word hers.
  The player chooses what Dee does with the soup that's about to go out.

```choice
id: cq_dee_2.soup
prompt: "DEE: (holding the ladle over the tureen) Tell me what to do, Cash. You know these people."
witnesses: [chr_dee]
options:
  - key: a
    label: "\"Make it properly.\""
    tag: kind
    line: "CASH: Make it the way you made it in eighty-nine. Properly. Let him taste what he sent back."
    reply:
      - "(Dee remakes the soup in eleven minutes. It goes out. In the dining room, Ferrant tastes it and stops. He puts down his spoon. His eyes fill.)"
      - "FERRANT: (to the room) My mother made this. On Sundays. Back east. (to the waiter) Who made this?"
      - "DEE: (from the door, before Brisebois can speak) Dolores Ruiz. Grand Terminus Palace Hotel, 1877 to 1889. Fired. You can write that down."
    effects: {honor: 3, loyalty: {chr_dee: 2}, flags_set: [dee_soup_served]}
  - key: b
    label: "\"Salt it into the sea.\""
    tag: rough
    line: "CASH: Salt it. All of it. Let him send it back himself this time."
    reply:
      - "(The soup goes out with a cup of salt in it. Ferrant tastes it. Coughs. Sends it back. Brisebois explodes.)"
      - "DEE: (watching through the door, arms folded) Doesn't feel as good as I thought."
      - "CASH: No?"
      - "DEE: Feels like being him."
    effects: {honor: -2}
  - key: c
    label: "Take the book and go."
    line: "CASH: You've got your recipe. We don't need to do anything to the soup."
    reply:
      - "DEE: (putting the book inside her apron) No. We don't. (beat) Leave it on the stove, then. Let him burn it himself."
      - "(Brisebois, distracted, burns it himself.)"
    effects: {honor: 1, flags_set: [dee_has_book]}
```

### 4. On the wagon (private scene)
**[Driving the chuck wagon home under the pines. Mrs. Doyle unhurried. Dee holds the recipe book in
her lap.]**

> **DEE:** You served from the left.
> **CASH:** *(beat)* I watched a waiter once.
> **DEE:** You served from the left and cleared from the right and you never once reached across a gentleman. I trained boys three years to do that, and they still reached. *(She doesn't look at him.)* I've known since the orchard, Cash. The bandage. You held it like a surgeon taught you.
> **CASH:** *(very quietly)* Are you going to tell them?
> **DEE:** Tell them what? That you're thin? *(beat)* Eat more. That's all I'm going to say about it.

- If Cover ever triggers a Hard Questions scene with Dee as the top suspect, this scene plays instead
  of the lie minigame, ending: **DEE:** "You can stop pretending to like the stew." **CASH:** "I do
  like the stew." **DEE:** *(a long look)* "...Huh." (Cover set to 45; Dee was already In the Know.)

### Fail conditions
- Ferrant recognises Cash and shouts his name: retry the dining-room section.

### Optional and ambient lines
- **BRISEBOIS**: "Who taught you to fold a napkin like that? It's a bishop's mitre! In SPLINTER!"
- **FERRANT** *(to his dinner companion)*: "The H.T. is a family, Thorpe. A family with a timber division."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Soup: properly / salted / left | 0 | +3 / -2 / +1 |

### Rewards
- Dee's recipe book (camp item). Unlocks **Consommé Olga** at camp (a stamina meal; the gang calls
  it "the thin stew").

### Notes for builders
- This is where Dee tells Cash she knows. It does not change Cover, by design.

---

## cq_dee_3: Stew for the Road

| Field | Value |
|---|---|
| Chapter | 6 (exile) |
| Giver | Dee (she comes to find him) |
| Start | Crawdad Landing, the boardwalk, night |
| Prerequisites | `cq_dee_2`, `ch6_crawdad_landing`; before `ch6_the_vote` |
| Window | Chapter 6, exile |
| Unlocks | Dee's Stew (Actually Different) |
| Showcases | night meeting, fishing for supper, Trust |
| Length | 15 minutes |
| Reason to exist | Exiled, with forty cents, Cash gets one visitor from camp, and she brings a pot. |
| Best laugh | Cash cooks for Dee. It's terrible. She eats every bite. |

### 1. A pot on the boardwalk
**[Crawdad Landing at night. Cash and Corny's shack on stilts. A knock. DEE, wet to the knees, holding
a covered pot with both arms.]**

> **DEE:** I poled a skiff four miles through a swamp with a stew on my lap. Don't make a face.
> **CASH:** The Captain doesn't know you're here.
> **DEE:** The Captain knows exactly where I am. The Captain told me which channel. *(She pushes past him.)* Bowls.

- Corny takes one look and goes "to check the traps" ("Certainly. Some birds. I'll be some time.").

### 2. Supper
- The pot is the stew. It's the same stew. Cash eats it. It's the best thing he has ever eaten.
  > **CASH:** It's a different stew.
  > **DEE:** *(sitting down for the first time in the game)* It's the same stew, Cash. It's always been the same stew. I just say it's different so you lot don't get bored.
  > **CASH:** Why tell me now?
  > **DEE:** Because you're not lot any more. You're you.

- Dee asks what he's been eating. The answer is crawfish and nothing. She makes him cook her
  supper tomorrow, "so I know you can". A short cooking scene (camp cooking, crawfish and rice). It
  goes badly: Cash has never cooked anything.

```choice
id: cq_dee_3.supper
prompt: "DEE: (looking at the plate he has made: grey crawfish, black rice) Well. Serve it, then."
witnesses: [chr_dee]
options:
  - key: a
    label: "Serve it properly."
    tag: refined
    line: "(CASH serves it from the left, napkin over his arm, a perfect waiter, and puts down a plate of the worst food ever made in the Territory.)"
    reply:
      - "DEE: (a long look at the plate, then at him) The service is excellent."
      - "CASH: Thank you."
      - "DEE: (eating it, every bite, without a word, then putting down the fork) The service was excellent."
    effects: {trust: 5}
  - key: b
    label: "\"It's a different stew.\""
    tag: rough
    line: "CASH: It's a different stew. I put a different thing in it."
    reply:
      - "DEE: (and for the first time in the game, Dee laughs: properly, helplessly, a hand over her eyes)"
      - "DEE: What did you put in it?"
      - "CASH: Everything. I didn't know which thing."
      - "DEE: (wiping her eyes, eating) That's how it starts."
    effects: {trust: 8, loyalty: {chr_dee: 2}, flags_set: [dee_laughed]}
  - key: c
    label: "Apologise for the lie."
    tag: confess
    line: "CASH: Dee, I'm sorry. For all of it. You fed me five years and I let you think I was—"
    reply:
      - "DEE: (cutting him off, mildly) Thin. I thought you were thin. You were. (She eats.) I didn't feed a lie, Cash. I fed a man. Eat your own cooking. Go on. Suffer."
    effects: {trust: 5, honor: 2}
```

### 3. The recipe
- Before she poles back, Dee gives him a card: the stew recipe. It has one line on it.
  *"Whatever there is. Hot. For whoever's there."*
  > **DEE:** That's the whole secret. Rich people have a hundred recipes. We have one. It's better.

### 4. In the vote
- Dee's line at `ch6_the_vote` (writers of Ch6: optional variant if `dee_laughed`): "He made me
  crawfish. It was terrible. I ate it. Sit down, everybody. Let him eat."

### Fail conditions
- None.

### Optional and ambient lines
- **CORNY** *(coming back)*: "Nothing to report. Some herons. Is there stew?"
- **DEE** *(leaving)*: "Wash your shirt." **CASH:** "How?" **DEE:** *(from the skiff, already poling)* "Lord give me strength."

### Camp echoes (after completion)
- **CORNY** *(returning from the traps, smelling the pot)*: "Mrs. Ruiz." **DEE:** "Webb. You're a Plunkett." **CORNY:** "Certainly." **DEE:** "Eat." **CORNY:** *(eating; after a moment, quietly)* "Nobody at the agency ever said 'eat'."
- **DEE** *(poling away, over her shoulder)*: "The Captain says if you're dead by the vote she'll be very cross. Her words. She said cross. She meant something else."
- **CASH** *(alone on the boardwalk, holding the recipe card, if the player waits)*: "'Whatever there is. Hot. For whoever's there.'" *(beat)* "That's the whole charter."
- Post-part camp bark (after `ch6_the_vote`), **DEE:** "Cash made me crawfish once. Ask him about it. Go on. Ask him.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Serve properly / different stew / apology | +5 / +8 / +5 | 0 / 0 / +2 |

### Rewards
- Dee's Stew (Actually Different) recipe (camp). Dee's recipe card (readable).

### Notes for builders
- Post-reveal, Dee's camp bark set gains: "It's the same stew. It's always been the same stew. Eat."

---

# 7. Pip Lockwood: "A Gentleman Outlaw"

**Theme:** Pip copies Cash's manners because he thinks that's how outlaws act. Pip is a walking Cover
hazard, a kid who bows to the people he robs. This questline lets the manners land on the right
people, the realisation Pip reaches in Chapter 6.
**Questline reward:** **Pip's Slingshot, Engraved** (Pip's camp item; in combat, Pip's slingshot
stuns one enemy per fight) and a bow, as an emote.
**In the Know variant (Hard Questions):** Pip asks if he can have a castle. Then he takes the secret so
seriously he becomes unbearable ("I can't tell you. I'm sworn. I'm SWORN, Hob."). In any Pip part
after that, Pip blurts "I'm not saying ANYTHING" at a random moment in front of gang members (Cover
+0, but Hen's suspicion of Pip rises: she corners him in Part 3 if it was Pip who knew).

## cq_pip_1: Pardon Me, This Is a Robbery

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | Pip |
| Start | Applejack Orchard; the Humble Pie post road |
| Prerequisites | `ch2_humble_pie` |
| Window | Chapter 2, before `ch2_orchard_fire` |
| Unlocks | `cq_pip_2` (Chapter 3) |
| Showcases | robbing a coach (small), teaching moment, Cover hazard |
| Length | 15 minutes |
| Reason to exist | Pip's first robbery, done in perfect etiquette. The gang finds out how. |
| Best laugh | Pip's victims write the gang a thank-you note. |

### 1. The plan
**[The orchard. PIP has a bandana, a slingshot, and a plan written on a pie box lid.]**

> **PIP:** I'm doing a robbery. My own one. The Humble Pie mail buggy. I'll do it how you'd do it.
> **CASH:** How would I do it?
> **PIP:** *(reading from the lid)* "One: bow. Two: say good afternoon. Three: ask for the money. Four: say thank you. Five: stand up if a lady gets out."
> **CASH:** Where did you get that?
> **PIP:** I watched you.

### 2. The robbery
- Cash can come along as backup (from the trees) or run it with him. The buggy carries the Humble
  Pie postmistress, **Mrs. Emmeline Pettigrew**, and a sack of parish money for the church roof.
- Pip does it his way: he steps out, bows, says "Good afternoon, ma'am, I am robbing you, if it's not
  too much trouble." Mrs. Pettigrew is charmed. She hands over the sack. She offers him a peppermint.
- `[HABIT CHECK: refined (step out and bow too, beside him) / rough (stay in the trees and whistle) | 0 Cover (Pip is the only gang witness and he approves), but sets pip_bowed_together]`

### 3. The sack
- On the ride back, the sack turns out to be the church roof fund ($31.20, in coins and a child's
  drawing of a roof).

```choice
id: cq_pip_1.sack
prompt: "PIP: (counting) Thirty-one dollars and twenty! And a drawing! I did a ROBBERY, Cash!"
witnesses: [chr_pip]
options:
  - key: a
    label: "\"Who were you polite to?\""
    tag: kind
    line: "CASH: You were very polite to her. Who's the money for?"
    reply:
      - "PIP: (looking at the drawing) ...A roof."
      - "CASH: Whose?"
      - "PIP: (slowly) The church. (beat) Cash, I robbed a ROOF."
      - "CASH: Manners are for the people you're robbing FROM, Pip. Not the people you're robbing."
      - "PIP: (thinking hard) So... who do we rob?"
      - "CASH: People who wouldn't give you a peppermint."
    effects: {honor: 2, loyalty: {chr_pip: 2}, flags_set: [pip_returns_roof]}
  - key: b
    label: "\"Good job.\""
    line: "CASH: Good job, kid. Give it to Virgil."
    reply:
      - "PIP: (glowing) Good job! He said good job!"
      - "VIRGIL: (later, taking it) Thirty-one dollars and twenty. And a drawing. (He keeps the drawing.) We're four dollars short."
    effects: {honor: -3, loyalty: {chr_pip: 1}}
  - key: c
    label: "\"Never bow again.\""
    tag: rough
    line: "CASH: Rule one. Never bow. Never say good afternoon. Never say thank you. Outlaws don't."
    reply:
      - "PIP: (crushed) You do."
      - "CASH: I'm... a different kind."
      - "PIP: What kind?"
      - "CASH: The kind you don't want to be."
    effects: {cover: 3, loyalty: {chr_pip: -1}, flags_set: [pip_no_bowing]}
```

### 4. The note
- `pip_returns_roof`: Pip and Cash ride back to the Humble Pie post office at night and leave the
  sack on the step with a note in Pip's handwriting: "SORRY. GOOD AFTERNOON. PIP (A OUTLAW)." The
  next morning a note is pinned to Applejack's gate: "Dear Mr. Outlaw. Thank you for returning the
  roof. You are a credit to your mother. Mrs. E. Pettigrew. P.S. The peppermint was free." The gang
  reads it aloud at breakfast. Pratt: "A credit to his MOTHER." Hen looks at Cash. (Cover -2: the
  note says "you have lovely manners, like the tall one".)
- `pip_no_bowing`: for the rest of Chapter 2, Pip's Cover-hazard barks stop. Pip is quieter. Lettie
  asks Cash what happened to Pip. "He grew up." "He's fourteen." "It happens fast."

### Fail conditions
- Shoot at the buggy: Pip runs home crying, part fails, Pip loyalty -2.

### Optional and ambient lines
- **MRS. PETTIGREW** *(to Pip)*: "Such a polite young man. Are you hungry? You look hungry. Robbers always look hungry."
- **PIP** *(at camp, to Hob)*: "Hob, do horses bow?" **HOB:** "Only to apples, friend."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Return the roof / keep / no bowing | -2 (note) / 0 / +3 | +2 / -3 / 0 |

### Rewards
- Pip's bow emote (Pip performs it on command at camp).

### Notes for builders
- Mrs. Pettigrew is a Humble Pie post office NPC and holds Honoria's letters (`joke_letter_*`) for
  "Master Cornelius". If Pip is ever with Cash at that counter, she says: "Your friend's mother writes
  such long letters." (Cover -2.)

---

## cq_pip_2: The Candy Jar

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Pip |
| Start | Splinter, the company store |
| Prerequisites | `cq_pip_1`, `ch3_company_town` |
| Window | Chapter 3 |
| Unlocks | `cq_pip_3` (Chapter 7) |
| Showcases | stealth (Pip-led), slingshot, a lesson in scrip |
| Length | 15 minutes |
| Reason to exist | Pip robs the company store's candy jar for the loggers' kids. He gets it right. |
| Best laugh | Pip's victim speech to the store clerk, now aimed correctly. |

### 1. The jar
**[Splinter. A row of loggers' children with their noses on the company store window. A big glass
jar of peppermints: 5 CENTS SCRIP EACH.]**

> **PIP:** Scrip. For candy. They're paying the kids' daddies in scrip, and then charging the kids scrip for candy.
> **CASH:** Yes.
> **PIP:** That's two robberies, Cash. That's a robbery with a robbery inside it.
> **CASH:** Now you're learning economics.

### 2. The job
- Pip plans it. Cash follows Pip's plan (a nice inversion: Pip is giver and leader). Pip uses the
  slingshot to shatter a lamp across the street, drawing the clerk, **Mr. Ottiwell Faraday**, out. Cash
  takes the jar (stealth: two company bulls patrol the boardwalk).
- Faraday catches Pip at the door.

> **FARADAY:** You! Boy! That's company property!
> **PIP:** *(and here Pip bows, deeply, and says, perfectly)* Good afternoon, sir. I am robbing you. It is entirely too much trouble, and I don't care.

- Faraday is so confused that he lets Pip go.

### 3. The share-out

```choice
id: cq_pip_2.share
prompt: "PIP: (the jar under his arm, a crowd of kids around him) Cash. How do I do this part?"
witnesses: [chr_pip]
options:
  - key: a
    label: "\"Line them up. Youngest first.\""
    tag: kind
    line: "CASH: Line 'em up. Youngest first. Two each. Look every one of them in the eye."
    reply:
      - "PIP: (doing it, solemnly, a peppermint at a time) Good afternoon. Good afternoon. You're welcome. Good afternoon."
      - "A LOGGER'S GIRL: (taking hers) Are you a prince?"
      - "PIP: (glancing at Cash) ...No. I'm an outlaw. It's better."
    effects: {honor: 3, loyalty: {chr_pip: 2}}
  - key: b
    label: "\"Bow to each one.\""
    tag: refined
    line: "CASH: Bow to each one. Properly. They've never been bowed to."
    reply:
      - "(Pip bows to forty children. Forty children bow back. It takes a while. Hob, arriving with the horses, watches the whole thing and takes his hat off.)"
      - "HOB: Friend, I don't know what that was, but it was church."
    effects: {honor: 3, cover: -2, flags_set: [pip_bowed_forty]}
  - key: c
    label: "Let him keep a handful."
    line: "CASH: Share them out. Keep a handful. You earned it."
    reply:
      - "PIP: (eating six at once) I'm an enforcer."
      - "CASH: You're a sugar fiend."
      - "PIP: (mouth full) Same thing."
    effects: {honor: 1, loyalty: {chr_pip: 1}}
```

### 4. Riding home
> **PIP:** You know what? Manners are for... *(working it out)* ...for kids and widows and the post lady. Not for clerks.
> **CASH:** Not for clerks.
> **PIP:** *(pleased)* I'm going to write that on the pie lid.

### In the Know variant
If Pip is In the Know: when the logger's girl asks "Are you a prince?", Pip turns crimson and says,
very loudly, "I DON'T KNOW ANY PRINCES. I'M SWORN." Hob, nearby, frowns. (No Cover cost; Hob doesn't
care.)

### Fail conditions
- Pip is caught by the company bulls (if the player fails the stealth): Cash must fight them off.
  Not a fail; honor 0.

### Optional and ambient lines
- **FARADAY** *(afterward, to a bull)*: "He bowed. He robbed me and he BOWED."
- **PIP** *(at camp)*: "Dee, can I have a finger bowl?" **DEE:** "No."

### Camp echoes (after completion)
- **A LOGGER'S BOY** *(to Pip, holding two peppermints)*: "Are you a robber?" **PIP:** "I'm an outlaw." **BOY:** "What's the difference?" **PIP:** *(thinking, then giving Cash's answer)* "Manners. And who you use them on."
- **FARADAY** *(writing his report to the company that night)*: "Item: one jar, peppermints, robbed. Item: one boy, bowed. Item: I don't know how to write the second one."
- **HOB** *(riding home)*: "You did good, friend." **PIP:** "Cash did." **HOB:** "Cash held the jar. You did the robbing. I was watching." *(Pip rides the rest of the way home sitting very straight.)*
- **DEE** *(at camp, seeing Pip's sticky hands)*: "Wash." **PIP:** "In a finger bowl?" **DEE:** "In the creek." **PIP:** "Cash says—" **DEE:** "Cash washes in the creek." **PIP:** *(looking at Cash)* **CASH:** *(who has never washed in the creek)* "...Every day.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Youngest first / bow to forty / handful | 0 / -2 / 0 | +3 / +3 / +1 |

### Rewards
- Pip's slingshot upgrade (stuns). The pie lid of rules (readable; it now has three entries).

### Notes for builders
- Pip's barks this chapter: "Manners are for the right people." He says it at the wrong moments.

---

## cq_pip_3: Manners Are Fine, Actually

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Pip |
| Start | Grand Terminus, the Grand Boulevard Hotel ballroom (a charity tea) |
| Prerequisites | `cq_pip_2`, `ch7_the_big_city` |
| Window | Chapter 7, before `ch7_roll_call` (moves to the epilogue if missed) |
| Unlocks | Pip's engraved slingshot |
| Showcases | society social stealth, pickpocketing, Trust |
| Length | 20 minutes |
| Reason to exist | Post-reveal, Pip is hurt and learning. He robs a charity tea full of directors with perfect manners, and gives Cash something back. |
| Best laugh | A dowager asks Pip which school he's at. Pip: "The Grim Particulars." Dowager: "Oh, very good. Rugby?" |

### 1. Pip's question
**[A Grand Terminus rooftop. PIP sits with his legs over the edge. He hasn't spoken to Cash much since
the reveal.]**

> **PIP:** Did you have a castle?
> **CASH:** A house.
> **PIP:** How many rooms?
> **CASH:** Ninety-six.
> **PIP:** *(nodding, as if this were a reasonable number)* Was it nice?
> **CASH:** It was quiet.
> **PIP:** *(beat)* I copied you for two years. The bowing. The napkins. I thought that's what outlaws do. *(beat)* It's what YOU do. It's not what outlaws do. *(beat)* I don't know which one I am.

### 2. The tea
- Pip wants to rob the **H.T. Widows' and Orphans' Fund Charity Tea**, hosted by board wives, where
  the money raised never reaches a widow. He wants to do it "the way I'd do it". He has borrowed (Velvet
  Hand) a page boy's uniform.
- Society stealth: Pip works the room, pouring tea, bowing, lifting purses with perfect manners.
  Cash, recognised by everyone, has to be the distraction (talking to dowagers, which costs nothing
  now, but every one of them wants to tell him about their daughters).
- A dowager, **Lady Arabel Coldharbour**, stops Pip.
  > **LADY ARABEL:** What a beautifully mannered boy. Which school?
  > **PIP:** The Grim Particulars, ma'am.
  > **LADY ARABEL:** Oh, very good. Rugby?
  > **PIP:** Trains, mostly.

### 3. The fund

```choice
id: cq_pip_3.fund
prompt: "PIP: (holding the fund's cash box; $1,140) Where does it go, Cash? You know where it's meant to go. You tell me."
witnesses: [chr_pip]
options:
  - key: a
    label: "\"You decide.\""
    tag: kind
    line: "CASH: You decide. You're the outlaw."
    reply:
      - "PIP: (thinking; then, with certainty) The track men's widows. Deacon's got a list."
      - "CASH: Deacon's got a list of everything."
      - "PIP: (closing the box) Then we're good. (beat) Manners are fine, actually. You just have to use them on the right people."
      - "CASH: Who taught you that?"
      - "PIP: You did. By accident. Mostly by doing it wrong."
    effects: {trust: 8, honor: 5, flags_set: [pip_fund_to_widows]}
  - key: b
    label: "\"Give it back. Shame them.\""
    tag: refined
    line: "CASH: Walk up to the hostess, bow, and give it back. Tell her you'll be watching where it goes."
    reply:
      - "PIP: (doing it, in front of the whole room) Ma'am. Your money. I'll be watching. (He bows.)"
      - "LADY ARABEL: (to the hostess, a whisper heard across the room) Who IS that boy?"
      - "HOSTESS: (pale) A Grim Particular, apparently."
      - "(The fund is distributed within a week. The Clarion reports it as a triumph of charity.)"
    effects: {trust: 5, honor: 3}
  - key: c
    label: "\"Split it with the gang.\""
    tag: rough
    line: "CASH: Half to the widows, half to camp. Virgil's not here to say we're short."
    reply:
      - "PIP: (frowning) That's... what the board ladies do, isn't it? Keep half."
      - "CASH: (caught) ...Yes."
      - "PIP: (closing the box) All to the widows."
    effects: {trust: 2, honor: 2}
```

### 4. The slingshot
- On the roof again, Pip gives Cash the slingshot from `ch1_fine_craftsmanship`. He's had it engraved,
  badly, with a pin: *P.L. & C.C.*
  > **PIP:** Pip Lockwood and Cash Calloway. Not the other name. I don't know the other one.
  > **CASH:** It's Cornelius.
  > **PIP:** *(considering)* No. You're Cash. *(He takes the slingshot back.)* It's mine. I just wanted you to see it.

### Fail conditions
- Pip is caught by house detectives: Cash must talk them down (he outranks them). Not a fail.

### Optional and ambient lines
- **PIP** *(pouring tea)*: "Milk first or after, ma'am? Cash says after, but Cash is a Harrowgate, so I'd do the opposite."
- **LADY ARABEL** *(to Cash)*: "Cornelius! My Hyacinth is twenty-two and reads Greek." **CASH:** "Pratt will be thrilled."

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Pip decides / give back / split | +8 / +5 / +2 | +5 / +3 / +2 |

### Rewards
- Pip's engraved slingshot (P.L. & C.C.). Epilogue line in every ending: "Pip, now fifteen, bows to a
  lady and then robs her, perfectly." (canon) If `pip_fund_to_widows`, the lady is a board wife.

### Notes for builders
- If Pip was left behind in the Glory Hole (`cave_saved == virgil_goldie`), his first line in
  section 1 becomes: "You came. In the fort. You always come. (beat) Did you have a castle?"

---

# 8. Virgil Stokes: "Four Dollars Short"

**Theme:** Virgil has skimmed 4% for six years "for a rainy day". He suspects Cash from Chapter 3 and
sells him in Chapter 5. This questline plants the clues, lets the player see the man as well as the
betrayer, and ends according to his fate in `ch6_settling_accounts`.
**Questline reward:** **Virgil's Ledger** (a readable with every share the gang ever took; it explains
the four dollars) and, in the spared/handed-over branches, the money back.
**In the Know variant:** none. Virgil is never eligible for Hard Questions; he learns by deduction in
Chapter 5 and sells it.

## cq_virgil_1: The Audit

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Virgil |
| Start | Coyote Elbow camp, the strongbox |
| Prerequisites | `ch1_wages_of_sin` |
| Window | Chapter 1 |
| Unlocks | `cq_virgil_2` (Chapter 3) |
| Showcases | bookkeeping puzzle, investigation, honor choice |
| Length | 15 minutes |
| Reason to exist | Cash finds the skim on day one, and chooses what to do with it. |
| Best laugh | Cash audits the gang's books in double entry and accidentally finds every cent. |

### 1. Four dollars
**[Virgil's table: a strongbox, a ledger, a candle stub, and a man who has not smiled since 1887.]**

> **VIRGIL:** We're four dollars short. I don't know how. I never know how. *(He turns the ledger toward Cash.)* You. You're good with... nothing, actually. But you're the only one who isn't busy. Count this.
> **CASH:** Count what?
> **VIRGIL:** The take from Coffin Bend. Against the shares. Find me four dollars.

### 2. The books (puzzle)
- A ledger puzzle: the Coffin Bend take, the shares, the deductions ("less camp, less ammunition, less
  that hat"). Cash can't count coins (he can't tell a nickel from a dime), but he can read a ledger
  like a hymn. The UI: the player matches entries; Cash's thought-captions explain double entry in
  the voice of a banker ("Every debit wants a credit. Like a dance.").
  `[HABIT CHECK: refined (rule the ledger into two columns and balance it) / rough (add it up on your fingers) | -5, witness chr_virgil]`
- The answer: four dollars appear each time as "Sundries (V.S.)". Every robbery. Six years. Always
  rounded to four.

### 3. The column

```choice
id: cq_virgil_1.sundries
prompt: "(Every page has a line: 'Sundries (V.S.) $4.00.' Virgil is watching you read.)"
witnesses: [chr_virgil]
options:
  - key: a
    label: "\"It's a mystery.\""
    tag: deflect
    line: "CASH: Can't find it. It's a mystery."
    reply:
      - "VIRGIL: (a tiny breath out) Yes. It is. A mystery."
      - "(He takes the ledger back. He doesn't look at Cash. For the rest of the chapter he is very slightly nicer to Cash, which is unsettling.)"
    effects: {honor: -2, flags_set: [virgil_skim_ignored]}
  - key: b
    label: "Point to the column."
    line: "CASH: (putting a finger on the line) Sundries. V.S. Four dollars. Every job. Six years."
    reply:
      - "VIRGIL: (very quietly) You can read a ledger."
      - "CASH: I can read a sum."
      - "VIRGIL: Nobody here can read a sum. (beat) It's for a rainy day."
      - "CASH: Whose?"
      - "VIRGIL: (closing the book) Mine. Mine, Cash. Everybody here has somebody. I have four dollars."
    effects: {cover: -5, honor: 1, flags_set: [virgil_skim_named, virgil_watches_cash]}
  - key: c
    label: "Tell the Captain."
    line: "CASH: (standing) Captain! Virgil's been taking four dollars a job."
    reply:
      - "CAPTAIN: (from across camp, not even looking up) I know, Cash."
      - "VIRGIL: (white) You know?"
      - "CAPTAIN: Six years. It's his pension. He's the only one of us who thinks he'll get old. Leave it."
      - "VIRGIL: (to Cash, after she's gone, low) You'd have hanged me for four dollars."
    effects: {honor: 2, loyalty: {chr_virgil: -2}, flags_set: [captain_knows_skim]}
```

### 4. Sundries
- Later at the fire, Virgil sits beside Cash, unusually. He says one true thing.
  > **VIRGIL:** I was a clerk nine years. Harrowgate Savings & Trust. Then a man in a good coat came down from Grand Terminus and said the word "consolidate", and I was consolidated. *(beat)* You know what they gave me? A letter. Very nicely written. Lovely hand. I'd know it anywhere.
  > **CASH:** *(who would also know it anywhere: it is his uncle's secretary's)* ...What did it say?
  > **VIRGIL:** "Regrettable but necessary." *(He stands.)* I keep four dollars a job so that nobody can ever be regrettable but necessary about me again.

### Fail conditions
- None.

### Optional and ambient lines
- **VIRGIL** *(to the ledger)*: "Less camp. Less ammunition. Less that hat."
- **PRATT** *(passing)*: "Virgil, what's a 'sundry'?" **VIRGIL:** "Something you don't ask about."

### Camp echoes (after completion)
- **VIRGIL** *(next morning, handing Cash his share)*: "Your share is eleven dollars, less camp, less ammunition, less that hat. Six dollars." *(beat; then, for the first and only time)* "And forty cents. I found forty cents. Don't ask me where."
- **CAPTAIN** *(if `captain_knows_skim`, to Cash, later)*: "Don't make him into a villain, Cash. He's a frightened man with a pencil. They're the most dangerous kind, but they're not villains."
- **PRATT:** "Cash did the ledger? Cash can't count a nickel." **VIRGIL:** "Cash can't count a nickel. Cash can count a *bank*." *(Cover 0; Virgil means it as a joke. It is not a joke.)*
- **CORNY** *(passing, mild, if present)*: "Sundries. Certainly a mystery.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Ledger Habit Check | -5 | |
| Mystery / name it / Captain | 0 / -5 / 0 | -2 / +1 / +2 |

### Rewards
- None material. Flags feed Chapter 3 (`virgil_watches_cash` makes `virgil_suspects` start one step
  higher in `ch3_receipts`).

### Notes for builders
- `captain_knows_skim` adds to the Captain's `ch5_the_long_ride` line: "I let him keep his four
  dollars. Six years. I thought that was enough to keep a man."

---

## cq_virgil_2: Joint Account

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Virgil |
| Start | Splinter, the Lumbermen's Bank |
| Prerequisites | `cq_virgil_1`, `ch3_receipts` (`virgil_suspects`) |
| Window | Chapter 3 |
| Unlocks | `cq_virgil_3` (Chapter 6/7) |
| Showcases | social, signature Habit Check, a test the player can see coming |
| Length | 15 minutes |
| Reason to exist | Virgil tests Cash's signature. The player watches him build the case. |
| Best laugh | The bank clerk compliments Cash's signature as "the finest he's ever refused". |

### 1. The idea
> **VIRGIL:** I want to open an account. For the gang. Proper. At the Lumbermen's Bank in Splinter. Not an H.T. bank.
> **CASH:** Outlaws don't have bank accounts.
> **VIRGIL:** That's why they're poor. *(beat)* I need two signatories. You and me.
> **CASH:** Why me?
> **VIRGIL:** *(smiling, which he never does)* Because you've got lovely handwriting, Cash. I saw it on the receipts.

### 2. The bank
- The Lumbermen's Bank: a small independent bank, the last in Splinter not owned by the H.T. The
  manager, **Mr. Warrick Strickland**, a careful man with a magnifying glass.
- Strickland lays out the signature card. Virgil watches Cash's hand.
  `[HABIT CHECK: refined (sign in his real hand, a fast elegant scrawl with a flourish under the C) / rough (print CASH CALLOWAY in capitals) | -5, witness chr_virgil; sets virgil_has_signature if refined]`
- If refined, Strickland, under the glass: "A very fine hand, sir. The C in particular. I've seen that
  C before, I think. On a... no. No, I couldn't have." Virgil, behind Cash, writes something in his
  pocket book.

### 3. The card

```choice
id: cq_virgil_2.card
prompt: "STRICKLAND: And a specimen signature for our records, sir? Your usual signature."
witnesses: [chr_virgil]
options:
  - key: a
    label: "Sign 'Cash Calloway'."
    tag: rough
    line: "(CASH signs 'Cash Calloway', slowly, in a hand that is trying very hard to be worse than it is.)"
    reply:
      - "STRICKLAND: (under the glass) Hm. Somebody's taught this hand to limp."
      - "VIRGIL: (lightly) He hurt his wrist."
      - "CASH: Robbing."
    effects: {cover: 0}
  - key: b
    label: "Sign with an X."
    line: "(CASH makes an X.)"
    reply:
      - "STRICKLAND: An X, sir? You wrote three lines on the form above it."
      - "CASH: I'm better at lines than letters."
      - "VIRGIL: (writing in his pocket book) He's better at lines than letters."
    effects: {cover: -2}
  - key: c
    label: "Make Virgil sign first."
    line: "CASH: After you, Virgil. Treasurer's privilege."
    reply:
      - "(Virgil signs: V. Stokes, a narrow clerk's copperplate, the hand of nine years in a Harrowgate bank.)"
      - "STRICKLAND: Oh, a Savings & Trust hand! We see a lot of those since the consolidation."
      - "VIRGIL: (stiffly) Yes."
      - "CASH: (seeing the pocket book, the column of notes) You've been keeping a column on me, Virgil."
      - "VIRGIL: (closing it) I keep a column on everyone. It's what I'm for."
    effects: {cover: 2, flags_set: [cash_saw_virgils_book]}
```

### 4. The column
- If `cash_saw_virgils_book`, the player can pickpocket the book on the ride home (pickpocket input
  while riding alongside). It reads:
  > *C.C. Signs receipts C.P.H. (Comet). Card case, silver, initials C.P.H.IV (poker, '88 — '93).
  > Knows double entry. Knows Savings & Trust filing order. Bites his lip at "Harrowgate". Rich?
  > Not rich. Why not rich? Find out what he's worth.*
- Cash can tear the page out (Virgil notices it's gone; his suspicion doesn't drop, but `virgil_suspects`
  can't rise above its current value this chapter) or put the book back (no effect). There is no way
  to stop Chapter 5. The player should feel that.

### Fail conditions
- None. Robbing the Lumbermen's Bank is possible but fails the part ("Virgil: 'That was OUR bank.'").

### Optional and ambient lines
- **STRICKLAND:** "We're the last independent bank in the Whisperpines, sir. We'd like to stay that way. Please don't rob us; we've nothing worth it."
- **VIRGIL** *(riding home)*: "A joint account, Cash. Think of it. Interest. Our own money making money while we sleep." **CASH:** "It doesn't feel like that." **VIRGIL:** "How would you know?"

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Signature Habit Check | -5 | |
| Calloway / X / Virgil first | 0 / -2 / +2 | |

### Rewards
- A real gang account at the Lumbermen's Bank: camp funds deposited here earn 2% per chapter (systems).
  After Chapter 5, the account is in Virgil's name only, and empty.

### Notes for builders
- The empty account is a small, sad readable in Chapter 6: a passbook showing one withdrawal, the full
  balance, dated the day of `ch5_one_last_job`.

---

## cq_virgil_3: Rainy Day

| Field | Value |
|---|---|
| Chapter | 7 (spared or handed to Bligh); 6 (killed) |
| Giver | none (spared: Virgil sends for Cash; handed over: Bligh; killed: found object) |
| Start | spared: a Grand Terminus boarding house; handed: the Territory Courthouse cells; killed: the sunken paddle steamer |
| Prerequisites | `ch6_settling_accounts` and `cq_virgil_2` |
| Window | Chapter 7 before `ch7_roll_call` (killed branch: Chapter 6 after `ch6_settling_accounts`) |
| Unlocks | Virgil's Ledger |
| Showcases | social, Trust, a straight scene |
| Length | 10 to 15 minutes |
| Reason to exist | The skim is a rainy-day fund. Every branch shows what it was for. |
| Best laugh | (spared) Virgil itemises his own betrayal and finds he's four dollars short. |

### Branch A: spared (`virgil_fate == spared`)
**[A narrow room over a laundry. VIRGIL, a clerk again in a borrowed collar, writing his testimony
for the Convention. A tin box on the table.]**

> **VIRGIL:** I've written down everything. Every payment. What Thaddeus offered. What he paid. *(He pushes a page across.)* Vice-President of Relocations. Eleven hundred a year and a desk. I never got the desk.
> **CASH:** Why are you testifying?
> **VIRGIL:** Because you spared me, and I can't work out the sum. *(beat)* A man spares you, there's a debt. I don't know how to carry it. So I'm paying it in the only currency I have. Facts.

- He opens the tin box: six years of four dollars. $1,248 (systems: exact sum from play). A note in
  the lid: *RAINY DAY.*

```choice
id: cq_virgil_3.rainy_day
prompt: "VIRGIL: (pushing the tin across) It's the gang's. All of it. Count it. I know you can't."
witnesses: []
options:
  - key: a
    label: "\"Keep it. It's your pension.\""
    tag: kind
    line: "CASH: Keep it. The Captain said it was your pension. She knew."
    reply:
      - "VIRGIL: (very still) She knew."
      - "CASH: Six years."
      - "VIRGIL: (putting his face in his hands; the only time he ever does) Then what was I hiding?"
    effects: {honor: 3, trust: 2, flags_set: [virgil_kept_pension]}
  - key: b
    label: "Take it to the Captain."
    line: "CASH: It goes back to the camp fund. You can give it to her yourself, after you testify."
    reply:
      - "VIRGIL: (nodding) After. Yes. That's... correct accounting."
      - "(He writes a receipt. It's the first receipt he's ever written to the gang.)"
    effects: {trust: 5, flags_set: [virgil_returns_skim]}
  - key: c
    label: "\"Put four dollars back.\""
    line: "CASH: Count it yourself. Put four dollars back. Then we're square."
    reply:
      - "VIRGIL: (counting, slowly; stopping) ...We're four dollars short."
      - "CASH: How?"
      - "VIRGIL: (the ghost of a smile) I don't know how. I never know how. (He takes four dollars out of his own pocket and puts them in.)"
    effects: {trust: 2, flags_set: [virgil_square]}
```

### Branch B: handed to Bligh (`virgil_fate == bligh`)
**[The Courthouse cells. VIRGIL behind bars, very neat. Marshal Bligh, outside, with her ledger.]**

> **BLIGH:** He's been helpful. Count one: conspiracy. Count two: receiving money from a railroad. Count three: he corrected my arithmetic on counts one and two. Noting it.
> **VIRGIL:** *(to Cash)* There's a tin box under the third board in the Mild Peril cookhouse. It's the gang's. Six years. I'd like the Captain to have it. I'd like her to know I kept a column.

- The choice is the same three options (a: tell Bligh it's his; b: give it to the Captain; c: "Put
  four dollars back": Bligh, unexpectedly, puts in four dollars from her own purse: "Count four:
  I don't like loose ends.").

### Branch C: killed (`virgil_fate == killed`)
- In the wreck, among Virgil's things, Cash finds the tin box and his pocket book. The last entry:
  > *C.C. is C.P.H. IV. Worth: forty million. Owed to me by the H.T.: nine years. Owed to me by him:
  > nothing. That's the problem. He never owed me anything, and he was kind anyway. I can't make
  > that balance.*
- No choice. Taking the box to the Captain: Trust +2. The Captain counts it and puts it in her coffee
  can without a word.

### Fail conditions
- None.

### Optional and ambient lines
- **VIRGIL** *(spared, at the Convention, in the witness box)*: "And four dollars. Every time. I'm sorry. Here." (canon gag)
- **BLIGH** *(to Cash, leaving the cells)*: "He asked me to tell you he kept an honest column. I said I'd tell you. I didn't say I'd agree."

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Keep / Captain / four back | +2 / +5 / +2 | +3 / 0 / 0 |
| Killed: tin to Captain | +2 | |

### Rewards
- Virgil's Ledger (readable). Camp fund gains the skim total in options b and c.

### Notes for builders
- The skim total is the running sum of `Sundries (V.S.)` across every robbery the player did, starting
  from a seeded backstory value of $1,008 (six years, rounded). Display it exactly.

---

# 9. Goldie Pike: "Exothermic"

**Theme:** Goldie trained as a chemist's assistant. She is the only member who'd be *thrilled* to
learn Cash had tutors. This questline is two chemists who can't say so, then can.
**Questline reward:** **Goldie's Recipe Book** (crafting: three new explosives: the Sparrow, a small
fast charge; the Bishop, a shaped charge; and the Big Bang, which is a big bang).
**In the Know variant (Hard Questions):** "Do you know what you could BUY? Do you know how much
NITROGLYCERIN—" Keeps the secret in exchange for a list. In any Goldie part after that, she hands Cash
a list (readable, growing each part: "1. Nitroglycerin, the good kind. 2. A laboratory. 3. A second
laboratory, for when the first one goes.").

## cq_goldie_1: Stumps

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | Goldie |
| Start | Buttermilk Valley, the Otterburn farm |
| Prerequisites | `ch2_greener_pastures` |
| Window | Chapter 2 |
| Unlocks | `cq_goldie_2` (Chapter 4) |
| Showcases | dynamite crafting and placement, physics, a farmer's gratitude |
| Length | 15 minutes |
| Reason to exist | Teaches charge sizing. Cash says "exothermic". |
| Best laugh | Goldie's recipe-style narration of each blast. |

### 1. The job
**[A struggling farm on the valley's edge. Forty oak stumps in a field. The farmer, MR. GILEAD
OTTERBURN, leaning on a mattock.]**

> **OTTERBURN:** H.T.'s land agent says if this field ain't ploughed by first frost, they'll call the note. Forty stumps. One man. One mule. One mattock.
> **GOLDIE:** *(beaming)* And one Goldie.

### 2. Stumps (crafting and physics)
- Goldie teaches charge sizing: stump size vs. stick count. Too little: the stump shrugs. Too much: the
  stump goes into orbit and comes down on Otterburn's barn. The player crafts and places charges on
  ten stumps (the rest Goldie does in a montage).
- Goldie narrates like a recipe: "Take one stick. Tamp it in, gently, like a bun in a tin. Light. Stand
  back. Further. No, further than that. Further than you think. There. Wait for it to rise."
- On the sixth stump, Cash, without thinking, explains why the bigger stump needs the charge set
  lower: "The reaction's exothermic; the gas wants the shortest path out, so you put it where the
  shortest path is through the roots."

```choice
id: cq_goldie_1.exothermic
prompt: "GOLDIE: (very slowly turning) You said 'exothermic'."
witnesses: [chr_goldie]
options:
  - key: a
    label: "\"Pratt said it.\""
    tag: blame
    line: "CASH: Pratt says it. All the time. I picked it up."
    reply:
      - "GOLDIE: Pratt says 'exothermic'?"
      - "CASH: Under E. Volume E."
      - "GOLDIE: (narrowing her eyes) Pratt thinks exothermic is a kind of Greek bath."
    effects: {cover: 5, loyalty: {chr_pratt: -1}}
  - key: b
    label: "\"What's it mean?\""
    tag: deflect
    line: "CASH: Is that what I said? What's it mean?"
    reply:
      - "GOLDIE: (delighted, explaining for two full minutes with gestures; then stopping) ...You knew. You knew all of that."
      - "CASH: I know now."
      - "GOLDIE: (grinning) Liar. Lovely liar. Light the next one."
    effects: {cover: -2}
  - key: c
    label: "Talk chemistry with her."
    tag: half_truth
    line: "CASH: Nitroglycerin in a diatomaceous carrier. Your sticks are sweating, by the way. You should turn the crates."
    reply:
      - "GOLDIE: (dropping her fuse; picking it up; staring) Nobody has ever told me to turn the crates."
      - "CASH: Every month. Or the nitro settles."
      - "GOLDIE: (overwhelmed, both hands on his face) WHERE have you BEEN all my LIFE?"
      - "GOLDIE: (then, quieter) Where've you been, Cash? Really?"
    effects: {cover: -5, loyalty: {chr_goldie: 2}, flags_set: [goldie_chem_talk]}
```

### 3. The last stump
- The fortieth stump is a monster: a three-hundred-year oak. Goldie hands Cash the plunger. "You size
  it." The player picks the charge (1 to 8 sticks). The physics decide. At 8, the stump lands on the
  H.T. land agent's buggy, which has just pulled up to "inspect progress" (honor 0; land agent
  unharmed, buggy flattened; Otterburn laughs until he cries).

### 4. Paid in pie
- Otterburn pays in pie and a jar of plum brandy. Goldie, on the ride back, says, "Exothermic," to
  herself, three times, happily.

### In the Know variant
If Goldie is In the Know (later replays): option c replies with "Do you know how much NITRO you could—"
and Cash: "I'll put it on the list." Goldie: "It's ON the list. It's ITEM ONE."

### Fail conditions
- Blow up the farmhouse: fails. Goldie: "That was a HOUSE, Cash. Houses are not stumps. Houses are where stumps go to retire."

### Optional and ambient lines
- **OTTERBURN'S MULE** looks at Goldie the whole time with deep concern.
- **GOLDIE** *(each blast)*: "Ooh, that one rose beautifully."

### Camp echoes (after completion)
- **OTTERBURN** *(pressing a jar of plum brandy on Cash)*: "Made it myself. It's eight months old." **CASH:** *(sniffing, before he can stop himself)* "Seven. And a wet spring." **OTTERBURN:** "...How in the—" **GOLDIE:** *(loudly)* "HE'S GOT A NOSE." (Cover -2 if Goldie isn't In the Know; 0 if she is, because she shouted first.)
- **GOLDIE** *(at camp, to everyone)*: "Forty stumps! Thirty-nine went up! One went DOWN, onto a land agent's buggy! Nobody hurt! It was the best day!"
- **CAPTAIN:** "Goldie, did you drop a stump on an H.T. land agent?" **GOLDIE:** "Cash did." **CAPTAIN:** *(beat)* "Step Five and a Half." **GANG:** *(flatly)* "Step Five and a Half."
- **GOLDIE** *(that night, alone, to Cash)*: "Turn the crates every month. Nobody ever told me that. I've been turning them since I was nineteen because I worked it out myself. You just KNEW it." *(beat)* "That's all. Goodnight. Don't smoke near me. I love you.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Pratt / meaning / chemistry | +5 / -2 / -5 | |
| Field cleared for Otterburn | | +5 |

### Rewards
- The Sparrow (small fast charge) recipe. Otterburn farm safe house.

### Notes for builders
- Charge-size physics should be the same dynamite system used in heists. Stump mass from a lookup.

---

## cq_goldie_2: The Good Stuff

| Field | Value |
|---|---|
| Chapter | 4 |
| Giver | Goldie |
| Start | Pickaxe, the Hollerhorn Assay & Chemical Co. warehouse |
| Prerequisites | `cq_goldie_1`, `ch4_pickaxe` |
| Window | Chapter 4, before `ch4_glory_hole` |
| Unlocks | `cq_goldie_3` (Chapter 7); the Bishop recipe |
| Showcases | stealth in a chemical store (fragile hazards), crafting |
| Length | 20 minutes |
| Reason to exist | Goldie wants real reagents for a shaped charge, the one she'll need in the Glory Hole. |
| Best laugh | Cash reading the chemical labels faster than she can, and both of them pretending he can't. |

### 1. The shopping list
> **GOLDIE:** I need four things from the assay warehouse. I wrote 'em down. *(The list: "1. The good stuff. 2. The other good stuff. 3. Glass. 4. Don't die.")*
> **CASH:** That's not a list.
> **GOLDIE:** It's a list for people who can't read chemistry. Which is everybody. *(beat)* Which is you. Right?
> **CASH:** Right.

### 2. The warehouse
- Night stealth. Fragile hazards: acid carboys, glass shelving, a cat. Shooting near the shelves is
  dangerous (spills cause fire or fumes). Two night watchmen.
- The reagents are unlabelled for plain folk, labelled in chemical names for chemists. Cash reads them
  as he passes. Goldie watches him do it.
  `[HABIT CHECK: refined (pick the right carboy by its label) / rough (pick the one Goldie points at) | -2 each, three times, witness chr_goldie]`
- The third reagent is on a top shelf. Climb. The cat follows.

### 3. The cat

```choice
id: cq_goldie_2.cat
prompt: "(The warehouse cat is sitting on the carboy of fuming acid you need. It is looking at you.)"
witnesses: [chr_goldie]
options:
  - key: a
    label: "Ask the cat nicely."
    tag: refined
    line: "CASH: (in French, softly) Excusez-moi, madame. Si vous permettez."
    reply:
      - "(The cat, astonished, moves.)"
      - "GOLDIE: (from below) Did you just ask a cat's PERMISSION in FRENCH?"
      - "CASH: It worked."
      - "GOLDIE: (to herself, almost tearful) He reads labels and he talks to cats in French. I'm going to explode."
    effects: {cover: -5}
  - key: b
    label: "Shoo it."
    tag: rough
    line: "CASH: Git."
    reply:
      - "(The cat, insulted, knocks a beaker off the shelf. It shatters. A watchman shouts.)"
      - "GOLDIE: That's not a big bang, Cash. You'll know a big bang. That was a small cat."
    effects: {cover: 1}
  - key: c
    label: "Take the cat too."
    tag: kind
    line: "(CASH tucks the cat under one arm and the carboy under the other.)"
    reply:
      - "GOLDIE: We're not stealing a cat."
      - "CASH: She's lonely. It's a chemical warehouse."
      - "(The cat comes to camp. Its name becomes Sulphur. It sleeps on the dynamite crates, which Goldie says is 'fine, probably'.)"
    effects: {flags_set: [camp_cat_sulphur]}
```

### 4. The Bishop
- At Frostbite Ridge, Goldie builds a shaped charge (the Bishop: "It points. Like a bishop. At sin.").
  Cash helps (crafting tutorial for shaped charges). As they work, Goldie says:
  > **GOLDIE:** You'd have made a good chemist.
  > **CASH:** I'd have made a lot of things.
  > **GOLDIE:** What stopped you?
  > **CASH:** *(beat)* People wanted me to be one thing.
  > **GOLDIE:** *(tamping the charge, gently)* Me too. My pa wanted me to marry the chemist. I wanted to BE the chemist. *(beat)* So I blew up his shop. *(beat)* By accident. Mostly.

### Fail conditions
- Cause a warehouse fire and leave Goldie in it: fail. (She gets out on her own; she's furious.)

### Optional and ambient lines
- **WATCHMAN** *(at the beaker smash)*: "Who's there? ...Cat? Is that you, cat? Are you doing chemistry again?"
- **GOLDIE** *(whispering)*: "Don't breathe the yellow one. Or the clear one. Breathe the air. The air's fine."

### Camp echoes (after completion)
- **SULPHUR** *(if taken; non-speaking)*: sleeps on the dynamite crates. Goldie turns the crates around her, gently, once a month.
- **GOLDIE** *(the next morning, in the powder tent, labelling everything in a neat chemist's hand)*: "I'm labelling. Properly. In case somebody who can read chemistry ever wants to help." *(She does not look at Cash.)*
- **WATCHMAN** *(in the Pickaxe saloon, telling the story)*: "Then the cat knocked a beaker over and I swear on my mother I heard somebody say 'excusez-moi'." **BARMAN:** "In Pickaxe?" **WATCHMAN:** "In PICKAXE."
- **HEN** *(to Cash, watching Goldie label)*: "She's writing it in a hand nobody here can read. Except one.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Label Habit Checks (x3) | -2 each | |
| French cat / shoo / take | -5 / +1 / 0 | |

### Rewards
- The Bishop (shaped charge) recipe. If built, it opens the vault-gallery shortcut in `ch4_glory_hole`
  even if Goldie was forbidden to test a charge in `ch4_hard_currency`.

### Notes for builders
- Sulphur the cat is a camp animal from Chapter 4 to the end (and does not die in any ending).

---

## cq_goldie_3: The Big Bang

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Goldie |
| Start | Grand Terminus, the Exposition grounds, the pyrotechnics shed |
| Prerequisites | `cq_goldie_2`, `ch7_the_big_city` |
| Window | Chapter 7, before `ch7_terminus_by_night` |
| Unlocks | the Big Bang recipe |
| Showcases | night infiltration, a fireworks set piece, Trust |
| Length | 20 minutes |
| Reason to exist | Goldie meets the Exposition's master of fireworks. Post-reveal, she finally asks Cash the chemistry question. |
| Best laugh | The pyrotechnist, horrified by Goldie, then recruiting her. |

### 1. The list
**[The Exposition grounds at dusk. GOLDIE, post-reveal, with a list on brown paper, much folded.]**

> **GOLDIE:** You know the list.
> **CASH:** I know the list.
> **GOLDIE:** *(unfolding it; it is very long)* I'm not going to ask for any of it. I wanted you to know I made it. Four years. Every time you said a word like "exothermic". *(beat)* Number one is still nitroglycerin. Number forty is "a friend who knows what I'm talking about". You can cross that one off.

### 2. The pyrotechnics shed
- The Exposition's fireworks are by **Maestro Fabrizio Lanzetta**, Master of Pyrotechnics. Goldie wants to see his shells. They sneak in during the
  rehearsal (the same rehearsal that becomes the battlefield in `ch7_terminus_by_night`).
- Lanzetta catches them. He sees Goldie's hands (two fingers missing). He sees her look at his shells.
  > **LANZETTA:** You have lost two fingers.
  > **GOLDIE:** And counted to eight ever since. It's very funny.
  > **LANZETTA:** *(showing his own hand: three fingers)* I count to seven. *(beat)* Come. I'll show you the star shells.

### 3. The chemistry

```choice
id: cq_goldie_3.question
prompt: "GOLDIE: (holding a star shell) Cash. Tell me the colours. The chemistry. All of it. Like you would've told your tutors. Don't hide it."
witnesses: [chr_goldie]
options:
  - key: a
    label: "Tell her everything."
    tag: kind
    line: "CASH: Strontium for red. Barium for green. Copper for blue, and blue's the hard one, nobody gets blue right, because copper burns out before it's—"
    reply:
      - "LANZETTA: (interrupting, furious and delighted) —before it's bright! YES! Nobody gets blue!"
      - "GOLDIE: (both hands on her mouth, tears in her eyes) Keep going. Keep going."
      - "(They talk for twenty minutes. The player can skip. Lanzetta offers Goldie a job. Goldie says she'll think about it, which means yes.)"
    effects: {trust: 8, loyalty: {chr_goldie: 2}, flags_set: [goldie_lanzetta_job]}
  - key: b
    label: "\"You tell me.\""
    line: "CASH: You tell me. You know more than my tutors ever did."
    reply:
      - "GOLDIE: (stopping) ...Do I?"
      - "CASH: My tutors never blew up anything. You've blown up everything."
      - "GOLDIE: (puffing up, then explaining the colours, wrong in two places, right in five; Lanzetta corrects the two, gently)"
    effects: {trust: 5}
  - key: c
    label: "Make blue."
    line: "CASH: Nobody gets blue right. Let's get blue right. Tonight."
    reply:
      - "(A crafting scene: Goldie, Cash and Lanzetta at the bench. If the player completes the mix, the shell goes up over the city at midnight: a perfect, impossible blue.)"
      - "GOLDIE: (watching it burst) That's not a big bang. (beat) That's a beautiful bang."
    effects: {trust: 8, flags_set: [goldie_blue_shell]}
```

### 4. The Big Bang
- Lanzetta gives Goldie his recipe for the Exposition's finale shell: the **Big Bang**. Goldie uses it
  in `ch7_through_the_wall` if the player lets her blow the wall (writers of Ch7: optional colour
  note: the explosion is blue if `goldie_blue_shell`).

### Fail conditions
- Ironside patrol finds them (if the player is loud): fight. The shed must not catch fire (it will
  explode the rehearsal early: fail).

### Optional and ambient lines
- **LANZETTA** *(to Cash)*: "And you, signore? You lost no fingers." **CASH:** "I was careful." **LANZETTA:** "Careful is for bankers." **GOLDIE:** "He is one. Sort of. Long story."
- **GOLDIE** *(walking home)*: "Number forty. Crossed off."

### Camp echoes (after completion)
- **LANZETTA** *(to Goldie, at the door)*: "After the Convention, signorina, I am in Second Thoughts for the summer fair. Come. Bring your fingers. All eight."
- **GOLDIE** *(walking back along the canal, quietly, for her)*: "Strontium red. Barium green. Copper blue." *(beat)* "Copper blue, Cash. Nobody gets blue."
- **NELL** *(meeting them at the canal)*: "Was that you? The blue one over the city? Everybody on the docks stopped. A man fell in." **GOLDIE:** "Was it a big bang?" **NELL:** "It was a QUIET bang. It was the quietest bang I ever saw." **GOLDIE:** *(enormously pleased)* "That's the hardest kind."
- Post-part Goldie bark set (Ch7 and epilogue): "Little stick for the lock, big stick for the feelings, blue stick for the friends.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Everything / you tell me / blue | +8 / +5 / +8 | |

### Rewards
- The Big Bang recipe. In the epilogue (any ending), Goldie is Lanzetta's apprentice and the Second
  Thoughts fireworks are blue.

### Notes for builders
- The "list" is a readable: 40 items. Item 40 is crossed out in this part.

---

# 10. "Lucky" Rufus Bell: "Available to Misfortune"

**Theme:** Rufus is the one man in the Territory with no secret, and the gang finds this suspicious.
Every chapter something terrible happens to him off-screen and he reports it cheerfully. This
questline puts Cash on-screen for three of them, and lets the optimism be the point.
**Questline reward:** **Rufus's Horseshoe** (worn on the saddle; once per chapter, a killing shot
against Cash misses, with a Rufus bark from wherever he is: "That one was mine! You're welcome!").
**In the Know variant (Hard Questions):** "Huh! Well. That's lucky." Forgets about it within the hour.
Actually forgets. Cover returns to 50 but he's not In the Know any more by next chapter. In any Rufus
part, if he was In the Know earlier, he says one line that almost remembers ("Didn't you tell me
something once? Something big? ...Was it about geese?").

## cq_rufus_1: The Goose

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Rufus |
| Start | Coyote Elbow camp; the Brindle homestead on Coyote Creek |
| Prerequisites | `ch1_where_have_you_been` |
| Window | Chapter 1 |
| Unlocks | `cq_rufus_2` (Chapter 3) |
| Showcases | an animal antagonist, physics comedy, honor |
| Length | 15 minutes |
| Reason to exist | Introduces Rufus's luck as a mechanic: things go wrong around him, physically. |
| Best laugh | The goose's brother. |

### 1. The bite
**[Camp. RUFUS, cheerfully bandaging his own hand.]**

> **RUFUS:** Got bit by a goose. Not a mean goose. Just a goose doing its job.
> **CASH:** What job?
> **RUFUS:** Guarding the Brindle place. I went over to buy eggs and it chased me into the creek. *(beat)* Then the creek had a snapping turtle in it. Then I climbed a fence and the fence fell down. Then it was raining. *(beaming)* Didn't get struck by lightning, though! Lucky.
> **CASH:** Did you get the eggs?
> **RUFUS:** I did not get the eggs. Dee needs eggs. Come with me, Cash? You're lucky. The goose won't bite a lucky man.

### 2. The Brindle place
- A small homestead. The widow **Mrs. Tamsin Brindle** sells eggs. Her goose, **Admiral**, guards the
  yard. Admiral is a physics-driven animal enemy: fast, flapping, knocks hats off, can't be shot
  (the game won't let the player target him: "That's a goose."). The objective is to get from the gate
  to the henhouse and back with a dozen eggs, unbroken (fragile carry: running jostles).
- Everything that can go wrong around Rufus does: the gate swings into him; a bucket falls; the
  windmill turns at the wrong moment. The player can use Rufus as a decoy (the goose always prefers
  Rufus).
  - **RUFUS** *(being chased in circles)*: "Go, Cash! I've got him! He's got me! We've got each other!"

### 3. The second goose
- With the eggs, Cash turns. There is a second goose in the gate. It is larger.
  > **MRS. BRINDLE:** *(from the porch)* That's Admiral's brother. Commodore.
  > **RUFUS:** I knew there was a family resemblance. Around the beak.

```choice
id: cq_rufus_1.commodore
prompt: "(Commodore is in the gate. Rufus is up a tree. You have twelve eggs.)"
witnesses: [chr_rufus]
options:
  - key: a
    label: "Bow to the goose."
    tag: refined
    line: "(CASH, holding the eggs, bows to the goose. A short, correct bow. As to an admiral.)"
    reply:
      - "(Commodore stops. Considers. Steps aside.)"
      - "RUFUS: (from the tree) What did you DO?"
      - "CASH: Showed him some respect."
      - "MRS. BRINDLE: (impressed) He only does that for the minister."
      - "RUFUS: (climbing down, thoughtful) I never once thought of bowing to a goose. That's the difference between us, Cash. You think of things."
    effects: {cover: -2, loyalty: {chr_rufus: 1}}
  - key: b
    label: "Run for it."
    tag: rough
    line: "(CASH runs.)"
    reply:
      - "(The eggs are physics. The goose is physics. Some eggs survive. Systems: count them.)"
      - "RUFUS: (cheering) That's the spirit! Four eggs! FOUR!"
    effects: {cover: 1}
  - key: c
    label: "Give Rufus the eggs."
    tag: kind
    line: "CASH: Rufus. Catch. (He tosses the basket up into the tree.)"
    reply:
      - "(Rufus catches it. The branch breaks. Rufus lands in the water trough with twelve eggs held perfectly above his head, unbroken.)"
      - "RUFUS: (from the trough, dripping, delighted) Twelve! I'm wet, but TWELVE!"
      - "MRS. BRINDLE: (to Cash) Your friend's the luckiest unlucky man I ever saw."
    effects: {honor: 1, loyalty: {chr_rufus: 2}, flags_set: [rufus_twelve_eggs]}
```

### 4. The fence
- Mrs. Brindle's fence is the one Rufus knocked down. Rufus wants to fix it before they go. Fixing it
  is a short construction interaction (hammer, posts). Cash has never used a hammer. He holds it
  correctly by accident (he watched a carpenter at the Hall). Rufus doesn't notice. Rufus notices
  nothing; he's too busy being happy that the fence is going back up.
  > **RUFUS:** You know what I like about fences? You knock 'em down, you can put 'em back. Most things you can't.
- Fixing it: honor +2. Mrs. Brindle gives them an extra egg "for the luck".

### Fail conditions
- Harm Mrs. Brindle or her geese: impossible (geese are untargetable; Mrs. Brindle is protected).

### Optional and ambient lines
- **RUFUS** *(walking back)*: "Lightning never strikes twice, they say. They're wrong, but it's nice that they say it."
- **DEE** *(receiving the eggs)*: "Thirteen? Who gives thirteen?" **RUFUS:** "Lucky people!"

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Bow / run / toss | -2 / +1 / 0 | 0 / 0 / +1 |
| Fix the fence | | +2 |

### Rewards
- Eggs for Dee (camp breakfast buff). The Brindle place sells eggs at a discount from now on.

### Notes for builders
- Admiral and Commodore are non-targetable animal enemies with a "harass" AI. Reuse them anywhere a
  farm needs a guard animal.

---

## cq_rufus_2: A Lucky Charm

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Rufus |
| Start | Splinter; Dr. Lucan Quell's tonic wagon (see activities.md) |
| Prerequisites | `cq_rufus_1`, `ch3_splinter` |
| Window | Chapter 3 |
| Unlocks | `cq_rufus_3` (Chapter 6, exile) |
| Showcases | a con exposed, a chase, honor |
| Length | 15 minutes |
| Reason to exist | Rufus spends his share on a lucky charm. It's a fraud. Cash has to decide whether to tell him. |
| Best laugh | The charm works. Sort of. |

### 1. The purchase
**[Splinter's main street. RUFUS, wearing a rabbit's foot, a horseshoe, a four-leaf clover in a glass
locket, and a small brass bell.]**

> **RUFUS:** Dr. Quell's Guaranteed Fortune Set. Eleven dollars. My whole share.
> **CASH:** What does the bell do?
> **RUFUS:** Lets the luck know where I am.

- **Dr. Lucan Quell** (the tonic seller; full details in activities.md) has sold Rufus the set with a
  printed guarantee: "Or Your Money Back, Should Misfortune Occur Within Seven Days."
- Over the next hour of free roam (a scripted chain), misfortune occurs: a mule kicks Rufus, a roof
  slate falls, and a log rolls off a wagon and chases him down the street (physics).

### 2. The guarantee
- Rufus, battered and cheerful, wants to claim his money back. "It's in writing." Quell's wagon is
  leaving town, fast.
- Chase the wagon (horse). Quell throws tonic bottles behind him (each a small comic hazard: one
  makes Biscuit sneeze, one smokes purple, one is just a bottle).
- Catch him. Quell is very calm about it.

> **QUELL:** The guarantee, sir, covers misfortune. Has Mr. Bell suffered misfortune?
> **RUFUS:** A mule, a slate and a log!
> **QUELL:** And yet he stands before us, unbroken. That, sir, is not misfortune. That is *fortune*, narrowly applied. The set is working perfectly.
> **RUFUS:** *(thinking about it)* ...Huh.

### 3. The truth

```choice
id: cq_rufus_2.charm
prompt: "RUFUS: (to Cash, hopeful) Is he right? Is it working?"
witnesses: [chr_rufus]
options:
  - key: a
    label: "\"It's a fraud, Rufus.\""
    line: "CASH: It's a rabbit's foot and a church bell, Rufus. He'd sell you the wind. Get your money back."
    reply:
      - "RUFUS: (looking at the charms; then at Quell; then at Cash) ...Yeah. I knew that. I think I knew that."
      - "QUELL: (sighing, counting out eleven dollars) Refund, less a dollar for the bell. The bell is real."
      - "RUFUS: (keeping the bell, quietly) I'll keep the bell."
    effects: {honor: 2, money_usd: 0, loyalty: {chr_rufus: 1}}
  - key: b
    label: "\"It's working.\""
    tag: kind
    line: "CASH: A mule, a slate and a log, and you're standing. It's working."
    reply:
      - "RUFUS: (lighting up like a lamp) IT'S WORKING!"
      - "QUELL: (to Cash, quietly, with real respect) You're a better salesman than I am, sir."
      - "CASH: I'm not selling anything."
      - "QUELL: That's why you're better."
    effects: {honor: 0, loyalty: {chr_rufus: 2}, flags_set: [rufus_keeps_charms]}
  - key: c
    label: "Out-talk Quell."
    tag: refined
    line: "CASH: (to Quell) Your guarantee says 'should misfortune occur'. Subjunctive. Not 'should he die'. A mule is a misfortune under any construction a court would recognise. Refund him or I'll read your contract to a judge."
    reply:
      - "QUELL: (staring) Who taught you the subjunctive?"
      - "RUFUS: (equally staring) What's a subjunctive?"
      - "CASH: (beat) A kind of mule."
      - "QUELL: (paying in full, eleven dollars) Take it. Take the bell. Never come to my wagon again. You frighten me."
    effects: {cover: -2, honor: 1, money_usd: 0, loyalty: {chr_rufus: 1}}
```

### 4. The ride back
- If `rufus_keeps_charms`: for the rest of the game Rufus wears the full set, jingling. In
  `ch4_avalanche_season`, he says, dug out: "See? The bell. You heard the bell." (Writers of Ch4:
  optional variant.)
- In every branch, riding home, Rufus says:
  > **RUFUS:** Thing is, Cash, I don't need it to work. I just like having something to look forward to. Every morning I think, today might be the day it works. *(beat)* That's lucky, isn't it? Having that?

### Fail conditions
- None. Shooting Quell is possible and fails the part (honor -5; Rufus: "He was just selling stuff, Cash!").

### Optional and ambient lines
- **QUELL** *(shouting from the wagon)*: "Every bottle a remedy! Every remedy a bottle!"
- **RUFUS** *(jingling)*: "Can you hear the luck? That's it. That's the luck."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Fraud / working / subjunctive | 0 / 0 / -2 | +2 / 0 / +1 |

### Rewards
- Rufus's Horseshoe (from the set; he gives it to Cash: "You hold onto this one. You need it more. You've got that face.").

### Notes for builders
- Quell and his wagon are the activities.md tonic seller; this part introduces him in Chapter 3.

---

## cq_rufus_3: Nothing to Hide

| Field | Value |
|---|---|
| Chapter | 6 (exile) |
| Giver | Rufus (he comes to find Cash, and gets lost) |
| Start | Mudcat Bayou, a sinking skiff in a gator channel |
| Prerequisites | `cq_rufus_2`, `ch6_crawdad_landing`; before `ch6_the_vote` |
| Window | Chapter 6, exile |
| Unlocks | Rufus's barks for the vote |
| Showcases | boat rescue, gators, Trust, a straight beat |
| Length | 15 minutes |
| Reason to exist | Rufus has forgotten the reveal was bad. He rowed out to tell Cash something lucky. |
| Best laugh | Rufus being saved from a gator and asking if Cash wants to hear the good news first. |

### 1. A bell in the swamp
- Free roam near Crawdad Landing. A small brass bell rings somewhere in the channels (Rufus's charm,
  if kept; otherwise he's shouting "CASH! IT'S RUFUS! I'M IN A BOAT! THE BOAT'S IN A GATOR!").
- Pole the skiff to him. Rufus is standing on a half-sunk skiff, holding an oar like a bat. Three
  gators. Boat combat and rescue (shoot the water to scare gators; pull him aboard).

### 2. The good news
> **RUFUS:** *(soaked, aboard, beaming)* Cash! Good news first or bad news first?
> **CASH:** What's the bad news?
> **RUFUS:** I got lost for two days and a heron stole my hat.
> **CASH:** What's the good news?
> **RUFUS:** I found you! *(beat)* And the Captain's been reading the H.T. newspaper every night. The bits about you. Out loud. To nobody. *(beat)* That's good news, isn't it? Hen says it is. Hen says she never reads anything out loud unless she means it.

### 3. Rufus's question
**[Poling back through the cypress. Quiet. This plays straight.]**

> **RUFUS:** Is it true? You're rich?
> **CASH:** It's true.
> **RUFUS:** How rich?
> **CASH:** Forty million dollars.
> **RUFUS:** *(a long silence)* ...Huh. *(beat)* Does it help?
> **CASH:** What?
> **RUFUS:** Being rich. With the bad luck. Does it help?

```choice
id: cq_rufus_3.does_it_help
prompt: "RUFUS: Does it help? Being rich?"
witnesses: [chr_rufus]
options:
  - key: a
    label: "\"No.\""
    tag: kind
    line: "CASH: No. I was never unlucky. I was just unhappy. Money's good for luck. It's no good for the other thing."
    reply:
      - "RUFUS: (nodding slowly) I'm the other way round. Unlucky, but happy."
      - "CASH: How?"
      - "RUFUS: I dunno. (He looks at the water, the trees, the heron that has his hat.) Nothing's ever gone right enough for me to have anything to lose. So I just like stuff."
    effects: {trust: 5, flags_set: [rufus_unlucky_happy]}
  - key: b
    label: "\"Want some?\""
    line: "CASH: Want some? I could fix your luck. A house. A horse that doesn't bite."
    reply:
      - "RUFUS: (thinking hard) A horse that doesn't bite."
      - "CASH: The best."
      - "RUFUS: (shaking his head) Nah. I'd only get bit by something else. Something worse. A rich man's goose. (beat) Thanks, though. That's nice of you. You were always nice. That part wasn't fake, right?"
      - "CASH: That part wasn't fake."
    effects: {trust: 5}
  - key: c
    label: "\"Ask me something else.\""
    tag: deflect
    line: "CASH: Ask me something else, Rufus."
    reply:
      - "RUFUS: Okay. (beat) Did you ever get struck by lightning?"
      - "CASH: No."
      - "RUFUS: (delighted) Then I've got something you haven't got! Twice!"
    effects: {trust: 2}
```

### 4. The forgetting
- If Rufus was **In the Know** before the reveal (Hard Questions), he adds, frowning: "Didn't you tell
  me this once? In the snow? I remember the snow... I remember being happy about something..." *(beat)*
  "Was it about geese?" **CASH:** "It was about geese." **RUFUS:** "I knew it."
- At the dock, the heron is standing on a post, wearing Rufus's hat. Shooting the hat off it without
  harming the heron (a precision shot) returns the hat. Rufus: "LUCKY!"

### Fail conditions
- Rufus is taken by a gator: retry. (He survives regardless in the story. Of course he does.)

### Optional and ambient lines
- **RUFUS** *(as they pole)*: "Everybody here's hiding something. Except me. I told you that in the snow. Did I tell you in the snow?"
- **CORNY** *(meeting them at the dock)*: "Mr. Bell." **RUFUS:** "Corny! You're a Plunkett! Isn't that lucky?" **CORNY:** "...Certainly."

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Rescue Rufus | +2 | +2 |
| No / want some / something else | +5 / +5 / +2 | |
| Hat shot back, heron unharmed | | +1 |

### Rewards
- Rufus's vote line in `ch6_the_vote` (writers of Ch6, optional): "I vote yes. He saved me from a gator and a heron. That's two. Nobody's ever saved me from two."

### Notes for builders
- Rufus is always found alive regardless of player failure; the rescue gameplay can fail and restart.

---

# 11. Amos and Absalom Hart: "Verse Unknown"

**Theme:** the twins have been writing "The Ballad of Cash Calloway" for two years. It is wildly
inaccurate and gets a new verse each chapter (lyrics in `jokes.md`). This questline is the research
trips behind three verses, and the rewrite after the reveal. They share one questline because they
share everything except an opinion.
**Questline reward:** **The Ballad, Annotated** (song sheet collectible with every verse and the twins'
margin arguments) and a camp performance on demand.
**In the Know variant (Hard Questions, as a pair):** they immediately write a verse about it, then
realise they can't sing it, then sing it very quietly at every campfire as "an instrumental". In any
twins part after that, the "instrumental" plays under the scene; if a gang member asks what it is,
Amos says "Verse nine," Absalom says "There's no verse nine," and they both glare at Cash.

## cq_twins_1: Research

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | Amos and Absalom |
| Start | Applejack Orchard; the Humble Pie Harvest Fair bandstand |
| Prerequisites | `ch2_humble_pie` |
| Window | Chapter 2, before `ch2_harvest_ball` |
| Unlocks | `cq_twins_2` (Chapter 4) |
| Showcases | music minigame (rhythm), social, Cover |
| Length | 15 minutes |
| Reason to exist | The twins need a rhyme and a rival. Cash knows too much about music. |
| Best laugh | The rival band's song about Cash is more accurate than the twins'. |

### 1. The problem
**[The orchard. AMOS with fiddle, ABSALOM with harmonica, sitting back to back on a cider barrel,
glaring in opposite directions.]**

> **AMOS:** We need a rhyme for "Buttermilk".
> **ABSALOM:** There isn't one.
> **AMOS:** There's "but her silk".
> **ABSALOM:** That's three words.
> **AMOS:** That's why it's a ballad.
> **AMOS & ABSALOM:** *(turning to Cash)* You're from somewhere. What happens in Buttermilk Valley?

`[HABIT CHECK: refined ("The Harvest Ball. Waltzes, then a cotillion, then the fireworks at eleven.") / rough ("Cows.") | -2, witnesses chr_amos, chr_absalom]`

### 2. The rival
- At the Humble Pie fair, a rival trio, **the Larkspur Family Singers** (**Mrs. Bathilda Larkspur** and her sons
  **Wilmer and Linford Larkspur**), sing a song about the Grim Particulars,
  "The Robbers of the Rail", which is selling broadsides at a penny a sheet. It is catchy, and has a
  verse about "the tall one with the gentleman's air".
- The twins are outraged. They challenge the Larkspurs to a fiddle-and-harmonica contest at the
  bandstand. Cash is drafted to play the spoons.
- **Rhythm minigame:** three rounds. Cash keeps time on the spoons. If the player plays perfectly,
  Cash also adds the off-beat syncopation of a ballroom polka by reflex.
  `[HABIT CHECK: refined (play a perfect polka off-beat) / rough (just bang on the beat) | -2, witnesses chr_amos, chr_absalom]`

### 3. The verdict

```choice
id: cq_twins_1.verse
prompt: "MRS. LARKSPUR: (after the contest) The tall one in our song. 'The gentleman's air.' Is that you, sir? Folks say it's you."
witnesses: [chr_amos, chr_absalom]
options:
  - key: a
    label: "\"Never met him.\""
    tag: blame
    line: "CASH: Never met him. Sounds like a Prussian."
    reply:
      - "AMOS: (scribbling) Prussian."
      - "ABSALOM: Rhymes with nothing."
      - "AMOS: Rhymes with 'Russian'."
      - "ABSALOM: That's a different country."
      - "AMOS: It's a ballad, Absalom."
    effects: {cover: 5, flags_set: [ballad_prussian]}
  - key: b
    label: "\"That's me. The air.\""
    tag: half_truth
    line: "CASH: That's me. I've got an air. It's from... the air. Out here. On the plains."
    reply:
      - "MRS. LARKSPUR: (squinting) It's not a plains air, sir. It's a drawing-room air."
      - "ABSALOM: (to Amos, low) She's right, you know."
      - "AMOS: (to Absalom, low) Don't."
    effects: {cover: -5}
  - key: c
    label: "Buy all their broadsides."
    line: "CASH: (to Mrs. Larkspur) How many sheets do you have left? I'll take them all."
    reply:
      - "MRS. LARKSPUR: Two hundred."
      - "CASH: (he has no money) ...Amos. Have you got two dollars?"
      - "AMOS & ABSALOM: (together, appalled) You want us to buy THEIR song?"
      - "CASH: I want nobody else to."
      - "(The twins pay, furious. They burn the broadsides that night. It's the warmest the camp's been all week.)"
    effects: {cover: 2, money_usd: 0, flags_set: [larkspur_burned]}
```

### 4. Verse two
- At camp, the twins debut verse two (`joke_ballad_2`): "He robbed a great house where the silver was
  kept, / and the lady of the manor just stood there and wept." If `ballad_prussian`, an extra line
  follows: "...and some say he's Prussian, though nobody knows / (Amos: 'It doesn't rhyme.' Absalom:
  'Neither do Prussians.')."

### Fail conditions
- Lose the contest: no fail; the twins blame each other for a day.

### Optional and ambient lines
- **MRS. LARKSPUR** *(to her sons)*: "Wilmer, the harmony. Linford, the other harmony. Boys, there are only so many harmonies."
- **ABSALOM** *(to Amos)*: "You played flat." **AMOS:** "You played harmonica."

### Camp echoes (after completion)
- **AMOS** *(at camp, tuning)*: "The Larkspurs rhymed 'gentleman's air' with 'rides like he's there'." **ABSALOM:** "That's not even a rhyme. That's a mood." **AMOS:** "It sold two hundred copies." **ABSALOM:** "We bought them." **AMOS:** "That's still a sale, Absalom."
- **WILMER LARKSPUR** *(next time the gang passes a fair)*: "Hart Brothers! Rematch?" **LINFORD LARKSPUR:** "Bring the spoon man!" **ABSALOM:** *(muttering)* "He's not a spoon man. He's OUR spoon man."
- **LETTIE** *(after verse two)*: "'The lady of the manor just stood there and wept.' Who wept?" **ABSALOM:** "The lady." **LETTIE:** "Which lady?" **AMOS:** "It's a BALLAD, Lettie, there's always a lady."
- **CASH** *(if the spoons were played well, to himself, putting them away)*: "...Polka." (Tiny slip -2 only if Pip hears; Pip then plays the spoons for a week.)

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Ball knowledge / polka Habit Checks | -2 / -2 | |
| Prussian / the air / buy the sheets | +5 / -5 / +2 | |

### Rewards
- Ballad verse 2 (song sheet). Spoons (Cash's camp instrument; he can join campfire songs).

### Notes for builders
- The Larkspurs perform at fairs across the map afterwards; their song gains verses that are more
  accurate than the twins' (a running background gag; see Notes in Part 2).

---

## cq_twins_2: The Fiddle String

| Field | Value |
|---|---|
| Chapter | 4 |
| Giver | Amos (Absalom refuses to be involved, and is involved) |
| Start | Frostbite Ridge; the Pickaxe music shop and the Glory Hole Mine's company bandroom |
| Prerequisites | `cq_twins_1`, `ch4_pickaxe` |
| Window | Chapter 4, before `ch4_glory_hole` |
| Unlocks | `cq_twins_3` (Chapter 7) |
| Showcases | small heist, music, Cover |
| Length | 15 minutes |
| Reason to exist | Amos breaks his E string in the cold. The only E string in Pickaxe is in the mine's brass band room. |
| Best laugh | Cash tuning the fiddle by ear, perfectly, in front of both of them. |

### 1. The snap
**[Frostbite Ridge. A string snaps with a sound like a gunshot. Three gang members draw.]**

> **AMOS:** *(staring at the fiddle)* My E string.
> **ABSALOM:** *(delighted)* Your E string!
> **AMOS:** There's no E string in the whole of the Hollerhorns, Absalom. I can't play verse four without an E.
> **ABSALOM:** I can.
> **AMOS:** You play a HARMONICA. A harmonica has no strings. That's not a virtue, it's a deficiency.

### 2. The bandroom
- The Pickaxe music shop has no E strings (its owner, **Mr. Dorian Kell**, sold the last one to the
  Glory Hole Mine's company brass band, whose fiddler is the mine manager's nephew). The band room is
  in the mine offices: a small night burglary (two guards, a piano, a sleeping nephew).
- Absalom comes along "to make sure you don't get the wrong string". Inside, the band's sheet music is
  on the stand: a march titled *The Harrowgate Quadrille, Arranged for Mine Band*. Cash, seeing it,
  hums the next bar without thinking.
  `[HABIT CHECK: refined (hum the whole melody) / rough (keep quiet) | -5, witness chr_absalom]`
  - Refined: **ABSALOM:** "You know this." **CASH:** "Everybody knows this." **ABSALOM:** "Nobody
    knows this. It's on the sheet music as 'rarely performed'."

### 3. Tuning
- Back at camp, Amos fits the string. It won't hold pitch in the cold. Cash, without looking, tunes it
  by ear to a perfect A, then the E, then the others, in about eight seconds.

```choice
id: cq_twins_2.tuning
prompt: "AMOS: (holding the fiddle that Cash has just tuned perfectly) ...How."
witnesses: [chr_amos, chr_absalom]
options:
  - key: a
    label: "\"Lucky ear.\""
    tag: deflect
    line: "CASH: Lucky ear. Ask Rufus. It's contagious."
    reply:
      - "ABSALOM: Rufus can't hear anything. He got struck by lightning."
      - "CASH: Twice. So I got the luck."
      - "AMOS: (playing a scale; it's perfect; he looks sick about it) I hate this."
    effects: {cover: 0}
  - key: b
    label: "\"I had lessons.\""
    tag: half_truth
    line: "CASH: I had lessons. When I was a kid. A woman in our town taught everyone."
    reply:
      - "AMOS: (suspicious) What town?"
      - "CASH: A small one."
      - "ABSALOM: What was her name?"
      - "CASH: (beat; the real name of his violin tutor arrives in his mouth and he swallows it) ...Mrs. Fiddle."
      - "AMOS & ABSALOM: (together) MRS. FIDDLE."
    effects: {cover: -2}
  - key: c
    label: "Play it."
    tag: refined
    line: "(CASH takes the fiddle and plays verse one of the Ballad, properly, with ornaments the twins have never heard.)"
    reply:
      - "(Silence at the fire. The whole gang is looking.)"
      - "ABSALOM: (very quietly) That's our song."
      - "AMOS: (even more quietly) That's our song played right."
      - "CAPTAIN: (from across the fire) Well. Step... whatever. Do it again."
    effects: {cover: -10, loyalty: {chr_amos: 1, chr_absalom: 1}, flags_set: [cash_played_ballad]}
```

### 4. Verse four
- The twins play verse four (`joke_ballad_4`). If `cash_played_ballad`, Amos plays it better than he
  ever has, and won't say why. Absalom, later, alone with Cash: "Teach him that ornament. The little
  turn. Don't tell him I asked." (Sets `absalom_asked_ornament`, used in Part 3.)

### Fail conditions
- Wake the nephew and he sounds the mine whistle: chase; not a fail.

### Optional and ambient lines
- **KELL** *(music shop)*: "E strings? In winter? Son, an E string's rarer than a sober miner."
- **ABSALOM** *(in the bandroom)*: "Look at all these instruments. All this brass. And not one decent harmonica." **CASH:** "There's a harmonica." **ABSALOM:** "I said decent."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Quadrille Habit Check | -5 | |
| Lucky ear / lessons / play | 0 / -2 / -10 | |
| Leave payment for the string | | +1 |

### Rewards
- Verse 4 sheet. If `cash_played_ballad`: Cash can play the fiddle at camp (fiddle songs raise gang
  morale, and lower Cover by 1 if he plays too well; systems pick a "badly" toggle).

### Notes for builders
- The Larkspurs' song gains a verse this chapter (heard at the Pickaxe saloon): "...and the tall one can
  fiddle like a man who's been taught." (Cover 0; ambient.)

---

## cq_twins_3: The Rewrite

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Amos and Absalom |
| Start | Grand Terminus, a music hall dressing room (the Variety Palace) |
| Prerequisites | `cq_twins_2`, `ch6_the_vote` (gang accepted Cash) |
| Window | Chapter 7, before `ch7_roll_call` (moves to the epilogue if missed) |
| Unlocks | the final verse (`joke_ballad_7`) and the Annotated Ballad |
| Showcases | stage performance, music minigame, Trust |
| Length | 20 minutes |
| Reason to exist | After the reveal, the twins must rewrite the whole song. They need the truth. All of it. For the rhyme scheme. |
| Best laugh | The twins interviewing Cash like a pair of very angry biographers. |

### 1. The interview
**[A dressing room under the Variety Palace stage. The twins have booked a slot on the bill: "THE HART
BROTHERS: THE BALLAD OF THE HARROWGATE HEIR (NEW, ACCURATE)". They have pencils. They have Cash in a
chair.]**

> **AMOS:** Full name.
> **CASH:** Cornelius Phineas Harrowgate the Fourth.
> **ABSALOM:** *(writing)* That's eleven syllables.
> **AMOS:** It's twelve with "the".
> **ABSALOM:** It doesn't SCAN, Cash.
> **CASH:** I'm sorry.
> **AMOS:** Where were you born?
> **CASH:** Harrowgate Hall.
> **ABSALOM:** Rhymes with "small".
> **AMOS:** It's ninety-six rooms.
> **ABSALOM:** Ironically.

- The interview continues as a short choice-driven Q&A (three questions; each answer adds a line the
  twins will sing). The last question:

```choice
id: cq_twins_3.last_question
prompt: "AMOS & ABSALOM: (together) Why'd you run?"
witnesses: [chr_amos, chr_absalom]
options:
  - key: a
    label: "\"To have fun.\""
    line: "CASH: I wanted to have fun. That's all. That's the whole reason. It's not a good one."
    reply:
      - "ABSALOM: (writing) 'He wanted to have fun.' (beat) That's a good line, actually."
      - "AMOS: It's a terrible line."
      - "ABSALOM: It's true. True lines are terrible. That's how you know."
    effects: {trust: 5, flags_set: [ballad_fun]}
  - key: b
    label: "\"To find you lot.\""
    tag: kind
    line: "CASH: I didn't know it then. But I was running to find you lot."
    reply:
      - "AMOS: (pencil stopped) That's sentimental."
      - "ABSALOM: (pencil stopped) That's very sentimental."
      - "AMOS: (writing it down anyway) We'll put it in the last verse. Quietly."
    effects: {trust: 8, flags_set: [ballad_found_you]}
  - key: c
    label: "\"Rhyme it yourselves.\""
    line: "CASH: You've been making it up for two years. Make up a reason."
    reply:
      - "ABSALOM: (offended) We were making it up because you didn't TELL us."
      - "AMOS: (equally offended) Now you've told us, we're not ALLOWED to make it up. That's the rule."
      - "CASH: Whose rule?"
      - "AMOS & ABSALOM: Ours."
    effects: {trust: 2}
```

### 2. The performance
- That night the twins play the Variety Palace to a packed Grand Terminus house that has come to hear
  about the Harrowgate Heir. Cash is in the wings. A rhythm minigame: the player accompanies on spoons
  (or fiddle, if `cash_played_ballad`).
- If `absalom_asked_ornament`: Amos plays the turn Cash taught him, and Absalom grins at the floor.
- Verse six (`joke_ballad_6`) is sung for the first time in public: "His name it was Cornelius, Phineas
  too, / and the fourth of his name, which is three more than you." The house roars. Amos: "It doesn't
  SCAN." Absalom: "Neither does HE."

### 3. In the wings
> **AMOS:** *(after, sweating)* We've written the last verse.
> **ABSALOM:** We're not singing it till it's true.
> **CASH:** When will it be true?
> **AMOS & ABSALOM:** *(looking at each other)* Roll call.

- They don't let him see it. (The final verse, `joke_ballad_7`, is sung in `ch7_the_ride`; if
  `ballad_found_you`, it gains the extra quiet line: "and he ran to find us, though he didn't know who.")

### In the Know variant
If the twins were In the Know before the reveal, they open the dressing room scene with: "We've had
this verse for MONTHS. We've been playing it as an instrumental. Do you know how hard it is to play a
verse as an instrumental? There are WORDS in it." Trust +2 extra.

### Fail conditions
- None.

### Optional and ambient lines
- **FOTHERGILL** *(the stage manager, **Mr. Folliott Fothergill**)*: "Hart Brothers, two minutes! And the heir in the wings, please don't wave, the audience will riot."
- **AMOS** *(to the crowd)*: "This one's called 'The Ballad of Cash Calloway'." **ABSALOM:** "Revised." **AMOS:** "Extensively."

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Fun / found you / rhyme it | +5 / +8 / +2 | |
| Perform | +2 | |

### Rewards
- The Ballad, Annotated (collectible, all 7 verses with margin notes).

### Notes for builders
- The Variety Palace slot can be replayed in the epilogue as a camp-wide outing (any ending).

---

# 12. Nell Barlow: "Three Fifty"

**Theme:** Nell times everything and wants, more than anything, to drive a locomotive. She has applied
to the H.T. four times under four names. This questline is the fifth application, a handcar, and a
footplate of her own.
**Questline reward:** **Nell's Stopwatch** (shows lap times in all races and chases, and Nell barks the
time when she's nearby) and a locomotive driving licence (a forged one, then a real one).
**In the Know variant (Hard Questions):** "So you could just. Give me a train." "I could." "Don't. I
want to steal one." In any Nell part after that, she adds one line making clear she doesn't want his
help, and then accepts it with conditions.

## cq_nell_1: Four Minutes Eleven

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Nell |
| Start | Coyote Elbow camp; the Adequate to Coffin Bend stage road |
| Prerequisites | `ch1_horse_sense` |
| Window | Chapter 1 |
| Unlocks | `cq_nell_2` (Chapter 3); wagon racing |
| Showcases | wagon driving, a time trial, repair |
| Length | 15 minutes |
| Reason to exist | Introduces wagon driving and Nell's stopwatch. Cash rides shotgun and fixes a wheel by accident. |
| Best laugh | Nell weeping over a well-oiled axle. |

### 1. The run
**[NELL, under the gang's getaway buckboard, legs sticking out.]**

> **NELL:** Four minutes eleven from the bank to the creek. We can do three fifty.
> **CASH:** Which bank?
> **NELL:** Any bank. It's a theory. *(sliding out)* Get up. You're my weight.
> **CASH:** Your weight?
> **NELL:** I need a man in the shotgun seat who weighs about what the strongbox weighs. You weigh about what the strongbox weighs.

### 2. The time trial
- A wagon-driving time trial on the stage road, Adequate's edge to Coffin Bend creek: Nell drives,
  Cash rides shotgun. Then they swap. The buckboard has a bad left rear wheel (Nell: "I could hear it
  from the ridge. I'm in love with it.").
- At the halfway turn the wheel begins to wobble. Cash, by reflex, leans out and calls the correct
  fix ("The felloe's split, the tyre's loose, wedge it and slow on the camber"). He learned it from
  the Hall's coachman, who let him sit on the box at eight.
  `[HABIT CHECK: refined (call the technical fix) / rough (yell "WHEEL!") | -2, witness chr_nell]`

### 3. The wheel

```choice
id: cq_nell_1.wheel
prompt: "NELL: (hauling the team to a stop, the wheel hanging) We lost nine seconds. NINE. What do we do?"
witnesses: [chr_nell]
options:
  - key: a
    label: "Fix it properly."
    tag: refined
    line: "CASH: (rolling up his sleeves; then realising he's never done this; then doing it anyway, from memory) Wedge. Rope. Tallow on the axle. The coachman always said tallow."
    reply:
      - "NELL: (watching him grease the axle, enchanted) Who's the coachman?"
      - "CASH: A man I knew."
      - "NELL: (spinning the wheel; it runs silent and true) Listen to it. Listen. (She is nearly in tears.) That's the most beautiful sound in the world."
    effects: {cover: -2, loyalty: {chr_nell: 2}}
  - key: b
    label: "Let Nell fix it."
    line: "CASH: It's your wagon. You fix it. I'll hold the horses."
    reply:
      - "NELL: (already under it) Hold the horses. Hold them. Not like that. Like they're horses. There."
      - "(She fixes it in four minutes eleven. She times herself.)"
    effects: {cover: 1}
  - key: c
    label: "Ride on three wheels."
    tag: rough
    line: "CASH: Take the wheel off. We'll do it on three."
    reply:
      - "NELL: (staring at him; then at the wagon; then, slowly, the happiest look she's ever worn) ...On three."
      - "(They finish on three wheels. 4:02. A record. The wagon is never the same.)"
    effects: {cover: 2, loyalty: {chr_nell: 1}, flags_set: [nell_three_wheels]}
```

### 4. Three fifty
- The final run. If the player drives under 3:50, Nell stands up on the seat at the creek and screams
  at the sky. If not, she says "Next time," and writes the time on the buckboard's tailgate in chalk,
  beside a column of every time she's ever done.

### Fail conditions
- Crash the wagon into the creek: retry.

### Optional and ambient lines
- **NELL** *(at speed)*: "Lean left! Lean LEFT! Your left! The wagon's left!"
- **NELL** *(to the horses)*: "Good engine. Good engine. Both of you. Full regulator."

### Camp echoes (after completion)
- **NELL** *(at the creek, if under 3:50, standing on the seat, screaming at the sky)*: "THREE FORTY-NINE!" *(beat)* "THREE! FORTY! NINE!" *(beat, to Cash, normal voice)* "Don't tell anyone I screamed."
- **NELL** *(if not, chalking the tailgate)*: "Four oh two. Four oh six. Four eleven. Three fifty-eight." *(She underlines the last one.)* "We're getting closer. The wagon knows."
- **RUFUS** *(at camp, hearing about the run)*: "I rode with Nell once. She lost me at a bend. Didn't stop." **NELL:** "You weren't the strongbox, Rufus." **RUFUS:** "That's fair."
- **CAPTAIN** *(to Nell)*: "Three fifty. Is that good?" **NELL:** "Captain, at three fifty we're out of town before the sheriff's found his boots." **CAPTAIN:** "Step Four point Five, children. Faster." **GANG:** "Step Four point Five."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Technical call | -2 | |
| Fix / Nell fixes / three wheels | -2 / +1 / +2 | |

### Rewards
- Nell's Stopwatch. Wagon racing unlocked (activities.md).

### Notes for builders
- Nell's tailgate column of times is a readable that updates with every wagon race the player does.

---

## cq_nell_2: Application Number Five

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Nell |
| Start | Splinter depot, the H.T. Locomotive Department examination room |
| Prerequisites | `cq_nell_1`, `ch3_footplate` |
| Window | Chapter 3 |
| Unlocks | `cq_nell_3` (Epilogue) |
| Showcases | disguise, social exam, honor choice |
| Length | 20 minutes |
| Reason to exist | Nell applies a fifth time, as a man. Cash has to write the reference. |
| Best laugh | The examiner asks the "man" to explain the regulator, and Nell explains it so well the examiner proposes. |

### 1. The disguise
**[Sawdust Hollow. NELL in a borrowed coat, a cap, and a moustache Barty Finch would be ashamed of.]**

> **NELL:** Nelson Barlow. Fireman, three years, the Whisperpines logging line. Applying for engine driver.
> **CASH:** That's a terrible moustache.
> **NELL:** It's Pratt's. He made it from Turnip. *(beat)* I need a reference. Written. From somebody respectable.
> **CASH:** We don't know anybody respectable.
> **NELL:** *(handing him paper)* You write like somebody respectable.

### 2. The reference
- The player writes Nelson's reference (a letter-composition choice: three tones). The tone decides
  how the examiner reacts.
  - **Plain:** "Nelson Barlow is a good driver. Signed, a foreman." Examiner: "Hm."
  - **Glowing, in a Hall hand:** "...whose mastery of the regulator I have personally observed and would
    commend to any Superintendent of Motive Power without reservation." Examiner: "Good Lord. Who is
    this from?" (Cover -5 if Nell reads it before sealing: "Cash. Who taught you 'without reservation'?")
  - **Signed by Corny:** "Certainly a good driver. Some birds. C. Webb." Examiner, an ex-Plunkett
    man, sits up: "Webb? Agent Webb? Deep placement Webb?" Nell: "...Who?" (Cash, if In the Know with
    Corny after `ch3_corny_on_watch`, intercepts.)

### 3. The examination
- The H.T. Examiner of Engine Drivers, **Mr. Wallace Penrose**, a stout,
  fair-minded man, gives "Nelson" an oral exam (Nell answers; the player picks the moments Cash can
  cough to help, a small social minigame). Nell knows everything. She's too good: she corrects the
  examiner's own diagram.
- Then the practical: drive a yard shunter fifty yards and stop on a chalk mark. Nell stops on it to
  the inch. Penrose takes off his spectacles.

```choice
id: cq_nell_2.moustache
prompt: "PENROSE: (quietly, to Nell) Miss. Your moustache has slipped."
witnesses: [chr_nell]
options:
  - key: a
    label: "\"Hire her anyway.\""
    tag: kind
    line: "CASH: You just watched the best driver you've ever seen stop a shunter on a chalk mark. Hire her."
    reply:
      - "PENROSE: (long pause) The Company rule is no women on the footplate."
      - "NELL: (pulling off the moustache) Then the Company's wrong."
      - "PENROSE: (taking out his pen; writing a certificate; signing it) It is. Often. I'm not allowed to hire you. (He hands it over.) I am allowed to certify you're competent. Somebody else can do the hiring. Someday."
    effects: {honor: 2, loyalty: {chr_nell: 2}, flags_set: [nell_certified]}
  - key: b
    label: "Bluff it out."
    tag: refined
    line: "CASH: Mr. Penrose, I'm sure you're mistaken. Mr. Barlow has a very... continental moustache."
    reply:
      - "PENROSE: (looking at Cash; really looking) You talk like a director, young man."
      - "CASH: I've met some."
      - "PENROSE: (deciding not to know any more) Mr. Barlow is certified. Good day."
    effects: {cover: -2, flags_set: [nell_certified]}
  - key: c
    label: "Let Nell answer."
    line: "(CASH says nothing. It's Nell's exam.)"
    reply:
      - "NELL: (pulling it off, holding it out to him) It's a horse. It's Turnip. I'm Nell. I've applied four times. Every time you said no because of what I am, not what I do."
      - "PENROSE: (after a long time) Four times. (He finds her old applications in a drawer: Nelly Barr, Eleanor Lowe, N. Barlow, 'A Fireman'.) I remember the fireman one. It was very good."
      - "PENROSE: (certifying her) The rule's the rule. The certificate's the truth. Keep it for when the rule changes."
    effects: {honor: 1, loyalty: {chr_nell: 3}, flags_set: [nell_certified, nell_spoke]}
```

### 4. The certificate
- Nell rides back to camp holding the certificate in her teeth so she can hold the reins with both
  hands and still look at it. She times the ride. She doesn't say the time. Cash asks. **NELL:** "I
  didn't look. First time in my life I didn't look."

### Fail conditions
- Wreck the shunter: retry.

### Optional and ambient lines
- **PENROSE** *(exam)*: "What do you do if she primes?" **NELL:** "Close the regulator, open the cylinder cocks, and apologise to her." **PENROSE:** "...Apologise?" **NELL:** "She's had a hard day."
- **PRATT** *(at camp, receiving the moustache back)*: "Did it work?" **NELL:** "Yes. No. Yes." **PRATT:** "Then it was the moustache."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Glowing reference read | -5 | |
| Hire her / bluff / Nell speaks | 0 / -2 / 0 | +2 / 0 / +1 |

### Rewards
- Nell's Engine Driver's Certificate (key item for Nell). In `ch7_union_terminal`, if
  `nell_certified`, Nell's line stealing the *Iron Sovereign* becomes: "I'm certified. It's not
  stealing if you're certified. It's practice."

### Notes for builders
- Penrose's drawer of Nell's four rejected applications is a readable (four forms, four names, one hand).

---

## cq_nell_3: The Footplate

| Field | Value |
|---|---|
| Chapter | Epilogue |
| Giver | Nell |
| Start | Second Thoughts station; the Hickory Hollows branch line |
| Prerequisites | `cq_nell_2`, `ep_second_thoughts` |
| Window | Epilogue free-roam |
| Unlocks | a locomotive Nell drives; handcar racing for the player |
| Showcases | train driving, a race, Trust |
| Length | 15 minutes |
| Reason to exist | A year on, Nell has a footplate of her own (in every ending, by a different route). She races Cash on a handcar. |
| Best laugh | Cash, on the handcar, braking two hundred metres short. "Is that a lot?" "Yes." |

### 1. The engine
**[Second Thoughts station. A small, beautiful branch-line engine, green and brass, steam up. NELL on
the footplate in a driver's cap that is actually hers.]**

- Ending variants of the first line:
  - **People's Line:** "Driver Barlow, People's Line, Engine Number One. Rule One: horses ride free. Rule Two: I drive."
  - **Cousin:** "Miss Harrowgate changed the rule. First week. Didn't even make a speech about it. I cried on the regulator."
  - **Chairman (high honor):** "You changed the rule. I know you did. I'm still cross about it. Get on."
  - **Chairman (low honor):** "I stole her. From you. Off your own siding. You're welcome to try and get her back."
  - **Walk-Out:** "I stole her. From the H.T. It was easy. Nobody was paying attention. You were right about the board."

### 2. The race
- Nell challenges Cash to a race: her engine against Cash on a pump handcar, Second Thoughts to the
  Jug Line water tank, five kilometres, downhill then up. A handcar is pure physics (pump rhythm,
  gradient, braking). Nell gives him a head start "to make it fair, which it won't be".
- Nell's barks over the whistle: "Four minutes! You're at four minutes and you're not even at the
  bridge!" / "Pump on the down-stroke, Cash! The DOWN-stroke!"

### 3. At the tank

```choice
id: cq_nell_3.tank
prompt: "NELL: (leaning out of the cab at the water tank, as Cash pumps up, wrecked) You were three minutes fifty slower than me. Three fifty. Do you understand what that means?"
witnesses: [chr_nell]
options:
  - key: a
    label: "\"It means you won.\""
    line: "CASH: It means you won."
    reply:
      - "NELL: It means I've done three fifty. FINALLY. On SOMEBODY."
      - "(She hauls the whistle cord and holds it for a long time, for no reason, across the whole of Hickory Hollows.)"
    effects: {trust: 2}
  - key: b
    label: "\"Teach me.\""
    tag: kind
    line: "CASH: Teach me to drive her."
    reply:
      - "NELL: (narrowing her eyes) You drove the Iron Sovereign once. Aged nine. On the lawn."
      - "CASH: I drove it into a hedge."
      - "NELL: (delighted, stepping aside on the footplate) Get up here. Hand on the regulator. No. Like you mean it. Like you're not a rich boy. (beat) Now you're a driver."
    effects: {trust: 5, flags_set: [nell_taught_cash]}
  - key: c
    label: "\"Is that a lot?\""
    tag: rough
    line: "CASH: Three fifty. Is that a lot?"
    reply:
      - "NELL: Yes."
      - "CASH: How much?"
      - "NELL: (laughing, properly, for the first time in the game) Yes, Cash. It's a lot."
    effects: {trust: 5}
```

### 4. Nell's line
> **NELL:** Someday, I said. Someday I'll drive the biggest engine in the Territory straight through a wall. *(beat)* I did that. Now I just want to drive this one to the water tank and back, every day, on time. *(beat)* Turns out that was the someday.

### In the Know variant
If Nell was In the Know before the reveal, she adds: "You never once offered me a train. Not once.
Five years. That's the nicest thing a rich man ever did for me."

### Fail conditions
- None. The handcar can derail (physics); retry from the last marker.

### Optional and ambient lines
- **NELL** *(oiling the engine)*: "Listen to her. Listen."
- **SECOND THOUGHTS STATIONMASTER**: "Departure at four. Or perhaps four-fifteen. On reflection, four."

### Camp echoes (after completion)
- **SECOND THOUGHTS STATIONMASTER** *(watching the race finish)*: "On reflection, that was very fast. On further reflection, illegal. On final reflection, I didn't see it."
- **NELL** *(oiling the engine, to it)*: "Good girl. Good engine. Three fifty. We did it. *(beat)* Don't tell the wagon."
- **CASH** *(pumping the handcar back, alone, if the player chooses)*: "Down-stroke. Down-stroke. Down—" *(he derails gently into a hedge)* "...Hedge." *(It is the same hedge, the player may decide, as the one he drove the Iron Sovereign into at nine.)*
- Post-part Nell bark (epilogue): "Departure four o'clock. Not four-fifteen. Not 'on reflection'. Four. I don't care what town this is.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| You won / teach me / is that a lot | +2 / +5 / +5 | |

### Rewards
- Nell's engine becomes a free fast-travel link on the Hickory Hollows branch (any ending). Handcar
  racing unlocked (activities.md).

### Notes for builders
- The handcar uses the same rail-vehicle physics as the trains with a pump input.

---

# 13. Corny Webb: "Resting My Eyes"

**Theme:** Corny is a Plunkett agent, deep placement, two years in the gang, one telegram, then
silence, because he liked it here. His napping is cover: Plunkett agents never nap, so nobody suspects
a man who naps. This questline is the two co-conspirators keeping each other's secrets, then sharing
an exile, then a resignation.
**Questline reward:** **The Vigilant Nap** (a perk: resting at any camp or bedroll for 10 in-game
minutes fully restores FOCUS; Corny's bark: "Resting your eyes, sir? Vigilantly?") and Corny's agency
pin.
**In the Know:** Corny knows all along. That's the gag. All parts require `ch3_corny_on_watch`.
Corny's loyalty tone (threatened / forgiven / laughed, from that mission) changes his first line in
each part.

## cq_corny_1: Weekly Report

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Corny |
| Start | Sawdust Hollow lookout; then the Splinter telegraph office |
| Prerequisites | `ch3_corny_on_watch` |
| Window | Chapter 3 |
| Unlocks | `cq_corny_2` (Chapter 4) |
| Showcases | writing minigame (telegram), stealth, Cover |
| Length | 15 minutes |
| Reason to exist | The agency has noticed Corny hasn't reported in two years. A report must be sent, or a replacement will come. |
| Best laugh | The two of them composing the most boring telegram in agency history, on purpose. |

### 1. The summons
**[The lookout post at dawn. CORNY, awake, which is alarming, holding a telegram form.]**

- First line by loyalty tone: threatened: "Sir. I mean, Cash. I mean, I need your help, and I
  understand if you'd rather shoot me." Forgiven: "Cash. Something's come. I'm not asleep." Laughed:
  "Cash. You'll like this. I'm in trouble."

> **CORNY:** The Grand Terminus office. *(reading)* "AGENT WEBB STOP DEEP PLACEMENT STOP NO REPORT TWENTY-THREE MONTHS STOP REPORT BY FRIDAY OR RELIEF AGENT DISPATCHED STOP WE NEVER NAP STOP." *(beat)* Relief agent. They'll send someone who doesn't nap.
> **CASH:** What happens then?
> **CORNY:** Then someone reports you, sir. Accurately. With diagrams.

### 2. Composing the report
- At the lookout, Cash and Corny compose the report together. A writing minigame: the telegram is built
  from phrases (each costs a word; the agency pays by the word and Corny's expense account is "under
  review"). The goal: tell the agency nothing, convincingly.
- Corny's suggestions are useless ("SUBJECT EXISTS STOP"). Cash's are too good ("SUBJECT'S MORALE
  EXCELLENT STOP DIET ADEQUATE STOP RECOMMEND PATIENCE STOP").

```choice
id: cq_corny_1.report
prompt: "CORNY: (pencil poised) What do we tell them, sir?"
witnesses: []
options:
  - key: a
    label: "Bore them to death."
    line: "CASH: Write: 'SUBJECT OBSERVED STOP SUBJECT CONTINUES STOP WEATHER FAIR STOP SOME BIRDS STOP.'"
    reply:
      - "CORNY: (writing; with deep professional admiration) 'Some birds.' That's my line."
      - "CASH: I know. It's the most boring line in the Territory."
      - "CORNY: (moved) Thank you, sir."
    effects: {flags_set: [corny_report_birds]}
  - key: b
    label: "Send them the wrong way."
    tag: blame
    line: "CASH: Write that I've gone south. To the Scorch. Wearing a Prussian hat."
    reply:
      - "CORNY: (pencil stopped) That's a lie, sir."
      - "CASH: Yes."
      - "CORNY: Plunkett agents don't lie. It's in the Handbook."
      - "CASH: You nap."
      - "CORNY: (beat; writing) ...Prussian hat."
    effects: {honor: -2, flags_set: [corny_report_lie]}
  - key: c
    label: "Tell the truth, nicely."
    tag: half_truth
    line: "CASH: Write the truth. 'SUBJECT CONFIRMED STOP SUBJECT HAPPY STOP REQUEST TIME STOP.'"
    reply:
      - "CORNY: (writing it slowly) 'Subject happy.' (beat) Are you, sir?"
      - "CASH: Today."
      - "CORNY: (finishing) That'll do for Friday."
    effects: {honor: 2, flags_set: [corny_report_truth]}
```

### 3. The telegraph office
- Splinter's telegraph office is H.T.-owned. The operator, **Miss Ondine Pask**, reads every telegram
  aloud as she taps it, a habit she cannot break. Virgil is in the office "telegraphing his sister"
  (he has no sister; this is Chapter 3, so it's only a bank enquiry, but the player doesn't know).
- Objective: get the report sent without Virgil hearing it. Options: wait for Virgil to leave
  (timed), create a distraction outside (shoot a water barrel, ring the fire bell), or ask Miss Pask
  to whisper (she can't; she's tried).
- If Virgil hears any of it: "Report? Corny, who are you reporting to?" **CORNY:** "My mother. She
  likes to know about birds." Virgil writes it down (no Cover; `virgil_suspects` unchanged, but Virgil's
  Ch5 trial-adjacent bark gains "Corny writes to his mother about birds. Nobody writes to their mother
  about birds.").

### 4. The reply
- Two days later a reply comes. By branch:
  - Birds: "REPORT RECEIVED STOP MOST THOROUGH STOP CONTINUE STOP." Corny frames it.
  - Prussian hat: "PRUSSIAN HAT NOTED STOP AGENT FINCH DISPATCHED TO SCORCH STOP." (Barty appears in
    the Scorch in Chapter 5 dressed as a Prussian. Cover 0. It's a free gag for Ch5.)
  - Truth: "HAPPY NOTED STOP MRS PLUNKETT ASKS WHETHER HAPPY IS A FINAL CONDITION STOP." Corny and
    Cash look at each other a long time. Neither answers.

### Fail conditions
- Destroy the telegraph office: allowed; the relief agent comes anyway (Part 2 harder; honor -3).

### Optional and ambient lines
- **MISS PASK** *(tapping)*: "Dear Aunt Mildred, stop, the logs are big, stop... *(to Cash)* ...not yours, sir, I'm on the next one."
- **CORNY** *(walking back)*: "I haven't written a report in two years, sir. I'd forgotten how much I hate them."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Birds / Prussian / truth | 0 | 0 / -2 / +2 |
| Virgil hears | 0 (flag) | |

### Rewards
- Corny's framed reply (camp item). Loyalty Corny +1.

### Notes for builders
- Miss Pask is the Splinter telegraph operator for every telegram scene in Chapter 3.

---

## cq_corny_2: The Inspector of Placements

| Field | Value |
|---|---|
| Chapter | 4 |
| Giver | Corny |
| Start | Frostbite Ridge; Pickaxe |
| Prerequisites | `cq_corny_1`, `ch4_pickaxe` |
| Window | Chapter 4, before `ch4_glory_hole` |
| Unlocks | `cq_corny_3` (Chapter 6) |
| Showcases | "keep him awake" minigame, social stealth, Cover |
| Length | 20 minutes |
| Reason to exist | The agency sends an inspector to see if Corny is awake. Cash must make the gang's least alert man look alert, without the gang noticing either of them. |
| Best laugh | Cash keeping Corny upright with a broom handle down his coat. |

### 1. The inspector
**[Pickaxe main street. A woman in dove grey with a small silver pin and a notebook. CORNY, at the
saloon window, goes the colour of snow.]**

> **CORNY:** That's Agent Linnet. Inspector of Placements. She inspected me in ninety-one. She found me asleep in a confessional.
> **CASH:** What did she do?
> **CORNY:** She waited. Six hours. Till I woke up. Then she said "Good morning, Agent Webb," and gave me a mark of four out of ten.
> **CASH:** And now?
> **CORNY:** Now if I score under five they bring me home. *(beat)* I don't want to go home, sir.

- **Agent Romilly Linnet**, Inspector of Placements, Plunkett National Detective Agency. Small,
  bird-boned, tireless, kind, and terrifying. She has come to observe Agent Webb for one day.

### 2. A day of vigilance (minigame)
- Linnet observes Corny from a distance (she never approaches the gang; Handbook rule 2). Cash has to
  keep Corny awake and visibly alert through four "inspections" across a day, without the gang
  noticing anything odd.
  1. **Morning watch:** Corny on lookout. Cash feeds him coffee (Dee's: "It's a different coffee.").
     A meter: Corny's eyelids. Input to nudge him (a pebble, a whistle, a cough).
  2. **The supply run:** Corny must "spot" something. Cash plants a suspicious rider (Pip on Turnip
     in a fake beard) for Corny to report. **CORNY:** "Rider. East. Small. Beard. ...Pip?"
  3. **Afternoon:** Corny must appear to read a map. He falls asleep on it. Cash props him up with a
     broom handle down the back of his coat. Hen walks past, looks, and says nothing, which is worse.
  4. **Evening:** Linnet's final test: she sends a note by a boy, to be read at once. Corny must be
     awake to receive it.

```choice
id: cq_corny_2.final_test
prompt: "(The boy is coming up the path with Linnet's note. Corny is asleep standing up, leaning on the broom. The Captain is ten yards away.)"
witnesses: [chr_captain]
timer_s: 6
default: c
options:
  - key: a
    label: "Take the note for him."
    tag: refined
    line: "CASH: (stepping in front of Corny, taking the note from the boy with a small bow and a coin) Thank you. He'll reply directly."
    reply:
      - "CAPTAIN: (turning) Who's sending Corny notes?"
      - "CASH: His mother."
      - "CAPTAIN: Corny has a mother?"
      - "CORNY: (waking instantly, at the word) Certainly. She likes to know about birds."
    effects: {cover: -2}
  - key: b
    label: "Wake him the hard way."
    tag: rough
    line: "(CASH kicks the broom out from under him.)"
    reply:
      - "CORNY: (on the ground, eyes open, immediately) I'm awake. I'm resting my eyes in a vigilant manner. On the ground. For a better angle."
      - "(The boy hands him the note. Linnet, watching from the boarding-house window, writes something down.)"
    effects: {cover: 1}
  - key: c
    label: "Let her see him asleep."
    tag: kind
    line: "(CASH steps aside.)"
    reply:
      - "(The boy hands the note to a sleeping man. The man doesn't wake. The boy leaves the note in his hat.)"
      - "(Across the street, Linnet closes her notebook.)"
    effects: {}
    goto: honest
```

### 3. The note and the mark
- The note: *"Agent Webb. You have been observed. — R.L."*
- At dusk Linnet sends for Cash, not Corny. She waits at a table in the boarding house with two cups of
  tea. She does not use his name. She knows exactly who he is.
  > **LINNET:** He has been asleep, by my count, for eleven of the last fourteen hours.
  > **CASH:** He was resting his eyes.
  > **LINNET:** In a vigilant manner. Yes. He used to say that in ninety-one. *(She sips.)* He has also, by my count, not once in two years let you be discovered. Eleven decoys I can trace. Probably more.
  > **CASH:** What mark will you give him?
  > **LINNET:** That depends on what I'm inspecting, sir. His vigilance, which is a four. Or his discretion, which is a ten.

- Label `honest` (option c): Linnet adds, "You let me see him asleep. That was honest of you. Rather
  more honest than I expected from a man in your position." Honor +3.
- Linnet's decision is the same in every branch: Corny stays. "Agent Webb's placement is to continue,
  on grounds of discretion. I shall mark his vigilance as 'unusual'." She leaves on the morning coach.

### Fail conditions
- The gang discovers Linnet is a Plunkett (if the player leads anyone to her): Cover -10 and Corny
  is "very sorry, sir".

### Optional and ambient lines
- **HEN** *(after the broom)*: "Corny's got a broom down his coat." **CASH:** "Posture." **HEN:** "Hm."
- **LINNET** *(leaving, to Cash)*: "Do give my regards to his mother."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Final test: note / kick / let him sleep | -2 / +1 / 0 | 0 / 0 / +3 |
| Gang discovers Linnet | -10 | |

### Rewards
- Corny's agency pin (he gives it to Cash for safekeeping: "If they search my things, sir, I'd rather
  they found nothing. You're the only safe place I know."). The pin is a Cover item (-5 if found).

### Notes for builders
- Linnet is a recurring agency NPC; she can appear at `ep_last_invitation` with the other agents.

---

## cq_corny_3: How to Nap

| Field | Value |
|---|---|
| Chapter | 6 (exile) |
| Giver | Corny |
| Start | Crawdad Landing, the crawfish skiff, midday |
| Prerequisites | `cq_corny_2`, `ch6_crawdad_landing`; before `ch6_the_vote` |
| Window | Chapter 6, exile |
| Unlocks | `cq_corny_4` (Epilogue); The Vigilant Nap perk |
| Showcases | boat idling, relaxation minigame, a straight scene |
| Length | 15 minutes |
| Reason to exist | Two exiles in a boat. Corny teaches the heir to do nothing. |
| Best laugh | Cash failing to nap because he keeps sitting up straight. |

### 1. The skiff
**[The bayou at noon. Heat. Cicadas. The crawfish traps are set. CORNY lies in the bottom of the skiff
with his hat over his face. CASH sits bolt upright on the thwart, as he always does.]**

> **CORNY:** Sir. Lie down.
> **CASH:** I'm keeping watch.
> **CORNY:** For what? We're two exiles in a crawfish boat. Nobody's coming. *(beat)* That's the nicest thing about exile, sir. Nobody's coming.

### 2. The lesson (minigame)
- A relaxation minigame: Cash's posture meter. The goal is to let it fall. Each stage, Corny gives an
  instruction; the player must *not* input for a window while Cash's upbringing tries to sit him up
  (a reverse Habit Check: the refined action is sitting up, and the player must let the rough action,
  slouching, win).
  1. **CORNY:** "Hat over the face." (Cash places it at a correct angle. **CORNY:** "Crooked, sir. A
     gentleman's hat is straight. A napping man's hat is wrong.")
  2. **CORNY:** "Hands anywhere but folded on your chest. You look like a man laid out for a viewing.
     Dee said so."
  3. **CORNY:** "Breathe like you've got nowhere to be." **CASH:** "I've got nowhere to be." **CORNY:**
     "Then breathe like it."
  `[HABIT CHECK (reversed): refined (sit up straight, alert) / rough (slump in the boat) | no Cover; success = Cash naps]`

### 3. The dream
- If Cash naps, a short dream sequence: a blurred lawn, a small engine on temporary track, a boy at the
  regulator, a fencing master's voice ("Posture, young master"). Then Corny's voice, overlapping:
  "Slouch, sir. The elbow is a peasant." Cash wakes laughing.

### 4. Corny talks (straight scene)
**[Late afternoon. Both awake. The traps full. This plays straight.]**

> **CORNY:** I want you to know something, sir. I'm not here because I had to be. When you rode out of Mild Peril, I could have wired the office and gone home. They'd have given me a desk.
> **CASH:** Why didn't you?
> **CORNY:** Because I've been in the Plunkett Agency eighteen years, and in the Grim Particulars two, and only one of them ever asked me if I'd eaten.

```choice
id: cq_corny_3.why
prompt: "CORNY: (watching the water) Do you think they'll have us back, sir?"
witnesses: []
options:
  - key: a
    label: "\"They'll have you back.\""
    tag: kind
    line: "CASH: They'll have you back. You only lied about your job. I lied about my whole life."
    reply:
      - "CORNY: (considering) I lied about my job for two years, sir. I think that's about the same amount of lying, per day."
      - "CASH: You did the arithmetic."
      - "CORNY: Virgil taught me. Before."
    effects: {trust: 2, loyalty: {chr_corny: 2}}
  - key: b
    label: "\"We'll go together or not at all.\""
    line: "CASH: We go back together. Or we don't go."
    reply:
      - "CORNY: (a small, startled smile) Certainly."
      - "CASH: That's your word for everything."
      - "CORNY: It's a good word, sir. It means I've decided."
    effects: {trust: 5, flags_set: [corny_cash_together]}
  - key: c
    label: "\"Stop calling me sir.\""
    line: "CASH: Corny. Stop calling me sir. I'm a crawfisherman. I made forty cents."
    reply:
      - "CORNY: (trying) Cash."
      - "CASH: There."
      - "CORNY: (after a while) Cornelius."
      - "CASH: (turning his head; Corny turns his too, the same angle, the same instant; they both laugh until the skiff rocks)"
    effects: {trust: 2, flags_set: [corny_first_name]}
```

### Fail conditions
- None.

### Optional and ambient lines
- **CORNY** *(eyes shut)*: "Some birds, sir. Herons. They don't nap either. Look at them. Standing there. Terrible."
- **A PASSING CRAWFISHERMAN** *(to Corny)*: "You two the exiles?" **CORNY:** "Certainly."

### Camp echoes (after completion)
- **A HERON** *(non-speaking)*: lands on the skiff's bow while both men are asleep and stands there, on one leg, watching them, vigilantly. When Corny wakes he looks at it for a long time. **CORNY:** "Show-off."
- **CASH** *(waking, after the dream)*: "I dreamed of the lawn. The little engine." **CORNY:** "The Iron Sovereign, sir. Your ninth birthday. It's in the file." **CASH:** "You read my file?" **CORNY:** "Two years, sir. Very long nights. It's a very long file." **CASH:** "Is it good?" **CORNY:** "The bit with the hedge is good."
- **CRAWFISH BUYER** *(at the landing, weighing the catch)*: "You two slept through the best hour." **CORNY:** "Certainly." **BUYER:** "Thirty-eight cents." **CASH:** "Is that a lot?" **CORNY AND BUYER:** "No."
- Post-part camp bark (after `ch6_the_vote`), **CORNY:** "Cash naps now. I taught him. It's the only thing I've ever taught anybody. I'm very proud.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Nap succeeds | | +1 |
| Back / together / first name | +2 / +5 / +2 | |

### Rewards
- The Vigilant Nap perk.

### Notes for builders
- Trust is gang-wide; it rises here because word gets back (Dee's skiff; Rufus's gossip).

---

## cq_corny_4: Letter of Resignation

| Field | Value |
|---|---|
| Chapter | Epilogue |
| Giver | Corny |
| Start | Second Thoughts, the Gazette office (it rents a writing desk by the hour) |
| Prerequisites | `cq_corny_3`, `ep_second_thoughts`; before `ep_last_invitation` |
| Window | Epilogue |
| Unlocks | a flag read by `ep_last_invitation` |
| Showcases | writing minigame, Trust, the last Corny joke |
| Length | 10 minutes |
| Reason to exist | Corny drafts his resignation and can't finish it. In `ep_last_invitation` he chooses. This is the draft. |
| Best laugh | Every draft of the letter ends "We never nap" by reflex, and he has to cross it out. |

### 1. The desk
**[The Second Thoughts Gazette office. A desk. A pen. A wastebasket full of crumpled paper. CORNY,
with ink on his cuffs.]**

> **CORNY:** Mrs. Plunkett wants an answer by the picnic. Agency or gang. *(He shows Cash a draft.)* "Dear Mrs. Plunkett. I regret to inform you that I wish to resign my commission in order to remain with the Grim Particulars, where I am happy. Yours faithfully, C. Webb. We never nap."
> **CASH:** You signed off with the motto.
> **CORNY:** Eighteen years, sir. It's in my hand.

### 2. Drafting
- Three drafts, one choice each, built from Corny's phrases and Cash's. The Gazette's editor, **Mr.
  Pelham Ruddock**, revises everything he hears ("On reflection, 'faithfully' is strong. Perhaps
  'sincerely'. On further reflection, 'faithfully'.").

```choice
id: cq_corny_4.letter
prompt: "CORNY: (pen over the final draft) How do I end it, Cash?"
witnesses: []
options:
  - key: a
    label: "\"I resign. I nap.\""
    tag: rough
    line: "CASH: End it: 'I resign. I nap. Respectfully, C. Webb.'"
    reply:
      - "CORNY: (writing it; staring at it) That's the most frightening sentence I've ever written."
      - "CASH: Send it."
      - "CORNY: (sealing it) Certainly."
    effects: {trust: 2, flags_set: [corny_letter_resign]}
  - key: b
    label: "\"Ask for leave.\""
    line: "CASH: Don't resign. Ask for leave. Indefinite. Placement continuing. Subject happy."
    reply:
      - "CORNY: (a slow smile) Deep placement. Status: continuing."
      - "CASH: Status: unresponsive."
      - "CORNY: They'll never accept it."
      - "CASH: Mrs. Plunkett will. She's read your file. She knows what 'happy' means."
    effects: {trust: 2, flags_set: [corny_letter_leave]}
  - key: c
    label: "\"Don't send it.\""
    tag: kind
    line: "CASH: Don't send it. Decide at the picnic. With all of us there. Let us see you choose."
    reply:
      - "CORNY: (putting the pen down) That's braver."
      - "CASH: You're a brave man, Corny. You lived with eleven outlaws for two years and only fell asleep on all of them."
      - "CORNY: (folding the draft into his pocket) I'll bring it. In case."
    effects: {trust: 5, flags_set: [corny_letter_unsent]}
```

### 3. Out
- Walking out, Ruddock calls after them: "Mr. Webb! Your letter! You've left off the motto!" **CORNY:**
  *(not turning round)* "I know."

### Fail conditions
- None.

### Optional and ambient lines
- **RUDDOCK**: "Second Thoughts Gazette, est. 1871. On reflection, 1872."

### 4. The motto
- On the Gazette's steps, Cash asks about the motto. Corny, for once, answers fully.
  > **CORNY:** We never nap. Eighteen years I said it, sir. I meant it the first ten. Then I was placed with a gang that slept in the open under the stars and woke up and robbed trains and argued about stew, and I found I'd been awake for eighteen years and never once been rested.
  > **CASH:** And now?
  > **CORNY:** Now I nap, sir. Vigilantly. *(beat)* It's the most honest thing I do.
- If `corny_first_name` (from Part 3), Corny ends: "Good night, Cornelius." Both men turn their heads.
  Ruddock, in the doorway, turns his as well, for no reason, and then revises it.

### Optional and ambient lines (more)
- **RUDDOCK** *(correcting the letter's date)*: "The fourteenth. On reflection, the fifteenth. It's after midnight. On further reflection, I've been here since Tuesday."
- **CORNY** *(to the wastebasket)*: "Eleven drafts. Every one says 'we never nap' at the bottom. I've crossed it out eleven times. I think my hand is resigning separately."
- **CASH** *(reading draft four, picked from the basket)*: "'I regret to inform you that I have been happy.'" **CORNY:** "That one was honest." **CASH:** "That one was the best one." **CORNY:** "That's why I threw it away, sir. It frightened me."

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Resign / leave / unsent | +2 / +2 / +5 | |

### Rewards
- Flags read by `ep_last_invitation` (writers of the epilogue: optional): with `corny_letter_resign`,
  Corny hands Mrs. Plunkett the letter in person and she reads it and says "Noted." With
  `corny_letter_leave`, she approves it on the spot: "Placement continuing. Report annually. Birds will
  suffice." With `corny_letter_unsent`, he chooses live, as written in plot.md.

### Notes for builders
- Ruddock revises every line he says. Write his barks as pairs.

---

# 14. Old Wick: "I Knew Your Father"

**Theme:** Old Wick claims to have ridden with every famous outlaw at every famous event, often several
on the same day in different places. He actually did all of it. It's never confirmed in dialogue; it's
confirmed in collectibles. This questline finds three of them.
**Questline reward:** **Wick's Scrapbook** (collectible album; clippings and photographs proving each
story; unlocks one Wick story per item at camp) and Wick's hat, which may be the one from Part 3.
**In the Know variant (Hard Questions):** "Harrowgate? I knew your father." Tells nobody because he
forgets who he's talking to. In any Wick part after that, he greets Cash once as "young Harrowgate"
and then, immediately, as "you".

## cq_wick_1: The Other Ear

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Old Wick |
| Start | Coyote Elbow camp; the Adequate bone orchard; a retired lawman's porch |
| Prerequisites | `ch1_where_have_you_been` |
| Window | Chapter 1 |
| Unlocks | `cq_wick_2` (Chapter 5) |
| Showcases | escort (slow), exploration, a collectible |
| Length | 15 minutes |
| Reason to exist | The first proof that Wick's stories are true, shown to the player and nobody else. |
| Best laugh | The retired lawman who shot Wick's ear off fifty years ago greeting him like a brother. |

### 1. Mid-story
**[Camp. WICK, on a stump, mid-sentence, to nobody.]**

> **WICK:** —and that's how I lost the ear. The other ear I lost honest.
> **CASH:** How'd you lose it honest?
> **WICK:** *(turning, as if Cash had been there the whole time)* Ah. You. I knew your father.
> **CASH:** You didn't.
> **WICK:** Bad hat. Good teeth. *(beat)* Take me to Adequate. I want to visit Hiram.

### 2. Hiram
- An escort ride to Adequate at Wick's pace (he insists on riding; his mule, **Pastor**, walks at
  exactly 1 m/s and won't go faster). Wick tells stories the whole way (an audio stream; the player
  can prompt "And then?" to continue or "Wick." to stop him; he doesn't stop).
- At the Adequate bone orchard, the grave: HIRAM COLE. RODE WITH OLD WICK. (`joke_grave_7`). Wick
  stands at it a long time.
  > **WICK:** Hiram held the horses at Bitter Fork in forty-four. I held the bank. Hiram said, "Wick, nobody will ever believe this." I said, "Hiram, nobody believes anything. That's why it's fun."

### 3. The porch
- Wick then insists on visiting "the man who took my ear". A small ranch house outside Adequate. On the
  porch, an ancient man in a rocking chair with a tin star pinned to his cardigan: **Marshal
  (retired) Thelonius Brack**, ninety-four.

> **BRACK:** *(squinting, then lighting up)* WICK. You old horse thief.
> **WICK:** Thelonius. You old ear thief.
> **BRACK:** *(to Cash)* Bitter Fork, eighteen forty-four. I was nineteen. He was robbing the bank, I was guarding it, I fired once, took his ear clean off. *(beat)* He sent me a Christmas card every year for fifty years. Every one signed "Still Got the Other One."

- Brack pulls a box from under his chair: fifty Christmas cards, and a yellowed newspaper clipping.
  *BITTER FORK BANK ROBBED; DEPUTY BRACK WOUNDS ONE BANDIT; BANDIT "THANKS HIM FOR THE EXPERIENCE".*
  The sketch is unmistakably a young Wick.

```choice
id: cq_wick_1.clipping
prompt: "BRACK: (holding out the clipping to Cash) You want it? He'll only lose it."
witnesses: [chr_wick]
options:
  - key: a
    label: "Take it. Keep it quiet."
    tag: kind
    line: "CASH: (folding it into his coat) I'll keep it safe."
    reply:
      - "WICK: (not looking) Don't show it to the others."
      - "CASH: Why not? It proves you're telling the truth."
      - "WICK: That's why not. Ruins the stories, son. Once they know it's true they stop listening and start checking."
    effects: {honor: 1, flags_set: [wick_clipping_1]}
  - key: b
    label: "Show it at camp."
    line: "CASH: I'm showing the gang."
    reply:
      - "(At camp, the clipping goes round the fire. Pratt: 'Forged. Beautifully.' Hen: 'Real.' The Captain: 'Doesn't matter.' Wick, asleep, snores.)"
      - "(Nobody believes it. Wick is delighted.)"
    effects: {flags_set: [wick_clipping_1, wick_clipping_shown]}
  - key: c
    label: "Leave it with Brack."
    line: "CASH: You keep it. It's yours as much as his."
    reply:
      - "BRACK: (putting it back in the box, gently) Fifty years he's been writing to me. Only man who ever did. (to Wick) Same time next year?"
      - "WICK: If I'm alive."
      - "BRACK: You always are."
    effects: {honor: 2}
```

### 4. Riding home
- Wick, on Pastor, at 1 m/s, says nothing for a whole kilometre. Then:
  > **WICK:** Every man out here's running from something, son. I never was. I was running *at* things. *(beat)* That's the secret. Run at it. It's a lot less tiring than people think.
  > **CASH:** Run at what?
  > **WICK:** Whatever's chasing you. Turn round and run at it. *(beat)* Bad hat. Good teeth. Your father. You've got his teeth.

### Fail conditions
- None. Pastor cannot be hurried; the player can ride ahead, and Wick arrives later anyway.

### Optional and ambient lines
- **WICK** *(on the ride, mid-story)*: "—so there was me, and there was Hiram, and there was the elephant—"
- **BRACK** *(waving them off)*: "Wick! Tell your friend the ear grew back!" **WICK:** "It never did!"

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Keep quiet / show / leave it | 0 | +1 / 0 / +2 |

### Rewards
- Wick's Scrapbook (collectible album; clipping 1).

### Notes for builders
- The Scrapbook has 12 slots; three are filled by this questline and nine are world collectibles
  (newspaper morgues, attics, bone orchards). The text of each is in the "Wick" section of jokes.md if
  the jokes owner adds them; placeholders: Bitter Fork (1844), the Great Mule Raid (1851), the night
  he held a bank and a stagecoach "at the same time" (1858), and so on.

---

## cq_wick_2: Patience

| Field | Value |
|---|---|
| Chapter | 5 |
| Giver | Old Wick |
| Start | Mild Peril hideout; the back canyons |
| Prerequisites | `cq_wick_1`, `ch5_mild_peril` |
| Window | Chapter 5, before `ch5_one_last_job` |
| Unlocks | `cq_wick_3` (Chapter 7) |
| Showcases | canyon traversal, climbing, a treasure cache |
| Length | 20 minutes |
| Reason to exist | "I dug this canyon." "With what?" "Patience." He knows where he left something. |
| Best laugh | Wick's cache map is a drawing of a mule. |

### 1. The map
**[Mild Peril, under an overhang. WICK has a piece of hide with a drawing on it.]**

> **WICK:** Left something here. Fifty-one. Or sixty-one. A year with a one in it.
> **CASH:** That's a mule.
> **WICK:** That's the map. *(pointing)* That's the ears. That's the canyon. That's where it bit me.

- The hide is a map, if you read it right: the mule's outline is the canyon system seen from the top
  of the mesa. The player climbs to the rim to see it (traversal, climbing with stamina), and the
  shape lines up. The "bite" is a side canyon.

### 2. The cache
- Climbing and rope work down a side canyon (Wick lowered by rope on Pastor's patience). In a cleft:
  an old strongbox. Inside: a rusted revolver, three gold coins (1851 mint), a tin photograph, and a
  folded bill of sale for "One Canyon, Name of Mild Peril, Sold to Mr. Wick for One Mule". Signed by a
  territorial land agent. Notarised.

> **WICK:** *(looking at the bill of sale)* Told you. I bought it. Dug it, I said. Same thing, really. Bought it with Pastor's grandmother.
> **CASH:** You own Mild Peril.
> **WICK:** I own a canyon. Doesn't make me rich. *(He looks at Cash.)* That's the trick, son. Owning a thing doesn't mean you have to be the kind of man who owns things.

- The tin photograph: a young Wick, a young woman in a riding habit standing on the back of a horse,
  and a circus tent. Written on the back: *Wick and the Equestrienne. 1859.* (The equestrienne is
  Honoria, before her marriage. Nobody says so. Players who know the canon will gasp. Do not confirm.)

```choice
id: cq_wick_2.photo
prompt: "(The tin photograph. A young woman standing on a galloping horse. You know her face. You've known it all your life.)"
witnesses: [chr_wick]
options:
  - key: a
    label: "\"Who's she?\""
    line: "CASH: (very carefully) Who's she?"
    reply:
      - "WICK: (taking it, looking at it a long time) Best rider I ever saw. Rode standing up. Married a railroad. (beat) Shame. Or not. She seemed to think not."
      - "CASH: Did you know her well?"
      - "WICK: (handing it back) I knew her father. Bad hat. Good teeth. (He's asleep before Cash can ask anything else.)"
    effects: {flags_set: [wick_photo_seen]}
  - key: b
    label: "Pocket it."
    tag: half_truth
    line: "CASH: Can I keep this one?"
    reply:
      - "WICK: (shrugging) Keep what you like. I've got the canyon."
      - "(Cash keeps it. It is a Cover item until the reveal: if a gang member sees it, Hen: 'That's a circus.' Cover 0. Nobody connects it. It's for Cash.)"
    effects: {flags_set: [wick_photo_kept]}
  - key: c
    label: "Leave it in the box."
    tag: kind
    line: "(CASH puts the photograph back in the strongbox and closes it.)"
    reply:
      - "WICK: (watching) Good lad. Some things you leave where you found 'em. Like canyons."
    effects: {honor: 1}
```

### 3. The coins
- Wick gives the three gold coins to the Captain "for the farm". The Captain doesn't believe the bill of
  sale. Hen reads it and says, "Real." The Captain looks at Wick, then at the canyon, then says "Step
  Eleven point Five: we live in Wick's canyon," and puts the coins in the coffee can.

### Fail conditions
- Wick falls (rope physics fail): he's caught by Pastor, somehow. Retry the descent.

### Optional and ambient lines
- **HEN** *(to Wick)*: "You bought a canyon with a mule." **WICK:** "With a mule's grandmother. Different mule."
- **WICK** *(at the rim)*: "Look at that. Not bad, for patience."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Photo: ask / keep / leave | 0 | 0 / 0 / +1 |
| Coins to the Captain | | +2 |

### Rewards
- Scrapbook item 2 (the bill of sale). `wick_photo_kept` gives Cash the photograph; in `ch7_mother`,
  if he has it, an extra option: show his mother. (Writers of Ch7, optional: Honoria, seeing it: "Oh.
  Wick. He used to catch me when I fell. Every time. He never once said I'd fallen.")

### Notes for builders
- Wick owning Mild Peril is canon-safe: it is a joke deed and changes nothing systemically.

---

## cq_wick_3: Bad Hat, Good Teeth

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Old Wick |
| Start | Grand Terminus, the Harrowgate townhouse gallery |
| Prerequisites | `cq_wick_2`, `ch7_mother` |
| Window | Chapter 7, before `ch7_roll_call` (moves to the epilogue if missed) |
| Unlocks | Wick's hat; the scrapbook's last page |
| Showcases | a quiet scene, a portrait, the payoff of a running gag |
| Length | 10 to 15 minutes |
| Reason to exist | The canon payoff: Wick says "I knew your father" in front of a portrait of Cornelius III, and it's true. |
| Best laugh | The portrait's hat. |

### 1. The gallery
**[The Harrowgate townhouse, the long gallery. Portraits of three Corneliuses. GRISEWOOD, the
butler, holding the door, weeping quietly as he does whenever Cash enters a room. WICK, on a
borrowed walking stick, in front of the portrait of Cornelius Harrowgate III: a big man in a silk
hat.]**

> **WICK:** *(to the portrait)* I knew your father. *(He turns to Cash.)* I knew your father.
> **CASH:** Wick—
> **WICK:** Bad hat. *(He points his stick at the portrait's silk hat.)* Look at that hat. That's a terrible hat. *(beat)* Good teeth.

- Grisewood, unbidden: "Mr. Wick robbed the Master's train in sixty-two, sir. The Master was twelve.
  Mr. Wick took his pocket watch and gave him a dollar for it, 'so it's a sale, not a robbery'. The
  Master spoke of it at every Christmas dinner for fifty years. He said it was the day he learned what
  a fair price was."

### 2. The watch
- Wick takes a pocket watch out of his waistcoat. It is engraved *C.H. III*. It is stopped at 9:40.

```choice
id: cq_wick_3.watch
prompt: "WICK: (holding out the watch) Fair price was a dollar. I'll sell it back to you for the same."
witnesses: [chr_wick]
options:
  - key: a
    label: "Pay him a dollar."
    tag: kind
    line: "CASH: (taking a dollar from his pocket; for the first time in the game, he knows exactly how much a dollar is) A dollar."
    reply:
      - "WICK: (taking it, biting it, pocketing it) Sale, not a robbery. (He hands the watch over.) Your father wound it every morning. I never wound it once. Let it stop."
      - "CASH: (looking at it) Nine-forty."
      - "WICK: Train time. Everything with your family's train time."
    effects: {trust: 5, honor: 2, flags_set: [has_father_watch]}
  - key: b
    label: "\"Keep it.\""
    line: "CASH: Keep it. You've had it longer than he did."
    reply:
      - "WICK: (putting it back in his waistcoat, pleased) Good. I'm used to it. It's never been on time. Nor have I."
    effects: {trust: 2}
  - key: c
    label: "\"Rob me for it.\""
    tag: rough
    line: "CASH: Rob me for it. Like you robbed him. Then it's even."
    reply:
      - "WICK: (raising his walking stick like a pistol, very slowly) Hands up, young Harrowgate."
      - "CASH: (hands up)"
      - "WICK: Your money or your... (he forgets the rest) ...your money."
      - "(Cash hands him a dollar. Wick hands him the watch. Grisewood, at the door, has to leave the room.)"
    effects: {trust: 5, flags_set: [has_father_watch]}
```

### 3. The last word
> **WICK:** *(to the portrait, softer)* He was a good boy. Gave me his watch and asked me if I wanted his hat as well. I said, son, that hat's a crime, I'll not be party to it. *(beat)* He laughed. Never saw a rich boy laugh before. *(beat, to Cash)* You laugh like him.

- Wick falls asleep in the gallery chair. Grisewood covers him with a blanket. Cash can wind the watch
  or leave it at 9:40.

### Fail conditions
- None.

### Optional and ambient lines
- **GRISEWOOD** *(to Wick, as he sleeps)*: "Mr. Wick. You've still got the Master's dollar. He always said you'd come back for it."
- **WICK** *(waking, to Grisewood)*: "I knew your father." **GRISEWOOD:** "Yes, sir. You did. He was the coachman."

### Camp echoes (after completion)
- **GRISEWOOD** *(writing out his account for the scrapbook, at the hall table, in a perfect butler's hand)*: "'On the fourteenth of June, eighteen sixty-two, at approximately twenty minutes to ten...'" **CASH:** "Nine-forty." **GRISEWOOD:** "Train time, sir. Everything in this family is train time."
- **WICK** *(waking in the gallery chair, seeing the Cornelius I portrait)*: "I knew HIS father." **GRISEWOOD:** "Sir, that would make you a hundred and twenty." **WICK:** "Bad hat. Good teeth." **GRISEWOOD:** *(after a long moment)* "...He did have good teeth."
- **HONORIA** *(if `ch7_mother` was played first and she is in the house, passing the gallery door)*: "Wick." **WICK:** "Honoria." *(beat)* **HONORIA:** "You still owe me a fall." **WICK:** "I caught every one." **HONORIA:** "That's what I mean." *(She goes. Nobody explains.)*

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Pay / keep / rob | +5 / +2 / +5 | +2 / 0 / 0 |

### Rewards
- Cornelius III's pocket watch (cosmetic; if wound, it shows real game time; if left, 9:40 forever).
  Scrapbook item 3 (Grisewood's account, written out by Grisewood "for the record").

### Notes for builders
- Canon (characters.md): "In Chapter 7, he says it to Cash in front of a portrait of Cornelius III, and
  it's true." This part is that moment. If a Ch7 main mission also stages it, keep this as the longer
  optional version and trim the main-mission beat to the line alone.

---

# 15. Hen Okafor: "Tired Horse, Owes Money"

**Theme:** Hen knew from his boots, the first week. She has been waiting five years for him to tell her.
She would never say this. Her per-member suspicion rises fastest; she confronts him in `ch4_snow_tracks`.
This questline is the tracking lessons around that confrontation, and what she does after.
**Questline reward:** **Hen's Eye** (tracking perk: footprints and hoofprints show age, weight and
"mood" in a short Hen-voiced caption) and a scout's map case.
**In the Know variant (Hard Questions or `ch4_snow_tracks` confession):** "Took you long enough."
Becomes his advance warning system for agents. In any Hen part after that, she reports Plunkett
positions to Cash privately before anyone else sees them ("Two Plunketts, east ridge, one has a cello.").

## cq_hen_1: Rider, Two Miles

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | Hen |
| Start | Coyote Elbow lookout; Big Lonesome prairie |
| Prerequisites | `ch1_horse_sense` |
| Window | Chapter 1 |
| Unlocks | `cq_hen_2` (Chapter 2); tracking |
| Showcases | tracking tutorial, a chase, honor choice |
| Length | 15 minutes |
| Reason to exist | Teaches tracking. Hen reads a stranger perfectly, then reads Cash. |
| Best laugh | Hen's three-word summaries of every person they pass. |

### 1. The rider
**[The lookout. HEN with a spyglass she doesn't need.]**

> **HEN:** Rider. Two miles. Tired horse. Owes money.
> **CASH:** How can you tell he owes money?
> **HEN:** Looking back more than forward. *(beat)* Come on.

### 2. Tracking (tutorial)
- Hen teaches tracking: hoofprint depth (weight), spacing (gait), a thrown shoe, a bootprint where the
  rider got down to drink. Each clue gives a Hen caption: "Heavy saddlebags. Not food." / "He walks
  pigeon-toed. Clerk." / "He bought these boots in Adequate. Haverty's. Cheapest pair."
- Then Hen points at Cash's own boots in the dust beside the clue.
  > **HEN:** Yours. Handmade. Five years ago. Resoled since, badly. By you.
  > **CASH:** I bought them off a dead man.
  > **HEN:** *(beat)* Hm.

### 3. The debtor
- The trail ends at a dry wash. The rider, **Inigo Tully**, a pigeon-toed clerk on a blown horse, is
  hiding with saddlebags of somebody else's money. Behind him, a bank agent, **Mr. Marlowe Vole** of
  the Harrowgate Savings & Trust, and two hired guns, are coming up the wash.
  > **TULLY:** It's mine. It's my savings. The bank called the note on my brother's farm and took his savings with it, and I took them back. *(beat)* I worked at the bank. I know where they keep it.

```choice
id: cq_hen_1.tully
prompt: "HEN: (to Cash, quietly) Bank man's coming. Your call."
witnesses: [chr_hen]
options:
  - key: a
    label: "Hold the wash."
    tag: kind
    line: "CASH: Go, Tully. We'll hold them."
    reply:
      - "(A short gunfight in the wash: Vole's two guns. Non-lethal option: shoot their hats and horses' reins.)"
      - "VOLE: (pinned behind a rock) You're interfering with a lawful recovery on behalf of the Harrowgate Savings & Trust!"
      - "CASH: (automatically) Article Six requires thirty days' notice, Mr. Vole. You gave him four."
      - "HEN: (reloading, not looking at Cash) Hm."
    effects: {cover: -5, honor: 5, flags_set: [tully_escaped]}
  - key: b
    label: "Send Vole the wrong way."
    tag: blame
    line: "CASH: (riding out to meet Vole) He went north. Toward the Captain's camp. You don't want to go there."
    reply:
      - "VOLE: (pale) The Grim Particulars' camp?"
      - "CASH: Steps One to Eleven."
      - "VOLE: (turning his horse) The bank will write it off."
    effects: {cover: 2, honor: 2, flags_set: [tully_escaped]}
  - key: c
    label: "Hand Tully over."
    line: "CASH: It's the bank's money. Let them have him."
    reply:
      - "HEN: (a long look) You can tell whose money it is from up here?"
      - "CASH: It's in their bags."
      - "HEN: (turning Kestrel's head for camp) Everything's in somebody's bags."
    effects: {honor: -5, loyalty: {chr_hen: -2}}
```

### 4. Riding back
> **HEN:** Most men out here, I read in a minute. Where they're from, where they're going, who they owe.
> **CASH:** What about me?
> **HEN:** You, I read in a minute. *(beat)* Then I keep reading. Five years. Still on the first page.

### Fail conditions
- Tully is killed: fail ("We came to see where a man was going. Not to end him there."). Retry.

### Optional and ambient lines
- **HEN** *(about passers-by on the ride)*: "Farmer. Happy. Lying about it." / "Drummer. Selling soap. Doesn't use it." / "Preacher. Owes the bank more than the Lord."
- **TULLY** *(fleeing)*: "Thank you! I'll name a son after you! What's your name?" **CASH:** "Cash." **TULLY:** "...I'll name a dog after you!"

### Camp echoes (after completion)
- **HEN** *(at camp, to the Captain, about Tully)*: "Clerk. Ran with his brother's money. Bank man followed. We stopped the bank man." **CAPTAIN:** "Good." **HEN:** "Cash knew the bank's rules." **CAPTAIN:** "Cash knows a lot of rules." **HEN:** "Hm."
- **KESTREL** *(Hen's horse; non-speaking)*: stands next to Biscuit at the horse line and the two mares ignore each other with enormous mutual respect.
- **HEN** *(teaching, later, any time the player tracks with her)*: "Don't look at the print. Look at what the print was looking at." / "Everybody leaves something. Most people leave everything."
- **VOLE** *(on a Big Lonesome wanted poster, if Cash held the wash)*: "INFORMATION SOUGHT regarding an outlaw who quoted Article Six of the Savings & Trust lending code. Reward: $10. The bank would also like to know how he knew."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Article Six | -5 | |
| Hold / misdirect / hand over | -5 / +2 / 0 | +5 / +2 / -5 |

### Rewards
- Tracking unlocked; Hen's Eye perk (level 1).

### Notes for builders
- Hen's horse is **Kestrel** (non-speaking; a lean dun mare). Hen's per-member suspicion rises +1 for
  every Cover slip she witnesses in her questline, per bible 6.1 (she is the fastest-rising member).

---

## cq_hen_2: Bowler Hat, Polite

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | Hen |
| Start | Applejack Orchard lookout; the Buttermilk Valley hedgerows |
| Prerequisites | `cq_hen_1`, `ch2_humble_pie` |
| Window | Chapter 2, before `ch2_harvest_ball` |
| Unlocks | `cq_hen_3` (Chapter 5) |
| Showcases | stealth observation, eavesdropping, Cover pressure |
| Length | 15 minutes |
| Reason to exist | Hen spots Plunkett agents near camp and wants to know what they want. Cash knows. |
| Best laugh | The agents' stakeout picnic. |

### 1. The sighting
**[The orchard lookout at dawn.]**

> **HEN:** Two riders. Hedge line, east. Bowler hats. Polite.
> **CASH:** How can you tell they're polite?
> **HEN:** They closed a gate behind them. *(beat)* Nobody closes gates. Come and look.

### 2. The stakeout
- Stealth along the hedgerows to within earshot. Two Plunkett agents have set up a stakeout: a tartan
  rug, a picnic basket, a telescope on a tripod, and a cello case. **Agent Dove** (the agent from
  `ch1_cordially_invited`) and **Agent Hilary Wagtail**, a young agent who brought his cello "for
  morale".
- Overheard (the player can creep closer for more lines; each closer step risks discovery):
  - **DOVE:** "Subject's camp confirmed. Wren says no approach. Observe only."
  - **WAGTAIL:** "What are we observing?"
  - **DOVE:** "Whether he's eating properly. Mrs. H. asked."
  - **WAGTAIL:** *(writing)* "Subject... eats stew."
  - **DOVE:** "Every day?"
  - **WAGTAIL:** "Apparently it's a different stew."
- Hen hears all of this. She looks at Cash.

### 3. Hen's question

```choice
id: cq_hen_2.agents
prompt: "HEN: (very low) 'Subject.' 'Mrs. H.' They're watching our camp for somebody's mother. Whose?"
witnesses: [chr_hen]
options:
  - key: a
    label: "\"Corny's.\""
    tag: blame
    line: "CASH: Corny's. His mother's very... worried."
    reply:
      - "HEN: (a long look) Corny's mother hired a detective agency to see if he's eating stew."
      - "CASH: He's an only child."
      - "HEN: (turning back to the telescope) Hm."
    effects: {cover: 5, honor: -1, loyalty: {chr_corny: -1}}
  - key: b
    label: "\"Nobody's. Let's go.\""
    tag: deflect
    line: "CASH: Nobody's. They're bored men with a cello. Let's go."
    reply:
      - "HEN: (not moving) You know what they want."
      - "CASH: I know what everybody wants. Money."
      - "HEN: (finally moving) They don't want money. They brought a cello."
    effects: {cover: 0}
  - key: c
    label: "Scare them off."
    tag: rough
    line: "(CASH puts a shot through the picnic basket.)"
    reply:
      - "WAGTAIL: (diving behind the cello case) Agent Dove! We're observed!"
      - "DOVE: (calmly folding the rug) Then the observation is complete. Good morning, whoever you are. (She raises her hat toward the hedge. Toward exactly where Cash is.)"
      - "HEN: She raised her hat at you."
      - "CASH: At us."
      - "HEN: At you."
    effects: {cover: -2, flags_set: [dove_saluted]}
```

### 4. Back at the lookout
> **HEN:** I don't need to know where you're from. *(beat)* I know where you're going. Toward trouble, mostly.
> **CASH:** Is that a question?
> **HEN:** No. *(She hands him the spyglass.)* I'm going to keep watching them. If they come closer than the hedge, I'll tell you first. Before the Captain.
> **CASH:** Why me first?
> **HEN:** *(walking away)* Because you'll want to know first.

- If Hen is **In the Know** (only possible here if a Hard Questions scene already happened), section 3
  is replaced: Hen says, before the agents speak, "Two Plunketts. One has a cello. They're for you. I'll
  move camp watch to the west side so the others don't see them." No choice; Cover +5.

### Fail conditions
- Discovered by the agents before section 3: they politely pack up and leave. The part completes
  with no Hen choice and Cover -2.

### Optional and ambient lines
- **WAGTAIL** *(playing the cello softly, badly)*: "It helps me concentrate." **DOVE:** "It helps the subject locate us, Wagtail."
- **HEN** *(after)*: "Polite. Told you."

### Camp echoes (after completion)
- **WAGTAIL** *(on a later chapter's agent patrol, with his cello)*: "Agent Dove says I'm to leave the cello at the office. I said Mr. Harrowgate's tracker likes it." **DOVE:** "She said 'Polite'. That's not liking." **WAGTAIL:** "From her, it's practically a sonata."
- **HEN** *(at the lookout, every morning this chapter, a single line)*: "Hedge line. Clear." / "Hedge line. Two hats. Picnic again." / "Hedge line. Cello." 
- **CAPTAIN** *(to Hen)*: "Anything on the hedge?" **HEN:** *(glancing at Cash)* "Birds." **CORNY** *(overhearing, very slightly offended)*: "That's my line."
- If `dove_saluted`: in Chapter 3, Agent Dove passes Cash in Splinter and tips her hat again, and Hen, beside him, tips hers back. Neither says anything. Cash says nothing either.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Corny's mother / nobody's / shoot the basket | +5 / 0 / -2 | -1 / 0 / 0 |

### Rewards
- Hen's Eye (level 2: shows Plunkett agents as distinct tracks: "Polished boots. Agency.").

### Notes for builders
- Agent Wagtail's cello is the source of Hen's canon line "Two Plunketts, east ridge, one has a
  cello." Wagtail reappears in later chapters with the cello in Tuttle teams.

---

## cq_hen_3: Ask Me in the Spring

| Field | Value |
|---|---|
| Chapter | 5 |
| Giver | Hen |
| Start | Mild Peril; a hidden spring in the Scorch, with a prospector |
| Prerequisites | `cq_hen_2`, `ch4_snow_tracks`, `ch5_mild_peril` |
| Window | Chapter 5, before `ch5_one_last_job` |
| Unlocks | `cq_hen_4` (Chapter 6) |
| Showcases | desert tracking, water-finding, the last chance to tell her before the reveal |
| Length | 20 minutes |
| Reason to exist | Three variants by what Cash did in the snow. In every one, Hen asks once more, or doesn't need to. |
| Best laugh | The prospector's reading of Cash, which is worse than Hen's. |

### 1. Water
**[Mild Peril. The canyon spring is low. HEN, filling canteens, drop by drop.]**

> **HEN:** There's another spring. South. The old prospectors used it. Tracks'll show it, if they're still there. Come.

- Desert tracking: animal trails converge on water (birds at dusk, javelina tracks, a dry wash's green
  line). Heat and stamina management. They find the spring, and a prospector's camp: **Magnolia "Mag"
  Dunphy**, seventy, a prospector who has lived at the spring for thirty years and has not seen a
  person in four.
  > **MAG:** *(looking Cash up and down)* Eastern. Money. Running. Bad at it. *(to Hen)* He yours?
  > **HEN:** He's ours.
  > **MAG:** Huh. Then you know.
  > **HEN:** I know.

### 2. The variant
- `ch4_snow_tracks` result decides the scene at the spring, at dusk:
  - **"Ask me in the spring"** (`hen_asked_spring`): Hen sits by the water. "It's spring. Somewhere. I'm
    asking." Full choice below with a confess option.
  - **Confessed** (Hen In the Know): Hen doesn't ask. She warns. "Ironside rider at the Savings & Trust
    yesterday. Grey coat. And Virgil went into town alone. I don't like the shape of it." She is
    tracking Virgil already. Choice below, without the confess option.
  - **Lied** (`hen_lied_to`): Hen fills canteens and says nothing for a long time. Then: "I won't ask
    again. I said that to myself in the snow. I'm saying it out loud now so it counts." Choice below,
    with a confess option that she cuts off.

```choice
id: cq_hen_3.spring
prompt: "HEN: (by the water, at dusk) Well?"
witnesses: [chr_hen]
options:
  - key: a
    label: "Tell her everything."
    tag: confess
    condition: "flag(hen_asked_spring) || flag(hen_lied_to)"
    line: "CASH: My name is Cornelius Harrowgate. My father owned the railroad. Now I do, if I go to Grand Terminus by the autumn and say 'present'. I don't want it. I want this."
    reply:
      - "HEN: (if asked in the spring) ...Took you long enough. (She hands him a canteen.) Drink. You're dry. You've been dry five years."
      - "HEN: (if lied to in the snow) (she stops filling the canteen, and her voice is very even) I said I wouldn't ask. I didn't ask. (beat) Thank you for not making me."
    effects: {flags_set: [hen_in_the_know, hen_told_at_spring]}
  - key: b
    label: "\"Watch Virgil.\""
    line: "CASH: Not about me. About Virgil. If he goes into town alone again, follow him. Tell me first."
    reply:
      - "HEN: (nodding slowly) First. Before the Captain."
      - "CASH: Before anyone."
      - "HEN: You think he'll sell us."
      - "CASH: I think he'll sell me. I think he'll sell all of you to do it."
    effects: {cover: 0, flags_set: [hen_watches_virgil]}
  - key: c
    label: "\"Not yet.\""
    line: "CASH: Not yet, Hen. After the bank. After this job, I'll tell you everything. I swear it."
    reply:
      - "HEN: (a long, level look) After the bank."
      - "CASH: After the bank."
      - "HEN: (standing; shouldering the canteens) Hm. (beat) Everything's after the bank. That's what banks are for."
    effects: {flags_set: [hen_after_the_bank]}
```

### 3. Mag's goodbye
- Mag gives Hen a hand-drawn map of every spring in the Scorch ("I'm done with 'em. Thirty years. They
  never ran dry once. People did.") and gives Cash advice nobody asked for:
  > **MAG:** Rich boy. Whatever you're running from, it's got better horses than you. Stop and turn round while you've still got water.

### Fail conditions
- Run out of water in the desert (the player can): Hen shares hers. Not a fail.

### Optional and ambient lines
- **MAG** *(to the spring)*: "Company, Clementine." (Her spring's name. Not that Clementine. **CASH** *(flinching)*: "What?" **MAG:** "The spring. I named her." **HEN:** "Hm.")
- **HEN** *(riding back, if confessed today)*: "The Captain won't hear it from me. That's yours to tell."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Confess at the spring | (In the Know: Cover per bible 6.1 Hard Questions rules: set to 50 if lower) | +3 |
| Watch Virgil / not yet | 0 | 0 |

### Rewards
- Mag's spring map (all water sources in the Scorch revealed). Hen's Eye level 3.

### Notes for builders
- `hen_watches_virgil` or Hen In the Know: in `ch5_dynamite_run`, Hen tails Virgil automatically (the
  plot.md option "send Corny/Hen" is pre-selected but can be changed). `hen_after_the_bank` adds a Hen
  line to the trial in `ch5_the_long_ride`: "He said after the bank. It's after the bank."

---

## cq_hen_4: Thinner

| Field | Value |
|---|---|
| Chapter | 6 (exile) |
| Giver | Hen (she tracks him down) |
| Start | Crawdad Landing, the crawfish docks at dawn |
| Prerequisites | `cq_hen_3`, `ch6_crawdad_landing`; before `ch6_the_vote` |
| Window | Chapter 6, exile |
| Unlocks | Hen's vote line; the scout's map case |
| Showcases | Hen reads him one last time; a short track together; Trust |
| Length | 15 minutes |
| Reason to exist | Hen finds him in exile and reads what five days of honest work did to him. |
| Best laugh | Hen's reading of the forty cents. |

### 1. Read
**[The crawfish dock at dawn. CASH in a ruined shirt hauling traps. HEN standing on the dock. He didn't
hear her come. Nobody ever does.]**

> **HEN:** Thinner. Hands cut from the traps. Sunburn on the left side, from the pole. Slept in a boat. *(beat)* Washed your own shirt. Badly. With swamp water. *(beat)* Earned something. Forty cents. You keep it in your left boot. You check it's there when you think nobody's looking.
> **CASH:** How did you know about the forty cents?
> **HEN:** You just checked.

### 2. The track
- Hen didn't come only to read him. She's found Virgil's trail (this sets up `ch6_settling_accounts`
  without replacing it). A short swamp-tracking section together: a skiff's drag marks, a cigar band
  from a brand only Thaddeus's party smokes, a clerk's neat bootprint at a landing.
- Hen's captions: "Virgil. Polished shoes. Walks like he's counting." / "Two men with him. Grey coats.
  Heavy." / "He stopped here and looked back. He's sorry. Not sorry enough."

### 3. On the dock

```choice
id: cq_hen_4.dock
prompt: "HEN: (at the end of the trail, looking at him, not the water) The vote's in three days. What do you want me to say?"
witnesses: [chr_hen]
options:
  - key: a
    label: "\"The truth.\""
    tag: kind
    line: "CASH: Whatever's true. You've always known more about me than I did. Say that."
    reply:
      - "HEN: (nodding) Then I'll say his boots were handmade, and he resoled them himself, badly, five times, because he wanted to keep walking with us. (beat) That's all. That's the whole case."
    effects: {trust: 8, flags_set: [hen_vote_boots]}
  - key: b
    label: "\"Nothing. Abstain.\""
    line: "CASH: Don't say anything. Abstain. It's not your fight."
    reply:
      - "HEN: (a dry breath that might be a laugh) You've been my fight for five years. I've just been quiet about it."
    effects: {trust: 5}
  - key: c
    label: "\"Tell them I'm sorry.\""
    line: "CASH: Tell them I'm sorry. That I'd do it differently."
    reply:
      - "HEN: Would you?"
      - "CASH: (beat) No. I'd have told you sooner. That's all I'd change. You."
      - "HEN: (looking away, at the water, for a long time) ...Hm."
    effects: {trust: 5, honor: 1, flags_set: [hen_sooner]}
```

### 4. The map case
- Hen gives him her scout's map case: every trail she ever marked in the Territory, five years of
  notes. On the inside of the lid, in small handwriting: *C.C. Boots: handmade. Waiting.* And under it,
  a newer line: *Told me. (Spring / snow / dock — see which.)*, with the right one circled for how
  and where he told her (or, if he never did before the reveal, *Told everyone. Close enough.*).

### Fail conditions
- None.

### Optional and ambient lines
- **HEN** *(leaving)*: "Wash the shirt in the river, not the swamp. The swamp's dirtier than you are."
- **CORNY** *(arriving)*: "Miss Okafor." **HEN:** "Corny. Two hundred yards. Sleeping in a boat. Didn't hear me either."

### Camp echoes (after completion)
- **HEN** *(on the track, a caption over Virgil's last bootprint)*: "He stopped here and looked at the water a long time. Thinking about drowning, or about money. With Virgil it's the same face."
- **CASH** *(at the end of the trail)*: "Will you take me with you? When you go after him?" **HEN:** "Not yet. When the gang says. Then yes." *(beat)* "I don't track for one person. I never have. That's the rule." **CASH:** "You broke it today." **HEN:** "Today I was tracking you."
- **CORNY** *(after Hen has gone, picking up a single dun hair from the dock)*: "Her horse was here all night, sir. She sat on the dock all night before she let you see her." **CASH:** "Why?" **CORNY:** "Reading you, I expect. She's a slow reader when it matters."
- Post-part Hen bark (after `ch6_the_vote`): "Rider. Coming home. Thinner. Owes nothing.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Truth / abstain / sorry | +8 / +5 / +5 | 0 / 0 / +1 |

### Rewards
- Scout's map case (reveals all trails in every visited region; Hen's Eye level 4).

### Notes for builders
- `hen_vote_boots`: Hen's line in `ch6_the_vote` (writers of Ch6: optional variant).

---

# 16. Senior Agent Horace Wren: "The Itinerary"

**Theme:** Wren never chases. He is simply *there*. He plays along with every cover story, gravely. He
has pursued forty-one heirs. This questline is four meetings off the books, in which Wren is never once
dishonest, and Cash learns what the agency is for.
**Questline reward:** **Wren's Itinerary** (a readable that updates each chapter with Wren's notes on
Cash's movements, `joke_agency_15` style) and, at the end, Wren's fountain pen.
**Agency rules apply** (bible 5.4): Wren never lies, never shoots, never raises his voice, and never
blows Cash's Cover in front of the gang. Cover costs in agent parts come only from what gang members
see or hear, never from what Wren says.

## cq_wren_1: The Next Table

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | none (Wren is simply there) |
| Start | Humble Pie, Mrs. Coxall's Tea Room |
| Prerequisites | `ch1_cordially_invited`, `ch2_humble_pie` |
| Window | Chapter 2 |
| Unlocks | `cq_wren_2` (Chapter 3); Wren's Itinerary |
| Showcases | social stealth, pickpocketing, Cover with a gang witness |
| Length | 15 minutes |
| Reason to exist | Wren at the next table while Cash takes Pip for cake. The itinerary is in his coat. |
| Best laugh | Wren giving his regards to Cash's "aunt", who is Pip. |

### 1. Cake
**[Mrs. Coxall's Tea Room, Humble Pie: lace, doilies, a cake stand. CASH has brought PIP, because Pip
won a ribbon at the fair and asked for "a proper cake, like a gentleman". At the next table, alone,
with a pot of tea and a newspaper: SENIOR AGENT HORACE WREN.]**

> **WREN:** *(not lowering the newspaper)* Good afternoon.
> **PIP:** *(whispering)* Cash. That man's got a pen behind his ear. Is he a writer?
> **CASH:** He's a dentist.
> **WREN:** *(turning a page)* Do give my regards to your dentist.

- The proprietress, **Mrs. Minta Coxall**, serves Pip a slice the size of a hat. Pip eats it using
  every piece of cutlery on the table, in the correct order, because he's watched Cash.
  `[HABIT CHECK: refined (correct Pip's fork order) / rough (let him) | -2, witness chr_pip]`

### 2. The itinerary
- Wren's itinerary (a small leather book) is in his coat's outer pocket. Objective: lift it without Pip
  noticing and without Wren... Wren will notice. Wren always notices. The question is whether he lets
  it go. Pickpocket minigame while Wren reads.
- Success: the book is in Cash's hand. Wren, without looking up: "Page eleven is the most interesting,
  I think." It is: *"2:00 Mr. H. sighted. Tea room. With a boy. 2:04 Mr. H. sighted us. 2:05 Boy is
  eating with the fish fork. Mr. H. has taught him well, or badly. Note for Mrs. H.: he is good with
  children."*

### 3. Pip's question

```choice
id: cq_wren_1.aunt
prompt: "PIP: (loudly) Cash, who's the dentist talking to? Does he know your family?"
witnesses: [chr_pip]
timer_s: 6
default: b
options:
  - key: a
    label: "\"He knew my aunt.\""
    tag: blame
    line: "CASH: He knew my aunt. Back east. She had very bad teeth."
    reply:
      - "WREN: (folding the newspaper, rising, placing coins on the table) Indeed. Do give my regards to your aunt."
      - "PIP: (to Wren) I'm not his aunt."
      - "WREN: (with the smallest bow) Then do give my regards to whoever you are, young sir. You hold a fork like a gentleman."
      - "PIP: (glowing) Cash taught me."
      - "WREN: (to Cash, mildly) Did he."
    effects: {cover: 2, flags_set: [wren_regards_aunt]}
  - key: b
    label: "Hum and eat cake."
    tag: deflect
    line: "(CASH hums. It is the Harrowgate Quadrille. He doesn't notice.)"
    reply:
      - "WREN: (very slightly raising an eyebrow, and humming the next bar, exactly, as he leaves)"
      - "PIP: You both know the same song."
      - "CASH: It's a common song."
      - "MRS. COXALL: (clearing plates) It's not, dear. It's on the sheet music as 'rarely performed'."
    effects: {cover: -2}
  - key: c
    label: "Offer Wren the cake."
    tag: refined
    line: "CASH: (sliding the cake stand across) The lemon's very good. You'll want the lemon."
    reply:
      - "WREN: (accepting one slice, with gravity) Thank you. I have been on the road some weeks."
      - "PIP: (whispering) Why are we feeding the dentist?"
      - "CASH: Professional courtesy."
      - "WREN: (to Pip) The best kind, young sir."
    effects: {cover: -2, honor: 1, flags_set: [wren_cake]}
```

### 4. The bill
- Wren has paid for their table as well. A note under the teapot: *"Cake, two. Tea, one. Courtesy,
  extended. — H.W."* If Cash took the itinerary, a second line: *"Please return the itinerary at your
  convenience. I have a copy. I always have a copy."*

### Fail conditions
- None. A failed pickpocket means Wren hands Cash the itinerary anyway, as he leaves: "You dropped this. It's mine, but you dropped it."

### Optional and ambient lines
- **MRS. COXALL** *(to Wren)*: "More hot water, sir?" **WREN:** "Thank you. I never nap, but I do steep."
- **PIP** *(leaving)*: "That was the best cake I ever had." **CASH:** "It was adequate." **PIP:** "That's a town, Cash."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Fork order | -2 | |
| Aunt / hum / cake | +2 / -2 / -2 | 0 / 0 / +1 |

### Rewards
- Wren's Itinerary (readable; new pages appear each chapter after Wren parts and main missions).

### Notes for builders
- The Itinerary pages are written in the `joke_agency_15` format: time stamps, flat observations, one
  dry note per page.

---

## cq_wren_2: The 9:40

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | none (Cash boards a train; Wren is on it) |
| Start | Splinter depot; the H.T. 9:40 to the Hollerhorn junction |
| Prerequisites | `cq_wren_1`, `ch3_the_timetable` |
| Window | Chapter 3 |
| Unlocks | `cq_wren_3` (Chapter 5) |
| Showcases | train interior traversal, a conversation on the move, a choice to jump |
| Length | 15 minutes |
| Reason to exist | Wren on a train, uncapturing. The first real conversation. |
| Best laugh | The conductor punching Cash's ticket with the Plunkett eye. |

### 1. Aboard
- Cash, on a scouting errand for the Comet job (the Captain wants the Hollerhorn junction's switch
  timings), rides the 9:40 out of Splinter in a cheap coach. Pratt is with him, in another car, also
  scouting. The conductor, **Mr. Jessop Bunt**, punches his ticket: the hole is in the shape of an open
  eye.
  > **BUNT:** Compliments of the gentleman in the parlour car, sir. He's paid your fare. And mine, I think. He's very thorough.

### 2. The parlour car
- Cash can go to the parlour car or try to leave the train (jump; the 9:40 is doing 40 km/h along a
  river gorge; possible but a hard landing and the Captain's timings are lost). Wren is in the parlour
  car with tea for two.

> **WREN:** Sit, sir. Your colleague is two cars back, reading a timetable upside down. We have eleven minutes before he finishes.
> **CASH:** You're not going to net me?
> **WREN:** There are no nets on the 9:40, sir. The 9:40 is a courtesy. *(pouring)* I wanted to ask you a question. Professionally.
> **CASH:** Ask.
> **WREN:** Why the Grim Particulars?

```choice
id: cq_wren_2.why
prompt: "WREN: Why the Grim Particulars, sir? Of all the people in the Territory."
witnesses: []
options:
  - key: a
    label: "\"They chose me.\""
    tag: kind
    line: "CASH: Everyone else I've ever known was assigned to me. Nannies, tutors, a fencing master, a valet. They chose me. In the middle of a robbery. On sight."
    reply:
      - "WREN: (writing nothing, for once) That is the most persuasive answer I have heard in eighteen years."
      - "CASH: It's not an answer. It's a fact."
      - "WREN: The best answers usually are."
    effects: {honor: 1, flags_set: [wren_why_chose]}
  - key: b
    label: "\"It's fun.\""
    line: "CASH: It's fun. That's all. You'd understand if you ever did anything fun."
    reply:
      - "WREN: (a pause) I once took the 9:40 the whole way to the coast, sir, without a client. In 1879. I looked out of the window the entire time."
      - "CASH: Was it fun?"
      - "WREN: It was the most disorderly thing I have ever done. I think of it often."
    effects: {flags_set: [wren_why_fun]}
  - key: c
    label: "\"Why the agency?\""
    tag: deflect
    line: "CASH: Why the agency, Wren? Of all the jobs."
    reply:
      - "WREN: (stirring) Because I was a footman, sir, and footmen spend their lives waiting outside doors. I wanted to be the one who knew who was coming through them."
      - "CASH: And now?"
      - "WREN: Now I wait outside yours."
    effects: {flags_set: [wren_why_agency]}
```

### 3. Pratt
- Pratt, having turned his timetable the right way up, arrives in the parlour car. Wren is reading a
  newspaper at the next table as if he has been alone all journey.
  > **PRATT:** Cash! I've found the junction timings! And there's a man in our car who says this train has a tea service! Is this the tea service?
  > **WREN:** *(lowering the paper one inch)* It is, sir. Do help yourself. The gentleman was just leaving.
  > **PRATT:** *(sitting, delighted, to Cash)* Who's the gentleman?
  > **CASH:** A dentist.
  > **PRATT:** He's got lovely teeth.
  > **WREN:** *(standing)* Thank you, sir. Do give my regards to your encyclopaedia.

- Pratt, alone with Cash: "How'd he know about my encyclopaedia?" `[HABIT CHECK: none; this is a Cover prompt]` Cash: blame (Pratt talks about it in his sleep, +5), deflect ("Everyone knows about your encyclopaedia, Pratt.", 0), or half-truth ("He's been following us." -5 if Pratt thinks about it; Pratt: "Following us? A dentist? ...To fix our teeth?").

### Fail conditions
- None. Jumping from the train ends the part early (no Wren conversation; the itinerary notes:
  *"9:52 Mr. H. left by the window. The door was unlocked."*).

### Optional and ambient lines
- **BUNT** *(to Pratt)*: "Ticket, sir. ...This is a ticket to a circus, sir. In 1881." **PRATT:** "It's all I had."
- **WREN** *(leaving, to Bunt)*: "Mr. Bunt. The gentleman in the parlour car will be alighting at the junction. Please ensure he isn't late."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Pratt prompt: blame / deflect / half-truth | +5 / 0 / -5 | |
| Why: chose | | +1 |

### Rewards
- Itinerary page: *"9:40. Mr. H. aboard. Tea. He said 'they chose me'. I have been thinking about it all morning."* (varies by option).

### Notes for builders
- The Captain's switch timings are a key item; if the player jumped, the Captain gets them from
  Pratt anyway (Pratt: "They were upside down but they were there.").

---

## cq_wren_3: Forty-One Heirs

| Field | Value |
|---|---|
| Chapter | 5 |
| Giver | Wren (an invitation on a silver tray, for once delivered to an empty room so nobody sees) |
| Start | Last Resort, the Bright Water Laundry |
| Prerequisites | `cq_wren_2`, `ch5_nanny` |
| Window | Chapter 5, before `ch5_one_last_job` |
| Unlocks | `cq_wren_4` (Epilogue) |
| Showcases | social, a visit, a straight scene |
| Length | 15 minutes |
| Reason to exist | Wren introduces Cash to heir number twenty-six, who went home, signed her papers, and ran a laundry anyway. |
| Best laugh | The heiress's laundry ledger, in which every customer's shirt is a line item called "Sundries". |

### 1. The card
- On Cash's bedroll at Mild Peril, under a stone: an engraved card. *"Senior Agent Wren requests the
  pleasure of your company at the Bright Water Laundry, Last Resort, at four. This is not a capture.
  You have my word, which you have found to be good."*
- If a gang member could see the card (Cover hazard): Hen, nearby, reads it first. "Laundry." **CASH:**
  "My shirt." **HEN:** "You've never washed a shirt." **CASH:** "That's why I need a laundry." (Cover 0;
  Hen notes it.)

### 2. The laundry
**[A steaming laundry in a failing spa town. Copper tubs. Lines of white shirts. A woman of fifty with
her sleeves rolled up, ironing: MRS. LEORA GAUNT. WREN sits on a crate, hat on his knee.]**

> **WREN:** Mrs. Gaunt, may I present Mr. Calloway. Mr. Calloway, Mrs. Gaunt. Heir number twenty-six.
> **MRS. GAUNT:** *(not stopping ironing)* Soap. The Merrivale soap fortune. I ran off at nineteen with a trapeze artist. Horace fetched me back for my father's funeral. *(beat)* In a net.
> **WREN:** A very soft net.
> **MRS. GAUNT:** I signed everything. Took my seat on the board. Sold the whole company to my cousin for one dollar, and came out here and bought a laundry. *(She holds up a shirt.)* I like knowing what clean is. Nobody at the soap company ever did.

- Mrs. Gaunt's laundry ledger is open on the counter. Every customer's line is marked "Sundries". (If
  Cash completed `cq_virgil_1`, he notices; Wren, watching him notice: "A common heading, sir.")

### 3. The question

```choice
id: cq_wren_3.heirs
prompt: "WREN: Forty-one heirs, sir. Forty enjoyed their inheritance. Mrs. Gaunt gave hers away. Neither, I think, is what you mean to do."
witnesses: []
options:
  - key: a
    label: "\"What do I mean to do?\""
    line: "CASH: What do I mean to do, Wren? You always know."
    reply:
      - "WREN: (after a long time) You mean to run until it's too late to choose, sir. So that you won't have chosen."
      - "CASH: (very quietly) That's not fair."
      - "WREN: No. It's accurate. I am rarely asked to be fair."
    effects: {honor: 1, flags_set: [wren_too_late]}
  - key: b
    label: "Ask Mrs. Gaunt."
    tag: kind
    line: "CASH: (to Mrs. Gaunt) Was it worth it? Going back?"
    reply:
      - "MRS. GAUNT: (setting down the iron) Going back was the worst week of my life. Signing was the best afternoon. Because I chose who got it. (beat) If I'd never gone back, my uncle would've had it. He'd have sold it to the glue works. It's a soap company. You can't sell a soap company to a glue works. It's an insult to the horses."
      - "WREN: (softly) That, sir, is the point."
    effects: {honor: 2, flags_set: [gaunt_advice]}
  - key: c
    label: "Learn to iron a shirt."
    tag: rough
    line: "CASH: Mrs. Gaunt. Would you teach me to iron a shirt?"
    reply:
      - "MRS. GAUNT: (looking at him, then at Wren, then laughing) Forty-one heirs, Horace, and this is the first one who asked me that."
      - "(A short ironing minigame. Cash scorches the first shirt. The second is passable.)"
      - "MRS. GAUNT: There. Now you know one thing you didn't know at breakfast. That's how it starts."
    effects: {cover: 2, flags_set: [cash_can_iron]}
```

### 4. Straight beat
**[Outside. Dusk over the dead spa town. Wren puts on his hat. This plays straight.]**

> **WREN:** Something is going to happen soon, sir. I don't know what. I know that your uncle's men have been in the Savings & Trust twice this week, and that your treasurer has a sister he doesn't have.
> **CASH:** Are you warning me?
> **WREN:** The Handbook does not permit me to warn you, sir. It permits me to observe that you have friends, and that friends are a property worth protecting. *(He touches his hat.)* Good evening.

### Fail conditions
- None.

### Optional and ambient lines
- **MRS. GAUNT** *(to Wren)*: "You still never nap, Horace?" **WREN:** "Never, Leora." **MRS. GAUNT:** "You look like a man who should."
- `cash_can_iron`: in `ch6_rain_check`, the canon line "He admits he can't wash a shirt" can gain "...but I can iron one. Badly. A soap heiress taught me." (writers of Ch6, optional).

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Too late / Mrs. Gaunt / iron | 0 / 0 / +2 | +1 / +2 / 0 |

### Rewards
- Itinerary page: *"4:00 Laundry. Mr. H. ironed a shirt. Scorched one. Note for Mrs. H.: he is learning."*

### Notes for builders
- Wren's warning is deliberately oblique; it cannot prevent `ch5_one_last_job`. Its purpose is so that
  in Chapter 6, `ch6_tea_with_wren` lands as a continuation.

---

## cq_wren_4: The Last Itinerary

| Field | Value |
|---|---|
| Chapter | Epilogue |
| Giver | Wren |
| Start | Second Thoughts, the Plunkett picnic site on the hilltop; the town |
| Prerequisites | `cq_wren_3`, `ep_second_thoughts`; before `ep_last_invitation` |
| Window | Epilogue |
| Unlocks | Wren's fountain pen; picnic variants in `ep_last_invitation` |
| Showcases | errands, a planning scene, a quiet goodbye |
| Length | 15 minutes |
| Reason to exist | Wren is retiring. He has planned the picnic to the minute and has one item he can't arrange himself. |
| Best laugh | Wren's picnic itinerary, which schedules "2:14 Spontaneous joy". |

### 1. The plan
**[The hilltop above Second Thoughts. WREN with a measuring tape, laying out a picnic rug to the
inch.]**

> **WREN:** My last assignment, sir. A picnic. I have planned it as I plan everything. *(He hands Cash the itinerary.)*

- The itinerary (readable): *"1:00 Arrival. 1:05 Rugs. 1:20 Agent Tuttle's theme ('A Summer's Day,
  Finally'). 1:45 Sandwiches. 2:00 Mr. Quiet's toast (cards). 2:14 Spontaneous joy. 2:30 Agent Webb
  decides. 3:00 Departure, unless otherwise."*
> **CASH:** You've scheduled spontaneous joy.
> **WREN:** I have allowed sixteen minutes for it. If it overruns, I shall be delighted.

### 2. The errands
- Wren needs three things he can't arrange himself (each a short errand in Second Thoughts):
  1. **A cake** from the Second Thoughts bakery, whose baker revises the order twice.
  2. **Permission** from Granny Sorrow (Hollow Jug Society) to picnic on "her" hill. She grants it in
     exchange for a jug being present ("for the decisions").
  3. **A guest.** Wren hands Cash an envelope addressed in his own hand: *To Mrs. H. Harrowgate.*

```choice
id: cq_wren_4.guest
prompt: "WREN: (handing over the envelope) I have never once asked a client's family to a social occasion. It is not in the Handbook. Will you deliver it, sir, or shall I?"
witnesses: []
options:
  - key: a
    label: "\"I'll deliver it.\""
    tag: kind
    line: "CASH: I'll take it to her myself. On horseback. She'll like that."
    reply:
      - "WREN: (a pause) Thank you, sir. (beat) She will come in a carriage and pretend she was passing."
      - "CASH: She will."
      - "WREN: I have scheduled her for 1:50."
    effects: {trust: 2, flags_set: [honoria_at_picnic]}
  - key: b
    label: "\"Invite the gang too.\""
    line: "CASH: Invite the Grim Particulars. All of them. Properly. Engraved."
    reply:
      - "WREN: (taking out a second envelope, already written, already engraved) I took the liberty, sir."
      - "CASH: Of course you did."
      - "WREN: I always have a copy."
    effects: {trust: 2, flags_set: [gang_engraved_invite]}
  - key: c
    label: "\"Why invite her?\""
    line: "CASH: Why do you want her there, Wren?"
    reply:
      - "WREN: Because she retained me to bring you home alive, sir. And I should like her to see that I have, and that home turned out to be somewhere else. (beat) It is the only report I have ever wanted to deliver in person."
    effects: {trust: 5, flags_set: [honoria_at_picnic, wren_report_in_person]}
```

### 3. The pen
- Wren takes the fountain pen from behind his ear, the one he has carried the whole game, and gives it
  to Cash.
  > **WREN:** For your correspondence, sir. Your mother says you never write.
  > **CASH:** I'll write.
  > **WREN:** *(not believing it, kindly)* Do give my regards to your correspondence.

### Fail conditions
- None.

### Optional and ambient lines
- **SECOND THOUGHTS BAKER:** "One cake. On reflection, two. On further reflection, one very large one."
- **GRANNY SORROW** *(to Wren)*: "You never nap? Sugar, you've never lived."

### 4. The hilltop at dusk (straight beat)
**[The rug is laid. The itinerary is pinned to it with a stone. Wren and Cash stand on the hill looking
down at Second Thoughts. This plays straight, then lets one line undercut it.]**

> **WREN:** Forty-two heirs, sir. You'll be in the report as the forty-second. I shan't say which column.
> **CASH:** There are columns?
> **WREN:** "Enjoyed", "declined", and a third I have never had to use until now.
> **CASH:** What's the third?
> **WREN:** "Arrived." *(He picks up the measuring tape and checks the rug once more. It hasn't moved.)* One sixteenth of an inch, sir. The wind. I shall allow it.

### Optional and ambient lines (more)
- **MABEL** *(arriving early with a hamper, seeing the itinerary)*: "Horace! You've scheduled spontaneous joy!" **WREN:** "Sixteen minutes, Agent Tuttle." **MABEL:** "Make it twenty. I'm bringing a band."
- **CORNY** *(arriving, if `corny_letter_unsent`)*: "Mr. Wren. I've a letter in my pocket I haven't sent." **WREN:** "I have scheduled you for 2:30, Agent Webb. Bring it.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Deliver / gang / why | +2 / +2 / +5 | |

### Rewards
- Wren's fountain pen (any letter Cash writes in the epilogue is in his own hand; collectible letters
  to Honoria unlock).

### Notes for builders
- Flags feed `ep_last_invitation`. `honoria_at_picnic`: Honoria arrives at 1:50 "passing". The canon
  "decline: he laughs for the first time in the game" is preserved: Wren does not laugh here.

---

# 17. Agent Mabel Tuttle: "Tonight's Theme"

**Theme:** Mabel treats every capture like an event: seating charts, timing, music, a buffet for the
agents, and a theme. She is a lasso champion of three state fairs and enormously happy. This
questline is three events she plans, one capture, one kindness, and one theme she lets Cash choose.
**Questline reward:** **Mabel's Lasso** (a champion's rope: faster throw, longer reach, and a bark
from Mabel if she's within a mile: "Lovely form!") and a framed theme card.
**Agency rules apply** (bible 5.4).

## cq_mabel_1: Autumn Harvest

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | none (an event Mabel has planned) |
| Start | Humble Pie, the Harvest Fair barn dance |
| Prerequisites | `ch2_humble_pie` |
| Window | Chapter 2, before `ch2_harvest_ball` |
| Unlocks | `cq_mabel_2` (Chapter 4) |
| Showcases | dance minigame, capture evasion in a crowd, Cover |
| Length | 15 minutes |
| Reason to exist | A themed capture at a barn dance, while the gang is dancing. Theme: Autumn Harvest. |
| Best laugh | Mabel's Lasso Brigade doing a square dance as a pincer movement. |

### 1. The dance
**[The Humble Pie barn, hay bales, lanterns, a fiddle band. LETTIE, HOB and PIP are at the dance. The
caller, **MR. JEPHTHAH PLUMB**, on a barrel.]**

> **PLUMB:** Grab your partner, swing 'em round, the harvest's in and the moon's come down!
> **LETTIE:** *(to Cash)* Dance with me. I'm not asking. Hob's trodden on me twice.
> **HOB:** Three times, friend. I counted for her.

- A square-dance minigame (calls and inputs). Cash is a perfect dancer and must dance *badly* to avoid
  Cover slips. `[HABIT CHECK: refined (dance it beautifully) / rough (stomp) | -2 per figure, witness chr_lettie]`
- Halfway through, the band changes. Six new dancers in matching gingham join the set. Each has a
  coiled rope at the hip. At the barn door, a woman in a gingham dress the size of a tent, holding a
  card that says **TONIGHT'S THEME: AUTUMN HARVEST.**

### 2. The pincer
- Mabel's Lasso Brigade dance the square as a capture: every figure brings two of them closer to Cash.
  The player must keep dancing (stopping draws the gang's attention), and use the figures to slip
  the ropes: "allemande left" past one, "do-si-do" round another.
- **MABEL** *(calling, from beside Plumb, who has given up)*: "Swing your partner, swing him wide, now
  lasso the gentleman on the far side!"
- Lettie notices nothing; she's counting Cash's missteps on her hat band. Pip notices everything and
  joins in.

```choice
id: cq_mabel_1.pincer
prompt: "(The Brigade's lead dancer has a loop ready. Mabel is beaming. Lettie has your hand. The figure is 'promenade'.)"
witnesses: [chr_lettie, chr_hob, chr_pip]
timer_s: 6
default: b
options:
  - key: a
    label: "Promenade out the door."
    line: "CASH: (to Lettie) Promenade. All the way. Don't stop."
    reply:
      - "(They promenade straight out of the barn and into the night. Lettie, laughing, keeps going because she thinks it's a joke.)"
      - "MABEL: (from the doorway, delighted) Oh, LOVELY exit! Positions, everyone! We'll do the reel next week!"
      - "LETTIE: (outside, breathless) Why'd we leave?"
      - "CASH: Hob was about to tread on you."
    effects: {cover: 2}
  - key: b
    label: "Swing the lead dancer."
    tag: rough
    line: "(CASH swings the lead Brigade dancer so hard he sails into a hay bale.)"
    reply:
      - "MABEL: (clapping) Ten out of ten! Too vigorous for a reel, but ten!"
      - "HOB: (helping the dancer out of the hay) Easy, friend. He's not mad at you. He's mad at the dance."
    effects: {cover: 1}
  - key: c
    label: "Dance with Mabel."
    tag: refined
    line: "(CASH crosses the floor and offers Mabel his hand, with a perfect bow.)"
    reply:
      - "MABEL: (taken entirely by surprise; taking it) Oh! Oh, Mr.— (catching herself, Handbook rule two) —Mr. Partner!"
      - "(They dance one figure. It is the best dancing the Humble Pie barn has ever seen. The Brigade stop to watch. At the end Mabel curtseys.)"
      - "MABEL: (quietly) The theme was Autumn Harvest, sir. I think you've rather harvested me. (Louder) Brigade! Stand down! He's danced with the hostess. It's only polite."
      - "LETTIE: (watching from the hay bales) Cash. Who was that? Why can you DANCE?"
    effects: {cover: -5, flags_set: [danced_with_mabel]}
```

### 3. After
- If Cash is caught (fails the evasion before the choice): Plunketted (Courtesy variant: the car is
  decorated in autumn leaves; Pomfrey wears a sprig of wheat). Lettie, next day: "You left with six
  people in gingham. Who were they?" (Cover prompt: blame "a square-dance club", +5; deflect; or
  half-truth "admirers", -5 if she thinks about it).

### Fail conditions
- Draw a weapon in the barn: the dance ends in a brawl; Sheriff's deputies arrive (wanted +1).

### Optional and ambient lines
- **PLUMB** *(to Mabel)*: "Ma'am, I don't know these calls." **MABEL:** "They're new, dear. I wrote them on the train."
- **MABEL** *(to a Brigade agent)*: "Remember: we are lassoing the gentleman, not the horse. We are not doing the horse again."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Dancing Habit Checks | -2 each | |
| Door / swing / dance with Mabel | +2 / +1 / -5 | |

### Rewards
- Theme card: *AUTUMN HARVEST* (camp collectible). Mabel's escalating theme cards are collected in a
  set (Autumn Harvest, Rustic Woodland, Winter Wonderland, A Quiet Evening In, and the one in Part 3).

### Notes for builders
- The Brigade use the systemic Tuttle-team AI in a dance-formation mode.

---

## cq_mabel_2: The Happy Couple

| Field | Value |
|---|---|
| Chapter | 4 |
| Giver | Mabel (by note: "Not a capture. A favour. The Handbook does not forbid favours. I checked.") |
| Start | Pickaxe, the miners' row; the Glory Hole Mine company office |
| Prerequisites | `ch4_mabels_wedding` |
| Window | Chapter 4, before `ch4_glory_hole` |
| Unlocks | `cq_mabel_3` (Chapter 7) |
| Showcases | a small heist (paperwork), honor |
| Length | 15 minutes |
| Reason to exist | The couple Mabel married off in her trap are being evicted. She can't break the law. Cash can. |
| Best laugh | Mabel's wedding receipts, itemised, including "one (1) heir, did not attend reception". |

### 1. The note
- A note pinned to Biscuit's saddle: *"Dear Mr. Harrowgate. I am so sorry about the wedding. It was a
  lovely wedding. The couple are lovely. Now they are being turned out of their cabin by the mine
  company because Mr. Brisk took three days' leave for the honeymoon. I paid for the honeymoon. I feel
  responsible. I cannot rob a mine company. You can. Theme: Justice. Fondly, M. Tuttle."*

### 2. The couple
**[A miner's cabin, snow to the windowsills. TOBYN and LAVENDER BRISK, newly married, packing a single
trunk.]**

> **TOBYN:** Three days. That's what I took. Company rule's two days for a funeral and none for a wedding.
> **LAVENDER:** The lady who paid for it all said she'd fix it. Big lady. Lovely hat. She cried at the vows. I liked her.
> **TOBYN:** *(to Cash, uncertain)* You were at the wedding. You danced with her. You danced... very well.

### 3. The office
- The eviction notice is signed by the mine's housing agent, **Mr. Corliss Mole**, and filed at the
  company office. Options: steal and burn the eviction file (night stealth), forge a "leave granted"
  order (Pratt helps, if available: "I can do any signature but my own."), or confront Mole.
- Mole, confronted: "Rules are rules, sir. Two days for a funeral. None for a wedding. The company
  doesn't recognise weddings. They're not productive."

```choice
id: cq_mabel_2.mole
prompt: "MOLE: (holding the eviction notice) Unless you have authority from the Board, sir, there's nothing to be done."
witnesses: []
options:
  - key: a
    label: "\"I have authority.\""
    tag: refined
    line: "CASH: (taking the notice, writing across it in a hand Mole has seen on the bottom of every company circular for thirty years: 'Leave granted. C.P.H. IV.') There."
    reply:
      - "MOLE: (staring at the initials, then at Cash, then sitting down very suddenly) ...Granted. Yes. Granted, sir."
      - "CASH: And amend the rule. Three days for a wedding."
      - "MOLE: (writing) Three days. For a wedding. (beat) Sir, is the Board aware you're in Pickaxe?"
      - "CASH: The Board isn't aware of anything, Mr. Mole. It's how they've lasted."
    effects: {honor: 3, flags_set: [cph_signed_pickaxe]}
  - key: b
    label: "Burn the file."
    tag: rough
    line: "(CASH takes the file, walks to the office stove, and puts it in.)"
    reply:
      - "MOLE: That's company property!"
      - "CASH: It's ash. Ash isn't anybody's."
      - "(Mole, deciding the paperwork to replace it is beyond him, lets it go.)"
    effects: {honor: 1}
  - key: c
    label: "Pay their rent for a year."
    line: "CASH: How much is their rent?"
    reply:
      - "MOLE: Four dollars a month."
      - "CASH: (he has $11) ...Is that a lot?"
      - "MOLE: Forty-eight a year."
      - "CASH: (handing over everything he has, and a silver collar stud) Take this. And this. It's silver. I think."
      - "MOLE: (holding up the collar stud to the lamp; a Harrowgate crest, filed off) It's very good silver, sir."
    effects: {honor: 2, money_usd: -11}
```

### 4. The receipt
- Mabel's reply arrives by a Brigade agent on snowshoes: a thank-you card and an itemised receipt for
  the wedding: *"Chapel, flowers, cake (four tiers), fiddler, buffet (Brigade), bride's dress, groom's
  boots, honeymoon (three days, Pickaxe Hotel), sugar cake-topper of Mr. H. (destroyed), one (1) heir,
  did not attend reception. Total: $212. Worth every cent. M.T."*
- If `cph_signed_pickaxe`: the receipt adds a postscript: *"I heard about the initials. Mr. Wren says
  that is the first thing you have ever signed. He was quite moved. He hid it well."*

### Fail conditions
- None.

### Optional and ambient lines
- **LAVENDER** *(waving them off)*: "Tell the big lady we named the cat after her!" **TOBYN:** "We haven't got a cat." **LAVENDER:** "We'll get one."
- **BRIGADE AGENT** *(on snowshoes)*: "Agent Tuttle sends her regards, sir, and asks whether you've been eating."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Authority / burn / rent | 0 (no gang) | +3 / +1 / +2 |

### Rewards
- Mabel's receipt (readable). The Brisks' cabin is a Pickaxe safe house.

### Notes for builders
- `cph_signed_pickaxe` is a light flag; Virgil cannot learn of it (no witnesses), but Wren's Itinerary
  notes it.

---

## cq_mabel_3: A Theme for Roll Call

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Mabel |
| Start | Grand Terminus, the Plunkett Agency's Exposition hospitality tent |
| Prerequisites | `cq_mabel_2`, `ch7_measured` |
| Window | Chapter 7, before `ch7_roll_call` |
| Unlocks | Mabel's Lasso; the final theme card |
| Showcases | social, planning, Trust |
| Length | 15 minutes |
| Reason to exist | Mabel has planned forty-one capture themes. For the last delivery, she lets the client choose. |
| Best laugh | Mabel's mood board for "The Return of the Heir", with a sketch of Cash in a laurel crown. |

### 1. The tent
**[A striped tent behind the Exposition, full of seating charts, swatches, a three-tier cake in
progress, and the Lasso Brigade folding napkins. MABEL at a trestle table, crying slightly, happily.]**

> **MABEL:** Mr. Harrowgate! You've come! I'm not capturing you. Agent Wren says we're "facilitating" now. I hate facilitating. It has no rope in it.
> **CASH:** What's all this?
> **MABEL:** Your delivery, sir. To roll call. Whatever happens on that floor, the agency delivers you to it, and I always, *always* have a theme. *(beat)* I've never let a client choose. Would you like to choose?

### 2. The boards
- Mabel shows three mood boards (readables with sketches). The gang, waiting outside, can be brought in
  to vote (post-reveal; they find this hilarious).
  - **"The Return of the Heir":** laurel crown, trumpets, a white horse. Pip: "Can I be the trumpet?"
  - **"A Quiet Arrival":** dove grey, no music, one chair. Mabel: "It's very tasteful. I hate it."
  - **"Outlaw's Homecoming":** bunting in the gang's colours, the twins playing, Dee's stew at the
    reception. Dee: "I'm not catering a railroad convention." *(beat)* "What's the budget?"

```choice
id: cq_mabel_3.theme
prompt: "MABEL: (pen poised, trembling with joy) Your theme, Mr. Harrowgate?"
witnesses: [chr_captain, chr_pip, chr_dee]
options:
  - key: a
    label: "\"Outlaw's Homecoming.\""
    tag: kind
    line: "CASH: The outlaw one. Bunting. The twins. Dee's stew. And the gang walks in with me, not behind."
    reply:
      - "MABEL: (writing, sobbing) Outlaw's. Homecoming."
      - "CAPTAIN: Step Twelve, children. We deliver the heir. In bunting."
      - "GANG: (with genuine enthusiasm, for once) Step Twelve!"
    effects: {trust: 8, flags_set: [theme_outlaw_homecoming]}
  - key: b
    label: "\"No theme.\""
    line: "CASH: No theme, Mabel. Just me, walking in. Whatever I decide."
    reply:
      - "MABEL: (a long pause; then, gently) That's a theme, sir. It's the hardest one. It's called 'The Truth'."
      - "MABEL: (writing it on a card) I'll bring a small cake in case."
    effects: {trust: 5, flags_set: [theme_the_truth]}
  - key: c
    label: "\"You choose.\""
    line: "CASH: You've chased me across the whole Territory. You choose."
    reply:
      - "MABEL: (stunned; then, decisively) 'Lovely Form'. That's the theme. Because you always had it, sir, on the flume, on the log, at the wedding, running away from me. (beat) Running away is so good for the complexion before a fitting."
    effects: {trust: 5, flags_set: [theme_lovely_form]}
```

### 3. The lasso
- Mabel gives Cash her championship lasso. "Three state fairs. I won't need it after Friday. Not for
  you, anyway." She shows him the champion's throw in a short lasso lesson (perk unlock).
  > **MABEL:** Remember. Lasso the gentleman, not the horse. *(beat)* We did the horse once. In eighty-four. He was a lovely horse. He forgave us eventually.

### Fail conditions
- None.

### Optional and ambient lines
- **BRIGADE AGENT** *(folding napkins)*: "Agent Tuttle, the swans or the mitres?" **MABEL:** "Swans, dear. Mr. Harrowgate folds swans when he's nervous."
- **PIP** *(to Mabel)*: "Did you really lasso him in a bathtub?" **MABEL:** "In a very large bathtub, sweetheart. It was a lovely evening."

### Camp echoes (after completion)
- **MABEL** *(showing Cash the seating chart for the Plunkett gallery seats)*: "Agent Wren beside Mrs. Plunkett. Mr. Quiet at the exit, of course. Agent Finch... somewhere. I never know where Barty is. That's rather the point of Barty now."
- **DEE** *(to Mabel, over the cake)*: "Four tiers?" **MABEL:** "Five, dear. One for each chapter he ran." **DEE:** "Seven." **MABEL:** *(counting on her fingers; delighted)* "SEVEN! Oh, he's been VERY difficult!"
- **CAPTAIN** *(to Mabel, outside the tent)*: "You chased my enforcer across the whole Territory." **MABEL:** "With love, Captain." **CAPTAIN:** "So did I." *(They shake hands. Mabel tries to lasso the handshake out of habit and apologises.)*
- **PIP** *(with a Brigade agent's rope)*: "Can I learn?" **MABEL:** "Tomorrow, sweetheart. Theme: Junior Lasso. I'll make cards.

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Homecoming / truth / lovely form | +8 / +5 / +5 | |

### Rewards
- Mabel's Lasso. Final theme card (by choice). Flags read by `ch7_roll_call` (writers of Ch7,
  optional dressing: bunting, the small cake, or Mabel saying "Lovely form" as he steps off the engine).

### Notes for builders
- The theme flags change only dressing, never the ending logic.

---

# 18. Agent Bartholomew "Barty" Finch: "A Local Noun"

**Theme:** Barty is the master of disguise who is terrible at disguise. In Chapter 7 he finally pulls
off a perfect one (as Cash) that saves Cash's life, and nobody notices because nobody ever looks at
Barty. This questline is how he learned to do it: from Cash.
**Questline reward:** **Barty's Wardrobe** (disguise kit: the washerwoman, the logger, and the Cash; the
last one lets the player send a decoy to draw pursuit for 60 seconds, once per chapter, after Ch6).
**Agency rules apply** (bible 5.4). Barty always insists he is not Agent Finch.

## cq_barty_1: A Local Washerwoman

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | none (Barty is in disguise; Cash needs a shirt washed) |
| Start | Adequate, Lum's Laundry |
| Prerequisites | `ch1_overdressed` |
| Window | Chapter 1 |
| Unlocks | `cq_barty_2` (Chapter 3); laundry (the Scrubbed status can be removed for 25 cents) |
| Showcases | a social scene, a laundry minigame, Cover |
| Length | 15 minutes |
| Reason to exist | Cash has never washed a shirt. The washerwoman who teaches him is Agent Finch. |
| Best laugh | "I have learned so much about starch." |

### 1. The shirt
**[Lum's Laundry, Adequate. Steam. MRS. KEZIA LUM, the owner, at a mangle. Beside her, a very tall
washerwoman with a bonnet, a shawl, and a fine moustache he has forgotten to shave.]**

> **CASH:** I need this washed.
> **MRS. LUM:** Twenty-five cents. Or wash it yourself at the trough, it's free.
> **CASH:** *(looking at the trough with real fear)* ...How?
> **WASHERWOMAN:** *(in a high voice)* I'll show the gentleman, Mrs. Lum.
> **CASH:** Barty.
> **WASHERWOMAN:** I am not Agent Finch. I am a local washerwoman. Mrs. Finchley.

### 2. The lesson (minigame)
- Barty, who has been undercover here six weeks, teaches Cash to wash a shirt: soak, soap, scrub on the
  board (rhythm), rinse, wring, starch, hang. Every step he explains with enormous pride.
  > **BARTY:** Collar first, sir. Collars hold the sins of the week. *(beat)* I've learned so much about starch.
- If a gang member is in town (Pip, by script, if `ch1_fine_craftsmanship` was done; he comes looking for
  Cash), Pip arrives mid-lesson.
  > **PIP:** Cash! Why's that lady got a moustache?
  > **BARTY:** *(high voice)* It's a local custom, young man.

### 3. The tell

```choice
id: cq_barty_1.mrs_finchley
prompt: "PIP: (staring at the washerwoman) Cash, I think that's a man."
witnesses: [chr_pip]
options:
  - key: a
    label: "\"Don't be rude to Mrs. Finchley.\""
    tag: kind
    line: "CASH: Pip. That's Mrs. Finchley. She's a very good washerwoman. Apologise."
    reply:
      - "PIP: (doubtful; bowing anyway) Sorry, Mrs. Finchley."
      - "BARTY: (overcome) Oh. Oh, that's... nobody's ever... thank you, young man. (He gives Pip a peppermint from his apron. It is a Plunkett peppermint, wrapped in dove-grey paper with an open eye on it.)"
      - "PIP: (looking at the wrapper) What's the eye for?"
      - "CASH: Freshness."
    effects: {cover: -2, flags_set: [barty_respected]}
  - key: b
    label: "\"Yes. He's a man.\""
    tag: rough
    line: "CASH: Yes, Pip. He's a man in a bonnet. It's Adequate. People do all sorts."
    reply:
      - "PIP: (nodding wisely) It'll do."
      - "BARTY: (very small) I am a local washerwoman."
    effects: {cover: 2}
  - key: c
    label: "Scrub harder."
    line: "(CASH scrubs the shirt with great concentration and says nothing.)"
    reply:
      - "PIP: (watching Cash scrub) You're washing your own shirt?"
      - "CASH: I wash my own shirts."
      - "PIP: (to Mrs. Lum) Does he?"
      - "MRS. LUM: (without looking up) First time, by the look of it."
    effects: {cover: -2}
```

### 4. The shirt
- The shirt is clean (and, if Barty's starch was used, stiff enough to stand up by itself). Barty,
  quietly, as Cash leaves: "Sir. Six weeks I've been here. You're the first person who's ever talked to
  me like I was really her." *(beat)* "I mean. I am. Really her."
- Barty's field report (readable, `joke_agency_17` style): *"Subject washed a shirt. Badly. I helped.
  He called me Mrs. Finchley. Requesting to remain in this disguise indefinitely."*

### Fail conditions
- None.

### Optional and ambient lines
- **MRS. LUM** *(to Barty)*: "Finchley, you're a good worker, but you've got to shave." **BARTY:** "It's a local custom."
- **BARTY** *(at the mangle)*: "Turn, two, three. Turn, two, three. It's a waltz, sir, if you think about it." **CASH:** "Don't."

### Camp echoes (after completion)
- **MRS. LUM** *(as Cash leaves)*: "Mister. Your friend Finchley's been here six weeks. Best starcher I ever had. Don't you take him away." **CASH:** "Her." **MRS. LUM:** *(beat)* "Her."
- **PIP** *(riding home, unwrapping the dove-grey peppermint)*: "Cash, it's got writing on the inside. It says 'WE NEVER NAP'." **CASH:** "It's a brand." **PIP:** "Of peppermint?" **CASH:** "Very alert peppermint."
- **HEN** *(at camp, seeing the shirt drying on a line, stiff as a board, standing up by itself)*: "You washed a shirt." **CASH:** "I washed a shirt." **HEN:** "Starched it." **CASH:** "A local washerwoman showed me." **HEN:** *(looking at the shirt a long time)* "Hm."
- **DEE** *(touching the collar)*: "Who starched this? This is hotel starch. This is Palace Hotel starch." *(She looks at Cash, then decides not to.)*

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Respect / man in a bonnet / scrub | -2 / +2 / -2 | |
| Washed own shirt | +1 (roughing it) | |

### Rewards
- Laundry unlocked (removes Scrubbed for $0.25, or free at a trough after this lesson, 20 seconds).

### Notes for builders
- Washing at a trough becomes a player action after this part; before it, Cash's interaction prompt at
  troughs reads "Look at it."

---

## cq_barty_2: Being Looked Past

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | Barty (disguised as a logger, badly) |
| Start | Splinter, behind the sawmill |
| Prerequisites | `cq_barty_1`, `ch3_the_bear_facts` |
| Window | Chapter 3 |
| Unlocks | `cq_barty_3` (Chapter 6) |
| Showcases | disguise mechanics, social stealth tests, Cover |
| Length | 20 minutes |
| Reason to exist | Barty will be sent to the mailroom unless he files one successful disguise. He asks the only man who knows his disguises are bad. |
| Best laugh | Barty's disguise as a logger, carrying an axe the wrong way round. |

### 1. The plea
**[Behind the Splinter sawmill. A logger in a plaid shirt, a beard on a string, an axe held by the
blade.]**

> **BARTY:** I am not Agent Finch. I am a local logger.
> **CASH:** You're holding the axe by the blade.
> **BARTY:** *(turning it round; dropping his voice)* Sir. Please. I've been told: one successful infiltration by the end of the season, or the Grand Terminus mailroom. The bear suit was my last chance. *(beat)* You ran away from the bear.
> **CASH:** I ran away from Opaline.
> **BARTY:** The bear felt it was about him.

### 2. Lessons
- Cash teaches Barty the thing he's best at: **being looked past.** A rich boy's real skill, he
  explains, is knowing how servants vanish. Three lessons, each a short social-stealth test in Splinter
  with Barty in disguise and Cash watching:
  1. **Don't look at anyone.** (Barty stares at everyone. Fail, then pass.)
  2. **Carry something.** "Nobody stops a man carrying a plank." Barty carries a plank through the
     company store. Nobody stops him.
  3. **Be boring.** Barty must answer a logger's question without saying anything interesting. He
     says "I am not Agent Finch." Fail. Then: "Weather's turning." Pass.
- The final test: walk past a gang member without being noticed. The gang member is the player's
  choice.

```choice
id: cq_barty_2.final_test
prompt: "BARTY: (plank on his shoulder, beard on a string) Who do I walk past, sir?"
witnesses: []
options:
  - key: a
    label: "Hob."
    line: "CASH: Hob. He's at the horse line."
    reply:
      - "(Barty walks past Hob with the plank. Hob looks straight at him.)"
      - "HOB: Morning, friend."
      - "BARTY: Morning. Weather's turning."
      - "HOB: (to Turnip) It is, friend. It is. (Hob notices nothing, because Hob only notices horses.)"
      - "BARTY: (afterwards, shaking) He called me 'friend'."
      - "CASH: He calls everyone friend."
      - "BARTY: (radiant) I'm EVERYONE."
    effects: {flags_set: [barty_passed_hob]}
  - key: b
    label: "Hen."
    tag: rough
    line: "CASH: Hen. On the ridge. If you can get past Hen, you can get past God."
    reply:
      - "(Barty walks past Hen with the plank. Hen doesn't look up.)"
      - "HEN: Plunkett. Polished boots under the logger's boots. Beard's on a string. Holding the plank like it might report him."
      - "BARTY: (frozen) I am a local plank."
      - "HEN: (still not looking up) Hm. Go on, then."
      - "(Later, to Cash, without context: 'Your friend with the plank tried hard.' Cover -2.)"
    effects: {cover: -2, flags_set: [barty_failed_hen]}
  - key: c
    label: "Me."
    tag: kind
    line: "CASH: Me. Walk past me, tonight, at camp. I won't be watching for you."
    reply:
      - "(That night at Sawdust Hollow, a logger with a plank walks through camp, past the fire, past Cash, and out the other side. Cash does not see him. Nobody does.)"
      - "(Next morning, a note on Cash's bedroll: 'I walked past you at 9:14. You were laughing at something Rufus said. I have never been so happy. B.F. (a local plank).')"
    effects: {honor: 1, flags_set: [barty_passed_cash]}
```

### 3. The report
- Barty files his report: one successful infiltration (or two, if he counts the bear). He is not sent
  to the mailroom.
  > **BARTY:** Sir. If I'm ever good at this. Really good. It'll be because of you. I'd like you to know that now, in case I'm too busy being someone else to say it later.

### Fail conditions
- Barty is exposed to the whole gang (only if the player deliberately points him out): Cover -5 and
  Barty is reassigned for the rest of the chapter (he comes back in Ch4 as "a local snowman").

### Optional and ambient lines
- **BARTY** *(carrying the plank)*: "I am a plank. I am a man with a plank. I am the plank's opinion."
- **SPLINTER LOGGER** *(to Barty)*: "You new?" **BARTY:** "Weather's turning." **LOGGER:** "...It is."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Hob / Hen / Cash | 0 / -2 / 0 | 0 / 0 / +1 |

### Rewards
- Barty's Wardrobe: the logger (disguise layer: lowers recognition by law in Whisperpines towns).

### Notes for builders
- `barty_passed_cash` is the setup for `ch7_terminus_by_night`'s decoy: Barty learned to vanish in
  plain sight by vanishing past Cash.

---

## cq_barty_3: Being Cash

| Field | Value |
|---|---|
| Chapter | 6 |
| Giver | Barty (disguised as Cash, badly) |
| Start | Crawdad Landing, a borrowed boathouse |
| Prerequisites | `cq_barty_2`, `ch6_tea_with_wren` |
| Window | Chapter 6 |
| Unlocks | the Cash disguise (decoy ability); sets up `ch7_terminus_by_night` |
| Showcases | mimicry minigame, a quiet scene |
| Length | 15 minutes |
| Reason to exist | Barty has decided to learn to be Cash, "in case it's useful". It will be. He doesn't know how. |
| Best laugh | Barty's first attempt at Cash's walk, which is Cash's walk in a ballroom. |

### 1. The mirror
**[A boathouse on stilts. A long mirror propped on a crate. BARTY in Cash's spare coat (taken from the
Courtesy's laundry; Pomfrey's blessing), a hat, and a voice he's been practising.]**

> **BARTY:** *(very deep)* I don't want the money. I want the money to stop wanting me.
> **CASH:** That's my line.
> **BARTY:** *(normal voice)* It's a very good line, sir. Mr. Wren had it framed.

### 2. Lessons in being Cash (mimicry minigame)
- Barty imitates; Cash corrects. Each lesson has a "Barty version" and a "real version", and the player
  shows Barty the difference by doing it (a short input).
  1. **The walk.** Barty walks like Cash at a ball. Cash shows him the outlaw walk: "Lean back. You're
     carrying nothing and you'll fight anyone." Barty: "That's how you walk?" Cash: "That's how I
     learned to walk."
  2. **The tin cup.** Barty holds it with his little finger out. **CASH:** "Good. That's right. That's
     the slip. Keep it." **BARTY:** "You want me to slip?" **CASH:** "If you're me, you slip."
  3. **The hum.** Cash teaches him the Harrowgate Quadrille. Barty hums it perfectly first time.
     **BARTY:** "I know this. My mother hummed it. Everybody's mother hummed it in eighty-three." *(Cash
     didn't know that.)*

### 3. Why

```choice
id: cq_barty_3.why
prompt: "CASH: Why are you learning to be me, Barty?"
witnesses: []
options:
  - key: a
    label: "\"Is it for the agency?\""
    line: "CASH: Is it for the agency? A trick for the Convention?"
    reply:
      - "BARTY: (stopping, in Cash's coat) No, sir. Mr. Wren says the agency doesn't use decoys. It's in the Handbook. Decoys are a form of lying."
      - "CASH: Then why?"
      - "BARTY: (finally) Because everyone's trying to get you somewhere, sir. Us. Your uncle. The gang. I thought, if there were two of you, one of you could go where he liked."
    effects: {honor: 1, flags_set: [barty_two_of_you]}
  - key: b
    label: "\"Don't. It's dangerous.\""
    tag: kind
    line: "CASH: Don't, Barty. People are trying to shoot me now. Not net me. Shoot."
    reply:
      - "BARTY: (very serious, in the deep voice) I know, sir. Ironside. (normal voice) That's rather why."
      - "CASH: Barty."
      - "BARTY: I'm not Agent Finch, sir. I'm a local you."
    effects: {flags_set: [barty_warned]}
  - key: c
    label: "Teach him everything."
    tag: refined
    line: "CASH: Then do it properly. The Latin under my breath. The French to the horse. Standing when a lady comes in, even in a fight."
    reply:
      - "(A longer lesson. Barty learns all of it. By the end he swears in Latin perfectly and stands up when Corny walks in, which Corny finds disturbing.)"
      - "CORNY: Sir, there are two of you."
      - "BARTY: (deep voice) I don't want the money."
      - "CORNY: (backing out) Certainly not."
    effects: {flags_set: [barty_full_cash]}
```

### 4. In the mirror
- Barty, in the coat, looks at himself in the mirror and, for once, doesn't say he isn't himself.
  > **BARTY:** I look like you.
  > **CASH:** You look like me.
  > **BARTY:** *(very quietly)* Nobody ever looks at me, sir. I thought, if I looked like you, someone might. *(beat)* Then I realised. If I looked like you, they'd only see you. *(beat)* That's even better. That's the perfect disguise.

### Fail conditions
- None.

### Optional and ambient lines
- **POMFREY** *(arriving with the coat's matching waistcoat)*: "Mr. Finch. The waistcoat. Mr. Harrowgate never buttons the bottom button. Nor should you."
- **BARTY** *(to Biscuit, in French, practising)*: "Ma chère. Tais-toi." *(Biscuit bites him.)*

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Agency / dangerous / everything | 0 | +1 / 0 / 0 |

### Rewards
- Barty's Wardrobe: the Cash (decoy ability from Ch7 on).

### Notes for builders
- Writers of `ch7_terminus_by_night` (optional dressing): if `barty_full_cash`, Barty, staggering back
  in Cash's clothes, also swears in Latin and stands up when Lettie arrives. If `barty_two_of_you`, his
  canon line gains: "Sir. I've done it. I'm you. Nobody looked at me at all. (beat) You can go where you
  like now. For a minute."

---

# 19. Agent Lazarus Quiet: "Mr. Quiet Regrets"

**Theme:** Mr. Quiet has taken a vow of discretion and communicates only in engraved cards he hands over
with a small bow. Huge. Never runs. Always arrives anyway. This questline: three times Cash meets him
without a capture, and the one card that isn't engraved.
**Questline reward:** **Mr. Quiet's Card Case** (once per chapter, when cornered by law or Ironside, Cash
can hand a card to the nearest enemy; they stop to read it for 3 seconds; the card says "MR. CALLOWAY
REGRETS THE INCONVENIENCE").
**Agency rules apply** (bible 5.4). Every Quiet line in this section is a card. Cards are written in
capitals, as the canon examples are.

## cq_quiet_1: This Exit Is Also Mr. Quiet

| Field | Value |
|---|---|
| Chapter | 2 |
| Giver | none (a capture attempt; Mr. Quiet at every exit) |
| Start | Humble Pie, the Harvest Fair hedge maze |
| Prerequisites | `ch2_greener_pastures` |
| Window | Chapter 2 |
| Unlocks | `cq_quiet_2` (Chapter 4) |
| Showcases | maze escape, a one-man capture squad, Cover (Pip in the maze) |
| Length | 15 minutes |
| Reason to exist | The comedy of a pursuer who never runs and is always at the exit. The escape is to find the exit he isn't. |
| Best laugh | The maze centre, where Mr. Quiet is sitting on a bench, waiting, with a card already written. |

### 1. The maze
- Pip wants to do the Harvest Fair hedge maze. Cash goes with him. Halfway in, Pip runs ahead. At the
  next turning, a huge man in dove grey steps out from the hedge and bows.
  - *(card)* "GOOD AFTERNOON. MR. QUIET IS AT THE EXIT."
- Cash turns and goes the other way. At the next turn: *(card)* "THIS EXIT IS ALSO MR. QUIET."
- The maze is a systemic escape puzzle: every dead end and every exit has Mr. Quiet at it, or arriving
  at it, at walking pace. He never runs. The trick (discoverable): Mr. Quiet can only be in one place,
  and his cards are pre-written, so he leaves them at exits *before* he gets there. Follow the exits
  with no card.

### 2. Pip
- Pip, somewhere in the maze, shouts: "Cash! There's a big man giving everybody cards!"

```choice
id: cq_quiet_1.pip
prompt: "PIP: (from over the hedge) Cash! He gave me a card! It says 'MR. QUIET HOPES THE YOUNG GENTLEMAN IS ENJOYING THE MAZE.' Who's Mr. Quiet?"
witnesses: [chr_pip]
options:
  - key: a
    label: "\"The maze keeper.\""
    tag: blame
    line: "CASH: He runs the maze. He's very proud of it."
    reply:
      - "PIP: He doesn't talk."
      - "CASH: Maze keepers don't. Vow of silence. So you can't ask for directions."
      - "PIP: (deeply impressed) That's the meanest thing I ever heard."
    effects: {cover: 5}
  - key: b
    label: "\"Keep the card.\""
    line: "CASH: Keep the card, Pip. Find the middle. I'll meet you there."
    reply:
      - "PIP: (pocketing it) It's got an eye on it."
      - "CASH: Freshness."
    effects: {cover: -2, flags_set: [pip_has_quiet_card]}
  - key: c
    label: "Go and find him."
    tag: kind
    line: "CASH: Stay where you are, Pip. I'm coming to you."
    reply:
      - "(Cash goes to Pip, which means going toward Mr. Quiet. When he reaches Pip, Mr. Quiet is there, standing a respectful distance away. He hands Cash a card.)"
      - "(card) 'MR. QUIET WILL NOT APPREHEND A GENTLEMAN IN FRONT OF A CHILD. MR. QUIET WILL WAIT.'"
      - "(He bows and walks away, at walking pace.)"
    effects: {honor: 2, flags_set: [quiet_waited]}
```

### 3. The centre
- At the maze's centre there is a bench. Mr. Quiet is sitting on it. He has been there the whole time
  (the man at the exits was a series of cards and a long stride). He stands, bows, and hands Cash a card:
  - *(card)* "MR. QUIET ENJOYED THAT."
- Then, a second card: *(card)* "MR. QUIET WILL NOW APPREHEND YOU." He stands. He does not run. Cash
  runs. He escapes over the hedge (traversal). Behind him, one more card flutters over the hedge on the
  wind: *(card)* "WELL DONE."

### Fail conditions
- Caught: Plunketted (Courtesy variant: Pomfrey hands Cash, on waking, every card Mr. Quiet wrote for the maze, in a ribbon).

### Optional and ambient lines
- *(card, left at a dead end)* "THIS IS NOT AN EXIT. MR. QUIET IS SORRY FOR YOUR TROUBLE."
- *(card, on the maze gate)* "PLEASE ENJOY THE MAZE RESPONSIBLY."

### Camp echoes (after completion)
- **PIP** *(outside the maze, comparing cards with three other children, all given one by Mr. Quiet)*: "Mine says 'THE YOUNG GENTLEMAN IS DOING VERY WELL'." **A GIRL:** "Mine says 'LEFT, THEN LEFT AGAIN'." **PIP:** "That's cheating." **GIRL:** "It's a GIFT."
- **MAZE KEEPER** *(the real one, an elderly woman with a rake, to Cash)*: "There's a very large man in my maze who's been handing my customers directions on engraved cards." **CASH:** "Is he in the way?" **KEEPER:** "No. Business has never been better."
- **LETTIE** *(at camp, finding a card in Cash's coat: 'WELL DONE')*: "Who gave you a certificate?" **CASH:** "The maze." **LETTIE:** "Mazes give certificates?" **CASH:** "This one does." (Cover 0; Lettie keeps it on her hat band, under the score, for luck.)
- *(card, found pinned to Biscuit's bridle the next morning)* "MR. QUIET HAS GROOMED THE HORSE. SHE BIT MR. QUIET. MR. QUIET DESERVED IT."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Keeper / keep card / go to Pip | +5 / -2 / 0 | 0 / 0 / +2 |

### Rewards
- Mr. Quiet's maze cards (collectible set of 6).

### Notes for builders
- Mr. Quiet's AI: walks only, predicts exits, places cards ahead of himself as markers. Reuse as the
  systemic "Quiet" capture agent at wanted levels (see bounties-and-wanted.md).

---

## cq_quiet_2: The Stonecutter

| Field | Value |
|---|---|
| Chapter | 4 |
| Giver | none (Cash finds Mr. Quiet off duty) |
| Start | Pickaxe, the stonecutter's yard; the miners' bone orchard |
| Prerequisites | `cq_quiet_1`, `ch4_pickaxe` |
| Window | Chapter 4, before `ch4_glory_hole` |
| Unlocks | `cq_quiet_3` (Chapter 6) |
| Showcases | hauling (physics), a quiet scene, honor |
| Length | 15 minutes |
| Reason to exist | Mr. Quiet carves. Before he carves an invitation into the Glory Hole, Cash sees what else he carves. |
| Best laugh | Mr. Quiet's card for the stonecutter, who is deaf: "MR. QUIET IS SO GLAD TO MEET YOU." |

### 1. The yard
**[A stonecutter's yard at the edge of Pickaxe. Headstones in rows. MR. QUIET, coat off, sleeves rolled,
chisel and mallet, carving a headstone. He sees Cash. He finishes his stroke. He bows.]**

- *(card)* "MR. QUIET IS OFF DUTY."
- *(card)* "MR. QUIET IS PERMITTED ONE AFTERNOON A MONTH. HE CARVES."

- The headstone reads: OWEN CALDER. MINER. 1851 TO 1893. HE CAME UP EVERY NIGHT BUT ONE. The yard's
  owner, an old stonecutter (non-speaking), is deaf; he and Mr. Quiet communicate perfectly.

### 2. The haul
- The stone has to go to the miners' bone orchard on the hill, where the widow, **Mrs. Ambrosine Calder**,
  is waiting. The yard's mule is lame. Mr. Quiet will carry it. Cash can help (a two-man carry: physics,
  a sledge on a snowy slope, rhythm and balance).
- On the way, Mr. Quiet hands Cash cards at rest stops, prepared in advance:
  - *(card)* "MR. CALDER DIED IN THE GLORY HOLE. THE COMPANY SENT A LETTER. MRS. CALDER COULD NOT AFFORD A STONE."
  - *(card)* "MR. QUIET COULD."

### 3. The widow

```choice
id: cq_quiet_2.widow
prompt: "MRS. CALDER: (at the grave, to Cash, because Mr. Quiet won't speak) Who paid for this? Tell him thank you. He won't let me say it to him."
witnesses: []
options:
  - key: a
    label: "\"He did. Thank him.\""
    tag: kind
    line: "CASH: He did. You can thank him. He'll hear it. He just won't answer."
    reply:
      - "MRS. CALDER: (turning to Mr. Quiet) Thank you."
      - "(Mr. Quiet takes a card from his case. It's blank. He looks at it for a long moment. He puts it back. He bows, very low.)"
    effects: {honor: 2}
  - key: b
    label: "\"The company paid.\""
    tag: blame
    line: "CASH: The company. It's the least they could do."
    reply:
      - "MRS. CALDER: (bitterly) The company sent me a letter and four dollars."
      - "(Mr. Quiet hands her a card.) '(card) THE COMPANY HAS BEEN INVOICED.'"
      - "(Cash, reading over her shoulder, realises Mr. Quiet has sent the Glory Hole Mine company a bill for the stone, on Plunkett letterhead. It will be paid. Plunkett invoices are always paid.)"
    effects: {honor: 1, flags_set: [quiet_invoiced_mine]}
  - key: c
    label: "Add something to the stone."
    tag: refined
    line: "CASH: (to Mr. Quiet) May I? (He takes the chisel and carves, under the inscription, in a hand learned from a writing master: REQUIESCAT.)"
    reply:
      - "MRS. CALDER: What's that say?"
      - "CASH: Rest."
      - "(Mr. Quiet hands Cash a card.) '(card) MR. QUIET WOULD HAVE SPELT IT THE SAME.'"
    effects: {honor: 2, flags_set: [requiescat_carved]}
```

### 4. On the hill
- Mr. Quiet and Cash sit on the stone sledge, looking down at the mine head-frame. The last card of the
  afternoon:
  - *(card)* "TOMORROW MR. QUIET WILL BE ON DUTY AGAIN. HE WILL BE IN THE GLORY HOLE."
  - *(card)* "MR. QUIET REGRETS THE INCONVENIENCE."
- He puts his coat on and walks away. (This sets up the carved invitation in `ch4_glory_hole`.)

### Fail conditions
- Drop the stone down the slope: it's fine; it's stone. Retry the haul.

### Optional and ambient lines
- *(card, to the lame mule)* "MR. QUIET UNDERSTANDS."
- **MRS. CALDER** *(as they leave)*: "He carved 'he came up every night but one'. How did he know that? That's what I'd have said."

### Camp echoes (after completion)
- **MRS. CALDER** *(to Cash, after Mr. Quiet has gone ahead with the empty sledge)*: "My Owen used to say the agency men were the only ones who ever came up the hill polite. Bowler hats and all. He said they always took their hats off at a grave." *(beat)* "That one never put his back on."
- *(card, left on the stonecutter's bench for the stonecutter, who can't hear and reads everything)* "MR. QUIET WILL BE BACK NEXT MONTH. MR. QUIET HAS A NAME TO CARVE."
- **CASH** *(walking back down into Pickaxe, if the player waits by the grave)*: "Requiescat." *(beat)* "Rest." *(He looks at the mine head-frame.)* "Not yet."
- **PRATT** *(at camp, if `requiescat_carved` and he visits the bone orchard later)*: "Somebody's carved 'requiescat' on a miner's stone. Spelt right. Not by me. I'd have put a second Q in it for luck."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Haul the stone | | +1 |
| Thank him / invoice / requiescat | 0 | +2 / +1 / +2 |

### Rewards
- None material. Wren's Itinerary page: *"Mr. Quiet's afternoon off. Mr. H. helped carry a stone. Mr.
  Quiet came back and wrote a card for himself, which he has never done. It says 'GOOD AFTERNOON.'"*

### Notes for builders
- The stonecutter in the yard is a background NPC (non-speaking).

---

## cq_quiet_3: The Card That Isn't Engraved

| Field | Value |
|---|---|
| Chapter | 6 |
| Giver | Mr. Quiet |
| Start | Mudcat Bayou, a cypress island at dusk |
| Prerequisites | `cq_quiet_2`, `ch6_tea_with_wren` |
| Window | Chapter 6 |
| Unlocks | Mr. Quiet's Card Case |
| Showcases | boat travel, a fight beside an agent (who doesn't fight), a quiet scene |
| Length | 15 minutes |
| Reason to exist | The running gag's turn: the fourth time, the card is handwritten. |
| Best laugh | Ironside men stopping to read Mr. Quiet's cards mid-ambush. |

### 1. The island
- A card arrives by a Plunkett skiff left drifting at Cash's dock, with an engraved card
  on the seat: *"MR. QUIET REQUESTS THE PLEASURE. CYPRESS ISLAND, DUSK. NOT A CAPTURE."*
- Pole out. Mr. Quiet is standing on the island at the water's edge with a lantern.
  - *(card)* "GOOD EVENING."
  - *(card)* "MR. QUIET HAS BEEN REASSIGNED. HE IS TO GUARD MR. HARROWGATE FROM IRONSIDE UNTIL THE CONVENTION."
  - *(card)* "MR. QUIET IS NOT PERMITTED TO FIGHT."
  - *(card)* "MR. QUIET IS PERMITTED TO STAND IN THE WAY."

### 2. Ambush
- Ironside boats come out of the dark (four men, two skiffs). Gunfight on the island. Mr. Quiet does not
  fight. He walks, at walking pace, to stand between Cash and the nearest gunman, and hands the gunman a
  card. The gunman stops to read it (3 seconds). Mechanically: Mr. Quiet is an ally who staggers enemies
  with cards. Ironside barks: "What's it say?" / "It says 'MR. QUIET REGRETS'—" / *(shot)*
- Mr. Quiet is never hit (he's enormous and Ironside are scared of the agency's lawyers; systems: he is
  untargetable). His coat gets a bullet hole. He looks at it with mild disappointment and hands it a card.

### 3. The card

```choice
id: cq_quiet_3.card
prompt: "(After the fight. Mr. Quiet takes out a card. It isn't engraved. It's handwritten, in pencil, in a careful, cramped hand. He holds it out, and doesn't let go of it straight away.)"
witnesses: []
options:
  - key: a
    label: "Read it."
    tag: kind
    line: "(CASH reads it.)"
    reply:
      - "(card, handwritten) 'I was a prizefighter. I hurt a man in Grand Terminus in 1879. He lived. I stopped talking after. Mrs. Plunkett gave me the cards. Nobody asks a man with cards what he did. Thank you for not asking. — L.Q.'"
      - "CASH: (after a while) Thank you for telling me."
      - "(Mr. Quiet nods. He takes the card back, carefully, and puts it in his breast pocket, not in the case.)"
    effects: {honor: 2, flags_set: [quiet_told]}
  - key: b
    label: "Give him one of yours."
    line: "(CASH takes the agency's pencil from the skiff and writes on the back of an Ironside man's ammunition receipt: 'MR. CALLOWAY IS GLAD MR. QUIET WAS IN THE WAY.')"
    reply:
      - "(Mr. Quiet reads it. Reads it again. Puts it in his card case, at the front.)"
      - "(Then he hands Cash the handwritten card without a word, and the case with it.)"
    effects: {honor: 2, flags_set: [quiet_case_given]}
  - key: c
    label: "\"You can say it.\""
    line: "CASH: You can say it, if you want. Out loud. There's nobody here but me."
    reply:
      - "(Mr. Quiet looks at him for a long time. He opens his mouth. He closes it.)"
      - "(He hands over the handwritten card.) '(card, handwritten) NOT YET. AT THE PICNIC, PERHAPS.'"
    effects: {flags_set: [quiet_picnic_maybe]}
```

### 4. Dawn
- Mr. Quiet poles Cash back to Crawdad Landing at dawn. At the dock he hands over his card case (in every
  branch; in b it was already given). One engraved card left inside:
  - *(card)* "MR. QUIET HAS A CARD FOR THIS TOO."
- He steps back into the skiff and goes, at poling pace, which is the same as walking pace.

### Fail conditions
- Cash dies in the ambush: retry. (Mr. Quiet stands over the retry screen. Systems: no card.)

### Optional and ambient lines
- **IRONSIDE GUNMAN** *(reading)*: "'THIS BOAT IS ALSO MR. QUIET.' ...How is a boat—" *(shot)*
- *(card, to the bullet hole in his coat)* "MR. QUIET IS DISAPPOINTED IN YOU."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Read / write back / say it | 0 | +2 / +2 / 0 |

### Rewards
- Mr. Quiet's Card Case (perk). `quiet_picnic_maybe` feeds `ep_last_invitation` (writers of the
  epilogue, optional): at Wren's toast, Mr. Quiet stands and says one word aloud: "Present." It is the
  only word he says in the game.

### Notes for builders
- Mr. Quiet's handwritten card is the fourth beat of the card gag (bible 4.5: the fourth time it turns).

---

# 20. Mr. Pomfrey: "One Last Item"

**Theme:** Pomfrey is the valet of the Courtesy. He was Cash's valet when Cash was twelve. He always has
one last item for Cash as Cash escapes (a hat, an umbrella, a sandwich, a letter from his mother), and
throws it after him. This questline is three times Cash comes to Pomfrey instead.
**Questline reward:** **Pomfrey's Kit** (a shaving kit and a clothes brush: using it at camp removes
Evening Dress damage and grants "Well Turned Out": +10% better prices in towns, and, before the reveal,
-2 Cover if a gang member sees it) and the last item.
**Agency rules apply** (bible 5.4).

## cq_pomfrey_1: The Letter He Didn't Throw

| Field | Value |
|---|---|
| Chapter | 1 |
| Giver | none (Cash goes back to the Courtesy on purpose) |
| Start | the Courtesy, on a siding at Halfway Tank, night |
| Prerequisites | `ch1_the_mail_must_go` |
| Window | Chapter 1 |
| Unlocks | `cq_pomfrey_2` (Chapter 3) |
| Showcases | infiltration of the Courtesy (reverse escape), a scene with Pomfrey |
| Length | 15 minutes |
| Reason to exist | After the mail train, Pomfrey's "Sir. Back so soon?" stays with Cash. He goes back, alone, to ask why. |
| Best laugh | Pomfrey, finding Cash breaking in: "Sir. You don't have to break in. You live here." |

### 1. In
- Night. The Courtesy is on a siding at Halfway Tank, uncoupled, lamps lit. The player infiltrates the
  car (the Courtesy escape level in reverse: guards, locked doors, a napping agent who never naps).
- Inside, the dressing room: Cash's evening dress laid out, his laundered gun belt on a stand, a bath
  drawn and kept warm with a kettle. Mr. Pomfrey, polishing a boot.

> **POMFREY:** Sir. *(He doesn't look up.)* You don't have to break in. You live here.
> **CASH:** I don't live here.
> **POMFREY:** You've slept here eleven times this year, sir. That is more than anywhere else.

### 2. The letter
- On the dressing table: a letter in his mother's hand, sealed. *"Master Cornelius, c/o the Courtesy."*
  > **POMFREY:** It came after you went out of the window last time. I didn't throw it. *(beat)* I couldn't decide if you wanted it.
  > **CASH:** You throw me everything. Hats. Sandwiches.
  > **POMFREY:** Hats don't upset you, sir.

```choice
id: cq_pomfrey_1.letter
prompt: "POMFREY: (holding out the letter on a small silver tray, as he did when you were twelve) Shall I read it to you, sir, as I used to? Or would you prefer it thrown?"
witnesses: []
options:
  - key: a
    label: "\"Read it to me.\""
    tag: kind
    line: "CASH: (sitting down on the edge of the bath) Read it, Pomfrey. Like you used to."
    reply:
      - "POMFREY: (opening it; reading in a level voice) 'Cornelius. Week 214. Pomfrey tells me you are well, and thin, and have a horse that bites agents. Good. Eat. Stand up straight. Mother.' (beat) 'P.S. Pomfrey, read him this one aloud. I know you will.'"
      - "CASH: She knew."
      - "POMFREY: Your mother always knows, sir. It's very tiring for the rest of us."
    effects: {honor: 1, flags_set: [pomfrey_read_letter]}
  - key: b
    label: "\"Throw it.\""
    tag: rough
    line: "CASH: Throw it. Like everything else. I'll catch it on the way out."
    reply:
      - "POMFREY: (folding it into a perfect paper dart) Very good, sir. Window or door?"
      - "CASH: Window."
      - "POMFREY: (it flies) Mind the river."
    effects: {flags_set: [letter_thrown]}
  - key: c
    label: "\"Keep it for me.\""
    line: "CASH: Keep it. Keep all of them. I'll read them when I'm ready."
    reply:
      - "POMFREY: (opening a drawer; inside, two hundred letters, in order, tied in ribbons by year) I have been, sir."
    effects: {flags_set: [pomfrey_keeps_letters]}
```

### 3. Out
- Cash leaves by the door this time. Pomfrey holds it. At the last moment he throws one item after him:
  a sandwich, wrapped in a napkin, with a note: *"Cucumber. As you liked it at twelve. Crusts off. I
  know. — P."*

### Fail conditions
- Caught by the agents on the siding: Plunketted, which is, Pomfrey notes, "a very long way round to
  the same room, sir."

### Optional and ambient lines
- **POMFREY** *(polishing)*: "Your boots, sir, have been resoled. By you. I've corrected it. I'm sorry. I couldn't bear it."
- **NAPPING AGENT** *(asleep)*: "We never nap..."

### Camp echoes (after completion)
- **POMFREY** *(as Cash pauses at the dressing-room door)*: "Sir. The bath is drawn." **CASH:** "I can't." **POMFREY:** "No, sir. I know. I draw it every night anyway." *(beat)* "Habit. We all have them, sir. Yours are louder."
- **AGENT ON THE SIDING** *(waking as Cash leaves, upright at once)*: "I wasn't— we never—" **POMFREY:** *(from the door)* "Agent Pettifer was resting his eyes vigilantly, sir. Good night, Agent Pettifer." **AGENT:** "...Good night, Mr. Pomfrey."
- **CASH** *(riding back to camp, eating the sandwich, alone)*: "...Crusts off." *(He laughs, once, at nothing.)*
- **HEN** *(at camp, the next morning, looking at his boots)*: "Somebody fixed these. Properly. Overnight." **CASH:** "A cobbler." **HEN:** "At Halfway Tank. At midnight." **CASH:** "A dedicated cobbler." **HEN:** "Hm."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Read / throw / keep | 0 | +1 / 0 / 0 |
| Returning to camp with resoled boots | -2 (Hen notices: "Somebody fixed your boots. Properly.") | |

### Rewards
- The cucumber sandwich (consumable; restores health; Cover +0 if eaten before camp, -2 if Dee sees
  the crusts are off).

### Notes for builders
- `pomfrey_keeps_letters` makes the 200 letters a readable stack aboard the Courtesy on every future
  Plunketting (`joke_letter_*` plus new ones from the letters writer).

---

## cq_pomfrey_2: Tea at Impossible Heights

| Field | Value |
|---|---|
| Chapter | 3 |
| Giver | none (a teacup left on the flume trestle; Pomfrey is at the top) |
| Start | Splinter, the high flume trestle, the very top |
| Prerequisites | `cq_pomfrey_1`, `ch3_flume_ride` |
| Window | Chapter 3 |
| Unlocks | `cq_pomfrey_3` (Chapter 7) |
| Showcases | a big climb (traversal), a scene with a view |
| Length | 15 minutes |
| Reason to exist | Pomfrey appears where he cannot possibly be, with tea. He never explains. He tells Cash one thing about being twelve. |
| Best laugh | "Milk, sir. You always had milk when you were winded." |

### 1. The teacup
- On the rail at the bottom of the flume trestle: a bone-china teacup, steaming. A trail of sugar cubes
  leads up the trestle's frame. The climb: 60 metres of timber trestle, wet from the flume, with wind
  (free-climb traversal, 3 minutes).

### 2. The top
**[The top of the trestle, where the flume begins. A folding table. A white cloth. A silver teapot.
POMFREY, in his tailcoat, entirely dry.]**

> **POMFREY:** Milk or lemon, sir?
> **CASH:** *(hanging off the last beam, gasping)* How... did you... carry the table...
> **POMFREY:** Milk, then. You always had milk when you were winded.

### 3. The memory
- They drink tea looking down over the Whisperpines. Pomfrey tells him one thing about being twelve.

> **POMFREY:** You climbed the clock tower at the Hall when you were twelve, sir. Do you remember? Your father had given you a memorandum about your Latin.
> **CASH:** I remember.
> **POMFREY:** I came up after you. With tea. You said, "Pomfrey, how did you get up here with a tray?" and I said, "The stairs, sir," and you said, "There aren't any stairs," and I said, "Not for you, sir."

```choice
id: cq_pomfrey_2.stairs
prompt: "POMFREY: (pouring) I've always found the stairs, sir. Wherever you went. It's the job."
witnesses: []
options:
  - key: a
    label: "\"Why do you do it?\""
    line: "CASH: Why, Pomfrey? You could have stayed at the Hall. Easy work. Why follow me?"
    reply:
      - "POMFREY: (a long pause) Because the Hall was very quiet, sir, after you left. And I found I didn't like what quiet was for."
      - "CASH: What's it for?"
      - "POMFREY: Listening for someone who isn't coming."
    effects: {honor: 1}
  - key: b
    label: "\"Show me the stairs.\""
    tag: kind
    line: "CASH: Show me the stairs, then. Just once."
    reply:
      - "POMFREY: (setting down the pot, standing, walking to the edge of the trestle and stepping off it, onto a narrow maintenance ladder on the far side that Cash had not seen, which goes all the way down, dry, sheltered from the wind)"
      - "POMFREY: (from the ladder) There were always stairs, sir. You just never looked for them. You climbed."
      - "CASH: Why didn't you tell me?"
      - "POMFREY: You were enjoying the climbing, sir."
    effects: {flags_set: [pomfrey_stairs_shown]}
  - key: c
    label: "Pour for him."
    tag: refined
    line: "(CASH takes the pot and pours a cup for Pomfrey, properly, and holds it out.)"
    reply:
      - "POMFREY: (not taking it at first) Sir. I don't take tea with the family."
      - "CASH: I'm not the family. I'm an outlaw on a log flume."
      - "POMFREY: (taking it; sitting; for the first time in the game) ...Then it would be rude to refuse."
    effects: {honor: 2, flags_set: [pomfrey_took_tea]}
```

### 4. Down
- Cash goes down (by the stairs, if shown; by the climb, if not). Pomfrey stays to pack the table.
  At the bottom, one last item comes down after him on a string: his hat, which he had not noticed he
  had left at the top. *(Pomfrey, from far above:)* "Sir. Your hat."

### Fail conditions
- Fall from the trestle: retry from the last handhold. (Pomfrey, on the retry screen: "Again, sir.
  Slower. Speed is merely patience in a hurry." He is quoting Fontcourt.)

### Optional and ambient lines
- **POMFREY** *(about the view)*: "The Whisperpines, sir. Your grandfather bought them. He never saw them. He said that was the point of owning things."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Why / stairs / pour | 0 | +1 / 0 / +2 |
| Returning with tea on his breath (if Dee smells it) | -2 ("That's not stew tea.") | |

### Rewards
- Pomfrey's teacup (camp item; using it at camp restores FOCUS once per day; the gang comments on its
  delicacy before the reveal: Cover -2 once).

### Notes for builders
- Pomfrey's impossible appearances are never explained (bible 4.1: the world takes itself seriously).
  Builders: he simply is there.

---

## cq_pomfrey_3: The Last Shave

| Field | Value |
|---|---|
| Chapter | 7 |
| Giver | Pomfrey |
| Start | the Courtesy, Grand Terminus Union Terminal, platform 1, the night before roll call |
| Prerequisites | `cq_pomfrey_2`, `ch7_measured` |
| Window | Chapter 7, before `ch7_union_terminal` |
| Unlocks | Pomfrey's Kit; the last item |
| Showcases | a quiet scene, a shave, Trust |
| Length | 10 to 15 minutes |
| Reason to exist | For the first time, Cash walks into the Courtesy and asks to be shaved. |
| Best laugh | Pomfrey shaving around a scar he's never seen, with a raised eyebrow. |

### 1. The door
- Cash walks onto platform 1, alone, and knocks on the Courtesy's door. Pomfrey opens it.
  > **POMFREY:** Sir. *(beat)* You knocked.
  > **CASH:** I'd like a shave, Pomfrey. Please.
  > **POMFREY:** *(standing very still)* Yes, sir. *(He has to turn away for a second.)* I'll fetch the hot towels.

### 2. The shave
- A shaving scene (gentle input rhythm: tilt head, hold still). Pomfrey works in silence at first.
  Then he finds a scar on Cash's jaw: Coffin Bend, Chapter 1.
  > **POMFREY:** That's new, sir.
  > **CASH:** Paymaster's guard. Coffin Bend.
  > **POMFREY:** *(shaving around it, precisely)* I shall pretend I didn't see it. *(beat)* Your mother will not.

### 3. The question

```choice
id: cq_pomfrey_3.shave
prompt: "POMFREY: (wiping the razor) Tomorrow, sir. Shall I lay out the evening dress, or the other things?"
witnesses: []
options:
  - key: a
    label: "\"The evening dress.\""
    tag: refined
    line: "CASH: The evening dress. If I'm going to stand in that room, I'll stand there properly."
    reply:
      - "POMFREY: (inclining his head) Very good, sir. White tie. (beat) I shall put the revolver in the inside pocket. Laundered."
      - "CASH: Don't oil the bullets."
      - "POMFREY: I've been told, sir."
    effects: {trust: 2, flags_set: [roll_call_evening_dress]}
  - key: b
    label: "\"The other things.\""
    tag: rough
    line: "CASH: The duster. The boots I resoled. The hat with the hole in it. Let them see what turned up."
    reply:
      - "POMFREY: (a long pause; then, with the faintest smile the game has ever shown him) Very good, sir. I shall brush the hole."
    effects: {trust: 5, flags_set: [roll_call_outlaw_dress]}
  - key: c
    label: "\"You choose.\""
    tag: kind
    line: "CASH: You choose, Pomfrey. You've dressed me since I was twelve."
    reply:
      - "POMFREY: (considering; then laying out, on the bed, the evening trousers, the outlaw's boots, the white waistcoat, the duster over it, and the hat with the hole) A little of each, sir. It's what you are."
      - "CASH: Will it look ridiculous?"
      - "POMFREY: Yes, sir. Magnificently."
    effects: {trust: 5, flags_set: [roll_call_mixed_dress]}
```

### 4. The last item
- As Cash leaves the Courtesy, Pomfrey stands at the door. He doesn't throw anything. He holds it out.
  It's a small leather case: Pomfrey's own shaving kit, the one he has used on Cash since he was twelve.
  > **POMFREY:** For your own use, sir. Wherever you're going. *(beat)* I find I shan't need it after tomorrow.
  > **CASH:** Pomfrey—
  > **POMFREY:** Mind the platform, sir.

### Fail conditions
- None.

### Optional and ambient lines
- **POMFREY** *(as the steam rises from the towels)*: "Please don't move, sir. I'm nearly finished with the difficult part." *(canon line, now said with a different weight)*
- Epilogue, every ending: Pomfrey is seen once. Chairman: running the bath. Cousin and People's Line: on
  the People's Line, as conductor, throwing hats to passengers who've dropped them. Walk-Out: at the
  picnic, with a hamper.

### Camp echoes (after completion)
- **POMFREY** *(folding the towels, not looking at him)*: "Your father never once asked to be shaved, sir. He was shaved at seven every morning and never asked. You are the first Harrowgate who has ever knocked." *(beat)* "I shall put it in my memoirs. I shan't write memoirs. I shall put it in them anyway."
- **CORNY** *(waiting on the platform, if he came)*: "Mr. Pomfrey." **POMFREY:** "Agent Webb. You've been napping." **CORNY:** "Certainly." **POMFREY:** "Good. One of us should."
- **CASH** *(on the platform, touching his own jaw)*: "Is it the difficult part, Pomfrey? Tomorrow?" **POMFREY:** "No, sir. You've done the difficult part. You knocked."
- **STATION ANNOUNCER** *(over the empty platforms, late)*: "The Courtesy, platform one, is not in service. The Courtesy is never in service. Passengers are reminded that the Courtesy is a private car, and that it is very comfortable, and that they cannot come in."

### Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Evening dress / other things / you choose | +2 / +5 / +5 | |

### Rewards
- Pomfrey's Kit. The roll-call outfit flags (writers of Ch7: dressing only; `ch7_roll_call`'s canon
  line "filthy, bleeding, hatless" still applies after the fight, whatever he arrived in).

### Notes for builders
- This is the only time Cash enters the Courtesy by choice. The car's systemic escape level does not
  load for this scene.

---

# New characters introduced in this file

Canon characters (characters.md) and canon-named minor characters from the Chapter 1 scripts (Elias
Tubb, Ottilie Brandt, Lyle Haverty, Wendell Crump) are not listed. Named animals are listed separately
and are non-speaking. Ids were checked against characters.md and against every first name in it.

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_wilberforce` | Mr. Wilberforce Tamsett | Assistant Superintendent of Lands, H.T. | Big Lonesome / Adequate land office | pale, reverent about columns; "I see nothing that isn't in a column" | `cq_captain_1` |
| `chr_barnaby` | Mr. Barnaby Gannaway | auctioneer, Harrowgate Savings & Trust | Buttermilk Valley / Humble Pie green | rapid chant, sells "the memories, which convey" | `cq_captain_2` |
| `chr_ormsby` | Mr. Ormsby Vantreight | eastern land speculator | Buttermilk Valley / Humble Pie | bids by touching his hat brim; withdraws from his betters | `cq_captain_2` |
| `chr_rosanna` | Mrs. Rosanna Pell | widowed farmer; later a safe house | Buttermilk Valley / Pell farm | shotgun on her knees, dry, proud | `cq_captain_2` |
| `chr_selwyn` | Mr. Selwyn Harbage | H.T. survey party chief | Hollerhorn Mountains / line-shack | timid, "tell them we were civil" | `cq_captain_3` |
| `chr_radford` | Radford "Rad" Oakhurst | night watchman, Harrowgate Building | Gilded Delta / Grand Terminus | old retainer; salutes everyone "to be safe" | `cq_captain_4` |
| `chr_sefton` | Mr. Sefton Deverick | stock show announcer | Big Lonesome / Adequate stockyards | announces when nothing is happening | `cq_lettie_1` |
| `chr_jessamy` | Jessamy Morrow | ranch daughter, pairs shooter | Big Lonesome / Adequate | sisterly needling, matching aprons | `cq_lettie_1` |
| `chr_briony` | Briony Morrow | ranch daughter, pairs shooter | Big Lonesome / Adequate | finishes Jessamy's insults | `cq_lettie_1` |
| `chr_prunella` | Mrs. Prunella Fells | editor, *Adequate Ledger* (non-speaking in this file) | Big Lonesome / Adequate | handles letters "like something precious" | `cq_lettie_1` |
| `chr_gus` | Angus "Gus" Ambler | printer, *Whisperpines Courier* | Whisperpines / Splinter | talks to his press like a horse | `cq_lettie_2` |
| `chr_tolly` | Tolly Vance | printer's apprentice | Whisperpines / Splinter | sings at the press | `cq_lettie_2` |
| `chr_jothan` | Jothan Peake | track-gang caller | Big Lonesome / Halfway track camp | sings the time; dry about the company | `cq_deacon_1` |
| `chr_orson` | Orson Brannock | track worker | Big Lonesome / Halfway track camp | sore, blunt, owed | `cq_deacon_1` |
| `chr_ignace` | Mr. Ignace Crickmore | company apothecary | Whisperpines / Splinter | thin, legalistic, ashamed when caught | `cq_deacon_2` |
| `chr_perdita` | Miss Perdita Haskell | museum guide, H.T. Founders' Hall | Gilded Delta / Grand Terminus | kindly official history | `cq_deacon_3` |
| `chr_bertrand` | Mr. Bertrand Crabtree | fraudulent encyclopaedia drummer | Big Lonesome / Adequate | cheerful, sweaty under pressure | `cq_pratt_1` |
| `chr_hesper` | Mrs. Hesper Drane | housekeeper, Pennywhistle Grange | Buttermilk Valley | calls pugs to bed by name; knew Cash at eight | `cq_pratt_2` |
| `chr_bram` | Mr. Bram Udall | secretary, Pickaxe Miners' Lyceum | Hollerhorn / Pickaxe | earnest introducer | `cq_pratt_3` |
| `chr_hosmer` | Hosmer Banning | miner, lecture-goer | Hollerhorn / Pickaxe | asks the Latin for back pay | `cq_pratt_3` |
| `chr_garrard` | Mr. Garrard Pyle | porter, the Athenaeum | Gilded Delta / Grand Terminus | gold buttons, rules, a surprised conscience | `cq_pratt_4` |
| `chr_delbert` | Mr. Delbert Barrowman | horse auctioneer and coper | Big Lonesome / Adequate stockyards | "sound in wind... mostly in wind" | `cq_hob_1` |
| `chr_elmo` | Elmo Spurgeon | stockyard night guard | Big Lonesome / Adequate | sleepy, easily talked down | `cq_hob_1` |
| `chr_roscoe` | Roscoe Thane | mill company wrangler boss | Whisperpines / Elk Stair meadow | possessive, "everything up here is company" | `cq_hob_2` |
| `chr_yardley` | Mr. Yardley Kettering | stud groom, Harrowgate Hall | Buttermilk Valley / Harrowgate Hall | seventy, ex-rustler, keeps an imaginary-pairs book too | `cq_hob_3` |
| `chr_aurelien` | Chef Aurelien Brisebois | chef, Whisperpines Lumber Club | Whisperpines / Splinter | magnificent tyrant in a toque | `cq_dee_2` |
| `chr_gresham` | Mr. Gresham Ferrant | H.T. Director of Timber | Whisperpines / Splinter | pompous, then wet-eyed over soup | `cq_dee_2` |
| `chr_emmeline` | Mrs. Emmeline Pettigrew | postmistress | Buttermilk Valley / Humble Pie | charmed by manners, gives peppermints | `cq_pip_1` |
| `chr_ottiwell` | Mr. Ottiwell Faraday | company store clerk | Whisperpines / Splinter | baffled by being bowed to | `cq_pip_2` |
| `chr_arabel` | Lady Arabel Coldharbour | society dowager | Gilded Delta / Grand Terminus | matchmaking, "Which school?" | `cq_pip_3` |
| `chr_warrick` | Mr. Warrick Strickland | manager, Lumbermen's Bank | Whisperpines / Splinter | careful, magnifying glass, last independent banker | `cq_virgil_2` |
| `chr_gilead` | Mr. Gilead Otterburn | struggling farmer | Buttermilk Valley / Otterburn farm | laconic, pays in pie and plum brandy | `cq_goldie_1` |
| `chr_fabrizio` | Maestro Fabrizio Lanzetta | Master of Pyrotechnics, Exposition | Gilded Delta / Grand Terminus | three fingers, passionate about blue | `cq_goldie_3` |
| `chr_dorian` | Mr. Dorian Kell | music shop owner | Hollerhorn / Pickaxe | "an E string's rarer than a sober miner" | `cq_twins_2` |
| `chr_tamsin` | Mrs. Tamsin Brindle | widow, egg-seller; owns two geese | Big Lonesome / Coyote Creek | calm, amused by Rufus | `cq_rufus_1` |
| `chr_bathilda` | Mrs. Bathilda Larkspur | leader, Larkspur Family Singers | Buttermilk Valley, then fairs map-wide | stage-mother harmonies, sharp ear for "airs" | `cq_twins_1` |
| `chr_wilmer` | Wilmer Larkspur | singer | fairs map-wide | eager rival, "Rematch?" | `cq_twins_1` |
| `chr_linford` | Linford Larkspur | singer | fairs map-wide | "Bring the spoon man!" | `cq_twins_1` |
| `chr_folliott` | Mr. Folliott Fothergill | stage manager, Variety Palace | Gilded Delta / Grand Terminus | harried, warns of riots | `cq_twins_3` |
| `chr_wallace` | Mr. Wallace Penrose | H.T. Examiner of Engine Drivers | Whisperpines / Splinter depot | stout, fair, bound by a rule he doubts | `cq_nell_2` |
| `chr_ondine` | Miss Ondine Pask | telegraph operator | Whisperpines / Splinter | reads every telegram aloud as she taps | `cq_corny_1` |
| `chr_romilly` | Agent Romilly Linnet | Plunkett Inspector of Placements | travelling (Pickaxe in Ch4) | small, tireless, kind, terrifying; marks out of ten | `cq_corny_2` |
| `chr_pelham` | Mr. Pelham Ruddock | editor, *Second Thoughts Gazette* | Hickory Hollows / Second Thoughts | revises every line he says | `cq_corny_4` |
| `chr_thelonius` | Marshal (retired) Thelonius Brack | retired lawman who shot off Wick's ear | Big Lonesome / outside Adequate | ninety-four, delighted, fifty Christmas cards | `cq_wick_1` |
| `chr_inigo` | Inigo Tully | fleeing ex-bank clerk | Big Lonesome / dry wash | pigeon-toed, frightened, grateful | `cq_hen_1` |
| `chr_marlowe` | Mr. Marlowe Vole | Savings & Trust recovery agent | Big Lonesome | officious, cites the bank's authority | `cq_hen_1` |
| `chr_dove` | Agent Dove | Plunkett agent (named in `ch1_cordially_invited`; first speaking role) | travelling; Buttermilk Valley stakeout | calm, raises her hat to hedges | `cq_hen_2` |
| `chr_hilary` | Agent Hilary Wagtail | young Plunkett agent with a cello | travelling | earnest, plays for morale, badly | `cq_hen_2` |
| `chr_mag` | Magnolia "Mag" Dunphy | prospector at a hidden spring | The Scorch | reads people in four words; named her spring | `cq_hen_3` |
| `chr_minta` | Mrs. Minta Coxall | tea-room proprietress | Buttermilk Valley / Humble Pie | knows her sheet music | `cq_wren_1` |
| `chr_jessop` | Mr. Jessop Bunt | H.T. conductor, the 9:40 | Whisperpines line | punches tickets with whatever Wren gives him | `cq_wren_2` |
| `chr_leora` | Mrs. Leora Gaunt | laundress; Plunkett heir no. 26 (soap fortune) | The Scorch / Last Resort | brisk, happy, gave it all away | `cq_wren_3` |
| `chr_jephthah` | Mr. Jephthah Plumb | barn-dance caller | Buttermilk Valley / Humble Pie | rhymes calls; out-called by Mabel | `cq_mabel_1` |
| `chr_tobyn` | Tobyn Brisk | miner, newlywed | Hollerhorn / Pickaxe | worried, honest | `cq_mabel_2` |
| `chr_lavender` | Lavender Brisk | newlywed | Hollerhorn / Pickaxe | warm, will name a cat after Mabel | `cq_mabel_2` |
| `chr_corliss` | Mr. Corliss Mole | mine housing agent | Hollerhorn / Glory Hole Mine office | "weddings are not productive" | `cq_mabel_2` |
| `chr_kezia` | Mrs. Kezia Lum | laundry owner | Big Lonesome / Adequate | no-nonsense, protective of her best starcher | `cq_barty_1` |
| `chr_ambrosine` | Mrs. Ambrosine Calder | miner's widow | Hollerhorn / Pickaxe bone orchard | plain grief, gratitude | `cq_quiet_2` |
| `chr_pettifer` | Agent Pettifer | Plunkett agent guarding the Courtesy | travelling (the Courtesy) | wakes saying "we never—" | `cq_pomfrey_1` |

**Named animals (non-speaking):** Admiral and Commodore (Mrs. Brindle's geese), Mrs. Pell's Second
Best (cow), Penny Marguerite (broodmare), Rain Nobody's (grey stallion), Old Tom (Harrowgate Cleveland
Bay), Sulphur (camp cat), Pastor (Wick's mule), Kestrel (Hen's dun mare).

**Referenced only, never on screen:** Moses Lacey (track worker), Owen Calder (miner, deceased), the
Larkspur song's "tall one", Lady Arabel's daughter Hyacinth. Dr. Lucan Quell appears in `cq_rufus_2`
and is listed in `activities.md`, where his shop lives.

# Counts

- **Questlines:** 20 (15 Grim Particulars questlines covering all 16 members, with Amos and Absalom
  sharing one; 5 agency questlines: Wren, Mabel, Barty, Quiet, Pomfrey).
- **Parts:** 66 (Captain 4, Lettie 4, Deacon 3, Pratt 4, Hob 3, Dee 3, Pip 3, Virgil 3, Goldie 3,
  Rufus 3, the Harts 3, Nell 3, Corny 4, Wick 3, Hen 4, Wren 4, Mabel 3, Barty 3, Quiet 3, Pomfrey 3).
  Every part is between about 800 and 1,500 words.
- **Choice blocks:** 66 (one per part, plus Habit Checks and Cover prompts in most parts; ids `cq_<member>_<n>.<slug>`, all unique, all
  parse as YAML).
- **Chapter spread:** Ch1 13 parts, Ch2 9, Ch3 12, Ch4 8, Ch5 3, Ch6 6 (4 of them in the exile
  window), Ch7 11, Epilogue 4 (Virgil's final part is Ch6 or Ch7 by fate; counted in Ch7).
- **New named speaking characters:** 59 (in the table above; Mrs. Fells is listed but does not speak,
  so 58 speak). Named non-speaking animals: 9.
- **Canon touch-points left for main-mission writers (all optional dressing, none change logic):**
  `captain_has_th_note` (Ch5 trial line), `lettie_knows_cash_reads` and `lettie_cold_hands` (Ch6 rain
  check lines), `deacon_heard_father` (Ch5 trial), `dee_laughed` (Ch6 vote), `rufus` vote line (Ch6),
  `hen_vote_boots` / `hen_after_the_bank` (Ch5, Ch6), `cash_can_iron` (Ch6 rain check), `barty_full_cash`
  / `barty_two_of_you` (Ch7 Terminus by Night), `goldie_blue_shell` (Ch7 wall), Mabel's theme flags and
  Pomfrey's roll-call dress flags (Ch7 roll call), `corny_letter_*`, `honoria_at_picnic`,
  `quiet_picnic_maybe` (epilogue picnic), `nell_certified` (Ch7 Union Terminal line), `wick_photo_kept`
  (Ch7 Mother).
- **Canon additions and resolutions:** Lettie is "A READER" of the *Adequate Ledger* letters page
  (`joke_news_18`). Wick owns Mild Peril by a joke deed and appears in a circus photograph with a young
  equestrienne (not confirmed as Honoria). Mr. Quiet was a prizefighter (told only in a handwritten
  card). Hen's horse is Kestrel. Penny Marguerite is the gang's first broodmare. Wick's "I knew your
  father" portrait moment is staged in `cq_wick_3` (if a Ch7 main mission also stages it, the main
  mission keeps the line and this part is the long version). Mr. Quiet's single spoken word ("Present")
  is offered to the epilogue writers as an option, not a requirement.
