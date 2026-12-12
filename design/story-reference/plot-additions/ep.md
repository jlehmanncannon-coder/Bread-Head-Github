# Plot additions: Epilogue ("Second Thoughts", Hickory Hollows)

Owner: epilogue writer. Companion to `repo-canon/plot.md` (Epilogue section) and the ten scripts in
`story-v2/missions/ep/`. The epilogue grows from **3 to 10 missions** (+7 new). The three outlined
missions (`ep_second_thoughts`, `ep_the_jug_line`, `ep_last_invitation`) are scripted as outlined;
`ep_last_invitation` now requires all nine others (see Slots).

## Ending-variant convention (all ten scripts)
Set at `ch7_roll_call`. Each script tags variant lines; untagged lines play in every ending.

| Tag | State | Notes |
|---|---|---|
| `[CHAIRMAN+]` | `ending == 'chairman_high'` | took the Chair with honor >= 0 at roll call (as set in `missions/ch7/ch7_roll_call.md`) |
| `[CHAIRMAN-]` | `ending == 'chairman_low'` | gang estranged; the **Blankets** mechanic (below) |
| `[COUSIN]` | `ending == 'cousin' \|\| ending == 'horse'` | the Horse ending's epilogue plays as Cousin |
| `[HORSE]` | `ending == 'horse'` | overlay on `[COUSIN]`: extra Biscuit lines only (Chair Emerita) |
| `[PEOPLE]` | `ending == 'peoples_line'` | canon ending for side content |
| `[WALKOUT+L]` | `ending == 'walk_out_ledger'` | Thaddeus is Chairman until `ep_due_process`, where Bligh arrests him and the Board appoints Winnie (bible 7: "arrested in the epilogue anyway") |
| `[WALKOUT-L]` | `ending == 'walk_out_bleak'` | bleak-funny: Consolidation proceeds; Cash is having a lovely time; Winnie has run away and joined the gang |

Other inputs: `ledger_delivered`, `has_item(consolidation_ledger)`, `romance_clementine`, `virgil_fate == 'spared'` /
`virgil_fate == 'killed'` / `virgil_fate == 'to_bligh'` (`ch6_settling_accounts`), `wages_delivered` (`ch1_wages_of_sin`), Trust.
Flag names and condition syntax (`'quoted'` values, `&&`, `||`, `!`) match `missions/ch7/ch7_roll_call.md` and
`missions/ch6/ch6_settling_accounts.md`.

**Blankets (`[CHAIRMAN-]` only).** Choices tagged `amends_<member>` across the epilogue move that member to
Cash's picnic blanket in `ep_last_invitation`; 0 to 4 keeps the bible's lonely final shot, 5 to 9 the
blankets touch, 10+ the gang lays its blanket over his. This gives the low-honor Chairman a playable way
back without overturning the ending.

**Lettie's score** lines ("Forty-four to forty-three") read from the live hat-band tally; numbers in the
scripts are examples.

## Slots and unlocks

| # | Mission | Slots after | Unlocked by | Status |
|---|---|---|---|---|
| 1 | `ep_second_thoughts` Second Thoughts | `ch7_the_ride` + credits | chapter 7 end | outlined, scripted |
| 2 | `ep_the_jug_line` The Jug Line | `ep_second_thoughts` | `ep_second_thoughts` | outlined, scripted |
| 3 | `ep_bloodlines` Bloodlines | `ep_second_thoughts` (parallel) | `ep_second_thoughts` (Hob's hello) | **new** |
| 4 | `ep_one_big_bang` One Big Bang | `ep_the_jug_line` | `ep_the_jug_line` | **new** |
| 5 | `ep_volumes_n_to_z` Volumes N to Z | `ep_second_thoughts` (parallel) | `ep_second_thoughts` (Pratt's hello) | **new** |
| 6 | `ep_sunday_dinner` Sunday Dinner | `ep_second_thoughts` (parallel) | `ep_second_thoughts` (Dee's hello) | **new** |
| 7 | `ep_engagement_party` An Engagement Party, Owed | `ep_sunday_dinner` | `ep_sunday_dinner` | **new** |
| 8 | `ep_under_the_track` Under the Track | `ep_the_jug_line` | `ep_the_jug_line` (Deacon's hello) | **new** |
| 9 | `ep_due_process` Due Process | `ep_one_big_bang` + `ep_under_the_track` | both | **new** |
| 10 | `ep_last_invitation` The Last Invitation | all of 1 to 9 | all of 1 to 9 (change from plot.md) | outlined, scripted |

Suggested play order: 1, 2, 3, 5, 6, 4, 7, 8, 9, 10. Missions 3, 5 and 6 are free-order from mission 1.

## Who is tied off where

| Character | Mission(s) | Their ending |
|---|---|---|
| Captain | `ep_under_the_track` (+1, 10) | the track comes off Jacob's grave; the coffee can buys the stone; the farm by ending; Step Fourteen/Fifteen |
| Lettie | `ep_last_invitation`, `ep_volumes_n_to_z` (+1) | reads aloud in public; teaches Pratt; the last contest; "Best friend. 1888 to —" |
| Deacon | `ep_under_the_track` (+6) | confesses he laid the track over Jacob in 1888; learns he was in Cornelius III's book of names |
| Pratt | `ep_volumes_n_to_z` | volumes N to Z; lessons; Pratt's Academy |
| Hob | `ep_bloodlines` | Biscuit's foal; his stud (by ending) |
| Dee | `ep_sunday_dinner` | learns Honoria ordered the soup that got her sacked; toasted |
| Pip | `ep_bloodlines` (+1) | best joke; Hob's apprentice / junior enforcer / hats |
| Virgil | `ep_due_process` | testifies in sums; repays $212.16 or forgiven; (killed: his ledger testifies) |
| Goldie | `ep_one_big_bang` | the big-bang gag's fourth turn; "chemist"; Polytechnic chair (by ending) |
| Rufus | `ep_one_big_bang` (+2) | the clover: nothing bad happens to him, which terrifies him; rescued from the seam |
| Amos & Absalom | `ep_second_thoughts`, `ep_sunday_dinner` | verse eight (accurate); swapping instruments; circus season; verse nine (Biscuit) |
| Nell | `ep_one_big_bang` (+2) | drives through a mountain; steals *Three Fifty* or takes the job |
| Corny | `ep_last_invitation` (+1) | stays on the ridge, or becomes Senior Agent ("Status: Responsive") |
| Old Wick | `ep_volumes_n_to_z` | collectible confirmation only (painting, vol. W); "I knew your grandfather" |
| Hen | `ep_due_process` | tracks Flint; Bligh's star (keeps riding with the gang) |
| Sergeant | `ep_bloodlines` | the slipper mystery solved (Grisewood, every post office, Thursdays) |
| Wren | `ep_last_invitation` | retires; final invitation; laughs; may join the gang and do dishes |
| Mabel | `ep_engagement_party` (+10) | her one real party; leaves to found "Tuttle and Daughters, Events" |
| Barty | `ep_engagement_party`, `ep_last_invitation` (+5 cameo) | finally recognised (as a cake); then comes as himself and nobody does |
| Quiet | `ep_last_invitation` | speaks once: "Congratulations." |
| Pomfrey | `ep_last_invitation` | the Courtesy decommissioned (or sold, `[CHAIRMAN-]`); returns to Honoria; throws the Chapter 1 hat |
| Mrs. Plunkett | `ep_last_invitation` | naps for the first time since 1861 |
| Honoria | `ep_sunday_dinner` (+1, 10) | trick-rides through an ambush; the circus, the town, or the letters |
| Winnie | `ep_one_big_bang`, `ep_due_process` | engineer of the Hesitation Tunnel; Chair (Cousin/People's/Horse; appointed in Walk-Out+L); outlaw (Walk-Out-L) |
| Bligh | `ep_due_process` | Thaddeus convicted (or "pending reflection"); serves count one for one minute; retires or stays |
| Clementine | `ep_engagement_party` | nine `clementine_fate` states across romance on/off |
| Biscuit | `ep_bloodlines`, `ep_last_invitation` | a gold foal; never muddied again |
| Thaddeus | `ep_due_process` | 12 years and the prison's accounts; or walks free "pending reflection" |
| Also: Grisewood, Nanny Oakes, Gage, Stroud, the Board, Orville, Séverine, Granny Sorrow, Opaline, Tilley | various | last lines in their missions and on the picnic table |

## Outline blocks (new missions)

#### `ep_bloodlines`: Bloodlines
- **Giver:** Hob. **Start:** Turnback Hollow horse line, 2 a.m.
- **Summary:** Biscuit foals (horse-care minigame); Grisewood appears from nowhere with hot towels and
  confesses he has laid out Cash's slippers at every post office in the Territory on Thursdays for seven
  years, which is where Sergeant gets them. The foal is named. The next night it is stolen: Orville
  "relocated" it as a gift for Cash, and a bloodstock agent's hired guns take it from him. Night tracking
  with Pip, a gunfight at the Tallgrass camp, a chase on a borrowed horse (Turnip bites; Mrs. Doyle
  cannot be stopped), Biscuit following at her own pace, and a river horse-barge.
- **Showcases:** horse care, tracking, night gunfight, horseback chase, barge boarding.
- **Cover / honor:** honor +2 to +3 for boarding or the papers; buying the foal back (Chairman only) costs
  Trust.
- **Best joke:** Grisewood at 2 a.m. in a creek bed: "I took annual leave. I was in the area. I was in
  several areas."
- **Main choice:** Cosmo's barge: buy her back (Chairman only), board it, or show him Biscuit's papers
  ("the rider of record" is the horse).

#### `ep_one_big_bang`: One Big Bang
- **Giver:** Goldie and Nell. **Start:** Hesitation Ridge above Coalbrook.
- **Summary:** A tunnel through Hesitation Ridge would free Coalbrook's miners from Mr. Crote's toll road
  and company store. Winnie surveys; Goldie places charges in an old seam full of firedamp; the gang
  holds the cutting against Crote's guards while Ida Cutler's miners join in. Rufus, untouchable by
  misfortune since finding a four-leaf clover, goes back into the seam for it with the fuse lit. The
  biggest explosion in the game. Nell drives the first engine through and races Crote's engine to the
  Coalbrook points (first train through holds the right-of-way: Charter Article Thirty-One).
- **Showcases:** cave traversal with gas, defence, set-piece explosion, locomotive chase.
- **Cover / honor:** honor +2 to +3 for Rufus; `[CHAIRMAN-]` siding with the miners against his own
  subsidiary +5.
- **Best joke:** in the ringing silence after the blast, Goldie, quietly: "...That was a big bang."
- **Main choice:** Rufus is in the seam with two minutes on the fuse: cut it, go in after him, or trust
  his luck.

#### `ep_volumes_n_to_z`: Volumes N to Z
- **Giver:** Pratt. **Start:** Pratt's tent; then Harrowgate Lodge.
- **Summary:** Pratt has finished A to M after fourteen years. The only full *Imperial Cyclopaedia* is in
  Harrowgate Lodge. In Chairman endings it's Cash's and he offers it; Pratt refuses ("A gift is charity.
  A theft is education."). In with a tutor's con, over the roof, or through Old Wick's 1851 window. In the
  library Lettie reads "nomenclature" aloud and Pratt learns she reads better than he does. The Velvet
  Hand arrive for a rare Bible; a gunfight among ladders in which every volume stops one bullet. Pratt
  opens vol. W and finds an entry on Old Wick, which he does not read aloud.
- **Showcases:** social or stealth infiltration, dark-library gunfight, a sword-cane duel, carrying 38 kg
  of books.
- **Cover / honor:** honor +5 for returning the books; -10 per deputy killed in ledger endings.
- **Best joke:** "A gift is charity, Cash. A theft is *education*."
- **Main choice:** what Pratt does with the books: start a school, read them, or give them back with a
  note.

#### `ep_sunday_dinner`: Sunday Dinner
- **Giver:** Honoria (by letter to Dee). **Start:** Turnback Hollow, Sunday, 5 p.m.
- **Summary:** Honoria and Nanny Oakes come to dinner at camp. The dinner is a Habit Check gauntlet scored
  on "Nanny's Eyebrow". Honoria tastes the stew and recognises the soup that got Dee sacked from the
  Harrowgate Hotel in 1880: Honoria ordered it, to punish the Board. She makes the twins swap
  instruments; it is beautiful; they are furious. A moonlit ride with his mother becomes a horseback
  gunfight with the Dry Creek Dandridges, during which Honoria stands on her saddle and fights like the
  circus rider she was.
- **Showcases:** social, Habit Check minigame, horse ride, horseback gunfight with a trick-riding ally.
- **Cover / honor:** Trust +3 for toasting Dee; honor +1 to +2 for the last choice.
- **Best joke:** Honoria: "I'm sorry you were sacked. I'm not sorry about the soup."
- **Main choice:** Honoria asks what he wants of her: ride in the circus, stay near him, or write.

#### `ep_engagement_party`: An Engagement Party, Owed
- **Giver:** Clementine. **Start:** the Second Thoughts church (on rollers).
- **Summary:** Romance on: the engagement party she's owed since they were six (or, `[CHAIRMAN-]`, a
  disengagement party). Romance off: her mother has engaged her to a barometer collector and she pays
  Cash her four-hundred-dollar bounty to ruin the party. Mabel plans it either way. Bounty hunter
  Two-Hats Bray crashes it for the bounty on Cash; someone pulls the brake; the church rolls down the hill
  with a gunfight inside and on the roof and lands upright on a sandbar in the river. Barty, inside the
  cake, is recognised for the first time in his life.
- **Showcases:** social, party prep, set piece on a rolling building.
- **Cover / honor:** honor up to +5 (`[CHAIRMAN-]` letting her go); +2 per guest shielded.
- **Best joke:** "You're a cake, Bartholomew." / "But you knew which cake."
- **Main choice:** her future (romance: eventually / engaged forever / bite her; disengagement: let go /
  offer terms / ask her to wait; no romance: ride now / talk to your mother / partners).

#### `ep_under_the_track`: Under the Track
- **Giver:** the Captain ("Step Thirteen"). **Start:** camp, then Thorne's Crossing, Big Lonesome.
- **Summary:** The gang takes up the track over Jacob Thorne's grave and relays it in a curve around the
  plot. On the ride, Deacon confesses he was on the 1888 crew that laid it straight. A track-gang rhythm
  minigame with Deacon calling the beat; the Ch1 track workers turn up if Cash delivered their wages;
  a land speculator's hired guns attack across open prairie. The grave scene is played completely
  straight: the Captain already knew about Deacon. The coffee can's $412 buys a stone: *BESIDE THE
  TRACK.*
- **Showcases:** track-laying minigame, open-prairie defence, a train stopped at the points, the
  epilogue's straight beat.
- **Cover / honor:** honor +3 for telling the truth; the farm by ending.
- **Best joke:** "Is he *allowed* to do that?" / "Son, I'm the one who put it down."
- **Main choice:** the farm: sell it to her for a dollar (Chairman), buy it from the speculator
  (`[CHAIRMAN-]`), plant sorghum, or ask what Step Fourteen is.

#### `ep_due_process`: Due Process
- **Giver:** Marshal Bligh. **Start:** the Second Thoughts courthouse.
- **Summary:** Three branches: the TRIAL of Thaddeus (ledger delivered), his ARREST at the halt
  (`[WALKOUT+L]`, followed by the Board appointing Winnie), or an INQUIRY without the Ledger, which Cash
  can turn into a trial by handing over a Ledger he kept or, as Chairman, opening the H.T.'s books.
  Virgil testifies in sums (or Gage reads his ledger). The last of Ironside attack the court; a fight
  across the footbridge, the Gazette press room and the rooftops; Hen tracks Flint to a coal tipple for a
  duel. The Second Thoughts jury reconsiders its verdict three times. Bligh retires and serves count one:
  one minute in a cell before the sheriff lets him go "on reflection".
- **Showcases:** courtroom, town gunfight, tracking ride, duel.
- **Cover / honor:** honor +8 to +10 for opening the books or delivering the Ledger.
- **Best joke:** the jury: "Guilty. On reflection, very guilty. On further reflection, we'd like to go home."
- **Main choice:** Bligh's last count: hold out your wrists, run, or ask her to stay on.

## Canon additions (for the story lead to accept or veto)
1. **Deacon laid the Thorne's Crossing track** in summer 1888, his last season before the rail fell on him.
   The Captain has known since his first night in the gang.
2. **Cornelius III kept a book of names** of every man who laid his track (explains Deacon's handshake).
3. **Honoria ordered the "soup they didn't order"** in 1880 that got Dee sacked. Honoria rode twelve years
   with *Signor Benedetti's Equestrian Circus*, which now winters in Second Thoughts.
4. **Grisewood is the source of Sergeant's slippers:** he lays out Cash's slippers at every Territory post
   office on Thursdays.
5. **Biscuit foals** a gold filly by Sir Reginald of Sweetbriar (name chosen by the player).
6. **Mrs. Plunkett naps** for the first time since 1861; **Mr. Quiet speaks** once ("Congratulations.");
   **Wren laughs** once (if declined). Each is the fourth turn of its running gag (comedy rule 5).
7. **Chairman high/low threshold:** honor >= 0 at roll call (agrees with `ch7_roll_call`).
8. **`[WALKOUT-L]`: Winnie runs away** and rides with the gang.
9. **Charter Article Thirty-One:** the first train through a new cutting establishes the right-of-way.
10. **Thaddeus gets twelve years** ("one per article") and keeps the prison's accounts. **Coldwell** is
    referred to only as "gone" (left ambiguous for the Ch7 turntable duel writer).
11. **Bligh retires; Gage becomes Marshal;** Hen takes a deputy star but keeps riding with the gang.
12. **Wren's heir count** becomes 42 ("Forty-one enjoyed their inheritance").
13. **The Ballad** gains verse 8 (accurate, five ending variants) and an optional two-line verse 9 about
    Biscuit; add to `jokes.md` section 11.
14. **New locations, Hickory Hollows:** Turnback Hollow (camp), Sorrow's Hollow (still), the Jug Line
    gravity tramway, Hickory Junction, Hesitation Ridge and tunnel, Coalbrook (coal town), Harrowgate Lodge,
    Lookback Hill, the Reconsidered Arms, the Sandbar Church (after `ep_engagement_party`), Gallows
    Landing, Grindstone Run. The H.T. **Hickory Branch** serves Second Thoughts.
15. **Salvaged and converted** from the old draft's epilogues (`story/dialogue/ep1.md`, `ep2.md`): the
    explosives expert finally hearing/feeling the one big blast (now Goldie's tunnel and her fourth-turn
    line); the lawman's retirement party hit by robbers and the old badge passed on (now the courthouse
    attack and Bligh's star going to Hen); the gang writing the last page of the leader's code (now Step
    Thirteen and Step Fourteen); the servant who "was at every hideout" all along (now Grisewood's
    slippers); the lawman tearing up a warrant at the end (inverted: Bligh serves count one for one
    minute); the final sit-on-the-steps choice (now the photograph). No names, places or lines carried over.

## New named speaking characters

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_odette` | Miss Odette Loxley-Brede | the Chairman's private secretary (Chairman endings) | Directors' Car / Grand Terminus | brisk, minutes everything aloud, "Noted" without saying it; puts the pencil down once | `ep_second_thoughts` |
| `chr_jethro` | Stationmaster Jethro Kell | stationmaster, Second Thoughts halt | Second Thoughts | wears two watches "in case I change my mind" | `ep_second_thoughts` |
| `chr_cassius` | Mayor Cassius Pell | mayor (on reflection) | Second Thoughts | booming, reverses himself mid-sentence | `ep_second_thoughts` |
| `chr_clotilde` | Mrs. Clotilde Voke | society lady, Pip's mark | Second Thoughts | gushing, then slowly realising | `ep_second_thoughts` |
| `chr_vashti` | Mrs. Vashti Quarles | editor, *Second Thoughts Gazette* | Second Thoughts | dry; three editions a day, each correcting the last | `ep_second_thoughts` |
| `chr_jubal` | Jubal Sorrow | Granny's grandson, brakeman of the Jug Line | Sorrow's Hollow | enormous, serene; says two lines in the whole game | `ep_the_jug_line` |
| `chr_kezzie` | Kezzie Sorrow | Granny's granddaughter, rifle | Sorrow's Hollow | wiry, eats apples with menace, distrusts everything | `ep_the_jug_line` |
| `chr_thorley` | Inspector Thorley Mapes | Territory Revenue Service | Hickory Junction | tidy, gentle, counts to very high numbers; lonely | `ep_the_jug_line` |
| `chr_ransom` | Chief Ransom Teague | H.T. Railway Police (replaces Ironside) | Hickory Junction | by-the-rulebook; quotes the Chairman's memoranda back at him | `ep_the_jug_line` |
| `chr_ione` | Dr. Ione Pettibone | horse doctor | Hickory Hollows (on a mule) | always late, blunt, kind to horses only | `ep_bloodlines` |
| `chr_cletus` | Cletus Puckett | Tallgrass Boy, Orville's cousin | travelling | announces where he's hiding | `ep_bloodlines` |
| `chr_cosmo` | Mr. Cosmo Pellingham-Rudd | eastern bloodstock agent | river barge, Gallows Landing | silk hat, stud book, "I'm not a thief, I'm an agent" | `ep_bloodlines` |
| `chr_ida` | Ida Cutler | Coalbrook miners' delegate | Coalbrook | coal to the elbows, practical, fierce | `ep_one_big_bang` |
| `chr_silvanus_crote` | Mr. Silvanus Crote | manager, Hollow Ridge Coal & Coke | Coalbrook / toll road | bills everyone for everything | `ep_one_big_bang` |
| `chr_florian` | Florian Mercier | Velvet Hand lieutenant | Harrowgate Lodge | handsome, vain, sword-cane, protects his face | `ep_volumes_n_to_z` |
| `chr_eustace` | Deputy Eustace Ormsby | Marshal Service evidence clerk | Harrowgate Lodge | anxious, overwhelmed by forms | `ep_volumes_n_to_z` |
| `chr_boone` | Boone Dandridge | head of the Dry Creek Dandridges, hill robbers | Dry Creek, Hickory Hollows | blunt, outclassed, later wears the horseshoe on his hat | `ep_sunday_dinner` |
| `chr_seraphina` | Lady Seraphina Ashbury | Clementine's mother, a dowager | travelling (Second Thoughts) | iron, purple, one crack of warmth | `ep_engagement_party` |
| `chr_tertius` | Sir Tertius Dullingham-Pryce | baronet, barometer collector; Clementine's arranged fiancé | Second Thoughts | earnest, kind, always reading the pressure | `ep_engagement_party` |
| `chr_leander` | Leander "Two-Hats" Bray | bounty hunter | travelling | wears one hat on another; professional courtesy "runs out after a year" | `ep_engagement_party` |
| `chr_abelard` | Reverend Abelard Tidwell | minister of the rolling church | Second Thoughts | has unmarried eleven couples "on reflection" | `ep_engagement_party` |
| `chr_cyprian` | Mr. Cyprian Sallow-Brink | eastern land speculator, owner of seized Thorne land | Thorne's Crossing, Big Lonesome | white linen, parasol, owns "several things you can't see" | `ep_under_the_track` |
| `chr_nehemiah` | Sheriff Nehemiah Gentle | sheriff of Second Thoughts | Second Thoughts jail | releases everyone after a minute, "on reflection" | `ep_due_process` |
| `chr_quentin_ames` | Foreman Quentin Ames | jury foreman | Second Thoughts courthouse | stands and sits, reconsidering | `ep_due_process` |

24 new named speaking characters. First names checked against `characters.md`, the Chapter 1 scripts, and
every other `story-v2/` file present at the time of writing (`plot-additions/ch*.md`, `missions/ch*/`).
Reused from another writer: **Lieutenant Jory Flint** (`chr_jory_flint`, Coldwell's second, from
`missions/ch7/_characters_part_a.md`), who leads what is left of Ironside in `ep_due_process`.
