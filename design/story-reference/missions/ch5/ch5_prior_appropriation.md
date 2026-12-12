# ch5_prior_appropriation: Prior Appropriation

| Field | Value |
|---|---|
| Chapter | 5 (new mission; slots after `ch5_mild_peril`, before `ch5_fort_contrition`) |
| Giver | Dolores "Dee" Ruiz |
| Start | Mild Peril hideout, the natural spring, morning |
| Prerequisites | `ch5_mild_peril` |
| Unlocks | `ch5_fort_contrition` (the Captain will not ride on the stockade until the horses can drink) |
| Teaches / showcases | tracking a dry creek bed with Hen; desert heat on horse stamina; a dam shootout with a windmill pump tower; opening a sluice gate under fire; a legal argument as a dialogue weapon |
| Length | 25 to 35 minutes |
| Reason to exist | Establishes the Scorch as a place where water is money and the H.T. owns the money. Gives the chapter a clean, early, righteous gunfight before the jailbreak. Pays off Hen's Chapter 4 "Ask me in the spring" option, literally at a spring. |
| Best laugh | Hen, at the spring, at night: "You said ask you in the spring." *(She points at the spring.)* "This is a spring." |

**Cast present:** Cash, Dee, Hen, Lettie, the Captain, Deacon (camp only). The pair captured in
`ch4_glory_hole` is absent; nobody mentions them by name in this mission except the Captain once (see
line variants). New: Mr. Prosper Gedge (water bailiff), Mrs. Orpha Fenwick and Jory Fenwick (homesteaders
at Plenty), Sergeant Knell (Ironside).

---

## Part 1: A dry stew

**[Mild Peril, mid-morning. The canyon walls are already throwing heat back like an oven door. At the
foot of the rock face, the hideout's natural spring, which yesterday ran into a stone basin the size of a
bathtub, is now a slow, apologetic drip. DEE stands over it with a ladle and an empty pot. CASH arrives
leading Biscuit, who puts her nose in the basin and looks at him with open betrayal.]**

> **DEE:** Don't look at me. Look at the rock.
> **CASH:** It was running yesterday.
> **DEE:** Yesterday I had a stew. Today I have a *dry* stew. Do you know what a dry stew is, Cash?
> **CASH:** ...A casserole?
> **DEE:** *(a long, measuring look)* Where'd you hear that word.
> **CASH:** Around.

`[HABIT CHECK: refined (offer Biscuit your own canteen first, then drink, then cork it with a little twist and wipe the lip) / rough (drink first, then give the horse what's left) | -2, witness chr_dee]`
- If refined: **DEE:** *(watching the twist of the cork)* Hm. *(She says nothing else. Dee is In the Know
  by canon from Chapter 2; she just files it.)*
- If rough: **DEE:** That's a man. A horse would've shared.

**[The CAPTAIN comes down the path with her spyglass, HEN half a step behind her. DEACON watches from
his chair at the cave mouth, a blanket on his knees despite the heat.]**

> **CAPTAIN:** Children. We've got two of ours sitting in Fort Contrition eating the Marshal's beans, and I mean to fetch them. But I won't ride a dry horse across forty miles of the Scorch on a rescue. Step Eleven, Part One: water.
> **HEN:** *(crouched at the basin, fingers in the damp)* It didn't dry. It stopped. Clean edge on the silt. Somebody shut it.
> **CAPTAIN:** Who shuts a spring?
> **HEN:** Nobody. Somebody shut the creek that feeds it. Up-canyon. Eight miles. Maybe nine.
> **DEACON:** *(from the cave mouth)* That reminds me of a man I knew. Dug a ditch to his neighbour's field one night and took all the water. Neighbour came over with a shovel the next morning.
> **LETTIE:** *(arriving, rifle on her shoulder)* What happened?
> **DEACON:** I'll tell you when you get back.

### 1. Follow Sorry Creek
- Ride up-canyon with Hen and Lettie along the dry bed of **Sorry Creek** (world agent: a side canyon
  running north-east from Mild Peril toward the hamlet of Plenty, roughly 13 km of trail).
- **Heat mechanic introduced:** noon heat drains Biscuit's stamina 25% faster in direct sun; shade under
  canyon overhangs restores it. HUD hint: `Horses tire faster in the Scorch sun. Ride the shade.`
- **Tracking (Hen leads):** three track prompts along the bed. At each, Cash can `[INSPECT]`.
  1. A wet line on the rocks, already drying. **HEN:** "Water was here at sunup. Then it wasn't."
  2. Wagon ruts, deep, heading up-canyon. **HEN:** "Cement. Six wagons. Company horses. Shod in Grand Terminus." **LETTIE:** "How can you tell where a horse was shod?" **HEN:** "Grand Terminus farriers use too many nails. They're paid by the nail."
  3. A boot print: grey-coat issue. **HEN:** "Ironside." **LETTIE:** *(pulling her rifle round)* Good. I was hoping it'd be somebody I'm allowed to dislike.

**Ride banter (plays during the long straight stretch; one per stretch):**
> **LETTIE:** Forty-four to forty-three.
> **CASH:** Forty-three to forty-four.
> **LETTIE:** You missed the bottle in Pickaxe.
> **CASH:** The bottle in Pickaxe was frozen to the post. That's a structural miss.
> **LETTIE:** *(writing on her hat band with a pencil stub)* Forty-five to forty-three. For lying.

> **HEN:** *(not looking back)* Your horse is drinking from your canteen.
> **CASH:** She asked.
> **HEN:** She did not.

---

## Part 2: Plenty

**[The canyon opens onto a small, bleached flat with seven buildings, a dry irrigation ditch, a dead
vegetable patch, and a windmill pump turning steadily and pumping nothing but a thin wheeze of air. The
town-line board reads: PLENTY. Underneath, painted later, smaller: "Aspirational."]**

**[MRS. ORPHA FENWICK, fifties, sun-darkened, a man's hat, stands in the ditch with a shovel as if
waiting for the water to apologise in person. Her son JORY, twelve, sits on the windmill platform with
a spyglass made of a rolled-up newspaper.]**

> **JORY:** *(calling down)* Ma! Riders! Three! One of 'em's got a gold horse!
> **ORPHA:** We haven't got anything left to steal, so they're either lost or they're kind. *(to Cash)* Which is it?
> **CASH:** We're looking for the water.
> **ORPHA:** So's everybody, honey. Get in line. Line's in the ditch.

**[She leads them up the flat to a post by the ditch head. Nailed to it: a printed notice, new, with a
crest Cash knows from the inside of his own revolver: a winged locomotive over a capital H. CASH reads
it. The camera holds on his face a beat too long.]**

> **(Notice, on screen):** *NOTICE OF APPROPRIATION. The waters of Sorry Creek are hereby diverted to the
> beneficial use of the Last Resort Grand Thermal Spa (Cold Plunge Pool, Gentlemen's Side), by order of
> the Last Resort Water & Mineral Company, a Harrowgate Transcontinental concern. Residents are thanked
> for their understanding. Their understanding is not required.*
> **LETTIE:** The spa. The spa that's empty.
> **ORPHA:** They've got a cold pool for gentlemen and no gentlemen. We've got gentlemen and no water. Jory's a gentleman. Say hello, Jory.
> **JORY:** *(from the windmill)* HELLO.

**[A small, neat man in a linen duster and sleeve garters walks down from the up-canyon road under a
black umbrella, carrying a ledger. This is MR. PROSPER GEDGE, Water Bailiff. He has the expression of a
man who has been shouted at in four counties and found it educational.]**

> **GEDGE:** Mrs. Fenwick. Gentlemen. Lady. Prosper Gedge, Water Bailiff to the Company. I see you're reading the notice. Most people just shout at it.
> **ORPHA:** I shouted at it yesterday.
> **GEDGE:** You did. It was very thorough. *(to Cash)* I'll save us all time. The Company holds a decree of appropriation. The water goes where the decree says. The decree says the spa.
> **CASH:** *(still looking at the crest)* The Fenwick claim is older.
> **GEDGE:** I beg your pardon?
> **CASH:** Her ditch. That headgate's laid in river stone, not cement, and the stone's been mortared at least twice. That's ten years. Fifteen. Under prior appropriation the first user in time is first in right. Her claim's senior. The Company's junior. A junior right can't take a drop until the senior's satisfied. *Qui prior est tempore, potior est iure.*

`[HABIT CHECK: refined (finish the Latin maxim) / rough (stop at "her claim's older, so it's hers") | -5, witnesses chr_hen, chr_lettie]`
- The Latin plays only on refined. On rough, Cash stops, swallows it, and says: "...Her claim's older. So it's hers. That's just manners."

> **LETTIE:** *(slowly)* Cash. What in the hell was that.
> **HEN:** *(quietly, to nobody)* Latin. Lawyer's Latin.
> **ORPHA:** *(to Gedge, delighted, pointing her shovel at Cash)* What he said.

```choice
id: ch5_prior_appropriation.bailiff
prompt: "GEDGE: (opening the ledger, genuinely interested) And on what authority, sir, do you hold an opinion on the Company's water?"
witnesses: [chr_hen, chr_lettie]
options:
  - key: a
    label: "Argue the law."
    tag: refined
    line: "CASH: On the authority of your own ledger. Turn to the Fenwick filing. Eighteen seventy-nine, I'd guess. You'll find it in red ink, because your clerks mark senior rights in red so the junior ones know where they're not allowed to dig."
    reply:
      - "GEDGE: (turning pages; stopping; very quietly) Eighteen seventy-eight. In red."
      - "GEDGE: (closing the ledger with real respect) Sir, I have been a water bailiff for nineteen years and I have never once been corrected correctly. I'll note the Fenwick right as senior. I'll write to the Company."
      - "ORPHA: Write fast."
      - "GEDGE: (unhappily) The men at the gate don't take letters. They take orders. I'm afraid you'll have to discuss it with them."
      - "LETTIE: (low, to Cash) Red ink. How'd you know about the red ink?"
      - "CASH: Lucky guess. Red's an angry colour."
    effects: {cover: -5, honor: 3, flags_set: [gedge_convinced]}
  - key: b
    label: "Point a revolver."
    tag: rough
    line: "CASH: (drawing, resting the barrel on the open ledger) On this authority. It's older than your decree, too. Made in seventy-three."
    reply:
      - "GEDGE: (unmoved, turning the ledger so the barrel isn't on the ink) Sir, I've been threatened by more guns than you've robbed trains. Please mind the page. That's the only copy."
      - "GEDGE: I'll tell you what I tell everyone. The men at the gate are Ironside. They don't read my ledger. They don't read anything. Go and point that at them, if you like. I'd rather you didn't. I'd have to write it down."
      - "LETTIE: (approving) Now that sounded like you."
    effects: {cover: 3, honor: -2}
  - key: c
    label: "Offer him a deal."
    tag: half_truth
    line: "CASH: How much does a water bailiff earn, Mr. Gedge? I could see to it you're... looked after."
    reply:
      - "GEDGE: (with sympathy) With what, sir?"
      - "CASH: (patting his coat; finding nothing; patting it again) ...With a promise."
      - "LETTIE: Oh, here he goes."
      - "GEDGE: I'll take it under advisement, sir, beside the others. I have a whole drawer of promises. Some of them are from very senior men."
    effects: {cover: 2, flags_set: [promised_gedge]}
```

> **ORPHA:** *(to all three)* Dam's two miles up. They poured it a week ago. Six men on it, a sergeant who doesn't blink, and a pump tower they put up to fill the spa pipe. Jory's counted 'em every day.
> **JORY:** Seven men. One's always asleep behind the cement.
> **HEN:** *(a flicker of something)* Not ours. Our sleeper's elsewhere.

---

## Part 3: The Sorry Creek Dam

### 2. Reach the dam
- Approach up the last two kilometres of canyon. Two routes:
  - **High route (stealth):** Hen's goat trail along the canyon lip, giving rifle positions over the dam
    for Lettie and a drop onto the pump tower's back ladder.
  - **Creek bed (loud):** straight up the dry bed. Cover behind boulders and the cement wagons.

**[The dam: a raw cement wall eight metres high across a narrow throat of the canyon, a timber sluice
gate in its centre with a big iron gate wheel on a walkway, a wooden windmill pump tower on the east
side feeding a pipe that runs off south-east toward Last Resort. A lake has backed up behind the dam,
blue and absurd in the desert. Grey coats and iron badges on the walkway. SERGEANT KNELL, broad, no
neck, no expression, eats a peach with a knife.]**

> **KNELL:** *(seeing them, not stopping the peach)* Company property. Turn around.
> **CASH:** The Fenwick claim is senior.
> **KNELL:** Don't know what that means.
> **CASH:** It means you're standing on her water.
> **KNELL:** *(finishing the peach; throwing the stone into the lake)* Then she should come and get it. *(He stands.)* Wait. I know that horse. Gold horse. Coldwell's got a sheet on a gold horse. *(to his men, flatly)* Clear 'em.

### 3. Shootout: "Cement and Peaches"
- Six to eight Ironside riflemen (live ammunition; no invitations; standard Ironside AI). Knell on the
  walkway with a scattergun.
- **Cover objects:** cement sacks (dust puff on hit; a sack shot three times bursts into a grey cloud
  that blinds anyone in it for 2 s), the cement wagons, the gate wheel housing.
- **Pump tower sniper:** a rifleman on the windmill platform pins the creek bed. Hint after 20 s pinned:
  **LETTIE:** "The tower's got a brake lever on the gearbox. Red. Shoot it off and that windmill's going
  to have opinions." Shooting the brake frees the blades: they whip round at full wind and sweep the
  sniper off the platform into the lake (splash, swims to shore, sits on a rock, out of the fight).
- **Ironside barks:** "Gold horse! There's the gold horse!" / "Coldwell pays double for the rider!" /
  "Who's the woman with the rifle?" *(LETTIE: "Forty-six.")* / "Mind the cement, mind the—" *(cloud)* /
  "I can't see! Is that cement or fog?" / "There's no fog in the desert, Dunn!" / "Then it's cement!"
- **Gang barks:**
  - **LETTIE:** "Forty-six to forty-three. Stop counting yours, you'll embarrass yourself."
  - **LETTIE:** "Man on the walkway's reloading. He's slow. He's thinking about the peach."
  - **HEN:** "Two coming round the east side. Heavy one limps. Shoot the other one first."
  - **HEN:** *(after a FOCUS kill)* "You fight like you were taught."
  - **CASH** *(FOCUS, voice of Maître Fontcourt in his head)*: *"Posture, young master. Water finds its level. So does a gentleman."*

### 4. Open the sluice
- Once the walkway is clear, cross to the gate wheel and turn it (hold `[INTERACT]`, 6 s, interruptible
  by damage). Lettie covers from the canyon lip.
- **Knell's last stand:** at 50% wheel progress Knell, who has been playing dead behind the cement,
  stands up with the scattergun. Short duel prompt: draw and fire within 1.2 s (aimed at Knell's gun hand
  for honor +2, or anywhere). Knell falls back into the wet cement up to his knees and is stuck there.
  > **KNELL:** *(stuck, furious, calm)* Coldwell will hear about this.
  > **CASH:** Tell him the Fenwick claim is senior.
  > **KNELL:** *(beat)* What does that MEAN.

**[The gate lifts. Water roars through the sluice and goes white down the canyon. Behind it the absurd
blue lake starts to sink. Far below, a small cheer that is mostly Jory.]**

```choice
id: ch5_prior_appropriation.the_dam
prompt: "(The gate is open. The cement wall still stands. Hen is looking at the dynamite crate on the cement wagon. Lettie is looking at you.)"
witnesses: [chr_hen, chr_lettie]
options:
  - key: a
    label: "Leave the gate open."
    tag: kind
    line: "CASH: Leave it open. Wedge it. The Fenwicks get their water, the spring gets its water, and the spa gets whatever's left. That's how it's supposed to work. Senior first."
    reply:
      - "LETTIE: You're sharing with the railroad?"
      - "CASH: I'm sharing with the order things happened in."
      - "HEN: (jamming a cement-wagon axle under the gate) Fair."
      - "LETTIE: (writing on her hat band) Forty-six to forty-three. Minus one for being reasonable."
    effects: {honor: 3, flags_set: [sorry_creek_shared]}
  - key: b
    label: "Blow the dam."
    tag: rough
    line: "CASH: Hen. How many sticks in that crate?"
    reply:
      - "HEN: Twelve."
      - "CASH: Goldie would say three."
      - "HEN: Goldie isn't here."
      - "(They use six. The dam comes down in a long, satisfying, grey cough. The canyon smells of wet stone for a mile.)"
      - "LETTIE: (wiping cement off her face, grinning) That's the best thing you've done all year."
      - "(Wanted level in the Scorch +1. The H.T. posts a $150 reward for 'the demolition of a beneficial use'.)"
    effects: {cover: 3, honor: 1, flags_set: [sorry_creek_dam_blown], loyalty: {chr_lettie: 1}}
  - key: c
    label: "Charge the spa a toll."
    tag: cruel
    line: "CASH: Leave the gate where it is. Leave a note for the Company. Water's still for sale. The price has changed. Payable to Plenty, monthly."
    reply:
      - "HEN: (not moving) You'll make Orpha a water company."
      - "CASH: I'll make her a rich one."
      - "HEN: (after a long time) That's what they all say first."
      - "(The note is pinned to the gate wheel. Orpha will collect $40 a month until Chapter 7. She will not thank him for it. She will spend it on a schoolteacher.)"
    effects: {honor: -2, money_usd: 0, flags_set: [sorry_creek_toll]}
```

### 5. Back to Plenty
- Ride the new water down. It runs ahead of the horses all the way; Biscuit tries to drink from it at a
  gallop and has to be talked out of it.
- **[Plenty. The ditch is running. The windmill pump catches and starts lifting real water into the
  trough with a cough of rust. ORPHA stands ankle-deep in the ditch with her eyes shut. JORY is in it up
  to his waist, fully dressed.]**
  > **ORPHA:** *(eyes still shut)* I'm not going to cry in front of outlaws.
  > **LETTIE:** We'll look at the mountains.
  > **ORPHA:** There aren't any mountains.
  > **LETTIE:** We'll look at where they'd be.
- **GEDGE** is sitting on the ditch bank under his umbrella with the ledger on his knees.
  - If `gedge_convinced`: **GEDGE:** "I've entered it. Senior right restored by... I've written 'a passing authority'. I hope you don't mind. I didn't know what else you were."
  - If `promised_gedge`: **GEDGE:** "I've filed your promise, sir. Drawer three. It's in excellent company."
  - Otherwise: **GEDGE:** "The Company will send more men. It always sends more men. But I'll be slow writing to them. I'm a very slow writer when I want to be."
- **JORY** *(to Cash, from the ditch)*: "When I grow up I'm gonna be an outlaw just like you." **ORPHA:** "You're going to be a water lawyer." **JORY:** "An outlaw water lawyer!" **CASH:** *(automatically)* "There's a great deal of money in it." *(Lettie turns her head. Cash adjusts his hat. Tiny slip -2.)*

---

## Part 4: Ask me in the spring

**[Mild Peril, night. The spring is running into its basin again with a sound like someone pouring tea in
the next room. DEE has a wet stew on. The CAPTAIN raises a tin cup: "Step Eleven, Part One. Complete."
THE GANG, flatly: "Step Eleven, Part One." Later, the fire is low. CASH goes to the spring to fill
Biscuit's bucket. HEN is sitting on the rock beside it, as if she has been there all evening.]**

**If `hen_ask_in_spring` (from `ch4_snow_tracks`):**

> **HEN:** You said ask you in the spring.
> **CASH:** I meant the season.
> **HEN:** *(pointing at the spring with two fingers, without looking at it)* This is a spring.
> **CASH:** That's not—
> **HEN:** You also said "*qui prior est tempore*" to a water bailiff today. In front of Lettie. Lettie's going to think about that for a week, and then she's going to decide you read it on a tobacco tin, because that's what Lettie does with you. I don't do that. *(beat)* So. It's spring.

```choice
id: ch5_prior_appropriation.spring
prompt: "HEN: So. It's spring."
condition: "flag(hen_ask_in_spring) && !in_the_know(chr_hen)"
witnesses: [chr_hen]
options:
  - key: a
    label: "Tell her."
    tag: confess
    line: "CASH: (sitting down on the rock beside her; a long breath) Cornelius Phineas Harrowgate. The Fourth. The railroad's mine, if I go and sit in a chair in Grand Terminus before the autumn. I'm not going to. That's the whole of it."
    reply:
      - "HEN: (a long silence; the spring keeps pouring) Took you long enough."
      - "CASH: You knew."
      - "HEN: Your boots. The first week. I've been waiting five years for you to say it. You'd be surprised how long five years is when you're waiting for a man to talk."
      - "CASH: Why didn't you say?"
      - "HEN: Wasn't my name to say. (She stands. Stops.) Two Plunketts on the west rim since dusk. One's got a cello. They're not coming down. They're just letting you know."
    effects: {cover: 0, honor: 2, flags_set: [hen_in_the_know, hen_told_at_spring], loyalty: {chr_hen: 2}}
  - key: b
    label: "Lie, gently."
    tag: deflect
    line: "CASH: There's nothing to tell, Hen. I had a schoolteacher who liked Latin. That's all it ever was."
    reply:
      - "HEN: (looking at the water, not at him) All right."
      - "CASH: All right?"
      - "HEN: I asked in the spring. You answered in the spring. (She stands.) That's twice you've lied to me where there's water. I'll remember which places."
    effects: {cover: 5, flags_set: [hen_lied_to_at_spring], loyalty: {chr_hen: -1}}
  - key: c
    label: "\"Ask me in the autumn.\""
    tag: half_truth
    line: "CASH: Ask me in the autumn. After Grand Terminus. I'll know the answer by then. I swear I will."
    reply:
      - "HEN: (for the first time in the game, she nearly laughs) There's no spring in the autumn."
      - "CASH: There's this one. It runs all year now."
      - "HEN: (standing; a hand on his shoulder, briefly) Autumn, then. I'll bring a calendar."
    effects: {cover: 2, flags_set: [hen_ask_in_autumn], loyalty: {chr_hen: 1}}
```
- **Builders:** `hen_lied_to_at_spring` replaces her `ch5_the_long_ride` trial line with: "He lied to me
  in the snow. Then he lied to me at the spring. I'm starting to think it's the water." If
  `hen_ask_in_autumn` and the reveal happens before she can ask, her trial line is: "He said ask him in
  the autumn. *(She looks at the sky.)* It's autumn."

**If Hen is already In the Know:**
> **HEN:** Two Plunketts on the west rim. One has a cello. One has a second cello.
> **CASH:** Two cellos?
> **HEN:** I think they're going to play us to sleep.
> **CASH:** Plunkett never naps.
> **HEN:** Doesn't mean they don't want you to.

**Otherwise (no flag, not In the Know):** Hen says only: "You talked like a lawyer today. I'm not asking.
I'm saying." and goes to bed. Tiny slip -2 is **not** applied; this is texture.

**[CASH fills the bucket. Biscuit drinks. DEE, passing with the pot, hands him a tin cup of spring water,
the first of the night, and watches him take it. His little finger is out. She looks at it. He looks at
her. She walks on without a word.]**

**Mission complete.** Title card: none. The Captain, as Cash walks back to the fire: "Fort Contrition at
dawn, children. Fill every canteen you've got."

---

## Fail conditions
- Cash dies (Ironside shoots to kill): checkpoint at the dam approach.
- Hen or Lettie is downed and not revived within 30 s: fail.
- Biscuit collapses from heat in Part 1 (stamina at zero in direct sun for 10 s): soft fail; **HEN:**
  "You rode her into the sun. Walk her. Shade." Checkpoint at last track prompt.
- Turning the sluice wheel is not a fail state if interrupted; it resumes.

## Optional and ambient lines
- **DEACON** *(on return, Part 4)*: "The man I knew, with the ditch. The neighbour came with a shovel. They dug all morning, side by side, and split the water down the middle. *(beat)* The man was me. The neighbour was my brother. We didn't speak for nine years, and then we did." *(Plays straight.)*
- **DEE** *(at the pot)*: "Wet stew. It's different. It's wet."
- **CAPTAIN** *(if `sorry_creek_dam_blown`)*: "You blew up a dam for a stranger, Cash. *(beat)* Step Eleven, Part One and a Half."
- **CAPTAIN** *(if `sorry_creek_toll`)*: "A toll. On the railroad. *(a slow, dangerous pleasure)* I may write that down."
- **ORPHA** *(if visited later, any chapter)*: "Jory's learning his letters. He's up to 'appropriation'. Can't spell it. Can say it at you, though."
- **GEDGE** *(random encounter later in the Scorch, under his umbrella)*: "Good afternoon, sir. I'm on my way to tell a man his water is junior. He's going to shout. I've brought a sandwich."
- **Newspaper (Clarion, Scorch edition):** SPA COLD PLUNGE "TEMPORARILY WARM"; COMPANY "REVIEWING ITS UNDERSTANDING"

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: canteen to Biscuit first (Dee) | -2 | |
| Habit Check: the Latin maxim (Hen, Lettie) | -5 | |
| Bailiff: argue / revolver / promise | -5 / +3 / +2 | +3 / -2 / 0 |
| Disarm Knell's gun hand | | +2 |
| Dam: share / blow / toll | 0 / +3 / 0 | +3 / +1 / -2 |
| "There's a great deal of money in it" (Lettie) | -2 | |
| Spring (if flag): confess / lie / autumn | 0 (Hen In the Know) / +5 / +2 | +2 / 0 / 0 |

## Rewards
- $35 (Ironside saddlebags), 2 boxes rifle cartridges, 4 sticks dynamite (if not used).
- Mild Peril camp: **spring restored**, enabling the camp water barrel upgrade (systems: camp).
- Plenty becomes a friendly hamlet: trough, fast travel post, Orpha sells eggs and gossip.
- Flags: `gedge_convinced` / `promised_gedge`, one of `sorry_creek_shared` / `sorry_creek_dam_blown` /
  `sorry_creek_toll`, and the spring outcome flags above.

## Notes for builders
- **Captured pair:** this mission plays before `ch5_fort_contrition`. Do not spawn Hob, Pip, Virgil or
  Goldie (whichever two are free stay in camp but have no lines here beyond generic camp barks, so the
  scene works with either `cave_saved` value). The Captain's opening line refers to "two of ours" by
  design.
- **Heat:** this is the first Scorch mission with the sun stamina modifier; keep the tutorial hint and
  make overhang shade visible (darker ground tint, 2 to 4 m under ledges).
- **Cement cloud:** reuse the dust-cloud particle with a grey tint; blind = AI accuracy to 10% for 2 s.
- **Windmill brake:** same physics hook as any spinning prop; the sniper ragdolls into water and is
  removed from combat, never killed by the blades (cartoon violence).
- **Hen's spring scene** resolves the `ch4_snow_tracks` "Ask me in the spring" branch. It is a
  confession opportunity outside Hard Questions, which the bible allows only for Hen's Chapter 4 scene;
  treat this as that scene's continuation (same rules: confess sets Hen In the Know, Cover unchanged).
- Sorry Creek, Plenty and the dam are new world locations (see `plot-additions/ch5.md`).
