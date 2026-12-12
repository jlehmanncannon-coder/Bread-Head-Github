# Chapter 6 (Low Water): plot additions

Five new main missions for Chapter 6, written to sit between the nine outlined in
`plot.md` without changing what any of them does. All five are post-reveal: **Cover is retired and
Trust is live.** Full scripts: `story-v2/missions/ch6/<mission_id>.md`.

Chapter 6 now has **14** main missions (9 outlined + 5 new).

The chapter's design idea, which the new missions carry: **Cash wins the gang back retail, one member at
a time, by what he does, and every mend offers him the chance to buy it instead.** Four of the new
missions are one-on-one mends (Deacon, Pip, Pratt, Hob); the fifth is honest work alone, with nobody
watching. Each mend has an option to throw money at the problem; every
one of those fails gently and sets a `tried_to_buy_<member>` flag that `ch6_the_vote` can read.

## Chapter order (new missions marked NEW)

| # | Mission id | Title | Slots after | Unlocked by | Unlocks |
|---|---|---|---|---|---|
| 1 | `ch6_crawdad_landing` | Honest Work | (chapter start) | `ch5_the_long_ride` | `ch6_crossing_fee` |
| 2 | **NEW** `ch6_crossing_fee` | Crossing Fee | `ch6_crawdad_landing` | completing `ch6_crawdad_landing` (the "Ferryhand wanted" ad on Grebe's board, next morning) | `ch6_tea_with_wren` |
| 3 | `ch6_tea_with_wren` | Tea with Mr. Wren | `ch6_crossing_fee` | the *Punctual* passes the ferry at dusk; the teacup on skiff three next morning (unchanged) | `ch6_nobody_watching` |
| 4 | **NEW** `ch6_nobody_watching` | Nobody Watching | `ch6_tea_with_wren` | the first night after tea (the storm, auto-start when Cash sleeps at the Landing) | `ch6_a_rolling_boil` |
| 5 | **NEW** `ch6_a_rolling_boil` | A Rolling Boil | `ch6_nobody_watching` | Saturday after the flood (Mama Delphia Hebb at the commons dock) | `ch6_bottomfeeders` |
| 6 | `ch6_bottomfeeders` | The Bottomfeeders | `ch6_a_rolling_boil` | Delphia tells Cash where Gristle's Reach is; go at dusk | `ch6_the_genuine_article` |
| 7 | **NEW** `ch6_the_genuine_article` | The Genuine Article | `ch6_bottomfeeders` | Pratt arrives at Gristle's Reach the night after Cash wins Ophelia over | `ch6_the_prosperity` |
| 8 | `ch6_the_prosperity` | The Prosperity | `ch6_the_genuine_article` | Winnie's arrival (unchanged); Pratt's stolen mooring timetable confirms her itinerary | `ch6_sinking_feeling` |
| 9 | **NEW** `ch6_sinking_feeling` | Sinking Feeling | `ch6_the_prosperity` | Hob at the Landing livery, dawn after the *Prosperity* | `ch6_rain_check` |
| 10 | `ch6_rain_check` | Rain Check | `ch6_sinking_feeling` | Thursday afternoon, in the rain (unchanged) | `ch6_bligh` |
| 11 | `ch6_bligh` | The Marshal's Ledger | `ch6_rain_check` | unchanged | `ch6_stiltwater` |
| 12 | ★ `ch6_stiltwater` | Stiltwater | `ch6_bligh` | unchanged | `ch6_the_vote` |
| 13 | `ch6_the_vote` | The Second Vote | `ch6_stiltwater` | unchanged | `ch6_settling_accounts` |
| 14 | `ch6_settling_accounts` | Settling Accounts | `ch6_the_vote` | unchanged | Chapter 7 |

**Prerequisite changes to outlined missions (only these):** `ch6_tea_with_wren` now requires
`ch6_crossing_fee`; `ch6_bottomfeeders` requires `ch6_a_rolling_boil`; `ch6_the_prosperity` requires
`ch6_the_genuine_article`; `ch6_rain_check` requires `ch6_sinking_feeling`. Nothing in any outlined
mission's content changes.

---

## Outline blocks

#### `ch6_crossing_fee`: Crossing Fee
- **Giver:** Mrs. Mehitabel Thwaite (ferry owner); Deacon arrives as a passenger. **Start:** Thwaite's
  Ferry, a cable ferry on the Slow Fork, 1 km east of Crawdad Landing.
- **Summary:** Cash's second honest job: hauling a cable ferry for one cent a crossing while Corny takes
  fares. Goats that shift the raft's balance (one of them, Humphrey, climbs Cash), Agent Finch disguised
  as a crate of crawfish ("These ones are in shipping."), and the postmistress, who has fourteen letters
  for "Master Cornelius". Then an old man with a cane rings the far bell: Deacon, sent for coffee and
  cartridges. Mid-channel, alone on the raft, Deacon tells the secret he's kept for twenty years: Cornelius
  Harrowgate III once shook his hand and thanked him by name, and he has hated him more for it. He asks
  how the man knew his name. An Ironside patrol under Sergeant Amon Tusk tries to commandeer the ferry;
  a gunfight on a moving raft, with the option to cut the cable and drift, and the ferry's resident gator
  (the Alderman, "on the payroll") capsizing a skiff. Deacon goes home with a message, and calls Cash "son".
- **Showcases:** cable-ferry physics (haul rhythm, current, load balance), gunfight on a moving platform,
  non-lethal gator handling, social.
- **Trust / honor:** handshake: tell him how (Trust +4) / "good man" (0) / offer back pay (Trust -2,
  `tried_to_buy_deacon`); message for the Captain: "working" (+2) / nothing (0) / "sorry" (+1). Tusk:
  dunk / spare politely / fine him (honor +2 / +5 / +3).
- **Best joke:** Mrs. Thwaite: "Five cents a crossing. Ten if you talk. Gators ride free; I can't stop 'em."
- **Main choice:** Deacon asks how the Chairman knew his name: tell him the truth (his father learned the
  payroll the night before every opening, "instead of talking to me"), tidy him up ("he was a good man"),
  or offer to pay Deacon for his back.

#### `ch6_nobody_watching`: Nobody Watching
- **Giver:** none (the storm). **Start:** Crawdad Landing, 11 p.m., the first night after tea with Wren.
- **Summary:** The Mudcat floods the Lowside. Every man with a boat is upriver. Cash, who has been in a
  boat since Tuesday (and a gondola once, with singing), takes skiff three out alone into the storm and
  gets four households to the church: old Thibault Hebb, who has "been through eleven of these" and
  won't leave unless asked properly; the Rowntree family on their roof by rope; Miss Arbogast, who will
  not leave the mail (including Cash's fourteen letters); and a mule. On the last run he can pull an
  Ironside man out of the main channel, who knows exactly whose face that is. At dawn the mayor wants a
  name for the church book. Then, in the loft, played straight, Cash reads his mother's letters and, for
  the first time in six years, may write back. He comes down to find a wrapped bowl of stew on the back
  pew, still warm. Dee sat there all night. She is already poling home.
- **Showcases:** storm boating (wind, current, rising water, debris, capsize), rope throws, rescue
  loading, night navigation by lightning, a solo straight scene.
- **Trust / honor:** Trust +3 fixed (Dee's unseen witness). Honor for how he asks, whom he saves (the
  Ironside man +5), what name goes in the book, what he writes.
- **Best joke:** Grady Rowntree, six, in the skiff: "Are you rich?" Cash: "...Yes." Grady: "You don't
  look it." Cash: "Thank you."
- **Main choice:** The church book: credit Corny (he is later given a pie, a hymn and a cat), write "the
  boat", or write Cornelius Phineas Harrowgate IV in full (the *Clarion* prints it; one extra Tuttle team
  hunts the bayou). Second choice: the first letter home (short, the flood, a question, or none).

#### `ch6_a_rolling_boil`: A Rolling Boil
- **Giver:** Mama Delphia Hebb (boil master). **Start:** the commons dock, Crawdad Landing, the
  Saturday crawfish boil after the flood.
- **Summary:** Delphia's cook broke a wrist in the flood; her father says Cash is the only man in the
  Landing who does a thing because he's asked. Cash runs a pot (cooking minigame: heat, seasoning
  order, timing, the soak) and is paid a whole dollar. Pip arrives for Dee's onions and stages an
  aggressive display of no manners at all ("I bowed at HEN."). Then Ironside Corporal Lowry Thrum and
  four men arrive to eat for free and hunt for the gang and "a tall pale rich man who holds his cup
  funny", and look straight past Cash in an apron. Pip saves it: in a flawless butler's voice he seats
  Ironside at a "proper service" and runs five courses of etiquette at them while Cash, as waiter,
  empties their gun belts into the lemonade bucket, ties their boots together and pulls the bung on
  their launch. The bill comes; the brawl starts (paddles, pot lids, a scalding-pot spill zone); the
  launch sinks gently with them in it; Pip bows them off the dock.
- **Showcases:** cooking minigame, waiter social stealth with partner signals, Habit Checks where the
  refined action is correct, a melee brawl with environmental weapons.
- **Trust / honor:** Pip arrives: "Elbows" (Trust -1) / ask Pip to teach you crawfish (+3) / "manners are
  a costume" (0). Manners: "real, wrong people" (+4, honor +2) / "all fake" (+1) / offer to send him to
  school (-2, `tried_to_buy_pip`).
- **Best joke:** Pip, to a corporal holding the wrong fork: "Outside in, sir. You start outside and you
  work in. Like a siege."
- **Main choice:** Pip asks if the manners were fake like the name: they were real, used on the wrong
  people (Pip arrives at his canon line: "manners are fine, actually, you just have to use them on the
  right people"), all fake, or offer him a fine school.

#### `ch6_the_genuine_article`: The Genuine Article
- **Giver:** Pratt. **Start:** Gristle's Reach; then the *Gilt Edge*, a floating card saloon moored on
  the Mudcat that hasn't moved since '84.
- **Summary:** The gang is broke (Virgil "was the strongbox"). Pratt has a con: a Grand Terminus land
  speculator, Mr. Aldridge Clutterbuck-Hale, plays for Big Lonesome farm notes he bought at nine cents on
  the dollar from the Harrowgate Savings & Trust, and would bet anything to sit at a table with a
  Harrowgate. Pratt has been a counterfeit duke in nine towns; tonight he requires the genuine article.
  Cash walks aboard as himself, for the first time in public since he ran, with Pratt as his private
  secretary, "Doctor Ignatius Pratt, LL.D." A society columnist sends carrier pigeons to the *Clarion*;
  Pratt intercepts and forges them ("HEIR NOT ABOARD. SAW ONLY A PROFESSOR. DEFROCKED."). At the high
  table, Pratt says "*alea iacta*, Esther" in front of everyone, and Cash has to decide, in four seconds,
  whether to correct him. Final hand: eleven farms against Cash's signed marker. Then the speculator's
  hired guards turn out to be Ironside: a salon gunfight (flip tables, drop the chandelier) and a jump
  from the paddle-wheel housing into Ophelia's boats. On the flatboat, the farm notes. At dawn, Pratt
  asks, without looking up, to be taught the ablative properly.
- **Showcases:** social stealth as yourself, forgery assist, card game with a partner signalling (Tell
  Brag rules), saloon gunfight with physics props, boat-jump escape.
- **Trust / honor:** Esther: correct him (Trust -2) / toast "To Esther" (+3) / correct him kindly and
  credit him (+2). Final hand honest (+3 honor) or Pratt's cheat (-3 honor). Notes: burn them (honor
  +10, Trust +2), give Pratt the decision (Trust +3), sell them back to the speculator (honor -5, Trust
  -1, `tried_to_buy_pratt`).
- **Best joke:** Pratt's forged pigeon note: "HEIR NOT ABOARD. SAW ONLY A PROFESSOR. DEFROCKED."
- **Main choice:** Pratt's "*alea iacta*, Esther" at the high table: correct him, let it stand, or correct
  him kindly and say Pratt taught it to you.

#### `ch6_sinking_feeling`: Sinking Feeling
- **Giver:** Hob. **Start:** the Crawdad Landing livery at dawn; then the Gumbo Flats.
- **Summary:** Mrs. Doyle Catherine wandered off from Stiltwater after clover that isn't there and is
  sunk to the belly in the Gumbo Flats. Hob comes to Cash because "you'd come without asking why". Brush
  mats, a pulley block rigged high on a cypress, Biscuit and Turnip on the rope, and the pull timed with
  Mrs. Doyle's own heaves. A gator called the Pew closes in; Cash hums the Harrowgate Quadrille at it,
  out loud, and tells Hob what the tune is. Ironside scouts under Corporal Dacre Knapp, who tracked Hob
  from Stiltwater, start sniping halfway through the pull: hold the rope or fight, using the horses as
  cover and Biscuit's new `[HOLD]`. Afterward, if Cash overheard the *Prosperity*, he can warn Hob that
  Stiltwater has been sold. Then Hob asks the only question he ever had, and it isn't about Cash: could he
  see the Harrowgate stables one day.
- **Showcases:** horse rescue physics (mud sink, block-and-tackle, timed pull), calming a horse under
  fire, rope tension versus returning fire, a gator stopped by humming.
- **Trust / honor:** warn Hob (Trust +2, `stiltwater_forewarned`) / ask him to bring them out (+1, also
  forewarned) / silent. Stables: give Hob Biscuit's registry papers (Trust +4, honor +3) / promise him the
  front door and all 140 stalls (+3) / offer to buy him a stud farm (-2, `tried_to_buy_hob`).
- **Best joke:** Hob: "They wrote you a song when you were born?" Cash: "They wrote me a song." Hob:
  "Huh. Turnip got a carrot."
- **Main choice:** Hob asks to walk down the Harrowgate stable row one day: give him Biscuit's papers to
  write in his book, promise him the front door, or offer him a stud farm of his own.

---

## Chapter-wide notes for the vote and the finale

### Trust budget
| Mission | Max Trust | Typical | Min |
|---|---|---|---|
| `ch6_crossing_fee` | +6 | +4 | -2 |
| `ch6_nobody_watching` | +3 | +3 | +3 |
| `ch6_a_rolling_boil` | +7 | +5 | -3 |
| `ch6_the_genuine_article` | +8 | +4 | -3 |
| `ch6_sinking_feeling` | +6 | +5 | -2 |
| **Total (new)** | **+30** | **+21** | **-7** |

Canon Chapter 6 Trust (`ch6_crawdad_landing` +2, `ch6_rain_check` +15, `ch6_stiltwater` +15) plus the
Chapter 5 starting value (20 to ~65) already approaches the `ch6_the_vote` (60) and People's Line (70)
thresholds for a careful player. With the new missions, a careful player clears both comfortably and a
"buy them back" player can fall short. **Systems:** if that's too generous, halve every Trust delta in
these five scripts (round toward zero); the relative design holds. Do not touch the fixed +3 in
`ch6_nobody_watching`.

### Flags the later missions should read
| Flag | Set in | Suggested use |
|---|---|---|
| `tried_to_buy_deacon`, `tried_to_buy_pip`, `tried_to_buy_pratt`, `tried_to_buy_hob` | the four mends | `bought_count` = number set. In `ch6_the_vote`, if `bought_count >= 2`, the Captain's reply to the cheque option gains: "You've been trying to buy us one at a time all month, Cash. Deacon told me. Pip told me. Hob didn't tell me, which is how I knew." If `bought_count == 0`, Deacon speaks first at the vote. |
| `deacon_handshake_truth` | `ch6_crossing_fee` | Deacon's vote speech: "Truth does both, Captain. It's worse and it's better. I'd rather have the both." |
| `pip_manners_right_people` | `ch6_a_rolling_boil` | Pip bows to Mrs. Plunkett at the Convention (`ch7_roll_call`), correctly; she returns it. |
| `esther_stands` | `ch6_the_genuine_article` | Pratt whispers "*alea iacta*, Esther" from the gallery as Cash stands at roll call; Cash: "Esther." |
| `farm_notes_burned` / `farm_notes_to_captain` / `farm_notes_sold` | `ch6_the_genuine_article` | The Captain's Step Twelve line in `ch6_the_vote` ("Step Twelve. Already started, apparently. By a *forger*."). Eleven Big Lonesome farms appear relieved in Chapter 7 / epilogue ambient if burned or returned. |
| `clutterbuck_holds_marker` | `ch6_the_genuine_article` (lost honest final hand) | Ch7 side scene: the speculator in the Convention lobby holding Cash's signed marker "for the sum of one railroad". |
| `stiltwater_forewarned` | `ch6_sinking_feeling` | `ch6_stiltwater`: two extra rope bridges up, powder moved to the high houses, Hen's opening line changes. |
| `hob_has_biscuit_papers` / `hob_stables_promise` | `ch6_sinking_feeling` | Hob's Chapter 7 camp page; epilogue Hob walks the Harrowgate stable row (any ending). |
| `rescued_ironside_man` | `ch6_nobody_watching` | `ch6_stiltwater`: one Ironside rifleman on the first boat says "Not him," and rows away. |
| `wrote_mother` (+ `_short` / `_flood` / `_question`) | `ch6_nobody_watching` | `ch7_mother` (already written, has Cash say he wrote "None"): if set, make it "One." / HONORIA: "I know. I have it in my glove." |
| `flood_credit_true_name` | `ch6_nobody_watching` | *Clarion* back page "HEIR ROWS BOAT; FAMILY 'UNAWARE HE COULD'"; +1 Tuttle team in Mudcat Bayou for the rest of Chapter 6. |
| `tusk_spared` / `tusk_dunked` / `tusk_fined` | `ch6_crossing_fee` | Sergeant Tusk on an Ironside boat in `ch6_stiltwater`, with a matching first line. |
| `heard_stiltwater` (read) | `ch6_the_prosperity` | Gates the warning choice in `ch6_sinking_feeling`. |
| `intheknow_pratt` (read) | Hard Questions system | Pratt's variant lines in `ch6_the_genuine_article`; map to the systems team's per-member In the Know flag. |

### New places (Mudcat Bayou)
| Place | Where | Note |
|---|---|---|
| Thwaite's Ferry, the Slow Fork | 1 km east of Crawdad Landing | 180 m cable ferry; repeatable odd-job activity |
| Crawdad Landing Lowside / Highside | the Landing | Lowside: stilt houses on the flats, floods; Highside: Our Lady of Reasonable Expectations (from `ch6_crawdad_landing`), livery, commons dock |
| The *Gilt Edge* | moored on the Mudcat below the Landing | three-deck floating card saloon; never leaves its moorings ("insurance") |
| The Gumbo Flats | 3 km south-west of the Landing | open mud plain with firm / soft / sink ground; Low Tide Mumbry's keelboat shack |

### Salvage used (all names converted)
From the earlier draft's `dialogue/ch04.md` and `ch09.md`: the hermit who says a gator "stops to listen,
then eats you, but stops first" (now Low Tide Mumbry and the Pew, with the Harrowgate Quadrille as the
song); tipping the coat check a whole wage on walking into a riverboat; a dealer who speaks once; a
character sliding the gang member a card and the hero sliding it back (reshaped into Pratt's "Esther" and
the honest final hand); the line "you lost us all at once, you win us back retail" (now Deacon's, on the
ferry); the canoe heart-to-heart where the friend says "that's the first true thing you've said, you
didn't make a joke" (reshaped into Deacon's raft talk). No names, places or lines copied.

### Canon additions and resolutions
- **Deacon's secret** (`characters.md`: he met Cornelius III, was thanked by name, has told no one) is
  told to Cash in `ch6_crossing_fee`. Nothing else in canon uses it; the explanation (III learned the
  payroll names the night before every opening) is new.
- **Honoria's fourteen letters** (weeks 213 to 226) are new collectibles. They do **not** reveal her
  circus past (that belongs to `ch7_mother`); Week 224 only hints ("I went riding alone today... very
  fast").
- **Hen watches from a treeline** belongs to `ch6_bligh`; `ch6_nobody_watching` gives the unseen-witness
  beat to **Dee** instead, so it isn't doubled.
- **Virgil took the strongbox** (Pratt: "Virgil, it transpires, *was* the strongbox"): canon says only
  that Virgil is missing at the rendezvous. This is a light assumption; `ch6_settling_accounts` can pay
  it off (he has it in the wreck).
- The *Prosperity* script (already written) also has a farmer gambling for his mortgage aboard. That's
  compatible: `ch6_the_genuine_article` sets up "the bank sold the farm notes to speculators" two missions
  earlier.

---

## New named speaking characters

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_mehitabel` | Mrs. Mehitabel Thwaite | ferry owner, Thwaite's Ferry, since 1861 | Mudcat Bayou / the Slow Fork | bent double, deadpan, prices everything; "Ten if you talk." Loyal to her gator | `ch6_crossing_fee` |
| `chr_zebulon` | Zebulon Brindle | travelling goat merchant (four show goats) | Mudcat Bayou / Thwaite's Ferry, Crawdad Landing | dark, ominous about one particular goat ("You'll see.") | `ch6_crossing_fee` |
| `chr_theodosia` | Miss Theodosia Arbogast | postmistress of Crawdad Landing | Mudcat Bayou / Crawdad Landing post office | precise, kind, unbudgeable about the mail; "Somebody wrote every one of these." | `ch6_crossing_fee` |
| `chr_amon` | Sergeant Amon Tusk | Ironside patrol sergeant | Mudcat Bayou / the Slow Fork (recurs at Stiltwater) | voice like a dropped anvil; commandeers things "in the name of" | `ch6_crossing_fee` |
| `chr_fortunatus` | Fortunatus Lamarre | mayor of Crawdad Landing, retired gator wrestler, one glove | Mudcat Bayou / Crawdad Landing | shouting lists in the rain; says every flood is the worst since '68 | `ch6_nobody_watching` |
| `chr_thibault` | Thibault Hebb ("Old Hebb") | eighty-four, refuses to leave in floods | Mudcat Bayou / Crawdad Landing Lowside | rocking, stubborn, delighted to be asked "like a bishop" | `ch6_nobody_watching` |
| `chr_elkanah` | Elkanah Rowntree | father of three, roof in the flood | Mudcat Bayou / Crawdad Landing Lowside | practical, puts the cat before himself | `ch6_nobody_watching` |
| `chr_grady` | Grady Rowntree | Elkanah's son, six | Mudcat Bayou / Crawdad Landing | asks the simplest question in the game ("Are you rich?") | `ch6_nobody_watching` |
| `chr_delphia` | Mama Delphia Hebb | boil master of Crawdad Landing, Old Hebb's daughter | Mudcat Bayou / Crawdad Landing commons dock | arms like a blacksmith, a paddle like a canoe; "Write a shorter name." | `ch6_a_rolling_boil` |
| `chr_lowry` | Corporal Lowry Thrum | Ironside corporal, eats for free | Mudcat Bayou / Crawdad Landing | bully with a scrubbing-brush mustache who is secretly thrilled to be called "sir" | `ch6_a_rolling_boil` |
| `chr_jolyon` | Captain Jolyon Fairclough | owner-captain of the *Gilt Edge* | Mudcat Bayou / the *Gilt Edge* | a navigator turned restaurateur; grovels to Harrowgates; mourns his chandelier | `ch6_the_genuine_article` |
| `chr_aldridge` | Mr. Aldridge Clutterbuck-Hale | Grand Terminus land speculator buying seized farm notes | Mudcat Bayou / the *Gilt Edge* (may recur in Grand Terminus) | handsome, tanned, cheerful about foreclosures; "Farming's what the farm does." | `ch6_the_genuine_article` |
| `chr_ermengarde` | Lady Ermengarde Mumford-Lisk | *Terminus Clarion* society columnist, sends carrier pigeons | Mudcat Bayou / the *Gilt Edge* (Grand Terminus based) | writes while you talk; finds everything "divine"; secretly decent | `ch6_the_genuine_article` |
| `chr_ruel` | Mr. Ruel Skeel | high-table dealer on the *Gilt Edge*, ex-*Prosperity* | Mudcat Bayou / the *Gilt Edge* | silent; one word in the whole game ("Esther") | `ch6_the_genuine_article` |
| `chr_lowtide` | Barachiel "Low Tide" Mumbry | hermit of the Gumbo Flats | Mudcat Bayou / Gumbo Flats keelboat shack | whittles ducks; slow, certain swamp wisdom; "Folk think the Flats are empty. They're patient." | `ch6_sinking_feeling` |
| `chr_dacre` | Corporal Dacre Knapp | Ironside scout leader | Mudcat Bayou / Gumbo Flats (recurs at Stiltwater) | eager for a raise; terrible at reading ground | `ch6_sinking_feeling` |

16 new named speaking characters. Unnamed speakers (generic ids): an Ironside man rescued from the flood,
the *Gilt Edge* coat girl, Ironside privates and scouts, the elder Gannet sister. Named non-speaking
animals: the Alderman and the Pew (gators), Bishop (mule), Humphrey (goat).
