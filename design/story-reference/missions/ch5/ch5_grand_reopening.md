# ch5_grand_reopening: Grand Reopening

| Field | Value |
|---|---|
| Chapter | 5 (new mission; slots after `ch5_taking_the_waters`, before `ch5_nanny`) |
| Giver | Ignatius "Scholar" Pratt |
| Start | Last Resort Grand Thermal Spa, the empty lobby, morning |
| Prerequisites | `ch5_taking_the_waters` (the spa manager is already the gang's accomplice) |
| Unlocks | `ch5_nanny` (Plunkett hears that a "distinguished guest" has been seen at the spa and sends its secret weapon) |
| Teaches / showcases | the **con minigame** at scale (a crowd of marks, a Sales meter and a Suspicion meter); receiving-line Habit Checks; a timed set-piece cue (the geyser); the photographer as a Cover hazard |
| Length | 30 to 40 minutes |
| Reason to exist | The gang can't keep slipping into an empty spa next to a bank without looking like bank robbers. Pratt's answer: fill it. It is also the chapter's purest "rich people are useless" comedy, and the one place where Cash's upbringing is a weapon the gang *asks* him to use, which makes every slip worse because he's so good at it. |
| Best laugh | Cash, tasting the water for a crowd of railroad delegates: "A mineral finish. Slate, a little iron, and underneath it, very faintly... *despair*. The eighty-seven." *(Sales meter goes to the top. A delegate weeps.)* |

**Cast present:** Cash, Pratt, Lettie, Nell, Goldie, Rufus (bottles), the spa manager (from
`ch5_taking_the_waters`; builders use the name established there), Mr. Ambrose Tilley (the
photographer, canon). New: Mrs. Cordelia Vantwerp-Hale, Mr. Orrin Bellamy-Sykes, Old Tobias Wynn (the
spa's last attendant).

---

## Part 1: Pratt's prospectus

**[The Last Resort Grand Thermal Spa: a three-storey hotel of pink stucco and green copper, built for
four hundred guests, currently holding none. Dust sheets on the lobby chairs. A brass sign over the
desk: RESTORATIVE WATERS. RECENTLY RESTORED. PLEASE COME. PRATT stands on the front desk with a
chalkboard. The SPA MANAGER sits on the stairs with his head in his hands. LETTIE, NELL and GOLDIE
lounge on dust-sheeted sofas. OLD TOBIAS WYNN, the last attendant, sixty-odd, in a towel-boy's
uniform four sizes too young for him, stands at attention holding a single white towel.]**

> **PRATT:** Friends. Colleagues. Lettie. The problem with casing a bank from an empty spa is that the spa is *empty*. Five desperate-looking people going in and out of a closed hotel next door to a bank, all day, every day, carrying lanterns and a crowbar? Even Deputy Gage could add that up.
> **NELL:** He couldn't.
> **PRATT:** He could if he had *help*. So. *(He turns the chalkboard. On it, in large letters: GRAND REOPENING.)* Tomorrow at eleven, the Harrowgate Transcontinental's Pre-Convention Western Excursion stops at Last Resort to take on water. Three hours. Forty-one railroad delegates and their wives. Bored, rich, and very far from a proper bath.
> **MANAGER:** *(from the stairs, muffled)* They never stop *here*. They stop at the tank and look at us out of the windows. A woman waved once. I think it was pity.
> **PRATT:** This time they'll come in. We sell them the Waters, bottled, five dollars a bottle. We sell them lifetime memberships. And then, every day after, the spa has *guests*, and nobody blinks when a few more of us come and go. *Pecunia non olet,* friends. Money does not smell.
> **CASH:** *(quietly)* It's a proverb about a urine tax.
> **PRATT:** *(pausing)* ...Pardon?

`[HABIT CHECK: refined (finish: "Vespasian taxed the public latrines. His son complained. He held up a coin and said it didn't smell.") / rough (cough, say "nothing") | -5, witnesses chr_pratt, chr_lettie, chr_nell, chr_goldie]`
- If refined: **PRATT:** *(with the terrible patience of a man adding to a list)* "Thank you, Cash. That's very... detailed." **GOLDIE:** "A URINE TAX? That's chemistry, that is. Ammonia." **CASH:** "Is it?" **GOLDIE:** "You KNOW it is."
- If rough: **PRATT:** "*Pecunia non olet.* Exactly. I'm glad we agree."

> **PRATT:** Now. Every reopening needs a Distinguished Guest. A man of quality who arrives early, swears by the Waters, and makes the rich feel they've *nearly* missed something. A man who looks like he's never lifted anything heavier than a teacup. A man with a face that's *been massaged*.

**[A pause. Everyone turns, slowly, and looks at CASH. Even OLD TOBIAS.]**

> **CASH:** No.
> **LETTIE:** Oh, yes.
> **NELL:** You've got the walk. You walk like the floor's been told you're coming.
> **GOLDIE:** And the nose. You do the thing with the nose.
> **CASH:** I don't do a thing with my nose.
> **GOLDIE:** *(doing it: chin up, nostrils slightly offended)* You're doing it NOW.

```choice
id: ch5_grand_reopening.alias
prompt: "PRATT: The Distinguished Guest needs a name. Something the delegates will believe."
witnesses: [chr_pratt, chr_lettie, chr_nell, chr_goldie]
options:
  - key: a
    label: "\"The Earl of Mild Peril.\""
    tag: rough
    line: "CASH: The Earl of Mild Peril. Seat in the canyon. Very old family. Mostly rocks."
    reply:
      - "NELL: (snorting) Rich folk'll never buy that."
      - "PRATT: (gravely) Nell, rich folk have bought worse. I sold a man a title to the Moon once. He asked if it came with the far side."
      - "LETTIE: Did it?"
      - "PRATT: For an extra dollar."
    effects: {cover: 2, flags_set: [alias_earl]}
  - key: b
    label: "\"Professor Emeritus Calloway.\""
    tag: blame
    condition: "flag(pratt_professor_theory)"
    line: "CASH: Professor. Emeritus. Retired from a small college back east, after an incident. I'd rather not discuss the incident."
    reply:
      - "PRATT: (very still; then, slowly, with enormous satisfaction) ...After an *incident*."
      - "CASH: It was a long time ago."
      - "PRATT: (to Lettie, a whisper loud enough to carry to the bank) Defrocked."
      - "LETTIE: You can't defrock a professor, Pratt. They don't have frocks."
      - "PRATT: They have *gowns*, Lettie. I've read P. (beat) I've heard about P."
    effects: {cover: 5, flags_set: [alias_professor], loyalty: {chr_pratt: 1}}
  - key: c
    label: "\"Count Biscuit.\""
    tag: deflect
    line: "CASH: Count Biscuit. Of the Biscuits. Of... Biscuitania."
    reply:
      - "GOLDIE: (delighted) BISCUITANIA."
      - "PRATT: (writing it down, reluctant) It's ridiculous. They'll love it. The more foreign it sounds, the less they ask."
      - "(Outside, at the hitching rail, Biscuit lifts her head as if she has been promoted.)"
    effects: {cover: 2, flags_set: [alias_count]}
```

---

## Part 2: Getting ready

### 1. Three preparations (any order; a small hub in the spa courtyard)
1. **The brochure (Lettie).** Find Lettie in the writing room. She is bent over a desk, writing the
   Reopening brochure in a beautiful copperplate hand, fast and sure. She covers it with her arm the
   instant Cash walks in.
   > **LETTIE:** Pratt's writing it.
   > **CASH:** Pratt's in the courtyard arguing with a towel.
   > **LETTIE:** Pratt's *dictating* it. I'm copying. My hand's steadier. That's all. *(beat; flat, dangerous)* That's all, Cash.
   - **Choice-free beat** (her secret, played gently): Cash can `[INSPECT]` the brochure. It reads, in her
     hand: *"Here the weary traveller may set down whatever he carries, and be, for one afternoon, no one
     in particular."* It is the best sentence anyone has written in the Territory all year.
   - `[HABIT CHECK: refined (say "That's a beautiful sentence, Lettie.") / rough (say "Pratt's getting better.") | 0]`
     - Refined: **LETTIE:** *(a long look; not angry)* "...Don't." *(She keeps writing. Loyalty Lettie +1. No Cover cost: she does not suspect him. She suspects herself of being seen.)*
     - Rough: **LETTIE:** *(a small, private relief)* "Isn't he." *(No change.)*
   - **Builders:** Lettie's canon secret is that she reads and writes beautifully and hides it. This beat
     is a mirror of Cash's: neither says it. Do not resolve it here.
2. **The geyser (Goldie).** The courtyard's centrepiece, a dead geyser called **the Dowager**, has not
   erupted since 1889. Goldie wants to "encourage her".
   > **GOLDIE:** A little stick of the gentle stuff down her throat, a slow fuse, a bladder of steam from the boiler room, and when you give the cue she goes up thirty feet. Thirty-five if she's in a good mood.
   > **CASH:** What's the cue?
   > **GOLDIE:** You raise your glass and say something posh.
   > **CASH:** Such as?
   > **GOLDIE:** Oh, you'll think of something. You always do. *(beat)* Funny, that.
   - Mini-task: help Goldie lower the charge and route the boiler pipe (two valve puzzles; wrong valve = a
     harmless steam burst that soaks Rufus, who is passing with bottles).
3. **The bottles (Rufus and Old Tobias).** Collect 40 empty bottles from the spa's old dump behind the
   laundry while Rufus fills them from the hot spring and Old Tobias applies labels that read LAST RESORT
   RESTORATIVE, in Lettie's hand. A rattlesnake nest is in the dump (Rufus is bitten. He is delighted to
   report that it was "a very small one").
   > **OLD TOBIAS:** Four years I've held this towel, sir. Four years without a guest. Without wages, after the first. *(He looks at the towel.)* I'd like to hand it to somebody. Just once.

---

## Part 3: The Reopening

**[Eleven o'clock. The H.T. excursion train hisses into the Last Resort tank: four maroon-and-gilt
cars. Delegates in linen dusters and their wives in veils step down and stare at the spa like people
looking at a beached whale. NELL arrives at the platform driving the spa's ancient omnibus, freshly
painted that morning, the paint still slightly wet. She has timed the depot-to-door run eleven times.]**

> **NELL:** All aboard for the Grand Thermal! Two minutes forty to the door, folks. *(beat)* Two thirty-eight if nobody sneezes.

### 2. The receiving line
- Cash, in the Distinguished Guest's linen suit (the spa's lost-property cupboard), stands on the spa
  steps beside the Manager. Twelve delegates pass. Each triggers a short Habit Check. **The joke: in this
  mission the "refined" action raises the Sales meter and lowers Cover if a gang member is in earshot.**
  Pratt hovers in earshot for all of them. Nell and Goldie drift in and out.
  - `[HABIT CHECK: refined (bow from the waist, exactly fifteen degrees, to a bishop's widow) / rough (nod) | -2 per check in earshot; Sales +5 per refined]` x3
  - `[HABIT CHECK: refined (address a baronet correctly: "Sir Hubert") / rough ("Howdy") | -2; Sales +5]`
  - `[HABIT CHECK: refined (kiss the air a half-inch above a lady's glove) / rough (shake it like a pump handle) | -2; Sales +5]`
- **PRATT** *(sotto voce after each refined one, with mounting wonder)*: "Splendid." / "How do you know that?" / "Fifteen degrees. You *measured* it." / "Where does a man learn the *air-kiss*, Cash?"

### 3. The tasting (con minigame)
- **Mechanic:** the crowd (forty-one delegates) has a shared **Sales** meter (0 to 100) and a shared
  **Suspicion** meter (0 to 100). Cash works the room with Pratt. Each "pitch" is a dialogue wheel of
  three: **Refined** (big Sales, Suspicion down, Cover -2 if gang in earshot), **Pratt-style** (medium
  Sales, Suspicion up a little; Pratt's florid nonsense), **Plain** (small Sales, no Cover cost). The
  player can steer Cash away from gang members before using refined pitches (the room has three zones;
  Pratt follows, Nell and Goldie patrol).
- **Pitch lines (refined):**
  - "A mineral finish. Slate, a little iron, and underneath it, very faintly... *despair*. The eighty-seven." *(Sales +25. A delegate weeps.)*
  - "One doesn't *drink* it, madam. One permits it."
  - "The Continental spas have nothing on this. I was at Marienquelle in the spring. Ghastly. Full of Prussians." *(Builders: Marienquelle is a fictional spa.)*
- **Pratt-style:** "*Aqua vitae, aqua mortis, aqua Last Resortis!*" / "It cured my gout, my melancholy and a cousin." / "Volume H of the encyclopaedia devotes a full column to Hot Springs. I've read it. I *am* it."
- **Plain:** "It's warm. It's wet. It's five dollars." *(Sales +3. One delegate finds this refreshingly honest and buys ten.)*
- **MR. ORRIN BELLAMY-SYKES**, delegate of the Lesser Northern & Lakeshore Railroad, a pink man who has
  sat on four boards and been awake for parts of two, becomes the whale: if Sales passes 60 he buys a
  lifetime membership "for the whole board, and their mothers".
  > **BELLAMY-SYKES:** Fifty dollars a membership? Absurd. I'll take nine. Do you do gift certificates? My wife's sister is a terrible woman. I'd like her to be *here*.

### 4. The recognition
**[MRS. CORDELIA VANTWERP-HALE, seventy, black silk, a lorgnette on a chain, plants herself in front of
Cash and raises the lorgnette slowly, the way a gunfighter raises a pistol. PRATT is three steps away,
holding a tray of bottles.]**

> **CORDELIA:** Young man. I know your jaw.
> **CASH:** It's a common jaw, ma'am.
> **CORDELIA:** It is *not* a common jaw. It's a Harrowgate jaw. I was at the christening. In the cathedral. The heir was sick on the Bishop of Grand Terminus. *(She leans closer.)* It was the happiest moment of my life. I'd know that jaw anywhere. It's the jaw that was sick on a bishop.

```choice
id: ch5_grand_reopening.the_jaw
prompt: "CORDELIA: (lorgnette raised) It's the jaw that was sick on a bishop."
witnesses: [chr_pratt]
timer_s: 7
default: b
options:
  - key: a
    label: "Blame a cousin."
    tag: blame
    line: "CASH: You're thinking of my cousin, ma'am. Different side of the family. We share the jaw. He got the money. I got the gout."
    reply:
      - "CORDELIA: (lowering the lorgnette, satisfied) Of course. The poor relation. You have the bearing of a man who has been disappointed by an inheritance."
      - "CASH: Every day, ma'am."
      - "PRATT: (passing, with the tray, very quietly) A cousin. Hm."
    effects: {cover: 5, honor: -1}
  - key: b
    label: "Ask about the Bishop."
    tag: deflect
    line: "CASH: How was the Bishop? Afterwards?"
    reply:
      - "CORDELIA: (instantly diverted, lit up) Oh, he never forgave it. He preached on it. Three Sundays. 'Suffer the little children', and then a very long pause. (She buys four bottles out of sheer happiness at the memory and drifts off to tell someone.)"
      - "PRATT: (who heard only the Bishop part) You're good, Cash. You're very good at this. (beat) Worryingly good."
    effects: {cover: 0}
  - key: c
    label: "\"I was sick on him.\""
    tag: half_truth
    line: "CASH: (gravely) Madam. I was sick on him. I'd do it again."
    reply:
      - "CORDELIA: (a long beat; then a shriek of laughter behind her glove) Oh, you're WICKED. A wicked man. Do they let you say things like that out here? (She buys a lifetime membership.)"
      - "PRATT: (nearly dropping the tray, laughing) Ha! Sick on a bishop! Cash! I'll put that in the act."
      - "PRATT: (still laughing; then, as he walks away, slowing) ...Sick on a bishop."
    effects: {cover: -5, flags_set: [pratt_heard_bishop]}
```
- **Builders:** the timer default **b** is the safe deflect; choosing to joke about the truth (c) is the
  funny-because-of-the-consequence option. `pratt_heard_bishop` feeds `ch5_office_hours` (it becomes one
  of Pratt's exhibits).

### 5. The photograph
**[MR. AMBROSE TILLEY, the photographer, has set up his camera on its tripod at the foot of the
courtyard steps, with the Dowager geyser behind. He waves Cash and the delegates into a group.]**

> **TILLEY:** The *Clarion*'s society page wants the Distinguished Guest! Front and centre! Marvellous bone structure, sir, have you ever sat for a portrait? You look like you've sat for a portrait. Now hold very still for forty seconds!

```choice
id: ch5_grand_reopening.photograph
prompt: "TILLEY: Hold very still for forty seconds!"
witnesses: [chr_pratt, chr_goldie]
options:
  - key: a
    label: "Give the cue. Now."
    tag: rough
    line: "CASH: (raising his glass, loudly, ten seconds into the exposure) To the Waters! Ad multos annos!"
    reply:
      - "(GOLDIE, at the fuse, whoops. The Dowager erupts thirty-five feet straight up, eleven seconds early, and comes down on the whole group, the camera, the plate and Mr. Tilley.)"
      - "TILLEY: (soaked, holding the dripping plate up to the light) ...It's a picture of a cloud. It's a lovely cloud. Nobody's going to believe it's a cloud."
      - "BELLAMY-SYKES: (soaked, ecstatic) IT'S A MIRACLE! I'll take ten more!"
      - "GOLDIE: (running over) Ad multos what? What does that mean? You said it like a priest."
      - "CASH: It means 'now', Goldie."
    effects: {cover: -2, flags_set: [photo_ruined_geyser]}
  - key: b
    label: "Hold perfectly still."
    tag: refined
    line: "(CASH holds still for forty seconds. Perfectly. Chin up. Hand in waistcoat. Not a blink. He was painted four times before he was twelve.)"
    reply:
      - "TILLEY: (emerging from the cloth, near tears) Forty seconds and you didn't BLINK. Sir. Sir, this is the finest portrait I have ever taken."
      - "PRATT: (very quietly, to Goldie) Nobody holds still like that. Nobody who's had to work."
      - "GOLDIE: (equally quietly) Kings do."
      - "(Builders: the photograph appears in the Clarion two days later. See notes.)"
    effects: {cover: -5, flags_set: [clarion_portrait]}
  - key: c
    label: "Pull a horrible face."
    tag: rough
    line: "(CASH holds still for forty seconds, cross-eyed, lip curled, cheeks puffed, like a man who has swallowed a frog that is still arguing.)"
    reply:
      - "TILLEY: (emerging) ...Sir. Sir, why."
      - "CASH: Family tradition."
      - "TILLEY: (holding up the plate, sadly) This is going in the paper and nobody's ever going to recognise you. (beat) Is that why?"
      - "PRATT: (crying with laughter, then wiping his eyes and looking at Cash a moment too long) Why would that be why?"
    effects: {cover: 3}
```
- If **b** was chosen, the geyser still erupts on the cue afterwards; Cash raises his glass and says
  something posh anyway (player-chosen from: *"Ad multos annos!"* (-2) / *"Bottoms up!"* (0) / *"To the
  Dowager!"* (0)).
- **The Dowager erupts.** The crowd screams with joy. Sales meter +30. Every bottle sells. The excursion
  train's conductor blows the whistle three times and nobody gets back on for twenty minutes.

---

## Part 4: The take

**[Evening. The excursion has gone. The spa has, for the first time in four years, nine guests staying
the night (Bellamy-Sykes and eight people too tired to get back on the train). The lobby lights are on.
OLD TOBIAS hands a white towel to Mrs. Vantwerp-Hale, very slowly, as if it were a medal. She takes it
without looking at him. He walks back behind the desk and stands there with his eyes shut. PRATT counts
money on the desk: $315.]**

> **PRATT:** Three hundred and fifteen dollars, friends. For water. From the ground. Which was already there. *(beat, reverent)* Capitalism is a beautiful thing. I'm against it, obviously.
> **MANAGER:** Thirty percent is the spa's. That's what we agreed.
> **PRATT:** Twenty.
> **MANAGER:** Thirty.
> **OLD TOBIAS:** *(eyes still shut)* I haven't been paid since 'eighty-nine.

```choice
id: ch5_grand_reopening.the_take
prompt: "PRATT: Cash, you're the Distinguished Guest. Distinguish. How do we split it?"
witnesses: [chr_pratt, chr_lettie, chr_nell, chr_goldie]
options:
  - key: a
    label: "Pay Tobias first."
    tag: kind
    line: "CASH: Four years' wages to Tobias. Out of the top. Then thirty to the spa. Then the rest to the Captain's can."
    reply:
      - "PRATT: Four years? Do you know what four years of towel wages comes to?"
      - "CASH: (honestly) No."
      - "LETTIE: (who has done it in her head) Ninety-six dollars."
      - "OLD TOBIAS: (opening his eyes) ...Ninety-six. (He folds the towel over his arm. Unfolds it. Folds it again.) Thank you, sir. I'll... I'll get a new uniform. One that fits."
      - "NELL: (quietly, to Lettie) How'd you do that sum so fast?"
      - "LETTIE: (equally quietly) How'd he know which spoon to give the baronet?"
    effects: {honor: 4, money_usd: 40, flags_set: [tobias_paid], loyalty: {chr_lettie: 1}}
  - key: b
    label: "All of it to the Captain."
    tag: rough
    line: "CASH: Step Eleven. Every dollar goes in the can. The spa gets what it agreed. Tobias gets a share like the rest of us."
    reply:
      - "PRATT: (pleased) A share like the rest of us. Fifteen dollars, Tobias."
      - "OLD TOBIAS: (very politely) Thank you, sir. (He goes on standing with his eyes shut.)"
      - "GOLDIE: That's fair. Isn't it? That's fair."
      - "NELL: It's fair. It's just quiet."
    effects: {honor: 0, money_usd: 60, flags_set: [take_to_captain], loyalty: {chr_captain: 1}}
  - key: c
    label: "Tip everyone. Lavishly."
    tag: refined
    line: "CASH: (sweeping coins off the desk into handfuls) Tobias. The manager. The kitchen girl. The boy who held the horses. The boy's horse. (He presses money into hands all down the lobby.) For your trouble."
    reply:
      - "PRATT: (horrified) Cash! That's the TAKE!"
      - "CASH: (stopping, holding a fistful of dollars, as if waking up) ...It is, isn't it."
      - "NELL: He tipped the horse."
      - "GOLDIE: Who TIPS the HORSE?"
      - "(Next day's Clarion carries the headline: LAST RESORT SPA REPORTS FIRST GUESTS IN FOUR YEARS. The manager is quoted: 'They tipped beautifully.')"
    effects: {cover: -5, honor: 2, money_usd: 5, flags_set: [tipped_the_horse]}
```

**[Later. The lobby is quiet. LETTIE is alone in the writing room, folding the last brochure. CASH
stops in the doorway.]**

> **LETTIE:** *(without looking up)* You did the voice all day. The posh one. You were good at it.
> **CASH:** Pratt's idea.
> **LETTIE:** I know. *(She folds the brochure into her coat.)* You ever do a thing so well you get scared someone'll ask where you learned it?
> **CASH:** *(a long pause)* Every day.
> **LETTIE:** Me too. *(She stands, and pushes past him gently, and stops.)* Not like you do, though. You'd never be scared of a thing like that. You're Cash.

**Mission complete.**

---

## Fail conditions
- Suspicion meter reaches 100: the delegates walk out; Pratt: "We've been rumbled. By *railroad men*. I'll never live it down." Checkpoint at the tasting.
- Geyser charge mis-set (both valves wrong twice): the Dowager erupts during setup, empty courtyard,
  Goldie delighted, mission resets the geyser step.
- Shooting anyone: fail (social mission).

## Optional and ambient lines
- **BELLAMY-SYKES** *(to anyone)*: "I've sat on four boards. This is the first one with *steam*."
- **DELEGATE'S WIFE** *(to her husband)*: "Harold, the Distinguished Guest knows which side the towel goes on." **HAROLD:** "Which side?" **WIFE:** "*Both,* apparently."
- **NELL** *(timing the geyser)*: "Twenty-two seconds up, nine seconds hang, fourteen down. She's not fast. She's *grand*."
- **GOLDIE** *(after the eruption, misty)*: "That's not a big bang. That's a *lovely* bang. There's a difference."
- **RUFUS** *(holding his snake-bitten hand up)*: "Very small snake! Very polite! Barely a nibble!"
- **OLD TOBIAS** *(if `tobias_paid`, later visits)*: wears a new uniform that fits. "Good evening, sir. Towel?"
- **MANAGER** *(after)*: "Nine guests. Nine. I'm going to cry in the laundry. Don't come in."
- **Clarion society page (collectible, if `clarion_portrait`):** *DISTINGUISHED GUEST PRAISES LAST RESORT WATERS. "One permits it." Pictured: the gentleman, centre, who did not blink.*

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: *pecunia non olet* | -5 | |
| Alias: earl / professor (if theory flag) / count | +2 / +5 / +2 | |
| Brochure Habit Check (Lettie) | 0 | |
| Receiving line Habit Checks (x5, refined, Pratt in earshot) | -2 each | |
| Refined pitches with a gang member in earshot | -2 each | |
| The jaw: blame / bishop / sick on him | +5 / 0 / -5 | -1 / 0 / 0 |
| Photograph: early cue / perfect / face | -2 / -5 / +3 | |
| The take: Tobias / Captain / tip everyone | 0 / 0 / -5 | +4 / 0 / +2 |

## Rewards
- Money: $5 to $60 to Cash depending on the split; Step Eleven fund +$150 to +$200 (Virgil records it).
- The spa becomes a **social hub** for the rest of Chapter 5: guests, ambient barks, bath and massage
  (removes Scrubbed? No: *applies* Scrubbed. Builders: a spa bath gives full health and the Scrubbed
  status, a deliberate trap).
- Collectibles: the Reopening brochure (in Lettie's hand), the Clarion clipping (if any).
- Flags: alias flag, `pratt_heard_bishop`, photograph flag, take flag.

## Notes for builders
- **The spa manager** is a character from `ch5_taking_the_waters`. Use whatever name that script gives
  him; this script calls him MANAGER throughout so it never contradicts it.
- **`clarion_portrait`**: two in-game days later the Clarion reaches Mild Peril. If Cover is below 60
  at that point, Pratt reads the society page at the fire and says "That's a handsome devil," and
  nothing else. No Cover change. It feeds `ch5_office_hours` as an exhibit.
- **`pratt_professor_theory`** is set in `ch4_pickaxe` (the "defrocked professor" decoy). If it isn't
  set, alias option **b** is hidden.
- The excursion train is H.T. rolling stock (maroon and gilt), stationary at the tank; it can be robbed
  later in free roam only after this mission ends.
- This mission makes the canon headline `joke_news_15` true twice over; don't change its wording.
