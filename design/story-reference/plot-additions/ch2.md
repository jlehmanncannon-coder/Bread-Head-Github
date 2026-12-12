# Chapter 2 additions: Old Money (6 new missions)

Writer: Chapter 2 mission writer. Scripts: `story-v2/missions/ch2/<mission_id>.md`.
These six missions slot between the nine outlined in `plot.md` without changing any of them. Chapter 2
grows from 9 to **15** main missions.

**Dramatic question (unchanged):** Can Cash stop his gang robbing his own mother without telling them why?
How the new missions keep it in view:
- `ch2_blue_ribbon`: Cash tries to make Step Four unnecessary with prize money. ("Eight hundred fairs.")
- `ch2_rent_day`: Cash tries to swap the Hall for a softer target. The Captain: "We'll do both." Then he
  learns the Ball itself is paid for with rents squeezed off the valley's farms.
- `ch2_the_long_furrow`: he learns what his mother's house stands on, from a family who remember his
  father kindly. After this his reasons to stop the robbery are weaker, and the question gets harder.
- `ch2_half_day`: he goes to the servants to protect them from the heist (the wage box), and decides to
  go to Grisewood himself (setting up `ch2_below_stairs`).
- `ch2_finishing_school`: the agency's answer to the Ball. Comedy breather before the dark run.
- `ch2_hard_cider`: after the robbery, the Captain asks him what his mother said to him, without knowing
  she's his mother. Then the fire is set up and he cannot stop it.

---

## New chapter order

| # | Mission | Status | Slots after | Unlocked by |
|---|---|---|---|---|
| 1 | `ch2_greener_pastures` | outlined | (chapter start) | `ch1_the_mail_must_go` |
| 2 | `ch2_humble_pie` | outlined | `ch2_greener_pastures` | |
| 3 | **`ch2_blue_ribbon`** | **new** | `ch2_humble_pie` | completing `ch2_humble_pie` (Lettie's handbill appears on the cider press next morning) |
| 4 | `ch2_the_stud_book` | outlined | `ch2_blue_ribbon` | |
| 5 | **`ch2_rent_day`** | **new** | `ch2_the_stud_book` | completing `ch2_the_stud_book` (Virgil's letter from a Savings & Trust clerk) |
| 6 | **`ch2_the_long_furrow`** | **new** | `ch2_rent_day` | completing `ch2_rent_day` (Deacon waits at dawn with work gloves) |
| 7 | `ch2_casing_the_hall` | outlined | `ch2_the_long_furrow` | |
| 8 | **`ch2_half_day`** | **new** | `ch2_casing_the_hall` | completing `ch2_casing_the_hall` (the Captain needs three inside facts) |
| 9 | `ch2_below_stairs` | outlined | `ch2_half_day` | |
| 10 | ★ `ch2_harvest_ball` | outlined | `ch2_below_stairs` | |
| 11 | `ch2_clementine` | outlined | `ch2_harvest_ball` | |
| 12 | **`ch2_finishing_school`** | **new** | `ch2_clementine` | completing `ch2_clementine` (Pip returns from town with a handbill) |
| 13 | `ch2_a_civic_donation` | outlined | `ch2_finishing_school` | |
| 14 | **`ch2_hard_cider`** | **new** | `ch2_a_civic_donation` | completing `ch2_a_civic_donation` (night falls at camp; the Captain at the press) |
| 15 | `ch2_orchard_fire` | outlined | `ch2_hard_cider` | the following night |

Where an outlined mission now follows a new one, its prerequisite becomes the new mission (e.g.
`ch2_casing_the_hall` now requires `ch2_the_long_furrow`). Nothing inside the outlined missions changes.

---

## Outline blocks (plot.md style)

#### `ch2_blue_ribbon`: The Blue Ribbon
- **Giver:** Lettie. **Start:** Applejack Orchard; the Harvest Fair shooting meadow behind the Grange Hall, Humble Pie.
- **Summary:** The day after the bake-off, Lettie enters the fair's Marksmanship Open to settle the
  hat-band score in front of a judge. Cash enters to win prize money and make Step Four unnecessary
  ("Eight hundred fairs"). Three rounds (thrown glass balls, the Running Deer at 100 to 200 m, a mounted
  pumpkin course), then a card-splitting shoot-off. The reigning champion is Hector Bramwell-Spry, who
  took fencing lessons with young Cornelius and greets him across the meadow as "DUMPLING?". Lady
  Pennywhistle presents the cup; her pug Lancelot sits on Cash's boot and will not leave.
- **Showcases:** gunfight skills (snap shooting, leading and holding over at range, mounted shooting,
  FOCUS), social, betting.
- **Cover / honor:** "Dumpling" (blame +5 / half-truth +5 / deflect 0), the Fontcourt salute -5, bowing for
  the cup -5 (Habit Check). Missing the card on purpose: honor +2, Lettie loyalty -2, and she sees the dust.
- **Best joke:** Hector: "DUMPLING? Is that DUMPLING?" (Cash shoots his hat into the hog pen before he can finish.)
- **Main choice:** the final card: split it (sudden death continues), miss on purpose (Lettie wins and
  knows), or do Fontcourt's trick shot (wins, Cover -5).
- **Reward:** $50 and the Pennywhistle Cup; a gunsmith voucher that opens the Humble Pie upgrade shelf (sights).

#### `ch2_rent_day`: Rent Day
- **Giver:** Virgil (the Captain approves). **Start:** camp; the Lantern Lane, a sunken lane east of Humble Pie.
- **Summary:** The Savings & Trust has moved Quarter Day forward, and every farm pays this week. Cash
  tries to swap the Hall heist for this softer target; the Captain says they'll do both. From a copse,
  Cash watches collector Erasmus Thrupp take the Ambler family's seed money and nail a Notice of
  Acceleration to their door, signed by the Acting Chairman, with proceeds to the Harvest Ball Fund.
  Ambush in the sunken lane against bailiffs, then a chase to stop the collector's gig. Thrupp knew
  Virgil at the bank and loved his columns. The ledger shows the rest of the money going to "the
  Heir's Trust".
- **Showcases:** spyglass marking, choosing an ambush position, hedgerow gunfight (soft and hard
  shelter, shoot out lanterns), shooting a wheel or traces, lasso.
- **Cover / honor:** the clerk's pen grip -5; the Heir's Trust (blame +5 / half-truth -5 / tear the page +2);
  the envelopes: return all (honor +5), keep (honor -5, +$160), Ambler only (honor +1).
- **Best joke:** Thrupp: "This is highly irregular. Robbery isn't scheduled until the fourth quarter."
- **Main choice:** forty-three envelopes, each with a family's name: give it all back, keep it for Step
  Four, or give back only the one family you watched pay.
- **Flags:** `rent_returned` / `rent_kept` / `rent_ambler_returned`, `virgil_saw_heirs_trust` (soft plant for
  Virgil's Ch3 "C.P.H." suspicion).

#### `ch2_the_long_furrow`: The Long Furrow
- **Giver:** Deacon. **Start:** camp at dawn; Ambler's Rest.
- **Summary:** The Ambler farm's hired men have gone to work the Ball, and the bank's appraiser comes
  Friday: unpicked apples count for the bank. Deacon and Cash spend a day as hands. Ladders, pigs,
  the press, a fistfight with the appraiser's men painting white rings on the trees. At noon Elias
  remembers Cornelius Harrowgate III riding up in 1871, asking the names of his family and his pigs,
  and moving the line to save the orchard, and a little boy in a sailor suit who fell in the wallow.
  At supper, Benjy asks Cash if the railroad will take the house.
- **Showcases:** farm activities (ladder balance, picking, press rhythm, heavy wagon), on-foot herding,
  melee, horse. **The chapter's first straight beat; the supper plays with no jokes and no HUD.**
- **Cover / honor:** nosing the cider -2 (Habit Check); firing first on the appraiser's men, honor -2.
- **Best joke:** Elias: "Had a little boy with him in a sailor suit. Fell in our pig wallow. Came up still saluting."
- **Main choice:** "Is the railroad going to take the house?" No (sets `ambler_promise`) / I don't know /
  Not if I can help it (`ambler_promise`, `cash_could_help`).

#### `ch2_half_day`: Half-Day
- **Giver:** Pratt (on the Captain's orders). **Start:** camp; the Second Helping public house, Humble Pie.
- **Summary:** On the Hall servants' weekly half-day, Pratt poses as valet to "the Duke of Marmalade"
  while Cash moves between three listening spots to get the Captain's three facts: which door the household leaves open at the ten o'clock fireworks, the
  strongroom key, and how many Plunketts are on the guest list. His own private objective is to find
  the servants' wage box so the gang leaves it alone. The laundress knows his neck, the first footman
  knows his skittles curl, and the coachman knows the back of his head. Pratt cheats at whist. The
  pub toasts "the young master, wherever he is", and Cash has to decide whether to drink to himself.
- **Showcases:** social stealth (listening spots, a partner meter), skittles, whist, an optional pub brawl.
- **Cover / honor:** retying Pratt's cravat -5, paying with a gold piece -5, the curl -2, perfect whist
  tricks -2 each, correcting "requiescat" -5; the cheating choice (blame the Duke +5 / fight +2 /
  concede honor +2); the toast (toasting the servants honor +3, Cover -2).
- **Best joke:** Obadiah: "Thirty years I've driven that family. I don't see faces. I see the backs of heads." *(looks)* "...Hm."
- **Main choice:** the toast to the young master: drink, refuse, or toast the servants instead.
- **Flags:** `ball_intel_*` (three), `knows_wage_box`, `tabitha_knows`, `servants_toasted`, `duke_of_marmalade`.
- **Canon detail:** Plunkett never lies, so its RSVP to the Ball was honest: "Plunkett National Detective
  Agency, two, plus one cello."

#### `ch2_finishing_school`: Finishing School
- **Giver:** none (ambush; Pip brings the handbill). **Start:** camp; the Grange Hall, Humble Pie.
- **Summary:** After the Ball, the Board wants Cash "presentable" at roll call. A truthful Plunkett
  handbill ("WANTED: one strong gentleman for one day's IMPROVEMENT") is misread by Pip as
  "employment". Inside the Grange Hall, Mabel's Lasso Brigade guards the doors ("Tonight's theme:
  Graduation Day") while deportment tutor Mrs. Araminta Pell-Stockbridge puts Cash and the "Junior
  Pupil" through the Walk, thirty-three forks, and a receiving line with Barty as a debutante. Cash is
  perfect at everything, which horrifies him. At graduation Araminta's contract (Section Nine:
  graduates leave freely by the front door) beats the agency's own doors. Expelled pupils leave by the
  nearest exit, which is Mabel's.
- **Showcases:** balance, selection and rhythm minigames, an agency comedy encounter, then (optionally)
  a nonlethal chase across Humble Pie rooftops: cutting lassos, dodging Mr. Quiet's net.
- **Cover / honor:** mango (fork -2 / ladle +2 / knife honor +1); graduate -2 / expelled +2 / give Pip your
  diploma (honor +3, Cover -2); at camp, Hen's question about the diploma (blame +5 / deflect -2 / half-truth -5).
- **Best joke:** Araminta: "I have finished eleven young gentlemen. Two were already finished. One was a
  spaniel, by clerical error. He took the fish knife beautifully."
- **Main choice:** the diploma: graduate and walk out through a guard of honour, disgrace it and get
  expelled out the window, or give it to Pip ("Generosity is the last lesson. Nobody passes it.").

#### `ch2_hard_cider`: Hard Cider
- **Giver:** the Captain. **Start:** Applejack Orchard, night, the old cider press.
- **Summary:** After Ironside's first ambush, the Captain and Cash press cider together ("Step Five").
  She asks what the lady of the house said to him at the Ball. He sees her drop coins in a coffee can
  ("Step Zero. Don't ask me twice."). Sergeant growls at the far rows: Ironside men with a surveyor
  are painting every tenth tree and parking barrels of H.T. "clearance stores" lamp oil. Night stealth,
  takedowns, a muzzle-flash gunfight; Sergeant Voss escapes. The surveyor's book reads: "Applejack,
  clearance: the twentieth." Today is the nineteenth. The Captain decides whether to run or stand. No
  choice saves the orchard.
- **Showcases:** cider-press activity, night stealth, silent takedowns, night gunfight, interrogation.
- **Cover / honor:** nosing the cider -2; "She asked if we'd met" -2; offering to "get word to someone in
  the Hall" -5. Wilfred freed honor +3.
- **Best joke:** Wilfred: "I'm not with *them*. I'm with the *ruler*. They're with the ruler too, but they hold it differently."
- **Main choice:** stay or go: move the camp (sets `camp_prepared`), fortify (`camp_fortified`), or "I know
  people in the Hall" (`camp_prepared`, Cover -5). Each changes how `ch2_orchard_fire` opens, not how it ends.
- **Reward:** the Clearance Book (signed by Coldwell "on the authority of the Acting Chairman"): first
  written link between Thaddeus and Ironside violence. It is not the Ledger.

---

## Flags these missions set for other writers

| Flag | Set in | Suggested use |
|---|---|---|
| `hector_in_on_it` | `ch2_blue_ribbon` | Hector as a friendly old-money contact / side chain |
| `blue_ribbon_lettie_won`, `lettie_saw_dust` | `ch2_blue_ribbon` | Lettie barks; `ch6_rain_check` hat-band callback |
| `rent_returned` / `rent_kept` / `rent_ambler_returned` | `ch2_rent_day` | Buttermilk farm doors; Deacon's opening line in `ch2_the_long_furrow` |
| `virgil_saw_heirs_trust` | `ch2_rent_day` | sharpens Virgil's Ch3 "C.P.H." suspicion |
| `ambler_promise`, `cash_could_help` | `ch2_the_long_furrow` | the Ambler farm in the ending montage |
| `knows_wage_box`, `ball_intel_*` | `ch2_half_day` | `ch2_harvest_ball` planning screen and wage-box beat |
| `tabitha_knows`, `servants_toasted` | `ch2_half_day` | Hall servant barks in the Ball |
| `cash_graduated` / `cash_expelled`, `pip_diploma` / `pip_two_diplomas` | `ch2_finishing_school` | Pip's diploma burns in `ch2_orchard_fire` |
| `camp_prepared` / `camp_fortified`, barrels tipped (0 to 6) | `ch2_hard_cider` | the opening state of `ch2_orchard_fire` |
| `have_clearance_book` | `ch2_hard_cider` | supporting evidence for Bligh in Ch6/Ch7 |

## Canon additions and resolutions
- **Step numbering:** Step Four is the Ball (canon). These missions add "Step Four and a half" (rent
  day), "Step Four point one" (the cup), Step Five (cider, after the Ball), and Step Zero, which is
  the coffee can. Step Zero is shown and never explained, per `characters.md`.
- **The Ball is funded by accelerated rents** (Plan of Consolidation, Phase Two, Buttermilk district).
  This fits bible 5.3 and gives Ch3's dramatic question ("now that he knows what his family did")
  something concrete to refer to.
- **Cornelius Harrowgate III** speaks one remembered line ("Up you get, Phineas. Thank the pig."). His
  father privately called him by his middle name. In 1871 he moved the branch line to spare the
  Ambler orchard, which matches Deacon's secret that the man was decent to workers.
- **Hector Bramwell-Spry** shared fencing lessons with Cash under Fontcourt. Cash was home-tutored,
  so the two of them were the only pupils. No school is implied.
- **Grisewood hasn't taken a half-day in six years** ("somebody has to be home when he comes back"). This is
  consistent with him taking annual leave in later chapters: leave starts after Cash has visited.
- **Mrs. Pell-Stockbridge is retained by the Board, not by Plunkett**, so her contract can overrule the
  agency on a point of paperwork without breaking any agency rule. Agents never say Cash's name in
  front of Pip.
- Ironside first fights with intent to kill in `ch2_a_civic_donation`. The bank's bailiffs and
  appraiser's men in my missions are plain hired help, not Ironside.

- **Reconciled with `missions/ch2/_characters_part_a.md`** (the writer scripting the nine outlined
  missions). I kept their Hall staff as canon: housekeeper Mrs. Agatha Abernethy, cook Mrs. Bridie Coyle
  and her warm plate, Fennimore the gardener's boy (who lights the fireworks), the two Plunkett agents
  in the Blue Room, and fireworks at **ten o'clock** from the lake island. My first names avoid theirs
  (my laundress is Tabitha, my landlady Maudie, my collector Erasmus, my surveyor Wilfred). Hector's
  nickname for Cash is "Dumpling", so it doesn't clash with the Hall wolfhound "Pudding". The Pruitt
  family (their `chr_seldom`) have an envelope in Thrupp's strongbox.

## Salvage used (converted)
From the old draft's Ch7 "forks" and "soup" missions: the book-on-head walk (now *Collected
Sermons on Punctuality*), the giant fork fan and the mango-fork / ladle / "if it's got a point it's
a fork" beat (now Dorcas Silverside and thirty-three forks). From the old Ch2 itinerary mission: moving
between eavesdropping spots under a time pressure (now the pub's listening spots and Pratt's Nerve).
Every name, place and line was rewritten for this canon.

---

## New named speaking characters (17)

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_ferris` | Ferris Upjohn | Harvest Fair marshal and shooting judge | Humble Pie, Buttermilk Valley | Speaks only through a speaking trumpet, at any range; booming, literal; a believer in honest naming | `ch2_blue_ribbon` |
| `chr_hector` | Hector Bramwell-Spry | Valley sporting champion; Cash's childhood fencing classmate | Spry Park, Buttermilk Valley | Hearty, generous, oblivious; calls Cash "Dumpling"; says "harrowing" about everything to cover a near-slip | `ch2_blue_ribbon` |
| `chr_erasmus_thrupp` | Erasmus Thrupp | Harrowgate Savings & Trust tenant collector | Buttermilk Valley lanes | Prissy, procedural, sincerely offended by irregularity; budgets for robbery | `ch2_rent_day` |
| `chr_grover` | Grover Mallory | Bailiff foreman for the Savings & Trust | Buttermilk Valley | Big, aggrieved, a man who has had many doors slammed on him | `ch2_rent_day` |
| `chr_elias` | Elias Ambler | Old orchard farmer | Ambler's Rest, east of Humble Pie | Slow, dry, kind; remembers names, including pigs' | `ch2_rent_day` (overheard); speaks fully in `ch2_the_long_furrow` |
| `chr_ruth` | Ruth Ambler | Elias's daughter; runs the farm | Ambler's Rest | Wary, sharp, laughs when she doesn't mean to | `ch2_rent_day` |
| `chr_benjy` | Benjy Ambler | Ruth's son, 10 | Ambler's Rest | Blunt questions, copies whatever Cash does | `ch2_the_long_furrow` |
| `chr_maudie` | Maudie Harker | Landlady of the Second Helping | Humble Pie | Seen-it-all; charges everyone; adores a big tipper | `ch2_half_day` |
| `chr_lucius_dabney` | Lucius Dabney | First footman at Harrowgate Hall; set Cash's skittle pins as a boy | Harrowgate Hall / Humble Pie | Tall, powdered, proud, quietly sentimental | `ch2_half_day` |
| `chr_tabitha` | Tabitha Rumbold | Head laundress at Harrowgate Hall | Harrowgate Hall | Gruff, forearms like hams; "I was the magic" | `ch2_half_day` |
| `chr_josie` | Josie Fenn | Scullery maid at Harrowgate Hall (hired after Cash left) | Harrowgate Hall | Seventeen, romantic, gossip-hungry | `ch2_half_day` |
| `chr_obadiah_croft` | Obadiah Croft | Harrowgate family coachman, thirty years | Harrowgate Hall | Talks to the fire; total discretion; knows the backs of heads | `ch2_half_day` |
| `chr_araminta` | Mrs. Araminta Pell-Stockbridge | Deportment tutor retained by the H.T. Board | Pop-up academies; first at the Grange Hall, Humble Pie | Iron-grey headmistress; a lorgnette; never waives a clause | `ch2_finishing_school` |
| `chr_dorcas_silverside` | Miss Dorcas Silverside | Cutlery historian, Araminta's assistant | travels with Araminta | Small, ecstatic, fork jewellery; cannot conceive of a wrong fork chosen on purpose | `ch2_finishing_school` |
| `chr_voss` | Sergeant Voss | Ironside squad leader | Buttermilk Valley (Applejack raid) | Clipped, practical, follows the clerk's book | `ch2_hard_cider` (returns in `ch2_orchard_fire`) |
| `chr_wilfred_marlow` | Wilfred Marlow | H.T. land surveyor | Buttermilk Valley | Frightened, decent, hiding behind procedure; "I just measure" | `ch2_hard_cider` |
| `chr_cornelius_iii` | Cornelius Harrowgate III (remembered voice) | Cash's late father | memory, Ambler's Rest | One line, quiet and warm, nothing like his memoranda | `ch2_the_long_furrow` |

Unnamed or non-speaking additions: Interest (Virgil's mule), Mrs. Gladwin (the Ambler sow), the
Haldane family (Applejack's former owners, mentioned only), Talbot's Gunsmithing (Humble Pie, shop name
only), the Pennywhistle Cup (prop).
