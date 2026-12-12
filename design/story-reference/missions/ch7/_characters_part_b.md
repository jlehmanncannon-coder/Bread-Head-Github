# Chapter 7, part B: new named speaking characters

New characters introduced in `ch7_the_courthouse`, `ch7_union_terminal`, `ch7_through_the_wall`,
`ch7_roll_call` and `ch7_the_ride`. First names checked against `characters.md` and the scripted Chapter 1
missions; none collide. Ironside men use one-syllable surnames (bible 9.7); railroad and old-money people
use long or double-barrelled names (bible 9.6).

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_jerome` | Mr. Jerome Fenn | Courthouse archivist, 81; files anything he finds, including intruders ("Received.") | Grand Terminus, Territory Courthouse, Records Hall | Dry whisper, rubber-stamp rhythm; speaks only in filing terms | `ch7_the_courthouse` |
| `chr_montague` | Mr. Montague Pellingham-Crewe | H.T.-retained prosecuting counsel at the trial in absentia | Grand Terminus, Territory Courthouse | Greyhound-thin, fluting, outraged by anything not on paper | `ch7_the_courthouse` |
| `chr_zebulon_lomax` | Mr. Zebulon Lomax | Jury foreman; an H.T. conductor of 18 years on the Big Lonesome Branch; delivers verdicts with a ticket punch | Grand Terminus, Territory Courthouse | Solemn platform-announcement cadence; "All change, please." | `ch7_the_courthouse` |
| `chr_perpetua` | Miss Perpetua Quill | Court stenographer; types everything, including gunfire, and reads it back flat; covers the roll call from the press gallery | Grand Terminus, Courthouse; Palace of Progress | Utterly neutral; reads "Bang. Bang. Order." like minutes | `ch7_the_courthouse` |
| `chr_lem` | Sergeant Lem Brack | Ironside sergeant commanding the courtroom "bailiffs" | Grand Terminus, Territory Courthouse | Gravel, short sentences, takes orders literally | `ch7_the_courthouse` |
| `chr_solomon` | Solomon Tate | Grand Terminus bookmaker running odds on the heir; ruined in every ending | Grand Terminus, courthouse gallery; Palace public gallery | Fast patter, chalk in hand, odds collapsing in real time | `ch7_the_courthouse` |
| `chr_gideon` | Lieutenant Gideon Hask | Ironside field commander at Union Terminal | Grand Terminus, Union Terminal | Calm, courteous "the way a closed door is courteous" | `ch7_union_terminal` |
| `chr_desmond` | Mr. Desmond Thrupp | Union Terminal station announcer; stays perfectly calm on the megaphone through the whole shootout | Grand Terminus, Union Terminal | Measured, regretful, official ("The 4:15 regrets the heir.") | `ch7_union_terminal` |
| `chr_alphonse` | Mr. Alphonse Tickell | Keeper of the Great Clock; every station in the Territory sets its time by it | Grand Terminus, Union Terminal clock tower | Fussy, oil can in hand, terrified for the escapement | `ch7_union_terminal` |
| `chr_ernestine` | Curator Ernestine Vole | Keeper of the H.T. Heritage Collection; guardian of the *Iron Sovereign* | Grand Terminus, Heritage Hall | Black bombazine, ring of keys; scandalised, secretly thrilled | `ch7_union_terminal` |
| `chr_gervase` | Mr. Gervase Gant | Ticket clerk who sells Cash his first (unused) ticket | Grand Terminus, Union Terminal ticket windows | Bored, procedural ("Single or return, sir?") | `ch7_union_terminal` |
| `chr_kit` | Kit Mulvaney | Newsboy; sells papers through the gunfight and on the Boulevard after the Walk-Out | Grand Terminus, Union Terminal; Grand Boulevard | Bellowed headlines, cheeky, unafraid | `ch7_union_terminal` |
| `chr_torquil` | Signalman Torquil Hollyoak | Union freight-yard switch-tower signalman who warns them off the Coal Cut | Grand Terminus, Union freight yards | Megaphone panic; "I'm not *saying* that! I'm just saying it!" | `ch7_through_the_wall` |
| `chr_wade` | Sergeant Wade Strake | Ironside driver of the steam inspection car with the volley gun | Grand Terminus, Grand Boulevard elevated | Shouting over machinery; property-minded | `ch7_through_the_wall` |
| `chr_hezekiah` | Commissionaire Hezekiah Prout | Exposition gatekeeper who decides the heir counts as a pass | Grand Terminus, Exposition grounds | Braided coat, whistle, pocketbook; rules first, then awe | `ch7_through_the_wall` |
| `chr_ned` | Ned Gorse | H.T. turntable man; has turned the *Founder* at quarter to for 61 years and won't stop for a duel | Grand Terminus, Palace of Progress | Slow, stubborn, fond of the engine | `ch7_roll_call` |
| `chr_octavius` | Bandmaster Octavius Hume | Exposition bandmaster; plays the Harrowgate Quadrille through the final gunfight | Grand Terminus, Palace of Progress bandstand | Grand, unflappable, baton always up | `ch7_roll_call` |
| `chr_sylvester` | Mr. Sylvester Whitcombe-Throssell | Delegate, Northern Lakes & Lumber Railway; hobby: convention history | Grand Terminus, Palace of Progress | Blustering veteran; everything happened in '81 but smaller | `ch7_roll_call` |
| `chr_leonora` | Mrs. Leonora Sallow-Bright | Delegate, Southern Tidewater Line; hobby: her display engine *Tidewater Belle* | Grand Terminus, Palace of Progress | Drawling, imperious, fair-minded about a good vault | `ch7_roll_call` |
| `chr_godfrey` | The Hon. Godfrey Dagworth | Delegate, Coastal & Interior; hobby: believing it's still the keynote | Grand Terminus, Palace of Progress | Vague, cheerful, a beat behind everything | `ch7_roll_call` |
| `chr_beatrix` | Miss Beatrix Lowell | *Terminus Clarion* reporter writing the "HEIR APPEARS" headline live | Grand Terminus, Palace press gallery | Drafting aloud, crossing out, landing on the short version | `ch7_roll_call` |

**Total new named speaking characters: 21.**

Existing characters given new material here: Patrick Brennan (ch1, Mile 40 foreman) returns in
`ch7_union_terminal` if `mile40_friendly`; Mr. Ambrose Tilley (`chr_tilley`) takes the Biscuit photograph in
the Horse ending.

## Canon additions and resolutions made in these scripts
- **Ledger and Walk-Out timing.** Bligh arrests Thaddeus on the Convention floor *after* the closing gavel in
  every ending where `ledger_delivered` (reconciles bible "arrested in the epilogue anyway" with plot "on the
  floor"). In the Walk-Out, the Board's appointment of Winnie is set for the next morning (epilogue).
- **Oath lock.** With `sworn_to_chair` (courthouse), silence at the roll is recorded as "Present" by oath, so
  the Walk-Out is unreachable (plot) while the option still exists on screen (bible "always available").
- **Chairman honor split:** high = `honor >= 0`.
- **Article XIV and the Ledger:** in-fiction reason given (without the Ledger, Winnie reads as her father's proxy).
- **The Captain's coffee can** ($412) pays the People's Line dollar; the first People's Line act is moving the
  track off Jacob Thorne's grave (Step One).
- **Virgil's running gag turns** (fourth beat): "Your Consolidation is four million dollars short. It was you."
- **Corny's head-turn gag turns** at the roll: he half-rises at "Cornelius" and sits: "Not this time."
- **Deacon's handshake secret** is told in `ch7_the_ride` (every ending but `chairman_low`, where he withholds it).
- **Horse ending:** Biscuit "resigns" by galloping after the gang, which makes epilogue-as-Cousin coherent.
- **Flags assumed from other scripts:** `virgil_fate` (`spared` / `killed` / `to_bligh`), `vote_choice`
  (`confessed` / `bought` / `silent`), `horse_bond_biscuit`, `mile40_friendly`, `romance_clementine`.
- **New flags set here:** `sworn_to_chair`, `case_dismissed`, `case_adjourned`, `stroud_thrilled`,
  `kept_luggage_tag`, `promised_bligh`, `ut_first_lettie` / `ut_first_captain`, `nell_has_plate`,
  `wall_nell` / `wall_goldie`, `ending`, `epilogue_as`.
