# ep_bloodlines: Bloodlines

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 3 of 10 (new) |
| Giver | Hob |
| Start | The horse line, Turnback Hollow camp, 2 a.m. |
| Prerequisites | `ep_second_thoughts` (any order with `ep_the_jug_line`, `ep_volumes_n_to_z`, `ep_sunday_dinner`) |
| Unlocks | none required; sets `foal_name` and `hob_stud` used in `ep_last_invitation` |
| Gang present | Hob, Pip, Sergeant (`[CHAIRMAN-]`: Hob only lets him stay because Biscuit asks) |
| Characters | Grisewood, Dr. Ione Pettibone (horse doctor), Orville Puckett, Cletus Puckett, Mr. Cosmo Pellingham-Rudd (bloodstock dealer), Biscuit, the foal |
| Showcases | horse care (foaling), tracking at night, gunfight at a rustlers' camp, a horseback chase on a horse that is not Biscuit, a river-barge boarding |
| Length | 20 to 25 minutes |
| Reason to exist | Ties off Hob's dream, Biscuit, Pip's apprenticeship, Grisewood, Sergeant's slippers and Orville. The horse-breeding system gets its story payoff: the first foal of the game's most valuable bloodline. |
| Best laugh | Grisewood, appearing at 2 a.m. in a creek bed with hot towels: "Good morning, sir. I took annual leave. I was in the area. I was in several areas." |

Ending tags as defined in `ep_second_thoughts`.

---

## Objectives

### 1. It's time
**[CUTSCENE: 2 a.m. Lantern light. HOB shakes Cash awake. He is calm in the way of a very large man
who is not calm.]**
> **HOB:** Friend. She's started.
> **CASH:** *(sitting bolt upright, hands still folded)* Who?
> **HOB:** Your mare. Biscuit Augustine Consequence. *(beat)* I've been calling her that. She hasn't
> objected.
**[The horse line. BISCUIT lies in fresh straw, golden coat dark with sweat. PIP holds a lantern with
both hands. SERGEANT sits very straight, for once without a slipper.]**
> **PIP:** Is she gonna be alright? Hob says she's gonna be alright. Hob, say it again.
> **HOB:** She's gonna be alright.
> **PIP:** *(to Cash)* He said it again.

### 2. Foaling (horse care minigame)
Three stages, each with prompts: **Calm** (hold `[SOOTHE]`, stroke her neck, speak;
`[HABIT CHECK: refined (speak to her in French) / rough (plain words) | trust -2, witnesses: Hob, Pip]`;
if refined, **HOB:** "She settles for the French. Keep going, friend. Whatever it is." **PIP:** *(whispering,
repeating it badly to the foal later)* "Ma... share."), **Ready** (fetch warm water, towels, the iodine from Hob's kit), **Help**
(follow Hob's instructions; timing prompts on contractions; pull only when he says pull).
- During **Ready**, the towels are already there. Hot. Folded. On a clean stone.
**[GRISEWOOD steps out of the dark beside the creek, seventy-five, immaculate, holding a copper kettle.]**
> **GRISEWOOD:** Good morning, sir. I took annual leave. I was in the area. I was in several areas.
> **CASH:** Grisewood. *How?*
> **GRISEWOOD:** The household has been very quiet, sir, and I have enjoyed it immensely, and then I
> read in the *Gazette* that the mare was expecting. *(he pours hot water into a basin)* One does not let a
> Harrowgate mare foal in a ditch without towels.
> **HOB:** *(not looking up, completely accepting)* Evening, friend. Put 'em by her head.
- Ending lines while he works:
  - `[CHAIRMAN+]` **GRISEWOOD:** "I've told the Hall I'm at a funeral, sir. They didn't ask whose. They never do."
  - `[CHAIRMAN-]` **GRISEWOOD:** "I resigned from the Hall in March, sir. I find I cannot lay out the slippers of a man who no longer walks anywhere." *(Cash has no answer.)*
  - Other endings: **GRISEWOOD:** "Your mother sends her regards, sir. She doesn't know she sends them. I add them."

**[CUTSCENE: dawn. A foal, gold as a new coin, wet, all legs. It stands, falls, stands. BISCUIT licks it
with tremendous self-satisfaction. HOB sits back on his heels and cries without moving his face.]**
> **HOB:** *(very quietly)* Twenty years I've had pairs in my book. Imaginary ones. *(he taps his
> notebook)* Page one. "A gold mare and a good stallion." I wrote it when I was fifteen. *(beat)* I didn't
> know there was such a thing as a gold mare.
> **PIP:** *(whispering)* What's its name?

```choice
id: ep_bloodlines.name
prompt: "PIP: What's its name?"
witnesses: [chr_hob, chr_pip]
options:
  - key: a
    label: "Hob names her."
    tag: kind
    line: "CASH: Hob's book. Hob's page one. Hob names her."
    reply:
      - "HOB: (a long time) ...Penny."
      - "PIP: Penny what? Everybody gets a middle name."
      - "HOB: Penny Hope Gallagher."
      - "CASH: Gallagher."
      - "HOB: (not looking at him) If that's alright."
      - "CASH: It's right."
    effects: {trust: 3, loyalty: {chr_hob: 3}, flags_set: [foal_named_penny, amends_hob]}
  - key: b
    label: "Pip names her."
    line: "CASH: Pip held the lantern. Pip names her."
    reply:
      - "PIP: (instantly, he has been ready for a year) Countess Gunsmoke Calloway the First."
      - "HOB: That's four names."
      - "PIP: She's gonna be important."
      - "HOB: (to the foal) Is that alright, friend? (the foal sneezes) She says alright."
    effects: {loyalty: {chr_pip: 3, chr_hob: 1}, flags_set: [foal_named_countess]}
  - key: c
    label: "Register her properly."
    tag: refined
    line: "CASH: (automatically, in the voice of a stud book) Harrowgate's Unanticipated Dividend, out of Harrowgate's Imperial Consequence, by Sir Reginald of Sweetbriar."
    reply:
      - "PIP: (awed) That's the longest thing I ever heard."
      - "GRISEWOOD: (quietly, with pride) Very good, sir."
      - "HOB: (to the foal, gently) We'll call you Divvy."
    effects: {trust: -2, loyalty: {chr_hob: 1}, flags_set: [foal_named_divvy]}
```
- Store `foal_name` (Penny / Countess / Divvy). The foal is a real horse in the breeding system: Akhal-Teke
  x Thoroughbred, golden metallic coat inherited (horse agent: genetics).

### 3. The slippers
**[Morning. GRISEWOOD lays out breakfast on a crate. SERGEANT trots up with a velvet slipper and drops it
at Cash's feet. Then another. Then he sits, proud.]**
> **CASH:** Every camp. Every chapter. Seven years. *(holding up the slipper: C.P.H. IV)* Where does he
> *get* them?
> **GRISEWOOD:** *(after a pause, with dignity)* I laid out your things, sir. I didn't know where you'd
> be. I laid them out in several places.
> **CASH:** How many places?
> **GRISEWOOD:** Every post office in the Territory, sir. On Thursdays. *(beat)* The dog appears to have
> found a system.
**[SERGEANT wags. Grisewood, after a long moment, bends stiffly and scratches him behind the ear.]**
> **GRISEWOOD:** Good dog. Thorough.

### 4. Gone (night two)
**[CUTSCENE: night. The horse line. Biscuit screaming, a sound nobody in camp has heard from her. The
foal's stall is empty. Hoof prints, a cut rope, a dropped hat with a feather in it.]**
> **HOB:** *(standing very still, which is worse than shouting)* Somebody took her.
> **PIP:** *(picking up the hat)* This is a Tallgrass hat. This is Orville's hat. He signs the inside. *(He
> shows it. It is signed, in pencil: "ORVILLE PUCKETT. IF FOUND, I AM FAMOUS.")*
- **Objective: track the foal.** Pip tracks (he has learned from Hen and narrates it in her clipped
  voice, badly): **PIP:** "Riders. Three. One small horse. One, uh... one sad man." Tracking trail through
  the hollows, 1.5 km, with Hob riding behind.
- Biscuit cannot be ridden (just foaled). Cash must take another horse:

```choice
id: ep_bloodlines.borrowed_horse
prompt: "HOB: She can't run tonight. Take one of mine."
witnesses: [chr_hob]
options:
  - key: a
    label: "Turnip."
    tag: rough
    line: "CASH: Turnip."
    reply:
      - "HOB: Turnip Augustine. He bites."
      - "CASH: He bites Rufus."
      - "HOB: He bites people who need it. (beat) Mount from the left."
    effects: {flags_set: [rode_turnip]}
  - key: b
    label: "Mrs. Doyle."
    line: "CASH: Mrs. Doyle."
    reply:
      - "HOB: Mrs. Doyle Catherine is a Shire, friend. She's never hurried in her life."
      - "CASH: Then she's never been late, either."
      - "HOB: (considering) ...That's true. She's always exactly on time for wherever she ends up."
    effects: {flags_set: [rode_mrs_doyle]}
```
- **Turnip** is fast and bites at random (stamina drain, comic). **Mrs. Doyle** is slow but cannot be
  stopped by anything, including fences and a small cabin. Both work.
- **[GAG: halfway along the trail, a golden shape catches up at a stately trot. BISCUIT, just foaled,
  furious, has followed on her own. She falls in beside Cash and will not be sent back. She will not
  gallop. She will not be ridden. She will be there.]**
> **CASH:** *(to Biscuit, in French)* Ma chère. Go home.
> **BISCUIT:** *(snorts)*
> **HOB:** She says no, friend.

### 5. Orville's camp
**[A Tallgrass Boys camp in a cedar hollow. The foal is there, wrapped in a quilt, being fed from a
bottle by ORVILLE PUCKETT, 23, who is weeping with happiness. His cousin CLETUS keeps watch, badly.]**
> **ORVILLE:** *(seeing Cash)* CASH CALLOWAY! You *came*! I knew you'd come! I was gonna bring her to you!
> I was gonna *deliver* her! Like a *Plunkett*!
> **CASH:** You stole my horse's baby.
> **ORVILLE:** I *relocated* her. To give to you. As a *gift*. From me. *(beat)* It made more sense on
> the ride over.
**[Gunfire. Lanterns shatter. Men in long dusters, good boots, eastern hats, pour into the hollow from
the dark. A clipped voice from the trees: "The foal, please. Gently. She's worth more than all of you."]**
- **Gunfight in the cedar hollow** (night; lantern light; moving cover between wagons). The Tallgrass Boys
  fight beside Cash. Cosmo's men are professionals and try to reach the foal, not to kill; protect the
  quilt bundle. Cletus is no help and keeps announcing it ("I'm hiding! I'm hiding over here!").
- Mid-fight, one rider snatches the foal onto a pack saddle and runs for the river. **CHASE** on
  Turnip/Mrs. Doyle through the hickory woods to Gallows Landing (1.2 km). Shoot the pack horse's girth
  strap (FOCUS shot, Fontcourt: "Breathe out, young master. The strap, not the horse.") to drop the
  foal safely into a hay wagon... and the rider tosses her to a barge as it pushes off.

### 6. The barge
**[A long horse barge in the river current, lamps lit, a pedigree pennant at the stern. On deck, a
silk-hatted man with a stud book under his arm: MR. COSMO PELLINGHAM-RUDD, bloodstock agent. Six guns
behind him. The foal in a velvet-lined stall.]**
> **COSMO:** Mr. Harrowgate! Or is it Calloway this season? *(he opens the stud book)* Out of
> *Harrowgate's Imperial Consequence*. By *Sir Reginald of Sweetbriar*. Do you understand what you've
> made? Every stud in the East will bid. I'm taking her to the Grand Terminus yearling sale. I'll send you
> a percentage. I'm not a thief, I'm an *agent*.
> **HOB:** *(on the bank, quietly, hands empty)* She's a day old, friend.
> **COSMO:** And already worth more than you'll earn in your life, *friend*.
**[HOB starts walking into the river.]**

```choice
id: ep_bloodlines.barge
prompt: "COSMO: Name a figure, Mr. Harrowgate. Everyone has one."
witnesses: [chr_hob, chr_pip]
options:
  - key: a
    label: "Buy her back."
    tag: refined
    line: "CASH: (writing on a cheque he did not know he still carried) Whatever you'd get at the sale. Double."
    reply:
      - "COSMO: (reading it, losing colour) ...That's a great deal of money for a horse."
      - "CASH: It's not for the horse. It's for you to stop talking."
      - "HOB: (in the water to his waist, stopping) ...Cash."
    effects: {money_usd: -500, honor: 0, trust: -2, flags_set: [foal_bought_back]}
    condition: "ending == 'chairman_high' || ending == 'chairman_low'"
  - key: b
    label: "Board the barge."
    tag: rough
    line: "CASH: (already running) Hob! Take the bow line!"
    reply:
      - "HOB: (reaching the barge's bow line in the water and simply pulling the barge back toward the bank, hand over hand, like a man bringing in a boat on a pond)"
      - "COSMO: (as the barge stops) That's not possible."
      - "PIP: That's Hob."
    effects: {honor: 2, flags_set: [foal_boarded]}
  - key: c
    label: "Show him the real papers."
    tag: half_truth
    line: "CASH: (holding up Biscuit's registration papers from his saddlebag) Read clause four."
    reply:
      - "COSMO: (reading) 'Issue of this mare is the property of... the rider of record.' (looking up) Who is the rider of record?"
      - "CASH: (pointing at Biscuit, standing on the bank) She is. She signed it. With a hoof."
      - "COSMO: That's absurd."
      - "CASH: It's Harrowgate paper. Everything's absurd. All of it's binding."
    effects: {honor: 3, flags_set: [foal_by_papers]}
```
- **Buy** (Chairman endings only): Cosmo's men stand down. Then Hob, wet to the waist, says only "Don't do
  that again, friend," and walks home with the foal. In `[CHAIRMAN-]` add: **HOB:** "You bought her. Like
  you buy everything. *(beat)* Thank you. I mean it. I wish I didn't."
- **Board**: a short boarding fight on the barge deck among startled racehorses (the horses kick
  enemies; do not shoot near them; honor -2 per horse hit). Hob hauls the barge ashore during the fight.
- **Papers**: Cosmo's lawyer-brain short-circuits; his men, unpaid, walk off. **COSMO:** *(alone with
  the stud book)* "I'll appeal." **CASH:** "To whom?" **COSMO:** *(looking at Biscuit, who looks back)* "...I
  see." `[HORSE]` adds: **COSMO:** "Wait. Is that the *Chair Emerita*?" Biscuit stamps once. He sits down.

### 7. Home
**[Dawn. The horse line. The foal asleep against Biscuit. HOB sits on an upturned bucket with his
notebook open to page one, and a pencil.]**

Hob's tie-off, by ending (he tells Cash what comes next):
- `[CHAIRMAN+]` **HOB:** "You asked me last winter if I'd be Master of the Harrowgate Stables. I've been
  thinking. *(beat)* I'll do it if the gang's horses can breed with yours. Free." **CASH:** "Done." **HOB:**
  "And the stallions get to choose." **CASH:** "...Done."
- `[CHAIRMAN-]` **HOB:** "Your secretary wrote. Master of the Stables. Good wage. *(he closes the
  notebook)* No, friend. Horses up there don't get to choose anything." *(If `amends_hob` is set,
  instead: "...Ask me again. Yourself. Not by letter.")*
- `[COUSIN]` **HOB:** "Miss Winnie leased me Sweetbriar's south paddock for a dollar a year. Sir Reginald
  is my neighbour. *(very quietly, overjoyed)* I have a neighbour who's a stallion." `[HORSE]` adds: "The
  Chair Emerita co-signed. With a hoof. Like you said."
- `[PEOPLE]` **HOB:** "Gallagher Stud. Thorne's Crossing, east paddock. Horses ride free to the stud and
  back. *(he shows a hand-painted sign)* Company Rule One applies to visiting."
- `[WALKOUT±]` **HOB:** "Stud farm's in Sorrow's Hollow, back of the still. Twelve mares. *(beat)* Eight
  of 'em are from your uncle's stables. We liberated them. They're much happier liberated."

**Pip's tie-off.** PIP sits beside Cash, the Tallgrass hat in his lap.
> **PIP:** I used to want to be you. Enforcer or a duke, whichever had better hats.
> **CASH:** And now?

```choice
id: ep_bloodlines.pip_future
prompt: "PIP: I used to want to be you."
witnesses: [chr_pip, chr_hob]
options:
  - key: a
    label: "Be Hob's apprentice."
    tag: kind
    line: "CASH: Be better than me. Learn from Hob."
    reply:
      - "PIP: (looking at Hob, who is singing quietly to the foal in a voice like a cello) ...Yeah. Yeah, I want that."
      - "HOB: (without turning) Six o'clock. Bring a bucket."
    effects: {loyalty: {chr_pip: 2, chr_hob: 2}, flags_set: [pip_apprentice_hob, amends_pip]}
  - key: b
    label: "Enforcer. Junior."
    line: "CASH: Junior enforcer. You've earned it."
    reply:
      - "PIP: (standing, trying the gravel voice, which has finally broken and now works) I won't let you down."
      - "CASH: You'll let me down constantly. That's the job."
    effects: {loyalty: {chr_pip: 3}, flags_set: [pip_junior_enforcer]}
  - key: c
    label: "Whatever has better hats."
    line: "CASH: Whatever has better hats."
    reply:
      - "PIP: (putting on Orville's hat, with the signature inside) This one's pretty good."
      - "ORVILLE: (from the edge of camp, where he has been hovering all morning) That's my HAT!"
      - "PIP: It's a relocated hat."
    effects: {loyalty: {chr_pip: 1}, flags_set: [pip_hats]}
```
- **Orville's tie-off:** ORVILLE asks to join the gang. The Captain (if present) says: "Step Fourteen: we
  take in strays. *(to Orville)* You'll be on probation." **ORVILLE:** "For how long?" **CAPTAIN:** "Until
  you stop signing your hat." **ORVILLE:** *(clutching the hat)* "...Forever, then." In `[CHAIRMAN-]`, Hob
  takes him on as a stable hand instead. Either way he is at the picnic.
- **Mission complete.** Text: *Biscuit has a daughter. She is, unfortunately, also very shiny.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| The foal is hit (any source) | Fail: "Not her." Restart at last checkpoint. |
| Biscuit is hit (she follows you) | Fail: "She came anyway. You should have been more careful." Restart. |
| The barge reaches Hickory Bend (3 min after it pushes off, option b or c refused) | Fail: "Sold, at auction, to a man who will never know her name." Restart at Objective 6. |
| Cash downed | Standard checkpoint restart. |

## Optional and ambient lines
- **DR. IONE PETTIBONE** *(horse doctor, arriving at dawn on a mule, if the player waited for her during Objective 2; otherwise she arrives after)*: "I'm the horse doctor. I'm late. I'm always late. Horses are never on time and neither am I." *(examining the foal)* "Good lungs. Good legs. Terrible vanity. That's the mother's side."
- **CLETUS** *(during the fight)*: "I'm hiding! Over here! Don't look!" / "Orville, are we the good guys tonight?" **ORVILLE:** "We're the *relocated* guys!"
- **GRISEWOOD** *(departing at the end, kettle in hand)*: "I shall continue my annual leave, sir. I have post offices to attend to."
- **PIP** *(to the foal, constantly)*: "Hi. Hi. Hi. I'm Pip. Hi."
- **COSMO** *(if captured)*: "I'd like it noted I never fired. I *had people* fire."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Name: Hob / Pip / registered | +3 / 0 / -2 | |
| Barge: buy / board / papers | -2 / 0 / 0 | 0 / +2 / +3 |
| Racehorse hit on barge (each) | | -2 |
| Pip: apprentice / enforcer / hats | | |

## Rewards
- The foal (named), stabled at camp; becomes rideable after `ep_last_invitation` (time skip in post-game
  free roam) and is the best breeding animal in the game.
- **Grisewood's Towel** (trinket: horse care actions 25% faster).
- Hob's stud book (all of Hob's imaginary pairs become real breeding goals with rewards).
- Orville and the Tallgrass Boys become a camp-adjacent ally group.

## Notes for builders
- Biscuit follows Cash at a walk-trot in Objectives 4 to 6 and is protected by soft scripting: enemies
  will not target her unless the player leaves her in the open for 20 s.
- `foal_name`, `hob_stud` (derived from ending), `pip_*` flags feed `ep_last_invitation`.
