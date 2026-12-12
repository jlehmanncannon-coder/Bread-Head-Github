# Plot additions: Chapter 1 ("It'll Do")

Four new main missions for Chapter 1. They deepen the chapter without changing its outline,
its dramatic question, its set piece or its close. Chapter 1 goes from 10 to **14** missions.
Full scripts: `story-v2/missions/ch1/<mission_id>.md`.

## Revised Chapter 1 order

| # | Mission | Status | Prerequisites | Unlocks |
|---|---|---|---|---|
| 1 | `ch1_rude_awakening` | existing | none | `ch1_overdressed` |
| 2 | `ch1_overdressed` | existing | 1 | `ch1_where_have_you_been` |
| 3 | `ch1_where_have_you_been` | existing | 2 | 4, 5, 6 (next morning, any order) |
| 4 | `ch1_bottles_and_manners` | existing | 3 | with 5 and 6: 7 |
| 5 | `ch1_horse_sense` | existing | 3 | with 4 and 6: 7 |
| 6 | **`ch1_a_different_stew`** | **new** | 3 | with 4 and 5: 7 |
| 7 | `ch1_wages_of_sin` | existing | **4, 5, 6** (was 4, 5) | **8** (was `ch1_fine_craftsmanship`) |
| 8 | **`ch1_the_long_watch`** | **new** | 7 | 9 (next morning) |
| 9 | `ch1_fine_craftsmanship` | existing | **8** (was 7) | 10 (immediately) |
| 10 | `ch1_cordially_invited` | existing | 9 | **11** (was `ch1_penny_ante`) |
| 11 | **`ch1_trail_hands`** | **new** | 10 | 12 (three days later) |
| 12 | **`ch1_same_time_next_week`** | **new** | 11 | 13 (the following night) |
| 13 | `ch1_penny_ante` | existing | **12** (was 10) | 14 (next morning) |
| 14 | ★ `ch1_the_mail_must_go` | existing | 13 | Chapter 2 |

**Prerequisite edits the repo owner must make** (header tables only; no script content changes):
- `ch1_wages_of_sin`: Prerequisites add `ch1_a_different_stew`. Unlocks becomes `ch1_the_long_watch`.
- `ch1_fine_craftsmanship`: Prerequisites become `ch1_the_long_watch`. Its opening ("Camp, morning.
  Cash is at his tent, working the jammed cylinder") already fits: it is the morning after the watch.
- `ch1_cordially_invited`: Unlocks becomes `ch1_trail_hands`.
- `ch1_penny_ante`: Prerequisites become `ch1_same_time_next_week`.
- The "mission N of 10" lines in the existing headers become "of 14" with the numbers above.
- plot.md Overview: Chapter 1 mission count 10 → 14.

---

#### `ch1_a_different_stew`: A Different Stew
- **Slot:** morning trio after `ch1_where_have_you_been`, alongside `ch1_bottles_and_manners` and
  `ch1_horse_sense` (any order). All three now unlock `ch1_wages_of_sin`.
- **Giver:** Dee. **Start:** Coyote Elbow camp, washday morning; the Lindqvist homestead 3 km downstream.
- **Summary:** Cash left his shirt folded on a stump overnight for the laundry, which does not exist.
  Sergeant has it. Dee puts him at the washboard, where he learns where shirts go to get clean ("to a
  woman like me"). She sends him to barter coffee for eggs, lard and a hen at the Lindqvist
  homestead, where widow Birdie and her nine-year-old daughter Solveig (who does sums on the coop
  roof) need snakes cleared from the root cellar and coyotes driven off the coop at dusk. Birdie
  gives him her late husband's ten-gauge. The hen, Thursday, escapes; Cash dives after her across the
  garden. Back at camp, Dee leaves him alone with the stew pot and the shelf, including the
  unlabelled tin. What he adds decides how dinner goes. Late, scrubbing pots, Dee mentions she once
  cooked in a big hotel back east.
- **Showcases:** camp chores (laundry minigame), provisions, barter, **shotgun** tutorial (cellar
  close quarters, coyote waves), small-animal chase, cooking.
- **Cover / honor:** "Isn't it done overnight?" -5; hotel-folding the shirt -2; overpaying with a
  gold collar stud honor +3 / Cover -2; cooking the stew properly (onion, brandy, reduction) -5;
  putting the tin back exactly where it was: Dee loyalty +2; thanking Dee honor +2.
- **Best joke:** "Where does it go? Overnight. Where does it *go* to get clean?" / "It goes to a
  woman, Cash. It goes to a woman like me."
- **Adds to the world:** Thursday the hen (camp pet; lays on Thursdays only); the unlabelled tin (a
  permanent camp prop whose contents are never shown); Birdie Lindqvist as a barter vendor; the farm
  scattergun.

#### `ch1_the_long_watch`: The Long Watch
- **Slot:** directly after `ch1_wages_of_sin` (the same night). Unlocks `ch1_fine_craftsmanship`.
- **Giver:** the Captain (assigns the watch); Lettie is the partner.
- **Start:** Coyote Elbow lookout ridge, night; Coyote Creek downstream.
- **Summary:** H.T. yard bulls have found Nell's wheel ruts from Coffin Bend. Cash's revolver is
  jammed, so Lettie lends him her spare repeater, "Ugly". Three false alarms first: Rufus and his
  lantern, Old Wick sleepwalking toward the powder tent with a lit pipe (and saying, in his sleep,
  one true thing about Cash's father), Mrs. Doyle standing in the creek looking at the moon. Then six
  lanterns and a bloodhound. Cash and Lettie go downstream and shoot out ten lanterns in the dark
  without hitting a man, firing and moving because muzzle flash gives them away, and lay a false
  brush trail south. Yard Boss Lemuel Stack stands up in the dark and explains that the company
  docks him fifty cents a lantern. Cash pays him, bluffs him with "section four", or shoots his
  hat off. Before dawn, Lettie asks for one true thing. Played straight.
- **Showcases:** night lighting, rifle at range, spyglass, shoot-and-move, false trail, parley.
- **Cover / honor:** explaining the Directors' Discretionary fund like a board member -5; paying for
  the lanterns honor +5; each yard bull killed honor -5 (allowed, not blocked); "my father died this
  summer" honor +2, Lettie loyalty +2.
- **Straight beat:** the ridge before dawn. Lettie: "Tell me one true thing." Cash can tell her his
  father died this summer and he didn't go. She tells him about reading can labels aloud at six and
  being told she was putting on airs. "I'll tell you about the river some other time." (The river stays
  untold for `ch6_rain_check`.)
- **Best joke:** "That's forty-three." "Lanterns don't count." "Lanterns count *double*."

#### `ch1_trail_hands`: Trail Hands
- **Slot:** after `ch1_cordially_invited`. Unlocks `ch1_same_time_next_week`.
- **Giver:** the Captain ("Step Two and a Half. Some Steps are small.").
- **Start:** Ferreira herd at Middling Creek, 8 km west of Adequate; ends at the H.T. stock pens and
  depot, Adequate.
- **Gang:** Cash, Nell, Rufus.
- **Summary:** After the brass band, the Captain wants the gang boring for a week, so Cash, Nell and
  Rufus sign on as drovers with Boss Magdalena Ferreira to push four hundred longhorns into
  Adequate. The cover reason is honest pay. The real reason is the H.T. depot timetable board, 40
  yards from the stock pens, which Nell is to memorise. Cash rides drag, can't rope, rides a stray
  down like a polo player, and calms the lead steer, the Bishop ("fella dropped him as a calf"), with
  a schooled baritone lullaby or by not doing that. In the depot stock office hangs a lithograph of
  the Harrowgate family at the 1875 Branch opening, with a scowling twelve-year-old in a sailor suit.
  Nell only looks at the engine. Rufus looks at the boy. Then a switch engine blows its whistle and
  the Bishop takes the herd down Adequate's main street. Cash turns the stampede before it reaches
  the church. Sheriff Fitch fines everybody under Ordinance 31. Ferreira pays out and mentions that
  someone has paid in advance for Saturday's drovers' dance, "for the drovers, and particularly the
  tall one", on a card with a silver open eye. Riding home, Nell recites the board: Thursdays,
  Halfway Tank, 11:04, four minutes.
- **Showcases:** herding a full drive, roping, livestock calming (singing), stampede through town on
  horseback with saddle shooting, town fines.
- **Cover / honor:** "Paid quarterly, I assume?" -5; singing properly -5 (the minigame gets easier),
  badly +2 (harder); failed rope throws +1 each; "He was." at the lithograph -5.
- **Best joke:** "A dollar a day and found." "Paid quarterly, I assume?" "...Paid *daily*. In
  *dollars*. That's what the *day* is for."
- **Ties:** the Captain's timetable knowledge in the `ch1_the_mail_must_go` briefing now has a
  source (`nell_read_the_board`). The lithograph becomes a prop hung in every H.T. depot office.

#### `ch1_same_time_next_week`: Same Time Next Week
- **Slot:** after `ch1_trail_hands`, Saturday night. Unlocks `ch1_penny_ante` (the following night).
- **Giver:** none (the drovers' dance; Rufus insists).
- **Start:** Adequate Grange Hall.
- **Gang:** Lettie, Pip, Rufus, Nell, Amos and Absalom.
- **Summary:** The agency's second Chapter 1 scheme, escalated by logic: he ran from a public
  ambush, so Mabel Tuttle has paid for a party he'll want to stay at. Tonight's theme: Barn Dance
  Under the Stars. Weapons are checked at the door. Cash's dance card has been pre-filled in Mabel's
  hand ("3. Waltz: the Side Door. Refreshments to follow, aboard."). In each dance the agent partner
  steers him toward the side door, where Mr. Quiet waits. Dancing well lets him lead but costs
  Cover; dancing badly keeps Cover but hands over the lead. Pip asks how to ask Junie Wexley to
  dance. Barty, in a false beard, calls the square dance with calls that are plainly capture orders.
  The twins can storm the stage to drown him out. Then Mabel's "special request": the string
  quartet plays *The Harrowgate Quadrille*, his christening waltz, and his body starts to dance it.
  There are three ways out. Lettie can cut in and waltz him out the front door, since Handbook rule
  one forbids taking a client from a lady's dance. Cash can borrow Pip's slingshot and use FOCUS to
  put out six lanterns. Or he can dress Barty as himself so the agents lasso Barty, which seeds
  Barty's Chapter 7 decoy. Or he gets Plunketted, and the Courtesy is parked in the wagon yard with
  the rest of the cake.
- **Showcases:** the Dance Card social-positioning minigame (reusable for `ch2_harvest_ball`),
  agency rules as tools, FOCUS on objects, the systemic capture loop.
- **Cover / honor:** the chapter's costliest Cover mission if he dances well (perfect bars -1 each,
  Quadrille Habit Check -5, teaching Pip the bow -5). It deliberately comes before `ch1_penny_ante`,
  where losing at cards earns Cover back.
- **Best joke:** Barty, calling: "Swing your partner, round and round, now promenade him out of
  town! ...Into the wagon! The *grey* wagon!"

---

## Canon additions and continuity notes
- **Cash told Lettie his father died** (`told_lettie_father`, optional). He told the truth and she
  didn't hear it. Suggested payoff at the Chapter 5 reveal or in `ch6_rain_check`. Lettie's "one
  true thing" question repeats once per chapter if he lied (`lettie_will_ask_again`). It's never a
  joke.
- **Old Wick's sleeping line** ("Tall man... couldn't sit in a carriage without taking his hat off")
  is the first "I knew your father" that contains a true detail. It's consistent with his secret
  (every story is true) and with the Ch7 portrait beat. Nobody comments on it.
- **Dee's hotel** is mentioned, but she doesn't name it or say it was H.T.-owned (`dee_mentioned_hotel`).
  This sets up her In the Know reveal ("You didn't ask which one. That's when I knew.").
- **Corny sleeps on his back with his hands folded, like Cash.** Hen notices. This is planted for
  `ch3_corny_on_watch`.
- **The Harrowgate family lithograph (1875)** shows Cornelius III (very tall), a woman in grey
  (Honoria) and twelve-year-old Cornelius IV in a sailor suit. No Cornelius II is named; the
  founder's line between I and III is left to the story owner.
- **Engine Number Four, "the Big Lonesome"** is a 4-4-0 that ran 51 mph on the Branch's opening run
  in 1875. The engine is named only in Dimmock's and Nell's lines. World and train agents may rename
  it.
- **Fitch's Ordinance 31:** no livestock on the boardwalk, ten cents a hoof-count.
- **The Plunkett coat-check:** agents check weapons at their own events ("House rules, dear!").
- **Coyote Elbow's lookout ridge** overlooks Coyote Creek downstream. The Lindqvist homestead is 3 km
  downstream. Middling Creek is 8 km west of Adequate. The Adequate Grange Hall is at the south end
  of town. (World agent: these are suggestions.)
- **Mrs. Abernethy** is taken by the Harrowgate housekeeper in `ch2_humble_pie`, so the Adequate
  family with the trampled marrow is the **Wexleys**.
- **Thursday the hen** and the mail train both run on Thursdays. This is a coincidence and nobody
  remarks on it.

## Salvage used (from the earlier draft; all names converted)
- From the cattle-drive mission: a trail boss's "lose a cow, you owe me a cow" line, a lead steer
  calmed by singing, and the hero's trained voice making the cows fall in love with him. These
  became Ferreira, the Bishop and the lullaby.
- From the hunting and poacher mission: a dog that only obeys when asked politely, an apology to an
  animal before shooting, and "You hunt like a man who's never been hungry." These became Sergeant's
  calming beat, the snake apology and Birdie's "born to it / came out to it".
- From the town-job mission: a station master who checks his watch and nearly recognises the heir
  from a company tour. This became Dimmock's lithograph.
- No names, places or lines were copied.

## New named speaking characters

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_birdie` | Birdie Lindqvist | widowed homesteader; barter vendor | Big Lonesome, Lindqvist homestead on Coyote Creek | Tired, dry, unafraid; greets strangers with "If you're from the bank, the axe is for you." | `ch1_a_different_stew` |
| `chr_solveig` | Solveig "Sollie" Lindqvist | Birdie's daughter, 9, does sums on the coop roof | Lindqvist homestead | Precise, scornful of adults who can't count; prices hens to the cent | `ch1_a_different_stew` |
| `chr_lemuel_stack` | Lemuel Stack | Yard Boss, H.T. Railroad Police, Big Lonesome Division | Big Lonesome (Coyote Creek; later Adequate) | Weary, decent company man; talks about deductions; "There is always a section four." | `ch1_the_long_watch` |
| `chr_magdalena` | Magdalena "Boss" Ferreira | cattle trail boss; repeatable drive employer | Big Lonesome, Middling Creek and the Adequate pens | Sunburnt, unflappable, never surprised and resents nearly being | `ch1_trail_hands` |
| `chr_shad` | Shadrach "Shad" Pell | old cowhand, swing rider | Ferreira outfit | Gap-toothed, delighted, lists everything the Bishop fears | `ch1_trail_hands` |
| `chr_teo` | Teodoro "Teo" Arce | young cowhand, guitarist | Ferreira outfit | Gentle and earnest; "Everybody walks better with music." | `ch1_trail_hands` |
| `chr_everett` | Everett Dimmock | H.T. stock agent at the Adequate pens | Adequate depot | Cheerful company believer; loves Engine Number Four; "That smudge is me." | `ch1_trail_hands` |
| `chr_dorcas` | Agent Dorcas Plover | Plunkett Lasso Brigade, dance-floor specialist | Adequate (Tuttle team) | Small, brisk, lasso-champion forearms; steers while complimenting | `ch1_same_time_next_week` |
| `chr_cuthbert_teasdale` | Agent Cuthbert Teasdale | Plunkett Lasso Brigade | Adequate (Tuttle team) | Tall, mournful, mutton-chopped; "I'm told I lead, sir." | `ch1_same_time_next_week` |
| `chr_junie` | Junie Wexley | Adequate girl, 13; Pip's dance partner | Adequate | Blunt, freckled, holds lemonade like a weapon; a good shot | `ch1_same_time_next_week` |
| `chr_obadiah_fenn` | Obadiah Fenn | Grange master of Adequate | Adequate Grange Hall | Overwhelmed, grateful, in his good collar; wants "Logistics" on the Grange sign | `ch1_same_time_next_week` |

Named non-speaking: **Thursday** (hen, camp pet), **the Bishop** (lead steer, Ferreira outfit),
**Ugly** (Lettie's spare repeater; an object), Anders Lindqvist (dead, mentioned), Mrs. Wexley
(mentioned).

Existing characters used: Cash, Dee, Pip, Sergeant, Lettie, the Captain, Hen, Nell, Corny, Old Wick,
Rufus, Mrs. Doyle, Fontcourt (V.O.), Sheriff Fitch, Wendell Crump, Mabel Tuttle, Lazarus Quiet,
Barty Finch, Pomfrey, Amos, Absalom, Orville (ambient, flag-gated).
