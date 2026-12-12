# ch1_penny_ante: Penny Ante

| Field | Value |
|---|---|
| Chapter | 1, mission 9 of 10 |
| Giver | Virgil Stokes |
| Start | Coyote Elbow camp, night |
| Prerequisites | `ch1_cordially_invited` |
| Unlocks | `ch1_the_mail_must_go` (next morning) |
| Teaches | the **poker minigame**; camp at night (campfire songs, stories, idle conversations); taking a **watch** shift |
| Length | 15 to 25 minutes (poker length varies) |
| Reason to exist | The chapter's quiet night: the comedy of a man who cannot count coins, then the straight beat that gives the whole game its spine (Thorne's Crossing), then the first hint about Corny. |
| Best laugh | Cash, looking at a nickel: "And this is... five of the small ones?" |

---

## Part 1: Poker

**[Night. A blanket spread on a crate near the fire. VIRGIL shuffles with mechanical precision. At the
table: VIRGIL, PRATT, RUFUS, NELL, CORNY (awake, for once). AMOS and ABSALOM tune up nearby. A tin can
of coins in the middle: the bank.]**

> **VIRGIL:** Penny ante. Five-card draw. Nickel to open. No credit, no IOUs, no "promises", Cash.
> **CASH:** That was once.
> **VIRGIL:** You tried to pay Tubb for a whiskey with a *promise*.
> **CASH:** It was a good promise.

### 1. Buy in
- Virgil pushes a pile of coins to each player: Cash's stake comes from his money ($1 in coins:
  pennies, nickels, dimes, a quarter; 1893 US coinage, period-accurate denominations, no design
  details needed).
- Prompt: `Ante a nickel.` The coin UI shows four coin types **unlabelled** (as Cash sees them). The
  player must pick the nickel. The game shows Cash's thought-captions under each coin on hover:
  - penny: *"The brown one."*
  - nickel: *"Bigger than the small silver one. Worth more? Less?"*
  - dime: *"The small silver one. Surely worth less. It's smaller."*
  - quarter: *"The large one. Reassuring."*
- If the player picks the **dime** (the classic mistake: smaller coin, more value):
  > **NELL:** That's a dime, Cash.
  > **CASH:** I know.
  > **NELL:** It's worth two nickels.
  > **CASH:** *(a long, troubled look at the dime)* ...Why?
  > Cover -2.
- If the player picks the **nickel**, Cash picks it up, studies it, and says, half to himself: "And this is... five of the small ones?" *(Rufus: "Five of the BROWN ones." Cash: "Right.")* Cover -2 anyway, because he said it out loud. **Every choice here costs a little. That's the joke; play it fast.**
- If the player picks the **quarter**: **VIRGIL:** *(pocketing the change too smoothly)* "Generous." Cover 0, -$0.20.

### 2. Play three hands (poker minigame)
- Standard five-card draw against four AI personalities (systems: minigame rules):
  - **Virgil:** tight, mathematical, always calls with exactly the right odds. Mutters sums.
  - **Pratt:** bluffs constantly, quotes Latin when bluffing (a tell the player can learn).
  - **Rufus:** always loses, always delighted. ("Two pair! Of what? Of different things!")
  - **Nell:** aggressive, times every hand: "Forty seconds. Too slow, Virgil."
  - **Corny:** folds every hand, politely. ("Certainly not. Fold.") Except once, when he wins a big pot
    and immediately apologises.
- **Cover rule for this minigame (the core joke):** Cash is a superb card player (he learned whist and
  bridge at a table of bishops). Winning big looks suspicious; losing well looks like one of the boys.
  - Each pot Cash wins over $0.50: Cover -2 and a reaction bark ("You play like a riverboat man." / "Where'd you learn to count cards like that?" / Pratt: "*Alea iacta est.*" Cash, automatically: "*Alea iacta est*, yes, but you're holding a pair of threes.").
  - Each hand Cash folds on a strong hand, or loses on purpose: Cover +1 and a friendly bark ("Ha! Cash couldn't bluff a cow." / "Never change, Cash.").
  - The player can choose to win anyway: money is money. It's a trade-off, not a puzzle.
- **Banter between hands** (play in order, one per hand):
  > **RUFUS:** Got bit by a goose again today.
  > **NELL:** The same goose?
  > **RUFUS:** I think it was his brother. There was a family resemblance. Around the beak.
  ---
  > **PRATT:** As the Romans said, *carpe per diem*.
  > `[HABIT CHECK: refined ("Carpe diem. 'Per diem' is a daily allowance.") / rough (say nothing) | -5, witness chr_pratt]`
  > If refined: **PRATT:** *(slowly)* How'd you know that, Cash. **CASH:** ...I've *had* a daily allowance. **PRATT:** From who? **CASH:** *(laying down cards)* Full house.
  ---
  > **VIRGIL:** *(raking in a pot)* We're four dollars short in the camp fund, by the way. I don't know how. I never know how.
  > **CORNY:** Certainly a mystery.

### 3. The card case (only if `kept_card_case` and not stashed)
- On the third hand, Cash reaches into his coat for coins and the silver card case falls onto the
  blanket, open, cards fanned.

```choice
id: ch1_penny_ante.card_case
prompt: "(The silver card case is lying open on the blanket. Virgil is reaching for it.)"
condition: "flag(kept_card_case) && !stashed(card_case)"
witnesses: [chr_virgil, chr_pratt, chr_rufus, chr_nell, chr_corny]
timer_s: 4
default: a
options:
  - key: a
    label: "Bet it."
    tag: rough
    line: "CASH: (sweeping it shut and tossing it into the pot) Silver. Call it two dollars."
    reply:
      - "VIRGIL: (weighing it in his hand, eyes narrowing, greed beating suspicion) ...Call it three."
      - "(Virgil wins the hand. Of course he does. He pockets the case without opening it again.)"
    effects: {cover: 0, flags_set: [virgil_has_card_case]}
  - key: b
    label: "Blame Corny."
    tag: blame
    line: "CASH: That's Corny's."
    reply:
      - "(Everyone turns to Corny. Corny looks at Cash. A very small pause.)"
      - "CORNY: (picking it up calmly) Certainly. Thank you, Cash. My late uncle's. I'm sentimental about it."
      - "NELL: Your uncle was a Harrowgate?"
      - "CORNY: (pocketing it) He was a lot of things. Mostly a disappointment. Deal, Virgil."
    effects: {cover: 5, flags_set: [corny_covered_card_case]}
  - key: c
    label: "Pretend you found it."
    tag: half_truth
    line: "CASH: Found it. Coach job. Pretty, isn't it?"
    reply:
      - "PRATT: (picking up one card, reading) 'Cornelius P. Harrowgate the Fourth.' Good Lord. Imagine being named that."
      - "CASH: Imagine."
      - "PRATT: Imagine having four of them."
    effects: {cover: -5}
```
- `virgil_has_card_case`: **important later.** In Chapter 3 (`ch3_receipts`) Virgil compares the case's
  engraved initials to Cash's "C.P.H." signature (`virgil_suspects` +1). Builders: persist this.
- `corny_covered_card_case`: Corny's first visible "decoy". In Chapter 3, when Cash discovers Corny's
  secret, Cash can bring this up: "The card case." Corny: "I had to, sir. You were dying out there."

---

## Part 2: The Ballad

**[The hands end. The twins strike up. The gang drifts toward the fire. AMOS on fiddle, ABSALOM on
harmonica, alternating lines, glaring at each other's instruments.]**

> **AMOS** *(singing)*: Oh, he rode in from the east on a horse made of gold—
> **ABSALOM** *(singing)*: —with a gun in his hand and a heart that was cold—
> **AMOS:** His name it was Cash, though he hadn't a dime—
> **ABSALOM:** —and he don't know a nickel, he's broke all the time!
> **BOTH:** Oh, Cash Calloway, Cash Calloway, where'd you come from, who are you, Cash Calloway?

**[Laughter. Everyone joins the chorus. CASH, despite himself, is smiling. LETTIE nudges him.]**

```choice
id: ch1_penny_ante.ballad
prompt: "AMOS: Verse one, Cash. What do you think?"
witnesses: [chr_amos, chr_absalom, chr_lettie, chr_captain, chr_pratt, chr_dee]
options:
  - key: a
    label: "\"Horse made of gold?\""
    line: "CASH: Horse made of gold?"
    reply:
      - "ABSALOM: She is, though."
      - "AMOS: It's poetic."
      - "ABSALOM: It's accurate. Have you SEEN her?"
      - "(Everyone looks at Biscuit, who is gleaming faintly in the firelight even with mud on her.)"
    effects: {cover: -2}
  - key: b
    label: "Sing along."
    tag: rough
    line: "CASH: (badly, loudly, on purpose) WHERE'D YOU COME FROM, WHO ARE YOU..."
    reply:
      - "LETTIE: (wincing) You sing like a mule with a grievance."
      - "CASH: (pleased) Thank you."
    effects: {cover: 3}
  - key: c
    label: "Critique the rhyme scheme."
    tag: refined
    line: "CASH: 'Gold' and 'cold', that's a perfect rhyme. But 'dime' and 'time' are carrying 'all the time', which scans badly, and the chorus is in a different metre entirely, it's—"
    reply:
      - "AMOS: (lowering the fiddle) That's what I SAID."
      - "ABSALOM: That is NOT what you said."
      - "PRATT: Since when does Cash know about rhymes?"
      - "CASH: ...Since never. Play the song."
    effects: {cover: -5}
```

---

## Part 3: Deacon's story (straight beat)

**[Later. The fire has burned down. Most of the gang has gone to bed. DEACON sits on a log, stiffly,
with a tin cup. CASH sits beside him. The music is gone. Just the creek. This scene plays completely
straight. No jokes.]**

> **DEACON:** You ever wonder why she does it? The Captain. The Steps. The flag.
> **CASH:** She hates the railroad.
> **DEACON:** Everybody hates the railroad. Hating the railroad's like hating weather. *(beat)* She had a farm. Thorne's Crossing. North of here, where the creek bends twice. Good bottom land. Her husband, Jacob, he's buried on it. Under a cottonwood. She used to read to him there, after.
> **CASH:** What happened?
> **DEACON:** H.T. held the mortgage. Through their bank. They called it in. Every farm on the creek the same week. The old man was sick, they said, and the brother was running things. Thaddeus. *(He drinks.)* They needed the bottom land for a branch line. They laid it straight. Didn't move the cottonwood. Didn't move Jacob.
> **CASH:** *(very quietly)* They laid track over a grave.
> **DEACON:** I was on the crew. I didn't know whose it was till after. *(beat)* That's why I'm here, if you were wondering. Not for the money.

**[A long silence. CASH looks at the fire.]**

> **DEACON:** You've got a face on you, son.

```choice
id: ch1_penny_ante.deacon
prompt: "DEACON: You've got a face on you, son."
witnesses: [chr_deacon]
options:
  - key: a
    label: "\"I'm sorry.\""
    tag: kind
    line: "CASH: I'm sorry, Deacon."
    reply:
      - "DEACON: (a long look at him) Why are you sorry? You weren't there."
      - "CASH: (after a moment) No. I wasn't."
      - "DEACON: (nodding slowly, not quite satisfied, putting a hand on his shoulder as he stands) Get some sleep."
    effects: {honor: 2, loyalty: {chr_deacon: 1}}
  - key: b
    label: "\"Somebody should make them pay.\""
    line: "CASH: Somebody ought to make 'em pay for it."
    reply:
      - "DEACON: Somebody's trying. Every Step she takes."
      - "CASH: Does it work?"
      - "DEACON: (standing, stiffly) It works on her. Some nights that's enough."
    effects: {loyalty: {chr_captain: 1}}
  - key: c
    label: "[Say nothing.]"
    line: "(CASH says nothing. He stares into the fire for a long time.)"
    reply:
      - "DEACON: (standing) That reminds me of a man I knew. Never said anything either. Carried it all inside till it bent him. (beat) That man was me, son. Don't be that man."
    effects: {loyalty: {chr_deacon: 1}}
```

**[DEACON goes to bed. CASH sits alone. Then the CAPTAIN sits down where Deacon was, with her spyglass
in her lap. She doesn't use it.]**

> **CAPTAIN:** He told you.
> **CASH:** He told me.
> **CAPTAIN:** *(nods)* He tells everybody eventually. He thinks it helps. *(beat)* You know what the Plan really is? Step Last?
> **CASH:** Buy back the farm.
> **CAPTAIN:** *(a short, surprised laugh)* No. Well. Yes. But after that. *(She looks north.)* A railroad. Ours. The People's Line. Runs everywhere nobody's ever wanted to go. Stops for anybody who waves. Costs a nickel.
> **CASH:** A nickel.
> **CAPTAIN:** Five of the brown ones, Cash. *(She stands, and for a moment puts her hand on top of his head, like a mother would.)* Go relieve Corny. He's been on watch since supper and I'd bet the farm he's asleep.

---

## Part 4: The watch

### 3. Relieve Corny
- Walk to the lookout on the ridge. **[CORNY is asleep in his kitchen chair, rifle across his knees,
  hat over his eyes, breathing slow. CASH stands over him.]**
- As Cash approaches, Corny murmurs in his sleep:
  > **CORNY:** *(asleep)* ...We never nap. *(beat)* We never... *(snores gently)*
  > **CASH:** *(looking down at him)* ...No. Clearly not.
- `[INTERACT: wake Corny]`.
  > **CORNY:** *(instantly, without moving)* I'm awake. I'm resting my eyes in a vigilant manner.
  > **CASH:** Go to bed, Corny.
  > **CORNY:** *(standing, handing over the rifle)* Certainly. Nothing to report. Some birds. *(He walks off. Stops. Without turning:)* Good night, Cornelius.

**[CASH's head turns sharply. CORNY's head turns too, the same instant, the same angle, as if
answering his own name.]**

> **CORNY:** *(a beat; mild)* That's my name. I was saying it to myself. To remember it. Certainly.
> **CASH:** ...Good night, Corny.

- Prompt: `Keep watch until dawn. [WAIT]` (time skip; save). During the skip, the sky over the prairie
  turns from black to grey to gold. Distant, a train whistle.

**Mission complete.**

---

## Fail conditions
None. Poker losses are just losses (minimum stake protected: Virgil won't let you go below $0.10:
"I'm not having you owe me. You'd pay me in *promises*.").

## Optional and ambient lines (camp, night)
- **WICK** *(half asleep)*: "When I was your age we didn't have railroads. We had horses and grudges."
- **GOLDIE** *(from the powder tent)*: "Goodnight, everybody! Don't smoke near me! I love you!"
- **HEN** *(on her bedroll, eyes open)*: "Cash. Your boots are lined up. Toes out. Like a hotel."
  (Tiny slip -2 if the player hasn't kicked them over: `[HABIT CHECK: refined / rough]` at bedtime.)
- **DEE** *(scrubbing pots)*: "Tomorrow's stew'll be different." *(It won't.)*
- **PIP** *(talking in his sleep)*: "...a gentleman outlaw doesn't... *(mumble)* ...fish knife..."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Coin selection (any) | -2 (nickel/dime) / 0 (quarter) | |
| Each big poker win / each deliberate loss | -2 / +1 | |
| Habit Check: "carpe diem" | -5 | |
| Card case: bet / blame Corny / found it | 0 / +5 / -5 | |
| Ballad: gold horse / sing badly / rhymes | -2 / +3 / -5 | |
| Deacon: sorry / pay / silence | | +2 / 0 / 0 |
| Boots toes-out (bedtime Habit Check) | -2 | |

## Rewards
- Poker unlocked as a camp and saloon minigame.
- Ballad of Cash Calloway, verse 1 (collectible song sheet; verses accumulate per chapter).
- Flags: `knows_thorne_crossing`, `virgil_has_card_case` or `corny_covered_card_case`.
