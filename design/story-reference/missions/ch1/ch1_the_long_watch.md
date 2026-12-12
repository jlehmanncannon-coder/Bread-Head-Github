# ch1_the_long_watch: The Long Watch

| Field | Value |
|---|---|
| Chapter | 1, new mission (slots directly after `ch1_wages_of_sin`; mission 8 of 14) |
| Giver | the Captain (assigns the watch); Lettie Crane (the mission's partner) |
| Start | Coyote Elbow camp, the night after Coffin Bend; the lookout ridge and Coyote Creek downstream |
| Prerequisites | `ch1_wages_of_sin` |
| Unlocks | `ch1_fine_craftsmanship` (next morning) |
| Teaches | **night** (darkness, lantern light, muzzle flash giving away position), the **rifle** at range (Lettie's spare repeater), the **spyglass**, **shoot and move**, **false trails** (dragging brush to lay a track), parley at gunpoint |
| Length | 14 to 18 minutes |
| Reason to exist | Gives Lettie and Cash a whole night alone, which the chapter needs before Wren arrives and everything gets louder. Pays off the Coffin Bend robbery with consequences that come looking. Ends with a beat played completely straight. |
| Best laugh | Lettie, watching the tenth lantern go dark across the creek: "That's forty-three." Cash: "Lanterns don't count." Lettie: "Lanterns count *double*." |

**Important:** Cash's revolver jammed at Coffin Bend (`ch1_wages_of_sin` rewards) and is unusable
until `ch1_fine_craftsmanship`. This mission is played with a rifle by design. If the player owns
the farm scattergun (`ch1_a_different_stew`), it's available as a sidearm.

---

## Briefing (cutscene)

**[Night. Coyote Elbow. The gang is too wired to sleep after the job. Virgil is still counting. At
the map table, the CAPTAIN moves a chess pawn up Coyote Creek with one finger.]**

> **CAPTAIN:** Company'll send yard bulls. Not tonight, Hen says. Tomorrow.
> **HEN:** *(arriving, flat)* Tonight. Six riders. Lanterns. They found Nell's wheel tracks at the creek.
> **NELL:** *(wounded)* My tracks are *beautiful*.
> **HEN:** That's how they found them.
> **CAPTAIN:** *(a long breath)* Then we double the watch. Corny's on the ridge.
> **CORNY:** *(from the ridge, distant)* I'm awake.
> **CAPTAIN:** *(not even turning)* He's asleep. Lettie. Cash. Take the long watch. Nobody fires a shot near camp unless they mean it. I don't want those bulls knowing where we sleep.

**[LETTIE is already standing, with two rifles. She tosses one to CASH.]**

> **LETTIE:** Your pretty gun's broke. Take Ugly.
> **CASH:** *(turning it in his hands)* It's called Ugly?
> **LETTIE:** It's not *called* Ugly. It *is* ugly. Shoots honest, though. Pulls a hair left. Like you.

- The **spare repeater** ("Ugly") is lent for the mission; Lettie takes it back at dawn unless the
  player wins her bet (Objective 4). The CAPTAIN hands Cash her spyglass: "For effect. And for
  seeing."

---

## Objectives

### 1. Relieve Corny
- Walk to the ridge. CORNY is asleep in his kitchen chair, but he rises the instant Cash's foot
  touches the ridge path, eyes still closed.
> **CORNY:** Nothing to report. Some birds. *(beat)* Some *lanterns*, as of a few minutes ago. I was going to mention it.
> **LETTIE:** When?
> **CORNY:** In a vigilant manner. Certainly. Goodnight.
- He walks back to camp and lies down on his bedroll in the precise centre of it, on his back, hands
  folded. **[CASH glances at him. Corny sleeps exactly the way Cash sleeps. Cash doesn't notice.
  Hen, from her bedroll, does.]** (No Cover effect; planted for Ch3.)

### 2. Watch (spyglass, night)
- First-person spyglass view of the prairie under a half moon. Night rendering: the tallgrass silver,
  the creek a black ribbon, a far-off H.T. signal lamp on the Big Lonesome Branch. The **lanterns**
  are not visible yet. Prompt: `[SPYGLASS] Scan the creek.` Three false alarms play first, in order,
  each a short scene. The player must identify each one (look at it through the spyglass for 2 s).

**a) A light moving behind camp.**
> **LETTIE:** *(not looking)* That's Rufus. Going to the necessary. With a lantern. He takes a lantern because once, without a lantern, he fell in.
> **[Through the spyglass: RUFUS, lantern high, walking with great care. He trips on nothing. The lantern goes out. Distant:]**
> **RUFUS:** I'M ALRIGHT!

**b) A shape walking toward Goldie's powder tent.**
> **LETTIE:** *(sitting up)* That's not Rufus.
- It's **OLD WICK**, sleepwalking, holding a lit pipe, heading for the red-flagged powder tent.
  Prompt: `Stop him. Quietly.` Short stealth run down the ridge (crouch-run; don't wake camp: noise
  meter). Cash takes the pipe out of Wick's mouth and turns him around by the shoulders.
> **WICK:** *(asleep, mid-story)* —and I said to the General, sir, you can have the fort, but you can't have the *pie*—
> **CASH:** *(gently, steering)* Bed, Wick.
> **WICK:** *(asleep)* I knew your father. *(beat)* Tall man. Very tall. Couldn't sit in a carriage without taking his hat off. Hated that.
- **[CASH stops dead. His father was very tall. His father hated taking his hat off in carriages. He
  looks at Wick's sleeping face for a long moment.]** Wick shuffles back to bed. (No Cover effect.
  Builders: Wick's line is the only one in the game where his "I knew your father" includes a true
  detail, and nothing comments on it. Do not add a reaction bark.)
- Returning to the ridge:
> **LETTIE:** You've gone white.
> **CASH:** Pipe smoke.
> **LETTIE:** *(dry)* Sure.

**c) Something big in the creek.**
- **MRS. DOYLE CATHERINE**, the Shire, has slipped her hobble and is standing in the creek, in the
  moonlight, with water to her knees, looking at the moon. She is not going anywhere. She is having
  a moment.
> **LETTIE:** Leave her. Hob says she does that. Says she's thinking about her mother.
> **CASH:** Do horses do that?
> **LETTIE:** Hob says everybody does that.

**The watch conversation.** Between alarms, ambient two-hander dialogue plays while the player scans
(interruptible; resumes where it left off):

> **LETTIE:** What's a Directors' Discretionary?
> **CASH:** What?
> **LETTIE:** The red purse. Virgil said it was for discretion. That's not an answer, it's a word.

```choice
id: ch1_the_long_watch.discretionary
prompt: "LETTIE: That's not an answer, it's a word."
witnesses: [chr_lettie]
options:
  - key: a
    label: "Explain it."
    tag: refined
    line: "CASH: It's a fund the board votes itself outside the audited accounts. For entertaining. Gifts. Favours. Sometimes legislators. It doesn't go through the general ledger, so the shareholders never—"
    reply:
      - "LETTIE: (lowering the spyglass) The shareholders never what?"
      - "CASH: (quietly) ...Find out. Is what I heard. In jail."
      - "LETTIE: You've been to a lot of educational jails, Cash."
    effects: {cover: -5}
  - key: b
    label: "\"Money for rich men's lunches.\""
    tag: rough
    line: "CASH: Money rich men spend on lunch so they don't have to spend their own."
    reply:
      - "LETTIE: (considering it) Three hundred dollars of lunch."
      - "CASH: Big lunch."
      - "LETTIE: (back to the spyglass) I hope they're hungry tomorrow."
    effects: {cover: 2}
  - key: c
    label: "\"Ask Virgil.\""
    tag: deflect
    line: "CASH: Ask Virgil. He's the one with the column."
    reply:
      - "LETTIE: I asked Virgil. He said 'discretion'. Then he said we were four dollars short."
      - "CASH: Of what?"
      - "LETTIE: (together with Cash) Of what."
    effects: {}
```

> **LETTIE:** *(after a while)* You nearly said something today. At the strongbox.
> **CASH:** *(very still)* Did I.
> **LETTIE:** Captain heard it. I saw her face. She does a face when she's decided not to have heard a thing. *(beat)* She did it.
> **CASH:** What did I nearly say?
> **LETTIE:** *(looking at him, then away)* I wasn't close enough to hear. Lucky for you. Or me.

(No choice. This is Lettie telling him she noticed and choosing not to know. It lands harder silent.)

### 3. The lanterns (night rifle)
**[Through the spyglass, downstream, 600 m: six lanterns bobbing along the creek bank. Then a dog
baying. SIX H.T. YARD BULLS on horseback and a bloodhound on a long rope, following the buckboard's
wheel ruts toward camp. At their head, under a slouch hat, YARD BOSS LEMUEL STACK, H.T. Railroad
Police, Big Lonesome Division.]**

> **LETTIE:** Six. And a dog. They'll be at the bend in ten minutes and at camp in twenty.
> **CASH:** We wake everyone.
> **LETTIE:** And everyone runs, and Mrs. Doyle won't, and Wick's asleep, and Goldie's got a tent full of feelings. *(She works the lever on her rifle.)* Or we make 'em go home.
> **CASH:** Captain said no shots near camp.
> **LETTIE:** So we go away from camp.

- **Objective: Get downstream of the bulls without being seen.** Ride or walk 400 m down the far
  bank in darkness. Lanterns create light pools; stay out of them. The bloodhound is the danger: if
  Cash gets within 60 m upwind, it bays and the bulls turn.
- **Objective: Put out their lights.** Lettie takes one bank, Cash the other. **Night rifle
  tutorial:**
  - Prompt: `Lanterns are targets. Shoot the lights.` Each lantern hit gutters and dies with a pop of
    glass; the bull holding it yelps and drops it.
  - Prompt (after the first shot): `Your muzzle flash shows them where you are. Fire, then move.`
    The bulls return fire at the last muzzle flash they saw. Staying put after a shot draws a volley
    3 s later (non-lethal at that range, but stinging; a "graze" status). Lettie demonstrates: shoot,
    roll, shoot from a new rock.
  - FOCUS works and is the intended way to take two lanterns in one breath. Fontcourt, quietly:
    > **FONTCOURT (V.O.):** In the dark, young master, one listens with the elbow.
    > **CASH:** *(under his breath)* That doesn't mean anything.
    > **FONTCOURT (V.O.):** It meant something to *me*.
- **Lettie barks (across the creek, in a carrying whisper):**
  - "That's forty-two. Lanterns count."
  - "Move. MOVE. They saw your flash. You glow like a church."
  - "Don't hit the men. Don't hit the dog. The dog's just doing his job."
  - On the tenth lantern (they relight from spares; there are 10 in total): "That's forty-three." **CASH:** "Lanterns don't count." **LETTIE:** "Lanterns count *double*."
- **Yard bull barks (in the dark):**
  - "Who's there? Show yourself! Or don't! Probably don't!"
  - "That's two rifles. That's three. That's FOUR. There's a whole army in that grass!"
  - "I can't see my hand! Is this my hand? Is this *anybody's* hand?"
  - "Boss, the dog's lying down. Why's the dog lying down?" (The hound has found Lettie's jerky.)
- **Lethal option.** The player can shoot the bulls. It is not blocked. Each bull killed: honor -5,
  and Lettie stops talking to him for the rest of the mission except to say, once, "We're not
  killers, Cash. We're a list of grievances." Builders: Stack cannot be killed before Objective 4
  (he's behind a cutbank; scripted).

**False trail (optional, recommended):** Lettie calls across: "They'll find the ruts again in the
morning. Lay 'em a new one." Prompt: `[DRAG BRUSH]` from Biscuit's saddle horn: a mesquite branch
that leaves a broad, fake wagon track. Ride 1.5 km south, away from camp, toward the Adequate road.
The bulls' dog follows the drag. If done: `false_trail_laid` (Objective 4 option b improves, and the
bulls don't return in Chapter 1 ambient).

### 4. Parley in the dark
**[All the lanterns are out. Moonlight only. The bulls have bunched behind a cutbank. A voice,
tired, calls out of the dark. It is YARD BOSS STACK, and he sounds like a man who has done this a lot
for not much money.]**

> **STACK:** You out there. Whoever's got the rifles. I'm Stack. H.T. Railroad Police, Big Lonesome. I'm going to stand up now and I'd take it kindly if you didn't shoot me in the face.
- He stands. Hands empty. Silhouette against the stars.
> **STACK:** You hit ten lanterns at two hundred yards at night. I've got men been with the company eleven years can't hit a barn in the day. *(beat)* Company docks us for every lantern. Fifty cents a lantern. I'm going home five dollars short and no robbers. You understand my difficulty.

**[Across the creek, LETTIE's silhouette lowers her rifle a fraction, looking at Cash's position.
It's his call.]**

```choice
id: ch1_the_long_watch.parley
prompt: "STACK: You understand my difficulty."
witnesses: [chr_lettie]
timer_s: 10
default: c
options:
  - key: a
    label: "Pay for the lanterns."
    tag: kind
    line: "CASH: (from the dark) Five dollars. On the rock by the creek. For the lanterns. Go home, Stack."
    reply:
      - "(A long silence. STACK walks to the rock. Finds the money. Counts it. Laughs, once, softly, like a man who didn't expect to.)"
      - "STACK: (to the dark) ...The company's going to ask me who paid for the lanterns."
      - "CASH: Tell them the H.T. did."
      - "STACK: (putting on his hat) Since when?"
      - "(He mounts. The bulls ride away south, quietly.)"
      - "LETTIE: (later, on the ridge) You paid the railroad police to leave. With your share."
      - "CASH: Their lanterns."
      - "LETTIE: (shaking her head, smiling despite herself) You're the worst outlaw I ever met."
    effects: {money_usd: -5, honor: 5, loyalty: {chr_lettie: 1}, flags_set: [paid_stack]}
  - key: b
    label: "Lie: \"Thorne's land. No warrant.\""
    tag: blame
    line: "CASH: You're on Thorne's Crossing land, Stack. Company took it, but the deed's in dispute. You've got no warrant on disputed land. Read your own regulations. Section four."
    reply:
      - "STACK: (a pause) ...Is there a section four?"
      - "CASH: There's always a section four."
      - "STACK: (sighing) There is always a section four. (louder) Mount up! We're on disputed land!"
      - "BULL: (in the dark) What's disputed land?"
      - "STACK: Land you don't get paid enough to stand on."
      - "LETTIE: (later, on the ridge) Section four."
      - "CASH: (staring at the prairie) Every railroad's got a section four."
      - "LETTIE: How'd you know that?"
      - "CASH: (beat) I didn't. I guessed. It's a good number."
    effects: {cover: -2, flags_set: [stack_section_four]}
  - key: c
    label: "Shoot his hat off."
    tag: rough
    line: "(CASH fires once. STACK's slouch hat leaves his head and lands in the creek.)"
    reply:
      - "STACK: (very still; then, quietly) ...Understood."
      - "(He wades in, retrieves the hat, puts it on wet, and mounts. The bulls ride away fast.)"
      - "STACK: (calling back, not angry, just tired) That's a dollar hat! They'll dock me for the hat!"
      - "LETTIE: (later, on the ridge) That's forty-four."
      - "CASH: Hats don't count."
      - "LETTIE: Hats count. Ask Orville."
    effects: {cover: 1, loyalty: {chr_lettie: 1}}
```
- If `false_trail_laid` and not option a or c: Stack adds, "And whoever dragged that brush south, it
  was a good drag. We'll follow it in the morning. To Adequate, I expect." Builders: the bulls
  appear in Adequate during `ch1_fine_craftsmanship` as ambient NPCs searching the livery (no
  combat; Stack tips his hat to Cash with no idea who he is).
- `paid_stack`: Stack becomes a recurring decent-company-man cameo. In Chapter 7 (Union Terminal or
  the People's Line ending), he's one of the railroad police who stands aside (suggestion for the Ch7
  writer; not required).

### 5. Before dawn (straight beat)
**[The ridge. The bulls are gone. The moon is down. The prairie is entirely dark except for the
first grey line in the east. CASH and LETTIE sit on the ridge with the rifles across their knees.
Below, the camp sleeps. Mrs. Doyle is still standing in the creek. Nobody plays music. This scene
plays completely straight. No jokes until the last line.]**

> **LETTIE:** I thought you were dead. Those three days.
> **CASH:** I know.
> **LETTIE:** I said you'd come back. I said it eleven times. I meant it maybe six.
> **CASH:** *(quietly)* Six is a lot.
> **LETTIE:** *(not looking at him)* Tell me one true thing, Cash. Doesn't have to be a big one. I just want one I know is true.

**[A long silence. The creek. The grey line widens.]**

```choice
id: ch1_the_long_watch.one_true_thing
prompt: "LETTIE: Tell me one true thing."
witnesses: [chr_lettie]
options:
  - key: a
    label: "\"My father died this summer.\""
    tag: half_truth
    line: "CASH: My father died. This summer. I didn't go."
    reply:
      - "(LETTIE turns and looks at him for the first time all night.)"
      - "LETTIE: I'm sorry."
      - "CASH: Don't be. I didn't know him. He wrote to me. Not letters. (beat) Instructions."
      - "LETTIE: Was he a good man?"
      - "CASH: (a long time) He was a busy one."
      - "LETTIE: (nodding slowly) Mine was neither. (She looks out at the dark.) He used to say I put on airs. For reading the labels on cans out loud. I was six. (beat) I stopped reading out loud."
      - "CASH: Only out loud?"
      - "LETTIE: (a very small smile) I'll tell you about the river some other time."
    effects: {honor: 2, loyalty: {chr_lettie: 2}, flags_set: [told_lettie_father]}
  - key: b
    label: "\"I was scared too.\""
    tag: kind
    line: "CASH: I was scared I wasn't coming back. Those three days. I thought I'd lost all of it."
    reply:
      - "LETTIE: All of what?"
      - "CASH: (looking down at the camp: the fire, the tents, Mrs. Doyle in the creek) This."
      - "LETTIE: (after a long moment) It's not much."
      - "CASH: It's everything I've got."
      - "LETTIE: (quietly) Yeah. Mine too."
    effects: {loyalty: {chr_lettie: 1}, flags_set: [told_lettie_scared]}
  - key: c
    label: "Make a joke."
    line: "CASH: I once ate a whole goose. By myself. Christmas."
    reply:
      - "LETTIE: (a breath out, not a laugh) That's not true."
      - "CASH: No."
      - "LETTIE: (standing, picking up her rifle) That's alright. (beat) I'll ask again. I'll keep asking, Cash. One of these nights you'll be too tired to lie."
    effects: {loyalty: {chr_lettie: -1}, flags_set: [lettie_will_ask_again]}
```

**[The sun comes up over Big Lonesome. It is enormous and gold and it does not care about either of
them. They watch it in silence.]**

**[Then, from behind them, footsteps. CORNY, fully rested, hat on straight, stretches, and surveys the
creek, which is full of floating broken lanterns, a soaked slouch hat (if option c), and a Shire in
the water.]**

> **CORNY:** Morning. Nothing to report? *(He looks at the creek.)* ...Some lanterns.

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| The bulls reach camp (player too slow, or the dog bays and they follow the player home) | Fail: "The company found Coyote Elbow. The Captain will never trust the watch again." Restart at Objective 3. |
| Player fires a shot within 150 m of camp during Objectives 3 to 4 | Fail: "You told them where we sleep." (Lettie.) Restart at Objective 3. |
| Player wakes the camp during the Wick stealth run (noise meter full) | Not a fail. Goldie shouts "WHO'S SMOKING?", Wick wakes and tells the pie story to everyone, Cover 0, honor 0, and the Captain's line at dawn becomes: "I heard about the pie." |
| Player shoots Lettie | Blocked (as in `ch1_bottles_and_manners`): "You're aiming at me. I can tell. Don't." |

## Optional and ambient lines
- **LETTIE** (idle, scanning): "Owl. Owl. Owl. Rufus. Owl."
- **LETTIE:** "You hold a rifle different from a pistol. Most men hold everything the same. Like a shovel."
- **CASH** (scanning, if the player idles 60 s): "...Nothing to report. Some birds." **LETTIE:** "Don't you start."
- **HEN** (from her bedroll, eyes open, as Cash passes back to the ridge with Wick's pipe): "Both of you sleep on your backs." **CASH:** "Who?" **HEN:** *(eyes closing)* "Hm."
- **STACK** (if the player approaches him later in Adequate, `paid_stack`): "Morning. You look like a fella who's good with lanterns." *(He has no idea. Or does he. He doesn't.)*
- **YARD BULL** (riding away, any branch): "I'm putting in for a transfer. To anywhere with a roof."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Discretionary: explain / lunch / Virgil | -5 / +2 / 0 | |
| Each yard bull killed (not blocked) | | -5 |
| Parley: pay / section four / shoot hat | 0 / -2 / +1 | +5 / 0 / 0 |
| One true thing: father / scared / goose | 0 / 0 / 0 | +2 / 0 / 0 |

Expected net: Cover -7 to +3.

## Rewards
- **Ugly** (Lettie's spare repeater): kept if the player put out at least 8 of the 10 lanterns.
  Lettie, at dawn, not looking at him: "Keep Ugly. Ugly likes you. Pulls a hair left." Otherwise she
  takes it back and the player gets a box of rifle cartridges. (Gunplay team: a plain, worn
  lever-action carbine; the gang's first rifle in Cash's hands.)
- Lettie's hat-band score: +2 to Lettie (lanterns count double). Contest it in later dialogue.
- Spyglass unlocked as a tool (the Captain says keep it: "I've got another one. For effect.").
- Flags: `false_trail_laid`, `paid_stack` / `stack_section_four`, `told_lettie_father` /
  `told_lettie_scared` / `lettie_will_ask_again`.

## Notes for builders
- **Night is the star.** This is the first full-dark mission in the game. Moonlight should be
  readable but low; lanterns should be the brightest things on screen; muzzle flash should light the
  shooter's face for one frame. Gunplay team: muzzle flash revealing position is the core loop here.
- **The straight beat (Objective 5) gets no music until the sun clears the horizon.** No comic
  ambient barks may fire during it; suppress camp barks within 200 m.
- `told_lettie_father` is a payoff seed: at the Chapter 5 reveal, Lettie can say "Cornelius
  Harrowgate the Third died this summer. You told me your father died this summer. On the ridge. You
  told me the truth and I didn't hear it." (Suggestion for the `ch5` and `ch6_rain_check` writers.)
- `lettie_will_ask_again`: Lettie asks "One true thing?" once per chapter at a quiet camp moment
  until Cash answers truthfully. It is never a joke.
- The "river" is planted here and deliberately left untold; `ch6_rain_check` owns it.
