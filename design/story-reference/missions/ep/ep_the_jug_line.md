# ep_the_jug_line: The Jug Line

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 2 of 10 |
| Giver | Granny Sorrow (Hollow Jug Society) |
| Start | The Hollow Jug still, Sorrow's Hollow, 3 km north-east of Second Thoughts |
| Prerequisites | `ep_second_thoughts` |
| Unlocks | `ep_one_big_bang`, `ep_under_the_track` |
| Gang present | Lettie, Nell, Rufus (`[CHAIRMAN-]`: Nell only, who came for the engine, not for him) |
| Characters | Granny Sorrow, Jubal Sorrow, Kezzie Sorrow, Inspector Thorley Mapes (Territory Revenue), Chief Ransom Teague (H.T. Railway Police, Chairman endings), Odette (Chairman endings) |
| Showcases | gravity-tram chase (the Jug Line), horseback gunfight alongside a moving train, a checkpoint standoff, a social bluff |
| Length | 18 to 25 minutes |
| Reason to exist | Proof that the fun survives the truth. The first job Cash does in the epilogue is pointless, illegal, and for friends. |
| Best laugh | **GRANNY SORROW:** "We don't make whiskey, son. We make decisions you regret." |

Ending tags as defined in `ep_second_thoughts`.

## Locations
- **Sorrow's Hollow:** a moss-roofed still house in a ravine, copper pot the size of a church bell,
  ninety years of jugs. Granny's rocking chair is bolted to a flatcar.
- **The Jug Line:** an abandoned narrow-gauge coal tramway that drops 300 m in 4 km of switchbacks,
  trestles and a tunnel, from Sorrow's Hollow to Hickory Junction on the river. No engine. It runs on
  gravity, a brake lever, and Granny's opinions. Four flatcars of jugs, one brake car.
- **Hickory Junction:** where the Jug Line crosses the H.T. Hickory Branch at grade, beside the river
  ferry. The checkpoint.

---

## Objectives

### 1. Granny's still
**[CUTSCENE: steam. Copper. A ninety-year-old woman in a bonnet stirring a mash tub with a canoe paddle,
humming something cheerful in a minor key. GRANNY SORROW. Her grandsons: JUBAL, enormous and gentle,
oiling the brake car, and KEZZIE, wiry, a squirrel rifle over her shoulder, eating an apple with
menace.]**
> **GRANNY:** There he is. The rich boy. Sit down, sugar, you're making the mash nervous.
> **CASH:** You know who I am.
> **GRANNY:** Everybody knows who you are. You were in all the papers. Then you were in all the
> *corrections*. *(paddle up)* My still's older than your railroad, son, and it's never once been on time
> either.
- `[CHAIRMAN+]`:
> **GRANNY:** Your railroad left the Hollows alone this year. Didn't close us. Didn't call our notes. I
> don't trust it. Kezzie don't trust it.
> **KEZZIE:** *(apple)* I don't trust it.
- `[CHAIRMAN-]`:
> **GRANNY:** Your railroad closed the Coalbrook branch. My great-grandson rode it to school. *(beat,
> still cheerful)* He walks now. Eleven miles. He's very fit. I'm going to let you help me anyway, because
> I'm ninety and I'm curious what you'll do.
- `[WALKOUT-L]`:
> **GRANNY:** Your uncle's men put a lien on my still. On the *still*, sugar. You can't lien a still. It's
> older than liens.

> **GRANNY:** Here's the job. Revenue's been sitting on Hickory Junction for a month. Four cars of
> Hollow Jug need to reach the ferry by sundown or the river folk go dry for the winter. I ain't asking
> for help. I'm asking for company. *(she pours a tin cup and holds it out)* But first, taste.

**The tasting.** Cash takes the cup.
- `[HABIT CHECK: refined (swirl, sniff, name the vintage) / rough (knock it back) | trust -2 if refined,
  witnesses: Lettie, Nell, Rufus; Granny's reaction is the point]`
- If **refined**:
> **CASH:** *(swirls, sniffs, holds it to the light)* Tuesday.
> **GRANNY:** *(delighted)* Wednesday.
> **CASH:** ...Late Tuesday.
> **GRANNY:** *Late Wednesday*, sugar. It rained. You can taste the rain if you're any good, and you're
> pretty good, but you ain't Hollow good.
> **LETTIE:** *(to Nell, quietly)* He got one wrong.
> **NELL:** I've never seen him get one wrong.
> **LETTIE:** Mark the date.
- If **rough**:
> **CASH:** *(knocks it back; his eyes water; he holds very still)*
> **GRANNY:** Well?
> **CASH:** *(hoarse)* ...Wednesday.
> **GRANNY:** *(staring at him for a long time)* Huh. *(to Kezzie)* He's good.

### 2. Load and launch
- Load jugs (carry minigame: jugs are fragile and heavy; running cracks them; a cracked jug drops the
  payout and makes Rufus sing).
- **RUFUS** carries six without incident. He is horrified.
> **RUFUS:** *(holding up the four-leaf clover)* Ten days. Ten days and nothing's happened. A jug should've
> fallen on me by now. Something's *wrong*, Cash.
> **CASH:** Maybe your luck's changed.
> **RUFUS:** *(genuinely frightened)* Don't say that.
- Roles: **Nell** rides the brake car with Jubal (she has wanted to drive this for a week; it has no
  engine and she does not care). **Lettie** and **Kezzie** ride the flatcars with rifles. **Cash** rides
  Biscuit alongside (or, `[PEOPLE]`, may choose to ride the brake car; the brakeman minigame applies and
  he brakes 200 m early at every stop).
- `[CHAIRMAN-]`: Lettie and Rufus are not here. Nell came for the tramway. Kezzie takes the second rifle.
> **NELL:** *(not looking at him)* I'm not here for you. I'm here for a three-hundred-metre drop with no
> engine.
> **CASH:** I know.
> **NELL:** Four minutes thirty to the junction if Jubal doesn't flinch. *(beat)* Don't make it slower.

**[CUTSCENE: Granny, on her rocking chair bolted to the last flatcar, raises her paddle like a
conductor's baton.]**
> **GRANNY:** Let her go, Jubal.
**[JUBAL releases the brake. The Jug Line begins to roll. Slowly. Then not slowly.]**

### 3. The Jug Line (chase)
A 4 km descent: switchbacks, two trestles, the Hogback Tunnel. The tram accelerates on grades; Nell
and Jubal brake for curves (the player can call "BRAKE!" to them for tight bends; too much braking lets
pursuers catch up, too little derails a car and loses its jugs).
- **Wave 1 (switchbacks):** revenue riders on the ridge road above. They shoot at jugs, not people
  ("We're *taxing* it, not *killing* it!"). Every jug they break is revenue lost to the Hollows.
- **Wave 2 (Long Trestle):** a revenue handcar on the parallel coal spur, pumped by two men in bowler
  hats. Shoot the handcar's lever to send it backwards uphill.
- **Wave 3 (Hogback Tunnel):** pitch dark; muzzle flashes only. Lettie calls targets by sound.
- Variant pursuers: `[CHAIRMAN±]` and `[COUSIN]` add H.T. Railway Police on a speeder at the junction
  approach; `[WALKOUT±]` add Thaddeus's grey-coated *Harrowgate Security* ("Ironside" painted out, badly).

**Barks (combat-readable).**
- **LETTIE:** "Two on the ridge! Left one's mine. Right one's yours. Forty-two to forty-one."
- **KEZZIE:** "Bowler hat, third switchback! Granny, they're shooting the Tuesday batch!" **GRANNY:** "That's the *Wednesday* batch! Shoot back, Kezzie!"
- **NELL:** "Brake! No. Don't brake. Brake! ...Perfect. Jubal, you beautiful man."
- **JUBAL:** *(only line, delivered with total peace, at the top speed)* "Hold on to something you love."
- **RUFUS:** *(as three bullets miss him in a row)* "THAT ONE MISSED ME TOO! Cash, what's HAPPENING to me?"
- **GRANNY:** *(rocking calmly at 60 km/h)* "Sorrow's just my name, sugar. Joy was my sister. She was meaner. She'd have *hit* that fella."
- **REVENUE MAN:** "Stop in the name of the Territory Revenue Service! ...Or slow down! In the name of slowing down!"
- **CASH** *(idle)*: "Technically this is a distribution."

### 4. Hickory Junction (the checkpoint)
**[The tram rattles onto the flat and slows by itself. Ahead, across the line, a barrier of crates and
a Territory Revenue wagon. Behind it, a dozen men. In front, a small, tidy man in spectacles holding a
ledger: INSPECTOR THORLEY MAPES. He has been waiting a month and is very happy.]**
> **MAPES:** Good evening. Territory Revenue Service. I'm afraid I'll have to count your jugs.
> **GRANNY:** You can count, son?
> **MAPES:** To very high numbers, ma'am. It's the only thing I'm good at. *(He means it. He is.)*

Variant arrivals at the barrier:
- `[CHAIRMAN+]`: beside Mapes stands **CHIEF RANSOM TEAGUE**, H.T. Railway Police, and **ODETTE**, out of
  breath, with a telegram. **TEAGUE:** "Revenue's asked for railroad assistance. Grade crossing's ours, sir.
  Your Rule Six." **ODETTE:** "Rule Six is 'Help the Revenue Service where it is reasonable', sir. You wrote
  it. You were very proud of the word *reasonable*."
- `[CHAIRMAN-]`: **TEAGUE** alone, with twenty men and rifles, no Revenue in charge at all. **TEAGUE:** "By the
  Chairman's memorandum of March: no unlicensed freight across H.T. track. No exceptions." *(He holds up
  the memorandum. It is signed C.P. Harrowgate IV.)* "I'm told he's very firm about it."
- `[COUSIN]`: **TEAGUE** with four polite men and a timetable. **TEAGUE:** "Miss Harrowgate's compliments.
  The 6:10 is due. If your jugs are on the crossing at 6:10, the 6:10 will be late. Miss Harrowgate's
  trains are not late." `[HORSE]`: "And the Chair Emerita has asked that the crossing be kept clear of
  apples. That's not about you. It's just a standing order."
- `[PEOPLE]`: the barrier is on the People's Line's own track (the Hickory Extension crosses here).
  **NELL:** "That's *our* track. He's taxing jugs on our track." **GRANNY:** "Then it's your rules, honey.
  What's Rule One?" **NELL:** *(slowly, delighted)* "Horses ride free."
- `[WALKOUT±]`: Harrowgate Security in grey coats behind Mapes, and a sign: *CONSOLIDATION ZONE*.
  **MAPES:** *(uneasy, aside)* "They aren't with me. They came with a letter. I don't like their arithmetic."

```choice
id: ep_the_jug_line.checkpoint
prompt: "MAPES: I'll have to count your jugs."
witnesses: [chr_lettie, chr_nell, chr_rufus]
options:
  - key: a
    label: "Bluff as the heir."
    tag: refined
    line: "CASH: (straightening, every inch of Harrowgate Hall in his voice) Inspector. Do you know who I am?"
    reply:
      - "MAPES: (reading his face, then his ledger) Yes, sir. You're on page one. And page four. And all of the pages after page four."
      - "CASH: Then you know this freight is under my personal protection."
      - "MAPES: (writing) 'Under his personal protection.' That's a new column. Thank you."
    effects: {trust: -2, flags_set: [jug_bluffed]}
    goto: bluff
  - key: b
    label: "Shoot it out."
    tag: rough
    line: "CASH: (to Lettie, not quietly) Left side's yours."
    reply:
      - "LETTIE: Forty-three to forty-two."
      - "GRANNY: (cocking an enormous shotgun she was apparently sitting on) Now that's a decision you'll regret."
    effects: {honor: -2, flags_set: [jug_shootout]}
    goto: shootout
  - key: c
    label: "Let Granny talk."
    tag: kind
    line: "CASH: Granny. You've been doing this ninety years."
    reply:
      - "GRANNY: Ninety-one, sugar. Don't round me down."
    effects: {honor: 2, flags_set: [jug_granny_talked, amends_nell]}
    goto: granny
```

#### bluff
- `[CHAIRMAN+]`: **TEAGUE:** *(saluting)* "Sir." **ODETTE:** "Sir, you're ordering your police to let you
  break your own rule." **CASH:** "It's *reasonable*." **ODETTE:** *(writing)* "Reasonable." **MAPES:** "I'll
  need that in writing." **CASH** signs a chit on Odette's back. It works. Mapes still counts the jugs,
  for his own satisfaction, and tips his hat. "Four hundred and six. Good evening."
- `[CHAIRMAN-]`: **TEAGUE:** "With respect, sir, it's your memorandum. You said: 'No exceptions, *especially
  if I ask*.'" *(beat)* **CASH:** "...I wrote that?" **TEAGUE:** "You underlined it." The bluff fails; play
  **shootout**, but Teague's men will not fire on the Chairman himself: they fire on everyone else. Cash
  can end it at any time by standing in front of the jugs (prompt `[STAND IN THE LINE OF FIRE]`; honor +5,
  sets `amends_nell`): **NELL:** *(watching him do it)* "...Huh."
- `[COUSIN]` / `[HORSE]`: **TEAGUE:** "Mr. Calloway, the Chair has asked us specifically not to accept that
  sentence from you." *(He produces a card. It is in Winnie's hand: "If my cousin says 'Do you know who I
  am', the answer is 'Yes, Cornelius. Stop it.'")* The bluff fails; go to **granny**.
- `[PEOPLE]`: the bluff fails comically: **MAPES:** "You're the brakeman." **CASH:** "I'm the *heir*." **MAPES:**
  "Of a brakeman's cap?" Go to **granny**.
- `[WALKOUT±]`: the grey coats hear the name, and draw. Go to **shootout**.

#### shootout
A standoff fight around the crates, the ferry landing and the jug cars. Revenue men surrender quickly
when their ledgers are shot (they need them); grey coats (`[WALKOUT±]`) and Teague's men (`[CHAIRMAN-]`)
fight properly. Jugs are destructible cover. If more than 40% of jugs break, Granny's reward halves and
she says: "Well. That's a decision."

#### granny
**[GRANNY climbs down from her rocking chair, very slowly. Everybody waits. It takes a long time. Mapes
offers his arm. She takes it.]**
> **GRANNY:** Inspector. How long you been on this crossing?
> **MAPES:** A month, ma'am.
> **GRANNY:** Sleeping in a wagon.
> **MAPES:** Yes, ma'am.
> **GRANNY:** Eating beans.
> **MAPES:** *(quietly)* Cold beans, ma'am. The fire kept going out.
> **GRANNY:** And when you count all these jugs and write 'em up and take 'em to Grand Terminus, what do
> they give you?
> **MAPES:** A commendation. In the newsletter.
> **GRANNY:** *(gently)* Kezzie. Give the man a jug and a hot supper.
- `[PEOPLE]` adds: **NELL:** "And they're horses." **MAPES:** "They're jugs." **GRANNY:** "They're very small
  horses, son. Company Rule One." **MAPES:** *(looking at the painted car, HORSES RIDE FREE, for a long
  time)* "...I don't have a column for that." **GRANNY:** "Start one."
- `[CHAIRMAN-]` Teague is unmoved by Granny: "Supper's not in the memorandum, ma'am." **CASH** may tear up
  the memorandum in front of him (prompt; honor +3): **TEAGUE:** *(watching the pieces fall)* "Is that a
  new memorandum, sir?" **CASH:** "Yes." **TEAGUE:** "...What does it say?" **CASH:** "Have some supper."
- All variants: **MAPES** *(sitting on a crate with the hot supper, a jug on his knee)*: "In thirty years
  nobody's given me supper. They give me reasons." He lifts the barrier.

### 5. The ferry
**[Sunset on the Hickory River. The ferry takes the jug cars across. River folk on the far bank
cheer, the way a town cheers a fire brigade. GRANNY rocks on the ferry deck. Cash sits beside her.]**
> **GRANNY:** You know why I let you come, sugar?
> **CASH:** Curious what I'd do.
> **GRANNY:** That too. *(beat)* Mostly I wanted to see if a rich boy could have a nice time without
> paying for it. *(she looks at him)* Can you?

```choice
id: ep_the_jug_line.nice_time
prompt: "GRANNY: Can a rich boy have a nice time without paying for it?"
witnesses: [chr_lettie, chr_nell]
options:
  - key: a
    label: "Just did."
    line: "CASH: Just did."
    reply:
      - "GRANNY: (delighted) He just did, Kezzie."
      - "KEZZIE: (apple) I saw."
      - "GRANNY: Write it in the Bible. Front page. Under the births."
    effects: {trust: 2}
  - key: b
    label: "Pay her anyway."
    tag: refined
    line: "CASH: (holding out a fold of bills) For the jugs that broke."
    reply:
      - "GRANNY: (looking at the money, then at him, with enormous pity) Oh, sugar. No. That's how they get you."
      - "CASH: How who gets me?"
      - "GRANNY: Yourself. (she closes his hand around the money) Keep it. Buy something stupid. That's the cure."
    effects: {honor: 1, flags_set: [granny_refused_money]}
  - key: c
    label: "I don't know yet."
    tag: half_truth
    line: "CASH: I don't know yet. I'll tell you when I've had a few more."
    reply:
      - "GRANNY: (laughing so hard the ferry rocks) Ninety-one years and that's the first honest thing a Harrowgate ever said on my river."
    effects: {honor: 2, trust: 1}
```

**[The far bank. RUFUS steps off the ferry onto the landing. The landing collapses. He goes into the
river up to his neck. He comes up beaming.]**
> **RUFUS:** IT'S BACK! *(holding up the soaked clover)* Oh, thank goodness. Oh, I was so worried.

- **Mission complete.** Text: *The fun survived.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| The Jug Line derails at a curve (all four cars lost) | Fail: "Decisions were made. You'll regret them." Restart at the last switchback. |
| More than 75% of jugs broken | Fail: "The river goes dry. Nobody forgives you." Restart at Objective 3. |
| Granny Sorrow downed | Fail: "Ninety-one. Don't round her down." Restart at checkpoint. |
| Cash downed | Standard checkpoint restart. |

## Optional and ambient lines
- **KEZZIE** *(if Cash looks at her rifle)*: "It's for squirrels. And revenue. Mostly squirrels."
- **JUBAL** *(at camp, after)*: "Good ride." *(This is the second and last thing Jubal says.)*
- **MAPES** *(found later at the Reconsidered Arms bar, if `jug_granny_talked`)*: "I've resigned from the Revenue Service. On reflection. I'm going to count jugs for Mrs. Sorrow. She pays in supper."
- **GRANNY** *(at the still, any later visit)*: "Back again? That's a decision." / "Taste this. No. Guess first." / "My sister Joy would've liked you. Then she'd have hit you."
- **ODETTE** *(Chairman endings, on the ride back, reading her notes)*: "Sir, for the minutes. Is a jug train a 'freight movement' or a 'social occasion'?" **CASH:** "Yes." **ODETTE:** "Yes."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Tasting Habit Check refined | -2 | |
| Checkpoint: bluff / shoot / Granny | -2 / 0 / 0 | 0 / -2 / +2 |
| `[CHAIRMAN-]` stand in the line of fire | | +5 (`amends_nell`) |
| `[CHAIRMAN-]` tear up the memorandum | | +3 |
| Nice time: just did / pay / don't know | +2 / 0 / +1 | 0 / +1 / +2 |

## Rewards
- $90 cut from the river folk (halved if over 40% of jugs broke), plus one **Late Wednesday** jug
  (consumable: restores dead-eye/FOCUS core fully, wobbly aim for 30 s).
- Sorrow's Hollow becomes a fast-travel point; Granny's still sells **Hollow Jug** in three vintages.
- Unlocks the Hollow Jug runs (repeatable gravity-tram jobs, systems).

## Notes for builders
- The Jug Line is a gravity rail vehicle: no engine, speed from grade, brake force from the brake car.
  Reuse train physics with drive force zero. It is the cheapest train set piece in the game and it should
  feel like the most dangerous.
- Rufus cannot be hit in this mission (scripted immunity) until the landing collapses. Bullets should
  visibly miss him, closer each time, so players notice.
