# Chapter 3 additions: Tall Timber

Five new main missions for Chapter 3, their slots in the chapter order, small re-wirings of the outlined
missions' prerequisites, and every new named speaking character introduced in the ten Chapter 3 scripts
in `story-v2/missions/ch3/` (the five outlined missions this writer scripted plus the five new ones).

Outlined missions scripted here: `ch3_corny_on_watch`, `ch3_the_bear_facts`, ★ `ch3_gilded_comet`,
`ch3_receipts`, `ch3_sawmill`. (The other five outlined Chapter 3 missions, `ch3_splinter` to
`ch3_footplate`, are another writer's.)

---

## Expanded Chapter 3 order (15 missions)

| # | Mission id | Title | Status | Prerequisite | Unlocks |
|---|---|---|---|---|---|
| 1 | `ch3_splinter` | Splinter | outlined | Chapter 2 complete | as `plot.md` |
| 2 | `ch3_company_town` | Company Scrip | outlined | as `plot.md` | as `plot.md` |
| 3 | `ch3_flume_ride` | The Flume | outlined | as `plot.md` | as `plot.md` |
| 4 | `ch3_the_timetable` | The Timetable | outlined | as `plot.md` | as `plot.md` |
| 5 | `ch3_footplate` | The Footplate | outlined | as `plot.md` | `ch3_corny_on_watch` (that night) |
| 6 | `ch3_corny_on_watch` | Corny on Watch | outlined, scripted | `ch3_footplate` | **`ch3_the_walkout`** |
| 7 | **`ch3_the_walkout`** | **The Walkout** | NEW | `ch3_corny_on_watch` | `ch3_inside_woman`, `ch3_the_bear_facts` (any order) |
| 8 | **`ch3_inside_woman`** | **The Inside Woman** | NEW | `ch3_the_walkout` | `ch3_places_everyone` (with #9) |
| 9 | `ch3_the_bear_facts` | The Bear Facts | outlined, scripted | **`ch3_the_walkout`** | `ch3_places_everyone` (with #8) |
| 10 | **`ch3_places_everyone`** | **Places, Everyone** | NEW | `ch3_inside_woman` + `ch3_the_bear_facts` | `ch3_night_shift` |
| 11 | **`ch3_night_shift`** | **The Night Shift** | NEW | `ch3_places_everyone` | `ch3_gilded_comet` |
| 12 | ★ `ch3_gilded_comet` | The Gilded Comet | outlined, scripted | **`ch3_night_shift`** | `ch3_receipts` |
| 13 | `ch3_receipts` | Receipts | outlined, scripted | `ch3_gilded_comet` | **`ch3_hollow_logs`** |
| 14 | **`ch3_hollow_logs`** | **Hollow Logs** | NEW | `ch3_receipts` | `ch3_sawmill` |
| 15 | `ch3_sawmill` | The Sawmill | outlined, scripted | **`ch3_hollow_logs`** | Chapter 4 |

Chapter 3 goes from 10 to 15 main missions. Bold entries in the Prerequisite/Unlocks columns are the
re-wirings. Every new mission is skippable by systems in a pinch (each script states its original-order
fallback), but the scripts reference each other's flags, so the intended order is the one above.

---

## New mission outlines (plot.md style)

#### `ch3_the_walkout`: The Walkout
- **Slot:** after `ch3_corny_on_watch` (the morning after Cash's watch), before `ch3_inside_woman` and
  `ch3_the_bear_facts`. **Unlocked by:** completing `ch3_corny_on_watch`. (Corny stays straight after
  `ch3_footplate`, which ends with "Your watch is tonight, Cash. Midnight.")
- **Giver:** Kazimierz "Kaz" Nowak (faller, strike committee), sent through Hob. **Start:** Camp Nine,
  Whisperpines Timber Co. (an H.T. subsidiary), 7 km east of Splinter.
- **Summary:** A high-climber, Anders Bergquist, falls forty metres when his worn climbing line parts; the
  company stopped issuing new rope in June. Camp Nine walks out. Superintendent Aldric Blankenship posts
  eviction notices, voids the strikers' scrip, and offers Cash (whom he takes for "management" by his posture)
  a foreman's job. Cash, Hob and Lettie attend the funeral (the widow, Ragna, asks Cash to speak), then hold
  the camp against Ironside's Lieutenant Gideon Hask and twelve strikebreakers, using the camp's steam donkey
  to drag a log across the skid road. The middle plays straight; the comedy lives at the edges (Flapjack the
  camp cook versus Dee's stew).
- **Showcases:** defend-a-position with unarmed civilians, steam donkey interactive, non-lethal arrests, social.
- **Cover / honor:** correcting the eviction notice's legal wording (-5); a refined eulogy with Latin (-5,
  honor +2); "dividend" Habit Check (-2). Honor -1 per Ironside killed at Camp Nine; +3 for asking the rope's price.
- **Best joke:** Flapjack, tasting Dee's stew: "Tell her it's very good. Tell her it's very good and I hate her."
- **Main choice:** Ragna asks Cash to say something at the grave: speak plainly, speak as he was taught (Latin,
  Cover -5), or ask Hob (Hob gives the dead man's horse a middle name). Also: Blankenship's foreman offer; and what
  to do with Hask (give him to the loggers, who throw him in the pond; send him back to Coldwell; or tie him to
  the spar with a new $3.40 rope, tag on).
- **Flags:** `walkout_backed` (mill hands help in `ch3_sawmill`), `walkout_seen_funeral` (unlocks the "$3.40" option
  against the timber baron on the Comet), `knows_rope_price`, `hask_ponded` / `hask_tied` / `hask_messenger`.

#### `ch3_inside_woman`: The Inside Woman
- **Slot:** after `ch3_the_walkout`, parallel with `ch3_the_bear_facts` (either order). **Unlocked by:**
  completing `ch3_the_walkout` (Corny, In the Know since `ch3_corny_on_watch`, is needed for the closing decoy).
- **Giver:** Lady Clementine Ashbury, by a note on a hatpin on Biscuit's saddle. **Start:** Sawdust Hollow; the
  meet is Fire Lookout No. 4 on Tamarack Knob.
- **Summary:** Clementine wants the $600 Territory bounty on Alaric Quillon, "the Gentleman Faller", who sells
  forged timber claims to immigrant families. She offers a trade: help her take him alive, and she'll ride the
  Gilded Comet as a first-class passenger and unlock the vestibule door for the gang. Lettie follows Cash
  uninvited; Clementine greets him as "Cornelius" in front of her. The two best shots in Cash's life compete from
  a fire-lookout tower, then through a burned forest of falling snags, to Quillon's hideout. At camp, if Cash
  blamed it on Corny, Corny (now In the Know) cheerfully invents an engagement to a duchess.
- **Showcases:** tower spotting, burned-forest combat (snags as hazards and weapons), bounty capture alive
  (lasso), social.
- **Cover / honor:** "Cornelius" in front of Lettie (blame Corny +5 / "rich-people word" +2 / silence -5);
  translating Clementine's French (-2); Corny's engagement story at camp (decoy +5). Honor: return the swindled
  $900 to the families (+5) or keep it (-5).
- **Best joke:** Clementine, playing along: "Yes. Corny. The love of my life. He was asleep for most of the
  engagement."
- **Main choice:** the deal: Clementine takes Quillon and opens the door on the Comet (`clementine_on_comet`), or
  Lettie and Cash take the bounty for the camp ($600, `lettie_bounty`), or (if the families were repaid) Clementine
  takes him and gives half the bounty to New Hope Clearing.
- **Flags:** `clementine_on_comet`, `corny_engaged_story` / `corny_ex_fiance`, `new_hope_repaid`.

#### `ch3_places_everyone`: Places, Everyone
- **Slot:** after both `ch3_inside_woman` and `ch3_the_bear_facts`; before `ch3_night_shift`. **Unlocked by:**
  completing both.
- **Giver:** the Captain. **Start:** Sawdust Hollow.
- **Summary:** The gang rehearses the Comet job on a full-size train built from wagons, sleds and the outhouse
  (painted grey: "the Courtesy"), towed by Mrs. Doyle, who does not trot. Pratt hires a stranded Shakespearean,
  Lysle Fairlie, to coach the "passengers". Fairlie casts Cash as a brutish guard, watches him walk across the
  set, and recasts him as the First-Class Passenger. Pip is cast as "the Heir" and plays him using Cash's
  manners, beautifully. Drills: boarding a moving wagon from horseback, running the roofs under pine-cone fire,
  uncoupling (two kettles for the angle cocks, a peg for the pin). Deacon laughs for the first time since the
  orchard.
- **Showcases:** heist-mechanics tutorial (boarding, roofs, air-brake uncoupling, timing), social, comedy.
- **Cover / honor:** playing the passenger perfectly (-5; unlocks the dressing-gown bluff on the Comet); giving Pip
  real etiquette notes (-5); standing up for Dee with Pip (-2).
- **Best joke:** Fairlie: "Stop. *Stop.* Who taught you to enter a room like that? Nobody *enters* like that any
  more. That's a *lost art*."
- **Main choice:** Fairlie's casting (play it perfectly / play it badly / insist on the guard) and the Captain's
  "Give him his notes" (real notes / "less fork" / "perfect, don't change a thing").
- **Flags:** `rehearsed_toff`, `pip_perfect_manners` / `pip_keeps_manners`.

#### `ch3_night_shift`: The Night Shift
- **Slot:** after `ch3_places_everyone`, before `ch3_gilded_comet` (the night before the night before).
  **Unlocked by:** completing `ch3_places_everyone`.
- **Giver:** the Captain. **Start:** Gallows Ridge, above the north end of Widowmaker Trestle, midnight.
- **Summary:** Cash, Goldie and Lettie set up the Comet's switch. Cash and Goldie climb 611 m along the
  inspection walk under the trestle, 70 m above Hush Creek, and meet Halvard Sturgis, the track-walker, who has
  listened to the bridge every night since it opened and tells them how it got its name (31 dead building it in
  1878 to 1879; the founder, Cornelius Harrowgate I, read every name aloud, had his sixteen-year-old son cut the
  ribbon "crooked", and paid every widow himself). Goldie plants a charge
  under the switch points; Cash, up the telegraph pole in Corny's climbing spurs, splices in a cut-out and hears
  Superintendent Coldwell wire the post: "CALLOWAY IF SEEN STOP ALIVE NOT REQUIRED."
- **Showcases:** night stealth against an armed post, traversal beneath a trestle, demolition minigame,
  telegraph tapping.
- **Cover / honor:** hat off at the founder's name (-2, Goldie); "It was the scissors" when Halvard mentions the crooked ribbon (-2, Goldie).
  Tapping false orders to the Ironside post costs no Cover (the gang can't read Morse; Goldie is only amazed). Honor: ask Halvard's help (+3), tie him up (-2), send him home (+1).
- **Best joke:** Goldie, hanging under the trestle: "Dynamite and heights! My two favourite things! Don't look
  down, Cash. *I'm* looking down. It's *lovely*."
- **Main choice:** the wire: send false orders that empty the blockhouse on Thursday (`blockhouse_relieved`), tell
  Goldie what Coldwell's order says (she adds a second stick out of loyalty), or say nothing.
- **Flags:** `halvard_helped`, `blockhouse_relieved` or `widowmaker_alerted`, `goldie_knows_order`.

#### `ch3_hollow_logs`: Hollow Logs
- **Slot:** after `ch3_receipts`, before `ch3_sawmill`. **Unlocked by:** completing `ch3_receipts`.
- **Giver:** Virgil Stokes. **Start:** Sawdust Hollow; the drive starts at the Hush Creek splash dam.
- **Summary:** Ironside is searching every wagon (and one coffin) on every road out of the forest. Virgil, for
  the only time in the game, proposes a plan in public: nobody counts logs. Six logs are bored hollow, packed with
  the Comet gold, pitched, and branded with a "V" from an iron Virgil had made "for the ledger". The gang rides
  them down 9 km of Hush Creek on Peavey Roussel's splash drive to the Splinter mill pond. At Cauldron Narrows the
  Plunkett River and Waterways section (Agent Lorimer Dabchick, with tea and warm towels, and Agent Lazarus Quiet,
  standing on a log boom) tries to collect Cash; Mr. Quiet fishes out one of the gold logs. Then a jam on the
  Flats, the mill pond, and Hen's warning that both outfits arrive at dawn.
- **Showcases:** log driving (balance, peavey, key-log jam puzzle), river combat, agency evasion.
- **Cover / honor:** accepting the agency's towel by name in front of Hob (-5); a waltz-and-quadrille slip to
  the river boss near Goldie (-2). Honor: pay the drivers (+3) or stiff them (-2).
- **Best joke:** Mr. Quiet, holding up a gold log: *"MR. QUIET HAS FOUND A LOG."* Then: *"MR. QUIET IS NOT
  INTERESTED IN LOGS."*
- **Main choice:** Mr. Quiet's log (shoot the pole / take the towel and ask nicely / leap onto the boom and be
  dunked) and Peavey's fee (from the purse / from Cash's share / "we'll owe you").
- **Flags:** `took_the_towel`, `quiet_dunked_cash`, `drive_paid` / `owe_peavey`, `virgil_needled`.

---

## Canon additions and resolutions (for the story lead)

1. **Steps (CONFLICT for the lead).** The other Chapter 3 writer numbers the scrip-store robbery "Step Six and a
   Half" and the Comet **Step Seven**; these scripts follow them (`ch3_places_everyone` "Step Seven", the timber
   baron beat "Step Seven", the sawmill retreat "Step Seven and a half"). `plot.md` calls the Chapter 4 Glory Hole
   Step Seven, so the Ch4 writer should renumber the Glory Hole (Step Eight is free).
2. **The H.T. motto:** *CELERITAS ET FIDES* ("speed and faithfulness"), carved in the Comet's library car. Cash
   recited it at bedtime until he was ten.
3. **The Consolidation deeds** taken from the Comet are the originals for registry at the Convention; the Thorne's
   Crossing deed bears "T. Harrowgate, Vice-Chairman" and an **empty "Approved by the Chairman" line**
   (`chairman_never_signed` seed: Cornelius III never approved Phase One). Optional payoff for `ch7_mother`.
4. **Jacob Thorne** (from `joke_grave_14`) is named aloud by the Captain as her husband: "Jacob's under the
   eleven-ten to Grand Terminus."
5. **Comet gold:** $8,450 total; Virgil "carries" $338 (exactly his 4%), then recants to "four dollars". The camp
   purse that travels in the logs is **$8,050**; the sawn log in `ch3_sawmill` holds $1,400.
6. **Widowmaker Trestle** (matching the other Ch3 writer): 611 m, opened 1879, 31 dead building it; Cash cut the
   ribbon aged 16 (Halvard remembers "cut it crooked"). Deacon laid track on that line. Cornelius I read the names
   and paid the widows himself. The ridge at its north end is **Gallows Ridge**.
6a. **The Gilded Comet** (matching the other Ch3 writer's timetable): locomotive, tender, dining, observation,
   library, parlour, strongroom, plus the Plunketts' private car **the Courtesy**, coupled at the rear at Pickaxe
   Junction. Departs Pickaxe Junction 11:40 p.m., enters the Narrows about 3:43 a.m., crosses the Widowmaker at
   3 m/s, north switch 3:52 a.m. The Comet script uses their flags `promised_nell_comet`, `nell_joke_hurt`,
   `apologised_to_nell`, `comet_consist_known` / `comet_consist_hidden`, `knew_ht_combination` (Cash can dial the
   strongroom safe's outer door, 3-11-18; Goldie still blows the inner one), `false_comet_alert` (dawn-in-fog
   variant) and the Shay **No. 9 *Molasses***.
7. **Ironside's standing order** about Cash, heard by Cash in `ch3_night_shift`: "alive not required". Lieutenant
   **Gideon Hask** is Coldwell's field lieutenant for Chapter 3 (walkout, Comet, sawmill). He survives the chapter.
   He is the same person as the Chapter 7 writer's "Lieutenant Gideon Hask, Ironside field commander" (`chr_gideon`);
   one row, shared id.
8. **Corny In the Know**: his first decoy is +10 (per `plot.md`), and later systemic Corny decoys are +5, one per
   chapter. Corny's "tone" flag (`corny_tone_friend` / `_conspirator` / `_frightened`) picks his banter set to Ch6.
   In `ch3_receipts`, the frightened tone lets Virgil see Corny pocket the invitation (`virgil_watches_corny`):
   Ch5 writers, Virgil's sale to Thaddeus can include "the sleepy one".
9. **Telegraph**: Cash had a toy telegraph set at seven, then a tutor in the H.T. code (Mr. Tellwright, "who
   smelled of brass"). As the other Ch3 writer set down, the gang can't read Morse, so reading it costs no Cover.
   Listening at telegraph posts (Ch3, `ch3_corny_on_watch`) and tapping (`ch3_night_shift`) become abilities.
   The Plunkett Night Desk (clerk Grizel Dunnock) answers by wire; if `telegram_regrets`, **Mrs. Plunkett herself**
   replies at 4 a.m. ("REGRETS NOT ACCEPTED STOP INVITATION FOLLOWS STOP C P"), and her initials appear on the
   back of the Comet safe's invitation. This is before her Ch7 in-person appearance; she speaks only by wire.
10. **The portrait**: *Cornelius Phineas Harrowgate IV, Heir Apparent, 1887* (painted the spring before he ran), hangs in the Comet's
    parlour car and includes Biscuit as a filly. Cash is twenty-four in it. Reusable in Ch5 and Ch7.
11. **Lettie's running score** (her hat band) through the chapter: about 51 at the walkout, 58 to 60 after the
    tower, 61 to 68 on the Comet ("Sixty-eight to sixty" at `ch3_receipts`), about 70 at the sawmill.
12. **New horses:** Dumpling (Pip's pony, Shetland cross; Hob names her "Dumpling Margaret"); Pilot (the late Anders
    Bergquist's bay gelding; Hob names him "Pilot Anders"). Non-speaking.
13. **Pomfrey's umbrella** (Comet) is a one-use fall-saver and a Cover item.
14. **Possible overlap** with the other Chapter 3 writer: `ch3_company_town` already covers the scrip-store
    robbery and `ch3_splinter` the logging contest, so neither is duplicated here. `ch3_the_walkout` mentions the
    store robbery as past news, and `ch3_hollow_logs` calls back the log-rolling "cotillions" joke from
    `ch3_splinter` (turned, not repeated). The Lumber Days two-man saw with Hob is assumed to have introduced Kaz
    Nowak by sight; if `ch3_splinter` names its champion logger, he should not be Kaz.

---

## New named speaking characters (Chapter 3, this writer)

All first names checked against `characters.md`, the Chapter 1 scripts, the earlier draft's cast, and every
other story-v2 writer's character table (including the other Chapter 3 writer's `_characters_part_a.md`); no
collisions except Gideon Hask, who is deliberately the same man as the Chapter 7 writer's. Surnames were also
checked against the earlier draft and changed where they matched.

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_grizel` | Miss Grizel Dunnock | Plunkett Night Desk telegraph clerk (speaks only by wire until Ch7) | Grand Terminus (on the wire) | tart, exact, secretly kind; 20 words a minute | `ch3_corny_on_watch` |
| `chr_loveday` | Mrs. Loveday Crimmins | boarding-house landlady ("NO LOGGERS. NO BOOTS.") | Splinter, by the depot | flat disapproval, adds rules to the sign as she goes | `ch3_the_bear_facts` |
| `chr_tobiah` | Tobiah Rendle | proprietor of Rendle's Educational Menagerie (rented the bear suit) | Splinter depot | carnival patter, insists everything is "educational" | `ch3_the_bear_facts` |
| `chr_birgit` | Birgit Haugland | trapper, marten line in the old growth | Cathedral Grove, Whisperpines | short sentences, mends snowshoes in August | `ch3_the_bear_facts` |
| `chr_thornton` | Thornton Garrick | chief steward of the Gilded Comet | aboard the Comet | unflappable silver service under gunfire; never spills, never runs | `ch3_gilded_comet` |
| `chr_conrad` | Conrad Ambler | engineer of the Gilded Comet (11 years, never the wrong road) | aboard the Comet | proud, wounded, generous to a good switch | `ch3_gilded_comet` |
| `chr_nate` | Nate Pellow | fireman of the Gilded Comet | aboard the Comet | practical, wants credit for keeping her hot | `ch3_gilded_comet` |
| `chr_gideon` | Lieutenant Gideon Hask | Ironside field lieutenant under Coldwell | Whisperpines (Camp Nine, Comet, sawmill) | flat, never raises his voice, states policy | `ch3_the_walkout` (shared with the Ch7 writer's `chr_gideon`; not counted as new if their table lands first) |
| `chr_aurora` | Mrs. Aurora Pole-Brightwell | society widow, 61, desperate to be robbed | aboard the Comet (dining car) | thrilled, aristocratic, gossip as oxygen | `ch3_gilded_comet` |
| `chr_lysimachus` | Mr. Lysimachus Wexcombe-Hollin | President of the Whisperpines Timber Co.; his face is on the scrip | aboard the Comet (observation car) | reasonable, rich, talks in "sensible figures" | `ch3_gilded_comet` |
| `chr_ellsworth` | Ellsworth Hatterley | honeymooner who saved two years for the Comet | aboard the Comet | breathless, thrilled by everything | `ch3_gilded_comet` |
| `chr_fanny` | Fanny Hatterley | his bride | aboard the Comet | practical, slightly envious of the robbed | `ch3_gilded_comet` |
| `chr_hamnet` | Master Hamnet Tuft | nine-year-old future board member travelling to the Convention | aboard the Comet (parlour car) | grave, precise, knows his fish fork, wants to drive the engine | `ch3_gilded_comet` |
| `chr_tiberius` | Professor Tiberius Quarle | classicist going to read a paper on Roman roads | aboard the Comet (library car) | apoplectic pedant, Pratt's nemesis for one car | `ch3_gilded_comet` |
| `chr_sigurd` | Sigurd Brandvold | head sawyer of the Great Splinter Mill | Splinter | slow, dry, thirty-one years at the saw | `ch3_sawmill` (seen, silent, in `ch3_hollow_logs`) |
| `chr_wilma` | Deputy Wilma Cobbold | Territory Marshal Service deputy, shotgun | with Bligh's posse | stern, literal ("That's not a request, it's a description.") | `ch3_sawmill` |
| `chr_kaz` | Kazimierz "Kaz" Nowak | faller, strike committee leader | Camp Nine | enormous, quiet, few words, all of them final | `ch3_the_walkout` |
| `chr_ragna` | Mrs. Ragna Bergquist | widow of the high-climber Anders Bergquist | Camp Nine / Splinter | steady, plain, played straight | `ch3_the_walkout` |
| `chr_aldric` | Aldric Blankenship | Superintendent, Whisperpines Timber Co. | Camp Nine; later hiding on the Comet | practised smile, "the Company regrets" | `ch3_the_walkout` |
| `chr_flapjack` | Odalys "Flapjack" Quintero | Camp Nine cook, Dee's instant rival | Camp Nine | fierce, motherly, insults while feeding (mirror of Dee) | `ch3_the_walkout` |
| `chr_benno` | Benno | whistle punk, 12 | Camp Nine | small, literal, waiting to be told to stop | `ch3_the_walkout` |
| `chr_alaric` | Alaric Quillon, "the Gentleman Faller" | land swindler with a $600 bounty | the Burn, Claim Shanty | silver-tongued, calm under arrest, sells "dreams" | `ch3_inside_woman` |
| `chr_murdo` | Murdo Dunbar | fire-lookout keeper, four summers alone | Fire Lookout No. 4, Tamarack Knob | can't stop talking, kind, licks the sugar | `ch3_inside_woman` |
| `chr_lysle` | Lysle Fairlie | stranded actor of the late Fairlie Players | Splinter / Sawdust Hollow | cathedral voice, ruined grandeur, sincere about art | `ch3_places_everyone` |
| `chr_halvard` | Halvard Sturgis | H.T. track-walker on Widowmaker Trestle since it opened in 1879 | Widowmaker Trestle (night, recurring) | mild, old, listens before he speaks | `ch3_night_shift` |
| `chr_torkel` | Sergeant Torkel Krell | Ironside telegraphist at the Widowmaker blockhouse | Widowmaker switch | heavy-handed on the key; talks about sugar in his sleep | `ch3_night_shift` |
| `chr_peavey` | Marguerite "Peavey" Roussel | river-drive boss | Hush Creek splash dam to Splinter | pipe in her teeth, points with her peavey, sharp about rich men | `ch3_hollow_logs` |
| `chr_lorimer` | Agent Lorimer Dabchick | Plunkett agent, River and Waterways section | Cauldron Narrows, Hush Creek | fussy, eager, polite to a fault; tea, towels, lemon or milk never both | `ch3_hollow_logs` |

**Total new named speaking characters: 28.**

Named but non-speaking (no ids needed): Anders Bergquist (the dead high-climber); Mr. Tellwright (Cash's
boyhood telegraph tutor, mentioned); Dumpling and Pilot (horses).
