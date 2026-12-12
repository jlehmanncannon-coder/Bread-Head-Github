# ch7_stop_press: Stop Press

| Field | Value |
|---|---|
| Chapter | 7, new mission (slots after `ch7_never_nap`, before `ch7_the_courthouse`) |
| Giver | Lettie (brought in by Mr. Ambrose Tilley, the photographer) |
| Start | Printing House Row, the *Terminus Clarion* building, 1 a.m. |
| Prerequisites | `ch7_never_nap` |
| Unlocks | `ch7_the_courthouse` |
| Gang on the job | Lettie, Cash; Pip and Nell outside with a delivery wagon |
| Teaches / showcases | rooftop entry, newsroom stealth, the **typesetting minigame** (setting a headline backwards in lead type), a darkroom retrieval, a gunfight inside a running press hall (moving machinery, paper-web curtains, ink), a wagon chase with newspaper bundles, city wanted |
| Length | 25 to 32 minutes |
| Reason to exist | Thaddeus has had the morning edition typeset *before* the trial: "HEIR A FELON: CONVICTED IN ABSENTIA". The proof that the verdict was written first is in the composing room. It is also Lettie's mission: the woman who hid that she could read gets her words on a front page. |
| Best laugh | **LEDBETTER:** "The *Clarion* has never printed a correction. We print the news before it happens. That way it can't be wrong." |

**State note:** see `ch7_odds_on` (Recognition, Trust). Here Recognition is "the newsroom's
attention": reporters notice faces for a living.

## Location: the Terminus Clarion
Owned by the H.T. (bible 5.2). Five floors on Printing House Row. A clock tower with the paper's
masthead lit in gas. From the top down:
- **Roof:** the clock tower, a skylight over the newsroom.
- **Fourth floor, the newsroom:** forty desks, spikes of copy, a pneumatic tube to the composing
  room, the night editor's glass box.
- **Third floor, the composing room:** type cases (upper case drawers above, lower case below),
  composing stones (steel-topped tables), the finished page formes locked in iron frames.
- **Third floor rear, the darkroom.**
- **Ground and basement, the press hall:** two great rotary presses, three storeys of iron, paper
  webs threading at speed from reels the size of a cart. Ink vats. A reel crane. A chute to the
  delivery dock on Ink Lane.

---

## Opening (cutscene, the Imperial Opera House, midnight)

**[The stage door on Chandlery Lane bangs. MR. AMBROSE TILLEY comes in out of the rain, camera case
clutched to his chest, distraught. LETTIE is reading by lantern. Since `ch6_rain_check`, she reads in front of
people.]**

> **TILLEY:** They bought my plate! The *Clarion*! The one of you in evening dress, at the train, with the soup! I thought they wanted it for the society page. Mr. Calloway, they've put it next to your *wanted poster*.
> **LETTIE:** *(not looking up)* What's the headline?
> **TILLEY:** I don't know. I couldn't read it. It was backwards.
> **LETTIE:** *(closing her book)* Type's always backwards. *(She stands, and for once she's the one with the plan.)* If the page is set, it's in the composing room. If it's in the composing room, it's evidence. And if it's evidence, I can read it.
> **CASH:** Lettie.
> **LETTIE:** You're coming. You're the lookout. I'm the one who can read.
> **CASH:** I can read.
> **LETTIE:** *(a beat; then, with enormous satisfaction)* Not like *I* can.

---

## Objectives

### 1. Over the roofs
- Ride to Printing House Row. Nell parks a borrowed *Clarion* delivery wagon on Ink Lane ("It's not
  stolen. It's *pre-delivered*.") with Pip as a newsboy.
- Climb from the bindery next door to the clock tower (traversal: drainpipe, cornice, the
  masthead's iron letters, which you climb across: C-L-A-R-I-O-N). Lettie climbs better than Cash
  and says so.
- **[HABIT CHECK: drop through the skylight / open the skylight's latch and lower yourself like a
  gentleman | Recognition +5]**. Refined (default): Cash opens the latch with a pocketknife and
  hangs by his fingertips at full length before dropping, like a boy who was taught to dismount.
  Lettie, who just dropped through: "We're *robbing* it, Cash."

### 2. The newsroom (stealth)
**[Half the desks are empty. Night reporters snore on their arms. A copy boy carries a spike. In the
glass box, CYRUS LEDBETTER, night editor: waistcoat, eyeshade, a pencil behind each ear, a cigar he
doesn't light because he's too busy being satisfied.]**

- Stealth across the floor to the composing-room stair. Cover: desks, filing cabinets, a wall of
  bound volumes. Sleeping reporters can be stepped past; a woken one asks "Is that the morning
  proofs?" and Lettie answers "Yes" with such authority he goes back to sleep.
- **Overheard (Ledbetter, on the speaking tube to the press hall):**
  > **LEDBETTER:** Lock up the special. Twenty thousand copies. On the street by six, on the jury's breakfast tables by seven. *(beat, smug)* The *Clarion* has never printed a correction. We print the news before it happens. That way it can't be wrong.
- **MAUDE PENROSE**, the *Clarion*'s crime reporter, is at her desk, awake. She was told to go home
  at ten. She sees them. She does not raise the alarm. She picks up her notebook.
  > **MAUDE:** You're not the morning proofs.
  > **LETTIE:** No.
  > **MAUDE:** *(looking at Cash, blinking once)* And you're not in evening dress. Shame. You look better in the photograph.
  > **CASH:** Miss—
  > **MAUDE:** Penrose. Crime. Eleven years. I've filed four stories on the Harrowgate heir; they printed none of them. I want a fifth. *(She stands.)* The forme's on stone three. Ledbetter checks it at half past. You've got twenty minutes and you owe me an interview.

```choice
id: ch7_stop_press.maude
prompt: "MAUDE: Do we have a deal?"
witnesses: [chr_lettie]
options:
  - key: a
    label: "Deal. The whole story."
    tag: confess
    line: "CASH: You'll get it. All of it. After the roll."
    reply:
      - "MAUDE: (writing 'all of it' and underlining it) Nobody ever says all of it."
      - "LETTIE: He does now. It took him five years."
    effects: {trust: 2, flags_set: [maude_whole_story]}
  - key: b
    label: "Deal. Some of it."
    line: "CASH: Some of it. The parts that are mine to tell."
    reply:
      - "MAUDE: (considering) That's the most honest 'no' I've had this year. Deal."
    effects: {flags_set: [maude_some_story]}
  - key: c
    label: "Interview Lettie."
    tag: kind
    line: "CASH: Don't interview me. Interview her."
    reply:
      - "MAUDE: (looking at Lettie properly for the first time) Why?"
      - "CASH: She's the one who's going to write your headline."
      - "LETTIE: (very still) ...Cash."
      - "MAUDE: (turning a fresh page, to Lettie) Name?"
      - "LETTIE: (after a moment, clearly) Lettie Crane. C-R-A-N-E."
    effects: {trust: 5, flags_set: [maude_lettie_story]}
```

### 3. The composing room (typesetting minigame)
**[Third floor. Gaslight on type cases. On composing stone three, locked in an iron chase: the
front page, reversed. Lettie reads it upside-down and backwards without moving her lips.]**

> **LETTIE:** *(reading)* "HEIR A FELON. Cornelius Harrowgate IV Convicted In Absentia On Fourteen Counts. Judge Stroud: 'Article Twelve Applies.'" *(beat)* It's dated the day after tomorrow.
> **CASH:** The trial's tomorrow.
> **LETTIE:** Then they've written the verdict before the judge has. *(touches the reversed type of Tilley's photograph block)* And here's you with the soup.

**[FERGUS KELL, the night compositor, seventy, ink to the elbow, steps out from behind a case with a
composing stick in his hand. He has been watching for some time.]**

> **FERGUS:** If you're going to change it, miss, change it right. I've set forty years of that rag. I've never once set a thing I believed.

**Mechanic: setting type.** Lettie sets a replacement headline in the composing stick, letter by
letter, picking sorts from the case. The type is **mirror-image**: the on-screen letters are
reversed and the player picks the correct sort from a cluttered drawer under a timer (Ledbetter's
half-past check). The trap letters: **b/d** and **p/q**, which look alike reversed. Fergus calls
hints. Cash's job (`[SWITCH]` between them): keep Ledbetter's copy boy off the stair (stealth, or
a distraction: send a canister up the pneumatic tube with something in it).

> **FERGUS:** Mind your p's and q's, miss. They look the same backwards. That's where the saying comes from.
> **LETTIE:** I know where the saying comes from.
> **FERGUS:** *(pleased)* Course you do.

- **[HABIT CHECK: let Lettie set it / point out the house typeface | Recognition +5]**: Cash
  recognises the headline type as *Harrowgate Roman*, cut for his christening programme. Refined
  (default): "That's Harrowgate Roman. They cut it for my christening." Fergus: "...They did. I set
  the programme. You were very small, sir, in fourteen-point." Lettie: "Stop talking about yourself
  while I'm working."

The headline is chosen here (sets what the city reads at six):

```choice
id: ch7_stop_press.headline
prompt: "LETTIE: What do we tell them?"
witnesses: [chr_lettie]
options:
  - key: a
    label: "The truth."
    tag: kind
    line: "CASH: The truth. Just print what they did."
    reply:
      - "LETTIE: (setting) 'VERDICT WRITTEN BEFORE TRIAL. CLARION HOLDS PROOF.'"
      - "FERGUS: (reading it in the stick, nodding slowly) That one I believe."
    effects: {honor: 5, flags_set: [headline_truth]}
  - key: b
    label: "Something that helps."
    line: "CASH: Something that keeps the court guessing."
    reply:
      - "LETTIE: (setting) 'HEIR SIGHTED IN THREE PLACES AT ONCE. EXPERTS: \"A REFLECTION.\"'"
      - "FERGUS: That's a *Clarion* headline. They'll never know it isn't theirs."
    effects: {flags_set: [headline_confuse]}
  - key: c
    label: "Lettie writes it."
    tag: kind
    line: "CASH: You write it. You're the one who can read."
    reply:
      - "LETTIE: (a long moment; then she sets, fast, without asking Fergus for a single sort)"
      - "LETTIE: 'THE GRIM PARTICULARS: A LIST THE RAILROAD WILL ONE DAY HAVE TO ANSWER FOR.' (beat) And underneath, the farms. Thorne's Crossing first."
      - "FERGUS: (reading it twice) Byline, miss?"
      - "LETTIE: (setting four more letters, then stopping) ...L. Crane."
    effects: {trust: 10, honor: 2, flags_set: [headline_lettie, lettie_byline]}
```

- The original forme (the *convicted* page) is lifted out of the chase in one piece: it weighs 23 kg.
  Lettie carries Tilley's block; Cash carries the forme. **Carry mode:** no two-handed weapons,
  sprint disabled; the forme blocks one bullet from the front (it's lead).

### 4. The darkroom
Optional, strongly signposted: Tilley's **glass plate** (the evening-dress photograph) is in the
darkroom under a red lamp. Retrieve it without opening the door to the light (a short "door
discipline" puzzle: close the outer door before the inner). Tilley's plate is a key item (he'll
want it back; he'll get it, signed).

### 5. Stop the press (gunfight in the press hall)
Ledbetter checks stone three. Finds it empty. He pulls the alarm cord, then taps three words on the private wire to the
Ironside depot: *"CLARION. NOW. ALL."*

If `false_itinerary`: the Ironside squad is half strength and arrives two minutes late ("He said
*tomorrow*. Rake said *tomorrow*.").

**[The press hall. Both rotary presses are running the first edition of the ordinary paper. The
roar is total. CORMAC HENNESSY, the head pressman, a barrel of a man in a paper hat, refuses to
stop them.]**

> **CORMAC:** *(shouting, without turning)* The press stops for NOBODY! Not for fire, not for flood, not for the Chairman, not for you!
> **CASH:** There are men with rifles coming!
> **CORMAC:** THEY CAN WAIT FOR THE EDITION LIKE EVERYBODY ELSE!

**Arena: the press hall, 50 x 30 m, two presses as island cover, a gallery round three sides.**
- **Paper webs**: the moving sheet threads between rollers. Shooting a web tears it: a curtain of
  loose newsprint billows for 5 s (blocks sightlines both ways). Each press has four webs.
- **Ink vats**: shooting a vat sprays black ink across a 3 m cone; enemies in it are blinded 3 s,
  and are visibly inked for the rest of the fight (they're easier to see).
- **The reel crane**: a 600 kg reel of newsprint on a chain. Shoot the hook to drop it; it rolls
  across the floor along the slope to the chute, flattening anything in its path.
- **The presses themselves** are hard cover and **crush hazards**: getting knocked into the
  rollers is death for anyone (player included; builders: telegraph it with a red guard rail).
- **Ironside:** riflemen on the gallery, a shotgun pair pushing on the floor, an iron-coat who
  walks straight down the centre aisle through torn paper. The **forme** still has to be carried:
  Cash can set it down (it stays where dropped) and pick it up again.
- **Cormac** keeps running the press through the whole fight, feeding paper, shouting the edition
  number. If an Ironside man shoots a press, Cormac fights him with an ink roller (ally; one-time
  knockdown).
- **Lettie** fights from the gallery with her rifle (Courtesy Rounds if issued in `ch7_never_nap`).

**Barks.**
- **LETTIE:** "Gallery's mine. Floor's yours. Forty-five to forty-four." / "That's not a cross wind, it's *paper*!"
- **CORMAC:** "Edition two! EDITION TWO! Somebody hand me a reel!"
- **FERGUS** (on the stair, holding a stick of type like a knife): "I've got a full sentence here and I'm not afraid to use it!"
- **IRONSIDE:** "I can't see! I can't— is that *ink*?" / "He's carrying a *page*! Shoot the page!" / "The roller's got my coat! THE ROLLER'S GOT MY—"

### 6. Down the chute
Exit through the delivery chute: a polished wooden slide to the Ink Lane dock, used for bundles.
Cash slides down it holding a 23 kg forme. Lettie slides down after him, reading the morning edition.

### 7. The delivery run (wagon chase)
**[NELL on the wagon box, reins in her teeth. PIP in a newsboy's cap on the bundles. Behind them,
three Ironside riders and a constabulary wagon with a bell.]**

- On-rails wagon chase through the market streets at dawn. Cash and Lettie fire from the back. Pip
  throws newspaper bundles (`[THROW]`, a one-button stagger projectile, 8 bundles) at riders'
  horses' feet. City constables join if any shot is fired near the Flower Market (wanted +1).
- Nell takes the bridge to Tallow Basin. Ironside break off at the bridge: the Bottomfeeders are on
  the water underneath, and Ophelia has a reputation.
- **Wanted resolution:** if the city wanted level is above 2, the chase extends one leg through the
  canal towpaths. Builders: the city's constabulary arrests; Ironside kills. Players should feel it.

### 8. Six o'clock
**[Dawn. Tallow Basin; the wagon is on a Bottomfeeder flatboat under a tarpaulin. On the quay, the
newsboy TOBY MAPES, nine, built for distance, every sentence a headline.]**

> **TOBY:** *CLARION!* *(reads whichever headline was set)*
> - (`headline_truth`): "VERDICT WRITTEN BEFORE TRIAL! CLARION HOLDS PROOF! CLARION DOESN'T KNOW IT HOLDS PROOF!"
> - (`headline_confuse`): "HEIR IN THREE PLACES AT ONCE! EXPERTS SAY 'REFLECTION'! EXPERTS SAY 'HOAX'! EXPERTS SAY 'REFLECTION OF A HOAX'!"
> - (`headline_lettie`): "A LIST THE RAILROAD WILL ONE DAY HAVE TO ANSWER FOR! BY L. CRANE! WHO'S L. CRANE? NOBODY KNOWS! READ ALL ABOUT HER!"

**[LETTIE buys a copy. She pays for it. She reads her own name, or the words she chose, for a long
time. CASH doesn't say anything. It's the right thing not to say.]**

> **LETTIE:** *(finally)* My pa said reading was putting on airs.
> **CASH:** Your pa never read that.
> **LETTIE:** *(folding it into her coat, by her heart, where she keeps the hat-band tally)* No. He didn't.

**Mission complete.**

---

## Fail conditions
- Cash or Lettie killed.
- The forme destroyed (it can't be; it's lead. It can be left behind: if the player exits without
  it, `clarion_proof` is not set, and Maude delivers a proof print she pulled herself to Bligh in
  `ch7_the_courthouse` instead; weaker evidence, same mission).
- Crushed in a press: death; checkpoint at the start of Objective 5.

## Optional and ambient lines
- **SLEEPING REPORTER** (woken): "Is it the morning proofs?" **LETTIE:** "Yes." **REPORTER:** "Mm. Spell 'Harrowgate' right this time." *(asleep)*
- **LEDBETTER** (searching the newsroom): "Somebody has stolen the *future*! Do you know what the future *costs*?"
- **FERGUS** (if the player picks up a random sort): "That's an ampersand, sir. Treat it with respect. It's doing the work of a whole word."
- **CORMAC** (after the fight, to Cash): "Good edition, that. Bit loud."
- **MAUDE** (on the quay at dawn, notebook): "I'll want that interview by the end of the week, Mr. Harrowgate. Whatever you are by the end of the week."
- **TILLEY** (receiving his plate, signed by Cash on the back in grease pencil): "You signed it 'Calloway'." **CASH:** "That's who's in it."

## Cover / honor
| Event | Trust | Honor | Recognition |
|---|---|---|---|
| Skylight Habit Check (refined) | | | +5 |
| Maude: whole / some / interview Lettie | +2 / 0 / +5 | | |
| Typeface Habit Check (refined) | | | +5 |
| Headline: truth / confuse / Lettie | 0 / 0 / +10 | +5 / 0 / +2 | |
| Hitting a civilian (pressmen, newsboys) | | -10 | |
| No-kill press hall | | +5 | |

## Rewards
- **The Clarion forme** (key item, `clarion_proof`): in `ch7_the_courthouse`, adds one dialogue
  option to the Stroud choice: *object on the grounds that the newspaper has already reported the
  verdict*. Stroud: "...Has it? *(reading)* It has. In *Harrowgate Roman*. That is *very* irregular."
  Optional; no change to that mission's structure.
- **Tilley's plate** (collectible; ends the evening-dress photograph threat for good).
- **Morning edition** (collectible newspaper, one of three headlines).
- `lettie_byline`: Lettie's epilogue scene opens with her at a writing desk, which nobody comments
  on.

## Notes for builders
- Typesetting: 20 to 34 characters depending on headline; time budget 90 s plus 2 s per
  character; each wrong sort costs 2 s. b/d/p/q traps appear in a dedicated "confusables" tray.
  Accessibility option: show letters un-mirrored.
- The press hall is loud. Dialogue in Objective 5 is shouted and subtitled; the sound mix should
  duck gunfire under the presses so the press roar is the music.
- Newspaper bundles: 3 kg physics props, staggering a horse on a hit to the legs (not the rider).
