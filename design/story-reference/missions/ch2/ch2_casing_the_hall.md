# ch2_casing_the_hall: Casing the Hall

| Field | Value |
|---|---|
| Chapter | 2, mission 4 of 9 (plot.md order) |
| Giver | the Captain |
| Start | Gallows Knoll, the wooded ridge above Harrowgate Hall, late afternoon |
| Prerequisites | `ch2_humble_pie` (`hall_kitchen_hired`) |
| Unlocks | `ch2_below_stairs` |
| Gang present | the Captain, Hen |
| Teaches / showcases | **spyglass marking** (tag guards, doors, routes; marks persist into the Ball), stealth scouting on foot with patrol cones, social |
| Length | 15 to 20 minutes |
| Reason to exist | Lets the player see the house Cash grew up in through the eyes of the woman who wants to rob it, and lets him choose how much of himself to give away to help her. |
| Best laugh | Captain: "You've a gift for houses, Cash." Cash: "I've robbed a lot of houses." Captain: "You've robbed four." Cash: "I've looked at a lot of houses." |

## Location: Harrowgate Hall
Ninety-six rooms of honey-coloured stone on a low rise above a lake. A long poplar avenue to the front;
a walled park (3 m wall, 4 km round); a kitchen court and stable yard on the east side; terraces down to
the lake on the south; the **ornamental lake** with a wooden island where the fireworks will be fired
from on the night of the Ball. Gate lodges on the avenue and at the kitchen lane. The **strongroom** is on
the first floor of the east wing, behind the steward's office (Ball writer: canon from here).

---

## Part 1: The ridge

**[GALLOWS KNOLL. Late sun. The CAPTAIN lies on her belly in the bracken with her spyglass. HEN lies
beside her, with her own. CASH lies beside them with Pratt's spyglass, which has a crack across the lens.
Below them, golden in the light, enormous, calm: HARROWGATE HALL.]**

**[A long, slow pan across the house. The fiddle comes in, and it is beautiful, and it is played
completely straight. Cash does not look through the spyglass. He doesn't need to.]**

> **CAPTAIN:** *(softly, almost respectfully)* Look at it. Ninety-something rooms.
> **CASH:** *(automatically)* Ninety-six.
> **CAPTAIN:** *(lowering the glass)* You counted?
> **CASH:** *(beat)* Windows. Counted windows. Divided by... rooms.
> **HEN:** *(still looking through her glass)* Rooms have different numbers of windows.
> **CASH:** I averaged.

> **CAPTAIN:** *(back to her glass; quietly)* Know how many rooms we had at Thorne's Crossing? Three. One for us, one for the stove, one for Jacob's books. He had eleven books. *(beat)* After, I kept the seed corn in there.

**[Nobody says anything for a moment. Hold on Cash.]**

> **CAPTAIN:** Right. *(the preacher's cadence returns)* Children. We have a door, thanks to Dee. We have a night, thanks to the Harrowgates and their party. What we want is a *path*. Kitchen to silver to horses. Mark everything.

### 1. Spyglass marking (tutorial)
- Prompt: `[SPYGLASS]` to raise, `[MARK]` to tag. Markable: gate lodges, watchmen (and their routes,
  which draw as dotted lines after 10 s of observation), dogs, doors, the fireworks island, the
  kitchen court, the stable yard. **Marks persist into `ch2_harvest_ball`** as map icons.
- Hen calls out things the player misses: "Watchman. Kitchen lane. Walks like his boots are new."
  "Dog. Big. Two of them. Asleep, or pretending."
- **The fireworks.** Mark the island.
> **CAPTAIN:** What's that, on the water?
> **CASH:** Fireworks platform. They fire them at ten. Twenty minutes. Everybody in the house goes out onto the south terrace to watch, even the— *(stops)*
> **HEN:** Even the what?
> **CASH:** ...Even the dogs, I'd think. Dogs like a bang.
> **CAPTAIN:** *(delighted, writing in her notebook)* Ten o'clock, twenty minutes, whole house on the terrace. Cash, you're a natural.

---

## Part 2: The three guesses

The Captain asks three questions about the layout. Each is a choice. Answering **right** impresses her
and costs Cover (-2). Answering **wrong on purpose** gains Cover (+2) but writes a dead end into the plan,
which Cash will have to fix himself, alone, during the Ball (flags for the Ball writer).

### 2. Guess one: the kitchens

> **CAPTAIN:** Kitchens. Where are they? Big house like that, I'd say the back. North side, out of the sun.

```choice
id: ch2_casing_the_hall.guess_kitchens
prompt: "CAPTAIN: Kitchens. North side, out of the sun?"
witnesses: [chr_captain, chr_hen]
options:
  - key: a
    label: "East wing, half underground."
    tag: refined
    line: "CASH: East. Half underground. See the little windows at grass level, by the clock court? Kitchens. They put them east so the smell blows away from the drawing rooms in a west wind."
    reply:
      - "CAPTAIN: (staring at him; then through the glass; then back at him) Well, I'll be."
      - "HEN: (writing in her own notebook) 'Smell. West wind.'"
    effects: {cover: -2, flags_set: [guess_kitchens_right]}
  - key: b
    label: "North side. Like you said."
    tag: rough
    line: "CASH: North. Like you said."
    reply:
      - "CAPTAIN: (pleased, marking the north front on her sketch) North. Good."
      - "(CASH looks at the north front, which is the library, the chapel, and a sheer wall with no doors in it at all.)"
    effects: {cover: 2, flags_set: [ball_dead_end_kitchens]}
```

### 3. On foot: along the park wall
- Objective: **Follow the park wall to the kitchen lane.** Stealth on foot, 900 m. Hen leads; the
  Captain follows Cash. Watchman **Hesketh Dorn** walks the outside of the wall on a fixed route,
  counting his rounds aloud, which tells the player exactly where he is.
- **HESKETH** (patrol barks): "Round forty-one. Wall. Wall. Tree. Wall." / "Round forty-two. Same wall." / "Somebody should count *me*."
- If spotted (3 s grace): **HESKETH:** "Oi. ...Is that a picnic? You can't picnic on the wall side. Picnic's on the lake side. *(beat)* I don't make the rules. I don't know who does." He walks on. (Hesketh is too bored to raise an alarm. Second sighting: he blows a whistle and the scouting resets to the checkpoint.)

### 4. Guess two: the silver

**[A gap in the wall, where a tree root has pushed the stones out. Through it: the east wing close up, the
first-floor windows with iron bars behind the glass.]**

> **CAPTAIN:** Silver. A house like that keeps it in a strongroom. Cellar, I'd bet. Thick walls, no windows.
> **HEN:** Those first-floor windows have bars. Inside the glass.

```choice
id: ch2_casing_the_hall.guess_silver
prompt: "CAPTAIN: Silver's in the cellar, I'd bet."
witnesses: [chr_captain, chr_hen]
options:
  - key: a
    label: "First floor. Behind the bars."
    tag: refined
    line: "CASH: First floor. Behind the barred windows. The steward's office is the room in front of it; the strongroom door's behind his desk. Cellars flood here. Clay soil."
    reply:
      - "CAPTAIN: Clay soil."
      - "CASH: The whole valley. Ask the pugs."
      - "HEN: (very quietly, not to anyone) The pugs."
      - "CAPTAIN: (marking it, grinning) First floor."
    effects: {cover: -2, flags_set: [guess_silver_right]}
  - key: b
    label: "Cellar. Bound to be."
    tag: rough
    line: "CASH: Cellar. Bound to be."
    reply:
      - "CAPTAIN: Cellar it is."
      - "(CASH knows exactly what is in the cellar. Forty years of wine and a great deal of standing water.)"
    effects: {cover: 2, flags_set: [ball_dead_end_silver]}
```

### 5. The gardener's boy
**[The kitchen lane gate. Beyond it, a long walled kitchen garden. On his knees among the cabbages, an old
man in a sack apron and a boy's flat cap, weeding: FENNIMORE QUILL, aged 71, still and forever the
gardener's boy. From somewhere deep in a yew hedge, a terrible voice bellows.]**

> **SEPTIMUS:** *(unseen)* BOY.
> **FENNIMORE:** *(not looking up)* Coming, Mr. Rowe. *(he doesn't move)* He's ninety-six. Won't retire. I've been the boy since I was thirteen. *(He looks up, sees them at the gate, and smiles.)* Afternoon. Are you the caterers?
> **CAPTAIN:** *(smooth as butter)* Scouting the kitchen lane for the wagons, sir. For the Ball.
> **FENNIMORE:** Lovely. Wagons come in this way. Mind the gate; it sticks. *(He gets up, slowly, knees cracking, and starts the long walk to the gate.)*

[HABIT CHECK: stand at the gate and wait for him to open it for you / open it yourself | -2]

- Refined: Cash stands, gloved hands folded, while a seventy-one-year-old man limps forty metres to open a gate for him. **HEN:** *(flatly)* "You waiting for something?" **CASH:** "...Thinking." **CAPTAIN:** *(already shoving the gate)* "Think and push, Cash." Fennimore, arriving, takes a much longer look at the man who waited.
- Rough: Cash shoves the sticking gate open with his shoulder. **FENNIMORE:** "Oh! Strong lad. *(arriving)* Thank you. Nobody ever does that for the boy."

**[FENNIMORE reaches them. He looks at Cash. He keeps looking.]**

> **FENNIMORE:** Have I seen you somewhere?

**[Recognition meter over FENNIMORE. It fills as he squints.]**

> **FENNIMORE:** You've a look of... *(he frowns, fishing in sixty years of faces)* ...there was a young master. Climbed my espaliered pear, once. Broke it. Sat in the top crying, not because he'd hurt himself but because he'd hurt the pear. *(He smiles at Cash, kindly.)* You've his chin.

**Main choice (Fennimore).**

```choice
id: ch2_casing_the_hall.fennimore
prompt: "FENNIMORE: You've his chin."
witnesses: [chr_captain, chr_hen]
timer_s: 7
default: b
options:
  - key: a
    label: "Ask about the pear."
    tag: kind
    line: "CASH: (before he can help it, gently) Did the pear live?"
    reply:
      - "FENNIMORE: (beaming) It did! I bound it up. It's there. (He points: a pear tree flat against the wall, with a thick old scar halfway up.) Fruits every year. Bit lopsided. Like all of us."
      - "CASH: (looking at it a beat too long) Good."
      - "CAPTAIN: (fondly) Soft as butter, this one."
      - "HEN: (watching Cash's face, saying nothing)"
    effects: {cover: -2, honor: 1, flags_set: [fennimore_pear]}
  - key: b
    label: "Never been here."
    tag: deflect
    line: "CASH: (hat lower) Never been to the valley in my life, sir."
    reply:
      - "FENNIMORE: (squinting harder) No. No, I suppose not. He'd be thirty now. And rich. (He chuckles.) Not riding about with caterers."
      - "SEPTIMUS: (unseen) BOY."
      - "FENNIMORE: (not moving) Coming, Mr. Rowe."
    effects: {}
  - key: c
    label: "Blame the chin."
    tag: blame
    line: "CASH: Lot of men have this chin. My father's. His father's. Common chin."
    reply:
      - "FENNIMORE: (nodding seriously) There's a lot of chins about."
      - "CAPTAIN: (looking at the chin) It's a good chin."
      - "HEN: (very drily) It's a common chin, Captain."
    effects: {cover: 2, honor: -1}
```

> **FENNIMORE:** *(waving them through)* Kitchen door's at the end. Mrs. Abernethy's in a temper; it's the Ball. Don't touch the asparagus. *(beat)* Nobody's touched the asparagus since 'seventy-one.

### 6. Guess three: the way up

**[Inside the kitchen lane, out of sight of the house, behind the potting sheds. The Captain spreads her
sketch on an upturned barrow.]**

> **CAPTAIN:** So. We're in the kitchen, with Dee. Fireworks go off. Whole house on the terrace. We need to get from the kitchen to the silver, unseen. Main stairs?
> **CASH:** Main stairs go through the hall. Footmen.
> **CAPTAIN:** Then how?

```choice
id: ch2_casing_the_hall.guess_route
prompt: "CAPTAIN: Kitchen to the silver, unseen. Then how?"
witnesses: [chr_captain, chr_hen]
options:
  - key: a
    label: "The back stairs. Servants' stair."
    tag: refined
    line: "CASH: Servants' stair. Every house like that has one: runs from the kitchen passage straight up to the first floor, behind the panelling. There'll be a green baize door at the top. Push it, don't pull. It's hung to swing one way so the footmen can come through with trays."
    reply:
      - "CAPTAIN: (slowly) Green baize."
      - "CASH: To muffle the noise. So the family doesn't have to hear the servants being alive."
      - "(A short silence.)"
      - "CAPTAIN: (quietly) Now that I believe."
    effects: {cover: -2, flags_set: [guess_route_right]}
  - key: b
    label: "Climb the ivy."
    tag: rough
    line: "CASH: Ivy. Up the east front. Through a window."
    reply:
      - "CAPTAIN: (looking at the ivy through the spyglass) It's thick."
      - "CASH: Thick as a rope."
      - "(It is Virginia creeper, planted in 1871, and will not hold a cat.)"
    effects: {cover: 2, flags_set: [ball_dead_end_route]}
```

### 7. The gift for houses
**[The Captain folds the sketch. She looks at Cash for a long moment, with real pride. The low sun is on the
house behind him.]**

Line variants by the number of right answers (guesses right + `estates_named` from
`ch2_greener_pastures` counted as one extra if 2 or more):

- **2 or more right:**
> **CAPTAIN:** You've a gift for houses, Cash.
> **CASH:** I've robbed a lot of houses.
> **CAPTAIN:** You've robbed four.
> **CASH:** *(beat)* I've looked at a lot of houses.
> **CAPTAIN:** *(laughing, clapping him on the shoulder)* Then look at this one like it owes you. *(to Hen)* Didn't I say? Didn't I say he was born for this?
> **HEN:** *(looking at the house, then at Cash)* You said.

- **0 or 1 right:**
> **CAPTAIN:** *(cheerfully)* Well, we'll learn the rest on the night. You're no architect, Cash.
> **CASH:** No, ma'am.
> **HEN:** *(very quietly, as the Captain walks ahead)* North side's all library. No doors. You knew that.
> **CASH:** *(not stopping)* Did I?
> **HEN:** *(beat)* Fine. *(She doesn't push. She marks it in her notebook.)*

### 8. The plan
**[Back on Gallows Knoll at dusk. The house lights up below them, window by window, like someone counting.
The Captain lays out the plan with stones on a flat rock.]**

> **CAPTAIN:** Step Four, part two. Dee's in the kitchen with Pip and whoever she can get past the housekeeper. Pratt, me and Cash come in as extra waiters with the caterers' wagons. Goldie stays with the horses at the kitchen lane. Nell has a carriage ready on the avenue. At ten, fireworks. Whole house on the terrace. We go up, take the silver, come down, leave. Nobody gets hurt. *(She sets the last stone.)* Nobody gets hurt, children. We're not *them*.
> **HEN:** And if somebody recognises one of us?
> **CAPTAIN:** *(laughing)* Who'd recognise us? We've never been within a mile of a place like this.

**[She stands, brushing off her knees, and walks to the horses. Hen follows. Cash stays a moment longer,
looking at the lit window on the second floor, west end, where a single lamp is burning late.]**

> **HEN:** *(calling back, without turning)* Cash.
> **CASH:** Coming.

**Mission complete.** Objective card: *Somebody in that house is still awake.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| Spotted twice by watchmen | Checkpoint restart (Hesketh's whistle). Not a mission fail. |
| Cash or a gang member enters the house | Fail: "Not tonight. Tonight is for looking." Restart at Objective 3. |
| Firing a weapon on the estate | Fail: "The whole valley heard that." Restart at last checkpoint. |

## Optional and ambient lines
- **SEPTIMUS** (from hedges, at intervals, never seen): "BOY." / "BOY. THE ASPARAGUS." / "...BOY?" *(Fennimore, every time: "Coming, Mr. Rowe.")*
- **FENNIMORE** (if the player talks to him again): "Fifty-eight years. When he goes, I'll be head gardener. I'll need a boy. *(beat)* I'll be very kind to him."
- **HESKETH** (patrol): "Round forty-three. Wall's still here. Good wall."
- **CAPTAIN** (on the ridge, through her spyglass): "There's a woman in a window on the second floor. West end. Writing. *(beat)* Who writes at this hour?" **CASH:** *(very still)* "...Rich people." **CAPTAIN:** "Mm."
- **HEN** (while marking): "Dog. No. Statue of a dog. *(beat)* No. Dog."
- **CAPTAIN** (seeing the poplar avenue): "Look at that drive. You could fit my whole farm in the turning circle."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| "Ninety-six." (scripted) | 0 (folded into the averaging joke; Hen suspicion +1) | |
| Guess kitchens: right / wrong | -2 / +2 | |
| Guess silver: right / wrong | -2 / +2 | |
| Gate Habit Check (refined) | -2 (Fennimore's Recognition starts at 30%) | |
| Fennimore: pear / never been / chin | -2 / 0 / +2 | +1 / 0 / -1 |
| Guess route: right / wrong | -2 / +2 | |

## Rewards
- **Ball map**: every mark made in this mission appears on the map in `ch2_harvest_ball`.
- Plan flags: `guess_kitchens_right` or `ball_dead_end_kitchens`; `guess_silver_right` or
  `ball_dead_end_silver`; `guess_route_right` or `ball_dead_end_route`.
- Collectible: *the Captain's Sketch of Harrowgate Hall* (journal), with her annotations ("Kitchens:
  per Cash." / "Silver: per Cash. Clay soil?? Pugs??").

## Notes for builders
- **Ball writer:** each `ball_dead_end_*` flag means the gang's plan sends them somewhere wrong (a
  doorless north wall; a flooded cellar; creeper that won't bear weight). Cash must quietly fix it
  himself during the Ball. `ch2_below_stairs` gives him the servants' passages on his map, so he has the
  tools, but the gang does not know them.
- The lit window on the second floor, west end, is Honoria's sitting room. She writes her weekly letter
  there. It pays off in `ch2_below_stairs`. Do not identify her in this mission.
- The opening pan over the Hall is the chapter's postcard shot. Play it completely straight.
