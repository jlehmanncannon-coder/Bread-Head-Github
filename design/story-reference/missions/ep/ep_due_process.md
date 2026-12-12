# ep_due_process: Due Process

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 9 of 10 (new) |
| Giver | Federal Marshal Temperance Bligh |
| Start | The Second Thoughts courthouse (Lower Hill), then the town, then the Hickory ridges |
| Prerequisites | `ep_one_big_bang` and `ep_under_the_track` |
| Unlocks | `ep_last_invitation` (with all other epilogue missions complete) |
| Gang present | Hen; Lettie and the Captain in the gallery; the rest in town |
| Characters | Bligh, Deputy Marshal Lyman Gage, Thaddeus Harrowgate, Virgil Stokes (if spared or handed to Bligh), Judge Ellery Stroud, Mr. Quince, the Board, Winnie, Sheriff Nehemiah Gentle, Foreman Quentin Ames, Lieutenant Jory Flint (`chr_jory_flint`, Coldwell's second, from Ch7; what is left of Ironside), Mrs. Vashti Quarles |
| Showcases | a courtroom scene, a town-wide gunfight (footbridge, press room, rooftops), a tracking ride with Hen, a duel at a coal tipple |
| Length | 25 to 30 minutes |
| Reason to exist | The villain's ending, the betrayer's ending and the lawman's ending in one place. Ties off Thaddeus, Virgil, Bligh, Gage and Hen, and in `[WALKOUT+L]` delivers the arrest the bible promises. |
| Best laugh | The Second Thoughts jury. **FOREMAN AMES:** "We find the defendant guilty." *(sits; stands)* "On reflection, very guilty." *(sits; stands)* "On further reflection, we'd like to go home." |

Ending tags as defined in `ep_second_thoughts`. This mission branches first on **`ledger_delivered`**:

| Branch | Endings | What happens |
|---|---|---|
| **TRIAL** | `ledger_delivered`: `[COUSIN]`, `[HORSE]`, `[PEOPLE]`, Chairman with ledger | Thaddeus, arrested on the Convention floor a year ago, is tried in Second Thoughts. |
| **ARREST** | `[WALKOUT+L]` | Thaddeus is Chairman. Bligh's case is finally ready. She arrests him here, today, at the halt. Arraignment follows; the Board, in town for it, appoints Winnie. |
| **INQUIRY** | `!ledger_delivered`: `[WALKOUT-L]`, Chairman without ledger | No Ledger. Bligh has only Ironside's open violence in Grand Terminus. A Territory inquiry, which goes the way inquiries go. |

Change of venue (all branches): Grand Terminus juries are H.T. men. Second Thoughts juries cannot be
bought, because they won't stay bought.

---

## Objectives

### 1. The Marshal
**[CUTSCENE: the courthouse steps. A grey braid, a lever rifle across the knees, a ledger. MARSHAL
TEMPERANCE BLIGH sits on the top step and reads aloud as Cash walks up.]**
> **BLIGH:** Cash Calloway. Count one: robbery of the mail. Count two: robbery of the express. *(she turns
> pages)* Count fifty-one: driving a stolen locomotive through a wall. Count sixty: assisting a Plunkett
> agent, which isn't a crime, but I'm *disappointed*. *(she closes it)* Count seventy-four: you're late.
> **GAGE:** *(beside her, with his own ledger)* Seventy-*five*, Marshal. I think we're on seventy-five.
> **BLIGH:** We are on seventy-four, Lyman.

By branch:
- **TRIAL:** **BLIGH:** "Your uncle's trial starts at ten. I need three things. A witness who stays alive,
  a jury that stays put, and you, sitting in that gallery so every man in it remembers whose money is on
  trial. *(beat)* Mostly the witness."
- **ARREST:** **BLIGH:** "The Ledger took eleven months to audit. Every page. Every *civic donation*. *(she
  stands)* He's coming in on the 10:40 to open the Consolidation office. I'm going to meet the train."
  **CASH:** "In public?" **BLIGH:** "I want it in the *Gazette*. In all three editions."
- **INQUIRY:** **BLIGH:** "No Ledger. I've got forty shot-out windows in Grand Terminus and a station clock
  with a bullet in the four. I've got an inquiry. *(beat)* Inquiries are where the truth goes to be
  politely discussed."
  - Chairman without ledger, if Cash still holds the Consolidation Ledger (`has_item(consolidation_ledger)`):
    **BLIGH:** *(looking at his saddlebag)* "...You've still got it." **CASH:** "I kept it as leverage." **BLIGH:**
    "Leverage for *what*, Calloway? You won." (See the choice in Objective 3.)

### 2. The witness (TRIAL and ARREST: Virgil, or his ledger)
- **If `virgil_fate == 'spared'` or `virgil_fate == 'to_bligh'`:** VIRGIL STOKES is held in the courthouse cellar, thinner, in
  a clean collar, doing sums on the wall in chalk. (`virgil_fate == 'to_bligh'`: in irons. `virgil_fate == 'spared'`: not, by
  his own request: "I'd *run*, Cash. I know myself. I'm a liability.")
> **VIRGIL:** *(not turning)* Six years at four per cent of the gang's take. Compound. *(he chalks a
> number)* Two hundred and twelve dollars and sixteen cents. *(beat)* That's what I owe. Not four. I was
> always rounding down. That's the thing nobody noticed. I rounded *down*.
> **CASH:** Why tell me?
> **VIRGIL:** Because they're going to try to kill me at ten-fifteen, and I'd like it on the wall.
- **If `virgil_fate == 'killed'`:** GAGE carries Virgil's own ledger, recovered from the wreck, in an evidence bag.
  **GAGE:** "His sums. Six years of 'em. Every payment from Mr. Harrowgate, to the penny. *(beat)* There's a
  note in the back. 'If found, we're four dollars short. It was me.'"
- **INQUIRY:** Virgil (if alive) is the only witness, and has no paper. **VIRGIL:** "My word against a
  Harrowgate's. *(beat)* I've done the sums on that. It comes out badly for me."

```choice
id: ep_due_process.virgil
prompt: "VIRGIL: (chalk in hand) I'd like to know where I stand. In round numbers."
condition: "virgil_fate == 'spared' || virgil_fate == 'to_bligh'"
witnesses: [chr_hen]
options:
  - key: a
    label: "You're forgiven. Not trusted."
    tag: kind
    line: "CASH: Forgiven. Not trusted. Those are different columns."
    reply:
      - "VIRGIL: (writing two columns on the wall, very carefully) Forgiven. Not trusted. (beat) That's the first time anybody's given me a balance I believed."
    effects: {honor: 3, flags_set: [virgil_forgiven]}
  - key: b
    label: "Pay it back. All of it."
    line: "CASH: Two hundred and twelve dollars and sixteen cents. To the Captain. In person."
    reply:
      - "VIRGIL: (paling) In person?"
      - "CASH: Count it out in front of her."
      - "VIRGIL: (after a long time) ...That's the cruellest thing you could have said. (beat) It's fair. I'll do it."
    effects: {honor: 2, flags_set: [virgil_repays]}
  - key: c
    label: "Tell the truth up there. That's all."
    tag: half_truth
    line: "CASH: Testify. Tell the truth. All of it. Then we'll see."
    reply:
      - "VIRGIL: (bitterly) 'We'll see.' That's what rich men say when they mean no."
      - "CASH: It's what I say when I mean we'll see."
      - "VIRGIL: (a beat; he believes it) ...Alright."
    effects: {honor: 1, flags_set: [virgil_testifies_clean]}
```

### 3. Court (or the halt)
**TRIAL.** **[The courtroom: the whole town in its best clothes. The BOARD on a bench (LADY PENNYWHISTLE
with three pugs, OGILVY asleep, BRASSINGTON counting something, MARCHBANKS who has done the seating). On
the bench, robed, delighted: JUDGE ELLERY STROUD. In the dock, immaculate, smiling, a year thinner:
THADDEUS HARROWGATE.]**
`[HABIT CHECK: refined (rise for the judge, perfectly, a half-second before the clerk says "All rise") / rough (rise with the gang, late) | trust -2, witnesses: Lettie, Captain]`
If refined: **STROUD:** *(noticing, pleased)* "Someone in this room was raised properly." **LETTIE:** *(not looking at Cash)* "Two of us."
> **STROUD:** Order. Order. I'll have order or I'll have lunch. *(he beams)* Article Twelve, ladies and
> gentlemen. "No person convicted of a felony shall hold the Chair." I wrote it. I'm very proud of it.
> Today it applies to someone it was *meant* for.
> **THADDEUS:** *(to Cash, across the room, pleasantly)* Cornelius. You look well. Unwashed, but well.
> **CASH:** Uncle.
> **THADDEUS:** I'm not a villain, you know. I'm a spreadsheet. *(beat)* Spreadsheets don't go to *prison*.
> **BLIGH:** *(from the prosecution table, not looking up)* This one does.

**ARREST.** **[The Second Thoughts halt. The 10:40 pulls in. Maroon and gilt. A brass band (hired by
the H.T.). THADDEUS steps down to open the Consolidation office, scissors in hand for a ribbon. BLIGH
steps out from behind the water tower.]**
> **BLIGH:** Thaddeus Harrowgate. Count one: conspiracy to defraud the Territory. Count two: funding a
> Marshal's task force to persecute your nephew, which is a crime, and *insulting*. Count three through
> forty: the Ledger. *(beat)* Count forty-one: the Consolidation office is ugly. Noting it.
> **THADDEUS:** *(smiling, lowering the scissors)* Marshal. I'm the Chairman.
> **BLIGH:** Not for long. *(irons)*
> **THADDEUS:** *(holding out his wrists, perfectly calm)* Regrettable. But necessary. *(to Cash, in the
> crowd)* You could have stopped this a year ago by saying one word.
> **CASH:** I know.
> **THADDEUS:** And you didn't want it.
> **CASH:** I still don't.
> **THADDEUS:** *(genuinely baffled)* Then who *does*?
**[At the back of the crowd: WINNIE, with a timetable. She raises a hand.]**
- Arraignment follows at the courthouse with Stroud presiding; play TRIAL beats from "Virgil testifies".

**INQUIRY.** **[A committee room. Three Territory commissioners, Stroud presiding, bored. THADDEUS
(`[WALKOUT-L]`: as Chairman, with four lawyers; Chairman-without-ledger: as a private gentleman, with
eight) sits with his hands folded.]**
> **THADDEUS:** Ironside was a *property protection* contractor. If they protected property
> *enthusiastically*, that is a matter for their conscience. I've never met their conscience.

```choice
id: ep_due_process.the_books
prompt: "BLIGH: (low, to Cash) It's going to slide off him. Anything you've got. Now."
condition: "!ledger_delivered"
witnesses: [chr_lettie, chr_captain]
options:
  - key: a
    label: "Hand over the Ledger."
    tag: kind
    line: "CASH: (walking to the bench, laying the Consolidation Ledger in front of Stroud) Leverage. I kept it for this."
    reply:
      - "STROUD: (opening it, reading, his eyebrows climbing) Oh. Oh my. (beat) Oh, this is GOOD."
      - "THADDEUS: (for the first time, not smiling) Cornelius."
      - "CASH: Uncle."
    effects: {honor: 10, flags_set: [ledger_delivered_late]}
    condition: "has_item(consolidation_ledger)"
  - key: b
    label: "Open the H.T.'s books."
    tag: refined
    line: "CASH: (standing) As Chairman of the Harrowgate Transcontinental, I direct the company's ledgers for 1888 to 1893 be opened to this inquiry. All of them. Today."
    reply:
      - "THADDEUS: You can't. The Board—"
      - "CASH: The Board votes for whoever spoke last. (beat) I'm speaking last."
      - "OGILVY: (waking) Mm? Aye. Aye. Whatever he said."
    effects: {honor: 8, flags_set: [ht_books_opened]}
    condition: "ending == 'chairman_high' || ending == 'chairman_low'"
  - key: c
    label: "Testify yourself."
    line: "CASH: Put me on the stand. I was there for all of it."
    reply:
      - "STROUD: The outlaw Cash Calloway? On seventy-four counts?"
      - "BLIGH: Seventy-four."
      - "GAGE: Seventy-five."
      - "STROUD: (delighted) Swear him in. This'll be the best afternoon of my life."
    effects: {honor: 3, flags_set: [cash_testified]}
```
- If (a) or (b): the INQUIRY becomes a TRIAL on the spot (Stroud: "On reflection, this is a trial.") and
  plays the TRIAL beats. If (c) only, the inquiry continues; the verdict is still "reconsidered" (see 6).

### 4. Ten-fifteen (Virgil testifies; the attack)
- **TRIAL/ARREST**: VIRGIL (or GAGE, reading Virgil's ledger) takes the stand. Testimony is in sums.
> **VIRGIL:** March eleventh, 1893. Four hundred dollars to the Marshal Service "civic fund". April:
> six hundred. May: a thousand, "for posses". *(beat)* June: four dollars. That one was mine. I'm
> including it for completeness.
> **STROUD:** *(enchanted)* Go on.
**[The courtroom window explodes. Rifle fire from the Gazette roof across the street. LIEUTENANT JORY FLINT and
what is left of Ironside: twenty grey coats with the iron badges filed off, and nothing left to lose.]**
> **FLINT:** *(from the street, through a speaking trumpet)* Coldwell's gone. Ironside's gone. But Mr.
> Harrowgate paid in advance. *(beat)* We deliver.
- **INQUIRY**: same attack; Flint's target is Virgil (or, if Virgil is dead, Gage and the ledger).

**Town gunfight (multi-stage).**
1. **The courtroom**: get the witness and the Board below the windows. Stroud refuses to leave the bench
   ("I'll have order or I'll have *lunch*, and it isn't lunch!"). Lady Pennywhistle's pugs scatter;
   do not shoot the pugs.
2. **The footbridge**: Flint's men hold the bridge between the two hills. Cross it under fire with the
   witness (Hen covers; the bridge sways; a section can be dropped with dynamite from Goldie if present).
3. **The Gazette press room**: fight among the presses as VASHTI QUARLES keeps printing. Drying
   newspaper sheets on lines block sight and catch fire; the press can be started to fling type at
   enemies. **VASHTI:** *(setting type mid-fight)* "Don't mind me. This is the *correction*."
4. **Rooftops of Upper Hill**: clear the snipers; Lettie, from the courthouse bell tower, calls the score.

**Barks.**
- **BLIGH** *(firing her lever rifle, reading her ledger between shots)*: "Count one: attempted murder of a witness. Count two: shooting at a Marshal. Count three: shooting at *Judge Stroud*, which is a crime and also, I understand, a temptation."
- **GAGE:** "Count four, Marshal? Or are we on five?" **BLIGH:** "We're on *all of them*, Lyman!"
- **VIRGIL** *(being dragged across the footbridge)*: "I'd like it noted I'm *worth more alive*! I've done the sums!"
- **HEN:** "Roof. Left. Two. One's reloading. One's scared." / "Flint's going for the horses. Bay. White socks. Lame in the left fore."
- **STROUD:** "Overruled!" *(at a gunman)* "OVERRULED!"
- **LETTIE:** "Forty-seven to forty-six. I'm doing this on a bell."

### 5. Hen and Flint
**[Flint breaks for the ridges on a bay horse with white socks. HEN is already mounted.]**
> **HEN:** He'll go up Grindstone Run. Horse is lame. He'll make the old tipple at Coalbrook and try to
> stand.
> **CASH:** How do you know?
> **HEN:** He's scared. Scared men go up.
- **Tracking ride** (Hen leads; the player follows her reads: broken laurel, a dropped badge, a shoe
  print from the lame fore). Hen narrates in her style: "He stopped here. Drank. Didn't let the horse
  drink. That's why it's lame."
- **The tipple**: an abandoned coal tipple of timber and chutes. Flint and his last four men. A vertical
  gunfight up the tipple's ramps and chutes (sliding coal as moving hazard). **Duel**: Flint, at the top,
  calls it: "Like Coldwell. One of us stops being a problem." Standard duel mechanics; Fontcourt in FOCUS:
  "Breathe out, young master. He is a problem. You are not."
- Win: Flint is disarmed (or killed if the player chooses; honor -5). Hen ropes him with a cavalry
  hitch. Bligh arrives with Gage. **BLIGH:** "Count one: you made me ride uphill."

### 6. The verdict
**[The courtroom, repaired with planks. The jury of Second Thoughts: twelve townsfolk who have changed
their minds about everything. FOREMAN QUENTIN AMES stands.]**

**TRIAL / ARREST (and INQUIRY converted by the Ledger or the books):**
> **AMES:** We find the defendant guilty. *(sits. Stands.)* On reflection, *very* guilty. *(sits. Stands.)*
> On further reflection, we'd like to go home.
> **STROUD:** *(banging the gavel, radiant)* Article Twelve applies! *Finally!* Thaddeus Harrowgate, you are
> sentenced to twelve years in the Territory Penitentiary. *(beat)* That's one per article. I've always
> wanted to do that.
**[THADDEUS, led out, stops by Cash.]**
> **THADDEUS:** Twelve years. *(beat)* They'll want someone to keep the prison accounts. *(he brightens)* I
> could cut the kitchen budget eleven per cent in a month. The soup will be regrettable. But necessary.
**ARREST only:** the Board, on its bench, votes. **MARCHBANKS:** "If the Chairman is in prison, who sits
*there*?" **QUINCE:** *(standing, for the first time in the game raising his voice)* "Miss Harrowgate is
right. She's always right. It's very inconvenient. I move she be appointed Chair." **OGILVY:** *(waking)*
"Mm? Aye. Whatever he said." **LADY PENNYWHISTLE:** "Galahad votes aye." The Board votes, unanimously, for
whoever spoke last. **WINNIE** *(who arranged to speak last)*: "Thank you. The 9:40 will be on time
tomorrow." *(sets `winnie_chair`)*

**INQUIRY (no Ledger, no books):**
> **AMES:** We find the defendant guilty. *(sits. Stands.)* On reflection, not guilty. *(sits. Stands.)* On
> further reflection, *not proven*. *(sits. Stands.)* We're going to keep reflecting. At home.
> **STROUD:** *(sadly)* Adjourned. Pending reflection.
**[THADDEUS walks out, free, tipping his hat to Cash.]**
> **THADDEUS:** `[WALKOUT-L]` "See you at the next board meeting, Cornelius. Oh. You don't go to those." /
> (Chairman without ledger) "Enjoy the Chair, nephew. I'll be in the East. Somebody there will want a
> spreadsheet."
> **BLIGH:** *(writing)* Count one hundred and twelve. Still out there. *(she closes the ledger)* Noting it.

### 7. The Marshal's last count
**[The courthouse steps at sunset. BLIGH takes off her badge and looks at it.]**
> **BLIGH:** Thirty-one years. I'm done. *(she hands Gage the ledger of counts)* Lyman. You're the
> Marshal. Get the counts right.
> **GAGE:** *(holding it like a baby)* Which count are we on?
> **BLIGH:** All of them. *(she turns to Cash)* Which brings me to you. *(irons, from her belt)* Cash
> Calloway. Count one: robbery of the mail. I've wanted to finish one thing in my life.

```choice
id: ep_due_process.last_count
prompt: "BLIGH: (holding out the irons) Count one."
witnesses: [chr_hen, chr_lettie, chr_captain]
options:
  - key: a
    label: "Hold out your wrists."
    tag: kind
    line: "CASH: (holding out his wrists) Count one."
    reply:
      - "(BLIGH closes the irons. She walks him across the street to the Second Thoughts jail. SHERIFF NEHEMIAH GENTLE unlocks a cell, locks him in, and sits down at his desk.)"
      - "GENTLE: (after one minute, by the clock) On reflection, you can go."
      - "BLIGH: (unlocking the irons, satisfied) Served. (beat) That's all I wanted, Calloway. One minute of you behind a door."
    effects: {honor: 5, flags_set: [bligh_served_count_one]}
  - key: b
    label: "Run."
    tag: rough
    line: "CASH: (already on Biscuit) Count two's going to be very hard to serve, Marshal."
    reply:
      - "BLIGH: (not moving, smiling for the first time in the game) Good. (to Gage) Lyman. Count two. Go."
      - "GAGE: (running for his horse) Count TWO, or are we on—"
    effects: {flags_set: [bligh_chase]}
  - key: c
    label: "Ask her to stay on."
    line: "CASH: The Territory needs you. Not the counts. You."
    reply:
      - "BLIGH: (a long look) Somebody's always paying for the posse, Calloway. I'm tired of finding out who."
      - "CASH: Then let the posse be paid by somebody honest."
      - "BLIGH: (looking at the irons, then putting them away) ...You offering?"
      - "CASH: (in Chairman endings) The H.T. will fund it. No strings. Audited. By Winnie. (other endings) No. But I know who'd audit it."
    effects: {honor: 3, flags_set: [bligh_stays]}
```
- `bligh_chase` triggers a 90-second systemic posse chase out of town with Gage; escape it, and Gage
  rides back, delighted, writing: "Count two: escaped. Count three: very fast."
- **Hen's tie-off:** BLIGH, before she goes, pins her badge, or Gage's old deputy star, on HEN. **BLIGH:**
  "Best tracker I've ever been chased by." **HEN:** *(looking at it a long time)* "...Rider. West. Grey
  braid. Retiring. *(beat)* Happy." She keeps the star; she does not leave the gang (`hen_deputy`). In
  `[CHAIRMAN-]` with no `amends_*` flags, Hen leaves the gang for the Marshal Service: "You need a
  tracker, Cash, to find yourself. I'm not doing it."
- **Virgil's tie-off:** if alive, he walks out of the courthouse a free man (`virgil_fate == 'spared'`), or to a
  reduced sentence of two years (`virgil_fate == 'to_bligh'`), and, if `virgil_repays`, counts $212.16 into the
  Captain's hand on the steps. **CAPTAIN:** "We're four dollars short." **VIRGIL:** *(appalled)* "We are
  NOT." **CAPTAIN:** *(the smallest smile)* "Just checking." If `virgil_fate == 'killed'`, the Captain takes his
  ledger from Gage and puts four dollars in it, and closes it.
- **Mission complete.** Text: `[TRIAL/ARREST]` *Article Twelve applies.* `[INQUIRY]` *Pending reflection.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| The witness (Virgil, or Gage with the ledger) downed | Fail: "No sums, no case." Restart at the current fight stage. |
| Judge Stroud downed | Fail: "Order was not had. Neither was lunch." Restart at stage 1. |
| A pug hit | Not a fail; honor -5; Lady Pennywhistle will not vote for anyone you speak for. |
| Flint escapes the tipple | Fail: "Scared men go up. Then they go away." Restart at Objective 5. |
| Cash downed | Standard. |

## Optional and ambient lines
- **SHERIFF NEHEMIAH GENTLE** *(to anyone he arrests, systemic)*: "You're under arrest." *(a minute)* "On reflection, you're not."
- **VASHTI** *(the three editions, collectible)*: GUILTY. / ON REFLECTION, VERY GUILTY. / JURY GOES HOME. (Inquiry: GUILTY. / NOT GUILTY. / STILL THINKING.)
- **OGILVY** *(asleep on the Board bench through the whole gunfight; wakes at the verdict)*: "Have we had lunch?"
- **LADY PENNYWHISTLE** *(to Cash)*: "Mr. Harrowgate, would you hold Percival? Tristan's been sick in the jury box."
- **THADDEUS** *(if visited at the Territory Penitentiary in post-game free roam)*: "Eleven per cent, Cornelius. In a *month*. The warden wept." / "I'm told the inmates call me 'the Chairman'. I'm told it isn't a compliment. I've decided to take it as one."
- **GAGE** *(post-game, as Marshal, systemic posses)*: "Count one! Or two! Stop or I'll read you the whole thing!"

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Virgil: forgiven / repay / testify | | +3 / +2 / +1 |
| Inquiry: Ledger / books / testify | | +10 / +8 / +3 |
| Pug hit | | -5 |
| Flint killed | | -5 |
| Last count: wrists / run / stay | | +5 / 0 / +3 |

## Rewards
- **Bligh's Lever Rifle** (if `bligh_served_count_one` or `bligh_stays`; she gives it to Cash: "I won't
  need it. You'll need it more than anybody I know.").
- `[ARREST]` sets `winnie_chair`: from now on Walk-Out+Ledger plays as Cousin in post-game barks.
- Marshal Gage replaces Bligh in the systemic law; bounties on Cash drop 50% in `bligh_served_count_one`.

## Notes for builders
- Branch flags: `ledger_delivered`, `has_item(consolidation_ledger)`, `virgil_fate == 'spared'`, `virgil_fate == 'to_bligh'`,
  `virgil_fate == 'killed'` (from `ch6_settling_accounts`, as used in `ch7_roll_call`).
- Fight stage 3: newspaper sheets are cloth-sim quads with fire propagation; the press flings type as
  short-range shrapnel when started.
