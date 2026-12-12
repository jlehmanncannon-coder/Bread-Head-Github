# ch1_rude_awakening: A Rude Awakening

| Field | Value |
|---|---|
| Chapter | 1, mission 1 of 10 (cold open) |
| Giver | none |
| Start | Aboard **the Courtesy** (Plunkett private car), rear of the H.T. 9:40 Express, eastbound on the Big Lonesome mainline, about 3 km west of Coyote Bridge |
| Prerequisites | New game |
| Unlocks | `ch1_overdressed` |
| Teaches | look, walk, crouch, interact, climb, sprint, jump; the **Plunketted** capture-and-escape loop |
| Length | 8 to 12 minutes |
| Reason to exist | Establishes the premise in the first minute without exposition: the hero is being *delivered*, not hunted. |
| Best laugh | "Your mother sends her love and a list." |

## Train layout (front to rear)
`locomotive | tender | luggage van | coach A (first class) | coach B (first class) | the Courtesy`

The Courtesy: a dressing room (Cash's chair, a copper bath, wardrobe, writing desk), a pantry/vestibule
at the front end (Pomfrey ironing), a door to coach B. Roof ladders at every vestibule. Coyote Bridge is
a 120 m steel truss over Coyote Creek; the creek beneath is deep at the centre span.

The train runs at a constant 14 m/s. The bridge arrives on a timer that starts when the player enters
the luggage van (see Objective 6), not before, so exploration is never rushed.

---

## Cold open

**[BLACK. The sound of a train. A slow, mournful fiddle.]**

**TITLE CARD (white serif on black, slow fade):**
> The Territory, 1893.
> Every man out here is running from something.

**[Hold. Fiddle sustains.]**

> Cash Calloway is running from about forty million dollars.

**[CUT TO: extreme close-up. A straight razor glides along a lathered jaw. Golden morning light through
lace curtains. The fiddle stops. A gramophone, somewhere, plays a polite waltz.]**

**[Pull back: CASH, in a velvet barber's chair, wrapped in a white towel to the chin. His eyes are
closed. MR. POMFREY, sixties, immaculate, shaves him with total concentration. The car rocks gently.]**

**[CASH's eyes open. He does not move. He looks at the ceiling (painted cherubs, one holding a tiny
locomotive). He looks at the razor. He looks at POMFREY.]**

**POMFREY:** Good morning, Mr. Harrowgate. Please don't move. I'm nearly finished with the difficult part.

**[A long, stoic pause. The razor finishes its stroke.]**

**CASH:** How long?

**POMFREY:** Three days, sir. You've been resting. The agency used chamomile. *(beat)* A great deal of chamomile.

**CASH:** Where?

**POMFREY:** Aboard the Courtesy, sir. Private car of the Plunkett National Detective Agency. Coupled to the 9:40 Express. *(consults a pocket watch)* We arrive at Grand Terminus in four hours and eleven minutes.

**[He towels CASH's face. Applies cologne with two precise pats. CASH flinches at the cologne, the way a
man flinches at a slap.]**

**POMFREY:** Your mother sends her love and a list.

**CASH:** What's on the list?

**POMFREY:** *(unfolding a long paper)* "One. Stand up straight." The remainder is mostly variations.

**[POMFREY removes the towel. CASH is in full white-tie evening dress. He looks down at himself the way a
man in a western looks down at a gunshot wound.]**

**CASH:** You dressed me.

**POMFREY:** Bathed, shaved, dressed and pressed, sir. You were in a shocking state. There was a *bird* in your hair. I've released it.

**CASH:** Where's my gun?

**POMFREY:** Laundered, sir. With your effects. *(folding the towel)* I'll fetch your cravat. Do try not to escape; it upsets the schedule.

**[POMFREY exits through the front door of the car. A key turns. Then turns back: he has unlocked it,
out of politeness. CASH stares at the door.]**

**[Control to player.]**

---

## Objectives

### 1. Get up
- Prompt: `[LOOK]` then `[MOVE]`. Cash rises from the chair.
- **Barks (Cash, first steps, triggered once each):**
  - *(seeing himself in the mirror)* "...Oh, no."
  - *(smelling his sleeve)* "Lavender."

### 2. Search the car for your things
Interactables in the dressing room (each optional; the objective completes after any 3, or on reaching
the door):

| Object | Prompt | Result |
|---|---|---|
| Wardrobe | `Search` | Text: "Evening Dress (Agency Issue). Evening Dress (Agency Issue). Evening Dress (Agency Issue). One nightshirt, monogrammed." Cash: "Nothing to wear." |
| Writing desk | `Search` | Pick up **Engraved Invitation No. 1** (collectible). Card text below. |
| Blotter on the desk | `Read` | **Wren's Itinerary, page 1** (collectible series, see below). Cash reads it and looks at the clock. |
| Copper bath | `Examine` | Cash: "Still warm." *(beat)* "Still nice." *(beat)* "No." |
| Silver tray | `Examine` | A boiled egg in a cup, toast soldiers. Optional `Eat` restores health; Cash eats it correctly, then looks guilty. |
| Bookshelf | `Examine` | Cash reads titles aloud: "*The Duties of an Heir.* *The Duties of an Heir, Volume Two.* *Railways and You: A Primer for the Young Chairman.* *Little Tom Trot, the Pony Who Ran Away.*" *(beat)* "...I liked that one." |
| Window | `Open` | Bolted. A small brass plate: "FOR YOUR SAFETY AND COMFORT. — P.N.D.A." |
| Front door | `Open` | Completes the objective. |

**Engraved Invitation No. 1** (collectible text):
> *The Plunkett National Detective Agency*
> *requests the pleasure of the company of*
> *Mr. Cornelius Phineas Harrowgate the Fourth*
> *at the Grand Continental Railway Convention & Exposition, Grand Terminus,*
> *to take his Seat.*
> *Carriages at your convenience. Evening dress.*
> *R.S.V.P. is not required. You are already attending.*

**Wren's Itinerary, page 1** (collectible; 30 pages across the game, three in Chapter 1, each predicting
Cash's escape to the minute, because the agency plans for failure as carefully as for success):
> *9:40. Depart Adequate siding.*
> *10:15. Mr. H. wakes. Pomfrey to shave.*
> *10:24. Mr. H. attempts escape.*
> *10:31. Mr. H. succeeds. (Coyote Bridge.)*
> *10:32. Forward hat.*
> *10:33. Tea.*

### 3. Get past Pomfrey
The pantry/vestibule: POMFREY irons a cravat at a board with his back to the door, humming the same
waltz. The door to coach B is beyond him.
- Prompt on entry: `[CROUCH] to move quietly.`
- Stealth is forgiving: Pomfrey turns around once every ~12 s to check the kettle (telegraphed by him
  saying "Kettle." to himself first). Cover behind the laundry basket and the coat stand.
- **If Pomfrey sees Cash (soft reset, no fail screen):**
  > **POMFREY:** *(without surprise)* Sir. The cravat isn't ready. Please sit.
  > *(He walks Cash back to the chair by the elbow, gently. The player restarts the vestibule from the dressing room door.)*
  - Second time: "Sir. I've been doing this since you were twelve. Please sit."
  - Third time: "Sir, I'll simply turn my back for a full minute, shall I?" *(He does, ostentatiously, humming louder. Player passes.)*
- **Pomfrey ambient ironing lines** (one every ~8 s while unaware):
  - "Starch. Not too much. Not too little. A *conversation* of starch."
  - "Four hours and eleven minutes. Ten, now."
  - *(to the cravat)* "There. You'll do."

### 4. Walk through the first-class coaches
Coach B and coach A: well-dressed passengers. Cash, in white tie, **fits in perfectly**. This is the
joke: the "stealth" is that he's dressed for it.
- Prompt: `Walking draws less attention than running.` (If the player sprints, passengers tut; a
  "Suspicion" pip above the conductor rises. No fail unless it fills, see Fail Conditions.)
- **Scripted encounter: the Dowager.** A grand old lady in coach B blocks the aisle.
  > **DOWAGER:** Young man. My hatbox. The rack. I can't reach and the porter's an idiot.
  > `[Interact: lift hatbox down]` (Teaches interact-carry.)
  > **DOWAGER:** *(peering)* You've a look of the Harrowgates about you.

```choice
id: ch1_rude_awakening.dowager
prompt: "DOWAGER: You've a look of the Harrowgates about you."
witnesses: []
options:
  - key: a
    label: "I get that a lot."
    line: "CASH: I get that a lot."
    reply: ["DOWAGER: Hm. Poor thing."]
    effects: {}
  - key: b
    label: "Never heard of 'em."
    line: "CASH: Never heard of 'em."
    reply: ["DOWAGER: Liar. Everyone's heard of them. That's the trouble with them."]
    effects: {}
  - key: c
    label: "[Tip imaginary hat]"
    line: "(CASH says nothing and tips a hat he isn't wearing.)"
    reply: ["DOWAGER: Manners. Rare on a train. Rare everywhere."]
    effects: {}
```
  (No meter effect; flavour that sets the tone.)
- **Scripted encounter: the Conductor.** In coach A, a CONDUCTOR in a uniform two sizes too large
  blocks the forward door. This is **AGENT BARTY FINCH**, in disguise. His moustache is crooked.
  > **CONDUCTOR (BARTY):** Tickets, please. Tickets. *(He sees Cash. His eyes go very wide.)* Ah. Sir.
  > **CASH:** Ticket's in the car.
  > **BARTY:** Of course, sir. Of course. I am an ordinary conductor. *(adjusting moustache)* Are you on your way to... the dining car?

```choice
id: ch1_rude_awakening.conductor
prompt: "BARTY: Are you on your way to... the dining car?"
witnesses: []
options:
  - key: a
    label: "Other cufflinks."
    line: "CASH: Luggage van. Left my cufflinks."
    reply:
      - "BARTY: Your cufflinks are on your wrists, sir."
      - "CASH: My other cufflinks."
      - "BARTY: Ah. Very good. Through you go. (He opens the door. Then, to himself:) ...Other cufflinks."
    effects: {flags_set: [barty_suspicious_early]}
  - key: b
    label: "Who's asking?"
    line: "CASH: Who's asking?"
    reply:
      - "BARTY: A conductor, sir. A normal one. From the railroad. Which I work for. As a conductor."
      - "CASH: Your moustache is on sideways."
      - "BARTY: (fixing it) Through you go, sir."
    effects: {}
  - key: c
    label: "Agent Finch."
    line: "CASH: Agent Finch."
    reply:
      - "BARTY: (long pause) I am not Agent Finch. I am a conductor."
      - "CASH: Your badge says Plunkett."
      - "BARTY: (covering the badge) ...Through you go, sir."
    effects: {}
```
- `barty_suspicious_early` shortens the bridge timer in Objective 6 from 90 s to 75 s (he works it out sooner).
- In every branch Barty lets him pass, and the forward door to the luggage van is locked. A sign:
  "LUGGAGE VAN. STAFF ONLY. CONTENTS LAUNDERED."

### 5. Climb to the roof
- Prompt at the vestibule ladder: `[CLIMB]`.
- On the roof: wind noise, the prairie rolling past, golden grass to the horizon. Hold for a beat of
  grandeur. Cash's hair is perfectly set and does not move in the wind. **Cash:** "...Pomade."
- Walk forward along the luggage-van roof. Prompt: `[SPRINT]` is introduced here (safe on a flat roof).
- Drop through the open roof hatch into the luggage van. Prompt: `[INTERACT: drop down]`.

### 6. Recover your effects
- The luggage van: trunks, mailbags, a crate of champagne labelled "CELEBRATORY, DO NOT OPEN UNTIL
  GRAND TERMINUS", and a hatbox on a shelf with a brass label: **"Effects of C. P. Harrowgate IV.
  Laundered."**
- `Search hatbox`: Cash equips his **gun belt** and **revolver** (the revolver gleams; it has been
  polished). A folded note:
  > *Sir, I have cleaned and oiled your revolver. Your cartridges follow under separate cover, as
  > loaded firearms are not permitted in a dressing car. Your hat is with me. — P.*
- The player cannot fire (no ammunition). Prompt when trying: `No ammunition.` Cash: "Under separate cover."
- **On pickup, start the bridge timer (90 s) and trigger the alarm:**
  > **[Coach A door rattles. BARTY's voice, muffled, with dawning horror:]**
  > **BARTY (O.S.):** Other cufflinks... *Other cufflinks!* Sir! Sir, please return to your car! Your egg is getting cold!
  > **[A whistle blows. Two more agents' voices.]**
  > **AGENT (O.S.):** Positions! Gently!

### 7. Escape the train
- Objective text: **"Get off the train."** Sub-hint after 10 s: "Coyote Bridge is ahead. The creek is deep."
- Path: climb the van's interior ladder back to the roof hatch, then forward across the tender toward
  the locomotive. Two **Plunkett agents** climb onto the roof behind him with lassos (they cannot catch
  him on the roof; they are slow and careful: "Mind your footing, sir! Mind *our* footing!").
- At the front of the tender, Cash sees the bridge approaching.
- **Jump options (any one completes the mission):**
  - **Jump at the bridge (intended):** at the centre span, prompt `[JUMP]`. Slow-motion fall into the
    creek. Splash. Clean landing. No penalty.
  - **Jump early onto the prairie:** Cash tumbles in the grass. Applies **Bruised** (-25% max stamina
    for 5 minutes in-game). Cash, face down: "...Should've waited for the bridge."
  - **Fail to jump before the bridge passes:** the train continues; the agents reach him (see Fail
    Conditions).
- **As Cash stands at the edge, before the jump, scripted beat (plays whichever jump the player takes,
  triggered by proximity to the tender's edge):**
  > **[POMFREY appears at the luggage van roof hatch behind him, unhurried, holding a black silk top hat.]**
  > **POMFREY:** Sir.
  > **[CASH turns. POMFREY throws the hat like a discus. CASH catches it without looking.]**
  > **POMFREY:** Your hat. *(beat)* Mind the river.
  > **CASH:** Pomfrey.
  > **POMFREY:** Sir.
  > **CASH:** ...Thank you.
  > **POMFREY:** Not at all, sir. I'll see you soon. *(He closes the hatch.)*

### Closing shot
**[CASH plunges into Coyote Creek. The train rolls on across the bridge. On the rear platform of the
Courtesy, BARTY FINCH, in the conductor's uniform, watches the ripples.]**

**BARTY:** *(to another agent)* Should we stop the train?

**AGENT:** We don't stop trains, Finch. We're not *animals*.

**[The train shrinks into the distance. The top hat floats out from under the bridge. A hand reaches up
and takes it.]**

**Mission complete.**

---

## Fail conditions

There is no game-over in this mission. Both "failures" demonstrate the capture loop.

| Trigger | Result |
|---|---|
| Conductor suspicion fills (sprinting through coaches, bumping passengers 4+ times) | Barty, very politely, escorts Cash back. Screen fades. **"PLUNKETTED."** Restart at Objective 1 with an alternate Pomfrey wake line. |
| Agents reach Cash on the roof (bridge passes without a jump, or player walks back toward them) | Lasso, fade. **"PLUNKETTED."** Restart at Objective 1 with an alternate wake line. |

**Alternate Pomfrey wake lines** (cycle; these also seed `barks.json` `courtesy_wake`):
1. "Good morning again, Mr. Harrowgate. I've re-shaved the left side. It had become agitated."
2. "Welcome back, sir. The agents send their regards and a mild complaint."
3. "Sir. You were very nearly away that time. I was quite proud. Please sit."
4. "Ah. Sir. I've taken the liberty of drawing a second bath. The first one *knows* what you did."

On every restart, the hatbox note gains a postscript: "*P.S. Again, sir?*"

---

## Optional and ambient lines

**Passengers (coach A and B), triggered by proximity:**
- "...the Harrowgate boy, they say. Run off to be a *cowboy*. Can you imagine?"
- "Lovely morning for a convention."
- "Is that cologne? It's very... *present*."
- "I hear they've hired Plunkett. Poor devil, whoever he is."
- *(a child)* "Mama, that man's tie is perfect." *(MAMA:)* "Don't stare, darling, it's rude to stare at perfection."
- "Nine to one against the heir showing, my bookmaker says. I've taken a hundred."

**Cash, idle in the dressing room (after 20 s without input):**
- "Cherubs. On the ceiling. One of 'em's holding a train."
- "If Lettie sees me like this, I'm moving to Canada."

**Barty, if the player returns to him after Objective 4 (before the alarm):**
- "Still an ordinary conductor, sir! Nothing to see!"
- "Tickets! *(to himself)* Nobody's buying it. *(louder)* Tickets!"

---

## Cover / honor

| Event | Cover | Honor |
|---|---|---|
| Whole mission | none (no gang present) | none |
| On completion | Apply status **Evening Dress** (equipped outfit) and **Scrubbed** (see bible 6.4) | |

## Rewards
- Equipment: gun belt, Cash's revolver (no ammunition).
- Outfit: Evening Dress (Agency Issue), top hat.
- Collectible: Engraved Invitation No. 1.
- Inventory (looted in `ch1_overdressed`): gold cufflinks, silver card case, christening pocket watch.

## Notes for builders
- The car can be built as a reusable **Courtesy interior kit**; later systemic Plunketted escapes reuse
  it with variants (agents in different spots, locked doors, the car parked on a siding, the car moving
  fast or slow, at night). Pomfrey is always present and never an obstacle you can harm.
- Pomfrey and agents are **non-hostile, non-damageable** in this mission (the player has no ammo; melee
  on Pomfrey produces "Sir." and a polite step back).
- The roof sequence is the first "real" traversal; keep wind and speed dramatic.
