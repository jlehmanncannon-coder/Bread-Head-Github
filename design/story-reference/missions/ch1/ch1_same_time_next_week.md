# ch1_same_time_next_week: Same Time Next Week

| Field | Value |
|---|---|
| Chapter | 1, new mission (slots after `ch1_trail_hands`; mission 12 of 14) |
| Giver | none (the drovers' dance; Rufus insists the gang goes) |
| Start | The Adequate Grange Hall, Saturday night (a barn-sized hall at the south end of town, lanterns strung outside, a hayloft, a side door to the wagon yard) |
| Prerequisites | `ch1_trail_hands` |
| Unlocks | `ch1_penny_ante` (the following night) |
| Gang present | Lettie, Pip, Rufus, Nell, Amos and Absalom; Ferreira's riders (Shad, Teo) as friendly NPCs |
| Teaches | the **Dance Card** (a social-positioning minigame: lead or be led), the agency's **Handbook rules as tools** (they can be used against the agents), FOCUS on objects (six lanterns, with Pip's slingshot), the systemic Plunketted loop (second chance at it) |
| Length | 15 to 20 minutes (plus 4 to 6 if Plunketted) |
| Reason to exist | The agency's second Chapter 1 scheme, escalated by logic: last time they ambushed him in public and he ran, so this time they have paid for a party he will want to stay at. It's the chapter's warmest scene for the gang and its most dangerous for Cash, and it plants Barty's Chapter 7 decoy. |
| Best laugh | Barty, calling the square dance from the stage in a fake beard: "Swing your partner, round and round, now promenade him out of town! ...Into the wagon! The *grey* wagon!" |

**Agency rules in force** (bible 5.4): agents never lie, never shoot, never blow his Cover in front
of the gang, and never embarrass the client. This mission's escape routes are built on the last one.

---

## Opening (cutscene)

**[Saturday night. The Grange Hall glows. Every lantern in Adequate seems to be strung along its eaves.
A hand-painted banner over the door: DROVERS' SOCIAL: AN EVENING UNDER THE STARS. Under it, smaller,
in perfect copperplate: *Tonight's Theme: Barn Dance Under the Stars.* Wagons and horses in the yard.
Fiddle music, but not the twins' fiddle: a STRING QUARTET in dove grey, on a hay-bale stage.]**

**[The gang rides in. RUFUS has washed. PIP has wetted his hair flat and is wearing Hob's waistcoat,
which reaches his knees. NELL is looking at a buggy in the yard. AMOS and ABSALOM, instruments
slung, stop dead and stare at the stage.]**

> **AMOS:** There's a band.
> **ABSALOM:** There's a *quartet*.
> **AMOS:** We're the band.
> **ABSALOM:** Nobody *hired* us, Amos. We just *come*.
> **LETTIE:** *(to Cash, looking at the banner)* "Tonight's Theme." Who has a theme?
> **CASH:** *(who knows exactly who has a theme)* ...Ranchers. They love a theme.

**[At the door, a beaming woman, enormous, in a lilac dress and a corsage the size of a dinner plate,
is handing out dance cards on silk cords. AGENT MABEL TUTTLE. Behind her, in an apron, holding a tray
of lemonade, is a vast silent man: AGENT LAZARUS QUIET.]**

> **MABEL:** Welcome, welcome! Lemonade's on the left, cake's on the right, the necessary is round the back and *does* have a lock, I checked it myself! *(She hands Lettie a card, then Pip, then Rufus, then, last, Cash. She holds onto his for a half-second.)* And one for the tall one.
> **RUFUS:** *(nudging Cash)* The tall one!
> **MABEL:** *(to Cash, warmly, just loud enough)* I'm so glad you could come. Same time as last week, more or less. I said we'd do this again.
> **LETTIE:** *(eyes narrowing)* You two know each other?

```choice
id: ch1_same_time_next_week.door
prompt: "LETTIE: You two know each other?"
witnesses: [chr_lettie, chr_rufus, chr_pip]
timer_s: 6
default: b
options:
  - key: a
    label: "\"She's a bounty hunter.\""
    tag: half_truth
    line: "CASH: She's one of the polite bounty hunters. From the saloon."
    reply:
      - "MABEL: (not denying it, because she never lies; delighted) Oh, I'm very polite."
      - "LETTIE: (hand going to her hip, where her pistol isn't, because Mabel checked it at the door) Then why are we *here*?"
      - "CASH: Free cake."
      - "RUFUS: (already gone toward the cake) FREE CAKE."
      - "LETTIE: (staying very close to Cash for the rest of the night) ...Free cake."
    effects: {cover: -2, flags_set: [lettie_on_guard]}
  - key: b
    label: "\"Never met her.\""
    line: "CASH: Never seen her before in my life."
    reply:
      - "MABEL: (since she cannot lie and will not contradict him, beams and says nothing at all, very loudly)"
      - "LETTIE: (watching Mabel's silence) She's smiling like she's met you."
      - "CASH: Friendly town."
    effects: {cover: -2}
  - key: c
    label: "\"She's with the Grange.\""
    tag: blame
    line: "CASH: She organised it. Grange committee."
    reply:
      - "MABEL: (because it's true that she organised it) Every last lantern, dear!"
      - "PIP: (gasping, to Mabel) Did you make the CAKE?"
      - "MABEL: I made the cake *happen*, sweetheart. That's harder."
      - "LETTIE: (relaxing a fraction) Hm."
    effects: {cover: 2}
```
- Option a works because Pratt told the whole camp about "polite bounty hunters" in
  `ch1_cordially_invited`. **Weapons are checked at the door** (a coat-check table run by an agent; "House rules,
  dear! Barn dance!"). Cash enters unarmed. His guns are in the yard, in Biscuit's saddlebags. This
  is the mission's constraint.

---

## Objectives

### 1. Read your dance card
- Prompt: `[INSPECT] Dance card.` The card is the Keep It Down equivalent for this mission. Most
  people's cards are blank. Cash's card has already been filled in, in Mabel's beautiful hand:

> *1. Reel: Miss Plover. 2. Square: Mr. Teasdale (he will lead). 3. Waltz: the Side Door.*
> *Refreshments to follow, aboard.*

- Through the hall, in the crowd of ranchers and drovers, the player can spot the agents by their
  dove grey: about a dozen, all dancing beautifully, all with a coil of rope over one shoulder "as
  part of the theme". **The side door**, beside the stage, opens onto the wagon yard. Through it,
  the player can see a grey wagon with a net cannon on it and **the Courtesy's** dining steward
  setting a table for one on the tailgate.

### 2. The reel (Dance Card minigame)
**[AGENT DORCAS PLOVER, small, brisk, fifties, with a lasso-champion's forearms, curtsies to Cash.]**

> **PLOVER:** Agent Plover, sir. Dorcas. I believe this is our reel.
> **CASH:** You can't take me in the middle of a dance.
> **PLOVER:** Certainly not, sir. That would be rude. *(She takes his hand.)* I shall merely *steer*.

- **Dance Card minigame.** A top-down overlay on the dance floor. The couple moves as one marker.
  The music sets a rhythm; pressing on the beat gives **Lead** (Cash controls the couple's
  direction). Missing beats gives the agent the lead, and the agent steers toward the **side
  door**. Reaching the door at the end of a dance is a capture (`[STRUGGLE]` as for a lasso; failing
  = Plunketted).
- **The trade-off (core joke):** dancing on the beat is *dancing well*. Each perfect bar seen by a
  gang member within 8 m is a Cover tick (-1, max -5 per dance). Dancing badly (missing beats on
  purpose, stomping) is good for Cover (+1 per dance, max +3) but hands the agent the lead. So the
  player chooses, bar by bar, between looking like a drover and staying out of the wagon.
- **Plover barks while steering:**
  - "Lovely footwork, sir. Your mother said you'd have lovely footwork."
  - "A little to the left. A little more. Mind the cake."
- **Gang barks (nearby):**
  - **NELL** *(dancing with Shad, timing)*: "Cash just did a full turn in two bars! That's fast! That's VERY fast!"
  - **RUFUS** *(dancing with a hay bale, by himself)*: "This is the best night of my life! It's every night, but this one especially!"

### 3. Pip asks for a dance
**[Between dances. PIP, red to the ears, tugs Cash's sleeve and points across the hall at JUNIE
WEXLEY, thirteen, freckled, holding a cup of lemonade like a weapon.]**

> **PIP:** That's Junie. Her ma's marrow got stood on by your cows. *(desperate)* How do I ask her? You know. You know how. You know how to do *everything* with *ladies*.
> **CASH:** I don't know anything about ladies.
> **PIP:** You stand up when they come in. Even in a fight. *Even if she's shooting at you.*

```choice
id: ch1_same_time_next_week.pip_asks
prompt: "PIP: How do I ask her?"
witnesses: [chr_pip, chr_lettie]
options:
  - key: a
    label: "Teach him properly."
    tag: refined
    line: "CASH: Heels together. Bow from the waist, not the neck. Offer your hand palm up, and say: 'Miss Wexley, would you do me the honour of the next dance?' Don't say 'honour' like it's got an H."
    reply:
      - "(PIP does it. Perfectly. It is the most graceful thing anyone in Adequate has ever seen a fourteen-year-old do in a waistcoat that reaches his knees.)"
      - "JUNIE: (staring at him) ...Where'd you learn THAT?"
      - "PIP: (proudly, pointing across the hall) CASH."
      - "(Twenty heads turn toward Cash, including Lettie's.)"
      - "LETTIE: (dry) Heels together, Cash?"
    effects: {cover: -5, loyalty: {chr_pip: 2}, flags_set: [pip_learned_the_bow]}
  - key: b
    label: "\"Just ask her.\""
    tag: rough
    line: "CASH: Walk over and say 'Want to dance?' Then dance. Don't stand on her."
    reply:
      - "(PIP walks over. JUNIE looks at him.)"
      - "PIP: Want to dance? I'll try not to stand on you."
      - "JUNIE: (considering) My ma says your gang's cows stood on her marrow."
      - "PIP: They weren't our cows. We just pushed them."
      - "JUNIE: (putting down her lemonade) ...That's fair."
      - "(They dance. He stands on her twice. She stands on him three times. They are both very happy.)"
    effects: {cover: 1, loyalty: {chr_pip: 1}}
  - key: c
    label: "Send Lettie."
    tag: deflect
    line: "CASH: Ask Lettie. She knows more about ladies than I do."
    reply:
      - "LETTIE: (not looking up from her lemonade) Tell her she's a good shot."
      - "PIP: Is she?"
      - "LETTIE: Don't matter. Everybody wants to hear it."
      - "(PIP does. JUNIE, who is in fact a good shot, glows. They go off to throw horseshoes instead of dancing.)"
    effects: {loyalty: {chr_lettie: 1}}
```
- `pip_learned_the_bow`: Pip bows to every woman at camp for the rest of Chapter 1. First time Pratt
  sees it: -2 (systemic, `ch1_penny_ante` ambient).

### 4. The square (Barty calls)
**[The quartet stops. A CALLER climbs onto the hay-bale stage: a young man in a false beard, a
fringed jacket worn inside out, and a hat with a feather in it. AGENT BARTHOLOMEW "BARTY" FINCH.]**

> **BARTY:** *(in a deep, entirely fake twang)* Howdy, local folks, I am a local caller! *(He catches Cash's eye. He freezes. He whispers, very loudly:)* I am not Agent Finch.
> **CASH:** *(across the hall)* Barty.
> **BARTY:** Please don't look at me directly, sir, it breaks the disguise. *(resuming the twang)* SQUARE UP, FOLKS!

**[AGENT CUTHBERT TEASDALE, tall, mournful, mutton-chopped, offers Cash his arm. "I'm told I lead,
sir."]**

- **The square dance.** The Dance Card minigame, but now the calls are instructions to the agents,
  and Cash must do the *opposite* of each call to stay away from the door. The calls (Barty):
  - "Bow to your partner, bow to your corner, bow to the gentleman by the *door*!"
  - "Allemande left, and to the yard!"
  - "Swing your partner, round and round, now promenade him out of town! ...Into the wagon! The *grey* wagon!"
- Every time Cash dodges a call, a confused drover crashes into an agent. By the third call, the
  square is chaos and the gang thinks it's the funniest dance they've ever seen.
- **The twins.** AMOS and ABSALOM, watching the quartet with murder in their eyes, are a resource. If
  the player walks past them during the square (`[TALK]`), they offer: "Want us to take the stage?
  We'll play so loud nobody can hear the caller." If accepted, the twins storm the hay bales with
  fiddle and harmonica and play the *Ballad of Cash Calloway* at double speed over Barty's calls.
  The agents can't hear their instructions (the door marker stops pulling for this dance). Flag
  `twins_took_the_stage`. Cover +1 (the gang is singing a song about him being broke).
  - **ABSALOM** *(playing, shouting over the quartet)*: "THIS IS WHAT A BAND SOUNDS LIKE!"
  - **AMOS:** "TUNE YOUR VIOLA, YOU COWARD!"

### 5. The waltz
**[The twins (if they took the stage) are bodily and very politely removed by Agent Quiet, one under
each arm. They keep playing on the way out. The quartet returns. MABEL steps up beside them,
glowing.]**

> **MABEL:** And now, a special request! For one of our guests! A waltz, which I'm told is a family favourite.

**[The first violin lifts his bow and plays the opening bars of *The Harrowgate Quadrille*. The waltz
written for Cash's christening. The one he hums when he's nervous.]**

**[CASH goes completely still. Every muscle in his body knows this tune. His right hand begins to
rise, of its own accord, palm up, toward the nearest lady.]**

- `[HABIT CHECK: refined (waltz: the body takes over, he bows, takes the nearest partner, and waltzes the Harrowgate Quadrille perfectly while the whole hall slowly stops to watch) / rough (hum along off-key and walk to the cake table) | -5, witnesses: all gang present]`
  This Habit Check has a longer timer (4 s) and the music swells during it. If it fires refined,
  the partner is whoever is nearest: Plover, if the player is near the door; Lettie, if the player
  stayed close to her (she's on guard if `lettie_on_guard`).
- **If refined, and the partner is Lettie:**
  > **[The hall stops. LETTIE, who has never waltzed in her life, finds she is waltzing, because he is
  > leading so well that there is nothing else to do.]**
  > **LETTIE:** *(low, not looking at his face)* You dance like somebody hit your knuckles with a ruler till you got it right.
  > **CASH:** Somebody did.
  > **LETTIE:** *(after a long moment)* ...Me too. For reading. *(beat)* Don't stop.
  > (Loyalty Lettie +1. The Cover penalty still applies; everyone saw.)
- **If refined, and the partner is an agent:** Plover sighs with professional happiness and begins
  steering, gently, beautifully, toward the side door. The door marker pulls at double strength.

### 6. Get out (escape)
- **Mabel's signal:** at the waltz's last bars, the side door opens fully and Agent Quiet steps into
  it, holding a card: *"THIS DOOR IS MR. QUIET."* The front door has six agents with ropes, smiling.
  The hayloft has a pulley to the yard.
- The player chooses how to leave. This is a choice block followed by the gameplay it selects.

```choice
id: ch1_same_time_next_week.escape
prompt: "(The waltz is ending. Mr. Quiet is in the side door. Six ropes at the front. The hayloft is above you.)"
witnesses: [chr_lettie, chr_pip, chr_rufus, chr_nell]
options:
  - key: a
    label: "Ask Lettie to cut in."
    tag: kind
    line: "CASH: (to Lettie, under the music) Cut in. Dance me out the front door. Don't stop till we're in the street."
    reply:
      - "LETTIE: (a look; then she takes his hand from Plover's, firmly) Mine."
      - "PLOVER: (stepping back at once, curtsying) Of course, madam. (to Mabel, helplessly) We can't take him from a *lady's dance*, ma'am. It'd embarrass him."
      - "MABEL: (on the stage, hand on her heart, genuinely moved) Oh, she's GOOD. Handbook, rule one. Oh, that's *lovely*. Let them through, everyone. Let them THROUGH."
      - "(The six agents at the front door part like a curtain. LETTIE waltzes Cash out into the street and keeps waltzing until they reach the horses. Then she lets go.)"
      - "LETTIE: Why couldn't they take you from a dance?"
      - "CASH: Manners."
      - "LETTIE: (mounting) Bounty hunters with manners. (beat) Cash, what kind of bounty is this?"
      - "CASH: (mounting) A big one."
    effects: {cover: -2, loyalty: {chr_lettie: 1}, flags_set: [escaped_by_waltz]}
  - key: b
    label: "Borrow Pip's slingshot."
    tag: rough
    line: "CASH: Pip. Slingshot."
    reply:
      - "PIP: (already holding it out, with a handful of pebbles, eyes enormous) I KNEW I'd need it tonight."
      - "(CASH goes into FOCUS. Six lanterns on the rafters. Six marks. Six pebbles. Six little pops of glass. The hall goes black. Somebody screams happily.)"
      - "RUFUS: (in the dark) IS THIS PART OF THE THEME?"
      - "MABEL: (in the dark, cheerfully) It is NOW! Lanterns, everyone! Spare lanterns!"
      - "(Cash goes up the hayloft ladder and down the pulley rope into the yard.)"
    effects: {cover: 2, honor: -1, flags_set: [escaped_by_dark]}
    goto: dark_escape
  - key: c
    label: "Swap hats with Barty."
    condition: "flag(talked_to_barty)"
    line: "(CASH walks up to the stage, takes off his hat and coat, and hands them to Barty.)"
    reply:
      - "BARTY: (taking them automatically, because he is very polite) Sir?"
      - "CASH: You're a master of disguise, Barty."
      - "BARTY: (glowing) I AM."
      - "CASH: Then be me."
      - "(Barty puts on the hat. Barty puts on the coat. Barty, in the dim light, from behind, is very nearly Cash. Six ropes land on him at once.)"
      - "MABEL: GOT HIM! Lovely work, everyone! Into the—  (she looks closer) Agent Finch, why are you wearing the client?"
      - "BARTY: (netted, upside down, joyful) Ma'am, I was PERFECT. Nobody LOOKED at me!"
      - "(Cash, in shirtsleeves and Barty's feathered hat, walks out the front door past the agents, who are all looking at Barty.)"
    effects: {cover: 0, flags_set: [barty_decoy_seed]}
```
- `talked_to_barty`: set by an optional `[TALK]` to Barty between dances (he whispers: "Sir, if you
  ever need someone to be you, I've been practising. I've got the walk. Don't look.").
- **Option b in FOCUS:** the player marks six hanging lanterns with the slingshot (Pip's, from
  `ch1_fine_craftsmanship`; every branch there gives him one). Fontcourt, quietly: "One uses what
  the host provides, young master." Cash, under his breath: "The host is a detective agency."
- **dark_escape (option b gameplay):** a short stealth-run through the wagon yard in darkness: agents
  with re-lit lanterns sweep the yard; reach Biscuit (guns in the saddlebags) and ride. Agents in
  the buggy pursue as in `ch1_cordially_invited` 3; lose them by crossing Coyote Creek. Mr. Quiet,
  if he draws level: *"MR. QUIET ENJOYED THE DANCE."*
- **Plunketted (any route can fail):** the Dance Card door capture, a lasso struggle lost in the
  yard, or the buggy's net. Fade. **"PLUNKETTED."** Short Courtesy variant: the car is parked in the
  Grange wagon yard, and the dining table on the tailgate is set with **the rest of the cake**.
  - **POMFREY:** "Good evening, sir. Mrs. Tuttle sends cake. She says you dance beautifully and she
    is not at all cross." Escape through the roof hatch. Pomfrey throws a slice of cake after him,
    wrapped in a napkin. "Sir! You'll want it later!" Scrubbed and Evening Dress re-applied.

### 7. Home
**[Coyote Elbow, past midnight. The riders come in by ones and twos. PIP is the last, walking Admiral,
grinning at nothing.]**

> **RUFUS:** *(to the camp, which is mostly asleep)* Best dance of my LIFE. The caller was very bad. The cake was very good. Cash danced with *everybody*.
> **NELL:** He danced a waltz in fifty-eight seconds flat. I timed it. Perfect turns. Perfect.
> **HEN:** *(from her bedroll, without opening her eyes)* Did he.

**[PIP, at the fire, practises a bow to the empty air, heels together, from the waist. CASH watches
him from the dark at the edge of camp. He doesn't stop him.]**

- If `escaped_by_waltz`: **[LETTIE, unsaddling her horse, hums four bars of a waltz under her
  breath. She stops. She looks over at CASH. She doesn't ask. She goes to bed.]**
- On Cash's cot, under the blanket, an envelope. Heavy, cream, the silver eye:
  > *Dear Mr. Harrowgate, thank you for a lovely evening. Next week's theme is Riverside Picnic.
  > Do bring your friend who dances. Warmest, M. Tuttle (Mrs.). P.S. We did not enter your tent. We
  > would never enter your tent.*

**Mission complete.**

---

## Fail conditions
None. Capture diverts to the Plunketted variant and the mission completes on reaching camp. Firing
real ammunition inside the hall (if the player somehow retrieves his revolver and draws it inside)
is blocked: "House rules, dear! Barn dance!" Attacking townsfolk triggers standard wanted rules.

## Optional and ambient lines
- **TEO** (by the cake): "Señor Cash! The lady asked me which songs you like. I said you sing like an angel. Was that wrong?" *(Cover 0; the agents already know.)*
- **OBADIAH FENN** (the Grange master, in his good collar, overwhelmed): "Somebody paid for *everything*. Even the lanterns. Even the *necessary*. I asked the lady why. She said, 'Logistics.' I don't know what it means, but I'm having it put on the Grange sign."
- **JUNIE WEXLEY** (to Cash, passing): "Your cows owe my ma a marrow." **CASH:** "I'll tell them."
- **AGENT** (generic, dancing past): "Lovely evening, sir. We're all so pleased you came. It's not a trap. Well. It is a trap. But it's *also* a lovely evening."
- **NELL** (in the yard, at the agency buggy): "Sprung axle, leather seats, net cannon on a swivel. I *hate* that I love it."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Door: bounty hunter / never met / Grange | -2 / -2 / +2 | |
| Dance Card: perfect bars seen (per dance) | -1 each, max -5 | |
| Dance Card: dancing badly (per dance) | +1, max +3 | |
| Pip: teach properly / just ask / send Lettie | -5 / +1 / 0 | |
| Twins take the stage | +1 | |
| Habit Check: the Harrowgate Quadrille (refined) | -5 | |
| Escape: Lettie waltz / lights / Barty swap | -2 / +2 / 0 | 0 / -1 / 0 |
| Returning Plunketted (Evening Dress, Scrubbed) | -10 / -2 (systems) | |

Expected net: Cover -20 to +8. This is the chapter's most Cover-expensive mission if the player
dances well, by design: it sits right before `ch1_penny_ante`, where losing at poker earns it back.

## Rewards
- Mabel's Theme Card No. 2 (*Barn Dance Under the Stars*) and No. 3 (*Riverside Picnic*): agency
  collectibles (`joke_agency_12` series).
- The dance card itself (collectible, Mabel's hand).
- Flags: `escaped_by_waltz` / `escaped_by_dark` / `barty_decoy_seed`, `pip_learned_the_bow`,
  `twins_took_the_stage`, `lettie_on_guard`.

## Notes for builders
- **Dance Card minigame** is new and reusable: Chapter 2's Harvest Ball can reuse it at a much higher
  difficulty (and with Honoria in the room). Core loop: rhythm input grants Lead; Lead steers the
  couple marker on a floor map; the opponent's Lead steers toward a goal. Witness proximity converts
  perfect bars into Cover loss. Keep it readable on a small screen: one beat bar, one floor map.
- **The Harrowgate Quadrille** must be the same melody Cash hums in Cover-low barks and the same one
  in the jokes-bank sheet music (`joke_shop_20`). This is the first time the player hears it played
  properly by strings. It should be genuinely lovely.
- `barty_decoy_seed`: Chapter 7's writer can call back to it when Barty finally pulls off the
  perfect disguise as Cash ("I've been practising since the Grange, sir.").
- Agents in this mission are non-damageable (padded Plunkett-issue waistcoats; see
  `ch1_cordially_invited`). Option b is the only gunplay in the mission and it is FOCUS on objects
  with a slingshot: keep the six pops crisp and the blackout instant.
