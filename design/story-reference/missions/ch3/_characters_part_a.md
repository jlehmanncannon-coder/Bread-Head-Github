# Chapter 3, part A: new named speaking characters

Covers `ch3_splinter`, `ch3_company_town`, `ch3_flume_ride`, `ch3_the_timetable`, `ch3_footplate`.
Every first name was checked against `repo-canon/characters.md` and the scripted Chapter 1 missions,
and full names were checked against the old draft in `/mnt/project-files/story/` (no matches).
Writers of `ch3_corny_on_watch` onward: these people are available for reuse in Splinter and the
Whisperpines (Ingeborg, Dr. Sorrel, Jory, Ptolemy and Mungo especially).

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_thurlow` | Thurlow Bigsby | Master of Ceremonies, Splinter Lumber Days | Whisperpines / Splinter green | Auctioneer's patter through a megaphone made from a hollow branch; announces corrections to his own announcements. | `ch3_splinter` |
| `chr_notch` | Calvin "Notch" Overby | reigning axe-throw champion, 22 | Whisperpines / Splinter | Cocky, squinting, fair; carves a notch for every bullseye and is running out of frame. | `ch3_splinter` |
| `chr_ingeborg` | Ingeborg "Undertow" Lund | champion log-roller (birler), 38, undefeated 11 years | Whisperpines / Splinter millpond | Plain, calm, few words; thinks footwork is sacred and reads people by their feet. | `ch3_splinter` |
| `chr_philomena` | Dr. Philomena Sorrel | Splinter's only independent doctor; "Splinters, Saws, Sundries" | Whisperpines / Splinter main street | Brisk, tallying; counts the splinters she pulls in a jar (11,406); refuses scrip; tells everybody everything. Addressed as "Dr. Sorrel". | `ch3_splinter` |
| `chr_jory` | Jory Calder | faller for the H.T. Lumber Division; owes $412.60 at the company store | Whisperpines / Splinter | Huge, gentle, quiet; brings eggs in his hat. | `ch3_company_town` |
| `chr_bea` | Bea Calder | Jory's youngest, 8 | Whisperpines / Splinter | Suspicious of anything free; "What's the catch?" | `ch3_company_town` |
| `chr_everard` | Everard Vail | manager of the H.T. Company Store, Splinter | Whisperpines / Splinter | Unctuous retail sunshine; the word "convenient" in every sentence; greets robbers with "Welcome to the Company Store!" | `ch3_company_town` |
| `chr_rafe` | Rafe Kreel | foreman of the Splinter company bulls (H.T. railroad police, not Ironside) | Whisperpines / Splinter lumberyard | Shouts about wages; everything he loses comes out of his pay "in scrip"; takes his lunch when beaten. | `ch3_company_town` |
| `chr_hester` | Hester Gowan | choker setter, mother of three | Whisperpines / Splinter | Bandaged hand, few words, steady; says "God bless you, sir." | `ch3_company_town` |
| `chr_zillah` | Zillah Hoyle | flume tender at the Gallows Ridge flume head, 71 | Whisperpines / Gallows Ridge | Dry, unbothered, eats apples; husband laughed all the way down Hoyle's Drop in '71. Takes pies from the agency. | `ch3_flume_ride` |
| `chr_edmund` | Agent Edmund Linnet | Plunkett agent, Lasso Brigade (rope second) | roving (Tuttle team) | Earnest, over-apologetic, clipboard; practises lassos on fence posts. | `ch3_flume_ride` |
| `chr_winsome` | Agent Winsome Teasel | Plunkett agent, Lasso Brigade (seating and decor) | roving (Tuttle team) | Quiet, exacting, writes everything on seating cards; made the pine-cone centrepieces; blushes when praised. | `ch3_flume_ride` |
| `chr_hubert` | Agent Hubert Wagtail | Plunkett agent, Lasso Brigade, first day | roving (Tuttle team) | Nervous, polite, keeps nearly lassoing the wrong person. | `ch3_flume_ride` |
| `chr_odile` | Miss Odile Ferrand | cellist and leader of a contracted string trio (not an agent) | roving with Mabel; moored at Splinter catch pond | Deadpan, professional, never misses a bar: "You're on my bow arm." | `ch3_flume_ride` |
| `chr_lorne_dorsey` | Lorne Dorsey | night watchman, Splinter depot | Whisperpines / Splinter depot | Weary, talks to his basset hound Pudding (non-speaking); rests "vigilantly". | `ch3_the_timetable` |
| `chr_verity` | Verity Vosburgh | night telegraph operator, Splinter depot, 19 | Whisperpines / Splinter depot | Giggles at the key; courted with pine cones; speaks mostly in Morse subtitles. | `ch3_the_timetable` |
| `chr_ptolemy` | Ptolemy Lanyard | stationmaster of Splinter, 77; formerly stationmaster of the Harrowgate Hall private halt for 31 years | Whisperpines / Splinter depot | Old railwayman's formality; laid the red carpet for Cash's christening train; salutes. Addressed as "Mr. Lanyard". | `ch3_the_timetable` |
| `chr_mungo` | Mungo Firth | engine hostler, Lumber Division logging yard, 68 | Whisperpines / Sawdust Hollow yard | Hoarse, gruff, kind; sleeps in the coal; worries about the brakes every thirty seconds. | `ch3_footplate` |
| `chr_amory` | Amory Bedloe | logging yard night watchman; Mungo's brother-in-law | Whisperpines / Sawdust Hollow yard | Slow, deliberate, aggrieved: "Where would they put it?" | `ch3_footplate` |
| `chr_ozias` | Ozias Bedloe | Amory's nephew, 17, yard watchman with the only shotgun | Whisperpines / Sawdust Hollow yard | Quick, jumpy, misses trees. | `ch3_footplate` |

**Total new named speaking characters: 20.**

Non-named or non-speaking additions (no id needed): the DANCING MASTER (voice only, one line, in
`ch3_splinter`; Cash's childhood dancing master, never recurs), the Pickaxe night operator "PX" (Morse
only), Pudding the basset hound, two silent Swedish sawing brothers, H.T. Lumber Division engine
No. 9 *Molasses* (`loco_logging_geared_c4`).

## Canon additions and notes for other writers
- **Steps:** company store robbery is "Step Six and a Half"; the Comet is "Step Seven". Renumber if
  Chapter 2 used more Steps (keep the half).
- **H.T. safe combination** is the founder's birthday (3, 11, 18), on every H.T. safe since 1851. Flag
  `knew_ht_combination`.
- **Cash was christened via a train** to Grand Terminus from the Hall's private halt; Ptolemy laid a
  12-yard red carpet; baby Cornelius was sick on it.
- **Cash cut the ribbon at the Widowmaker Trestle opening in 1879, aged 16.** Trestle length 611 m
  (plot.md says "600-metre"; consistent).
- **Cash reads Morse** (a toy telegraph set as a boy). Gang can't, so it never costs Cover.
- **Comet working timetable:** Thursday, departs Pickaxe Junction 11:40 p.m., north switch at
  Widowmaker 3:52 a.m., consist: locomotive, tender, dining, observation, library, parlour, strongroom
  car, plus the agency's private car (the Courtesy) coupled at the rear at Pickaxe Junction.
- **Flags handed to `ch3_corny_on_watch` and `ch3_gilded_comet`:** `molasses_ready` (Mungo leaves the
  shed unlatched Thursday), `promised_nell_comet` / `nell_joke_hurt`, `comet_consist_known` /
  `comet_consist_hidden`, `false_comet_alert`, `timetable_stolen`, `my_good_man` (Corny's "robbery voice"
  decoy, which Corny refers back to), `wired_mother`.
- **Corny seeds** (not reveals): Corny's "back east" decoy at the fire (`ch3_splinter`), the "robbery
  voice" decoy (`ch3_company_town`), the Sunday wire tap from Sawdust Hollow in the Morse chatter
  (`ch3_the_timetable`), and his empty stump then wet boots (`ch3_footplate`), ending with "Your watch
  is tonight, Cash. Midnight."
