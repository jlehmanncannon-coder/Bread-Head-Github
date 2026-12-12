# Chapter 2, Part B: new named speaking characters

Missions covered: `ch2_harvest_ball`, `ch2_clementine`, `ch2_a_civic_donation`, `ch2_orchard_fire`.
All first names checked against `repo-canon/characters.md` (no duplicates) and against the salvage
draft in `/mnt/project-files/story/` (none reused).

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_quintus` | Mr. Quintus Fairleigh-Gell | Master of Ceremonies at the Harvest Ball; announces guests with inflated titles and an ebony staff | Buttermilk Valley / Harrowgate Hall | A voice that could call cattle across a county; never stops at the title you asked for | `ch2_harvest_ball` |
| `chr_aldwin` | The Right Reverend Aldwin Treadgold | Bishop of Grand Terminus; christened Cash | Grand Terminus (guest at the Hall) | Wistful, vague, tells everyone about the screaming baby | `ch2_harvest_ball` |
| `chr_osborne` | Osborne Quale | Junior footman at the Hall; suspicious of waiters who are too good | Buttermilk Valley / Harrowgate Hall | Young, prim, tattletale; reports everything to Mrs. Abernethy | `ch2_harvest_ball` |
| `chr_merriam` | Mrs. Merriam Grisby-Toye | Society gossip; fallback dance partner | Buttermilk Valley (Doily) | "They say..." followed by three rumours, one true by accident | `ch2_harvest_ball` |
| `chr_tancred` | Sir Tancred Hythe-Venning | Ball guest who cannot stop proposing toasts | Buttermilk Valley | Booming, cheerful, toasts objects | `ch2_harvest_ball` |
| `chr_emrys` | Mr. Emrys Daubney | First violin and leader of the Hall's ball orchestra | Buttermilk Valley / Harrowgate Hall | Weary professional; always plays the Quadrille | `ch2_harvest_ball` |
| `chr_kester` | Mr. Kester Pollard | H.T. district agent, Humble Pie office | Buttermilk Valley / Humble Pie | Anxious, eager, arranges chairs; uses H.T. jargon wrongly ("the light's very rational") | `ch2_a_civic_donation` |
| `chr_wendover` | Mr. Wendover Kestle | Fence: "Previously Loved Heirlooms, No Questions, Some Answers" | Buttermilk Valley / Churnwood river landing | Greedy, nervous, a loupe permanently in one eye; talks in hallmarks | `ch2_a_civic_donation` |
| `chr_keziah` | Ma Keziah Bream | Chain-ferry operator on the Dawdle | Buttermilk Valley / Churnwood landing | Seventy, pipe, unflappable; quotes prices under fire | `ch2_a_civic_donation` |
| `chr_saul` | Lieutenant Saul Thrall | Ironside field lieutenant under Coldwell | Territory-wide (Ironside) | Two-word orders, no wasted breath, never addresses the target | `ch2_a_civic_donation` |
| `chr_wes` | Wes Crake | Ironside rifleman | Territory-wide (Ironside) | Flat; repeats "priority" | `ch2_a_civic_donation` |
| `chr_tobin` | Tobin Stoyle | Ironside torchman | Territory-wide (Ironside) | Practical about fire, like a farmer about rain | `ch2_orchard_fire` |

**Total new named speaking characters: 12.**

Canon characters used (not new): the full Grim Particulars, Wren, Mabel, Grisewood, Honoria, Winnie,
Thaddeus, Coldwell, Clementine, Bligh, Gage, Lady Pennywhistle, Mr. Ambrose Tilley, Pomfrey (fail
branch), Fontcourt (FOCUS), Sergeant. From Part A (reused at the Ball as asked, not new): Mrs. Agatha
Abernethy (`chr_agatha`), Mrs. Bridie Coyle (`chr_bridie`, the Hall cook), Elphick (`chr_elphick`),
Kitty Marsh (`chr_kitty`). From `ch2_hard_cider`: Sergeant Voss (one bark).

**Non-speaking named (no ids needed):** Mademoiselle Royer (Cash and Clementine's childhood dance
teacher, mentioned); Orme (the silversmith who "went blind doing the fish knives", mentioned); gang
horses named by Hob: Sermon Abigail (the Captain's grey), Steady Margaret (Lettie's dun), Button
Elizabeth (Pip's pony), Parsnip Marguerite (the mule; not "Dumpling", which `ch2_blue_ribbon` makes
Cash's childhood nickname); the foal name "Thunder Ezekiel" (Hob's plan
either way).

## Canon additions made in these scripts (for the story lead to accept or veto)
1. **Clementine's arranged second match was Mr. Hollis Brassington** (the Board member), whom she fled
   by the conservatory roof the night before the wedding. Gives the Board a personal grudge with her.
   Easy to cut (one line in `ch2_clementine`).
2. **Thaddeus recognises Cash at the Ball** ("he *presented* the mustard") and orders Coldwell to make
   him go away if he can't be convicted. This is what triggers Ironside in Chapter 2. Wren overhears and
   writes to Mrs. Plunkett; his itinerary note "this is no longer a recovery" begins the agency's slow
   turn toward protecting Cash.
3. **Thaddeus's correspondence** (optional key item) mentions the $20,000 civic donation and Ironside's
   retainer. It's an early thread of the Consolidation Ledger plot; it does not reveal the Ledger itself.
4. **Honoria's suspicion meter** is a running UI joke (permanently 50%).
5. **The broken clay horse** ("C., aged 7") is the turn of the price-murmur gag and a persistent Cover
   item. Side content could let Ottilie Brandt mend it.
6. **Churnwood has a river landing on the Dawdle** (creamery, cider house, chain ferry). World agent: add
   it, or move the mission to the nearest Dawdle crossing.
7. **Wren's Itinerary page 4** is used at the Ball (no other Chapter 2 script uses one so far).
8. **Grandfather's rifle:** the heirloom rifle was presented to Cornelius Harrowgate I, so Winnie calls it
   "Great-grandfather's" and Thaddeus "my grandfather's".

## Flags read from earlier Chapter 2 missions (matched to the Part A and new-mission scripts)
`mother_forewarned` / `mother_not_told` / `mother_told_well`, `mother_writes_more`;
`ball_dead_end_kitchens`, `ball_dead_end_silver`, `ball_dead_end_route`; `strongroom_best_silver` /
`strongroom_bishops_silver` / `strongroom_as_is` (+ `grisewood_mentioned_thaddeus_drawer`);
`ate_bridies_plate`, `hall_ghost_rumour`, `kitty_thinks_burglar`, `hall_kitchen_hired`;
`camp_prepared` / `camp_fortified` (from `ch2_hard_cider`). Fireworks are at 10 pm, as Grisewood set
them in `ch2_below_stairs`, and Grisewood is on the terrace, not in the strongroom, during them.

## Flags set here (for Chapter 3+ writers)
`clementine_at_ball`, `thaddeus_saw_cash`, `ironside_engaged`, `winnie_ally`, `winnie_correspondence`,
`correspondence_left`, `winnie_asked_to_run`, `hall_wage_box_left` / `hall_wage_box_taken`,
`honoria_no_madam` / `honoria_corner` / `honoria_kissed_hand`, `grisewood_moved`, `pratt_price_list`,
`pratt_swan_story`, `romance_clementine` (true / false / business), `gravy_boat_given`,
`corny_sweetheart_rumour`, `lettie_knows_old_flame`, `pip_saw_clementine`, `silver_fenced_high|mid|low`,
`hob_saved` / `hob_wounded`, `silver_kept` / `silver_half_lost`, `ironside_met`, `deacon_first` /
`horses_first`, `deacon_wounded`, `horses_saved_count`, `dee_knows`, `orchard_burned`,
`pip_promised_horses`, `told_pip_the_story`, `silver_lost_in_fire`.
