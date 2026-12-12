# ch5_fort_contrition: Fort Contrition

| Field | Value |
|---|---|
| Chapter | 5, outline mission 2 of 8 |
| Giver | the Captain |
| Start | the map rock, Mild Peril; job at Fort Contrition, the Marshal Service's desert stockade, 9 km south of Last Resort |
| Prerequisites | `ch5_mild_peril` |
| Unlocks | `ch5_taking_the_waters` |
| Gang on the job | the Captain, Cash, Lettie (ridge rifle), Hen (scout), Nell (wagon), Corny, Rufus; plus whichever Glory Hole pair is free: Hob (horses) if `cave_saved == 'hob_pip'`, or Goldie (gate charge) if `cave_saved == 'virgil_goldie'`. Virgil, if free, stays at camp "doing the accounts". |
| Teaches / showcases | approach choice (stealth by night or assault by day), non-lethal takedowns on lawmen (systems: honor cost of killing deputies), jailbreak, wagon escape with a posse in pursuit |
| Length | 18 to 25 minutes |
| Reason to exist | Gets the gang whole again, shows the Marshal is being bought (her desk), and, if Virgil was the one in irons, plants the gold pen. |
| Best laugh | Gage, tied to his own chair, to the empty desk: "Count four, Marshal? Or are we on five?" |

## Location: Fort Contrition
An old cavalry stockade the Territory bought cheap and renamed "for morale". Adobe walls 4 m high
with a timber gate on the north side, two corner towers (one manned), a yard with a well and a mule
pen, an office building (Bligh's desk, Gage's desk, the key board), a mess hut run by **Mrs. Myrtle
Quarles**, and a cell block of six cells. An old irrigation culvert runs under the east wall, dry,
barred with a grate rusted to biscuit. A painted board over the gate: **FORT CONTRITION. Reflect.**

---

## Briefing (cutscene)

**[Morning. The map rock. HEN has drawn the fort in the dirt with a stick. The CAPTAIN stands over it.]**

> **HEN:** Twelve deputies. One tower manned. Gate's timber. There's a culvert under the east wall nobody's looked at since the cavalry left.
> **CAPTAIN:** And the Marshal?
> **HEN:** Rode north at dawn. To Last Resort. Alone, good coat, braid done twice.
> **PRATT:** Twice! A woman braids her hair twice for a wedding or a funeral.
> **HEN:** Or money.
> **CAPTAIN:** Then the fort's got her deputy. *(She smiles, for the first time in the chapter.)* Gage.
> **LETTIE:** Gage once arrested a man for the wrong count and apologised to him for an hour.
> **CORNY:** *(from his bedroll, eyes shut)* Certainly a gentle sort.
> **CAPTAIN:** We go in, we get our people, we come out, and nobody wearing a tin star goes in the ground. Step Ten.
> **GANG:** Step Ten.

```choice
id: ch5_fort_contrition.approach
prompt: "CAPTAIN: Quiet or loud, Cash? You're the enforcer."
witnesses: [chr_captain, chr_hen, chr_lettie, chr_nell]
options:
  - key: a
    label: "The culvert. Tonight."
    line: "CASH: The culvert. Tonight. Nobody hears a thing."
    reply:
      - "HEN: Grate's rusted. It'll give if you pull, not if you push."
      - "CAPTAIN: Pull, then. Like a gentleman at a door."
      - "CASH: (very quickly) Like a man at a door."
    effects: {flags_set: [fort_stealth]}
  - key: b
    label: "The gate. Noon."
    tag: rough
    line: "CASH: The gate. Noon. Let them see us coming."
    reply:
      - "NELL: (alight) I'll bring the big wagon."
      - "CAPTAIN: Lettie on the ridge. Nobody dies. That's the order."
      - "RUFUS: What do I do?"
      - "CAPTAIN: Be in front of something, Rufus. It's what you're good at."
    effects: {flags_set: [fort_assault]}
```

---

## Objectives

### 1a. Stealth route (`fort_stealth`): the culvert
- Night. Hen and Cash approach on foot from the east wash; Lettie is on the south ridge with the rifle
  (she can drop a lamp or a deputy's hat to cause a distraction on request: `[SIGNAL LETTIE]`).
- The grate: hold `[PULL]` (a push animation does nothing; Hen: "Pull.").
- Inside: the yard at night. Deputies patrol with lanterns. The tower guard, **Deputy Fenton Spade**,
  is asleep upright.
  > **CORNY:** *(over Cash's shoulder, appalled, whispering)* He's asleep. On watch.
  > **CASH:** You sleep on watch every night.
  > **CORNY:** *(offended)* I rest my eyes *vigilantly*. That man is just *asleep*. It's amateur.
- Systems: lawmen in this mission take non-lethal takedowns (choke from behind, pistol-whip, lasso
  and hog-tie). Each takedown plays a short bark from the deputy: "Mm. Nap." / "Tell the Marshal I
  was brave." / "Not the face, I've got a photograph Tuesday."

### 1b. Assault route (`fort_assault`): the gate
- Noon. The gang rides in hard across the flat. Lettie suppresses the tower from the ridge.
- If Goldie is on the job: she blows the gate. "Little stick for the lock. Big stick for the *feelings*." The gate falls inward and flat, like a drawbridge.
- If Goldie is not on the job: Nell rams the gate with the gang's spare wagon (loaded with rocks) at
  full gallop and bails off the box at the last second. "THREE MINUTES FIFTY!" "Three minutes fifty
  from *what*, Nell?" "From *always*!"
- Yard gunfight against 8 deputies. Deputies shoot to wound and shout counts. Honor tracking: any
  deputy killed clears `no_deputy_deaths`.
- Deputy barks: "Throw down your guns or she'll read you the whole list!" / "Is the Marshal back? Is
  she back? She'll be so cross." / "I'm writing your faces down!"

### 2. Bligh's office
**[Either route ends at the office. GAGE is not in it; he's in the cell block with the keys. The
office is neat: two desks, a key board with one hook empty, a ledger, a framed copy of the Marshal
Service oath. On BLIGH's desk, a pocket diary lies open.]**

- Prompt: `[READ]` the diary.
- **[INSERT, diary, in a square, honest hand:]** *"Thurs. Last Resort, noon. Meet the donor. H.T. —
  of course it's the H.T. Wear the good braid. Do not be grateful. Do not be grateful. DO NOT BE
  GRATEFUL."*
- Under the diary, a cheque stub on heavy cream paper, maroon border, a winged locomotive watermark.
  `[HABIT CHECK: refined (hold it to the light and murmur "Harrowgate Number Four stock. They only use that for the Board.") / rough (pocket it) | -2 if any gang member is in the office; otherwise none]`
  > If refined and witnessed: **CAPTAIN** (or whoever is with him): "What's that, Cash?" **CASH:** "Paper." **CAPTAIN:** "You were *smelling* it." **CASH:** "Good paper. Smells good."
- Flag set either way: `saw_bligh_donor_note` (Cash references it in `ch6_bligh` and `ch6_tea_with_wren`).

### 3. The cell block
**[A corridor of six cells. Five are empty. In the sixth: the captured pair. At the end of the corridor,
behind a desk he has dragged in front of the cell door like a barricade, DEPUTY MARSHAL LYMAN GAGE,
holding a ring of keys in both hands, and a ledger under his arm.]**

> **GAGE:** Stop right there! I'm armed! *(He is holding keys.)* I'm armed with *authority*!

**Variant A: Hob and Pip in the cell (`cave_saved == 'virgil_goldie'`).**
**[HOB sits on the bunk, which is too small, with a fort mule's head through the cell window. He is
plaiting its forelock. PIP stands at the bars and lights up like a lantern.]**
> **HOB:** Friend. *(to the mule)* Look, Saint Jerome Wilberforce. It's my friend.
> **CASH:** You named the fort's mule.
> **HOB:** Somebody had to. They were calling him "Mule".
> **PIP:** *(gripping the bars; quietly, not in his Cash voice)* You came.

```choice
id: ch5_fort_contrition.pip
prompt: "PIP: You came. You always come. Why do you always come?"
witnesses: [chr_pip, chr_hob, chr_captain]
condition: "cave_saved == 'virgil_goldie'"
options:
  - key: a
    label: "\"You're mine to come for.\""
    tag: kind
    line: "CASH: Because you're mine to come for. All of you. That's the job."
    reply:
      - "PIP: (fierce, wet-eyed) That's what I'd say. When I'm an enforcer."
      - "HOB: (softly) He would, too."
    effects: {honor: 2, loyalty: {chr_pip: 2}}
  - key: b
    label: "\"Gentleman's obligation.\""
    tag: refined
    line: "CASH: A gentleman never leaves a— (he hears himself) —a fella. In a fort."
    reply:
      - "PIP: (delighted, at once) A GENTLEMAN never leaves a fella in a fort. (to Hob) Write that down."
      - "HOB: I can't write, friend."
      - "PIP: Then I'll SAY it. Every day."
    effects: {cover: -2, flags_set: [pip_gentleman_motto]}
  - key: c
    label: "\"You owe me a dollar.\""
    tag: rough
    line: "CASH: You owe me a dollar."
    reply:
      - "PIP: (laughing, crying a bit) I don't HAVE a dollar."
      - "CASH: Then I'll keep coming till you do."
    effects: {cover: 2, loyalty: {chr_pip: 1}}
```

**Variant B: Goldie and Virgil in separate cells (`cave_saved == 'hob_pip'`).**
**[GOLDIE's cell has a small chemistry set built from a soap bar, a bean tin, a candle stub and a
blanket thread. VIRGIL's cell, next door, is different: a cushion on the bunk, a reading lamp, a
fresh ledger, and a fountain pen with a gold nib, which he is using.]**
> **GOLDIE:** *(waving all eight fingers)* CASH! Don't come any closer. That's not a soap bar any more. *(beat)* It's still a bit of a soap bar.
> **VIRGIL:** *(not looking up from his ledger)* Cash. You're late. I've been docking you.
> **CASH:** *(looking at the lamp, the cushion)* They treat you well, Virgil?
> **GOLDIE:** Virgil had visitors. I had beans.
> **VIRGIL:** *(capping the pen; it goes in his breast pocket, carefully)* A well-wisher.
> **GAGE:** *(helpfully, from behind his desk)* Gentleman came Tuesday. Very nice coat. Marshal didn't like it. Said it wasn't procedure. He said procedure was *his* department, and gave her a— *(he stops)* —I'm not supposed to say that. Is that a count? On me?

```choice
id: ch5_fort_contrition.the_pen
prompt: "VIRGIL: A well-wisher."
witnesses: [chr_virgil, chr_goldie, chr_captain]
condition: "cave_saved == 'hob_pip'"
options:
  - key: a
    label: "\"Nice pen.\""
    line: "CASH: Nice pen, Virgil."
    reply:
      - "VIRGIL: (a fraction too fast) It writes. That's all a pen has to do."
      - "CASH: (taking it, turning it over, an expert's quarter turn) Gold nib. Fourteen carat. Hand-ground. You could buy a horse with it."
      - "VIRGIL: (very still) ...How would you know that, Cash?"
      - "CASH: (handing it back) Robbed a man who had one."
      - "VIRGIL: (writing something down, not in the ledger) Mm."
    effects: {cover: -5, flags_set: [cash_clocked_pen, virgil_suspects_plus]}
  - key: b
    label: "Say nothing."
    line: "(CASH looks at the pen. Then at Virgil. Then away.)"
    reply:
      - "VIRGIL: (relaxing a little) We're four dollars short, by the way. In here. I don't know how."
    effects: {}
  - key: c
    label: "\"Who was he?\""
    line: "CASH: Who was the gentleman, Gage?"
    reply:
      - "GAGE: Didn't give a name. Had a cane with a little silver train on it. Very nice train."
      - "(CASH's face does something. Only VIRGIL sees it.)"
      - "VIRGIL: You know him, Cash?"
      - "CASH: I know the cane."
    effects: {cover: -2, flags_set: [cash_knows_thaddeus_visited, virgil_suspects_plus]}
```

### 4. Gage and the keys

> **GAGE:** *(bracing behind the desk)* The Marshal said hold the keys. So I'm holding them. With both hands. I've been holding them for six hours. My hands have gone a bit strange.

```choice
id: ch5_fort_contrition.gage_keys
prompt: "GAGE: I'm holding them. With both hands."
witnesses: [chr_captain, chr_corny, chr_rufus]
options:
  - key: a
    label: "Knock him out."
    tag: rough
    line: "(CASH vaults the desk and lays Gage out with one tidy punch, catching the keys before they hit the floor.)"
    reply:
      - "GAGE: (from the floor, dreamily) ...Count... seven?"
      - "RUFUS: That was a lovely punch."
      - "CASH: Thank you."
      - "RUFUS: You caught the keys. Like a fella catching a lady's glove."
    effects: {cover: -2, flags_set: [gage_knocked_out]}
  - key: b
    label: "Ask him nicely."
    tag: refined
    line: "CASH: (gently) Deputy. I wonder if I might trouble you for the keys."
    reply:
      - "GAGE: (instantly, holding them out) Oh, well, since you— (he stops; he's already holding them out) Oh no."
      - "CASH: (taking them) Thank you."
      - "GAGE: (miserably) Nobody ever asks. People just shoot near me."
      - "CAPTAIN: (to Cash, low) Where'd you learn to ask like that?"
      - "CASH: Waiting tables."
      - "CAPTAIN: You've never waited a table in your life."
      - "CASH: I've watched it done very closely."
    effects: {cover: -2, honor: 2, flags_set: [gage_asked_nicely]}
  - key: c
    label: "Read him his charges."
    line: "(CASH takes the ledger from under Gage's arm, sits him in his own chair, ties him to it with his own lasso, and opens the book.)"
    reply:
      - "CASH: Deputy Marshal Lyman Gage. Count one: holding the keys. Count two: holding them badly."
      - "GAGE: That's fair."
      - "CASH: Count three: insolence, which isn't a crime, but I'm noting it."
      - "GAGE: (reflexively, to Bligh's empty chair across the room) Count four, Marshal? Or are we on five?"
      - "(Silence. Everyone looks at the empty chair.)"
      - "GAGE: (quietly) ...She's not here, is she."
      - "CORNY: (kindly) No, Deputy."
      - "GAGE: I do that at home."
    effects: {cover: 2, honor: 1, flags_set: [gage_charged]}
```

### 5. Out
- Unlock the cell. The freed pair grab their gear from the evidence locker (systems: their personal
  weapons; Goldie's old dynamite satchel, labelled by a deputy "DO NOT TOUCH. DO NOT LOOK AT."). If
  Variant B, Virgil takes his ledger *and* the cushion.
- Objective: **Get to the wagon.** The prison wagon in the yard (barred box, "PROPERTY OF THE
  TERRITORY MARSHAL SERVICE. Reflect.") is the getaway vehicle. Nell is on the box.
- Alarm: the bell in the tower rings (if stealth was clean until now, the ringing is Deputy Spade
  waking up and ringing it by reflex: "WHA— FIRE? Fire. Somebody's. *Bell.*").

### 6. Wagon escape
- Nell drives; Cash rides alongside on Biscuit (or stands on the wagon's roof; player's choice at
  the gate). 6 to 10 deputies on horseback pursue across the flat toward the badlands. Cover from a
  dry wash, a burned homestead, and a stand of Joshua-like yucca.
- Non-lethal tools are highlighted on-screen for this sequence: shooting a deputy's hat makes him
  stop to pick it up (systems: hat-shot "morale" reaction for lawmen); shooting a saddle cinch drops
  a rider unhurt.
- Ride barks:
  > **NELL:** I'm driving a *prison*. I've never driven a prison. She handles like a church with a grudge.
  > **CAPTAIN:** Hats, Cash! Shoot their hats!
  > **LETTIE** *(over the rise, riding in from the ridge)*: That's six hats. Six to me, four to you.
  > **CASH:** You weren't counting hats before.
  > **LETTIE:** I'm counting hats *now*.
  > **GOLDIE** *(Variant B, inside the barred box)*: Can I throw something? I won't throw it hard. I'll throw it *politely*.
  > **HOB** *(Variant A, riding Turnip Augustine bareback, the fort mule trotting behind on its own)*: He followed us, friend. He's coming with us. It's decided.
- Lose the posse: break line of sight in the badlands for 20 s, or cross the **Saltpan** (the
  deputies won't follow onto the crust; a deputy calls after them: "WE'LL BE HERE! WE'LL BE RIGHT
  HERE! REFLECTING!").

### 7. Home to Mild Peril
**[Dusk. The wagon rolls through the Gullet. At camp, the two bedrolls by the fire. SERGEANT gets off
one and goes to the rescued pair, tail going like a metronome. DEE is already ladling.]**

> **DEE:** Sit. Eat. It's a different stew.
> **HOB** / **GOLDIE:** *(whichever is first)* What's different about it?
> **DEE:** You're here.

**[Hold on the bedrolls, filled. No joke. Then CORNY, settling at the edge of the light, eyes closed:]**

> **CORNY:** Nothing to report. Everybody.

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| The prison wagon is stopped (Nell downed or horses shot) | Fail: "Reflect." Restart at Objective 6. |
| Cash is arrested (systemic: lassoed and held by deputies for 5 s) | Fail: "Count nine: getting caught in your own jailbreak." Restart at last checkpoint. |
| The freed pair is left behind at the fort when the wagon leaves the yard | Fail: "You came. You didn't stay." Restart at Objective 5. |

Killing deputies does **not** fail the mission; it costs honor and Bligh reads the names in `ch6_bligh`.

## Optional and ambient lines
- **MRS. HESTER QUARLES** (fort cook, if the player enters the mess hut): "You're the ones come for the big fella and the boy? Take this. *(a tin of biscuits)* The boy was polite. Said 'pardon' when he sneezed. I've not had a 'pardon' in this fort in eleven years." (Variant B: "You're the ones come for the lady with the soap? Take her. Please. Take the soap too.")
- **DEPUTY ORRIN SPADE** (if woken and tied up instead of knocked out): "I wasn't sleeping. I was guarding with my eyes shut. It's a technique." **CORNY:** *(muttering)* "It is *not*."
- **GAGE** (if left tied, as the gang leaves): "Leave the door open, please! Not for escaping! For the *air*!"
- **A DEPUTY** (taken down, holding his hat): "Was that Cash Calloway? The one from the poster? He's got very nice manners for a— *(lasso tightens)* —mm."
- **RUFUS** (in the yard): "I've been in a fort before. As a prisoner. Twice. And once by mistake as a fort."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: identifying the H.T. paper (witnessed) | -2 | |
| Pip: "mine to come for" / "gentleman" / "a dollar" | 0 / -2 / +2 | +2 / 0 / 0 |
| Pen: "nice pen" / nothing / "who was he" | -5 / 0 / -2 | |
| Gage: knock out / ask nicely / read the charges | -2 / -2 / +2 | 0 / +2 / +1 |
| No deputy deaths (`no_deputy_deaths` still set at mission end) | | +5 |
| Each deputy killed (systemic) | | per systems (-2 suggested) |

## Rewards
- The captured pair returns to camp; their camp stations reopen.
- The fort mule (Variant A only): **Saint Jerome Wilberforce**, a camp animal Hob insists on keeping.
  Carries no saddlebags. Follows Hob. Bites nobody, which Rufus finds suspicious.
- Prison wagon (can be kept as a camp wagon skin: "PROPERTY OF THE TERRITORY MARSHAL SERVICE.
  Reflect.").
- Collectible: Bligh's pocket diary page ("DO NOT BE GRATEFUL").
- Wanted level in the Scorch raised; posse patrols appear on the Last Resort road.

## Notes for builders
- Flags read: `cave_saved`. Flags set: `fort_stealth` / `fort_assault`, `saw_bligh_donor_note`,
  `no_deputy_deaths`, `virgil_suspects_plus` (Chapter 5 Virgil barks sharpen), `gage_charged` (Gage
  opens his Chapter 6/7 scenes with "I've been reading myself my charges, at home. It helps.").
- Variant B is the only place the player sees Thaddeus has visited Virgil in custody (plot.md Ch4
  note). Keep the gold pen as a visible prop on Virgil's character model for the rest of Chapter 5.
- Gage is non-lethal-only in this mission (plot armour: he must survive to Chapter 7). Shooting him
  plays a graze and he faints.
- The mule has no AI requirements beyond "follow Hob". Do not let it be ridden.

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_fenton` | Deputy Fenton Spade | Marshal Service deputy, tower guard | Fort Contrition, the Scorch | Sleepy and defensive about it: "guarding with my eyes shut" | `ch5_fort_contrition` |
| `chr_myrtle` | Mrs. Myrtle Quarles | Fort cook | Fort Contrition, the Scorch | Brisk, kind to polite prisoners, starved of "pardons" | `ch5_fort_contrition` |
