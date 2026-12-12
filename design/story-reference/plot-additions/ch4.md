# Plot additions: Chapter 4 ("The Deep Dark")

Six new main missions for Chapter 4. They fit between the eight outlined missions without changing
any of them: no outlined summary, choice, flag, set piece or chapter close is altered. Chapter 4
goes from 8 to **14** missions. Full scripts: `story-v2/missions/ch4/<mission_id>.md`.

**Chapter question, kept in view:** *Who already knows, and who can Cash trust underground?* Each new
mission puts one answer under pressure:

| New mission | Who already knows / who is being tested |
|---|---|
| `ch4_cold_comfort` | Dee and Corny (who know) and a feverish Deacon (who knows something else) in one freezing room |
| `ch4_the_grievance` | the miners: strangers he can earn underground; Lettie, who will never see it |
| `ch4_the_long_slide` | Nell (trust a driver with your life) vs. Clementine (knows everything, enjoys it) |
| `ch4_double_entry` | Virgil: the one he can't trust, testing him, and walking away with the means to sell him |
| `ch4_dividend_day` | Hen (if In the Know) and the miners; Cash robs his own dividend |
| `ch4_roped_in` | his pursuers, on a rope, with his life; and Lettie, beside him, seeing none of it |

## Revised Chapter 4 order

| # | Mission | Status | Prerequisites | Unlocks |
|---|---|---|---|---|
| 1 | **`ch4_cold_comfort`** | **new** | `ch3_sawmill` | 2 (next morning) |
| 2 | `ch4_pickaxe` | existing | **1** (was `ch3_sawmill`) | **3** |
| 3 | **`ch4_the_grievance`** | **new** | 2 | 4 |
| 4 | `ch4_snow_tracks` | existing | **3** | 5 |
| 5 | `ch4_avalanche_season` | existing | 4 | **6** |
| 6 | **`ch4_the_long_slide`** | **new** | 5 | 7 |
| 7 | `ch4_dead_latin` | existing | **6** | **8** |
| 8 | **`ch4_double_entry`** | **new** | 7 | 9 |
| 9 | **`ch4_dividend_day`** | **new** | 8 (reads `miners_trust` from 3 if set) | 10 (invitation arrives next morning) |
| 10 | `ch4_mabels_wedding` | existing | **9** | **11** |
| 11 | **`ch4_roped_in`** | **new** | 10 | 12 |
| 12 | `ch4_hard_currency` | existing | **11** | 13 |
| 13 | ★ `ch4_glory_hole` | existing | 12 | 14 |
| 14 | `ch4_down_the_mountain` | existing | 13 | Chapter 5 |

**Prerequisite edits the repo owner must make** (header/order only; no outline content changes):
- `ch4_pickaxe`: prerequisite becomes `ch4_cold_comfort`. Its opening (Pratt's con in Pickaxe) is set
  up by `ch4_cold_comfort`'s last scene.
- `ch4_snow_tracks`: prerequisite `ch4_the_grievance`.
- `ch4_dead_latin`: prerequisite `ch4_the_long_slide`.
- `ch4_mabels_wedding`: prerequisite `ch4_dividend_day` (the hand-lettered invitation is found on the
  mill door at the end of it).
- `ch4_hard_currency`: prerequisite `ch4_roped_in`.
- plot.md Overview: Chapter 4 mission count 8 → 14.

**Rhythm check.** Action and quiet alternate: survival night / con / brawl and heist / hunt / rescue /
race / heist / con and bank shootout / tramway heist / wedding / rescue and glacier fight / scouting /
cave battle / train escape. The chapter's straight beats are now: Deacon's fever (`cold_comfort`),
the grievances and the names (`the_grievance`), Rufus in the snow (`avalanche_season`, existing).

---

#### `ch4_cold_comfort`: Cold Comfort
- **Slot:** first mission of the chapter, after `ch3_sawmill` (continues from its "the gang climbs into
  snow" close). Unlocks `ch4_pickaxe` next morning.
- **Giver:** the Captain. **Start:** the old ore road above Splinter, climbing to Frostbite Ridge.
- **Summary:** A blizzard catches the gang on the climb, with Deacon feverish in the chuck wagon. They
  hold the wagon on black ice, then take shelter in an abandoned stamp mill guarded by Caleb Quarle,
  its last watchman, unpaid since 1881. Cash must light the stove (he looks for a bell pull first).
  In a whiteout, Rufus, Pip and Old Wick go missing; Hen can't track in it, so the twins play the
  Ballad from the mill roof and Cash navigates by the sound. He finds Wick in a dugout with "W. 1859"
  carved over the door (Wick's stories are true). In the night, feverish Deacon half-tells his
  secret about the hand Cornelius Harrowgate III once shook, and asks Cash whose hand it was. Dee
  warms his hands and doesn't ask. Morning: Pickaxe below.
- **Showcases:** cold survival, fire-making, navigation by 3D sound in a whiteout, wagon traversal,
  camp setup, social.
- **Cover / honor:** the boardroom voice to the watchman (slip -5), the bell-pull Habit Check (-2,
  Pip copies it: another -2), Pip's snow fort (fix the gatehouse -2 / kick it down +2). Deacon's
  question has no witnesses: honor +2 for a kind answer, no Cover change.
- **Best joke:** Cash, holding a match over a cold stove, looking around the room: "...Is there a bell?"
- **Main choice:** Deacon asks "Whose hand was it, son?": tell him to sleep, say "a good man's", or
  say "my father's" to a man who is asleep (`deacon_heard_maybe`; Corny's eyes open and close).

#### `ch4_the_grievance`: Nine Grievances
- **Slot:** after `ch4_pickaxe`, before `ch4_snow_tracks`.
- **Giver:** Deacon, from his pallet. **Start:** the Pickaxe Miners' Benevolent Hall (the old lamp room).
- **Summary:** Deacon sends Cash and Lettie to hear the miners, "because somebody should, who isn't paid
  to". Isaac Thrale reads nine grievances (docked for lamp oil, the cage ride, rigged scales, the fan
  stopped on Sundays...) and Mrs. Nora Durrow reads the names of the dead: played completely straight.
  The company notice says *Hollerhorn Consolidated Mining Co., a Harrowgate Transcontinental concern*;
  Cash knows that twelve percent of its common stock is held in trust for him. Ironside, on loan to the
  company, break up the meeting with fists (no guns in the hall): a brawl to protect the Book of the
  Mountain. That night Cash and Lettie break into the weigh-house and prove the scales short by one in
  eight. Isaac asks who really owns the mine.
- **Showcases:** brawling, crowd melee, stealth, scale inspection minigame, social.
- **Cover / honor:** "held in trust for—" (Lettie hears: answers range +5 to 0), pugilist's stance
  Habit Check (-2), signing the Book "C. P. H—" (-5). Honor +2 to +5 for the scale choice; +3 for
  telling Isaac the truth about shareholders (Cover -5).
- **Best joke:** Lettie: "You can't count change." Cash: "I can count theft."
- **Main choice:** The crooked poise: take it as evidence (`scale_evidence`), fix the scale on the spot
  (`scale_fixed`), or rob the weigh-house float for the widows (`float_to_widows`). Then: who owns the
  mine? "The Harrowgates" / "Shareholders who don't know" / "Send for us." All set `miners_trust`.

#### `ch4_the_long_slide`: The Long Slide
- **Slot:** after `ch4_avalanche_season` (Rufus spectates from the sled he was rescued on), before
  `ch4_dead_latin`.
- **Giver:** Nell. **Start:** the Pickaxe Winter Carnival, the start hut at the Number Four adit.
- **Summary:** The Long Slide: a 2.4 km two-man sled race down old ore chutes and a tram trestle into
  Pickaxe. The prize includes one run of the yard at the regulator of the company engine Old Contrary,
  which is all Nell wants. Cash is brakeman (lean, brake, do as he's told). Clementine enters too and
  greets him as "Cornelius" ("Corny's at camp," says Nell) and offers a wager: if she wins, she tells
  Nell one true thing about him. On the trestle the two sleds run side by side and the exes shoot at
  each other's tackle. At Dead Man's Bend, Agent Barty Finch is a snowman holding a net. Tilley
  photographs the finish. If they win, Nell drives Old Contrary and weeps.
- **Showcases:** sled racing (physics vehicle), one-handed shooting from a fast vehicle, FOCUS, a short
  train-driving encore, comedy.
- **Cover / honor:** introducing Clementine as "practically family" (-5, but Pip spreads it as "Cash got
  traded a lady" and the gang decides he was a horse trader: +5 decoy), regatta-posture Habit Check
  (-2), answering Clementine in French (-5), engraving a false name on the cup (-5, and Pip remembers
  "Phineas").
- **Best joke:** Barty: "I am not Agent Finch. I am a local snowman. Please slow down. Into this net."
- **Main choice:** Clementine's wager (take it / keep Nell out of it / call her family), then the cup
  engraving: "Cash Calloway" (Hollerhorn bounty heat), "just put Nell" (Nell loyalty), or a false name.

#### `ch4_double_entry`: Double Entry
- **Slot:** after `ch4_dead_latin` (where Virgil overheard "back pay"), before `ch4_dividend_day`.
- **Giver:** Virgil. **Start:** Virgil's ledger desk at Frostbite Ridge; the Harrowgate Savings & Trust,
  Pickaxe branch.
- **Summary:** Virgil has a $1,000 bearer bond from the Comet's strongroom and needs "a person of evident
  standing" to redeem it. He picks Cash (it's a test) and goes as his whiskered secretary, because the
  manager, Fortescue Crale, sat beside him for nine years and never looked at him. "Play the Gentleman"
  uses two meters: convince Crale, don't convince Virgil. Crale's open specimen-signature book holds the
  heir's signature from 1884; if Cash's hand makes the family flourish, Crale rises to bow in front of
  Virgil. Miss Philippa Tapp, the teller, has already matched the bond's serial number to the Comet list
  and sent for Ironside: a bank shootout and a rooftop escape down Pickaxe's terraces. In the fight,
  Virgil pockets a card from Crale's blotter: Thaddeus's private address, "any intelligence concerning
  the heir". The player may see him do it. There is nothing to say.
- **Showcases:** social minigame (two-meter), bank-interior gunfight with civilians, rooftop escape.
- **Cover / honor:** Crale sitting on command (big slip -10), inkwell (-2), making Virgil sign (+5, but
  Crale unmasks "STOKES"), tea order, four-in-hand Habit Check (-2). Virgil's Book lines raise
  `virgil_suspects`.
- **Best joke:** Crale, to the whiskered secretary: "You remind me of a clerk we had. Stokes. Dreadful
  fellow. Four dollars short every quarter."
- **Main choice:** Crale rises to bow: "Sit down, Mr. Crale" (he obeys; Virgil writes), knock over the
  inkwell, or "My secretary signs for me" (Virgil's cover is blown instead of Cash's).

#### `ch4_dividend_day`: Dividend Day
- **Slot:** after `ch4_double_entry`, before `ch4_mabels_wedding` (the wedding invitation is pinned to
  the mill door the next morning).
- **Giver:** the Captain ("Step Six and a Half"). **Start:** the Sky Line, the Glory Hole's aerial
  tramway over Bitterwater Gorge.
- **Summary:** The Glory Hole's quarterly dividend, refined gold for shareholders in Grand Terminus,
  rides down the aerial tramway in one maroon iron bucket with Ironside guards in front and behind.
  Cash knows how much it will be, because part of it is his. Goldie blows the cable grip and stops the
  line; Cash goes hand over hand along the wire past Superintendent Lyle-Ransome, who is having a coffee
  in a leather bucket, to a swinging bucket-to-bucket gunfight with Hen sniping from the ridge. He
  lowers twelve bags to Hob on the snowfield 80 m below. If Hen is In the Know, she says: "Some of that's
  yours." At camp the Captain asks Cash to decide: one bar in eight was short-weighed off the miners.
- **Showcases:** aerial tramway traversal, pendulum gunfight, FOCUS timing, rope lowering under fire,
  camp split.
- **Cover / honor:** knowing the dividend (assay arithmetic -5 / blame Crale +5 / "guessed" +2), Pratt's
  Latin at the split (-5), giving away his whole share (-2). Honor +10 for paying the miners their
  eighth.
- **Best joke:** Cash, hanging under a bucket 80 m above the gorge, to the guard inside: "Don't. Those are
  my coupons." (Also: the Captain's "Step Six and a Half", and the twins: "Can you chant a half?")
- **Main choice:** The split: give the miners their eighth (`miners_paid`), keep it for Step Seven and
  pay "out of the vault" (`miners_promised`), or give only Cash's own share (`miners_paid_by_cash`;
  Virgil: "Nobody gives up their whole share twice, Cash. Not unless they've got another one somewhere.").

#### `ch4_roped_in`: Roped In
- **Slot:** after `ch4_mabels_wedding`, before `ch4_hard_currency`.
- **Giver:** none (Lettie invites him ice fishing). **Start:** Frostbite Tarn under the Hollerhorn ice
  fall.
- **Summary:** A quiet afternoon ice fishing with Lettie (fish score on her hat band; "If you could go
  anywhere"). A polite cry from the ice fall: the three-agent Plunkett Alpine Division, there to drop a
  net at sunset ("Alpine Picnic"; Mabel is in Pickaxe returning a cake), is sliding into a crevasse with
  Agent Teal dangling in it. Cash climbs the fall and hauls him out. In front of Lettie the agents call
  him "the gentleman" and say it's what they call fishermen. Ironside, led by Sergeant Gault, shoot the
  seracs to bring the ice down on all of them. Cash fights while roped to three agents who won't shoot
  but will belay. On the shore, Agent Fieldfare chips a frozen invitation out of a block of ice: "We are,
  technically, all roped to you, sir."
- **Showcases:** ice fishing, ice climbing, rope-team combat, pulley rescue minigame, FOCUS on falling
  ice.
- **Cover / honor:** fly-rod grip Habit Check (-2), "Paris in April" (-2), building the agents a fire in
  front of Lettie (-5, honor +5). Rescue honor +5.
- **Best joke:** Agent Fieldfare: "Plunkett does not shoot, sir. But we are permitted to belay."
- **Main choice:** Still roped to the agency: cut the rope, glissade down the slope with all three agents
  attached and send them into a snowbank, or build them a fire (Fieldfare repays the courtesy with the
  unsealed Number Nine adit: `fieldfare_route`).

---

## Canon additions (new facts these missions establish; none contradict canon)

- **Frostbite Ridge** camp is the derelict **Hollerhorn Reduction Co. No. 3** stamp mill (closed 1881),
  with a watchman still in residence (Caleb Quarle). Matches plot.md's "abandoned stamp mill".
- **Hollerhorn Consolidated Mining Co.** operates the Glory Hole and is "a Harrowgate Transcontinental
  concern". **Twelve percent of its common stock is held in trust for Cornelius IV** (since he was nine).
- **Ironside** is lent to H.T. subsidiaries as company police. **Sergeant Gault** is the Chapter 4
  Ironside heavy (below Coldwell, who still leads the cave assault).
- Pickaxe landmarks: the **Benevolent Hall** (old lamp room), the company **weigh-house**, the
  **Harrowgate Savings & Trust, Pickaxe branch** (marble floor, a clock four minutes fast, a book of
  specimen signatures incl. C. P. Harrowgate IV, taken at majority, 1884), **Front Terrace**, the **Long
  Slide** sled course from the **Number Four adit**, the company yard engine **Old Contrary**.
- The **Sky Line**: aerial tramway from the Glory Hole head-frame across **Bitterwater Gorge** to the
  Pickaxe railhead; the dividend ships the first Monday of each quarter.
- **Frostbite Tarn** and the **Hollerhorn ice fall** above camp. The Glory Hole's **Number Nine adit** is
  "sealed" on company maps but is open (optional hint only).
- **Plunkett Alpine Division:** three agents (Fieldfare, Nuthatch, Teal); a fourth, Agent Sandpiper,
  retired "to the plains".
- **Barty's Chapter 4 disguise:** a snowman (bible running gag "a costume every chapter").
- **Clementine** takes a week out of the Hollerhorns if Nell wins the Long Slide; otherwise she is free
  to appear in `ch4_mabels_wedding` / `ch4_glory_hole` ambient content as other writers like.
- **Old Wick** dug a dugout at Frostbite Ridge in 1859 (collectible: "Wick's Lintel"; confirms his stories
  are true, as the bible intends, without saying so in dialogue).
- **Virgil obtains Thaddeus's private card** (`virgil_has_card`, always set). This is the planted means
  for his Chapter 5 telegram (`ch5_dynamite_run`) and sale of the bank plan. No Chapter 5 outline
  changes.
- **The Captain's Steps:** "Step Six" is reaching shelter (`ch4_cold_comfort`); "Step Six and a Half" is
  the dividend (`ch4_dividend_day`); Step Seven remains the Glory Hole vault (`ch4_hard_currency`, as
  outlined). If a Chapter 3 writer has already numbered a Step Six, the Captain's renumbering is itself
  in character (she adds Steps when Steps fail); keep "Six and a Half" either way.

## Flags handed to existing missions (all optional; none required)

| Flag | Set in | Used by | Effect |
|---|---|---|---|
| `miners_trust` | `ch4_the_grievance` | `ch4_dividend_day`; optional in `ch4_glory_hole` | Enoch Rudd marks the bucket; chalk "THIS WAY OUT, FRIEND" marks in the cave escape |
| `fieldfare_route` | `ch4_roped_in` | optional in `ch4_glory_hole` | Safer exit through the flooded workings; second line on Mr. Quiet's RSVP. Never changes `cave_saved`. |
| `hen_in_the_know` | `ch4_snow_tracks` (confess) | `ch4_dividend_day` | Hen's "Some of that's yours" scene |
| `virgil_has_card` | `ch4_double_entry` | Chapter 5 (callback only) | Virgil uses the card as a bookmark |
| `deacon_heard_maybe` | `ch4_cold_comfort` | Chapter 5 reveal vote | Deacon: "I think I dreamed this once. In the snow." |
| `nell_drove_old_contrary` | `ch4_the_long_slide` | Chapter 7 finale | Nell: "Twenty-nine seconds, Cash. I told you." |
| `scale_evidence` | `ch4_the_grievance` | Chapter 6/7 (Bligh) | One extra count in Bligh's arrest speech |
| `miners_paid` / `miners_promised` / `miners_paid_by_cash` | `ch4_dividend_day` | epilogue mail | Isaac's letter |

## Salvage used (all names converted)

From the earlier draft's chapters 3 and 5: the "follow the music" sound-tracking beat (here the twins'
Ballad as a whiteout beacon), the echo-hermit idea of trusting the first sound (folded into
navigation-by-sound design), the darkness-and-matches survival feel (Cold Comfort's whiteout), the
"near-miss" disguise-in-a-bank tension (Double Entry), and the side-by-side shoot-out on parallel tracks
(The Long Slide trestle). No names, places or lines from the earlier draft are used.

## New named characters

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_caleb` | Caleb Quarle | last watchman of Hollerhorn Reduction Co. No. 3, unpaid since 1881; Frostbite Ridge camp NPC | Hollerhorn Mountains / Frostbite Ridge | Slow, formal, company-proud; rock salt in the scattergun; hopes for compound interest | `ch4_cold_comfort` |
| `chr_isaac` | Isaac Thrale | driller, chair of the Pickaxe miners' committee | Hollerhorn Mountains / Pickaxe, Benevolent Hall | Careful, spare; every word costs him a day's pay | `ch4_the_grievance` |
| `chr_nora` | Mrs. Nora Durrow | miner's widow; keeper of the Book of the Mountain | Pickaxe, Benevolent Hall | Even, unhurried; reads every name in the same voice; "Heard." | `ch4_the_grievance` |
| `chr_aurelian` | Superintendent Aurelian Lyle-Ransome | superintendent, Hollerhorn Consolidated Mining Co. | Pickaxe / Glory Hole / Sky Line | Fur collar, cane; enters rooms as if arriving at a smell; cares only what the board approved | `ch4_the_grievance` |
| `chr_gault` | Sergeant Gault | Ironside sergeant on loan to the mining company; recurring Ch4 heavy | Pickaxe and the Hollerhorns | Cinder block with forearms; keeps a grudge list of the furniture Cash has hit him with | `ch4_the_grievance` |
| `chr_thorold` | Commodore Thorold Pelt | president, Pickaxe Toboggan & Sliding Society | Pickaxe, Number Four adit / Front Terrace | Yachting cap in a town with no water; booming, rule-fond | `ch4_the_long_slide` |
| `chr_fortescue` | Mr. Fortescue Crale | manager, Harrowgate Savings & Trust, Pickaxe branch; Virgil's former desk-mate | Pickaxe, the bank | A polite comma; reveres specimen signatures and first-flush Darjeeling | `ch4_double_entry` |
| `chr_philippa` | Miss Philippa Tapp | teller, Pickaxe branch | Pickaxe, the bank | Cool, exact: "It's nothing personal. I just read lists." | `ch4_double_entry` |
| `chr_enoch` | Enoch Rudd | tram-house brakeman on the Sky Line; miners' friend | Glory Hole head-frame | Deaf in one ear from the bullwheel; says helpful things loudly to nobody | `ch4_dividend_day` |
| `chr_brann` | Corporal Brann | Ironside guard on the dividend line | Sky Line, Bitterwater Gorge | Flustered; surrenders and un-surrenders in one breath | `ch4_dividend_day` |
| `chr_clarissa` | Agent Clarissa Fieldfare | head of the Plunkett Alpine Division | Hollerhorn ice fall / Frostbite Tarn | Utterly calm on the lip of a crevasse; quotes the Handbook's appendix | `ch4_roped_in` |
| `chr_euphrasia` | Agent Euphrasia Nuthatch | Plunkett Alpine Division, junior | same | Pale, game; hauls in waltz time | `ch4_roped_in` |
| `chr_cyril` | Agent Cyril Teal | Plunkett Alpine Division; fell in the crevasse | same | Upside down, holding his hat on, honest about his own uselessness | `ch4_roped_in` |

Name checks: every first name above was checked against `repo-canon/characters.md` and against the
other writers' character tables in `story-v2/` as of writing. Two clashes with other writers' drafts
(Agent Edmund Linnet, Agent Dorcas Plover) were avoided by renaming mine.
