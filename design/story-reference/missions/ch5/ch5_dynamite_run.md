# ch5_dynamite_run: Dynamite Run

| Field | Value |
|---|---|
| Chapter | 5, outline mission 6 of 8 |
| Giver | Goldie |
| Start | Goldie's powder tent, Mild Peril; job at Red Shelf Quarry, 11 km north-west of Last Resort |
| Prerequisites | `ch5_high_noon_ish` |
| Unlocks | `ch5_one_last_job` (briefing available at the map rock) |
| Gang on the job | Goldie, Virgil, Cash; Hen on the quarry rim as lookout |
| Teaches / showcases | quarry gunfight on stepped terraces (explosive hazards), the **careful-driving** wagon mission (cargo Stability meter), tailing (optional) |
| Length | 18 to 25 minutes |
| Reason to exist | Virgil volunteers for the first time in recorded history, reads the newspaper out loud at Cash, and rides off to telegraph a sister he doesn't have. The player can watch it happen and is powerless to stop it. Meanwhile, Goldie is having the best day of her life. |
| Best laugh | Goldie: "Virgil hasn't got a sister. Virgil hasn't got a mother. I think Virgil was assembled." |

## Location: Red Shelf Quarry
An open-cut quarry in red sandstone, five terraces deep, each 8 m high, linked by ramps and ladders.
A steam crane on the top shelf, ore carts on rails along each terrace, a stamp-roofed office, and on
the lowest shelf, behind a blast wall, the **powder magazine**: a stone hut with an iron door painted
DANGER — POWDER — NO SMOKING — NO SINGING (a quarryman sang once; nobody talks about it). The quarry
belongs to the Red Shelf Stone Company, a subsidiary of Harrowgate Transcontinental (the H.T. crest on
the office door). Foreman: **Bertha Kranick**. Road out: 6 km of washboard track to the Last Resort road.

---

## Briefing (cutscene)

**[Morning. Goldie's powder tent, pitched as far from the fire as the canyon allows. Inside, on a
blanket: Wick's two crates of very old dynamite from the Vault. The sticks are beaded with oily
sweat. GOLDIE is looking at them the way a doctor looks at a patient who should be dead.]**

> **GOLDIE:** These are sweating. Sweating's bad. Sweating's the dynamite telling you it's had enough of being dynamite and would like to be something else, *suddenly*.
> **CASH:** Can we use them?
> **GOLDIE:** We can use them to make a new canyon. *(She covers them very gently with a blanket, like a sleeping baby.)* I need fresh blasting powder for the vault floor. Black powder. Six kegs. Red Shelf Quarry's got a magazine full of it.
> **CAPTAIN:** *(at the tent flap)* Take Cash. Take Hen for the rim.
> **VIRGIL:** *(from behind her)* I'll go.

**[Silence. Everyone turns. VIRGIL stands with his ledger under his arm. If `cave_saved == 'hob_pip'`,
the gold-nibbed pen is in his breast pocket.]**

> **CAPTAIN:** You'll go.
> **VIRGIL:** Somebody should count the kegs. Goldie overestimates.
> **GOLDIE:** I *never* overestimate. I *optimistically* estimate.
> **CAPTAIN:** Virgil, you've never volunteered for anything. You didn't volunteer to be *born*.
> **VIRGIL:** *(flatly)* Then it's time I started.
> **HEN:** *(passing behind him, to nobody)* Man volunteers when he's already decided.

---

## Objectives

### 1. Ride to Red Shelf
- Group ride, 11 km, three riders and an empty powder wagon (Goldie drives; Cash and Virgil ride).
- Ambient on the ride: Virgil has bought a newspaper in Last Resort. He reads it aloud. He has never
  read anything aloud before.

> **VIRGIL:** *(reading)* "*Terminus Clarion.* Is the Heir Dead, Mad, or Merely Indisposed? A *Clarion* Investigation, part fifteen."
> **GOLDIE:** Fifteen! They've been investigating him longer than we've been robbing them.
> **VIRGIL:** "Mr. Cornelius Phineas Harrowgate the Fourth. Thirty years of age. Tall. Last seen, it is said, astride a mare of remarkable golden coat." *(He looks, without moving his head, at Biscuit, who is muddy.)* "Said by former household staff to speak French to horses."
> **CASH:** *(to Biscuit, involuntarily)* Doucement.
> **VIRGIL:** *(not looking up)* What was that?
> **CASH:** Sneezed.

```choice
id: ch5_dynamite_run.the_clarion
prompt: "VIRGIL: (reading) 'His initials, C.P.H., are engraved on a revolver he took with him.'"
witnesses: [chr_virgil, chr_goldie]
options:
  - key: a
    label: "\"Let's see that.\""
    tag: half_truth
    line: "CASH: Let's see that. (He takes the paper and reads it, frowning, like a man reading about a stranger.) Says here he's handsome."
    reply:
      - "GOLDIE: (laughing) Well, that's not you, then."
      - "VIRGIL: (taking the paper back, folding it in quarters with care) No. Not handsome. (beat) Tall, though."
    effects: {cover: 2}
  - key: b
    label: "Show him your revolver."
    tag: rough
    line: "(CASH draws, spins the revolver, and holds out the grip to Virgil. Where a crest once was, the metal has been filed flat.)"
    reply:
      - "CASH: No initials. See?"
      - "VIRGIL: (looking at the filed patch for a long time) No. (He hands it back.) Somebody filed something off, though."
      - "CASH: Previous owner."
      - "VIRGIL: Mm. Him again. That previous owner. He's had a lot of nice things."
    effects: {cover: -2, flags_set: [virgil_saw_filed_crest]}
  - key: c
    label: "\"Read the sports page.\""
    tag: deflect
    line: "CASH: Is there a sports page? Read the sports page."
    reply:
      - "VIRGIL: (turning a page) 'Lady Pennywhistle's pug Gawain unwell in a hat.'"
      - "GOLDIE: Poor Gawain."
      - "VIRGIL: (folding it away, looking at Cash) You didn't want to hear the end of that article."
      - "CASH: I don't like endings."
      - "VIRGIL: (writing something in his ledger) Everybody likes endings. That's what makes them endings."
    effects: {cover: 0}
```

### 2. Goldie's chemistry
**[Halfway. A dry wash. GOLDIE talks, as she always talks on the way to a job, about the thing she
loves.]**

> **GOLDIE:** Black powder's an old lady. Saltpetre, charcoal, sulphur. Seventy-five, fifteen, ten. You light her, she doesn't go bang straight off, she *deflagrates*. She burns fast and hot and gets very cross in a small space. That's the trick. Make her cross in a small space.
> **CASH:** Because the reaction's—

`[HABIT CHECK: refined ("—exothermic. The oxidiser supplies its own oxygen, so it doesn't need air.") / rough ("—because it's angry.") | -5, witnesses chr_goldie, chr_virgil]`
> If refined: **GOLDIE:** *(nearly falling off the wagon box)* EXOTHERMIC. You said EXOTHERMIC. Nobody says exothermic. Cash. Where'd you learn exothermic? **CASH:** "...A fella in a mine." **GOLDIE:** *(eyes shining)* Which fella? I want to marry him. **VIRGIL:** *(quietly, writing)* "Exothermic." *(Flag: `virgil_suspects_plus`.)*
> If rough: **GOLDIE:** "*Angry*. That's right. You've got the feeling of it. The feeling's the main thing. *(beat)* The *science* is also the main thing."

### 3. The quarry
**[Red Shelf Quarry from the rim. Five red terraces like a giant's staircase. Steam crane, carts,
quarrymen in dusty shirts. At the bottom, the magazine. HEN is already on the rim, lying flat with a
spyglass. She has been there an hour.]**

> **HEN:** Twelve quarrymen. Four company bulls with rifles. Foreman's a woman built like the crane. Magazine key's on her belt.
> **GOLDIE:** We'll need the key. I don't blow up powder magazines. I'm not an *animal*.

- **Approach (player choice, no choice block):**
  - **Quiet:** climb down the terraces by the ladders and crane chains during the lunch whistle (90 s
    window). Pick Bertha's pocket while she eats (pickpocket prompt). Load six kegs onto ore carts and
    roll them to the wagon by the lower ramp. Virgil "counts" (stands by the carts writing).
  - **Loud:** ride down the main ramp and take the magazine by force. Bertha fights with a sledge.
- **Bertha Kranick** (either route, when she spots them):
  > **BERTHA:** You touch my powder, I'll make a quarry out of you.
  > **CASH:** We only need six kegs.
  > **BERTHA:** It's company powder. *(spitting)* Harrowgate company. *(beat)* How much were you going to take, six?
  > **CASH:** Six.
  > **BERTHA:** *(looking at the H.T. crest on her own office door, then back at Cash)* ...Take eight. Hit me first so it looks right.
  - (Quiet route: this exchange happens only if the pickpocket fails. Loud route: it happens when she's
    disarmed. Either way, if the player takes eight kegs, Bertha's company bulls still fight: they're
    "on a bonus".)
  - `[HABIT CHECK: refined ("Madam, I'm very sorry for the inconvenience.") / rough (hit her, gently, as asked) | -2, witnesses chr_goldie, chr_virgil]`
  > If refined: **BERTHA:** "*Madam*." *(beat)* "Now I've *got* to hit *you*." *(She does. Not hard.)*

### 4. Virgil rides off
**[The kegs are loaded. The wagon is ready. VIRGIL mounts up, closes his ledger, and turns his horse
toward the road to Last Resort.]**

> **VIRGIL:** I'm going to telegraph my sister.
> **CASH:** Now?
> **VIRGIL:** She worries.
> **CASH:** In the middle of a robbery?
> **VIRGIL:** She worries *particularly* in the middle of a robbery. *(He rides away at a trot, upright, the ledger under his arm.)*

**[GOLDIE watches him go, holding a keg of powder like a baby.]**

> **GOLDIE:** Virgil hasn't got a sister. Virgil hasn't got a mother. *(beat)* I think Virgil was assembled.

**[Up on the terraces, a whistle. The company bulls have seen the open magazine. Rifles.]**

```choice
id: ch5_dynamite_run.virgils_sister
prompt: "GOLDIE: I think Virgil was assembled."
witnesses: [chr_goldie, chr_hen]
timer_s: 8
default: a
options:
  - key: a
    label: "Let him go."
    line: "CASH: Let him go. We've got a wagon to drive."
    reply:
      - "GOLDIE: (climbing onto the kegs) Drive like you love me. Drive like I'm made of eggs."
    effects: {flags_set: [virgil_let_go]}
  - key: b
    label: "Follow him."
    line: "CASH: Goldie. Take the reins. I'll catch you up."
    reply:
      - "GOLDIE: (horrified) ME drive? With POWDER? Cash, I'm the one who knows what it DOES."
      - "CASH: That's why you'll drive carefully."
      - "GOLDIE: (taking the reins) That's... actually very sound."
    effects: {flags_set: [followed_virgil]}
  - key: c
    label: "Signal Hen."
    line: "(CASH looks up at the rim and raises two fingers, then points them at Virgil's back. On the rim, HEN lowers her spyglass, nods once, and is gone.)"
    reply:
      - "GOLDIE: What was that?"
      - "CASH: Hen's going for a ride."
      - "GOLDIE: (looking at the road, then at Cash) You don't trust Virgil."
      - "CASH: I don't trust anybody with a sister."
    effects: {flags_set: [hen_tailed_virgil]}
```

### 5. Quarry gunfight
(Skipped in `followed_virgil` until Cash returns; Goldie and Hen hold the bulls off from cover.)
- Six company bulls on the terraces above, rifles; two on the steam crane. The wagon is on the lowest
  shelf. Fight up and out.
- **Hazards:** powder kegs on the terraces (red-banded; a hit = a big bang that knocks enemies flat
  and showers rock; too close to the wagon and the cargo **Stability** drops 20). The steam crane's
  bucket can be dropped on a terrace by shooting its chain.
  > **GOLDIE** *(crouched on the kegs, every time a keg explodes on a terrace)*: "That's not a big bang. You'll know a big bang."
  > **GOLDIE** *(if a stray shot hits the wagon)*: "DON'T SHOOT THE BABIES."
  > **BERTHA** *(ducking behind her office, to her own men)*: "Aim at the *sky*, you fools, I want my *bonus* and my *teeth*!"

### 6. The wagon (careful driving)
- Objective: **Drive the powder to the Last Resort road.** 6 km of washboard track, a dry creek
  crossing, a rockslide, and a narrow ledge.
- **Stability meter (0 to 100, starts 100).** Drops on: speed over 8 m/s on washboard (-1/s), hard
  turns (-5), hitting a rock or rut (-10 to -20), bullet hits on the wagon (-15). Recovers +2/s on
  smooth ground under 5 m/s. At 0: **the big bang** (fail).
  > **GOLDIE** *(as Stability falls, holding a keg to her chest and talking to it)*: "Shh. Shh. Shh. Nobody's angry. Nobody's in a small space. Shh."
- Pursuit: four company bulls on horseback. Goldie throws **little sticks** back from the wagon
  ("Little stick for the lock, big stick for the feelings. These are *little* sticks. These are
  *lock* sticks."). Cash drives; the player can switch to shooting from the box for 4 s at a time
  (the horses keep the line but Stability drops faster).
- Lose them at the dry creek: Goldie drops a little stick on the crossing behind the wagon. The bank
  collapses. The bulls stop on the far side.
  > **A BULL** *(across the gap)*: "WE'RE ON A BONUS!"
  > **GOLDIE** *(waving all eight fingers)*: "SO ARE WE!"

### 6b. Following Virgil (`followed_virgil`)
- Cash rides after Virgil to Last Resort (4 km), staying 100 m back (tailing rules: break line of
  sight to keep him from looking back; if he looks back and sees Cash, Virgil waves, tips his hat,
  and keeps going. Nothing changes. That's the horror of it).
- **Last Resort telegraph office.** A tiny clapboard office by the depot with one bench. Inside,
  through the window: **Miss Lorna Keyes**, operator, sixty, green eyeshade, joyful. Virgil hands her a
  written form and four silver dollars, exact.
- Prompt: `[LISTEN AT THE WINDOW]`. Lorna has a habit of reading every message back out loud before
  she sends it, because she's had so few. Through the glass:
  > **LORNA:** *(reading back, beaming)* "To T. H., Harrowgate Building, Grand Terminus. 'SAVINGS AND TRUST STOP THURSDAY STOP—'"
  > **[An ore wagon thunders past in the street between Cash and the window. Twelve mules. Chains.]**
  > **LORNA:** "'—STEAM—'" **[mules]** "'—RE YOUR KIND OFFER—'" **[mules]** "'—ALSO, AS TO—'" **[a mule brays at length directly beside Cash]** "'—C. P. H.—'" **[the wagon's last car]** "'—YOUR OBEDIENT SERVANT, V. S.'" *(She taps the key. It clacks away into the wire.)* "Gone! Off it goes! First one in eleven months!"
- The message is sent. It was always going to be sent. If Cash enters the office, Virgil has already
  left by the back door, and Lorna is delighted to have a second customer:
  > **LORNA:** Your friend? Sent a telegram to his sister. Sweet man. Exact change.
  > **CASH:** What did it say?
  > **LORNA:** *(scandalised)* Oh, I couldn't tell you. Privacy of the wire.
  > **CASH:** You read it out loud.
  > **LORNA:** To *myself*.
- Then: **catch up with the powder wagon.** Goldie is driving, Stability already at 60, four bulls
  behind her. Cash must ride alongside and board the wagon box at speed (boarding prompt) to take the
  reins. Section 6 continues from wherever the wagon is.
  > **GOLDIE** *(as he lands beside her)*: "I didn't explode! I want that written down! Where's Virgil, he can write it down!"

### 7. Back at Mild Peril
**[Dusk. The powder wagon rolls into camp. Goldie gets down and kisses a keg. The Captain counts six
(or eight) kegs and nods. An hour later, VIRGIL rides in alone through the Gullet, unhurried. He goes to
the ledger table and makes an entry.]**

> **VIRGIL:** Telegram. Four dollars. *(He writes it.)* We're four dollars short.
> **CAPTAIN:** Of what, Virgil?
> **VIRGIL:** *(not looking up)* Of four dollars.
> **GOLDIE:** How's your sister?
> **VIRGIL:** *(beat)* Relieved.

- If `hen_tailed_virgil`: later, at the edge of the firelight, Hen sits by Cash.
  > **HEN:** He went to the telegraph. He paid four dollars, exact. Then he stood outside the bank and looked at it for a minute. Then he looked at the spa. Then he counted something on his fingers.
  > **CASH:** What?
  > **HEN:** Don't know. Ran out of fingers.
  - If `in_the_know(chr_hen)`, she adds: "Cash. He's not counting money. He's counting *you*."
- If `followed_virgil`: no scene. Cash sits by the fire. Virgil, across it, writing, looks up once,
  and smiles at him, very slightly. The only time in the game Virgil smiles.

```choice
id: ch5_dynamite_run.tell_the_captain
prompt: "(The Captain, at the map rock, laying out the plan for Thursday.)"
witnesses: [chr_captain]
condition: "flag(followed_virgil) || flag(hen_tailed_virgil)"
options:
  - key: a
    label: "Tell her about the telegram."
    line: "CASH: Captain. Virgil sent a telegram to Grand Terminus today."
    reply:
      - "CAPTAIN: (not looking up) To his sister."
      - "CASH: He hasn't got a sister."
      - "CAPTAIN: (looking up) And how would you know who's got a sister, Cash? You've never told us if YOU have."
      - "CAPTAIN: Virgil's been with me since the start. Since before you. Since the farm."
      - "CASH: Captain—"
      - "CAPTAIN: Step Eleven goes Thursday. If you've got a reason it shouldn't, say it plain. All of it."
      - "(CASH says nothing. He can't say it plain without saying all of it.)"
      - "CAPTAIN: (gently) That's what I thought. Go to bed, son."
    effects: {cover: 0, flags_set: [warned_captain_about_virgil]}
  - key: b
    label: "Keep it to yourself."
    line: "(CASH looks at the map. At Virgil. Says nothing.)"
    reply:
      - "CAPTAIN: Something on your mind?"
      - "CASH: Thursday."
      - "CAPTAIN: Me too."
    effects: {flags_set: [kept_quiet_about_virgil]}
```

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Stability reaches 0 | Fail: "You'll know a big bang." (A very large explosion on the horizon, seen from Mild Peril; Wick: "There it is.") Restart at the last driving checkpoint. |
| Goldie downed | Fail: "No Goldie, no bang. Well. A different bang." Restart at Objective 5. |
| Cash kills Bertha | Not a fail; honor -5; Goldie: "She *offered* us eight." |
| `followed_virgil`: the wagon is lost (Cash doesn't catch up before the dry creek) | Fail: "Goldie drove. Goldie is very sorry." Restart at the telegraph office. |

## Optional and ambient lines
- **LORNA KEYES** (any later visit to the telegraph office): "Telegram for you? No. Nobody sends telegrams. Except your friend. He sends lovely telegrams." / "I read them out loud to myself to keep my voice in practice. Nobody else talks to me. Except the mules."
- **BERTHA KRANICK** (if visited at the quarry later, honor >= 0): "You again. Want more powder? Hit me first."
- **VIRGIL** (camp, night): "Your share of the powder job is eleven dollars, less the kegs, less the wagon wear, less the telegram. Six dollars." **CASH:** "Why am I paying for your telegram?" **VIRGIL:** "It was *about* the job, Cash."
- **GOLDIE** (powder tent, night): "Goodnight, kegs. Goodnight, Wick's dynamite. Don't sweat. Goodnight, everybody! Don't smoke near me! I love you!"
- **HEN** (if not used to tail Virgil; on the ride home): "Virgil's got a new way of sitting a horse. Like he's already somewhere else."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| The Clarion: see that / show the revolver / sports page | +2 / -2 / 0 | |
| Habit Check: "exothermic" | -5 / 0 | |
| Habit Check: "Madam" to Bertha | -2 / 0 | |
| Taking eight kegs (Bertha's offer) | | 0 |
| Killing Bertha | | -5 |

## Rewards
- Six (or eight) kegs of blasting powder: unlocks Goldie's vault-floor charge for `ch5_one_last_job`.
  Eight kegs unlocks a bonus option in the set piece (Goldie collapses the tunnel behind the gang).
- Collectible: *Terminus Clarion*, "Is the Heir Dead, Mad, or Merely Indisposed? Part 15" (Virgil
  leaves it on the ledger table; it has a ring of coffee on it and one sentence underlined in pencil:
  "*speaks French to horses*").
- If `followed_virgil`: a telegraph office receipt, found on the floor: "*V. S. — 1 telegram, 31
  words — $4.00 — PAID EXACT.*"

## Notes for builders
- Flags read: `cave_saved` (gold pen prop on Virgil if `'hob_pip'`), `in_the_know(chr_hen)`.
- Flags set: `virgil_saw_filed_crest`, `virgil_suspects_plus`, `virgil_let_go` / `followed_virgil` /
  `hen_tailed_virgil`, `warned_captain_about_virgil` / `kept_quiet_about_virgil`, `powder_kegs` (6 or 8).
- **The telegram cannot be stopped.** The office scene is fixed: the player arrives as Lorna reads
  back, never before. The ore-wagon noise is authored to mask exactly the words shown.
- `warned_captain_about_virgil` gives the Captain one extra line at the trial in
  `ch5_the_long_ride` ("You tried to tell me. You couldn't tell me why. I see why now.").
- Stability values are a first pass; tune with the wagon physics. It should be hard to fail on a
  careful drive and very easy to fail by racing.

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_bertha` | Bertha Kranick | Foreman, Red Shelf Quarry (an H.T. subsidiary) | Red Shelf Quarry, the Scorch | Huge, blunt, hates her employer: "Take eight. Hit me first." | `ch5_dynamite_run` |
| `chr_lorna` | Miss Lorna Keyes | Telegraph operator | Last Resort depot | Joyful, lonely, reads every message back aloud; fierce about "privacy of the wire" | `ch5_dynamite_run` |
