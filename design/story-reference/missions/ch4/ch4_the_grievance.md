# ch4_the_grievance: Nine Grievances

| Field | Value |
|---|---|
| Chapter | 4, mission 3 of 14 (new; slots after `ch4_pickaxe`, before `ch4_snow_tracks`) |
| Giver | Deacon (from his pallet by the mill stove) |
| Start | Pickaxe Miners' Benevolent Hall (the old lamp room at the foot of the Glory Hole incline) |
| Prerequisites | `ch4_pickaxe` |
| Unlocks | `ch4_snow_tracks`. Sets `miners_trust` (used by `ch4_dividend_day`). |
| Gang present | Lettie (sent with Cash). Deacon gives the errand from his pallet at camp. |
| Teaches | **brawling** in a crowd (fists, holds, improvised weapons; no guns drawn in a town hall), **stealth** in an industrial building, a **weigh-scale inspection** minigame, a choice with consequences for later chapters |
| Length | 18 to 22 minutes |
| Reason to exist | The miners' grievance is real and is played straight. It is where Cash finds out, in public, that he personally owns part of the thing that is hurting these people. It also answers half the chapter question: the miners are people he can trust underground, if he earns it. |
| Best laugh | Lettie: "You can't count change." Cash: "I can count theft." |

**Tone note for builders and actors.** This is the chapter's "one real feeling" beat (bible 2.2).
The grievances, the names, and Mrs. Durrow are played completely straight. The comedy lives around
the meeting, not inside it.

---

## Part 1: The errand

**[INT. FROSTBITE RIDGE MILL, morning. DEACON is propped up on flour sacks by the stove, grey but
lucid. Cash brings him coffee. Lettie is cleaning her rifle on an upturned ore bucket.]**

> **DEACON:** Doctor in Pickaxe says I'll keep. Charged the Captain four dollars to say it.
> **CASH:** Virgil will be pleased.
> **DEACON:** Virgil said we were four dollars short before we paid him. *(beat)* While I was down there, I saw a notice. Miners meeting tonight. Benevolent Hall. "To hear grievances."
> **CASH:** Not our fight.
> **DEACON:** I laid track twenty years, son. Every year somebody held a meeting to hear grievances. Nobody ever came to hear them but us. *(holding his eyes)* Go and hear them. Somebody should, who isn't paid to.
> **LETTIE:** *(not looking up)* I'll go. He'll only stand at the back looking tragic.
> **CASH:** I don't look tragic.
> **LETTIE:** You look tragic at breakfast.

---

## Part 2: The hall

### 1. Ride to Pickaxe
- 2.5 km down the switchback from the ridge, into town at dusk. Pickaxe is built up the mountainside in
  terraces; every street is a staircase. Motto on the town-line board: *"Down's the only direction we
  know."*
- Ride chatter:
> **LETTIE:** You ever been down a mine?
> **CASH:** No.
> **LETTIE:** Me neither. Pa said it was where they put men who couldn't afford to be farmers. *(beat)* Pa couldn't afford to be a farmer either.

### 2. Enter the Benevolent Hall
**[INT. BENEVOLENT HALL. The old lamp room: rows of brass hooks on the walls where a thousand safety
lamps used to hang. A hundred miners on benches, still black from shift, lamps on their hats. A
coal-oil stove. At the front, a trestle table, and behind it ISAAC THRALE, 55, a driller with a
broken nose and a careful way of talking, as if each word costs him a day's pay.]**

- Cash and Lettie find a place at the back. `[HABIT CHECK: refined (remove hat and wait to be seated) / rough (lean on the wall with your hat on, like everyone else) | -2, witness: chr_lettie]`
> If **refined**: **LETTIE:** *(leaning in)* Nobody's going to seat you. It's not a church.
> **CASH:** Felt like one.
> **LETTIE:** *(looking around at the hooks, the black faces)* ...Yeah. It does a bit.

> **ISAAC:** Brothers. Sisters. I'll be short, 'cause the shift bell's at five. We wrote to the company. Again. *(holding up a letter)* The company wrote back. *(reading)* "The company has received your correspondence and refers you to the company." *(He puts it down.)* So we'll read our list one more time. Out loud. So somebody hears it, even if it's just us.

### 3. The grievances (no player input; camera on the room)
Isaac reads. After each, a miner on a bench says "Heard." It goes quiet and steady, like a liturgy.
**Play it straight. No reaction gags.**

> **ISAAC:** One. We are docked for the lamp oil we burn to see by.
> **MINERS:** Heard.
> **ISAAC:** Two. We are docked for the ride down in the cage, and the ride up.
> **MINERS:** Heard.
> **ISAAC:** Three. We are paid by the ton and weighed on the company's scale, which no man of ours is let near.
> **MINERS:** Heard.
> **ISAAC:** Four. The fan on the Seventh Level is stopped Sundays to save coal. Men work the Seventh on Sundays.
> **MINERS:** Heard.
> **ISAAC:** Five. Timber is short in the lower workings. We have asked for timber four times.
> **MINERS:** Heard.
> **ISAAC:** Six. Wages come a week late and the store gives credit at a quarter on the dollar.
> **MINERS:** Heard.
> **ISAAC:** Seven. There is no doctor below the Fourth Level.
> **MINERS:** Heard.
> **ISAAC:** Eight. When a man is hurt, his pay stops the hour he is carried up.
> **MINERS:** Heard.
> **ISAAC:** Nine. *(He doesn't read nine. He looks to the side of the room.)* Nora.

**[MRS. NORA DURROW, 40s, stands, holding a ledger bound in oilcloth: the Book of the Mountain. She
reads names. Eleven names. One of them is Thomas Durrow. She reads that one in exactly the same voice
as the others. She closes the book and sits.]**

> **ISAAC:** Nine. Them.
> **MINERS:** *(quietly)* Heard.

**[Hold on CASH. Then on LETTIE, who is looking at Cash, not at the front.]**

- Isaac pins a company notice on the board: a printed card announcing a new deduction, "for the
  maintenance of the company's goodwill". At the foot, a printed line: *Hollerhorn Consolidated Mining
  Co., operating the Glory Hole. A Harrowgate Transcontinental concern.*
- Prompt: `[READ NOTICE]`. Cash reads it. The camera pushes slowly in on his face.

> **CASH:** *(low, almost to himself)* Hollerhorn Consolidated. Preferred stock. Four and a half percent. *(beat)* Twelve percent of the common is held in trust for—
> **[He stops.]**
> **LETTIE:** For who?

```choice
id: ch4_the_grievance.trust
prompt: "LETTIE: Held in trust for who?"
witnesses: [chr_lettie]
timer_s: 6
default: c
options:
  - key: a
    label: "Some rich brat."
    tag: half_truth
    line: "CASH: Some rich brat back east who's never been down a hole in his life."
    reply:
      - "LETTIE: (looking at the notice) I'd like to drop him down one."
      - "CASH: (quietly) So would I."
    effects: {cover: 5}
  - key: b
    label: "Read it in the paper."
    tag: blame
    line: "CASH: It's in the Clarion. Financial page. Pratt reads it out at camp for the long words."
    reply:
      - "LETTIE: Pratt reads the financial page."
      - "CASH: For the long words."
      - "LETTIE: (unconvinced, but not suspicious; it's Cash) Huh."
    effects: {cover: 2, loyalty: {chr_pratt: -1}}
  - key: c
    label: "[Say nothing.]"
    tag: deflect
    line: "(CASH says nothing. He takes the notice off the board, folds it in four, and puts it in his breast pocket, over his heart.)"
    reply:
      - "LETTIE: (after a while) You're doing the face."
      - "CASH: What face?"
      - "LETTIE: The one where you've found out the world's bad and you're taking it personally."
    effects: {}
```
- Lettie never becomes suspicious (bible 6.1). Her barks lampshade it for the rest of the chapter: "He
  knows what a preferred stock is. He doesn't own socks."

---

## Part 3: The company calls

**[The doors bang open. Cold air. Six men in grey coats with iron badges: IRONSIDE, on loan to the
mining company. Behind them, in a fur-collared coat, SUPERINTENDENT AURELIAN LYLE-RANSOME, 50,
gloves, a cane, and the expression of a man arriving at a smell. His Ironside sergeant is GAULT,
square and grey as a cinder block.]**

> **LYLE-RANSOME:** This is an unlicensed assembly on company ground.
> **ISAAC:** The hall's ours. We bought it with docked lamp oil.
> **LYLE-RANSOME:** The *ground* is ours. You are standing on a very small piece of the company, Mr. Thrale, and it would like you to stop. *(to Gault)* Sergeant. Clear it. Gently. The newspapers are in town.
> **GAULT:** Nobody draws. Company orders. *(taking off his coat; underneath, forearms like hams)* Fists.
> **LETTIE:** *(to Cash, flexing her fingers)* Fists. I can do fists.

### 4. The brawl (melee tutorial)
- **Mechanic.** Guns are holstered and locked (prompt: *Drawing a gun in a crowd of miners: they'll
  scatter, the Marshal will hear, and Mrs. Durrow will be trampled. Use your hands.*). Brawl controls:
  jab, haymaker, block, grab, throw. Improvised weapons: benches, lamp hooks, a coal scuttle.
- **Objectives:** Six Ironside. Keep Mrs. Durrow and the Book of the Mountain safe (an Ironside man
  grabs for it midway: escort beat; if he gets it, chase him through the hall and take it back).
  Miners fight too (allies; they will grab Ironside men the player has staggered).
- **Habit in combat.** Cash fights like a man who was taught boxing by a gentleman.
  `[HABIT CHECK: refined (square up in a correct pugilist's stance, left lead, chin tucked) / rough (just hit him with a bench) | -2, witness: chr_lettie]`
  > If **refined**: **LETTIE** *(decking a man with a lamp hook)*: You box like a picture in a book!
  > **CASH:** It's a good book!
- **Gault** is a mini-boss: grabs and throws; can be staggered by a bench to the back of the knees.
  When he's down, Lyle-Ransome steps over him, unbothered.

> **LYLE-RANSOME:** *(to Isaac, putting on his gloves)* The scales are correct, the deductions are lawful, and the company is a family, Mr. Thrale. Families have rules. *(He looks, briefly, at Cash, and frowns as if at a familiar word he can't spell.)* Have we met?
> **CASH:** *(through a split lip)* I'd remember the coat.
> **LYLE-RANSOME:** Yes. It *is* memorable. *(leaving)* Sergeant. Up.

---

## Part 4: The weigh-house

**[EXT. PICKAXE, night. ISAAC, CASH and LETTIE in a doorway across from the company weigh-house,
a squat stone building where every ore car is weighed before it goes down to the mill.]**

> **ISAAC:** Three's the one we can prove, if anybody could get near the beam. The rest's just men saying so. Men saying so isn't worth much in a court. Ore is.
> **CASH:** Then we get near the beam.

### 5. Into the weigh-house (stealth)
- Two Ironside on the door, one inside. Approach over the roof via the tram trestle; drop in through a
  skylight. Lantern light cones; snow muffles footsteps (stealth bonus). Takedowns are non-lethal holds.
- **Weigh-scale minigame.** A beam scale with sliding poises and a test weight (a cast-iron block
  stamped 100 LB, H.T. inspected). Cash places the test weight, reads the beam, and checks the
  counterpoise. The poise has been drilled and filled with lead on the underside.
> **CASH:** *(reading the beam; instantly)* Eighty-seven and a half. They're short-weighing by one in eight. Twelve and a half percent on every car.
> **LETTIE:** *(staring)* You can't count change.
> **CASH:** I can count theft.
> **LETTIE:** *(beat)* ...That's a good line. Did you get that off the twins?
> **CASH:** I'll let them have it.

```choice
id: ch4_the_grievance.scale
prompt: "(The crooked poise is in Cash's hand. Footsteps on the stairs: the third guard.)"
witnesses: [chr_lettie]
timer_s: 8
default: b
options:
  - key: a
    label: "Take it as evidence."
    tag: kind
    line: "(CASH pockets the drilled poise. LETTIE drops the guard with the butt of her rifle on the landing.)"
    reply:
      - "ISAAC: (outside, turning it in his hands under a lamp, very quietly) Twelve years. Twelve years we said so. (He looks up.) Now it's not men saying so."
    effects: {honor: 5, flags_set: [scale_evidence]}
  - key: b
    label: "Fix the scale."
    tag: refined
    line: "(CASH unscrews the poise, shaves the lead plug out with his knife, rebalances it against the test weight in four quick movements, and screws it back.)"
    reply:
      - "LETTIE: (watching his hands) Where'd you learn to balance a scale?"
      - "CASH: (wiping the knife) Grocer's boy. Back east."
      - "LETTIE: You said your pa was in transport."
      - "CASH: He transported groceries."
      - "ISAAC: (later, outside) They'll weigh true tomorrow and not know why. (beat) Somebody'll find out in a week. A week's pay is a week's pay."
    effects: {honor: 3, cover: -2, flags_set: [scale_fixed]}
  - key: c
    label: "Rob the float."
    tag: rough
    line: "(CASH kicks open the cash box under the counter: the weigh-house float, $140 in notes for paying off the tram men.)"
    reply:
      - "LETTIE: That's the company's money."
      - "CASH: It's the miners' eighth. Some of it."
      - "ISAAC: (outside, holding the notes like they might be hot) I'll see it to the widows. (beat) They'll say we stole it."
      - "CASH: They'll say that anyway."
    effects: {honor: 2, money_usd: 0, flags_set: [float_to_widows]}
```

### 6. Get out
- The third guard (if not handled) raises a shout; escape across the tram trestle in the dark while
  Ironside fire from the street (first gunfire of the mission; guns unlock as soon as you're outside).
  Short chase down the staircase streets to the hall. Gault, limping, takes potshots and misses on
  account of the bench.

---

## Part 5: Who owns it

**[INT. BENEVOLENT HALL, near midnight. Empty benches. Mrs. Durrow is mending the oilcloth on the
Book. Isaac pours three cups of coffee that is mostly hot water.]**

> **ISAAC:** We write to the company. The company writes back "the company". *(to Cash)* You read that card like you knew it. So I'll ask you. Who owns this mine, really? Who do I write to?

```choice
id: ch4_the_grievance.who_owns
prompt: "ISAAC: Who owns this mine, really? Who do I write to?"
witnesses: [chr_lettie]
options:
  - key: a
    label: "The Harrowgates."
    tag: half_truth
    line: "CASH: The Harrowgates. The railroad. Write to Grand Terminus. They won't read it."
    reply:
      - "ISAAC: (nodding slowly) Then I'll write it bigger."
      - "LETTIE: (dark) Write it on a train. We'll deliver it."
    effects: {cover: 2, flags_set: [miners_trust]}
  - key: b
    label: "Shareholders who don't know."
    tag: half_truth
    line: "CASH: Shareholders. Some of them don't even know what they own. (beat) Some of them ran away so they wouldn't have to know."
    reply:
      - "ISAAC: (looking at him a long time) Then somebody ought to tell 'em."
      - "MRS. DURROW: (not looking up from the Book) Somebody just did."
      - "LETTIE: (frowning, gently) That's very specific, Cash."
      - "CASH: I read a lot of financial pages."
    effects: {cover: -5, honor: 3, flags_set: [miners_trust, durrow_noticed]}
  - key: c
    label: "Write to me."
    tag: kind
    line: "CASH: Don't write. Send for us. The Grim Particulars. Frostbite Ridge. We'll hear you."
    reply:
      - "ISAAC: (a short laugh, the first of the night) Outlaws. (beat) Outlaws came to the meeting. Company didn't."
      - "MRS. DURROW: Heard."
    effects: {honor: 2, loyalty: {chr_lettie: 1}, flags_set: [miners_trust, miners_send_for_us]}
```

**[Mrs. Durrow closes the Book and holds it out to Cash, open at the back page, which is blank, with
a pencil.]**

> **MRS. DURROW:** Visitors sign. So there's a record somebody came.

`[HABIT CHECK: refined (sign a full name in copperplate, three initials and all) / rough (make your mark: an X) | -5, witness: chr_lettie]`
> If **refined**: **[The pencil writes "C. P. H—" before Cash's hand stops. He turns the H into a
> scribble and writes "Cash" after it.]** **LETTIE:** *(reading upside down)* "C. P. Scribble Cash." **CASH:** Pen slipped. **MRS. DURROW:** *(closing the Book)* It's in now. It stays in.
> If **rough**: **[CASH makes a firm X.]** **LETTIE** signs her full name beside it, beautifully,
> without thinking, then sees him looking. **LETTIE:** *(flat)* Shut up. **CASH:** Didn't say a word.
> (A tiny glimpse of Lettie's own secret, bible: she hides that she writes beautifully. No Cover
> effect. Flag `lettie_handwriting_seen`.)

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash draws a gun inside the hall | Not a fail: the miners scatter, the Book is trampled (flag `book_damaged`), honor -5, and Isaac says, afterward: "You came to hear us and you brought the noise." `miners_trust` cannot be set this mission. |
| The Book of the Mountain is carried out of the hall by Ironside | Fail. Restart at Objective 4. |
| Cash is spotted three times in the weigh-house | The guards close the skylight; Lettie shoots the padlock off the back door instead. Loud exit; no fail. |
| Cash kills a guard | Honor -10. Isaac: "They'll hang a miner for that. Not you. A miner." (Intentional.) |

## Optional and ambient lines
- **MINER** (at the back, during the brawl): "Thirty years and the first time anyone threw a bench for us!"
- **MINER 2**: "That's my bench." **MINER**: "You'll get it back." **MINER 2**: "In *pieces*."
- **GAULT** (picking himself up): "Fists. I said fists. That was a bench."
- **LYLE-RANSOME** (to his clerk, leaving): "Note the tall one. He has an *expensive* jaw."
- **LETTIE** (riding home): "The Captain's going to hear about this and make it a Step." **CASH:** "Which one?" **LETTIE:** "A new one. Between two old ones. She'll call it a half."
- **DEACON** (at camp, when they return, if `miners_trust`): "Did they read it out?" **CASH:** "All nine." **DEACON:** *(nodding, eyes closed)* "Good. Good. Somebody heard."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: wait to be seated (refined) | -2 | |
| Trust: rich brat / Clarion / say nothing | +5 / +2 / 0 | |
| Habit Check: pugilist's stance (refined) | -2 | |
| Scale: evidence / fix / float | 0 / -2 / 0 | +5 / +3 / +2 |
| Who owns it: Harrowgates / shareholders / send for us | +2 / -5 / 0 | 0 / +3 / +2 |
| Habit Check: sign the Book (refined) | -5 | |
| Kill a guard | | -10 |

## Rewards
- $0 cash (deliberately). If `float_to_widows`, the widows' fund gets $140 and the Pickaxe general
  store starts giving Cash a 10% "friend of the hall" discount.
- **Lamp-room hook** (melee weapon, improvised, from the brawl).
- Flags: `miners_trust`, `scale_evidence` / `scale_fixed` / `float_to_widows`, `durrow_noticed`,
  `miners_send_for_us`, `lettie_handwriting_seen`.

## Notes for builders
- `scale_evidence` is an inventory item (the drilled poise) that can be handed to Marshal Bligh in
  Chapter 6 or 7 as a minor supporting exhibit alongside the Ledger. It changes no ending; it adds one
  line to Bligh's arrest speech: "Count thirty-one: short-weighing miners. With a drill."
- `miners_trust` is optional color for `ch4_glory_hole`: if set, a few miners' chalk marks ("THIS WAY
  OUT, FRIEND") appear on gallery walls along the escape route. It must never be required; the
  outlined mission plays identically without it.
- The grievance list and the names reading must not be skippable on first play. They are under
  90 seconds together.
- Lyle-Ransome's "Have we met?" is not a Cover event: no gang member hears his half-recognition. He
  recurs in `ch4_dividend_day`.

## New named characters
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_isaac` | Isaac Thrale | driller, chair of the Pickaxe miners' committee | Hollerhorn Mountains / Pickaxe, Benevolent Hall | Careful, spare; every word costs him a day's pay; never raises his voice | `ch4_the_grievance` |
| `chr_nora` | Mrs. Nora Durrow | miner's widow; keeps the Book of the Mountain (names of the dead, and visitors) | Pickaxe, Benevolent Hall | Even, unhurried; reads every name in the same voice; says "Heard." | `ch4_the_grievance` |
| `chr_aurelian` | Superintendent Aurelian Lyle-Ransome | superintendent, Hollerhorn Consolidated Mining Co. (an H.T. concern) | Pickaxe / Glory Hole | Fur collar, cane, arrives at every room as if at a smell; interested only in what the board approved | `ch4_the_grievance` |
| `chr_gault` | Sergeant Gault | Ironside sergeant on loan to the mining company; recurring Ch4 heavy | Pickaxe and the Hollerhorns | Cinder-block, forearms like hams; keeps a grudge list of the furniture Cash has hit him with | `ch4_the_grievance` |
