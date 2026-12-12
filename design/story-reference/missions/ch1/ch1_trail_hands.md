# ch1_trail_hands: Trail Hands

| Field | Value |
|---|---|
| Chapter | 1, new mission (slots after `ch1_cordially_invited`; mission 11 of 14) |
| Giver | the Captain |
| Start | Captain's map table, Coyote Elbow; the Ferreira herd at Middling Creek (8 km west of Adequate); ends at the H.T. stock pens, Adequate depot |
| Prerequisites | `ch1_cordially_invited` |
| Unlocks | `ch1_same_time_next_week` (the drovers' dance, three days later) |
| Gang on the job | Cash, Nell Barlow, "Lucky" Rufus Bell |
| Teaches | **herding** on a full drive (point, swing, flank, drag), **roping** (lasso minigame), **calming livestock** (the singing prompt), a **stampede** set piece through town, **town wanted heat** from property damage (Fitch's fines) |
| Length | 18 to 24 minutes |
| Reason to exist | Adequate is a cattle town and the chapter never shows a cow. Gives the player honest work, which is funny because Cash is overqualified for everything except work. Sets up the mail train (Nell reads the depot board) and the next agency scheme (someone has paid for the drovers' dance). |
| Best laugh | Boss Ferreira: "A dollar a day and found." Cash: "Paid quarterly, I assume?" Ferreira: "...Paid *daily*. In *dollars*. That's what the *day* is for." |

---

## Briefing (cutscene)

**[Morning after the brass band. The map table. The CAPTAIN has a fresh copy of the *Adequate Ledger*:
BRASS BAND REPORTED AT ADEQUATE ROBBERY; SHERIFF CONFIRMS IT HAD A PERMIT. She lays it face down.]**

> **CAPTAIN:** We are going to be very boring for one week, children. Boring is a disguise.
> **PRATT:** I was *magnificent* in that saloon.
> **CAPTAIN:** You were, Ignatius, and now you'll be magnificent in your tent. *(to Cash, Nell and Rufus)* The Ferreira outfit's bringing four hundred head into the Adequate pens. Short-handed. They're hiring riders. You three sign on, you push cows, you get paid in honest money, and you look like honest men.
> **RUFUS:** I've always wanted to be an honest man. Just to see.
> **CAPTAIN:** And the H.T. stock pens are forty yards from the H.T. depot. *(to Nell)* The depot has a board.
> **NELL:** *(instantly, glowing)* The timetable board.
> **CAPTAIN:** Read it for me. Every train on the Branch. When it waters. How long it stands.
> **NELL:** I'll read it like scripture.
> **CAPTAIN:** Read it like a timetable, Nell. That's what it is. *(beat)* Step Two and a Half.
> **GANG:** *(confused)* ...Step Two and a Half.
> **CAPTAIN:** Some Steps are small.

---

## Objectives

### 1. Sign on
- Ride to **Middling Creek** (8 km west), where four hundred longhorns are spread across a bottom of
  bluestem. A chuck wagon, a remuda of thirty horses, five tired riders. **BOSS MAGDALENA
  FERREIRA**, the trail boss, fifty, sunburnt, sitting a tall grey, has never been surprised by
  anything and does not intend to start.

> **FERREIRA:** You're the three Thorne sent.
> **CASH:** Who's Thorne?
> **FERREIRA:** *(looking at him for one second)* Nobody. You're the three nobody sent. *(to the riders behind her)* Shad. Teo. Fresh meat.

**[SHADRACH "SHAD" PELL rides up: sixties, gap-toothed, delighted by everything. TEODORO "TEO" ARCE,
nineteen, a guitar slung across his back where a rifle should be.]**

> **FERREIRA:** A dollar a day and found. Lose a cow, you owe me a cow. Lose two, you *are* a cow.

```choice
id: ch1_trail_hands.wages
prompt: "FERREIRA: A dollar a day and found."
witnesses: [chr_nell, chr_rufus]
options:
  - key: a
    label: "\"Done.\""
    tag: rough
    line: "CASH: Done."
    reply:
      - "FERREIRA: (already turning her horse) Good. You're drag."
    effects: {cover: 1}
  - key: b
    label: "\"Paid quarterly, I assume?\""
    tag: refined
    line: "CASH: Paid quarterly, I assume? Or is it a lump sum on delivery, less advances?"
    reply:
      - "FERREIRA: (a long pause) ...Paid *daily*. In *dollars*. That's what the *day* is for."
      - "RUFUS: (whispering, impressed) He said 'advances'."
      - "NELL: (whispering, not impressed) Why does he know 'advances'?"
    effects: {cover: -5}
  - key: c
    label: "\"What's 'found'?\""
    line: "CASH: What's 'found'?"
    reply:
      - "SHAD: (delighted) Grub! Bedroll! Coffee! Whatever's lying about! You get FOUND, son!"
      - "CASH: (sincerely) That sounds wonderful."
      - "FERREIRA: (squinting at him) Nobody's ever said that about 'found'."
    effects: {cover: -2}
```

> **FERREIRA:** You're drag. Everybody new rides drag. You eat the herd's dust for eight miles, you don't complain, and if you complain you ride drag tomorrow too.
> **NELL:** I'll ride point.
> **FERREIRA:** You'll ride flank.
> **NELL:** *(to her horse, Two-Fifty, under her breath)* We'll ride point. Eventually. In our *hearts*.

### 2. Move 'em out (herding)
- **Herding tutorial**, expanding the six-horse version from `ch1_horse_sense`. Positions are marked
  on the herd: **point** (Ferreira), **swing** (Shad), **flank** (Nell, Teo), **drag** (Cash, Rufus).
  The herd is a flocking simulation: the player's horse pushes cattle away within a cone; too close
  and they scatter; too far and they drift. A **column** gauge shows herd cohesion. Dust at drag is a
  real visibility effect (and a **Dusty** status: Cover +1 on arrival at camp; he looks like a man
  who has worked).
- Barks while herding:
  - **SHAD:** "Easy, girls! Easy! Nobody's going anywhere you don't like!"
  - **TEO:** *(playing a lazy figure on the guitar from the saddle)* "They walk better with music, señor. Everybody does."
  - **RUFUS** *(at drag, coughing)*: "I've swallowed so much prairie. I'm part of Big Lonesome now. I'm a *region*."

### 3. The stray (roping, and a Habit Check)
- A yearling calf bolts from the column into a draw. Shad: "Rope her, son! You're nearest!"
- **Roping minigame** (systems: lasso throw arc, timing release, then dally around the horn). Cash
  is *bad* at it. On the first throw the loop lands on his own horse's head; Biscuit gives him a look.
  On the second, it lands on Rufus. The third is the player's real attempt.
  > **SHAD:** *(watching, hands on his knees, crying with laughter)* Son. *Son.* Where'd you learn to rope?
  > **CASH:** I didn't.
  > **SHAD:** I *know*. I'm asking where you *didn't*.
- Being bad at roping is good for Cover: each failed throw with Nell or Rufus watching, Cover +1 (max
  +3). The player gets to keep failing on purpose if they like.
- **Then the calf breaks again, and the player can stop roping and just ride her down.**
  `[HABIT CHECK: refined (ride her down polo-style: hip-to-shoulder, cut her off at a full gallop, turn her on a sixpence, the way you ride off a man in a chukka) / rough (chase her clumsily and keep throwing the rope) | -2, witnesses: chr_nell]`
  > If refined: **[Biscuit flies. Cash rides the calf off as if he's done it a thousand times on a
  > clipped lawn in front of a pavilion. The calf, astonished, trots back into the herd.]**
  > **TEO:** *(stopping playing)* ...Señor. You ride like you are trying to hit something with a stick.
  > **NELL:** *(staring at Biscuit's turn)* She turned on a *dime*. Where'd she learn that? Where'd *you*—
  > **CASH:** Lot of cows where I grew up.
  > **NELL:** Cows don't turn like that. *Nothing* turns like that. *(dreamily)* Do it again.
  > If rough: **SHAD:** "There you go! Ugly's good! Ugly gets it done!" (Cover +1.)

### 4. The Bishop (calming, singing)
**[Midday. The herd's lead steer walks at point beside Ferreira: a vast brindled longhorn, horns two
metres across, a white blaze, an air of injured dignity. This is THE BISHOP.]**

> **SHAD:** That's the Bishop. Lead steer. Big as a church and scared of everything. If he goes, they all go.
> **CASH:** *(flinching at the name)* ...Why "the Bishop"?
> **SHAD:** Fella dropped him as a calf. He's never forgotten it.
> **CASH:** *(very quietly)* No. You don't.
> **RUFUS:** What's he scared of?
> **SHAD:** *(counting on his fingers)* Loud noises. Sudden noises. Gentle noises he didn't expect. Hats. Hawks. Whistles. Most fences. His own shadow at noon.
> **TEO:** And he likes to be sung to. It calms him.

**[On cue, a red-tailed hawk drops out of the sky onto a jackrabbit right in front of the Bishop. The
Bishop rears. The whole front of the herd shudders.]**

> **FERREIRA:** SING! Somebody SING to him!
> **TEO:** *(playing)* I play! I can't sing! When I sing, he *cries*!

- **Calming prompt** (rhythm input: hold to sustain notes; the Bishop's **Calm** meter refills while
  the player holds on the beat). What Cash sings is the player's choice, and it decides how hard the
  minigame is.

```choice
id: ch1_trail_hands.sing
prompt: "FERREIRA: Somebody SING to him!"
witnesses: [chr_nell, chr_rufus]
timer_s: 5
default: b
options:
  - key: a
    label: "Sing badly, on purpose."
    tag: rough
    line: "(CASH bawls a trail song in a flat, tuneless holler, like a man calling hogs across a river.)"
    reply:
      - "(The Bishop's ears go back. It's working. Slowly.)"
      - "RUFUS: (joining in, worse) OH THE COWS ARE... ON THE PRAIRIE..."
      - "SHAD: Keep at it! He hates it, but he's listening!"
    effects: {cover: 2, flags_set: [bishop_hard_mode]}
  - key: b
    label: "Sing properly."
    tag: refined
    line: "(Before he can decide not to, CASH opens his mouth and a rich, schooled baritone rolls out over the prairie. A lullaby, in an old-fashioned key, with breath control and a perfect sustained final note. The nanny who taught it to him would weep.)"
    reply:
      - "(Every cow in the herd turns its head to look at him. The Bishop sighs, lowers his enormous head, and leans gently against Biscuit.)"
      - "TEO: (lowering the guitar, awed) ...Señor. Where did you learn to sing like that?"
      - "CASH: (stopping mid-note) Church."
      - "NELL: Which church?"
      - "CASH: A big one."
      - "RUFUS: (wiping his eyes) I've been to church. That's not what they sound like. They sound like Wick."
      - "SHAD: Don't stop, son! The Bishop's in love with you!"
    effects: {cover: -5, flags_set: [bishop_easy_mode, bishop_loves_cash]}
  - key: c
    label: "Make Rufus sing."
    tag: blame
    line: "CASH: Rufus. Sing."
    reply:
      - "RUFUS: (delighted to be asked) OH, I AM A LUCKY MAN—"
      - "(The Bishop turns and kicks Rufus's horse squarely in the saddlebag. Rufus goes over backwards into the bluestem. The Bishop, satisfied, calms down.)"
      - "RUFUS: (from the grass, beaming) It worked!"
    effects: {cover: 1, flags_set: [bishop_normal_mode]}
```
- Difficulty: `bishop_easy_mode` makes the Calm meter refill 2x for the rest of the mission;
  `bishop_hard_mode` halves it. This matters in Objective 6. Trade-off by design (bible 10, rule 4).
- `bishop_loves_cash`: for the rest of Chapter 1, if the player rides near the Adequate pens, the
  Bishop lows at him across the fence (ambient).

### 5. Adequate: the stock pens and the depot
**[Late afternoon. The herd comes down Adequate's main street, which is the only way to the pens. Four
hundred longhorns between the false fronts at a walk. Townsfolk lean on the boardwalk rails.
SHERIFF FITCH stands on his porch with his pocket book open and a pencil, writing steadily.]**

> **FITCH:** Ordinance thirty-one. No livestock on the boardwalk. *(A steer steps on the boardwalk.)* That's a dime. *(Another.)* That's twenty cents. *(to Cash, as he rides past at drag)* Your outfit's at a dollar ten, mister, and they're not through yet.
> **CASH:** I'm drag.
> **FITCH:** I'll put it on the drag account.

- The herd goes through the gate into the **H.T. stock pens** beside the depot. Ferreira and the H.T.
  stock agent, **EVERETT DIMMOCK** (a cheerful company man with an ink-stained thumb and a deep,
  sincere love of the railroad), tally head at the gate. Prompt: `Help count them in.` (Counting
  minigame: press as each steer passes. Cash is perfect at it. He counts in Latin under his breath.
  No witnesses close enough to hear; just the player.)
- **Nell's job:** Nell slips into the depot. Prompt: `Keep Dimmock busy.` Dimmock invites Cash into
  the stock office to sign the delivery chit as a witness. (Ferreira: "You can write?" Cash: "A
  little." She hands him the pen.)

**[The stock office. Over Dimmock's desk, in a gilt frame: a large lithograph. "THE HARROWGATE FAMILY
AT THE OPENING OF THE BIG LONESOME BRANCH, ADEQUATE, 1875." A locomotive draped in bunting. A crowd.
On the platform, Cornelius Harrowgate III, very tall, holding his top hat at his side
as if it had wronged him. Beside him, a woman in grey with her chin up. And between them, a boy of twelve in a sailor
suit, scowling at the camera with exactly Cash's scowl.]**

> **DIMMOCK:** *(beaming, following Cash's eyes)* Isn't she grand? The *Big Lonesome*. Engine Number Four. I was in the crowd. Second row from the back. *(pointing)* That smudge is me.
- `[HABIT CHECK: refined (say, with real authority, "That's a bad likeness.") / rough (say nothing; sign the chit) | -10 if a gang member is in the office; otherwise 0. See below.]`
- **Then NELL comes in behind Cash, finished at the board, and sees the lithograph.** The Cover
  danger depends on where she looks. She looks at the engine. Of course she does.

> **NELL:** *(breathless)* Is that Number Four? Four-four-oh, sixty-inch drivers? *(walking right up to it, nose almost to the glass)* Look at her *stack*.
> **DIMMOCK:** *(delighted to have found a fellow believer)* You know her!
> **NELL:** I know *everything* about her.
> **[RUFUS wanders in too, eating an apple, and looks at the people instead.]**
> **RUFUS:** That little fella looks like he's about to cry.

```choice
id: ch1_trail_hands.lithograph
prompt: "RUFUS: That little fella looks like he's about to cry."
witnesses: [chr_nell, chr_rufus]
timer_s: 4
default: a
options:
  - key: a
    label: "\"He was.\""
    tag: refined
    line: "CASH: (before he can stop it) He was. The collar itched. Nobody would—"
    reply:
      - "RUFUS: (turning, mouth full) Nobody would what?"
      - "CASH: (recovering) Nobody would... ever let a kid in a sailor suit be happy. Look at him. Who'd do that to a child."
      - "RUFUS: (nodding solemnly) Rich people. They're cruel to their young."
      - "NELL: (still at the engine) Sixty-inch drivers."
    effects: {cover: -5}
  - key: b
    label: "\"Looks like Pip.\""
    tag: blame
    line: "CASH: Looks like Pip when Dee makes him wash."
    reply:
      - "RUFUS: (laughing, spraying apple) It DOES! Ha! Look at his little FACE!"
      - "DIMMOCK: That's the Harrowgate heir, actually. Young Cornelius. Ran off, they say. (cheerfully) Probably dead."
      - "CASH: Probably."
      - "NELL: (still at the engine) She did fifty-one miles an hour on the opening run. That's the record for the Branch."
    effects: {cover: 2}
  - key: c
    label: "Hang your hat on it."
    tag: rough
    line: "(CASH takes off his dusty hat and hangs it on the corner of the frame, which covers the boy's face completely. He sits down to sign the chit.)"
    reply:
      - "DIMMOCK: (mildly) That's company property, friend."
      - "CASH: So's the hat. I got it off a company man."
      - "RUFUS: (approving) Robbed him?"
      - "CASH: Shot it off him."
      - "NELL: (still at the engine) You're blocking the tender."
    effects: {cover: 1, honor: -1}
```

### 6. The whistle (stampede set piece)
**[Outside. The herd is in the pens. Ferreira is paying off her riders. NELL comes out of the depot
mouthing numbers. Then, at the end of the platform, a switching engine backs a string of empty stock
cars toward the pens, and the engineer, a man who has never met the Bishop, reaches up and pulls the
whistle cord. A long, joyful, ear-splitting shriek.]**

**[THE BISHOP goes straight through the pen gate. Four hundred longhorns follow him. Main street.]**

> **FERREIRA:** STAMPEDE! Turn 'em before the church or we'll flatten half of Adequate!
> **SHAD:** Get to the front! Get the Bishop!
> **FITCH:** *(on his porch, writing very fast)* Ordinance thirty-one, ordinance thirty-one, ordinance thirty-one...

- **Stampede set piece** (about 90 s, 600 m: main street north, past the Reasonable Saloon and
  Haverty's, toward the little white church at the end of town).
  - Ride up the side of the herd (boardwalk-side lane, dodging porches, a dropped barrel, a
    hitching rail, a woman with a pram who is rescued by Teo). Horse agent: high-speed riding in a
    tight space is the test; Biscuit's handling should shine.
  - **Shoot the hazards** (shooting from the saddle): a hanging sign about to fall into the lane, a
    washing line of white sheets across the street (if the herd hits it, the cattle panic further:
    Calm drops), the rope on a stack of barrels at Haverty's that will roll into the lane.
  - **Turn the lead.** Reach the Bishop and either fire past his left horn (turns him right, into the
    open lot behind the livery) or sing (Calm meter; difficulty set by Objective 4). Firing is
    faster; singing is safer. Either works.
  - Rufus barks: "I'm in the HERD! I'm IN it! They're very warm!" / "I got stepped on! It was a gentle one!"
  - **Crump's Livery** is where the herd turns. **WENDELL CRUMP**, on his fence: "I do NOT board cows! Ask me why! Because of THIS!"
- If the player wrecks property (shoots a window, lets the barrels roll into the street, runs the
  herd into the church fence): each item adds to **Fitch's Account** (systems: a small town fine,
  not a bounty). The cows' damage is Ferreira's account; Cash's own damage is his.

**[The herd mills in the lot behind the livery, blowing. The Bishop stands in the middle of it, very
dignified, as if nothing happened.]**

> **FERREIRA:** *(riding up, looking at Cash, then at the Bishop, then at Cash)* You. You're not drag any more.
> **CASH:** What am I?
> **FERREIRA:** *(turning her horse)* Point. If I ever do this again. Which I won't. *(beat)* I'm too old to be surprised.

### 7. Paid
- **Pay scene.** Ferreira counts out dollars on a barrelhead. Each rider gets a dollar per day of the
  drive (one day) plus a stampede bonus (two dollars each, "for not letting me be surprised"), minus
  Fitch's account.

> **FITCH:** *(arriving with his book)* Ferreira outfit. Ordinance thirty-one, forty-four counts. Four dollars and forty cents. *(He looks at Cash.)* And the drag account.
> **CASH:** What's on the drag account?
> **FITCH:** *(reading)* One window, Haverty's. One prize marrow, Mrs. Wexley's garden, trampled. One permit, parade, not applied for.
> **CASH:** It wasn't a parade.
> **FITCH:** Then I'll waive the permit. *(He makes a small, sincere pencil mark.)* That's a kindness, sir. I don't often do it.


**[As Cash, Nell and Rufus mount up, FERREIRA calls after them.]**

> **FERREIRA:** Saturday. Grange hall. There's a dance for the drovers. All outfits.
> **RUFUS:** A dance! Who's paying?
> **FERREIRA:** *(frowning)* That's the thing. Somebody already did. Band, lemonade, a cake the size of a wagon wheel. Paid in advance, through the Grange, with a note. *(She takes a small card from her vest and reads it.)* "For the drovers, and particularly the tall one."
> **CASH:** *(very still)* May I see the card?

**[INSERT: the card. Heavy, cream, engraved. No name. A small silver open eye embossed in one
corner.]**

> **RUFUS:** *(looking up at Cash; Cash is the tallest)* ...It's you! *You're* the tall one! Somebody likes you, Cash!
> **NELL:** Is it the Bishop?

### 8. Ride home: the board
**[The ride back to Coyote Elbow at dusk. NELL rides beside Cash, eyes half closed, reciting.]**

> **NELL:** Eastbound freight, six-twenty. Westbound way freight, nine-fifteen, stands at Adequate twelve minutes. Big Lonesome mail and express, Thursdays. Waters at Halfway Tank, eleven-oh-four. Stands four minutes. *(beat)* Four minutes. Cash. You could rob the whole *world* in four minutes.
> **CASH:** You memorised all of it.
> **NELL:** I read it once. It went in and it's never coming out. *(dreamily)* Like a song.
> **RUFUS:** *(behind them, cheerfully, from a horse that is limping a little; he is also limping a little)* I think a cow stood on me. A friendly one.

**[Camp. The CAPTAIN at the map table. NELL recites it again. The Captain writes it down, every
word, and then just looks at the line about Thursdays for a long time.]**

> **CAPTAIN:** Halfway Tank. *(She moves a matchbox along the hand-drawn line on her map.)* Hold that thought, children. Hold it tight.

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| More than 20 head lost on the drive (column gauge empty for 30 s) | Fail: "Ferreira says you are a cow now." Restart at Objective 2. |
| Stampede reaches the church (player too slow to turn the lead) | Fail: "The Bishop went to church." Restart at Objective 6. |
| Player kills a townsperson | Standard wanted rules; mission fails ("Honest work was the whole point."); restart at Objective 6. |
| Player shoots the Bishop | Blocked (shots go wide; Shad: "NOT THE BISHOP! He's been through enough!"). |

## Optional and ambient lines
- **TEO** (on the drive): "Señor Cash, if you ever want to sing for money, there is a hotel in Grand Terminus that pays a dollar a night." **CASH:** "...Which hotel?" **TEO:** "The big one. With the soup." *(Tiny Dee foreshadow; no effect.)*
- **FERREIRA** (if asked about the Bishop): "Twelve years. Best lead steer in the Territory. Never been to market. Never will. Some folks you just keep."
- **ORVILLE PUCKETT** (if `orville_fan`, appears on a fence as the herd comes in): "Mr. Calloway! Want me to relocate some of those? I could relocate the big one!" **CASH:** "Don't touch the Bishop, Orville." **ORVILLE:** *(with deep respect)* "Nobody touches the Bishop."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Wages: done / quarterly / found | +1 / -5 / -2 | |
| Each failed rope throw seen (max 3) | +1 each | |
| Habit Check: polo ride (refined / rough) | -2 / +1 | |
| Sing: badly / properly / Rufus | +2 / -5 / +1 | |
| Habit Check: "bad likeness" (only if a gang member is in the office when it fires) | -10 | |
| Lithograph: he was / Pip / hat | -5 / +2 / +1 | 0 / 0 / -1 |
| Arriving at camp with Dusty status | +1 | |

Expected net: Cover -15 to +8. The "bad likeness" check fires before Nell and Rufus enter, so the
player only pays -10 if they deliberately wait for them; builders: fire it on entering the office.

## Rewards
- Wages: $3 per rider (1 day + $2 stampede bonus) minus Cash's own Fitch account.
- Roping unlocked (lasso: livestock and, in later chapters, enemies).
- **Ferreira outfit** becomes a repeatable job-board employer in Big Lonesome (cattle drives as an
  activity).
- The drovers' dance invitation (engraved card, silver open eye): quest item that starts
  `ch1_same_time_next_week`.
- Flags: `nell_read_the_board` (the Captain's knowledge in `ch1_the_mail_must_go` briefing comes from
  here), `bishop_loves_cash`, `ferreira_point_rider`.

## Notes for builders
- **The lithograph** is a reusable prop: copies hang in every H.T. depot office in the Territory.
  The boy in the sailor suit is always there, always scowling. Nobody but the player ever really
  looks at him. Grisewood, in `ch2`, can own a copy.
- The stampede herd should reuse the drive's flocking sim at speed; the town street is the test of
  the horse controller in a tight space. If the herd sim can't run 400 at speed in town, 120 in the
  street with the rest implied by dust is acceptable.
- Ferreira's card has no name. The agency's open-eye emblem is the only tell. Wren pays for things
  in advance; Mabel throws the parties. Both are involved in what comes next.
