# ch2_the_long_furrow: The Long Furrow

| Field | Value |
|---|---|
| Chapter | 2, mission 6 of 15 (new; slots after `ch2_rent_day`) |
| Giver | Ezekiel "Deacon" Moss |
| Start | Applejack Orchard camp, dawn; then Ambler's Rest, 4 km east of Humble Pie |
| Prerequisites | `ch2_rent_day` |
| Unlocks | `ch2_casing_the_hall` |
| Teaches / showcases | farm labour activities (apple picking, ladder balance, cider-press cranking, wagon driving with a heavy load), herding pigs on foot, a light defensive skirmish, horse; the chapter's first straight beat |
| Length | 20 to 25 minutes |
| Reason to exist | The chapter's question is whether Cash can stop his gang robbing his mother. This is the mission where he finds out what his mother's house is built on, from a family who remember his father kindly. It must hurt. The last scene plays completely straight. |
| Best laugh | Elias: "There was a little boy with him in a sailor suit. Fell in our pig wallow. Came up still saluting." |

---

## Opening: Deacon's errand

**[Dawn. DEACON is already up, sitting on an upturned bucket with his boots on, which for Deacon is a
declaration. He has a pair of work gloves on his knee. He holds them out to Cash.]**

> **DEACON:** Old fella's hands quit. The one with the door.
> **CASH:** Ambler.
> **DEACON:** Ambler. His hired men went to the Hall. Hall's paying double for the Ball: carry this, hang that, set fire to the sky at ten o'clock. Leaves an orchard with nobody to pick it. *(beat)* Bank appraiser comes Friday. Apples on the tree count for the bank. Apples in the barrel count for the family.
> **CASH:** How do you know all that?
> **DEACON:** That reminds me of a man I knew. Picked apples for a bank once. *(he stands, slowly, back first)* Come on. I'll get to it.

- If `rent_returned` or `rent_ambler_returned`: **DEACON:** "Somebody left sixty-one dollars on his porch
  in the night. With a receipt. Old fella's been reading the receipt since sun-up like it's Scripture.
  *(he looks at Cash)* Don't know who'd do a thing like that." *(He knows exactly.)*
- If `rent_kept`: **DEACON:** "He's short sixty-one. Doesn't know where it went. He thinks it was the
  bank. *(beat)* It was the bank, the first time."

---

## Objectives

### 1. Ride to Ambler's Rest
- 4 km at a walk (Deacon will not trot; "My back trots on its own. I don't need the horse doing it too.").
- **Deacon (riding):** "Seen a lot of farms come down, son. Never seen one come down loud. It's always
  quiet. A notice. A nail. A man standing in a door."

### 2. Meet the Amblers
**[The farm: a stone house, a cider shed, a long slope of apple trees heavy and red, and a wallow with
three pigs who regard everybody with contempt. ELIAS AMBLER, seventies, comes to the gate with a
shotgun he doesn't raise. RUTH, forties, is behind him. BENJY, ten, is behind her, peeking.]**

> **ELIAS:** If you're the bank, you're early. If you're the Hall, we're not hiring out.
> **DEACON:** We're neither, sir. We're hands. We heard you were short of 'em.
> **ELIAS:** Can't pay.
> **DEACON:** Didn't ask.
> **RUTH:** *(narrowly)* Why would two strangers pick a stranger's apples for nothing?
> **DEACON:** *(after a moment)* We had a farm took, once. One of ours. *(he doesn't say whose)* Didn't have anybody come pick.

**[Elias looks at him for a long time. Then lowers the shotgun all the way and props it against the
gate, which in the valley is how you shake hands.]**

> **ELIAS:** Ladders are in the shed. Benjy'll show you. Don't step on the Pippins. They bruise if you look at 'em.

### 3. Pick the slope (activity)
- **Apple picking:** climb a ladder (balance meter: lean with the stick; the ladder sways more the
  higher you go), pick apples into a shoulder bag (each tree 20 to 40), climb down, tip the bag into a
  barrel. Bruised apples (dropped from height) go into a separate cider barrel; Ruth notices every one.
  Target: 12 barrels by noon (an in-game clock runs fast for the activity).
- **Benjy** follows Cash from tree to tree and asks questions. These lines play in order as barrels
  fill.

> **BENJY:** You ever pick before?
> **CASH:** No.
> **BENJY:** You hold the apple like it's an egg. You can hold it like an apple. It's an apple.
> **CASH:** *(holding it like an apple)* Like this.
> **BENJY:** Better. *(beat)* Are you outlaws?
> **CASH:** No.
> **BENJY:** Mr. Deacon said "we had a farm took". Outlaws say that.
> **CASH:** Farmers say that too.
> **BENJY:** Not round here. Round here farmers say "we've *got* a farm." *(he thinks)* For now.

`[HABIT CHECK: refined (fold the full shoulder bag's flap shut and set it down squarely, the way a footman sets down a tray) / rough (dump it) | no Cover effect; Deacon is too far down the slope. Benjy copies whichever you do for the rest of the mission.]`

- **Deacon** works the low branches, slowly, singing under his breath (no words; a work song from the
  track gangs). If the player stands near him for 20 s, he talks:

> **DEACON:** Laid track twenty years. Ninety pounds a rail. Eight men to a rail, and you learn to lift on the word, not before. Lift before the word, you break your back. Lift after, you break somebody else's. *(he picks an apple)* That's all there is to know about anything, son. When's the word.

### 4. The pigs (herding on foot)
- Midway through, the pigs get out (Benjy left the gate: "I was watching you on the ladder."). Three
  pigs scatter across the slope toward the road. Herd them back on foot: get between a pig and where
  it's going; pigs ignore commands but fear brooms. Ruth throws Cash a broom.
- **Ruth** (watching Cash herd): "You're herding like you've never seen a pig." **CASH:** "I've seen a pig."
  **RUTH:** "Where?" **CASH:** "On a plate." **RUTH:** *(a laugh she didn't plan)* "Well, they don't run on
  a plate."
- When all three are back, one, the biggest (a sow called Mrs. Gladwin, after a neighbour Elias
  dislikes), sits in the wallow and will not be moved. Leave her. She's home.

### 5. Noon: bread and the story
**[Noon. Twelve barrels, or however many the player managed (the scene plays regardless). They sit
on the barrels in the shade of the cider shed. Ruth brings bread, cheese and a jug of last year's
cider. Elias sits with Deacon.]**

`[HABIT CHECK: refined (nose the cider before drinking, then remark "Bramley base, a touch of Russet, two winters in oak") / rough (drink) | -2, witness chr_deacon]`

- If refined: **ELIAS:** *(staring)* "...That's exactly what it is." **DEACON:** *(mild)* "Cash has a nose." **ELIAS:**
  "He's got somebody's nose."

> **ELIAS:** *(looking down the slope at the valley)* Wasn't always like this. The bank. The notices. *(he points with his bread, north-west, at the far shape of Harrowgate Hall on its hill)* The old one, Harrowgate. The one who died. He came through in seventy-one, when they laid the branch. Rode up to that gate in a black coat. I thought, here it is, he's come to take it.
> **DEACON:** *(very still)*
> **ELIAS:** He got down off his horse and shook my hand and asked me my name. Then he asked my wife's. Then he asked the *pigs'*. *(he laughs)* Wrote 'em all down in a little book. Said the line would run on the far side of the brook so it wouldn't cut the orchard. And it did. And it does. *(beat)* Had a little boy with him in a sailor suit. Fell in our pig wallow. Came up still saluting.

**[Cash does not move. Somewhere far away, a memory he did not know he had: mud to the waist, a
hand on his collar, his father's voice saying, very quietly, "Up you get, Phineas. Thank the pig."]**

> **ELIAS:** Funny what you remember. *(he drinks)* Son's the one they're all looking for now. In the papers. Ran off. *(shrugging)* Can't blame him. If I was him I'd have run off too. Wouldn't want to be the one who comes after a man like that.

```choice
id: ch2_the_long_furrow.sailor_suit
prompt: "ELIAS: Wouldn't want to be the one who comes after a man like that."
witnesses: [chr_deacon]
options:
  - key: a
    label: "Maybe he'd do all right."
    tag: half_truth
    line: "CASH: Maybe the boy'd do all right. If somebody gave him the little book."
    reply:
      - "ELIAS: (considering) Maybe. If he remembered the pigs."
      - "DEACON: (not looking at Cash; looking at his own hands) Folks remember more than they think. It's the remembering that's hard. Not the knowing."
    effects: {flags_set: [cash_thought_about_the_book]}
  - key: b
    label: "The boy ran. That's that."
    tag: rough
    line: "CASH: Boy ran. Whatever he was going to be, he isn't."
    reply:
      - "ELIAS: (mildly) Huh. You talk like you know him."
      - "CASH: Know the type."
      - "DEACON: (quietly) Everybody knows the type, son. Nobody ever knows the man."
    effects: {}
  - key: c
    label: "Ask about the pigs' names."
    tag: deflect
    line: "CASH: What were the pigs called? Back then."
    reply:
      - "ELIAS: (brightening, delighted to be asked) Duchess, Old Tom, and a little runt we called Railroad, on account of he was always late. (beat) Harrowgate laughed at that. Wrote it down twice."
      - "BENJY: Can we call the next one Railroad?"
      - "ELIAS: Railroad's a good name for a pig, boy. Bad name for anything else."
    effects: {}
```

- Note: Deacon's secret (he met Cornelius Harrowgate III once, and the man thanked him by name) is
  never spoken here. The actor plays it on his face: he hears Elias tell his own story, about someone
  else, and has to put his bread down.

### 6. The appraiser's men (light skirmish)
- Afternoon. Hen's warning cannot reach them, so the player sees it first: three riders on the road
  with a surveyor's chain and a pot of white paint. They are the bank's **appraiser's men**, two days
  early, painting a white ring on every unpicked tree (white ring: "bank's").
- Ruth goes to the gate. They push past her. One kicks over a full barrel.
- **The fight:** three hired men with clubs and one revolver. Fisticuffs are the intended solution
  (melee showcase: block, shove, haymaker; the appraiser's men are bruisers, not gunmen). Drawing a
  gun is allowed but the men immediately run, and Elias says "No shooting on the farm. Not on this
  farm." (Honor -2 if the player fires first.)
- **Deacon** gets one man in a headlock from behind with surprising strength and then has to sit down
  for a minute. "Twenty years of rails, son. It's still in there. It just charges by the hour now."
- When the men run, they leave the paint. **Benjy** picks up the brush and, without a word, starts
  painting over the white rings with mud. Cash can help: `[SMEAR]` on each ringed tree (8 trees).

### 7. Finish by dark
- Back to the ladders. Picking continues to dusk. The last barrel fills (whatever the count, the
  scene treats it as enough; Ruth: "That's the slope. That's the slope done. That's never been done in a
  day."). Load the barrels onto the farm wagon and drive it to the cider shed (heavy-load wagon driving:
  the wagon slews on the slope if taken fast; two barrels can fall off and must be re-loaded).
- Elias crank-starts the cider press. Cash cranks (rhythm minigame: crank on the beat; the press groans).

### 8. Supper (played straight)
**[Night. The Amblers' kitchen: one lamp, a stone floor, a table with four chairs and two crates.
Stew. Real stew, with a different thing in it each day, Dee would say. Nobody here jokes. The scene is
quiet: no score, only a clock and the fire.]**

**[Benjy, who has been awake since five and has picked apples for fourteen hours, is falling asleep
in his bowl. He sits up suddenly.]**

> **BENJY:** Mr. Cash.
> **CASH:** Benjy.
> **BENJY:** Is the railroad going to take the house?

**[Ruth stops with the ladle in the air. Elias looks at his bowl. Deacon looks at Cash.]**

```choice
id: ch2_the_long_furrow.the_house
prompt: "BENJY: Is the railroad going to take the house?"
witnesses: [chr_deacon]
options:
  - key: a
    label: "No."
    tag: kind
    line: "CASH: No."
    reply:
      - "BENJY: (satisfied, completely, the way a child believes) Good."
      - "(He goes back to his stew. Ruth sets the ladle down very gently. She does not thank Cash. She looks at him like a woman who knows what a promise costs and wants to see if he does.)"
    effects: {honor: 2, flags_set: [ambler_promise]}
  - key: b
    label: "I don't know."
    line: "CASH: I don't know, Benjy."
    reply:
      - "BENJY: (nodding slowly) Nobody knows."
      - "ELIAS: (hand on the boy's head) That's honest, son. That's more than the bank says."
    effects: {honor: 1}
  - key: c
    label: "Not if I can help it."
    tag: half_truth
    line: "CASH: Not if I can help it."
    reply:
      - "BENJY: Can you help it?"
      - "(CASH doesn't answer. The fire pops.)"
      - "DEACON: (eventually, very quietly) Eat your stew, Benjy."
    effects: {flags_set: [ambler_promise, cash_could_help]}
```

**[No joke follows. Ruth fills Cash's bowl again without asking. After supper Elias walks them to the
gate with a lamp.]**

> **ELIAS:** Didn't get your names. Not proper.
> **DEACON:** Ezekiel.
> **CASH:** *(a long pause; the lamp on his face)* Cash.
> **ELIAS:** *(writing nothing down; he has no little book)* I'll remember.

### 9. Ride home
**[The two of them ride back under the stars at a walk. Harrowgate Hall is lit on its hill across the
valley, every window, the way a house is lit when it's getting ready for a party. Deacon looks at it.
Cash doesn't.]**

> **DEACON:** That reminds me of a man I knew.
> **CASH:** *(waiting)*
> **DEACON:** *(after a long time)* No. I'll tell you that one another night.

- Ride the remaining distance in silence. No music cue until the camp fires are in view; then the
  twins, far off, tuning up.

**Mission complete.** No title card. Journal: *"Ambler. Ruth. Benjy. Duchess, Old Tom, Railroad."*

---

## Fail conditions
| Trigger | Result |
|---|---|
| Player kills an appraiser's man | Not a fail. Honor -5. Elias asks them to leave; the supper scene is replaced by Deacon and Cash riding home in silence, and Deacon says: "Wasn't what they needed, son." |
| Player harms an Ambler or a pig | Fail: "That's not what you came for." Restart at the last objective. |
| Player leaves the farm before dusk | Mission pauses. Deacon keeps picking. Return to resume. |

## Optional and ambient lines
- **BENJY** (ladder): "If you fall, land on the grass side. The other side's the Pippins. Grandpa'd rather you broke."
- **RUTH** (if the player fills a barrel with no bruises): "...Huh. Clean hands."
- **ELIAS** (to Deacon, while working): "Your back's bad." **DEACON:** "Rail." **ELIAS:** "Mine's tree. Same thing in the end. Something heavy and a man underneath."
- **DEACON** (if the player falls off a ladder): "Lift on the word, son. The word wasn't 'fall'."
- **MRS. GLADWIN** (the sow, if approached): *(a low, unimpressed grunt)*

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Nose the cider (Habit Check refined) | -2 | |
| Fire first on the appraiser's men | | -2 |
| Kill an appraiser's man | | -5 |
| The house: no / don't know / not if I can help it | | +2 / +1 / 0 |

## Rewards
- Elias gives Cash a jug of the Amblers' cider (camp item; Dee: "Where'd you get this? This is *good*. This is somebody's good.") and a sack of Pippins (horse treats; Biscuit loves them; bond +1).
- Flags: `ambler_promise`, `cash_could_help`, `cash_thought_about_the_book`.
- Farm activity unlocked at Ambler's Rest for the rest of Chapter 2 (optional; $3 a day; Ruth pays in
  cider if `rent_kept`).

## Notes for builders
- **Tone:** this is the chapter's first straight beat (the bible requires at least one; `ch2_orchard_fire`
  has the other). The supper scene has no gags, no stings, no Cover meter on screen. Hide the HUD.
- `ambler_promise` is meant for later writers: the Ambler farm should appear in the epilogue or ending
  montage (kept or lost depending on the ending). Benjy is the face of "the farms" for the rest of the
  game if anyone needs one.
- Cash's flashback line from Cornelius III ("Up you get, Phineas. Thank the pig.") should stay the only line the
  player hears his father speak aloud (he otherwise exists in memoranda). Cast a distinct actor for
  the one line. Canon addition: his father privately called him "Phineas".
- The appraiser's men are not Ironside. They are hired bank labour; they should look scruffy and
  unarmoured. Ironside's grey coats arrive in `ch2_a_civic_donation`.
