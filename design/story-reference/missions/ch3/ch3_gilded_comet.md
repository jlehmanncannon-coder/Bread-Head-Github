# ch3_gilded_comet: The Gilded Comet

★ **SET PIECE: the grand train heist.**

| Field | Value |
|---|---|
| Chapter | 3, mission 12 of 15 (expanded order) |
| Giver | the Captain |
| Start | Captain's map table, Sawdust Hollow, 2:30 a.m.; the job runs from the Narrows over Widowmaker Trestle to Cold Deck Landing |
| Prerequisites | `ch3_night_shift` (expanded order; in the original order, `ch3_the_bear_facts`) |
| Unlocks | `ch3_receipts` |
| Gang on the job | the Captain, Cash, Hen (boarding party); Nell (driving the logging Shay *Molasses*, No. 9) with Corny (her fireman, awake, astonishingly); Lettie (rifle, on Gallows Ridge above the gorge); Goldie and Hob (at the north switch, with the horses); Pratt (already aboard since Pickaxe Junction, disguised as a bishop). Optional: Clementine (aboard as a passenger, if `clementine_on_comet`). Deacon and Pip stay at camp ("Deacon's job is Pip. Pip's job is Deacon. Nobody's job is fun."). |
| Teaches | **boarding from a moving locomotive**; fighting through a full consist of themed cars, each its own arena; a **roof fight in rolling fog** on a 611 m trestle; a moving-train **Cover race** (the portrait); **uncoupling at speed with the air brake** (close the angle cocks, then lift the cut lever) |
| Length | 35 to 50 minutes |
| Reason to exist | The chapter's showpiece. The gang robs the finest thing Cash's family owns, and for the first time Cash *wants* to. Every car is a room from his childhood, at speed, in the dark, in fog. |
| Best laugh | **THORNTON** (the chief steward, holding a silver dome as bullets shatter the windows): "Will the gentleman be dining with us, sir? There's a sole." |

## The train and the route

**The Gilded Comet** is the H.T.'s luxury express, once a month from Pickaxe Junction in the mountains to
Grand Terminus, maroon and gilt, "seven cars, the length of a church" (the Captain, `ch3_the_timetable`).
Tonight it carries Convention delegates, a timber baron, every branch line's takings, and in its strongroom
the **Consolidation deeds**, bound for registry at the Convention.

Consist, front to rear, exactly as in the sealed working timetable stolen in `ch3_the_timetable`:

| # | Car | Arena notes |
|---|---|---|
| 1 | Locomotive *Comet* (No. 1, 4-6-0, gilt boiler bands) and tender | engineer **Conrad Ambler**, fireman **Nate Pellow** |
| 2 | **Dining car** | twelve tables, silver service, night supper served from 3 a.m.; pantry at the forward end; the Ironside escort eats here |
| 3 | **Observation-lounge car** | glass cupola on top with a hatch to the roof; wicker chairs |
| 4 | **Library car** | floor-to-ceiling shelves, rolling ladders, a reading lamp at every chair; roof hatch |
| 5 | **Parlour car** | piano, plush, the portrait over the piano |
| 6 | **Strongroom car** | iron-plated, rifle slits, roof hatch; express safe bolted to the floor; Ironside's last stand |
| 7 | **The Courtesy** ("SPECIAL: one private car" on the timetable) | coupled at the rear at Pickaxe Junction "for a client's convenience" |

**Route:** Pickaxe Junction → **the Narrows**, where the H.T. main line and the Lumber Division logging grade
run side by side for 1.4 km on a falling grade, 3 m apart → **Widowmaker Trestle** (611 m long, 70 m high,
curved, over the Hush Creek gorge; opened 1879; speed restriction 3 m/s) → at the trestle's north end, **the
Widowmaker switch** (main line ahead to an Ironside water station; the disused **Cold Deck spur** to the right)
→ the spur climbs 1.1 km to **Cold Deck Landing**, an abandoned log landing where Goldie has built a buffer
stop out of a pile of logs. The logging grade loops round and rejoins the spur at the landing (Nell's route to
block the Comet's retreat).

Timing (working timetable): the Comet enters the Narrows at **3:43 a.m.** at 9 m/s and reaches the **north
switch at 3:52 a.m.** Night; a moon; fog filling the gorge. **If `false_comet_alert`** (from
`ch3_the_timetable`): the Comet runs two and a half hours late and the whole heist plays at first light in fog
(same beats; dawn lighting; the lamplit windows matter less, the fog matters more).

---

## Briefing (cutscene)

**[2:30 a.m. The cookhouse at Sawdust Hollow. Lamps. The gang in coats, cold, quiet, too awake. The
CAPTAIN's map table holds the timetable, a pencil drawing of the trestle, and the little mustard-painted
train from `ch3_the_timetable`: seven matchboxes in a row. If `comet_consist_known`, an eighth, painted grey,
sits at the end. DEACON is propped on his cot near the stove, PIP sitting on its end, sulking.]**

> **CAPTAIN:** Step Seven. *(She lays her hand flat on the matchboxes.)* The Gilded Comet. The finest train the Harrowgates own. Seven cars of velvet. *(if `comet_consist_known`, tapping the grey one)* And one car of whatever *that* is. *(back to all of them)* In the strongroom: every branch line's takings, on its way to be counted on a table at the Convention. And the deeds. Every farm they've called in, every claim they've bought, every grave they've laid track through. On their way to Grand Terminus to be made legal.
> **CAPTAIN:** We are going to make them *late*.

**[A murmur. HOB nods slowly. GOLDIE bounces once on her heels.]**

> **CAPTAIN:** Nell runs *Molasses* down the Narrows alongside. Cash, Hen and I jump across onto the dining car. Scholar's already aboard, God help the clergy. We take her car by car, front to back. Goldie throws the north switch at three fifty-two and sends her up the Cold Deck spur. Lettie keeps the roofs clean from Gallows Ridge. Hob has the horses at the landing. Nell comes round behind so she can't back out. We crack the strongroom at the landing and we're gone before the fog lifts.
> **NELL:** *(not looking up from her watch)* *Molasses*'ll make nine metres a second on the Narrows grade if Corny keeps the fire hot.
> **CORNY:** *(awake, holding a shovel, faintly proud)* Certainly.
> **CAPTAIN:** Dining car serves the night supper from three. The escort eats there. There'll be guards at their eggs. Take them while they're chewing.

`[HABIT CHECK: refined (CASH, automatically: "Kedgeree, on the Comet, at night. And a sole, if the chef likes you.") / rough (say nothing; check his revolver) | -5, witnesses: chr_captain, chr_hen, chr_virgil, chr_dee, chr_lettie, chr_deacon (Pratt is already aboard the Comet)]`

If refined:
> **DEE:** *(from the stove, not turning round)* What's kedgeree.
> **CASH:** ...Fish. And rice. And eggs. It's a breakfast. For... trains.
> **DEE:** *(still not turning round)* At three in the morning.
> **CASH:** Trains don't sleep.
> **DEE:** Mm-hm. *(A spoon taps the pot once. That's all.)*

- If `molasses_ready` is not set (from `ch3_footplate`): one line before the ride. **NELL:** "Mungo's shed was
  latched. I unlatched it. Don't ask how. *(beat)* With a shovel." The mission proceeds the same.

> **CAPTAIN:** *(looking round the table, at every face)* Children. Everything we've lost, they wrote down. Tonight we take the paper. *(beat)* Step Seven.
> **GANG:** *(quietly, and for once meaning it)* Step Seven.
> **PIP:** *(from the cot)* Step Seven.
> **DEACON:** *(a hand on Pip's shoulder)* You and me, son. We'll hold the camp.
> **PIP:** I always hold the camp.
> **DEACON:** That reminds me of a man I knew. Held the camp for twenty years. *(beat)* He did all right.

---

## Objectives

### 1. The Narrows (boarding from the Shay)
**[3:40 a.m. The logging grade. Moonlight, and fog in long white rags between the firs. *Molasses*, a
squat, ugly, wonderful geared engine, clanks downhill with NELL at the regulator, CORNY shovelling, and
CASH, the CAPTAIN and HEN crouched on the log bunks behind the cab.]**

> **NELL:** *(over the noise)* Here she comes. *(She doesn't need to look. She hears it.)* Three forty-three. On the dot. *(her voice cracks)* Oh, she's *beautiful*.

**[Through the fog to the left, three metres away: the tail of the Gilded Comet, overtaking them. First
the Courtesy: dove grey, lace at the windows. In its rear door, just visible, MR. POMFREY polishing a
boot. He looks up as the Shay goes by, sees nobody he knows, and goes back to the boot. Then the
strongroom car, black iron. Then the lamplit windows of the parlour, the library, the observation car.
A man in a window lifts a teacup and freezes with it halfway up.]**

- **Gameplay.** The Comet is passing the Shay; Nell opens the regulator all the way to hold her alongside as
  long as she can, and the cars slide past the log bunks from the rear forward. The target is the **dining
  car** (the third car to pass after the strongroom). The player crosses on `[JUMP]` when the Shay's log bunk
  is level with the dining car's roof ladder. Window: 4 s. Miss it and the **observation car**'s ladder is
  the fallback (it's already gone by, so Nell has to claw back 10 m: a second 4 s window); from there, go
  forward through the vestibule into the dining car. Miss both and *Molasses* falls behind (fail).
- Two Ironside guards on the roofs open fire as the cars slide past. Cash can shoot from the bunks; Lettie's
  rifle cracks from Gallows Ridge on the far side of the gorge ahead (in the Narrows she can only reach the
  front roofs).
- If `promised_nell_comet` (from `ch3_footplate`): Nell holds speed perfectly (windows are 6 s, not 4 s).
  > **NELL:** *(not looking at anyone)* You promised. I'm being good. I'm being *so good*.
- If `nell_joke_hurt` (and not `apologised_to_nell`): windows stay 4 s, and Nell says nothing at all for the
  whole Narrows. That's the line.
- The Captain and Hen jump after Cash. *Molasses* drops back into the fog.
  > **CORNY:** *(waving his shovel)* Good luck, sir! *(beat)* Captain. Good luck, Captain. And everyone.

### 2. The dining car
**[The dining car. White linen, silver, flowers in brass holders, a lamp at every table, the windows black
with night and fog. Five Ironside guards at a table near the pantry, with eggs. Night-supper passengers at
the others, frozen mid-forkful. At the head of the car, in a white jacket, holding a silver dome on a salver
at shoulder height: the chief steward, THORNTON GARRICK, fifty, who has served on the Comet since its first
run and has never once spilled anything.]**

> **IRONSIDE GUARD:** *(rising, napkin still tucked in)* Particulars—

- **Gunfight.** Tables flip for cover (each table is a destructible cover object: linen first, then the
  wood). Passengers duck. Plates explode. The flowers survive somehow. More Ironside come forward from the
  observation car's vestibule.
- **Ironside barks:** "Grim Particulars! On the *Comet*!" / "Lieutenant said nobody'd hit the Comet. Lieutenant said it was *sacred*." / "I hadn't *finished*!" / "Shoot the tall one! No, the *other* tall one!"
- **Passenger barks:**
  - **ELLSWORTH HATTERLEY** (a honeymooner, under a table, to his bride): "Fanny, stay down, we're being robbed!"
  - **FANNY HATTERLEY:** "Ellsworth, we saved for two *years* for this train!" / **ELLSWORTH:** "And it's *happening*, Fanny! It's all *happening*!"
  - **A delegate** (bald, outraged, in a hairnet, who came to supper in his dressing gown): "Do you know I'm a *delegate*?"
- **Thornton** walks the length of the car through the gunfight, untouched, unhurried, and stops at
  Cash's table with the dome.
  > **THORNTON:** *(lifting the dome an inch, as a bullet shatters the window beside him)* Will the gentleman be dining with us, sir? There's a sole.
  > **CASH:** *(firing past him)* Later!
  > **THORNTON:** *(lowering the dome)* Very good, sir. I'll keep it warm. *(He withdraws to the pantry. He will follow Cash down the train car by car, always one car behind, always with the dome.)*
- **Bluff option** (only if `rehearsed_toff` from `ch3_places_everyone`): a sixth guard blocks the rear
  vestibule to the observation car. Cash can take the delegate's silk dressing gown (the delegate surrenders
  it at once) and `[BLUFF]`:
  > **CASH:** *(sweeping toward the vestibule in the gown, perfectly, with the bored fury of a man whose tea is late)* I rang for tea twenty minutes ago. Twenty. Minutes.
  > **GUARD:** *(snapping to attention)* Sorry, sir. Very sorry, sir. I'll see to it, sir. *(He turns his back and walks toward the pantry. The Captain knocks him flat.)*
  > **CAPTAIN:** *(stepping over him; to Cash; impressed and a little unsettled)* Where'd you learn to do that?
  > **CASH:** *(shrugging out of the gown)* Lysle. The actor. He said I was a natural.
  > **HEN:** *(passing; flat)* You were.
  (Cover -2, witnesses Captain and Hen; the bluff is otherwise worth it: it skips the observation car's door
  fight.)
- **Lettie** (ridge): the train is curving onto the trestle approach now and she can reach the dining car
  windows. Her barks come over the gorge, carried oddly by the fog:
  - "Sixty-one." / "Sixty-two. He had eggs on his chin. Counts double." / "Tell Cash I'm *ahead*."

**[When the shooting stops: at the table nearest the observation car, a society widow of sixty-one in
evening black and three ropes of pearls, who has not ducked once, MRS. AURORA POLE-BRIGHTWELL, puts down
her fork and claps her hands.]**

> **AURORA:** At last! I've never been robbed! Sixty-one years! Everybody's been robbed but me! *(She unclasps the pearls and holds them out to Cash.)* Go on. Take them. They were my husband's mother's. I never liked her either.

```choice
id: ch3_gilded_comet.pearls
prompt: "AURORA: Go on. Take them. I never liked her either."
witnesses: [chr_captain, chr_hen]
options:
  - key: a
    label: "\"We don't rob passengers.\""
    tag: kind
    line: "CASH: (gently closing her hands round the pearls) Not tonight, madam. We rob the railroad. Not the people riding it."
    reply:
      - "AURORA: (crushed) Not even a LITTLE?"
      - "CAPTAIN: (from the vestibule, approving) He's right, ma'am. Step Seven's for the railroad."
      - "AURORA: (to Cash, low, peering at him) You called me 'madam'. Nobody's called me 'madam' since my husband died. They all say 'ma'am'. Like a cough."
    effects: {cover: -2, honor: 5, flags_set: [spared_passengers]}
  - key: b
    label: "Take them. Be gracious."
    tag: refined
    line: "CASH: (accepting them with a small bow) Thank you, madam. I'll think of your mother-in-law every time I don't wear them."
    reply:
      - "AURORA: (enchanted) Oh, you're FUN."
      - "HEN: (from the vestibule) Cash. Hurry. Stop bowing."
    effects: {cover: -2, honor: -2, money_usd: 180}
  - key: c
    label: "Take them. Be rough."
    tag: rough
    line: "CASH: (taking them without a word, stuffing them in his coat, and moving on)"
    reply:
      - "AURORA: (to his back, thrilled) Brute! BRUTE! (to the Hatterleys, under their table) Did you see? I've been ROBBED!"
      - "FANNY HATTERLEY: (enviously) We haven't been robbed at all."
    effects: {cover: 1, honor: -3, money_usd: 180}
```

- **Systemic:** every other passenger valuable left untouched in the dining, observation and library cars adds
  to the end-of-mission honor bonus (up to +5 total with `spared_passengers`). Taking them adds money.
- If `clementine_on_comet`: at the corner table, **Lady Clementine Ashbury**, in a travelling suit, revolver in
  one hand and coffee in the other, has spent the fight shooting Ironside without getting up.
  > **CLEMENTINE:** You're late. I unlocked the forward vestibule twenty minutes ago and a delegate's been trying to sleepwalk through it. *(to the Captain)* Good evening. I'm the help.
  > **CAPTAIN:** *(to Cash)* Who's this?
  > **HEN:** Bounty hunter. Opens doors.
  > **CLEMENTINE:** I also shoot. Shall we?
  (She fights alongside through the observation car, with a lasso and a great deal of French, then stays to
  "mind the passengers" and leaves the train at the landing with her cut.)

### 3. The observation car and the timber baron
**[The observation-lounge car. Wicker chairs. A glass cupola overhead, pale with fog. An Ironside
rifleman in the cupola, two more by the rear door. And in the best chair, with coffee and the
*Terminus Clarion*, entirely unbothered, a big man in a beautiful coat: LYSIMACHUS WEXCOMBE-HOLLIN, President
of the Whisperpines Timber Company, a subsidiary of the H.T.]**

- Fight: the cupola rifleman has height; shoot through the glass (it shatters into fog) or rush the
  stair. Wexcombe-Hollin does not get up during the fight. He turns a page.
- After:
  > **WEXCOMBE-HOLLIN:** *(folding the paper)* You'll have heard of me, I expect.
  > **CASH:** Yes.
  > **CAPTAIN:** *(to Cash)* How?
  > **CASH:** *(a beat; then, finding it)* His face is on the scrip.
  > **CAPTAIN:** *(looking at him properly; it is; the profile on every Splinter company scrip note)* ...So it is.
  > **WEXCOMBE-HOLLIN:** I'm a delegate to the Convention. My company is worth a good deal more alive than dead, I promise you. *(He sips.)* Whatever it is you want, I'm sure we can reach a *sensible* figure.

```choice
id: ch3_gilded_comet.timber_baron
prompt: "WEXCOMBE-HOLLIN: Whatever it is you want, I'm sure we can reach a sensible figure."
witnesses: [chr_captain, chr_hen]
options:
  - key: a
    label: "\"Three dollars and forty cents.\""
    tag: kind
    condition: "flag(walkout_seen_funeral)"
    line: "CASH: (very quietly) Three dollars and forty cents."
    reply:
      - "WEXCOMBE-HOLLIN: (puzzled) I beg your pardon?"
      - "CASH: The price of a safety line on a high spar at Camp Nine. Anders Bergquist. You didn't buy one. Write his widow a cheque for every year he'd have lived."
      - "WEXCOMBE-HOLLIN: (a long look at the revolver; then, slowly, he takes out a chequebook) ...Payable to?"
      - "CASH: Mrs. Ragna Bergquist. Splinter. (beat) And sign it properly. All your names."
      - "CAPTAIN: (watching Cash, very still) Step Seven."
    effects: {honor: 10, flags_set: [bergquist_cheque], loyalty: {chr_captain: 2}}
  - key: b
    label: "Take his watch."
    tag: rough
    line: "CASH: Your watch. Your pin. Your coffee."
    reply:
      - "WEXCOMBE-HOLLIN: (handing them over, amused) The coffee's terrible."
      - "CASH: (drinking it anyway, holding the cup perfectly) It's from Tuesday."
      - "HEN: (flat) It's from Tuesday?"
      - "CASH: (putting the cup down fast) Tastes old. Is all."
    effects: {cover: -2, money_usd: 240}
  - key: c
    label: "Throw his paper out."
    line: "(CASH takes the Terminus Clarion out of his hands, opens the window, and lets the fog have it.)"
    reply:
      - "WEXCOMBE-HOLLIN: I hadn't finished that."
      - "CASH: You were reading about yourself."
      - "WEXCOMBE-HOLLIN: (with real regret) It was a very good piece."
      - "CAPTAIN: (with a short, hard laugh) Leave him. He's not worth the bullet. (to Wexcombe-Hollin) Sit there. Think about your company."
    effects: {honor: 1}
```

- Condition note: option **a** appears only if Cash attended the funeral in `ch3_the_walkout`
  (`walkout_seen_funeral`). Without it, the block shows **b** and **c** only.

### 4. The roof (the Widowmaker in fog)
**[Up through the cupola hatch. The roof. Moonlight on fog, and the fog is total: the next car is a dark
shape, the lamplit windows below glow up through it like lanterns under water, and on both sides there
is nothing at all. Then for a moment the fog tears and there is the gorge, seventy metres of silver air,
and Hush Creek a thread of light at the bottom. The Comet is on the Widowmaker. Then the fog closes again.]**

- **The run.** Back along the roof of the library car, toward the parlour and the strongroom, while the train
  crosses the trestle (611 m at 3 m/s; ~200 s; the train's progress is rubber-banded to the player's, see
  Notes). Ironside riflemen come up through the strongroom car's roof hatch and along the parlour roof
  toward Cash; their lieutenant, **Gideon Hask**, is with them, a short man in a grey coat who doesn't shout.
- **Fog rhythm (systems):** visibility pulses between 12 m and 60 m on a ~10 s cycle. In thick fog,
  muzzle flashes and window glow are all you see; in clear spells, Lettie can shoot (her rifle reaches
  everything on the trestle).
- **Hazards:** the trestle's fire-barrel platforms (a water barrel stand every 100 m on outriggers at roof
  height): `[DUCK]` or be swept off (stagger, not death, unless near the edge; then a ledge-grab QTE). The
  curve: the train leans; grab the roof rail.
- **FOCUS beat** (scripted, first clear spell): three Ironside on the parlour roof turn at once.
  > **FONTCOURT** *(voice, in FOCUS)*: The fog is a curtain, young master. Do not wait for it to rise. You *are* the performance.
- **Hask barks** (flat, never raised): "Don't hit the cars. The cars are worth more than you." / "Plunkett's at the back. Good. Means we've got the front to ourselves." / "Heir or no heir. Doesn't matter at this height."
  *(The last line is heard only by Cash; the Captain is behind him in the fog. No Cover effect; it's the
  first time Ironside says "heir" in his hearing, and it lands. Note for builders: mix it close and dry.)*
  If `ch3_night_shift` is complete (Cash heard Coldwell's wire), Cash answers, unwitnessed, through the fog:
  **CASH:** "Alive not required. I read your mail." **HASK:** *(a pause)* "...Then you know."
  Hask's later barks also pick up his `ch3_the_walkout` flag: `hask_ponded` ("I've been in a pond once this
  month, Calloway. Not twice."), `hask_tied` ("Three dollars forty. I kept the tag."), `hask_messenger`
  ("Mr. Coldwell says thank you for the name.").
- **Lettie** (ridge): "I can't see you! I can see *them*! Keep doing whatever that is!" / "Sixty-five. Sixty-six. Cash, are you *counting*?" / "That one was yours. I'm taking it anyway."
- The Captain and Hen hold the observation roof behind Cash, covering the cupola hatch. Hask falls back to
  the strongroom roof and drops inside. Objective: **drop through the library car's roof hatch** (out of the
  crossfire).

### 5. The library car
**[Shelves to the ceiling. Rolling ladders. Leather chairs. One Ironside guard sitting on the floor,
bound to a ladder with bookbinding tape. In a high-backed chair, in full episcopal purple, with a
crozier across his knees: SCHOLAR PRATT, disguised as a bishop. Opposite him, red-faced, a small elderly
man with a magnifying glass on a ribbon: PROFESSOR TIBERIUS QUARLE, a classicist travelling to the
Convention to read a paper on Roman roads.]**

> **PRATT:** *(rising, crozier aloft)* Cash! I've held the library. *(gesturing at the guard)* He challenged my credentials. I excommunicated him. With tape.
> **QUARLE:** *(trembling with rage)* He is NOT a bishop. He has been quoting Latin at me since Splinter and none of it is Latin.
> **PRATT:** *Dominus vobiscum*, my son. *Pax* on earth. *E pluribus* *nonsense*.
> **QUARLE:** *(to Cash, pleading, pointing at the shelves; the H.T. motto is carved along the cornice)* You, sir. You have the look of an educated man. *Tell* him what that says.

**[The cornice: CELERITAS ET FIDES. Pratt squints up at it.]**

> **PRATT:** *(confidently)* "Celery and Faith". The railroad's founding vegetables.

`[HABIT CHECK: refined ("Speed and faithfulness." The H.T. motto, which Cash recited before bed every night until he was ten) / rough ("Sounds right to me, Scholar.") | -5, witness chr_pratt]`

If refined:
> **QUARLE:** *(with enormous relief)* THANK you.
> **PRATT:** *(slowly lowering the crozier; looking at Cash with a terrible, delighted suspicion)* ...Speed and faithfulness. *(beat)* A man doesn't pick up "faithfulness" in a saloon, Cash. Somebody *taught* you "faithfulness". Somebody with a *gown*.
> **CASH:** Prison chaplain.
> **PRATT:** *(writing it in the margin of a hymnal)* Defrocked professor. I *knew* it.

If rough:
> **QUARLE:** *(collapsing into his chair)* Barbarians. The pair of you. *(beat)* I'm going to write a paper about this.
> **PRATT:** *(to Cash, warmly)* Celery. I *knew* it.

- Two Ironside burst in from the parlour end: short fight among the shelves (books as cover; a
  rolling ladder can be kicked into a guard). Pratt fights with the crozier. Badly. Joyfully.

### 6. The parlour car (the portrait)
**[The parlour car. Plush, maroon, gilt. A grand piano bolted to the floor. And over the piano, three
metres wide in a gilt frame, a full-length oil portrait: a young man of twenty-four in evening dress,
one hand on a model locomotive, the other on the head of a golden two-year-old filly. The brass plate
on the frame reads: CORNELIUS PHINEAS HARROWGATE IV, HEIR APPARENT, 1887. (Painted the spring before he ran.) The filly is,
unmistakably, Biscuit.]**

- **The Cover race.** The moment Cash enters, a timer (hidden; ~12 s) runs: Pratt and the Captain are
  coming down the train behind him (Pratt finishing his fight in the library; the Captain across the roof). Two Ironside
  guards are in the car and a third behind the piano.
- Objective: **Deal with the portrait.** Cash can do it mid-fight. It's heavy. It's on a chain. Prompt
  appears after the first guard is down (or immediately, if the player wants to take a risk with guards up).

```choice
id: ch3_gilded_comet.portrait
prompt: "(The portrait over the piano. Pratt's footsteps in the vestibule behind you.)"
witnesses: []
timer_s: 6
default: d
options:
  - key: a
    label: "Turn it to the wall."
    line: "(CASH grabs the gilt frame with both hands and heaves. It swings on its chain and turns, face to the wall, back to the room: brown canvas, stencilled H.T. PROPERTY. FRAGILE. THIS WAY UP. It is upside down.)"
    reply:
      - "PRATT: (bursting in, crozier first) Cash! What are you doing?"
      - "CASH: (breathing hard, back against the frame) Bad painting."
      - "PRATT: (peering at the blank canvas) It's the back."
      - "CASH: It's a bad back."
    effects: {cover: 0, flags_set: [portrait_turned]}
  - key: b
    label: "Shoot the face."
    tag: rough
    line: "(CASH fires three times. The young man in the portrait loses his face, his collar and most of his model locomotive. Only the filly and the plate are left.)"
    reply:
      - "PRATT: (arriving) Good Lord. What did he do to you?"
      - "CASH: (reloading) Bad likeness."
      - "PRATT: (reading the plate) 'Cornelius Phineas Harrowgate the Fourth'. (beat) The missing heir. (He peers at the filly.) ...Handsome horse."
      - "CASH: Common breed."
    effects: {cover: -5, honor: -1, flags_set: [portrait_shot]}
  - key: c
    label: "Hang the bishop's cope over it."
    condition: "flag(pratt_bishop)"
    line: "(CASH takes the purple cope off Pratt's shoulders as Pratt walks in, and flings it up over the frame. It catches on the corners and hangs there like a ghost in purple.)"
    reply:
      - "PRATT: (in his shirtsleeves) My vestments!"
      - "CASH: Sanctuary. It's a church now."
      - "PRATT: (moved, despite himself) ...That's actually quite good, Cash."
    effects: {cover: 2, flags_set: [portrait_covered]}
  - key: d
    label: "[Freeze.]"
    line: "(CASH stands in front of himself. For one second, he and the boy in the painting look at each other.)"
    reply:
      - "PRATT: (arriving; stopping beside him; looking up) Hm. (beat) Looks a bit like you, Cash."
      - "CASH: (very still) Everybody looks like somebody."
      - "PRATT: (squinting) No. No, the nose is all wrong. And the horse, the horse is too good. (He moves on, swinging the crozier.) Rich men. They always paint the horse better than the son."
    effects: {cover: -5}
```

- `pratt_bishop` is always true in this mission (Pratt's disguise is set in `ch3_places_everyone`).
- `cover: -20` (disaster) applies only if a **gang member reaches the parlour car before Cash** (the
  player dawdles in the library for 30 s after the fight). Then the scene plays from the Captain's point of
  view: she stands in front of the portrait for a long moment, frowns at the horse, and says, "That's a
  Harrowgate filly. *(beat)* Cash, that horse looks like Biscuit." It's the gang's first real look at the
  face. Hen's suspicion jumps. (Scripted so a fast player always gets there first.)

**[Under the piano, a small boy in a sailor suit, nine, clutching a model of the Gilded Comet: MASTER
HAMNET TUFT, travelling to the Convention with his grandfather, a delegate, who is asleep in the
library car and has slept through all of it. HAMNET looks at the portrait. Then at Cash. Then at the
portrait again.]**

> **HAMNET:** You turned him round. *(or: You shot him. / You put a dress on him. / You look like him.)*
> **CASH:** *(crouching to his height; quietly, so Pratt doesn't hear)* Don't tell anyone.
> **HAMNET:** My grandpapa says I'm going to have a seat on a board when I'm grown.
> **CASH:** Do you want one?
> **HAMNET:** *(after a serious think)* I want to drive the engine.
> **CASH:** *(a long beat)* Learn to wash a shirt. Learn what a nickel's worth. *(He stands.)* And when they give you a seat, put somebody good in it.
> **HAMNET:** *(solemn)* Yes, sir.

### 7. The sole
**[Behind Cash, the parlour door opens. THORNTON GARRICK stands in it with the silver dome. There is a
bullet hole in his jacket sleeve. He doesn't appear to have noticed. Two Ironside behind the piano are
reloading.]**

> **THORNTON:** *(crossing the car; setting a single place at the corner of the piano: linen, fish knife, fish fork, a sprig of parsley)* The sole, sir. *(He lifts the dome.)* Grilled. Brown butter. Capers. *(beat)* Chef likes you.

```choice
id: ch3_gilded_comet.sole
prompt: "THORNTON: The sole, sir. Chef likes you."
witnesses: [chr_pratt]
timer_s: 6
default: a
options:
  - key: a
    label: "Decline."
    tag: rough
    line: "CASH: (shooting the first guard as he rises from behind the piano) No time. Give it to the boy."
    reply:
      - "THORNTON: (without a flicker, turning the plate toward Hamnet under the piano) Young sir. The sole."
      - "HAMNET: (with enormous dignity, crawling out and picking up the fish fork) Thank you, Garrick."
      - "PRATT: The child knows the fork. Look at that. They start them young, the rich."
    effects: {}
  - key: b
    label: "Accept. Eat at speed."
    tag: refined
    line: "(CASH sits. Fires with his left hand. Fillets the sole with his right, one clean stroke down the spine, the way he was taught at seven. He eats three perfect mouthfuls while the second guard empties a revolver into the piano.)"
    reply:
      - "THORNTON: (refilling a water glass that has appeared from nowhere) Is everything to your liking, sir?"
      - "CASH: (dabbing his mouth with the napkin; standing; shooting the second guard) Capers were a touch heavy."
      - "THORNTON: (with the faintest bow; the first expression he's shown all morning) I'll tell Chef, sir. He'll be devastated. And thrilled."
      - "PRATT: (very slowly, crozier lowered, staring at the perfect fish skeleton on the plate) ...Cash. Who taught you to *bone a fish*."
      - "CASH: (rough, grabbing his rifle) Fella in jail."
      - "PRATT: Which jail has SOLE?"
    effects: {cover: -10, flags_set: [ate_the_sole]}
  - key: c
    label: "Tip him."
    tag: kind
    line: "CASH: (pressing a coin into Thornton's gloved hand without looking at it; it's a twenty-dollar gold piece from Wexcombe-Hollin's watch pocket) For your trouble. Get down."
    reply:
      - "THORNTON: (looking at the coin; then at Cash; then, for the first time in thirty-one years of service, getting down, flat, behind the piano, with the sole held perfectly level above him)"
      - "THORNTON: (from the floor) Thank you, sir. Most generous. Most unusual."
      - "PRATT: (as they move on) You tipped him twenty dollars."
      - "CASH: Was it twenty?"
      - "PRATT: You didn't LOOK?"
    effects: {cover: -2, honor: 1, money_usd: -20}
```

- Option **b** restores all health and stamina cores (systems hook keyed on `ate_the_sole`). If **b** and Pratt is not yet in the car
  (fast player), the Cover hit drops to -2 (only Thornton and Hamnet see it).

### 8. The Courtesy wakes up (uncoupling at speed)
**[The parlour car's rear vestibule. Ahead of Cash, the iron end of the strongroom car, its door barred,
a ladder up its side. CASH climbs it. On the strongroom roof, in fog, he looks on toward the rear of the train
and sees: on the roof of the last car, the Courtesy, men and women in dove grey, coming forward, low, with
coils of rope. Six of them. A seventh stands at the Courtesy's rear holding a card above her head like a
hymn number. It reads: TONIGHT'S THEME IS MOONLIGHT SERENADE. It's AGENT MABEL TUTTLE.]**

> **MABEL:** *(across the roofs, delighted)* Good evening! Positions, everyone! Moonlight Serenade! *(From the Courtesy's rear platform, a string quartet begins, a little damply, to play.)*
> **CAPTAIN:** *(arriving on the parlour roof behind Cash, staring)* Plunketts. Again. *(if `comet_consist_hidden`: "Nobody said anything about a private car.")* *(to Cash)* What in God's name do they want with this train?
> **HEN:** *(beside her; looking at Cash)* Not the train.
> **CASH:** Cut the train.

- Objective: **Uncouple the Courtesy.** Cross the strongroom roof (Ironside fire up through the roof
  hatch and the rifle slits; Mabel's brigade lassoing from the Courtesy's roof) and drop into the vestibule
  between the strongroom car and the Courtesy. The north end of the trestle is coming up out of the fog.
- **The air brake** (teaches, per Notes): pull the pin alone and the brake hose parts, the brakes slam on
  across the whole train, and the Comet stops dead on the trestle with Plunketts on the roof and Ironside
  inside the strongroom. Cash knows this. (He had a model of every H.T. engine, and their brakes.) The sequence:
  1. `[CLOSE]` the angle cock on the strongroom car's end (a quarter-turn valve).
  2. `[CLOSE]` the angle cock on the Courtesy's end.
  3. `[PULL]` the cut lever.
  Each takes ~1.5 s, exposed in the vestibule. Mabel's lassos come down from the Courtesy's roof (dodge, or
  shoot the ropes). If the player pulls the pin first, the brakes go on, the train lurches to a stop for 8 s,
  two extra Ironside come out of the strongroom's rear door, and the player must re-open the front angle cock
  to release them. (Not a fail; just a worse minute.)
- **Cash** (if the player closes both cocks first, a tiny unwitnessed bark): "Angle cock, angle cock, lever.
  *(beat)* The model had a little one."
- **Variant (if the Captain is watching from the strongroom roof):** she is. `[HABIT CHECK: refined (Cash names the valves as he works: "Angle cock. Angle cock.") / rough (works in silence) | -2, witness chr_captain]`

**[The coupling parts. The Courtesy, with Mabel's brigade scrambling back onto its roof, slows on the
trestle's grade and begins to drift back into the fog. The quartet keeps playing. MABEL waves her theme
card. On the Courtesy's front platform, MR. POMFREY appears, looks at the widening gap, looks at Cash, and
winds up like a cricketer.]**

> **POMFREY:** Sir. *(He throws something. It turns end over end across the gap and Cash catches it: a black umbrella, furled.)* For the fog, sir. *(He turns a brass wheel on the platform: the handbrake.)* I'll have us stopped by the bottom, sir. Do mind the drop.
> **MABEL:** *(drifting away, calling)* Lovely uncoupling, Mr.— *(she sees the Captain; her training holds)* —Mister! Lovely! Knees soft!
> **CAPTAIN:** *(watching it go)* ...Why does that one man always give you something?
> **CASH:** *(holding the umbrella)* Generous fella. *(beat)* Railroad staff.
> **HEN:** *(not looking at him)* Mm.

- If Thornton was behind Cash in the parlour car: he appears at the parlour's rear door with the dome as
  the Courtesy drifts away, watches it go, and doesn't comment on it.

### 9. The switch
**[3:52 a.m. The north end of the trestle. Through a tear in the fog: the switch stand, the Ironside
blockhouse (dark and empty, if `blockhouse_relieved`; smoking, if `widowmaker_alerted` or if `ch3_night_shift`
otherwise went loud), and GOLDIE, standing beside the switch lever with her fingers in her ears, beaming.]**

> **GOLDIE:** *(to nobody, to the world)* Stand back! Further! Further than you THINK!

**[BOOM. The switch lock goes up in a flower of splinters. HOB, beside her, throws his weight on the lever
(if `halvard_helped`, the rusted interlock sleeve gives at once; otherwise it takes Hob, Goldie and a second
little stick). The points slide. The locomotive hits the switch and lurches right onto the Cold Deck spur.
Everyone on the roof grabs something. In the cab, ENGINEER CONRAD AMBLER, who has driven the Comet for
eleven years and never once taken the wrong road, looks at the spur's rusted rails and says a word he
has never said in front of passengers.]**

> **GOLDIE:** *(as the train passes her, waving)* That wasn't the big one!
- If `goldie_knows_order` (from `ch3_night_shift`): Goldie has two sticks under the points and is standing
  right beside them when they go, as she promised. **GOLDIE** *(as Cash's roof passes her, shouting up)*: "NOBODY SHOOTS MY FRIENDS WITH MY SWITCH!"
- The Comet climbs the spur, losing speed (3 → 1 m/s); Ambler brakes. It will stop at Goldie's log buffer
  at Cold Deck Landing in ~2 minutes. **Objective: take the strongroom.**

### 10. The strongroom
**[The train grinds to a stop against Goldie's buffer at Cold Deck Landing: a wall of old logs at the end
of the spur in a clearing ringed by giant firs. Fog in the trees. HOB is there with the horses, having
ridden up from the switch with GOLDIE up behind him, satchel bouncing, waving.]**

- **The strongroom car.** Lieutenant **Hask** and four Ironside, behind the safe and an iron-plated
  partition with rifle slits. The heaviest fight of the mission: the car's side doors are barred; entry is
  through the parlour vestibule (a choke point) or over the roof and down the roof hatch (Goldie's
  suggestion: "Little stick for the hatch!").
  > **HASK:** *(through the slit; flat)* Superintendent Coldwell says you'll be the death of the Particulars, Calloway. *(beat)* I told him I'd save him the wait.
- When the last guard is down, Hask goes out the far side door and away up the landing road on foot.
  He is not catchable here (he returns in `ch3_sawmill`). Players who try get a long-range shot at most.
- **The safe.** Goldie at work:
- **If `knew_ht_combination`** (from `ch3_the_timetable`): an extra prompt on the safe, `[DIAL 3-11-18]`. Cash
  can open it himself, in four seconds, before Goldie gets her satchel off.
  > **GOLDIE:** *(stricken)* ...You *opened* it.
  > **CASH:** It was— I guessed. Birthdays. Rich men always use birthdays.
  > **GOLDIE:** *(to the safe, betrayed)* You let *him*? *(beat; recovering)* There's a second door. Harrowgate Number Nine has a second door. *(beaming again)* Stand back!
  > **CAPTAIN:** *(watching Cash, not saying anything at all)*
  The inner door still needs Goldie (she gets her bang either way). Cover -2 (witnesses Goldie and the
  Captain). If the player doesn't dial it, Goldie does the whole safe:
  > **GOLDIE:** Hello, beautiful. *(to the safe)* Harrowgate Number Nine. Double bolt. Drill-proof. Oh, they've spent *money* on you. *(to everyone)* Stand back. Further. *(Cash steps back.)* Further than that. *(Cash is in the parlour car.)* You've done this before. *(beat)* Thirty seconds.

**[BOOM. The safe door hangs. Inside: canvas sacks stamped H.T. CONVENTION PURSE. Gold coin. And on the
top shelf, a heavy maroon leather portfolio, gilt-stamped: PLAN OF CONSOLIDATION. PHASE TWO. FOR
REGISTRY AT THE GRAND CONTINENTAL RAILWAY CONVENTION.]**

**[THE CAPTAIN climbs into the car. She sees the portfolio. She doesn't touch the gold. She picks up the
portfolio with both hands, the way you'd pick up something that might be heavier than it looks. It is.]**

> **CAPTAIN:** *(very quietly)* There you are.
> **GOLDIE:** *(filling sacks, cheerfully)* Captain? Gold? There's quite a lot of gold.
> **CAPTAIN:** *(not looking up from the portfolio)* Take it all, Goldie. Every coin. *(beat)* Leave them a receipt.

- Everything in the safe goes into sacks, unexamined (the invitation at the bottom is found in
  `ch3_receipts`).

### 11. The getaway
- **Ironside reinforcements**: a four-man inspection handcar with two riflemen aboard comes up the spur from the switch, and mounted Ironside on the landing road.
  Nell's Shay arrives round the logging loop and sits across the spur behind the Comet's rear, blocking the
  handcar.
  > **NELL:** *(leaning out of the Shay's cab, triumphant)* She's not going anywhere! She's *ours*!
- **If `promised_nell_comet`:** Objective (optional, 15 s): **Let Nell drive the Comet.** Cash holds the
  landing while Nell climbs into the Comet's cab (Engineer Ambler and Fireman Pellow have their hands up and
  are sitting on the coal). She doesn't drive. She can't; it's against the buffer. She puts both hands on the
  regulator. She pulls the whistle cord once. The Comet's whistle, deep, gold, enormous, goes out across
  the whole of the Whisperpines.
  > **NELL:** *(eyes closed)* Don't talk to me.
  > **AMBLER:** *(from the coal, after a respectful pause)* ...She's got a lovely tone, hasn't she.
  > **NELL:** *(opening her eyes, wet)* She's got a *voice*.
- **Ride out.** Load the sacks on the horses; mounted escape through the fog-filled forest (2.5 km) to
  break line of sight with the Ironside riders, then a roundabout route to Sawdust Hollow (systems:
  wanted escape, Ironside pursuit profile). Lettie rejoins on the ridge trail. Clementine (if aboard)
  peels off with her cut at the first fork: "Same time next robbery, darling."
- **Gang barks (ride):**
  - **GOLDIE:** "Did you hear it? Did everyone hear the bang? That was a *medium* bang."
  - **HOB:** *(to his horse, softly)* "Steady, friend. We're rich this morning. Don't tell anybody."
  - **LETTIE:** "Sixty-eight. You?" / **CASH:** "Sixty." / **LETTIE:** "*Sixty*? You were on the *roof*. They were *right there*."
  - **PRATT** (still in purple): "*Dominus vobiscum!*" / **HEN:** "Take the hat off, Scholar. It's tall."
  - **CAPTAIN** (riding beside Cash, the portfolio inside her coat): "We did it, Cash." *(beat)* "We actually did it."

**[CUTSCENE. The forest. Dawn finally breaking above the fog, the firs lit gold at the tops. The gang
rides in a line down a game trail. CASH, at the back, stops Biscuit on a rise and looks back. Through a
gap in the trees, far off, the Gilded Comet sits at the end of the spur in the clearing, maroon and gilt
and still. In the parlour car window, very small, a little boy in a sailor suit is eating a sole.]**

**[CASH turns Biscuit and follows the others. He's smiling. For once it isn't complicated.]**

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash fails to jump to the Comet in the Narrows (both boarding windows missed) | Fail: "The Comet was on time. You weren't." Restart at Objective 1. |
| Cash falls from the trestle | Fail: "Widowmaker. It's in the name." Restart at Objective 4. |
| Cash is Plunketted by Mabel's brigade during the uncoupling | Plunketted (Courtesy variant: the car is at the bottom of the trestle grade, stopped; escape lands you in the Hush Creek gorge with a long climb back). Mission restarts at Objective 8 after the escape; no other loss. |
| A passenger is killed by Cash | Fail: "We rob the railroad. Not the people riding it." Restart at last checkpoint. |
| Thornton is shot | Fail: "Nobody shoots Garrick. Not even the war managed it." Restart at last checkpoint. |
| Cash downed | Standard. Checkpoints at Objectives 1, 2, 4, 6, 8, 10, 11. |

## Optional and ambient lines
- **ELLSWORTH HATTERLEY** (if the player passes again): "Are we still being robbed? Fanny wants to know if
  there's a *second* robbery. We'd stay up."
- **The bald DELEGATE** (hairnet): "I shall write to the Board!" / *(if Cash says "Which member?")* "All of
  them!" / **CASH:** "Ogilvy won't read it." / **DELEGATE:** "...How do you *know* that?"
- **QUARLE** (if Cash returns to the library car): "Speed and faithfulness. *(sniffing)* At least one of
  you was raised properly."
- **HAMNET** (if Cash returns): "I've hidden the fish knife. In case you need it later. For robbing."
- **CASH** (alone on the roof, idle in a fog bank): "Is it stealing if— *(a bullet whines past)* —Later.
  Think about it on the *way down*."
- **IRONSIDE** (strongroom): "He's got an *umbrella*!" / "Why's he got an *umbrella*?"
- **CASH** (if the player opens Pomfrey's umbrella on the roof): it slows his fall if he goes off the
  edge *once* (a single save; it turns inside out and is ruined). **CASH:** "*(hanging under it, drifting
  down to the next bent)* ...Thank you, Pomfrey."
- **BLANKENSHIP** (only if `ch3_the_walkout` is complete; hiding under a corner table in the observation car,
  behind the tablecloth, found if the player searches the car): "*(from under the table)* I'm not here. *(beat)* Three dollars and forty
  cents, I *know*. I *know*. I've been thinking about it all week." *(If Cash leaves him: no effect. If Cash
  takes his wallet: $60, honor 0. Blankenship doesn't resist; he's been expecting it.)*
- **NATE PELLOW** (the Comet's fireman, sitting on the coal beside Ambler, hands up): "I'd like it noted I kept
  her hot the whole way. Wrong road and all. *(beat)* Was that a woman driving that Shay alongside? Tell her she
  held a lovely speed. Steady as a clock."
- **AMBLER** (hands up, if spoken to): "Eleven years I've driven her. Never took the wrong road once. *(beat)*
  Who was it threw that switch? Tell her that was beautifully done."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Kedgeree (Habit Check refined) | -5 | |
| Pearls: decline / gracious / rough | -2 / -2 / +1 | +5 / -2 / -3 |
| Rehearsed-toff bluff (if used) | -2 | |
| Angle cocks named aloud (Habit Check refined) | -2 | |
| Dialling 3-11-18 on the strongroom safe (if `knew_ht_combination`), witnessed by Goldie and the Captain | -2 | |
| Timber baron: $3.40 / watch / paper | 0 / -2 / 0 | +10 / 0 / +1 |
| Speed and faithfulness (Habit Check refined) | -5 | |
| Portrait: turn / shoot / cope / freeze / gang got there first | 0 / -5 / +2 / -5 / -20 | 0 / -1 / 0 / 0 / 0 |
| Sole: decline / eat / tip | 0 / -10 (or -2 if Pratt not present) / -2 | 0 / 0 / +1 |
| Untouched passenger valuables (systemic, cap) | | up to +5 |
| Killing a passenger | | fail |

## Rewards
- **$8,450** in gold coin to the camp ledger (the Convention purse). Cash's share is set by Virgil in
  `ch3_receipts`.
- The **Consolidation portfolio** (story item; the Captain keeps it).
- If `bergquist_cheque`: a cheque for $6,000 delivered to Ragna Bergquist (epilogue mention; Splinter
  ambient changes: a new safety-line rack at Camp Nine with a small brass plate).
- **Pomfrey's umbrella** (one-use fall-saver; a Cover item if carried into camp: "Where'd you get an
  *umbrella*? Who has an umbrella?" -2).
- Collectibles: the Comet's breakfast menu (*"Kedgeree. Grilled Sole, if Chef Likes You."*); Wren's
  Itinerary, page 11 (found in the parlour car piano bench: *"3:43 Comet enters the Narrows. 3:44 Mr. H.
  boards from a logging engine. Remarkable. 3:51 Uncoupling. 3:51 Pomfrey: umbrella. 3:52 Wrong road, as
  advised. Do send Mrs. Tuttle's quartet a hot drink."*); a Comet ticket stub (Clementine's, if aboard).
- Ballad of Cash Calloway, verse 3 (sung in `ch3_receipts`).

## Notes for builders
- **Physics and timing.** Comet in the Narrows: 9 m/s; Shay matched at 9 m/s on the falling grade (Shay
  gear ratio limits it to ~10 m/s; it cannot pass). Boarding gap 3 m horizontal, 0.4 m vertical (the log
  bunk sits lower than the dining car roof; the player jumps up and across). On the trestle: 3 m/s,
  ~200 s for 611 m, rubber-banded so that Objectives 4 to 8 (roof, library, parlour, sole, uncoupling) fill the
  crossing and the Courtesy parts just before the north end; if the player dawdles the train slows on the
  grade, if they rush it holds speed. On the spur: decelerating from 3 to 0 over ~0.6 km of climb (free roll plus
  Ambler's brakes; tune so the parlour and strongroom fights happen while the train is crawling, then
  stopped).
- **Air brake.** Model the 1890s automatic air brake: both halves brake when the hose parts unless both
  angle cocks are closed first. The rear section's brakes stay charged after a clean cut, so it does not
  run away; on the 1% grade it slows to a stop then rolls back slowly until Pomfrey's handbrake holds it.
  This is a real mechanical rule players can learn and reuse in free-roam train robberies (uncoupling
  pursuers' cars).
- **Fog** is a pulsing volumetric density, not a static wall. Lettie's rifle support is gated to clear
  spells, which teaches players to time their pushes to them.
- **Thornton** is invulnerable to stray fire (he is not invulnerable to deliberate fire: that is the fail
  state). He always arrives one car behind Cash. He never runs.
- **Each car is its own arena** with a distinct cover set: flippable tables (dining), wicker and a glass cupola (observation), shelves and ladders (library), the
  piano and plush (parlour), plate partition (strongroom), and the Courtesy's lace and dove-grey upholstery, seen only from outside
  (it is reserved for the Plunketted loop). Reuse these car interiors for free-roam
  express robberies on the H.T. network.
- The portrait asset is reused: Chapter 5 trial, Chapter 7 Harrowgate offices (`ch7_mother`). Keep the
  face consistent with Cash's own blocky face, slightly younger, with better hair.
- **Ballad continuity:** `joke_ballad_03` ("he turned a man's portrait to face to the wall") is sung in
  `ch3_receipts` regardless of which portrait option was chosen. The twins weren't there. Amos insists they
  heard it from Pratt. Pratt insists he said "shot". Nobody listens to Pratt.

