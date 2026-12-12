# ch3_places_everyone: Places, Everyone

**NEW MISSION** (not in the original `plot.md`; outline block in `plot-additions/ch3.md`).

| Field | Value |
|---|---|
| Chapter | 3, mission 10 of 15 (expanded order) |
| Giver | the Captain |
| Start | Sawdust Hollow, the bowl's flat; morning |
| Prerequisites | `ch3_the_bear_facts` and `ch3_inside_woman` |
| Unlocks | `ch3_night_shift` (that night) |
| Gang on the job | everyone (it's a rehearsal); plus a hired actor |
| Teaches | the **train-heist toolkit in a safe space**: horse-to-moving-vehicle boarding, running along moving roofs, crossing between cars, the uncoupling sequence (angle cocks then pin), timing against a stopwatch. Every skill the Comet needs, practised on a train made of wagons. |
| Length | 15 to 25 minutes |
| Reason to exist | A heist this big needs a rehearsal, and the genre loves a "here's the plan" montage. Ours is the gang putting on a play about a train, with Cash cast, against his will, as himself. Also: the first time Deacon laughs since the orchard. |
| Best laugh | **FAIRLIE** (the actor, watching Cash walk across the set): "Stop. *Stop.* Who taught you to enter a room like that? Nobody *enters* like that any more. That's a *lost art*." |

## The set
The Captain has built the Gilded Comet in the bowl at Sawdust Hollow out of everything the camp owns.
Eight "cars", chalk-labelled, coupled with rope, in the order on the timetable:

| "Car" | Made of |
|---|---|
| LOCOMOTIVE | the rusted steam donkey on its log sled, with a stovepipe for a stack |
| TENDER | the woodbox sled, piled with kindling ("coal") |
| DINING | a log sled with the cookhouse table on it, laid for four |
| OBSERVATION | a log sled with a pickle barrel for a cupola |
| LIBRARY | the chuck wagon, with Pratt's encyclopaedias A to M on a shelf |
| PARLOUR | a hay rack with Wick's rocking chair and a banjo on a crate ("the piano") |
| STRONGROOM | the supply wagon, with Virgil's strongbox chained in it |
| THE COURTESY | the camp outhouse on skids, painted grey with stove-black and lime |

*(If `comet_consist_hidden` from `ch3_the_timetable`: the outhouse is chalk-labelled "SPECIAL?" instead, and
Goldie has added it "in case there's a spare". Nobody on the set knows it will be the Plunketts' car; the
Captain's line in the Comet, "Nobody said anything about a private car," still plays.)*

The whole train is towed by **Mrs. Doyle Catherine** (Shire mare) in a harness rigged by Hob. Mrs. Doyle's
top speed, unhurried, is about 2 m/s. She does not trot.

---

## Part 1: Casting

**[Morning. The gang stands in a ragged line in front of the set, like a theatre company at a first
read-through. THE CAPTAIN, in front of them, holds the Comet timetable. Beside her stands a tall, ruined,
magnificent man of sixty in a velvet coat with the nap worn off the elbows, a silk scarf, and a voice
that could fill a cathedral and frequently has, uninvited: LYSLE FAIRLIE, of the late Fairlie Players,
stranded in Splinter when his company left without him after a tragedy (theirs: four nights to an empty
logging-camp hall, and the leading lady eloped with a faller).]**

> **CAPTAIN:** Children. This is Mr. Fairlie. Scholar found him.
> **PRATT:** *(proudly)* He was performing a soliloquy outside the boarding house for coins.
> **FAIRLIE:** *(bowing to the whole gang)* For *alms*, sir. An artist does not perform for coins. He performs, and coins *occur*.
> **CAPTAIN:** He's going to teach us to be passengers.
> **FAIRLIE:** *(spreading his arms at the set, moved almost to tears)* Look at it. A *train*. Made of *love*. And *sleds*. *(beat)* I've played in worse.

- **Fairlie's casting** (cutscene; he walks the line and assigns roles with a pencil):
  > **FAIRLIE:** *(to Pratt)* You, sir. The bishop. You have the jowls of the Church.
  > **PRATT:** *(thrilled)* I've always felt *called*.
  > **FAIRLIE:** *(to Goldie)* You. The switchwoman. No lines. Just a single, devastating *bang*.
  > **GOLDIE:** *(eight fingers up, overjoyed)* That's my *favourite* kind of part!
  > **FAIRLIE:** *(to Rufus)* Luggage.
  > **RUFUS:** I've been luggage before. *(beat)* A stagecoach. I was asleep in the boot. Got sent to Adequate.
  > **FAIRLIE:** *(to Hob)* The horses. You *are* the horses. *(Hob nods, gravely, as if this is obviously true.)*
  > **FAIRLIE:** *(to Pip)* And you, young man. Every great train has a young heir aboard. A child of privilege, travelling with his nanny, unaware of the danger. You will be *the Heir*.
  > **PIP:** *(gasping)* I'm the HEIR!
  > **CASH:** *(not quite stopping himself)* Why does it need an heir?
  > **FAIRLIE:** *Drama*, sir. A train without an heir is just *freight*.

**[FAIRLIE reaches CASH at the end of the line. Looks him up and down.]**

> **FAIRLIE:** You. The guard. Brutish. Silent. Shot in the second act.
> **CASH:** *(relieved)* Good.

- **Gameplay:** Cash walks to his mark (the "dining car" sled) to take position as the guard. The walk is
  his natural walk (the animation set Cash uses when not running: upright, unhurried, shoulders back). The
  player can't change it; that's the point.

**[FAIRLIE watches him cross the set. Lowers his pencil. Raises a hand.]**

> **FAIRLIE:** Stop. *Stop.* *(He walks slowly toward Cash.)* Who taught you to enter a room like that?
> **CASH:** It's a sled.
> **FAIRLIE:** Nobody *enters* like that any more. That's a *lost art*. That's the walk of a man who has never once in his life wondered if he was allowed to come in. *(to the Captain, electrified)* Madam, I've cast this wrong. *This* man is the First-Class Passenger.
> **CAPTAIN:** *(amused)* Cash? He's our enforcer.
> **FAIRLIE:** He's *wasted* as an enforcer. He's wasted as an *outlaw*. *(to Cash)* Sir. Give me the passenger. Give me a man whose tea is late.

```choice
id: ch3_places_everyone.casting
prompt: "FAIRLIE: Give me the passenger. Give me a man whose tea is late."
witnesses: [chr_captain, chr_pratt, chr_lettie, chr_hen, chr_pip, chr_virgil, chr_goldie]
options:
  - key: a
    label: "Play it. Play it perfectly."
    tag: refined
    line: "(CASH sits down at the cookhouse table on the dining sled. Unfolds a bandana into his lap like a napkin. Looks at the empty tin cup in front of him, then up at nobody, with the patient, glacial disappointment of a man who has been waiting four minutes. He says, quietly:) I rang."
    reply:
      - "(Silence on the set. Even Mrs. Doyle looks round.)"
      - "FAIRLIE: (a hand to his heart; hoarse) ...Two words. Two words and I believed every penny of it."
      - "LETTIE: (very quietly) That was horrible, Cash."
      - "PRATT: (writing) Sat. Down. Like. A. Duke."
      - "CAPTAIN: (slowly, and not entirely comfortably) ...That'll get you past a guard."
    effects: {cover: -5, flags_set: [rehearsed_toff]}
  - key: b
    label: "Play it badly on purpose."
    tag: rough
    line: "(CASH sits down at the table like he's falling into it, puts his boots up on it, picks his teeth with a match, and shouts:) OI! TEA! AND MAKE IT SNAPPY, YER HIGHNESS!"
    reply:
      - "FAIRLIE: (a long, pained pause) ...No. No, that's a man who's *robbed* a first-class passenger."
      - "GOLDIE: (delighted) HA! That's what *I'd* do!"
      - "FAIRLIE: (sighing; taking the pencil back up) The guard, then. Brutish. Silent. (to himself, mourning) Such feet."
    effects: {cover: 2}
  - key: c
    label: "\"I'm the guard.\""
    line: "CASH: I'm the guard. You said so. Brutish. Silent."
    reply:
      - "FAIRLIE: (stricken) But the WALK."
      - "CASH: (in the roughest voice he has) Brutish."
      - "FAIRLIE: (defeated, to the Captain) He's refusing the part, madam. It's the tragedy of the age. Men born to play kings who insist on playing doorstops."
      - "CAPTAIN: (shrugging) He's a good doorstop."
    effects: {}
```

- `rehearsed_toff` unlocks the **dressing-gown bluff** in `ch3_gilded_comet` (Objective 2): skip the dining-car
  vestibule fight by playing the passenger for real. If not set, that fight happens.

---

## Part 2: Drills

### 1. Boarding (horse to moving "train")
- Nell drives Mrs. Doyle and the set round a 300 m oval track the gang has trodden into the bowl. Mrs. Doyle
  manages 2 m/s. Nell's stopwatch is out.
  > **NELL:** The Comet's doing nine metres a second in the Narrows. Mrs. Doyle's doing *two*. *(beat)* Everybody imagine she's going faster.
  > **HOB:** *(to Mrs. Doyle)* Imagine you're going faster, friend. *(Mrs. Doyle does not imagine this.)*
- **Hob swaps in Turnip** pulling the supply wagon alone at 6 m/s for the real drill. Objective: **ride
  alongside on Biscuit and `[JUMP]` onto the supply wagon.** Three tries; Nell times them. Teaches the same
  timing window as the Comet's boarding (4 s window at matched speed).
  > **NELL:** Four point one. Four. Three point eight. *(beat; delighted)* You're getting *worse* at the slow part and *better* at the fast part. That's *perfect*.

### 2. The roofs
- The set is re-coupled and pulled by Turnip and Mrs. Doyle together (3.5 m/s). Objective: **run the
  roofs**: from the "dining" sled back over the
  observation sled (around the pickle barrel), the library wagon and the hay rack, to the strongroom wagon. The hay rack wobbles. Goldie
  throws pine cones as "bullets" (a hit staggers). Pip, the Heir, keeps sticking his head out of the
  library wagon to say his line ("Oh no! Robbers! And me an heir!") and is in the way.
  > **GOLDIE:** *(throwing)* Bang! Bang! That's a bullet! That one's a bigger bullet!
  > **LETTIE:** *(throwing, much harder, from the ridge, with terrible accuracy)* Sixty.
  > **CASH:** *(hit)* That's a pine cone!
  > **LETTIE:** It's a *sixty* pine cone.

### 3. Uncoupling
- Goldie has rigged the coupling between the "strongroom" wagon and the "Courtesy" with two kettles on the rope
  ("the angle cocks", she calls them, having asked Cash what they're called in a voice that suggests she'll
  be asking him how he knew later) and a peg ("the pin").
- Objective: **close both kettles (turn their lids), then pull the peg**, on the move. If the player pulls the
  peg first, Goldie bangs a pan with a ladle ("BRAKES! You've stopped the whole train on the bridge! Everybody's
  dead! Well, not dead. Very *embarrassed*!"), Mrs. Doyle stops (gratefully), and you go again.
  > **GOLDIE:** *(as Cash gets it right)* Angle cock, angle cock, pin. *(beat; squinting at him)* Where'd you hear "angle cock", Cash?
  > **CASH:** Railroad man in a saloon.
  > **GOLDIE:** *(happily)* I love a railroad man in a saloon. They know *everything*.

---

## Part 3: The Heir

**[A break. The set at rest. FAIRLIE directs PIP in "the Heir's scene": Pip sits at the dining sled's table
with his "nanny" (Rufus, in Dee's apron, who has been recast from luggage and has opinions about it) and
is served "breakfast" (a biscuit) by Corny as the steward.]**

**[PIP, as the Heir, sits very straight. Shakes out a bandana into his lap. Picks up a spoon, holds it
the right way, and tilts his soup plate *away* from him. Dabs his mouth. Stands when Dee walks past. Says
"Thank you, steward" without looking at Corny, the exact way Cash says "thank you" to Hob. He is doing
Cash. He is doing Cash very well.]**

`[HABIT CHECK: refined (Cash, watching from beside the set, rises from his crate as Dee passes, a beat after Pip does, so that the two of them stand up for her together) / rough (stay sitting) | -2, witnesses: chr_dee, chr_pip, chr_captain]`
If refined: **DEE** *(not stopping)*: "Sit down, both of you. I'm getting *salt*."

> **FAIRLIE:** *(transported)* Where did the boy *learn* this?
> **PIP:** *(proud, dropping character)* Cash.
**[Every head on the set turns to CASH.]**
> **DEE:** *(from the cook fire, not turning)* Mm-hm.

- If `pip_exhale` (from `ch3_the_bear_facts`): Pip, still in character, picks up a stick as a rifle, aims at
  the pickle barrel, and says, beautifully: "A gentleman fires on the exhale." **CAPTAIN:** "Who says that?"
  **PIP:** "Cash." **CORNY** *(instantly, from the steward's position, before Cash can speak)*: "I say that. I
  taught him. I was in the cavalry." **HEN:** "You were in the cavalry?" **CORNY:** "For a morning. *(beat)* It
  was a long morning." (Corny decoy: cancels the slip. No Cover change.)

**[FAIRLIE turns to CASH.]**

> **FAIRLIE:** You're his model, sir. Give the boy his notes. *(to the gang)* Notes, everyone! Notes are how we *grow*.
> **CAPTAIN:** *(arms folded, curious, watching Cash)* Go on, Cash. Give him his notes.

```choice
id: ch3_places_everyone.notes
prompt: "CAPTAIN: Go on, Cash. Give him his notes."
witnesses: [chr_captain, chr_pip, chr_pratt, chr_hen, chr_dee, chr_lettie]
options:
  - key: a
    label: "Give him real notes."
    tag: refined
    line: "CASH: (before he can stop himself; crouching beside Pip at the table) Spoon away from you, good. But you're gripping it. Lightly. Like a pen. Bread is broken, not bitten. And you stood for Dee too early: you wait till she's two steps away. Otherwise she has to stop."
    reply:
      - "PIP: (adjusting everything instantly; perfect now) Like this?"
      - "CASH: (despite himself) ...Yes. Like that."
      - "(A silence on the set.)"
      - "PRATT: (very softly) Bread is broken. Not bitten."
      - "HEN: (to nobody) There it is."
      - "FAIRLIE: (wiping his eyes) Bravo. Bravo, both of you."
    effects: {cover: -5, loyalty: {chr_pip: 2}, flags_set: [pip_perfect_manners]}
  - key: b
    label: "\"Less fork.\""
    tag: rough
    line: "CASH: Less fork. Less napkin. Eat it like you're hungry. Heirs are hungry too, they just pretend they're not."
    reply:
      - "PIP: (deflating a little; then wolfing the biscuit) Like this?"
      - "CASH: Better."
      - "FAIRLIE: (scandalised) He's turned my heir into a *stevedore*."
      - "DEE: (from the fire, a small, approving nod)"
    effects: {cover: 2, loyalty: {chr_pip: -1}}
  - key: c
    label: "\"Perfect. Don't change a thing.\""
    tag: kind
    line: "CASH: (a hand on Pip's shoulder) That's perfect, Pip. Don't change a thing."
    reply:
      - "PIP: (glowing) Really?"
      - "CASH: Really."
      - "CAPTAIN: (watching the two of them; something softening, and something noticing) ...He does do it just like you, Cash."
      - "CASH: (standing) I'm a good teacher."
      - "CAPTAIN: Of what?"
    effects: {cover: -2, loyalty: {chr_pip: 3}, flags_set: [pip_keeps_manners]}
```

- `pip_perfect_manners` / `pip_keeps_manners`: Pip's Chapter 3 to 5 camp barks use the "heir" manners set;
  each chapter, one of them fires a **-2 Habit-type slip** for Cash if Cash is nearby (Pip copies him in front
  of everyone; bible: "whatever Cash just did, Pip does five minutes later"). In Chapter 6, this is the
  material for Pip's "manners are fine, you just use them on the right people" turn.

### 4. Deacon laughs
**[RUFUS, as the nanny, has to faint in the "robbery". He does, enormously, backward off the dining sled,
taking the tablecloth, the biscuit, Corny, and the "piano" banjo with him. The banjo goes "BWANG".]**

**[A sound from the cookhouse door, where DEACON sits on his cot, wrapped in a blanket, watching. He is
laughing. A real laugh, from the belly, the first since the orchard. It turns into a cough. He waves
them off. He keeps laughing.]**

**[The CAPTAIN looks at him. Stops the rehearsal with a raised hand. Walks over and sits on the end of his
cot. The gang watches them. Nobody says anything. Then AMOS picks up his fiddle and plays something
quiet.]**

> **DEACON:** *(wiping his eyes)* That reminds me of a man I knew. Fell off a train backward in a dress.
> **CAPTAIN:** Was it you?
> **DEACON:** *(grinning)* Every word.

(No Cover or honor effect. Camp morale bonus, systems: +1 for the chapter.)

---

## Part 4: Full run

### 5. The run-through
- Objective: **one full run**, timed: board, roofs, uncouple, "strongroom" (Goldie lights a paper fuse on the
  strongbox; it pops; she's thrilled), "getaway" (everyone onto horses). Nell's target: **11 minutes** (the
  Comet's time from the Narrows to Cold Deck Landing).
- Fairlie narrates from a stump, as a chorus: "And LO, the robbers come upon the noble train! And the bishop
  RISES! *(Pratt rises.)* And the heir CRIES OUT! *(Pip: "Oh no! Robbers! And me an heir!")* And the LUGGAGE
  *(beat)* ...remains luggage."
- Systems: grade by time and mistakes. Any grade passes. Grades change the Captain's line, not the outcome.

**[Evening. The gang, exhausted, sits round the "dining car". NELL holds up the stopwatch.]**

> **NELL:** Nine minutes forty. *(beat)* That leaves us a minute twenty to be wonderful.
> **CAPTAIN:** We'll be wonderful. *(standing; to all of them)* Tomorrow night, Goldie, Lettie and Cash go up to the Widowmaker and fix the switch. The night after, the Comet. *(beat)* Step Seven.
> **GANG:** Step Seven.
> **FAIRLIE:** *(on his stump, with feeling)* Step Seven!
> **CAPTAIN:** *(a look)* You're not in the gang, Mr. Fairlie.
> **FAIRLIE:** Madam, for one golden afternoon, I *was*.

### 6. Fairlie's exit
- Pay Fairlie ($5, from Virgil, who deducts "costume damage" from it and pays $3.80). Fairlie, leaving on foot
  for Splinter with his scarf thrown over one shoulder, stops beside Cash.
  > **FAIRLIE:** *(low, just to him)* I don't know who you are, sir. I've spent forty years pretending to be people like you, and I've never once met one who didn't want to be found. *(beat)* Whoever you're hiding from, they'll know you by the walk. *(He touches his hat.)* It was an honour to share a stage.
  > **CASH:** Mr. Fairlie. *(Fairlie turns.)* How do you stop walking like that?
  > **FAIRLIE:** *(a sad, kind smile)* You don't, dear boy. You just find a part that fits it.

**Mission complete.**

---

## Fail conditions
None. The rehearsal can be repeated (Objective 5) for a better grade.

## Optional and ambient lines
- **MRS. DOYLE** (the horse; systems): stops dead if the player rides Biscuit in front of her. Resumes when
  Biscuit has gone. Hob: "She doesn't like being overtaken by a younger woman, friend."
- **WICK** (from the "parlour", in his own rocking chair): "I robbed a real one of these, once. Eighteen
  sixty-two. It *was* made of sleds. Different times."
- **VIRGIL** (watching): "This set cost us four dollars in chalk." *(beat)* "We're four dollars short."
  **EVERYONE:** "Of WHAT, Virgil?" **VIRGIL:** "*Chalk*."
- **PRATT** (in his mitre, made from a flour sack): "*Dominus vobiscum.* That means 'the Lord be with you'.
  I've checked. Fairlie checked. *(to Cash, pointedly)* I didn't need anyone *else* to check."
- **PIP** (camp, night, still in character): "Steward. My cocoa." **DEE:** "Get it yourself, Your Majesty."
- **HEN** (to Cash, quietly, at the horse line, after): "Born to play kings." *(beat)* "Actor said that." *(She
  walks off.)* (-2 only if Cash answers in any way; the player must stay silent to avoid it.)

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Casting: perfect / badly / guard | -5 / +2 / 0 | |
| Standing for Dee with Pip (Habit Check refined) | -2 | |
| Notes: real / less fork / perfect | -5 / +2 / -2 | |
| "Gentleman fires on the exhale" (Pip; Corny decoy cancels it) | 0 | |
| Answering Hen at the horse line | -2 | |

## Rewards
- `rehearsed_toff` (optional): the Comet bluff.
- Heist practice grade (systems: a small bonus to the Comet's boarding window and roof footing if the grade
  is A).
- Camp morale +1 (Deacon's laugh).
- Collectibles: Fairlie's cast list, handwritten (*"FIRST-CLASS PASSENGER: The Tall One. (Wasted.)"*); a
  playbill for *The Fairlie Players' Farewell Season* (it was).

## Notes for builders
- **The set is the Comet's layout at 1/3 scale.** Players should be able to recognise each car when they meet
  the real thing. Match the car order exactly.
- **Cash's walk** is the standard Cash walk animation; this mission just has a character comment on it. Do not
  author a special one.
- **Mrs. Doyle**: 2 m/s, never faster, no matter what. Turnip pulls the fast drills.
- **The pine cones** use the same stagger reaction as a non-lethal bullet graze, so the player learns roof
  balance under fire without dying.
