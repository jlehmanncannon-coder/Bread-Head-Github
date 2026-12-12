# ch4_avalanche_season: Avalanche Season

| Field | Value |
|---|---|
| Chapter | 4 ("The Deep Dark"), outlined mission 3 of 8; mission 5 of 14 in the revised order |
| Giver | "Lucky" Rufus Bell (by being buried) |
| Start | Thin Air (high mining camp), then the high pass road back to Frostbite Ridge |
| Prerequisites | `ch4_snow_tracks` (revised order; originally `ch4_pickaxe`) |
| Unlocks | `ch4_the_long_slide` (Rufus watches that race from the mail sled he was rescued on) |
| Teaches | **avalanche hazard** (cornices, slide paths, sound triggers), **snow search** (directional audio, probe, dig), **carrying a wounded ally**, **sled run** (steered downhill traversal), cold survival (reprise) |
| Length | 15 to 20 minutes |
| Reason to exist | Rufus, the gang's comic punchline, says the truest thing in the chapter. And Cash saves a man who has nothing to hide from the only person in camp hiding everything. |
| Best laugh | Rufus, dug out: "Oh good. I was worried it'd be a bear again." |

---

## Opening

**[Thin Air: sixty people, one street, a general store with an oxygen-thin bell over the door. CASH and
RUFUS load a pack mule outside. The mule, PATIENCE JOSEPHINE (Hob named her; Hob names everything),
regards Rufus with a professional distrust.]**

> **RUFUS:** *(cheerfully, holding his ear)* Got bit by the mule.
> **CASH:** When?
> **RUFUS:** Just now. While you were in the store. And once on the way up. And she tried at breakfast, but that was a different mule. Word gets around.

**[The STOREKEEPER, ABRAM SNEED, a tired man with a permanent nosebleed from the altitude, waves them off.]**

> **SNEED:** Mind the pass, boys. Bowler Cornice is fat this week. One good sneeze and it comes down.
> **RUFUS:** *(beaming)* I never sneeze.
> **CASH:** You sneeze all the time.
> **RUFUS:** Not on purpose.

**[The high pass: a shelf road cut across a steep white bowl. Above it, overhanging the whole slope, a
snow cornice shaped exactly like a bowler hat. RUFUS rides ahead with the mule, whistling. CASH rides
behind on Biscuit. Biscuit's ears are flat.]**

> **RUFUS:** *(calling back)* You know what I like about mountains, Cash?
> **CASH:** What?
> **RUFUS:** Everything up here's already fallen down once. So it's probably done.

**[A dove-grey glint on the ridge above the cornice: somebody in a long white sheet, crouched,
watching them through opera glasses. Players who notice can [STUDY] it: "A snowdrift. Unusually
upright."]**

**[RUFUS takes a deep breath of the thin air. His face changes. He tries very hard. He sneezes.]**

**[A crack like a rifle shot. The cornice lets go. The whole bowl starts to move.]**

> **CASH:** RUFUS!

---

## Objectives

### 1. Outrun the slide
- **Chase traversal on horseback** (20 s): ride Biscuit down and across the shelf road ahead of the
  slide front. The camera looks back at the wall of white. Prompts: `[SPUR]`, steer around a fallen
  timber, jump a gap where the road has dropped.
- **Rufus** is caught. Cash sees him go: the mule bolts sideways onto a rock rib and survives; Rufus,
  still waving his hat, disappears under the snow 40 m below the road.
- Cash and Biscuit make the rock rib with the mule. The slide roars past and stops. Silence. Snow
  smoke drifts down over everything.

> **CASH:** *(off the horse, already running)* Rufus! *RUFUS!*

### 2. Search the debris
- The debris field (about 80 x 60 m of churned snow and broken timber). **Directional audio search:**
  Rufus always carries a cowbell on his belt (Hob gave it to him "for when, not if"). Under the snow, it
  rings faintly when he moves. The player stands still and listens; a ripple on screen shows direction.
  Moving makes noise and hides the bell. Systems: a "Listen" stance.
- **Probe and dig:** Cash pulls a fence picket from the debris to use as a probe. `[PROBE]` where the
  sound is strongest; on a hit, `[DIG]` (mash or hold).
- **The first dig is not Rufus.** Cash's probe hits something soft, about a metre down, near the top of
  the field. He digs. A face appears in the snow: young, earnest, frosted eyebrows, wearing a white bedsheet
  with eyeholes and a carrot.

> **BARTY:** *(muffled, then clearer, with dignity)* I am not Agent Finch.
> **CASH:** Barty.
> **BARTY:** I am a local snowdrift, going about my business.
> **CASH:** You were following us.
> **BARTY:** Drifts move, sir. It's well known. *(spitting out snow)* Sir, please don't look at me directly; it breaks the disguise.
> **CASH:** You're under an avalanche.
> **BARTY:** *(a moment of wounded professional pride)* I'm *part* of the avalanche. That's very different. *(beat)* I'm usually a snowman. The snowman's being saved for a special occasion. *(beat; quieter)* Your friend's downslope, sir. By the black stump. I heard a cow. *(beat)* I assume it's your friend. If it's a cow, I'm sorry.

```choice
id: ch4_avalanche_season.barty
prompt: "BARTY: (half-buried, eyebrows frozen) Your friend's by the black stump, sir. I heard a cow."
witnesses: []
options:
  - key: a
    label: "Dig him out first."
    tag: kind
    line: "(CASH digs Barty's arms free, then his shoulders, then hauls him out by his sheet.)"
    reply:
      - "BARTY: (standing, shaking like a wet dog, sheet askew) Thank you, sir. I won't put this in the report. I'll put it in, but with a nice adjective."
      - "CASH: Go home, Barty."
      - "BARTY: (already trudging uphill) I am home, sir. I'm a snowdrift."
    effects: {honor: 3, flags_set: [barty_dug_out]}
  - key: b
    label: "Leave him. Run to Rufus."
    line: "CASH: Stay there. Somebody'll come for you."
    reply:
      - "BARTY: (calling after him, cheerfully) Someone always comes for me, sir! Usually Agent Quiet! He doesn't say anything, he just pulls!"
      - "(Ten seconds later, in the corner of the frame: an enormous dove-grey figure walks calmly across the debris field, bends, and pulls Barty out like a carrot.)"
    effects: {}
  - key: c
    label: "\"Is it wet in there?\""
    tag: refined
    line: "CASH: (crouching; politely, in spite of everything) Are you warm enough? Do you need anything?"
    reply:
      - "BARTY: (moved almost to tears) Sir, you're the only client who's ever asked. (beat) I'd love a scarf."
      - "(CASH puts his own scarf round the neck of the snowdrift and runs downhill.)"
      - "BARTY: (calling after him) I'll have it laundered! Pomfrey does lovely scarves!"
    effects: {honor: 2, flags_set: [barty_has_scarf]}
```

- **The real dig.** By the black stump. The bell rings under the snow, then stops. Timer UI appears:
  **Air** (Rufus's, 60 s). `[PROBE]`, hit, `[DIG]`. A hand. A hat. A face, blue-lipped, eyes closed.
  Then the eyes open.

> **RUFUS:** *(weakly, sincerely relieved)* Oh good. I was worried it'd be a bear again.
> **CASH:** *(sitting back in the snow, breathing hard)* Again?
> **RUFUS:** Spring of eighty-nine. Fell asleep in a hollow log. Bear had the same idea. *(trying to sit up)* We were very polite about it. *(he stops)* Huh. My leg's pointing a new direction.

### 3. The second slide
**[A second crack, above. The remaining half of the cornice is sagging.]**

> **RUFUS:** *(looking up, cheerful)* That one's for me too, probably.

- **Carry Rufus** (carrying ally: walk speed only, no weapon) across the debris to the shelter of the
  rock rib, 35 m, before the second slide hits (25 s). The slide path is shown by smaller sloughs
  trickling down ahead of it. Dodge two runnels of snow that knock you flat if they hit (lose 3 s).
- **Rufus's barks while carried:**
  - "I can walk. I can't, but I'd like to say I can."
  - "Left. No, your left. No, you were right the first time. I don't know left from right when I'm upside down."
  - "Is this how you carry people? You carry people like a footman carries a tray. Very level."
  - *(as the slide hits behind them)* "Oh, that's a big one. That's a really big one. I'd have been very flat."

**[They reach the rock rib. The second slide thunders past where they stood. The mule watches, unimpressed.
Biscuit puts her nose in Cash's hair, which she only does when she was frightened.]**

### 4. The mail sled
**[A figure on long skis comes slicing across the bowl from the far side, fast and upright, in a fur cap
with a brass badge: AGNES HAVERSTOCK, Territory Ski Post, Hollerhorn Route, sixty and made of rope. She
pulls a low sled piled with mail sacks.]**

> **AGNES:** Anybody dead?
> **CASH:** Not yet.
> **AGNES:** Good. Dead people don't sign for parcels. *(looking at Rufus's leg)* That's broke.
> **RUFUS:** It's having a think.
> **AGNES:** Put him on the sled. On top of the mail. Don't bleed on the second-class.

- Load Rufus onto the mail sled. Agnes clips a spare tow line to Biscuit's saddle ("She's fancy, but she'll
  pull. Fancy ones always do; they're showing off."). Agnes skis ahead to Thin Air to send for a doctor.
- Before she goes, she rummages in a sack, frowning.

> **AGNES:** While I've got you. *(holding up a bundle of letters tied with ribbon, all in the same elegant, determined hand)* Anybody here a "Master Cornelius"? Care of any post office in the Territory? I carry this lot all over the mountains. Every route has a bundle. Nobody ever collects. *(beat)* There's twenty-two of 'em in this one. She doesn't give up, whoever she is.

**[RUFUS, lying on the sacks, looks up at the bundle with the interest of a man who has nothing else to do.]**

```choice
id: ch4_avalanche_season.master_cornelius
prompt: "AGNES: Anybody here a 'Master Cornelius'? Twenty-two letters. Nobody ever collects."
witnesses: [chr_rufus]
timer_s: 6
default: b
options:
  - key: a
    label: "\"I'll take them.\""
    tag: refined
    line: "CASH: (before he can stop himself) I'll take them."
    reply:
      - "AGNES: (handing them over, peering at him) You Master Cornelius?"
      - "CASH: I know him. I'll see he gets them."
      - "AGNES: Sign here. (CASH signs. Beautifully. In copperplate.)"
      - "RUFUS: (from the sled, admiring) Look at that handwriting. You could sign a treaty with that."
      - "CASH: (pocketing the bundle) Fella's got to have one skill."
    effects: {cover: -5, flags_set: [collected_letters_ch4]}
  - key: b
    label: "\"Never heard of him.\""
    line: "CASH: Never heard of him."
    reply:
      - "AGNES: (putting them back) Nobody has. Twenty-two letters and nobody's heard of him. (she shoves off on her skis) Poor woman."
      - "RUFUS: (watching her go) Poor fella too, I'd think. Somebody writes you that much, you ought to write back."
      - "CASH: (very quietly) Yes. You ought."
    effects: {}
  - key: c
    label: "\"That's Corny's.\""
    tag: blame
    line: "CASH: That'll be Corny's. Cornelius Webb. His mother writes. Constantly."
    reply:
      - "RUFUS: (delighted) Corny's got a mother? That's lucky for him."
      - "AGNES: (handing them over) Then he can sign for 'em in person. I'll leave 'em at Pickaxe post office. 'Care of Corny.' (she writes it on the ribbon, and skis off)"
      - "CASH: (watching her go, calculating) ...I'll have to tell Corny."
    effects: {cover: 5, flags_set: [letters_to_corny_ch4]}
```

- If **a**, the bundle is a collectible: **Mother's Letters, Week 205 to 226** (see Rewards; the top one is
  readable).
- If **c**, Corny picks them up at the Pickaxe post office later, unopened, and gives them to Cash in
  private: "These came for me, sir. Certainly. They're for you." (Ambient beat at camp; no Cover change.)

### 5. The sled run
- **Steered sled run** down the shelf road and a long open snowfield to the tree line (900 m, 60 to 90 s).
  Biscuit pulls on the flats; on the steep sections the sled overruns her and Cash rides the runners,
  steering with his weight. Hazards: rocks, a gully, a frozen creek with thin ice (go fast), trees.
  Speed vs control: hitting a rock jolts Rufus (his bark tells you).
- **Rufus's barks (sled):**
  - "WHEEEE. Sorry. Leg. Ow. Wheee."
  - "I've never been on a sled! I've been *under* one!"
  - "If we hit that rock, Cash, it's fine. I'll forgive you. I'll forgive the rock too. The rock didn't mean it."
  - "This is the best day I've had in weeks. Isn't that something? I've broken my leg."
- At the tree line, the wind turns. A white-out rolls up the valley. Cash pulls the sled into the lee of a
  big boulder with an overhang, builds a fire (no Habit Check this time: he does it the rough way without
  thinking, and notices), and wraps Rufus in mail sacks.

### 6. Under the rock
**[Evening. A small fire. Snow falling straight down now, slow and enormous. RUFUS lies on the sled,
splinted with a fence picket and a mailbag strap, wrapped in canvas sacks stencilled TERRITORY SKI POST.
CASH sits beside him. This scene plays straight. No music, or a single fiddle, very distant.]**

> **RUFUS:** *(watching the snow)* You came down after me.
> **CASH:** Course I did.
> **RUFUS:** Lot of folks wouldn't. Slope like that. *(beat)* Thank you, Cash.
> **CASH:** You'd do the same.
> **RUFUS:** I'd try. I'd fall in, probably. *(He laughs, then winces, then is quiet for a while.)*

> **RUFUS:** Can I tell you something? You'll think it's dumb.
> **CASH:** I won't.
> **RUFUS:** Everybody here's hiding something, Cash. Virgil's got a sock with money in it. Pratt never went to school. The Captain's got a coffee can. Hen knows everything about everybody and won't say. Even Corny, sleeping all the time like that. Nobody sleeps that much on purpose. *(beat)* And you. You've got the biggest something of all. I can see it. I'm not smart, but I can see the shape of it.
> **CASH:** *(very still)* And you?
> **RUFUS:** Except me. *(He smiles at the snow.)* You know why? Nothing's ever gone right enough for me to have anything to hide.

**[A long beat. The fire. CASH looks at him.]**

> **RUFUS:** So I figure that makes me the lucky one. *(beat)* Go on. What is it? Your something. You can tell me. I'll probably forget. I got hit on the head twice today. Three times if you count the mule.

```choice
id: ch4_avalanche_season.your_something
prompt: "RUFUS: Go on. What is it? Your something. You can tell me. I'll probably forget."
witnesses: [chr_rufus]
options:
  - key: a
    label: "Deflect."
    tag: deflect
    line: "CASH: (poking the fire, a prestige-western brood) Some things a man carries alone, Rufus. Out here a man's only as good as—"
    reply:
      - "RUFUS: (drowsily) —his word. I know. You always say that. (beat) You know you're allowed to just say 'no', Cash. You don't have to do the whole speech."
      - "CASH: (beat) No."
      - "RUFUS: (smiling, eyes closing) See? Much quicker."
    effects: {}
  - key: b
    label: "A true small thing."
    tag: half_truth
    line: "CASH: (after a while) I can't wash a shirt."
    reply:
      - "RUFUS: (opening his eyes) What?"
      - "CASH: I don't know how. Never learned. Five years. I give 'em to Dee and she does it and she thinks I'm lazy, and I'm not lazy. I just don't know how. I stand at the creek with it and I don't know what to do."
      - "RUFUS: (staring at him; then, with enormous tenderness) Oh, Cash. (beat) You just rub it on a rock. Rub it on a rock and say something mean to it. That's all washing is."
      - "CASH: (quietly) That's all?"
      - "RUFUS: That's all. I'll show you. When my leg's back."
    effects: {cover: 3, honor: 2, loyalty: {chr_rufus: 3}, flags_set: [rufus_washing_lessons]}
  - key: c
    label: "Tell him everything."
    tag: confess
    line: "CASH: (looking at the fire) My name's Cornelius Harrowgate. The railroad's mine. The agency's chasing me to give me a chair and forty million dollars, and I don't want either, and nobody in the gang can ever, ever know."
    reply:
      - "RUFUS: (a long pause; he looks at Cash with total, uncomplicated delight) Huh! (beat) Well. That's lucky."
      - "CASH: Is it?"
      - "RUFUS: Sure. You got everything, and you picked us. (he settles back into the mailbags, already drifting off) That's the luckiest thing I ever heard. For us, I mean."
      - "(He is asleep before Cash can answer. CASH sits by the fire for a long time with his hands open in his lap, as if he has put something down and doesn't know what to do with them now.)"
    effects: {honor: 3, flags_set: [told_rufus_everything]}
```

**[Morning. The storm gone. HOB and HEN ride up through the trees, led by Agnes's message, with a travois
for Rufus. HOB sees the splint and the mailbags and the fire, and puts one enormous hand on Cash's
shoulder and leaves it there.]**

> **HOB:** Thank you, friend.
> **RUFUS:** *(waking, beaming)* Morning, Hob! I broke my leg and rode a sled. Patience Josephine bit me three times. Best day.

- If `told_rufus_everything`:
  > **RUFUS:** *(as they lift him, brightly, to Cash)* Did I say anything dumb last night? I feel like you told me something. Something lucky. *(beat; frowning)* Was it about soup?
  > **CASH:** *(beat)* It was about soup.
  > **RUFUS:** I knew it. I always remember the soup.
  (Rufus has genuinely forgotten. No Cover change. Systems: Rufus is **not** In the Know. Per
  characters.md, a Hard Questions "In the Know" Rufus forgets within the chapter too.)

**Mission complete.**

---

## Camp epilogue (on return)
**[Frostbite Ridge. Rufus on a cot by the stove, leg splinted properly now, holding court.]**

> **RUFUS:** —and the snowdrift had a carrot. *(The gang stares.)* And Cash gave it a scarf.
> **PRATT:** Rufus, you've had a knock on the head.
> **RUFUS:** I've had four.
> **DEE:** *(handing Rufus stew)* Eat. It's a different stew.
> **RUFUS:** *(tasting; sincerely)* It is! It's *so* different!
> **DEE:** *(suspicious; to herself)* ...It isn't.

## Fail conditions
| Trigger | Result |
|---|---|
| Cash caught by the first slide | Fail: "The Hollerhorns took the shortcut." Restart at Objective 1. |
| Rufus's Air timer runs out | Fail: "Not this time, Rufus." (This is the only place in the game where Rufus's luck runs out; keep the card plain.) Restart at the real dig with 15 s more air. |
| Caught by the second slide | Restart at Objective 3. |
| Sled overturns three times | Rufus: "I'm fine! I'm fine. I'm under it again." Restart at last sled checkpoint (2 in the run). |

## Optional and ambient lines
- **ABRAM SNEED (Thin Air storekeeper)**, if spoken to: "Air's thin. Prices are high. One of 'em's my fault."
- **RUFUS** (in the debris, if the player stands still and listens long enough): *(a faint, cheerful voice from under the snow)* "...Hello? I'm down here. No rush."
- **BARTY** (if `barty_dug_out`, seen later at Pickaxe in the sheet, scarf or no scarf): "I'm not here, sir. I'm a drift. Lovely to see you upright."
- **AGNES HAVERSTOCK** (if met later at Pickaxe or Thin Air post office): "Still nobody's collected for Cornelius. I've started reading 'em. Don't tell the Post. She's very funny, his mother."
- **CAMP BARK, HOB** (to Biscuit, after): "You stood your ground, Biscuit Imperial. *(he doesn't know her registered name; he's just guessed it)* ...You've a look about you like there's more to your name."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Barty: dig him out / leave him / ask if he's warm | | +3 / 0 / +2 |
| Letters: take them / never heard / Corny's | -5 / 0 / +5 | |
| Rufus's question: deflect / can't wash a shirt / everything | 0 / +3 / 0 (forgotten) | 0 / +2 / +3 |
| Rescue completed | | +5 |

## Rewards
- Rufus survives (always, on completion), with a broken leg: he is on crutches and off missions for the
  rest of Chapter 4 (camp-only barks). Not on the Glory Hole job.
- Supplies from Thin Air (camp provisions +2 days, ammunition, medicine).
- If `collected_letters_ch4`: collectible **Mother's Letters, Weeks 205 to 226**. The top one, readable:
  *"Cornelius. Week 226. I am told the Hollerhorns are cold this year. I am told this by a detective,
  which is a sentence I never expected to write. Wear the wool. Not the wool you have. Better wool."*
- If `rufus_washing_lessons`: unlocks a camp activity in Chapter 5 (Rufus teaches Cash to wash a shirt;
  Cover +2 for the "rough" laundry state; Cash rubs it on a rock and says something mean to it).
- Honor +5.

## Notes for builders
- The Bowler Cornice already exists in world data (`the_bowler_cornice`: "Shoot it and it becomes an
  avalanche."). This mission is its story debut; after this mission it becomes a systemic hazard.
- Rufus's cowbell should be used again: it's his systemic "downed" sound for the rest of the game.
- Objective 6 is a straight beat. Do not cut away from Rufus's line for a reaction shot gag.

---

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_agnes` | Agnes Haverstock | Territory Ski Post carrier, Hollerhorn Route | Hollerhorns; Thin Air and Pickaxe post offices | sixty, upright, made of rope; brisk, practical, faintly sentimental about undelivered mail | `ch4_avalanche_season` |
| `chr_abram` | Abram Sneed | general store, Thin Air | Thin Air | tired, permanent altitude nosebleed | `ch4_avalanche_season` |
