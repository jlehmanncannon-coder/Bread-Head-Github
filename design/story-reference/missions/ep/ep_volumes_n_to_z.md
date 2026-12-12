# ep_volumes_n_to_z: Volumes N to Z

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 5 of 10 (new) |
| Giver | Scholar Pratt |
| Start | Pratt's tent, Turnback Hollow; then Harrowgate Lodge, Hickory Hollows (7 km south-east of Second Thoughts) |
| Prerequisites | `ep_second_thoughts` |
| Unlocks | none required; sets `pratt_school` for `ep_last_invitation` |
| Gang present | Pratt, Lettie, Old Wick (who was not invited and is there anyway) |
| Characters | Madame Séverine Lisle, Florian Mercier (Velvet Hand), Deputy Eustace Ormsby (Marshal Service evidence clerk, ledger endings), Odette (Chairman endings) |
| Showcases | social infiltration or stealth (player's choice), a dark-library gunfight among ladders and shelves, a carry-and-escape with eleven very heavy books |
| Length | 18 to 24 minutes |
| Reason to exist | Ties off Pratt (the encyclopaedia, A to M, and his shame at never having schooling), Lettie's secret (she reads beautifully), and Old Wick (a collectible confirmation, never a spoken one). |
| Best laugh | Pratt, refusing a gift of the books: "A gift is charity, Cash. A theft is *education*." |

Ending tags as defined in `ep_second_thoughts`.

## Harrowgate Lodge (by ending)
A timber-and-stone hunting lodge on a bluff over the Hickory River, built by Cornelius Harrowgate II for
shooting parties. Antlers on everything. Its library holds the only complete *Imperial Cyclopaedia of
Useful Knowledge* in the Territory, 24 volumes, green calf, gilt edges. Pratt's crate holds volumes
A to M of a cheap edition, water-stained, missing *Gazelle to Gout*.

| Ending | Who owns the Lodge tonight | Guards |
|---|---|---|
| `[CHAIRMAN+]` / `[CHAIRMAN-]` | Cash (family trust) | his own Lodge staff and two H.T. Railway Police; `[CHAIRMAN-]` adds Odette's orders "no visitors, *especially* the gang" |
| `[COUSIN]` / `[HORSE]` / `[PEOPLE]` | sealed by the Marshal Service as evidence for Thaddeus's trial | four deputies under Deputy Eustace Ormsby (non-lethal: do not kill marshals) |
| `[WALKOUT+L]` | Thaddeus, under investigation; sealed tomorrow | Harrowgate Security, packing the silver to move it before the seal |
| `[WALKOUT-L]` | Thaddeus, in residence for a Board shooting party | Harrowgate Security; Board members asleep in armchairs |

---

## Objectives

### 1. The proposal
**[Pratt's tent. Candle. PRATT sits with volume M open on his knees, at the last page. He reads the
last entry aloud with great care, then closes the book as if closing a coffin.]**
> **PRATT:** "Mythology." *(beat)* That's the end, Cash. Fourteen years. Every evening. A to M. *(he
> places it gently on top of the others)* I have read everything there is to know up to the letter M, and
> after that the world is dark.
> **CASH:** There's a full set at the Lodge.
> **PRATT:** I know. *(he stands)* Green calf. Gilt edges. Twenty-four volumes. Volumes N through Z. *(a
> shaking breath)* I've seen them through the window. Twice. On my birthday.

`[CHAIRMAN+]` / `[CHAIRMAN-]`:
> **CASH:** They're mine. I'll just give them to you.
> **PRATT:** *(horrified, as if slapped)* Give them to me?
> **CASH:** They're my books.
> **PRATT:** A gift is charity, Cash. A theft is *education*. *(beat)* We're robbing your house.
- `[CHAIRMAN-]` add: **PRATT:** "And I don't want anything from you, Your Grace. I want something from
  your *house*. There's a difference and I'll explain it when I get to D. ...I have D. I'll explain it
  now. *Dignity.*"

All other endings:
> **PRATT:** We're going to steal them. For the *betterment of the mind*. And because I've wanted to since
> I was nine.

**[LETTIE leans in the tent flap.]**
> **LETTIE:** I'm coming.
> **PRATT:** Why?
> **LETTIE:** *(shrug)* Like books.
> **PRATT:** *(fond, patronising)* Do you, Lettie? The pictures?
> **LETTIE:** *(long look at Cash; he says nothing)* ...Sure. The pictures.
**[OLD WICK is already sitting on Pratt's cot, boots on, hat on.]**
> **WICK:** —and that's how I got thrown out of that lodge in 'fifty-one. I'll show you the window.

### 2. The way in
**[The Lodge on its bluff at dusk. Lamps in the windows.]**

```choice
id: ep_volumes_n_to_z.approach
prompt: "PRATT: How do we go in? I have prepared three plans and a fourth I'm ashamed of."
witnesses: [chr_pratt, chr_lettie, chr_wick]
options:
  - key: a
    label: "Front door. As a visiting tutor."
    tag: refined
    line: "CASH: Front door. I'm a gentleman calling. You're my tutor. Doctor Pratt."
    reply:
      - "PRATT: (radiant) Doctor Pratt."
      - "CASH: Don't say any Latin."
      - "PRATT: (already composing) Not a syllable. Ex nihilo, nihil fit."
      - "CASH: That's correct."
      - "PRATT: (stunned) It IS? Oh, this is going to be a wonderful evening."
    effects: {flags_set: [lodge_social]}
    goto: social
  - key: b
    label: "Over the roof."
    tag: rough
    line: "CASH: Roof. The library has a skylight."
    reply:
      - "LETTIE: How do you know the library has a skylight?"
      - "CASH: I broke it. Aged nine. Cricket."
      - "WICK: I broke it in 'fifty-one."
    effects: {flags_set: [lodge_stealth]}
    goto: stealth
  - key: c
    label: "Wick's window."
    line: "CASH: Wick. Show us the window."
    reply:
      - "WICK: (leading them around to the kitchen garden with absolute certainty, to a small, painted-shut window behind a rain barrel)"
      - "PRATT: That's a pantry window."
      - "WICK: It was a window in 'fifty-one."
      - "(It opens on the first push. Nobody says anything.)"
    effects: {flags_set: [lodge_wick_window]}
    goto: stealth
```

#### social
- Cash walks up to the door and plays the heir openly. Pratt plays the tutor, flawlessly, for ninety
  seconds, then starts to enjoy it.
- `[CHAIRMAN±]`: the Lodge steward recognises the owner and lets them in at once. **CASH:** "This is my
  tutor." **STEWARD:** "Of course, sir." **PRATT:** *(to the steward, grandly)* "*Carpe per diem.*"
  `[HABIT CHECK: refined (correct him: "Carpe diem.") / rough (let it stand) | trust -2, witnesses: Pratt,
  Lettie]` If refined: **PRATT:** *(through his teeth, smiling)* "We'll discuss your *diem* later."
  - `[CHAIRMAN-]` add: the steward hands Cash a note from Odette: "Sir, you asked me to refuse the gang
    at the Lodge. Do you want me to refuse you?" **CASH:** "Yes." (He keeps going in.)
- Ledger endings: **DEPUTY EUSTACE ORMSBY** at the door with an evidence ledger. "Lodge is sealed. By
  order of Marshal Bligh." Cash's heir act fails ("The Marshal said you'd say that. She said 'tell him no
  in a nice voice'"). Pratt's tutor act *works*: **PRATT:** "I am Doctor Ignatius Pratt, of the Territory
  Board of Education, here to *catalogue the library for the trial*." **ORMSBY:** *(enormously relieved)*
  "Oh thank goodness. Nobody told me how to catalogue a library. Come in. Please. There's so many books."
- `[WALKOUT±]`: Harrowgate Security recognise Cash immediately and draw. Go to **library** loud.

#### stealth
- Lodge interior, two floors and a gallery library. Guards on patrol; antler racks as climbing holds;
  stuffed bears to hide behind (one is not stuffed: it is Barty Finch, who is here on unrelated agency
  business and whispers "Please don't look at me, sir, I'm a bear." He will not explain, and does not
  appear again in this mission).
- Ledger endings: deputies are non-lethal targets only (`honor -10` per deputy killed; Ormsby begs, "I
  have so many *forms*").

### 3. The library
**[The library. Two storeys of shelves, rolling ladders, a gallery, a fire laid but unlit, moonlight
through the skylight. On the long table, in green calf, all twenty-four volumes of the *Imperial
Cyclopaedia*. PRATT stops in the doorway. He takes off his hat.]**
> **PRATT:** *(very quietly)* N.
**[He crosses and lays one hand on volume N as if on a sleeping animal.]**
> **PRATT:** *(opening it at random, reading slowly)* "No... no-men-clat-ure..." *(he stops; the word is
> long; he tries again)* "Nomen... clat..."
**[LETTIE, behind him, looking over his shoulder, without thinking.]**
> **LETTIE:** "Nomenclature. A system of names, as used in a science or art." *(beat; she realises what
> she's done; she keeps going, because she's started, and her voice is beautiful)* "From the Latin
> *nomenclatura*, a calling by name."

**[PRATT turns very slowly. LETTIE does not look away.]**
> **PRATT:** You can read.
> **LETTIE:** Since I was six.
> **PRATT:** *(a long pause)* Better than me.
> **LETTIE:** *(not unkindly)* Yes.
> **PRATT:** *(looking at Cash)* Did you know?
- If Lettie's secret came out to Cash in `ch6_rain_check` (always): **CASH:** "She told me in the rain."
  **PRATT:** *(to Lettie)* "You told *him*." **LETTIE:** "He had a worse secret. It seemed fair."

```choice
id: ep_volumes_n_to_z.lessons
prompt: "PRATT: (to both of them, very stiff) I have been teaching myself for fourteen years. Out of order. Out loud. Badly. In front of people who could read."
witnesses: [chr_pratt, chr_lettie]
options:
  - key: a
    label: "Lettie should teach you."
    tag: kind
    line: "CASH: Lettie should teach you. Not me. I'd correct you. She'll explain."
    reply:
      - "LETTIE: (after a beat) Evenings. After the stew. You read, I listen. I don't laugh."
      - "PRATT: (barely audible) ...Not ever?"
      - "LETTIE: (straight-faced) Not at the Latin. I'll laugh at the Latin."
    effects: {trust: 3, loyalty: {chr_pratt: 2, chr_lettie: 2}, flags_set: [pratt_lettie_lessons, amends_pratt]}
  - key: b
    label: "I'll teach you. Properly."
    tag: refined
    line: "CASH: I'll teach you. Properly. The way I was taught. Every declension."
    reply:
      - "PRATT: (lighting up, then guarded) You'll correct me."
      - "CASH: Every time."
      - "PRATT: (a long breath) Good. Nobody's ever corrected me who wasn't laughing."
    effects: {loyalty: {chr_pratt: 3}, flags_set: [pratt_cash_lessons, amends_pratt]}
  - key: c
    label: "You never needed teaching."
    tag: half_truth
    line: "CASH: You read the encyclopaedia, Pratt. Out of order. Out loud. Badly. In front of people. That's the bravest thing in this gang."
    reply:
      - "PRATT: (blinking hard) That's... not in any volume I've read."
      - "LETTIE: It's under B. Bravery. You'd have got to it."
      - "PRATT: I DID get to it. I just didn't think it was about me."
    effects: {trust: 2, loyalty: {chr_pratt: 2}, honor: 2}
```

### 4. The Velvet Hand
**[A soft click. Rope ladders drop through the skylight. Black-clad figures slide down. On the gallery,
in a velvet cloak, a lantern in one gloved hand: MADAME SÉVERINE LISLE. Beside her, her new lieutenant,
FLORIAN MERCIER, a very handsome man who is very aware of it.]**
> **SÉVERINE:** Darling. You hold a library like a fish knife. *(she looks at the table)* Oh, you're not
> after the illuminated *Harrowgate Bible* in the glass case? *(she looks at the encyclopaedias, then at
> Pratt, then at Cash)* ...You're stealing an *encyclopaedia*.
> **PRATT:** *(drawing himself up)* Volumes N to Z.
> **SÉVERINE:** *(with real tenderness)* Oh, you dear man. *(to Florian)* Take the Bible. Leave them their
> alphabet.
> **FLORIAN:** *(lifting volume P, weighing it)* Madame, the gilt alone—
> **PRATT:** *(drawing a derringer he has never once fired)* *Put down the P.*
- `[WALKOUT±]` / `[CHAIRMAN±]` / social-route ledger endings: the guards burst in at the same moment, and
  the library becomes a three-way fight.

**Gunfight: the library** (dark; Lettie shoots out lanterns to blind the Velvet Hand; rolling ladders
are moving cover; the gallery collapses in sections; books stop bullets: each volume absorbs one shot and
Pratt screams for each one).
- Objective 1: keep volumes N to Z on the table (if one is knocked off it must be carried back; Pratt
  marks each fallen volume by letter: "We've lost Q! Somebody get Q!").
- Objective 2: drive the Velvet Hand off. Florian duels Cash on the gallery with a sword-cane (melee:
  Fontcourt in FOCUS: "Again, young master. The elbow is a gentleman. *His* elbow is not.").
- Wick, at the fireplace, fights with a poker and is excellent.
- Ledger endings: deputies are non-lethal only; the Velvet Hand and Harrowgate Security are not.

**Barks.**
- **PRATT:** "Not the S! Not the S! I've waited my whole life for S!" / "*Veni, vidi, VAMOOSE*, you velvet hooligans!"
- **LETTIE:** "Lantern on the gallery. Gone. Forty-four to forty-three."
- **SÉVERINE** *(from the dark, delighted)*: "You've got a reader! How *charming*! Darling, she shoots *and* reads? I'll double whatever he pays her."
- **WICK:** "I knew your father, son!" *(to Florian, while hitting him with a poker)*
- **FLORIAN:** "Not the face! Madame, he's going for the face!" **SÉVERINE:** "*Everyone* goes for the face, Florian. It's your best feature."

**Resolution:** Séverine, cornered, laughs, bows, and leaves the way she came, with the Bible or
without it (the player may shoot the rope; she drops the Bible into Lettie's arms and blows a kiss).
> **SÉVERINE:** Next time, darling, steal something with *resale*.

### 5. W
**[After the fight. Moonlight. The books on the table. PRATT, alone, opens volume W, looking for
"Wisdom". His finger runs down the page and stops on a different entry. He reads it silently. His face
changes. He looks across the library at OLD WICK, who is asleep in a wing chair under a painting.]**
**[CLOSE on the painting: *The Founding Survey of the Harrowgate Line, 1851.* A young Cornelius
Harrowgate I with a theodolite. Beside him, holding the surveyor's chain and grinning, a young man with
both ears and a familiar hat.]**
> **PRATT:** *(closing volume W, very gently)* ...I'll read that one later.
- The entry and the painting are **collectibles**, never discussed in dialogue (bible: Wick's stories
  are confirmed only by collectibles). The entry, readable in the collectibles menu, is one line:
  *WICK, OLD. Frontiersman. See: everything.*
- Wick, waking, to Cash, looking at the painting: **WICK:** "I knew your grandfather." **CASH:** *(a long
  look at the painting)* "...I believe you." **WICK:** "Bad hat. Good teeth. *(beat)* Runs in the family."

### 6. Getting eleven books home
- Escape carrying volumes N to Z (11 volumes, 3.5 kg each) to the horses. Each character can carry
  some; carrying slows you; you can't shoot while carrying more than two. Remaining guards and Velvet
  Hand stragglers in the grounds.
- **Biscuit** refuses to carry books (her saddlebags are for papers, apparently). Wick's mule carries four
  without complaint.

### 7. The school
**[Back at camp. The cheap A to M on one side. The green calf N to Z on the other. PRATT stands between
them, a man with an alphabet.]**

```choice
id: ep_volumes_n_to_z.the_books
prompt: "PRATT: What do I do with them? I've wanted them so long I never planned past having them."
witnesses: [chr_pratt, chr_lettie]
options:
  - key: a
    label: "Start a school."
    tag: kind
    line: "CASH: Start a school. A to Z. For anybody who never got one."
    reply:
      - "PRATT: (slowly) Pratt's Academy."
      - "LETTIE: Of Useful Knowledge."
      - "PRATT: (overwhelmed) Of Useful Knowledge. And Latin. Some of it correct."
    effects: {honor: 3, trust: 2, flags_set: [pratt_school_academy]}
  - key: b
    label: "Read them. All of them."
    line: "CASH: Read them. N to Z. Then tell me what happens."
    reply:
      - "PRATT: (opening N, sitting down on the spot, already reading) Nomenclature. A system of names. (beat) Lettie, how do you say the next one?"
      - "LETTIE: (sitting down beside him) Sound it out."
    effects: {loyalty: {chr_pratt: 2}, flags_set: [pratt_reads_on]}
  - key: c
    label: "Give them back."
    tag: refined
    line: "CASH: Read them, then give them back. Properly. With a note."
    reply:
      - "PRATT: (aghast) RETURN them?"
      - "CASH: The best thieves leave a receipt."
      - "PRATT: (thinking) ...Step Four. (he is already composing the note, in Latin, which Cash will correct)"
    effects: {honor: 5, flags_set: [pratt_returns_books]}
```

Pratt's tie-off, by ending (shown in the closing cutscene and in `ep_last_invitation`):
- `[PEOPLE]` the school is a converted passenger car on the People's Line: *PRATT'S TRAVELLING ACADEMY.
  SCHOLARS RIDE FREE. HORSES ALSO RIDE FREE BUT ARE NOT GRADED.*
- `[CHAIRMAN+]` the school opens in the Second Thoughts station building, which Cash closes to trains on
  Wednesdays for it. Odette teaches the arithmetic class.
- `[CHAIRMAN-]` Pratt opens his school with Lettie in Sorrow's Hollow and refuses Cash's donation. If
  `amends_pratt`, he accepts one thing: "Teach the Latin. Wednesdays. *Wear something cheap.*"
- `[COUSIN]` / `[HORSE]` Winnie gives the school the Lodge itself, once the trial is done. `[HORSE]`: the
  deed is co-signed with a hoofprint.
- `[WALKOUT±]` the school is a tent behind Granny Sorrow's still. Moonshiners' children learn N to Z.
  Granny teaches "Decisions You Regret" on Fridays.
- **Mission complete.** Text: *A to Z.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| More than four volumes destroyed (shot after their one-hit absorb, or burned) | Fail: "The world goes dark after M again." Restart at Objective 4. |
| A deputy killed (ledger endings) | Not a fail; honor -10 and Bligh adds a count in `ep_due_process`. |
| Pratt downed | Fail: "Pratt died for the letter S. He'd have wanted it to be the letter Q." Restart at Objective 4. |
| Cash downed | Standard. |

## Optional and ambient lines
- **ORMSBY** *(if spared, at the end, cataloguing what's left)*: "So that's... twenty-four minus eleven... I'll put 'borrowed by a doctor'."
- **PRATT** *(carrying books)*: "*Nunc est bibendum*. That means now is the time to read. Don't correct me, Cash, I'm happy."
- **WICK** *(in the trophy room, to a stuffed elk)*: "I knew your father." *(beat)* "Bad antlers."
- **LETTIE** *(at camp, later, reading aloud to Pratt; ambient, repeats with new entries each night)*: "Nebula. Neptune. Nerve..." **PRATT:** "Slower. Slower. Let me *have* Neptune."
- **ODETTE** *(Chairman endings, a day later)*: "Sir, the Lodge reports a burglary. Eleven volumes taken, a Bible attempted, a bear disturbed. The Lodge asks if you wish to press charges." **CASH:** "Against whom?" **ODETTE:** *(glancing at his ink-stained gloves)* "...I'll say 'persons unknown'."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Pratt's Latin (social route, refined) | -2 | |
| Lessons: Lettie / Cash / never needed | +3 / 0 / +2 | 0 / 0 / +2 |
| Deputy killed (ledger endings) | | -10 each |
| Books: school / read / return | +2 / 0 / 0 | +3 / 0 / +5 |

## Rewards
- Collectibles: *The Founding Survey, 1851* (painting, photographed by Tilley if the player brings him)
  and *Imperial Cyclopaedia*, vol. W, entry "Wick, Old".
- **Pratt's Academy** (camp upgrade or Second Thoughts building, by ending): reading lessons for NPC
  children raise the town's honor-reaction; Pratt's camp barks now use correct Latin 30% of the time.
- **Florian's Sword-Cane** (melee weapon) if the duel was won.

## Notes for builders
- Each encyclopaedia volume is a physics prop with 3.5 kg mass and one-hit bullet absorption, then it
  becomes a "damaged" prop (pages flutter); a second hit destroys it.
- Barty's bear cameo is a single interactable; looking at him for 3 s plays his line and he turns his
  head away very slowly.
