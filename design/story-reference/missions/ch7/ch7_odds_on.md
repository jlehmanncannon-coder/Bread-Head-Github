# ch7_odds_on: Odds On

| Field | Value |
|---|---|
| Chapter | 7, new mission (slots after `ch7_the_big_city`, before `ch7_the_velvet_hand`) |
| Giver | Scholar Pratt |
| Start | Ormsby's Commission Rooms, Exchange Street, Grand Terminus (first floor, above a cigar shop) |
| Prerequisites | `ch7_the_big_city` |
| Unlocks | `ch7_the_velvet_hand` |
| Gang on the job | Pratt, Goldie, Rufus |
| Teaches / showcases | social minigame (**Work the Room**: moving a live odds board with rumours), the chapter's **Recognition** meter, an indoor gunfight with a moving set (the Slate on its rails), rooftop escape, city wanted (Grand Terminus constables plus Ironside) |
| Length | 18 to 25 minutes |
| Reason to exist | Pays off the bible's running fact that bookmakers give 9 to 1 against the heir. The gang finally knows something the city doesn't, and tries to get paid for it. Plants the first proof that Thaddeus expects the heir not to arrive alive. |
| Best laugh | **COLUMBINE:** "You can't bet on yourself, sir." **CASH:** "Why not?" **COLUMBINE:** "You're the only horse in the race who gets to decide whether to run." |

**State note (applies to all Chapter 7 additions).** Cover was retired at the end of Chapter 5. The
gang knows. What Cash must hide now is his face from *the city*: Ironside spotters, Clarion
reporters, society people who knew him as a boy. Chapter 7 tracks this with a mission-local
**Recognition** meter (0 to 100; at 100 the room recognises the heir and the mission escalates to
its loud branch). Habit Checks and slips feed Recognition at the bible 6.1 sizes (tiny +2, slip +5,
big slip +10). Gang reactions use **Trust**.

## Location: Ormsby's Commission Rooms
A long smoky room over a cigar shop. One wall is **the Slate**: a blackboard six metres wide on iron
rails, with a ladder on wheels. A boy on the ladder chalks the prices. Twenty punters, six clerks at
brass-grilled windows, a telegraph ticker in a glass booth, a pneumatic tube to the bank next door,
a back stair to the roof. Sign over the windows: *"ALL BETS SETTLED. MOST BETS LOST."*

Markets on the Slate this week (all chalked, all live):

| Market | Price |
|---|---|
| WILL THE HARROWGATE HEIR ANSWER THE ROLL? | 9 to 1 against |
| HEIR TO ARRIVE IN EVENING DRESS (if he arrives) | 2 to 1 |
| HEIR TO ARRIVE BY TRAIN / HORSE / NET | 3-1 / 6-1 / evens |
| MR. OGILVY TO BE AWAKE FOR THE VOTE | 40 to 1 |
| NUMBER OF PUGS ON THE CONVENTION FLOOR (over / under 11) | evens |
| ACTING CHAIRMAN TO BE CONFIRMED | 1 to 8 on |

---

## Briefing (cutscene, Tallow Basin)

**[The gang's moored Bottomfeeder flatboats at Tallow Basin, the day they arrive. PRATT has a ledger. It was Virgil's. He holds it
like a man who has inherited a dangerous dog.]**

> **PRATT:** Children. With Virgil... absent, I have appointed myself Treasurer *pro tem*.
> **GOLDIE:** Pro what?
> **PRATT:** *Pro tempore.* For the time. For a *tempore*. It's Latin.
> **CASH:** *(looking at the fire, not at Pratt)* It's fine. That one's fine.
> **PRATT:** *(glowing)* He says it's fine. *(opens the ledger)* The war chest holds sixty-one dollars. The city wants a dollar to look at it. But the city also has bookmakers. And the bookmakers are offering nine to one that our friend here *doesn't show up*.
> **RUFUS:** We know he's showing up.
> **PRATT:** We know he's showing up. Nobody else in Grand Terminus knows he's showing up. That, Rufus, is what the Romans called *insider trading*.
> **CASH:** They didn't.
> **PRATT:** They would have. Given time.
> **CAPTAIN:** *(not looking up from her map)* Step Twelve, sub-step two. Don't get him killed for sixty dollars.
> **PRATT:** Sixty-one.

---

## Objectives

### 1. Get in unrecognised
- Walk with Pratt, Goldie and Rufus to Exchange Street (city traversal, 600 m; or the Number 9 tram).
- Pratt's forgery kit has three disguises. The choice sets starting Recognition.

```choice
id: ch7_odds_on.disguise
prompt: "PRATT: Pick a face, Cash. Any face but yours."
witnesses: [chr_pratt, chr_goldie, chr_rufus]
options:
  - key: a
    label: "Side-whiskers and spectacles."
    tag: rough
    line: "CASH: The whiskers."
    reply:
      - "PRATT: (gluing) The Clerk. Nobody looks at a clerk."
      - "GOLDIE: He looks like a clerk who owns the bank."
      - "PRATT: Slouch, Cash. Slouch. No. That's a bow. Slouch DOWN."
    effects: {flags_set: [odds_disguise_clerk]}
  - key: b
    label: "A clergyman's collar."
    line: "CASH: The collar."
    reply:
      - "PRATT: The Reverend. Bookmakers love a sinning reverend. It's their favourite customer."
      - "RUFUS: You'd make a good preacher, Cash. You talk like you're burying someone."
    effects: {flags_set: [odds_disguise_reverend, odds_recog_small]}
  - key: c
    label: "Mud. Lots of mud."
    tag: rough
    line: "CASH: (taking a handful from the canal bank) I'll go as myself. The old one."
    reply:
      - "GOLDIE: (delighted) That's the Cash I know!"
      - "PRATT: Bookmakers don't let mud in, Cash."
      - "CASH: They let money in. Mud with money is a farmer."
    effects: {trust: 2, flags_set: [odds_disguise_mud]}
```
- Starting Recognition: Clerk 10, Reverend 15, Mud 5 (but the doorman stops Mud for a 25-cent "floor
  fee"; Cash pays a dollar and says "keep it", **[slip: Recognition +5]**).

### 2. Work the Room (minigame)
**Mechanic.** The heir market on the Slate starts at **9 to 1**. Pratt cannot bet until the price
drifts to **12 to 1 or longer**, or until the clock (Columbine's 3 o'clock "lay-off", about 4 minutes)
runs out. Cash moves among the punters and plants rumours. Each conversation is a beat with a short
choice; a good rumour drifts the price out by one point; a bad one shortens it, or spikes
Recognition. **WILBUR**, on the ladder, chalks every change with a squeak the player learns to love.

Rumour targets (any order; each is a ring of punters around one talker):

**Leopold Gisby**, a punter in a velvet waistcoat who has bet on the heir every week for six months.
> **LEOPOLD:** Forty-one weeks I've had him to appear. Forty-one weeks he hasn't. I'm not a gambler, sir. I'm a *believer*.

```choice
id: ch7_odds_on.leopold
prompt: "LEOPOLD: Do you think he'll come?"
witnesses: []
timer_s: 7
default: b
options:
  - key: a
    label: "He's dead, I'm afraid."
    line: "CASH: (gravely) Dead. Fever. Upriver."
    reply:
      - "LEOPOLD: (shattered) No. (beat) What odds would they give me that you're wrong?"
      - "(LEOPOLD hurries to a window. WILBUR wipes the 9 and chalks 10.)"
    effects: {flags_set: [odds_drift_out]}
  - key: b
    label: "Keep believing."
    tag: kind
    line: "CASH: Keep believing, Mr. Gisby. He'll come."
    reply:
      - "LEOPOLD: (seizing his hand) Thank you. Thank you. (louder, to the room) THIS GENTLEMAN SAYS HE'LL COME."
      - "(Heads turn. WILBUR hesitates on the ladder and chalks 8.)"
    effects: {honor: 2, flags_set: [odds_drift_in]}
  - key: c
    label: "He's become a monk."
    line: "CASH: Took holy orders. Vow of silence. Can't say 'Present' if you can't say anything."
    reply:
      - "LEOPOLD: (slowly) That's... technically airtight."
      - "(The ring of punters murmurs. WILBUR chalks 10.)"
    effects: {flags_set: [odds_drift_out]}
```

**Canon Silvester Whitlow**, a clergyman with a racing paper inside his hymnal.
> **WHITLOW:** I christened half the Board, young man. I'm told the boy was a sulky infant. Dropped by the Bishop, you know. Never forgave him.
> **[HABIT CHECK: let it go / "I was not sulky." | Recognition +10]**
- Rough (let it go): Cash says "Shocking," and plants the rumour that the heir is in Prussia, being
  a prince for a novelist. Price drifts out one point.
- Refined (default): **CASH:** "I was not sul— *(beat)* He was not sulky. I've heard." **WHITLOW:**
  *(peering)* "Have we met?" Recognition +10, no drift.

**Mrs. Gwendolyn Crewe-Tremayne**, a society widow betting on the evening-dress market.
> **GWENDOLYN:** I have twenty dollars on evening dress. A Harrowgate always dresses. If he comes in anything less than white tie I shall sue the Board.
- Cash can tell her the heir has "gone native" and now wears "a duster, and the duster's seen
  things". She is appalled, moves her money to the *not appear* market. Price drifts out one point.
- If disguise is **Reverend**, she asks him to bless her slip. **[HABIT CHECK: bless in Latin /
  bless in plain English | Recognition +5]**. Refined: a flawless Latin blessing. Gwendolyn: "Oh, you're
  *good*." Pratt, at the window, mouths every word along with him, wrong.

**Rufus's freelance work.** Rufus, unprompted, tells a ring of clerks that the heir was struck by
lightning. "Twice. Same as me. You don't come back from twice. Well. *I* did." Price drifts out one
point regardless of what the player does, unless Rufus is stopped (he can't be).

**Goldie** stands by the ticker booth looking at the telegraph battery with love. If Cash passes:
> **GOLDIE:** Wet cells. Zinc and copper. Cash, you could *run a detonator* off this.
> **CASH:** Don't.
> **GOLDIE:** I'm only saying you *could*.

**Resolution.** When the price reaches 12 to 1 (or the clock runs out), Pratt goes to the window.
Final price is 9 + net drift, minimum 7, maximum 14. Write it to `odds_price`.

### 3. The bet
**[COLUMBINE ORMSBY comes to the centre window herself. Fifty, black silk, a gold pencil, a ledger
open in front of her that she never looks at because she doesn't need to.]**

> **COLUMBINE:** Sixty-one dollars on the heir to answer the roll. At *(she looks at the Slate)* twelve to one. *(She looks at Pratt.)* That's a lot of faith from a man in a borrowed cravat.
> **PRATT:** I'm a student of probability, madam. *Ceteris paribus*.
> **COLUMBINE:** Everything else is never equal. That's how I bought the building.

**[COLUMBINE looks past Pratt at CASH, who is standing too straight behind him.]**

```choice
id: ch7_odds_on.stake
prompt: "COLUMBINE: Is there anything else the gentlemen wish to wager?"
witnesses: [chr_pratt, chr_goldie, chr_rufus]
options:
  - key: a
    label: "Just the sixty-one."
    line: "CASH: That's all of it."
    reply:
      - "COLUMBINE: (writing) It always is."
    effects: {flags_set: [odds_bet_war_chest]}
  - key: b
    label: "Bet on myself, personally."
    tag: refined
    line: "CASH: (stepping forward, before he can stop himself) I'll put something on him myself."
    reply:
      - "COLUMBINE: (very quietly, not writing) You can't bet on yourself, sir."
      - "CASH: Why not?"
      - "COLUMBINE: You're the only horse in the race who gets to decide whether to run."
      - "(Long pause. PRATT looks from one to the other.)"
      - "PRATT: ...She knows."
      - "COLUMBINE: I know a great many things, Mr. Pratt. I'm paid not to say them. (She takes the bet anyway, and writes 'a gentleman' in the ledger.)"
    effects: {flags_set: [odds_bet_war_chest, odds_bet_self, odds_recog_big, columbine_knows]}
  - key: c
    label: "Stake the cufflinks."
    condition: "has_item(heirloom_cufflinks)"
    line: "CASH: (laying a cufflink on the counter, crest face down) And this."
    reply:
      - "COLUMBINE: (turning it over with the gold pencil, seeing the winged locomotive, turning it back) I'll call that forty dollars. It's worth four hundred. I'm a bookmaker, not a saint."
      - "GOLDIE: Cash! That's your fancy button!"
      - "CASH: It was always a bet."
    effects: {money_usd: 0, flags_set: [odds_bet_war_chest, odds_bet_cufflink]}
```

### 4. The other bet
**[The stair door bangs. FOUR IRONSIDE MEN in grey coats come in first and stand at the walls. Then
ROYCE VINT: small, neat, an iron badge worn as a watch fob, a leather satchel under one arm.]**

> **VINT:** Mrs. Ormsby. Five thousand dollars. The heir *not* to answer the roll.
> **COLUMBINE:** *(not moving)* That's a big bet on a thing not happening, Mr. Vint.
> **VINT:** It's a sure thing.
> **COLUMBINE:** There's no such thing.
> **VINT:** *(opening the satchel)* There is this week.

**[The room goes quiet. On the ladder, WILBUR looks at COLUMBINE. COLUMBINE nods. He wipes the heir's
price and chalks: 20 to 1.]**

> **COLUMBINE:** *(taking the money, writing, and saying to no one in particular)* In thirty-one years I've learned one thing. A man who bets five thousand on a thing not happening generally intends to make sure of it.
> **PRATT:** *(whispering)* Cash. Twenty to one.
> **CASH:** *(watching Vint)* That's not a price, Pratt. That's a threat with a number on it.

- **Optional, prompt `Get a look at the slip`:** while Vint signs, Cash can sidle to the window
  (stealth: stay behind the Recognition threshold). The slip is signed *"For the account of H.T.
  Property Protection."* Flag `ironside_bet_seen`.
- **[HABIT CHECK: keep your head down / meet Vint's eye | Recognition +10]** as Vint turns to leave.
  Refined (default) is meeting his eye: Cash was raised to look a man in the face. Vint stops.

### 5. The Slate comes down (gunfight)
Triggered when Recognition reaches 100, or when Vint stops on the way out (whichever first). If the
player keeps Recognition low and Vint walks past, Goldie triggers it anyway: Ironside know her face
from a poster ("WANTED: MARIGOLD 'GOLDIE' PIKE. If you hear her laughing, you are already too
close."). She laughs.

> **VINT:** *(turning back)* ...Pike. *(to his men)* Where Pike is, the rest are. Clear the room.
> **COLUMBINE:** *(pulling a lever under the counter; brass grilles slam down over every window)* Not in my rooms, Mr. Vint. *Nobody* shoots in my rooms.
> *(An Ironside man shoots.)*
> **COLUMBINE:** *(from under the counter)* ...Well, that's lengthened *your* odds.

**Arena.** 30 m long room, two exits (front stair, back stair to the roof), punters fleeing in
waves (civilian AI: crouch, crawl, flee; hitting one is honor -5 and constable heat).
- **The Slate** runs on iron rails along the wall. Shooting its two brake pins sends it sliding the
  length of the room on its own weight: moving, bullet-stopping cover for whoever is behind it, and
  a battering ram for anyone in front of it. Wilbur rides it on the ladder, chalking, shouting
  prices. (One use. Builders: 600 kg board, slides at 3 m/s, knocks flat any NPC it hits.)
- **Grilled windows**: full cover for the clerks; half cover for the player if crouched.
- **Ticker booth**: glass, breaks in one hit, ticker tape becomes a sight-blocking streamer curtain
  for 6 s.
- **Pneumatic tube**: shooting the brass tube bursts it; a jet of air and canisters full of betting
  slips staggers the nearest enemy.
- **Ironside archetypes:** 6 riflemen (grey coats, use cover, flank in pairs), 2 **iron-coats**
  (plate under the coat: torso hits stagger only; aim for legs or head), Vint (doesn't fight; tries to
  leave with the satchel down the front stair; can be tackled by Rufus if Cash orders it).

**Gang barks.**
- **GOLDIE:** "I've got a little stick! Can I? Just a little one? It's a *very* little stick!" / "Fine! I'll throw *furniture*!"
- **RUFUS:** "I've been shot! *(beat)* In the hat. Same hat as last time. This hat's a magnet."
- **PRATT:** "*Alea iacta est*, children!" **[HABIT CHECK: let him have it / correct the translation | Trust +1 rough, 0 refined]** Refined: **CASH:** "'The die is cast'!" **PRATT:** "*That's what I said!*"
- **WILBUR** (riding the Slate): "Ironside to win, eight to one! Six to one! Gentleman in the whiskers, evens! EVENS!"

**Ironside barks.**
- "Bookmaker's locked the windows! Go round!"
- "Pike's got a chair! Pike's got a — that's a *table*!"
- "Mind the board! MIND THE BOARD!"

### 6. Out over Exchange Street
- Back stair to the roof. Rooftop run along six buildings of Exchange Street: awnings, a
  laundry line, a sign gantry (*CIGARS. HONEST WEIGHT.*), a plank across a light-well. Three
  Ironside men pursue across the roofs; two take the street below and shoot up. **City wanted:** the
  first shot outdoors brings the Grand Terminus Constabulary (whistles, bicycles, one horse). Lose
  them in the tram crowd at Exchange Corner, or leap onto the roof of a passing Number 9 tram (the
  driver does not notice; nobody ever notices the roof of a tram).
- If Vint was tackled, the satchel is recovered: $340 of his float (honor -2, or give it to Columbine
  for honor +2; she says "That's the first thing anyone's ever returned to me").

### 7. Settling up (the back step of the cigar shop, dusk)
**[COLUMBINE is on the back step with a cigar. She has been waiting for him. She did not need to
guess which alley.]**

> **COLUMBINE:** Your friend's slip is good. Sixty-one at twelve. *(She hands Cash a duplicate. On the back, in gold pencil: "20 to 1 since four o'clock. Don't take it personally.")*
> **COLUMBINE:** I've a rule. I don't ask who anyone is. *(She lights the cigar.)* I'm breaking it.

```choice
id: ch7_odds_on.columbine
prompt: "COLUMBINE: Are you him?"
witnesses: [chr_pratt]
options:
  - key: a
    label: "Yes."
    tag: confess
    line: "CASH: Yes."
    reply:
      - "COLUMBINE: (nodding slowly) Then I've a five-thousand-dollar reason to want you on that floor, and Mr. Vint has a five-thousand-dollar reason to want you under it. (beat) I'll put a girl on the Palace doors. She knows Ironside by their boots."
      - "PRATT: (moved) Madam, you are a woman of honour."
      - "COLUMBINE: I'm a woman with a liability, Mr. Pratt. It looks the same from outside."
    effects: {honor: 2, flags_set: [columbine_ally]}
  - key: b
    label: "No."
    line: "CASH: No."
    reply:
      - "COLUMBINE: (smoking) Good. Then I needn't worry. (beat) Tell him, if you see him, that a long price is only a lie everybody's agreed on."
    effects: {flags_set: [columbine_denied]}
  - key: c
    label: "Ask me at roll call."
    line: "CASH: Ask me at roll call."
    reply:
      - "COLUMBINE: (a short laugh, the first in the mission) Ah. A man who knows how to keep a price open."
      - "PRATT: (writing it in Virgil's ledger) 'Ask me at roll call.' I'm keeping that."
    effects: {trust: 2, flags_set: [columbine_ally]}
```

**Mission complete.** Pratt writes the slip into the ledger under a new heading he underlines twice:
**ASSETS (FUTURE).**

---

## Fail conditions
- Cash killed.
- Pratt, Goldie or Rufus killed (they're downed, not killed, if revived within 30 s).
- Killing a civilian punter or clerk: mission continues; honor -10; Columbine's final scene is replaced
  by a closed shutter and a note: *"No bets taken from the gentleman. — C.O."* (`columbine_ally` cannot
  be set.)

## Optional and ambient lines
- **DOORMAN:** "Floor fee, sir. It's a quarter. It's always been a quarter. It's a quarter for you, too."
- **CLERK** (to a punter): "No, sir, you can't bet on the bishop. The bishop is not a market. The bishop is a *bishop*."
- **LEOPOLD** (if the heir appears at roll call, epilogue newspaper): "FORTY-TWO WEEKS. I NEVER STOPPED BELIEVING." — Leopold Gisby, *Clarion* letters page.
- **WILBUR** (idle, chalking): "Mr. Ogilvy to be awake, forty to one. Forty-*five*. He's been seen yawning."
- **GWENDOLYN** (fleeing the gunfight): "This is EXACTLY what I meant by not white tie!"
- **RUFUS** (on the roof): "I've got a good feeling about this roof." *(He falls through a skylight into a hat shop, and comes out with a new hat.)*

## Cover / honor
| Event | Trust | Honor | Recognition |
|---|---|---|---|
| Disguise: clerk / reverend / mud | 0 / 0 / +2 | | 10 / 15 / 5 start |
| Leopold: dead / keep believing / monk | | 0 / +2 / 0 | |
| Whitlow Habit Check refined | | | +10 |
| Bet on yourself | | | +10 |
| Meeting Vint's eye (refined) | | | +10 |
| Shooting a civilian | | -10 | |
| Vint's satchel: keep / return to Columbine | | -2 / +2 | |
| Columbine: yes / no / ask me at roll call | 0 / 0 / +2 | +2 / 0 / 0 | |

## Rewards
- **Ormsby's Slip** (key item): 61 dollars at `odds_price` to 1. Pays out in `ch7_the_ride` (any
  ending in which Cash answers "Present"; The Walk-Out loses the bet, and Pratt reads the loss aloud
  as a eulogy). At 12 to 1 the gang collects $793. In The People's Line, Pratt spends it on paint
  for HORSES RIDE FREE.
- **Vint's satchel float** ($340) if kept.
- `columbine_ally`: Columbine's "girl on the doors" is an ambient sentry at the Palace of Progress in
  `ch7_roll_call` who calls out Ironside positions in one bark ("Grey boots, west gallery, three").
  Optional; no change to that mission's beats.
- `ironside_bet_seen`: Marshal Bligh's line set gains one variant in `ch7_roll_call` if
  `ledger_delivered`: "Count twenty: wagering on a homicide. I didn't know that was a count until
  this week."

## Notes for builders
- **Recognition meter** (chapter-wide pattern; first used here): a small lorgnette icon, fills left
  to right. Sources: Habit Checks (as marked), choices with `odds_recog_small` (+5) and
  `odds_recog_big` (+10), lingering in sightlines of named society NPCs (+1 per 2 s). Decays 1 per
  3 s when out of sight. At 100: the loud branch (here, Objective 5 starts immediately).
- **The Slate** price is a single integer `odds_price` displayed as "N to 1"; `odds_drift_out` +1,
  `odds_drift_in` -1.
- Columbine never draws a weapon. She's under the counter with the ledger the whole fight, which she
  keeps writing in. If the player crouches behind her counter she says, without looking up, "You're
  in my light."
- Pratt, Goldie and Rufus follow the player in the rooftop run; Rufus has a scripted fall (skylight)
  that cannot fail.
