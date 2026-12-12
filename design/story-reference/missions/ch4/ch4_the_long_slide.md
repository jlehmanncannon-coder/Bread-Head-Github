# ch4_the_long_slide: The Long Slide

| Field | Value |
|---|---|
| Chapter | 4, mission 6 of 14 (new; slots after `ch4_avalanche_season`, before `ch4_dead_latin`) |
| Giver | Nell Barlow |
| Start | The Pickaxe Winter Carnival; the start hut at the Number Four adit, 600 m above town |
| Prerequisites | `ch4_avalanche_season` |
| Unlocks | `ch4_dead_latin` |
| Gang present | Nell (driver), Pip (course flagman), Rufus (spectating from his rescue sled at the finish, wrapped like a parcel) |
| Teaches | **sled racing** (two-man bobsled: push start, lean timing, braking), **one-handed shooting from a fast vehicle**, a quick **train-driving** encore for Nell |
| Length | 15 to 20 minutes (race itself about 4 minutes) |
| Reason to exist | Nell needs a win before the chapter goes dark, and Cash needs to learn he can trust a driver with his life at sixty miles an hour. It also brings Clementine back into the chapter as the person who already knows and is enjoying it far too much. |
| Best laugh | Barty, in the middle of the course, holding a net: "I am not Agent Finch. I am a local snowman. Please slow down. Into this net." |

---

## Part 1: The poster

**[INT. FROSTBITE RIDGE MILL. NELL comes in from the snow holding a handbill as if it's a love
letter. RUFUS, recovering from the avalanche, is wrapped in four blankets on a sled by the stove.]**

> **NELL:** *(reading)* "Pickaxe Winter Carnival. The Long Slide. Two-man sleds. Number Four adit to Front Terrace. Two hundred dollar purse." *(lowering it, trembling)* "And the winning driver takes the regulator of the company engine Old Contrary for one run of the yard."
> **CASH:** You want the money.
> **NELL:** I want the *regulator*, Cash.
> **RUFUS:** I'll come. I can watch from this. I like this sled. I've been on it two days. It knows me.
> **NELL:** I need a brakeman. Somebody heavy at the back who does what I say, when I say, and doesn't think.
> **CASH:** I can not think.
> **NELL:** *(looking at him)* You're always thinking. You think like a man reading a menu. *(beat)* But you've got balance. Splinter. The log. I saw.

```choice
id: ch4_the_long_slide.sign_up
prompt: "NELL: Will you brake for me?"
witnesses: [chr_nell, chr_rufus]
options:
  - key: a
    label: "I'll brake."
    tag: kind
    line: "CASH: I'll brake. You drive. I won't say a word."
    reply:
      - "NELL: (to Rufus, delighted) He won't say a word."
      - "RUFUS: He'll say one word. He always says one word."
      - "CASH: (beat) ...Splendid."
      - "RUFUS: There it is."
    effects: {loyalty: {chr_nell: 1}}
  - key: b
    label: "I'll drive."
    tag: refined
    line: "CASH: Wouldn't it be better if I drove? I've sledded. Back east. Toboggan club. Very competitive."
    reply:
      - "NELL: (very calm) You're braking."
      - "RUFUS: Toboggan club?"
      - "CASH: It was a club of men who owned one toboggan."
      - "RUFUS: (nodding warmly) That's nice. Sharing."
    effects: {cover: -2}
```

---

## Part 2: The start hut

**[EXT. NUMBER FOUR ADIT, a black mouth in the mountain with a timber start hut built against it,
flags snapping. Below: 2.4 km of packed snow, old ore chute, a tram trestle and a series of
switchback curves running down to the bunting of Front Terrace. A crowd of miners and their
families lines the course with lanterns and kettles. At a lectern by the start, COMMODORE BARNABAS
PELT, 70, president of the Pickaxe Toboggan & Sliding Society, in a yachting cap. Pickaxe has no
water. He has never explained the cap.]**

> **PELT:** Teams to the line! Rules of the Long Slide! One: no pushing past the hut. Two: no firearms on the course. *(beat)* Three: we've given up on Two.

### 1. Meet the field
- Walk the start area. Short exchanges with rival teams (ambient). Then:

**[A long black sled is carried to the line by a hired miner. On it, in a fur hat and driving
gloves, adjusting a pair of brass goggles: LADY CLEMENTINE ASHBURY.]**

> **CLEMENTINE:** Hello, Cornelius.
> **NELL:** *(not looking up from her runners)* Corny's at camp.
> **CLEMENTINE:** *(delighted)* Is he. How many Corneliuses do you people keep?
> **NELL:** Just the one.
> **CLEMENTINE:** *(looking at Cash, slowly)* Just the one. Of course.
> **CASH:** What are you doing here?
> **CLEMENTINE:** Two hundred dollars, darling. And the look on your face, which is free. *(to Nell)* I'll tell you what. A little wager between drivers. If I win, I get to tell you one true thing about your brakeman.
> **NELL:** What if *I* win?
> **CLEMENTINE:** Then I leave the Hollerhorns for a week, and he stops having to look over his shoulder. Which I'm sure he'd like. He's got a very stiff neck. Always did.
> **NELL:** "Always"?

```choice
id: ch4_the_long_slide.wager
prompt: "CLEMENTINE: If I win, I tell her one true thing about you."
witnesses: [chr_nell, chr_pip]
timer_s: 7
default: c
options:
  - key: a
    label: "Take the bet."
    tag: rough
    line: "CASH: Done. Nell doesn't lose."
    reply:
      - "NELL: (pulling her goggles down, deadly calm) Nell doesn't lose."
      - "CLEMENTINE: (shaking Nell's hand, then Cash's, holding his a moment too long) Mm. Callouses. How common of you."
    effects: {cover: 1, flags_set: [slide_wager]}
  - key: b
    label: "Not in front of the driver."
    tag: deflect
    line: "CASH: Whatever you've got to say, say it to me. Leave the driver out of it."
    reply:
      - "CLEMENTINE: (leaning to Nell, stage whisper) He talks in his sleep. In French."
      - "NELL: (shrugging) So does Biscuit."
      - "CLEMENTINE: (genuinely thrown) ...The horse?"
      - "NELL: She's got a very expressive snort."
    effects: {cover: -2}
  - key: c
    label: "Introduce her as family."
    tag: half_truth
    line: "CASH: Nell, this is Clementine. She's... practically family. We nearly were."
    reply:
      - "NELL: Nearly how?"
      - "CLEMENTINE: (sweetly) Our parents had an arrangement."
      - "NELL: (nodding, unsurprised) Horse trade?"
      - "CLEMENTINE: (after a long, delicious pause) ...Yes. Exactly that. I was the horse."
      - "PIP: (from the flag post, scandalised) Cash got TRADED a LADY?"
    effects: {cover: -5, flags_set: [pip_heard_arrangement]}
```
- `pip_heard_arrangement`: Pip tells the whole camp at dinner that "Cash got traded a lady once". The
  gang decides this means Cash was a horse trader who took a bad deal. Net effect: +5 decoy at camp
  (see Cover table). Clementine finds this out in Chapter 5 and is furious.

---

## Part 3: The race

**[Six sleds on the line. Pelt raises a starting pistol. NELL crouches at the front handles. CASH
at the back push-bar. NELL, without turning round:]**

> **NELL:** Push on four. Jump on six. Lean when I say lean. Brake when I say brake. Don't brake when I don't. If I say "through", it means we're going through something.
> **CASH:** Through what?
> **NELL:** I'll know when I see it.

### 2. Push start (rhythm)
- Nell counts aloud; the player taps `[PUSH]` on her beats (1 to 4), then `[JUMP]` on six. Perfect
  timing gives a speed bonus (start time shown: Nell announces it).
> **NELL:** Four point one off the line. We can do three point nine.

### 3. The ore chute (lean timing)
- 600 m of timber-lined chute, curves marked by lanterns. Nell steers automatically; the player's
  job is weight. Prompts `[LEAN LEFT]` / `[LEAN RIGHT]` on her calls, slightly before each curve.
  Late leans scrape the boards (speed loss, sparks). Too early and the sled climbs the wall.
- Nell's calls are terse and gradually ecstatic:
> **NELL:** Left. *(beat)* Right. Right. RIGHT. *(beat)* Oh, she's quick. Oh, she's lovely.
- **Habit Check (on a long straight, the sled hums along):**
  `[HABIT CHECK: refined (sit upright, back straight, hands folded on the bar, as at a regatta) / rough (hunch down behind Nell like a sack of feed) | -2, witness: chr_nell]`
  > If **refined**: **NELL:** *(not looking)* You're sitting up like a lord at a boat race. You're
  > catching all the wind. GET DOWN. *(-2 Cover, and the sled loses half a second.)*
  > If **rough**: **NELL:** Good. Good. Be luggage.

### 4. The trestle (shooting from the sled)
- The course leaves the chute and runs parallel to Clementine's line across an old tram trestle: two
  tracks side by side, 4 m apart, 30 m above the gully, for 400 m.
- Clementine draws a small pistol and fires, not at them, at the tow-loop on the back of their sled
  (where a snapped loop would slew them sideways). **Mechanic:** one-handed shooting from the sled
  (the other hand holds the bar). Aim sway is high; FOCUS works (Fontcourt: *"The elbow is a gentleman.
  Even on ice. Especially on ice."*).
- Objectives: shoot the steering rope on her sled's front handles (it stays steerable but she must
  slow to grab it), or shoot the brake lever off her hired brakeman's hand (comic: he waves it at her).
  Either costs her two seconds. Don't hit her: hits on Clementine are blocked (shots kick snow; she
  laughs).
> **CLEMENTINE:** *(firing)* Still pulling left on the trigger, darling! Fontcourt despaired of you!
> **CASH:** *(firing back)* Fontcourt despaired of *everyone*!
> **NELL:** *(not taking her eyes off the track)* Who's Fontcourt?
> **CASH:** A— fencing— *(BANG)* —a fence. A man who built fences.
> **NELL:** Don't care. LEAN.

- `[HABIT CHECK: refined (answer Clementine in French) / rough (answer her with a gunshot) | -5, witness: chr_nell]`, triggered by:
> **CLEMENTINE:** *(in French, cheerful, filthy)* — *(the subtitle reads: [Lady Ashbury says something about Cash's mother's hat that cannot be repeated])*
> If **refined**: **CASH** *(in French, equally filthy; subtitle: [Mr. Calloway replies in kind, with grammar])*. **NELL:** What was that? **CASH:** Sledding terms.
> If **rough**: **[CASH shoots her goggles off her hat.]** **CLEMENTINE:** *(enchanted)* Oh, *rude*.

### 5. Dead Man's Bend (the snowman)
- After the trestle: a hairpin, then a long fast straight. In the middle of the straight, at the
  exact centre of the track, stands a large snowman with a carrot nose, a bowler hat and an open
  Plunkett net held in both stick arms.
> **SNOWMAN** *(BARTY FINCH)*: I am not Agent Finch. I am a local snowman. Please slow down. *(raising the net)* Into this net.
> **NELL:** THROUGH.
> **CASH:** Through the snowman?
> **NELL:** THROUGH THE SNOWMAN, CASH.

```choice
id: ch4_the_long_slide.snowman
prompt: "NELL: THROUGH THE SNOWMAN, CASH."
witnesses: [chr_nell]
timer_s: 3
default: a
options:
  - key: a
    label: "Through."
    tag: rough
    line: "(The sled hits the snowman at speed. Snow explodes. The net wraps around nothing. BARTY sits in the drift where the snowman was, in long underwear and a bowler hat, holding a carrot.)"
    reply:
      - "BARTY: (calling after them, politely) Good speed, sir! Lovely line!"
      - "NELL: (radiant) We went THROUGH it."
    effects: {honor: 0, flags_set: [snowman_through]}
  - key: b
    label: "Brake and swerve."
    tag: kind
    line: "CASH: (hauling the brake) Brake! BRAKE!"
    reply:
      - "(The sled skids sideways and stops a metre from the snowman. The snowman lowers its net a little.)"
      - "BARTY: (moved) Sir. Thank you. That was very considerate. (beat) Now, if you'd just step—"
      - "NELL: (pushing off again, furious) THAT WAS FOUR SECONDS."
    effects: {honor: 2, loyalty: {chr_nell: -1}, flags_set: [snowman_spared]}
  - key: c
    label: "Shoot the hat off."
    line: "(CASH fires once. The bowler spins away. The snowman ducks, the net drops, and the sled passes over the net between his feet.)"
    reply:
      - "BARTY: (from inside the snowman, muffled) That was my good hat!"
      - "NELL: Nice. NICE. Lean right."
    effects: {}
```

### 6. The final straight (braking)
- Front Terrace in sight: bunting, a brass band, a finish banner, and a wall of hay bales. The finish
  is a braking zone: brake too early and lose time; too late and the sled goes into the hay and the
  time is taken from where the sled stops, not where the line is.
> **NELL:** Not yet. Not yet. Not yet. *(beat)* Not yet. *(beat)* NOW.
- **Race result.** Time is computed from start bonus, lean accuracy, trestle (Clementine delayed or
  not) and the snowman choice. The script supports both results:
  - **Win** (most players on first try with decent leans): Nell over Clementine by a sled-length.
  - **Lose** (to Clementine, by under a second): fail-forward; no restart required, though the player
    may retry from the start hut.

---

## Part 4: Front Terrace

**[EXT. FRONT TERRACE. The crowd surges. RUFUS, on his rescue sled by the finish, is cheering with
both mittens. Pip runs down from the flag post. A man with a camera on a tripod is already under his
black cloth: MR. AMBROSE TILLEY.]**

> **TILLEY:** Hold still! Both teams! Hold very still for the *Clarion*!
- **If Nell won:** Clementine, climbing off her sled, walks straight up to Cash, takes his face in both
  gloved hands, and kisses him on both cheeks as the shutter opens. Forty seconds of exposure. Cash
  cannot move without spoiling it.
> **CLEMENTINE:** *(through a perfect smile, not moving her lips)* That's for the week off, darling. Enjoy it. I'll be back for Christmas.
- **If Clementine won (and `slide_wager`):** she turns to Nell.
> **CLEMENTINE:** One true thing about your brakeman. *(beat, enjoying it)* Until he was eleven he was terrified of geese.
> **NELL:** He still is.
> **CLEMENTINE:** *(thrown)* ...Is he?
> **NELL:** Rufus got bit by one at Coyote Elbow. Cash climbed a wagon.
> **RUFUS:** *(from his sled)* Not a mean goose! Just doing its job!
> (Cover -2: Clementine said "until he was eleven" in front of Nell, which implies she knew him at
> eleven. Nell doesn't think about it. Pip does: see ambient.)

### 7. The podium
**[PELT presents a dented silver cup and an envelope. A local engraver stands by with a burin.]**

> **PELT:** The winning names, for the cup! Driver?
> **NELL:** Nell Barlow. *(beat)* B-A-R-L-O-W.
> **PELT:** And brakeman?

```choice
id: ch4_the_long_slide.cup
prompt: "PELT: And the brakeman's name, for the cup?"
condition: "slide_won == true"
witnesses: [chr_nell, chr_pip, chr_rufus]
options:
  - key: a
    label: "Cash Calloway."
    tag: rough
    line: "CASH: Cash Calloway."
    reply:
      - "PELT: (writing it down, then stopping) ...The outlaw?"
      - "CASH: The brakeman."
      - "PELT: (after a long look at the crowd, all of whom are miners and all of whom are grinning) Brakeman. Of course. Engrave it."
    effects: {cover: 2, flags_set: [cup_engraved_cash, hollerhorn_heat]}
  - key: b
    label: "Just put Nell."
    tag: kind
    line: "CASH: Just put Nell. She drove it. I was luggage."
    reply:
      - "NELL: (staring at him) You were very good luggage."
      - "PELT: Driver only. Very modest. Very unusual."
      - "RUFUS: (to Pip) He's always giving stuff away. Shares. Credit. That one boot."
    effects: {loyalty: {chr_nell: 2}, honor: 2}
  - key: c
    label: "A false name."
    tag: refined
    line: "CASH: C. Phineas Hargrove."
    reply:
      - "PELT: (writing) Hargrove. Lovely. Very sound name. Sounds like a bank."
      - "NELL: (squinting) Phineas?"
      - "CASH: First thing that came to mind."
      - "PIP: (very quietly, filing it away) Phineas."
    effects: {cover: -5, flags_set: [pip_phineas]}
```
- `hollerhorn_heat` is a systems hook: +1 bounty step in the Hollerhorns for 24 game hours.

### 8. Old Contrary (only if Nell won)
**[EXT. PICKAXE ORE YARD, dusk. A squat little H.T. saddle-tank engine, OLD CONTRARY, steam up. A
yard foreman hands Nell the regulator handle with a bow. Cash rides on the footplate as fireman.]**
- Short drive: 400 m of yard track and back. Nell has full control (`[REGULATOR]`, `[BRAKE]`,
  `[WHISTLE]`); Cash shovels (`[FIRE]` rhythm prompt). There is nothing to do but enjoy it.
> **NELL:** *(at full regulator, whispering)* Listen to her. Listen to her *breathe*.
> **CASH:** She's beautiful.
> **NELL:** You don't have to say that.
> **CASH:** I don't say it about engines. *(beat)* I've seen a lot of engines.
> **NELL:** *(not hearing, or not caring)* Four hundred metres. Thirty-one seconds. *(wiping her eyes with her sleeve)* We could do twenty-nine.

**Mission complete.** If Clementine won, the mission ends at the podium with Nell walking up the hill
alone, carrying the sled. Cash can catch up and walk beside her (`[WALK WITH NELL]`):
> **NELL:** Second's fine. *(beat)* Second's nowhere. *(beat)* Next year.
> **CASH:** Next year.

---

## Fail conditions
| Trigger | Result |
|---|---|
| Sled leaves the course on the trestle (three wall-climbs in a row) | Restart at the trestle checkpoint. Nell: "We are not doing that again." |
| Cash shoots Clementine | Blocked (see Objective 4). |
| Cash shoots a spectator | Restart at the last checkpoint; Pelt cancels Rule Three. |

## Optional and ambient lines
- **PIP** (at camp, if Clementine said "until he was eleven"): "How'd the lady know what you were scared of when you were eleven?" **CASH:** "She's a bounty hunter. They read files." **PIP:** "You've got a *file*?" **CASH:** "Everyone's got a file." (-2 if Pratt overhears; Pratt: "Not everyone, Cash. Most people have a *record*.")
- **RIVAL TEAM** (two brothers on a homemade sled made from a coffin lid): "It's a good sled. It's very well made. It's just got a sad history."
- **PELT** (to anyone): "Yachting cap? Ah. I was going to be a yachtsman. Then I came here. I'm still going to be one."
- **BARTY** (if `snowman_spared`, found later in Pickaxe in a scarf): "Sir. About the bend. I won't forget it. I'll still try to capture you. But I won't forget it."
- **CLEMENTINE** (if Nell won, leaving on a mule): "A week, Cornelius! Not a day more. Do something interesting with it!"
- **RUFUS** (back at camp): "Best day I've had on this sled. And I've had two."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Sign up: brake / drive | 0 / -2 | |
| Wager: take / deflect / family | +1 / -2 / -5 | |
| `pip_heard_arrangement` (camp decoy, "horse trader") | +5 | |
| Habit Check: regatta posture (refined) | -2 | |
| Habit Check: French reply (refined) | -5 | |
| Snowman: through / swerve / hat | 0 | 0 / +2 / 0 |
| Clementine's "until he was eleven" (if she won the wager) | -2 | |
| Cup: Cash / Nell / false name | +2 / 0 / -5 | 0 / +2 / 0 |

## Rewards
- Win: $200 purse (Virgil takes a camp share of $100; "less the sled, less the goggles, less that
  Commodore's cap, which you did not take but I'm deducting in case"). The **Long Slide Cup** (camp
  decoration in the mill; flavour text depends on the cup choice).
- Win: flag `nell_drove_old_contrary` (Nell's Chapter 7 finale line gains a callback: "Twenty-nine
  seconds, Cash. I told you.").
- Either result: sled unlocked as a traversal vehicle on Hollerhorn downhill routes.
- If `snowman_spared`: Barty's Chapter 4 disguise collectible (a carrot in a bowler hat).

## Notes for builders
- The sled is a physics vehicle on a spline-guided course (lateral freedom ±1.5 m). Player inputs are
  lean (applies roll and lateral force) and brake (friction); Nell supplies the steering intent. Keep
  input latency under one frame: this is a feel set piece.
- Clementine's sled runs on a parallel ghost line with rubber-banding of no more than 0.8 s each way,
  so the shoot-out always happens side by side on the trestle.
- Tilley's 40-second exposure is a non-interactive held frame with the shutter's tick audible. The
  resulting photograph is a collectible and a Cover hazard: if the player stashes it at camp rather
  than selling or burning it, there is a 10% chance per camp visit that Pip finds it (-5).
- Barty's line "Into this net" must play even if the player is still in the trestle fight; queue it.

## New named characters
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_thorold` | Commodore Thorold Pelt | president, Pickaxe Toboggan & Sliding Society; race starter | Pickaxe / Number Four adit and Front Terrace | Yachting cap in a town with no water; booming, rule-fond, has given up on Rule Two | `ch4_the_long_slide` |
