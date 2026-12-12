# ch6_crossing_fee: Crossing Fee

| Field | Value |
|---|---|
| Chapter | 6, mission 2 of 14 (new; slots after `ch6_crawdad_landing`) |
| Giver | Mrs. Mehitabel Thwaite (ferry owner). Deacon arrives as a passenger. |
| Start | Thwaite's Ferry, a cable ferry across the Slow Fork, 1 km east of Crawdad Landing |
| Prerequisites | `ch6_crawdad_landing` |
| Unlocks | `ch6_tea_with_wren` (next morning; Wren's houseboat, the *Punctual*, passes the ferry in the closing shot). Thwaite's Ferry becomes a repeatable odd-job activity. |
| Teaches / showcases | cable ferry handling (haul rhythm, current, load balance), shooing gators with a pole (non-lethal), gunfight on a moving platform, cutting the cable to drift as an escape, the Trust meter's first per-member "mend" beat |
| Length | 18 to 22 minutes |
| Reason to exist | Cash's second honest job, and the first gang member to cross back into his life. Deacon is the right first: he understood first, he argues for Cash at the vote, and he has been sitting on a secret about Cash's father for twenty years. |
| Best laugh | Mrs. Thwaite: "Five cents a crossing. Ten if you talk. Gators ride free; I can't stop 'em." |

**Starting state:** Cover is retired; **Trust** is live (bible 6.1). Cash has $0.40 or less (depending on
`ch6_crawdad_landing`), his revolver, Biscuit, and a reputation in Crawdad Landing as "the tall fella
who stares at coins".

---

## Locations
- **Thwaite's Ferry:** a flat timber raft (6 m by 4 m) running on a hemp cable strung 180 m across the
  Slow Fork, a brown channel with a steady 0.6 m/s current running south. Near landing: a tollbooth
  shack with a bell and a hand-painted board. Far landing: a muddy ramp under a live oak. Under the
  near landing sleeps **the Alderman**, a 4 m gator, who is "on the payroll".
- The board reads: **THWAITE'S FERRY. EST. 1861. 5¢ A CROSSING. 10¢ IF YOU TALK. GATORS FREE.**

---

## Part 1: The interview

**[Morning mist. MRS. MEHITABEL THWAITE, sixty, bent at the waist like a question mark, sits in the
tollbooth with a cash tin and a shotgun. CORNY stands beside Cash, holding a newspaper ad.]**

> **CORNY:** "Wanted. Ferryhand. Strong back. No questions." I think you qualify on two of three, sir.
> **CASH:** Which one don't I?
> **CORNY:** The questions, sir. You ask a great many.
> **MRS. THWAITE:** *(not looking up)* Threw my back out Tuesday. Hauling a preacher. Preachers are heavy; it's the conscience. You strong?
> **CASH:** I've been told I'm very good at violence.
> **MRS. THWAITE:** Rope ain't violence. Rope's patience with splinters. Five cents a crossing, you keep one. Sundown, I pay you what you kept.
> **CASH:** *(gravely)* One cent per crossing.
> **MRS. THWAITE:** You got a problem with that?
> **CASH:** No, ma'am. I'm trying to work out if it's a lot.

**[She looks at him. She looks at Corny. Corny shakes his head very slightly.]**

> **MRS. THWAITE:** It ain't.

### 1. Learn the ferry
- Board the raft. Prompt: `[HAUL]` (alternate left/right inputs on the cable, hand over hand). Each
  clean alternation adds speed; mashing tangles the rope and stalls you for 1.5 s (Mrs. Thwaite:
  "Don't fight it. Rope's older than you.").
- **Current:** the raft bows downstream on the cable. Heavier loads bow further and haul slower. A
  bowed raft can be "kited" across faster by angling it with the steering oar (`[OAR]`), an advanced
  trick the HUD never teaches; Mrs. Thwaite mentions it once: "Angle her into the river. River'll do
  half your work if you let it think it's its idea."
- **Load balance:** passengers, cargo and animals have mass and positions on the raft. If the deck
  tilts past 8 degrees, loose things slide; past 14, they go in the water.
- **The Alderman:** sometimes surfaces beside the raft. `[POLE]` taps him on the snout and he sinks
  back down, offended. Shooting him is possible and costs honor -5 and Mrs. Thwaite's goodwill ("He
  was older than this ferry. He was older than *me*.").

> **MRS. THWAITE:** That's the Alderman. Keeps the competition down. Fella tried to start a rowboat service in '79. *(beat)* Alderman's on the payroll.
> **CASH:** What do you pay him?
> **MRS. THWAITE:** The rowboat fella.

### 2. Three fares
Corny takes fares at the booth ("Five cents, certainly. Ten if you're going to tell me about it.").
Three scripted crossings, then optional procedural fares for extra cents.

**Fare one: Mr. Zebulon Brindle and four goats.** A goat merchant, sixty, in a stovepipe hat, with four
goats who will not stand still. The goats wander the deck; their mass shifts the tilt. Keep the raft
under 14 degrees or a goat goes in (fish it out with the pole for no penalty; a lost goat is docked
5 cents from your wages).

> **BRINDLE:** They're show goats. Don't let 'em see the water. They think they're above it.
> **CASH:** Do they have names?
> **BRINDLE:** Faith, Plenty, Patience and Humphrey.
> **CASH:** What happened with Humphrey?
> **BRINDLE:** *(darkly)* You'll see.

*(Humphrey is the one who climbs onto Cash's shoulders mid-crossing. The haul continues at half speed
until Cash reaches the far bank. Brindle: "That's Humphrey.")*

**Fare two: a crate of crawfish.** On the near landing sits a large slatted crate labelled
**CRAWFISH. LIVE. DO NOT OPEN.** The crate has boots. It speaks.

> **CRATE:** One passenger. One crate. Going across.
> **CASH:** Agent Finch.
> **CRATE:** I am not Agent Finch. I am a crate of crawfish, going about my business.
> **CASH:** Crawfish don't have business.
> **CRATE:** *(a pause, the slats creaking)* These ones are in shipping.
> **MRS. THWAITE:** *(from the booth)* Crates ride free!
> **CRATE:** *(muffled, delighted)* Thank you, madam!

- Load the crate (it waddles aboard if you wait; or carry it, `[LIFT]`, which is heavy, 70 kg).
- Mid-channel the crate whispers.

> **CRATE:** Sir. Between ourselves. Mr. Wren is in the area. He asked me to tell you he is *not* in the area. He was very particular that I tell you that.
> **CASH:** Barty, why are you in a crate?
> **CRATE:** Pursuit is suspended, sir, by order of Mr. Wren, pending a conversation. So I'm not pursuing. I'm crawfish. *(beat)* I'm also, honestly, sir, not sure how to get out.

On the far bank, the crate pays: a Plunkett business card slid through the slats. On the back, in
pencil: *Fare. Five cents. Please invoice the agency.* (Collectible: `joke_agency` style, Barty's
Ferry Fare.) Corny, if asked about it later: "He's very young, sir. He'll be wonderful one day."

**Fare three: a lady from Crawdad Landing.** Miss Theodosia Arbogast, the postmistress, with a mail sack.
She steps to the edge of the landing and waits.

[HABIT CHECK: refined / rough | trust 0] *Offer your hand and a small bow as she boards* / *shout "Get
on, then".*
- **Refined:** she takes his hand, steps aboard, and says "Well. Somebody raised you." She tips him
  two cents. Mrs. Thwaite, watching: "Huh. Manners pay out here. Who knew." (Running tally: refinement
  now earns money instead of costing Cover. Cash notices. He looks troubled by it.)
- **Rough:** she boards alone, sniffs, and gives him nothing. "Five cents, young man. Not a penny for
  the shouting."

> **MISS ARLOW TIDEAST:** *(mid-river, peering at him)* You're the one in the newspaper.
> **CASH:** Which newspaper?
> **MISS ARLOW TIDEAST:** All of them. *(beat)* I run the post office. There are fourteen letters in my back room for a "Master Cornelius, care of Any Post Office". Fourteen. I've been dusting them.

```choice
id: ch6_crossing_fee.postmistress
prompt: "MISS ARLOW TIDEAST: Fourteen letters for a Master Cornelius. I've been dusting them."
witnesses: []
options:
  - key: a
    label: "Blame Corny."
    tag: blame
    line: "CASH: That'll be the other Cornelius. Fella at the tollbooth. Sleepy."
    reply:
      - "MISS ARLOW TIDEAST: (turning to look at Corny, who is asleep upright in the booth) He doesn't look like a Master."
      - "CASH: He's very private about it."
      - "MISS ARLOW TIDEAST: I'll hold them for whichever of you is honest first."
    effects: {flags_set: [arbogast_letters_pending]}
  - key: b
    label: "Hum and haul."
    tag: deflect
    line: "(CASH hauls the cable harder and begins to hum. It is, unmistakably, a waltz.)"
    reply:
      - "MISS ARLOW TIDEAST: That's the Harrowgate Quadrille."
      - "CASH: (stopping) It's a work song."
      - "MISS ARLOW TIDEAST: I have the sheet music, young man. Ten cents at the general store. It's in three-four."
    effects: {flags_set: [arbogast_letters_pending]}
  - key: c
    label: "They're mine."
    tag: half_truth
    line: "CASH: They're mine. (beat) It's strange, saying it. It's the first time it's been true out loud."
    reply:
      - "MISS ARLOW TIDEAST: (very gently) Then come and get them, Master Cornelius. Your mother writes a good hand."
      - "CASH: She was taught by a circus."
      - "MISS ARLOW TIDEAST: (not following, kindly) I'm sure she was."
    effects: {honor: 2, flags_set: [arbogast_letters_pending, claimed_letters]}
```

(All branches set `arbogast_letters_pending`; Miss Arbogast and the letters pay off in `ch6_nobody_watching`.)

---

## Part 2: The passenger

**[Late afternoon. The far landing. A figure under the live oak: an old man with a cane, a carpetbag
and a slouch hat pulled low. He rings the far-side bell with the cane. Clang. Clang. Clang.]**

### 3. Fetch the passenger
- Haul the empty raft across (fast; empty raft, no load). As you approach, the camera holds on the
  figure. At 30 m the player can see the cane. At 15 m, the way he leans. It's **DEACON**.
- Deacon steps aboard without looking up, hands over five cents, and sits on a crate.

> **DEACON:** Captain sent me for coffee and cartridges. Funny. That's how all this started, isn't it. Somebody sent you for coffee. *(He looks up.)* Hello, son.
> **CASH:** Deacon.
> **DEACON:** Keep hauling. River doesn't stop for anybody. That reminds me of a man I knew.

### 4. Haul and talk
- The haul continues, slowly. **If the player stops hauling, the raft drifts on the cable and the
  conversation continues**: the scene never forces you to work. (Mrs. Thwaite, distant: "You're
  stopped! I can see you being stopped!") Players who keep hauling get one extra line at the end.
- Deacon tells his story at his own pace, triggered by distance along the cable (25 / 50 / 75 / 95 m).

> **DEACON:** *(25 m)* Man I knew laid track twenty years for the H.T. Spike maul. Ten-pound head. You swing it from the hip, not the shoulder, or the shoulder goes.
> **DEACON:** *(50 m)* Line-opening at Thorne's Crossing, '71. Before the trouble. Bunting. A band. They brought the Chairman out in a car with glass windows. Cornelius Harrowgate the Third. He walked down the line shaking hands. Most of us he didn't. Some he did.
> **DEACON:** *(75 m)* He got to this man, the man I knew. Shook his hand. Looked him in the eye. Said, "Thank you, Mr. Moss."
> **DEACON:** *(95 m, quiet)* Mr. Moss. Twenty years, nobody on that railroad called me anything but "you there." And the man at the top of it knew my name. I've hated him ever since, son. Do you understand that? I hated him *more* for it.
> **CASH:** I understand it.
> **DEACON:** I never told anybody. It complicates a man. *(He looks at Cash's hands on the rope.)* How'd he know my name?

```choice
id: ch6_crossing_fee.handshake
prompt: "DEACON: How'd he know my name?"
witnesses: [chr_deacon]
options:
  - key: a
    label: "Tell him how."
    tag: confess
    line: "CASH: He read the payroll. The night before every opening. He'd sit in the study with the lists and learn the names of the men who'd be on the platform. I used to watch him through the door. (beat) He did that instead of talking to me."
    reply:
      - "DEACON: (a long silence) So it wasn't kindness."
      - "CASH: It was the only kind he knew how to do. On paper. Ahead of time."
      - "DEACON: (nodding slowly) Well. That's worse. And it's better. That's the trouble with the truth, son. It does both."
    effects: {trust: 4, loyalty: {chr_deacon: 2}, flags_set: [deacon_handshake_truth]}
  - key: b
    label: "He was a good man."
    tag: kind
    line: "CASH: He was a good man, Deacon. Underneath."
    reply:
      - "DEACON: Don't you do that."
      - "CASH: Do what?"
      - "DEACON: Tidy him up for me. I didn't ask for him tidy. I asked how he knew."
    effects: {trust: 0, loyalty: {chr_deacon: -1}}
  - key: c
    label: "Offer him back pay."
    tag: cruel
    line: "CASH: Twenty years. Your back. I could make that right, Deacon. Name a figure. Any figure."
    reply:
      - "DEACON: (looking at him for a long time) You want to pay me for my back."
      - "CASH: I want to fix it."
      - "DEACON: Son, they already paid me for my back. Four dollars a week. That's the trouble. Everybody keeps paying me for it."
    effects: {trust: -2, loyalty: {chr_deacon: -1}, flags_set: [tried_to_buy_deacon]}
```

> **DEACON:** *(whatever was chosen, then, gently)* You lost us all at once, son. You'll have to win us back retail. One at a time. Over the counter.
> **CASH:** Are you one?
> **DEACON:** I'm a man on a ferry. Ask me on the other side.

---

## Part 3: Ironside on the Slow Fork

**[Two flat-bottomed Ironside skiffs nose round the bend upstream, grey coats, iron badges, rifles
across knees. On the near bank, three more Ironside men ride down to the tollbooth. SERGEANT AMON
TUSK, square, rain-cape, voice like a dropped anvil, stands in the lead skiff.]**

> **TUSK:** Ferry! Hold where you are. Ironside Protective Services. We're commandeering that raft in the name of Harrowgate Transcontinental.
> **MRS. THWAITE:** *(on the bank, shotgun up)* This ferry's been mine since before your railroad was a rumour, mister. Five cents.
> **TUSK:** *(ignoring her, squinting at the raft)* That old man. I know that hat. That's Moss. Grim Particulars. *(to his men)* Take the old man. *(beat, squinting harder at Cash)* ...And whoever that is.

> **DEACON:** *(opening his carpetbag; there's a sawed-off scattergun inside, wrapped in a clean shirt)* Captain packed me a lunch.

### 5. Fight on the raft
- **Arena:** the raft is mid-channel, on a cable, with low cover (crates, the steering oar post, a
  coil of rope, Brindle's forgotten goat Humphrey, who refuses to leave). Two skiffs (3 men each) circle
  upstream and downstream; three riflemen on the near bank; a fourth appears on the far bank after
  60 s.
- **The raft moves while you fight.** The player can keep hauling (exposed, standing) to close on the
  near bank, haul away from the bank shooters, or do neither. Deacon can't haul (his back); he takes
  the scattergun and the stern crate.
- **Cut the cable** (`[CUT]` at either cable block, knife): the raft swings free and drifts
  downstream at current speed, spinning slowly, out of the bank riflemen's arcs but toward the
  downstream skiff. A strong option, and a choice: Mrs. Thwaite loses her cable (honor -2 unless you
  pay her for it after: $1, which Cash cannot afford, so he owes her; she writes it on the board).
- **The Alderman** surfaces when an Ironside skiff passes over the near landing. If it's within 8 m
  of the landing when he rises, it capsizes; two men swim for the bank, shrieking. Players can lure
  a skiff there by drifting or hauling near it. (Mrs. Thwaite: "Good boy! GOOD boy!")
- **Tusk's skiff rams the raft** at the 2:30 mark or when three men are down. Tusk boards. Melee:
  the pole is a weapon (`[POLE]` sweep knocks a man off the deck into the water: "sent to bed").
- Barks:
  - **DEACON:** "That reminds me of a man I knew! He's under that boat now!"
  - **DEACON:** "Hip, son! Swing from the hip! Shoulder goes!"
  - **DEACON:** *(reloading slowly, entirely calm)* "I'm sixty-three. I reload at sixty-three speed. Cover me at thirty speed."
  - **TUSK:** "Mind the old man, he's loaded!" / "Who's the ferryhand? Why's he hold that pistol like a *teacup*?"
  - **IRONSIDE (generic):** "Gator! GATOR!" / "Is it on the payroll? Somebody said it's on the payroll!"
  - **HUMPHREY (goat):** *(bleats at the exact moment Cash fires, every time)*
  - **MRS. THWAITE** (from the bank, firing): "That's ten cents! You're all TALKING!"
- **FOCUS** is available. Fontcourt, as time slows on the moving raft: "The floor moves, young
  master. The elbow does not."

### 6. Tusk
Tusk, knocked flat on the deck, looks up at Cash properly for the first time.

> **TUSK:** *(slowly)* Pale. Tall. Holds his gun like a soup ladle. *(He reaches for his whistle.)* You're the—
> **DEACON:** *(scattergun under Tusk's chin, conversationally)* He's my ferryman. Five cents a crossing. Ten if you talk.

```choice
id: ch6_crossing_fee.sergeant
prompt: "(Tusk is on the deck. His whistle is in his hand. Deacon's scattergun is under his chin.)"
witnesses: [chr_deacon]
timer_s: 8
default: b
options:
  - key: a
    label: "Throw him in."
    tag: rough
    line: "(CASH takes the whistle, puts it in his own pocket, and rolls Tusk off the raft into the Slow Fork.)"
    reply:
      - "TUSK: (surfacing, spluttering) I'll remember your face!"
      - "DEACON: Everybody does, son. That's been the whole problem."
    effects: {honor: 2, flags_set: [tusk_dunked]}
  - key: b
    label: "Let him go. Politely."
    tag: refined
    line: "CASH: Sergeant. You'll find your skiff fifty yards downstream. Do mind the Alderman. He's on the payroll."
    reply:
      - "TUSK: (staring) You talk like a menu."
      - "CASH: Thank you."
      - "(Tusk swims for it. The Alderman watches him go with polite interest.)"
    effects: {honor: 5, flags_set: [tusk_spared]}
  - key: c
    label: "Hand him to Mrs. Thwaite."
    tag: kind
    line: "CASH: Mrs. Thwaite! You've a fare who hasn't paid!"
    reply:
      - "MRS. THWAITE: (pointing the shotgun) Nine men, nine crossings, ten cents each, you were all TALKING. Ninety cents, Sergeant."
      - "TUSK: (searching his pockets in disbelief) I'm a superintendent's sergeant!"
      - "MRS. THWAITE: Then you're good for it."
    effects: {honor: 3, money_usd: 0, flags_set: [tusk_fined]}
```

- If Cash killed any Ironside men (systemic), Deacon is quieter on the last crossing and says only:
  "That reminds me of a man I knew. Never mind." (Honor per systems.)

---

## Part 4: The other side

### 7. Finish the crossing
- If the cable was cut, the raft drifts to a sandbar downstream; walk Deacon back up the bank to the
  far landing. If not, haul the last 40 m.
- Deacon steps off. He doesn't look back at first. Then he does.

> **DEACON:** Captain's going to ask me if I saw you.

```choice
id: ch6_crossing_fee.what_to_tell
prompt: "DEACON: Captain's going to ask me if I saw you."
witnesses: [chr_deacon]
options:
  - key: a
    label: "Tell her I'm working."
    tag: half_truth
    line: "CASH: Tell her I'm working. Tell her it's one cent a crossing. Tell her I don't know if that's a lot."
    reply:
      - "DEACON: (a slow smile) It isn't."
      - "CASH: I've been told."
      - "DEACON: I'll tell her you're working. She'll say 'at what'. I'll say 'a rope'. She'll understand that better than anything you could say."
    effects: {trust: 2, flags_set: [deacon_reports_working]}
  - key: b
    label: "Don't tell her anything."
    tag: deflect
    line: "CASH: Don't. She doesn't need me on her mind."
    reply:
      - "DEACON: Son, you've never once been off her mind. That was the trouble with you. That was the good of you, too."
      - "DEACON: I'll say I took the ferry. That's true. She'll know the rest from my face. I've got a terrible face for secrets."
    effects: {trust: 0}
  - key: c
    label: "Tell her I'm sorry."
    tag: kind
    line: "CASH: Tell her I'm sorry."
    reply:
      - "DEACON: No."
      - "CASH: No?"
      - "DEACON: That's yours to carry up the steps yourself. I'll carry 'I saw him working.' That one's light enough for an old back."
    effects: {trust: 1, flags_set: [deacon_reports_working]}
```

**[Deacon limps up the ramp and into the trees. If the player kept hauling through the whole
conversation in Objective 4, one extra line, called back over his shoulder:]**

> **DEACON:** You didn't stop hauling, son. Not once. *(beat)* Man I knew didn't either.

### 8. Sundown wages
- Haul back. Mrs. Thwaite pays out at the booth: one cent per crossing (3 scripted plus any extra),
  plus Miss Arbogast's tip if refined, minus five cents per lost goat, minus the cable debt if cut.
  Typical result: four to six cents.

> **MRS. THWAITE:** *(counting into his palm)* Four cents. One for each crossing and one for the Sergeant, 'cause I enjoyed that.
> **CASH:** *(looking at it)* Yesterday I made forty cents.
> **MRS. THWAITE:** Crawfish pays better. Ferry's steadier.
> **CORNY:** *(waking)* Did I miss anything, sir?
> **CASH:** A goat named Humphrey, a crate named Barty, nine Ironside men and Deacon.
> **CORNY:** Certainly. *(beat)* Was Deacon well?
> **CASH:** *(watching the far bank)* He called me son.

**[CLOSING SHOT. Dusk. Downstream, through the mist, a white-painted houseboat with dove-grey curtains
glides silently past the ferry toward Crawdad Landing. Its name is lettered on the stern: the
*Punctual*. No invitation is thrown. No one waves. As it passes, a kettle begins to whistle inside.
Corny goes very still.]**

> **CORNY:** Oh, sir. That's Mr. Wren's kettle. I'd know it anywhere. *(beat)* He didn't send a card. He always sends a card. *(beat)* I expect, in the morning, there'll be a teacup somewhere you can't miss it.

**Mission complete.** `ch6_tea_with_wren` unlocks the next morning (the teacup on skiff three).

---

## Fail conditions
| Trigger | Result |
|---|---|
| Deacon downed in Part 3 | Mission fails: "Deacon went in the river. The river doesn't stop for anybody." Restart at Objective 5. |
| Raft drifts more than 600 m downstream after a cable cut without reaching the sandbar | Fail: "Out to the Gulf, eventually." Restart at Objective 5. |
| Cash shoots Mrs. Thwaite or Miss Arbogast | Fail (standard civilian rule). |
| Killing the Alderman | Not a fail. Honor -5; Mrs. Thwaite docks your whole day's wages and the board is repainted: "GATORS: NONE (THANKS TO SOMEBODY)." |

## Optional and ambient lines
- **MRS. THWAITE** (idle): "Thirty-two years on this rope. Hauled a governor once. Hauled a bishop. Bishop talked. Ten cents."
- **MRS. THWAITE:** "Don't wrap it round your wrist. Lost a cousin that way. Found him in Grand Terminus a month later. He liked it there. Never forgave the rope."
- **BRINDLE** (if revisited at Crawdad Landing): "Humphrey's asked about you." *(Humphrey has not.)*
- **CORNY** (at the booth, to a passing heron): "Five cents. Certainly. Oh. You're a heron. My mistake. I thought you were Agent Finch."
- **Procedural fares** (repeatable activity): a courting couple who stop talking mid-river and pay ten cents anyway; a sky pilot with a pump organ (heavy, 180 kg, tilts the raft); two Bottomfeeders who pay in stolen spoons. Cash, holding the spoons: "These are plated." Bottomfeeder: "So's your face, pal."

## Trust / honor
| Event | Trust | Honor |
|---|---|---|
| Arbogast: blame Corny / hum / claim them | 0 / 0 / 0 | 0 / 0 / +2 |
| Handshake: tell him how / good man / back pay | +4 / 0 / -2 | |
| Tusk: throw him in / spare politely / fine him | | +2 / +5 / +3 |
| What to tell the Captain: working / nothing / sorry | +2 / 0 / +1 | |
| Cut the cable without paying her back | | -2 |
| Kill the Alderman | | -5 |

## Rewards
- Wages: 4 to 6 cents (honest; Cash keeps the coins in a separate pocket from now on, item
  `honest_cents`, tracked by systems for the ch6 "first wages" collectible set).
- Tusk's whistle (if dunked): an Ironside signal whistle. Blowing it in Mudcat Bayou makes nearby
  Ironside patrols converge on the sound for 20 s (a decoy tool).
- Thwaite's Ferry unlocked as a repeatable odd-job (procedural fares, 1 cent each, plus tips for
  refined Habit Checks).
- Collectible: Barty's Ferry Fare card.
- Loyalty: Deacon (per choices).

## Notes for builders
- **Cable ferry physics:** model the raft as a rigid body constrained to a pulley on a cable (one
  axis free along the cable, limited swing). Haul input applies force along the cable; the current
  applies a lateral force proportional to submerged area and load. Tilt from cargo mass positions
  (goats are wandering point masses, 40 kg each; Humphrey climbs Cash at 30 s into the crossing).
- **Stopping the haul must never stall dialogue.** Deacon's story is triggered by cable distance,
  but if the raft is stopped for 10 s, the next line plays anyway (he's not waiting for you).
- Flags read later: `deacon_handshake_truth` (Deacon's vote speech in `ch6_the_vote` quotes "it does
  both"); `tried_to_buy_deacon` (counts toward the chapter's `bought_count`, see plot-additions);
  `arbogast_letters_pending` (`ch6_nobody_watching`); `tusk_spared`/`tusk_dunked`/`tusk_fined` (Tusk
  reappears in `ch6_stiltwater` as a named Ironside sergeant with a matching opening line).
- Deacon's back: he never hauls, never runs, never kneels. Animate him sitting on the stern crate to
  fire.

## New named characters (first appear here)

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_mehitabel` | Mrs. Mehitabel Thwaite | ferry owner, Thwaite's Ferry, since 1861 | Mudcat Bayou / the Slow Fork | bent double, deadpan, prices everything; "Ten if you talk." Loyal to her gator | `ch6_crossing_fee` |
| `chr_zebulon` | Zebulon Brindle | travelling goat merchant (four show goats) | Mudcat Bayou / Thwaite's Ferry, Crawdad Landing | dark, ominous about one particular goat ("You'll see.") | `ch6_crossing_fee` |
| `chr_theodosia` | Miss Theodosia Arbogast | postmistress of Crawdad Landing | Mudcat Bayou / Crawdad Landing post office | precise, kind, unbudgeable about the mail; "Somebody wrote every one of these." | `ch6_crossing_fee` |
| `chr_amon` | Sergeant Amon Tusk | Ironside patrol sergeant | Mudcat Bayou / the Slow Fork (recurs at Stiltwater) | voice like a dropped anvil; commandeers things "in the name of" | `ch6_crossing_fee` |
