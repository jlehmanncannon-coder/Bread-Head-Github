# ch7_roll_call: Roll Call

★ **SET PIECE: the Convention finale.**

| Field | Value |
|---|---|
| Chapter | 7, mission 9 of 10 in plot.md order |
| Giver | none |
| Start | The Palace of Progress, Convention floor, 5:31 PM (straight on from `ch7_through_the_wall`) |
| Prerequisites | `ch7_through_the_wall` |
| Unlocks | `ch7_the_ride` (with the `ending` flag set) |
| Present | the whole gang; the Board (all seven) and Thaddeus; Winnie; Honoria (in the Harrowgate box); Mrs. Plunkett, Wren, Mabel and the Lasso Brigade, Mr. Quiet, Barty; Grisewood; Old Wick; Coldwell and the last of Ironside; Marshal Bligh and Deputy Gage (see conditions); Virgil (if `virgil_fate == 'spared'`); Clementine (see conditions); four hundred delegates; the press; the bookmakers |
| Teaches / showcases | the final gunfight among the display locomotives; the **turntable duel** (FOCUS, a rotating arena, the setting sun as a weapon); the **Last Word** (the Board votes for whoever spoke last); **the choice** (bible Section 7) |
| Length | 30 to 45 minutes, plus the ending scene (4 to 8 minutes) |
| Reason to exist | The roll call. Every system in the game has pointed here: Trust, honor, the Ledger, Virgil, Clementine, Biscuit's bond, the oath at the courthouse. The player answers one word, or doesn't. |
| Best laugh | Mrs. Plunkett, as Cash, filthy, bleeding and hatless, steps off the engine: "Four minutes to spare. Somebody find him a cravat." |

## Location: the Palace of Progress
- **The nave:** 220 m long, iron columns, a glass vault 40 m high, lit gold. Through the new hole in the
  east wall, the setting sun comes in low and horizontal.
- **The Hall of Engines:** down both sides of the nave, twelve display locomotives of the nation's
  railroads on short lengths of track, each with velvet ropes and a placard. They are cover, high ground
  and climbing frames:
  | Engine | Railroad | Play note |
  |---|---|---|
  | *Northern Matron* | Northern Lakes & Lumber | a snow-plough pilot; good cover |
  | *Tidewater Belle* | Southern Tidewater Line | low, long; a rooftop run |
  | *Little Persistence* | Coastal & Interior | tiny; Ironside hide behind it and are seen |
  | *Hon. Mr. Speedwell* | Western Grand Trunk | has a working whistle; shoot the cord to stun nearby AI |
  | *Iron Sovereign* | H.T. (just arrived) | the gang's base, steaming, east end |
  | *The Founder* | H.T. | Cornelius I's first engine, on the **turntable** in the centre of the floor |
- **The turntable:** 30 m across, set flush in the floor, iron deck, a pit 2 m deep round its edge. It
  rotates the *Founder* a full turn every quarter hour by Exposition schedule, worked from a little hut
  by **Ned Gorse**, the H.T. turntable man.
- **The floor:** forty long tables of delegates in evening dress, a seating chart on an easel the size of
  a barn door (Mrs. Marchbanks's), a bandstand with the Exposition band under **Bandmaster Octavius Hume**.
- **The dais:** west end. The Board's long table, the Chairman's empty seat, the **roll book** on a
  lectern. Over the dais: a full-length portrait of **Cornelius Harrowgate III**, in a grey frock coat,
  holding a memorandum.
- **The galleries:** the Harrowgate box (Honoria; Grisewood standing behind her chair), the press
  gallery, and the public gallery where the bookmakers are.

## Conditions this mission reads
| Variable | Source | Effect here |
|---|---|---|
| `ledger_delivered` | `ch6_bligh`, `ch7_the_courthouse` | Bligh comes with a warrant; Thaddeus is arrested after the gavel; Cousin and People's Line endings are offered |
| `trust` | Chapters 5 to 7 | People's Line (>= 70); Cousin reaction tiers; who stands where |
| `honor` | whole game | Chairman variant; People's Line (>= 30); the Horse (>= 0) |
| `horse_bond_biscuit` | horse system | the Horse ending if `== max` |
| `virgil_fate` | `ch6_settling_accounts` | `spared`: Virgil testifies. `to_bligh`: Virgil in Bligh's custody, in irons, testifies too. `killed`: an empty chair, one line. |
| `romance_clementine` | `ch2_clementine` and later | `true`: at his side; `'business'`: in the gallery with a bounty form; `false`: absent |
| `sworn_to_chair` | `ch7_the_courthouse` | silence at the roll does not produce the Walk-Out |
| `stroud_thrilled` | `ch7_the_courthouse` | Stroud rules Thaddeus's motion to adjourn out of order at once (skips the Last Word) |
| `promised_bligh` | `ch7_the_courthouse` | Bligh's last line to Cash changes |
| `kept_luggage_tag` | `ch7_the_courthouse` | Cash produces the CALLOWAY tag at the Chair |
| `wall_nell` / `wall_goldie` | `ch7_through_the_wall` | opening AI penalty / extra cover |
| `mile40_friendly` | `ch1_wages_of_sin` | Brennan's men arrive through the hole in Phase 1 |

---

## Phase 1: Among the engines (5:31 to 5:43)

**[Brick dust settling. The band, stopped mid-bar. COLDWELL on the turntable gantry, revolver up. Grey coats
rising from behind every display engine. Four hundred delegates standing very still.]**

> **COLDWELL:** *(not shouting; he never shouts)* Nobody in this room is in danger except one man. Sit down and you'll be home for supper.
> **MRS. PLUNKETT:** *(from her table, not rising, consulting her watch)* Mr. Coldwell. You are in a room full of my clients. Every railroad in this hall retains my agency for something. If one of them is so much as *creased*, I will invoice Ironside Protective Services until it is a *word*.
> **COLDWELL:** Plunkett sends invitations.
> **MRS. PLUNKETT:** *(closing the watch)* And tonight, Mr. Coldwell, I have *sent* them. *(She raises one gloved finger.)*

**[From the galleries, the bandstand, under the tables, from inside a display engine's smokebox: dove
grey. Every Plunkett agent in the Territory, ropes in hand. MABEL stands on a table.]**

> **MABEL:** Tonight's theme, everybody, is *Homecoming*! Ropes! We are lassoing the *gentlemen in grey*! *Not* the delegates! We are not doing the delegates again!

- **The fight.** ~24 Ironside among the display engines, in three groups (east aisle, west aisle, the
  turntable gantry). The gang fights from the *Iron Sovereign* and pushes west. Plunkett teams lasso and
  net Ironside who break cover (non-lethal; they cannot be hit by Ironside fire, which "bounces off their
  professionalism": builders, agents are invulnerable here and do not count as civilians).
- **Civilians:** delegates under the tables. Shooting near the tables costs honor per systems; two tables
  (the Board's and the bandstand) are scripted hazards to protect.
- `wall_nell`: Ironside open with 50% accuracy for 5 s (dust). `wall_goldie`: the mural's fallen sunrise
  frame is full cover in the east aisle.
- **Mile 40** (if `mile40_friendly`): 60 s in, Brennan and his crew come through the hole in the wall
  with spike mauls, "laying track" across the east aisle with Exposition benches.
- **The band plays on.** Hume, seeing that nobody has told him to stop, raises his baton.
  > **HUME:** Gentlemen. The Harrowgate Quadrille. *From the top.*
  - The Quadrille plays under the whole fight. Cash hums it without meaning to.
  > **LETTIE:** *(firing from the Sovereign's cab)* You're humming.
  > **CASH:** I'm not.
  > **LETTIE:** You're humming *in time*.

**Barks: the Board** (each from wherever they're sheltering)
- **OGILVY** *(asleep in his chair at the Board table, untouched, as bullets pass)*: "Mm? Aye. Aye. Whatever he said."
- **FITZWALTER-VANE** *(standing on his chair, twirling his moustache, unarmed)*: "I have commanded men! *(a bullet takes his hat)* I have commanded them *elsewhere*!"
- **PENNYWHISTLE** *(eleven pugs loose on the floor)*: "Lancelot! Gawain! *Galahad*, come back, that man is *shooting*!"
- **BRASSINGTON** *(under the Board table with the cash box)*: "Moving on to item one: me. Item two: also me, under here."
- **STROUD** *(at the lectern, gavelling at bullets)*: "Order! Order! I'll have order or I'll have *lunch*! *(beat)* Or supper. It's late. I'll have supper."
- **MARCHBANKS** *(physically defending her seating chart easel with a fire poker)*: "Not the *chart*! Four months! *Four months!* Shoot the bishop, he's in the wrong seat anyway!"
- **QUINCE** *(checking his pocket watch, to Winnie under the table)*: "The 5:40 Exhibition shuttle is late, Miss Harrowgate. It's never late. *(looks at the hole in the wall)* ...Ah. It's been *replaced*."

**Barks: delegates and gallery**
- **SYLVESTER WHITCOMBE-THROSSELL** (Northern Lakes & Lumber): "This happened at the Lumber Convention in '81! Nobody had the *nerve* to bring an engine *indoors*!"
- **LEONORA SALLOW-BRIGHT** (Southern Tidewater): "My *Belle*! They're standing on my *Belle*! Young man, get *off* my *Belle*! *(Cash vaults across it)* ...Thank you. Nice line."
- **THE HON. GODFREY DAGWORTH** (Coastal & Interior): "I say, is this the *keynote*?"
- **SOLOMON TATE** (bookmaker, public gallery, with a chalkboard): "Nine to one he shows! *(watching the engine)* ...Eight to one. Seven. I'm closing the *book*, I'm closing it, *put your money away*!"
- **BEATRIX LOWELL** (*Clarion* reporter, press gallery, writing fast): "'Heir arrives by wall.' No. 'Heir arrives, wall does not survive.' No. *(beat)* 'HEIR APPEARS.' Just that. Big as it goes."

**Barks: the gang** (Phase 1)
- **CAPTAIN:** "Push west, children! To the dais! Step Thirteen! *(beat)* Fourteen. I'm calling this one Fourteen."
- **HEN:** "Turntable gantry, three. One's Coldwell. Leave him. He wants to be left."
- **GOLDIE:** "Can I blow up an engine? A *small* one? *(Little Persistence)* That one's practically *asking*." **CASH:** "No." **GOLDIE:** "*Practically.*"
- **DEE:** *(behind a buffet with her shotgun)* "Who made this? *(tasting the consommé mid-fight)* This is a stew pretending to be soup! I'd know it anywhere!"
- **PRATT:** "*Ave atque vale*, gentlemen! Hail and— *(shoots)* —*vale*!"
- **HOB:** *(leading Biscuit and the horses in through the hole in the wall)* "Easy, friends. Nice room. Lots of engines. They won't hurt you. They're asleep."
- **PIP:** *(to a delegate's wife, bowing, then hauling her under a table)* "Pardon me, ma'am. *Down*, ma'am."
- **RUFUS:** *(hit by a falling placard)* "*Tidewater Belle: Thirty-Two Tons of Southern Grace.* It's true. It's very heavy."
- **CORNY:** *(netting with the agents)* "Good evening, Agent Tuttle. Agent Webb, reporting for— well. For something."
- **MABEL:** *(delighted, roping two men at once)* "Agent *Webb*! We thought you were *dead*! Or *napping*!" **CORNY:** "Bit of both, Mabel."
- **AMOS / ABSALOM** *(from the bandstand, where they have taken over two chairs and are playing the Quadrille with the band)*: **AMOS:** "We're in a *proper band*!" **ABSALOM:** "Don't tell anyone, they'll want us to *practise*."

**Barks: Ironside**
- "He's on the *Belle*! Who's the *Belle*? *Which one's the Belle?*"
- "The fat lady's got a rope!" / **MABEL** *(O.S.)*: "I'm a *champion*, darling!"
- "Can't shoot the Plunketts, can't shoot the board, can't shoot the delegates, who CAN I shoot?" / "*Him!*"
- "There's a horse! There's a lot of horses! Why is there always a lot of horses?"

**Barks: Cash**
- "West aisle! Behind the Matron!" / "Reloading on the Belle! Sorry, madam!"
- "Clear the table, there's a bishop under it!"
- *(to a delegate, vaulting his table)* "Evening. *(beat)* Godfrey. *(He knows everyone. He went to school with all of them.)*"

**[Phase 1 ends when the aisles are clear. The last Ironside men are in nets. Silence on the floor except
the Quadrille. On the turntable, beside the Founder, one man in grey remains.]**

---

## Phase 2: The turntable (5:43 to 5:55)

**[COLDWELL steps down from the gantry onto the turntable deck. He holsters his revolver. He waits. The
gang starts toward him; CASH raises a hand and they stop. He walks out onto the iron deck alone. The sun
through the hole in the east wall lies across the floor like a carpet.]**

> **COLDWELL:** Twelve minutes, rich boy. They'll call your name at six. You and me both know how this ends.
> **CASH:** You keep saying that.
> **COLDWELL:** It keeps being true. One of us stops being a problem.
> **CASH:** It isn't six yet. I'm not anybody's problem until six.
> **COLDWELL:** You were my problem from the day you rode off with a gold horse and no money. Every bullet I fired at that gang, I fired at you. *(beat)* You made me shoot at poor people, Harrowgate. You hid behind them for five years.

**[A long silence. CASH doesn't answer that, because it's true.]**

```choice
id: ch7_roll_call.coldwell
prompt: "COLDWELL: One of us stops being a problem."
witnesses: [chr_captain, chr_lettie, chr_hen, chr_dee, chr_deacon, chr_pip]
timer_s: 10
default: b
options:
  - key: a
    label: "\"Then draw.\""
    tag: rough
    line: "CASH: Then draw, Mr. Coldwell, and stop being one."
    reply:
      - "COLDWELL: (the corner of his mouth moves; it might be respect) That's the first honest thing a Harrowgate ever said to me."
    effects: {flags_set: [duel_to_kill]}
  - key: b
    label: "\"I'll take the gun.\""
    tag: kind
    line: "CASH: I'm going to take that gun out of your hand, Mr. Coldwell. And then a Marshal is going to take you."
    reply:
      - "COLDWELL: You'll have to be faster than you've ever been."
      - "CASH: (quietly) I've been taught by the best. He was French. He's dead. He'd be furious about my elbow."
    effects: {flags_set: [duel_to_disarm]}
  - key: c
    label: "\"You're fired.\""
    tag: refined
    line: "CASH: Mr. Coldwell. Ironside Protective Services is contracted to Harrowgate Transcontinental. In twelve minutes I'll be Harrowgate Transcontinental. You're fired. With a week's notice. Which you may work, or not."
    reply:
      - "COLDWELL: (a beat) It's not six."
      - "CASH: I'm giving you notice early. Out of courtesy."
      - "MRS. PLUNKETT: (from the floor, to Wren, approving) Article Nineteen, terminations. He's read it."
      - "WREN: He read it at eleven, madam. He was confined to his room."
      - "COLDWELL: (drawing his hand back over his holster) Then I've got twelve minutes of a job left. (beat) I'll use 'em."
    effects: {honor: 2, flags_set: [duel_to_disarm, coldwell_fired]}
```

**The duel (gameplay).**
- Rules as taught by Old Wick in `ch5_high_noon_ish`: stand, wait, draw on the cue, place the shot in
  FOCUS. The twist: **the turntable is turning.** Ned Gorse, in his hut, has started the *Founder*'s
  quarter-to rotation "because it's quarter to," and refuses to stop it ("Sixty-one years she's turned at
  quarter to. She's not stopping for a *shooting*."). The deck makes one full turn in 90 s.
- **The sun.** As the deck turns, each man passes through the bar of horizontal sunlight from the hole
  in the wall. A man facing the sun is half-blind (FOCUS window -60%). Coldwell knows this. He waits for
  Cash to come round into the light. The player must be patient: hold, let the deck carry Coldwell into
  the sun, then draw.
- **Fontcourt in FOCUS** (voice only):
  - "Posture, young master. The elbow is a gentleman."
  - "Speed is merely patience in a hurry. Let the floor do the hurrying."
  - "He waits for the sun to find you. Let it find *him*."
  - *(if the player draws early, into the light)* "Too soon. Always too soon. You were nine and you are thirty and you are *still* too soon."
- **Outcomes** (systemic shot placement, steered by the flag):
  - `duel_to_kill` and a body shot: Coldwell falls on the deck. Honor -5. **COLDWELL** *(on his back, looking at the glass vault)*: "...Polite. Even that." He dies. The turntable carries him round once more before Ned stops it.
  - `duel_to_disarm` and a gun or hand shot: the revolver spins off the deck into the pit. Honor +5. Coldwell
    looks at his empty hand.
    > **COLDWELL:** *(flexing his fingers)* You could've killed me.
    > **CASH:** It's in very poor taste at a convention.
  - A miss: Coldwell fires; Cash is hit (non-lethal "laid out" state; 3 s to recover; duel restarts with
    Coldwell in a new position). Three misses: fail.
- **After a disarm:** Coldwell steps back toward the pit's ladder. A huge shape in dove grey is already at
  the top of it. A card is held out.
  > *(card)* **"THIS TURNTABLE IS ALSO MR. QUIET."**
  > **COLDWELL:** *(looking at it for a long moment; then, almost a laugh)* ...Plunkett. *(He puts his hands out for the net.)*
  - If `ledger_delivered`: Bligh, arriving through the main doors at that moment, takes him off Mr. Quiet
    with a nod ("Count one, Coldwell. Long list. Gage has the page.").

**[The turntable completes its turn and stops with a clank. The *Founder* faces the dais. CASH, filthy,
coal-black, bleeding from the scalp, hatless, his coat torn at the shoulder, stands on its footplate for a
second, then steps down off the engine onto the Convention floor.]**

**[MRS. CONSTANCE PLUNKETT rises from her table for the first time. She opens her watch. She looks at it.
She looks at him.]**

> **MRS. PLUNKETT:** Four minutes to spare. Somebody find him a cravat.

---

## Phase 3: The cravat (5:56)

**[WREN is already there. He carries a spare cravat in the client's size. He always has. He ties it on Cash
in the middle of the Convention floor, slowly, perfectly, as the room watches.]**

> **WREN:** Chin up, sir. *(He ties.)* I have delivered forty heirs to forty rooms like this one. Every one of them arrived looking better than you.
> **CASH:** And?
> **WREN:** None of them arrived looking as if he meant it. *(He finishes the knot.)* There. You look like a man who's been dragged here by his own feet. That's rarer than you'd think.

[HABIT CHECK: tug the cravat straight yourself / leave it as Wren tied it | refined: Wren, faintly hurt: "It was straight, sir." rough: Wren nods. No effect either way]

- **Grisewood**, in the Harrowgate box, has risen and is standing very straight behind Honoria's chair.
  > **GRISEWOOD:** *(audible to the whole floor)* Master Corn— *(stops)* No. *(a breath; and then, for the first time in his life, deliberately)* *Master Cornelius.* Good evening, sir. I've laid out your things.
  > **CASH:** *(looking up at him)* Where, Grisewood?
  > **GRISEWOOD:** Everywhere, sir. I didn't know where you'd stand.
- **Honoria** does not stand. She looks at her son across the whole hall and lifts one gloved hand an
  inch off the rail. It's enough.
- **Clementine** (if `romance_clementine == true`): she comes down from the gallery stairs in a bounty
  hunter's coat over a ball gown, takes his arm without asking, and stands beside him for the rest of the
  scene.
  > **CLEMENTINE:** You owe me an engagement party, four hundred dollars of bounty, and a cravat that isn't Plunkett issue.
  > **CASH:** I owe you a great deal.
  > **CLEMENTINE:** *(in French, under her breath, filthy; then, in English)* Stand up straight, darling. Your mother's watching and I want her to think I did it.
- **Clementine** (if `romance_clementine == 'business'`): in the public gallery, with a bounty form, to
  Tate the bookmaker: "He was supposed to be *convicted*. I had *plans* for the money." **TATE:** "I had plans for *mine*, madam."
- **Old Wick**, who has walked across the floor unnoticed by everyone, stands under the portrait of
  Cornelius Harrowgate III, looking up at it.
  > **WICK:** I knew your father.
  > **CASH:** *(gently)* I know, Wick. You knew everybody's.
  > **WICK:** *(not looking away from the portrait)* Spring of '61. A ferry on the Delta. He was nineteen and seasick and writing a memorandum to the river. I held his coat. *(beat)* Bad hat. Good teeth. Kept his word. *(He turns, mostly deaf, entirely confident, and walks off.)* Never said thank you in his life. Wrote it down, though. I've still got it somewhere.

**[The players, the agents, the gang, the Board: everyone moves to where they'll be for the roll.
CASH walks up the aisle between the tables toward the dais. The gang stands at the foot of the dais,
behind him, in the positions their Trust earns (builders: In the Know members and anyone with
loyalty >= 2 stand closest; at Trust < 40 the gang stands back by the Iron Sovereign).]**

---

## Phase 4: The motion to adjourn (5:57)

**[THADDEUS rises at the dais, beautifully dressed, untouched, holding a sheet of paper.]**

> **THADDEUS:** Ladies and gentlemen of the Convention. Given the *regrettable* condition of the hall, the presence of armed persons, a *locomotive*, and a number of *horses*, I move that this Convention adjourn for one hour. *(He smiles.)* A purely practical measure.
> **CASH:** One hour.
> **THADDEUS:** *(pleasantly)* One hour, Cornelius. Until after the closing gavel. A *rationalisation*.
> **BRASSINGTON:** Seconded. On the principle that I haven't been paid.

**If `stroud_thrilled`:**

> **STROUD:** *(gavel)* Out of order. Charter Article Nine, second clause: no motion shall impede the heir in his passage to the roll. *(to Cash, with tremendous warmth)* Second clause. *We* know.
> **THADDEUS:** Ellery—
> **STROUD:** *Out of order, Thaddeus.* I wrote it. Well, my father wrote it. I *corrected* it. Sit down.

(Skip to Phase 5.)

**Otherwise: the Last Word.**

> **STROUD:** The motion is before the Board. *(He turns to the Board table.)* The Board will vote.
> **WINNIE:** *(low, to Cash, at the foot of the dais)* They'll vote for whoever speaks last. They always do. Father knows. He's going to keep talking.
> **THADDEUS:** *(smoothly, on and on)* —a purely practical measure, in the interest of the safety of our guests, our directors, our *engines*—

```choice
id: ch7_roll_call.last_word
prompt: "(The Board votes for whoever speaks last. Thaddeus is still talking. Someone has to finish after him.)"
condition: "!stroud_thrilled"
witnesses: [chr_captain, chr_lettie, chr_pip, chr_winnie]
timer_s: 8
default: a
options:
  - key: a
    label: "Point of order."
    tag: refined
    line: "CASH: (waiting until Thaddeus draws breath; then, very quietly) Point of order, uncle. It isn't six. (He sits down on the edge of the dais and says nothing else at all.)"
    reply:
      - "THADDEUS: (opening his mouth to reply; and realising that to reply is to keep the vote alive; and closing it)"
      - "(A silence. Cash has the last word and is not going to give it back.)"
      - "STROUD: The Board will vote."
      - "OGILVY: (waking) Mm? Aye. Whatever he said. (pointing vaguely at Cash) Him."
      - "STROUD: Motion fails. Seven to none. (beat) Six. Mr. Ogilvy has gone back to sleep. It counts."
    effects: {}
  - key: b
    label: "Send Pip to Lady Pennywhistle."
    line: "CASH: (low) Pip. The lady with the dogs. Your best manners."
    reply:
      - "(PIP walks up to the Board table, bows from the waist, perfectly, the way he learned from watching Cash for two years, and holds out his hands. Galahad the pug jumps into them.)"
      - "PIP: Good evening, madam. He came to me. (Galahad barks once, loudly. It is the last thing said.)"
      - "PENNYWHISTLE: (enchanted) I'll vote however Galahad votes. (Galahad licks Pip's face.) Galahad says no."
      - "FITZWALTER-VANE: Then no!"
      - "BRASSINGTON: Then— oh, no. Fine. No."
      - "STROUD: Motion fails. On the dog."
    effects: {loyalty: {chr_pip: 2}, flags_set: [pip_galahad]}
  - key: c
    label: "Let Winnie finish it."
    line: "CASH: (stepping aside; to Winnie) Cousin."
    reply:
      - "WINNIE: (stepping up beside her father, not loud) Mr. Quince. What time is it?"
      - "QUINCE: (snapping his watch open; the old, deep joy of a man asked his favourite question) Five fifty-seven and forty seconds, Miss Harrowgate. The closing gavel is at six. It is never late."
      - "WINNIE: Then nothing is being adjourned. The timetable says so."
      - "QUINCE: The timetable always says so. Against."
      - "STROUD: Motion fails. On the timetable. (beat) The timetable is very persuasive."
    effects: {loyalty: {chr_winnie: 1}, flags_set: [winnie_last_word]}
  - key: d
    label: "Look to Mrs. Plunkett."
    line: "(CASH turns and looks at Mrs. Plunkett. Just looks.)"
    reply:
      - "MRS. PLUNKETT: (rising; to the Board, in the voice of a headmistress who has already read their files) Thirty-two years. Nobody has ever been late. I do not intend to begin with a motion."
      - "(Nobody, on the Board or off it, says anything after that. Nobody would dare.)"
      - "STROUD: (very small) Motion fails."
      - "THADDEUS: (sitting down, very slowly) Constance."
      - "MRS. PLUNKETT: Thaddeus. (She sits.)"
    effects: {flags_set: [plunkett_last_word]}
```

---

## Phase 5: Before the roll (5:58)

**If `ledger_delivered`:**

**[The great doors at the west end open. MARSHAL TEMPERANCE BLIGH walks in, grey braid, long coat, lever
rifle on her shoulder, a leather ledger under her arm, a paper in her hand. DEPUTY GAGE behind her with the
page. If Coldwell was disarmed, two of her posse are walking him in netted. She doesn't go to the dais. She
goes to the back row of chairs, sits down, puts the rifle across her knees, and waits.]**

> **THADDEUS:** *(seeing her, very still)* Marshal.
> **BLIGH:** Mr. Harrowgate. I've got a warrant with your name on it. I'll serve it after the roll call. *(beat)* I don't interrupt a roll call. I'm not an animal.

- If `virgil_fate == 'spared'`: **VIRGIL STOKES**, in a clean collar and his best (only) coat, his own
  ledger hugged to his chest, sits beside her. He looks at the gang. The gang looks at him. He looks at
  the floor.
- If `virgil_fate == 'to_bligh'`: Virgil is beside her in irons, with his ledger. Same looks.

**If not `ledger_delivered`:**

**[BLIGH comes in all the same, and sits in the back row with the rifle across her knees, but there's no
warrant in her hand. She is looking at Cash. GAGE, beside her, is holding sixty-one counts.]**

> **MRS. PLUNKETT:** *(without turning)* Marshal. The client is in session until the gavel.
> **BLIGH:** Then I'll wait for the gavel, ma'am.
> **MRS. PLUNKETT:** So will I.

- If `virgil_fate == 'spared'`: Virgil sits beside Winnie, ledger in his lap, with nothing to prove anything.
- If `virgil_fate == 'killed'`: at the end of the row where the gang stands, there's a space nobody fills.
  > **DEACON:** *(low, to Cash, looking at the gap)* Count's one short.
  > **CASH:** I know.

---

## Phase 6: The roll (5:59)

**[JUDGE STROUD opens the roll book. The hall is silent. Even the band is silent; Hume has his baton
raised and is holding it there. The sun, very low now, comes through the hole in the wall onto the dais.]**

> **STROUD:** The roll of the Grand Continental Railway Convention and Exposition. Each road will answer by its delegate. The Northern Lakes and Lumber.
> **WHITCOMBE-THROSSELL:** Present.
> **STROUD:** The Southern Tidewater Line.
> **SALLOW-BRIGHT:** Present. And *appalled*.
> **STROUD:** The Coastal and Interior.
> **DAGWORTH:** Present! *(beat)* Is it still the keynote?
> **STROUD:** *(turning a page; his voice changes)* Harrowgate Transcontinental. The Chair. By Article Nine of the charter of 1851.

**[He looks up. He looks at Cash.]**

> **STROUD:** Cornelius—

**[CORNY's head turns. CASH's head turns. They turn at exactly the same moment, as they have every time,
for two years. CORNY half rises from his chair among the agents. Then he stops, and looks at Cash, and
sits back down.]**

> **CORNY:** *(very quietly, to nobody)* Not this time.

> **STROUD:** —Phineas Harrowgate. The Fourth.

[HABIT CHECK: stand up straight / stay as you are | refined: in the Harrowgate box, Honoria mouths "*Thank you*"; rough: Honoria mouths "*Straight*", and then, a second later, smiles anyway. No effect]

**[Silence. Four hundred people. Every railroad in the country. His mother. His gang. The clock over the
dais: 5:59 and some seconds.]**

```choice
id: ch7_roll_call.the_roll
prompt: "STROUD: Cornelius Phineas Harrowgate. The Fourth."
witnesses: [chr_captain, chr_lettie, chr_deacon, chr_hen, chr_dee, chr_pratt, chr_pip, chr_corny, chr_hob, chr_goldie, chr_nell, chr_rufus, chr_amos, chr_absalom, chr_wick]
timer_s: 20
default: b
options:
  - key: a
    label: "\"Present.\""
    line: "CASH: Present."
    reply:
      - "(It's not loud. It doesn't need to be. Miss Quill, in the press gallery, types it.)"
      - "STROUD: (very gently, for Stroud) The Chair recognises its holder. (He turns the roll book round on the lectern to face Cash and holds out a pen.)"
    effects: {flags_set: [answered_present]}
    goto: the_chair
  - key: b
    label: "[Stay silent.]"
    line: "(CASH says nothing. He looks at the roll book, and then at the gang, and then at nothing.)"
    condition: "!sworn_to_chair"
    reply:
      - "STROUD: (waiting; a long time) Cornelius Phineas Harrowgate the Fourth."
      - "(Nothing.)"
      - "(The clock over the dais moves to six.)"
    effects: {flags_set: [stayed_silent]}
    goto: ending_walk_out
  - key: c
    label: "[Stay silent.]"
    line: "(CASH says nothing.)"
    condition: "sworn_to_chair"
    reply:
      - "STROUD: (waiting; then, sadly, taking a folded paper from inside his robe) Mr. Harrowgate. You swore before my court this morning that you would answer this roll and take this Chair. I have it in writing. (unfolds it) I have it in triplicate."
      - "CASH: (very quietly) I know."
      - "STROUD: A man's oath is his answer, sir, when he will not give one. (to the hall) The court records the heir as present. By his own word, given earlier, in a better mood."
      - "HEN: (from the foot of the dais, not unkindly) You sold the door, Cash."
    effects: {flags_set: [answered_present, present_by_oath]}
    goto: the_chair
  - key: d
    label: "\"Here.\""
    line: "CASH: Here."
    reply:
      - "STROUD: (pained) Not 'here'. 'Present'. The charter is perfectly clear, and nobody has read it."
      - "CASH: I've read it."
      - "STROUD: Then you'll know it says 'Present'. (beat) I'll ask again. Once. Because I like you. Cornelius Phineas Harrowgate the Fourth."
    effects: {}
    goto: the_roll
```
- Label `the_roll` is this choice block. Option **d** loops once; on the second showing, d is hidden
  (`condition` added at runtime: builders, set `asked_twice` and hide d).
- With `timer_s: 20` and `default: b`, a player who freezes gets the Walk-Out (or, with
  `sworn_to_chair`, the oath, option c).

---

## Phase 7: The Chair (label `the_chair`, 6:00)

**[CASH takes the pen. He signs the roll book. The signature he signs is the long one, in copperplate, the
one he was taught at five. It takes a while. He knows exactly how to do it.]**

**[If `kept_luggage_tag`: before he signs, he takes the luggage tag out of his breast pocket, CALLOWAY in
faded ink, and lays it on the roll book beside the pen. STROUD looks at it. He doesn't say anything. He
lets it stay there.]**

**[STROUD brings down the closing gavel. Six o'clock. The roll is closed. The Chair is filled.]**

> **STROUD:** The Chair of Harrowgate Transcontinental is held. *(beat)* Mr. Chairman. Does the Chair wish to address the Convention?

**[CASH turns round. Four hundred faces. At the foot of the dais, his gang. The Captain with her hat in her
hands. Lettie. Deacon leaning on his stick. Pip. Behind them, the Iron Sovereign, still steaming, with
Nell in the cab.]**

```choice
id: ch7_roll_call.the_chair
prompt: "STROUD: Mr. Chairman. Does the Chair wish to address the Convention?"
witnesses: [chr_captain, chr_lettie, chr_deacon, chr_hen, chr_dee, chr_pratt, chr_pip, chr_corny, chr_hob, chr_goldie, chr_nell, chr_winnie]
options:
  - key: a
    label: "Keep the Chair."
    line: "CASH: The Chair wishes to keep the Chair."
    reply:
      - "STROUD: (gavel) So noted. Long may it sit."
    effects: {flags_set: [kept_chair]}
    goto: ending_chairman
  - key: b
    label: "Article Fourteen: Winnie."
    condition: "ledger_delivered"
    line: "CASH: The Chair invokes Article Fourteen of the charter and names a successor, of sound character, by acclamation of this Convention. Winifred Harrowgate."
    reply:
      - "STROUD: (dropping his gavel) Fourteen. FOURTEEN. Nobody's invoked Fourteen in the history of— (to Mrs. Plunkett) Constance, did you—"
      - "MRS. PLUNKETT: Forty-one times, Ellery. It's on page nine."
    effects: {flags_set: [article_xiv_winnie]}
    goto: ending_cousin
  - key: c
    label: "Sell the branch. Then Winnie."
    condition: "ledger_delivered && trust >= 70 && honor >= 30"
    line: "CASH: The Chair has two items of business. Item one: the Big Lonesome Branch of Harrowgate Transcontinental, all track, all stock, all stations, is for sale. Today. For one dollar."
    reply:
      - "BRASSINGTON: (surging up) I'll buy it!"
      - "CASH: Not to you. (He looks down at the foot of the dais.) Captain."
    effects: {flags_set: [peoples_line_offered]}
    goto: ending_peoples_line
  - key: d
    label: "Article Fourteen: Biscuit."
    condition: "horse_bond_biscuit == max && honor >= 0"
    line: "CASH: The Chair invokes Article Fourteen and names a successor of sound character. The soundest character I know. (He turns, and whistles, low. From the east end of the hall, through the engines, at her own pace, because she is a lady, comes Biscuit.)"
    reply:
      - "STROUD: (staring at the horse coming up the aisle) Article Fourteen says 'of sound character'. (He opens the charter. He reads it twice.) It doesn't say 'person'. (beat) I wrote that clause in a hurry."
    effects: {flags_set: [article_xiv_biscuit]}
    goto: ending_horse
```

---

## The endings

Each ending sets `ending` for `ch7_the_ride` and the epilogue. After the ending scene, every branch plays
**The Arrest** (if `ledger_delivered`) and **The Invoice**, then hands to `ch7_the_ride`.

### Ending: The Chairman (label `ending_chairman`)
Set `ending = 'chairman_high'` if `honor >= 0`, else `ending = 'chairman_low'`.

**High honor (`honor >= 0`):**

> **CASH:** *(to the hall)* The Plan of Consolidation is withdrawn. No branch line closes. No mortgage held by the Harrowgate Savings and Trust is called this year, or next year, or while I'm in this chair. *(beat)* I'm going to be very slow at this. I'm told that's the best kind of chairman.
> **QUINCE:** *(to himself, nearly in tears)* Slow and on time. Slow and on time.
> **CASH:** *(looking down at the gang)* Captain.
> **CAPTAIN:** *(hat in her hands; she doesn't know what her face is doing)* Mr. Chairman.
> **CASH:** Don't. *(beat)* I need a favour. The H.T. is going to need someone to rob it. Regularly. To keep it honest. *(beat)* Fridays.
> **CAPTAIN:** *(a long, long look; then, slowly, the old grin)* Fridays.
> **CASH:** One train a week. By arrangement. I'll ride in the caboose and watch.
> **CAPTAIN:** We'll leave a receipt.
> **CASH:** I'd be disappointed if you didn't.
> **CAPTAIN:** *(putting her hat on; to the gang)* Step Fifteen, children. *(beat)* We rob the Chairman. Weekly.
> **GANG:** *(with total, astonished enthusiasm)* STEP FIFTEEN!

- **Lettie:** "Forty-nine to forty-eight. *(she taps her hat band)* Don't think a chair counts."
- **Honoria** *(from the box, to Grisewood)*: "He's going to be terrible at it, Grisewood." **GRISEWOOD:** "Yes, madam." **HONORIA:** "His father was terrible at it too. *(beat)* He was so *proud*."

**Low honor (`honor < 0`):**

> **CASH:** *(to the hall; even, efficient, his uncle's cadence and he hears it as he says it)* The Plan of Consolidation will proceed. Under new management. With certain *rationalisations*.
> **THADDEUS:** *(at the end of the dais, quietly, approving)* There he is.
> **CASH:** *(looking down at the gang)* Captain. The Big Lonesome Branch will be reviewed. Thorne's Crossing is— *(he stops)*
> **CAPTAIN:** *(very quiet; she takes off her hat, the way she did at the long ride)* Go on, Mr. Chairman. What's my farm worth now?
> **CASH:** *(he knows the number; that's worse)* ...

**[The CAPTAIN puts her hat back on, turns, and walks out through the hole in the wall. One by one, the gang
follows her. LETTIE is last. She stops at the Iron Sovereign, scratches one more mark on her hat band with
her thumbnail, and goes. DEE leaves a wrapped bowl on the edge of the dais. It is the stew.]**

> **WREN:** *(at his elbow, in the silence)* Congratulations, sir. *(beat)* I find I've nothing else to say. That's never happened.

### Ending: The Cousin (label `ending_cousin`)
Set `ending = 'cousin'`.

> **CASH:** *(to the hall)* My cousin has read every page of the H.T.'s accounts since she was twelve. She's the only person in this building who has. She will be a terrible chairman. That's why she'll be good.
> **WINNIE:** *(at the foot of the dais, white)* Cornelius, you can't just—
> **CASH:** Article Fourteen. I can, once. *(to the hall)* By acclamation. Does the Convention acclaim Winifred Harrowgate?

**[Silence. Four hundred railroad men looking at a young woman with ink on her fingers. Then QUINCE stands
up at the Board table.]**

> **QUINCE:** Miss Harrowgate is right. She's always right. *(beat)* It's very inconvenient. *(He starts clapping.)*
> **MARCHBANKS:** *(rising, looking at her chart, then tearing the Chairman's place card in two)* If she sits *there*, the bishop sits *anywhere he likes*. *(She claps.)*
> **PENNYWHISTLE:** Galahad acclaims!
> **OGILVY:** *(waking)* Aye. Whatever she said.

**[The Convention stands and acclaims. WINNIE walks up onto the dais. CASH gets out of the Chair. He holds
it for her, the way he was taught. She sits.]**

> **WINNIE:** *(sitting; very fast; very low)* The 9:40 out of Adequate has been late since March. The Splinter scrip is illegal. The Pickaxe mine has no second exit. I've got a list.
> **CASH:** I know.
> **WINNIE:** Go away, Cornelius. Go and be an outlaw. I've got work.

**Gang reaction (by Trust):**
- **Trust >= 70:**
  > **CAPTAIN:** *(as he comes down the dais steps, holding out his hat, which Pip has found under a table)* Mr. Calloway.
  > **CASH:** Captain.
  > **CAPTAIN:** You gave away a railroad.
  > **CASH:** I gave it to someone who'll run it.
  > **CAPTAIN:** *(a beat; then she puts the hat on his head herself)* Step Fifteen, children. We go home.
  > **GANG:** STEP FIFTEEN!
- **Trust 40 to 69:**
  > **CAPTAIN:** *(arms folded)* You gave it to *her*.
  > **CASH:** She'll fix what he broke.
  > **CAPTAIN:** Maybe. *(beat)* We'll see. That's Step Fifteen. We see. *(She turns to go; stops.)* You're riding with us. Don't make me say it twice.
- **Trust < 40:**
  > **CAPTAIN:** *(already turning away)* Well. You did one decent thing in a nice suit. *(beat)* We're riding out at dawn. You know the road.
  > **CASH:** Can I—
  > **CAPTAIN:** You can ride where you rode on the long ride. At the back. We'll see how close you get.

- **Honoria** *(from the box, to Grisewood)*: "He gave it away." **GRISEWOOD:** "Yes, madam." **HONORIA:** "*To the right person.* Write that down, Grisewood. I want to send it to him."

### Ending: The People's Line (label `ending_peoples_line`)
Set `ending = 'peoples_line'`. The canonical ending.

**[The CAPTAIN stares up at him.]**

> **CAPTAIN:** One dollar.
> **CASH:** One dollar. Track, stock, stations. Adequate to the junction. Halfway Tank. Mile 40. *(beat)* Thorne's Crossing.
> **CAPTAIN:** *(her voice goes)* We don't have a dollar.
> **PIP:** *(digging in his pocket)* I've got a nickel! Ironside gave it me!
> **VIRGIL:** *(if `virgil_fate` is `spared` or `to_bligh`, from the back row, unable to stop himself)* That's ninety-five cents short. *(beat; miserable)* I'm sorry. It's a reflex.

**[The CAPTAIN looks at Pip's nickel. Then she reaches inside her duster and takes out a coffee can. It's
battered and it rattles. The gang has never seen it. She takes the lid off.]**

> **DEACON:** *(very softly)* Oh, Augusta.
> **CAPTAIN:** Four hundred and twelve dollars. Five years. Every share I didn't need. *(She looks at it.)* I was going to buy back the farm. *(She takes out one silver dollar. She puts the lid back on.)* Turns out I only needed the one.

**[She walks up the dais steps and puts the dollar in his hand. He closes his hand on it. The first money
anyone in the gang has ever seen him hold on to.]**

> **CASH:** *(to Stroud)* Sold.
> **STROUD:** *(gavel; with enormous emotion)* *Sold.* Recorded. *(to Miss Quill)* Did you get that? *(Quill nods, typing, wiping her eyes with her other hand.)*
> **CASH:** Item two. Article Fourteen. I name a successor to this Chair, of sound character, by acclamation. Winifred Harrowgate.

*(Play the Cousin acclamation beat above: Quince, Marchbanks, Pennywhistle, Ogilvy, Winnie to the Chair.
Then:)*

> **WINNIE:** *(seated; to the Captain at the foot of the dais)* Miss Thorne. As Chairman of the H.T., I'll need a running-rights agreement with the People's Line. Your line meets mine at the junction.
> **CAPTAIN:** *(dazed)* The People's Line.
> **WINNIE:** That's what it says on the deed. Cornelius wrote it on the back of the bill of sale. *(she holds it up)* And underneath, "Company Rule One."
> **CAPTAIN:** What's Company Rule One?
> **CASH:** *(coming down the steps)* Horses ride free.
> **HOB:** *(from among the horses, quietly devastated)* Oh, friend.
> **NELL:** *(from the cab of the Iron Sovereign)* WHO'S DRIVING?
> **CAPTAIN:** *(looking at her; at all of them; the preacher's cadence coming back to her)* Children. *(a breath)* Step One. *(The gang waits. They've never heard her go back to One.)* We move the track off Jacob's grave.

**[No joke. Let it sit. DEACON takes off his hat. Then, quietly, without being asked, the whole gang
answers her, not chanting, just saying it.]**

> **GANG:** Step One.

**[Beat. Then:]**

> **CAPTAIN:** *(wiping her face with her sleeve, briskly)* Step Two. Somebody find out what a brakeman does. Cash. You're the brakeman.
> **CASH:** What does a brakeman do?
> **NELL:** *(from the cab, with infinite pity)* Oh, you're going to be *so bad* at it.

- **Lettie:** *(to Cash, as he comes down among them)* "Fifty to forty-nine. *(she scores it)* That one was for the dollar."
- **Honoria** *(from the box)*: "Grisewood. My son has sold a railroad for a dollar to a gang of train robbers." **GRISEWOOD:** "Yes, madam." **HONORIA:** "Fetch my riding things. I want to see it."

### Ending: The Walk-Out (label `ending_walk_out`)
Set `ending = 'walk_out_ledger'` if `ledger_delivered`, else `ending = 'walk_out_bleak'`.

**[The clock strikes six. STROUD waits through every stroke. Then he closes the roll book.]**

> **STROUD:** *(heavily)* The heir is not present. By Article Nine, the Chair passes to the Acting Chairman. In perpetuity. *(The closing gavel.)*

**[THADDEUS rises. Applause, polite, the way rich men applaud weather. He walks to the Chair. He sits. He
looks down at his nephew at the foot of the dais.]**

> **THADDEUS:** Thank you, Cornelius. I'd prepared a speech for if you came and a speech for if you didn't. I never prepared one for if you came and *didn't*. *(beat)* It's the most efficient thing you've ever done.
> **CASH:** I didn't want it.
> **THADDEUS:** I know. That's why I always liked you.

**Walk-Out with the Ledger (`ledger_delivered`):** play **The Arrest** now (below). Thaddeus is Chairman
for forty seconds. Then:

> **OGILVY:** *(waking, looking at the empty Chair)* Mm? Who's chairman?
> **STROUD:** Nobody, Lionel. For the moment.
> **BRASSINGTON:** I move we ask Miss Harrowgate. *(beat)* On the principle that she'll pay us.
> **QUINCE:** Seconded. *Emphatically.*
> **STROUD:** The Board will meet in the morning. *(gavel)* Somebody wake Lionel for it.

- **Captain** *(to Cash, as they walk to the hole in the wall)*: "You let it go." **CASH:** "I let it go to the right people. I just didn't do it myself." **CAPTAIN:** "*(a beat)* That's the most Harrowgate thing you've ever done." **CASH:** "I know." **CAPTAIN:** "*(putting her arm through his)* I'll allow it."

**Walk-Out without the Ledger (`!ledger_delivered`):** no arrest.

> **THADDEUS:** *(to the hall, warmly, from the Chair)* Item one: the Plan of Consolidation. Phase two. Big Lonesome, Buttermilk Valley, the Whisperpines. *(beat)* Regrettable but necessary.

**[At the foot of the dais the CAPTAIN stands very still. CASH stands beside her.]**

> **CAPTAIN:** He's going to do it all again.
> **CASH:** He is.
> **CAPTAIN:** You could've stopped him.
> **CASH:** I could have been him. *(beat)* Captain. There are still trains.
> **CAPTAIN:** *(a long look; then the grin, crooked and sad and real)* There are still trains. *(to the gang)* Step Fifteen, children. Same as Step Four.
> **GANG:** *(with total enthusiasm, for the first time ever, for Step Four)* STEP FOUR!
> **BLIGH:** *(rising from the back row, to Cash, as the gang passes)* Gavel's down, Calloway.
> **CASH:** Catch me, Marshal.
> **BLIGH:** *(a beat; then she sits back down)* I'm patient.

- **Honoria** *(from the box, watching him walk out)*: "Grisewood. Take a telegram." *(The telegram is in `ch7_the_ride`.)*

### Ending: The Horse (label `ending_horse`)
Set `ending = 'horse'`, and `epilogue_as = 'cousin'`. Secret, non-canon joke ending.

**[BISCUIT walks up the aisle between the tables, golden, clean, unhurried, shining like money. Delegates
lean out of her way. She climbs the dais steps (they are wide; she manages). She stands beside the Chair
and looks at the Convention.]**

> **CASH:** Harrowgate's Imperial Consequence. Registered name. Akhal-Teke. Eight years old. She has never lied, never been late, and never once been impressed by anyone in this building.
> **STROUD:** *(faintly)* By acclamation, then. Does the Convention acclaim—
> **PENNYWHISTLE:** *(instantly)* Galahad acclaims!
> **FITZWALTER-VANE:** In my day an heir was delivered by stork, sir. *(looking at Biscuit)* This is *better*.
> **BRASSINGTON:** Will she pay a dividend?
> **CASH:** She'll pay in oats.
> **BRASSINGTON:** *(sitting)* ...That's more than he did.
> **OGILVY:** *(waking)* Aye. Whatever *she* said.

**[The Board votes, unanimously. The Convention, after a moment, stands and applauds a horse. BISCUIT
lowers her head and eats the roll book's ribbon marker.]**

> **WINNIE:** *(arriving at Cash's side, deadpan)* I'll interpret for her.
> **CASH:** She'll need a secretary.
> **WINNIE:** I'll need a raise.
> **HOB:** *(at the foot of the dais, hat over his heart, weeping openly)* *Chairman* Biscuit Augustine Consequence. Oh, friend. Oh, *friend*.

**[TILLEY the photographer (`chr_tilley`) has appeared in the press gallery. Magnesium flash. CUT TO: a
photograph, sepia. BISCUIT in the Chair, with a top hat placed on her head by Pomfrey, who has come from
nowhere. Credits roll over it in `ch7_the_ride`.]**

---

## The Arrest (all endings, if `ledger_delivered`)

**[After the ending beat. BLIGH stands up in the back row. She walks the length of the hall. She stops at
the dais, in front of THADDEUS, and holds up the paper.]**

> **BLIGH:** Thaddeus Harrowgate. Count one: conspiracy to defraud the farmers of the Territory. Count two: purchasing a Federal Marshal's posse. Count three: hiring Ironside to murder a man on a train. Count four: the same, at the courthouse, the terminal, and this hall. Count five: Thorne's Crossing.
> **THADDEUS:** *(quite calm)* You've no proof, Marshal. Only a ledger. Ledgers can be—
> **BLIGH:** *(lifting the Consolidation Ledger)* Yours, Mr. Harrowgate. In your hand. Every civic donation. *(beat)* Including mine.

**If `virgil_fate == 'spared'` or `'to_bligh'`:**

> **VIRGIL:** *(standing, clutching his own ledger, voice shaking and then not)* And I've got the other side of it. Every transfer from the Savings and Trust. I kept the books there for nine years. I kept them for him for six weeks. *(to Thaddeus)* Vice-President of Relocations. You made it up that morning. *(beat)* Your Consolidation is four million dollars short, sir. I know how. It was you. It was always you.
> **THADDEUS:** *(for the first time, not smooth)* Who *is* this man?
> **VIRGIL:** *(sitting down, finished)* Exactly.

**[GAGE puts the cuffs on. THADDEUS looks at his wrists the way he looks at a timetable.]**

> **THADDEUS:** *(to Cash, as he's led down the dais, quiet, almost fond)* I'm not a villain, Cornelius. I'm a spreadsheet.
> **CASH:** I've read the spreadsheet, uncle.
> **THADDEUS:** *(a beat)* ...Of course you have. *(He goes.)*
> **WINNIE:** *(watching her father go; not crying, yet)* Father thinks the railroad is a kingdom.
> **CASH:** *(beside her)* It's a timetable.
> **WINNIE:** *(very quiet)* Someone just has to keep it.

- If `promised_bligh`: Bligh, passing Cash with her prisoner: "Calloway. Gavel's down. You gave me your word." **CASH:** "I did." **BLIGH:** "*(a long look; then)* Count fifty-seven: kept it. *(beat)* Get out of my sight before I remember the other fifty-six." **GAGE:** "Fifty-five, Marshal. Fifty-six was struck." **BLIGH:** "*Go*, Calloway."
- Otherwise: Bligh, passing: "This doesn't square us, Calloway." **CASH:** "I know." **BLIGH:** "Good. I'd hate for us to be square. *(She goes.)*"

**If `!ledger_delivered`** (and the ending is not `walk_out_bleak`): Thaddeus, stripped of the Chair, stands,
buttons his coat, and walks out of the west doors unhurried. "Regrettable." Bligh watches him go with
nothing in her hands to stop him. He survives to the epilogue.

---

## The Invoice (all endings)

**[MRS. PLUNKETT walks up to Cash. Small, upright, grey. She takes an envelope from her reticule and hands
it to him.]**

> **MRS. PLUNKETT:** Two years of deep placement, Mr. Harrowgate, and one very long summer. Forty-one agents. One private car. Nine hundred and twelve engraved invitations, of which you have returned none. A cactus. *(beat)* You have been a pleasure to pursue. That is not a compliment. It is an invoice.

```choice
id: ch7_roll_call.invoice
prompt: "MRS. PLUNKETT: You have been a pleasure to pursue. That is not a compliment. It is an invoice."
witnesses: [chr_captain, chr_lettie, chr_corny]
options:
  - key: a
    label: "Pay it."
    condition: "ending == 'chairman_high' || ending == 'chairman_low'"
    line: "CASH: (opening it, reading the total, not flinching) Charge it to the Chair."
    reply:
      - "MRS. PLUNKETT: It was always going to be charged to the Chair, Mr. Chairman. I merely wanted you to know the figure."
      - "CASH: Is that a lot?"
      - "MRS. PLUNKETT: (a very small smile, for the first time since 1861) Yes."
    effects: {}
  - key: b
    label: "Hand her the dollar."
    condition: "ending == 'peoples_line'"
    line: "(CASH looks at the Captain's silver dollar in his hand. Then he puts it in his breast pocket, over his heart, and hands Mrs. Plunkett the envelope back.) CASH: Bill the People's Line, madam. We're good for it. Eventually."
    reply:
      - "MRS. PLUNKETT: (taking it back; considering him) The agency will accept payment in tickets."
      - "CAPTAIN: Horses ride free."
      - "MRS. PLUNKETT: Then we shall come on horseback."
    effects: {}
  - key: c
    label: "\"Send it to the Chair.\""
    condition: "ending == 'cousin' || ending == 'horse' || ending == 'walk_out_ledger' || ending == 'walk_out_bleak'"
    line: "CASH: I'm not the Chair, madam. Send it to whoever is."
    reply:
      - "MRS. PLUNKETT: (glancing at the Chair, and at whoever is in it) Whoever sits there pays for the heir, Mr. Harrowgate. That was always the arrangement."
      - "MRS. PLUNKETT: (putting the envelope back in her reticule; with deep professional contentment) Tonight, that is going to be very satisfying."
    effects: {}
  - key: d
    label: "Give her the invitations back."
    line: "(CASH reaches into his coat and takes out a bundle of cards, tied with string. Nine hundred and twelve engraved invitations. He's kept every one.) CASH: I didn't return them. I didn't say I'd thrown them away."
    reply:
      - "MRS. PLUNKETT: (looking at the bundle for a long moment; then, without taking it) Keep them, Mr. Harrowgate. You've been invited everywhere. I'd like you to know that."
      - "WREN: (behind her, very quietly, putting his fountain pen back behind his ear) Every one by hand, sir."
    effects: {honor: 2}
```
- Builders: option d is always shown; exactly one of a, b and c shows (by ending), so the block always has
  two options. The `ending` variable is set at the start of each ending label, before this block.

**[Mrs. Plunkett turns to her agents, all of them, in their dove grey, standing among the display engines
with their ropes coiled.]**

> **MRS. PLUNKETT:** Ladies and gentlemen of the agency. The Harrowgate recovery is closed. Delivered: one heir, in good health, good order, and evening dress. *(she looks at him: coal, blood, a Plunkett cravat)* ...Two out of three. *(beat)* You may all go home. *(beat)* You may *not* nap.

**[CORNY, among the agents, closes his eyes. Just for a moment. Nobody says anything.]**

(Hand to `ch7_the_ride`.)

---

## Fail conditions
| Trigger | Result |
|---|---|
| Three misses in the turntable duel | Fail: "Too soon. Always too soon." Restart at Phase 2. |
| A Board member is downed (Phase 1) | Fail: "You can't hold a vote with six. Well. You can. You shouldn't." Restart at Phase 1. |
| Mrs. Marchbanks's seating chart is destroyed | Not a fail. She sits on the floor and doesn't speak again. (Achievement-flavoured; see Rewards.) |
| Cash downed | Standard; checkpoints at Phase 1 (midpoint) and Phase 2. Phases 3 onward cannot fail. |

## Optional and ambient lines (Phase 3, before the roll, if the player walks the floor)
- **Barty** (disguised as a display placard propped against the Northern Matron): "I am not Agent Finch. I am an informative sign. *(beat)* Sir. The night before last. Nobody looked at me. It was the best night of my life."
- **Pomfrey** (who has come in from the Courtesy on the Palace siding, holding a towel): "Sir. I've drawn you a bath. *(beat)* Whatever happens. I drew it before you arrived. I'll keep it warm either way."
- **Mabel** (packing up a buffet for the agents): "Theme's *Homecoming*, darling. Wherever that turns out to be."
- **Ned Gorse** (in his turntable hut): "Sixty-one years she's turned at quarter to. First time anybody stood on her while she did it. *(beat)* She didn't mind."
- **Tate** (bookmaker, at the rail): "If he says it I'm ruined. If he doesn't I'm ruined. I gave *odds on the horse*. Nobody ever bets on the horse."
- **Dee** (to Cash, handing him a spoon from her apron): "You'll want something in your hands. *(beat)* Hold it properly. They're all watching."
- **Deacon** (leaning on his stick at the foot of the dais): "That reminds me of a man I knew. *(He looks at the portrait.)* I'll tell you after."

## Trust / honor
| Event | Trust | Honor |
|---|---|---|
| Coldwell: draw / disarm / fired | 0 | 0 / 0 / +2 |
| Duel result: kill / disarm | | -5 / +5 |
| Phase 1: civilians unharmed, Board unharmed | +3 | +5 |
| Last Word | | 0 |
| The roll: Present / silent / here | 0 | 0 |
| The Chair: (ending choice) | ending-dependent, set in `ch7_the_ride` | |
| Invoice: return the invitations | | +2 |

## Rewards
- **The ending.** `ending` in {`chairman_high`, `chairman_low`, `cousin`, `peoples_line`, `walk_out_ledger`,
  `walk_out_bleak`, `horse`}; `epilogue_as` = `ending`, except `horse` → `cousin`.
- **Coldwell's Iron Badge** (from the turntable pit; trophy).
- **The Roll Book Page** (collectible): Cash's signature in copperplate (or, in the Walk-Out, the blank
  line, which Stroud initials "*Absent, but present*").
- **Mrs. Marchbanks's Seating Chart** (if intact): a camp decoration. If destroyed: the "Bishop Sits
  Anywhere" achievement-flavoured flag `chart_destroyed`.
- **The Captain's Dollar** (People's Line): never spent.

## Notes for builders
- Condition expressions: bare flags, `!`, `&&`, `||`, comparisons, `== max` for the horse bond (horse
  system supplies `max`).
- **Why Article XIV needs the Ledger.** In-fiction: without the Ledger, Winnie is Thaddeus's daughter and
  the Convention will not acclaim his proxy; Stroud would rule the acclamation "not of sound character,
  by association." Hide option b if `!ledger_delivered`. The Horse has no such bar: nobody suspects
  Biscuit of anything.
- **Timeline reconciliation (bible vs plot):** the bible says in the Walk-Out "if `ledger_delivered`,
  he's arrested in the epilogue anyway and the Board appoints Winnie"; plot.md says Bligh arrests him "on
  the floor". Here Bligh arrests him **on the floor, after the gavel**, in every ending, and in the
  Walk-Out the Board's appointment of Winnie is moved for the morning (completed in the epilogue).
- **Walk-Out lock:** bible says the Walk-Out is "always available"; plot.md says swearing at the
  courthouse locks it out. Here: with `sworn_to_chair`, silence is recorded as "Present" by oath.
- **Chairman honor split:** the bible names "high" and "low" honor without a number; this script uses
  `honor >= 0` for high.
- The **Last Word** rule ("the Board votes for whoever spoke last", characters.md) is the mechanic. In
  option a, Cash's silence after his line is the point: any further line by Thaddeus re-opens the vote.
- The timer on `the_roll` is deliberately long (20 s). Do not show a countdown; let the room's silence
  and the clock do it.
- The Quadrille plays under Phase 1 and stops for Phase 2. In Phase 6, Hume holds his baton up with no
  sound. When the choice resolves, the band plays: the Quadrille (Chairman), the twins' Ballad tune
  arranged for brass (Cousin, People's Line), nothing (Walk-Out), and a gallop (Horse).
