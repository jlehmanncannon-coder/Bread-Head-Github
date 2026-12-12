# ch2_the_stud_book: The Stud Book

| Field | Value |
|---|---|
| Chapter | 2, mission 3 of 9 (plot.md order) |
| Giver | Hob Gallagher |
| Start | Sweetbriar Stud, south of Humble Pie, afternoon |
| Prerequisites | `ch2_greener_pastures`; flag `hob_breeding_dream` (always set by `ch1_horse_sense`) |
| Unlocks | horse breeding system; stables at camp; required (with `ch2_below_stairs`) for `ch2_harvest_ball` |
| Gang present | Hob. Pip tags along and is sent to "help" in the yard. |
| Teaches / showcases | **horse breeding** (lineage, heritable traits, the **Foal Forecast**, stud fees, stabling), stable management, stealth (indoor, night), social |
| Length | 20 to 28 minutes |
| Reason to exist | Introduces breeding, gives Hob his dream, and puts Biscuit's papers (the most dangerous thing Cash owns) one page away from the gentlest man in the gang. |
| Best laugh | Widow Fairweather: "Imperial Consequence. What a name. What on earth was the consequence?" Cash: "Me." |

## Location: Sweetbriar Stud
White-railed paddocks on a gentle slope, a long brick stable block with a clock tower (the clock is
right; it is the only clock in the valley that is), a covering yard with a tall fence and a curtain,
the Widow's house, and the **Stud Office**: a panelled room with a lectern, on which, chained like a
cathedral Bible, lies the **Territory Stud Book**, Volume IX. Sign at the gate: *"Bloodlines Since 1849.
Not Accepting Mustangs. Not Accepting Gold Mustangs, Either. We Know What You're Doing."*

---

## Part 1: The dream

**[Applejack Orchard. HOB sits on the horse-line rail with a small, battered notebook open on his knee.
He has been sitting there for an hour. He has been working up to it.]**

> **HOB:** Cash. Friend. *(he holds up the notebook)* Page one. I wrote it the winter I was fifteen.

**[INSERT: the notebook page, in a boy's careful pencil. "A GOLDEN MARE, IF GOD IS KIND. × THE BEST STALLION
IN WHATEVER VALLEY I GET TO. FOAL: TALL, KIND, FAST, NOT A BITER." Underneath, in a grown man's hand,
much later: "Sweetbriar. Sir Reginald. He's real. I checked."]**

> **HOB:** There's a stud down the valley. Sweetbriar. They've got a stallion, Sir Reginald, won every cup in the Territory. A foal by him out of Biscuit... *(he can't finish)* Folks'd pay three hundred for that foal. Captain needs money. *(beat)* And I'd like to see it. Just once. A pair off page one.
> **CASH:** *(looking at Biscuit, who is eating his hat)* She'd have to agree.
> **HOB:** Oh, she'll agree. Look at her. She's been waiting for somebody worth her time since the day you got her. *(beat)* No offence.
> **CASH:** Some taken.

### 1. Ride to Sweetbriar
- Ride with Hob (on Turnip Augustine) and Pip (on his pony). 3 km south. Hob practises, under his
  breath, what he will say to the owner. "Ma'am. Ma'am, I represent a mare. No. Ma'am, a mare
  represents me."

---

## Part 2: The Widow

**[Sweetbriar's yard. A tall, wiry woman in a riding habit, half-moon spectacles and a man's hat, is
watching a groom trot a colt in hand. She does not turn round. THE WIDOW LAVINIA FAIRWEATHER.]**

> **WIDOW FAIRWEATHER:** If you're from the bank, the dogs are loose. If you're from Thaddeus Harrowgate about my bottom paddock, the dogs are loose and hungry.
> **HOB:** *(hat off, wringing it)* Ma'am. We're— I'm— there's a mare.
> **WIDOW FAIRWEATHER:** *(turning; looking at Hob; then past him, at Biscuit)* ...Oh.

**[She walks straight past both men to Biscuit. She lifts a hoof, runs a hand down a cannon bone, opens
the mare's mouth, looks at the teeth for a long, long time.]**

> **WIDOW FAIRWEATHER:** This mare has been to a dentist.
> **HOB:** *(vindicated, whispering)* *Thank* you.

### 2. Meet Sir Reginald
- Walk with the Widow to the stallion barn (tutorial: stable UI, the horse card).
**[SIR REGINALD OF SWEETBRIAR: a tall bay Thoroughbred with a white blaze and the air of a man who has
been told he is handsome every day of his life and has never once doubted it. He looks at Biscuit. Biscuit
looks at a fence post.]**
> **WIDOW FAIRWEATHER:** Seventeen hands. Won the Valley Cup four years running, the Terminus Stakes twice. Bites. Not hard. Socially.
> **HOB:** *(to Sir Reginald, reverently)* Hello, friend. Sir Reginald... *(he hesitates)* ...what's his middle name, ma'am?
> **WIDOW FAIRWEATHER:** He doesn't have a middle name.
> **HOB:** *(gently, to the stallion)* Sir Reginald Bartleby. You look like a Bartleby.
> **WIDOW FAIRWEATHER:** *(staring at Hob)* ...He does, rather.

### 3. The Foal Forecast (breeding tutorial)
**[The Stud Office. Hob spreads his notebook on the table. The Widow sits at a desk and takes up a pen.
The Stud Book sits on its lectern behind her, chained.]**

Hob walks the player through the breeding UI. Builder: this is the first appearance of the **Foal
Forecast** panel (horse agent owns genetics; the writing assumes heritable traits with dominant and
recessive expression, coat genes, and a stat range per trait).

- **Lineage tab.** Sire and dam cards. Sir Reginald's lineage is filled in five generations deep. Biscuit's
  shows "UNKNOWN" until the Stud Book is consulted. **HOB:** "Sire's side is all there. Five
  generations. His great-great-granddam ran in a snowstorm and won. Look at that."
- **Traits tab.** Speed, Stamina, Courage, Temper, Coat. **HOB:** "Temper's the one folk forget. You can
  breed a fast horse that hates you. Fast horse that hates you is just a long walk home."
- **Coat tab.** Biscuit's golden metallic coat. **WIDOW FAIRWEATHER:** "That's the cream gene, and
  something else. That shine doesn't come from cream. That comes from a breed I've only read about."
  **CASH:** *(too quickly)* "Mud." **WIDOW FAIRWEATHER:** "I beg your pardon?" **CASH:** "She's usually
  muddier."
- **Forecast.** A range of likely foals, shown as silhouettes with probabilities. **HOB:** *(very
  quietly, looking at a silhouette with a golden coat and Sir Reginald's height)* "That one. That's
  page one."

### 4. The stud fee

> **WIDOW FAIRWEATHER:** Sir Reginald's fee is one hundred and fifty dollars, live foal guaranteed. *(Hob's face falls. Virgil gave them sixty.)*

```choice
id: ch2_the_stud_book.fee
prompt: "WIDOW FAIRWEATHER: One hundred and fifty dollars, live foal guaranteed."
witnesses: [chr_hob]
options:
  - key: a
    label: "Haggle."
    tag: refined
    line: "CASH: (leaning on the desk, narrowing his eyes like a horse trader) Two hundred."
    reply:
      - "WIDOW FAIRWEATHER: (pen stopped) I said one-fifty."
      - "CASH: (realising, too late, which direction haggling goes; doubling down with dignity) Two-fifty. And not a penny less."
      - "WIDOW FAIRWEATHER: (slowly writing it down, delighted) Two hundred and fifty dollars."
      - "HOB: (staring at Cash) That's not how haggling goes, friend."
      - "CASH: It's how it goes in the east."
    effects: {cover: -5, money_usd: -250, flags_set: [stud_fee_paid, widow_delighted]}
  - key: b
    label: "Offer Hob's labour."
    tag: kind
    line: "CASH: Sixty in hand. And Hob. Two weeks. Best horseman in the Territory. Your colts'll lead like lambs."
    reply:
      - "HOB: (startled, then standing very straight) I'd— yes, ma'am. I'd be honoured."
      - "WIDOW FAIRWEATHER: (watching Hob scratch Sir Reginald's ear; Sir Reginald, who bites socially, leans into it) ...Done. Mornings only. He'll want his afternoons for your gang, I suppose."
      - "HOB: (to Cash, low, overwhelmed) You traded me to a stud farm."
      - "CASH: For two weeks."
      - "HOB: Best two weeks of my life, friend."
    effects: {money_usd: -60, loyalty: {chr_hob: 2}, flags_set: [stud_fee_paid, hob_works_sweetbriar]}
  - key: c
    label: "Let the Widow name the foal."
    line: "CASH: Sixty dollars. And you name the foal."
    reply:
      - "WIDOW FAIRWEATHER: (eyes lighting up behind the spectacles) Registered name?"
      - "CASH: Anything you like."
      - "WIDOW FAIRWEATHER: (instantly) Sweetbriar's Unforeseen Circumstance."
      - "HOB: (horrified, whispering) We'll call it Pudding at home."
      - "WIDOW FAIRWEATHER: You'll call it Sweetbriar's Unforeseen Circumstance or you'll call it a mustang."
    effects: {money_usd: -60, flags_set: [stud_fee_paid, foal_named_unforeseen]}
```

---

## Part 3: The page

### 5. Consulting the Book
**[The Widow rises, takes a key from her watch chain, and unlocks the padlock on the Stud Book's chain.
She opens Volume IX on the lectern with both hands. Hob has stepped out to the yard to see Biscuit into
the covering barn with OSRIC PENN, a grave thirteen-year-old stable lad. Pip has followed, asking if
he can help, being told no.]**

> **WIDOW FAIRWEATHER:** Every registered horse in the Territory since 'forty-nine. Every one. If she's a golden mare of that breeding, she's in here. *(running a finger down a column, turning pages)* Golden... golden metallic... foaled 'eighty-five... *(stops)* Here.

**[She reads. Her eyebrows go up over the spectacles, slowly, like a curtain at the opera.]**

> **WIDOW FAIRWEATHER:** "Harrowgate's Imperial Consequence." *(She looks up at Cash. Then back at the book.)* Imperial Consequence. What a name. What on earth was the consequence?
> **CASH:** *(before he can stop it; quietly; to the window)* Me.
> **WIDOW FAIRWEATHER:** What?
> **CASH:** *(turning back)* Me. *(beat)* I mean. Me neither. No idea.

**[Through the window, Hob is walking back across the yard, wiping his hands, smiling the widest smile
anyone has ever seen on him.]**

> **HOB:** *(coming in)* She's settled. She bit Osric. Socially. *(seeing the open book)* You found her? What's she listed as?
> **WIDOW FAIRWEATHER:** *(not looking at Cash)* As something very grand.

**Main choice.**

```choice
id: ch2_the_stud_book.consequence
prompt: "WIDOW FAIRWEATHER: Harrowgate's Imperial Consequence. Foaled at Harrowgate Hall."
witnesses: [chr_hob]
timer_s: 8
default: b
options:
  - key: a
    label: "She's stolen. From the Harrowgates."
    tag: half_truth
    line: "CASH: She's a Harrowgate horse. I took her off the Harrowgates. Off their own front lawn."
    reply:
      - "HOB: (staring) You stole a horse off the HARROWGATES?"
      - "CASH: She wanted to leave."
      - "WIDOW FAIRWEATHER: (taking off her spectacles; with real, rising pleasure) Thaddeus Harrowgate sent a man with a cheque to buy my bottom paddock for a railway siding. Twice. (She closes the book with a bang.) Young man, I'll waive the registration fee."
      - "HOB: (to Biscuit through the window, glowing) A HARROWGATE horse. You're a HARROWGATE horse, ma'am, and you're ours."
    effects: {cover: 5, flags_set: [biscuit_stolen_story]}
  - key: b
    label: "Common name for a horse."
    tag: blame
    line: "CASH: Common name. Every third mare back east is an Imperial something."
    reply:
      - "WIDOW FAIRWEATHER: (very drily) Is she."
      - "HOB: (frowning, reaching for the book) Let me see. I want to see her family."
      - "CASH: (stepping casually between Hob and the lectern) You'll see it on the forecast."
    effects: {cover: -2, flags_set: [hob_wants_page]}
  - key: c
    label: "Ask Hob about his notebook."
    tag: deflect
    line: "CASH: Hob. Show the lady page one."
    reply:
      - "HOB: (instantly blushing, delighted, producing the notebook) Ma'am, it's nothing. I was fifteen—"
      - "WIDOW FAIRWEATHER: (reading the boy's pencil; her face softening for the first time) 'If God is kind.'"
      - "HOB: He was, ma'am. Took Him twenty years. But He was."
      - "(The Widow looks at Hob for a long moment. Then at the Book. Then at Cash. She leaves the Book open.)"
    effects: {loyalty: {chr_hob: 1}, flags_set: [hob_wants_page]}
```

**[Whatever the answer, the page is still there, open, chained. The Widow, practical, says:]**

> **WIDOW FAIRWEATHER:** I'll copy out her dam line for your forecast tonight, Mr. Gallagher. Her *full* entry. Owner, breeder, all of it. You can read it over breakfast.
> **HOB:** *(overjoyed)* Her whole family. On paper.

**[Cash looks at the Book. Under the horse's name, in clerk's copperplate: *Bred by C. P. Harrowgate III.
Property of C. P. Harrowgate IV. Foaled in the presence of the young master, who named her.*]**

### 6. Steal the page (stealth)
- **Night.** The gang is invited to sleep in Sweetbriar's hayloft while Biscuit stays three days in the
  mare barn (horse agent: breeding timescale; the script only needs the overnight). Hob sleeps
  instantly, holding his notebook. Pip sleeps on Hob.
- Objective: **Remove the page before the Widow copies it.** The Widow will sit down to copy at 6 a.m.
  (in-game clock on screen). Cash must reach the Stud Office, unlock the chain or work around it,
  remove the page, and get back to the hayloft.
- **Obstacles:**
  - **The yard.** Two Sweetbriar dogs (they know Hob's smell on Cash's coat; they sniff and wander
    off, unless Cash runs, which makes them bark).
  - **Osric Penn** sleeps across the Stud Office door on a horse blanket, because "the Book is chained
    and so am I." Step over him (timed with his snoring; Osric talks in his sleep, reciting
    bloodlines). Or wake him and play the social option below.
  - **The barn cat, the Bursar,** sits on the lectern. Lifting the Bursar is a minigame of patience.
  - **The Widow** walks the yard at 3 a.m. with a lantern to check the mares (fixed route).
- **Osric (if woken):**
> **OSRIC:** *(sitting up, instantly solemn)* Nobody touches the Book at night.
> **CASH:** I wanted to read about Sir Reginald.
> **OSRIC:** *(suspicious; then, despite himself, eager)* Which generation?
> **CASH:** The snowstorm.
> **OSRIC:** *(lying back down, satisfied, already half asleep)* Great-great-granddam. Ran in a snowstorm... and won... *(snores)*

**At the lectern.** The page is in the Book's gutter, sewn in.

[HABIT CHECK: remove the page properly, slitting it along the gutter with a penknife against a ruler so the binding isn't harmed / tear it out | -2]

- No gang member is present; this Habit Check has **no Cover cost**. It changes the noise and the
  aftermath. Refined: silent, clean, the Widow never notices a page is gone (`page_removed_clean`).
  Rough: a loud rip; the Bursar flees; the dogs bark; the Widow's 3 a.m. lantern turns toward the
  office. Escape back to the loft within 30 s or be caught (6b).
- **CASH** *(refined, under his breath as he cuts)*: "Sorry. Sorry. Somebody spent a year sewing you."

**[With the page in his hand, Cash reads it properly for the first time in his life. In the margin, in
a different, smaller, older hand than the clerk's, someone has added a note: *"The boy cried when she
stood up. — C.P.H. III."*]**

**[Cash stands in the dark office for a long moment. Then he folds the page and puts it inside his coat.
No music. Hold four seconds.]**

### 6a. Clean escape
- Back to the hayloft. Hob, asleep, murmurs: "Under, over, tuck..."

### 6b. Caught
- The Widow, with the lantern, in the office doorway. She looks at the open Book and the gap in it,
  then at Cash.
> **WIDOW FAIRWEATHER:** *(a long pause; very quietly)* I've been keeping this Book thirty years. Do you know how many men have stolen a page out of it?
> **CASH:** No, ma'am.
> **WIDOW FAIRWEATHER:** One. *(beat)* A Harrowgate. In 'sixty-nine. To hide that a stallion his father sold me was a ringer. *(she looks at him for a long time)* You have the same hands.
> **CASH:** ...
> **WIDOW FAIRWEATHER:** Get back to bed. I never saw you. And if Thaddeus Harrowgate ever asks me about a golden mare, I've never seen her either. *(beat)* Leave the cat.
- Sets `widow_knows` (she becomes a Buttermilk Valley ally; side-content hook). No Cover cost: Hob
  never wakes. The outline's -20 is avoided.

### 6c. Disaster (if the page is not taken by 6 a.m.)
- Breakfast. The Widow hands Hob her copy. Hob reads it at the table, slowly, his lips moving.
> **HOB:** "Property of C. P. Harrowgate the Fourth." *(He looks at Cash. He looks for a long time.)* Cash. The Harrowgate boy. The one who's gone missing. The one in the papers. *(beat)* You stole the Harrowgate boy's horse.
- Cover -20 (disaster). Then a short rescue choice: Hob is not angry, he is *worried*.

```choice
id: ch2_the_stud_book.hob_reads
prompt: "HOB: You stole the Harrowgate boy's horse. That's why they're after you."
witnesses: [chr_hob, chr_pip]
condition: "page_not_taken"
options:
  - key: a
    label: "Yes. That's why."
    tag: half_truth
    line: "CASH: That's why they're after me, Hob. Her."
    reply:
      - "HOB: (nodding slowly, folding the copy very small and putting it in his own pocket) Then nobody reads this. Not Virgil. Not anybody. (beat) She's ours."
    effects: {cover: 10, loyalty: {chr_hob: 1}, flags_set: [hob_keeps_page]}
  - key: b
    label: "Burn the copy."
    tag: rough
    line: "(CASH takes the copy out of Hob's hands and feeds it to the stove.)"
    reply:
      - "HOB: (watching it burn; quietly) I wanted to read about her family."
      - "CASH: She's got one. It's us."
      - "PIP: (moved, too loud) That's beautiful, Cash."
    effects: {cover: 5, loyalty: {chr_hob: -1}}
```

---

## Part 4: Biscuit's choice

### 7. The morning
**[Dawn. The covering yard. The Widow draws a tall canvas curtain across the gate with a brisk rattle.]**

> **WIDOW FAIRWEATHER:** Gentlemen. The horses would like some privacy.
> **PIP:** Why?
> **HOB:** *(steering him away by the shoulder)* Because they're ladies and gentlemen, Pip.
> **PIP:** What are they doing?
> **HOB:** *(searching for it)* ...Paperwork.

- Builder: the covering happens off screen. A shot of the curtain. A shot of Sir Reginald's tail over the
  top of it, swishing. A shot of the clock tower. The clock moves on four minutes. Biscuit walks out,
  looks at Cash with complete composure, and eats his hat.

> **WIDOW FAIRWEATHER:** *(checking her watch, writing in a ledger)* Covered. Foal due in the spring. I'll send word to... *(she looks at Cash)* ...where?
> **CASH:** Any post office in the Territory.
> **WIDOW FAIRWEATHER:** *(writing it down without comment)* Any post office.

### 8. Ride home
- Ride back to Applejack Orchard with Hob, Pip and Biscuit. Hob rides beside Biscuit the whole way.
> **HOB:** Spring. *(beat)* I'll build a box stall. With a window. Facing east, so it gets the morning. *(beat)* Cash?
> **CASH:** Hob.
> **HOB:** Thank you, friend. *(beat)* Turnip's jealous. Look at him. *(Turnip is not looking at anyone.)* He'll come round.

**Mission complete.** Card: *Breeding unlocked. Stables available at camp.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash harms a Sweetbriar horse or dog | Fail: "The Widow Fairweather does not do business with men like that." Restart at Objective 6. |
| Cash draws a weapon at Sweetbriar | Fail: "Not in front of the stallions." Restart at last checkpoint. |
| 6 a.m. arrives with the page in the Book | Not a fail: plays 6c (Cover -20 and the rescue choice). |

## Optional and ambient lines
- **OSRIC** (to Pip, any time): "I can name every Valley Cup winner since 'fifty-one." **PIP:** "I can name every gang member since Tuesday." **OSRIC:** "...That's fewer." **PIP:** "It's *harder*."
- **OSRIC** (asleep, reciting): "...by Gallant Rumour out of Mrs. Thursday, by Coronation Muddle out of Whist..."
- **WIDOW FAIRWEATHER** (to Hob, in the yard, if `hob_works_sweetbriar`): "Mr. Gallagher, you'll start at five. The colts are dreadful. You'll love them."
- **HOB** (to Sir Reginald, leaving): "Bye, Bartleby. Write."
- **WIDOW FAIRWEATHER** (if asked about Thaddeus): "He doesn't want my paddock. He wants every paddock with a rail fence between it and the river. He's measuring the whole valley for a siding."
- **PIP** (at the curtain): "I'm going to breed Pony." **HOB:** "Pony's a gelding, Pip." **PIP:** "I'm going to *try*."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| "Mud." (coat tab, scripted) | 0 (Hob's not listening) | |
| Fee: haggle up / Hob's labour / naming rights | -5 / 0 / 0 | |
| Consequence: stolen / common name / notebook | +5 / -2 / 0 | |
| Page Habit Check | no gang present: 0 | |
| Page not taken (6c) | -20, then rescue +10 / +5 | |

## Rewards
- **Breeding** unlocked: Foal Forecast panel, stud fee economy, Sweetbriar as a stud service location.
- **Stables** at Applejack Orchard (box stall; Hob builds it facing east).
- **Biscuit in foal** (`biscuit_in_foal`): foal arrives on the horse agent's timescale; Hob tracks it
  in camp barks. If `foal_named_unforeseen`, the foal's registered name is fixed.
- **The Stud Book Page** (if taken): a **Cover item** (disaster -20 if found by a gang member). Can be
  burned at any campfire (`[BURN]`, Cover safe) or kept. If kept, it can be found by the Ball writer's
  or later chapters' "search Cash's things" events. If burned, Cash keeps the margin note: the game
  asks once, *Tear off the margin?* If yes, a scrap reading *"The boy cried when she stood up."* goes
  into his journal, not his inventory, and carries no Cover risk.

## Notes for builders
- The Foal Forecast must read clearly to a player who has never bred anything: silhouettes, coat
  swatches, percentage ranges. Hob's lines are written to sit beside each tab.
- The margin note is the chapter's quiet beat for Cash's father. Play it straight: no music sting, no
  joke after it until the hayloft.
- Flags: `stud_fee_paid`, `biscuit_in_foal`, `stud_page_taken`, `page_removed_clean`, `widow_knows`,
  `hob_keeps_page`, `hob_works_sweetbriar`, `biscuit_stolen_story`.
