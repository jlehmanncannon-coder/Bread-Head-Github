# ch7_mother: Mother

| Field | Value |
|---|---|
| Chapter | 7, mission 4 |
| Giver | Mrs. Honoria Harrowgate (a letter, Week 230, delivered to the Opera House by Grisewood in person) |
| Start | the Harrowgate townhouse, No. 1 Larkspur Crescent |
| Prerequisites | `ch7_the_velvet_hand` and `ch7_measured` |
| Unlocks | `ch7_terminus_by_night` (plays immediately on leaving the townhouse) |
| Gang present | Lettie (at the gate and on the garden wall; she does not come in) |
| Teaches | **ride-along conversation** (dialogue while matching an NPC rider's line and pace), horse **tricks** shown by an NPC (sets up the trick-riding side activity) |
| Length | 14 to 20 minutes |
| Reason to exist | The chapter's straight scene (bible 2.2: at least one per chapter). The person who knows the most gives him the one thing nobody else has: a choice instead of an order. |
| Best laugh | HONORIA: "Your father wrote me memoranda. You write me nothing. I'm not sure which is worse." |

## State on entry
Cover is retired; Trust and honor apply. Flags read: `heirlooms_kept` / `heirlooms_to_pip` /
`heirlooms_sold`, `suit_*`, `label_*`, `romance_clementine`, Chapter 2 `ch2_harvest_ball` choice
(`kissed_mothers_hand` / `not_since_corner` / `said_no_madam`).

**Tone note for directors and voice cast.** Play this one straight. The comedy is in Honoria's
precision and in small undercuts *after* a feeling has landed, never during. No music stings on jokes.

---

## Part 1: The letter

**[The Opera House, late afternoon. GRISEWOOD, seventy-four, in full butler's black, stands at the
stage door holding a silver salver with a letter on it. He has walked across the city. He has not
sat down. JUNIPER is staring at him with professional admiration.]**

> **GRISEWOOD:** Master Corn— *(stopping himself, out of six years' habit, then remembering, and
> stopping himself from stopping himself)* ...Sir. From your mother.
**[The letter. The camera reads it with him.]**
> *Cornelius. Week 230. You are in the city. The whole city knows, because you paid a tram fare and
> the conductor told his sister. Come to the house. Come alone. Come before dark. I won't keep you. I
> have never once been able to keep you, which is the only thing about you I'm proud of without
> reservation. Your mother.*

> **LETTIE:** *(reading over his shoulder, which nobody else would dare)* "Come alone."
> **CASH:** You can walk me to the gate.
> **LETTIE:** I'll sit on the wall.
> **CASH:** You'll sit on the wall with a rifle.
> **LETTIE:** I'll sit on the wall with a *book*. *(beat)* And a rifle.

---

## Part 2: No. 1 Larkspur Crescent

**[Larkspur Crescent at five o'clock. Plane trees, iron railings, gas lamps not yet lit. No. 1 is white
with green shutters, plainer than anyone expects. LETTIE swings up onto the garden wall and opens a
book. It is a book. She is actually reading it.]**

> **LETTIE:** Go on.
> **CASH:** What are you reading?
> **LETTIE:** *(not looking up)* Something with long words in it. Go on.

[HABIT CHECK: wait at the door for it to be opened / knock like a man calling on a stranger | refined: the door opens before he reaches it; Grisewood has been watching from the hall window since three / rough: he knocks; the door opens at once anyway; Grisewood: "You knocked, sir. On your own door." Cash: "It's not my door." Grisewood, gently: "It is, sir. It's only that you're not obliged to use it."]

**[The hall. Black and white tiles. A grandfather clock. Over the stairs, a portrait of Cornelius
Harrowgate III: grave, grey, a pen in his hand. GRISEWOOD takes Cash's hat. He stands with it. He
seems to be working up to something.]**

> **GRISEWOOD:** Master Corn— *(stops)*
> **CASH:** *(quietly)* Go on, Grisewood. Say it.
> **GRISEWOOD:** *(a long breath)* Master Cornelius. *(beat)* Welcome home, Master Cornelius.
**[He has said it, all the way through, out loud, for the first time in six years, and nothing bad has
happened. He looks around the hall as if he expects the walls to object. Then GRISEWOOD, who has
never sat down in the presence of a Harrowgate in fifty-one years of service, sits down on the hall
chair, holding the hat.]**
> **GRISEWOOD:** I beg your pardon, sir. My knees. *(beat)* I've laid out your riding things.
> **CASH:** Where?
> **GRISEWOOD:** Everywhere, sir. It seemed safest.

---

## Part 3: The morning room

**[A small, bright room at the back of the house, facing the garden. Not grand. A writing desk covered
in letters, all addressed in the same hand: *Master Cornelius, c/o Any Post Office, The Territory*.
Most of them have come back. HONORIA HARROWGATE, sixty, grey silk, straight as a rapier, stands at the
window with her back to the door.]**

> **HONORIA:** *(without turning)* You're thinner.
> **CASH:** I'm not.
> **HONORIA:** You're broader and thinner. It's possible. Your father managed it in reverse. *(She turns.)* Hello, Cornelius.

```choice
id: ch7_mother.greeting
prompt: "HONORIA: Hello, Cornelius."
witnesses: []
options:
  - key: a
    label: "Bow."
    tag: refined
    line: "(CASH bows. A real one, from the waist, exactly as he was taught at six in this house.)"
    reply:
      - "HONORIA: (a breath) Still in there."
      - "CASH: It never went anywhere. I just didn't have anybody to do it for."
      - "HONORIA: (dry, to cover something) Well. Now you've done it for me. Don't do it again; it makes me feel a hundred."
    effects: {flags_set: [mother_bow]}
  - key: b
    label: "Hold her."
    tag: kind
    line: "(CASH crosses the room and puts his arms around her.)"
    reply:
      - "(HONORIA stands absolutely still, the way a woman does who hasn't been embraced in years and isn't sure which part of her to move first. Three seconds. Then she holds on, hard.)"
      - "HONORIA: (into his shoulder) You smell of horse and gun oil and a cheap hotel."
      - "CASH: It's an opera house."
      - "HONORIA: That's worse."
    effects: {flags_set: [mother_embrace]}
  - key: c
    label: "Mother."
    line: "CASH: Mother."
    reply:
      - "HONORIA: Cornelius. (beat) There. We've both said it. We can stop being frightened of it."
      - "CASH: I'm not frightened."
      - "HONORIA: You're standing in the doorway like the room's on fire. Come in. Sit. You're allowed to sit, in this one."
    effects: {flags_set: [mother_formal]}
```
- If the Chapter 2 flag `kissed_mothers_hand` is set, add: **HONORIA:** "You kissed my hand at the Harvest
  Ball, in front of Grisewood. He was useless for a week. I've never been so pleased with you."

**[Tea. HONORIA pours. She hands him the cup and watches his hand the way a fencer watches a blade.]**

[HABIT CHECK: little finger out, saucer held level / tin-cup grip, saucer abandoned | refined: Honoria: "Still out. Good. Something stayed." / rough: Honoria, after a moment: "...They taught you to hold a cup like a man who might have to throw it. That's useful. Keep both."]

> **CASH:** I got your letters. Some of them. Week forty. The billiard table.
> **HONORIA:** The horses are still very good at billiards. *(beat)* Two hundred and twenty-nine letters, Cornelius. How many did you find?
> **CASH:** Sixty-one.
> **HONORIA:** And you wrote me?
> **CASH:** *(a long silence)* None.
> **HONORIA:** Your father wrote me memoranda. You write me nothing. I'm not sure which is worse. *(beat)* At least yours are short.

> **HONORIA:** *(setting down her cup, standing, collecting gloves)* I don't say anything that matters indoors. Your father did. He said everything that mattered across a desk, and you see what it got him: a portrait with a pen in its hand. *(at the door)* Grisewood has saddled your father's grey for you. I've saddled my own. Come and ride with your mother, and try to keep up.

---

## Part 4: Delamere Park

**[The city park behind the Crescent: lawns, a long lake, a carriage drive, rides cut through old elms, a
bandstand, low hedges. HONORIA is mounted on THIMBLE, a small, fierce dapple-grey mare, and she is
riding *astride*, in a divided skirt. Cash is on his late father's tall grey gelding, LEDGER, who
moves like a filing cabinet.]**

> **CASH:** You're riding astride.
> **HONORIA:** I rode side-saddle for thirty-one years for your father. He's dead. I'm not.

### 1. Keep up (ride-along conversation)
- Objective: **Ride with your mother.** Honoria sets a line through the park at a canter, then a gallop.
  The player keeps within a ring of distance (too far behind and her lines become "Do keep up."; too
  far ahead and "Don't show off, it's common."). Each stretch of good pacing plays the next beat of
  conversation. Ledger is slower than Thimble by design; the player must cut corners and take jumps.
- The route: the carriage drive, a row of low hedges (jumps), the elm ride, the bandstand lawn, the lake
  path.
- Optional: Lettie can be glimpsed once, far off, on the park wall with her book. Honoria notices. She
  doesn't say anything until Part 5.

**Beat 1 (the drive).**
> **HONORIA:** Plunkett tell me you've been shot twice, drowned once, buried in snow once and married once.
> **CASH:** The marriage was a Plunkett wedding. It wasn't real.
> **HONORIA:** Mrs. Tuttle sent me the photograph. *(beat)* You looked very handsome. You looked very cross.

**Beat 2 (the hedges).** *(Honoria takes three hedges without breaking stride. Cash's grey refuses the
second unless the player approaches straight.)*
> **HONORIA:** Heels down. Hands soft. You've let your hands go hard, out there.
> **CASH:** Out there, hard hands keep you on the horse.
> **HONORIA:** Out there you're on a mustang. That's your father's horse. He has feelings and no sense of humour. *(beat)* Like your father.

**Beat 3 (the bandstand).** **[The park band is rehearsing for the Exposition. HONORIA, without slowing,
brings Thimble round the bandstand in a tight circle at a canter, and then stands up. On the saddle.
On both feet. Arms out. One full circuit. The band falters, then plays on, louder. She drops back
into the saddle as if she'd been adjusting a glove.]**
> **CASH:** *(reining in, stunned)* Mother.
> **HONORIA:** Pettigrew's Celestial Hippodrome. Eighteen fifty-six to sixty-two. *The Comet of the Sawdust.* Six nights a week and a matinee. *(beat)* I was very good.
> **CASH:** You never told me.
> **HONORIA:** You never asked me anything, darling. You were a child. Children think their mothers were installed with the curtains.
> **CASH:** How did Father—
> **HONORIA:** He came to the Hippodrome every night for a week. He sat in the same seat. On the eighth night, a boy brought me a memorandum. *(she says it the way you'd say a poem)* "To: Miss H. Vance. From: C. P. Harrowgate the Third. Re: Marriage. Proposed." *(beat)* I said yes. It was the most romantic thing anyone had ever written me. I was twenty. I hadn't read many things.

```choice
id: ch7_mother.ride
prompt: "HONORIA: Well? Are you going to race me to the lake, or ride beside your mother like a gentleman?"
witnesses: []
options:
  - key: a
    label: "Race her."
    line: "CASH: (heels in) Lake."
    reply:
      - "(A flat-out gallop down the elm ride. HONORIA wins by four lengths whatever the player does. If the player somehow gets within one length, she cuts across a flowerbed to win anyway.)"
      - "HONORIA: (at the lake, barely out of breath) You've got your father's seat and my temper. Thank God it's not the other way round."
    effects: {flags_set: [raced_mother]}
  - key: b
    label: "Ride beside her."
    line: "CASH: (bringing Ledger alongside, at a walk) I've been racing for six years. I'd like to ride with you."
    reply:
      - "HONORIA: (a quick look at him, then ahead) That was nicely said. Did someone teach you that out there?"
      - "CASH: A woman who keeps score on her hat band."
      - "HONORIA: (glancing at the far wall, where a small figure with a book is pretending not to watch) Ah."
    effects: {flags_set: [rode_with_mother]}
```

---

## Part 5: The bench by the lake

**[They dismount by the water. An old bench under an elm. Ducks. The light going gold. HONORIA sits.
After a moment, Cash sits beside her. The horses crop the grass behind them. This part is a fixed
two-shot. No objective marker. No music until the end.]**

> **HONORIA:** I want to tell you three things. Then I want you to tell me one. That's the arrangement. *(beat)* First. I didn't hire Plunkett to bring you home.
> **CASH:** You hired them in Week 208. You said you were sorry.
> **HONORIA:** I was sorry it was necessary. When your father was dying, your uncle came to the house every day. He was very kind. He brought grapes. He asked about you, every day, very kindly, and wrote down what I said. *(beat)* I know a man taking a measurement, Cornelius. I married into a family of them. So I hired the only people in this country who have never once lost a client, and I told Mrs. Plunkett that I didn't care where you were delivered, or when, or in what. I cared that you arrived *alive*. *(beat)* The evening dress was her idea. I thought it was a nice touch.

> **HONORIA:** Second. I know why you ran.
> **CASH:** I don't think you—
> **HONORIA:** The night before your first board meeting, you stood at that window in the morning room for two hours. I watched you from the stairs. You looked at the dark the way I used to look at the Hippodrome tent from your father's carriage. *(beat)* I didn't run. I had you. *(beat)* You didn't have anyone yet. So you went and found them.

**[A long pause. A duck comes up the bank, inspects Cash's boot, and leaves.]**

> **HONORIA:** Third. *(She takes an envelope from her glove. Maroon. A crest. Typed.)* Your father's last memorandum. He dictated it in June. He had it typed. He'd bought a machine; he was very proud of it. *(beat)* I haven't opened it. It's addressed to you.

**[CASH opens it. The camera reads it. A single typed sheet.]**
> *MEMORANDUM.*
> *To: C. P. H. IV.*
> *From: C. P. H. III.*
> *Re: You.*
> *1. Proud.*
> *2. Sorry.*
> *3. Do as you like. I never did. It wasn't worth it.*
> *4. Your mother is the best rider in the Territory. Don't tell her I said so. She'll be unbearable.*

**[CASH reads it twice. He folds it. He doesn't say anything. Hold on the two of them, the lake, the
light. Let it sit for a full five seconds. Then:]**
> **HONORIA:** *(not looking at the letter)* What does it say?
> **CASH:** *(eventually)* That you're the best rider in the Territory.
> **HONORIA:** *(a sharp, wet laugh, quickly mastered)* Well. He typed *one* true thing. *(beat)* Now. Your one thing.

> **HONORIA:** I'm not going to ask you to take the seat. Everyone in this city is going to ask you that. The Board, the newspapers, your uncle in his way, that very tall agent in his. I won't. *(she turns to look at him properly)* I'm going to ask you to *choose*. Something. Anything. Rather than run. I've watched you run for six years, darling, and you're very good at it, and I'm proud of that too. But a man who only runs lets other people choose where he ends up. *(beat)* So. What do you want?

```choice
id: ch7_mother.want
prompt: "HONORIA: So. What do you want?"
witnesses: []
options:
  - key: a
    label: "The seat."
    line: "CASH: The seat. Not for me. Because if I don't sit in it, he will. And I've seen what he does with farms."
    reply:
      - "HONORIA: (studying him a long time) That's the right reason. It's a terrible reason to want anything. (beat) Your father would have said it in a memorandum. You said it to my face. That's progress."
    effects: {honor: 2, flags_set: [told_mother_seat]}
  - key: b
    label: "The gang."
    line: "CASH: Them. The Captain and Lettie and Dee and Hob and Pip and the rest. I want to keep the only people who ever picked me."
    reply:
      - "HONORIA: (nodding slowly) Then don't lose them for a chair. (beat) And don't lose them for the lack of one, either. They're railroad people, Cornelius. They hate a railroad. They know more about running one than your Board does."
    effects: {trust: 3, flags_set: [told_mother_gang]}
  - key: c
    label: "I don't know yet."
    tag: half_truth
    line: "CASH: (after a long time) I don't know yet."
    reply:
      - "HONORIA: (very quietly) That's the first honest thing you've told me in six years."
      - "CASH: I told you about the cup."
      - "HONORIA: The cup was a lie, darling. You hold it beautifully. (beat) 'I don't know yet' is a perfectly good answer for a Tuesday. It isn't one for roll call. You have until then."
    effects: {honor: 1, trust: 1, flags_set: [told_mother_dont_know]}
```
- The flag set here changes Honoria's single line from the gallery in `ch7_roll_call` (other writer:
  `told_mother_seat` → "Sit up straight."; `told_mother_gang` → "Look at them, not at him.";
  `told_mother_dont_know` → "Now you know.").

**[She stands. She brushes off her skirt. The moment is over and she lets it be over, deliberately.]**

> **HONORIA:** The lamps will be lit soon. *(looking across the lake at the far wall)* Your friend with the book has been reading the same page for an hour.
> **CASH:** She's a slow reader.
> **HONORIA:** She is not. She's watching your back. *(beat)* Bring them to dinner. All of them. The Captain especially. I'd like to meet the woman who taught you to stop running by giving you something to run *toward*.
> **CASH:** They'll eat everything.
> **HONORIA:** Good. Nobody's eaten anything in that house since June.

---

## Part 6: The door

**[No. 1 Larkspur Crescent, dusk. GRISEWOOD at the door with Cash's hat. HONORIA on the step. The lamps
of the Crescent are being lit one by one by a lamplighter working down the far side.]**

*(If `heirlooms_to_pip`: HONORIA: "Grisewood tells me your father's watch is being worn by a child of
fourteen in a hat too big for him." CASH: "He's guarding it with his life." HONORIA: "Good. It never
had anybody who'd do that.")*
*(If `heirlooms_sold`: HONORIA: "I'm told the christening cup is being sold in the Merchants' Quarter
by a woman in a veil." CASH: "It went to buy back a farm." HONORIA, after a moment: "...The bishop would
be pleased. He's never forgiven himself for the dent.")*

> **HONORIA:** Cornelius.
> **CASH:** Mother.
> **HONORIA:** Write to me.
> **CASH:** I'll be at the Convention in three days.
> **HONORIA:** Write to me anyway. *(beat)* Something short. You're good at short.

**[He takes his hat from Grisewood. He walks down the step. LETTIE drops off the wall and falls into
step beside him, closing her book.]**
> **LETTIE:** Well?
> **CASH:** She was in the circus.
> **LETTIE:** *(no surprise at all)* I know. I watched her stand up on a horse.
> **CASH:** What were you reading?
> **LETTIE:** *(holding up the spine)* Your mother's book. Grisewood lent it me. *(beat)* It's about a woman who runs away.

**[Behind them, at the far end of Larkspur Crescent, the lamplighter's newest lamp goes out. Then the
one before it. Then the next, coming toward them, one by one, as if someone were walking down the
gas main turning off the street. LETTIE's rifle comes off her shoulder.]**

> **LETTIE:** Cash.
> **CASH:** I see it.

**[Cut to black on the last lamp. Continue directly into `ch7_terminus_by_night`.]**

**Mission complete.**

---

## Fail conditions
None. Falling too far behind Honoria in Part 4 only plays her "Do keep up" lines and waits at the next
beat point.

## Optional and ambient lines
- **GRISEWOOD** (if the player explores the hall): "Your room is as you left it, sir. I've dusted it every Thursday. I've also dusted the billiard table, though it's in the stables." / *(at the portrait)* "A very good likeness, sir. He'd have hated it."
- **HONORIA** (if the player lingers at the writing desk): "Those are the ones that came back. I keep them in case you'd like to read what you missed. Mostly I told you to stand up straight."
- **WILFRED GAUNT**, park keeper (Delamere Park, to Honoria, mildly): "Mrs. Harrowgate, the bridleways are for *walking* pace." **HONORIA:** "Then you'll want to stand somewhere else, Mr. Gaunt."
- **OTTO BRAUER**, bandmaster (after the trick): "Madam! I haven't seen that since the Hippodrome!" **HONORIA:** "You were never at the Hippodrome. You'd remember the elephant."
- **LEDGER** the gelding: refuses every puddle. Cash, in French, quietly: "He's like you, Father."

## Cover / honor
Cover is retired; Trust replaces it. This mission is mostly flags; its numbers are small on purpose.

| Event | Trust | Honor |
|---|---|---|
| Greeting: bow / hold her / "Mother." | | |
| Ride: race / beside her | | |
| Want: the seat / the gang / I don't know yet | 0 / +3 / +1 | +2 / 0 / +1 |

## Rewards
- Key item: **Father's Last Memorandum** (readable from the inventory; never sellable).
- Horse unlocked at the townhouse stable: **Ledger** (father's grey; Thoroughbred gelding; steady,
  slow, fearless under fire, hates water). Optional.
- Side activity unlocked: **trick riding** in Delamere Park (Honoria teaches it after the chapter, in any
  ending).
- `honoria_dinner_invite` (used in the epilogue).

## Notes for builders
- Honoria's maiden name, **Vance**, and her ring name, **the Comet of the Sawdust**, are new canon from
  this script. **Pettigrew's Celestial Hippodrome** is the fictional circus.
- The memorandum must be shown as a typed page, full screen, for as long as the player wants. No auto-
  advance.
- The gas-lamp beat at the end is the opening shot of `ch7_terminus_by_night`. Keep the two missions in
  one streaming cell so there's no load between them.
