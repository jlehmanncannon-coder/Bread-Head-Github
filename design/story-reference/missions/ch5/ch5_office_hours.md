# ch5_office_hours: Office Hours

| Field | Value |
|---|---|
| Chapter | 5 (new mission; slots after `ch5_high_noon_ish`, before `ch5_dynamite_run`) |
| Giver | Ignatius "Scholar" Pratt |
| Start | Mild Peril, the lookout rock, midnight |
| Prerequisites | `ch5_high_noon_ish` |
| Unlocks | `ch5_dynamite_run` (next morning; Virgil volunteers, for reasons this mission plants) |
| Teaches / showcases | a **scripted Hard Questions encounter** (bible 6.1) with its own lie minigame, the **Viva Voce**; In the Know branching |
| Length | 15 to 20 minutes |
| Condition | Plays in full if Pratt is **not** In the Know. If Pratt is already In the Know (from a systemic Hard Questions earlier), the short **Tutorial** variant plays instead (Part 5). |
| Reason to exist | Pratt has been building his "defrocked professor" theory since Chapter 4. After the duel (seconds, cards, a ground chosen like a man who has read the rules), he can't sit on it any longer. It's the last chance for any gang member to learn the truth from Cash rather than from a bank manager, so it has to be offered, and it has to be funny, and the last line has to land. |
| Best laugh | Pratt, chalk in hand, having heard the answer to a question about the letter P: "I can't check that. I stop at M. *(beat)* Damn you, Cash. You knew I stop at M." |

**Cast present:** Cash, Pratt. Virgil (Part 4, dawn, two lines). No new characters.

---

## Part 1: The summons

**[Mild Peril, the night after the duel. The camp is asleep except for the twins softly arguing about a
verse. CASH finds a card tucked into his bedroll: heavy stock, the edges hand-cut with a razor, the
lettering done in careful imitation copperplate. It is a very good forgery of an engraved invitation.]**

> **(Card, on screen):** *Mr. I. Pratt requests the attendance of Mr. Cash Calloway at an Examination.
> The Lookout Rock. Midnight. Viva Voce. Bring nothing. Least of all excuses.*

`[HABIT CHECK: refined (read "viva voce" aloud the classical way: "WEE-wah WOH-keh") / rough (read it the way Pratt would: "VIVA VO-CHEE") | -2, witnesses chr_amos, chr_absalom]`
- If refined: **AMOS** *(from the fire)*: "What'd he say?" **ABSALOM:** "Weewah. He said weewah." **AMOS:** "Rhymes with nothing."
- If rough: no reaction. The twins keep arguing.

**[The Lookout Rock: a slab above the canyon with a view of the moonlit Scorch. PRATT has set it up
like a lecture hall: a lantern on a crate, a child's school slate propped on a second crate, a stub of
chalk, and a horse blanket laid out with objects on it in a careful row, like evidence at a trial. He
wears a mortarboard made out of a cut-down hatbox. He does not acknowledge it.]**

> **PRATT:** Sit.
> **CASH:** Pratt, it's midnight.
> **PRATT:** Office hours are at midnight. Everybody knows that. *(He taps the slate. On it, in chalk: HYPOTHESIS: PROFESSOR (DEFROCKED). Beneath it, smaller, with a question mark: ALTERNATIVE: ?)* I have been patient, Cash. I have been patient since Pickaxe. I have watched you correct my Latin and pretend you were clearing your throat. I am done being patient. Tonight you are going to tell me which college.

---

## Part 2: The exhibits

**[PRATT walks the row of objects on the blanket with the chalk like a pointer. Each exhibit appears
only if its flag is set; Pratt skips the gaps without comment. Each present exhibit adds to Pratt's
starting **Certainty** (see Part 3).]**

| # | Exhibit (object on the blanket) | Shown if | Pratt's line | Certainty |
|---|---|---|---|---|
| 1 | A slip of paper reading SALVE CORNELI | always (ch4) | "A mine engineer greets you in Latin. In the vocative. *Corneli.* He knew you, Cash. A colleague. From the faculty." | +10 |
| 2 | Goldie's pencil note: EXOTHERMIC?? | always | "Goldie tells me you said 'exothermic'. Goldie is a chemist. Goldie is *frightened*." | +5 |
| 3 | A spa towel, folded into a swan | `ch5_taking_the_waters` played | "I found this in the steam room. You folded it while you were *talking*. You weren't even looking at your hands." | +5 |
| 4 | A bottle of Last Resort Restorative | always | "Vespasian. The urine tax. *Pecunia non olet.* You knew the *emperor*, Cash." (only if that Habit Check went refined; otherwise he says "A bottle. I'm fond of it." and it counts 0) | +10 / 0 |
| 5 | A bishop's mitre drawn on a napkin | `pratt_heard_bishop` | "'I was sick on him. I'd do it again.' What sort of man is sick on a bishop, Cash? A *theologian*, that's who. They're all sick on each other." | +10 |
| 6 | A Clarion society page | `clarion_portrait` | "Forty seconds. You did not blink. Professors sit for portraits for the college hall." | +5 |
| 7 | A calling card, Cash's, from the duel | always (`ch5_high_noon_ish`) | "Your card. The one you gave the Parches. *Mr. Calloway,* centred, and *Mild Peril* in the lower left corner. Nobody west of the river knows which corner, Cash. *I* didn't know which corner. I had to look it up. Under C, for Card. It was there. I was *furious*." | +15 |
| 8 | A blank space on the blanket with a chalk circle | `ch5_grand_reopening` played | "And this is the jaw. I couldn't bring the jaw. Mrs. Vantwerp-Hale said you have a *Harrowgate* jaw. *(He shakes his head.)* Professors marry money, Cash. It's the only way they eat. You married into the Harrowgates and they threw you out with the Latin." | +5 |

> **PRATT:** *(finishing, chalk raised)* The evidence is overwhelming. You were educated. Expensively. Against your will, I hope, but I can't be sure. *(He sits on the crate. Takes the mortarboard off. Holds it.)* I'm not going to tell anybody, Cash. I just need to *know*. I taught myself everything I know out of thirteen books, and I've been sitting next to a man who had the whole set. *(beat)* Do you know what that's like?

```choice
id: ch5_office_hours.opening
prompt: "PRATT: Do you know what that's like?"
witnesses: [chr_pratt]
options:
  - key: a
    label: "\"Ask your questions.\""
    tag: deflect
    line: "CASH: (sitting on the rock opposite, very straight) Ask your questions, Pratt."
    reply:
      - "PRATT: (putting the mortarboard back on, with relief) Thank you. Good. A viva. A proper viva. (He picks up the chalk.) I've prepared five."
    effects: {}
    goto: viva
  - key: b
    label: "\"All right. I was a professor.\""
    tag: blame
    line: "CASH: (a long sigh, eyes on the horizon) All right. I was a professor. There was an incident. I don't talk about the incident."
    reply:
      - "PRATT: (eyes narrowing, delighted and suspicious at once) Too easy. A man who confesses that fast is hiding something worse."
      - "CASH: What's worse than a professor?"
      - "PRATT: (darkly) We're about to find out. Five questions."
    effects: {}
    goto: viva
  - key: c
    label: "Tell him the truth."
    tag: confess
    line: "CASH: (taking off his hat) I'm not a professor, Pratt. I'm Cornelius Phineas Harrowgate. The Fourth. I had a tutor, a fencing master, a dancing master and a man who taught me which corner the address goes in. I had the whole set."
    reply:
      - "(PRATT doesn't move. The chalk is still raised. A long, long silence. Then he slowly lowers it, looks at the slate, and with the side of his fist wipes out the word PROFESSOR.)"
    effects: {}
    goto: in_the_know
```

---

## Part 3: The Viva Voce (lie minigame) `[label: viva]`

**Mechanic.** Two meters, shown as chalk tallies on Pratt's slate:
- **Professor** (0 to 100): how strongly Pratt believes Cash is a defrocked academic. This is the
  **safe** lie. It's what Cash wants him to believe.
- **Certainty** (0 to 100): how sure Pratt is that Cash is *something*. It starts at the sum of the
  exhibits (25 to 65). It is the danger meter: but it only matters if Pratt has an alternative.
- **Worse** (0 to 100): how strongly Pratt suspects the *alternative*: old money. Starts at 0.

Pratt asks five questions. Each has three answer types:
- **Scholar** (the answer a professor would give): Professor +15, Certainty +5.
- **Gentleman** (the answer only a man raised in a great house would give): Worse +25, Certainty +10.
  These are usually *more* correct than the scholar answer, which is the trap.
- **Bluff** (a confident wrong answer): if the subject begins with **A to M**, Pratt checks it against
  his encyclopaedia (he flips through a volume on screen) and catches it: Certainty +15, Professor -10
  ("Wrong. And *knowingly* wrong. That's worse than being right."). If the subject begins with **N to
  Z**, Pratt **can't check**: Professor +10, Certainty -10, and Pratt's line is a variant of the best
  laugh ("I can't check that. I stop at M.").

The topic letter is shown on the slate before each question (Pratt writes it first, as a heading). The
player learns quickly that N to Z questions are free to bluff and A to M questions must be answered as a
scholar, never as a gentleman.

**Result after five questions:**
- **Talk your way out** if Worse < 50: Pratt concludes professor. (Part 4a.)
- **Caught** if Worse >= 50: Pratt works it out. (Part 4b.)
- The player may stop at any question and confess (option always visible as a fourth button,
  `[Tell him the truth]`), which goes to Part 4b with the confession line from the opening choice.

**The five questions (order fixed):**

| Q | Slate heading | Pratt asks | Scholar answer | Gentleman answer | Bluff answer and result |
|---|---|---|---|---|---|
| 1 | **A**blative | "Translate: *cum gladio*." | "With a sword. Ablative of accompaniment. Or manner, if you're a pedant." | "With a sword. Though at Fontcourt's, it was always *cum floretto*; one didn't use a sword before luncheon." | "With a gladiator." *(A: Pratt checks; caught: "There is a gladiator in the volume, Cash, but he is not in that sentence.")* |
| 2 | **F**orks | "A dinner. Five forks. Which do you use first?" | "The outermost. Work inwards. It's in every etiquette manual; I've read three." | "Depends whether there's a fish course. If there is, the footman should have laid the fish fork *inside* the oyster fork, and if he hasn't, one says nothing and sends a note in the morning." | "The big one." *(F: Pratt checks; catches it: "F, for Fork. Outermost. You KNEW that, you're playing dumb, which is a professor's trick.")* |
| 3 | **N**itroglycerin | "Goldie wants to know: why does it sweat?" | "It weeps out of the sawdust as the dynamite ages. Unstable. Don't touch the crystals." | "I couldn't say. Our quarry man handled that sort of thing." *(Worse +25: "Your quarry man?")* | "Because it's nervous." *(N: Pratt can't check. "I can't check that. I stop at M. (beat) Damn you, Cash. You knew I stop at M.")* |
| 4 | **P**recedence | "At a dinner, a bishop and a baronet arrive at the door at once. Who goes in first?" | "The bishop. Church before title. It's in the old tables of precedence. Scholars love a table." | "Neither. One sends them in by age, and seats the bishop beside one's mother so he can't escape. Mother always said a bishop at the end of a table is a waste of a bishop." *(Worse +25: "Your MOTHER said?")* | "The one with the bigger hat." *(P: can't check. "...I can't check that either. Is it really the hat?" "It's always the hat, Pratt.")* |
| 5 | **R**ailroads | "Last question. What's a Harrowgate Transcontinental first-mortgage bond yielding this quarter?" | "I've no idea. Professors don't own bonds. We own debts." | "Four and a quarter. Four point three one if you're buying through the Savings & Trust, which you shouldn't, because they— *(he stops)*" *(Worse +35)* | "Seven." *(R: can't check. "Seven. Seven what? I don't know what a bond is. That's after M as well. It's all after M, Cash, the important things are all after M.")* |

**Barks between questions (Pratt, chalking):**
- "Good. Good. Very professorial. A little *smug*, but that's to be expected."
- "Your *mother*? Professors don't have mothers, Cash. They have *alma maters*."
- "Again with the footman. Why is there always a footman, Cash?"
- *(if two bluffs in a row on N to Z)* "You're enjoying this. You're enjoying that I stop at M. This is exactly what a professor would enjoy."

---

## Part 4a: Talk your way out (Worse < 50)

**[PRATT puts down the chalk. Writes on the slate, under HYPOTHESIS: PROFESSOR (DEFROCKED), the word
CONFIRMED, and underlines it twice. He takes off the mortarboard and looks at Cash with something like
tenderness.]**

> **PRATT:** I knew it. Defrocked. *(beat)* I won't ask about the incident.
> **CASH:** Thank you.
> **PRATT:** *(immediately)* What was the incident?

```choice
id: ch5_office_hours.the_incident
prompt: "PRATT: What was the incident?"
witnesses: [chr_pratt]
options:
  - key: a
    label: "\"I set fire to the Dean.\""
    tag: rough
    line: "CASH: I set fire to the Dean."
    reply:
      - "PRATT: (aghast, thrilled) On purpose?"
      - "CASH: He was standing near a candle. And I was standing near him. And I'd had enough of him."
      - "PRATT: (writing it on the slate, solemnly) Arson. Of a Dean. (He looks up with new respect.) No wonder you came west."
    effects: {loyalty: {chr_pratt: 1}}
  - key: b
    label: "\"I taught a railroad man's son.\""
    tag: half_truth
    line: "CASH: I was tutor to a railroad man's son. Rich boy. He couldn't count change and he knew the bond yields to two decimal places. One night I realised I was turning him into his father. So I left. I took a horse."
    reply:
      - "PRATT: (very quietly) That's a sad incident."
      - "CASH: It's a dull one."
      - "PRATT: (after a long time) What happened to the boy?"
      - "CASH: (looking out at the Scorch) I'm told he's doing fine."
    effects: {loyalty: {chr_pratt: 2}}
  - key: c
    label: "\"I failed someone's Latin.\""
    tag: deflect
    line: "CASH: I failed a student's Latin. An important student. His family owned the college."
    reply:
      - "PRATT: (horrified for him) You failed a *rich* boy?"
      - "CASH: Ablative of manner. He kept saying it was accompaniment."
      - "PRATT: (after a pause, uncomfortably) ...It *is* accompaniment, sometimes."
      - "CASH: (gently) Not in that sentence, Pratt."
    effects: {}
```

- **Effects (systems):** Hard Questions outcome **talk your way out**: if Cover < 45, Cover is set to
  45; otherwise Cover +5 (decoy). Pratt's per-member suspicion resets. Flag `pratt_professor_confirmed`.
- **PRATT** *(wiping the slate, almost)*: "Your secret's safe, Professor. *(He stops wiping halfway,
  leaving the bottom of the slate untouched.)* I'll finish that in the morning." He doesn't.

---

## Part 4b: In the Know `[label: in_the_know]`

**If caught by the Viva (Worse >= 50):**

**[PRATT stares at the slate for a long time. Then he looks at the blanket. Then at Cash. He picks up
the chalk and, very slowly, under ALTERNATIVE: ?, writes a single letter: H. He stops. He can't make
himself write the rest.]**

> **PRATT:** Your quarry man. Your footman. Your mother and the bishop. Four point three one, through the Savings & Trust. *(beat)* You're not a professor.
> **CASH:** No.
> **PRATT:** *(barely audible)* You're the other thing.

**Either way (caught or confessed), then:**

**[PRATT sits down hard on the crate. Takes off the hatbox mortarboard and turns it in his hands. A
long silence. The twins have stopped arguing down at the fire. It's very quiet.]**

> **PRATT:** Harrowgate.
> **CASH:** Yes.
> **PRATT:** The Fourth.
> **CASH:** Yes.
> **PRATT:** *(nodding, slowly)* Thank God.
> **CASH:** ...What?
> **PRATT:** I thought you'd been to a *university*, Cash. I thought you'd had the whole thing. The library and the lectures and the old men in gowns, and you *threw it away* to rob trains with us, and I've been sitting next to that every night for five years trying not to hate you. *(He laughs, once, a little wildly.)* But you didn't choose it. You were just *born* in it. That's not a crime. That's weather.
> **CASH:** You're not angry?
> **PRATT:** Oh, I'm furious. About the Captain, and the farm, and what your people did, I'm going to be furious for a long time, and you're going to let me. *(beat)* But I'm not going to tell her. That's yours. *(He holds out the chalk.)* In exchange.

```choice
id: ch5_office_hours.lessons
prompt: "PRATT: (holding out the chalk) In exchange. Teach me something. Tonight. Anything after M."
witnesses: [chr_pratt]
options:
  - key: a
    label: "Teach him the ablative, properly."
    tag: kind
    line: "CASH: (taking the chalk, writing on the slate) Cum gladio. With a sword. Now. Why 'with', and not 'by'? That's the whole of Latin, Pratt. Why 'with' and not 'by'. Sit closer, you'll need the light."
    reply:
      - "(They are still there at three in the morning. Pratt gets it on the eleventh try. He makes a noise like a man who has found water.)"
      - "PRATT: WITH. Not BY. With! Oh, that's beautiful. That's so stupid and beautiful."
      - "CASH: Now promise me you'll keep getting it wrong in front of the others."
      - "PRATT: (solemnly) Carpe per diem, Professor."
    effects: {loyalty: {chr_pratt: 3}, flags_set: [pratt_lessons_latin]}
  - key: b
    label: "Teach him N: nitroglycerin."
    tag: kind
    line: "CASH: N. Nitroglycerin. Goldie's going to love you."
    reply:
      - "PRATT: (scribbling) Nitro. Glycerin. Glycerin's G. I've HAD G. (beat) I've had half of this word all along."
      - "CASH: Most words are like that."
      - "(At breakfast, Pratt tells Goldie why dynamite sweats. Goldie stares at him, then at Cash, then back at Pratt, and says nothing at all, which for Goldie is a scream.)"
    effects: {loyalty: {chr_pratt: 2}, flags_set: [pratt_lessons_chem]}
  - key: c
    label: "Teach him which corner the address goes in."
    tag: refined
    line: "CASH: (taking out a blank card) Name centred. Address, lower left. Days you're at home, lower right. If you're calling in person you fold the top right corner down. If you're leaving town, you write p.p.c. in pencil. Pour prendre congé. To take leave."
    reply:
      - "PRATT: (taking the card, reverently) To take leave. (He looks up.) Are you taking leave, Cash?"
      - "CASH: (a long pause) Not if I can help it."
      - "PRATT: (pocketing the card) Then I won't write it. (beat) But I'll keep the card."
    effects: {loyalty: {chr_pratt: 2}, flags_set: [pratt_lessons_cards]}
```

- **Effects (systems):** Hard Questions outcome **In the Know**: Pratt becomes In the Know; Cover set
  to 50 (or unchanged if higher). Pratt's unique banter set unlocks: his public Latin gets *worse* on
  purpose ("*Et tu, brucellosis*"), and at night, if Cash sleeps near the lookout, ambient lessons play.
- **Builders:** at the reveal (`ch5_the_long_ride`), an In-the-Know Pratt defends Cash. His canon line
  ("A professor I could not have forgiven.") is still his line; he says it to the Captain, and this time
  the gang understands what he means.

---

## Part 5: Dawn

**[Dawn. The lookout rock is empty. The crate, the blanket and the evidence are gone. The slate is
still propped there. VIRGIL, the earliest riser in camp, walks up with his ledger to do the morning
count of the canyon from the high ground, as he always does. He sees the slate.]**

- **If 4a (professor):** the bottom of the slate, unwiped, still reads in faint chalk: *Exhibit 8: the
  jaw. Mrs. V-H: "a Harrowgate jaw."*
- **If 4b (In the Know):** Pratt wiped it all, but a ghost of one letter remains under ALTERNATIVE:
  a faint **H**.

> **VIRGIL:** *(reading; then, very carefully, wiping the slate clean with his sleeve, the way a clerk
> blots a figure he wants to remember)* Hm.

**[He opens his ledger. In the margin of the page headed STEP ELEVEN, beside a column of figures, he
writes one word. We don't see it. He closes the ledger. He looks down at the camp, where CASH is
crouched by the fire pouring Dee's coffee, little finger out.]**

> **VIRGIL:** *(to himself)* Four dollars short. *(beat)* Or forty million over.

- Flag `virgil_suspects` +1. **Builders:** this is the seed for Virgil volunteering in
  `ch5_dynamite_run` (he wants a reason to be in Last Resort, near the telegraph). It does not change
  that mission.

**Mission complete.**

---

## Part 6: Tutorial variant (Pratt already In the Know)

Replaces Parts 1 to 5 if Pratt became In the Know earlier (systemic Hard Questions).

**[Midnight. The Lookout Rock. PRATT has the slate and the hatbox mortarboard. No exhibits. Just two
crates and the lantern. He is waiting with the chalk.]**

> **PRATT:** Office hours, Professor.
> **CASH:** You know I'm not a professor.
> **PRATT:** I know. It's a *term of endearment*. Sit. Yesterday you said "seconds" and "the ground" at a duel and the Parches nearly wept. I'd like to know what a second is. It's after M.

- A short version of the lessons choice above (`ch5_office_hours.lessons`, same options; no Cover
  effects since he already knows; loyalty and flags only).
- Dawn plays with **VIRGIL** seeing only the ghost of the letter **H**. `virgil_suspects` +1 still
  applies.

## Fail conditions
None. Every outcome is valid; that's the point of Hard Questions.

## Optional and ambient lines
- **AMOS** *(at the fire, midnight)*: "What's Pratt doing on the rock?" **ABSALOM:** "Office hours." **AMOS:** "What's office hours?" **ABSALOM:** "It's when you go and get told off by a man in a hat."
- **PRATT** *(at breakfast, 4a)*: "Good morning, Professor— Cash. Cash. Good morning, Cash." *(Builders: Corny's head turns, too, out of habit, though nobody said Cornelius.)*
- **PRATT** *(at breakfast, 4b, loudly, to the whole camp)*: "As the Romans said: *veni, vidi, vamoose*." *(He winks at Cash. It is the worst wink in the Territory.)*
- **GOLDIE** *(if `pratt_lessons_chem`)*: "Pratt knows why nitro sweats. Pratt doesn't know why ANYTHING does anything. Somebody's been *teaching* Pratt. *(She looks around the camp.)* Somebody's got some explaining to do. *(She looks at Corny.)*" **CORNY:** "Certainly not."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: "viva voce" (twins) | -2 | |
| Viva Voce: talk your way out | set to 45 if below, else +5 | |
| Caught or confess: Pratt In the Know | set to 50 if below, else 0 | |
| Lessons (any) | | 0 (loyalty only) |

## Rewards
- Pratt In the Know or `pratt_professor_confirmed`.
- Collectible: **Pratt's Examination Card** (the forged invitation).
- If In the Know: Pratt's **Encyclopaedia, Volume N** (he has been carrying an empty slipcase for it
  for nine years; Cash promises to get him one. Builders: a free-roam item in Grand Terminus, Ch7).

## Notes for builders
- This is a **scripted** Hard Questions encounter. It uses the bible 6.1 outcomes exactly (talk out:
  Cover 45, suspicion reset; fail or confess: In the Know, Cover 50) with one addition: it fires even
  if Cover is above 20, because the scene is plot-timed, so outcomes never *lower* Cover (they set a
  floor). Pratt is eligible (he is not the Captain, Lettie or Virgil).
- The Viva Voce is reusable for any future scholar-type Hard Questions (Penhallow, etc.); the A to M
  rule is Pratt-only.
- The exhibit table reads flags from `ch4_pickaxe`, `ch5_taking_the_waters`, `ch5_grand_reopening` and
  `ch5_high_noon_ish`. Missing flags hide exhibits; Certainty starts at the sum of shown ones.
- **Cash's calling card** (exhibit 7): `ch5_high_noon_ish` has Cash insist on "the exchange of cards".
  This mission assumes he hand-wrote his own on a scrap; if that script shows it differently, keep the
  joke about the corner.
