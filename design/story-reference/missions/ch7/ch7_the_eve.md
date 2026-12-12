# ch7_the_eve: Eve of the Roll

| Field | Value |
|---|---|
| Chapter | 7, new mission (slots after `ch7_longshore`, before `ch7_union_terminal`) |
| Giver | the Captain |
| Start | Tallow Basin, the gang's flatboats, the night before the closing gavel |
| Prerequisites | `ch7_longshore` |
| Unlocks | `ch7_union_terminal` (next morning) |
| Gang present | everyone left: the Captain, Lettie, Deacon, Pratt, Hob, Dee, Pip, Goldie, Rufus, the twins, Nell, Corny, Old Wick, Hen, Sergeant. Clementine if `romance_clementine`. |
| Teaches / showcases | social, camp; a walkable evening with optional heart-to-hearts; horse care (Biscuit); no combat |
| Length | 15 to 25 minutes (player-paced) |
| Reason to exist | The chapter's straight beat. One quiet night before the loudest day in the game: the gang that chose him, all in one place, knowing who he is. Lands three canon beats that had no home: Deacon's secret (he once shook Cornelius III's hand), Old Wick's "I knew your father" being true, and Biscuit allowed to shine. |
| Best laugh | **PIP** (laying the evening suit and the duster side by side on the deck): "Which one robs better?" **CASH:** "...Ask me tomorrow." |

**State note:** see `ch7_odds_on` (Trust). No Recognition: nobody here needs fooling.

**Tone note for builders and voice direction.** This mission is played straight. The jokes are
small and warm and come from people who are tired and fond of each other. No music sting on any
line. Let silences run.

## Location: Tallow Basin at night
Ironside have watched the Opera House since `ch7_terminus_by_night` (grey coats on Chandlery Lane two
nights running, per Hen). For the last night the Captain moves everyone onto Ophelia's flatboats:
"Water on four sides. Step Twelve, sub-step eight."

Six Bottomfeeder flatboats rafted together in a canal basin under the old tannery wall. Lanterns on
poles. Dee's stove on the middle boat. The horses on a towpath picket line. Across the water and over
the warehouse roofs, lit from inside like a lamp, the glass barrel roof of the Palace of Progress.
Plunkett agents on the quay, discreetly, in pairs, not sleeping.

---

## Objectives

### 1. Supper
**[The middle boat. Everyone at one long plank table: two doors on barrels. DEE ladles.]**

> **DEE:** It's a different stew.
> **RUFUS:** What's different about it?
> **DEE:** *(sitting down, which she never does at supper)* It's the last one in the city.

**[The CAPTAIN stands. Everyone expects a speech. She doesn't make one. She sits again.]**

> **CAPTAIN:** Somebody say grace. Not me. I'll make it a Step.

**[A silence. Everyone looks at Deacon. Deacon looks at Cash.]**

> **DEACON:** You've had more schooling than all of us, son.

**[HABIT CHECK: a proper grace, in Latin / "Thanks for the stew." | Trust +2 rough, +2 refined]**
- This is the one Habit Check in the game where both answers are right.
- Refined (default): Cash says the Harrowgate table grace, in Latin, quietly and well. Pratt
  mouths along, a half-beat behind, nearly right. When it's done Pratt says, "*Amen*," perfectly.
- Rough: **CASH:** "Thanks for the stew. Thanks for these people. Amen." **DEE:** "...That'll do."
  **HEN:** "It'll do," like the town motto, and the table laughs.

**Ambient supper lines (play in sequence while the player eats; `[INTERACT]` the bowl to continue):**
- **NELL:** "Display spur to buffer, sixty-two metres. I've done the sums eleven times. They come out the same. I keep hoping they'll get worse."
- **GOLDIE:** "I named the cases. One, Two, Three and Agnes." **CASH:** "Why Agnes?" **GOLDIE:** "She's the big one."
- **RUFUS:** "Got rained on today. Indoors."
- **AMOS:** "We've written verse eight." **ABSALOM:** "We're not singing verse eight." **AMOS:** "Not till after." **ABSALOM:** "Verse eight's *for* after."
- **CASH** (to Dee, quietly, after a mouthful): "I like the stew, Dee." **DEE:** *(not looking up)* "I know. That's the worst part."

### 2. The boat from the townhouse
**[A rowboat comes across the basin. At the oars, an agent. In the stern, very upright, MR. POMFREY,
with a long flat box on his knees and a covered basket.]**

> **POMFREY:** Good evening, sir. Good evening, everyone. *(stepping aboard without getting a drop on him)* From Sloane and Sons. The fitting, finished. Mr. Sloane says the inseam has been allowed for. *(He lays the box on the table.)* And from Mrs. Harrowgate. *(a letter)* And from Mr. Grisewood, who is on annual leave in the city and asked me to say that he has laid out your riding things. *(beat)* He didn't know where you'd be, sir. He's laid them out in several places. One of them is the cathedral.

- The letter (read by Honoria in voice-over when the player opens it from the inventory, or
  automatically if the player waits 20 s):
  > **HONORIA (V.O.):** *Cornelius. Week 213. I won't tell you what to answer tomorrow. I've told you everything else. Stand up straight while you answer it. Your father would have hated this letter; it isn't numbered. I love you. That's the memorandum. Mother.*
- In the basket, under a napkin, a **portrait miniature**: Cornelius Harrowgate III at about thirty,
  painted on ivory, in a travelling case. A note in Honoria's hand: *"He'd want you to have this
  when it mattered. I'd rather you had it now."*

**[OLD WICK, in his rocking chair at the end of the table, leans forward to look at it. He looks for
a long time.]**

> **WICK:** I knew your father.
> **PRATT:** *(gently)* You say that to everybody, Wick.
> **WICK:** *(not taking his eyes off the miniature)* Bad hat. Good teeth. Paid for his own drinks at a line-opening at Fair Enough in sixty-eight, and every drink after, and danced a schottische with a cook. He was twenty-five and he'd bet a man he could drive the engine in, and he lost the bet, and he paid it. *(beat)* He couldn't drive an engine to save his life.
> **NELL:** *(very quietly)* ...Neither can his son.
> **WICK:** *(sitting back, rocking)* I know. I was *there* for that one, too.

*(Builder note: this is the moment `characters.md` promises, where "I knew your father" is true.
Nobody comments on it. Hen looks at Wick for slightly longer than usual, and writes something in her
tracking book.)*

```choice
id: ch7_the_eve.clothes
prompt: "POMFREY: Shall I lay out the suit for the morning, sir?"
witnesses: [chr_pip, chr_captain, chr_dee]
options:
  - key: a
    label: "Lay out the suit."
    tag: refined
    line: "CASH: Lay it out. If I'm going, I'm going properly."
    reply:
      - "POMFREY: (laying it out on the cabin roof, every fold exact) Very good, sir. I'll come at six for the collar. Nobody should do his own collar on a day like that."
      - "DEE: (looking at it, despite herself) Well. That's a suit."
    effects: {flags_set: [eve_outfit_suit]}
  - key: b
    label: "The duster."
    tag: rough
    line: "CASH: Thank you, Pomfrey. I'll wear what I came in."
    reply:
      - "POMFREY: (without a flicker) Very good, sir. I'll brush it. Gently. It's been through a great deal."
      - "PIP: (fiercely proud) He's going as himself."
    effects: {trust: 2, flags_set: [eve_outfit_duster]}
  - key: c
    label: "Lay out both."
    line: "CASH: Lay out both. I'll decide in the morning."
    reply:
      - "(POMFREY lays the suit on the cabin roof. PIP, unasked, fetches the duster and lays it beside the suit, arms crossed over the suit's arms, like they're shaking hands.)"
      - "PIP: Which one robs better?"
      - "CASH: (looking at them for a while) ...Ask me tomorrow."
    effects: {flags_set: [eve_outfit_both]}
```
- Builders: `eve_outfit_*` sets Cash's default outfit at the start of `ch7_union_terminal`
  (cosmetic; the player can change at the boat wardrobe). Mrs. Plunkett's roll-call line is the same
  either way.

> **POMFREY:** *(stepping back into the rowboat)* Good night, sir. *(He pauses. Then, as he always does, he throws one last thing: a clean handkerchief.)* For tomorrow. Whatever it is, sir, you'll want to wipe something.

### 3. Walk the boats (optional heart-to-hearts)
Each member has a lantern-lit spot. Walking up starts a short scene (30 to 90 s). All optional;
the mission ends when the player goes to the Captain (Objective 5). Each one completed: Trust +1.
Suggested order is the player's.

**Deacon** *(on the bow of the end boat, legs over the water, his bad side propped on a sack)*
> **DEACON:** That reminds me of a man I knew.
> **CASH:** Is it you?
> **DEACON:** Not this time. *(long pause)* Line-opening at Adequate, seventy-four. I'd been laying that track nine months. Rail fell on Billy Ames the second week and we buried him by the cut and kept laying. Day it opened, there's a band and a car full of directors. One gets down. Tall, bad hat. Walks along the line of us. Stops at me. Asks my name. I tell him. He says, "Thank you, Mr. Moss." And he shakes my hand. *(beat)* I hated that railroad every day for twenty years, son. I still do. And a Harrowgate shook my hand and knew my name, and I never told a living soul, because it made the hating harder. *(He looks at Cash.)* I'm telling you because tomorrow somebody's going to ask you to be that man or the other kind. And I don't know which one he was, really. I just know what it did to me.
> **CASH:** What did it do?
> **DEACON:** *(standing, slowly, with his hand on Cash's shoulder to get up)* I won't tell you how that story ends. You'll find out. Everybody does.

**Lettie** *(on the cabin roof with the newspaper from `ch7_stop_press` and her hat)*
- She's updating the hat band. It's crowded. She's run out of room.
> **LETTIE:** Forty-five to forty-four. Or forty-four to forty-five. I can't read my own writing any more, and I can read *everything*.
> **CASH:** Call it a draw.
> **LETTIE:** *(appalled)* Never. *(beat)* After tomorrow, start a new hat.
> **CASH:** Whose?
> **LETTIE:** Whoever's still around to keep score. *(she puts her hat on his head; it doesn't fit)* Don't lose it.

**Hob and Biscuit** *(the towpath picket line; Hob grooming Biscuit, who is, as ever, muddied down
to look cheap)*

> **HOB:** I've been mudding this mare for five years, friend. Every morning. Mud on, she looks at me like I've insulted her family.
> **CASH:** You have. Her family's in a stud book.
> **HOB:** *(holding out a bucket and a brush)* Tomorrow she doesn't need to look like nothing.

```choice
id: ch7_the_eve.biscuit
prompt: "HOB: Wash her, friend?"
witnesses: [chr_hob]
options:
  - key: a
    label: "Wash her. Let her shine."
    tag: refined
    line: "CASH: Wash her."
    reply:
      - "(Grooming minigame: warm water, the body brush, the mane comb. The mud comes off in long brown sheets. Underneath, in the lantern light, Biscuit's coat is gold, metallic, absurd. She shines like money. Every lantern on the basin seems to lean toward her.)"
      - "HOB: (softly) Oh, would you look at that. Would you look at *that*, Biscuit Marguerite."
      - "CASH: (in French, to her, not caring who hears) Ma chère. Tomorrow you can be beautiful."
      - "PIP: (from the boat) Is she on FIRE?"
    effects: {flags_set: [biscuit_shines, biscuit_bond_plus10]}
  - key: b
    label: "Keep the mud."
    tag: rough
    line: "CASH: Leave it. She's earned the mud."
    reply:
      - "HOB: (nodding slowly, brushing the mud *in*, with the grain) She has. She's got a whole history in it."
      - "(Biscuit sighs, deeply, the sigh of a lady who has been told she is going to the ball in her gardening clothes. Then she leans her head on Cash's chest.)"
    effects: {flags_set: [biscuit_muddy, biscuit_bond_plus5]}
```
- Builders: `biscuit_bond_plus10` / `biscuit_bond_plus5` add to Biscuit's bond stat (horse agent owns the scale). `biscuit_shines`
  makes Biscuit's coat clean at the start of `ch7_union_terminal` (cosmetic; Hob's ride through the
  concourse gets one extra bark: "Gold horse coming through! Mind the gold horse!").

**Pratt** *(below decks, by a candle, with a slate)*
- If Pratt is **In the Know** from a Hard Questions scene: their last secret Latin lesson. Pratt
  conjugates *esse* perfectly. Then deliberately gets it wrong ("*Sum, es, et cetera*") "for the
  public". Cash corrects nothing.
- Otherwise: Pratt asks, plainly, for one lesson. "Just the one. The ablative. I've had it explained
  by a book. I'd like it explained by a man." Cash explains it in a single line; Pratt writes it on the
  slate and keeps the slate.

**Goldie** *(on the gelatine, of course)*
> **GOLDIE:** If I'm wrong about the wall, I'll be wrong very fast. *(beat)* You knew the word "exothermic" before you knew me. I've thought about it a lot. I'm glad somebody taught you something good.

**Nell** *(at the far boat's tiller, which isn't attached to anything, practising)*
> **NELL:** I've been refused the footplate four times under four names. Tomorrow I drive the biggest engine in the Territory, on purpose, through a wall, for a rich man. *(beat)* For *my* rich man. It's different when he's yours.

**Corny** *(asleep in a chair on the quay, hat over his eyes, openly, for the first time in the game;
two Plunkett agents on the quay stare at him in horror)*
> **CASH:** You're asleep.
> **CORNY:** *(not moving)* I'm napping, sir. In the clinical sense. *(beat)* The Founder made me Responsive. I've decided to respond.

**The twins** *(on a barrel, instruments in their laps, not playing)*
> **AMOS:** Verse eight's done. **ABSALOM:** It's accurate. **AMOS:** We hate it. **ABSALOM:** It's the first one that scans. **AMOS:** Doesn't need us. **ABSALOM:** *(to Cash)* You'll hear it after. Whatever after is.

**Hen** *(standing watch on the cabin roof, rifle across her back)*
> **HEN:** Plunketts on the quay: four, awake. Ironside on the warehouse roofs across the water: two, pretending to be chimneys. *(beat)* Rider coming in tomorrow at seven. One. Tired horse. Owes nothing to anybody. *(She looks at him.)* That's you. I've been waiting five years to say it.

**Clementine** *(only if `romance_clementine`; on the quay, under a lamp, cleaning a pistol)*
> **CLEMENTINE:** I was going to collect the Marshal's bounty tomorrow, the moment you were convicted. It would have been the funniest possible outcome. *(She snaps the pistol shut.)* I find I'd rather see the second-funniest.
> **CASH:** What's the second-funniest?
> **CLEMENTINE:** You, saying "Present", in front of four hundred railroad men, with mud on your boots. *(beat)* Don't wipe them.

### 4. Wren on the quay
**[Midnight. A figure on the quay under the one lamp: WREN, bowler, umbrella, not asleep.]**

> **CASH:** Do you ever sleep, Wren?
> **WREN:** Not professionally, sir.
> **CASH:** Forty-one heirs. What did the other forty do, the night before?
> **WREN:** *(considering)* Thirty-eight wept. One tried to buy the Convention. One asked me to marry him, which I took as a compliment to the agency. *(beat)* None of them had supper with their friends.
> **CASH:** Is that good?
> **WREN:** It's unprecedented, sir. I've noted it. *(He touches his hat.)* Good night, Mr. Harrowgate. *(beat)* Good night, Cash.

*(This is the only time in the game Wren calls him Cash. Do not make anything of it.)*

### 5. The Captain
**[The cabin roof of the middle boat, after the lanterns are turned down. The CAPTAIN sitting with
her spyglass on her knee, not using it. The Palace roof glowing across the water.]**

> **CAPTAIN:** Twelve Steps. Five years. Step Twelve, we take the rich boy to his party. *(beat)* I couldn't have written it. Nobody could've written it.
> **CASH:** I'm sorry.
> **CAPTAIN:** For which part?
> **CASH:** I don't know yet.
> **CAPTAIN:** *(nodding)* Good. That's honest. *(long pause)* Jacob's under the track at Thorne's Crossing. You know that. You know what it cost, too. You told me the number once, and I'll never forgive you for knowing it. *(She turns the spyglass over in her hands.)* If you go up there tomorrow and say "Present", that track's yours. His grave's under *your* railroad. *(beat)* I'm not asking you for anything. I just want to know you heard me.

```choice
id: ch7_the_eve.captain
prompt: "CAPTAIN: I just want to know you heard me."
witnesses: [chr_captain]
options:
  - key: a
    label: "I'll move the track."
    tag: kind
    line: "CASH: If it's mine, it moves. First thing. Before the cheese course."
    reply:
      - "CAPTAIN: (a breath that isn't quite a laugh) Before the cheese course."
      - "CAPTAIN: (quietly) Don't promise me things you haven't chosen yet, son."
      - "CASH: I've chosen that one."
    effects: {honor: 5, flags_set: [promised_captain_track]}
  - key: b
    label: "I heard you."
    line: "CASH: I heard you. I've heard you every day for five years."
    reply:
      - "CAPTAIN: (putting her hand on the back of his neck, briefly, the way she does with Pip) Then that's enough."
    effects: {trust: 5}
  - key: c
    label: "Come up there with me."
    line: "CASH: Come up to the floor with me. Say it yourself. They should hear it from you."
    reply:
      - "CAPTAIN: (a long silence) ...A Thorne on the Convention floor."
      - "CAPTAIN: I'd need a hat."
      - "CASH: You've got a hat."
      - "CAPTAIN: (touching the officer's hat from no army) I'd need a *better* hat."
    effects: {trust: 5, flags_set: [captain_on_floor]}
```

> **CAPTAIN:** *(standing, putting the spyglass to her eye for effect, at the Palace)* Morning: Union Terminal. We take the nine-forty to the Exposition halt like honest passengers, with the agency behind us, because it's rude to ride in front. Step Twelve, sub-step nine. *(She lowers it.)* Go to sleep, Cash.
> **CASH:** Step Twelve.
> **CAPTAIN:** *(already climbing down)* Don't you start.

**[CASH lies down on the cabin roof, on his back, hands folded on his chest, "like a man laid out
for a viewing". DEE, passing with a blanket, looks at him, then unfolds his hands, puts one on his
chest and one at his side, like a man who's just asleep, and covers him up.]**

> **DEE:** Sleep like a person.

**[Fade. The Palace roof, glowing, goes dark section by section as its lamps are put out, until only
one is left, over the Convention floor.]**

**Mission complete.** Title card, grim register: **"Every man out here is running from something.
Tomorrow, Cash Calloway stops."** *(If `eve_outfit_both`: "...probably.")*

---

## Fail conditions
None. The player cannot leave the basin (the gang will not let him: "Not tonight, son").

## Optional and ambient lines
- **SERGEANT** (the dog) appears with one of Cash's velvet slippers, from nowhere, for the last time
  in the game. Nobody hides it. **LETTIE:** "Where does he *get* them?" **CASH:** "I've never known."
  *(He puts it on. Just the one.)*
- **PLUNKETT AGENT** (on the quay, to another, scandalised, about Corny): "He's *napping*." **OTHER AGENT:** "Don't look. It's catching."
- **RUFUS** (looking at the Palace): "Got a good feeling about tomorrow." **GOLDIE:** "You always say that." **RUFUS:** "And I'm always alive the day after. That's a good feeling."
- **PIP** (to Sergeant, practising): "Present. *Present.* PRE-sent." **SERGEANT:** *(barks once)*
- **VIRGIL** (only if spared in `ch6_settling_accounts` and held by Bligh or the agency): a note in
  a neat clerk's hand, delivered by an agent: *"Fifteen counts. I'll testify to all of them. We're
  four dollars short. I'm sending them. — V.S."* Four dollars are folded inside. Nobody laughs.
  The Captain puts them in her coffee can.

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Grace (either) | +2 | |
| Clothes: suit / duster / both | 0 / +2 / 0 | |
| Each heart-to-heart completed | +1 | |
| Biscuit: wash / keep mud | | (horse bond +10 / +5) |
| Captain: move the track / heard you / come with me | 0 / +5 / +5 | +5 / 0 / 0 |

## Rewards
- **The portrait miniature of Cornelius III** (key item; no use. It is the only item in the game
  that cannot be sold, dropped, or fenced. Séverine, if shown it, says, "Not for sale, darling. I
  wouldn't take it.")
- **Honoria's letter, Week 213** (collectible; joins `jokes.md` Mother's letters).
- **Lettie's hat** (cosmetic; worn by default through `ch7_roll_call` if equipped; her score is on
  it).
- **Pomfrey's handkerchief** (one-use: wipes the evening-dress Scrubbed state, or Cash's face after
  roll call; scripted use in `ch7_the_ride` if equipped).
- `captain_on_floor`: in `ch7_roll_call`, the Captain is on the Convention floor at roll call,
  standing in the aisle, hat in hand (one prop and one look; optional, no new lines required).
- `promised_captain_track`: ending epilogues may show Jacob Thorne's grave with the track moved
  around it (all "Present" endings; the gravestone `joke_grave_14` gains a fresh fence).

## Notes for builders
- Lighting is the content: one warm lantern per boat, the Palace roof as the key light, the city
  as a low orange band. The Palace's lamps going out one by one at the end is a timed sequence
  (about 40 s), with no music.
- Every gang member must be at their spot, even if the player completes none of the optional
  scenes. Walking past without stopping triggers a short idle line from each (one per member,
  written by the barks team to the brief "tired, fond, the night before").
- No autosave prompt until the fade.
