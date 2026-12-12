# ch6_bligh: The Marshal's Ledger

| Field | Value |
|---|---|
| Chapter | 6, mission 6 |
| Giver | Cash (self-given; journal objective from `ch6_rain_check`) |
| Start | Middling Crossing: Marshal Bligh's task-force camp at the bayou ferry, Thursday night |
| Prerequisites | `ch6_rain_check`, holding the Consolidation Ledger (`ledger_stolen`) |
| Unlocks | `ch6_stiltwater` (Friday night) |
| Gang present | none in camp. Hen Okafor watches from the far treeline (revealed at the end). |
| Teaches | the **walk-in**: a tense unarmed approach through an enemy camp where any hostile input fails the mission. |
| Length | 12 to 15 minutes |
| Reason to exist | The honest lawman learns who's paying her. Cash chooses whether to hand over the only leverage he has. |
| Best laugh | Bligh: "Count fourteen: walking into a Marshal's camp unarmed. Not a crime. Very stupid. Noting it." |

## Location: Middling Crossing
Where the Adequate road meets the bayou: a rope ferry, a ferryman's shack, and on the dry bank a
Territory Marshal Service camp of twelve tents, a picket line of thirty horses, two supply wagons with
*T.M.S.* stencilled on them, a cook fire, and a big command tent with a lantern inside. Fresh and new:
every saddle, every rifle, every tent. Someone has paid for all of it.

---

## Opening

**[Night. The rain has stopped; everything drips. CASH ties skiff three at the ferry landing on the far
side of the channel and looks across at the camp: thirty men, lanterns, the glint of new rifles.]**

**[He takes out his revolver, his rifle, his knife. He lays them on the skiff's bench, one by one, the
way a man lays a table.]**

> **CASH:** *(to himself)* Good evening, Marshal. *(beat)* No.
> **CASH:** Marshal. *(beat)* No.
> **CASH:** I've come to— *(He stops. He tucks the Ledger under his arm and gets on the ferry.)*

---

## Objectives

### 1. Disarm
- Prompt: `[LEAVE WEAPONS]` at the skiff. All weapons go into the skiff's locker (they are returned on
  leaving). The player can refuse; if Cash crosses armed, a deputy spots the holster at the ferry
  landing and the camp turns out: the mission becomes the fail state below.
- **[The ferry. CASH pulls the rope, hand over hand, alone, across 40 m of black water. On the other
  side, one by one, lanterns turn toward the ferry.]**

### 2. The walk
- **Mechanic: the walk-in.** Cash walks from the landing to the command tent (90 m) through the camp.
  Deputies form a corridor and raise rifles. The player controls only walking pace and the camera.
  Any of these fails the mission: running, crouching, reaching toward a deputy, or stopping for more
  than 10 s. The heartbeat audio rises; time does not slow (FOCUS is disabled: *"Your hands are empty.
  There is nothing to aim."*).
- Deputies' lines as he passes (each triggered by proximity):
  > **DEPUTY 1:** That's him. That's Calloway.
  > **DEPUTY 2:** He's got a book.
  > **DEPUTY 3:** Is it a bomb?
  > **DEPUTY 2:** It's a *book*, Harlan.

  > **DEPUTY 4:** He's walking like a man going to church.
  > **DEPUTY 1:** He's walking like a man going to *his own* church.
- Halfway, **DEPUTY MARSHAL HATTIE BRANNOCK**, thirties, sharp, a shotgun crooked in her arm, steps
  into the corridor in front of him.

> **HATTIE:** Hands where I can see them.
> **CASH:** *(holding up the Ledger with both hands, like a hymnal)* They're on the book.
> **HATTIE:** What book?
> **CASH:** Your book. You just don't know it yet.
> **HATTIE:** *(long look; then, over her shoulder)* Gage! Get the Marshal!

**[From the command tent, DEPUTY MARSHAL LYMAN GAGE pokes his head out with a pen in his mouth and a
ledger under his arm.]**

> **GAGE:** *(around the pen)* She's reading, Hattie.
> **HATTIE:** It's Cash Calloway.
> **GAGE:** *(the pen falls out)* ...Is that a count?

### 3. The Marshal
**[The command tent. A camp table covered in paper, a map of the bayou with pins, a lever rifle
leaning on the tent pole. MARSHAL TEMPERANCE BLIGH, grey braid, spectacles, sits reading a thick
ledger of her own: every crime the Grim Particulars ever committed. She finishes the line she's on.
She marks her place with a cartridge. She looks up.]**

> **BLIGH:** Calloway.
> **CASH:** Marshal.
> **BLIGH:** You walked into my camp.
> **CASH:** I did.
> **BLIGH:** Unarmed.
> **CASH:** Yes.
> **BLIGH:** *(writing on a fresh line)* Count fourteen: walking into a Marshal's camp unarmed. Not a crime. Very stupid. Noting it.

`[HABIT CHECK: refined (take off his hat in the presence of a lady seated at her desk) / rough (keep it on) | 0]`
- If **refined**: **BLIGH:** *(not looking up)* "Put your hat back on, Calloway. It's wet in here and
  I'm not your aunt."
- If **rough**: **BLIGH:** *(not looking up)* "Hat on indoors. Count fifteen. That one's just for me."

- If `bligh_owes` (Cash freed her from the log carriage in Chapter 3):
  > **BLIGH:** *(still writing)* You pulled a log off me at the sawmill. I didn't thank you.
  > **CASH:** You were reading me my counts at the time.
  > **BLIGH:** I was. *(beat)* That's the last thing I owed you. We're square. Remember that, whatever happens in the next ten minutes.

### 4. The Ledger
> **CASH:** Somebody's paying for your posse, Marshal.
> **BLIGH:** *(sharp)* I said that. At Halfway Tank. You were on a train roof.
> **CASH:** You said you'd like to know who before you let them buy you.
> **BLIGH:** I did.
> **CASH:** *(laying the black book on her table, opening it to a marked page, turning it to face her)* Page three hundred and six.

**[BLIGH looks at him for a long moment. Then she pulls the lantern closer and reads.]**

**[THE SILENCE. This is a held, uncut beat of at least twenty seconds of game time. No music. The
lantern hisses. Frogs outside. Somewhere a horse shifts. The camera stays on BLIGH's face as she reads
one page, then turns back a page, then forward three, then all the way to the front, then to 306
again. CASH stands. GAGE stands in the tent flap, not breathing. The player cannot skip this.]**

**[Page 306, visible over her shoulder in Thaddeus's hand: *Civic donation, Territory Marshal Service,
$40,000. Article Twelve Account. Object: conviction of C.P.H. IV before closing gavel. Note: the Marshal
is honest. Do not inform her. Honest is cheaper.*]**

**[BLIGH closes the book. She takes off her spectacles. She folds them. She sets them very precisely on
top of the Ledger.]**

> **BLIGH:** Gage.
> **GAGE:** Marshal.
> **BLIGH:** The new saddles. Who paid for the new saddles?
> **GAGE:** *(checking his own ledger)* The... Territory, Marshal. A civic donation.
> **BLIGH:** And the rifles.
> **GAGE:** Civic donation.
> **BLIGH:** And the coffee.
> **GAGE:** *(very small)* Civic donation.
> **BLIGH:** *(quietly)* It's very good coffee, Lyman. I've been saying that for three months. *(beat)* "Honest is cheaper."

**[She stands. She picks up her own ledger: the Grim Particulars' crimes.]**

### 5. The counts
> **BLIGH:** Cash Calloway. Stand up straight.
> **CASH:** I am.
> **BLIGH:** Straighter. *(He somehow manages it.)* I'm going to read you your charges, because that's my job, and I'm going to do my job if it's the last clean thing in this Territory.
> **BLIGH:** Count one: robbery of the mail. Count two: robbery of the express. Count three: insolence, which isn't a crime—
> **GAGE:** *(reading along)* —but she noted it.
> **BLIGH:** Count four: robbery of a payroll. Count five: robbery of a private residence, Harrowgate Hall—*(She stops. She looks at him.)* Your own house.
> **CASH:** My mother's.
> **BLIGH:** *(writing a small note in the margin)* Count six: a gala. Counts seven and eight: the Gilded Comet. Count nine: a scrip store. Count ten: that was actually decent of you. Not a crime. Count eleven: a mine. Count twelve: a bank. Count thirteen—
> **GAGE:** Thirteen's the bank again, Marshal, it's in twice—
> **BLIGH:** Then it's in twice, Lyman. *(beat)* Count fourteen: tonight. *(She closes the book.)* I'm going to arrest you, Calloway. Not here. Not tonight. In front of everybody, with my own money, properly.
> **CASH:** When?
> **BLIGH:** When I've arrested the man who bought my coffee.

### 6. Give it or keep it
**[She pushes the Consolidation Ledger back across the table toward him. Her hand stays on it.]**

> **BLIGH:** That book's evidence. In my hands it's a federal case and a warrant for the Acting Chairman of the biggest railroad in the country. In yours it's a weapon. *(beat)* I can't make you give it to me. You walked in here unarmed. I'm not going to make you leave the same way.

```choice
id: ch6_bligh.ledger
prompt: "BLIGH: In my hands it's a case. In yours it's a weapon."
witnesses: []
options:
  - key: a
    label: "Give it to her."
    tag: kind
    line: "CASH: (taking his hand off the book) It was always yours, Marshal. He just wrote it."
    reply:
      - "BLIGH: (drawing it to her side of the table, setting her spectacles back on it) Gage. Evidence locker."
      - "GAGE: We don't have an evidence locker, Marshal."
      - "BLIGH: Then get the coffee tin and empty it. (beat) Pour the coffee in the bayou."
      - "GAGE: (stricken) All of it?"
      - "BLIGH: All of it."
    effects: {honor: 10, flags_set: [ledger_delivered]}
  - key: b
    label: "Keep it. Leverage."
    line: "CASH: (drawing the book back) Not yet. I might need it to make him listen."
    reply:
      - "BLIGH: (nodding slowly, without approval) Then keep it dry. (beat) You know where to find me. I'll be in Grand Terminus. With my own coffee."
      - "CASH: It isn't that I don't trust you."
      - "BLIGH: Course it is, Calloway. You've never trusted anybody. I've read your file. It's mostly running."
    effects: {flags_set: [ledger_kept]}
```
- `ledger_kept`: the Ledger can still be delivered in `ch7_the_courthouse` (plot.md).

**[BLIGH takes off her spectacles again and rubs her eyes.]**

> **BLIGH:** One thing I don't understand. Your family owns a newspaper, Calloway. The *Clarion* would have run that page on the front by Sunday. Why walk it into my camp?

```choice
id: ch6_bligh.why_me
prompt: "BLIGH: Why walk it into my camp?"
witnesses: []
options:
  - key: a
    label: "\"Because you're honest.\""
    tag: kind
    line: "CASH: Because you're honest, Marshal."
    reply:
      - "BLIGH: (flat) Honest is cheaper. I read that today. (beat) Try again."
      - "CASH: Because he paid for an honest Marshal, and I'd like him to get what he paid for."
      - "BLIGH: (a long look; then she writes something down) ...That one I'll allow."
    effects: {honor: 1}
  - key: b
    label: "\"I don't own it. Yet.\""
    tag: refined
    line: "CASH: I don't own the Clarion, Marshal. Not yet."
    reply:
      - "BLIGH: (very dry) 'Not yet.' (She writes it down.) Count sixteen: talking like a man who's about to own a newspaper."
      - "GAGE: Is that a crime, Marshal?"
      - "BLIGH: Not yet, Lyman."
    effects: {}
  - key: c
    label: "\"So you can arrest me after.\""
    tag: half_truth
    line: "CASH: Because when this is over, you're going to arrest me. I'd rather it was you."
    reply:
      - "BLIGH: (staring at him; then, quietly) That's the first good reason anybody's given me for anything in three months."
      - "CASH: It's not a reason. It's a preference."
      - "BLIGH: Out here, Calloway, that's the same thing."
    effects: {honor: 2, flags_set: [bligh_respects]}
```

### 7. Friday
**[BLIGH picks up a telegram from her table. She reads it to him. Tonelessly.]**

> **BLIGH:** Came this afternoon. "Ironside conducting property clearance, Mudcat Bayou, Friday night. Marshal Service requested to stand by and take custody of survivors. Compliments, T. Harrowgate, Acting Chairman."
> **CASH:** *(very quietly)* Survivors.
> **BLIGH:** It doesn't say where.

- If `ledger_delivered`:
  > **BLIGH:** *(folding the telegram)* I'll be standing by, Calloway. At the mouth of whatever lagoon this is. And nobody goes in on a warrant of mine Friday night. *(beat)* Nobody grey comes out on one, either.
  > **CASH:** You'd hold a channel against Ironside?
  > **BLIGH:** I'd hold a channel against anybody who bought my coffee. *(to Gage)* Find out where. Ask the ferryman. Ferrymen know everything and hate everybody; it's very useful.
  - Sets `bligh_holds_gullet`. In `ch6_stiltwater`, Bligh's posse blocks Ironside's reinforcement wave.
- If `ledger_kept`:
  > **BLIGH:** *(folding it)* I'll be there. To arrest whoever's left. *(beat)* I'd prefer there to be somebody left, Calloway. Try and see to it.

### 8. Leaving
**[CASH walks back down the corridor of deputies. They lower their rifles as he passes, one at a time,
without being told. HATTIE BRANNOCK falls in beside him for a few steps.]**

> **HATTIE:** She's going to arrest you, you know. Properly.
> **CASH:** I know.
> **HATTIE:** She's never once said "properly" before. *(beat)* I think she likes you.
> **CASH:** I think she likes the coffee.

**[He pulls himself back across on the ferry rope. Halfway across, he looks up at the far treeline.
A figure stands in the cypress on the bank above the skiff, rifle across her back, as still as a
tree. HEN OKAFOR. She has seen everything. She looks at him for a long moment. Then she steps back
into the dark and is gone.]**

- `[Trust +5, "Word gets back"]` floats up if `ledger_delivered`. (Hen saw him hand it over.) If kept,
  Trust +2 (Hen saw him walk in unarmed; that counts for something).

**Mission complete.**

---

## Fail conditions
- Crossing armed, running, crouching, reaching toward a deputy, or stopping for 10 s during the walk:
  the camp opens fire. **[Card: "THE MARSHAL'S MEN ARE VERY WELL EQUIPPED."]** Restart at the ferry.
  (On the retry, Gage, from the tent: "Count fourteen again, Marshal?" Bligh: "Same count, Lyman.")
- Firing on the camp from range at any point: mission fail, and Bligh's posse becomes hostile for the
  rest of the chapter until the mission is retried.

## Optional and ambient lines
- **FERRYMAN** *(on the near bank, if spoken to before crossing)*: "Thirty deputies. New boots, every
  one. In all my years I never saw a Marshal with new boots. Somebody's sweet on her."
- **DEPUTY** *(cook fire, as Cash passes)*: "Best coffee I ever had." / "Don't say that near the
  Marshal. She's been saying it too much. It's making her suspicious."
- **GAGE** *(as Cash leaves)*: "Mr. Calloway? For the ledger. Is it 'Calloway' or the other one?"
  **CASH:** "Both, Lyman." **GAGE:** *(writing)* "...I'm going to need a bigger column."
- **HATTIE** *(if Cash took his hat off for Bligh)*: "Took his hat off for the Marshal. Nobody does
  that. She hated it. She'll be talking about it for a week."

## Cover / honor / Trust

| Event | Trust | Honor |
|---|---|---|
| Give the Ledger / keep it | | +10 / 0 |
| Why me: honest / not yet / arrest me | | +1 / 0 / +2 |
| Hen sees (delivered / kept) | +5 / +2 | |
| Habit Check (no gang witness in the tent) | 0 | |

Expected Trust leaving this mission: 41 to 87.

## Rewards
- Flags: `ledger_delivered` or `ledger_kept`; `bligh_holds_gullet` (if delivered).
- Collectible: Bligh's charge sheet, counts one to fourteen, in her hand, left on the ferry for him by
  Gage ("She said you'd want a copy. For your records.").
- Weapons returned at the skiff.

## Notes for builders
- The twenty-second reading silence is mandatory and unskippable. It is the chapter's third straight
  beat and the hinge of the Bligh arc. Test it with players who want to skip: they should not be able to.
- Deputies' rifles are new-model lever actions (gunplay agent: give them a distinct factory-fresh sheen
  to sell "somebody paid for this").
- Bligh's counts list is a recap of the main robberies of Chapters 1 to 5; Chapter 1 to 5 writers may
  change the specifics, but keep count three (insolence), count ten (decent), and the bank in twice.

## New named characters (this mission)
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_hattie` | Deputy Marshal Hattie Brannock | Bligh's second deputy, shotgun | Mudcat Bayou / Middling Crossing (task force, travels) | sharp, dry, protective of Bligh; reads people better than Gage reads counts | `ch6_bligh` |
