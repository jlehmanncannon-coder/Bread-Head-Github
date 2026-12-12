# ch1_cordially_invited: You Are Cordially Invited

| Field | Value |
|---|---|
| Chapter | 1, mission 8 of 10 |
| Giver | none (ambush; continues from `ch1_fine_craftsmanship`) |
| Start | The Reasonable Saloon, Adequate |
| Prerequisites | `ch1_fine_craftsmanship` |
| Unlocks | `ch1_penny_ante` |
| Gang present | Scholar Pratt (in the saloon), Pip (outside with the horses) |
| Teaches | the **Keep It Down** social minigame (agency conversations near gang members), **agency evasion** (Lasso Brigade, lasso struggle), the **systemic Plunketted loop** (the capture can genuinely happen here, and that's fine) |
| Length | 12 to 18 minutes (plus 4 to 6 if Plunketted) |
| Reason to exist | Introduces the agency's two faces (Wren's patience, Mabel's spectacle) and their golden rule: they will never blow his Cover, but being near them will. |
| Best laugh | Wren, leaving: "Do give my regards to your dentist." |

## Location: the Reasonable Saloon
Long bar, eight tables, a piano nobody plays, a staircase to four rented rooms, a back door to the
alley, a front door to main street. Sign over the bar: *"PRICES: REASONABLE. SERVICE: ADEQUATE."* The
barman, **Elias Tubb**, is the slowest barman in the Territory, which is the mechanic.

---

## Part 1: The invitation

**[CASH pushes through the swing doors. The saloon is nearly empty at ten in the morning. A card
game in the corner. At a table by the window, alone, WREN sits with his bowler on the table and a cup
of tea in front of him. Another cup sits opposite, steaming. Poured. Waiting.]**

**[CASH stops. WREN does not look up.]**

> **WREN:** Good morning, Mr. Harrowgate. Do sit. I took the liberty. Lapsang. It's a little smoky; I thought you'd want something that reminds you of the outdoors.

**[CASH sits. He does not touch the tea. Then he does. Then he hates himself.]**

**[The doors swing. SCHOLAR PRATT enters, freshly shaved, beaming, sees Cash, waves, points at the bar,
mouths "My round?" and heads for the bar, where ELIAS TUBB begins, with enormous deliberation, to
locate a glass.]**

### 1. Keep It Down (minigame)
**Mechanic.** Two meters on screen:
- **Pratt's Return** (a clock face over the bar): how long until Pratt walks back with drinks. Tubb is
  slow; the clock runs ~70 s total. It speeds up if Cash does anything noisy.
- **Volume** (a little brass ear trumpet icon): how loud and specific Wren's lines are getting. Wren
  is not trying to expose Cash, but he is thorough, and each unanswered point brings him to the next,
  more specific detail. Cash's choices steer each beat. Each beat: Wren says a line; the player picks a
  response; good responses keep Volume low; bad ones raise it. If Volume is high when Pratt arrives,
  Pratt overhears a fragment (Cover penalty scaled by Volume).

**Beat 1.**
> **WREN:** *(producing a silver salver from inside his coat; on it, an engraved card)* On behalf of the Board of Harrowgate Transcontinental, and of your mother, I am to present—

```choice
id: ch1_cordially_invited.beat1
prompt: "WREN: On behalf of the Board, and of your mother, I am to present—"
witnesses: []
timer_s: 6
default: c
options:
  - key: a
    label: "Not here."
    line: "CASH: (low) Not here."
    reply: ["WREN: (lowering his voice by exactly the right amount) Of course. Discretion is a courtesy owed to all parties. Agent's Handbook, rule two."]
    effects: {flags_set: [kid_volume_down]}
  - key: b
    label: "Take the card."
    line: "(CASH takes the card and puts it face down under his tea saucer.)"
    reply: ["WREN: Thank you. You are now formally invited. That's a great weight off my mind."]
    effects: {flags_set: [kid_volume_down, has_invitation_2]}
  - key: c
    label: "Pretend to be someone else."
    tag: refined
    line: "CASH: (in an appalling accent) I am sorry, I don't speak the... English."
    reply: ["WREN: (instantly, fluently, at normal volume) Ah. Then permit me in French. Monsieur Harrowgate, au nom du conseil d'administration—"]
    effects: {flags_set: [kid_volume_up]}
```

**Beat 2.**
> **WREN:** The Convention opens in eleven weeks. Your seat is in the front row, between Lady Pennywhistle and a bishop. Mrs. Marchbanks spent four months on the seating chart. She's asked me to say that if you don't come, she'll have to move the bishop.

```choice
id: ch1_cordially_invited.beat2
prompt: "WREN: She'll have to move the bishop."
witnesses: []
timer_s: 6
default: b
options:
  - key: a
    label: "I'm not going."
    line: "CASH: I'm not going, Wren."
    reply:
      - "WREN: (writing it down in a small notebook) 'Not going.' Noted. I've noted it forty-one times, sir. With forty-one heirs. It's a phase, in the clinical sense."
    effects: {flags_set: [kid_volume_down]}
  - key: b
    label: "Which bishop?"
    tag: refined
    line: "CASH: (before he can stop himself) Which bishop?"
    reply:
      - "WREN: The Bishop of Grand Terminus. He christened you."
      - "CASH: He dropped me."
      - "WREN: He's very sorry about that. He mentions it at Easter."
    effects: {flags_set: [kid_volume_up]}
  - key: c
    label: "Pour him more tea."
    tag: deflect
    line: "(CASH silently refills Wren's cup, with perfect form, saucer and all.)"
    reply: ["WREN: (genuinely touched) Thank you, sir. It's been a long time since anyone poured for me. (He drinks, and forgets what he was going to say next, briefly.)"]
    effects: {flags_set: [kid_volume_down, kid_extra_time]}
```
- `kid_extra_time` adds 10 s to Pratt's Return (Wren pauses to enjoy his tea).

**Beat 3.**
> **WREN:** I should mention, as a courtesy, that your uncle has also taken an interest in your whereabouts. *(He turns his cup a quarter turn.)* His interest is less... cordial.

```choice
id: ch1_cordially_invited.beat3
prompt: "WREN: His interest is less... cordial."
witnesses: []
timer_s: 6
default: a
options:
  - key: a
    label: "What does that mean?"
    line: "CASH: What's that mean?"
    reply:
      - "WREN: It means we should both hope I find you first, sir. Which I have. Which is nice."
    effects: {flags_set: [kid_volume_down, wren_warned_thaddeus]}
  - key: b
    label: "Thaddeus can go to hell."
    tag: rough
    line: "CASH: (loud enough to turn the card players' heads) Thaddeus can go to hell."
    reply:
      - "WREN: (mildly) I'll pass that on in a more general form."
    effects: {flags_set: [kid_volume_up, wren_warned_thaddeus]}
```

**Pratt arrives** (when the clock runs out or all three beats are done, whichever is later; if all
beats finish early, Wren sips tea in silence until Pratt arrives, which is its own joke).

**[PRATT arrives with two glasses of whiskey and a third, which he puts in front of Wren, generously.]**

> **PRATT:** Cash! And who's our friend?

- **Volume resolution:** count `kid_volume_up` flags (0 to 3).
  - 0: Pratt heard nothing. No Cover change.
  - 1: Pratt heard "...the bishop." Cover -2. Pratt: "Bishop? Are you getting *married*?"
  - 2: Pratt heard "...Harrowgate." Cover -5. Pratt: "Harrowgate? The railroad? We're robbing them? Why wasn't I told?"
  - 3: Pratt heard "...your seat, Mr. Harrowgate." Cover -10. Pratt goes quiet and looks at Cash for a long, *thinking* moment. Then, misreading magnificently: "...You're a *shareholder*. You bought shares. With our money. Oh, Virgil will have *kittens*."

### 2. Introduce your friend
```choice
id: ch1_cordially_invited.introduce
prompt: "PRATT: And who's our friend?"
witnesses: [chr_pratt]
options:
  - key: a
    label: "My dentist."
    tag: blame
    line: "CASH: My dentist."
    reply:
      - "WREN: (rising, offering a hand to Pratt, without a flicker) Horace. Dentistry. Mr. Calloway has exceptional molars."
      - "PRATT: (shaking it, suspicious) You've got all your teeth, Cash. That's suspicious in itself."
      - "WREN: They're the best-kept teeth west of the river. I'm very proud of them."
    effects: {cover: 5, flags_set: [wren_is_dentist]}
  - key: b
    label: "A preacher."
    tag: blame
    line: "CASH: Preacher. Saving my soul."
    reply:
      - "WREN: (gravely) Plunkett— Plunkettville Methodist. It's slow work."
      - "PRATT: (raising his glass to Wren) Good luck. I've seen it. It's in a terrible state."
    effects: {cover: 2, flags_set: [wren_is_preacher]}
  - key: c
    label: "A bounty hunter."
    tag: half_truth
    line: "CASH: Bounty hunter. He's after me."
    reply:
      - "PRATT: (laughing, sitting down) Him? He's drinking tea!"
      - "WREN: (with dignity) I am a very patient bounty hunter."
      - "PRATT: (still laughing, then not quite) ...Are you?"
    effects: {cover: -2, flags_set: [wren_is_bounty_hunter]}
```

**[WREN stands, puts on his bowler, pushes the untouched whiskey politely back toward Pratt, and lays a
coin on the table for the tea.]**

> **WREN:** Gentlemen. *(to Cash, quietly, pleasantly)* I'm afraid Agent Tuttle has the building surrounded. Do finish your drink. *(louder, for Pratt, at the door)* Do give my regards to your dentist.

**[The doors swing shut behind him.]**

> **PRATT:** ...*He's* your dentist.
> **CASH:** Yes.
> **PRATT:** Why would he give his regards to your dentist?

*(If `wren_is_preacher`, Wren's line is "Do give my regards to your soul." If `wren_is_bounty_hunter`,
it's "Do give my regards to your bounty." Pratt's follow-up adapts: "Why would he give his regards to
your soul? He's *got* your soul. That's the whole job.")*

---

## Part 2: The Lasso Brigade

**[A brass trio strikes up outside. Through the window: SIX AGENTS in dove grey, each with a coiled
lasso, arranged in a perfect semicircle across main street. At the centre, AGENT MABEL TUTTLE, broad
and beaming, with a clipboard and a corsage.]**

> **MABEL:** *(through a speaking trumpet)* Good morning, Mr. Harrowgate! Today's theme is Prairie Picnic! There's lemonade! Nobody needs to be lassoed who doesn't want to be!
> **PRATT:** *(staring out the window)* Cash. There's a brass band.
> **CASH:** I see it.
> **PRATT:** They've got... *lassos*.
> **CASH:** Bounty hunters. Polite ones.

### 3. Escape (agency evasion)
- Objective: **Get out of Adequate.** Then: **Lose the agents.** Then: **Return to camp.**
- Exits: front door (straight into the semicircle), back door (two agents in the alley), stairs to the
  rooms and a window onto the porch roof (the intended clever route). Pratt follows the player loosely
  and comments; Pip is with the horses at Brandt's (across the street).
- **Lasso struggle mechanic.** An agent's lasso that lands starts a struggle: mash `[STRUGGLE]` to
  slip it (3 s window). Each lasso that lands adds **Snare** (systems.md 9.5: Roper +40), and
  struggling takes it down. **Snare at 100, or any lasso that isn't broken, = Plunketted.** Snare
  drains when no lasso is on him and no agent is close. (Systems: this is the generic Tuttle-team
  capture model; on screen the rope coils around the vitals.)
- Agents never shoot, never punch. They can be shoved, outrun, dodged, blocked with doors. If the
  player shoots *at* an agent: they duck, the band stops, Mabel says "Oh, *don't*," and honor -5 (no
  damage is dealt; Plunkett agents in this mission cannot be hurt. Story justification: they wear
  padded Plunkett-issue waistcoats. Systems: a general "non-lethal NPC" flag).
- On reaching Biscuit, the chase continues on horseback: two agents in a fast buggy with a net
  cannon (Agent Quiet aboard, who hands a card to the player via a canned animation if they draw level:
  *"MR. QUIET REGRETS THE INCONVENIENCE."*). Lose them by breaking line of sight for 15 s or crossing
  Coyote Creek (the buggy won't ford).
- **Mabel barks** (speaking trumpet, chase):
  - "Positions, everyone! Remember: we are lassoing the *gentleman*, not the horse. We are not doing the horse again."
  - "Oh, he's running! Lovely! Running is so good for the complexion before a fitting!"
  - "Mind the pie table!"
  - "Agent Dove, that's a *lamppost*."
- **Agent barks (generic):**
  - "Sir! Sir, a moment of your time! A brief moment! A lasting moment!"
  - "He went that way! Or the other way! He went *a* way!"
  - "Your lemonade is getting warm, sir!"
- **Pratt barks:**
  - "This is the politest ambush I've ever been in!"
  - "Should I shoot them? They seem so *nice*."
  - "Cash, one of them has a cake!"
- **Pip** (if the player passes Brandt's): "CASH! There's a BAND! Is it for you?" Cash: "Get on your pony."

### 4a. If he escapes
- At the town line or the creek, the band plays a sad, slow cadence and stops. Mabel, distant:
  > **MABEL:** Well done, Mr. Harrowgate! Same time next week? *(to her agents)* Pack up the lemonade. Not the cake. We'll *eat* the cake.
- Ride to camp. On arrival, Pratt (if he rode with the player) tells the camp his version.

### 4b. If he's Plunketted (systemic loop, short variant)
- Fade. **"PLUNKETTED."** Wake aboard the Courtesy, which is **parked on the Adequate siding** (this
  variant is stationary and short).
- **POMFREY:** "Welcome back, sir. That was very quick. I hadn't even put the kettle on. I've put it on now."
- Escape: the car's door is guarded by Barty (disguised as a coat stand; Cash: "Barty." Barty: "I am a coat stand."). The intended exit is the bathroom window. Effects are in a hatbox by the window. Pomfrey throws a sandwich after him: "Sir! You'll want lunch!"
- On escape: **Evening Dress** and **Scrubbed** statuses are re-applied, Biscuit is at the siding with
  a claim ticket tied to her bridle ("*Stabled at the agency's expense. — M.T.*"). Ride to camp.

### 5. Camp: the story gets told
**[Evening, at the fire. PRATT is telling it, with gestures.]**

> **PRATT:** —and they had a *band*. A brass band, children. And *lemonade*. And a lady with a speaking trumpet who said, quote, "We are not doing the horse again."
> **CAPTAIN:** Bounty hunters?
> **PRATT:** Bounty hunters, Cash says. *Polite* ones.
> **HEN:** *(not looking up from her rifle)* Polite bounty hunters. With a band.
> **CAPTAIN:** *(to Cash)* That's a big bounty, son. Somebody wants you awful bad.

```choice
id: ch1_cordially_invited.campfire
prompt: "CAPTAIN: Somebody wants you awful bad."
witnesses: [chr_captain, chr_pratt, chr_hen, chr_lettie, chr_virgil]
options:
  - key: a
    label: "Must be the bank in Ferris."
    tag: blame
    line: "CASH: Bank in Ferris. They're still sore."
    reply:
      - "CAPTAIN: The Ferris bank hired a brass band."
      - "CASH: It's a very sore bank."
      - "VIRGIL: It was a very small bank. We got sixty dollars."
      - "CASH: It's sore about the sixty dollars."
    effects: {cover: 2}
  - key: b
    label: "Blame Sergeant."
    tag: blame
    line: "CASH: (pointing at the dog) They were after him."
    reply:
      - "(Long silence. SERGEANT, chewing a velvet slipper, looks up at Cash with profound betrayal.)"
      - "LETTIE: ...They wanted the dog."
      - "CASH: Valuable dog."
      - "HEN: Where'd he get that slipper?"
      - "CASH: (taking the slipper and throwing it in the fire) What slipper."
    effects: {cover: -2, loyalty: {chr_hen: -1}}
  - key: c
    label: "Ask what's in the stew."
    tag: deflect
    line: "CASH: Dee. What's in the stew?"
    reply:
      - "DEE: A different thing."
      - "CASH: What different thing?"
      - "DEE: You don't want to talk about your bounty hunters, I don't want to talk about my stew. Eat."
    effects: {cover: 0}
```
- If **Scrubbed** is active (Plunketted branch), add: **RUFUS:** "Cash smells like a cake." (Cover -2.)

**Mission complete.**

---

## Fail conditions
None. Capture is not failure: it diverts to 4b and the mission completes on reaching camp. Killing or
attacking townsfolk triggers the standard wanted system and Fitch adds to the "account".

## Optional and ambient lines
- **ELIAS TUBB** (barman, to anyone): "Be right with you." *(He will not be right with you.)*
- **CARD PLAYER** (as the band plays): "Is it somebody's birthday?" / "Somebody's *something*."
- **TOWNSFOLK** (during the chase): "Run, mister! They've got lemonade!" / "Is this a parade? Ordinance says you need a permit for a parade." (Fitch, from his porch: "They HAVE a permit. I checked. It's a lovely permit.")
- **MABEL** (if the player hides for 30 s): "Mr. Harrowgate, I can see your hat. Your hat is beautiful. Come out, hat."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Volume resolution (0 to 3 slips) | 0 / -2 / -5 / -10 | |
| Introduce: dentist / preacher / bounty hunter | +5 / +2 / -2 | |
| Shooting at an agent | | -5 |
| Campfire: Ferris / blame Sergeant / stew | +2 / -2 / 0 | |
| Returning Plunketted (Evening Dress, Scrubbed) | -10 / -2 (applied by systems on arrival) | |

## Rewards
- Engraved Invitation No. 2 (if taken).
- Wren's Itinerary, page 2 (found on the table after Wren leaves): *"10:05 Tea. 10:06 Mr. H. arrives. 10:14 Mr. P. returns with whiskey. 10:15 Mrs. T. commences. 10:19 Mr. H. departs by upstairs window. (Probably.)"*
- Systemic agency encounters enabled in Big Lonesome (Tuttle teams, Barty sightings).
