# ch3_company_town: Company Scrip

| Field | Value |
|---|---|
| Chapter | 3, mission 2 (of the 10 outlined in `plot.md`) |
| Giver | Deacon (from his sickbed) |
| Start | Sawdust Hollow bunkhouse, morning; the job is at the H.T. Company Store, Splinter, at closing time |
| Prerequisites | `ch3_splinter` |
| Unlocks | `ch3_flume_ride` (ambush trigger armed) and `ch3_the_timetable` (Captain, after the flume) |
| Gang on the job | Cash, Lettie, Hob, Pratt (signage), Pip (horses, really this time), Corny (lookout at the store door) |
| Teaches / showcases | gunfight in a cramped store, then an open lumberyard (stacked timber as destructible shelter, a steam donkey engine, a log deck you can drop); honor choice; handing out loot (crowd distribution) |
| Length | 20 to 26 minutes |
| Reason to exist | The first time Cash's privilege and the gang's grievance meet in his own face. He learns what scrip is, and for once he wants to rob his family. |
| Best laugh | Cash, reading the scrip: "This is... a promise to pay you in more of this?" Deacon: "Now you're learning economics." |

## Locations
- **The H.T. Company Store, Splinter:** the biggest building on main street after the mill. Maroon and
  gilt trim, the winged-locomotive crest over the door. Sign: *Splinter Company Store. All Prices in
  Scrip. All Scrip in Debt.* Inside: long counters, shelves to the ceiling, a rolling ladder, a cage
  for the clerk, a back office with the **Debt Book** (a ledger the size of a gravestone) and a safe.
- **The lumberyard behind it:** stacked boards in 4 m cubes, a log deck on a slope held by two chocks,
  a steam donkey engine with a winch cable, a loading dock onto the logging spur.

---

## Objectives

### 1. Deacon's sickbed
**[Morning. The bunkhouse. DEACON is propped up, grey but bright-eyed. Beside his cot, on an upturned
bucket, sits JORY CALDER, a logger built like a woodshed, turning his hat in his hands. He has brought
eggs. They are in his hat.]**

> **DEACON:** Cash. Sit. This is Jory. Jory's a faller for the Lumber Division. Jory came to say thank you for the doctor.
> **JORY:** Sorrel told us you paid her in money. Real money. Folks are talking.
> **CASH:** It was only forty dollars.
> **JORY:** *(quietly)* Mister, I haven't seen forty dollars since the spring of '89.
> **DEACON:** Show him.

**[JORY takes out a fold of stiff paper notes, maroon and gilt, and hands one to Cash. INSERT: the scrip.
H.T. SPLINTER LUMBER DIVISION. GOOD FOR ONE DOLLAR IN MERCHANDISE AT THE COMPANY STORE. Under it, in
small print: "Redeemable for Company Scrip of equal value on demand."]**

> **CASH:** *(reading, slowly)* This is... a promise to pay you in more of this?
> **DEACON:** Now you're learning economics.
> **CASH:** Where do you spend it?
> **JORY:** Company store. Only place that takes it.
> **CASH:** And the store charges...
> **JORY:** About three times what a can of peaches costs in Adequate.
> **CASH:** And if you don't have enough scrip?
> **JORY:** They give you credit. In scrip. Against your wages. Which are in scrip.

**[CASH looks at the note for a long moment. His jaw moves. Something has arrived in his face.]**

```choice
id: ch3_company_town.scrip
prompt: "(Cash holds the scrip. He knows exactly what it is.)"
witnesses: [chr_deacon]
options:
  - key: a
    label: "Do the arithmetic."
    tag: refined
    line: "CASH: (quietly, fast, before he can stop himself) Triple prices against wages paid in kind is a two hundred percent margin before you count the interest on the credit, and the credit compounds, so a man who starts a month a dollar short is—"
    reply:
      - "JORY: (staring) Is what?"
      - "CASH: (beat) ...Owned."
      - "DEACON: (eyes on Cash, very steady) That's right, son. That's the word."
      - "DEACON: (after a moment) Where'd you learn sums like that?"
      - "CASH: Robbing banks. You pick things up."
      - "DEACON: (smiling, tired) Hm. Banks."
    effects: {cover: -5, flags_set: [cash_did_scrip_sums]}
  - key: b
    label: "Tear it in half."
    tag: rough
    line: "(CASH tears the scrip in half. Then in half again.)"
    reply:
      - "JORY: (alarmed) Mister, that was a dollar."
      - "CASH: It was a dollar's worth of lie."
      - "DEACON: (softly) Jory. Give the man another one. He wants to do it again."
      - "(JORY, slowly, gives him another one. CASH tears it in half.)"
      - "JORY: (watching) ...That's satisfying. Can I?"
    effects: {cover: 1}
  - key: c
    label: "Who signs these?"
    line: "CASH: (turning it over, looking for a signature) Who signs these?"
    reply:
      - "JORY: Nobody. Comes printed. Says 'By Order of the Board.'"
      - "CASH: (very quietly) Of course it does."
      - "DEACON: (watching him) You sound like a man who knows the Board."
      - "CASH: I know boards. I've been hit with a few."
    effects: {cover: -2}
```

> **DEACON:** When I laid track for the H.T., they paid us in scrip too. Twenty years. *(beat)* That reminds me of a man I knew. Bought a pair of boots at a company store. Took him three years to pay for 'em. By then they'd worn through. *(he looks at his own boots, at the foot of the cot)* He's still got 'em. Can't throw 'em out. Paid too much.
> **DEACON:** I can't ride, Cash. Help these folks for me.
> **CASH:** How?
> **DEACON:** You're the enforcer. *(closing his eyes)* Enforce something.

### 2. The Captain signs off
**[The map table, outside. The CAPTAIN listens to Cash with her arms folded. LETTIE sits on the table.]**

> **CAPTAIN:** Rob a company store and give it all away.
> **CASH:** Yes.
> **CAPTAIN:** That's not a Step, Cash. That's a detour.
> **LETTIE:** It's a nice detour.
> **CAPTAIN:** *(a long look at Cash)* You've never asked me for a job before. Five years. You go where I point. *(beat)* What happened to you in that bunkhouse?
> **CASH:** Learned economics.
> **CAPTAIN:** *(and something like a smile)* Took you long enough. *(louder)* Step Six and a Half, children.
> **GANG** *(raggedly, slightly confused)*: Step Six and a Half.
- **PRATT** volunteers a contribution: a forged notice in a beautiful copperplate hand. *CLEARANCE.
  ALL STOCK FREE TO EMPLOYEES. BY ORDER OF THE BOARD.*
> **PRATT:** Signed by the Board. Nobody's ever seen the Board. Nobody's going to argue with the Board.
> **CASH:** *(reading it)* "Employes."
> **PRATT:** That's how it's spelt.
- `[HABIT CHECK: refined (correct the spelling: "Employees. Two e's.") / rough (let it go) | -5, witness: chr_pratt]`
> If refined: **PRATT:** *(slowly)* The Board has three e's in it, Cash, and nobody counts those. *(He corrects it anyway, sulking. The notice now looks perfect.)* **PRATT:** *(to himself, chalking a mark on his cuff)* Spelling. Hm.
> If rough: the notice stays misspelt. *(Ambient, later: a logger reads it aloud correctly anyway. Nobody cares. Builders: no effect.)*

### 3. Case the store (social, optional stealth)
- Cash can walk in before closing. **PROSPER VAIL**, store manager, appears from nowhere behind the
  counter, in sleeve garters and a smile.
> **VAIL:** Welcome, welcome, welcome to the Company Store, where convenience is our whole philosophy! Anything a Splinter man could want, under one roof, at one price!
> **CASH:** One price?
> **VAIL:** Ours.
- Cash can try to buy a tin of peaches with a real dollar coin.
> **VAIL:** *(recoiling slightly, as if from a snake)* Oh, we don't take *that* here, sir. That's *money*. Have you got anything *convenient*?
- A logger's wife comes in behind him. `[HABIT CHECK: refined (hold the door and bow her through) / rough (let it swing) | -2, no gang witness: 0 unless Lettie is inside]`
> If refined, **VAIL:** *(to the woman, warmly)* Isn't he *lovely*. *(to Cash)* You'd make a wonderful floorwalker, sir. We pay in scrip.
- Points of interest the player can inspect (they feed objective 5): the Debt Book behind the cage
  ("ALL ACCOUNTS. DO NOT TOUCH. THIS MEANS YOU, VAIL."), the safe, two company bulls playing
  checkers by the back door, the log deck chocks in the yard.

### 4. Closing time: the hold-up
**[Dusk. Lamps lit along main street. CORNY takes the door with his rifle and his hat over his eyes.
PIP holds the horses in the alley. LETTIE, HOB and CASH go in, bandanas up. PRATT nails his notice
to the front door.]**

> **LETTIE:** *(rifle up)* Evening. Nobody move, nobody get hurt, everybody get a present.
> **VAIL:** *(hands up, still smiling, reflexively)* Welcome to the Company Store!
> **CASH:** Keys.
> **VAIL:** Sir, I must warn you, every item in this store is *Harrowgate property*.
> **CASH:** *(a beat; he looks around at the shelves, the crest, the prices)* I know.

- Objectives: open the Debt Book cage, bag the scrip float from the till, empty the shelves into the
  wagons (Hob backs the chuck wagon up to the loading dock; Mrs. Doyle Catherine is unhurried).
- **The Debt Book.** Behind the cage. Two hundred and eleven names. Jory Calder's line: $412.60 owed.
  (*Builders: this number is deliberate; it matches the Captain's coffee can. Nobody remarks on it.*)

```choice
id: ch3_company_town.debt_book
prompt: "(The Debt Book. Two hundred and eleven names. Every one of them owned.)"
witnesses: [chr_lettie, chr_hob]
options:
  - key: a
    label: "Burn it."
    tag: kind
    line: "(CASH carries the Debt Book to the potbellied stove, opens the door, and feeds it in, one fat signature at a time.)"
    reply:
      - "VAIL: (aghast) Those are ACCOUNTS!"
      - "CASH: Were."
      - "LETTIE: (watching the pages curl) Huh. (beat) Didn't know you could rob a man of what he owes."
      - "HOB: Smells nice. Like a fire in winter."
    effects: {honor: 5, flags_set: [debt_book_burned]}
  - key: b
    label: "Take it to Virgil."
    line: "CASH: (tucking it under his arm) Virgil'll want to see this."
    reply:
      - "LETTIE: What's Virgil going to do with two hundred loggers' debts?"
      - "CASH: Count 'em. It's what he's for."
      - "(Back at camp, VIRGIL reads it all night by lantern and says, at dawn, to nobody: 'They do it so neatly.')"
    effects: {flags_set: [debt_book_to_virgil], loyalty: {chr_virgil: 1}}
  - key: c
    label: "Leave it."
    line: "CASH: Leave it. It's not ours to burn."
    reply:
      - "HOB: (gently) Whose is it, friend?"
      - "CASH: (no answer; he closes the cage)"
    effects: {}
```

### 5. The company bulls (gunfight)
**[A whistle outside. CORNY, at the door, raises his voice exactly one notch.]**

> **CORNY:** Company bulls. Eight. Certainly armed. Some birds.

- Wave 1 (store interior, 4 bulls): through the back door and the front. Shelving can be shot to spill
  goods (flour sacks burst into white clouds that block sight lines; systems: a smoke-like volume).
  Lettie covers the front from behind the counter. The rolling ladder can be kicked along its rail
  into a bull.
- Wave 2 (the lumberyard, 6 bulls plus **RAFE KREEL**, bull foreman, with a shotgun): stacked boards as
  shelter (each stack takes damage and splinters away in boards; it's a timer), the steam donkey's
  winch cable can be shot to whip loose, and the **log deck**: shoot both chocks and twenty logs roll
  down the slope through the bulls' line. Kreel survives anything and keeps shouting.
- **KREEL barks:**
  - "That's company stock you're shooting through!"
  - "Every board you split comes out of my wages! In scrip!"
  - "Hold the line, boys! There's a bonus! It's a voucher!"
  - (if the log deck goes) "Who pulled the— *(rumble)* —WHO PULLED THE CHOCKS—"
- **Company bull barks** (generic): "I don't even like this store!" / "Get the one in the bandana! They're ALL in bandanas!" / "My wife owes eleven dollars in here!"
- **Gang barks:** **LETTIE:** "Forty-three. Don't argue." **HOB:** "Easy, friend. Sorry, friend." (to each bull he knocks flat with a sack of flour) **PIP** (from the alley): "Horses are fine! Mrs. Doyle's eating a hat again!"
- Non-lethal option: bulls can be knocked flat with melee or with the log deck; honor tracks lethal vs
  non-lethal as usual (systems). The gang never kills Kreel; when his health hits zero he sits down in
  the sawdust and says "I'm taking my lunch."

### 6. Hand out the goods
**[Main street. Night. The wagon in the square, tailgate down. Word went round faster than the bullets.
Loggers and their families come out of every door in their nightclothes. PRATT, on the tailgate, reads
his notice aloud like scripture.]**

- **Distribution minigame (crowd):** hand items (flour, boots, peaches, lamp oil, a single enormous
  wheel of cheese) to the people who approach; each NPC wants something specific (a bubble shows it).
  Correct matches raise a small honor counter (cap +5); wrong matches are funny, not punished.
  - A logger's child who wants boots and gets peaches: "...Can I have both?"
  - An old man who wants lamp oil and gets the cheese: "I'll burn it."
- **JORY** brings his whole family. His youngest, **BEA CALDER** (8), takes a tin of peaches, looks at it,
  and holds it up to Cash.
> **BEA:** Is it really free?
> **CASH:** It's really free.
> **BEA:** *(suspicious)* What's the catch?
> **CASH:** *(after a moment, honestly)* There isn't one. That's how you tell.

**[HESTER QUAYLE, a choker setter with a bandaged hand and three children behind her, takes a sack of
flour from him and holds his wrist a moment.]**

> **HESTER:** God bless you, sir.

```choice
id: ch3_company_town.god_bless
prompt: "HESTER: God bless you, sir."
witnesses: [chr_lettie, chr_hob, chr_pratt, chr_corny]
timer_s: 5
default: a
options:
  - key: a
    label: "You're welcome, my good man."
    tag: refined
    line: "CASH: (warmly, automatically) You're quite welcome, my good man."
    reply:
      - "HESTER: (looking down at herself) ...I'm a woman, sir."
      - "CASH: You're quite welcome, my good woman."
      - "PRATT: (from the tailgate, very interested) 'My good woman.'"
      - "CORNY: (from the door, mild, flat) He's been practising that one. For the robbery. It's a robbery voice. Certainly."
      - "LETTIE: (looking from Corny to Cash) ...A robbery voice."
    effects: {cover: -2, flags_set: [my_good_man]}
  - key: b
    label: "Thank the Captain."
    tag: kind
    line: "CASH: Don't thank me, ma'am. Thank the Captain. It was her idea."
    reply:
      - "HESTER: Which one's the Captain?"
      - "(Across the square, the CAPTAIN, on her horse at the edge of the lamplight, touches her hat.)"
      - "CAPTAIN: (later, at camp, to Cash alone) It wasn't my idea."
      - "CASH: It's your railroad. It was always going to be your idea."
    effects: {loyalty: {chr_captain: 2}}
  - key: c
    label: "[Tip your hat.]"
    tag: deflect
    line: "(CASH says nothing. He touches the brim of his hat.)"
    reply:
      - "HESTER: (nodding, satisfied) That's enough."
      - "HOB: (softly) That's enough, friend."
    effects: {cover: 1}
```

### 7. Back to Deacon (straight beat)
**[Late. The bunkhouse. Lantern low. CASH sits by Deacon's cot with a tin of peaches and a spoon from
the store.]**

> **DEACON:** Heard there was cheese.
> **CASH:** Big cheese.
> **DEACON:** *(eyes closed)* That reminds me of a man I knew. Laid track. Thought the railroad was a king, back then. Thought if you worked hard enough for a king, it'd know your name. *(beat)* Once, it did. One time. A man in a good coat shook my hand at a line-opening and said "Thank you, Mr. Moss." *(beat)* I hated him for it for twenty years. Because it was the only time.
> **CASH:** *(very still)* Who was he?
> **DEACON:** *(after a long time)* Somebody's father.

**[CASH opens the peaches. He feeds Deacon a slice off the spoon. Neither says anything else. Hold on
the lantern. No music. No joke.]**

**Mission complete.**

---

## Fail conditions
- Cash dies (Ironside are not here; bulls do shoot to kill, this is the H.T.'s own police).
- Hob, Lettie, Pip or Corny is downed and not revived in 30 s.
- A civilian is killed during the hold-up (Lettie: "We don't do that. Not here. Not ever."). Mission fails.
- The wagon is destroyed before the distribution (the wagon has a lot of health; Mrs. Doyle does not
  run, she simply does not take part).

## Optional and ambient lines
- **VAIL** (tied up, during the distribution, to everyone): "This is a very *inconvenient* evening!"
- **VAIL** (if Cash walks past): "You've got lovely manners for a thief, sir. You'd go far in retail."
- **JORY** (later, in Splinter, any day): "Wife's made a hat out of the scrip you didn't burn. It's the most it's ever been worth."
- **PIP** (camp, holding a pair of boots too big for him): "They were free. I'll grow."
- **VIRGIL** (camp, if the goods went out and no money came in): "We robbed a store and we made nothing. Less than nothing. We're four dollars short. On a robbery. I've never been short on a robbery before." **DEE:** "We got a cheese." **VIRGIL:** "A cheese is not a column."
- **Newspaper** (`ch3` *Terminus Clarion*, any later day): COMPANY STORE "CLEARANCE SALE" IN SPLINTER; H.T. CALLS IT "AN UNAUTHORISED PROMOTION"
- **Splinter after this mission:** loggers nod to Cash on the street; prices at the reopened store drop
  to "only double". Scrip begins to appear in Splinter's other shops with a pencil note: "WE TAKE IT NOW. — the barber."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Scrip: sums / tear / who signs | -5 / +1 / -2 | |
| Habit Check: spelling (refined) | -5 | |
| Habit Check: hold the door (refined, Lettie inside) | -2 | |
| Debt Book: burn / Virgil / leave | | +5 / 0 / 0 |
| Distribution (correct matches) | | up to +5 |
| Giving out the goods (mission complete) | | +10 |
| God bless: "my good man" (Corny's save included) / Captain / tip hat | -2 / 0 / +1 | |

Note: "my good man" is a -5 slip, halved to -2 by Corny's decoy line. Keep the decoy; `ch3_corny_on_watch`
refers back to it ("The robbery voice, sir. I'm sorry. It was the best I had.").

## Rewards
- Honor +10 (outline) plus up to +10 from the Debt Book and distribution.
- The scrip float ($180 in scrip, worthless outside Splinter; trade item; the barber takes it after this mission).
- Flags: `debt_book_burned` / `debt_book_to_virgil`, `my_good_man`, `splinter_store_robbed` (used by
  `ch3_footplate`: the engine hostler knows who you are and why).
- Bligh's charge sheet gains "Count nine: robbery of a scrip store" (paid off in `ch3_sawmill`).

## Notes for builders
- The flour-sack cloud and the log deck are the two showcase physics toys. The log deck should be
  readable from the yard entrance (Hob points at it: "Friend. Them chocks.").
- Company bulls are H.T. railroad police, not Ironside: brown coats, tin badges, they shoot to kill but
  they surrender easily. Ironside (grey, iron) do not appear until `ch3_gilded_comet`.
- Deacon's handshake story in objective 7 is as close as he comes to his secret (`characters.md`: he
  met Cornelius III once) before the reveal. He never names the man. Later writers: he does not tell
  it again; at the reveal he can say "I told you about the man in the good coat."
- The crowd distribution should feel like a party: lamps, children, a fiddle from somewhere (it is
  Amos, who rode in late and is playing on the boardwalk; Absalom is pretending not to be impressed).
