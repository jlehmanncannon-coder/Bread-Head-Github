# ch2_finishing_school: Finishing School

| Field | Value |
|---|---|
| Chapter | 2, mission 12 of 15 (new; slots after `ch2_clementine`) |
| Giver | none (ambush). Pip brings the handbill. |
| Start | Applejack Orchard camp; then the Grange Hall, Humble Pie |
| Prerequisites | `ch2_clementine` |
| Unlocks | `ch2_a_civic_donation` |
| Teaches / showcases | balance minigame, cutlery-selection minigame, timed bowing (rhythm), a Plunkett agency comedy encounter, then a nonlethal escape: lasso-cutting, net dodging, rooftop traversal, whistle-call for the horse |
| Length | 15 to 20 minutes |
| Reason to exist | After the Ball, the agency has seen Cash dance. The Board wants him "refreshed" for roll call. Plunkett escalates by logic: if he will not come to the finishing school, the finishing school will come to him. It is also the last laugh-out-loud mission before the chapter turns dark. |
| Best laugh | Mrs. Pell-Stockbridge: "I have finished eleven young gentlemen. Two were already finished. One was a spaniel, by clerical error. He took the fish knife beautifully." |

---

## Opening: the handbill

**[Camp, the day after the Ball. Everyone is sleeping it off except PIP, who runs up waving a
handbill. He has been to town for Dee's onions and come back with no onions and a plan.]**

> **PIP:** Cash! Cash! Work! In town! A day's work! "Generous"!
> **CASH:** *(taking the handbill)*

**[The handbill, in beautiful engraved type: WANTED: ONE STRONG GENTLEMAN FOR ONE DAY'S IMPROVEMENT.
GRANGE HALL, HUMBLE PIE, TEN O'CLOCK. TERMS: GENEROUS. RIDING CLOTHES ACCEPTABLE. AN OPEN EYE is
printed small in the corner.]**

> **CASH:** Pip. This says "improvement".
> **PIP:** *(reading it again, slower)* ...I read it as "employment."
> **CASH:** It's a different word.
> **PIP:** It's nearly the same word. And it's generous. *(beat)* And they said I could come too. The lady said. She said "bring a friend, we have a junior class."
> **CASH:** What lady?
> **PIP:** A big lady with a rope. She was ever so nice.

```choice
id: ch2_finishing_school.go_or_not
prompt: "PIP: Can we go? Please? It's generous."
witnesses: [chr_pip]
options:
  - key: a
    label: "Go. Keep Pip safe."
    tag: kind
    line: "CASH: We'll go. You stay by me. You don't sign anything."
    reply:
      - "PIP: (already running for his hat) I'll be by you so close you'll be sick of me!"
    effects: {loyalty: {chr_pip: 1}}
  - key: b
    label: "Tell Pip it's a trap."
    tag: half_truth
    line: "CASH: That's a trap, Pip. Lawmen print nice handbills to catch fellas like us."
    reply:
      - "PIP: (deflated, then brightening) Then we have to go and see how they do it. For when I'm an enforcer."
      - "CASH: Pip—"
      - "PIP: You said yourself, a man ought to know his enemy. You said it Tuesday."
    effects: {cover: 2}
  - key: c
    label: "Burn it. Stay home."
    tag: rough
    line: "(CASH puts the handbill in the campfire.)"
    reply:
      - "(It does not burn. It is printed on asbestos card. A second line of type becomes visible in the heat: IF THIS CARD HAS BEEN PLACED IN A FIRE, WE WILL COME TO YOU AT ELEVEN.)"
      - "PIP: (reading over his shoulder) ...They're coming to us at eleven."
      - "CASH: (getting up) We'll go to them."
    effects: {}
```

- All options lead to the Grange Hall. (Option c's card is a joke item: **Fireproof Invitation**, a Cover
  item if left in camp; tiny slip -2 if Rufus finds it and tries to cook on it.)

---

## Objectives

### 1. Enter the Grange Hall
**[The Grange Hall: a big timber barn of a building, still hung with Harvest Fair bunting. Inside, it
has been transformed overnight into a finishing school: a chalkboard, a laid dining table, a
gilt-framed mirror, potted palms, a pianist, and a row of school desks, one of them very small. Above
the stage, a banner: TONIGHT'S THEME: GRADUATION DAY.]**

**[The doors close behind them with a soft, expensive click. AGENT MABEL TUTTLE, beaming, is
standing in front of them with a rope over her shoulder. Six more agents with ropes stand politely
along the walls. MR. QUIET is at the back door, holding a card.]**

> **MABEL:** Our senior pupil! And our junior pupil! Oh, he's *perfect*. *(to an agent)* The small desk. Yes.
> **MR. QUIET:** *(card)* "MR. QUIET WELCOMES YOU TO THE ACADEMY."
> **PIP:** *(whispering)* Why's she so pleased to see you?
> **MABEL:** *(before Cash can answer, kindly, in full adherence to Rule 2: she will not say his name in front of the boy)* We're pleased to see *everybody*, dear. It's in the Handbook. You're the Junior Pupil. That's a title.
> **PIP:** *(awed)* The Junior Pupil. *(trying it out, in Cash's gravel voice)* *The Junior Pupil.*

**[MRS. ARAMINTA PELL-STOCKBRIDGE enters from behind the palms: tall, iron-grey, a lorgnette on a
ribbon, a back so straight it could level a railway. She looks at Cash the way a sculptor looks at
marble that has been left out in the rain.]**

> **ARAMINTA:** So this is the boy.
> **MABEL:** *(leaning close to Cash, discreetly, out of Pip's hearing)* Retained by the Board, sir, to ensure that on the day of roll call you are not merely *present* but *presentable*. Mrs. Pell-Stockbridge has the contract. We merely have the doors.
> **ARAMINTA:** I have finished eleven young gentlemen. Two were already finished. One was a spaniel, by clerical error. He took the fish knife beautifully. *(she lowers the lorgnette)* Sit.

**[Cash does not sit. Pip sits immediately, at the small desk, with his hands folded.]**

### 2. Lesson one: the Walk (balance minigame)
- Araminta places a book on Cash's head: *Collected Sermons on Punctuality, Volume III*. Walk the length
  of the hall (20 m) and back without dropping it. The stick tilts the head; the book slides.
- Every drop: Araminta adds another volume. ("Volume Four. On Promptness. Volume Five. On Being
  Expected.")
- **Pip** walks too, with *A Child's Garden of Deportment*, and falls over twice and then becomes
  inexplicably excellent, gliding like a swan. Mabel claps.
- **The joke:** Cash's walk is *perfect*. He hasn't done it for six years and his body remembers. The
  better he does, the more delighted the agents are and the more horrified he is.
- **Araminta** (if no drops): "...The spine remembers. The spine always remembers. You may run from a
  house, young man. You cannot run from a spine."
- `[HABIT CHECK: refined (finish the walk with a quarter-turn and a small bow to the mirror, as taught) / rough (take the book off your head and throw it at the palm) | no gang witness except Pip; Pip copies whichever you do for the rest of the chapter, which costs Cover -2 at camp later if refined]`

### 3. Lesson two: the Cutlery (selection minigame)
**[The laid table: one place setting with thirty-three pieces of silver fanned out like a peacock.
MISS DORCAS SILVERSIDE, small, ecstatic, a fork brooch, a fork hatpin, presides.]**

> **DORCAS:** Thirty-three! Isn't it glorious? Each one a little life. This is for oysters. This is for oysters that have done something. This is for when the oyster is a gift and you don't want to seem ungrateful.
> **PIP:** I eat with a stick.
> **DORCAS:** *(clutching the table)* A *stick*.
> **PIP:** And my hands. And Cash's spoon, when he's not looking. He's got a lovely spoon. He keeps it in his boot.
> **DORCAS:** *(turning slowly to Cash)* You keep a spoon in your *boot*?
> **CASH:** In case of soup.

- **Minigame:** Dorcas calls a course; pick the right implement from the fan within 2 s. Courses: the
  terrapin, the lobster salad, the asparagus, the ice dumpling, the grapes (there are grape scissors),
  the quail, the "boiled thing nobody likes".
- **The joke, again:** Cash is never wrong. His hand finds every one. Players who deliberately pick
  wrong get the exact same reaction as right ("He's *testing* me! He's testing *me*!"), because
  Dorcas cannot conceive of someone choosing the wrong fork.
- **The final course** (a set-up for choice):

> **DORCAS:** And... the mango.
> **CASH:** Nobody in the Territory has ever seen a mango.
> **DORCAS:** *(trembling)* But if they *did*.

```choice
id: ch2_finishing_school.mango
prompt: "DORCAS: And... the mango."
witnesses: [chr_pip]
options:
  - key: a
    label: "The mango fork."
    tag: refined
    line: "(CASH picks up a small two-tined fork with a curved shank that nobody on Earth uses, without hesitation.)"
    reply:
      - "DORCAS: (weeping openly) Nobody knows the mango fork. NOBODY. My own mother didn't know the mango fork."
      - "MABEL: (dabbing her eyes with a lasso) Oh, it's like a wedding."
      - "PIP: (copying, picking up the same fork, holding it up) Is this the mango one? Cash, is this it?"
    effects: {cover: -2}
  - key: b
    label: "The soup ladle."
    tag: rough
    line: "(CASH reaches past every fork and picks up the soup ladle.)"
    reply:
      - "DORCAS: (gasping) The LADLE."
      - "CASH: It's a big mango."
      - "PIP: (picking up a ladle too, delighted) It's a big mango!"
      - "DORCAS: (writing in a small book, shaking) 'Mango... ladle. Possibly regional.'"
    effects: {cover: 2}
  - key: c
    label: "Your knife. From your boot."
    tag: deflect
    line: "(CASH draws a Bowie knife from his boot, spears an imaginary mango on it, and holds it out.)"
    reply:
      - "DORCAS: (staring at the knife; then, slowly, with a scholar's wonder) Is that a fork?"
      - "CASH: Out here, if it's got a point and you're hungry, it's a fork."
      - "DORCAS: (writing furiously) 'Number Thirty-Four.' (looking up, radiant) You've given me a THIRTY-FOURTH."
    effects: {honor: 1}
```

### 4. Lesson three: the Receiving Line (timed bows)
- A line of six "dignitaries" played by agents in cardboard regalia: a duke, a bishop, a railway
  director, a widow, an ambassador, and a debutante. Each requires a different depth of bow, and a
  different greeting, on a rhythm prompt (press when the circle closes; hold for depth).
- **The debutante** is **AGENT BARTY FINCH** in a white gown, ringlets and an enormous fan.

> **BARTY:** *(curtseying, falsetto)* Charmed, Senior Pupil.
> **CASH:** Barty.
> **BARTY:** I am not Agent Finch. I am a local debutante, coming out this season.
> **CASH:** Coming out of what?
> **BARTY:** *(losing the falsetto)* ...the cake, originally. Mabel moved me to the line.

- **Pip** follows down the line and bows to every dignitary, then to Mr. Quiet, then to the piano.
- **Mr. Quiet** *(card, handed to Pip)*: "MR. QUIET IS NOT IN THE LINE. BUT THANK YOU."

### 5. Graduation
**[The pianist strikes up a march. Araminta mounts the stage with two diplomas tied in maroon ribbon.
Mabel stands at the front doors with the Lasso Brigade, beaming. Mr. Quiet stands at the back door.]**

> **ARAMINTA:** Pupils. You have walked. You have chosen. You have bowed. *(beat)* The Academy is satisfied.
> **MABEL:** *(beaming)* And now the *carriage*!
> **ARAMINTA:** *(not looking at her)* No.
> **MABEL:** ...I'm sorry?
> **ARAMINTA:** *(producing a contract, tapping a clause)* Section nine. "Graduates of the Pell-Stockbridge Academy are free to leave by the front door, at their leisure, with their diplomas." I wrote that clause in 1871 and I have never once waived it.
> **MABEL:** *(reading the clause over her shoulder; her face falls in a very professional way)* ...That's the clause.
> **ARAMINTA:** That is the clause.
> **MABEL:** *(to the Lasso Brigade, a little sadly)* Ropes down, everyone. *(to Cash)* *(low, so Pip won't hear)* Rule One, sir. The client must never be embarrassed. And Mrs. Pell-Stockbridge is *also* a client. *(beat)* It's a very difficult morning.

```choice
id: ch2_finishing_school.graduation
prompt: "ARAMINTA: Senior Pupil. Your diploma."
witnesses: [chr_pip]
options:
  - key: a
    label: "Graduate. Walk out."
    tag: refined
    line: "(CASH crosses the stage, takes the diploma with his left hand, shakes with his right, bows to exactly the correct depth, and walks out the front door through a guard of honour of seven agents holding their ropes politely at their sides.)"
    reply:
      - "ARAMINTA: (to the room, lorgnette raised) That, ladies and gentlemen, is a finished man."
      - "MABEL: (calling after him, cheerfully) Next time I'm bringing my OWN finishing school!"
      - "PIP: (running after him, clutching his diploma) We GRADUATED, Cash. We're FINISHED."
    effects: {cover: -2, flags_set: [cash_graduated, pip_diploma]}
  - key: b
    label: "Fail on purpose. Get expelled."
    tag: rough
    line: "CASH: (taking the diploma, reading it, and wiping his nose on it) Much obliged, ma'am."
    reply:
      - "ARAMINTA: (very quietly) Section ten. 'Any pupil who disgraces the diploma shall be expelled by the nearest exit.'"
      - "MABEL: (brightening enormously) The nearest exit is MY exit!"
      - "MR. QUIET: (card) 'MR. QUIET IS ALSO NEAR.'"
      - "CASH: (grabbing Pip by the collar) Run."
    effects: {cover: 2, flags_set: [cash_expelled]}
    goto: chase
  - key: c
    label: "Give your diploma to Pip."
    tag: kind
    line: "CASH: (handing his diploma to Pip, kneeling to tie the ribbon round the boy's wrist) The boy earned two. He bowed to the piano."
    reply:
      - "ARAMINTA: (long pause; then, unexpectedly, a small nod) Generosity is the last lesson. Nobody passes it. (to Mabel) He may go."
      - "MABEL: (sighing, applauding anyway) Oh, that's lovely. I hate it. That's lovely."
      - "PIP: (holding two diplomas, overwhelmed) I'm twice finished."
    effects: {honor: 3, cover: -2, flags_set: [cash_graduated, pip_two_diplomas]}
```

### 6. The chase (label `chase`; only if expelled)
- Out the side window into Humble Pie's market street. The **Lasso Brigade** (six agents) pursue on
  foot; Mabel coordinates from the Grange steps with a speaking trumpet borrowed from Ferris Upjohn.
- **Mechanics (nonlethal):**
  - Agents throw lassos (wind-up tell: a whirling loop overhead, 0.8 s). Dodge with a roll, or get
    caught and mash `[CUT]` (Cash's knife) to escape.
  - Pip is with you; if Pip is lassoed, cutting him free takes priority (Pip: "I'm caught! I'm
    *finished* AND caught!").
  - Route: market stalls, the bakery roof (Humble Pie Bakery sign: "Our pies are good. We don't like to
    say."), across the bunting lines (traversal: hand-over-hand), down to the bridge.
  - **Mr. Quiet** waits at the bridge with the net cannon. One shot, telegraphed by him bowing first.
    Dodge it (it nets a hay cart, which Mr. Quiet then apologises to with a card: "MR. QUIET REGRETS
    THE HAY.").
  - `[WHISTLE]` for Biscuit from the bridge. She comes at her own pace. Survive 15 s until she arrives.
- **Mabel barks:** "He's on the bakery! Lovely! The pastry will be good for his posture!" / "Not the
  boy, the BOY'S a junior! Juniors are excused!" / "Theme change, everyone! It's now *Graduation
  Getaway*!"
- **Failing the chase** (caught for 5 s with no cut): standard Plunketted capture (the player wakes
  aboard the Courtesy; Pip is returned to camp by an agent "with a note for the boy's guardian").
  Pomfrey has framed Cash's diploma above the washstand.

### 7. Back at camp
- **If `pip_diploma` or `pip_two_diplomas`:** Pip runs into camp waving his diploma.

> **PIP:** I'm FINISHED! Look! Pell-Stockbridge Academy! *(he bows to Dee)*
> **DEE:** *(taking the diploma, reading it, handing it back)* Finished what?
> **PIP:** Me!
> **HEN:** *(looking at Cash, not at Pip)* Academy. With a stage. In the Grange.
> **CASH:** Pip wanted to go.

```choice
id: ch2_finishing_school.pip_diploma
condition: "pip_diploma or pip_two_diplomas"
prompt: "HEN: Who gives a horse thief a diploma?"
witnesses: [chr_hen, chr_dee, chr_pip]
options:
  - key: a
    label: "It's a swindle. Pratt'll explain."
    tag: blame
    line: "CASH: It's a bunko. They print 'em and charge your folks later. Pratt's run that one."
    reply:
      - "PRATT: (from his tent, without emerging) I have run that one. It's an excellent one."
      - "PIP: (crushed) It's a swindle?"
      - "CASH: (quietly, to Pip) Keep it anyway. It's a good swindle."
    effects: {cover: 5, loyalty: {chr_pip: -1}}
  - key: b
    label: "Let Pip keep it. Say nothing."
    tag: deflect
    line: "(CASH says nothing and goes to see about Biscuit.)"
    reply:
      - "HEN: (watching him go) Hm."
      - "DEE: (to Pip, gently) Hang it up, mijo. Over the stew. Somewhere it'll get some use."
    effects: {cover: -2}
  - key: c
    label: "He earned it."
    tag: half_truth
    line: "CASH: He bowed to every person in the room and a piano. He earned it."
    reply:
      - "HEN: And you?"
      - "CASH: I bowed to the piano too."
      - "HEN: (a long look at his boots) I'll bet you did."
    effects: {cover: -5, loyalty: {chr_pip: 2}}
```

- If `cash_expelled`: Pip, at the fire: "We got expelled, Cash. Out the window. That's the best day of
  school anyone's ever had."

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Player draws a gun in the Grange Hall | Nobody reacts with alarm. Mabel: "Oh, a prop! Lovely!" Mr. Quiet takes it from him with a card ("MR. QUIET WILL HOLD THIS."). The gun is returned at graduation, cleaned. No fail; honor -2. |
| Player harms an agent | Not possible with fists inside the Hall (agents step aside politely). In the chase, knocking agents flat is allowed and expected; it is cartoon violence, agents get up and apologise. |
| Caught in the chase | Plunketted (see Objective 6). Not a mission fail: the mission completes on escape from the Courtesy. |

## Optional and ambient lines
- **ARAMINTA** (if the player idles): "Stand up straight. No. Straighter. There. Now you look like a man with a future, which is a terrible thing to look like."
- **DORCAS** (to Pip): "A stick! Tell me more about the stick. What kind of wood? Is it a dessert stick or a general stick?"
- **MABEL** (to her agents): "Ropes coiled, everyone. We are at a *school*. We do not lasso at school. Unless it's graduation."
- **BARTY** (if the player looks at him twice): "Sir, please don't look at the debutante. It breaks her."
- **PIANIST** (unnamed agent, playing): *(plays the Harrowgate Quadrille, softly, every time Cash walks past the piano; Cash hums along once if the player stands still for 10 s: tiny slip -2, witness chr_pip, who hums it at camp that night)*

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Handbill: go / trap / burn | 0 / +2 / 0 | |
| Mango: fork / ladle / knife | -2 / +2 / 0 | 0 / 0 / +1 |
| Graduate / expelled / give it to Pip | -2 / +2 / -2 | 0 / 0 / +3 |
| Camp: swindle / say nothing / he earned it | +5 / -2 / -5 | |
| Gun drawn in the Hall | | -2 |

## Rewards
- **Pell-Stockbridge Diploma**, made out, in copperplate, to "The Senior Pupil" (the agency never writes his name where the gang could read it). (Cover item if Cash kept it: -5 if found in his things.) Or Pip has one
  (or two), which he hangs over the chuck wagon until `ch2_orchard_fire`, where it burns. (If the
  `ch6` writer wants it: Pip kept the ribbon.)
- **Fireproof Invitation** (if the handbill went in the fire): joke item; makes a heat-proof trivet at
  camp.
- Flags: `cash_graduated` / `cash_expelled`, `pip_diploma` / `pip_two_diplomas`.
- Unlocks **Mrs. Pell-Stockbridge** as a recurring stranger for side writers (she runs pop-up academies
  in each region's biggest town; she is retained by the Board, not by Plunkett).

## Notes for builders
- Section nine of Araminta's contract is the comic engine: the agency is defeated by its own respect for
  paperwork (bible 4.4, "every scheme is logistics"). Keep Mabel's disappointment sincere and brief.
- Pip's walk going from terrible to perfect should be a separate animation set, not a reused Cash
  walk. The point is that he is copying Cash, and the agents think it's adorable.
- The chase is a good place for the AI team to show the Tuttle-team lasso pattern from
  `ch1_cordially_invited` in an urban space.
