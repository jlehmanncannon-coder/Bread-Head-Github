# Off the Rails: Stranger Questlines

Owner: side-content writer (`story-v2/side/`). Canon: `repo-canon/BRIEF.md`, `bible.md`, `characters.md`, `plot.md`. Companion file: `random-encounters.md` (R01 to R41). Salvaged from the earlier draft's `story/side/strangers.md`: set-piece ideas only (the effigy, the fake heir, the lost agent, the fellow runaway, the town of one, the newsboy, the frog jump, the knuckle club, the horse-vs-machine race, the house call); every name, place and line is new to this canon.

## How to read this file
- **Format.** Each questline follows `bible.md` section 10, compressed for side content: header table, numbered beats with dialogue, at least one ```choice block per part (ids `<mission_id>.<slug>`), a Cover / honor table, and rewards. Multi-part questlines give each part its own mission id: `<questline_id>_<n>`.
- **Character ids.** New strangers use `chr_<firstname>_<surname>` rather than the bare `chr_<firstname>`: parallel writers on story-v2 have already used many bare first-name ids (for example `chr_mortimer`, `chr_cuthbert`, `chr_agatha` exist in other files for different people), so the surname suffix keeps every id here unique. Canon characters keep their canon ids.
- **Ids.** Questlines are `st_<slug>`. They never collide with `plot.md` mission ids (`ch<N>_` / `ep_`).
- **Map.** A stranger shows as a speech-bubble marker once its unlock is met. A later part appears only when the previous part is done and its chapter has started. Everything stays available in free roam after Chapter 7 and in the Epilogue unless a part says otherwise.
- **Regions open by chapter** (plot.md): Big Lonesome Ch1, Buttermilk Valley Ch2, the Whisperpines Ch3, Hollerhorn Ch4, the Scorch Ch5, Mudcat Bayou Ch6, the Gilded Delta Ch7, Hickory Hollows Epilogue (but see the gating note at the top of that region: these questlines assume road access from Ch2).
- **Cover** (bible 6.1) only moves when a gang member is in earshot: choice blocks with Cover effects always list `witnesses`. Strangers alone never move Cover. From Chapter 6 on, Cover is retired; a few deeds add **Trust** where a gang member would hear of them.
- **Endings.** Epilogue parts give a variant per ending (Chairman high/low honor, Cousin, People's Line, Walk-Out; the Horse ending plays as Cousin). Every variant is compatible with all endings.
- **Hooks into main missions.** Several questlines set flags that main-mission writers can pick up (listed in each questline's Rewards). All hooks are optional: no main mission requires a stranger flag.
- About a third are sincere or have a straight beat (bible 2.2: "let a sad moment be sad"). Many poke at the premise: people ranting about the Harrowgates to Cash (S01, S14, S25, S33, S41), a fake heir (S02), a retired Harrowgate Hall servant (S08), a Plunkett agent on holiday (S03), a fellow runaway rich kid (S10), old-life faces (S12, S20, S31, S32, S43).

## Index

| # | id | Title | Region | Parts | Unlock | Part chapters | Showcases |
|---|---|---|---|---|---|---|---|
| S01 | `st_that_harrowgate_boy` | A Word About That Harrowgate Boy | Big Lonesome | 4 | Part 1 after `ch1_horse_sense`; each later part needs the previous one and its chapter. | Ch1, Ch3, Ch6, Epilogue | crop-row gunfight, trick shooting, defence, social |
| S02 | `st_the_other_cornelius` | The Other Cornelius | Big Lonesome | 5 | Part 1 after `ch1_fine_craftsmanship` | Ch1, Ch2, Ch4, Ch7, Epilogue | social con, chase, rescue gunfight, etiquette coaching, duel |
| S03 | `st_gone_fishing` | Gone Fishing | Big Lonesome | 3 | after `ch1_cordially_invited` | Ch1, Ch4, Ch6 | fishing minigame, ice fishing, social; one sincere scene |
| S04 | `st_the_adequate_derby` | The Adequate Derby | Big Lonesome | 1 | after `ch1_horse_sense` |  | horse race, horse care, social |
| S05 | `st_not_far_now` | Not Far Now | Big Lonesome | 1 | Ch1, after `ch1_wages_of_sin` |  | carpentry minigame, defence gunfight, a sincere ending |
| S06 | `st_honest_naming` | Honest Naming | Big Lonesome | 3 | after `ch1_overdressed` | Ch1, Ch3, Ch5 | exploration, landmark discovery, a puzzle, one sincere scene |
| S07 | `st_minnow` | Minnow | Big Lonesome | 1 | after `ch1_bottles_and_manners` |  | duel tutorial-lite, shooting lessons, a small sincere beat |
| S08 | `st_the_overnight` | The Overnight | Buttermilk Valley | 3 | after `ch2_humble_pie` | Ch2, Ch3, Ch7 | social, laundry minigame, stealth delivery, a courtroom choice |
| S09 | `st_best_in_show` | Best in Show | Buttermilk Valley | 1 | after `ch2_humble_pie` |  | tasting minigame, social, a short brawl |
| S10 | `st_the_fish_fork` | The Fish Fork | Buttermilk Valley | 4 | after `ch2_greener_pastures` | Ch2, Ch3, Ch5, Epilogue | social, a chase, stealth, a picnic gunfight, a sincere conversation |
| S11 | `st_the_note_comes_due` | The Note Comes Due | Buttermilk Valley | 1 | after `ch2_the_stud_book` |  | cider press minigame, a coach robbery, a moral choice (sincere) |
| S12 | `st_pony_club` | Pony Club | Buttermilk Valley | 1 | after `ch2_the_stud_book` (Hob is along) |  | wild horse tracking and taming, horse bonding, social |
| S13 | `st_lacewing_sees_all` | Lacewing Sees All | Buttermilk Valley | 3 | after `ch2_casing_the_hall` | Ch2, Ch5, Ch7 | stealth at a party, social bluffing, a masquerade, a final choice |
| S14 | `st_axe_to_grind` | An Axe to Grind | The Whisperpines | 1 | after `ch3_company_town` (Rufus is along) |  | axe-throw, log-rolling and crosscut-saw minigames; a short brawl |
| S15 | `st_the_sitter` | The Sitter | The Whisperpines | 2 | after `ch3_splinter` | Ch3, Epilogue | climbing traversal, defence gunfight in the canopy, supply runs; sincere |
| S16 | `st_the_lost_brigade` | The Lost Brigade | The Whisperpines | 3 | after `ch3_the_timetable` | Ch3, Ch4, Ch7 | escort through the forest, wildlife encounters, a sketch-artist gag, a city gunfight ally |
| S17 | `st_the_bishop` | The Bishop | The Whisperpines | 1 | after `ch3_the_bear_facts` |  | legendary hunt, tracking, wildlife AI, a choice at the end |
| S18 | `st_funny_money` | Funny Money | The Whisperpines | 1 | after `ch3_company_town` (Pratt is along) |  | investigation, stealth, a print-shed shootout, a moral choice |
| S19 | `st_last_wages` | Last Wages | The Whisperpines | 1 | after `ch3_flume_ride` |  | paymaster robbery (stealth or loud), a sincere scene |
| S20 | `st_harrowgate_minor` | Harrowgate Minor | Hollerhorn Mountains | 2 | after `ch4_pickaxe` | Ch4, Ch7 | alpine climbing traversal, a blizzard, a rescue; a Convention-floor payoff |
| S21 | `st_snowbound` | Snowbound | Hollerhorn Mountains | 1 | Ch4, first heavy snowfall (weather system) after `ch4_snow_tracks` |  | blizzard survival, digging out, wolves, a social puzzle |
| S22 | `st_the_canary` | The Canary | Hollerhorn Mountains | 1 | after `ch4_dead_latin` (Goldie is along) |  | mine traversal, gas mechanic, a firefight underground, sincere |
| S23 | `st_any_post_office` | c/o Any Post Office | Hollerhorn Mountains | 3 | after `ch4_pickaxe` | Ch4, Ch5, Ch7 | social, letter collectibles, a mail-wagon defence, a sincere ending |
| S24 | `st_the_comptroller` | The Comptroller | Hollerhorn Mountains | 1 | after `ch4_snow_tracks` |  | legendary hunt, stealth tracking, weather, a rival hunter |
| S25 | `st_pans_claim` | Pan's Claim | Hollerhorn Mountains | 1 | after `ch4_hard_currency` |  | panning minigame, a claim-jumping gunfight in the snow, social |
| S26 | `st_the_spa_quarter` | The Spa Quarter | The Scorch | 3 | after `ch5_taking_the_waters` | Ch5, Ch6, Epilogue | bureaucracy puzzle, a town defence, a sincere reveal |
| S27 | `st_heir_tonic` | Heir Tonic | The Scorch | 1 | after `ch5_mild_peril` (Virgil is along, buying supplies) |  | social con, investigation, a wagon chase |
| S28 | `st_the_lavender_trail` | The Lavender Trail | The Scorch | 2 | after `ch5_fort_contrition` | Ch5, Ch7 | tracking yourself, misdirection, a canyon fight, a duel |
| S29 | `st_in_custody` | In Custody | The Scorch | 1 | after `ch5_fort_contrition` |  | escort ride across the desert, an ambush, a sincere ending |
| S30 | `st_good_riddance` | Good Riddance Halt | The Scorch | 2 | after `ch5_mild_peril` | Ch5, Epilogue | handcar traversal, a train-yard fight, a sincere payoff |
| S31 | `st_the_anvil_iron` | The Anvil Iron | The Scorch | 1 | Ch5, first lightning storm after `ch5_high_noon_ish` |  | storm riding, lightning hazard, a race, a rival crew |
| S32 | `st_the_lost_heir_exhibit` | The Lost Heir, Aged Twelve | The Scorch | 1 | after `ch5_taking_the_waters` (Amos and Absalom are along, looking for verse material) |  | stealth theft, Cover crisis, a choice |
| S33 | `st_the_first_ferry` | The First Ferry | Mudcat Bayou | 2 | after `ch6_crawdad_landing` | Ch6, Epilogue | boat handling, a river fight, family history, sincere |
| S34 | `st_board_of_frogs` | The Board of Frogs | Mudcat Bayou | 1 | after `ch6_crawdad_landing` |  | frog-catching and frog-jumping minigames, social |
| S35 | `st_the_vice_president` | The Vice-President | Mudcat Bayou | 1 | after `ch6_bottomfeeders` |  | legendary hunt from a boat, lasso, a swamp fight |
| S36 | `st_honest_wages` | Honest Wages | Mudcat Bayou | 1 | after `ch6_crawdad_landing` |  | trap-running work loop, boat handling, a short fight, sincere |
| S37 | `st_against_the_heir` | The Gentlemen's Wager | Mudcat Bayou | 2 | after `ch6_tea_with_wren` | Ch6, Ch7 | infiltration, social bluff, a non-lethal ambush, a Convention-day chase |
| S38 | `st_the_drowned_bell` | The Drowned Bell | Mudcat Bayou | 1 | after `ch6_rain_check` |  | diving (holding breath, underwater navigation), a short fight, sincere |
| S39 | `st_first_refusal` | First Refusal | The Gilded Delta | 1 | after `ch7_the_big_city` |  | rooftop chase, traversal, social |
| S40 | `st_shake_hands_with_the_heir` | Shake Hands with the Heir | The Gilded Delta | 1 | after `ch7_the_big_city` |  | disguise-in-plain-sight minigame, social, a pickpocket chase |
| S41 | `st_regrettable_but_necessary` | Regrettable but Necessary | The Gilded Delta | 1 | after `ch7_the_big_city` |  | fistfight ladder (five bouts), social, a sincere ending |
| S42 | `st_the_brass_filly` | The Brass Filly | The Gilded Delta | 1 | after `ch7_the_big_city` |  | horse vs. machine race, mechanical repair, social |
| S43 | `st_please_dont_name_me` | Please Don't Name Me | The Gilded Delta | 1 | after `ch7_measured` |  | social, a beehive gunfight (bees are a hazard to everyone), a family scene |
| S44 | `st_nine_to_one` | Nine to One | The Gilded Delta | 1 | after `ch7_the_big_city` |  | social, a betting choice, a collection gunfight, an ending-variant payoff |
| S45 | `st_the_long_feud` | The Long Feud | Hickory Hollows | 1 | Ch2 (free roam), or the Epilogue |  | investigation, a crossfire gunfight you must end without killing, a peace dinner with Habit Checks |
| S46 | `st_black_damp` | Black Damp | Hickory Hollows | 1 | Ch2 (free roam), during a hailstorm; or the Epilogue |  | night ride in severe weather, horse handling, a short ambush; sincere |
| S47 | `st_second_thoughts_gazette` | The Second Thoughts Gazette | Hickory Hollows | 3 | Ch2 free roam (or the Epilogue, all three compressed into one visit) | Ch2 (free roam), Ch5, Epilogue | social, a printing-press minigame, a defence of the press, a sincere coda |
| S48 | `st_the_sommelier` | The Sommelier | Hickory Hollows | 1 | Ch2 free roam (Rufus is along) or the Epilogue |  | tasting minigame, a revenue-man raid, a wagon getaway |
| S49 | `st_kinfolk_gap` | Kinfolk Gap | Hickory Hollows | 1 | Ch3 free roam (or the Epilogue) |  | escort, a chase against a Tuttle team from the outside, social |
| S50 | `st_the_alderman` | The Alderman | Hickory Hollows | 1 | Ch2 free roam (or the Epilogue) |  | legendary hunt in dense forest, a charging animal, tracking with dogs |
---

# BIG LONESOME (Chapter 1 onward)

---

## S01. `st_that_harrowgate_boy`: A Word About That Harrowgate Boy (4 parts)

| Field | Value |
|---|---|
| Region | Big Lonesome: the Gundry place, a sorghum farm on Coyote Creek two bends below Thorne's Crossing |
| Strangers | Mortimer Gundry (`chr_mortimer_gundry`), sorghum farmer, 64, loud, aggrieved, right. Tansy Gundry (`chr_tansy_gundry`), his granddaughter, 10, the only calm person on the farm. |
| Parts | 4: Ch1, Ch3, Ch6, Epilogue |
| Unlock | Part 1 after `ch1_horse_sense`; each later part needs the previous one and its chapter. |
| Showcases | crop-row gunfight, trick shooting, defence, social |
| Length | 8 to 12 min per part |
| Reason to exist | A good man who hates the Harrowgates for real reasons, telling it to the one Harrowgate who agrees. |
| Best laugh | Mortimer: "Know why there's a Fourth? Three wasn't enough to ruin one territory." |

### Part 1 (`st_that_harrowgate_boy_1`): Grievances, Fenced (Ch1)

1. **Ride toward a shout.** Three claim-jumpers in borrowed Ironside coats (surplus, badges removed) are loading Mortimer's fence posts onto a wagon. Mortimer is behind a water trough with a fireplace poker.

> **MORTIMER:** You there! Long hat! That a gun or a walking stick?
> **CASH:** It's a gun. The hat's the walking stick.
> **MORTIMER:** Then walk it over here and be useful!

2. **Gunfight in the sorghum.** Rows are 2 m tall: crouching hides Cash but blocks his shots; moving stalks rustle (positions both ways). Barks: **JUMPER:** "Third row! Watch the tops move!" / **TANSY** *(from the window)*: "One's crawling to the wagon, mister. The ugly hat." / **CASH** *(reloading)*: "Everybody wait, please."
3. **After.** Mortimer shakes hands like a vise and starts on his subject.

> **MORTIMER:** Mortimer Gundry. Sorghum. Thirty acres of it. You know who wants it?
> **CASH:** The men I just shot?
> **MORTIMER:** The men *behind* the men you just shot. The *Harrowgates*. Old Cornelius the Third, God rest him, which God won't, and his gold-plated, silk-diapered, French-talkin' *boy*.
> **CASH:** *(too quickly)* Never heard of him.
> **MORTIMER:** Cornelius the Fourth. You know why there's a Fourth? 'Cause three of 'em wasn't enough to ruin one territory.
> **TANSY:** Grandpa says he ran off.
> **MORTIMER:** Rich folks don't run off, Tansy. They *relocate*.

```choice
id: st_that_harrowgate_boy_1.the_boy
prompt: "MORTIMER: You ever meet a Harrowgate, mister?"
witnesses: []
options:
  - key: a
    label: "\"Sounds like a piece of work.\""
    tag: deflect
    line: "CASH: Sounds like a real piece of work."
    reply:
      - "MORTIMER: A piece of work! Tansy, write that down."
      - "TANSY: No pencil."
      - "MORTIMER: Then remember it down."
    effects: {flags_set: [mortimer_friend]}
  - key: b
    label: "\"Maybe he ran for a reason.\""
    tag: half_truth
    line: "CASH: Maybe the boy didn't like it there either."
    reply:
      - "MORTIMER: (squinting) Didn't like forty million dollars and a pony?"
      - "CASH: Maybe the pony bit."
      - "TANSY: Ponies do bite, Grandpa."
      - "MORTIMER: (grudging) ...That's true. They do."
    effects: {honor: 1, flags_set: [mortimer_doubts]}
  - key: c
    label: "Pay for the fence."
    tag: refined
    line: "(CASH takes out a fold of notes, creased in neat thirds, and peels off far too many.)"
    reply:
      - "MORTIMER: Put that away. Who folds money in thirds?"
      - "CASH: ...Bankers. And me. Sometimes."
      - "(TANSY takes one note anyway. 'For the fence fund.')"
    effects: {honor: 1, money_usd: -5, flags_set: [mortimer_suspicious]}
```

4. **Rebuild one fence section** (hammer-timing minigame, three posts).

### Part 2 (`st_that_harrowgate_boy_2`): Straw Heir (Ch3)

1. **Pip is with Cash** (he asked to come "to see a real farm"). Mortimer has built a straw Harrowgate heir for the harvest bonfire: top hat, cravat, monocle, pocket watch. It looks alarmingly like Cash in evening dress.

> **PIP:** *(delighted)* That looks just like you, Cash!
> **MORTIMER:** Don't insult the man, boy.

2. **Trick-shooting minigame.** Shoot the hat, monocle, watch and cravat pin off the effigy in 10 s without hitting the straw ("Don't kill him, I want to *yell* at him."). FOCUS: Fontcourt, *"The monocle, young master. You always hated the monocle."*
3. **The bonfire.** Mortimer wants Cash to light it.

```choice
id: st_that_harrowgate_boy_2.bonfire
prompt: "MORTIMER: Go on. Light him up. You've earned it."
witnesses: [chr_pip]
options:
  - key: a
    label: "Light it."
    tag: rough
    line: "CASH: (striking a match on his boot) Goodbye, Cornelius."
    reply:
      - "(The straw heir goes up. CASH watches it burn with an expression the camera holds slightly too long.)"
      - "PIP: You look sad, Cash."
      - "CASH: Smoke in my eyes."
    effects: {cover: 3}
  - key: b
    label: "Critique the tailoring."
    tag: refined
    line: "CASH: The cravat's wrong. A man like that would wear it in a four-in-hand, not a bow. And the watch chain goes to the left pocket."
    reply:
      - "MORTIMER: How in hell would you know that?"
      - "PIP: (fixing the effigy's cravat with great seriousness) Cash knows everything about cravats."
      - "CASH: Fella in jail told me."
    effects: {cover: -5}
```

### Part 3 (`st_that_harrowgate_boy_3`): Called In (Ch6)

1. **Cash is in exile.** Tansy's telegram ("TO THE MAN WITH THE LONG HAT, CARE OF ANY SALOON") finds him: the Harrowgate Savings & Trust has called the Gundry note.
2. **Defend the farm** at dusk against an Ironside eviction squad (6 men, a wagon of padlocks): barn, sorghum press, and one burning row (shoot the water tower's spout to douse it).
   - Barks: **IRONSIDE:** "Clear the property. Properties get cleared." / "Barn loft! He's in the loft!"
3. **After, by the burnt row.** Mortimer, quieter than we've seen him.

> **MORTIMER:** Thirty years I've hated a family I never met. You know what's worse? Being right about them.

```choice
id: st_that_harrowgate_boy_3.tell_him
prompt: "(Mortimer is staring at the padlocks. Tansy is asleep on the porch.)"
witnesses: []
options:
  - key: a
    label: "Tell him who you are."
    tag: confess
    line: "CASH: Mortimer. My name's Cornelius Harrowgate."
    reply:
      - "MORTIMER: (a long silence) The Fourth."
      - "CASH: The Fourth."
      - "MORTIMER: (sitting down on the step, slowly) I called you silk-diapered."
      - "CASH: You weren't wrong."
    effects: {honor: 3, flags_set: [mortimer_knows]}
  - key: b
    label: "Pay the note. Quietly."
    tag: kind
    line: "(CASH leaves an envelope in the mailbox addressed to the Harrowgate Savings & Trust, paid in full, signed 'A Friend of the Sorghum'.)"
    reply:
      - "TANSY: (waking, watching from the porch) I saw that."
      - "CASH: You didn't."
      - "TANSY: I didn't. (beat) It was folded in thirds."
    effects: {honor: 3, money_usd: -300, flags_set: [gundry_note_paid]}
  - key: c
    label: "Say nothing. Leave."
    line: "(CASH tips his hat and rides into the dark.)"
    reply:
      - "MORTIMER: (calling after) If you ever meet that boy, you tell him from me— (The wind takes the rest.)"
    effects: {}
```

### Part 4 (`st_that_harrowgate_boy_4`): Supper at the Gundry Place (Epilogue)

1. Tansy's new sign: GUNDRY SORGHUM, NOT FOR SALE. Mortimer is waiting with the newspaper. **Variants by ending:**
   - **Chairman (high honor):** "You called the note back." "I called *all* of them back." "...I'm going to keep yelling at you. It's a habit."
   - **Cousin / People's Line:** *(holding up the Clarion: HEIR NAMES COUSIN)* "You *gave it away*?" "To someone who'll read it." "First sensible thing a Harrowgate's done in forty years." (People's Line: a flag stop at the farm; Tansy waves it down every morning to say hello.)
   - **Walk-Out / Chairman (low honor):** *(handing him the poker)* "Then you'd better stay for supper. They'll be back."
   - If `mortimer_knows` is unset, he learns it here, from the paper: "I yelled at you for a *year*." "Yes." "Why'd you let me?" "You were right."

```choice
id: st_that_harrowgate_boy_4.supper
prompt: "MORTIMER: You staying for supper, or do your sort eat somewhere fancier?"
witnesses: []
options:
  - key: a
    label: "Stay."
    tag: kind
    line: "CASH: I'll stay."
    reply:
      - "TANSY: You have to say grace. Grandpa makes guests say grace."
      - "CASH: (bowing his head) For what we are about to receive, and for the sorghum, and for the people who were right about me. Amen."
      - "MORTIMER: (gruff) That'll do."
    effects: {honor: 2, flags_set: [gundry_supper]}
  - key: b
    label: "\"We dine at nine.\""
    tag: refined
    line: "CASH: We dine at nine, actually. Fish course."
    reply:
      - "MORTIMER: (slowly) A *fish* course. (beat) Sit down."
    effects: {}
```

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| P1: piece of work / ran for a reason / pay for fence | | 0 / +1 / +1 |
| P2: light it / critique cravat (Pip witness) | +3 / -5 | |
| P3: confess / pay note / leave | | +3 / +3 / 0 |
| P4: stay / fish course | | +2 / 0 |

### Rewards
- P1: sorghum cakes (camp provisions); Tansy paints a heart on your fence post. P2: the effigy's monocle (Cover item: -2 if Hen sees it at camp).
- P3: **Gundry Farm** becomes a safe house (no Ironside spawns within 300 m). P4: Ballad sheet "The Sorghum Verse" (collectible).

---

## S02. `st_the_other_cornelius`: The Other Cornelius (5 parts)

| Field | Value |
|---|---|
| Region | Big Lonesome (Adequate), then Buttermilk Valley, Hollerhorn, Grand Terminus, Second Thoughts |
| Strangers | Percival "Percy" Dunwoodie (`chr_percy_dunwoodie`), 31, a cheerful fraud claiming to be Cornelius Harrowgate IV. Hiram Voss (`chr_hiram_voss`), Adequate moneylender. Royce Flint (`chr_royce_flint`), Ironside sergeant. |
| Parts | 5: Ch1, Ch2, Ch4, Ch7, Epilogue |
| Unlock | Part 1 after `ch1_fine_craftsmanship` |
| Showcases | social con, chase, rescue gunfight, etiquette coaching, duel |
| Length | 10 to 15 minutes per part |
| Reason to exist | The fake heir: the only man in the Territory who wants Cash's life, played as a mirror. Percy is better at being rich than Cash and worse at everything else. |
| Best laugh | Wren, glancing at Percy for one second: "No. He holds the cup with his whole hand." |

### Part 1 (`st_the_other_cornelius_1`): Borrowed Name (Ch1)

1. **The Reasonable Saloon.** A man in velvet is borrowing against "my inheritance, gentlemen, forty million, give or take a cathedral".

> **PERCY:** Cornelius Phineas Harrowgate the Fourth. Charmed. You may call me Cornelius. Or "sir". Or, if we become close, "the heir".
> **CASH:** *(a very long look)* Phineas.
> **PERCY:** It's a family name. We have a lot of family. And names.

2. **Hiram Voss**, moneylender, has lent Percy $200 at 40% and comes to collect with two hired men. Percy asks Cash to "stand near me looking dangerous; it's an investment".
3. **Choice, then a chase** (livery, Main Street, the bathhouse, where Cash pauses, briefly, at the scene of his capture).

```choice
id: st_the_other_cornelius_1.voss
prompt: "VOSS: That man owes me two hundred dollars. You his friend?"
witnesses: []
options:
  - key: a
    label: "Expose him."
    line: "CASH: He's not the heir. The heir's taller. And better-looking. And sadder."
    reply:
      - "PERCY: (wounded) I'm EXTREMELY sad."
      - "(Percy bolts. Chase.)"
    effects: {honor: 1}
    goto: chase
  - key: b
    label: "Vouch for him."
    tag: half_truth
    line: "CASH: That's the Harrowgate heir all right. I'd know him anywhere."
    reply:
      - "VOSS: (uncertain) You sure?"
      - "CASH: The family's very good for it."
      - "VOSS: (writing in his book) Another two hundred, then, Mr. Harrowgate, at forty percent."
      - "PERCY: (aside, thrilled) You're a natural. Have you ever thought of being an heir?"
    effects: {honor: -2, flags_set: [vouched_for_percy]}
  - key: c
    label: "Pay his debt."
    tag: refined
    line: "(CASH puts down a gold coin, not knowing what it is worth. It is worth exactly two hundred dollars, by accident.)"
    reply:
      - "VOSS: ...That's exact."
      - "CASH: (equally surprised) Is it?"
      - "PERCY: Good heavens. You're one of us."
    effects: {honor: 1, money_usd: -200, flags_set: [percy_suspects_cash]}
```

### Part 2 (`st_the_other_cornelius_2`): Letterhead (Ch2)

1. **Humble Pie, the Harvest Fair.** Percy has rented a carriage and is accepting bouquets as the heir. A Tuttle team is closing in. Percy, ecstatic, *wants* to be caught: "At last! Recognition!"
2. **Wren walks past, glances at Percy for one second, and keeps walking.**

> **WREN:** *(to his clipboard, not stopping)* No. He holds the cup with his whole hand.
> **PERCY:** *(calling after him)* I can hold it with *less* hand!

3. Mabel's team ("Tonight's theme: Harvest Home") lassos Percy anyway "for the practice", then releases him with a written apology. Percy keeps it: "It's on *letterhead*."
4. **Stealth:** keep 20 m from any agent until Percy is released (Wren knows Cash is in the crowd and politely does not look).

```choice
id: st_the_other_cornelius_2.lesson
prompt: "PERCY: What did he mean, 'whole hand'? How DO they hold it?"
witnesses: []
options:
  - key: a
    label: "Show him."
    tag: refined
    line: "CASH: Thumb and two fingers. The handle's a suggestion, not a promise. Don't look at the cup. Look at the person you're bored by."
    reply:
      - "PERCY: (trying it, transformed) My God. I feel so tired."
      - "CASH: That's it. That's all of it."
    effects: {flags_set: [percy_coached]}
  - key: b
    label: "\"No idea.\""
    tag: rough
    line: "CASH: Couldn't tell you. I drink out of the bottle."
    reply:
      - "PERCY: (studying him) You say that like a man who's been told not to."
    effects: {}
```

### Part 3 (`st_the_other_cornelius_3`): Taken for the Real Thing (Ch4)

1. **Ironside has grabbed Percy** in Pickaxe, believing he is the heir ("Coldwell wants the heir to stop being a problem"). Sergeant **Royce Flint** is holding him in an abandoned assay office. Percy's carriage driver brings Cash a ransom-less note: *They think I'm you. I mean him. Help.*
2. **Rescue gunfight**, snow and a narrow street; Flint fights from the assay office's ore cart line. This one plays straight: Ironside shoot to kill.

> **FLINT:** Plunkett sends invitations. We send the bill.
> **PERCY:** *(from inside)* I'm NOT HIM! Look at my hands! I've WORKED!

3. Percy, shaking, out in the snow.

```choice
id: st_the_other_cornelius_3.after
prompt: "PERCY: They were going to kill me. For being him. Is that what it's like? Being him?"
witnesses: []
options:
  - key: a
    label: "\"Some days.\""
    tag: half_truth
    line: "CASH: Some days. Most days it's tailors."
    reply:
      - "PERCY: (a weak laugh) You talk like you know him."
      - "CASH: Everybody out here knows him. He's the weather."
    effects: {honor: 1}
  - key: b
    label: "Tell him to quit."
    tag: kind
    line: "CASH: Stop being him, Percy. It's not worth it. Trust me."
    reply:
      - "PERCY: And be who? Percy Dunwoodie of nowhere? (beat) ...I'll think about it. I'll think about it as him."
    effects: {honor: 2, flags_set: [percy_warned]}
```

### Part 4 (`st_the_other_cornelius_4`): Phineas (Ch7)

1. **Grand Terminus.** Percy has an invitation to the Exposition's eve-of-Convention ball, as the heir. Thaddeus's people will be there. So will the agency. Percy wants one last night of it.
2. **Etiquette coaching minigame** (five rounds: seating, toasts, waltz, fish knife, forgetting a bishop's name gracefully). Each correct answer is a `[HABIT CHECK]` in reverse: the player must *choose* the refined option. If `percy_coached`, one round is skipped ("I've been practising the bored face.").
3. **At the ball**, Percy dances with Lady Pennywhistle and is very nearly accepted. Then Grisewood sees him across the room and says, loudly, "That is not Master Cornelius," and then sees Cash and says, more quietly, "*That* is." Percy turns. Looks at Cash. Understands.

```choice
id: st_the_other_cornelius_4.understood
prompt: "PERCY: (very quietly) Phineas. You knew the middle name."
witnesses: []
options:
  - key: a
    label: "\"Keep the name.\""
    tag: kind
    line: "CASH: Keep it a few more hours. I'm not using it yet."
    reply:
      - "PERCY: (straightening his cravat, four-in-hand, perfectly) Then I'll wear it well."
      - "(He becomes a decoy for the rest of the night. Ironside watch the wrong man.)"
    effects: {honor: 2, flags_set: [percy_decoy]}
  - key: b
    label: "\"Go home, Percy.\""
    line: "CASH: Go home. Wherever that is. This place kills people named Harrowgate."
    reply:
      - "PERCY: I don't have a home. That's why I borrowed yours."
      - "(He leaves. On the steps he turns and bows, correctly.)"
    effects: {honor: 1}
```

### Part 5 (`st_the_other_cornelius_5`): Academy of Deportment (Epilogue)

1. **Second Thoughts.** Percy has opened *Dunwoodie's Academy of Deportment* ("Learn to Be Rich in Ten Lessons. Money Not Included."). His students are miners' kids, who are very good at it.
2. He challenges Cash to a duel for "the title of most convincing Harrowgate". Duel with wax bullets in the schoolyard; the students keep score.
3. Ending variants: Chairman: Percy asks to be "Chief Impersonator, for openings you can't be bothered to attend". Cousin/People's Line: "Then I'm the only heir left who wants it." Walk-Out: "Forty million and you *walked*? Teach me that."

```choice
id: st_the_other_cornelius_5.duel
prompt: "(Percy is down to one wax bullet. The children are chanting.)"
witnesses: []
options:
  - key: a
    label: "Let him win."
    tag: kind
    line: "(CASH fires a hair wide.)"
    reply:
      - "PERCY: (hit, then realising he isn't, then realising he won) I'm the most convincing Harrowgate! Children! Bow!"
      - "(Twenty children bow perfectly.)"
    effects: {honor: 2}
  - key: b
    label: "Win."
    line: "(CASH puts wax on Percy's cravat pin.)"
    reply:
      - "PERCY: (delighted anyway) Even your aim is old money."
    effects: {}
```

### Cover / honor
| Event | Honor |
|---|---|
| P1: expose / vouch / pay | +1 / -2 / +1 |
| P2: coach / shrug | 0 / 0 |
| P3: some days / quit | +1 / +2 |
| P4: keep the name / go home | +2 / +1 |
| P5: let him win / win | +2 / 0 |

No gang witnesses; Cover untouched (except: if Pratt is at the Reasonable in P1 he hears "Phineas": tiny slip -2 at camp).

### Rewards
- P1: Voss's ledger page. P2: the agency's apology (collectible copy). P3: Flint's badge, Percy's flask. P4: `percy_decoy` removes one Ironside squad from `ch7_terminus_by_night`. P5: diploma, "Cornelius Harrowgate (Honorary)"; Percy joins the `ep_second_thoughts` crowd.

---

## S03. `st_gone_fishing`: Gone Fishing (3 parts)

| Field | Value |
|---|---|
| Region | Big Lonesome (Coyote Creek), then Hollerhorn (Frozen Tarn), then Mudcat Bayou |
| Stranger | Agent Cuthbert Lark (`chr_cuthbert_lark`), Plunkett National Detective Agency, 58, on his first holiday in twenty-two years |
| Parts | 3: Ch1, Ch4, Ch6 |
| Unlock | after `ch1_cordially_invited` |
| Showcases | fishing minigame, ice fishing, social; one sincere scene |
| Length | 8 to 12 minutes per part |
| Reason to exist | A Plunkett agent who will not see Cash, because he is on leave and the Handbook is very clear about leave. |
| Best laugh | Lark: "I am on leave, sir. To me you are a gentleman with a fishing rod. A *terrible* gentleman with a fishing rod." |

### Part 1 (`st_gone_fishing_1`): Leave of Absence (Ch1)

1. **A dove-grey man in a straw hat** is fishing at a quiet pool on Coyote Creek. Silver lapel pin, open eye. He does not look up.

> **LARK:** I'm on leave.
> **CASH:** *(hand on revolver)* Are you.
> **LARK:** Twenty-two years, no leave. Mrs. Plunkett signed it herself. Handbook, section nine: "An agent on leave shall not pursue, apprehend, invite, or notice." *(beat)* I am not noticing you very hard, Mr. Harrowg— *(He stops. Swallows it.)* Sir.

2. **Fishing minigame.** Lark coaches, and cannot help himself: everything he says is also agency method. "Patience. Never chase. Be where the fish is going to be." Cash's reflexes are perfect; his knot-tying is useless ("Who tied your knots before?" "...A man called Pomfrey.").
3. A Tuttle team rides by on the far bank. Lark, without looking up, raises his hat over his face; Cash has a second to decide.

```choice
id: st_gone_fishing_1.tuttle
prompt: "(A Tuttle team is coming along the far bank. Lark has his hat over his face.)"
witnesses: []
timer_s: 5
default: c
options:
  - key: a
    label: "Hide behind Lark."
    line: "(CASH crouches behind the agent on leave.)"
    reply:
      - "LARK: (not moving) This is highly irregular."
      - "DORCAS: (Agent Dorcas Linnet, calling from the bank) Afternoon, Cuthbert! Seen him?"
      - "LARK: I'm on leave, Dorcas!"
      - "DORCAS: Lucky you! (They ride on.)"
    effects: {flags_set: [lark_shielded]}
  - key: b
    label: "Jump in the creek."
    tag: rough
    line: "(CASH goes into the creek, fully dressed, and holds his breath under the bank.)"
    reply:
      - "LARK: (when he comes up) That will wash out the Scrubbed status, you know. Not that I noticed you had it."
    effects: {flags_set: [scrubbed_cleared]}
  - key: c
    label: "Keep fishing."
    line: "(CASH keeps fishing, hat low, as if he belongs.)"
    reply:
      - "(The agents ride past without a glance. Nobody looks twice at a man fishing next to a Plunkett agent.)"
      - "LARK: (quietly impressed) Hiding in plain sight beside the hunter. Mrs. Plunkett would have liked that."
    effects: {}
```

### Part 2 (`st_gone_fishing_2`): Thin Ice (Ch4)

1. **Frozen Tarn, above Pickaxe.** Lark is ice fishing ("My leave is long. I accrued a great deal."). He has a tent, a stove and a teapot, and is reading the Handbook for pleasure.
2. **Ice-fishing minigame**, then the ice cracks under three men from a rival outfit who want to sell Lark to Ironside ("Plunkett agent'd know where the heir is"). Fistfight on ice: heavy blows crack the ice; Cash can fight dirty (crack it under them) or clean.
3. Lark, unhurt, puts the kettle back on.

```choice
id: st_gone_fishing_2.handbook
prompt: "LARK: Would you like to hear section nine, subsection four? It's about tea."
witnesses: []
options:
  - key: a
    label: "\"Read it.\""
    tag: kind
    line: "CASH: Go on, then."
    reply:
      - "LARK: (reading, with feeling) 'Tea shall be offered to all parties, including the pursued, the escaped, and the unpleasant.'"
      - "CASH: Which am I?"
      - "LARK: I'm on leave, sir. You're a man who likes tea."
    effects: {honor: 1}
  - key: b
    label: "Ask why he never sleeps."
    line: "CASH: Do any of you ever actually sleep?"
    reply:
      - "LARK: (after a long pause) We close our eyes vigilantly. (beat) On leave, I have napped twice. It was the finest hour of my life. Don't tell her."
    effects: {flags_set: [lark_napped]}
```

### Part 3 (`st_gone_fishing_3`): The Last Day of Leave (Ch6)

1. **Cash, exiled, poling a skiff**, finds Lark at a fish camp in the bayou. It's the last day of his leave. Tomorrow he reports back for duty. This part plays mostly straight.

> **LARK:** I heard about the camp. I'm sorry. They're good people, your people. I watched them for a year, before my leave. Nobody steals from the cook. That's rare.
> **CASH:** I lied to all of them.
> **LARK:** I've lied to everyone I've ever met, sir. For the agency. It doesn't make you a liar. It makes you tired.

2. **Night fishing.** One fish fry, two men, no jokes for a minute. Then:

> **LARK:** At midnight my leave ends. At one minute past, I will be obliged to notice you.
> **CASH:** What happens then?
> **LARK:** I'll invite you to the Convention. And you'll say no. And I'll write it down. *(beat)* And then I'll go to bed. It's been a long day.

```choice
id: st_gone_fishing_3.midnight
prompt: "(It's eleven fifty-eight. Lark is checking his watch.)"
witnesses: []
options:
  - key: a
    label: "Stay for the invitation."
    tag: kind
    line: "CASH: Go on. Invite me. I'd like to hear it from a friend."
    reply:
      - "LARK: (midnight; standing, in a voice that is suddenly all agency) Mr. Harrowgate, you are cordially invited."
      - "CASH: No, thank you."
      - "LARK: (writing it down) Declined. Politely. (beat) Good night, sir."
    effects: {honor: 2, flags_set: [lark_invited]}
  - key: b
    label: "Leave at 11:59."
    line: "(CASH stands, touches his hat, and pushes off in the skiff.)"
    reply:
      - "LARK: (watching him go, then the watch) Eleven fifty-nine. (He smiles.) Handsomely done."
    effects: {}
```

### Cover / honor
| Event | Honor |
|---|---|
| P1 all options | 0 |
| P2: read / ask | +1 / 0 |
| P3: invitation / leave | +2 / 0 |

### Rewards
- P1: Lark's spare fly box (fishing upgrade: +10% bite rate). P2: "Handbook, Section Nine" (collectible page). P3: Lark's straw hat; if `lark_invited`, Plunkett capture squads in Ch7 have a 10% chance to contain "Agent Lark, who just wants a word", who lets Cash pass.

---

## S04. `st_the_adequate_derby`: The Adequate Derby

| Field | Value |
|---|---|
| Region | Big Lonesome: the Adequate fairground and the 6 km prairie course around Coyote Bluff |
| Strangers | Wilhelmina "Billie" Strand (`chr_billie_strand`), race promoter, 45, a bullhorn in a person. Digby Kestrel-Hume (`chr_digby_kestrel_hume`), 22, a rich boy from Grand Terminus with a horse bred at the Harrowgate stables. |
| Unlock | after `ch1_horse_sense` |
| Showcases | horse race, horse care, social |
| Length | 12 minutes |
| Reason to exist | Horses as characters, and a rival who knows a Harrowgate horse when he sees one. |
| Best laugh | Digby: "That mare's out of Imperial Consequence's line. I'd know that shine anywhere. My father tried to buy her dam. He was refused. He *cried*." |

1. **The fairground.** Billie is short one rider for the Adequate Derby ("It'll do" painted on the finish banner). Entry $2.

> **BILLIE:** Six riders, six kilometres, no shooting, no lassos, no biting. Last year a horse bit the mayor. The mayor's fine. The horse won.

2. **Digby Kestrel-Hume** walks up to Biscuit, who is muddied as usual, and wipes a finger down her neck. Gold underneath.

> **DIGBY:** Akhal-Teke. Golden. Out of the Harrowgate stables, I'd bet my allowance. Where'd you get her?
> **CASH:** Won her. Cards.
> **DIGBY:** From a *Harrowgate*?
> **CASH:** He was very bad at cards.

3. **Pre-race.** `[HABIT CHECK: refined (check her hooves and girth in the dressage order) / rough (slap her rump and get on) | 0, no witnesses unless Hob came along: -2]`. Hob may come along if `ch1_horse_sense` gave him loyalty +1; he watches the check either way. ("You groom her like a lady's maid, friend.")
4. **The race.** Three laps of the prairie course: creek jump, a fence line, the Bluff switchback. Stamina management matters; Biscuit is faster but Digby's stallion, Exchequer, corners better. Digby rides beautifully and talks the whole time ("Do you hunt? You sit like you hunt.").
5. **The final straight.** Digby's girth strap starts to slip (sabotage by a bettor). Cash notices it at full gallop.

```choice
id: st_the_adequate_derby.girth
prompt: "(Digby's saddle is slipping. Fifty metres to the line. He hasn't noticed.)"
witnesses: []
timer_s: 4
default: a
options:
  - key: a
    label: "Win."
    line: "(CASH rides through for the line.)"
    reply:
      - "(Digby's saddle goes. He hits the turf rolling, unhurt, laughing.)"
      - "DIGBY: (from the grass) Well ridden! You ride like my riding master! He was a beast!"
    effects: {money_usd: 40}
  - key: b
    label: "Warn him."
    tag: kind
    line: "CASH: Your girth! Sit back!"
    reply:
      - "(Digby sits back in time and finishes a length ahead.)"
      - "DIGBY: You gave it away. Why?"
      - "CASH: Good horse. Bad saddle. Wasn't her fault."
    effects: {honor: 3, flags_set: [digby_owes]}
  - key: c
    label: "Grab his bridle."
    tag: refined
    line: "(CASH leans across at the gallop and steadies Exchequer, a polo player's move. They cross the line dead level.)"
    reply:
      - "BILLIE: (through the bullhorn) A DEAD HEAT! I've never had a dead heat! I don't know the rules for a dead heat!"
      - "DIGBY: (staring) That was a polo save. Where does a man learn a polo save?"
      - "CASH: Cattle."
    effects: {honor: 2, money_usd: 20}
```

6. **After.** Billie finds the bettor who cut the girth (Biscuit, unprompted, bites him). Digby gives Cash his card. It has a Grand Terminus address and a crest.

> **DIGBY:** If you ever want to sell her, don't. But if you ever want to *breed* her, my father has a stallion who'd swim the Delta for a mare like that.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check (only if Hob present) | -2 | |
| Win / warn / polo save | | 0 / +3 / +2 |

### Rewards
- Purse $40 (win) or $20 (dead heat); the Adequate Derby ribbon (Biscuit wears it; Cover: a ribboned horse at camp is a tiny slip -2 unless you say she "won it at a county fair", which is true).
- `digby_owes`: Digby's father's stallion, **Exchequer's Sire**, is available as a breeding partner at Sweetbriar Stud from Ch2 (horse agent: add as a Thoroughbred stud, high speed genes).
- Repeatable: the Derby runs every in-game Sunday; Billie's bullhorn lines rotate.

---

## S05. `st_not_far_now`: Not Far Now

| Field | Value |
|---|---|
| Region | Big Lonesome: Not Far Now, a ghost hamlet on the old H.T. stage road, 9 km south of Adequate |
| Stranger | Reverend Obadiah Fisk (`chr_obadiah_fisk`), 70, circuit preacher, building a church in a town with no people |
| Unlock | Ch1, after `ch1_wages_of_sin` |
| Showcases | carpentry minigame, defence gunfight, a sincere ending |
| Length | 12 to 15 minutes |
| Reason to exist | The chapter's straight beat in the open world: a town the railroad passed by, and one old man who won't. |
| Best laugh | Obadiah: "The Lord said build it and they will come. He did not say *when*. He's very relaxed about schedules. Unlike the railroad." |

1. **Not Far Now.** Twelve empty buildings. The H.T. branch line was surveyed to run here in 1879 and then went 20 km east instead. One old man is on a ladder, shingling a steeple.

> **OBADIAH:** Hand me that bundle, son. No, the other. That's a hymnal. Easy mistake.
> **CASH:** Who's it for?
> **OBADIAH:** Whoever comes.
> **CASH:** Nobody's coming. The railroad went east.
> **OBADIAH:** The railroad's not the only thing that comes.

2. **Help him finish the steeple** (carpentry minigame, three stages: shingles, the bell frame, the weathervane). Obadiah talks while you work: the town had 300 people; a schoolhouse; a band. He doesn't blame anyone. "Railroads go where the money is. Churches go where it isn't."
3. **Bandits.** A gang of six road agents hole up in the empty saloon across the street: Not Far Now is a perfect hideout because nobody comes. They want the old man gone. Gunfight down the empty street; Obadiah rings the half-hung bell during the fight, steadily, and won't stop.
   - Barks: **ROAD AGENT:** "Shut that bell up!" / "He's in the schoolhouse! Go round the back!" / **OBADIAH** *(ringing)*: "I'm not stopping, son. Shoot faster."
4. **After.** The bell is up. Obadiah sits on the church step.

```choice
id: st_not_far_now.who_comes
prompt: "OBADIAH: You want to come in? First service. Congregation of one. Two, if you like."
witnesses: []
options:
  - key: a
    label: "Go in."
    tag: kind
    line: "CASH: I'll come in."
    reply:
      - "(Inside: six pews, one lamp. OBADIAH reads a short psalm. CASH sits in the back row, out of habit, like Deacon.)"
      - "OBADIAH: (closing the book) That reminds me. A man sat in the back row of my church in Big Lonesome once. Railroad man. Laid track. Came every Sunday till his back went."
      - "CASH: (quietly) I know him."
      - "OBADIAH: Tell him the back row's still his."
    effects: {honor: 3, flags_set: [obadiah_message_for_deacon]}
  - key: b
    label: "Fund the church."
    tag: refined
    line: "(CASH presses a wad of notes into the collection box. Too many.)"
    reply:
      - "OBADIAH: (looking at the money, then at him, for a long time) That's a very rich man's tithe, son."
      - "CASH: I'm not rich."
      - "OBADIAH: No. I can see that. You're something else."
    effects: {honor: 2, money_usd: -50}
  - key: c
    label: "\"Nobody's coming.\""
    line: "CASH: Nobody's coming, Reverend."
    reply:
      - "OBADIAH: You came."
    effects: {}
```

5. If `obadiah_message_for_deacon` is set, a new camp line plays for Deacon the next night: **DEACON:** "Obadiah Fisk. Still building, is he?" *(He laughs, quietly, for a long time.)* "Back row." Deacon loyalty +1.

### Cover / honor
| Event | Honor |
|---|---|
| Finish the steeple | +1 |
| Go in / fund / "nobody's coming" | +3 / +2 / 0 |

### Rewards
- Obadiah's hymnal (collectible); the bell of Not Far Now rings when Cash rides past (ambient, permanent).
- Not Far Now becomes a fast-travel point and a stash location.
- **Over time** (world agent): after each chapter, one building in Not Far Now gains a family. By the epilogue, the town has twelve households and a sign: NOT FAR NOW. POP. 41. WE CAME.

---

## S06. `st_honest_naming`: Honest Naming (3 parts)

| Field | Value |
|---|---|
| Region | Big Lonesome, then the Whisperpines, then the Scorch |
| Stranger | Septimus Hale (`chr_septimus_hale`), 52, Territory Survey Office, Department of Names, carrying a map with forty blank spaces |
| Parts | 3: Ch1, Ch3, Ch5 |
| Unlock | after `ch1_overdressed` |
| Showcases | exploration, landmark discovery, a puzzle, one sincere scene |
| Length | 10 to 15 minutes per part |
| Reason to exist | Explains the Territory's naming habit with a straight face and lets the player name things. Also a slow-burning Harrowgate joke. |
| Best laugh | Septimus, reading his own rules: "Rule one: a name must be honest. Rule two: a name must be modest. Rule three: no place may be named after a Harrowgate. Rule three was added in 1871 after the incident." |

### Part 1 (`st_honest_naming_1`): Forty Blanks (Ch1)

1. **A surveyor's tripod on a rise** north of Adequate. Septimus has to name every unnamed landmark in Big Lonesome by Friday or the Territory Assembly will let the H.T. name them instead.

> **SEPTIMUS:** The H.T. names things after itself, you see. Harrowgate Falls. Harrowgate Bluff. Harrowgate Second Bluff. We had to stop them. There's a Mount Cornelius up north. It's a very ordinary hill.
> **CASH:** *(stiffly)* It's a fine hill.
> **SEPTIMUS:** It's a *hill*.

2. **Find three landmarks** marked on his map as blanks: a crooked rock, a dry waterfall, a lone cottonwood. Ride to each and describe it (the game offers three honest names; the player picks). Each named place appears on the world map with the player's name.
   - Rock: "Leaning Somewhat", "Fair Enough Rock", "The Disappointed Elbow".
   - Dry fall: "Used To", "Not Lately", "Was Once Wet".
   - Cottonwood: "Shade, Mostly", "The Only One", "Good Enough Tree".
3. **The cottonwood** is near Thorne's Crossing. At the cottonwood, Septimus checks the old H.T. survey. This beat plays straight.

> **SEPTIMUS:** Says here the branch line was meant to bend round this tree. Somebody crossed the bend out. Initials T.H. *(He looks at the tracks, straight through where the bend was.)* Huh. They didn't move a thing.

```choice
id: st_honest_naming_1.cottonwood
prompt: "SEPTIMUS: Well. What do we call it?"
witnesses: []
options:
  - key: a
    label: "\"The Only One.\""
    line: "CASH: The Only One."
    reply:
      - "SEPTIMUS: (writing) Honest. Modest. Sad. That's three for three."
    effects: {flags_set: [named_the_only_one]}
  - key: b
    label: "\"Thorne's Cottonwood.\""
    tag: kind
    line: "CASH: It's Thorne's. Call it Thorne's Cottonwood."
    reply:
      - "SEPTIMUS: Rules say no people's names. (He looks at the tracks again. Writes it anyway.) I'll say it was a clerical error."
    effects: {honor: 2, flags_set: [named_thornes_cottonwood]}
```
If `named_thornes_cottonwood`, the Captain finds it on a new Territory map in Ch3 and says nothing for a whole scene. Then: "Who did that?" Nobody knows. Captain loyalty +1.

### Part 2 (`st_honest_naming_2`): The Tallest Tree (Ch3)

1. Septimus is in the Whisperpines, trying to name the tallest tree in the Territory before an H.T. timber agent brands it "The Harrowgate Giant". He can't climb. Cash climbs (traversal: 90 m of branches, wind sway, one squirrel that is extremely territorial).
2. At the top, Cash can see Harrowgate Hall's chimneys 60 km away in the Buttermilk haze. `[HABIT CHECK: refined (point out the Hall's east wing, "that's the library") / rough (spit) | 0, no witnesses]`. If refined, Septimus, below, through his telescope: "You know the *wings*?"
3. The timber agent arrives with a brand.

```choice
id: st_honest_naming_2.brand
prompt: "TIMBER AGENT: By order of the H.T., this tree is the Harrowgate Giant."
witnesses: []
options:
  - key: a
    label: "Shoot the brand out of his hand."
    line: "(One shot. The iron spins into the ferns.)"
    reply:
      - "TIMBER AGENT: That's company property!"
      - "CASH: So's the tree, apparently. Name it something honest, Mr. Hale."
      - "SEPTIMUS: (shakily) 'Tall'. Just 'Tall'."
    effects: {honor: 1}
  - key: b
    label: "Pull rank. Badly."
    tag: refined
    line: "CASH: I have it on good authority the family would hate that. They find the trees vulgar."
    reply:
      - "TIMBER AGENT: (uncertain) On whose authority?"
      - "CASH: The family's."
      - "(He leaves, troubled, to send a telegram that will confuse three offices.)"
    effects: {flags_set: [confused_three_offices]}
```

### Part 3 (`st_honest_naming_3`): Harrowgate's Folly (Ch5)

1. The Scorch. Septimus has one blank left: a canyon so big it's the edge of the map. He wants to name it "Harrowgate's Folly", the only exception to Rule Three, because the H.T. tried to bridge it in 1871 and the bridge is still down there. ("The incident.")
2. **Ride the canyon rim** to the old bridge pier; climb down to the wreck. In the wreck: a brass plaque, CORNELIUS HARROWGATE II, FIRST SPAN. Cash's grandfather.

```choice
id: st_honest_naming_3.folly
prompt: "SEPTIMUS: Harrowgate's Folly. It's honest. Is it modest?"
witnesses: []
options:
  - key: a
    label: "\"It's honest.\""
    line: "CASH: It's honest. Call it that."
    reply:
      - "SEPTIMUS: (writing it, the last blank on his map filled) Forty for forty. (beat) You looked at that plaque a long time."
      - "CASH: Long way down for one man's idea."
    effects: {flags_set: [named_harrowgates_folly]}
  - key: b
    label: "\"Call it Second Try.\""
    tag: kind
    line: "CASH: Call it Second Try. Somebody'll bridge it right one day."
    reply:
      - "SEPTIMUS: That's not honest. (beat) It's hopeful. The rules don't cover hopeful. (He writes it anyway.)"
    effects: {honor: 2, flags_set: [named_second_try]}
```

3. Septimus gives Cash the finished map. In the margin, beside Mount Cornelius, someone has written in an old hand: *It's a fine hill. C.H. III.*

### Cover / honor
| Event | Honor |
|---|---|
| P1: Thorne's Cottonwood | +2 |
| P2: shoot the brand / pull rank | +1 / 0 |
| P3: Second Try | +2 |

### Rewards
- Each named landmark appears on the world map under the player's chosen name (world agent: 7 authored landmarks with 3 name variants each).
- P3: **Septimus's Map** (fills in the map's fog in all regions; points of interest revealed) and the brass plaque (heirloom: Disaster -20 if found in Cash's things before the reveal; Cash should stash it).

---

## S07. `st_minnow`: Minnow

| Field | Value |
|---|---|
| Region | Big Lonesome: Adequate, then the dry wash south of town |
| Stranger | Orrin "Minnow" Birch (`chr_minnow_birch`), 16, who wants to be the fastest gun in Big Lonesome and is the slowest |
| Unlock | after `ch1_bottles_and_manners` |
| Showcases | duel tutorial-lite, shooting lessons, a small sincere beat |
| Length | 10 minutes |
| Reason to exist | A kid who wants to be Cash. Cash teaches him the only way he knows: like a fencing master. |
| Best laugh | Cash: "The elbow is a gentleman." Minnow: "My elbow's a *what*?" |

1. **Main Street, Adequate.** A boy in a too-big hat challenges Cash to a duel at noon. It's 10:40.

> **MINNOW:** You're Cash Calloway. I'm gonna be the man who beat Cash Calloway.
> **CASH:** Wouldn't you rather be the man who had a nice lunch?
> **MINNOW:** I'm Minnow Birch. They call me Minnow 'cause I'm fast in the water. On land I'm working on it.

2. **Before noon**, Cash can (a) wait, (b) give him a lesson behind the livery. In the lesson, Cash teaches the way he was taught: Fontcourt's voice bleeds through his own. Shooting-range minigame on bottles; every hint is a fencing maxim.

> **CASH:** Breathe out. A gentleman fires on the exhale.
> **MINNOW:** I ain't a gentleman.
> **CASH:** Neither's the bottle. Exhale anyway.

3. **Noon.** Duel (duel system, simplified). Minnow draws in 1.4 s; Cash can draw in 0.4.

```choice
id: st_minnow.noon
prompt: "(High noon, roughly. MINNOW's hand is shaking over his holster.)"
witnesses: []
options:
  - key: a
    label: "Shoot the hat off."
    tag: kind
    line: "(CASH draws and puts a hole in the brim of Minnow's hat before the boy clears leather.)"
    reply:
      - "MINNOW: (looking at the hat) ...I'm gonna keep this forever."
      - "CASH: Put it on. Go home. Practise. Come find me when you're slower than me by less."
    effects: {honor: 2, flags_set: [minnow_hat]}
  - key: b
    label: "Let him win."
    line: "(CASH draws a deliberate half-second late and fires into the dirt. MINNOW fires into the sky.)"
    reply:
      - "MINNOW: I BEAT CASH CALLOWAY!"
      - "(A small crowd cheers. Sheriff Fitch fines Minnow 25 cents for discharging a firearm into the sky, which is an ordinance.)"
      - "CASH: (quietly) Don't tell anyone how."
    effects: {honor: 1, flags_set: [minnow_legend]}
  - key: c
    label: "Walk away."
    line: "CASH: Not today, Minnow. (He turns his back and walks.)"
    reply:
      - "MINNOW: You can't turn your back on a duel!"
      - "CASH: (not turning) Watch me. It's the hardest thing I know how to do."
    effects: {honor: 1}
```

4. **Coda** (next visit to Adequate): Minnow has a job at Crump's Livery. If `minnow_legend`, he's telling the story wrong in the saloon, and it's getting bigger. If `minnow_hat`, he wears the holed hat and tips it to Cash every time.

### Optional and ambient lines
- **MINNOW** *(practising alone behind the livery, if Cash passes later)*: "Exhale. Elbow's a gentleman. Elbow's a gentleman. I don't know what that MEANS."
- **CRUMP** *(at the livery)*: "Boy's been drawing on my fence posts since sunup. Shot three of 'em. Fence posts never had it coming."
- **SHERIFF FITCH** *(if `minnow_legend`)*: "Discharging a firearm into the sky. Ordinance nine. The sky's municipal property."

### Cover / honor
| Event | Honor |
|---|---|
| Give the lesson | +1 |
| Hat / let him win / walk away | +2 / +1 / +1 |

### Rewards
- Duel practice unlocked early (Minnow will duel with wax rounds any time, as a training dummy that gets slightly faster each chapter).
- If `minnow_legend`: a dime novel page (Opaline's next instalment: "CASH CALLOWAY BESTED BY A CHILD"). Cover +3 at camp ("Even I couldn't make that up," says Pratt).
# BUTTERMILK VALLEY (Chapter 2 onward)

---

## S08. `st_the_overnight`: The Overnight (3 parts)

| Field | Value |
|---|---|
| Region | Buttermilk Valley (Humble Pie), then the Whisperpines (Splinter), then Grand Terminus |
| Stranger | Mrs. Agatha Pennock (`chr_agatha_pennock`), 66, retired head laundress of Harrowgate Hall; now runs Pennock's Wash House, Humble Pie |
| Parts | 3: Ch2, Ch3, Ch7 |
| Unlock | after `ch2_humble_pie` |
| Showcases | social, laundry minigame, stealth delivery, a courtroom choice |
| Length | 8 to 14 minutes per part |
| Reason to exist | The retired Hall servant. Cash thinks laundry happens overnight. It did. It was her. |
| Best laugh | Agatha: "Thirty years, Master Cornelius, you put a shirt on a chair at night and in the morning it was clean. Who did you think did that?" Cash: "...The morning?" |

### Part 1 (`st_the_overnight_1`): A Shirt on a Chair (Ch2)

1. **Pennock's Wash House.** Dee has sent Cash and Pip with the camp laundry (a sack, damp, profound). A small woman with forearms like hawsers takes the sack, takes one shirt out, and holds it up to the light.
2. `[HABIT CHECK: refined (hand her the shirt folded, collar up, and turn to leave without paying, as if it will simply happen) / rough (dump the sack on the counter) | -2, witness chr_pip]`

> **AGATHA:** *(not looking at him; at the shirt)* Size sixteen collar. Left cuff frayed from a rein. Somebody's taught himself to sew a button and made a dog's breakfast of it. *(She looks up.)* Oh, my word.
> **CASH:** *(low)* Mrs. Pennock.
> **AGATHA:** *(very low)* Master Cornelius.
> **PIP:** What'd she say?

```choice
id: st_the_overnight_1.pip
prompt: "PIP: Do you know her, Cash?"
witnesses: [chr_pip]
timer_s: 6
default: b
options:
  - key: a
    label: "Blame the laundry."
    tag: blame
    line: "CASH: She knows the smell. Every laundress in the Territory knows Dee's stew."
    reply:
      - "AGATHA: (instantly, beautifully) Onions and regret. Unmistakable."
      - "PIP: (nodding) That IS what it smells like."
    effects: {cover: 5}
  - key: b
    label: "Deflect."
    tag: deflect
    line: "CASH: Pip. Go and buy us a peppermint stick."
    reply:
      - "PIP: With what?"
      - "(CASH hands him a coin. It is a five-dollar gold piece.)"
      - "PIP: (staring at it) I'm gonna buy the STORE."
    effects: {cover: -2, money_usd: -5}
  - key: c
    label: "Half-truth."
    tag: half_truth
    line: "CASH: She used to do my mother's washing."
    reply:
      - "PIP: Your MA had a WASHERWOMAN?"
      - "AGATHA: (smoothly) I washed for everybody on the Hall road, dear. Farmers' wives. Tinkers. His mother was a tinker."
      - "PIP: (deeply impressed) A tinker."
    effects: {cover: 5}
```

3. When Pip is out of earshot, Agatha folds the shirts with frightening speed and says the thing she's waited six years to say:

> **AGATHA:** Your mother cried for a month. Then she laughed for a week. Then she took up the circus rings again, in the long gallery, at night. I saw her. I never said. *(She hands him the stack.)* Your collars are a disgrace. Come back Thursday. I'll show you.

### Part 2 (`st_the_overnight_2`): Thursday (Ch3)

1. Agatha has taken the laundry contract at the Splinter company mill ("Good wages. Terrible starch."). She keeps her promise: she teaches Cash to wash a shirt in the river.
2. **Laundry minigame** (four stages: soak, scrub on the board with rhythm prompts, wring, hang). Cash is bad. Then he gets good. The comedy is that he is *proud* of it, the way he's never been proud of anything his name did.

> **CASH:** *(holding up a clean shirt, quietly amazed)* I did that.
> **AGATHA:** You did. Thirty years late. Do the next one.

3. **Company men** come to collect Agatha's wages back as "scrip deductions". She won't pay.

```choice
id: st_the_overnight_2.scrip
prompt: "COMPANY MAN: Board, soap, use of river. Comes to all of it, Mrs. Pennock."
witnesses: []
options:
  - key: a
    label: "Laundry paddle."
    tag: rough
    line: "(CASH picks up the wooden laundry paddle.)"
    reply:
      - "(Brief fistfight with paddle. The company men end up in the river. Agatha hands Cash a bar of soap for them.)"
      - "AGATHA: Give them that. They'll need it."
    effects: {honor: 1}
  - key: b
    label: "\"Use of the river?\""
    tag: refined
    line: "CASH: The river runs through Territory land, not company land. Article four of the Splinter lease. You can't charge for water you don't own."
    reply:
      - "COMPANY MAN: (blinking) How'd a cowboy know the lease?"
      - "AGATHA: He reads. I taught him. On Thursdays."
    effects: {honor: 1, flags_set: [agatha_wages_saved]}
```

### Part 3 (`st_the_overnight_3`): The Witness (Ch7)

1. **Grand Terminus.** Agatha has been subpoenaed by Thaddeus's lawyers for `ch7_the_courthouse`: to swear that the outlaw "Cash Calloway" is Cornelius Harrowgate IV, so the felony counts attach to the heir (Article XII). She sends Cash a note via a laundry bundle: *They want me to say it. Tell me what to say.*
2. **Reach her** at her niece's boarding house in the Delta tenements without being seen by Ironside watchers (stealth through washing lines strung across alleys; the washing hides you, and you can cut a line to drop sheets on a watcher).
3. **The choice.**

```choice
id: st_the_overnight_3.testimony
prompt: "AGATHA: I've never lied under oath. I've never lied to you either. What do I say?"
witnesses: []
options:
  - key: a
    label: "\"Tell the truth.\""
    tag: kind
    line: "CASH: Tell them the truth, Mrs. Pennock. All of it. Including the collars."
    reply:
      - "AGATHA: (a long look) The truth is you were a sweet boy who never once said thank you for a clean shirt."
      - "CASH: Thank you for the clean shirts."
      - "AGATHA: (eyes wet, brisk) Thirty years late. I'll tell them that too."
    effects: {honor: 4, flags_set: [agatha_testifies_true]}
  - key: b
    label: "\"Say you don't know me.\""
    line: "CASH: Say you've never seen me before in your life."
    reply:
      - "AGATHA: (folding her hands) Then I'll lie. For you. Once. (beat) Don't make it twice."
    effects: {honor: -2, flags_set: [agatha_lies]}
  - key: c
    label: "\"Don't go.\""
    line: "CASH: Don't go at all. Take the evening train to your sister's. I'll pay."
    reply:
      - "AGATHA: And let your uncle's lawyers say I ran? (beat) No. I'll go. I'll just be very, very slow getting there."
    effects: {honor: 1, flags_set: [agatha_delays]}
```

4. **Effects in `ch7_the_courthouse`** (mission writers: hook these): `agatha_testifies_true` gives the defence a sympathetic witness who also identifies Ironside's man as the one who burned the Applejack camp (honor-based bonus to the hearing). `agatha_lies` removes one identification but Bligh notices ("She's lying, and she's eighty, and I don't care."). `agatha_delays` buys 20 minutes on the in-mission clock.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| P1 Habit Check (refined, Pip present) | -2 | |
| P1: blame the stew / peppermint / tinker mother | +5 / -2 / +5 | |
| P2: paddle / lease | | +1 / +1 |
| P3: truth / lie / delay | | +4 / -2 / +1 |

### Rewards
- P1: clean camp laundry (camp morale +1 day). P2: **Washing** becomes a camp action Cash can perform (clears the Scrubbed status' smell component without a river bath; +1 Cover "roughing it" the first time each chapter he does the gang's laundry). P3: Agatha's laundry mark (collectible), courthouse modifiers above.

---

## S09. `st_best_in_show`: Best in Show

| Field | Value |
|---|---|
| Region | Buttermilk Valley: Humble Pie town green, during the Harvest Fair |
| Strangers | Mrs. Lavinia Thrupp (`chr_lavinia_thrupp`), fair secretary, 58, who has lost her pie judge. Hattie Bloom (`chr_hattie_bloom`), widow, entrant no. 7. Mrs. Cordelia Haskett (`chr_cordelia_haskett`), entrant no. 3, winner nine years running, terrifying. |
| Unlock | after `ch2_humble_pie` |
| Showcases | tasting minigame, social, a short brawl |
| Length | 10 minutes |
| Reason to exist | Cash's palate is the most dangerous thing about him. Here it's an asset. Then it isn't. |
| Best laugh | Cash, tasting: "Bramley, not Pippin. Picked Tuesday. Too much nutmeg to hide that the lard was off. This is a pie with a secret." Cordelia: "Who told you about the lard?" |

1. **The judge's table.** The pie judge has fainted (heat; also nine pies). Lavinia grabs the nearest man who "looks like he has opinions about food". Goldie is with Cash (she came for the fireworks).

> **LAVINIA:** You. You've got a face like a man who's sent soup back.
> **CASH:** I've never sent soup back.
> **GOLDIE:** He has. He's done it to Dee. With his *eyes*.

2. **Tasting minigame.** Nine pies. For each, the player picks one of three verdicts Cash could say: plain ("Good pie."), rough ("Ate it.") or refined (an exact, devastating tasting note). Refined notes score accuracy points for the judging but each is `[HABIT CHECK: refined / rough | -2, witness chr_goldie]`. Goldie keeps count out loud: "That's four words I've never heard you say."
3. **The top two.** Cordelia Haskett's lattice-top is technically perfect. Hattie Bloom's is lopsided, honest and very good. Hattie's late husband grew the apples. The $20 prize would pay her winter.

```choice
id: st_best_in_show.verdict
prompt: "LAVINIA: Well? First prize?"
witnesses: [chr_goldie]
options:
  - key: a
    label: "Cordelia. It's better."
    line: "CASH: Number three. It's the better pie."
    reply:
      - "CORDELIA: (not even surprised) Ten years."
      - "HATTIE: (smiling, really) It is the better pie. Herbert would've said so."
    effects: {flags_set: [cordelia_tenth]}
  - key: b
    label: "Hattie. It's honest."
    tag: kind
    line: "CASH: Number seven. It's not the best-made. It's the best pie."
    reply:
      - "CORDELIA: (very quietly) That's not a judging criterion."
      - "CASH: It is now."
      - "GOLDIE: (whooping) He said CRITERION too! Somebody count!"
    effects: {honor: 2, cover: -2, flags_set: [hattie_wins]}
  - key: c
    label: "Explain the lard."
    tag: refined
    line: "CASH: Number three would win, except the lard's off and she's hidden it with nutmeg. Disqualified. Number seven."
    reply:
      - "CORDELIA: (rising, slowly, like weather) Who. Told. You. About. The. Lard."
      - "(Cordelia's three sons step forward. Brawl. Cash may not shoot.)"
    effects: {honor: 1, cover: -5, flags_set: [hattie_wins, pie_brawl]}
    goto: brawl
```

4. **brawl** (if c): fistfight with the Haskett sons among the trestle tables; every table you hit ruins one category (preserves, gourds, the Quilt Tent). Lavinia narrates through a cone: "NOT THE QUILTS." Goldie joins in, cheerfully. After it, Cordelia, sitting in a ruined marrow display, says the honest thing: "Nobody's ever tasted it before. Ten years. They all just said 'lovely'."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Each refined tasting note (Goldie present) | -2 | |
| Cordelia / Hattie / lard | 0 / -2 / -5 | 0 / +2 / +1 |
| Brawl (non-lethal) | +2 (Goldie: "He fights like a farmhand. I take it all back.") | |

### Rewards
- Judge's rosette (trinket). Hattie gives Cash a whole pie if she wins (camp: Dee is offended for a day, then steals the recipe).
- If `cordelia_tenth`, Cordelia sends a pie to the Applejack camp "for the man with the tongue". It is perfect. The lard is fresh.
- Fair repeatable: judge preserves, livestock or "Most Honest Marrow" on later fair days (pool of 10 tasting notes per category).

---

## S10. `st_the_fish_fork`: The Fish Fork (4 parts)

| Field | Value |
|---|---|
| Region | Buttermilk Valley (Humble Pie), then the Whisperpines, the Scorch, and Second Thoughts |
| Strangers | Lucinda Quarrington-Orme, "Lou Orme" (`chr_lucinda_orme`), 27, runaway heiress to the Quarrington canning fortune, working as a fry cook. Mr. Bertram Sleepwell (`chr_bertram_sleepwell`), principal of the Sleepwell Inquiry Bureau ("We Nap Responsibly"). |
| Parts | 4: Ch2, Ch3, Ch5, Epilogue |
| Unlock | after `ch2_greener_pastures` |
| Showcases | social, a chase, stealth, a picnic gunfight, a sincere conversation |
| Length | 10 to 15 minutes per part |
| Reason to exist | The fellow runaway rich kid: the only person in the Territory who understands Cash exactly, and is a little better at it. |
| Best laugh | Lou, watching Cash fail to count change: "Oh, you poor thing. You're *new*." |

### Part 1 (`st_the_fish_fork_1`): Test (Ch2)

1. **The Humble Pie Lunch Counter.** Cash orders eggs. The cook puts down a plate and, without either of them noticing, two forks: a dinner fork and a fish fork. Cash uses the right one. The cook watches him do it.

> **LOU:** Nobody in this county has ever used that fork. I put it out as a test. Every day for a year.
> **CASH:** What's it for?
> **LOU:** *(leaning on the counter)* You just *told* me what it's for.

2. She knows. He knows she knows. Then he notices her: the way she wipes the counter in neat semicircles, like a footman; the French on her recipe cards. She's Lucinda Quarrington-Orme, of Quarrington's Peaches. Her family's agency is after her too, a cheaper one.
3. **Sleepwell arrives**: a portly man in a checked suit, with two operatives who are visibly asleep on their feet. "We Nap Responsibly."

```choice
id: st_the_fish_fork_1.sleepwell
prompt: "SLEEPWELL: Miss Quarrington-Orme, your father requests your return. He's very cross. He's had to open his own tins."
witnesses: []
options:
  - key: a
    label: "\"She's my wife.\""
    tag: half_truth
    line: "CASH: That's Mrs. Calloway. We're very happy. We eat eggs."
    reply:
      - "LOU: (without missing a beat) Every day. He's mad for eggs."
      - "SLEEPWELL: (consulting a very short file) ...Our file doesn't cover marriage. (yawns) I'll need to write to head office."
    effects: {flags_set: [lou_fake_married]}
  - key: b
    label: "Run out the back."
    tag: rough
    line: "CASH: Kitchen door. Now."
    reply:
      - "(Short chase through the backyards of Humble Pie. Sleepwell's operatives stop to rest twice.)"
      - "LOU: (laughing, breathless, behind a hay rick) Is yours this slow?"
      - "CASH: Mine have never been slow in their lives."
    effects: {}
  - key: c
    label: "Out-polite him."
    tag: refined
    line: "CASH: Mr. Sleepwell. Would you care for coffee? Sit. Your men look exhausted."
    reply:
      - "SLEEPWELL: (sitting, moved) Nobody ever offers us coffee."
      - "(By the time he finishes it, Lou is two counties away.)"
    effects: {honor: 1}
```

### Part 2 (`st_the_fish_fork_2`): A Week Off (Ch3)

1. Lou turns up at the edge of Sawdust Hollow with a picnic basket ("I've had a week off. I don't know how to have a week off. Show me."). They compare notes: things they didn't know at 24. Lou didn't know eggs came from chickens ("I thought they came from *Tuesdays*"). Cash didn't know you had to *ask* for the bill.
2. **Pratt stumbles on them** mid-picnic. Lou has brought a silver cake knife.

```choice
id: st_the_fish_fork_2.pratt
prompt: "PRATT: Cash. Who is this, and why does she have a cake knife with a crest on it?"
witnesses: [chr_pratt]
timer_s: 6
default: b
options:
  - key: a
    label: "Blame her."
    tag: blame
    line: "CASH: She robbed a hotel. I'm interrogating her."
    reply:
      - "LOU: (handing Pratt the knife, theatrically ashamed) I've a weakness for silver."
      - "PRATT: (delighted) A fellow professional! Madam. Quid pro quo vadis."
    effects: {cover: 5}
  - key: b
    label: "Deflect: offer Pratt cake."
    tag: deflect
    line: "CASH: Cake, Pratt?"
    reply:
      - "PRATT: (taking cake, eyes narrowing, chewing) ...This cake is very good. That's suspicious in itself."
    effects: {}
  - key: c
    label: "Lou does the talking."
    line: "(CASH looks at Lou.)"
    reply:
      - "LOU: (in a perfect hill-country accent) I'm his cousin Lulu from Second Thoughts. We're poor. Look at my hands."
      - "PRATT: (looking at her hands) ...These are lovely hands."
      - "LOU: Poor but moisturised."
    effects: {cover: -2}
```

### Part 3 (`st_the_fish_fork_3`): The Wrong Agency (Ch5)

1. **The Scorch.** Sleepwell has hired real muscle (bounty hunters) because head office ran out of patience. They've cornered Lou at a dry wash. Cash arrives as the bounty hunters open fire: this is a real gunfight, and Sleepwell is horrified ("I said *gently*! I wrote *gently* in the contract!").
2. **Gunfight**; Sleepwell hides behind Cash. At the end, Sleepwell resigns on the spot ("This isn't napping responsibly. This is irresponsible waking.").
3. Lou, rattled, by the fire.

> **LOU:** Mine sends checked suits and sleepy men. Yours sends what?
> **CASH:** String quartets. A rail car. A man who irons my shirts while I'm unconscious.
> **LOU:** *(a long pause)* That sounds lovely, actually.
> **CASH:** It's the worst thing that's ever happened to me.
> **LOU:** That's the point. That's what they *do*. They make it lovely so you can't explain why you ran.

```choice
id: st_the_fish_fork_3.fire
prompt: "LOU: Why did you run? Really?"
witnesses: []
options:
  - key: a
    label: "\"To have fun.\""
    line: "CASH: Because I wanted to have fun before I died. And the board meets on Tuesdays."
    reply:
      - "LOU: (laughing) That's the most honest thing a rich man's ever said to me."
    effects: {}
  - key: b
    label: "\"To be wanted.\""
    tag: kind
    line: "CASH: Because out here somebody needs me for something that isn't my signature."
    reply:
      - "LOU: (quiet) Mm. (beat) Do they know?"
      - "CASH: No."
      - "LOU: Then they need someone you made up. Careful, Cornelius. I made one up too. She's very tired."
    effects: {honor: 2, flags_set: [lou_warning]}
```

### Part 4 (`st_the_fish_fork_4`): The Lunch Counter (Epilogue)

1. **Second Thoughts.** Lou has opened her own lunch counter. Two forks with every plate. She has written to her father; he wrote back one line ("COME HOME OR DON'T. SEND RECIPE FOR THE EGGS.").
2. Ending variants (2 to 4 lines each): Chairman: "You went home. How is it?" "Lovely. That's the problem." / Cousin, People's Line: "You gave it away? To someone *competent*? Cornelius, that's the most romantic thing I've ever heard." / Walk-Out: "Still running?" "Walking, now. It's slower. I see more."

```choice
id: st_the_fish_fork_4.forks
prompt: "LOU: (putting down a plate and two forks) Test."
witnesses: []
options:
  - key: a
    label: "Use the fish fork."
    tag: refined
    line: "(CASH uses the fish fork on the eggs, deliberately, wrong, and grins.)"
    reply:
      - "LOU: (delighted) Oh, you've been practising being bad at it."
    effects: {}
  - key: b
    label: "Eat with your hands."
    tag: rough
    line: "(CASH picks up the toast and eats with his fingers.)"
    reply:
      - "LOU: Show-off."
    effects: {}
```

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| P1: wife / run / coffee | | 0 / 0 / +1 |
| P2: blame / cake / cousin Lulu (Pratt present) | +5 / 0 / -2 | |
| P3: to be wanted | | +2 |

### Rewards
- P1: Lou's recipe for "Eggs Quarrington" (cooking recipe; +stamina). P2: the crested cake knife (heirloom item, not Cash's family: safe to keep, a decoy if found: Cover +10 once, "Not my crest, look"). P3: Sleepwell's resignation letter (collectible); Sleepwell appears in Ch7 as an informant who naps near Ironside posts and overhears things. P4: lunch counter becomes a Second Thoughts food vendor.

---

## S11. `st_the_note_comes_due`: The Note Comes Due

| Field | Value |
|---|---|
| Region | Buttermilk Valley: Kettering Orchard, on the Hall road 3 km below Harrowgate Hall |
| Strangers | Mae Kettering (`chr_mae_kettering`), 38, widowed orchardist. Edmund Wise (`chr_edmund_wise`), 30, junior clerk of the Harrowgate Savings & Trust, who hates his job |
| Unlock | after `ch2_the_stud_book` |
| Showcases | cider press minigame, a coach robbery, a moral choice (sincere) |
| Length | 12 minutes |
| Reason to exist | The Consolidation's phase two arriving early, at a farm Cash rode past as a child. Played straight, with Lettie along. |
| Best laugh | Edmund, handing over the notice: "I'm so sorry. I'm told to say 'it's just business'. I've never known what that means. It seems to mean me." |

1. **Kettering Orchard.** Lettie and Cash stop to water the horses. Mae is pressing cider alone; her hired men left when they heard the bank was coming. The note is due Friday: $180.

> **MAE:** My husband planted the first row the year the railroad came. Said if the train ever stopped here we'd sell cider to the passengers. It never stopped here.
> **LETTIE:** Trains don't stop for people like us.
> **CASH:** *(looking at the line, 400 m off)* It used to. There was a halt. Just there. *(beat; catching himself)* ...Looks like there was. See the platform stones?

2. **Help press cider** (rhythm minigame, three barrels; Lettie works the other handle and the two of them get competitive: "Forty-one to forty. Barrels count.").
3. **Edmund Wise arrives** in a bank buggy with the formal notice and a strongbox of other notices for the valley. He is miserable.

```choice
id: st_the_note_comes_due.notice
prompt: "EDMUND: Mrs. Kettering, I'm required to read this aloud. I'd rather not."
witnesses: [chr_lettie]
options:
  - key: a
    label: "Rob the buggy."
    tag: rough
    line: "CASH: Hands up, Mr. Wise. We'll be taking all of those."
    reply:
      - "EDMUND: (putting his hands up with visible relief) Oh, thank God."
      - "LETTIE: (burning the notices one by one in Mae's stove) Every farm on the road?"
      - "EDMUND: Eleven. They'll reissue them. It'll take weeks. (beat) Weeks is a lot, on a farm."
    effects: {honor: 2, cover: 2, flags_set: [notices_burned]}
  - key: b
    label: "Pay the note."
    tag: refined
    line: "(CASH counts out $180. He gets it wrong twice. LETTIE watches him do it.)"
    reply:
      - "LETTIE: Where'd you get a hundred and eighty dollars, Cash?"
      - "CASH: Saved it."
      - "LETTIE: You've never saved a dollar in your life. You tipped a man we robbed."
    effects: {honor: 3, cover: -5, money_usd: -180}
  - key: c
    label: "Let him read it."
    line: "CASH: Read it, Mr. Wise. She deserves to hear what they're doing in words."
    reply:
      - "(EDMUND reads. It takes four minutes. It uses the word 'consolidation' nine times. MAE listens to every word.)"
      - "MAE: (at the end) Thank you. Now I know what to call it."
    effects: {honor: 1, flags_set: [mae_knows_the_word]}
```

4. **Coda.** Edmund, if robbed or not, takes his hat off to Mae. "I'm going to resign. Tomorrow. Or next week. (beat) I'm going to think very hard about resigning." If `notices_burned`, he appears in Ch7 as a clerk in the Harrowgate Savings & Trust Grand Terminus branch who quietly leaves a vault door unlocked during `ch7_terminus_by_night` ("I thought about it very hard.").
5. **Straight beat.** As they ride away, Lettie doesn't joke.

> **LETTIE:** You looked at that platform like you'd stood on it.
> **CASH:** Every platform looks the same.
> **LETTIE:** No they don't. *(beat)* That's all I'm going to say about it.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| "There was a halt" (unavoidable line) | -2 | |
| Rob / pay / read | +2 / -5 / 0 | +2 / +3 / +1 |

### Rewards
- A jug of Kettering cider (camp morale +1). Kettering Orchard becomes a provisions vendor (apples, cider).
- Epilogue: in People's Line ending, the line has a halt here: KETTERING. CIDER. STOPS ON REQUEST.

---

## S12. `st_pony_club`: Pony Club

| Field | Value |
|---|---|
| Region | Buttermilk Valley: Dallow Park (a hunting estate west of Sweetbriar Stud) and the river meadows |
| Stranger | Major Fitzroy Dallow-Haig (`chr_fitzroy_dallow_haig`), 71, retired cavalry, Master of the Buttermilk Pony Club for forty years; remembers every child who ever fell off |
| Unlock | after `ch2_the_stud_book` (Hob is along) |
| Showcases | wild horse tracking and taming, horse bonding, social |
| Length | 12 to 15 minutes |
| Reason to exist | Horses as characters, and an old man who remembers Cash at seven, which is worse than at thirty. |
| Best laugh | The Major: "Harrowgate Minor! The boy who wouldn't jump the water! Cried on a pony called *Dumpling*!" Hob: "...Cash?" |

1. **Dallow Park.** The Major's prize stallion, registered **Dallow's Unimpeachable Testimony** ("Testy"), has broken out and is running with a wild band in the river meadows. Reward $60. Hob is beside himself: "Friend. That's a *Cleveland Bay*. You don't see one of those out here once in a life."
2. **The Major looks at Cash** for a long time through a monocle.

> **MAJOR:** Have we met? You sit a horse like one of mine. Pony Club. Eighteen-seventy. No, seventy-one.
> **CASH:** Never been to a club.

3. **Track the band** (tracking: hoofprints, droppings, a broken fence rail; Hob's commentary). Find Testy at the head of seven wild mares, very happy.
4. **Gentle him** (bonding minigame: approach speed, voice, Biscuit's presence). Cash can speak French to calm him (Biscuit-style) or Hob's way, "friend" and slow.
   `[HABIT CHECK: refined (murmur in French) / rough (Hob's way) | -2, witness chr_hob]`
5. **The Major arrives on an old hunter**, sees Cash on Testy, and remembers.

> **MAJOR:** Harrowgate Minor! The boy who wouldn't jump the water! Cried on a pony called *Dumpling*!
> **HOB:** *(slowly)* ...Cash?

```choice
id: st_pony_club.dumpling
prompt: "HOB: Who's Harrowgate Minor, Cash?"
witnesses: [chr_hob]
timer_s: 6
default: b
options:
  - key: a
    label: "Blame his eyes."
    tag: blame
    line: "CASH: Major. Your monocle's on the wrong eye."
    reply:
      - "MAJOR: (switching it; peering) Good Lord. You're right. You're much too poor. Harrowgate Minor had a little sailor collar."
      - "HOB: (relieved) Thought so."
    effects: {cover: 5, honor: -1}
  - key: b
    label: "Half-truth: Dumpling."
    tag: half_truth
    line: "CASH: Everybody cries on a pony called Dumpling. That's what Dumplings are for."
    reply:
      - "HOB: (laughing, a big slow laugh) That's TRUE. I had a Dumpling. Bit me on the ear."
      - "MAJOR: (delighted) Ha! Quite right! Character-building!"
    effects: {cover: 5}
  - key: c
    label: "Jump the water."
    tag: refined
    line: "(CASH turns Testy at the river and jumps it, beautifully, bareback.)"
    reply:
      - "MAJOR: (weeping openly) He jumped it! Thirty years! He jumped the water!"
      - "HOB: (very quietly) Friend, where did you learn to jump like that?"
      - "CASH: Rustlers."
    effects: {cover: -5, honor: 1}
```

6. **The wild mares.** The Major wants the band rounded up too ("Good stock. Wasted wild."). Hob looks at Cash.

```choice
id: st_pony_club.the_band
prompt: "MAJOR: Bring the mares in as well, there's a good chap. Another forty dollars."
witnesses: [chr_hob]
options:
  - key: a
    label: "Leave them free."
    tag: kind
    line: "CASH: Just the stallion, Major. The mares belong to the river."
    reply:
      - "HOB: (nodding, satisfied) Good."
    effects: {honor: 2, loyalty: {chr_hob: 1}}
  - key: b
    label: "Bring them in."
    line: "CASH: Forty dollars is forty dollars."
    reply:
      - "HOB: (quietly) It is. (He helps, and doesn't speak again until camp.)"
    effects: {money_usd: 40}
```

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| French Habit Check (Hob present) | -2 | |
| Monocle / Dumpling / jump | +5 / +5 / -5 | -1 / 0 / +1 |
| Free the mares / bring them in | | +2 / 0 |

### Rewards
- $60 (+$40 if mares). Testy is available as a breeding partner at Sweetbriar (Cleveland Bay: stamina and temperament genes).
- If mares are left free, the river meadow band persists as a wild herd; one filly can be tamed later (Hob: "She's got Testy's look. And Biscuit's attitude, somehow.").
- Collectible: Pony Club rosette, 1871, "H. Minor, Participation".

---

## S13. `st_lacewing_sees_all`: Lacewing Sees All (3 parts)

| Field | Value |
|---|---|
| Region | Buttermilk Valley (a garden party), then the Scorch (Last Resort), then Grand Terminus |
| Stranger | Miss Rosalind Lacewing (`chr_rosalind_lacewing`), 34, society columnist of the *Terminus Clarion* ("Lacewing Sees All"), hunting the year's scoop: the missing heir |
| Parts | 3: Ch2, Ch5, Ch7 |
| Unlock | after `ch2_casing_the_hall` |
| Showcases | stealth at a party, social bluffing, a masquerade, a final choice |
| Length | 10 to 15 minutes per part |
| Reason to exist | The press as a Cover hazard. She is sharp, decent, and the only person in the game who wants the truth for its own sake. |
| Best laugh | Rosalind, reading her own column aloud: "'Is the heir in Buttermilk? This columnist has it on authority that he was seen eating a *pear* with a *knife*.' That was you, wasn't it." |

### Part 1 (`st_lacewing_sees_all_1`): The Garden Party (Ch2)

1. **The Dowager Fenwick-Crabbe's garden party**, two estates from the Hall (fence-side approach). The gang wants the silver tea service from the lawn. Cash goes in as a waiter (Nell's idea). Rosalind is there with a sketch artist.
2. **Stealth among guests**: carry a tray; keep your face away from the sketch artist (sight cone) while moving to the tea service. Old-money guests trigger Habit Checks: a lady approaches (`[HABIT CHECK: refined (bow, step aside) / rough (keep walking) | 0 here, but each refined bow lets the sketch artist draw one more line]`).
3. Rosalind intercepts him at the urn.

```choice
id: st_lacewing_sees_all_1.urn
prompt: "ROSALIND: You pour like a man who's been poured for. Who are you?"
witnesses: []
options:
  - key: a
    label: "\"A waiter.\""
    tag: deflect
    line: "CASH: Waiter, miss. Lemon or milk?"
    reply:
      - "ROSALIND: Milk. (watching him pour, correct, tea first) Hm. Tea first. Waiters pour milk first. They're taught to by people who've never poured."
    effects: {flags_set: [rosalind_suspects]}
  - key: b
    label: "Spill on her notebook."
    tag: rough
    line: "(CASH tips the cup, very slightly, across her notes.)"
    reply:
      - "ROSALIND: (looking at the ruined page, then up at him, with real respect) That was deliberate."
      - "CASH: Clumsy."
      - "ROSALIND: Nobody's that clumsy that precisely."
    effects: {honor: -1, flags_set: [rosalind_suspects, rosalind_notes_ruined]}
```

### Part 2 (`st_lacewing_sees_all_2`): Heir Sighted at Failed Spa (Ch5)

1. Rosalind is in Last Resort chasing a rumour (the result of `ch5_taking_the_waters`). She's the only guest at the Grand Thermal Spa, and bored. She recognises Cash from the urn.
2. She proposes a trade: she'll print that the heir was seen in *Mudcat Bayou* (sending everyone the wrong way) if Cash tells her one true thing about him "for my private file, not the paper".

```choice
id: st_lacewing_sees_all_2.one_true_thing
prompt: "ROSALIND: One true thing about Cornelius Harrowgate. Off the record."
witnesses: []
options:
  - key: a
    label: "\"He hates the quadrille.\""
    tag: half_truth
    line: "CASH: He can't stand the tune they wrote for his christening. He hums it anyway. Can't stop."
    reply:
      - "ROSALIND: (writing in a small private book) That's sad and specific. Thank you. Bayou it is."
    effects: {flags_set: [rosalind_misdirects]}
  - key: b
    label: "Lie."
    line: "CASH: He's bald. Since twelve."
    reply:
      - "ROSALIND: (not writing) No he isn't. (beat) I'll print 'bayou' anyway. You were kind to me at the urn. Sort of."
    effects: {flags_set: [rosalind_misdirects]}
  - key: c
    label: "Refuse."
    line: "CASH: I don't know the man, miss."
    reply:
      - "ROSALIND: Then I'll print what I've got. 'Heir in the Scorch.' (Plunkett and Ironside activity in the Scorch increases for the rest of the chapter.)"
    effects: {flags_set: [scorch_heat]}
```

### Part 3 (`st_lacewing_sees_all_3`): Front Page (Ch7)

1. **The Exposition masquerade** (Grand Terminus, eve of roll call). Rosalind has worked it out. She meets Cash on a balcony, masked.

> **ROSALIND:** I've known since the urn. I haven't printed it. Do you know why?
> **CASH:** Professional courtesy?
> **ROSALIND:** The *Clarion* is owned by the H.T. Which means your uncle owns me. I'd rather choke.

2. She offers the real story: the Consolidation, the Ledger, Article XII, in the *Clarion*'s morning edition, the day of roll call. Thaddeus's own paper. She needs a quote, and proof.

```choice
id: st_lacewing_sees_all_3.the_story
prompt: "ROSALIND: Give me a quote. Something they'll put on the front page and your uncle will read with his eggs."
witnesses: []
condition: "flag(ledger_in_hand) || flag(ledger_delivered)"
options:
  - key: a
    label: "Give her the Ledger pages."
    tag: kind
    line: "CASH: Here. Page forty. The Big Lonesome mortgages. Print the numbers."
    reply:
      - "ROSALIND: (reading, going pale, then very bright) That's not a society item."
      - "CASH: Put it on the society page. He'll read that first."
    effects: {honor: 3, flags_set: [clarion_exposes_consolidation]}
  - key: b
    label: "Give her a quote."
    line: "CASH: Quote: 'I'll be there.'"
    reply:
      - "ROSALIND: (smiling) Front page. Forty-point type. (beat) Will you?"
      - "CASH: Print it and find out."
    effects: {flags_set: [clarion_ill_be_there]}
```
If the condition is false, only option b is offered (builders: show b alone).

3. **Effects**: `clarion_exposes_consolidation` makes the Board's first vote in `ch7_roll_call` split before Cash speaks (Mr. Quince: "I read it in the paper. It's always right. It's *his* paper."). `clarion_ill_be_there` moves the bookmakers' odds (see S44) from 9-to-1 to 3-to-1.

### Cover / honor
| Event | Honor |
|---|---|
| P1: spill | -1 |
| P3: Ledger pages | +3 |
No gang witnesses; Cover untouched. If Nell is waiting with the wagon in P1 and the sketch is published in Ch3 (`rosalind_suspects` and not `rosalind_notes_ruined`), the *Clarion* runs a sketch of "a waiter at the Fenwick-Crabbe party". Nell sees it: Cover -5 ("That's you with a tray, Cash.").

### Rewards
- P1: the silver tea service (loot, $90). P2: the *Clarion* clipping "HEIR SEEN IN BAYOU" (collectible). P3: the morning edition (collectible), effects above.
# THE WHISPERPINES (Chapter 3 onward)

---

## S14. `st_axe_to_grind`: An Axe to Grind

| Field | Value |
|---|---|
| Region | The Whisperpines: Number Nine Camp, a working logging camp 4 km up the Splinter flume |
| Stranger | Torvald Ness (`chr_torvald_ness`), 49, champion faller and union man, who has a speech about the Harrowgates and gives it while chopping |
| Unlock | after `ch3_company_town` (Rufus is along) |
| Showcases | axe-throw, log-rolling and crosscut-saw minigames; a short brawl |
| Length | 12 minutes |
| Reason to exist | A good man's rant, aimed point-blank at the one man it's about, who has to agree with him with an axe in his hand. |
| Best laugh | Torvald: "That Harrowgate boy never held an axe in his life." Cash, holding an axe: "Probably held it wrong." Torvald: "*You're* holding it wrong." |

1. **Number Nine Camp.** Torvald is running the camp's Sunday games; prize is a month of the camp's meat ration. Rufus wants to enter ("I'm due some luck. Statistically."). He is bitten by a mule on the way to the sign-up board. Cash enters instead.
2. **Torvald's speech**, given while splitting rounds, one sentence per swing:

> **TORVALD:** Harrowgate scrip. *(chop)* Harrowgate store. *(chop)* Harrowgate prices. *(chop)* Harrowgate doctor who charges you to tell you you're dead. *(chop)* And the boy. *(chop)* The *heir*. *(chop)* You know what he's doing right now?
> **CASH:** No.
> **TORVALD:** Having his *toast cut*. *(chop)* Into *soldiers*.
> **CASH:** *(a slight pause)* Nobody cuts his toast.
> **RUFUS:** How would you know, Cash?

`[HABIT CHECK: refined (correct him: "It's 'fingers', not soldiers, in the better houses") / rough (say nothing, chop) | -2, witness chr_rufus]`

3. **Event 1, axe throw.** Cash's throwing is excellent: same wrist as a fencer's flick. Torvald notices: "You throw like you've been taught by someone expensive."
4. **Event 2, log rolling** on the millpond. Cash's footwork is perfect *fencing* footwork, and the player can choose the stance.

```choice
id: st_axe_to_grind.log
prompt: "(On the log, facing TORVALD. The log is turning. The crowd is roaring.)"
witnesses: [chr_rufus]
timer_s: 5
default: a
options:
  - key: a
    label: "En garde."
    tag: refined
    line: "(CASH drops into a perfect fencing stance, back hand raised, and advances in little sliding steps.)"
    reply:
      - "TORVALD: (wobbling, baffled) What in the hell is THAT?"
      - "CASH: Dancing."
      - "(TORVALD goes in. The crowd cheers. RUFUS stares.)"
      - "RUFUS: You did a little sword thing, Cash."
    effects: {cover: -5, flags_set: [won_log]}
  - key: b
    label: "Stomp and pray."
    tag: rough
    line: "(CASH stamps the log like a man killing a snake.)"
    reply:
      - "(Both men go in. They surface together, laughing.)"
      - "TORVALD: (spitting water) Now THAT'S a lumberjack."
    effects: {cover: 3}
```

5. **Event 3, crosscut saw**, two-man, Cash and Torvald together against the camp boss's pair. Rhythm minigame; Torvald talks the whole way. This is where the speech turns.

> **TORVALD:** You know what I'd say to him? The boy? If I met him?
> **CASH:** Tell me.
> **TORVALD:** I'd say: *pull*. That's all. Pull your end. We're pulling ours.

6. **The camp boss**, sore loser, tries to "deduct" the prize for "use of company saws". Brawl (fists only; the camp joins on Torvald's side). Afterwards Torvald hands Cash the meat-ration chit and keeps his hand on it a beat too long.

> **TORVALD:** You hold an axe wrong and a saw right. You talk like a book. You throw like a duke. I don't know what you are, friend. But you pulled.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| "Nobody cuts his toast" (unavoidable) | -2 | |
| Toast Habit Check refined | -2 | |
| En garde / stomp | -5 / +3 | |
| Brawl on Torvald's side | | +1 |

### Rewards
- Month of meat ration (camp provisions +4 days). Torvald's double-bit axe (melee/throwing weapon, gunplay agent: "Ness Felling Axe", historical basis: 1890s double-bit felling axe).
- If `won_log`, Rufus tells the camp the story wrong ("He did a sword on a log") and nobody believes him: Cover +2 the next night.

---

## S15. `st_the_sitter`: The Sitter (2 parts)

| Field | Value |
|---|---|
| Region | The Whisperpines: the Grandmother, a 95 m redwood-class giant on the ridge above the Splinter flume |
| Stranger | Hazel Dunmore (`chr_hazel_dunmore`), 31, schoolteacher, living on a platform 60 m up the Grandmother to stop the H.T. felling it. Wade Knox (`chr_wade_knox`), Ironside timber-guard foreman. |
| Parts | 2: Ch3, Epilogue |
| Unlock | after `ch3_splinter` |
| Showcases | climbing traversal, defence gunfight in the canopy, supply runs; sincere |
| Length | 12 to 15 minutes (P1), 6 minutes (P2) |
| Reason to exist | Sincere. A person standing (sitting) in front of the railroad with nothing but stubbornness, and a promise only a Chair could keep. |
| Best laugh | Hazel, lowering a bucket on a rope: "Put the bread in. Not the money. I don't need money, I'm in a *tree*." |

### Part 1 (`st_the_sitter_1`): Sixty Metres (Ch3)

1. **The ridge.** A bucket on a rope, a hand-lettered sign nailed at eye height: THIS TREE IS 1,800 YEARS OLD. YOU ARE NOT. Hazel has been up there 41 days. Her pupils bring food.
2. **Supply run**: climb with flour and lamp oil (traversal, wind sway increases with height; a nesting owl that hates you).

> **HAZEL:** You climb like somebody taught you on a frame in a gymnasium.
> **CASH:** A tree's a tree.
> **HAZEL:** A tree is not a tree. A tree is a *her*. Sit down, you're rocking her.

3. **Wade Knox and eight Ironside guards** arrive with a felling crew and orders to "clear the obstruction" before the Gilded Comet's timber contract is signed. Knox: "Ma'am, come down or ride down."
4. **Defence from the canopy.** Cash fights from the platform and the branches: height advantage, but limited ammunition (Hazel can haul a bucket up if you drop below 6 rounds). The felling crew is not the enemy; they're unarmed, and shooting at them costs honor. The fight ends when Knox's men break or when Cash shoots through the felling saw's handle.
   - Barks: **KNOX:** "Smoke her out! Burn the underbrush!" / **FELLER** *(refusing)*: "I'm not burning a church, Knox." / **HAZEL:** "Third branch on the left, one's climbing! He's got a hatchet and terrible posture!"
5. Knox, beaten, makes a promise.

> **KNOX:** The H.T.'s got the paper. Paper beats a schoolteacher in a tree. You can't stay up there forever.
> **HAZEL:** Watch me.

```choice
id: st_the_sitter_1.promise
prompt: "HAZEL: (after, on the platform, looking out over the forest) They'll be back with more. Won't they."
witnesses: []
options:
  - key: a
    label: "\"I'll stop them.\""
    tag: kind
    line: "CASH: Not if the paper changes."
    reply:
      - "HAZEL: Paper doesn't change. Men with signatures change it."
      - "CASH: (looking at the H.T. line in the valley) Then somebody'll sign."
      - "HAZEL: You say that like you know the man with the pen."
      - "CASH: I've met him. He's a coward. He might come round."
    effects: {honor: 3, flags_set: [promised_hazel]}
  - key: b
    label: "\"Come down. Live.\""
    line: "CASH: Come down, Hazel. A tree's not worth a schoolteacher."
    reply:
      - "HAZEL: (gently) My pupils come every afternoon. I teach them up here, by rope and bucket. You know what they've learned? That somebody stayed. (beat) I'm not coming down."
    effects: {honor: 1}
```

### Part 2 (`st_the_sitter_2`): Still Standing (Epilogue)

1. The Grandmother is still there. Variants by ending:
   - **Chairman (high honor), Cousin, People's Line:** the timber contract has been cancelled ("by order of the Chair" or "by order of the Acting Chairwoman, Miss W. Harrowgate, who wrote 'obviously' in the margin"). Hazel has come down. She has built a schoolhouse at the root. Her pupils have carved a plaque: THE GRANDMOTHER. SAVED BY A SCHOOLTEACHER AND A MAN WITH A PEN. If `promised_hazel`: "You knew the man with the pen." "I was the man with the pen." "Then you were late." "I was late."
   - **Chairman (low honor):** the Grandmother is a stump. Hazel is gone. The sign is nailed to the stump. Cash can read it. No choice.
   - **Walk-Out:** Hazel is still up there. Year two. "Paper didn't change, then." "Not yet." She lowers the bucket.

```choice
id: st_the_sitter_2.bucket
prompt: "(The bucket comes down on its rope.)"
condition: "!ending(chairman_low)"
witnesses: []
options:
  - key: a
    label: "Bread."
    tag: kind
    line: "(CASH puts in a loaf.)"
    reply:
      - "HAZEL: (from above) Good. You learned."
    effects: {honor: 1}
  - key: b
    label: "A book."
    tag: refined
    line: "(CASH puts in a Latin primer. A good one.)"
    reply:
      - "HAZEL: (from above, after a while) This is the edition I wanted. How did you know the edition?"
    effects: {honor: 1}
```

### Cover / honor
| Event | Honor |
|---|---|
| Shooting the unarmed felling crew | -5 each |
| P1: promise / come down | +3 / +1 |
| P2: bread / book | +1 / +1 |

### Rewards
- P1: Hazel's spyglass (scope: reveals Ironside patrols in the Whisperpines for the rest of Ch3). The Grandmother becomes a viewpoint (reveals map around it).
- P2: a pupil's drawing of Cash in the tree, labelled "THE MAN WHO STAYED (FOR A BIT)" (collectible).

---

## S16. `st_the_lost_brigade`: The Lost Brigade (3 parts)

| Field | Value |
|---|---|
| Region | The Whisperpines, then Hollerhorn (Pickaxe), then Grand Terminus |
| Stranger | Agent Ferdinand Teasdale (`chr_ferdinand_teasdale`), Plunkett National Detective Agency, 26, junior member of a Tuttle team, separated from it in the forest three days ago and too proud to say so |
| Parts | 3: Ch3, Ch4, Ch7 |
| Unlock | after `ch3_the_timetable` |
| Showcases | escort through the forest, wildlife encounters, a sketch-artist gag, a city gunfight ally |
| Length | 10 to 14 minutes per part |
| Reason to exist | Escorting your own hunter. Teasdale does not recognise Cash, because he has never seen Cash, because Mabel always says "positions" and he is always at the back. |
| Best laugh | Teasdale: "The subject is tall, grim, and holds a cup oddly. Have you seen him?" Cash, holding a cup: "No." |

### Part 1 (`st_the_lost_brigade_1`): Up a Tree (Ch3)

1. **A dove-grey man up a tree** to escape a black bear sow. His bowler is on the ground. The bear is sitting on it.

> **TEASDALE:** Good afternoon! Agent Ferdinand Teasdale, Plunkett National Detective Agency! I'm not lost! I'm *positioned*! Is that bear going to leave?
> **CASH:** Eventually.
> **TEASDALE:** That's what Mrs. Tuttle said about the squad.

2. **Deal with the bear** (scare it off with a shot in the air or by banging a pan; killing a mother bear costs honor -3).
3. **Escort Teasdale** 5 km to the Splinter depot where his squad is meant to be. On the way he describes "the subject" in exhaustive detail from the file, to the subject. Wildlife encounters: a cougar, a stream crossing, a moose who wants the bowler.

> **TEASDALE:** "Subject is known to stand when ladies enter." Even outdoors? How would you even *do* that outdoors?
> **CASH:** You'd stand up more, I suppose.

4. At the depot, the Tuttle team is there. Mabel sees Teasdale with Cash and freezes. Rule 3: an invitation must precede every apprehension, and she hasn't brought one. Teasdale, delighted, hasn't noticed anything.

```choice
id: st_the_lost_brigade_1.depot
prompt: "MABEL: (very brightly, very slowly) Ferdinand. Who's your... friend?"
witnesses: []
options:
  - key: a
    label: "Tip your hat and go."
    line: "CASH: Ma'am. (He tips his hat and walks his horse away. Slowly.)"
    reply:
      - "MABEL: (watching him go, not moving, every rope in the team twitching) Ferdinand. Darling. Come here. I need to explain something about the file."
    effects: {}
  - key: b
    label: "\"Just a guide, ma'am.\""
    tag: half_truth
    line: "CASH: Just a guide, ma'am. I know this country like I was born to it."
    reply:
      - "MABEL: (with real admiration) Oh, that's *good*. (to the team) Nobody move. He's earned a head start. Tonight's theme is Sportsmanship."
    effects: {honor: 1, flags_set: [mabel_head_start]}
```

### Part 2 (`st_the_lost_brigade_2`): The Likeness (Ch4)

1. **Pickaxe.** Teasdale, humiliated, has been reassigned to sketching. His sketch of "the subject" (from memory, having met him for two hours) is on posters all over town. It is excellent. It is Cash.
2. **Take down the posters** before Hen, who is in town buying cartridges, sees one (stealth/timed: 8 posters across Pickaxe; Hen's route shown as footprints. If Hen sees one: Cover -10, "That's a good drawing of you." Rescue line: "...Everybody looks like that in the mountains.").
3. At the last poster, Teasdale is pasting it up.

```choice
id: st_the_lost_brigade_2.sketch
prompt: "TEASDALE: Oh! It's you! The guide! Look, isn't it marvellous? It's the subject. I finally got him right."
witnesses: []
options:
  - key: a
    label: "\"Make it worse.\""
    tag: half_truth
    line: "CASH: It's too good. Nobody'll believe a criminal's that handsome. Rough him up. Give him a potato nose."
    reply:
      - "TEASDALE: (seized by artistic doubt) You're right. Verisimilitude. (He redraws it. It now looks like joke_poster_01, a potato in a hat.)"
    effects: {flags_set: [potato_poster]}
  - key: b
    label: "Tell him."
    line: "CASH: Ferdinand. Look at the drawing. Look at me."
    reply:
      - "TEASDALE: (looks; looks; goes white; sits down in the snow) I escorted. The subject. Through a forest. He saved me from a bear."
      - "CASH: Moose, too."
      - "TEASDALE: Mrs. Tuttle *knew*. She *let* me. (beat) I'll need to write a report. I'll need to write a very long report."
    effects: {honor: 2, flags_set: [teasdale_knows]}
```

### Part 3 (`st_the_lost_brigade_3`): Nets from the Roof (Ch7)

1. **During `ch7_terminus_by_night`** (optional objective in that mission): Ironside pins Cash in a street. A dove-grey figure on a rooftop starts throwing nets at Ironside men. It's Teasdale, alone, against orders.

> **TEASDALE:** *(from the roof)* Plunkett National Detective Agency! The client is not to be harmed! *(net)* Embarrassed! *(net)* Or LATE! *(net)*

2. **Joint fight**: Teasdale nets anyone Cash puts down to stop them getting up (non-lethal clean-up; each netted enemy counts as removed).
3. After:

```choice
id: st_the_lost_brigade_3.thanks
prompt: "TEASDALE: (out of nets, out of breath) I'm going to be in so much trouble."
witnesses: []
options:
  - key: a
    label: "Thank him properly."
    tag: refined
    line: "CASH: Agent Teasdale. On behalf of the client. Thank you. (He bows, correctly.)"
    reply:
      - "TEASDALE: (bowing back, overwhelmed) That's the first time a client's ever thanked me. Usually they're unconscious."
    effects: {honor: 2}
  - key: b
    label: "\"Come with us.\""
    line: "CASH: You could stop being in trouble. Come with us."
    reply:
      - "TEASDALE: (genuinely tempted; then straightening his bowler) No, sir. We never nap. I'll see you at roll call. (beat) From the back."
    effects: {honor: 1, flags_set: [teasdale_at_roll_call]}
```

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| P1: kill the sow | | -3 |
| P1: tip hat / guide | | 0 / +1 |
| P2: Hen sees a poster | -10 | |
| P2: potato / tell him | | 0 / +2 |
| P3: thank / invite | | +2 / +1 |

### Rewards
- P1: Teasdale's spare bowler. `mabel_head_start`: the next systemic Tuttle team gives Cash a 15-second head start once. P2: Teasdale's original sketch (collectible; Disaster -20 if found in Cash's things before the reveal); `potato_poster` changes Plunkett posters map-wide to the potato. P3: Teasdale is an ally in `ch7_terminus_by_night`; `teasdale_at_roll_call` adds him to the crowd in `ch7_roll_call` (he waves from the back).

---

## S17. `st_the_bishop`: The Bishop

| Field | Value |
|---|---|
| Region | The Whisperpines: Deadfall Basin, north of Sawdust Hollow |
| Stranger | Jubilee Sax (`chr_jubilee_sax`), 60, trapper, who has hunted one bear for nineteen years and named him after a bishop |
| Unlock | after `ch3_the_bear_facts` |
| Showcases | legendary hunt, tracking, wildlife AI, a choice at the end |
| Length | 15 minutes |
| Reason to exist | The legendary-animal hunt, given a man and a reason. |
| Best laugh | Jubilee: "Named him the Bishop. Big, slow, grey, takes whatever's on the table and you can't seat him next to anyone." Cash, involuntarily: "That's *very* accurate." |

1. **Jubilee's cabin.** Bear skulls, none of them the Bishop's. He's 60 and his knees are done. He wants one last try, and he wants a witness.

> **JUBILEE:** Nineteen years. Took three dogs, two traps, my good rifle and the end of my thumb. I just want to see him once more and know which of us is older.

2. **Track the Bishop** across Deadfall Basin: rubbed trees (3 m up the bark), a stripped beehive, a stolen trap. The Bishop is a 600 kg grizzly with a grey saddle and a limp in one hind leg. Wildlife AI: he circles downwind of hunters; the player must use the wind (smoke from Jubilee's pipe shows direction).
3. **Ambush by the Bishop** at a creek: a scripted charge, then a free fight-or-flight. FOCUS is recommended; Fontcourt's voice: *"Do not flinch at size, young master. A bishop is merely a man in a large hat."*
4. **The Bishop down, or at bay.** At the moment of the last shot, Jubilee lowers Cash's barrel with his hand.

```choice
id: st_the_bishop.last_shot
prompt: "(The Bishop is wounded, at bay against a cliff, breathing hard. JUBILEE has his hand on your rifle.)"
witnesses: []
options:
  - key: a
    label: "Take the shot."
    line: "(CASH takes it.)"
    reply:
      - "(The Bishop goes down. JUBILEE walks up to him slowly and sits beside him in the snowmelt.)"
      - "JUBILEE: (after a long time) He was older. By a bit. (He takes off his hat.)"
    effects: {flags_set: [bishop_killed]}
  - key: b
    label: "Lower the rifle."
    tag: kind
    line: "(CASH lowers the rifle.)"
    reply:
      - "(The Bishop looks at them both for a long moment, then limps off into the trees.)"
      - "JUBILEE: (watching him go) Nineteen years. (beat) Huh. I just wanted him to know I was here."
    effects: {honor: 3, flags_set: [bishop_spared]}
  - key: c
    label: "Hand Jubilee the rifle."
    line: "CASH: Your bear. Your shot."
    reply:
      - "(JUBILEE takes the rifle, aims for a long time, and fires into the air. The Bishop flinches and leaves.)"
      - "JUBILEE: (handing it back) My shot. I took it. (beat) I just didn't want him dead. Turns out."
    effects: {honor: 2, flags_set: [bishop_spared]}
```

5. **Coda** at the cabin. Jubilee gives Cash the end of his thumb's story (it's long; it involves a bishop, an actual one, at a christening in Grand Terminus in 1863, where Jubilee was hired as a footman for one day and dropped a tray). Cash recognises the date. He says nothing. The player can choose to tell Jubilee he was the baby ("I was there." "You'd have been a baby." "I'm told I cried."). No effect, just a laugh from Jubilee that echoes off the basin.

### Cover / honor
| Event | Honor |
|---|---|
| Shoot / spare / Jubilee fires | 0 / +3 / +2 |

### Rewards
- `bishop_killed`: Legendary Bishop pelt (crafting: the Bishop's Coat, +cold resistance, +intimidation). `bishop_spared`: the Bishop appears once per chapter in the Whisperpines, peaceably, at a distance; after three sightings, a trinket ("the Bishop's tooth", found where he slept).
- Jubilee becomes a trapper vendor (pelts, bait).

---

## S18. `st_funny_money`: Funny Money

| Field | Value |
|---|---|
| Region | The Whisperpines: Splinter, the company store and a print shed behind the bunkhouses |
| Stranger | Aurelio Bastable (`chr_aurelio_bastable`), 44, engraver and counterfeiter of company scrip, who is far too good at it |
| Unlock | after `ch3_company_town` (Pratt is along) |
| Showcases | investigation, stealth, a print-shed shootout, a moral choice |
| Length | 12 minutes |
| Reason to exist | Pratt meets a better forger. Cash notices the reason the forgery is perfect: it was printed with the H.T.'s own plates. |
| Best laugh | Pratt, examining the scrip with a jeweller's loupe: "It's flawless. It's a work of art. It's *better* than the real thing." Cash: "It is the real thing." |

1. **The company store.** Somebody is passing fake Splinter scrip, and the company has started docking every logger's wages "to cover the loss". Pratt is professionally offended: "Counterfeiting is an *art*, and somebody is doing it for *spite*."
2. **Investigate** (clue chain: a logger's wife who was paid in it; ink on a bunkhouse door; the smell of printer's varnish). Pratt narrates in Latin. `[HABIT CHECK: refined (correct "ipso facto" to "ex post facto", which is what he meant) / rough (let it go) | -5, witness chr_pratt]`
3. **The print shed.** Aurelio, an ink-stained man with gentle hands, isn't printing fakes at all. He's printing *real* scrip on real H.T. plates that he stole from the company office, and handing it out to loggers whose wages were docked.

> **AURELIO:** The company prints scrip to pay men less than money. I print scrip to pay them back. Same plates. Same paper. The only difference is who gets it.
> **PRATT:** *(with tears in his eyes)* That's the most beautiful thing I've ever heard.

4. **Cash looks at the plates.** He knows them. The engraver's mark in the corner is the H.T. Bureau of Engraving's, Grand Terminus, the same mark as on every bond certificate he signed for practice as a boy.

```choice
id: st_funny_money.plates
prompt: "PRATT: How do you know they're real plates, Cash?"
witnesses: [chr_pratt]
timer_s: 6
default: b
options:
  - key: a
    label: "Half-truth."
    tag: half_truth
    line: "CASH: I've robbed enough H.T. bonds to know the corner mark."
    reply:
      - "PRATT: (thinking about it, then beaming) Of course. A connoisseur of theft. Like me."
    effects: {cover: 5}
  - key: b
    label: "Deflect to Pratt."
    tag: deflect
    line: "CASH: You tell me. You're the expert."
    reply:
      - "PRATT: (swelling) Well. Obviously. The corner mark, the guilloché, the... I knew that. I was testing you."
    effects: {}
  - key: c
    label: "Explain guilloché."
    tag: refined
    line: "CASH: Guilloché border, rose-engine cut, sixteen lobes. Only the Terminus bureau has a lathe that fine."
    reply:
      - "PRATT: (very slowly lowering his loupe) Cash. I have read the encyclopaedia up to M. Guilloché is under G. I have READ G. Where did YOU read G?"
      - "CASH: ...Fella in jail."
    effects: {cover: -5}
```

5. **Ironside arrives** (company called them). Print-shed shootout: stacks of paper are soft cover (bullets go through after two hits), the press is hard cover, and every stray shot sends scrip into the air like snow.
6. **Then the choice.**

```choice
id: st_funny_money.what_now
prompt: "AURELIO: They'll hang me for it. Plates or no plates."
witnesses: [chr_pratt]
options:
  - key: a
    label: "Take the plates. Run him out."
    tag: kind
    line: "CASH: Take the train south, Mr. Bastable. We'll keep the plates somewhere safe."
    reply:
      - "PRATT: (clutching the plates to his chest like a newborn) Safe. Yes. Very safe. With me."
    effects: {honor: 2, flags_set: [has_scrip_plates]}
  - key: b
    label: "Drop the plates in the flume."
    line: "(CASH throws the plates into the flume. They go down the mountain at forty miles an hour.)"
    reply:
      - "AURELIO: (watching them go) Well. Nobody gets paid with those again. (beat) Including the company."
      - "PRATT: (heartbroken) Nobody ever lets me keep anything nice."
    effects: {honor: 1}
```

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Latin Habit Check refined | -5 | |
| Plates: bonds / deflect / guilloché | +5 / 0 / -5 | |
| Keep plates / flume | | +2 / +1 |

### Rewards
- `has_scrip_plates`: Pratt can print company scrip at camp (a weekly $10 of Splinter-only currency; Virgil, sourly: "It's not money. I'm still counting it.").
- Aurelio's engraving burin (trinket; gunplay agent: unlocks one engraving pattern, "Guilloché", at gunsmiths).

---

## S19. `st_last_wages`: Last Wages

| Field | Value |
|---|---|
| Region | The Whisperpines: Splinter's widows' row, then the high flume paymaster's shack |
| Stranger | Greta Lindqvist (`chr_greta_lindqvist`), 35, flume-tender's widow with two children; her husband died on the flume in spring and the company says he owes *them* |
| Unlock | after `ch3_flume_ride` |
| Showcases | paymaster robbery (stealth or loud), a sincere scene |
| Length | 10 minutes |
| Reason to exist | Sincere. The wage envelopes from Chapter 1, again, with a face on it. |
| Best laugh | Greta's son, 7, to Cash: "Are you a robber?" Cash: "Yes." Son: "Can you rob my dad's money back?" Cash: "...Yes." Son: "*Thank* you." (It's the only joke. It's enough.) |

1. **Widows' row.** Greta is at her door with a company letter: her husband Nils's final wages ($31) have been "applied" to his store debt, his company boots, and "the cost of recovering the body from the flume" ($4).

> **GRETA:** Four dollars. To pull him out. They charged me for the rope.

This beat plays completely straight. No Habit Checks.

2. **The paymaster's shack** on the high flume. The paymaster keeps a ledger of "applied" wages for 23 dead and injured men. Approach: stealth (night, the flume's roar covers footsteps) or loud (four guards, the paymaster, a safe).
3. **The safe** has $612 in wages "applied" to the dead. And the ledger.

```choice
id: st_last_wages.the_ledger
prompt: "(The safe is open. $612 in envelopes, each with a name. The ledger lists twenty-three families.)"
witnesses: []
options:
  - key: a
    label: "Deliver every envelope."
    tag: kind
    line: "(CASH takes the ledger and the envelopes. All of them. He means to deliver every one.)"
    reply:
      - "(Delivery: 23 doors across Splinter and the camps, shown as map markers. Each opens to a short line. The last door is Greta's.)"
    effects: {honor: 5, flags_set: [splinter_wages_delivered]}
  - key: b
    label: "Greta's only, then the gang."
    line: "(CASH takes Greta's envelope, and the rest for the Grim Particulars' fund.)"
    reply:
      - "(Virgil, at camp: 'Six hundred dollars. From where?' Cash: 'Dead men.' Virgil, counting: 'They don't need it.' A silence.)"
    effects: {honor: -2, money_usd: 300, loyalty: {chr_virgil: 1, chr_deacon: -1}}
  - key: c
    label: "Just Greta's."
    line: "(CASH takes one envelope. N. LINDQVIST. $31.)"
    reply:
      - "(He closes the safe on the rest.)"
    effects: {honor: 1}
```

4. **Greta's door.**

> **GRETA:** *(counting it; it's all there; and four dollars more)* There's thirty-five.
> **CASH:** They owed you the rope.
> **GRETA:** *(a long look)* Who are you?
> **CASH:** Nobody, ma'am.
> **GRETA:** Nobody's never done anything for me before. *(She closes the door gently.)*

5. If `splinter_wages_delivered`, Deacon hears about it from a logger at the depot and says, at the fire, only: "Twenty-three doors." Deacon loyalty +2. Trust (post-reveal) gains +3 retroactively.

### Optional and ambient lines (widows' row, after delivery)
- **A LOGGER'S WIDOW:** "There's a dollar more in here than they owed. Who put a dollar more?"
- **A FLUME MAN'S SON:** "Ma says you're a robber. Ma says it like it's a good thing."
- **GRETA** *(if visited a week later, hanging washing)*: "The company sent a man to ask where the envelopes went. I told him the flume took them. He believed me. They believe the flume takes everything."

### Cover / honor
| Event | Honor |
|---|---|
| Kill a guard | -2 each |
| All envelopes / take for gang / just Greta's | +5 / -2 / +1 |

### Rewards
- Greta's husband's flume hook (trinket). Splinter townsfolk become friendlier (prices -10% at the non-company stores).
- The paymaster's ledger (document; if handed to Marshal Bligh in Ch6, adds a count to Thaddeus's indictment: "wage theft from the dead, which I'm going to read twice").
# HOLLERHORN MOUNTAINS (Chapter 4 onward)

---

## S20. `st_harrowgate_minor`: Harrowgate Minor (2 parts)

| Field | Value |
|---|---|
| Region | Hollerhorn Mountains: the Widow's Tooth (a 1,350 m peak above Pickaxe), then Grand Terminus |
| Stranger | Peregrine "Puffin" Ashdown-Fyfe (`chr_peregrine_ashdown_fyfe`), 30, Cash's dormitory-mate at boarding school, now attempting the first ascent of the Widow's Tooth to impress his father, very badly equipped |
| Parts | 2: Ch4, Ch7 |
| Unlock | after `ch4_pickaxe` |
| Showcases | alpine climbing traversal, a blizzard, a rescue; a Convention-floor payoff |
| Length | 15 minutes (P1), 6 minutes (P2) |
| Reason to exist | Chapter 4's "people from his old life multiply", at altitude, with someone who loved school and never left it. |
| Best laugh | Puffin, at 1,200 m in a blizzard: "Harrowgate! I say! Do you remember the ablative absolute?" Cash: "We're going to *die*, Puffin." Puffin: "*Moriemur*! There! Future indicative!" |

### Part 1 (`st_harrowgate_minor_1`): The Widow's Tooth (Ch4)

1. **Pickaxe, the trailhead.** Hen and Cash are buying rope. A man in tweed plus-fours and a straw boater is asking the outfitter for "a light rope, for show, and some sandwiches".

> **HEN:** Rider. Tweed. Lost. Owes his father money.
> **PUFFIN:** *(turning; seeing Cash; exploding with joy)* HARROWGATE! Harrowgate Minor! It's Puffin! Ashdown-Fyfe! Dormitory Four! You put a frog in the bursar's—

```choice
id: st_harrowgate_minor_1.dormitory_four
prompt: "HEN: (very still) Harrowgate?"
witnesses: [chr_hen]
timer_s: 5
default: c
options:
  - key: a
    label: "Blame a Prussian."
    tag: blame
    line: "CASH: Never seen him. He's Prussian. They all look like that."
    reply:
      - "PUFFIN: Prussian! Ha! That's exactly what you said to the bursar! (He winks enormously.)"
      - "HEN: (writing nothing down, which is worse)"
    effects: {cover: -2}
  - key: b
    label: "Half-truth."
    tag: half_truth
    line: "CASH: Went to school with a Harrowgate. Everybody did. There's a lot of them."
    reply:
      - "PUFFIN: There were only two of you! You and the dreadful cousin with the slide rule!"
      - "HEN: (a long look) That's a small school."
    effects: {cover: -5}
  - key: c
    label: "Punch Puffin."
    tag: rough
    line: "(CASH punches Puffin, not hard, squarely on the boater.)"
    reply:
      - "PUFFIN: (from the snowbank, thrilled) Just like the old days!"
      - "HEN: (after a pause) ...Rich men don't usually punch other rich men in the hat."
      - "CASH: Exactly."
    effects: {cover: 3, honor: -1}
```

2. **Hen leaves** ("I'll get the cartridges."). Puffin explains: his father, Lord Ashdown-Fyfe, a director of a rival line, has said he'll leave everything to the cat unless Puffin "does one thing, one single thing, of his own". The Widow's Tooth has never been climbed. Puffin is going up tonight. In a boater.
3. **The climb.** Traversal: rope pitches, ice steps (cut with a hatchet), a snow bridge. Puffin chatters in Latin the whole way, delighted to finally have someone who understands it. Cash's replies can be Latin (no witnesses; free) or English. Halfway: the blizzard.
4. **The blizzard.** Visibility 5 m. Puffin falls into a crevasse and dangles on the rope. Pull him out (stamina minigame), then dig a snow cave and wait out the night. This beat turns sincere.

> **PUFFIN:** You know what I remember? You crying in the chapel on Founder's Day because your father didn't come. And then you climbed the chapel roof and sat on the cross until the headmaster cried too.
> **CASH:** I'd forgotten that.
> **PUFFIN:** I never forgot it. Best thing I ever saw. You were the bravest boy in Dormitory Four, Harrowgate. You just never wanted to be anything they'd built.

5. **Dawn.** The summit is 50 m away.

```choice
id: st_harrowgate_minor_1.summit
prompt: "PUFFIN: (shaking with cold) Fifty metres. Do we go?"
witnesses: []
options:
  - key: a
    label: "Let Puffin go first."
    tag: kind
    line: "CASH: You first. It's your mountain."
    reply:
      - "(PUFFIN reaches the summit and plants his boater on it.)"
      - "PUFFIN: (sobbing with joy) The first ascent of the Widow's Tooth! By Peregrine Ashdown-Fyfe! Assisted by... by whom, old man?"
      - "CASH: Leave me out."
      - "PUFFIN: Assisted by a Prussian."
    effects: {honor: 2, flags_set: [puffin_summit]}
  - key: b
    label: "Turn back."
    line: "CASH: Your hands are going white. We go down."
    reply:
      - "PUFFIN: (looking at the summit, then at his hands) ...Moriemur, otherwise?"
      - "CASH: Moriemur."
      - "PUFFIN: (nodding) Then down. (beat) Father can leave it all to the cat."
    effects: {honor: 1, flags_set: [puffin_turned_back]}
```

### Part 2 (`st_harrowgate_minor_2`): Dormitory Four (Ch7)

1. **The Convention floor** (available as a side conversation before `ch7_roll_call`). Puffin is there as his father's proxy delegate. He spots Cash in disguise instantly and does not shout this time. He's learned.
2. If `puffin_summit`: his father didn't leave it to the cat. Puffin has a vote. "Article Fourteen, old man. Everybody's whispering about it. If you name someone, our line votes for them. Dormitory Four." If `puffin_turned_back`: "Father left it to the cat. The cat has the vote. I'm the cat's proxy. Dormitory Four."

```choice
id: st_harrowgate_minor_2.vote
prompt: "PUFFIN: Who do we vote for, Harrowgate?"
witnesses: []
options:
  - key: a
    label: "\"Whoever I name.\""
    line: "CASH: Whoever I name, Puffin. If I name anyone."
    reply:
      - "PUFFIN: Done. (He straightens his tie.) And if it's you?"
      - "CASH: Then vote for the cat."
    effects: {flags_set: [puffin_vote]}
  - key: b
    label: "\"Vote your conscience.\""
    tag: kind
    line: "CASH: Vote for whoever'll keep the branch lines open."
    reply:
      - "PUFFIN: (writing it on his cuff) Branch lines. Got it. (beat) That's not very Dormitory Four of you. It's very grown-up."
    effects: {honor: 1, flags_set: [puffin_vote]}
```

`puffin_vote`: in `ch7_roll_call`, the acclamation under Article XIV gets one extra early "Aye" from the floor, which starts the room moving (mission writers: an extra beat, Puffin standing on a chair).

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| P1: Prussian / small school / punch | -2 / -5 / +3 | 0 / 0 / -1 |
| Hen hears "Harrowgate" at all | her per-member suspicion +2 (systems) | |
| P1: summit / turn back | | +2 / +1 |
| P2: conscience | | +1 |

### Rewards
- P1: Puffin's ice axe (traversal tool: cut steps on any ice face in the Hollerhorns), the boater (if summit, it stays on the peak; a collectible photograph by Tilley appears in the *Clarion* in Ch5, "PEAK CONQUERED; COMPANION UNIDENTIFIED, BELIEVED PRUSSIAN").
- P2: flag above.

---

## S21. `st_snowbound`: Snowbound

| Field | Value |
|---|---|
| Region | Hollerhorn Mountains: Lantern Pass, the stage road between Pickaxe and the Whisperpines |
| Strangers | Abigail "Abbie" Rourke (`chr_abbie_rourke`), 40, stage driver, unbothered by anything. Quentin Hobday (`chr_quentin_hobday`), 29, junior clerk of the H.T., carrying the Convention seating chart to Grand Terminus. |
| Unlock | Ch4, first heavy snowfall (weather system) after `ch4_snow_tracks` |
| Showcases | blizzard survival, digging out, wolves, a social puzzle |
| Length | 12 minutes |
| Reason to exist | A survival set piece, and a glimpse of the Convention as a clerk sees it: a piece of paper someone could die for. |
| Best laugh | Quentin, clutching the chart: "Mrs. Marchbanks said if anything happens to this I'm to be *re-seated*." |

1. **Lantern Pass in a blizzard.** A stagecoach is half-buried, one wheel off. Abbie is calmly unhitching the team.

> **ABBIE:** Afternoon. Wheel's gone, horses are cold, passenger's hysterical. Normal Tuesday.
> **QUENTIN:** *(from inside)* It's THURSDAY.
> **ABBIE:** See?

2. **Dig out and re-hitch** (shovel minigame, then a wheel-fitting puzzle with a spare from the roof). Abbie supervises. Quentin will not leave the coach or let go of a leather tube.
3. **Wolves** come down at dusk: a pack of seven drawn by the horses. Defensive fight around the coach; Abbie drives the horses into a tight circle; Quentin, astonishingly, fights with the leather tube. Barks: **ABBIE:** "Two on the left. Don't shoot my leaders." / **QUENTIN:** "Get AWAY from the SEATING CHART."
4. **Night in the coach.** Quentin finally opens the tube to check it's dry. It's the master seating chart for the Grand Continental Railway Convention & Exposition, 2,400 seats. Cash, reflexively, reads it.

> **CASH:** You've put the Bishop of Grand Terminus next to the Colonel.
> **QUENTIN:** Is that bad?
> **CASH:** The Colonel once called him a Methodist. In print.
> **QUENTIN:** *(going white)* Mrs. Marchbanks will have me *re-seated*.

```choice
id: st_snowbound.chart
prompt: "QUENTIN: Can you fix it? You seem to... know. How do you know?"
witnesses: []
options:
  - key: a
    label: "Fix the whole chart."
    tag: refined
    line: "CASH: Give me a pencil and an hour."
    reply:
      - "(A seating minigame: 12 notable guests, 12 seats, 9 feuds. Solve it.)"
      - "QUENTIN: (staring at the finished chart) It's perfect. It's *Mrs. Marchbanks* perfect. Who ARE you?"
      - "ABBIE: (asleep, or pretending) He's a man who's sat through a lot of dinners."
    effects: {flags_set: [fixed_seating_chart]}
  - key: b
    label: "Seat yourself."
    line: "(CASH finds the line 'C. P. HARROWGATE IV, Chair, dais centre', looks at it, and moves his own name to the back row, by the kitchen door.)"
    reply:
      - "QUENTIN: Why did you move the heir?"
      - "CASH: Easier exit."
    effects: {flags_set: [heir_seated_by_kitchen]}
  - key: c
    label: "Leave it."
    line: "CASH: Leave it. Let them fight. It's the only fun they'll have."
    reply:
      - "QUENTIN: (rolling it up, shaking) I'm going to be re-seated."
    effects: {}
```

5. **Morning.** Clear skies. Abbie drives on. Quentin leans out of the window as they go.

> **QUENTIN:** If I'm ever Chair of anything, I'll seat you somewhere *good*!
> **CASH:** *(watching the coach go)* That's what I'm afraid of.

### Cover / honor
| Event | Honor |
|---|---|
| Rescue the coach | +2 |
| Leaving them in the blizzard (riding away at step 1) | -3 |

### Rewards
- Abbie's thanks: free stage travel on her route for the rest of the game (fast travel between Pickaxe, Splinter and Humble Pie).
- `fixed_seating_chart`: in `ch7_roll_call`, Mrs. Marchbanks remarks "Someone's improved my chart. I'm furious. It's perfect." and the Colonel and the Bishop are not fighting during Cash's speech (removes one crowd-noise interruption). `heir_seated_by_kitchen`: Cash's entry point in `ch7_through_the_wall` can be the kitchen door (mission writers: an extra route).

---

## S22. `st_the_canary`: The Canary

| Field | Value |
|---|---|
| Region | Hollerhorn Mountains: the Lucky Seven Mine, east of Pickaxe (an H.T.-owned pit) |
| Stranger | Tobias Fernsby (`chr_tobias_fernsby`), 55, Territory mine inspector, with a canary called Precedent and a report nobody will read |
| Unlock | after `ch4_dead_latin` (Goldie is along) |
| Showcases | mine traversal, gas mechanic, a firefight underground, sincere |
| Length | 15 minutes |
| Reason to exist | Sincere, and a preview of the Glory Hole's underground fighting. Ironside is doing the H.T.'s "cost savings" with men's lungs. |
| Best laugh | Goldie, sniffing: "Firedamp! Ooh. That's a *lot* of firedamp. Nobody light anything. Not even a *mood*." |

1. **Pickaxe, the inspector's office.** Tobias has condemned the Lucky Seven twice. Twice the report vanished. The mine's still running. He wants to go down himself and take samples, with a witness.

> **TOBIAS:** Precedent here's my witness. But the court won't take a canary's testimony. I've asked.

2. **Down the Lucky Seven.** Traversal: ladders, a cage lift, flooded drifts. The **gas mechanic**: Precedent's cage swings at Tobias's belt; if the bird stops singing, firedamp is present and no gunfire or lamps can be used in that section (a shot ignites it: fail). Goldie reads gas by smell, a second system ("Nose says left tunnel's sweet. Sweet's bad.").
3. **The proof.** The ventilation fan's drive belt has been removed; the mine log calls it "economy measure, by order Ironside Protective Services, district office". Tobias photographs it with a box camera (magnesium flash: only in safe air; the player must find a section where Precedent sings).
   `[HABIT CHECK: refined (correct Tobias's f-stop: "Open it two stops; it's dark") / rough (hold the lamp) | -2, witness chr_goldie]`. Goldie: "You know CAMERAS? Cash! I've been wanting to talk to someone about silver nitrate for FIVE YEARS."
4. **Ironside foremen** come down to stop them. Firefight in the drifts, with gas pockets: the player must lure enemies out of sweet-air sections or fight hand to hand where Precedent goes quiet. Goldie can't use dynamite ("I CAN, I mean, I *can*, but there'd be no mountain").
5. **Topside**, Tobias has his plates. One question left.

```choice
id: st_the_canary.the_report
prompt: "TOBIAS: Who do I give it to? Every report I file vanishes."
witnesses: [chr_goldie]
options:
  - key: a
    label: "\"The newspapers.\""
    line: "CASH: Not the Clarion. A paper the H.T. doesn't own. The Second Thoughts Gazette. It's small, but it doesn't lose things."
    reply:
      - "TOBIAS: (nodding) Small's fine. Small's how a canary does it."
    effects: {honor: 2, flags_set: [lucky_seven_gazette]}
  - key: b
    label: "\"The Marshal.\""
    line: "CASH: Marshal Bligh. She's honest. She'll hate it."
    reply:
      - "GOLDIE: Cash! She's trying to HANG us!"
      - "CASH: She's honest about it."
    effects: {honor: 2, flags_set: [lucky_seven_bligh]}
  - key: c
    label: "\"Close the mine yourself.\""
    tag: rough
    line: "CASH: Goldie. How much would it take to close the main adit. Gently."
    reply:
      - "GOLDIE: (with the happiest face of the chapter) Little stick for the lock, big stick for the feelings."
      - "(The Lucky Seven's main adit closes with a polite thump. Nobody inside; Tobias checked twice.)"
    effects: {honor: 1, flags_set: [lucky_seven_closed], loyalty: {chr_goldie: 1}}
```

6. **Coda.** Tobias, at his office, lets Precedent out of her cage onto his finger. "She's done enough mines. So have I." If `lucky_seven_bligh`, Bligh's Ch6 ledger gains a page: "Ironside, Lucky Seven. Count: endangerment. Count: theft of a fan belt, which I find *petty*."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Camera Habit Check refined | -2 (but Goldie loyalty +1) | |
| Igniting firedamp | fail | |
| Gazette / Bligh / close it | | +2 / +2 / +1 |

### Rewards
- Precedent's cage (trinket; hanging it at camp makes Goldie happy). Mine safety lamp (light source that warns of gas in all mines, including `ch4_glory_hole`: mission writers can add a gas hazard there).
- `lucky_seven_gazette`: feeds S47 (Erasmus Clay prints it in the Epilogue).

---

## S23. `st_any_post_office`: c/o Any Post Office (3 parts)

| Field | Value |
|---|---|
| Region | Hollerhorn (Pickaxe post office), then the Scorch (Last Resort), then Grand Terminus (the Dead Letter Office) |
| Stranger | Postmistress Ida Mertens (`chr_ida_mertens`), 50, Territory Postal Service, who has been forwarding 300 letters addressed to "Master Cornelius, c/o Any Post Office, The Territory" for six years and would like them collected |
| Parts | 3: Ch4, Ch5, Ch7 |
| Unlock | after `ch4_pickaxe` |
| Showcases | social, letter collectibles, a mail-wagon defence, a sincere ending |
| Length | 8 to 12 minutes per part |
| Reason to exist | Honoria's weekly letters (canon) become a quest. The joke is the volume. The end is not a joke. |
| Best laugh | Ida: "Three hundred and eleven letters. One a week. Six years. She numbers them. Number two hundred and four is just the word 'Elbows.'" |

### Part 1 (`st_any_post_office_1`): Undeliverable (Ch4)

1. **Pickaxe post office.** Ida, with two mail sacks behind the counter, is reading a circular from Grand Terminus: *all post offices to hold letters for "Master Cornelius" until claimed.* Pickaxe has been "any post office" for four months.

> **IDA:** You're not Master Cornelius, I suppose.
> **CASH:** *(a pause too long)* No.
> **IDA:** Pity. Nobody ever is. *(She heaves a sack onto the counter.)* I've read the outsides. I don't read the insides. I *want* to.

2. **The first sack.** If Cash claims nothing, Ida keeps forwarding. The player can find a reason to take them: Ida will release them to "anyone who can tell me what's in number 1", which the player can answer from inside knowledge (choice).

```choice
id: st_any_post_office_1.number_one
prompt: "IDA: What does letter number one say? If you know, you can have the lot."
witnesses: []
options:
  - key: a
    label: "\"Come home.\""
    line: "CASH: 'Come home.'"
    reply:
      - "IDA: (opening it, by special dispensation; reading) 'Darling. Don't come home. Your uncle is here. Write. Mother.' (She looks up.) Close."
      - "CASH: (very still) ...Close."
    effects: {flags_set: [letters_collected_1]}
  - key: b
    label: "\"Elbows.\""
    tag: half_truth
    line: "CASH: 'Elbows.'"
    reply:
      - "IDA: That's two hundred and four. (She narrows her eyes.) How did you know about two hundred and four?"
      - "CASH: Lucky guess. Every mother says elbows."
      - "IDA: (handing over the sacks) Mine said 'shoulders'. Take them."
    effects: {flags_set: [letters_collected_1]}
  - key: c
    label: "Leave them."
    line: "CASH: I wouldn't know, ma'am."
    reply:
      - "IDA: (putting the sacks back) Then they'll go to Last Resort next. She's very persistent, whoever she is."
    effects: {}
```

3. **Reading.** If collected, the letters become readable collectibles (`joke_letter_nn` style; 20 authored, the rest summarised as "more about elbows"). Carrying 300 letters to camp is a Cover hazard: stash them in a saddlebag the gang doesn't open (Hen does): Cover -10 if Hen finds them.

### Part 2 (`st_any_post_office_2`): The Mail Must Still Go (Ch5)

1. **The Scorch.** Ida has been transferred to Last Resort ("They said I knew the case."). The weekly letter is now arriving by a special mail wagon because the volume of the circulars, forwarding slips and Ida's own complaints has outgrown the stage.
2. **Road agents** hit the mail wagon thinking it's a payroll. Defend it through a canyon (wagon-escort gunfight). After, one sack has split: letters all over the desert. Collect 12 in the wind before they blow away (a short chase on horseback).
3. The newest letter is different: thin, black-edged. It's dated the week Cornelius III died.

```choice
id: st_any_post_office_2.black_edge
prompt: "IDA: This one's got a black border. Do you want me to read it, or do you want to?"
witnesses: []
options:
  - key: a
    label: "Read it yourself."
    line: "(CASH opens it. The camera stays on Ida's face, not the letter.)"
    reply:
      - "IDA: (after a long time) Was it bad?"
      - "CASH: He's dead. My— the man. He died in June. She says he asked for me. (beat) He never asked for me."
      - "IDA: (quietly) Then she wanted you to know someone did."
    effects: {honor: 1, flags_set: [read_black_letter]}
  - key: b
    label: "Ask Ida to read it."
    tag: kind
    line: "CASH: You read it, Mrs. Mertens. You've waited long enough."
    reply:
      - "IDA: (reading, softly, the first letter she's ever read aloud for a stranger) '...He asked for you, at the end. I don't know if it's true. I'm telling you because I want it to be.' (She stops.) I'm sorry, son."
    effects: {honor: 2, flags_set: [read_black_letter]}
```

### Part 3 (`st_any_post_office_3`): Return to Sender (Ch7)

1. **Grand Terminus, the Dead Letter Office.** Ida, retiring, has come to hand in the last sacks. The clerk wants to burn them. Ida wants the addressee to answer, once.
2. **Write a reply.** A short writing scene: the player picks three lines from a set (each with a tone: dutiful, honest, funny). The letter is sent. Its text appears in `ch7_mother` as Honoria holding it, if the player reaches that mission after this part (mission writers: optional variant line, "You wrote. On *paper*. I nearly fainted.").

```choice
id: st_any_post_office_3.reply
prompt: "(The pen is in your hand. Ida is pretending not to watch.)"
witnesses: []
options:
  - key: a
    label: "\"I'm well. Stop writing.\""
    line: "CASH: (writing) 'Mother. I'm well. Please stop writing. Love, C.'"
    reply:
      - "IDA: (reading upside down) That'll get you a hundred more."
    effects: {flags_set: [replied_stop_writing]}
  - key: b
    label: "\"I read all of them.\""
    tag: kind
    line: "CASH: (writing) 'Mother. I read all three hundred and eleven. Even the elbows. I'm coming. Not home. To you. C.'"
    reply:
      - "IDA: (taking it, stamping it with great ceremony) First class."
    effects: {honor: 2, flags_set: [replied_coming]}
```

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| P1: Hen finds the letters | -10 | |
| P2: read / Ida reads | | +1 / +2 |
| P3: "I'm coming" | | +2 |

### Rewards
- 20 collectible letters (writers: Honoria's voice; numbered; include #204 "Elbows" and #311, the black-edged one).
- P2: Ida's postal whistle (summons the nearest mail coach: a free ride on a mail route).
- P3: `replied_coming` adds one line to `ch7_mother`; Ida appears in the Epilogue at Second Thoughts' new post office, reading other people's postcards aloud, with permission.

---

## S24. `st_the_comptroller`: The Comptroller

| Field | Value |
|---|---|
| Region | Hollerhorn Mountains: the high meadows and tree line above Frostbite Ridge |
| Stranger | Ingrid Halvorsen (`chr_ingrid_halvorsen`), 38, market hunter and taxidermist, who has a buyer in Grand Terminus for a white elk and no ethics about it |
| Unlock | after `ch4_snow_tracks` |
| Showcases | legendary hunt, stealth tracking, weather, a rival hunter |
| Length | 15 minutes |
| Reason to exist | The legendary hunt with a rival, and the buyer turns out to be someone Cash knows. |
| Best laugh | Ingrid: "Buyer wants it for the H.T. boardroom. Over the fireplace. Between the old Chairman and the clock." Cash: "The clock's Flemish. It won't go with an elk." |

1. **A camp at the tree line.** Ingrid is fleshing a marten. She's tracking the white elk the miners call **the Comptroller** ("because he counts us"), and she won't share.

> **INGRID:** Thousand dollars, mounted. A man in Grand Terminus wants him for a boardroom.
> **CASH:** Which boardroom?
> **INGRID:** The big one. Railroad. Maroon walls, gold trim. Ugly.
> **CASH:** *(automatically)* It's not ugly, it's *Venetian*. *(beat)* I'd imagine.

2. **The hunt as a race.** Both hunters track the Comptroller across three zones (meadow, scree, a frozen lake). Ingrid uses dogs; Cash uses wind and patience (Lark's lesson if S03 is done: "Be where he's going to be." Bonus: an extra trail sign is highlighted). The elk is pure white, 1.6 m at the shoulder, and stops to look at hunters as if taking attendance.
3. **The frozen lake.** Ingrid's dogs push the Comptroller onto the ice. The ice is cracking under all three of them. Ingrid goes through.

```choice
id: st_the_comptroller.ice
prompt: "(INGRID is in the water, holding the ice edge. The Comptroller is standing 30 m away, perfectly still, an easy shot.)"
witnesses: []
timer_s: 6
default: a
options:
  - key: a
    label: "Save Ingrid."
    tag: kind
    line: "(CASH drops flat on the ice and crawls out with his rifle sling.)"
    reply:
      - "(He hauls her out. When they look up, the Comptroller is gone.)"
      - "INGRID: (shaking, furious, grateful) You could've had him."
      - "CASH: I've seen that boardroom. He's better here."
    effects: {honor: 3, flags_set: [comptroller_free]}
  - key: b
    label: "Take the shot first."
    line: "(CASH fires. Then crawls out for Ingrid.)"
    reply:
      - "(The Comptroller goes down on the ice. Ingrid is hauled out, blue, alive.)"
      - "INGRID: (teeth chattering) Thousand dollars. (beat) You took the shot before you came for me."
      - "CASH: I came for you."
      - "INGRID: After."
    effects: {honor: -2, flags_set: [comptroller_killed]}
```

4. **Coda.** If the Comptroller was killed, Ingrid offers to split the $1,000. In Ch7, the mounted elk is in the H.T. boardroom over the fireplace, between the portrait of Cornelius III and the Flemish clock; Cash can see it during the Courthouse/Board scenes (mission writers: a line from Thaddeus: "Some hunter. Lovely piece. Your father would've hated it."). If free, the Comptroller appears in the epilogue on the hill above Second Thoughts, at Wren's picnic, counting the guests.

### Optional and ambient lines
- **INGRID** *(at her camp, any later visit)*: "That clock. You said Flemish. I asked a man in Pickaxe. He said Flemish too. Who *are* you?"
- **A PICKAXE MINER** *(if `comptroller_free`)*: "Saw the white one on the ridge again. Counting us. Still all here."
- **INGRID'S DOG** follows Cash for a few steps whenever he passes the camp, then goes back. Hen, if riding along: "That dog likes you. Dogs don't like rich men. Hm."

### Cover / honor
| Event | Honor |
|---|---|
| Save Ingrid / shoot first | +3 / -2 |

### Rewards
- `comptroller_killed`: $500 split, white elk hide (crafting: Comptroller's Coat). `comptroller_free`: Ingrid gives Cash her best tracking dog for the rest of Ch4 (follows scent trails to legendary animals), and later sells pelts at a discount.

---

## S25. `st_pans_claim`: Pan's Claim

| Field | Value |
|---|---|
| Region | Hollerhorn Mountains: Cussing Creek, a placer claim 6 km north of Pickaxe |
| Stranger | Ebenezer "Pan" Coombs (`chr_ebenezer_coombs`), 77, placer miner, who curses a Harrowgate by full name every time his pan comes up empty, which is always |
| Unlock | after `ch4_hard_currency` |
| Showcases | panning minigame, a claim-jumping gunfight in the snow, social |
| Length | 10 minutes |
| Reason to exist | Ranting about the Harrowgates, generations deep: Pan has a curse for every one of them, and he's never met any. |
| Best laugh | Pan, empty pan: "CORNELIUS THE FIRST, may your ferry sink!" Empty pan: "CORNELIUS THE SECOND, may your bridge fall!" Cash: "It did." Pan: "GOOD." |

1. **Cussing Creek** (named honestly). Pan swirls, peers, and curses. He has a curse for each Harrowgate generation and the player hears them in order as he pans.

> **PAN:** CORNELIUS THE FIRST, may your ferry sink!
> **PAN:** CORNELIUS THE SECOND, may your bridge fall!
> **CASH:** It did. In seventy-one.
> **PAN:** GOOD. *(swirl)* CORNELIUS THE THIRD, may you be buried in a *cheap* box!
> **CASH:** *(quietly)* Mahogany. With brass.
> **PAN:** How'd you know that?
> **CASH:** It was in the paper.
> **PAN:** *(swirl)* CORNELIUS THE FOURTH—

```choice
id: st_pans_claim.the_fourth
prompt: "PAN: CORNELIUS THE FOURTH, may you— what's a good one for him? I never know what to say about the boy."
witnesses: []
options:
  - key: a
    label: "\"May he never be found.\""
    line: "CASH: May he never be found."
    reply:
      - "PAN: (considering it) That's not a curse. That's a blessing in a bad hat. (swirl) Nothing. CORNELIUS THE FOURTH, may you never be found!"
    effects: {}
  - key: b
    label: "\"May he pull his end.\""
    tag: kind
    line: "CASH: May he have to come back and fix it."
    reply:
      - "PAN: (slowly) Huh. That's the worst one yet. (He uses it. The pan comes up with a flake of gold.) WELL I'LL BE."
    effects: {honor: 1, flags_set: [pan_lucky_curse]}
  - key: c
    label: "\"May he catch a cold.\""
    tag: half_truth
    line: "CASH: May he wake up in a bath he didn't ask for."
    reply:
      - "PAN: (cackling) Ha! That's specific! You hate him too, I can tell!"
    effects: {}
```

2. **Panning minigame**: Cash's panning is hopeless (he swirls "like a man decanting port"). Pan corrects him: tilt, shake, wash. Real gold flakes are rare and worth real money.
3. **Claim jumpers**: four men working for an H.T. mining subsidiary come to post a notice on Pan's claim ("ground lease reverted to the railroad grant"). Gunfight in snow along the creek; the creek's ice breaks under heavy men; Pan fires a 50-year-old musket once and then reloads for the rest of the fight. Barks: **PAN:** "I'm loading! I'll be ready by Easter!"
4. **After.** Pan looks at the notice.

> **PAN:** Railroad grant. Every damn time. I was here *before* the railroad. I'll be here after. *(He tears up the notice and uses it to light his pipe.)* You know what I'd do if I ever met one of 'em? A Harrowgate?
> **CASH:** Curse him?
> **PAN:** Pan with him. One afternoon. Show him what it's like to want something you can't buy.
> **CASH:** *(after a moment, holding out his hand for the pan)* Show me again.

### Cover / honor
| Event | Honor |
|---|---|
| Defend the claim | +2 |
| "May he come back and fix it" | +1 |

### Rewards
- Gold flakes (sold by weight; panning becomes a repeatable activity on any Hollerhorn creek with Pan's technique: better yields).
- If `pan_lucky_curse`, Pan uses it every time from then on and the line appears in his ambient barks across the game: "CORNELIUS THE FOURTH, MAY YOU COME BACK AND FIX IT!" (Post-reveal, at camp, Pratt hears about it and repeats it, with a look.)
# THE SCORCH (Chapter 5 onward)

---

## S26. `st_the_spa_quarter`: The Spa Quarter (3 parts)

| Field | Value |
|---|---|
| Region | The Scorch: Last Resort, the Spa Quarter (the shuttered half of town around the Grand Thermal Spa) |
| Stranger | Mayor Ptolemy Vosk (`chr_ptolemy_vosk`), 68, elected Mayor of the Spa Quarter by its entire population (himself), keeper of every ordinance and every key |
| Parts | 3: Ch5, Ch6, Epilogue |
| Unlock | after `ch5_taking_the_waters` |
| Showcases | bureaucracy puzzle, a town defence, a sincere reveal |
| Length | 10 to 14 minutes per part |
| Reason to exist | A town that failed because the railroad didn't come, governed by a man who refuses to fail with it. |
| Best laugh | Vosk: "Motion to welcome the visitor. Seconded. All in favour? *(raises hand)* Carried, unanimously. Welcome to the Spa Quarter." |

### Part 1 (`st_the_spa_quarter_1`): Stamped (Ch5)

1. **The Spa Quarter gate.** A tiny man in a frock coat and a mayoral chain blocks the gate with a ledger.

> **VOSK:** Name, purpose, and do you intend to bathe? Bathing requires a permit. The permit requires a bath. I'm aware of the problem. I've tabled it.

2. **The permit puzzle.** Cash needs to get through the Quarter to reach the spa's steam tunnels (a shortcut useful in Ch5). Vosk requires four forms (residency, bathing, horse, "intent"). Each form is a short dialogue puzzle with a stamp from a different office, all run by Vosk, all on different floors of the empty Town Hall. He runs between them to stamp them himself. The player can game it by visiting offices in the right order (ordinance logic: "No form may be stamped by an office that has stamped a form today").
3. **The intent form** asks: *State your intent in the Spa Quarter.*

```choice
id: st_the_spa_quarter_1.intent
prompt: "VOSK: (pen poised) Intent?"
witnesses: []
options:
  - key: a
    label: "\"Passing through.\""
    line: "CASH: Passing through."
    reply:
      - "VOSK: (stamping) Everybody is. Approved."
    effects: {}
  - key: b
    label: "\"To take the waters.\""
    tag: refined
    line: "CASH: To take the waters. Three days, the cure. Mornings only; the afternoon steam is for invalids."
    reply:
      - "VOSK: (lowering the pen, eyes shining) Nobody has asked for the cure in nine years. Nobody has known about the AFTERNOON STEAM."
      - "(He stamps every form twice. He gives Cash a key to the Quarter.)"
    effects: {flags_set: [vosk_key]}
  - key: c
    label: "\"To rob the place.\""
    tag: rough
    line: "CASH: To rob it."
    reply:
      - "VOSK: (writing it down calmly) Robbery requires a permit. (He stamps one.) Please don't take the mosaics. They're load-bearing."
    effects: {flags_set: [robbery_permit]}
```

`robbery_permit` is a real item: showing it to a Last Resort lawman during a robbery in Ch5 delays the response once ("It's... stamped.").

### Part 2 (`st_the_spa_quarter_2`): Two to One (Ch6)

1. A telegram reaches Cash in exile: *SPA QUARTER UNDER THREAT STOP MOTION TO DEFEND STOP SECONDED STOP VOSK.* Ironside wants the Spa Quarter as a depot for the new Scorch branch (Consolidation phase two). Under Territory law a town of fewer than two residents can be annexed by any company "with a lawful use". Vosk needs a second resident by Friday.
2. **Become a resident** (residency form, again). Then **an election**: Ironside has brought a "resident" of their own, Sergeant-at-arms of a road crew, and called a vote for mayor. Three residents now. Cash's vote decides.
3. **Ironside tries to win the old way** at dusk. Defend Town Hall: a fight through the shuttered bathhouses and the steam pipes (shoot a valve to scald a corridor; non-lethal knock-down).

```choice
id: st_the_spa_quarter_2.vote
prompt: "VOSK: The polls are open. There is one ballot left. It's yours."
witnesses: []
options:
  - key: a
    label: "Vote Vosk."
    tag: kind
    line: "(CASH writes VOSK in a clear, beautiful, copperplate hand.)"
    reply:
      - "VOSK: (counting) Two to one. (He holds the ballot up.) What lovely handwriting. Where did you learn it?"
      - "CASH: From a man who wrote everything in memoranda."
    effects: {honor: 2, flags_set: [vosk_reelected]}
  - key: b
    label: "Vote for yourself."
    line: "(CASH writes CALLOWAY.)"
    reply:
      - "VOSK: (counting) One. One. One. (beat) A three-way tie. The ordinance says in a tie the incumbent remains, and the challengers must buy him dinner."
      - "(Dinner: Vosk, Cash and the Ironside man at the empty spa restaurant. The Ironside man resigns from Ironside by dessert.)"
    effects: {honor: 1, flags_set: [vosk_reelected, ironside_man_quits]}
```

### Part 3 (`st_the_spa_quarter_3`): The Station Clock (Epilogue)

1. **The Spa Quarter.** Vosk shows Cash the one office he never stamps in: the stationmaster's. The spa was built in 1879 on the H.T.'s promise of a branch line. The line was cancelled the week the spa opened. Vosk was the spa's young manager. He's been waiting for the train for fourteen years.

> **VOSK:** Everyone left. I stayed. You know why? If they ever do lay the line, somebody has to be here to say the town was worth it. Can't do that from Grand Terminus.

2. Ending variants: **People's Line:** the first People's Line train arrives during the scene. Vosk stamps its arrival in his ledger with shaking hands. **Chairman / Cousin:** a survey crew is on the hill; "they say next spring." Vosk: "They said that in 1879. But this time the man who said it is standing in front of me." **Walk-Out:** no train. Vosk: "Next year, then." He winds the station clock.

```choice
id: st_the_spa_quarter_3.clock
prompt: "VOSK: Would you wind the station clock? It's a ceremonial duty. I've been doing it myself."
witnesses: []
options:
  - key: a
    label: "Wind it."
    tag: kind
    line: "(CASH winds the clock. It ticks loudly in the empty station.)"
    reply:
      - "VOSK: Motion to thank the visitor. Seconded. Carried."
    effects: {honor: 1}
  - key: b
    label: "\"Wind it together.\""
    line: "CASH: Your clock, Mr. Mayor. I'll hold the key steady."
    reply:
      - "(They wind it together. VOSK is not quite steady. CASH doesn't mention it.)"
      - "VOSK: Motion to make this an annual ceremony. Seconded. Carried. You're the seconder, by the way."
    effects: {honor: 1}
```

### Cover / honor
| Event | Honor |
|---|---|
| P2: defend Town Hall | +2 |
| P2: vote Vosk / vote Calloway | +2 / +1 |
| P3: wind the clock | +1 |

### Rewards
- P1: Spa Quarter key (`vosk_key`: steam tunnel shortcut, a free bath that clears Scrubbed and Cover-relevant smell). P2: Cash is a registered resident of Last Resort (a home: bed, wardrobe, stash). P3: the Spa Quarter ledger (collectible) and, in People's Line, Vosk on the platform waving at every train for the rest of the game.

---

## S27. `st_heir_tonic`: Heir Tonic

| Field | Value |
|---|---|
| Region | The Scorch: Last Resort main street, then Dr. Mirabel's medicine wagon camp |
| Stranger | Dr. Cassius Mirabel (`chr_cassius_mirabel`), 50, hydropathist and showman, selling "Harrowgate's Heir Tonic: As Taken by the Heir Himself" |
| Unlock | after `ch5_mild_peril` (Virgil is along, buying supplies) |
| Showcases | social con, investigation, a wagon chase |
| Length | 10 minutes |
| Reason to exist | The heir as a brand. Virgil, in Chapter 5, is the wrong person to have standing next to you when a stranger explains what the heir is like. |
| Best laugh | Mirabel, on stage: "The heir himself drinks a bottle a day! That's why he's never been *seen*! He's too *vigorous*!" |

1. **Main street.** A painted wagon, a brass band of one, and a man in a white suit selling brown bottles. The label shows a gallant young man in a top hat on a rearing horse. The horse is gold.

> **MIRABEL:** Harrowgate's Heir Tonic! The secret of the richest young man in the nation! Sulphur, sarsaparilla, and *breeding*!
> **VIRGIL:** *(reading the label, flat)* "Gives the drinker the complexion, posture and table manners of the heir." *(He looks at Cash. Then back at the label.)* Huh.

2. Mirabel calls for a volunteer to drink and demonstrate. He picks Cash, "the tall gloomy gentleman, perfect, a *before*".
   `[HABIT CHECK: refined (sip from the spoon, little finger out, pronounce it "a touch corked") / rough (knock it back from the bottle) | -5, witness chr_virgil]`
3. If refined, the crowd gasps: the "before" has become an "after" instantly. Mirabel can't believe his luck and offers Cash a job. Virgil writes something in his ledger.
4. **Investigate the tonic** (behind the wagon: a barrel of creek water, molasses, and a crate of labels printed in Grand Terminus by the same printer as the *Clarion*). Mirabel's operation is licensed. By the H.T. A percentage of every bottle goes to a "Heir Recovery Fund" managed by Thaddeus Harrowgate's office.

> **MIRABEL:** *(caught, cheerful)* Everybody's selling the heir, friend. The Clarion sells him. The bookmakers sell him. The railroad sells him. I just sell him *by the bottle*.

```choice
id: st_heir_tonic.what_to_do
prompt: "VIRGIL: (closing his ledger) What are we doing about this, Cash? You seem to care a lot."
witnesses: [chr_virgil]
options:
  - key: a
    label: "Rob the wagon. For the gang."
    tag: rough
    line: "CASH: We're taking his strongbox. It's railroad money."
    reply:
      - "VIRGIL: (perking up) Now you're talking sense."
      - "(Chase: Mirabel flees in the wagon, the band of one still playing on the back. Stop the wagon, take the box: $120.)"
    effects: {cover: 3, money_usd: 120}
  - key: b
    label: "Smash the stock."
    tag: kind
    line: "(CASH shoots every bottle on the stage, in order, left to right, at speed.)"
    reply:
      - "MIRABEL: My STOCK!"
      - "CASH: Your stock was creek water. These people were paying a day's wage for it."
      - "VIRGIL: (very quietly) That's twelve dollars of glass, Cash. We could have sold it."
    effects: {honor: 2, cover: -2}
  - key: c
    label: "Deflect: blame the label."
    tag: blame
    line: "CASH: I just hate the horse on the label. Gold horses. Vulgar."
    reply:
      - "VIRGIL: (looking at Biscuit, gleaming at the hitching post through her mud; then at the label; then at Cash) ...Mm."
    effects: {cover: -5, flags_set: [virgil_suspects_plus]}
```

5. `virgil_suspects_plus` increments Virgil's suspicion counter (systems; feeds `ch5_one_last_job`'s betrayal intensity). Writers' note: this is the one stranger quest where the safest Cover choice is the dishonest one, deliberately. Chapter 5 is when the lie gets expensive.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check refined | -5 | |
| Rob / smash / blame the horse | +3 / -2 / -5 | 0 / +2 / 0 |

### Rewards
- One bottle of Heir Tonic (consumable: restores nothing; Cash's thought-caption: *"Corked. Definitely corked."*). Collectible label.
- If robbed: $120 and the H.T. licence document (feeds S44: proof the H.T. is profiting from the heir's absence, which Odds Pettigrew finds hilarious).

---

## S28. `st_the_lavender_trail`: The Lavender Trail (2 parts)

| Field | Value |
|---|---|
| Region | The Scorch (the badlands and Mild Peril approaches), then Grand Terminus |
| Stranger | Viola Skerritt (`chr_viola_skerritt`), 36, bounty hunter, methodical, who hires a guide to track the outlaw Cash Calloway. The guide is Cash Calloway. |
| Parts | 2: Ch5, Ch7 |
| Unlock | after `ch5_fort_contrition` |
| Showcases | tracking yourself, misdirection, a canyon fight, a duel |
| Length | 15 minutes (P1), 10 minutes (P2) |
| Reason to exist | The genre's "tracking a legend", turned inside out. Viola is good. Very good. She's tracking a ghost the gang invented. |
| Best laugh | Viola, reading the poster: "Tall, grim, smells of lavender. Holds tin cup oddly." She sniffs the air near Cash. A long pause. "Probably a coincidence." |

### Part 1 (`st_the_lavender_trail_1`): Five Dollars a Day (Ch5)

1. **A trading post at the edge of the badlands.** Viola is hiring "a local who knows the canyons". She pays $5 a day. She lays out the poster (the noble-cheekbones version, `joke_poster_02`).

> **VIOLA:** Cash Calloway. Five hundred dollars. I'm told he's a brute.
> **CASH:** I've heard that.
> **VIOLA:** I'm also told he stands up when a lady enters. *(She looks up at him. He has, without noticing, stood up.)* You're hired.

2. **Track "Cash Calloway"** across three canyons. The trail is real: it's Cash's own trail from earlier missions (systems: use the player's actual Ch5 route if available; else an authored one). Cash can lay false sign: kick over his own hoofprints, plant a lavender sachet in the wrong canyon, scuff a campfire to look older.
   - Each successful false sign: Viola goes the wrong way. Each time she spots it: "Someone's covering this trail. Someone who *knows* him."
3. **Ironside bounty hunters** (a competing crew) are tracking the same trail with live ammunition. Canyon ambush: they've worked out who the guide is. Fight beside Viola; she's a superb shot.

> **IRONSIDE HUNTER:** *(calling down)* That's him, lady! Your guide! That's Calloway!
> **VIOLA:** *(not lowering her rifle, not looking at Cash)* Don't be absurd. He's been helping me for three days.

4. **After.** Viola cleans her rifle by the fire.

```choice
id: st_the_lavender_trail_1.campfire
prompt: "VIOLA: Why would a man help me hunt him? Hypothetically."
witnesses: []
options:
  - key: a
    label: "\"To see if you're good.\""
    line: "CASH: To find out if you were any good."
    reply:
      - "VIOLA: And?"
      - "CASH: You're the best I've seen. That's why I led you round in circles."
      - "VIOLA: (a slight smile, the first) Hypothetically."
    effects: {flags_set: [viola_respects]}
  - key: b
    label: "Tell her."
    line: "CASH: You know it's me."
    reply:
      - "VIOLA: (calmly) I've known since the lavender. (beat) Five hundred dollars. And the Marshal's buying you for a lot more. (beat) But somebody's paying Ironside to get there first, and I don't like being raced. Get some sleep. I'll decide in the morning."
      - "(In the morning she's gone. She left the coffee.)"
    effects: {honor: 1, flags_set: [viola_knows]}
  - key: c
    label: "Leave in the night."
    tag: rough
    line: "(CASH waits until she sleeps, takes his $15 wage, and leaves.)"
    reply:
      - "(In the morning, a note on Biscuit's saddle at camp: 'You forgot your other two days. V.S.' There's $10 in it.)"
    effects: {}
```

### Part 2 (`st_the_lavender_trail_2`): Dead, Not Alive (Ch7)

1. **Grand Terminus.** Viola is in town. Thaddeus has raised the bounty to $5,000, "dead or alive" (the Plunkett-circled poster, `joke_poster_11`, is pasted over by an Ironside one: just DEAD). She finds Cash in a dockside bar.

> **VIOLA:** Five thousand. Dead. That's not a bounty, that's a contract. I don't do contracts.
> **CASH:** What do you do?
> **VIOLA:** I bring people in. Alive. To a judge. *(beat)* Who's paying for you dead, Calloway?

2. If `viola_respects` or `viola_knows`: she offers to help Cash reach the Convention as a "prisoner": she'll walk him in at gunpoint past Ironside lines, as her bounty. Optional route for `ch7_union_terminal` (mission writers: Viola escort variant). Else: she challenges him to a duel to settle it.

```choice
id: st_the_lavender_trail_2.terms
prompt: "VIOLA: Either I walk you in, or we settle it at noon. Your pick."
witnesses: []
condition: "flag(viola_respects) || flag(viola_knows)"
options:
  - key: a
    label: "\"Walk me in.\""
    line: "CASH: Walk me in. Keep the gun in my back. Make it look real."
    reply:
      - "VIOLA: (cocking it) It'll look real. (beat) If you run, I will shoot you in the leg. Professionally."
    effects: {flags_set: [viola_escort]}
  - key: b
    label: "\"Noon.\""
    line: "CASH: Noon. Wax rounds. Winner buys lunch."
    reply:
      - "VIOLA: (holding out her hand) Wax rounds. I'm buying either way. I've never had lunch with a bounty."
    effects: {}
```
Without the flags, the duel is with live rounds; disarming her (shoot the pistol from her hand) gives honor +3 and she leaves town: "Find someone else to kill you. It won't be me."

### Cover / honor
| Event | Honor |
|---|---|
| P1: fight beside Viola | +1 |
| P1: tell her | +1 |
| P2: disarm in a live duel | +3 |
| P2: killing Viola | -10 |

### Rewards
- P1: Viola's tracking notes (a skill: false trail laying is a permanent ability: lowers systemic lawmen tracking speed by 20% for 5 minutes after use).
- P2: `viola_escort` (route in Ch7). Her bounty-hunter licence (collectible; she signs it over: "Use it on someone who deserves it.").

---

## S29. `st_in_custody`: In Custody

| Field | Value |
|---|---|
| Region | The Scorch: a line shack in Gallows Wash, then Fort Contrition |
| Strangers | Cyrus "Saguaro Sy" Holloway (`chr_cyrus_holloway`), 66, retired stage robber, worth $800 wanted; June Holloway (`chr_june_holloway`), 30, his daughter, a seamstress in Last Resort, who doesn't know where he is |
| Unlock | after `ch5_fort_contrition` |
| Showcases | escort ride across the desert, an ambush, a sincere ending |
| Length | 15 minutes |
| Reason to exist | Sincere. An old outlaw who wants his bounty to go to his daughter, and needs someone to turn him in. The chapter's straight beat in the open world. |
| Best laugh | Sy, looking at his own poster: "Eight hundred dollars. Used to be two thousand. I'm depreciating." |

1. **The line shack.** An old man with a white moustache and a sun-cracked face is sitting on his own front step with his hands already tied in front of him.

> **SY:** You're a bounty man?
> **CASH:** Not usually.
> **SY:** Good. Bounty men are scum. You'll do. I'm Saguaro Sy Holloway, I'm worth eight hundred dollars at Fort Contrition, and I want you to take me in and give the money to my girl.

2. **Why.** Sy's lungs are bad. The doctor gives him a season. His daughter June sews for a living and has never taken a dollar from him ("stolen money", she calls it). "Bounty money's legal. She'll take a *bounty*."
3. **The ride** (30 minutes of desert at walk pace, compressed to 8 with conversation). Sy talks about the old days: no railroads, just stages; how he robbed his first stage in 1851 and the driver gave him a sandwich. He asks about Cash's gang. It plays straight.

> **SY:** You've got the look of a man running from something good.
> **CASH:** Is there such a thing?
> **SY:** Sure. My girl was something good. I ran from her for thirty years. *(He coughs, long.)* Don't recommend it.

4. **Ambush** in a dry wash: Sy's old partner's sons want the $800 themselves ("Pa always said you'd sell out"). Fight from behind the wash bank; Sy, tied, can't fight, and won't be untied ("I'm *in custody*.").
5. **Fort Contrition.** Marshal Bligh herself is at the gate. Cash is wanted at this fort. He has to decide how to hand Sy over.

```choice
id: st_in_custody.the_gate
prompt: "BLIGH: (at the gate, rifle low, reading glasses on) State your business."
witnesses: []
options:
  - key: a
    label: "Hand him over. Risk it."
    tag: kind
    line: "CASH: Bringing in Cyrus Holloway. The bounty goes to his daughter, June Holloway of Last Resort. In writing."
    reply:
      - "BLIGH: (looking at Cash for a long time; at the poster in her ledger; back at him) ...Deputy. Write it down. Eight hundred dollars, to June Holloway. (beat) And I'm not seeing anybody else at this gate today. My eyes are tired."
      - "GAGE: (writing) Marshal, isn't that—"
      - "BLIGH: My eyes, Lyman."
    effects: {honor: 5, flags_set: [sy_delivered, bligh_owes_one]}
  - key: b
    label: "Send Sy in alone."
    line: "(CASH stops 200 m out and lets Sy walk the rest.)"
    reply:
      - "SY: (walking) You're a careful man. (beat) Tell June I said... no. I'll tell her. They'll let me write."
    effects: {honor: 3, flags_set: [sy_delivered]}
```

6. **Last Resort, later.** June's dress shop. She has the bank draft on the counter. She does not know who brought him in. If the player visits, she says: "He wrote to me. First letter in thirty years. Said a tall man who sat his horse like a gentleman brought him in. Said I'd know him if I saw him." She looks up. Cash can say nothing. She mends his coat sleeve for free.

### Cover / honor
| Event | Honor |
|---|---|
| Ride away from Sy at step 1 | 0 |
| Hand over yourself / send him in | +5 / +3 |

### Rewards
- Sy's old revolver, a cap-and-ball conversion (gunplay agent: "Holloway Conversion", basis: 1860s cap-and-ball revolver converted to metallic cartridge).
- `bligh_owes_one`: once in Ch6, `ch6_bligh` opens with Bligh more willing to listen ("You brought me Sy Holloway. You didn't have to. Talk."). June's shop: free clothing repairs.

---

## S30. `st_good_riddance`: Good Riddance Halt (2 parts)

| Field | Value |
|---|---|
| Region | The Scorch: Good Riddance, a halt on the closed Scorch branch, 14 km east of Last Resort |
| Stranger | Oswin Purdy (`chr_oswin_purdy`), 63, stationmaster of a station whose line was closed by the Consolidation in 1888; still keeps the timetable, still sells tickets, still announces trains |
| Parts | 2: Ch5, Epilogue |
| Unlock | after `ch5_mild_peril` |
| Showcases | handcar traversal, a train-yard fight, a sincere payoff |
| Length | 12 minutes (P1), 6 minutes (P2) |
| Reason to exist | What a branch-line closure actually is. And Cash knows the timetable by heart, because he learned it as a nursery rhyme. |
| Best laugh | Oswin, on the empty platform, to nobody: "The four-fifteen to Last Resort is delayed. By five years. Passengers are asked to remain patient." |

### Part 1 (`st_good_riddance_1`): The Four-Fifteen (Ch5)

1. **Good Riddance halt.** A painted platform in the middle of the desert, a clock, a bench, a ticket window. Oswin, in full uniform, sells Cash a ticket.

> **OSWIN:** Single or return?
> **CASH:** Return. To where?
> **OSWIN:** Anywhere on the Scorch branch. All stations. *(He stamps it.)* There's no train. But you've got a ticket. That's a start.

2. Oswin announces the 4:15, which hasn't run in five years. He recites the stations. He forgets one. Cash, without thinking, supplies it, then the next four, then the times, in the sing-song way a child does.
   `[HABIT CHECK: refined (recite the 1879 timetable to the end) / rough (stop at one) | 0, no witnesses]`

> **OSWIN:** *(staring)* Nobody knows the old timetable. Nobody. Where did you learn that?
> **CASH:** *(after a moment)* My nurse used to sing it. To get me to sleep.
> **OSWIN:** What kind of nurse sings *railway timetables*?
> **CASH:** A thorough one.

3. **The problem.** Ironside wants to pull up the old branch rails for scrap, for the Consolidation's new mainline. A scrap crew with a handcar convoy is coming down the line. Oswin will lie on the rails.
4. **Handcar chase and fight**: Cash takes Oswin's old handcar up the line to meet them (pumping rhythm; speed vs. aim). Board their lead handcar, knock men off, derail the convoy at the Good Riddance points by throwing the lever at the last second.

```choice
id: st_good_riddance_1.points
prompt: "(The scrap convoy is 200 m away. OSWIN is at the points lever, which hasn't been thrown in five years.)"
witnesses: []
timer_s: 5
default: b
options:
  - key: a
    label: "Throw the points yourself."
    line: "(CASH jumps from the handcar, hits the lever, and the convoy goes into the old siding and the sand.)"
    reply:
      - "OSWIN: (reverently) Points thrown at four-fifteen. On the dot. First time in five years."
    effects: {honor: 1}
  - key: b
    label: "Let Oswin throw them."
    tag: kind
    line: "CASH: Your station, Mr. Purdy. Your points."
    reply:
      - "(OSWIN throws the lever with both hands, his whole weight. The convoy goes into the siding.)"
      - "OSWIN: (out of breath, saluting the dust) The four-fifteen has arrived. Late."
    effects: {honor: 2, flags_set: [oswin_threw_points]}
```

### Part 2 (`st_good_riddance_2`): All Stations (Epilogue)

1. Variants by ending:
   - **People's Line:** the Scorch branch has been bought for a dollar as part of the deal. The first train stops at Good Riddance. Oswin announces it, all stations, and Cash is the brakeman. He's late with the brake. Oswin: "A thorough nurse would be ashamed of you."
   - **Chairman (high honor) / Cousin:** an order has arrived reopening the branch "in the spring". Oswin reads it twice. "Signed by a Harrowgate." He looks at Cash. "Your nurse would be proud."
   - **Chairman (low honor) / Walk-Out:** the rails are gone. Oswin still has the platform and the clock. He sells Cash a ticket. "Single or return?"

```choice
id: st_good_riddance_2.ticket
prompt: "OSWIN: Single or return?"
witnesses: []
options:
  - key: a
    label: "\"Return.\""
    tag: kind
    line: "CASH: Return."
    reply:
      - "OSWIN: (stamping it) Good. Everybody should come back."
    effects: {honor: 1}
  - key: b
    label: "\"Single.\""
    line: "CASH: Single."
    reply:
      - "OSWIN: (stamping it, gently) Then I hope it's somewhere nice."
    effects: {}
```

### Cover / honor
| Event | Honor |
|---|---|
| Stop the scrap convoy | +2 |
| Lever yourself / Oswin | +1 / +2 |
| P2 return | +1 |

### Rewards
- P1: Oswin's handcar (vehicle: usable on any H.T. track; slower than a horse, but invisible to lawmen on the road network). A ticket "All Stations, Return" (collectible).
- P2: the Good Riddance station clock (camp decoration; it chimes at 4:15).

---

## S31. `st_the_anvil_iron`: The Anvil Iron

| Field | Value |
|---|---|
| Region | The Scorch: the Anvil, a flat mesa top in the far south, during a summer lightning storm |
| Stranger | Professor Ione Garrick (`chr_ione_garrick`), 46, natural philosopher from the Grand Terminus Athenaeum, chasing a fallen meteorite before a mining syndicate claims it |
| Unlock | Ch5, first lightning storm after `ch5_high_noon_ish` |
| Showcases | storm riding, lightning hazard, a race, a rival crew |
| Length | 12 minutes |
| Reason to exist | Weather as a set piece. Also, Cash has met the professor before: she lectured to the Harrowgate household when he was eleven, and he asked one question she still uses in her lectures. |
| Best laugh | Ione: "A boy once asked me, at a lecture, whether a meteorite that falls on railroad land belongs to the railroad or to God. I said God. His father said the railroad. His father was very rich." Cash: "Who won?" Ione: "The railroad. It always does. I still use the question." |

1. **The foot of the Anvil.** A woman in a dust coat with a brass instrument on a tripod is watching the sky. A fireball crossed it last night.

> **IONE:** It's on the Anvil. Twelve kilograms if I'm right, iron-nickel, possibly the largest found in the Territory. And the Copperhead syndicate will be up there by morning with a wagon and a claim stake. I need it first, for the Athenaeum. And the storm's coming in.

2. **Ride up the Anvil switchbacks in the storm.** Lightning hazard: strikes target the highest metal object nearby. Riding tall on the open mesa is dangerous; Cash must dismount in open stretches and walk Biscuit low. Rifles on the back attract strikes (the player can drop them, or risk it). Biscuit panics at close strikes: horse calming input.
3. **The meteorite** is in a smoking crater. The Copperhead crew arrives at the same moment (6 men). Gunfight in the storm; lightning can hit them too (and their tall wagon pole). FOCUS during a lightning flash: Fontcourt: *"Light is merely another opponent, young master. Let it strike first."*
4. **The claim.** The crater is on H.T. grant land. Copperhead's foreman has a lease. Ione has nothing but a letter.

```choice
id: st_the_anvil_iron.whose_is_it
prompt: "FOREMAN: Railroad land. Railroad lease. That rock belongs to the H.T. and we lease the H.T."
witnesses: []
options:
  - key: a
    label: "\"It belongs to God.\""
    tag: half_truth
    line: "CASH: A boy once asked whether a rock that falls on railroad land belongs to the railroad or to God. The right answer was God."
    reply:
      - "IONE: (turning slowly in the rain) ...What did you say?"
      - "FOREMAN: (confused) Who asked that?"
      - "CASH: Doesn't matter. He's older now. He's changed his mind. It's going to the Athenaeum."
    effects: {honor: 2, flags_set: [ione_remembers]}
  - key: b
    label: "Just take it."
    tag: rough
    line: "CASH: (lifting it onto Biscuit's saddle) It belongs to whoever carries it down."
    reply:
      - "FOREMAN: That's stealing!"
      - "CASH: From the railroad. I'm used to it."
    effects: {honor: 1}
```

5. **Coda.** At the foot of the Anvil, Ione wraps the meteorite in oilcloth and looks at Cash for a long time. If `ione_remembers`: "You were eleven. You had a sailor collar. Your father said 'the railroad' and you looked at him as if he'd hit you." Cash: "He hadn't. He just said 'the railroad'." Ione: "I'll put your name on the case." Cash: "Don't." Ione: "I'll put 'A Boy'. That's true."

### Cover / honor
| Event | Honor |
|---|---|
| Kill the foreman after he's disarmed | -3 |
| God / take it | +2 / +1 |

### Rewards
- A sliver of the meteorite (trinket; gunsmith: "star iron" front sight, +1 accuracy tier on one revolver).
- In Ch7, the Athenaeum on the Grand Terminus waterfront displays the meteorite: "THE ANVIL IRON. DONATED BY A BOY." (Visit for a Cover-free sincere beat; if Lettie is in Ch7 with Cash, she reads it and doesn't ask.)

---

## S32. `st_the_lost_heir_exhibit`: The Lost Heir, Aged Twelve

| Field | Value |
|---|---|
| Region | The Scorch: a travelling exhibition tent outside Last Resort |
| Stranger | Mr. Leopold Ingram (`chr_leopold_ingram`), 60, portrait painter turned showman, touring the portrait he painted of Cornelius Harrowgate IV at twelve: "THE LOST HEIR: HAVE YOU SEEN THIS BOY? 5 CENTS" |
| Unlock | after `ch5_taking_the_waters` (Amos and Absalom are along, looking for verse material) |
| Showcases | stealth theft, Cover crisis, a choice |
| Length | 10 minutes |
| Reason to exist | The portrait gag (`joke_slip_16`, Disaster -20) as a quest. The twins want to see the heir. The heir would very much rather they didn't. |
| Best laugh | Absalom, at the tent flap: "Five cents to see the richest boy in America." Amos: "I'd pay five cents to see him *poor*." |

1. **The tent.** A hand-painted sign: THE LOST HEIR. HAVE YOU SEEN THIS BOY? AS PAINTED FROM LIFE BY L. INGRAM, R.A. (RETIRED). 5 CENTS. There's a queue. The twins are joining it.

> **AMOS:** Verse eleven. "He saw the lost heir—"
> **ABSALOM:** "—and the heir saw him there—"
> **AMOS:** That's terrible.
> **ABSALOM:** It's a *start*.

2. **Get in first.** Cash must reach the portrait before the twins get to the front of the queue (6 minutes). Options in the open: pay to cut the queue (a Habit Check: tipping), go round the back (stealth past Ingram's nephew), or cause a distraction (Biscuit can be told to "be beautiful" in the street: the crowd turns to look at the golden horse).
3. **Inside.** The portrait: a solemn boy in a sailor collar, holding a toy locomotive, with Cash's exact eyes. Ingram is beside it with a pointer.

> **INGRAM:** Painted him at twelve. Fidgeted the whole time. Asked me why I painted rich men and not their horses. Best question I ever got. *(He looks at Cash. He looks at the portrait. He looks at Cash.)* Oh. Oh dear. You still fidget.

4. **The twins are three places from the front.**

```choice
id: st_the_lost_heir_exhibit.the_portrait
prompt: "INGRAM: (quietly) What would you like me to do, young man?"
witnesses: [chr_amos, chr_absalom]
timer_s: 8
default: c
options:
  - key: a
    label: "Buy the portrait."
    tag: refined
    line: "CASH: How much for the painting. All of it. Now."
    reply:
      - "INGRAM: It's my living."
      - "(CASH empties his pockets onto the easel: every dollar he has, up to $200. INGRAM counts it, slowly, and covers the painting with a cloth.)"
      - "INGRAM: (to the queue, loudly) EXHIBITION CLOSED. The heir has been *found*. By a collector."
    effects: {honor: 1, money_usd: -200, flags_set: [owns_portrait]}
  - key: b
    label: "Paint a moustache."
    tag: rough
    line: "(CASH takes a brush from Ingram's kit and gives the boy a large villain's moustache in ten seconds.)"
    reply:
      - "INGRAM: (horrified, then, slowly, delighted) ...That's actually a better likeness."
      - "(The twins reach the front. They study it.)"
      - "ABSALOM: Doesn't look like much."
      - "AMOS: Looks like Pratt."
    effects: {cover: 3}
  - key: c
    label: "Ask him to swap it."
    tag: kind
    line: "CASH: Mr. Ingram. Do you have another boy?"
    reply:
      - "INGRAM: (understanding instantly; turning the easel to show the canvas on the back, a portrait of a cheerful red-haired boy with a hoop) The Ashdown-Fyfe boy. Same year. Nobody's ever asked to see him."
      - "(The twins reach the front. They study the red-haired boy.)"
      - "AMOS: Rich kids look so *happy*."
      - "ABSALOM: Verse eleven: 'He was ginger and glad—' (They leave arguing.)"
    effects: {honor: 1, cover: 2}
```
If the twins reach the front before Cash reaches Ingram, the portrait is seen: **Disaster -20** (witnesses chr_amos, chr_absalom), and the twins write verse eleven about "the boy with Cash's eyes", which they sing at camp for a week as a joke. Hen doesn't laugh.

5. **Coda** (if `owns_portrait`): the portrait is a Cover item. Stash it, or Pomfrey will find it during the next Plunketting and hang it in the Courtesy ("I thought you'd want it near, sir."). In Ch7 it can be given to Honoria (`ch7_mother`, optional line: "Ingram. He made you look *bored*. You were bored. It's perfect.").

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Twins see the portrait | -20 | |
| Buy / moustache / swap | 0 / +3 / +2 | +1 / 0 / +1 |
| Queue-cutting tip Habit Check refined | -2 | |

### Rewards
- `owns_portrait`: the portrait (Disaster item), and Ingram's goodwill (he paints Biscuit for free in the Epilogue: "Finally. The horse.").
- Otherwise: Ingram's sketchbook page, "Boy, fidgeting" (collectible).
# MUDCAT BAYOU (Chapter 6 onward)

Cash is in exile for most of Chapter 6. Cover is retired after the reveal; these questlines use honor and, where a gang member hears of a deed, Trust.

---

## S33. `st_the_first_ferry`: The First Ferry (2 parts)

| Field | Value |
|---|---|
| Region | Mudcat Bayou: Leroux's Crossing, a rope ferry over the Mudcat channel 6 km above Crawdad Landing |
| Stranger | Baptiste Leroux (`chr_baptiste_leroux`), 61, ferryman, whose grandfather owned the bankrupt ferry that Cornelius Harrowgate I bought in 1851 to start the H.T. |
| Parts | 2: Ch6, Epilogue |
| Unlock | after `ch6_crawdad_landing` |
| Showcases | boat handling, a river fight, family history, sincere |
| Length | 12 minutes (P1), 6 minutes (P2) |
| Reason to exist | The railroad's origin story from the other end of the rope. Baptiste rants about the *founder*: the first Harrowgate, the one everybody forgot was a person. |
| Best laugh | Baptiste: "Cornelius the First paid my grandfather eleven dollars and a hat for this ferry. The hat was too small. Eleven dollars and a *too-small hat*. That's your railroad." |

### Part 1 (`st_the_first_ferry_1`): Eleven Dollars and a Hat (Ch6)

1. **Leroux's Crossing.** A flat ferry on a cable over brown water. Baptiste is hauling it by hand because the winch is broken. He charges a penny. He talks the whole way over.

> **BAPTISTE:** You know what started the biggest railroad in the country? This. *(He slaps the cable.)* Old Cornelius Harrowgate. Surveyor. Bought my grandfather's ferry when the flood broke him. Then the land both sides. Then the land both sides of *that*. Eleven dollars and a hat. The hat was too small.
> **CASH:** *(quietly)* It's in the portrait. The hat.
> **BAPTISTE:** What portrait?
> **CASH:** There's a portrait. Somewhere. Probably.

2. **Fix the winch** (a mechanical puzzle: gears, a pawl, a cracked bushing Cash replaces with a cufflink, the only brass he has left). Baptiste watches the cufflink go in and doesn't ask.
3. **Bottomfeeder toll men** (Ophelia's freelancers, not her crew) want to "tax" the ferry. River fight from the moving ferry: the ferry is a platform on a cable, and shooting the toll men's skiff lines sends them drifting downstream.
4. **After.** Baptiste brings out his grandfather's box: the bill of sale, and the too-small hat.

> **BAPTISTE:** Grandfather said the man cried when he signed. Old Cornelius. Said he'd make it right one day. Never did. Never came back. *(beat)* I'd just like one of 'em to come back. Not to pay. Just to say it was a bad deal. Just to *say* it.

```choice
id: st_the_first_ferry_1.say_it
prompt: "BAPTISTE: (holding the bill of sale) Eleven dollars. Sixty years. Never one word."
witnesses: []
options:
  - key: a
    label: "Say it."
    tag: confess
    line: "CASH: It was a bad deal, Mr. Leroux. My great-great-grandfather should never have made it. I'm sorry."
    reply:
      - "BAPTISTE: (a very long silence; the cable creaks) ...Your *what*?"
      - "CASH: Cornelius Harrowgate. The Fourth."
      - "BAPTISTE: (sitting down on the ferry deck) Sixty years. And he shows up broke, in a borrowed shirt, fixing my winch with his own jewellery."
      - "CASH: I'm not here to pay."
      - "BAPTISTE: Good. I'd have thrown it in the river. (beat) Say it again. Slower. I want to remember it right."
    effects: {honor: 4, flags_set: [baptiste_knows]}
  - key: b
    label: "Buy the hat back."
    tag: refined
    line: "CASH: I'll give you eleven dollars for the hat."
    reply:
      - "BAPTISTE: (staring) It's a too-small hat."
      - "CASH: It's the start of something. Somebody should keep it who knows that."
      - "BAPTISTE: (handing it over, slowly) Eleven dollars. Full circle. (beat) You talk like you know the family."
    effects: {honor: 1, money_usd: -11, flags_set: [has_founders_hat]}
  - key: c
    label: "Say nothing."
    line: "(CASH puts his hand on the cable and helps him haul.)"
    reply:
      - "BAPTISTE: (after a while) Good hands. Bad shirt. Thank you for the winch."
    effects: {}
```

### Part 2 (`st_the_first_ferry_2`): The Crossing (Epilogue)

1. Variants by ending:
   - **People's Line:** the People's Line has a river link: Leroux's Crossing is its ferry, under contract, at a fair price, signed. Baptiste has a new hat. It fits.
   - **Chairman (high honor) / Cousin:** an envelope from the H.T. has arrived with a formal apology for 1851, drafted by Winnie ("I found the original file. It was a bad deal. W.H."). Baptiste has framed it next to the bill of sale.
   - **Chairman (low honor) / Walk-Out:** nothing has changed. Baptiste: "Still a penny." If `baptiste_knows`: "Still waiting for that word in writing, Fourth."
2. If `has_founders_hat`, Cash can return it (honor +2): Baptiste: "Keep it. It never fit anybody."

```choice
id: st_the_first_ferry_2.crossing
prompt: "BAPTISTE: Penny, Fourth."
witnesses: []
options:
  - key: a
    label: "Pay a penny."
    tag: kind
    line: "(CASH puts down a penny. He knows exactly what it is now.)"
    reply:
      - "BAPTISTE: (biting it) Fair price."
    effects: {honor: 1}
  - key: b
    label: "Pay eleven dollars."
    line: "(CASH puts down eleven dollars.)"
    reply:
      - "BAPTISTE: (pushing ten back) Don't be a Harrowgate about it."
    effects: {}
```

### Cover / honor
| Event | Honor |
|---|---|
| P1: confess / buy hat / say nothing | +4 / +1 / 0 |
| P2: penny | +1 |
| P2: return the hat | +2 |

### Rewards
- P1: free ferry crossing forever; the winch fixed (fast route across the Mudcat channel). `has_founders_hat`: the Founder's Hat (cosmetic; too small; sits on top of Cash's head like a thimble; Pratt, post-reveal: "It's *historically* too small.").
- P2: Baptiste's bill of sale (collectible).

---

## S34. `st_board_of_frogs`: The Board of Frogs

| Field | Value |
|---|---|
| Region | Mudcat Bayou: Crawdad Landing, the Saturday frog jump on the boardwalk |
| Stranger | Mamie Tregarth (`chr_mamie_tregarth`), 44, frog trainer, five-time champion, who names her frogs after the H.T. Board of Directors |
| Unlock | after `ch6_crawdad_landing` |
| Showcases | frog-catching and frog-jumping minigames, social |
| Length | 10 minutes |
| Reason to exist | Pure comedy in the bleakest chapter. Cash is very low. A frog helps. |
| Best laugh | Mamie: "This is Ogilvy. He sleeps through every heat and wins anyway." Cash, who has sat through Mr. Ogilvy at Christmas: "That *is* Ogilvy." |

1. **The boardwalk.** A chalk circle, a crowd, a tin trophy. Mamie has a basket of bullfrogs, each in a tiny ribbon.

> **MAMIE:** Meet the Board. Brassington: only jumps if you show him a coin. The Colonel: big moustache, small jump. Lady Pennywhistle: she has eleven tadpoles. And Ogilvy. Ogilvy sleeps through every heat and wins anyway.
> **CASH:** *(with feeling)* That *is* Ogilvy.

2. Cash, exiled and miserable, is roped in because Mamie's partner has the gout. He must **catch a frog** (night frog-gigging minigame without the gig: lantern, hands, mud) and **train it** (three sessions, each a timing game).
3. **Name the frog.**

```choice
id: st_board_of_frogs.name
prompt: "MAMIE: Every frog needs a name. What's yours called?"
witnesses: []
options:
  - key: a
    label: "\"Thaddeus.\""
    line: "CASH: Thaddeus."
    reply:
      - "MAMIE: Good strong name. Mean-sounding."
      - "(The frog, Thaddeus, refuses to jump forward. It jumps sideways, consistently, into other frogs' lanes.)"
      - "MAMIE: (watching it) He's consolidating."
    effects: {flags_set: [frog_thaddeus]}
  - key: b
    label: "\"Biscuit.\""
    tag: kind
    line: "CASH: Biscuit."
    reply:
      - "(Biscuit, tied at the rail, whickers. The frog, Biscuit, jumps beautifully and looks back to be praised.)"
      - "MAMIE: She likes you."
      - "CASH: Everybody named Biscuit likes me. It's the only thing I've got."
    effects: {flags_set: [frog_biscuit]}
  - key: c
    label: "\"Present.\""
    line: "CASH: Present."
    reply:
      - "MAMIE: That's not a name. That's a word."
      - "CASH: It's the only one anybody wants me to say."
      - "(Every time Mamie calls 'Present!', the frog jumps. It is uncanny.)"
    effects: {flags_set: [frog_present]}
```

4. **The heats.** Three rounds of jump-off. The Board frogs behave as described (Brassington only jumps if Cash flicks a coin; Ogilvy wins round two asleep). Final: Cash's frog vs. Ogilvy.
5. **The final.** Cash can encourage his frog (stomp behind it, the legal method), whisper to it in French (it works suspiciously well), or let it lose to Ogilvy because Mamie needs the purse more.

> **MAMIE:** *(after, regardless)* You came here with a face like a wet Sunday. You're leaving with a face like a *dry* Sunday. That's progress, on the bayou.

### Optional and ambient lines
- **MAMIE** *(during heats)*: "Brassington's not jumping. Show him a coin. No, a *real* coin. He can tell."
- **A BOARDWALK BETTOR:** "Two bits on Ogilvy. Ogilvy always wins. Nobody knows how. He's asleep."
- **CASH** *(muttering to his frog before the final, in French)*: "Allez. For once in your life, be useful." *(Mamie: "What'd you say to it?" Cash: "Encouragement.")*
- **MAMIE** *(after, packing the Board into the basket)*: "Same time next Saturday. The Colonel's been off his food."

### Cover / honor
| Event | Honor |
|---|---|
| Throw the final for Mamie | +2 |

### Rewards
- Tin trophy (camp decoration) if won; the frog as a pet (it lives in a jar at Stiltwater once the gang returns; post-reconciliation, Pip feeds it).
- `frog_present` sets a callback: at `ch7_roll_call`, when Cash says "Present", Mamie, in the gallery, mutters "jump".
- Repeatable every Saturday; the Board frogs' behaviour rotates.

---

## S35. `st_the_vice_president`: The Vice-President

| Field | Value |
|---|---|
| Region | Mudcat Bayou: the Big Slough, a cypress maze south of Stiltwater |
| Stranger | Boone Achterberg (`chr_boone_achterberg`), 52, gator hunter with one arm and no grudge, who wants the biggest gator in the bayou caught alive for a travelling show |
| Unlock | after `ch6_bottomfeeders` |
| Showcases | legendary hunt from a boat, lasso, a swamp fight |
| Length | 15 minutes |
| Reason to exist | A legendary animal for the bayou, and a joke that lands harder after Virgil's betrayal. |
| Best laugh | Boone: "Locals call him the Vice-President. Big, slow, smiles a lot, and nobody knows what he does all day except eat." |

1. **Boone's stilt camp.** A skiff, ropes, a crate the size of a wagon. Boone lost his arm "to a different gator, an honest one".

> **BOONE:** The Vice-President. Six metres. Ninety years old, they say. Took a whole rowboat last spring. Didn't take the man in it, just the boat. Took it *personally*.
> **CASH:** Why "Vice-President"?
> **BOONE:** Big, slow, smiles a lot, nobody knows what he does all day except eat. And he's always *next* to the biggest thing in the water.

The name means something to Cash: Virgil sold the gang for a vice-presidency. A beat on Cash's face. Boone notices: "You know a vice-president?" "I knew a man who wanted to be one."

2. **Track the Vice-President** through the Big Slough by skiff (boat handling: pole, paddle, quiet). Signs: slides, bubbles, a hat floating on its own.
3. **Ironside patrol boat** is in the Slough, hunting Cash. Fight from the skiff among cypress knees; the Vice-President surfaces mid-fight and takes the Ironside boat's tiller off. Everyone stops shooting for a moment out of respect.
4. **The capture.** Lasso from the skiff (the lasso minigame on a 900 kg animal: you will be towed). Boone works the other rope.

```choice
id: st_the_vice_president.the_crate
prompt: "(The Vice-President is roped, exhausted, at the side of the skiff. BOONE's crate is waiting.)"
witnesses: []
options:
  - key: a
    label: "Into the crate."
    line: "CASH: In he goes."
    reply:
      - "BOONE: (crating him gently) He'll be the star of the show. Grand Terminus. Sunday matinees. Five cents."
      - "CASH: (watching the crate) He'll hate it."
      - "BOONE: Everybody hates their first job in the city."
    effects: {money_usd: 100, flags_set: [vp_crated]}
  - key: b
    label: "Cut him loose."
    tag: kind
    line: "(CASH cuts the ropes.)"
    reply:
      - "(The Vice-President sinks out of sight without hurry.)"
      - "BOONE: (looking at the empty water for a while) Huh. (beat) That's fair. He was here first."
      - "CASH: Some things should stay where they are."
      - "BOONE: Says the man in exile."
    effects: {honor: 3, flags_set: [vp_free]}
```

5. If `vp_crated`: in Ch7, the Vice-President is the star attraction at a Grand Terminus waterfront show, and during `ch7_terminus_by_night` an Ironside chase through the waterfront can end with Cash opening his tank (mission writers: optional environmental kill-free hazard; Ironside men flee). If `vp_free`: he is seen at the bayou siege in `ch6_stiltwater`, surfacing under an Ironside boat at a key moment (one squad removed; mission writers: optional beat).

### Optional and ambient lines
- **BOONE** *(poling)*: "Folks ask what happened to the arm. I tell 'em the truth: I asked a gator a question it didn't like."
- **BOONE** *(on the Ironside boat)*: "Those boys hunt men. I hunt gators. Gators are more honest. They tell you when they're hungry."

### Cover / honor
| Event | Honor |
|---|---|
| Crate / free | 0 / +3 |
| Killing the Vice-President (possible with enough rounds) | -5 |

### Rewards
- $100 if crated; Boone's lasso (heavy lasso: drags larger animals and men).
- The Vice-President's shed tooth (if freed, found at Boone's camp next visit; trinket).

---

## S36. `st_honest_wages`: Honest Wages

| Field | Value |
|---|---|
| Region | Mudcat Bayou: Crawdad Landing, the crawfish wharf and the traps on the back channels |
| Stranger | Celestine Marchand (`chr_celestine_marchand`), 58, crawfish boat owner, widow, who hires Cash as a deckhand for two days and pays him at the end |
| Unlock | after `ch6_crawdad_landing` |
| Showcases | trap-running work loop, boat handling, a short fight, sincere |
| Length | 12 minutes |
| Reason to exist | Sincere. The first wage Cash has ever earned. He doesn't know what to do with it. |
| Best laugh | Celestine, handing him two dollars: "That's your pay." Cash, holding it as if it might hatch: "For *what*?" Celestine: "For the work. That's how it goes. Work, then money. You never heard of it?" |

1. **The wharf, dawn.** Celestine needs a deckhand; hers quit for the cannery. Cash, exiled, has nothing but a skiff and a gun.

> **CELESTINE:** You know traps?
> **CASH:** No.
> **CELESTINE:** You know boats?
> **CASH:** Some.
> **CELESTINE:** You know how to do what you're told by an old woman who's always right?
> **CASH:** *(after a moment)* Yes. I was raised by several.

2. **Two days of trap running** (compressed): pull, empty, rebait, reset, across 30 traps; Celestine's commentary teaches the channels. Cash is slow on day one, competent by day two. Small moments: he holds the bait bucket like a soup tureen; she makes him hold it like a bucket.
3. **Trap thieves** (two brothers who rob other people's traps) on day two. A short fistfight in the shallows; Celestine hits one with a paddle and says a prayer for him at the same time.
4. **Payday.** Celestine counts out $2.00 in coins into his palm. Cash stares at it.

> **CASH:** For what?
> **CELESTINE:** For the work. Work, then money. You never heard of it?
> **CASH:** *(very quietly)* I've heard of it.

```choice
id: st_honest_wages.first_pay
prompt: "(Two dollars. Earned. The first money in his life that came from his own hands.)"
witnesses: []
options:
  - key: a
    label: "Keep it."
    line: "(CASH puts the coins in his vest pocket and buttons it.)"
    reply:
      - "CELESTINE: Don't spend it all at once."
      - "CASH: I'm not going to spend it at all."
      - "(He doesn't. The two dollars stay in his inventory as a unique item, 'First Wages', and can't be spent.)"
    effects: {flags_set: [kept_first_wages]}
  - key: b
    label: "Buy Celestine supper."
    tag: kind
    line: "CASH: Can two dollars buy supper for two?"
    reply:
      - "CELESTINE: At Boudreau's? Two dollars buys supper for two and a fight with the cook."
      - "(Supper at the wharf. Celestine tells him about her husband, who also didn't know how to hold a bucket when she met him. 'He was a bank clerk. Ran away from a bank. Same as you, I'd guess. From something with a lot of paper.')"
    effects: {honor: 2}
  - key: c
    label: "Send it to the gang."
    line: "(CASH wraps the two dollars in a scrap of oilcloth and addresses it to the Captain, Stiltwater.)"
    reply:
      - "CELESTINE: That's a strange present."
      - "CASH: It's the first honest money I ever had. She should have it."
    effects: {honor: 2, trust: 3, flags_set: [sent_first_wages]}
```

5. If `sent_first_wages`, in `ch6_the_vote` the Captain holds up two dollars during the debate and says nothing; she just puts it on the table. (Mission writers: optional beat, Trust already counted.)

### Cover / honor
| Event | Honor | Trust |
|---|---|---|
| Two days' work done | +1 | |
| Keep / supper / send | 0 / +2 / +2 | 0 / 0 / +3 |

### Rewards
- "First Wages" (unique item, if kept). Celestine's crawfish traps become a repeatable job ($1 to $2 a run; Cash's thought-caption improves each time: *"Two dollars. That's... eight of the quarter ones."*).

---

## S37. `st_against_the_heir`: The Gentlemen's Wager (2 parts)

| Field | Value |
|---|---|
| Region | Mudcat Bayou (a hunting lodge on stilts, the Pelican Club's "expedition camp"), then Grand Terminus |
| Stranger | Mr. Octavius Pell-Morrow (`chr_octavius_pell_morrow`), 49, president of the Pelican Club of Grand Terminus, who has bet $20,000 at 9 to 1 that the heir will *not* appear, and has come to the bayou with six club members to make sure |
| Parts | 2: Ch6, Ch7 |
| Unlock | after `ch6_tea_with_wren` |
| Showcases | infiltration, social bluff, a non-lethal ambush, a Convention-day chase |
| Length | 12 minutes (P1), 10 minutes (P2) |
| Reason to exist | The third kind of pursuer the premise implies: rich men who want the heir to stay lost because they bet on it. |
| Best laugh | Octavius: "We don't want to *hurt* him. Heavens. We want to *detain* him. Somewhere comfortable. With cards. Until the gavel. And then we'll let him go with a *share*." |

### Part 1 (`st_against_the_heir_1`): The Expedition (Ch6)

1. **A stilt lodge** flying a pennant: a pelican rampant. Six gentlemen in brand-new safari kit are playing whist on the veranda, with rifles they've never fired. Their guide quit. They need "a local".
2. **Cash hires on as guide** (none of them recognise him; they've only seen the twelve-year-old portrait). Octavius explains the plan over brandy.

> **OCTAVIUS:** Twenty thousand at nine to one. The heir's last seen in the swamp, they say. We find him first, we invite him to stay with us. Cards, brandy, very comfortable. Until the gavel falls. Then the Chair goes to his uncle and we all collect. Ninety thousand each.
> **CASH:** What if he says no?
> **OCTAVIUS:** Nobody says no to *cards*.

3. **The whist game.** They need a fourth. `[HABIT CHECK: refined (play whist properly, which is to say devastatingly) / rough (play like a cowboy) | 0, no gang witnesses]`. If refined, Octavius goes pale: "You play like the Bishop of Grand Terminus." Cash: "We've played." (`octavius_suspects`)
4. **The guide's choice.** Lead them into the bayou "to find the heir".

```choice
id: st_against_the_heir_1.lead_them
prompt: "OCTAVIUS: Well, guide? Where's our heir?"
witnesses: []
options:
  - key: a
    label: "Into the Big Slough."
    tag: rough
    line: "CASH: Big Slough. Deep in. Follow me close."
    reply:
      - "(A comedy of attrition: one Pelican per hazard. Mud, a gator, a wasp nest, a sudden very deep bit. Cash returns alone to the lodge and drinks their brandy.)"
      - "(The Pelicans are rescued, muddy and furious, by a Bottomfeeder flatboat the next morning, and charged for it.)"
    effects: {honor: -1, flags_set: [pelicans_muddied]}
  - key: b
    label: "Bet against them."
    tag: refined
    line: "CASH: I'll make you a side bet. A thousand says he shows up."
    reply:
      - "OCTAVIUS: (delighted) At nine to one? Done. (They shake.) How would a guide know?"
      - "CASH: Gut feeling."
    effects: {flags_set: [bet_octavius]}
  - key: c
    label: "Tell them he's dead."
    line: "CASH: He's dead. Drowned last spring. Gator."
    reply:
      - "OCTAVIUS: (raising his glass, cheerfully) Then we've won! Gentlemen, to the late heir!"
      - "(They toast. Cash drinks to himself.)"
    effects: {flags_set: [pelicans_think_dead]}
```

### Part 2 (`st_against_the_heir_2`): Odds-On (Ch7)

1. **Grand Terminus, Convention morning.** The Pelicans (unless `pelicans_think_dead`, in which case they're celebrating and in the way) have hired a hansom-cab "detainment service": three cabs with locked doors, cruising the streets around the Palace of Progress to scoop up "any gentleman answering the heir's description".
2. **Cab chase** (optional, during the approach to `ch7_union_terminal` or after it): Cash is scooped into one cab and must escape it at speed (break the door, climb onto the roof, jump to the next cab, take the reins) or bluff the driver.
3. Octavius is in the last cab.

```choice
id: st_against_the_heir_2.the_cab
prompt: "OCTAVIUS: (in the cab, a deck of cards out) Sit, sit. One rubber. Until the gavel. Ten percent of the winnings. Nobody says no to cards."
witnesses: []
options:
  - key: a
    label: "\"No.\""
    line: "CASH: No."
    reply:
      - "OCTAVIUS: (stunned) Nobody's ever—"
      - "(CASH opens the cab door at a gallop and steps out onto the Palace of Progress steps.)"
    effects: {honor: 1}
  - key: b
    label: "Collect the side bet."
    condition: "flag(bet_octavius)"
    line: "CASH: I'll take that thousand now, actually. At nine to one."
    reply:
      - "OCTAVIUS: (slowly realising) You. The guide. The whist."
      - "CASH: Present."
      - "(Octavius pays, as a gentleman must, in the cab, on the spot, nine thousand dollars, weeping.)"
    effects: {money_usd: 9000, flags_set: [octavius_paid]}
```

### Cover / honor
| Event | Honor |
|---|---|
| P1: Big Slough / side bet / "he's dead" | -1 / 0 / 0 |
| P2: "No" | +1 |

### Rewards
- P1: the Pelican Club pennant (camp decoration; the gang, post-reconciliation, uses it as a target). P2: `octavius_paid` ($9,000; the largest single payout in the game; Virgil's absence from the gang means nobody deducts anything, which Cash notices, and which plays as a small sad beat if Virgil was killed in `ch6_settling_accounts`).

---

## S38. `st_the_drowned_bell`: The Drowned Bell

| Field | Value |
|---|---|
| Region | Mudcat Bayou: Our Lady of Low Water, a chapel half-sunk in the cypress flats east of Crawdad Landing |
| Stranger | Sister Agnes Doucet (`chr_agnes_doucet`), 72, who rings a bell from a rowboat every evening over the chapel that flooded when an H.T. levee diverted the river in 1886 |
| Unlock | after `ch6_rain_check` |
| Showcases | diving (holding breath, underwater navigation), a short fight, sincere |
| Length | 10 minutes |
| Reason to exist | Sincere. A quiet place in the loudest chapter. And a straight beat about what the railroad's "economies" did to people who were never in its ledger. |
| Best laugh | Agnes: "People ask why I ring it every night. I tell them the dead like to know what time it is." (It's a soft laugh. That's the only kind here.) |

1. **Dusk.** A rowboat among the cypress, a small handbell, a nun in a rubber cape. The chapel roof is a metre above the waterline. The steeple bell is below it, in the mud.

> **AGNES:** The levee went in in eighty-six. Railroad's levee. The river went where the railroad didn't want it, which was here. We had a school. Forty children. The water came up slow. Nobody drowned. We just... left. *(She rings the handbell once.)* I ring this one because the real one's down there.

2. **Dive for the bell rope.** Underwater navigation in the chapel nave (breath meter, silt clouds, a pew maze, an angry gar). Tie Agnes's line to the steeple bell's yoke.
3. **Treasure hunters** (two men who heard there's a silver chalice in the vestry) arrive in a skiff while Cash is under. Surface to a short fight from the rowboat; Agnes refuses to row away ("This is a church, young man. I'm not leaving a church because of *amateurs*.").
4. **Raise the bell.** Cash and Agnes winch it up to the roof beam on a block and tackle. It's green with river mud and still rings.

```choice
id: st_the_drowned_bell.first_ring
prompt: "AGNES: Would you ring it? I'd like to hear it from the shore once. I never have."
witnesses: []
options:
  - key: a
    label: "Ring it."
    tag: kind
    line: "(CASH rings the bell. The sound goes out over the bayou and comes back off the trees.)"
    reply:
      - "(On the shore, AGNES closes her eyes. Somewhere in the swamp, a second bell answers: Stiltwater's dinner bell. Somebody there heard.)"
      - "AGNES: (opening her eyes) There. Now they know what time it is."
    effects: {honor: 3, flags_set: [drowned_bell_rung]}
  - key: b
    label: "Let Agnes ring it."
    line: "CASH: You ring it, Sister. I'll listen from the shore."
    reply:
      - "(AGNES rings it, long and steady. CASH stands on the shore alone and listens to the whole thing.)"
    effects: {honor: 2}
```

5. If `drowned_bell_rung` and the Stiltwater dinner bell answered: a camp bark plays at Stiltwater after the gang returns: **DEE:** "Somebody rang a church bell out east one night. I rang back. Don't know why. Felt like somebody was asking if we were still here."

### Cover / honor
| Event | Honor |
|---|---|
| Leave the treasure hunters alive | +1 |
| Ring / Agnes rings | +3 / +2 |
| Take the silver chalice | -5 |

### Rewards
- The chapel becomes a rest point: sleeping in the rowboat restores health and cores fully and plays the bell at dusk.
- Agnes's rosary (trinket; while carried, honor gains from kind acts in the bayou +1).
# THE GILDED DELTA (Chapter 7 onward)

Chapter 7 runs on the Convention clock. Stranger questlines here do not advance it ("the closing gavel, like all gavels, waits for a man to finish his errands"); several feed modifiers into Chapter 7 missions.

---

## S39. `st_first_refusal`: First Refusal

| Field | Value |
|---|---|
| Region | The Gilded Delta: Grand Terminus, Newspaper Row and the rooftops of the Printing District |
| Stranger | Mickey "Scoop" Dunne (`chr_scoop_dunne`), 12, newsboy, who has got hold of a photograph that could sell ten thousand copies |
| Unlock | after `ch7_the_big_city` |
| Showcases | rooftop chase, traversal, social |
| Length | 10 minutes |
| Reason to exist | A chase across the city's rooftops, and a kid who's a better businessman than any Board member. |
| Best laugh | Scoop: "I'm not *blackmailing* you, mister. I'm offering you *first refusal*." |

1. **Newspaper Row.** A boy is shouting a headline that hasn't been printed yet: "HEIR IN THE CITY! PHOTOGRAPH! SEE HIS FACE! TOMORROW'S EDITION!" He holds up a glass plate. It's one of Tilley's: Cash, in evening dress, mid-escape from the Courtesy, Chapter 1, hanging off a window.

> **SCOOP:** Bought it off a photographer for a dollar. Fella said it was "a nobody falling out of a train". I know a somebody when I see one. *(He looks at Cash. Looks at the plate. Grins.)* Oh, I *really* know a somebody.

2. He runs. **Rooftop chase** across the Printing District: drying lines of newsprint, skylights, a plank bridge between tenements, a rival newsboy gang throwing rolled papers. Scoop knows every route. The player catches him by out-thinking him (cut across a press-room catwalk) or out-running him.
3. **Cornered** on a water tower.

```choice
id: st_first_refusal.first_refusal
prompt: "SCOOP: Ten thousand copies at two cents. That's two hundred dollars. What's your offer?"
witnesses: []
options:
  - key: a
    label: "Pay two hundred."
    tag: refined
    line: "CASH: Two hundred. And you forget my face."
    reply:
      - "SCOOP: (counting; then, appalled) You didn't even haggle. Mister, you can't go round not haggling. They'll eat you alive in this town."
      - "(He hands over the plate and, out of pity, ten cents change.)"
    effects: {money_usd: -200, flags_set: [has_tilley_plate]}
  - key: b
    label: "Haggle."
    tag: rough
    line: "CASH: Twenty dollars and I don't drop you off this water tower."
    reply:
      - "SCOOP: (impressed) Thirty and you buy all my papers today."
      - "CASH: Twenty-five."
      - "SCOOP: Done. (Spits in his palm. Holds it out.)"
      - "(CASH hesitates for a full two seconds, then spits and shakes.)"
    effects: {money_usd: -25, flags_set: [has_tilley_plate]}
  - key: c
    label: "Give him a better story."
    tag: kind
    line: "CASH: Burn it, and tomorrow morning I'll tell you where the heir'll be at noon. Before anyone."
    reply:
      - "SCOOP: (narrowing his eyes) Exclusive?"
      - "CASH: Exclusive."
      - "SCOOP: (dropping the plate off the tower; it smashes in an alley) Done. If you're lying, I'll put you in the *society pages*."
    effects: {honor: 1, flags_set: [scoop_exclusive]}
```

4. **Coda.** `scoop_exclusive`: on the morning of `ch7_roll_call`, Scoop is on the Palace of Progress steps shouting "HEIR TO APPEAR AT NOON! EXCLUSIVE!" before anyone knows it, and sells out. The crowd outside the Palace is larger; Ironside can't use the main steps (mission writers: closes one Ironside approach).

### Optional and ambient lines
- **RIVAL NEWSBOY** *(throwing a rolled paper)*: "That's OUR roof, Dunne! Get off OUR roof!"
- **SCOOP** *(mid-chase, over his shoulder)*: "You're fast for a rich fella! I mean a poor fella! I mean a FELLA!"
- **SCOOP** *(any later meeting on Newspaper Row)*: "Morning, mister. Paper? No charge for you. You're bad for business but good for news."

### Cover / honor
| Event | Honor |
|---|---|
| Pay / haggle / exclusive | 0 / 0 / +1 |
| Knocking Scoop off the roof | not possible (he grabs a drainpipe and laughs) |

### Rewards
- `has_tilley_plate`: the glass plate (collectible; can be given to Honoria in `ch7_mother` for an extra line: "You were *never* that graceful. Who took this?"). Scoop sells papers to Cash at half price forever (newspapers are lore collectibles).

---

## S40. `st_shake_hands_with_the_heir`: Shake Hands with the Heir

| Field | Value |
|---|---|
| Region | The Gilded Delta: the Exposition midway outside the Palace of Progress |
| Stranger | Florian Duckett (`chr_florian_duckett`), 40, souvenir man: heir rivets, heir spoons, heir teacups, and a booth labelled SHAKE HANDS WITH THE HEIR (LIKENESS), 10 CENTS |
| Unlock | after `ch7_the_big_city` |
| Showcases | disguise-in-plain-sight minigame, social, a pickpocket chase |
| Length | 10 minutes |
| Reason to exist | The best disguise in Grand Terminus is to be paid to be yourself. |
| Best laugh | Florian, auditioning Cash: "No, no. Too *grim*. The heir is *jolly*. Every paper says so. Smile like you own a railroad." Cash: "That's how I'm smiling." |

1. **The midway.** Florian's "heir likeness" (an out-of-work actor) has quit after being netted twice by over-eager Tuttle teams. Florian needs a replacement for the Convention-week rush. Ironside watchers are scanning the midway crowd. Florian looks at Cash.

> **FLORIAN:** You. Tall, sad, decent hands. Ever done any acting?
> **CASH:** All the time.
> **FLORIAN:** Can you do posh?
> **CASH:** *(a pause)* I can try.

2. **The audition.** Florian coaches Cash to be "the heir" as the public imagines him: jolly, waving, saying "Capital!" Every note is wrong. The player can play it Florian's way (cartoon heir) or Cash's way (real heir: bored, polite, perfect). Each customer reacts.
3. **The booth shift** (minigame: 12 customers in 5 minutes, each a handshake and a line). Ironside watchers pass the booth repeatedly and never look twice at the "likeness". A Plunkett agent does: Barty Finch, in a disguise of his own (a souvenir seller), queues, shakes hands, and gasps.

> **BARTY:** *(whispering)* Sir! It's me! I'm not Agent Finch! I'm a local souvenir seller!
> **CASH:** *(whispering)* I'm not the heir. I'm a likeness.
> **BARTY:** *(overwhelmed with professional admiration)* Oh, that's *beautiful*.

4. **A pickpocket** works the queue, lifting purses while people shake the heir's hand. Florian is blamed. Chase through the midway (a carousel, a model locomotive exhibit, the Hall of Gears).

```choice
id: st_shake_hands_with_the_heir.which_heir
prompt: "(Shift's end. A small girl at the front of the queue, holding a heir teacup.) GIRL: Are you really him?"
witnesses: []
options:
  - key: a
    label: "\"No. Just a likeness.\""
    line: "CASH: No, miss. Just a likeness."
    reply:
      - "GIRL: (disappointed, then brightening) My pa says the real one's a coward."
      - "CASH: (crouching to her height) Your pa might be right. Do you know what a coward does when he's found out?"
      - "GIRL: Runs?"
      - "CASH: Not this time."
    effects: {honor: 1}
  - key: b
    label: "\"Yes.\""
    tag: half_truth
    line: "CASH: Yes. But don't tell anyone. It's a secret."
    reply:
      - "GIRL: (solemnly) I won't. (She tells everyone. Nobody believes her. They all say 'that's the likeness, dear'.)"
    effects: {}
  - key: c
    label: "Sign her teacup."
    tag: refined
    line: "(CASH signs the teacup, C. P. Harrowgate IV, in the hand he learned at seven.)"
    reply:
      - "FLORIAN: (looking at the signature over the girl's shoulder; going quiet) ...That's the real hand. I've seen the bond certificates. (beat) Shift's over, friend. Here's your wage. And here's a hat. Take the back way."
    effects: {flags_set: [florian_knows]}
```

### Cover / honor
| Event | Honor |
|---|---|
| Catch the pickpocket and clear Florian | +2 |
| Likeness / yes / sign | +1 / 0 / 0 |

### Rewards
- Wages: $1.50 ("ten cents a hand, less the booth"), a Heir Souvenir Teacup (collectible; post-ending, Pip collects them).
- For the rest of Ch7, the likeness booth is a **safe spot**: standing in it drops Ironside and lawmen search to zero (Plunkett agents still see you and wave). `florian_knows`: Florian stocks a "Real Heir Signature" teacup in the Epilogue and sells it for $5. It sells out.

---

## S41. `st_regrettable_but_necessary`: Regrettable but Necessary

| Field | Value |
|---|---|
| Region | The Gilded Delta: Grand Terminus, the H.T. freight docks, a cellar under a chandler's shop |
| Stranger | Bridget "Ma" Kavanagh (`chr_bridget_kavanagh`), 57, runs a bare-knuckle club for H.T. dockworkers; rants about the Harrowgates the way other people breathe |
| Unlock | after `ch7_the_big_city` |
| Showcases | fistfight ladder (five bouts), social, a sincere ending |
| Length | 15 minutes |
| Reason to exist | The workers' side of the H.T., in the city. The joke is never on them. The joke is a rich man learning to take a punch for the first time from people who've been taking the railroad's for years. |
| Best laugh | Ma, wrapping Cash's hands: "You've got hands like a bishop. Soft as a christening. We'll fix that." |

1. **The cellar.** Lamps, a chalk ring, a hundred dockers. Ma runs the book. Purses go to men laid off without notice when the H.T. "rationalised" the night shift.

> **MA:** Every man in this cellar loaded Harrowgate freight. Every one of them got a letter from Harrowgate saying "regrettable but necessary". You know what's regrettable? Their *fists*. You know what's necessary? *Rent*. *(to Cash)* You fighting or watching?

2. **The ladder: five bouts** (fistfight system). Each opponent is a docker with a style and a grievance Ma announces:
   - **Ned Moran** (`chr_ned_moran`), crane man: "Lost his job to a steam winch. Hits like one." Bark: "Winch never apologised either."
   - **The Hennessey twins** (tag rules: one at a time, they swap without warning; they never speak, only nod).
   - **Sully Breen** (`chr_sully_breen`), night foreman: "Laid off on his twenty-fifth anniversary. They sent a cake. He ate it. He's still angry." Bark: "It was a *sponge*."
   - **Dermot Kavanagh** (`chr_dermot_kavanagh`), Ma's son, a southpaw. Bark: "Ma says don't hit the face. Yours, I mean. She likes it."
   - **Ma.** She's 57. She's the hardest bout.
3. Between bouts, Ma talks about the H.T. Cash listens. `[HABIT CHECK: refined (correct her: "it was the Board that voted the night-shift cuts, not the Chair") / rough (nod) | 0, no gang witnesses]`. If refined: Ma, slowly: "How'd you know it was the Board?"
4. **Before the last bout**, Ma takes Cash aside.

```choice
id: st_regrettable_but_necessary.ma
prompt: "MA: You fight like a man who learned from a book and a beating. Which are you, rich boy?"
witnesses: []
options:
  - key: a
    label: "\"The book.\""
    tag: half_truth
    line: "CASH: The book. The beating came later."
    reply:
      - "MA: (cracking her knuckles) Then let's finish the beating."
    effects: {}
  - key: b
    label: "Tell her."
    tag: confess
    line: "CASH: My name's Harrowgate."
    reply:
      - "MA: (very still; the cellar goes quiet around them) Say that again."
      - "CASH: Cornelius Harrowgate. I didn't sign the letters. But I didn't stop them either."
      - "MA: (after a very long time) ...Then get in the ring. And don't you dare go easy on me."
    effects: {honor: 3, flags_set: [ma_knows]}
```

5. **The final bout.** If `ma_knows`, the cellar knows too; the crowd is silent. Win or lose, the result is the same afterwards: Ma pulls Cash up off the chalk.

> **MA:** That's one Harrowgate who's been hit by a docker. *(to the cellar)* Only took fifty years.

6. If `ma_knows`, the dockers decide, by show of hands, to keep it quiet "till the man's had his chance". Ma: "But if you get in that chair and you forget this cellar, we'll find you. All of us. At once."

### Cover / honor
| Event | Honor |
|---|---|
| Fight the ladder clean (no weapons) | +2 |
| Tell her | +3 |
| Draw a gun in the cellar | -5, bouts end |

### Rewards
- Purses ($5 per bout won; Cash can donate them to the laid-off fund, honor +1 each).
- `ma_knows`: the dockers become allies in `ch7_union_terminal` (mission writers: a crowd of dockers blocks one Ironside reinforcement route at the freight yard: "Regrettable but necessary.").
- Brass knuckles, Ma's (melee: "Kavanagh Knuckles").

---

## S42. `st_the_brass_filly`: The Brass Filly

| Field | Value |
|---|---|
| Region | The Gilded Delta: Grand Terminus, the Esplanade and the shore road to the Exposition grounds |
| Stranger | Miss Hypatia Grubb (`chr_hypatia_grubb`), 33, engineer, builder of a steam carriage she calls the Brass Filly, which she has entered in the Exposition's Hall of Progress against every railroad on earth |
| Unlock | after `ch7_the_big_city` |
| Showcases | horse vs. machine race, mechanical repair, social |
| Length | 12 minutes |
| Reason to exist | Horses as characters: Biscuit against the future. And a woman engineer the Board won't listen to, who is not Winnie, and who knows Winnie. |
| Best laugh | Hypatia: "The Brass Filly does fourteen miles an hour, never tires, and only explodes on Tuesdays." Cash: "It's Tuesday." Hypatia: "I *know*." |

1. **The Esplanade.** A gleaming, smoking, three-wheeled steam carriage with a brass horse's head bolted to the front. Hypatia is arguing with an Exposition judge who says "horseless carriages are a fad, like bathing".
2. She needs a proof: beat a fine horse on the shore road, 8 km, in front of the newspapers. Every rider in Grand Terminus has refused. She sees Biscuit.

> **HYPATIA:** That's an Akhal-Teke. Golden. You don't see one of those outside a Harrowgate stable.
> **CASH:** I get that a lot.
> **HYPATIA:** Winnie Harrowgate says her cousin rode one out of the stables and never came back.
> **CASH:** *(stiffly)* Sounds like a horse thief.
> **HYPATIA:** She says he was the only one in the family who ever asked her how a boiler worked.

3. **The race.** 8 km, shore road, sand flats, a toll bridge, the Exposition gate. The Brass Filly is faster on the flat and dies on hills; Biscuit is faster off the line and on the sand. Halfway, the Mare's safety valve sticks (it's Tuesday). Hypatia is in danger.

```choice
id: st_the_brass_filly.valve
prompt: "(The Brass Filly is screaming steam. HYPATIA is wrestling the valve. The finish is 600 m away.)"
witnesses: []
timer_s: 5
default: b
options:
  - key: a
    label: "Win the race."
    line: "(CASH rides on.)"
    reply:
      - "(Biscuit crosses the line. Behind her the Brass Filly vents with a noise like a cathedral organ falling down stairs. HYPATIA climbs out, black with soot, unhurt, laughing.)"
      - "HYPATIA: Tuesday!"
    effects: {money_usd: 50}
  - key: b
    label: "Shoot the valve open."
    tag: kind
    line: "(CASH turns in the saddle and shoots the stuck valve lever clean off its pin.)"
    reply:
      - "(The pressure goes up in a white plume. The Brass Filly, relieved, surges forward. They cross the line together.)"
      - "HYPATIA: (through the steam) That was a ten-centimetre lever at forty metres at a gallop!"
      - "CASH: It was a big lever."
    effects: {honor: 2, flags_set: [brass_filly_dead_heat]}
```

4. **The judge**, at the finish, rules a horse cannot be beaten by "a kettle". Hypatia is ready to give up. Cash can help her get into the Hall of Progress another way.

```choice
id: st_the_brass_filly.the_hall
prompt: "HYPATIA: They won't let a woman's kettle into the Hall. Not this year. Not any year."
witnesses: []
options:
  - key: a
    label: "\"Ask Winnie.\""
    tag: kind
    line: "CASH: Ask Winifred Harrowgate. Tell her the man with the gold horse sent you. She'll know."
    reply:
      - "HYPATIA: (very slowly) ...She will, won't she."
    effects: {honor: 1, flags_set: [hypatia_to_winnie]}
  - key: b
    label: "Drive it in."
    tag: rough
    line: "CASH: Then don't ask. Drive it through the side door."
    reply:
      - "(Hypatia drives the Brass Filly through the Hall of Progress's service doors and parks it between two locomotives. By the time the judges arrive, three hundred people are queuing to see it.)"
    effects: {flags_set: [brass_filly_in_hall]}
```

### Cover / honor
| Event | Honor |
|---|---|
| Valve shot | +2 |
| Winnie | +1 |

### Rewards
- $50 purse (if won outright). Hypatia's spare pressure gauge (trinket).
- `hypatia_to_winnie`: in the Epilogue (Cousin / People's Line), the H.T. has an Experimental Road Vehicles office, run by Hypatia. `brass_filly_in_hall`: during `ch7_through_the_wall`, the Brass Filly is parked in the Hall; Nell, driving the locomotive, swerves to avoid it ("NOT THE KETTLE!") (mission writers: optional bark).

---

## S43. `st_please_dont_name_me`: Please Don't Name Me

| Field | Value |
|---|---|
| Region | The Gilded Delta: the Apiary Gardens, a Grand Terminus park with public hives |
| Stranger | Algernon Harrowgate-Twill (`chr_algernon_twill`), 44, Cash's second cousin twice removed, beekeeper, the most minor Harrowgate alive, who has heard a rumour about Article XIV |
| Unlock | after `ch7_measured` |
| Showcases | social, a beehive gunfight (bees are a hazard to everyone), a family scene |
| Length | 10 minutes |
| Reason to exist | The only Harrowgate who wants the Chair less than Cash does. |
| Best laugh | Algernon, on his knees among the hives: "Cousin. Cornelius. I am begging you. If you invoke Article Fourteen, *please* don't name me. I keep *bees*." |

1. **The Apiary Gardens.** A man in a veiled hat is tending public hives. He recognises Cash instantly (family nose) and falls to his knees.

> **ALGERNON:** Cornelius. It's Algernon. Twill. Your father's cousin's boy. We met at your christening. You were sick on me.
> **CASH:** I'm sorry.
> **ALGERNON:** I've treasured it. *(beat)* Listen. The agency's been asking which relatives are "of sound character". They asked about *me*. Someone's told the Board that if you name a successor, it might be a *Harrowgate*. Cornelius, I'm the only other Harrowgate left with sound character. Everyone else is Thaddeus or dead.
> **CASH:** There's Winnie.
> **ALGERNON:** *(with enormous relief)* Oh, thank God, there's Winnie.

2. **Ironside arrives**: Thaddeus has also heard Algernon's name. Four men have come to "persuade" Algernon to leave the city before roll call. Gunfight among the hives: stray shots break hives; bees swarm everyone in the area (blurred vision, damage over time); Algernon in his veil is immune and calmly smokes the hives to steer the swarm onto Ironside.

> **ALGERNON:** *(moving through the swarm with a smoker like a priest with incense)* Excuse me. Excuse me. Sorry. They're not angry at you. They're angry at *him*.

3. **After.** Algernon makes honey tea in his shed. He's the only family member Cash has talked to in years who doesn't want anything from him.

```choice
id: st_please_dont_name_me.promise
prompt: "ALGERNON: Promise me. Not me. Anybody but me."
witnesses: []
options:
  - key: a
    label: "\"I promise.\""
    tag: kind
    line: "CASH: I promise. You'll never sit on a board, Algernon."
    reply:
      - "ALGERNON: (closing his eyes in bliss) Thank you. (beat) I'll send you honey. Every year. To wherever you are. Care of any post office."
    effects: {honor: 1, flags_set: [algernon_spared]}
  - key: b
    label: "\"Maybe I'll name the bees.\""
    line: "CASH: Maybe I'll name the bees."
    reply:
      - "ALGERNON: (considering it seriously) They'd be very good at it. They're excellent at consolidation. But they'd sting Brassington."
      - "CASH: That's the point."
    effects: {flags_set: [bees_considered]}
  - key: c
    label: "\"Would you, though?\""
    line: "CASH: Would you take it, Algernon? If you had to?"
    reply:
      - "ALGERNON: (long pause) ...I'd keep the branch lines open. All of them. And put a hive on every station roof. (beat) Don't you dare. Name Winnie."
    effects: {}
```

4. Builders: `bees_considered` unlocks one extra joke line in the secret Horse ending at `ch7_roll_call` (Cash, before naming Biscuit: "I considered the bees.").

### Cover / honor
| Event | Honor |
|---|---|
| Protect Algernon | +2 |
| Promise | +1 |

### Rewards
- A jar of Harrowgate-Twill honey (consumable: full stamina, and cures the bee-sting status).
- Algernon's smoker (tool: calms hives; also pacifies one guard dog).
- Epilogue: a jar of honey arrives at Second Thoughts, addressed "Cornelius, c/o Any Post Office". Ida (S23) delivers it.

---

## S44. `st_nine_to_one`: Nine to One

| Field | Value |
|---|---|
| Region | The Gilded Delta: Grand Terminus, Pettigrew's Turf & Sundry Commission Rooms, Bookmakers' Alley |
| Stranger | Solomon "Odds" Pettigrew (`chr_solomon_pettigrew`), 61, bookmaker, the man offering 9 to 1 against the heir appearing at roll call; a philosopher of probability and a terrible gossip |
| Unlock | after `ch7_the_big_city` |
| Showcases | social, a betting choice, a collection gunfight, an ending-variant payoff |
| Length | 10 minutes (+ 3 minute payoff in the Epilogue) |
| Reason to exist | Cash can bet on himself. That's the whole joke, and it's a good one. |
| Best laugh | Odds: "Nine to one against. You know why? Because a man who's run for six years doesn't stop running for a *chair*. He stops for something else. I just haven't worked out what." |

1. **The commission rooms.** A chalkboard: HARROWGATE HEIR TO ANSWER ROLL CALL: 9-1 AGAINST. Below it, smaller: WILL IT RAIN AT THE GAVEL: EVENS. WILL THE COLONEL FALL ASLEEP: 1-4 ON. Odds Pettigrew, in a striped waistcoat, takes Cash's measure.

> **ODDS:** Bet, sir? Heir's at nine to one against. Best price in the city.
> **CASH:** Why so long?
> **ODDS:** Psychology. A man who's run six years doesn't stop for a chair. He stops for something else. Love. Guilt. A good argument. *(He looks at Cash a moment too long.)* You've a gambler's face, sir. Only a gambler's never this *sad*.

2. Odds's price moves with world state: if `clarion_ill_be_there` (S13) the board reads 3 to 1; if `scoop_exclusive` (S39) the morning of roll call it drops to evens and Odds is furious ("Who's been TALKING?").
3. **Bet on yourself.**

```choice
id: st_nine_to_one.the_bet
prompt: "ODDS: How much, sir, and which way?"
witnesses: []
options:
  - key: a
    label: "Bet on the heir."
    line: "CASH: A hundred dollars. On the heir. To appear."
    reply:
      - "ODDS: (writing the slip, slowly) A hundred on 'Present'. (He looks up.) Sir, you understand most people bet *against* this."
      - "CASH: I've a feeling."
      - "ODDS: (holding the slip out, not letting go of it yet) You hold that pen like a man who's signed things."
    effects: {money_usd: -100, flags_set: [bet_on_self]}
  - key: b
    label: "Bet against the heir."
    tag: rough
    line: "CASH: A hundred. Against."
    reply:
      - "ODDS: (writing it) Sensible money. Everyone knows the boy's a coward."
      - "CASH: (very evenly) Everyone does."
    effects: {money_usd: -100, flags_set: [bet_against_self]}
  - key: c
    label: "Don't bet."
    line: "CASH: I don't bet on people. Only cards."
    reply:
      - "ODDS: Wise. People are much worse odds. (beat) But they're more interesting."
    effects: {}
```

4. **Collection trouble.** Ironside men come in to place a very large bet against the heir ("from a gentleman who'd rather not be named") and then try to *rig* it: they want Odds to post the heir as "withdrawn" on the morning of roll call, to start a panic. Odds refuses. Gunfight in the commission rooms; chalk dust, a ticker machine, the cashier's cage. Odds keeps calling the odds of the fight as it happens ("Two to one on the tall fella! Evens on the cage!").
5. **The slip.** Odds, after, sees the Ironside man's bet slip. It's signed T.H.

> **ODDS:** *(looking from the slip to Cash)* Ah. *(beat)* Now *that* moves the price.

### Payoff (`st_nine_to_one` epilogue coda)
Variants by ending (all 3 to 5 lines):
- **Answered "Present" (Chairman, Cousin, People's Line, Horse):** `bet_on_self` pays $900. Odds hands it over: "I lost forty thousand on you, sir. Best money I ever lost. Felt like history." If `bet_against_self`: "You bet against yourself and *won*. No you didn't. You lost a hundred dollars. Congratulations."
- **Walk-Out:** `bet_against_self` pays $900. Odds: "You knew. You knew all along." Cash: "I didn't." Odds: "No. I don't think you did. That's the saddest money I've ever paid."

### Cover / honor
| Event | Honor |
|---|---|
| Defend the commission rooms | +2 |
| Betting either way | 0 |

### Rewards
- The bet (above). Odds's slide rule of probability (trinket; at poker tables, shows one opponent's likely hand strength once per game: "A good bookmaker's friend.").
- The T.H. bet slip (evidence; if delivered to Bligh with the Ledger, adds a line to the Ch7 arrest: "And for betting against his own nephew, which isn't a crime, but I'm *noting* it.").
# HICKORY HOLLOWS (free roam from Chapter 2; the Epilogue hub)

**Gating note.** Plot.md makes Hickory Hollows the Epilogue hub. These questlines assume the region is reachable by road east of Buttermilk Valley from Chapter 2, with the Epilogue parts tied to Second Thoughts. If the world agent locks the Hollows until the Epilogue, every Part 1 here moves to the Epilogue and plays its post-reveal variant (Cover lines drop out; honor and the stated flags still apply).

---

## S45. `st_the_long_feud`: The Long Feud

| Field | Value |
|---|---|
| Region | Hickory Hollows: Pruitt Ridge and Lusk Holler, either side of Fussing Creek |
| Strangers | Jethro Pruitt (`chr_jethro_pruitt`), 70, and Ivy Lusk (`chr_ivy_lusk`), 69, heads of two families who have been feuding for forty-one years over a boundary nobody can remember |
| Unlock | Ch2 (free roam), or the Epilogue |
| Showcases | investigation, a crossfire gunfight you must end without killing, a peace dinner with Habit Checks |
| Length | 15 minutes |
| Reason to exist | Cash's upbringing is useless for robbing trains and perfect for ending a feud: he has seated hostile bishops. |
| Best laugh | Cash, laying out the peace dinner: "Pruitts on the left, Lusks on the right, the dog in the middle. Nobody sits facing a window. Nobody sits within reach of the gravy." Ivy: "Who *are* you?" |

1. **Fussing Creek.** Rifle shots ping across the water every afternoon at four, by long habit. Jethro and Ivy both hail Cash from opposite banks, both demanding he take their side.

> **JETHRO:** Forty-one years! They moved the stake!
> **IVY:** WE never moved a stake! THEY moved the stake!
> **JETHRO:** Ask anybody!
> **IVY:** Anybody's dead!

2. **Investigate the stake.** Follow the creek to the old boundary marker (a cairn), then the stake (an iron rod), then a third marker nobody mentioned: a brass survey pin stamped **H.T. 1852**. The railroad's surveyors moved the line, forty-one years ago, to put both families' best bottom land in the right-of-way. Neither family took it. They blamed each other instead.
3. **The four o'clock crossfire.** Both families open up as usual, with Cash in the middle of the creek holding the survey pin. A gunfight where the objective is to disarm: shoot rifles out of hands, knock men flat, never kill. Each kill: honor -3 and the feud restarts with a new grievance.
   - Barks: **PRUITT COUSIN:** "He's on Lusk land! No, Pruitt land! No, he's in the *creek*!" / **LUSK COUSIN:** "Stop shooting, Jethro, he's got something shiny!"
4. **The pin.** Both elders come down to the water to look at it.

> **IVY:** *(reading it)* H. T.
> **JETHRO:** *(reading it)* Eighteen fifty-two.
> **IVY:** Harrowgate.
> **JETHRO:** *(after a long silence)* Well, damn. I've been shooting at you for the railroad.

5. **The peace dinner.** Cash proposes a dinner on the bridge. The seating, the order of toasts and the carving are a minigame: three Habit Checks in a row, and here the *refined* option is the one that works.
   - `[HABIT CHECK: refined (seat both elders at the head, side by side, so neither is above the other) / rough (let them sit where they like) | 0; refined prevents a brawl]`
   - `[HABIT CHECK: refined (toast the dead of both families before the living) / rough ("drink") | 0; refined makes Ivy cry]`
   - `[HABIT CHECK: refined (carve the ham so each family gets an end) / rough (hack it) | 0]`
   - If a gang member is along (Hen, Pratt or Lettie may come in Ch2 to Ch5 free roam), each refined check also costs Cover -2.

```choice
id: st_the_long_feud.the_toast
prompt: "IVY: (standing, glass raised, voice shaking) Somebody say something. I can't."
witnesses: []
options:
  - key: a
    label: "Toast the dead."
    tag: refined
    line: "CASH: To the Pruitts and the Lusks in the ground on both sides of this creek. Who never knew it was the railroad."
    reply:
      - "(Silence. Then JETHRO raises his glass. Then everybody.)"
      - "JETHRO: (to Ivy) My brother Amon. Your boy Caleb. Eighteen seventy."
      - "IVY: I know, Jethro. I've always known."
    effects: {honor: 3, flags_set: [feud_ended]}
  - key: b
    label: "Toast the railroad."
    tag: rough
    line: "CASH: To the Harrowgates. May they all fall in this creek."
    reply:
      - "(A roar from both sides. Two families cheering the same curse for the first time in forty-one years.)"
      - "IVY: (laughing, wiping her eyes) Well, that's something we can agree on."
    effects: {honor: 1, flags_set: [feud_ended]}
```

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Each kill in the crossfire | | -3 |
| Each refined dinner check (only if a gang member is present) | -2 | |
| Toast the dead / curse the Harrowgates | | +3 / +1 |

### Rewards
- The H.T. survey pin (document; with the Ledger, Bligh adds it to the Consolidation file: "forty-one years of a lie in one brass pin").
- Both families become friendly: free moonshine and ammunition resupply at either homestead. In the Epilogue, the bridge has a sign: FUSSING CREEK. FUSSING CONCLUDED 1893.

---

## S46. `st_black_damp`: Black Damp

| Field | Value |
|---|---|
| Region | Hickory Hollows: Second Thoughts (the doctor's surgery), then Black Damp, a coal camp 11 km up the hollows |
| Stranger | Dr. Naomi Whitlock (`chr_naomi_whitlock`), 45, the only doctor in the Hollows, who runs a free clinic and whose horse has just gone lame |
| Unlock | Ch2 (free roam), during a hailstorm; or the Epilogue |
| Showcases | night ride in severe weather, horse handling, a short ambush; sincere |
| Length | 12 minutes |
| Reason to exist | Sincere. Horses as characters: a ride where Biscuit matters. And a coal camp the H.T.'s mining arm never paid a doctor for. |
| Best laugh | Naomi, clinging on behind Cash at a gallop: "Do you always ride like you're late for a *ball*?" Cash: "Usually I'm escaping one." |

1. **Second Thoughts, a hailstorm.** A woman with a medical bag is shouting at a lame horse in the surgery yard. A boy from Black Damp has run 11 km to fetch her: his mother's baby is coming wrong.

> **NAOMI:** You. Is that horse fast?
> **CASH:** She's the fastest thing in the Territory.
> **NAOMI:** Then she can carry two.

2. **The ride.** 11 km uphill in hail, at night, double-mounted. Hail reduces visibility and stamina; lightning spooks horses; a washed-out bridge forces a detour through a creek. Biscuit's bond level matters: at high bond she takes the creek without refusal. The boy rides behind on a mule, falling further back. The player can slow to keep him in sight or not.
3. **A deadfall ambush** on the hollow road: three men who rob anyone travelling at night. Cash has a passenger and no time.

```choice
id: st_black_damp.ambush
prompt: "(Three men step out of the hail with rifles. NAOMI's hands tighten on your coat.)"
witnesses: []
timer_s: 4
default: a
options:
  - key: a
    label: "Ride through."
    tag: rough
    line: "(CASH spurs Biscuit straight at them.)"
    reply:
      - "(They scatter. One shot goes past. Biscuit doesn't break stride.)"
      - "NAOMI: (breathless) I'm going to be very cross with you later. Not now."
    effects: {}
  - key: b
    label: "\"It's the doctor.\""
    tag: kind
    line: "CASH: (shouting over the hail) It's Dr. Whitlock! There's a baby at Black Damp!"
    reply:
      - "(The men lower their rifles. One of them takes his hat off.)"
      - "ROBBER: She did my ma's leg. Go on. Go on, then!"
    effects: {honor: 2}
```

4. **Black Damp.** A cabin by the slag heap. Naomi goes in. Cash's jobs: boil water, keep the fire up, hold a lamp steady when called, and keep the father, a coal miner, from walking out into the storm. This beat plays straight, mostly through waiting. A long wait, compressed, with the hail stopping.

> **MINER:** The company doctor charges four dollars a visit. Then they take it out of the pay. She doesn't charge anything.
> **CASH:** How does she live?
> **MINER:** Don't know. Badly, I think.

5. **Dawn.** A baby crying. Naomi comes out, exhausted, sleeves rolled, and sits on the step next to Cash.

```choice
id: st_black_damp.the_step
prompt: "NAOMI: Girl. Both fine. (She closes her eyes.) Thank your horse for me."
witnesses: []
options:
  - key: a
    label: "Fund the clinic."
    tag: refined
    line: "(CASH puts every dollar he has on the step beside her.)"
    reply:
      - "NAOMI: (opening one eye) That's a lot of money for a man in that coat."
      - "CASH: It's not mine. It's never been mine. It just keeps arriving."
      - "NAOMI: (pocketing it, without argument) Then it can arrive here."
    effects: {honor: 3, money_usd: -100}
  - key: b
    label: "Thank Biscuit."
    tag: kind
    line: "(CASH goes to Biscuit, puts his forehead to hers, and says something in French nobody else hears.)"
    reply:
      - "NAOMI: (watching) What did you say to her?"
      - "CASH: Thank you. And that I'm sorry about the hail."
    effects: {honor: 1, flags_set: [biscuit_thanked]}
```

### Cover / honor
| Event | Honor |
|---|---|
| Reach Black Damp in time | +3 |
| Leaving the boy behind on the road | -1 |
| Ride through / call out | 0 / +2 |
| Fund / thank Biscuit | +3 / +1 |

### Rewards
- The family names the baby. Variants by Cash's honor: high, "Biscuit" ("after the horse"); otherwise "Naomi".
- Dr. Whitlock treats Cash and his horses for free for the rest of the game (healing items at cost). `biscuit_thanked`: horse bond +1 tier.

---

## S47. `st_second_thoughts_gazette`: The Second Thoughts Gazette (3 parts)

| Field | Value |
|---|---|
| Region | Hickory Hollows: Second Thoughts, the *Gazette* office and print shed |
| Stranger | Erasmus Clay (`chr_erasmus_clay`), 58, editor, typesetter and sole reporter of the *Second Thoughts Gazette*, a weekly that revises its own headlines (see `joke_news_nn`) |
| Parts | 3: Ch2 (free roam), Ch5, Epilogue |
| Unlock | Ch2 free roam (or the Epilogue, all three compressed into one visit) |
| Showcases | social, a printing-press minigame, a defence of the press, a sincere coda |
| Length | 8 to 12 minutes per part |
| Reason to exist | The only newspaper in the Territory the H.T. doesn't own. It is very small, it is always correcting itself, and it is honest. |
| Best laugh | Erasmus's front page: HEIR SEEN IN HOLLOWS. Second edition: HEIR POSSIBLY SEEN IN HOLLOWS. Third edition: MAN SEEN IN HOLLOWS. |

### Part 1 (`st_second_thoughts_gazette_1`): Correction (Ch2)

1. **The Gazette office.** Erasmus is setting type for the third edition of the day, each one correcting the last.

> **ERASMUS:** Policy of the *Gazette*: print what you know, then print what you know better. Most papers stop after the first one. We have *second thoughts*. *(He gestures at the town sign.)* It's the town's whole personality.

2. The H.T.'s Clarion has sent a man to buy the Gazette ("a generous offer; a Harrowgate handshake"). Erasmus has said no. The Clarion man has come back with a lawyer and a claim on the press: the Gazette's press was bought in 1871 "on H.T. credit" and the debt has been "called".
3. **Help him** print a special edition before the bailiffs arrive at noon (press minigame: ink, feed, pull, in rhythm; Cash's speed matters, and so does his spelling: proof the page with three deliberate errors to find).
   `[HABIT CHECK: refined (fix Erasmus's Latin in the masthead motto) / rough (leave it) | 0, or -5 if Pratt came along]`

```choice
id: st_second_thoughts_gazette_1.headline
prompt: "ERASMUS: The special edition needs a headline. Something the Clarion won't print."
witnesses: []
options:
  - key: a
    label: "\"CLARION TRIES TO BUY GAZETTE.\""
    line: "CASH: 'Clarion Tries to Buy Gazette. Gazette Declines.'"
    reply:
      - "ERASMUS: (setting it) Plain. Accurate. Unbearably smug. Perfect."
    effects: {flags_set: [gazette_defiant]}
  - key: b
    label: "\"H.T. CALLS IN PRESS.\""
    tag: kind
    line: "CASH: 'H.T. Calls In Printing Press. Second Farm This Year Next?'"
    reply:
      - "ERASMUS: That's a question. Papers aren't supposed to ask questions."
      - "CASH: Yours has second thoughts. Have one in print."
    effects: {honor: 1, flags_set: [gazette_defiant]}
```

4. The bailiffs arrive with the special edition already on the street. They can't seize what's sold. Cash can pay the press debt ($60) or leave it as a fight for another day.

### Part 2 (`st_second_thoughts_gazette_2`): Printed Twice (Ch5)

1. The Gazette printed a story ("GRIM PARTICULARS RETURN SERMONS"; true) and the H.T.'s lawyers want a retraction "or the press goes". Erasmus will retract nothing that's true. Ironside, on loan to the lawyers, comes to break the press.
2. **Defend the print shed**: gunfight in a building full of type cases (each shot scatters lead letters across the floor; Ironside men slip on them). Erasmus fights by throwing type trays.
3. **After**, Erasmus sets the retraction he *will* print, and asks Cash to choose the wording.

```choice
id: st_second_thoughts_gazette_2.retraction
prompt: "ERASMUS: (composing stick in hand) They want a retraction. Let's give them one."
witnesses: []
options:
  - key: a
    label: "\"We were wrong to trust them.\""
    line: "CASH: 'Retraction: we were wrong to say the H.T. would leave us alone.'"
    reply:
      - "ERASMUS: (setting it, letter by letter, grinning) Accurate. Humble. Devastating."
    effects: {honor: 1}
  - key: b
    label: "Retract the type itself."
    tag: rough
    line: "CASH: Print it in the Ironside men's lead. They brought plenty. It's all over the floor."
    reply:
      - "ERASMUS: (picking a slug of type off an unconscious Ironside man's coat) Recycled news. The very best kind."
    effects: {}
```

### Part 3 (`st_second_thoughts_gazette_3`): Second Thoughts (Epilogue)

1. The Gazette's one-year-on edition. Erasmus wants an interview with Cash: "the man who answered roll call", or "the man who didn't". Variants by ending; a short interview in three questions, each with two answers (honest, or funny).

```choice
id: st_second_thoughts_gazette_3.last_question
prompt: "ERASMUS: Last question. Any second thoughts?"
witnesses: []
options:
  - key: a
    label: "\"Every day.\""
    tag: kind
    line: "CASH: Every day. That's how you know you made a choice."
    reply:
      - "ERASMUS: (setting it in type, by hand, carefully) That's the headline."
    effects: {honor: 1}
  - key: b
    label: "\"Print 'No'.\""
    line: "CASH: Print 'no'. Then print a correction next week."
    reply:
      - "ERASMUS: (grinning) You've read the paper."
    effects: {}
```

2. If `lucky_seven_gazette` (S22): the edition also carries Tobias Fernsby's mine report, with the photograph, a year late and on the front page. If `feud_ended` (S45): page three, FUSSING CONCLUDED.

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| P1 Latin Habit Check (Pratt along) | -5 | |
| P1: "H.T. calls in press" | | +1 |
| P1: pay the press debt | | +2 |
| P2: defend the shed | | +2 |
| P3: "every day" | | +1 |

### Rewards
- Each part: the edition as a collectible (three front pages, each with a correction box). The Gazette sells newspapers with real hints (locations of legendary animals, stranger quests not yet found).
- The epilogue edition's front page is a credits-adjacent collectible: the year in review, generated from flags across this file.

---

## S48. `st_the_sommelier`: The Sommelier

| Field | Value |
|---|---|
| Region | Hickory Hollows: Sorrow's Bend, a Hollow Jug Society still-house below Granny Sorrow's |
| Stranger | Lemuel Sorrow (`chr_lemuel_sorrow`), 34, Granny Sorrow's grandson, a moonshiner with ambitions: he wants to sell to Grand Terminus hotels, and he needs someone who can *describe* it |
| Unlock | Ch2 free roam (Rufus is along) or the Epilogue |
| Showcases | tasting minigame, a revenue-man raid, a wagon getaway |
| Length | 12 minutes |
| Reason to exist | `joke_slip_07` ("Tuesday? Last Tuesday. Wet week.") as a whole quest. Cash's palate is a Cover hazard and a marketable skill. |
| Best laugh | Cash, sipping: "Corn, a little rye. Charred oak, but not a barrel: a fence post. Last Tuesday. The day it rained." Lemuel: "It *did* rain Tuesday." Rufus: "How'd you know about the *rain*, Cash?" |

1. **Sorrow's Bend.** Lemuel has a dozen jars on a plank and a letter from a hotel bar in Grand Terminus asking for "tasting notes, as is customary". He doesn't know what that means.

> **LEMUEL:** Granny says "it's whiskey, it does what whiskey does". The hotel wants *adjectives*.
> **RUFUS:** Cash knows adjectives. He knows *all* the adjectives.

2. **Tasting minigame**: 6 jars. For each, choose a note: plain ("Strong."), rough ("Burns." / "Got a kick.") or refined (a full, accurate tasting note). Each refined note is `[HABIT CHECK: refined / rough | -5, witness chr_rufus]`, and each one makes the hotel price better. It's the coin poker problem again: money or Cover.
3. **Rufus** reacts to each refined note with growing wonder. On the fourth: "Cash. Do you drink *professionally*?"
4. **Revenue men** raid the still-house mid-tasting (federal revenue, not H.T.; three men and a wagon). Lemuel's jug wagon has to get out with the good jars. Wagon getaway down the hollow (Cash drives or shoots; Rufus is thrown off the wagon twice and is fine both times).
5. **After**, Lemuel has the jars and the notes.

```choice
id: st_the_sommelier.rufus
prompt: "RUFUS: (picking himself out of a hedge) Cash. Where'd you learn to taste like that?"
witnesses: [chr_rufus]
options:
  - key: a
    label: "Blame a Prussian."
    tag: blame
    line: "CASH: Cellar job. Big house. A Prussian taught me while we waited for the safe."
    reply:
      - "RUFUS: (delighted) A PRUSSIAN! I knew it was something like that. That's lucky. I never get taught anything in a robbery. I just get bit."
    effects: {cover: 5}
  - key: b
    label: "Half-truth."
    tag: half_truth
    line: "CASH: My father kept a cellar."
    reply:
      - "RUFUS: (thinking, which is rare) A root cellar?"
      - "CASH: (after a moment) ...Roots, yes. Mostly."
    effects: {cover: -2}
  - key: c
    label: "Deflect: give Rufus a jar."
    tag: deflect
    line: "CASH: Here. Taste for yourself."
    reply:
      - "RUFUS: (sipping; coughing for a long time) ...Tuesday?"
      - "CASH: See? Anybody can do it."
    effects: {cover: 2}
```

6. Lemuel writes the notes on labels in his best hand. Post-reveal coda (any time after Ch5): the labels say SORROW'S BEND: AS DESCRIBED BY A GENTLEMAN. Granny Sorrow, if visited: "That boy's notes sold forty jars to a hotel. I told you, son. We don't make whiskey. We make decisions you regret. Now we make 'em with *adjectives*."

### Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Each refined tasting note (Rufus present) | -5 | |
| Prussian / father's cellar / give Rufus a jar | +5 / -2 / +2 | |
| Shooting a revenue man (rather than wheels or horses) | | -3 |

### Rewards
- Hotel deal: Lemuel pays $5 per refined note (up to $30). A case of Sorrow's Bend "Last Tuesday" (camp: the gang's favourite; +morale; Pratt names it "Ultima Tuesday").
- Opens `ep_the_jug_line`'s Lemuel variant (mission writers: Lemuel drives the second jug wagon).

---

## S49. `st_kinfolk_gap`: Kinfolk Gap

| Field | Value |
|---|---|
| Region | Hickory Hollows: the chapel at Kinfolk Gap, then the hollow roads |
| Strangers | Dorothea Quayle (`chr_dorothea_quayle`), 23, daughter of a director of the Gulf & Northern line, eloping. Elijah Marsh (`chr_elijah_marsh`), 25, a fiddler, the groom. |
| Unlock | Ch3 free roam (or the Epilogue) |
| Showcases | escort, a chase against a Tuttle team from the outside, social |
| Length | 12 minutes |
| Reason to exist | Plunkett recovers "eloped daughters" (bible 5.4). For once Cash watches the agency hunt someone else, and he knows every trick. |
| Best laugh | Mabel, arriving with her team, seeing Cash: "Oh, *no*. Mr. Harrowgate. I'm working. Please don't make this a *double*." |

1. **Kinfolk Gap chapel.** A young couple are trying to get married before anyone catches them. The preacher has gone for his spectacles. Elijah is tuning a fiddle out of nerves. Dorothea, in a travelling dress with a veil made of a curtain, sees Cash's posture and panics.

> **DOROTHEA:** You're an agent.
> **CASH:** I'm the opposite of an agent.
> **DOROTHEA:** There's no opposite of an agent. Father hired *Plunkett*. They'll have me home by Thursday in a clean dress.
> **CASH:** *(with deep feeling)* Yes. They will.

2. **The plan.** Cash knows exactly how a Tuttle team works and teaches the couple in a minute: "They won't shoot. They won't touch the horse. They must hand you an invitation before they rope you. Never take the invitation." He's describing his own life.
3. **The Tuttle team arrives**: Mabel, five ropers, a wagon with a cake ("Tonight's theme: The Prodigal Daughter"). Mabel sees Cash and freezes.

> **MABEL:** Oh, *no*. Mr. Harrowgate. I'm working. Please don't make this a *double*.

4. **The chase**: hollow roads, the couple in a buggy, Cash escorting. Ropers try to get ahead with invitations; Cash's job is to intercept every invitation (shoot the envelope out of a roper's hand, ride between, or grab it himself). Mabel can't rope Cash either: she has *his* invitations in the wagon but they're for a different occasion, and Rule 3 is very clear.
5. **The gap.** The buggy reaches a ford. Mabel's team is 30 m behind. Mabel calls out.

```choice
id: st_kinfolk_gap.the_ford
prompt: "MABEL: (reining in, breathless, magnificent) Mr. Harrowgate! One question! Professionally! Is she happy?"
witnesses: []
options:
  - key: a
    label: "\"Ask her.\""
    tag: kind
    line: "CASH: Ask her yourself, Mrs. Tuttle."
    reply:
      - "DOROTHEA: (standing in the buggy) I'm marrying a FIDDLER! I've never been so happy in my LIFE!"
      - "MABEL: (a long pause; then, to her team) Positions, everyone. We're... late. We're terribly late. We've missed them. (She produces a handkerchief.) I'll write to her father. He'll be furious. It's going to be a *lovely* letter."
    effects: {honor: 2, flags_set: [mabel_lets_them_go]}
  - key: b
    label: "\"Are you?\""
    line: "CASH: Are you, Mrs. Tuttle? Happy? Doing this?"
    reply:
      - "MABEL: (completely thrown) I... I love my work, Mr. Harrowgate. (beat) Most days. (She looks at the couple.) Not today. Go on. Go on, before I remember the Handbook."
    effects: {honor: 1, flags_set: [mabel_lets_them_go, mabel_doubt]}
  - key: c
    label: "Cut the ford rope."
    tag: rough
    line: "(CASH shoots through the ferry rope. The buggy is over; the ferry swings away from Mabel's bank.)"
    reply:
      - "MABEL: (watching it go, almost proud) Oh, *well* done. (to the team) Make a note. He's teaching them now."
    effects: {}
```

6. **The wedding**, on the far bank, preacher found, spectacles on. Elijah plays. Cash is the only witness and must sign the register. `[HABIT CHECK: refined (sign C. P. Harrowgate IV, by reflex) / rough (sign "Cash") | 0, no gang witnesses]`. If refined, the preacher squints at the register: "That's a very grand witness for a hollow wedding." Dorothea, reading it: "...*Oh*." She laughs until she cries. "You're *worse* off than me."

### Cover / honor
| Event | Honor |
|---|---|
| Couple escapes | +2 |
| Ask her / ask Mabel / cut rope | +2 / +1 / 0 |

### Rewards
- Elijah's fiddle tune "The Kinfolk Gap Reel" (a camp song: Amos learns it and refuses to admit it's better than his own).
- `mabel_doubt`: in `ch7_roll_call`, Mabel's theme for the day is "A Fresh Start", and she has a moment with Cash (mission writers: optional line). The register page (collectible; if refined, a Cover item before the reveal: tiny slip if found).

---

## S50. `st_the_alderman`: The Alderman

| Field | Value |
|---|---|
| Region | Hickory Hollows: Ironwood Knob, the oak and hickory forest above Second Thoughts |
| Stranger | Cletus Dorn (`chr_cletus_dorn`), 48, hog farmer, whose prize sow was seduced into the woods by a legendary wild boar the hill folk call the Alderman |
| Unlock | Ch2 free roam (or the Epilogue) |
| Showcases | legendary hunt in dense forest, a charging animal, tracking with dogs |
| Length | 12 minutes |
| Reason to exist | The Hollows' legendary animal, and a farmer with a wounded heart about a pig. |
| Best laugh | Cletus: "He's called the Alderman 'cause he takes what he wants, nobody can stop him, and he's always at the trough first." Cash: "We have a board like that." |

1. **Dorn's hog farm.** Cletus is sitting on his fence in a state of real grief. His prize sow, Duchess Rosamund (the name Hob would give), left with the Alderman a week ago.

> **CLETUS:** Twelve years I raised her. Blue ribbon at the county fair three times. Then that big black devil comes out of the woods one night, and she looks at me, and she looks at *him*, and she *goes*.
> **CASH:** I'm sorry.
> **CLETUS:** He's got tusks like a pair of opera glasses and a temper like a banker. They call him the Alderman. Takes what he wants. Always at the trough first.
> **CASH:** We have a board like that.

2. **Track the Alderman** across Ironwood Knob with Cletus's two hounds: rootings, wallows, a stripped oak, and a trail of hoofprints big and small side by side. Hog AI: he charges when cornered, retreats when hunted from upwind, and will circle behind a slow hunter.
3. **The wallow.** The Alderman is there, 250 kg, black, with tusks like hooks. Duchess Rosamund is beside him, very muddy, very happy. The Alderman charges.
   - FOCUS during the charge: Fontcourt: *"He is merely a very angry gentleman. Step to the side. Always step to the side."* A successful sidestep (dodge input at the last moment) lets him crash into a tree: stunned for 5 s.
4. **The choice.**

```choice
id: st_the_alderman.the_wallow
prompt: "(The Alderman is stunned. Duchess Rosamund is standing between him and your rifle, glaring at you.)"
witnesses: []
options:
  - key: a
    label: "Take the shot."
    line: "(CASH steps round the sow and fires.)"
    reply:
      - "(The Alderman goes down. Duchess Rosamund lies down beside him and will not move.)"
      - "CLETUS: (arriving, out of breath, seeing it; quietly) ...Well. Come on home, girl. Come on."
      - "(She goes home. Slowly. Looking back.)"
    effects: {flags_set: [alderman_killed]}
  - key: b
    label: "Leave them."
    tag: kind
    line: "(CASH lowers his rifle.)"
    reply:
      - "CLETUS: (arriving, seeing them together; a long silence) ...She looks happy."
      - "CASH: She does."
      - "CLETUS: (taking off his hat) Twelve years. (beat) Well. You can't keep a duchess on a farm if she's got a better offer."
      - "CASH: (quietly) No. You can't."
    effects: {honor: 3, flags_set: [alderman_spared]}
```

5. **Coda.** `alderman_spared`: in the Epilogue, the Alderman and Duchess Rosamund have a litter in the woods above Second Thoughts. Cletus has given up farming them and now sells tickets to see the "Royal Family of Ironwood Knob" (5 cents). `alderman_killed`: Cletus gives Cash the tusks and doesn't charge him for the hounds.

### Cover / honor
| Event | Honor |
|---|---|
| Shoot / spare | 0 / +3 |
| Shooting Duchess Rosamund | -10 (Cletus never speaks to Cash again) |

### Rewards
- `alderman_killed`: legendary Alderman hide and tusks (crafting: the Alderman's Saddlebags, +inventory). `alderman_spared`: one of the Alderman's piglets, later, as a camp animal that follows Sergeant the dog around (Sergeant hates it; then doesn't).

---

## Counts
- Stranger questlines: **50** (S01 to S50). Per region: Big Lonesome 7, Buttermilk Valley 6, the Whisperpines 6, Hollerhorn Mountains 6, the Scorch 7, Mudcat Bayou 6, the Gilded Delta 6, Hickory Hollows 6.
- Multi-part questlines: **17** of 50 (34%): S01 (4 parts), S02 (5), S03 (3), S06 (3), S08 (3), S10 (4), S13 (3), S15 (2), S16 (3), S20 (2), S23 (3), S26 (3), S28 (2), S30 (2), S33 (2), S37 (2), S47 (3) = 49 parts.
- Total playable stranger parts: **82** (49 multi-part parts + 33 single questlines).
- Choice blocks: **87** (every part has at least one). Length: every questline 600 to 1,500 words.
- New named speaking characters in this file: **67** (table below). Canon characters who appear: Pip, Rufus, Goldie, Hob, Hen, Pratt, Lettie, Virgil, Amos, Absalom (as witnesses); Wren, Mabel, Barty (Plunkett); Marshal Bligh and Deputy Gage; Grisewood; Lady Pennywhistle (dancing, S02); Fontcourt (voice, in FOCUS).

## Canon additions (for the bible keeper)
- **Places:** Not Far Now (ghost hamlet, Big Lonesome; repopulates over the game), Gundry Farm (Coyote Creek), Coyote Bluff (Derby course), Kettering Orchard and Dallow Park (Buttermilk), Number Nine Camp, the Grandmother (giant tree) and Deadfall Basin (Whisperpines), the Widow's Tooth, Lantern Pass, the Lucky Seven Mine, Frozen Tarn and Cussing Creek (Hollerhorn), the Spa Quarter of Last Resort, Good Riddance halt, Gallows Wash, the Anvil and Harrowgate's Folly / Second Try canyon (Scorch), Leroux's Crossing, the Big Slough and Our Lady of Low Water (Bayou), Newspaper Row, the Apiary Gardens, Bookmakers' Alley, the Athenaeum (Grand Terminus), Fussing Creek, Black Damp, Sorrow's Bend, Kinfolk Gap and Ironwood Knob (Hollows).
- **Lore:** the founder bought Baptiste Leroux's grandfather's ferry for $11 and a too-small hat (S33); Cornelius II's 1871 bridge, "the incident", is why Territory naming Rule Three bans Harrowgate names (S06); Mount Cornelius exists and is a very ordinary hill; Cash's childhood nurse sang the 1879 Scorch timetable as a lullaby (S30); Cash was at Pony Club in 1871 on a pony called Dumpling and would not jump the water (S12); Cash's school dormitory was "Dormitory Four" (S20); the Pelican Club of Grand Terminus bets against the heir (S37); a rival recovery agency, the Sleepwell Inquiry Bureau ("We Nap Responsibly"), exists (S10); the Plunkett Agent's Handbook has a Section Nine on leave (S03); Lady Pennywhistle dances (S02).
- **Contradiction resolved:** plot.md gives Hickory Hollows only to the Epilogue. These questlines assume road access from Chapter 2 and fold to the Epilogue if the world agent locks the region (see gating note).

## New characters (stranger questlines)

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_mortimer_gundry` | Mortimer Gundry | sorghum farmer who rants about the Harrowgates | Big Lonesome, Gundry Farm | loud, aggrieved, right | S01 P1 |
| `chr_tansy_gundry` | Tansy Gundry | his granddaughter, 10 | Gundry Farm | calm, literal, sees everything | S01 P1 |
| `chr_percy_dunwoodie` | Percival "Percy" Dunwoodie | fake heir, claims to be Cornelius IV | Adequate, then map-wide | cheerful fraud, aspirational vowels | S02 P1 |
| `chr_hiram_voss` | Hiram Voss | moneylender | Adequate | flat, arithmetic menace | S02 P1 |
| `chr_royce_flint` | Royce Flint | Ironside sergeant | Pickaxe | short, hard, quotes Coldwell | S02 P3 |
| `chr_cuthbert_lark` | Agent Cuthbert Lark | Plunkett agent on his first leave in 22 years | Coyote Creek, Frozen Tarn, bayou | gentle, rule-bound, tired | S03 P1 |
| `chr_dorcas_linnet` | Agent Dorcas Linnet | Plunkett Tuttle-team agent | Big Lonesome | bright, brisk | S03 P1 |
| `chr_billie_strand` | Wilhelmina "Billie" Strand | race promoter | Adequate fairground | a bullhorn in a person | S04 |
| `chr_digby_kestrel_hume` | Digby Kestrel-Hume | rich young rider, knows Harrowgate horses | Adequate Derby | enthusiastic, horsey, posh | S04 |
| `chr_obadiah_fisk` | Reverend Obadiah Fisk | circuit preacher building a church for nobody | Not Far Now | slow, warm, unhurried faith | S05 |
| `chr_septimus_hale` | Septimus Hale | Territory Survey Office, Department of Names | map-wide | pedantic, kind, honest to a fault | S06 P1 |
| `chr_minnow_birch` | Orrin "Minnow" Birch | would-be gunslinger, 16 | Adequate | eager, slow, sincere | S07 |
| `chr_agatha_pennock` | Mrs. Agatha Pennock | retired head laundress of Harrowgate Hall | Humble Pie, Splinter, Grand Terminus | brisk, forensic about fabric, fond | S08 P1 |
| `chr_lavinia_thrupp` | Mrs. Lavinia Thrupp | Harvest Fair secretary | Humble Pie | officious, frantic | S09 |
| `chr_hattie_bloom` | Hattie Bloom | widow, pie entrant no. 7 | Humble Pie | gentle, honest | S09 |
| `chr_cordelia_haskett` | Mrs. Cordelia Haskett | nine-time pie champion | Humble Pie | icy, precise, secretly lonely | S09 |
| `chr_lucinda_orme` | Lucinda Quarrington-Orme ("Lou Orme") | runaway canning heiress working as a fry cook | Humble Pie, then map-wide | wry, quick, a step ahead of Cash | S10 P1 |
| `chr_bertram_sleepwell` | Mr. Bertram Sleepwell | principal of the Sleepwell Inquiry Bureau | map-wide | portly, drowsy, decent | S10 P1 |
| `chr_mae_kettering` | Mae Kettering | widowed orchardist | Kettering Orchard | plain, steady | S11 |
| `chr_edmund_wise` | Edmund Wise | junior clerk, Harrowgate Savings & Trust | Buttermilk Valley; Ch7 Grand Terminus | apologetic, miserable, decent | S11 |
| `chr_fitzroy_dallow_haig` | Major Fitzroy Dallow-Haig | retired cavalry, Pony Club master | Dallow Park | booming, sentimental | S12 |
| `chr_rosalind_lacewing` | Miss Rosalind Lacewing | society columnist, *Terminus Clarion* | Buttermilk, Last Resort, Grand Terminus | sharp, amused, principled | S13 P1 |
| `chr_torvald_ness` | Torvald Ness | champion faller, union man | Number Nine Camp | one sentence per axe-swing | S14 |
| `chr_hazel_dunmore` | Hazel Dunmore | schoolteacher living in a giant tree | the Grandmother | stubborn, dry, teacherly | S15 P1 |
| `chr_wade_knox` | Wade Knox | Ironside timber-guard foreman | Whisperpines | blunt, paper-proud | S15 P1 |
| `chr_ferdinand_teasdale` | Agent Ferdinand Teasdale | lost junior Plunkett agent | Whisperpines, Pickaxe, Grand Terminus | earnest, proud, artistic | S16 P1 |
| `chr_jubilee_sax` | Jubilee Sax | trapper who has hunted one bear for 19 years | Deadfall Basin | gravel-voiced storyteller | S17 |
| `chr_aurelio_bastable` | Aurelio Bastable | engraver printing real scrip for robbed loggers | Splinter | soft-spoken, principled | S18 |
| `chr_greta_lindqvist` | Greta Lindqvist | flume-tender's widow | Splinter widows' row | quiet, exact | S19 |
| `chr_peregrine_ashdown_fyfe` | Peregrine "Puffin" Ashdown-Fyfe | Cash's school dormitory-mate | Widow's Tooth, Convention floor | effervescent, Latin-mad | S20 P1 |
| `chr_abbie_rourke` | Abigail "Abbie" Rourke | stage driver | Lantern Pass | unbothered, deadpan | S21 |
| `chr_quentin_hobday` | Quentin Hobday | junior H.T. clerk carrying the Convention seating chart | Lantern Pass | panicky, dutiful | S21 |
| `chr_tobias_fernsby` | Tobias Fernsby | Territory mine inspector (and Precedent, his canary) | Pickaxe, Lucky Seven Mine | methodical, weary, brave | S22 |
| `chr_ida_mertens` | Postmistress Ida Mertens | Territory Postal Service | Pickaxe, Last Resort, Grand Terminus | nosy, warm, procedural | S23 P1 |
| `chr_ingrid_halvorsen` | Ingrid Halvorsen | market hunter and taxidermist | Frostbite Ridge tree line | curt, mercenary, fair | S24 |
| `chr_ebenezer_coombs` | Ebenezer "Pan" Coombs | placer miner who curses each Harrowgate by number | Cussing Creek | cackling, generational grudge | S25 |
| `chr_ptolemy_vosk` | Mayor Ptolemy Vosk | Mayor of the Spa Quarter, population one | Last Resort | parliamentary, tiny, unbowed | S26 P1 |
| `chr_cassius_mirabel` | Dr. Cassius Mirabel | showman selling Heir Tonic | Last Resort | patter, shameless | S27 |
| `chr_viola_skerritt` | Viola Skerritt | bounty hunter tracking Cash Calloway | Scorch, Grand Terminus | methodical, dry, honourable | S28 P1 |
| `chr_cyrus_holloway` | Cyrus "Saguaro Sy" Holloway | retired stage robber turning himself in | Gallows Wash, Fort Contrition | wheezing, wry, at peace | S29 |
| `chr_june_holloway` | June Holloway | Sy's daughter, seamstress | Last Resort | guarded, then soft | S29 |
| `chr_oswin_purdy` | Oswin Purdy | stationmaster of a closed halt | Good Riddance | announcer's cadence, loyal | S30 P1 |
| `chr_ione_garrick` | Professor Ione Garrick | natural philosopher, Grand Terminus Athenaeum | the Anvil | brisk lecturer, remembers everything | S31 |
| `chr_leopold_ingram` | Mr. Leopold Ingram | portrait painter touring the heir at twelve | Last Resort | gentle, theatrical, perceptive | S32 |
| `chr_baptiste_leroux` | Baptiste Leroux | ferryman whose grandfather sold the founder the first ferry | Leroux's Crossing | talkative, grievance with history | S33 P1 |
| `chr_mamie_tregarth` | Mamie Tregarth | frog trainer who names frogs after the H.T. Board | Crawdad Landing | sporting, sly | S34 |
| `chr_boone_achterberg` | Boone Achterberg | one-armed gator hunter | Big Slough | laconic, no grudges | S35 |
| `chr_celestine_marchand` | Celestine Marchand | crawfish boat owner | Crawdad Landing | bossy, kind, always right | S36 |
| `chr_octavius_pell_morrow` | Mr. Octavius Pell-Morrow | president of the Pelican Club; bet against the heir | bayou lodge, Grand Terminus | clubbable, oblivious, genial | S37 P1 |
| `chr_agnes_doucet` | Sister Agnes Doucet | nun who rings a bell over a drowned chapel | Our Lady of Low Water | quiet, steady, gently funny | S38 |
| `chr_scoop_dunne` | Mickey "Scoop" Dunne | newsboy, 12 | Newspaper Row | fast talker, born businessman | S39 |
| `chr_florian_duckett` | Florian Duckett | souvenir seller | Exposition midway | showman, quick to adapt | S40 |
| `chr_bridget_kavanagh` | Bridget "Ma" Kavanagh | runs a dockers' bare-knuckle club | H.T. freight docks | fierce, funny, union to the bone | S41 |
| `chr_ned_moran` | Ned Moran | crane man, boxer | Knuckle cellar | heavy, bitter-funny | S41 |
| `chr_sully_breen` | Sully Breen | laid-off night foreman, boxer | Knuckle cellar | aggrieved about cake | S41 |
| `chr_dermot_kavanagh` | Dermot Kavanagh | Ma's son, southpaw boxer | Knuckle cellar | dutiful, cheerful | S41 |
| `chr_hypatia_grubb` | Miss Hypatia Grubb | engineer of the Brass Filly steam carriage | Esplanade | fast, sooty, exuberant | S42 |
| `chr_algernon_twill` | Algernon Harrowgate-Twill | Cash's second cousin twice removed, beekeeper | Apiary Gardens | timid, sincere, serene with bees | S43 |
| `chr_solomon_pettigrew` | Solomon "Odds" Pettigrew | bookmaker offering 9 to 1 against the heir | Bookmakers' Alley | philosopher of probability, gossip | S44 |
| `chr_jethro_pruitt` | Jethro Pruitt | feud patriarch | Pruitt Ridge | gruff, stubborn | S45 |
| `chr_ivy_lusk` | Ivy Lusk | feud matriarch | Lusk Holler | sharp, grieving | S45 |
| `chr_naomi_whitlock` | Dr. Naomi Whitlock | the Hollows' only doctor, free clinic | Second Thoughts | brisk, exhausted, funny under pressure | S46 |
| `chr_lemuel_sorrow` | Lemuel Sorrow | Granny Sorrow's grandson, ambitious moonshiner | Sorrow's Bend | eager, earnest | S48 |
| `chr_erasmus_clay` | Erasmus Clay | editor of the *Second Thoughts Gazette* | Second Thoughts | precise, revisionist, brave | S47 P1 |
| `chr_dorothea_quayle` | Dorothea Quayle | eloping railroad director's daughter | Kinfolk Gap | spirited, laughs when scared | S49 |
| `chr_elijah_marsh` | Elijah Marsh | fiddler, the groom | Kinfolk Gap | shy, plays when nervous | S49 |
| `chr_cletus_dorn` | Cletus Dorn | hog farmer whose sow eloped with a boar | Ironwood Knob | mournful, dignified | S50 |
