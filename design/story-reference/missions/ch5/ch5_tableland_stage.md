# ch5_tableland_stage: The Tableland Stage

| Field | Value |
|---|---|
| Chapter | 5 (new mission; slots after `ch5_parasol_season`, before `ch5_high_noon_ish`) |
| Giver | Nell Barlow |
| Start | Mild Peril, dawn; then the Long Table mesa and the Unwinding (a switchback stage road down its south face) |
| Prerequisites | `ch5_parasol_season` |
| Unlocks | `ch5_high_noon_ish` (Elroy Parch issues the challenge at the end of this mission) |
| Teaches / showcases | stagecoach robbery from horseback; a three-way standoff; rim-road gunfight with fall hazards; **horse-to-coach transfer** at speed; a rooftop brawl on a moving coach through hairpins; driving a six-horse team |
| Length | 30 to 40 minutes |
| Reason to exist | Step Eleven needs a getaway vehicle that can outrun Ironside across the Scorch, and Nell has fallen in love with one. It is the chapter's big outdoor action set piece before the bank, and it gives the Parch Brothers a reason to want Cash dead on main street at noon. |
| Best laugh | Elroy Parch, in the three-way standoff, translating his silent brother: "Delroy says this is our stage." *(Delroy does not move.)* **NELL:** "He didn't say anything." **ELROY:** "He said it with his *hat*." |

**Cast present:** Cash, Nell, Hob, Rufus, Lettie (rifle on the rim), Elroy and Delroy Parch (canon),
Mr. Gilbert Nettles (canon recurring stranger), Brother Mercy (canon recurring stranger). New: Ulysses
Gale (shotgun messenger), Mr. Linus Pettibone (H.T. land agent), and an Ironside escort
led by **Corporal Stave**.

---

## Part 1: Nell is in love

**[Mild Peril, dawn. NELL has spread a stagecoach timetable on Dee's chopping block and is holding it
down with four tin cups. She has not slept. Her eyes are bright. HOB leans on the corral rail. CASH
arrives with coffee.]**

> **NELL:** Her name's the *Tableland Flyer*. She runs the mesa road twice a week, Last Resort to the railhead at Long Table Tank. Grand Terminus built. Thoroughbrace-hung. Red wheels. Eleven hundred pounds empty. Six-horse hitch. She does the flat at fourteen miles an hour, Cash. *Fourteen.*
> **CASH:** You want to rob the stage.
> **NELL:** I want to rob the stage *of itself*. The Captain needs a getaway rig for Step Eleven that'll outrun Ironside across the Glare. Mrs. Doyle's lovely, but Mrs. Doyle does four miles an hour and stops for flowers.
> **HOB:** *(softly, from the rail)* And the team, friend. Six. The leaders are a matched pair of greys. I watched 'em come through Last Resort last week. They're wasted on a mail road. They're wasted on *everything*. I'd like 'em to have a nice life.
> **CASH:** So we're stealing a stagecoach and six horses.
> **NELL:** And whatever's in the box. I'm not an animal.
> **RUFUS:** *(passing, bandaged hand up)* Can I help? I'm very good at lying in roads.

```choice
id: ch5_tableland_stage.the_stop
prompt: "NELL: How do we stop her? She won't stop for a man with a gun; the driver's paid by the mile."
witnesses: [chr_nell, chr_hob, chr_rufus]
options:
  - key: a
    label: "Rufus lies in the road."
    tag: rough
    line: "CASH: Rufus lies in the road."
    reply:
      - "RUFUS: (thrilled) I'll be a man who's been hurt!"
      - "NELL: You won't need to act."
      - "RUFUS: I never do. It's a gift."
    effects: {flags_set: [stop_rufus]}
  - key: b
    label: "Fell a yucca across it."
    tag: rough
    line: "CASH: There's a stand of tree yucca at the top of the Unwinding. Drop one across the road. A driver'll stop for a tree. He won't stop for us."
    reply:
      - "HOB: Yucca's a hard tree to cut, friend. It's mostly opinions."
      - "NELL: (already sharpening an axe) Then we'll cut its opinions."
    effects: {flags_set: [stop_yucca]}
  - key: c
    label: "Signal with a timetable."
    tag: refined
    line: "CASH: Stand on the road with a red flag and a pocket watch, look at the watch, and look disappointed. No driver alive can pass a man who looks like the company's inspector."
    reply:
      - "NELL: (slowly) That's... that'd work. Why does that work?"
      - "CASH: Fear. Every driver's been looked at like that by a man with a watch."
      - "HOB: (gently) You ever been a man with a watch, Cash?"
      - "CASH: (sipping his coffee) I've been looked at."
    effects: {cover: -2, flags_set: [stop_inspector]}
```

### 1. Ride to the Long Table
- Ride up the north ramp onto the **Long Table** (world agent: a long flat-topped mesa south-west of
  Mild Peril, 9 km by 2 km, sheer on three sides; the stage road crosses its spine and descends the
  south face by **the Unwinding**, eleven hairpins). Heat system active.
- Lettie peels off to a rock spur above the road with her rifle: **LETTIE:** "Forty-nine. I'll make it
  fifty by lunch."
- Set the stop chosen above (Rufus lies down; or chop the yucca, three axe prompts; or Cash takes a red
  bandana and a borrowed watch and stands in the road).

---

## Part 2: The stop and the standoff

**[Noon. A cloud of dust, then the *Tableland Flyer*: red wheels, yellow body, six horses, the lead pair
grey and beautiful. On the box: the DRIVER and, under a large black umbrella with a shotgun across his
knees, ULYSSES GALE, shotgun messenger, seventy, wiry, waxed moustache. Behind the coach ride four
IRONSIDE in grey coats: an escort. NELL whispers "*Oh, she's lovely*" like someone seeing the sea.]**

**Stop variants:**
- **Rufus:** **RUFUS:** *(sprawled in the road, cheerful)* "Help! I'm a man who's been hurt!" **GALE:** "That's the same fella who was hurt on this road in April." **RUFUS:** "Different hurt!" *(It is. He's been bitten by a scorpion while lying there. He's delighted.)*
- **Yucca:** the coach stops for the fallen tree. **DRIVER:** "Who cuts down a *yucca*?" **GALE:** "Somebody with an axe and a grudge."
- **Inspector:** Cash stands in the road and looks at a pocket watch, then at the driver, with infinite disappointment. The driver hauls on the brake before he's even thought about it. **DRIVER:** "Sorry, sir! Sorry! We were held at the well, sir!" **GALE:** *(squinting)* "That's no inspector. Inspectors don't have *horses* that shiny."

> **CORPORAL STAVE:** *(Ironside, riding up from the rear)* Company coach. Company escort. Step away.
> **CASH:** Good afternoon. This is a robbery. *(beat)* A respectful one.

**[And from the rocks on the other side of the road rise two more riders, sombreros, bandanas, guns
already drawn: ELROY PARCH, thin, talkative; and DELROY PARCH, enormous, silent, a face like a closed
door.]**

> **ELROY:** Hold it! Hold it right there! This is a robbery!
> **CASH:** We know. It's ours.
> **ELROY:** *(outraged)* It is NOT yours! This is the Tableland road! Parch Brothers have robbed this stage the second Tuesday of every month for six years! *(He points at his brother.)* Delroy says this is our stage.

**[DELROY does not move. At all.]**

> **NELL:** He didn't say anything.
> **ELROY:** He said it with his *hat*.
> **STAVE:** *(to everyone)* Nobody's robbing this coach.
> **GALE:** *(from under the umbrella, to nobody)* Thirty years on this line. Never had *two* robberies at once. It's very flattering.

**[Three groups. Guns up. A long, frozen, triangular standoff, the camera turning slowly round it. The
horses shift. A tumbleweed, honestly, rolls between them.]**

```choice
id: ch5_tableland_stage.standoff
prompt: "ELROY: Delroy says one of y'all better back down, and it ain't gonna be Delroy."
witnesses: [chr_nell, chr_hob, chr_rufus]
timer_s: 8
default: b
options:
  - key: a
    label: "Offer the Parches a split."
    tag: kind
    line: "CASH: Gentlemen. There's a box for you and a coach for us. You don't want the coach; you can't fence a coach. We don't want to fight two gangs and a railroad at noon. Help us with the grey coats and the box is yours."
    reply:
      - "ELROY: (lowering his gun a little, suspicious) The whole box?"
      - "CASH: The whole box."
      - "ELROY: (glancing at Delroy; Delroy does nothing whatsoever) ...Delroy says that's real neighbourly. (beat) Delroy says he still don't like you."
      - "STAVE: Then you're all thieves. Fine. Fewer forms."
    effects: {honor: 1, flags_set: [parches_allied_stage]}
  - key: b
    label: "Shoot first: the escort."
    tag: rough
    line: "(CASH's hand moves. Corporal Stave's hat leaves his head.)"
    reply:
      - "STAVE: CLEAR 'EM!"
      - "ELROY: (diving for a rock) He shot FIRST! Delroy, he shot first, that's RUDE—"
      - "(Everybody shoots at everybody. The Parches end up, by geography, on Cash's side of the road against Ironside, and are furious about it.)"
    effects: {cover: 2, flags_set: [stage_shot_first]}
  - key: c
    label: "Propose a formal order of robbery."
    tag: refined
    line: "CASH: Gentlemen, there's a precedence for this. The senior claim robs first. Elroy, you say six years. We've robbed on this road twice. Your claim is senior. You may proceed. We'll take the coach after you've finished with the box. Corporal, you'll want to wait until both parties have concluded."
    reply:
      - "(Total silence. The tumbleweed stops rolling. Nobody has ever been offered precedence before.)"
      - "ELROY: (lowering his gun slowly, deeply unsettled) ...Delroy says thank you."
      - "NELL: (to Hob, aside) Precedence?"
      - "HOB: (to Nell, aside) He's been to a lot of dinners, friend."
      - "STAVE: (raising his rifle) Nobody's concluding ANYTHING—"
      - "(The shooting starts anyway. But the Parches are firmly on Cash's side now, and keep apologising when they shoot past him.)"
    effects: {cover: -5, honor: 2, flags_set: [parches_precedence]}
```

### 2. Shootout: "The Rim Road"
- Narrow road along the mesa's south lip; a 120 m drop on one side. Cover: the coach (passengers inside
  hold the doors shut and shriek on every hit), boulders, the fallen yucca (if chopped).
- Enemies: the 4 Ironside escort plus 4 more Ironside who ride up from the railhead after 30 s.
  **Ironside knocked near the edge go over** (cartoon: they catch a ledge or a yucca and yell "I'M ALL
  RIGHT!" from below; they are out of the fight).
- The Parches fight alongside (unless the player turns on them; doing so fails the mission's honor
  branch: honor -5 and they flee). Delroy is a terrifying shot. He never says a word.
- **Barks:**
  - **ELROY:** "Delroy says there's one behind the coach!" / "Delroy says you're doing fine. That's a lot, from Delroy." / "Delroy says duck!" *(this one is always correct and always too late for Rufus)*
  - **NELL:** "Don't hit the WHEELS! Don't hit the WHEELS! Hit the MEN!"
  - **HOB:** "Easy, friends, easy, nobody's shooting at you, they're shooting at us." *(to the team)*
  - **LETTIE** *(from the spur)*: "Fifty. Fifty-one. Delroy's on fifty-two. I hate Delroy."
  - **RUFUS** *(pinned behind a rock, scorpion-bitten hand up)*: "Is it swelling? It feels like it's swelling. In a nice way."
  - **STAVE:** "Coldwell said nothing about *Parches*!"
  - **GALE** *(on the box, umbrella up, firing his shotgun at everyone impartially)*: "THIRTY YEARS! NEVER LOST A BOX!"

---

## Part 3: The Unwinding

**[Mid-fight, the DRIVER panics, cracks the whip, and the *Tableland Flyer* bolts off the mesa lip and
down the first hairpin of the Unwinding, Ulysses Gale still on the roof, the passengers screaming
inside, the six horses at a dead run. NELL makes a noise like her heart has been stolen.]**

> **NELL:** SHE'S LEAVING! CASH, SHE'S LEAVING WITHOUT US!

### 3. Chase the coach
- Horseback chase down eleven hairpins. Ironside riders follow and fire from above on the switchbacks
  (the road doubles back under itself: enemies can shoot down from the hairpin above).
- **Prompt:** `Ride alongside. [JUMP] to the coach.` (Horse-to-coach transfer: match speed within
  1.5 m/s, inside 2 m lateral; hold `[JUMP]`.) Biscuit holds the line beautifully if Bond is high.
  > **CASH:** *(to Biscuit, in French, low)* Ma chère. Plus vite. Je t'achèterai un chapeau.
  > **NELL** *(galloping behind, who heard only the tone)*: "What did you tell her?"
  > **CASH:** "I told her she's ugly."
  > **NELL:** "She's going FASTER."
  > **CASH:** "She's proud."
  - On fail: Cash misses and tumbles off the road, onto the hairpin below. Checkpoint at that hairpin.

### 4. Rooftop brawl
- On the roof: **ULYSSES GALE**, umbrella as a weapon, shotgun empty, thirty years of grievance.
  > **GALE:** Thirty years on this line! Never lost a box! *(He swings the umbrella.)*
  > **CASH:** Is that an umbrella?
  > **GALE:** It's a MESA, son, the sun's murder up here!
- Brawl on a moving coach: duck the overhanging rock at hairpins 4, 7 and 9 (prompt `[DUCK]`); fight
  near the luggage rail; Gale's umbrella opens on a big swing and acts as a sail, dragging him toward the
  edge. Final blow knocks him onto the luggage rack, where he lands neatly inside a hatbox.
  > **GALE:** *(from the hatbox, with dignity)* I'll want that noted. Never lost a box. *(beat)* I'm *in* a box.
- `[HABIT CHECK: refined (say "I do beg your pardon" with every blow, as Fontcourt taught) / rough (grunt) | -2, witness chr_nell (riding alongside)]` fires on each of the first three successful hits. Refined, third time: **GALE:** "Stop APOLOGISING, it's worse!" **NELL** *(alongside)*: "Why are you saying sorry to him?" **CASH:** "He's old." (Brother Mercy, inside, sees all three. See Part 4.)
- **Nell boards:** at hairpin 8, NELL rides alongside and leaps onto the box beside the terrified
  driver. She takes the reins from him as if taking a baby from a stranger.
  > **NELL:** *(to the driver, very kind)* I've got her. You can let go. You did really well. Go and sit inside.
  > **DRIVER:** *(climbing down into the cab)* Who ARE you?
  > **NELL:** *(gathering six sets of reins, eyes shining)* I'm the new driver.
- **Driving (Nell, cutscene with player input):** the last three hairpins at full speed. The player
  calls the brake on each hairpin entry (`[BRAKE]` timing). Perfect calls: Nell takes the corner on two
  wheels and whoops. Late calls: the coach clips the wall and a trunk flies off (it's Brother Mercy's:
  forty copies of *The Gentle Art of Manners* scatter down the canyon like doves).

---

## Part 4: Passengers

**[The foot of the Unwinding. A dry wash, a dead cottonwood, a well. The *Tableland Flyer* stands,
steaming, the six horses blowing. HOB arrives at a gallop and goes straight to the lead greys, talking
to them in a low voice. NELL sits on the box with both hands flat on the seat as if it might leave. The
passengers climb out.]**

**[MR. GILBERT NETTLES, travelling corset salesman, robbed by the Grim Particulars eleven times,
emerges first, straightening his cuffs.]**

> **NETTLES:** Oh! Is it Tuesday? It's not Tuesday. It's Thursday. You've never done me on a Thursday! *(to the other passengers, proudly)* It's all right. I know these people. *(to Cash)* Cash is in the left bag, a pie's in the right. It's a peach. I've been carrying it since Last Resort in case.
> **RUFUS:** *(arriving, holding up his swollen hand)* Hello, Mr. Nettles!
> **NETTLES:** Rufus! What's bitten you now?
> **RUFUS:** Scorpion. Very professional.

**[MR. LINUS PETTIBONE, H.T. Land Agent, young, pale, a satchel clutched to his chest, climbs out
next and backs against the wheel.]**

> **PETTIBONE:** You can't take this satchel. It contains notices.
> **NELL:** What kind of notices?
> **PETTIBONE:** *(miserably)* Foreclosures. Scorch Branch. Forty-one of them. I'm to serve them in Plenty and Hindsight and the Red Shelf homesteads. *(beat)* I didn't write them. I just carry them. That's my whole job. I carry bad news on very nice paper.

**[And BROTHER MERCY, the Etiquette Missionary, in a black frock coat and a clerical collar, climbs out
last, retrieves one copy of his book from the sand, dusts it, sees CASH, and stops as if struck by
light.]**

> **MERCY:** You. Upon the roof. You fought that man with an *umbrella* and you never once put your elbow out. *(He clasps the book to his chest.)* I watched through the window. At the seventh bend you *apologised to him* while you hit him. Brethren! *(He turns to Nell, Hob and Rufus, as if they were a congregation.)* Behold this outlaw!

```choice
id: ch5_tableland_stage.mercy
prompt: "MERCY: (to the gang) A man who can hold an umbrella fight can hold a future! Where did you learn your manners, my son?"
witnesses: [chr_nell, chr_hob, chr_rufus]
options:
  - key: a
    label: "Blame Brother Mercy's book."
    tag: blame
    line: "CASH: (picking up a copy of The Gentle Art of Manners from the sand) From this. Found one in a coach last year. Couldn't put it down."
    reply:
      - "MERCY: (overcome) My book. My book reached the frontier. It reached a ROBBER. (He presses three more copies on Cash.) For your colleagues."
      - "NELL: (taking one, flicking through it) 'Chapter Four. Precedence in Robberies.' (beat) Huh. That's in here?"
      - "MERCY: (proudly) It's a very thorough book."
      - "(It isn't. There is no such chapter. Nell has opened it to 'Precedence at Table' and misread it, and decides Cash has been studying.)"
    effects: {cover: 5, honor: -1, flags_set: [has_mercy_book]}
  - key: b
    label: "Rob him, rudely."
    tag: rough
    line: "CASH: (holding out his hat, slouching deliberately, elbows wide) Wallet. Watch. Collar. Put it in the hat, preacher."
    reply:
      - "MERCY: (sadly, putting in a wallet with eleven cents in it and a pressed flower) Oh, my son. You were so close."
      - "RUFUS: (cheerfully) He's very rough. You should see him eat."
      - "NELL: (who has, in fact, seen him eat) ...Yeah. Real rough."
    effects: {cover: 3, honor: -2, money_usd: 0}
  - key: c
    label: "\"My mother.\""
    tag: half_truth
    line: "CASH: My mother, Brother. She was very particular about elbows."
    reply:
      - "MERCY: (seizing his hand) Then bless her, wherever she is! What a woman! Does she still live?"
      - "CASH: (a pause) She writes."
      - "HOB: (gently, from the horses) Didn't know you had a ma who writes, friend."
      - "CASH: Everybody's got a ma who writes, Hob."
      - "HOB: (patting the grey) Not me. Mine drew. Little horses in the margins. (He goes back to the team. He thinks about it a little longer than usual.)"
    effects: {cover: -2, loyalty: {chr_hob: 1}}
```

```choice
id: ch5_tableland_stage.passengers
prompt: "NELL: (from the box, not letting go of the reins) So. What do we do with 'em?"
witnesses: [chr_nell, chr_hob, chr_rufus]
options:
  - key: a
    label: "Leave them at the well with their things."
    tag: kind
    line: "CASH: They stay here at the well with their luggage and the pie. The railhead sends a buckboard down every evening. We take the coach, the team and the box. Nobody's pockets."
    reply:
      - "NETTLES: (beaming, to Pettibone) What did I tell you? Gentlemen."
      - "PETTIBONE: (clutching the satchel) And my notices?"
      - "CASH: (taking the satchel gently out of his hands) You lost them. On the Unwinding. A great tragedy. Tell them it was the Parch Brothers."
      - "PETTIBONE: (after a long, struggling moment, quietly) ...It was the Parch Brothers."
      - "(The forty-one foreclosure notices go into Dee's cook fire that night. Plenty, Hindsight and the Red Shelf homesteads get another season.)"
    effects: {honor: 4, flags_set: [stage_gentle, foreclosures_burned]}
  - key: b
    label: "Rob everyone."
    tag: rough
    line: "CASH: Wallets, watches, collars, corsets. In the hat. Mr. Nettles, I'm afraid that includes the samples."
    reply:
      - "NETTLES: (thrilled) ALL the samples? Nobody's ever taken the samples! (He hands them over with both arms.) The whalebone ones are very good in a fight."
      - "PETTIBONE: (holding out the satchel) Take the notices too. Please. I'd like to be robbed of them."
      - "NELL: (from the box) We've got no use for foreclosures."
      - "CASH: (taking the satchel anyway) I have."
    effects: {honor: -2, money_usd: 30, flags_set: [stage_robbed_all, foreclosures_burned]}
  - key: c
    label: "Give them the coach. Keep the horses."
    tag: kind
    line: "CASH: (to Nell) Nell. We take the team. We leave them the coach."
    reply:
      - "NELL: (a terrible pause) Cash."
      - "CASH: It's forty miles to anywhere. They can't walk it."
      - "NELL: (her hands still flat on the seat; then, slowly, lifting them off) ...She was so lovely."
      - "HOB: (softly) The horses are the lovely part, friend. A coach is just a chair that runs."
      - "(Nell climbs down. She pats the coach's red wheel as she goes, as if saying goodbye to a horse. She doesn't speak for an hour. Builders: optional colour only: in ch5_one_last_job's chase Nell can bark 'We'd be four minutes faster in the Flyer', and nothing else changes.)"
    effects: {honor: 5, loyalty: {chr_nell: -2, chr_hob: 1}, flags_set: [stage_left_coach]}
```

---

## Part 5: Noon tomorrow

**[The stolen coach, or the team, heads up the dry wash toward Mild Peril. Two riders come down the
Unwinding behind them, slowly. ELROY and DELROY PARCH. Elroy has the strongbox (if `parches_allied_stage`
or `parches_precedence`) or nothing at all.]**

**If the Parches got the box:**
> **ELROY:** We got the box. It's got forty dollars in it and a lot of *forms*. *(beat)* Delroy says you knew it'd be forms.
> **CASH:** It's a land office stage. It's always forms.
> **ELROY:** Delroy says that ain't the point. Delroy says you made him look *polite*. In front of *railroad men*. Delroy says he's got a reputation.

**If the Parches got nothing:**
> **ELROY:** Six years. Second Tuesday of every month. *Our* stage. And you took the whole thing. The *wheels*, Calloway.

**Either way:**
> **ELROY:** My brother says you're yella. He didn't say it out loud. He don't say anything out loud. But I could tell. *(He tosses a folded paper. Cash catches it.)* Noon tomorrow. Main street, Last Resort. Bring your gun and whatever you want carved on your stone.

**[CASH unfolds the paper. It's a page torn from a copy of *The Gentle Art of Manners*. Someone has
written across it in pencil: NOON. The Parches turn and ride off.]**

> **NELL:** *(staring after them)* He's going to shoot you.
> **CASH:** Delroy is.
> **RUFUS:** *(happily)* Can I be your second? I don't know what it means, but it sounds like I'd be good at it.

**Mission complete.** (Leads directly into `ch5_high_noon_ish`.)

---

## Fail conditions
- Cash dies; checkpoint at the standoff (once) or at the last hairpin reached.
- The coach goes over the edge (driving: three late brake calls in a row): checkpoint at hairpin 9;
  **NELL** *(on reload)*: "I'm not talking about it."
- Killing a passenger or the driver: fail.
- Turning on the Parches during the shootout: not a fail; honor -5, they flee, and Part 5 plays the
  "got nothing" variant.

## Optional and ambient lines
- **NELL** *(on the drive back)*: "Fourteen on the flat. Fifteen downhill. She *corners*, Cash. Do you know how rare it is for a coach to corner?" *(she will not stop)*
- **HOB** *(naming the team)*: "Pearl Josephine. Smoke Bartholomew. Those two are Patience Anne and Gravy. Gravy's a gelding. He knows what he did."
- **GALE** *(if met again in free roam, umbrella up, on a different coach)*: "Thirty years and one day. Never lost a box. Lost a coach once. Doesn't count."
- **PETTIBONE** *(free roam, Last Resort, if `foreclosures_burned`)*: "I've been reassigned. To Lost Notices. It's a whole department. It's very quiet."
- **NETTLES** *(free roam, any road)*: "Mr. Calloway! The whalebone ones held up beautifully, I hear. Next Tuesday?"
- **LETTIE** *(at camp)*: "Fifty-one. Delroy got fifty-three. I'm going to marry Delroy and kill him."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| The stop: Rufus / yucca / inspector | 0 / 0 / -2 | |
| Standoff: split / shoot first / precedence | 0 / +2 / -5 | +1 / 0 / +2 |
| Habit Check: apologising in the brawl (Nell, up to 3) | -2 each | |
| Turning on the Parches | | -5 |
| Mercy: blame book / rob him / "my mother" | +5 / +3 / -2 | -1 / -2 / 0 |
| Passengers: well / rob all / leave coach | 0 | +4 / -2 / +5 |

## Rewards
- **The Tableland Flyer** (a stagecoach): becomes the gang's getaway rig for Step Eleven and a camp
  vehicle; Nell drives it. Unless `stage_left_coach`, in which case the gang keeps the **six-horse team**
  (Hob's new horses: Pearl Josephine and Smoke Bartholomew are breeding-quality greys) and Nell's loyalty
  drops.
- $30 to $40 (box or pockets). Brother Mercy's book (`has_mercy_book`): a camp-readable item that
  gives a +2 Cover bonus once per chapter when Cash "explains his manners" with it.
- Flags: stop flag, standoff flag, Mercy flags, passenger flags, `foreclosures_burned`.

## Notes for builders
- **High Noon setup:** this mission supplies Elroy's canon challenge line verbatim; `ch5_high_noon_ish`
  starts the next day. If `parches_precedence`, the Parches arrive at the duel already deeply unsettled
  by proper protocol, which is exactly what `ch5_high_noon_ish` then makes worse. No change to that
  mission is needed.
- **Horse-to-coach transfer** is a new traversal verb; reuse for train boarding if it feels better
  than the Chapter 1 version.
- **Rim falls:** Ironside AI near the edge (within 1.5 m) has a 30% chance to stagger over on a hit;
  ragdoll to a ledge or yucca, never to the canyon floor.
- **The Tableland Flyer** livery: yellow body, red wheels, small H.T. crest on the door (an H.T. feeder
  line). Nell paints the crest out at camp the same night.
- Corporal Stave is an Ironside NCO; the escort uses standard Ironside AI with live rounds.
