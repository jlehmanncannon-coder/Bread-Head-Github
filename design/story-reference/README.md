# Off the Rails: story expansion (reference, not canon until merged)

Written against `docs/BRIEF.md` and `story/` (bible, characters, plot, Chapter 1 scripts) as they stood on main at commit 21c22d7. Nothing here edits `story/`. The story owner decides what to merge.

## What's here

| Folder | Contents |
|---|---|
| `missions/ch1` to `missions/ep` | 102 full mission scripts in the bible §10 format (header table, beats, Habit Checks, ```choice blocks, Cover/honor table, rewards, builder notes). Together with the 10 Chapter 1 scripts already on main, that is **112 main missions**. |
| `plot-additions/` | plot.md-style outline blocks for the 45 new missions, where each slots in, the prerequisite/unlock edits needed on existing missions, flags, canon additions, and new-character tables. |
| `missions/*/_characters_*.md` | New named characters introduced by the scripts of the 57 outlined missions. |
| `cast/` | 676 named townsfolk across all 8 regions (greeting, high/low honor lines, Cover or Trust lines, chapter arcs). |
| `side/` | 50 stranger questlines (82 parts), 41 random encounters, companion questlines (66 parts), 25 bounties plus wanted/pursuer dialogue for lawmen, Plunkett and Ironside, activities (incl. 30 tonics), camp banter (190 conversations, 8 songs), 772 combat callout barks, 145 honor reactions, 93 free-roam lines, 40 newspaper articles. `story/side/` is listed as open for the project chat in the README; this is that work. |
| `RULES.md` | The brief every writer worked from. |

Totals: about 742,000 words. 1,190 new named characters with `chr_` ids (plus the 52 canon ones). 543 choice blocks in the new files, all parse as YAML with unique ids.

## Scale check
The largest prestige western counts 104 to 110 main story missions depending on the source, and about 700 speaking roles. This expansion gives 112 main missions and over 1,200 named characters.

## Mission list (new = not in plot.md)

| Chapter | Mission id | Title | Status | Words |
|---|---|---|---|---|
| ch1 | `ch1_a_different_stew` | A Different Stew | **new** | 3833 |
| ch1 | `ch1_same_time_next_week` | Same Time Next Week | **new** | 3919 |
| ch1 | `ch1_the_long_watch` | The Long Watch | **new** | 3645 |
| ch1 | `ch1_trail_hands` | Trail Hands | **new** | 3972 |
| ch2 | `ch2_a_civic_donation` | A Civic Donation | outlined | 4327 |
| ch2 | `ch2_below_stairs` | Below Stairs | outlined | 4983 |
| ch2 | `ch2_blue_ribbon` | The Blue Ribbon | **new** | 3491 |
| ch2 | `ch2_casing_the_hall` | Casing the Hall | outlined | 2866 |
| ch2 | `ch2_clementine` | The Bounty Hunter | outlined | 3761 |
| ch2 | `ch2_finishing_school` | Finishing School | **new** | 3343 |
| ch2 | `ch2_greener_pastures` | Greener Pastures | outlined | 4200 |
| ch2 | `ch2_half_day` | Half-Day | **new** | 3481 |
| ch2 | `ch2_hard_cider` | Hard Cider | **new** | 3184 |
| ch2 | `ch2_harvest_ball` | The Harvest Ball | outlined | 9847 |
| ch2 | `ch2_humble_pie` | Humble Pie | outlined | 3662 |
| ch2 | `ch2_orchard_fire` | The Orchard Fire | outlined | 4521 |
| ch2 | `ch2_rent_day` | Rent Day | **new** | 3083 |
| ch2 | `ch2_the_long_furrow` | The Long Furrow | **new** | 2882 |
| ch2 | `ch2_the_stud_book` | The Stud Book | outlined | 3518 |
| ch3 | `ch3_company_town` | Company Scrip | outlined | 3271 |
| ch3 | `ch3_corny_on_watch` | Corny on Watch | outlined | 3826 |
| ch3 | `ch3_flume_ride` | The Flume | outlined | 3794 |
| ch3 | `ch3_footplate` | The Footplate | outlined | 3739 |
| ch3 | `ch3_gilded_comet` | The Gilded Comet | outlined | 8268 |
| ch3 | `ch3_hollow_logs` | Hollow Logs | **new** | 3552 |
| ch3 | `ch3_inside_woman` | The Inside Woman | **new** | 3770 |
| ch3 | `ch3_night_shift` | The Night Shift | **new** | 3514 |
| ch3 | `ch3_places_everyone` | Places, Everyone | **new** | 3369 |
| ch3 | `ch3_receipts` | Receipts | outlined | 3402 |
| ch3 | `ch3_sawmill` | The Sawmill | outlined | 4479 |
| ch3 | `ch3_splinter` | Splinter | outlined | 3912 |
| ch3 | `ch3_the_bear_facts` | The Bear Facts | outlined | 3677 |
| ch3 | `ch3_the_timetable` | The Timetable | outlined | 3579 |
| ch3 | `ch3_the_walkout` | The Walkout | **new** | 4016 |
| ch4 | `ch4_avalanche_season` | Avalanche Season | outlined | 3614 |
| ch4 | `ch4_cold_comfort` | Cold Comfort | **new** | 3957 |
| ch4 | `ch4_dead_latin` | Dead Latin | outlined | 3919 |
| ch4 | `ch4_dividend_day` | Dividend Day | **new** | 3497 |
| ch4 | `ch4_double_entry` | Double Entry | **new** | 3283 |
| ch4 | `ch4_down_the_mountain` | Down the Mountain | outlined | 4705 |
| ch4 | `ch4_glory_hole` | The Glory Hole | outlined | 9197 |
| ch4 | `ch4_hard_currency` | Hard Currency | outlined | 4324 |
| ch4 | `ch4_mabels_wedding` | A Winter Wedding | outlined | 4427 |
| ch4 | `ch4_pickaxe` | Salve, Corneli | outlined | 3716 |
| ch4 | `ch4_roped_in` | Roped In | **new** | 3492 |
| ch4 | `ch4_snow_tracks` | Snow Tracks | outlined | 3763 |
| ch4 | `ch4_the_grievance` | Nine Grievances | **new** | 3428 |
| ch4 | `ch4_the_long_slide` | The Long Slide | **new** | 3395 |
| ch5 | `ch5_dynamite_run` | Dynamite Run | outlined | 3423 |
| ch5 | `ch5_fort_contrition` | Fort Contrition | outlined | 3262 |
| ch5 | `ch5_grand_reopening` | Grand Reopening | **new** | 4135 |
| ch5 | `ch5_high_noon_ish` | High Noon, Roughly | outlined | 3780 |
| ch5 | `ch5_hindsight` | The Ghosts of Hindsight | **new** | 3686 |
| ch5 | `ch5_mild_peril` | Mild Peril | outlined | 3516 |
| ch5 | `ch5_nanny` | Elbows | outlined | 3591 |
| ch5 | `ch5_office_hours` | Office Hours | **new** | 4010 |
| ch5 | `ch5_one_last_job` | One Last Job | outlined | 6252 |
| ch5 | `ch5_parasol_season` | Parasol Season | **new** | 3543 |
| ch5 | `ch5_prior_appropriation` | Prior Appropriation | **new** | 4488 |
| ch5 | `ch5_tableland_stage` | The Tableland Stage | **new** | 4265 |
| ch5 | `ch5_taking_the_waters` | Taking the Waters | outlined | 3719 |
| ch5 | `ch5_the_long_ride` | The Long Ride | outlined | 4381 |
| ch6 | `ch6_a_rolling_boil` | A Rolling Boil | **new** | 4081 |
| ch6 | `ch6_bligh` | The Marshal's Ledger | outlined | 2771 |
| ch6 | `ch6_bottomfeeders` | The Bottomfeeders | outlined | 3117 |
| ch6 | `ch6_crawdad_landing` | Honest Work | outlined | 3674 |
| ch6 | `ch6_crossing_fee` | Crossing Fee | **new** | 4396 |
| ch6 | `ch6_nobody_watching` | Nobody Watching | **new** | 4395 |
| ch6 | `ch6_rain_check` | Rain Check | outlined | 3200 |
| ch6 | `ch6_settling_accounts` | Settling Accounts | outlined | 3916 |
| ch6 | `ch6_sinking_feeling` | Sinking Feeling | **new** | 3923 |
| ch6 | `ch6_stiltwater` | Stiltwater | outlined | 5607 |
| ch6 | `ch6_tea_with_wren` | Tea with Mr. Wren | outlined | 3025 |
| ch6 | `ch6_the_genuine_article` | The Genuine Article | **new** | 4899 |
| ch6 | `ch6_the_prosperity` | The Prosperity | outlined | 3977 |
| ch6 | `ch6_the_vote` | The Second Vote | outlined | 3749 |
| ch7 | `ch7_longshore` | Longshore | **new** | 3103 |
| ch7 | `ch7_measured` | Measured | outlined | 4137 |
| ch7 | `ch7_mother` | Mother | outlined | 3693 |
| ch7 | `ch7_never_nap` | We Never Nap | **new** | 3657 |
| ch7 | `ch7_odds_on` | Odds On | **new** | 3591 |
| ch7 | `ch7_palace_of_progress` | The Palace of Progress | **new** | 3167 |
| ch7 | `ch7_roll_call` | Roll Call | outlined | 9338 |
| ch7 | `ch7_stop_press` | Stop Press | **new** | 3010 |
| ch7 | `ch7_terminus_by_night` | Terminus by Night ★ SET PIECE (city shootout 1) | outlined | 6094 |
| ch7 | `ch7_the_big_city` | The Big City | outlined | 4771 |
| ch7 | `ch7_the_courthouse` | In Absentia | outlined | 5001 |
| ch7 | `ch7_the_eve` | Eve of the Roll | **new** | 3560 |
| ch7 | `ch7_the_ride` | The Ride | outlined | 4571 |
| ch7 | `ch7_the_velvet_hand` | The Velvet Hand | outlined | 4484 |
| ch7 | `ch7_through_the_wall` | Through the Wall | outlined | 3650 |
| ch7 | `ch7_union_terminal` | Union Terminal | outlined | 5828 |
| ep | `ep_bloodlines` | Bloodlines | **new** | 3097 |
| ep | `ep_due_process` | Due Process | **new** | 3635 |
| ep | `ep_engagement_party` | An Engagement Party, Owed | **new** | 3428 |
| ep | `ep_last_invitation` | The Last Invitation | outlined | 4334 |
| ep | `ep_one_big_bang` | One Big Bang | **new** | 3228 |
| ep | `ep_second_thoughts` | Second Thoughts | outlined | 4626 |
| ep | `ep_sunday_dinner` | Sunday Dinner | **new** | 3241 |
| ep | `ep_the_jug_line` | The Jug Line | outlined | 3028 |
| ep | `ep_under_the_track` | Under the Track | **new** | 3184 |
| ep | `ep_volumes_n_to_z` | Volumes N to Z | **new** | 3139 |

Chapter 1's ten outlined missions are already scripted on main in `story/missions/ch1/`.
Exact play order and unlock changes per chapter are in `plot-additions/<chapter>.md`.

## Open decisions for the story owner

1. **Prerequisites:** inserting new missions changes the prerequisites/unlocks of several outlined missions. Each `plot-additions/chN.md` lists the exact header edits.
2. **Script length:** scripts run 3,000 to 4,500 words (set pieces up to about 9,000), longer than the Chapter 1 average. Trim at will.
3. **The Captain's "Steps":** Chapter 3 calls the Gilded Comet "Step Seven"; plot.md also calls the Chapter 4 Glory Hole Step Seven. Chapter 4 needs renumbering, or Chapter 3 does.
4. **Cover after the reveal:** Cover is retired after Chapter 5. Chapter 6 and 7 writers score Habit Checks against Trust, and Chapter 7 adds a mission-local "Recognition" meter for strangers spotting the heir. Systems agent should confirm.
5. **Hickory Hollows access:** plot.md has the Hollows as epilogue-only. Some stranger questlines and townsfolk assume road access earlier; the files say how they fold into the epilogue if the region stays locked.
6. **Flags assumed across chapters** (named consistently by the writers, but not defined in plot.md): `virgil_fate`, `vote_choice`, `horse_bond_biscuit`, `hen_ask_in_spring`, `lied_to_hen`, `promised_nell_comet`, `kissed_mothers_hand`. Systems should add them to the flag registry.
7. **Canon additions** each writer made are listed at the end of their plot-additions or `_characters` file (for example Honoria's circus past, Deacon's handshake secret told on screen, Thaddeus recognising Cash at the Ball). Accept or veto.
8. **Character ids:** RULES asked for `chr_<firstname>`; where two writers picked the same first name, the later one became `chr_<firstname>_<surname>`. First names repeat across the 1,200 townsfolk and strangers; the bible's "no shared first names" rule can only hold for the core cast at this scale.
9. **Small mismatches to settle:** Grand Terminus master gunsmith (Isidore Quarrender in Ch7 scripts and side files, Lothar Kastner in the townsfolk file); Pickaxe's motto (world.json vs jokes.md); "Decency" and "the Gilded Hour" in design docs vs "honor" and FOCUS in the bible; places the world agent needs to add (Glory Hole Mine, Not Far Now, Churnwood landing, new small settlements in `cast/`).
