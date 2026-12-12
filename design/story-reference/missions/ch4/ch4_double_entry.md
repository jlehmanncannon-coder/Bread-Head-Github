# ch4_double_entry: Double Entry

| Field | Value |
|---|---|
| Chapter | 4, mission 8 of 14 (new; slots after `ch4_dead_latin`, before `ch4_dividend_day`) |
| Giver | Virgil Stokes |
| Start | Virgil's ledger desk (an upturned ore cart) at Frostbite Ridge |
| Prerequisites | `ch4_dead_latin` (Virgil overheard "back pay" there) |
| Unlocks | `ch4_dividend_day` |
| Gang present | Virgil (disguised as Cash's secretary), Pratt (dresser and getaway horses) |
| Teaches | **Play the Gentleman**, a two-meter social minigame (convince a stranger, don't convince a friend); **bank-interior gunfight** with civilians; a rooftop **escape on snow** |
| Length | 18 to 24 minutes |
| Reason to exist | Answers "who can he trust?" with the hardest name. Virgil is testing Cash, and the player should feel it. It also hands Virgil, in plain sight, the means of his Chapter 5 betrayal, without the outlined missions having to change. |
| Best laugh | Crale, to the whiskered secretary: "You remind me of a clerk we had. Stokes. Dreadful fellow. Four dollars short every quarter." |

---

## Part 1: The bond

**[INT. FROSTBITE RIDGE MILL, VIRGIL's corner: an ore cart turned on its side, a lamp, the ledger.
He beckons Cash over with one finger without looking up. On the ledger lies a crisp engraved
certificate.]**

> **VIRGIL:** From the Comet's strongroom. One thousand dollars. Harrowgate Consolidated four-and-a-halfs. Bearer bond.
> **CASH:** *(automatically)* Coupons payable quarterly at any Savings & Trust branch, at par.
> **VIRGIL:** *(pen stops; then moves on, writing)* At par. Yes. *(beat)* There's a branch in Pickaxe. It pays bearer, no questions, to "a person of evident standing". That's the rule. I wrote the rule. Well. I copied it out. Four hundred times.
> **CASH:** So send Pratt.
> **VIRGIL:** Pratt has evident *sitting*. He'd tell the manager about the Romans. *(finally looking up)* You. You've got the face. And you hardly talk, which is how gentlemen sound. I'll go as your secretary.
> **CASH:** Why not go yourself?
> **VIRGIL:** The manager is Fortescue Crale. I sat beside him for nine years. He survived the cuts. I didn't. *(beat)* He'd know me.
> **CASH:** In a disguise?
> **VIRGIL:** He never looked at me once in nine years. I'm counting on that.

```choice
id: ch4_double_entry.agree
prompt: "VIRGIL: You'll be the gentleman. I'll carry the bag."
witnesses: [chr_virgil, chr_pratt]
options:
  - key: a
    label: "I'll make a lousy gentleman."
    tag: rough
    line: "CASH: I'll make a lousy gentleman, Virgil."
    reply:
      - "VIRGIL: (writing something) Good. Lousy is what they look like up close."
    effects: {cover: 1}
  - key: b
    label: "Why me, really?"
    line: "CASH: Why me, Virgil? Really."
    reply:
      - "VIRGIL: (a thin smile) Because you're the only one here who said 'at par' before I did."
      - "CASH: Pratt taught me."
      - "PRATT: (from across the mill, delighted) I did! (beat) What did I teach you?"
    effects: {cover: -2, loyalty: {chr_pratt: 1}}
  - key: c
    label: "Ask for a bigger share."
    tag: blame
    line: "CASH: If I'm the face, the face gets a bigger cut."
    reply:
      - "VIRGIL: (genuinely pleased; it's the most outlaw thing Cash has ever said to him) Ten percent. Less the whiskers."
    effects: {cover: 2, loyalty: {chr_virgil: 1}}
```

### 1. Dressing (Pratt's wardrobe)
- Pratt opens his disguise trunk: an opera cloak, a monocle, a sash with medals from a war that
  hasn't happened yet, and a top hat with a feather.
> **PRATT:** The gentleman. The full gentleman. As described in the encyclopaedia under "G".
> **CASH:** Under "G" there'd be "gentleman", not "pirate".
- **Dress-up interaction:** Cash removes items one by one until he is wearing a plain dark coat, a
  plain white collar and a plain black tie. He looks, suddenly and alarmingly, exactly right.
  `[HABIT CHECK: refined (tie a perfect four-in-hand without a mirror) / rough (let Pratt tie it, badly) | -2, witnesses: chr_pratt, chr_virgil]`
> If **refined**: **PRATT:** *(awed)* No mirror. **VIRGIL:** *(writing)* No mirror.
> If **rough**: **PRATT** ties a knot the size of a fist. **CASH:** Perfect. **VIRGIL:** *(not writing)* Hm.
- **VIRGIL** puts on spectacles and a pair of mutton-chop whiskers. He looks exactly like Virgil in
  whiskers.

---

## Part 2: The Harrowgate Savings & Trust, Pickaxe branch

**[INT. BANK. Marble on the floor, which is absurd for a mining town, and a grand clock that runs four
minutes fast. A brass teller's cage with MISS PHILIPPA TAPP, 30, sharp eyes, ink on her cuff.
Behind a rail, a mahogany desk and MR. FORTESCUE CRALE, 55, a man shaped like a polite comma. On his
desk, open, a heavy book: SPECIMEN SIGNATURES OF PRINCIPAL ACCOUNT HOLDERS.]**

### 2. Play the Gentleman (social minigame)
**Mechanic.** Two meters:
- **Standing** (a little gilt bar over Crale): how convinced Crale is that this is a gentleman of
  evident standing. It must be above the line when the bond is presented, or he won't pay.
- **Virgil's Book** (a pencil icon over Virgil): how many lines Virgil writes in his pocket book. Each
  beat where Cash is *too* convincing adds a line. Lines become per-member suspicion for Virgil
  (systems) and set `virgil_suspects` +1 at three lines or more.
Each beat offers an under / right / over response. "Right" raises Standing a little. "Over" raises
it a lot and writes a line. "Under" lowers it. The player must decide how good to be.

**Beat 1: the chair.** Crale gestures to a chair. `[HABIT CHECK: refined (wait for him to sit first, then sit, flicking the coat-tails) / rough (drop into the chair) | 0 Cover, +1 Virgil's Book if refined]`
> If **refined**: **CRALE** *(rising a little, pleased)* Ah. One so rarely sees the tails done properly in the mountains.

**Beat 2: tea.**
> **CRALE:** Tea, sir? We have a Ceylon. And a Darjeeling for, ah, *particular* customers.

```choice
id: ch4_double_entry.tea
prompt: "CRALE: A Ceylon. Or a Darjeeling, for particular customers."
witnesses: [chr_virgil]
timer_s: 6
default: b
options:
  - key: a
    label: "Darjeeling. First flush."
    tag: refined
    line: "CASH: Darjeeling. If it's the first flush. If it's the second, I'll take the Ceylon."
    reply:
      - "CRALE: (glowing) It is the first. Sir has a palate."
      - "VIRGIL: (writing, small, neat) 'Flush.'"
    effects: {flags_set: [virgil_line_tea]}
  - key: b
    label: "Whatever's hot."
    line: "CASH: Whatever's hot. Mountain's cold."
    reply:
      - "CRALE: (slightly disappointed) Ceylon, then."
    effects: {}
  - key: c
    label: "Coffee."
    tag: rough
    line: "CASH: Coffee. Black. In a tin cup if you've got one."
    reply:
      - "CRALE: (a long, unhappy pause) We are a bank, sir."
      - "VIRGIL: (quickly, in a reedy secretary's voice) My principal jests. Ceylon."
    effects: {cover: 1}
```
(Standing: a = big rise; b = small rise; c = drop. Virgil's Book: a = +1 line.)

**Beat 3: the clerk.** Crale peers at the whiskered secretary.
> **CRALE:** Forgive me. You remind me of a clerk we had. Stokes. Dreadful fellow. Four dollars short every quarter.
> **VIRGIL:** *(rigid)* How dreadful.
> **CRALE:** Never found where it went. *(sipping)* Probably drink.
> **VIRGIL:** *(through his teeth)* *Probably*.
- Prompt: Cash can **cover for Virgil** (`[INTERRUPT: "My secretary is teetotal."]`, Standing +1,
  Virgil's loyalty +1) or **let him squirm** (no change; ambient laugh from Miss Tapp in the cage).

**Beat 4: the bond.** Cash slides the certificate across. Crale examines it with a loupe.
> **CRALE:** Consolidated four-and-a-halfs. Splendid paper. Will sir take the coupon, or redeem in full? Redemption in full attracts a small fee for the bank's trouble.
> **CASH:** How small?
> **CRALE:** One percent.
- **Over** answer (Cash): "That's robbery. The prospectus says a quarter of a percent at par, waived for holders above five thousand." (Standing max; Virgil's Book +1; Crale, flustered, waives it.)
- **Right**: "Redeem it." (Standing +1.)
- **Under**: "What's a coupon?" (Standing drops sharply; Crale looks at the whiskers instead.)

### 3. The signature
**[CRALE turns the receipt toward Cash and offers a pen. The SPECIMEN SIGNATURES book lies open
beside it. On the open page, in faded brown ink, a signature with a great looping flourish, and
under it in a clerk's hand: C. P. HARROWGATE IV. SPECIMEN TAKEN AT MAJORITY, 1884.]**

> **CRALE:** If sir would sign for the funds.

`[HABIT CHECK: refined (sign: the pen makes the great looping flourish of the C before Cash can stop it) / rough (grip the pen in your fist like a hammer and make a block-capital CASH) | see below]`

> If **rough**: **[CASH signs CASH in childlike capitals.]** **CRALE:** *(after a pause)* ...Bold. Very bold. The western style. Standing -1. No other effect. Skip to Objective 4.
> If **refined**: **[The flourish is identical to the one in the book. CRALE looks at the receipt. At
> the book. At the receipt. He goes the colour of the marble floor. He begins, slowly, to stand. To
> bow.]**
> **CRALE:** *(a whisper)* Oh. Oh, sir. Oh, *sir*—
> **[VIRGIL, beside Cash, has stopped writing. He is looking at Crale's face.]**

```choice
id: ch4_double_entry.crale_bows
prompt: "(CRALE is rising to bow. VIRGIL is watching him do it.)"
condition: "habit_signature == refined"
witnesses: [chr_virgil]
timer_s: 4
default: a
options:
  - key: a
    label: "Sit down, Mr. Crale."
    tag: refined
    line: "CASH: (quietly, the voice of a man used to being obeyed) Sit down, Mr. Crale."
    reply:
      - "(CRALE sits. Instantly. Like a dropped coat.)"
      - "CRALE: (faint) Yes, sir. Of course, sir. The funds, sir."
      - "VIRGIL: (very slowly, opening his pocket book again) ..."
    effects: {cover: -10, money_usd: 1000, flags_set: [crale_obeyed]}
  - key: b
    label: "Knock over the inkwell."
    tag: blame
    line: "(CASH's elbow catches the inkwell. Black ink floods across the receipt and the open specimen book.)"
    reply:
      - "CRALE: (forgetting everything, diving for the book with his handkerchief) The SPECIMENS!"
      - "CASH: Clumsy of me. Mountain air."
      - "VIRGIL: (handing Crale a blotter, watching Cash, not the book) Yes. Clumsy."
    effects: {cover: -2, honor: -1, flags_set: [specimens_inked]}
  - key: c
    label: "My secretary signs."
    tag: half_truth
    line: "CASH: (sliding the pen to Virgil) My secretary signs for me. I'm told my hand is illegible."
    reply:
      - "(VIRGIL, startled into it, signs in his neat clerk's copperplate. CRALE looks at the signature. Then at the whiskers. Then he reaches up and pulls one of them off.)"
      - "CRALE: STOKES."
      - "VIRGIL: (with enormous dignity) Mr. Crale."
      - "CRALE: (backing toward the alarm bell) You were four dollars short EVERY QUARTER."
    effects: {cover: 5, loyalty: {chr_virgil: -2}, flags_set: [virgil_unmasked]}
```

---

## Part 3: Ironside

**[Whatever happened at the desk: MISS TAPP, in the cage, has been quietly checking the bond's
serial number against a telegraphed list pinned inside her counter: SECURITIES TAKEN FROM THE
GILDED COMET. She has already sent the office boy out of the back door. Through the front windows:
grey coats crossing the street. SERGEANT GAULT, still limping from the Benevolent Hall, at their
head.]**

> **TAPP:** *(cool, to Crale)* Serial forty-one-oh-six is on the Comet list, Mr. Crale. I took the liberty.
> **CRALE:** *(torn between horror and relief)* Miss Tapp, you are a treasure.
> **TAPP:** I'm a teller. *(to Cash, almost apologetic)* It's nothing personal. I just read lists.

### 4. Hold the bank
- Ironside storm the front. **Bank-interior gunfight:** marble pillars (good cover, ricochets),
  the teller's cage (brass bars stop pistol rounds, not rifle), the grand clock (shoot the weights and
  it chimes thirteen, distracting the room for 3 s), the counting tables (flip for cover; banknotes in
  the air hurt visibility for both sides).
- **Civilians:** Crale (under his desk, holding the specimen book like a baby), Tapp (cool,
  stays in the cage, will not be hurt; hits on her are blocked), two miners depositing wages. Honor
  penalty for civilian injuries.
- Virgil fights from behind the counter with a tiny pocket pistol, swearing in sums.
> **VIRGIL:** *(firing)* Three! *(firing)* That's four! *(firing)* That's— hold on— that's four again, I missed!
> **GAULT** *(from the door)*: Benches last time, Calloway! What is it this time? Furniture?
> **CASH** *(kicking a counting table over onto him)*: Yes.

- **The card (optional beat; the player may miss it).** During the fight, if the player looks at
  Virgil (camera hint: a lamp gleam on Crale's desk), they see Virgil, crouched behind the desk, pick
  up a small cream card from Crale's blotter, read it, and slip it into his waistcoat. If the player
  aims at the desk or interacts, they can read the card over his shoulder before it vanishes:
  *Any intelligence concerning the heir, to me directly, at any hour. Reward commensurate. T.H.,
  Acting Chairman. Harrowgate House, Grand Terminus.*
  Flag `virgil_has_card` is set either way. If the player saw it: flag `cash_saw_card`, and the camera
  holds on Cash's face for one second. There is no prompt to stop him. There is nothing to say.

### 5. The money (if not already paid)
- If Crale did not pay (options b or c, or the rough signature), the player can grab the redemption
  float from the cage drawer under fire (a timed `[LOOT]` while exposed). Tapp, from inside the
  cage, slides it to him herself.
> **TAPP:** Take it and *go*. I've got a ledger to balance and you're the imbalance.
  Money: $400 (the drawer), or $1,000 if `crale_obeyed`.

### 6. Rooftop escape
- Out the back, up the coal-shed ladder onto Pickaxe's terraced rooftops. Pickaxe is built up the
  mountain, so the roofs are a staircase. Run, slide and jump down six terraces in snow while Ironside
  fire from the street below and Gault clambers after them (he slips at every roof).
- Pratt waits at the bottom of the staircase street with three horses and a feather in his hat.
> **PRATT:** How did it go?
> **VIRGIL:** *(mounting, whiskers askew)* Interestingly.

---

## Part 4: The ride home

**[EXT. SWITCHBACK ROAD, dusk. Snow. Pratt rides ahead, singing. Cash and Virgil side by side. Virgil
has taken off the whiskers and is holding them in one hand like a small dead animal.]**

> **VIRGIL:** You signed very fast. *(beat)* Like a man who's signed a lot of things.
- If `crale_obeyed`: **VIRGIL:** And he sat. When you told him. Like a dog. I worked nine years at that desk and he never sat for me once.

```choice
id: ch4_double_entry.ride_home
prompt: "VIRGIL: You signed very fast. Like a man who's signed a lot of things."
witnesses: [chr_virgil, chr_pratt]
options:
  - key: a
    label: "Pratt made me practise."
    tag: blame
    line: "CASH: Pratt made me practise. For the forgeries."
    reply:
      - "PRATT: (from ahead, singing, not listening) —for I am a forger, a forger by trade—"
      - "VIRGIL: (dry) Pratt can't forge a straight line."
      - "CASH: That's why he needed me."
      - "VIRGIL: (writing something in the saddle, which should be impossible) Hm."
    effects: {cover: 2, loyalty: {chr_pratt: -1}}
  - key: b
    label: "I've signed things I regret."
    tag: half_truth
    line: "CASH: I've signed a lot of things I regret, Virgil. Most men have."
    reply:
      - "VIRGIL: (quietly) Not me. Nobody ever asked me to sign anything that mattered. (beat) They only ever asked me to count it."
    effects: {cover: -2, honor: 1, loyalty: {chr_virgil: 1}}
  - key: c
    label: "Ask about Crale."
    tag: deflect
    line: "CASH: Nine years and he never looked at you?"
    reply:
      - "VIRGIL: (a long silence) Nobody looks at the man who keeps the book. Everyone looks at what's in it."
      - "VIRGIL: (turning to him, almost kindly) You look, though. You always look, Cash. That's the strange thing about you. You look at people like they were put there for you to look after."
    effects: {}
```

> **VIRGIL:** *(putting the pocket book away)* We're a thousand dollars and four dollars short.
> **CASH:** Of what?
> **VIRGIL:** I'll tell you when I've done the sum.

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Standing falls to zero before the bond is presented | Crale calls the boy for "an associate". Tapp recognises the bond anyway: skip to Part 3 with no money from the desk. Not a fail. |
| Virgil is downed in the bank | Revive within 30 s (standard ally revive) or fail. |
| Cash kills Miss Tapp or Mr. Crale | Blocked (shots go wide; Virgil: "Not the BANK STAFF, they're the only honest thing in here"). |
| Two civilian miners injured | Honor -5 each; not a fail. |

## Optional and ambient lines
- **TAPP** (if the player passes the cage before the fight): "Deposit or withdrawal? (beat) Or the third thing. I've got a list for the third thing too."
- **CRALE** (under the desk): "Not the specimens. Shoot the clock. The clock is insured."
- **MINER** (depositing wages, during the fight): "I'll come back Tuesday."
- **PRATT** (at camp, if told about the bank): "A grand clock that chimes thirteen! As the Romans said, *tempus fudgit*."
- **VIRGIL** (at camp, systemic, rest of chapter, if `virgil_suspects` was raised): "Some men can't count change. Some men can't count *past* change. You can't count *up to* it, Cash. It's a very specific gap." (Never more than once per day.)

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Agree: lousy / why me / bigger cut | +1 / -2 / +2 | |
| Habit Check: four-in-hand (refined) | -2 | |
| Tea: first flush / hot / coffee | 0 (+1 Virgil line) / 0 / +1 | |
| Signature (refined) then: sit / ink / secretary signs | -10 / -2 / +5 | 0 / -1 / 0 |
| Civilian injured | | -5 each |
| Ride home: Pratt / regret / Crale | +2 / -2 / 0 | 0 / +1 / 0 |

Virgil's Book (separate from Cover): three or more lines this mission sets `virgil_suspects` +1. This
does not change his Chapter 5 actions (bible: he learns by deduction in Chapter 5); it changes how
early his barks sharpen.

## Rewards
- $400 to $1,000 (camp share by Virgil, who takes "a handling fee", which is 4%).
- **Plain dark coat, white collar, black tie** outfit (counts as "respectable", not evening dress: no
  Cover penalty at camp, but Sheriff Fitch types in Chapter 7 treat Cash as a gentleman).
- Flags: `virgil_has_card` (always), `cash_saw_card`, `crale_obeyed`, `specimens_inked`,
  `virgil_unmasked`.

## Notes for builders
- `virgil_has_card` is a planted cause for `ch5_dynamite_run` (Virgil "telegraphs his sister") and
  his Chapter 5 sale of the bank plan. No outlined mission needs editing: the card simply explains
  how he knew where to write. If a Chapter 5 writer wants a callback, Virgil can be seen using the
  card as a bookmark.
- If `cash_saw_card`, unlock one optional camp interaction with Virgil in `ch4_mabels_wedding`'s
  evening (or any Chapter 4 evening): `[ASK ABOUT THE CARD]`. Virgil says: "What card?" and turns the
  page. That's all. It is meant to hurt a little.
- Tapp and Crale are both reusable town NPCs in the Pickaxe bank for systemic robberies.

## New named characters
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_fortescue` | Mr. Fortescue Crale | manager, Harrowgate Savings & Trust, Pickaxe branch; Virgil's former desk-mate | Pickaxe, the bank | A polite comma; reveres specimen signatures and first-flush Darjeeling; never once looked at Virgil | `ch4_double_entry` |
| `chr_philippa` | Miss Philippa Tapp | teller, Pickaxe branch; reads every list | Pickaxe, the bank | Cool, exact, faintly apologetic: "It's nothing personal. I just read lists." | `ch4_double_entry` |
