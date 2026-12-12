# ch4_dead_latin: Dead Latin

| Field | Value |
|---|---|
| Chapter | 4 ("The Deep Dark"), outlined mission 4 of 8; mission 7 of 14 in the revised order |
| Giver | Dr. Aldous Penhallow |
| Start | Penhallow's office, Hollerhorn Consolidated Mining Co., Pickaxe (day); the company assay office, Pickaxe (night) |
| Prerequisites | `ch4_the_long_slide` (revised order; originally `ch4_pickaxe`) |
| Unlocks | `ch4_double_entry` (Virgil's bond test, which picks up the "back pay" suspicion planted here) |
| Teaches | **heist planning board** (choose entry, timing, crew roles), **stealth or loud** branching heist, **safe-cracking** (combination dial with audio and tutor-provided hints) |
| Length | 20 to 30 minutes |
| Reason to exist | The worst blackmailer in the Territory gives Cash his first heist against an H.T. concern planned by someone from his old life. Plants the money discrepancy that sharpens Virgil. |
| Best laugh | Penhallow: "I'm not blackmailing you. I'm merely observing I'm owed eleven years' back pay and you're standing right there." |

**Crew:** Cash, Pratt (inside man on the watchword), Penhallow (planner; does not come; "I'm seventy. I
plan. I don't *crawl*."). Virgil appears in Objective 1 and the epilogue.

---

## Objectives

### 1. Visit Penhallow (alone)
**[Penhallow's office. A pot of tea for two, a plate of biscuits (the ones Hepzibah mentioned; he has been
staring at them for days), and on the blackboard, in chalk, a column of figures headed *STIPENDIUM
DEBITUM* ("wages owed"). PENHALLOW wears his frayed gown and the expression of a man about to do
something criminal for the first time in his life and very much looking forward to it.]**

> **PENHALLOW:** Sit. Not there. That's the Roman's chair.
> **CASH:** *(sitting elsewhere)* You wanted to talk about wages.
> **PENHALLOW:** *(pouring tea with a trembling, stately hand)* Your father engaged me in 1869 to teach you Latin, Greek and moral philosophy. I taught you for eleven years. I was paid, for eleven years, in *deferred compensation*. Shares, Cornelius. Harrowgate Transcontinental shares, "vesting upon the heir's majority".
> **CASH:** I came of age in eighty-four.
> **PENHALLOW:** And in eighty-eight your uncle "consolidated" the deferred-compensation scheme. *(He taps the blackboard.)* Into nothing. Eleven years of irregular verbs, and I own one share of the H.T., which entitles me to a calendar.
> **CASH:** I'm sorry.
> **PENHALLOW:** *(waving it away)* Don't be sorry, be *solvent*. *(He sips his tea. He sets down the cup. He gathers himself like a man about to dive into cold water.)* I'm not blackmailing you.
> **CASH:** All right.
> **PENHALLOW:** I'm merely observing that I'm owed eleven years' back pay, and you're standing right there.
> **CASH:** I'm sitting.
> **PENHALLOW:** *(flustered)* You're *sitting* right there. The point stands. *Sits.* The point sits.

**[The office door is open a crack. Through the gap, in the corridor, VIRGIL STOKES is waiting at the
clerk's window to collect a receipt for the Mount Pratt draft. He has gone very still. He is listening.]**

> **PENHALLOW:** *(not noticing; warming to it)* Six thousand four hundred and twelve dollars and nine cents. That's eleven years at the rate your father agreed, with interest at four percent, compounded. I did the sums in Latin. They're *beautiful*.
> **CASH:** I don't have six thousand dollars.
> **PENHALLOW:** You have *forty million*.
> **CASH:** *(glancing at the door)* Not on me.

```choice
id: ch4_dead_latin.the_price
prompt: "PENHALLOW: Six thousand four hundred and twelve dollars and nine cents. How will you pay, Cornelius?"
witnesses: []
options:
  - key: a
    label: "\"I'll steal it from your employer.\""
    tag: rough
    line: "CASH: Your company's got an assay office full of gold dust. I'll pay you out of that."
    reply:
      - "PENHALLOW: (a long, delighted silence; then, softly) Oh, I hate them so much."
      - "CASH: I know."
      - "PENHALLOW: Lyle-Ransome frames the memoranda. He calls the miners 'units'. He asked me to write 'Fewer owners, more ownership' in Latin for the lintel and I made it say 'This building smells'. Nobody noticed. (rubbing his hands) I'll plan it. I know every lock in that building. I chose the locks."
    effects: {flags_set: [penhallow_paid_by_heist]}
  - key: b
    label: "\"You have my word.\""
    line: "CASH: You have my word. When I can, I'll pay you. Every cent. With interest."
    reply:
      - "PENHALLOW: (laughing, genuinely, until he has to take his spectacles off) Your WORD. Cornelius. You promised me your Caesar on a Monday in 1874. I'm still waiting for your Caesar."
      - "CASH: I was eleven."
      - "PENHALLOW: You were eleven and you looked me in the eye. (wiping his spectacles) No. No, I'll take payment in kind. You'll rob my employer and I'll help you. Then we're square, and you can keep your word for someone who hasn't heard it."
    effects: {honor: 1, flags_set: [penhallow_laughed_at_promise]}
  - key: c
    label: "Offer him a job."
    tag: kind
    condition: "flag(captain_peoples_line_known)"
    line: "CASH: There's a woman I ride with who's going to build a railroad. Owned by the people who ride it. She'll need an engineer who can't be bought. When it happens, the job's yours."
    reply:
      - "PENHALLOW: (very quiet) A railroad. Owned by the passengers."
      - "CASH: Everywhere nobody's ever wanted to go."
      - "PENHALLOW: (looking at his blackboard, at the column of figures, for a long moment) ...I would like that more than the money. (beat) I'll still need the money. I'll need it to wait. (briskly) We'll rob my employer in the meantime."
    effects: {honor: 3, flags_set: [penhallow_peoples_line_job]}
```

- **Builders:** option c's condition should be true for all normal play (the People's Line is introduced
  in Chapter 1). It is gated only so side content that strips the Captain's speeches doesn't break.
- After the choice, Penhallow wipes the blackboard and draws the assay office floor plan in three lines.

**[CASH leaves. VIRGIL is at the clerk's window, apparently absorbed in a receipt.]**

> **VIRGIL:** *(not looking up)* Cash.
> **CASH:** Virgil.
> **VIRGIL:** *(folding the receipt into a neat square, precisely, the way Cash folds things)* Back pay.
> **CASH:** What?
> **VIRGIL:** Old man said "back pay". Eleven years. *(beat)* Funny thing to owe somebody, back pay. You have to have been somebody's *employer*.
> **CASH:** He's confused. He thinks I'm someone else.
> **VIRGIL:** *(finally looking up; a thin, clerk's smile)* Everybody does, lately. *(He leaves. At the door:)* We're four dollars short. In case you wondered. I'm always four dollars short. I'm starting to think it's personal.

- Flag: `virgil_suspects` +1 (no Cover change). Virgil's camp barks switch to the sharper set (see
  Optional lines).

### 2. Plan the job (planning board)
**[Frostbite Ridge, night. Cash's tent. PRATT, sworn in, sits cross-legged with a candle, staring at
Penhallow's chalk plan, which Cash copied onto the back of a stew-stained map. Pratt is beside himself.]**

> **PRATT:** The old man is *planning* it? Your old professor?
> **CASH:** He's not my—
> **PRATT:** *(hand up)* Say no more. The man who *defrocked* you is now helping you rob his own employer. It's Greek. It's a Greek tragedy. *(beat)* Volume G.

- **Planning board UI** (reusable heist template): Penhallow's notes are pinned to the board in red ink.
  Choose:
  - **Entry:** front grille (needs the watchword; Pratt's role) / coal chute (stealth, tight, one guard
    patrol to dodge) / roof skylight (traversal; noisy if the snow slides).
  - **Timing:** shift change at 11 (two guards, one distracted) or 3 a.m. (one guard, very awake: he
    drinks coffee from a bucket).
  - **Tools:** Penhallow's lock notes give a combination clue (see Objective 4).
- **Penhallow's notes** (readable cards, in his hand):
  - *"The night watchman, M. Mole, admits no one without the WATCHWORD. I set the watchwords. Each night,
    a Latin tag from my primer. Lyle-Ransome approved it because it sounded expensive. Tonight's is
    FESTINA LENTE. Make haste slowly. Make Pratt say it slowly."*
  - *"The safe is a Brummage & Sons No. 4. I chose the combination. Think of the beginning of all things,
    Cornelius. Ab urbe condita."*
  - *"Do not touch the jars on the second shelf. They are acid. Do not touch the jars on the third shelf.
    They are my lunch."*
  - *"If anything goes wrong, I was in bed. I am seventy. I am always in bed."*

> **PRATT:** *(reading)* "Festina lente." *(sounding it out with total confidence)* Fiesta. Lenny.
> **CASH:** ...Close.
> **PRATT:** I'll practise on the ride.

### 3. The assay office (night)
**[Pickaxe, midnight. Snow. The assay office: a squat stone building with iron shutters, chimney smoking
from the assay furnace, the company's maroon-and-gilt sign. A small barred grille in the door, lit from
inside. Behind it, the round, suspicious face of NIGHT WATCHMAN MORTIMER MOLE.]**

**Path A: the grille (default if Entry = front grille).**

> **MOLE:** *(sliding the grille open)* Halt. Who goes there, and do you have the word?
> **PRATT:** *(stepping up, grand)* We do, my good man. We are company assayers, here on urgent assay. The word is: *(with enormous confidence)* **Fiesta Lenny.**
> **MOLE:** *(consulting a card in his hand, moving his lips)* ...No.
> **PRATT:** *Fiesta... Lenny.*
> **MOLE:** It's not "Fiesta Lenny". *(squinting at the card)* I don't know what it is, but it's not that. It's got an F at the front and it's *serious*.
> **PRATT:** *(turning to Cash, under his breath)* It's a regional pronunciation. He's from the wrong region.

```choice
id: ch4_dead_latin.watchword
prompt: "MOLE: It's got an F at the front and it's serious. (Pratt is turning to you for help.)"
witnesses: [chr_pratt]
timer_s: 6
default: d
options:
  - key: a
    label: "Say it properly."
    tag: refined
    line: "CASH: (stepping up; clear, classical, every vowel in its place) Festina lente."
    reply:
      - "MOLE: (checking the card; slowly, with respect) ...That's it. That's exactly it. That's how it LOOKS. (He unbolts the door.) You talk like a book, mister."
      - "PRATT: (very slowly, as they go in) Bodkin. That was a perfect long E."
      - "CASH: (roughest voice) Had a cold. Cold does that to an E."
    effects: {cover: -5, flags_set: [watchword_proper]}
  - key: b
    label: "Cough it."
    tag: half_truth
    line: "CASH: (a huge, rattling cough that happens to contain) Hhhk-FESTINA-hhk-LENTE-hhhk. (beat) Sorry. Altitude."
    reply:
      - "MOLE: (checking the card) ...Did you just cough the word?"
      - "CASH: (coughing) Might have."
      - "MOLE: (unbolting the door, uncertain) The card doesn't say it can't be coughed."
      - "PRATT: (thumping Cash on the back, proudly) Consumptive. Very sad. Very well-spoken in his lungs."
    effects: {cover: 2, flags_set: [watchword_coughed]}
  - key: c
    label: "Knock him out."
    tag: rough
    line: "(CASH reaches through the grille, takes Mole gently by the collar, and introduces his forehead to the bars.)"
    reply:
      - "MOLE: (sliding down out of sight) ...F... it starts with F..."
      - "PRATT: (staring) That was not in the plan."
      - "CASH: (reaching through for the key on Mole's belt) It's in the new plan."
      - "(Mole's whistle falls out of his mouth and rolls off the step. It doesn't blow. Mostly. Builders: 50% chance a passing company guard hears the clatter; see Path B.)"
    effects: {cover: 1, honor: -2, flags_set: [watchword_knockout]}
  - key: d
    label: "Let Pratt try again."
    line: "CASH: (quietly, to Pratt) Slower."
    reply:
      - "PRATT: (closing his eyes; summoning every encyclopaedia volume he owns) Fes. Tina. Len. Tay."
      - "MOLE: (checking the card for a long time) ...Close enough. (unbolting the door) You fellas assay at funny hours."
      - "PRATT: (radiant, to Cash) I DID it. I said the Latin. I said the real Latin."
      - "CASH: (sincerely) You did."
    effects: {cover: 2, loyalty: {chr_pratt: 2}, flags_set: [watchword_pratt]}
```

**Path B: the coal chute or skylight** skips the watchword (Pratt then mans the street as lookout, with
barks: "Nobody coming. Nobody coming. One man coming. He's gone. That was a dog.").

### 4. Inside (stealth or loud)
- **Interior:** a long assay room (furnace, cupels, balances under glass cases, jars of acid on shelf two,
  Penhallow's lunch on shelf three), a strongroom at the back with the safe, an upstairs bunk room with
  **two company guards** (off-duty, asleep, one snoring in Latin because he's heard the watchwords so
  often).
- **Stealth route:** cross the assay room without waking the bunk room (creaky boards marked by sawdust
  trails), avoid Mole (if conscious, he patrols with a lantern every 90 s). Pratt barks in a whisper.
- **Loud route** (triggered by alarm, Mole's whistle or a guard waking): the guards come down with
  shotguns. Close-quarters fight among glass cases and furnaces. **Hazards:** acid jars shatter and smoke
  (blocks sight lines, damages over time), the assay furnace can be kicked open to throw a gout of heat
  and sparks, the balances are glass cover that is very bad cover.
- **Guard barks (loud):**
  - "Who's down there? Mole? MOLE? Say the word!"
  - "I don't know the word! I'm days! I'm on days!"
  - "Don't shoot the scales, they cost more than us!"
  - "Something's on fire! Is that the furnace or is that the furnace?"
- **Pratt's barks (whisper, stealth):** "Step where I step. I'm not stepping anywhere. Step where I'm not." / "Do they keep the gold in bottles? Why do they keep the gold in bottles? Is it *wine*?" / "Bodkin, there's a ham on shelf three." "Leave the ham."

### 5. The safe
- **Safe-cracking minigame:** a three-number dial. Audio clicks plus a tumbler feel (controller rumble /
  mouse resistance). Penhallow's clue: *Ab urbe condita* ("from the founding of the city"): Rome, 753 BC.
  Combination: **7-5-3**. The player can crack it by feel (slow) or by solving the clue (instant).
- `[HABIT CHECK: refined (murmur "ab urbe condita... seven fifty-three" and dial it) / rough (crack it by feel) | -2, witness chr_pratt (only if Pratt is inside)]`
  > If refined: **PRATT:** How'd you know the number? **CASH:** Lucky guess. **PRATT:** *(squinting)* Seven hundred and fifty-three is not a guess. That's a *date*. **CASH:** It's the date I... was born. **PRATT:** You were born in seven hundred and fifty-three? **CASH:** *(swinging the door open)* I'm older than I look.
  > Before the player tries, **PRATT** always guesses: "The Ides of March! Three, fifteen! Everyone knows the Ides!" *(it doesn't work)* "Everyone except this safe."
- **Inside:** bottled gold dust, two small bars, the week's assay gold awaiting the Glory Hole ore train:
  **$9,840**. On top, tucked under the first bottle, a small engraved card in a dove-grey envelope.
  *(Plunkett: joke_agency_08 house style.)*
  > *"Mr. Harrowgate: the assay gold is on the left. A pair of warm socks is on the right. We took the liberty. The Hollerhorns are very cold this year. — H. W."*
  - The socks are there. Cashmere. Collect prompt: `[TAKE SOCKS]` (optional). If taken: item **Very
    Good Socks** (cold resistance +, Cover -2 if worn in camp and Dee does laundry: "Who has *cashmere*?").
  - Pratt, if present, sees only Cash pocketing a card. **PRATT:** "What's that?" **CASH:** "Receipt."
    **PRATT:** *(approving)* "We always leave a receipt. Step Four."

### 6. Getaway and the pay-off
- Out the way they came, or loud through the back with company guards and the town sheriff's deputy in
  pursuit (wanted level, short horse escape up the gulch).
- **Penhallow's porch, 2 a.m.** He opens his door in a nightcap and gown before Cash knocks.
  > **PENHALLOW:** I was in bed. *(He sees the bottles.)* I was in bed *very attentively*.
- Payment: Cash counts out the back pay. `[HABIT CHECK: refined (count it out flawlessly in his head, to the cent) / rough (hand him a fistful and say "that's about it") | no witnesses unless Pratt waits on the porch: -2]`
  > If refined: **PENHALLOW:** *(watching him count)* Six thousand four hundred and twelve dollars and nine cents. *(beat)* You can't count coins and you can do compound interest in your head. *(softly)* I always said you'd make a terrible outlaw and a wonderful chairman.
  > If rough: **PENHALLOW:** *(counting it himself, twice)* You've overpaid me by thirty-one dollars. *(He gives it back.)* I'm a blackmailer, Cornelius. I'm not a thief.
- **Penhallow's gift.** He takes a roll of linen survey plans from his desk and puts it in Cash's hands.
  > **PENHALLOW:** The Glory Hole. Every level. Every gallery. The company vault, a kilometre down, is on level nine. I drew these for the company and they never paid me for them either. *(beat)* Your Captain will want them, I imagine. Tell her you found them.
  > **CASH:** Why are you helping us?
  > **PENHALLOW:** *(at the door)* Because you're my student, and because I hate them, and because I'm seventy and nobody's ever needed me to plan a crime. *(beat)* Vale, Corneli.
  > `[HABIT CHECK: refined ("Vale, magister.") / rough (just nod) | no witnesses: 0, but sets flag vale_magister]`
  > If refined: **PENHALLOW:** *(closing the door; through it, muffled, overjoyed)* VOCATIVE!

### 7. The ledger (camp epilogue)
**[Frostbite Ridge, dawn. VIRGIL at the weigh-scale ledger. CASH puts down the gang's share: $3,427.91
($9,840 minus Penhallow's back pay). VIRGIL counts it. Beside him, folded, is this morning's edition of
the Pickaxe weekly, the *Pickaxe Prospect*, brought up by Pip. Headline: ASSAY OFFICE ROBBED: $9,840
TAKEN; WATCHMAN "THINKS IT STARTED WITH AN F".]**

> **VIRGIL:** *(tapping the headline, then the pile)* Nine thousand eight hundred and forty, says the paper. Three thousand four hundred and twenty-seven dollars and ninety-one cents, says you.
> **CASH:** Paper exaggerates.
> **VIRGIL:** Paper's owned by the company. Company *understates*. It's an insurance matter. *(beat)* We're six thousand four hundred and twelve dollars and nine cents short, Cash. *(He looks up.)* That's a very exact number for a fella who can't count coins.

```choice
id: ch4_dead_latin.the_shortfall
prompt: "VIRGIL: We're six thousand four hundred and twelve dollars and nine cents short. That's a very exact number."
witnesses: [chr_virgil, chr_pratt]
options:
  - key: a
    label: "Blame Pratt."
    tag: blame
    line: "CASH: Ask the Scholar. He was carrying the bottles."
    reply:
      - "PRATT: (outraged) I was carrying ONE bottle! And a ham!"
      - "VIRGIL: (writing) A ham. (beat) Was the ham six thousand dollars, Pratt?"
      - "PRATT: It was a very good ham."
      - "VIRGIL: (closing the ledger slowly) Noted."
    effects: {cover: 5, loyalty: {chr_pratt: -2}}
  - key: b
    label: "\"Paid a debt.\""
    tag: half_truth
    line: "CASH: Paid a debt. Old one. Man taught me something once and never got paid for it."
    reply:
      - "VIRGIL: (very still) Taught you what?"
      - "CASH: Patience."
      - "VIRGIL: (a long look; then, writing) 'Gang funds disbursed to settle a member's personal debt.' I'll deduct it from your share. Your share for the next... (he calculates) ...nineteen years."
      - "PRATT: (low, to Cash, as they walk away) Paid the professor who defrocked you? That's noble, Cash. That's practically a sonnet."
    effects: {cover: -2, honor: 3, flags_set: [shortfall_admitted]}
  - key: c
    label: "Brood."
    tag: deflect
    line: "(CASH stares at the snowy peaks for a long, long time, like a man remembering a war.)"
    reply:
      - "VIRGIL: (waiting) ...Are you going to answer?"
      - "CASH: (still staring) Some debts a man doesn't talk about."
      - "VIRGIL: All debts are talked about, Cash. That's what makes them debts. (He writes a line in the margin, the one he never shows anybody. It is getting to be a long margin.)"
    effects: {}
```

**[After CASH walks away, VIRGIL looks down the slope toward Pickaxe for a long time. Then he takes out
a sheet of company letter paper, the kind he collected at the clerk's window, and writes the date at the
top. Nothing else. Not yet.]**

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash or Pratt arrested in the loud route | Fail: "Mole remembered the F." Restart at Objective 4. |
| The assay office catches fire (furnace kicked twice) | Fail: "Ab urbe combusta." Restart at Objective 4. |
| A company guard is killed | Not a fail. Honor -5 each; Penhallow in Objective 6: "I heard shots. I hope you were *aiming badly*." |
| Pratt is downed | Fail: "No Pratt, no Fiesta Lenny." Restart at Objective 3. |

## Optional and ambient lines
- **PENHALLOW** (if Cash returns to his office before the heist): "Have you practised Pratt? Make him say it to a mirror. Make the mirror say it back." / "I've written a confession, in case. It's in Latin. They'll never read it."
- **MORTIMER MOLE** (if conscious after, systemic encounter in Pickaxe): "Started with an F. I'll remember it. I'll remember it if it kills me." / *(weeks later, suddenly, in the street)* "FESTINA! *(beat)* ...No, that's not it either."
- **PRATT** (riding home): "Fes. Tina. Len. Tay. Fes. Tina. Len. Tay. *(beat)* I'm going to name a horse that."
- **VIRGIL** (sharper camp barks, active while `virgil_suspects >= 2`):
  - "Exact numbers, Cash. You've got a head for exact numbers. Lately."
  - "Nobody in this gang owes anybody back pay. We don't *have* backs. We have *fronts*."
  - "I used to clerk for a bank. You know who knows compound interest? Bankers. And their sons."
  - *(to himself, at the ledger)* "Six thousand four hundred and twelve. And nine cents. *Nine cents.*"
- **CORNY** (private, at the lookout): "Virgil asked me what 'back pay' means, sir. I told him it was a kind of saddle sore. He wrote that down. I don't think he believed it."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Price: heist / word / job | | 0 / +1 / +3 |
| Virgil overhears "back pay" | 0 (flag `virgil_suspects` +1) | |
| Watchword: proper / coughed / knockout / Pratt again | -5 / +2 / +1 / +2 | 0 / 0 / -2 / 0 |
| Safe Habit Check (refined, Pratt inside) | -2 | |
| Count the back pay (refined, Pratt on porch) | -2 | |
| Shortfall: blame Pratt / paid a debt / brood | +5 / -2 / 0 | 0 / +3 / 0 |
| Company guards killed | | -5 each |

## Rewards
- $3,427.91 to the camp ledger.
- **Glory Hole survey plans** (key item; unlocks the scouting route in `ch4_hard_currency` and marks the
  vault on level nine on the map).
- Optional item **Very Good Socks** (from the safe).
- Flags: `penhallow_paid_by_heist` / `penhallow_laughed_at_promise` / `penhallow_peoples_line_job`
  (endings: if `penhallow_peoples_line_job` and the ending is The People's Line, Penhallow is chief
  engineer in the epilogue, correcting the Latin on the company motto), `virgil_suspects` +1, optional
  `vale_magister`.
- Collectible: *Pickaxe Prospect*, "ASSAY OFFICE ROBBED".

## Notes for builders
- "Brummage & Sons" is an original fictional safe maker. Keep it that way.
- The watchword choice is the plot's "Pratt's Latin password is wrong and Cash must 'accidentally' say it
  right". Option d is the secret best outcome for Pratt's arc: he gets the real Latin himself.
- The planning board and the safe dial are reusable systems; this is their first use.
- Wren's socks: Wren is not seen in this mission. The note is signed "H. W."

---

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_mortimer` | Mortimer Mole | night watchman, company assay office | Pickaxe | round, suspicious, loyal to the card in his hand; cannot remember the word | `ch4_dead_latin` |
