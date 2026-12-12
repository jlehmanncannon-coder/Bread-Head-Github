# ch5_high_noon_ish: High Noon, Roughly

| Field | Value |
|---|---|
| Chapter | 5, outline mission 5 of 8 |
| Giver | Elroy Parch (challenge, delivered in person) |
| Start | Last Resort main street, outside the Bitter End saloon; duel at the bandstand the next day |
| Prerequisites | `ch5_nanny` |
| Unlocks | `ch5_dynamite_run`; free-roam duels (systemic challengers in towns once Cash's notoriety is high) |
| Gang present | Lettie, Old Wick, Pip (in town with Cash); at the duel, the whole camp turns up to watch except Virgil ("I'm not paying to see a man shoot another man. Again.") |
| Teaches / showcases | **the duel mechanic** (stance, the tell, the draw, the FOCUS window, kill vs. disarm), social protocol comedy |
| Length | 15 to 20 minutes |
| Reason to exist | The genre's most sacred ritual, performed by the one man in the Territory who was actually trained for it, in a code nobody else has heard of. The Parches came for a gunfight. They got a ceremony. |
| Best laugh | Elroy: "Delroy says that was a fair fight. Delroy nodded. That's a nod." |

## Location: Last Resort main street
The broad, empty street (see `ch5_taking_the_waters`). The duel ground is the **bandstand square**:
flat, paved, 40 m across, with the bank at one end and the spa dome at the other. The **Bitter End**
saloon has a long porch where spectators gather. **Mordecai Plumb**, undertaker, keeps a shop opposite
with a sign: *"Plumb & Son. We Measure Twice."* (There is no son. "It's aspirational.")

---

## Part 1: The challenge

**[Main street, noon. CASH, LETTIE, PIP and OLD WICK come out of the Bitter End. Two men are standing
in the middle of the street, side by side. ELROY PARCH, small, wiry, talks with his whole body.
DELROY PARCH, enormous, still, silent, with a reputation that has its own weather. Delroy looks at
Cash. Delroy does not blink. A hawk cries, somewhere, on cue.]**

> **ELROY:** Cash Calloway.
> **CASH:** Who's asking?
> **ELROY:** My brother's asking. *(gesturing at Delroy, who does not move)*
> **ELROY:** My brother says you're yella. He didn't say it out loud. He don't say anything out loud. But I could tell.
> **LETTIE:** *(to Cash, low)* You stole a stage off them in '91. Their stage. They were robbing it. You got there second and left first.
> **CASH:** I remember. They had very good horses.
> **ELROY:** Noon tomorrow. Main street. Bring your gun and whatever you want carved on your stone.

**[A pause. CASH considers this. Something old and drilled rises in him. He reaches into his vest.]**

`[HABIT CHECK: refined (produce a card, write on it, present it with a small bow) / rough (spit, say "Fine.") | -2, witnesses: chr_lettie, chr_wick, chr_pip]`
> If refined: Cash has no calling cards. He takes a playing card from his vest (the jack of spades),
> a pencil stub, and writes on the back in a clear, beautiful hand: *"Mr. Calloway presents his
> compliments to Mr. D. Parch, and accepts. His second will call."* He bows a quarter-bow and offers it
> to Delroy with two fingers.
> **[DELROY looks at the card. Then at ELROY. For the first time in his recorded life, Delroy looks
> uncertain.]**
> **ELROY:** *(taking it, reading it, lips moving)* "Presents his... compliments." *(looking up, alarmed)* What's that mean, "his second will call"? Call what? Call who? Are there gonna be *more* of you?
> **CASH:** You'll need to name yours, too.
> **ELROY:** *(panicking slightly)* Our *what*?
> **CASH:** Your second. The man who stands with you. Who sees it's done properly.
> **ELROY:** *(to Delroy)* We got a second? *(Delroy, slowly, points at Elroy.)* ...I'm the second. *(back to Cash, rallying)* I'm the second!
> If rough: **ELROY:** *(relieved, a little)* Good. Good. That's how it's done. *(beat)* What's your stone gonna say? Think about it. Think about it all night.
> (The protocol scenes in Part 2 still play; Cash simply starts them the next morning.)

- Delroy has a **Composure** value (0 to 100, starts 80) used by the duel. Every point of "proper
  protocol" Cash insists on lowers it. Each is tracked below as `protocol +1` (-8 Composure).
- The refined card: `protocol +1`.

```choice
id: ch5_high_noon_ish.name_your_second
prompt: "ELROY: Who's yours, then? Your second?"
witnesses: [chr_lettie, chr_wick, chr_pip]
options:
  - key: a
    label: "Lettie."
    line: "CASH: Miss Crane will act for me."
    reply:
      - "LETTIE: (a slow grin) Miss Crane will, will she."
      - "CASH: If she'd do me the honour."
      - "LETTIE: (to Elroy, stepping forward, hat tipped) Miss Crane will see you at sunset to discuss the ground. Bring a pencil. I don't share."
      - "PIP: (breathless) That's the COOLEST thing I've ever seen."
      - "WICK: Back in '51 I was second to a fella in a duel with a bear. Bear's second was another bear."
    effects: {cover: 0, flags_set: [second_lettie], loyalty: {chr_lettie: 2}}
  - key: b
    label: "Old Wick."
    line: "CASH: Mr. Wick will act for me. He's done this before."
    reply:
      - "WICK: (straightening, magnificent) I've been second at forty-one duels. Won thirty-nine of 'em. Lost two. Both mine."
      - "ELROY: You can't lose being a second."
      - "WICK: Not if you're careful."
      - "LETTIE: (quietly, to Cash) 'Mister Wick'?"
      - "CASH: He's old. You call old men Mister."
      - "LETTIE: You've called him 'Wick' for five years."
    effects: {cover: -5, flags_set: [second_wick]}
  - key: c
    label: "Pip."
    tag: kind
    line: "CASH: Master Lockwood will act for me."
    reply:
      - "PIP: (gasping) MASTER Lockwood. (to Lettie) I'm a MASTER."
      - "ELROY: He's a child."
      - "PIP: (gravel voice, stepping forward) I am a SECOND."
      - "LETTIE: (to Cash, not unkindly) 'Master'? Who says 'Master'?"
      - "CASH: Butlers. Robbed a butler once. He said it a lot."
    effects: {cover: -5, loyalty: {chr_pip: 3}, flags_set: [second_pip]}
```

- Lettie as second: the gang finds the whole thing so cool it nets out (scripted 0; the slip and a
  +5 "that's the coolest thing" are both applied invisibly). Any second: `protocol +1`.

---

## Part 2: The night before

### 1. Old Wick's lesson (tutorial)
**[Mild Peril, late afternoon. Behind the camp, a row of bean tins on a rail. OLD WICK sits on a
bucket, a cold pipe in his teeth. The second (if not Wick) stands by.]**

> **WICK:** Duel's not shooting, son. Shooting's what happens after. Duel's *waiting*. You stand there. He stands there. The one who wants it to be over first, loses.
> **CASH:** I've been in gunfights, Wick.
> **WICK:** Gunfight's a crowd of fools with guns. Duel's two fools and a clock.

- **Tutorial beats (builders: the duel mechanic in full):**
  1. **Stance.** Hold `[DUEL]` to square up. The hand hovers over the holster. Camera locks to an
     over-shoulder framing; the opponent's upper body fills the centre.
     > **WICK:** "Feet. Not like that. Like you're standing on a train that's thinking about stopping."
  2. **The tell.** The opponent has a tell before every draw (a hat-brim twitch, a blink, a breath,
     a finger tap; each duellist has one or two, authored). Spotting it gives the player a 0.25 s
     head start. Wick demonstrates with a pocket-watch on a string: when it swings to the left, he
     "draws" his pipe.
     > **WICK:** "Don't look at his gun. Look at his *hat*. A man's hat knows before he does."
     > **CASH:** "Delroy doesn't move. At all."
     > **WICK:** "Then watch the thing that does. Something always does. Even on a statue. Birds land on 'em."
  3. **The draw.** Press `[DRAW]` after the tell (or the bell, in a formal duel). Early draw = a
     "dishonourable draw" (crowd boos, honor -5, opponent gets a free shot); late = the opponent
     fires first.
  4. **The aim.** After the draw, a 1.2 s window. The reticle drifts up from the hip; Composure
     controls drift (Cash's is fixed high; the opponent's is Delroy's Composure). Place it on the
     **body** (kill) or the **gun hand / gun** (disarm; smaller target, honor +10).
  5. **FOCUS.** If FOCUS is full, the draw window extends to 2.4 s in slow time.
     > **FONTCOURT** *(in Cash's head, as time slows on the tins)*: "Breathe out. A gentleman fires on the exhale."
     > **WICK** *(watching the tins fall in one draw)*: "...Huh. Who taught you that?"
     > **CASH:** "A Frenchman."
     > **WICK:** "I knew a Frenchman. *(beat)* Didn't like him. Very good posture."
- Tutorial round: three bean tins, then Wick swings the watch and "duels" Cash with his pipe. Wick
  always draws first and says "Bang." No fail state; repeats until the player gets one clean draw.

> **WICK:** I knew your father.
> **CASH:** *(not looking up from reloading)* Did you.
> **WICK:** Bad hat. Good teeth. *(He gets up. His knees crack like kindling.)* He'd have been proud of that draw. Or worried. One of them.

### 2. The seconds meet
**[Sunset. The bandstand. The SECOND (Lettie, Wick or Pip) and ELROY meet in the middle, formally.
DELROY stands behind Elroy like a mountain behind a goat.]**

The scene uses the second Cash chose; lines differ, the beats are shared:
- **The ground.**
  - *Lettie:* "The street's sloped. Cash wants the bandstand square. Flat. Sun to the side, not behind either of you." **ELROY:** "Why's he care about the *sun*?" **LETTIE:** "He's a considerate man. *(beat)* Apparently."
  - *Wick:* "Bandstand. I fought a duel on that bandstand in '61. Or a bandstand like it. Or that was a gazebo."
  - *Pip:* "MY principal requires a FLAT surface. *(whisper to Cash)* What's a principal? *(Cash whispers.)* ...MY principal also requires the SUN to be SIDEWAYS."
  - `protocol +1`.
- **The distance.** Elroy wants "close enough to spit". The second insists on twenty paces, counted
  by the seconds together. Elroy and the second count them off out loud. They disagree on what a
  pace is. `protocol +1`.
- **Satisfaction.**
  > **SECOND:** My principal asks whether your principal would accept an apology and consider himself satisfied.
  > **ELROY:** *(lost)* ...Satisfied with *what*?
  > **SECOND:** If Mr. Parch withdraws "yella", there's no need to fight.
  > **ELROY:** *(turning to Delroy)* Delroy. They want to know if you're satisfied.
  > **[DELROY looks at Elroy for a very long time. Something like fear crosses his face. He has never
  > been asked.]**
  > **ELROY:** *(turning back, shaky)* He says no. He didn't say it. But I could tell.
  - `protocol +1`.

### 3. The undertaker
**[Mild Peril, night. A lantern bobs up the Gullet. It is MORDECAI PLUMB, undertaker, in black, with a
tape measure. He has walked fourteen kilometres. He is not out of breath. He never is.]**

> **PLUMB:** Evening. Plumb. Undertaker. I measure the night before. Saves time. *(He measures Cash, gently, all over, like a tailor.)* Six foot one. Long in the arm. You'll want pine or oak?
> **CASH:** I'll want neither.
> **PLUMB:** Everybody says that. Then they want oak. *(He produces a slate and chalk.)* Mr. Parch said to ask what you want carved on your stone.

```choice
id: ch5_high_noon_ish.epitaph
prompt: "PLUMB: What do you want carved on your stone?"
witnesses: [chr_lettie, chr_pratt, chr_dee, chr_rufus]
options:
  - key: a
    label: "\"He was adequate.\""
    tag: rough
    line: "CASH: 'He was adequate.'"
    reply:
      - "PLUMB: (writing) A-D-E... Adequate. Like the town."
      - "LETTIE: (from the fire) Generous."
      - "RUFUS: That's what they put on my uncle's horse."
    effects: {cover: 2}
  - key: b
    label: "Something in Latin."
    tag: refined
    line: "CASH: (without thinking) 'Nunc dimittis.' Now let thy servant depart."
    reply:
      - "PRATT: (dropping his spoon) THAT one I don't know. Where's that from? Is it after M?"
      - "CASH: Church. I went to church."
      - "PRATT: What church does Latin at you?"
      - "CASH: ...A strict one."
      - "PLUMB: (writing carefully) I charge by the letter. That's eleven letters and a lot of feeling."
    effects: {cover: -5}
  - key: c
    label: "\"Cash. He would rather not.\""
    line: "CASH: 'Cash Calloway. He would rather not.'"
    reply:
      - "PLUMB: (pausing with the chalk) That's... very good. That's the best one I've had."
      - "DEE: (stirring) It's true, too. Eat."
      - "PLUMB: (pocketing the slate) I'll keep it. If you live, I'll sell it to someone else."
    effects: {cover: 0, flags_set: [epitaph_rather_not]}
```

---

## Part 3: Noon, roughly

### 4. The street
**[Next day. 11:58. The bandstand square. The whole of Last Resort, all nine residents, are on the
Bitter End porch, plus MRS. VOKE with her parasol, SWALE with his thermometer, ALFIE APPLEGATE with a
tray of lemonade, and PLUMB with a tape measure. The gang lines the spa steps: the Captain, Hen, Pratt,
Dee, Goldie, Hob, Rufus, Nell, the twins, Corny (asleep, upright). At the far end, the Parches.]**

**[Wind. A tumbleweed rolls across the square, stops in the exact centre, and sits there. Nobody moves
it. ELROY eventually walks out and kicks it gently away and walks back, embarrassed.]**

> **ELROY:** *(calling)* It's noon!
> **CASH:** *(checking a pocket watch he shouldn't have)* It's eleven fifty-eight.
> **ELROY:** *(to Delroy)* He says it's eleven fifty-eight.
> **NELL:** *(from the steps, checking her own watch)* Eleven fifty-eight and forty.
> **ELROY:** *(lost)* Do we... wait?
> **CASH:** It's called high noon.

- Optional `protocol +1`: if the player makes everyone wait the two minutes (stand still for 80 s),
  Delroy is visibly sweating by noon. (A clock on the bank strikes twelve. Everyone flinches but
  Cash.)

**[The seconds walk out. They count twenty paces together, arguing quietly about step four. They
step back. The second (Lettie, Wick or Pip) speaks the formal words; Elroy repeats them a half-beat
behind.]**

> **SECOND:** Gentlemen. Are you ready?
> **ELROY:** *(a half-beat behind)* Gentlemen. Are you— oh, I'm *asking* that? Are you ready? *(to Delroy)* Are you ready? *(Delroy nods, once.)* He's ready. I could tell.

### 5. The duel
- Mechanic as taught. Delroy's tells: (1) a fly lands on his hat brim and he doesn't brush it off;
  the fly leaving is the tell; (2) at low Composure (below 50), a swallow, visible in his throat.
- Delroy's draw time scales with Composure: 80 = 0.38 s (fast and dangerous), 40 = 0.62 s (Cash wins
  comfortably), 0 to 30 = he fumbles the draw and the player has an easy disarm window.
- Cash always wins (story), but the player can be shot first if they draw late: a non-lethal graze
  (health -40%, Cash staggers, then fires).

**Disarm (honor +10):** Cash's bullet takes the revolver out of Delroy's hand. It spins in the air and
lands in Alfie's lemonade tray.

> **[Silence. DELROY looks at his empty hand. He looks at Cash. He opens his mouth. Everyone leans
> forward. Elroy stares at his brother like a man watching a mountain move.]**
> **DELROY:** *(a voice like a bass drum, soft)* ...Thanks.
> **ELROY:** *(staggering back)* He— *(to the porch)* He SAID something. He's never said anything. *(to Delroy)* You've never SAID anything.
> **DELROY:** *(shrugging, back to silence)*
> **ELROY:** *(composing himself, walking out to Cash, holding out his hand)* Delroy says that was a fair fight. *(Delroy nods.)* Delroy nodded. That's a nod. That means fair.

**Kill:** Cash's bullet takes Delroy in the chest. He sits down in the street, slowly, the way a tall
building comes down, and lies back. His hat rolls a little way and stops.

> **[Silence. ELROY walks out to him. Kneels. Plays completely straight.]**
> **ELROY:** *(quietly)* He never said anything. I always figured he'd say it later.
> **[ELROY looks up at Cash.]**
> **ELROY:** *(steady)* That was a fair fight. *(beat)* Delroy'd have nodded.
> **[PLUMB walks out with the tape measure, slowly, hat off. The porch is silent. Hold. Then cut to
> the steps, where PIP is staring at Cash, and doesn't look away.]**

```choice
id: ch5_high_noon_ish.after_the_duel
prompt: "ELROY: That was a fair fight."
witnesses: [chr_captain, chr_lettie, chr_pip, chr_hen, chr_pratt, chr_wick]
options:
  - key: a
    label: "Shake his hand."
    tag: kind
    line: "(CASH holsters and takes Elroy's hand. A proper handshake: firm, two pumps, eye contact, the way a man is taught to close a deal at twelve.)"
    reply:
      - "ELROY: (looking at the handshake) ...That's a real good handshake."
      - "HEN: (from the steps, to no one) That's a banker's handshake."
      - "CASH: (letting go a little fast) It's a hand."
    effects: {cover: -2, honor: 2}
  - key: b
    label: "Tip your hat and walk."
    tag: rough
    line: "(CASH touches his hat brim, turns his back on the Parches, and walks to the spa steps without a word. The wind picks up. A fiddle note, low.)"
    reply:
      - "AMOS: (scribbling) Verse. Verse. That's a verse."
      - "ABSALOM: 'He turned his back and he walked away—'"
      - "AMOS: '—at eleven fifty-eight on a Thursday.'"
      - "ABSALOM: That doesn't rhyme."
      - "AMOS: It's what HAPPENED."
    effects: {cover: 2}
  - key: c
    label: "Return his card."
    tag: refined
    line: "CASH: (taking out the jack of spades) I believe this was yours. (He tears a corner off it and hands it back.) It's customary. Satisfaction given."
    condition: "flag(card_presented)"
    reply:
      - "ELROY: (taking it, reverently, like a church paper) ...Satisfaction given."
      - "PRATT: (to the Captain) It's customary. Did you know it was customary? I didn't know it was customary."
      - "CAPTAIN: (eyes narrowed) I'm learning a lot about customs today."
    effects: {cover: -5, honor: 1}
```

### 6. The porch
**[The gang swarms Cash. PIP is first, if the duel was a disarm; last, and quiet, if a kill.]**

- Disarm branch:
  > **PIP:** You SHOT HIS GUN. Out of his HAND. Into the LEMONADE.
  > **ALFIE:** *(holding the tray with the revolver in it)* Would anyone like lemonade? It's... got a gun in it now.
  > **CAPTAIN:** *(clapping him on the shoulder, proud)* Step Eleven's in good hands.
  > **LETTIE** *(if second)*: That's forty-two to forty-one. A gun's worth a point.
  > **CASH:** That's not a contest shot.
  > **LETTIE:** It is now. I'm the second. I decide.
- Kill branch:
  > **CAPTAIN:** *(quietly)* It's done. Come on. *(She puts her hat back on.)* Step Eleven.
  > **DEACON** *(from the wagon, to Cash only)*: You did it clean. Doesn't make it light. Carry it a while. Then put it down somewhere decent.

- **Optional, if `romance_clementine` is true or 'business':** as the crowd breaks up, Cash passes a
  lady in a riding habit on the saloon porch counting a wad of notes. **CLEMENTINE:** *(not looking
  up)* "Twenty on the outlaw at three to one. You've paid for my hotel, Cornelius. Do stand up
  straighter next time, you dropped your shoulder on the draw." She is gone before anyone else looks.
  (Cover -5 if a gang member is within 5 m: Hen is the default. **HEN:** "Who was that?" **CASH:**
  "A gambler." **HEN:** "She called you something." **CASH:** "She called everybody something.")

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash draws before the bell/tell (dishonourable draw) | Not a fail: honor -5, crowd boos, Delroy gets a free (grazing) shot, duel continues. |
| Cash shoots a spectator | Fail: "That's not how it's done." Restart at Part 3. |
| Cash walks away from the duel ground | Fail: "Elroy could tell." Restart at Part 3. |

## Optional and ambient lines
- **ELROY** (if visited at the Bitter End the night before): "Delroy can't sleep. He's never been asked if he's satisfied. Nobody ever asked him anything." / "What do you mean 'what's his tell'? I'm his BROTHER, I'm not telling you his TELL."
- **MORDECAI PLUMB** (on main street after): "Pine or oak? No? Nobody needs either? *(sadly, measuring a hitching post)* It's been a slow week."
- **MRS. VOKE** (porch): "I haven't seen a proper duel since 1866. That was a proper duel. Everybody stood up for the ladies first."
- **SWALE** (porch, thermometer up): "Thirty-nine degrees. Perfect for a duel. Not for a bath."
- **WICK** (camp, after): "—and that's why you never duel a man in a gazebo. What was I saying? Oh. Well done."
- **GOLDIE** (camp, after): "That wasn't a big bang. You'll know a big bang."
- **NELL** (camp, after): "Draw time was oh point four one. You can do oh point three eight. I've seen you do it to a rabbit."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Habit Check: the calling card (`card_presented`) | -2 / 0 | |
| Second: Lettie / Wick / Pip | 0 (scripted net) / -5 / -5 | |
| Epitaph: adequate / Latin / "rather not" | +2 / -5 / 0 | |
| Dishonourable draw | | -5 |
| Disarm Delroy | | +10 |
| Kill Delroy | | -2 (a fair kill; recorded for Chapter 6 lines) |
| After: handshake / walk / return the card | -2 / +2 / -5 | +2 / 0 / +1 |
| Clementine overheard (optional) | -5 | |

## Rewards
- Duels unlocked in free roam (systemic challengers; Wick's lesson replayable at camp).
- Disarm: **Delroy's Revolver** (pulled from the lemonade; a heavy single-action with a tell-tale
  lemon smell that never fades). Elroy hands it over: "Delroy says keep it. He nodded."
- Kill: Plumb sends a bill for the stone. Nobody pays it. It turns up in Virgil's ledger as "4.00".
- If the epitaph was "He would rather not": Plumb's shop window later displays a sample stone with
  that line, unattributed (collectible photograph).

## Notes for builders
- Flags set: `second_lettie` / `second_wick` / `second_pip`, `card_presented` (refined Habit Check),
  `epitaph_rather_not`, `delroy_disarmed` / `delroy_killed`.
- **Composure:** starts 80; `protocol +1` events (card, second named, the ground, the paces,
  satisfaction asked, waiting until noon) each -8. Max 6 events = 32. Cash's own composure is
  scripted high.
- `delroy_killed` changes Elroy's later appearances (Chapter 7 cameo if any; side content) and the
  twins' Ballad verse in `ch5_the_long_ride` campfire lines (cut there; it's the sad version).
- The duel camera, tells and draw windows here are the spec for all systemic duels. Systems: tells
  are authored per duellist archetype; Delroy's fly is unique.

## New named characters in this mission
| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_mordecai` | Mordecai Plumb | Undertaker ("Plumb & Son. We Measure Twice." There is no son.) | Last Resort | Unhurried, tailor-gentle, measures the night before; never out of breath | `ch5_high_noon_ish` |
