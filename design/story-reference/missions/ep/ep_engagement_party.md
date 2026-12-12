# ep_engagement_party: An Engagement Party, Owed

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 7 of 10 (new) |
| Giver | Lady Clementine Ashbury |
| Start | The Second Thoughts church (on its rollers, top of Upper Hill) |
| Prerequisites | `ep_sunday_dinner` |
| Unlocks | none required; sets `clementine_fate` for `ep_last_invitation` |
| Gang present | Lettie, Goldie, Pip, Corny (all as guests); Hen (on the roof, uninvited, watching) |
| Characters | Clementine, Agent Mabel Tuttle, Agent Barty Finch, Lady Seraphina Ashbury, Sir Tertius Dullingham-Pryce, Leander "Two-Hats" Bray, Reverend Abelard Tidwell, Odette (Chairman endings) |
| Showcases | a social party with a theme, a bounty-hunter assault, the set piece: a gunfight inside a church as it rolls down a hill into a river |
| Length | 22 to 28 minutes |
| Reason to exist | Ties off Clementine in both romance states and every ending, and gives Mabel the real event she has been planning all game. Barty's running gag gets its last turn: he is finally recognised, and it is the happiest moment of his life. |
| Best laugh | Barty, revealed inside the cake by a bullet hole: "You can SEE me? You recognise me? As ME?" Clementine: "You're a cake, Bartholomew." Barty: *(weeping with joy)* "But you knew which cake." |

Ending tags as defined in `ep_second_thoughts`. This mission also branches on `romance_clementine`
(**[ROMANCE]** / **[NO ROMANCE]**).

## The party (by state)
| State | What the party is | Who hired Mabel |
|---|---|---|
| **[ROMANCE]**, any ending but `[CHAIRMAN-]` | Cash and Clementine's engagement party, owed since they were six | Clementine ("I'm owed one. I'm collecting.") |
| **[ROMANCE]** + `[CHAIRMAN-]` | a *disengagement* party: Clementine is formally breaking it off | Clementine ("I ran from one Harrowgate. I can run from another. Politely.") |
| **[NO ROMANCE]**, all endings | Clementine's engagement to Sir Tertius Dullingham-Pryce, arranged by her mother, who has found her at last | Lady Seraphina Ashbury |

In every state the Marshal's bounty on "Cash Calloway" still stands, and Clementine is still, on paper,
the bounty hunter who has it. `[CHAIRMAN±]`: the bounty stands too. Bligh doesn't care whose son he is.

---

## Objectives

### 1. Four hundred dollars
**[CUTSCENE: the Reconsidered Arms bar. CASH turns from the counter to find a revolver resting
politely against his waistcoat. LADY CLEMENTINE ASHBURY, in riding clothes that cost more than the hotel,
smiles at him.]**
> **CLEMENTINE:** Hello, Cornelius. You owe me an engagement party and four hundred dollars of bounty.
> **CASH:** You said that a year ago.
> **CLEMENTINE:** And I've been *patient*. A whole year. *(she cocks it)* I've come to collect one of them. You choose.

**[ROMANCE]**:
> **CLEMENTINE:** *(lowering the gun, which was never loaded)* The party, obviously. Saturday. The church.
> I've hired the best. *(beat)* Don't look like that. You look like you've been asked to a board meeting.
> **CASH:** Who's the best?
> **CLEMENTINE:** Who do you think?
**[Behind the bar, a large delighted woman with a clipboard and a lasso over her shoulder pops up.]**
> **MABEL:** Theme: *An Engagement, Finally!* Exclamation mark. I've waited a year to use the
> exclamation mark.
- `[CHAIRMAN-]` instead: **CLEMENTINE:** "The party. But it's the other kind. I'm breaking it off,
  Cornelius. In public, with cake, the way it's done. *(beat)* I've watched you become your father for a
  year. I bit you at six. I'd rather bite you at thirty-one than marry what you've turned into."
  **MABEL:** *(sadly, holding up a card)* "Theme: *Amicable Partings*. I did my best with the bunting."

**[NO ROMANCE]**:
> **CLEMENTINE:** *(the gun steady, the smile gone)* My mother found me. *(beat)* She's arranged a match.
> Sir Tertius Dullingham-Pryce. He collects barometers. The engagement party is Saturday, in the
> church, and I'm to stand there and be *engaged* at.
> **CASH:** Run.
> **CLEMENTINE:** I *am* running. You're how. *(she holds out a fold of bills)* Four hundred dollars. The
> bounty I was going to collect on you. I'm paying you instead. Rob my engagement party, Cornelius. Ruin
> it. Make it so dreadful my mother never tries again.
> **MABEL:** *(popping up behind the bar, stricken)* Lady Ashbury hired me for that party! Theme: *Spring
> Arrangements!* *(beat)* ...Oh, this is terribly awkward. *(beat)* Is the cake still going ahead?

```choice
id: ep_engagement_party.collect
prompt: "CLEMENTINE: I've come to collect."
witnesses: [chr_corny]
options:
  - key: a
    label: "Pay the four hundred."
    tag: refined
    line: "CASH: (writing a cheque on the bar) Four hundred. With interest. One year at five per cent."
    reply:
      - "CLEMENTINE: (reading it) You compounded it."
      - "CASH: Annually."
      - "CLEMENTINE: (folding it away, almost tender) You're the only man in the Territory who'd pay a bounty on himself with interest."
    effects: {money_usd: -420, flags_set: [paid_clementine]}
  - key: b
    label: "Hold out your wrists."
    tag: rough
    line: "CASH: (holding out his wrists) Collect, then."
    reply:
      - "CLEMENTINE: (looking at his wrists, then at him, a long time) Don't tempt me. I've wanted to since we were six."
      - "CORNY: (from a corner table, eyes closed) Certainly not in the hotel, ma'am. The agency has a policy."
    effects: {flags_set: [offered_wrists]}
  - key: c
    label: "Ask about her year."
    tag: kind
    line: "CASH: Never mind the money. Tell me about the year."
    reply:
      - "CLEMENTINE: (put out, then not) Nobody asks bounty hunters about their years."
      - "CASH: I'm asking."
      - "CLEMENTINE: (sitting down, gun on the bar) Eleven men. Two women. A goat, once, for a bet. I've been very happy. I hate that you asked. Buy me a drink."
    effects: {honor: 2, flags_set: [asked_clementine, amends_clementine]}
```

### 2. Mabel's preparations (party prep, any order)
Mabel runs the party like a siege. Each task is a short vignette.
- **The bunting.** Hang it from the church eaves (rooftop traversal; the church moves slightly on its
  rollers when you climb; Mabel shouts "No leaning!").
- **The seating chart.** Mabel's chart, using actual Plunkett table-plans: guests seated so no bounty
  hunter can see the door, which is the agency's capture standard turned into etiquette.
  `[HABIT CHECK: refined (correct the precedence: "A baronet goes below a dowager") / rough (put Pip at the head table) | trust -2, witnesses: Pip, Goldie]`
  If rough: **PIP:** *(at the head table, overwhelmed)* "Is this where the dukes sit?" **MABEL:** "Tonight, darling, it's where *you* sit."
- **The cake.** Collect it from the Second Thoughts bakery. It is enormous. It is very heavy. It has a
  faint, polite breathing sound. Cash does not investigate. (Players who interact with it 3 times hear:
  *"Please don't look at me directly, sir, it breaks the cake."*)
- **[NO ROMANCE] only: casing the party.** Clementine and Cash walk the church: exits, windows, the
  brake on the rollers. **CLEMENTINE:** "The whole building is on rollers. The town keeps changing its
  mind where the church should be." **CASH:** *(looking at the brake lever)* "...Ah." **CLEMENTINE:** *(the
  same thought, the same moment)* "...*Ah.*"

### 3. The party
**[CUTSCENE: dusk. The church transformed: lanterns, bunting, a string quartet (Plunkett, of course; they
are very good), long tables, the town of Second Thoughts in its best clothes. REVEREND ABELARD TIDWELL,
who has married forty couples and unmarried eleven "on reflection", stands at the front.]**

**[ROMANCE]** (not `[CHAIRMAN-]`):
> **MABEL:** *(at the doors, with a gong)* Ladies, gentlemen, outlaws, agents! The happy couple!
**[CLEMENTINE in green silk and riding boots. CASH in his good suit and his old boots. The gang cheers.
LETTIE raises an eyebrow at the boots and nods once: approved.]**
- `[CHAIRMAN+]` **ODETTE:** *(reading from a card)* "The Board sends its felicitations and asks whether the
  future Mrs. Harrowgate will be taking the—" **CLEMENTINE:** "She will not." **ODETTE:** *(writing)* "Will
  not."
- `[PEOPLE]` the couple arrive on a People's Line handcar. Nell pumps. They stop 200 m short. They walk.
- `[WALKOUT±]` the bunting is made of torn-up Consolidation notices. Mabel is very proud of it.

**[ROMANCE]** + `[CHAIRMAN-]`: the same party, but Clementine stands alone at the front. Cash is seated
at the back, by Mabel's chart, "with the disengaged party's family". He is the disengaged party's
family.

**[NO ROMANCE]**:
**[LADY SERAPHINA ASHBURY, an iron dowager in purple, sweeps in. Behind her, a pale, kind man in
spectacles clutching a small brass barometer: SIR TERTIUS DULLINGHAM-PRYCE.]**
> **LADY SERAPHINA:** Clementine. You've been a bounty hunter for five years. It's time to settle.
> **CLEMENTINE:** I *am* settled, Mother. I'm settled in a saddle.
> **SIR TERTIUS:** *(earnestly, to Cash)* The pressure's dropping. *(he taps the barometer)* Something's
> going to happen.

### 4. Two-Hats
**[Mid-toast. The doors bang open. LEANDER "TWO-HATS" BRAY, a bounty hunter wearing one hat on top of
another, with twelve men behind him.]**
> **BRAY:** Evening. I'm here for the Calloway bounty. *(he lifts the top hat to the room)* I'm told Lady
> Ashbury's had it a year and never collected. *(beat)* Professional courtesy runs out after a year.
> **CLEMENTINE:** It's *my* bounty, Leander.
> **BRAY:** Then you should've *cashed* it, darling.
> **MABEL:** *(stepping between them with the gong, enormous and furious)* Not. At. My. *Party.*
> **BRAY:** Lady, I don't care about your theme.
**[The quartet stops. MABEL looks at him as if he has spat in the cake.]**
> **MABEL:** *(very quietly)* Positions, everyone.
**[Six Plunkett agents rise from six tables, lassos already in their hands.]**

### 5. The rolling church (SET PIECE)
- **Phase 1, inside (30 s):** Bray's men shoot up the party; the gang and Plunkett agents fight back.
  Pews flip as cover. Lassos fly. Rules: agents never shoot; they rope. Guests must be protected (honor
  +2 per guest shielded).
- **The cake is shot.** A bullet hole. A voice. The cake stands up.
> **BARTY:** *(stepping out of the cake, covered in icing)* Sir! Madam! I'm here to protect the event!
> **CLEMENTINE:** You're a cake, Bartholomew.
> **BARTY:** *(stopping dead)* You... you recognised me?
> **CLEMENTINE:** Of course I did.
> **BARTY:** *(weeping with joy)* As *me*? Not as a cake? As *Agent Finch*?
> **CLEMENTINE:** As Agent Finch. In a cake.
> **BARTY:** *(to everyone, through tears and icing)* She knew which cake!
- **Phase 2, the brake.** Bray's men have the doors. Someone (Clementine, in both romance states, or
  Cash; whoever the player reaches first) pulls the roller brake. **The church starts to roll.**
  **REVEREND TIDWELL:** *(gripping the pulpit)* "We have moved this church twice! We've never moved it
  *with people in it*!"
- **Phase 3, the hill (90 s):** the church rolls down Upper Hill's main street, picking up speed toward
  the footbridge and the river. Bray's riders gallop alongside, shooting through the windows and leaping
  onto the roof. Fight inside (pews sliding, lanterns swinging, the organ rolling on its own casters),
  and on the roof (Hen is already up there: **HEN:** "Riders. Six. Left side. Tired horses. Very
  stupid."). The quartet keeps playing. They are Plunkett. They never stop.
- **Phase 4, the river:** the church leaves the street, crosses the bank, and slides into the shallows of
  the Hickory River, where it floats, briefly, and settles on a sandbar, upright, steeple ringing. Bray's
  last men are in the water; their horses swim ashore without them.

**Barks (combat-readable).**
- **MABEL:** "Rope the hat! The TOP hat! Then the other hat!" / "Lovely! Running is so good for the complexion before an engagement!"
- **GOLDIE:** "I brought a little stick! For the feelings! Where's the feelings?" **LETTIE:** "Don't you DARE, it's a church."
- **LETTIE:** "Window, left. Gone. Forty-five to forty-four. Happy engagement."
- **PIP:** *(bowing to a bounty hunter, then knocking him flat)* "Pardon me, sir."
- **CORNY:** *(asleep in a pew that is sliding down the aisle)* "Nothing to report." *(the pew passes through the doors)* "Some movement."
- **SIR TERTIUS** *(NO ROMANCE, clutching his barometer as the church rolls)*: "THE PRESSURE'S DROPPING VERY FAST NOW!"
- **REVEREND TIDWELL:** "If anyone here has just cause why this building should not *stop*—"
- **BRAY:** "Who puts a CHURCH on WHEELS?" **SECOND THOUGHTS TOWNSMAN:** "We *weren't sure*!"

### 6. On the sandbar
**[The church on the sandbar, tilted, lantern-lit, steeple bell still ringing softly. Bray, soaked,
roped by Mabel, one hat floating away. The guests climb out onto the roof. CLEMENTINE sits on the
ridge of the roof, shoes off, boots in her hand. CASH climbs up beside her.]**
> **BRAY:** *(from the water, to Mabel)* You can't hold me. You're *agents*. You don't arrest.
> **MABEL:** *(tying a perfect bow)* We don't. We *deliver*. You're being delivered to Marshal Bligh, with
> a card. *(she tucks it into his top hat)* "Mr. Bray regrets the inconvenience." Mr. Quiet lent me the card.

**[ROMANCE]** (not `[CHAIRMAN-]`):
> **CLEMENTINE:** That was the best party I've ever been to. *(beat)* I'd like to do it again. Every year.
> **CASH:** With a church?
> **CLEMENTINE:** With a *different* church.

```choice
id: ep_engagement_party.romance
prompt: "CLEMENTINE: (looking at the ring of lights on the two hills) Well, Cornelius? We've been engaged since we were six. Do we ever get round to the next part?"
condition: "romance_clementine && ending != 'chairman_low'"
witnesses: [chr_lettie, chr_pip]
options:
  - key: a
    label: "Ask her. Properly."
    tag: kind
    line: "CASH: (getting down on one knee on a sloping church roof, which is difficult) Clementine. Will you. Eventually."
    reply:
      - "CLEMENTINE: (biting her lip, then laughing) Eventually. Yes. After I collect on eleven more men."
      - "CASH: Twelve."
      - "CLEMENTINE: Twelve. And a goat."
    effects: {honor: 2, flags_set: [clementine_engaged_eventually]}
  - key: b
    label: "Stay engaged forever."
    line: "CASH: Why ruin a perfectly good engagement?"
    reply:
      - "CLEMENTINE: (delighted) Engaged forever. Promised and never delivered."
      - "CASH: Like a Plunkett invitation."
      - "MABEL: (from below, overhearing, sobbing into her clipboard) That's BEAUTIFUL."
    effects: {flags_set: [clementine_engaged_forever]}
  - key: c
    label: "Bite her."
    tag: rough
    line: "(CASH leans over and bites her on the shoulder. Gently. Like when they were six.)"
    reply:
      - "CLEMENTINE: (staring at him) You BIT me."
      - "CASH: It's only fair."
      - "CLEMENTINE: (grabbing his collar and kissing him, then pushing him off the roof into the river) That's for the last twenty-five years."
    effects: {flags_set: [clementine_bitten]}
```

**[ROMANCE]** + `[CHAIRMAN-]`:
> **CLEMENTINE:** *(holding out the ring, an Ashbury emerald)* Take it back. It's yours. Everything's
> yours. That's the trouble.

```choice
id: ep_engagement_party.disengagement
prompt: "CLEMENTINE: Take it back, Cornelius."
condition: "romance_clementine && ending == 'chairman_low'"
witnesses: []
options:
  - key: a
    label: "Take it. Let her go."
    tag: kind
    line: "CASH: (taking the ring) You were right to run. You were right both times."
    reply:
      - "CLEMENTINE: (surprised; she expected a fight) ...That's the first thing you've said all year that wasn't a memorandum."
      - "CASH: I'll try to say more of them."
      - "CLEMENTINE: (standing, boots in hand) Try in front of other people. That's where it counts."
    effects: {honor: 5, flags_set: [clementine_released, amends_clementine]}
  - key: b
    label: "Make her an offer."
    tag: refined
    line: "CASH: Name your terms. Whatever you want. The Chairman can arrange anything."
    reply:
      - "CLEMENTINE: (very sad) There he is."
      - "(She drops the ring in the river and climbs down off the roof.)"
    effects: {honor: -3, flags_set: [clementine_gone]}
  - key: c
    label: "Ask her to wait."
    tag: half_truth
    line: "CASH: Keep it a year. If I'm still him in a year, throw it in the river."
    reply:
      - "CLEMENTINE: (weighing the ring, then putting it in her boot) A year. I'm counting. I'm very good at counting men."
    effects: {honor: 2, flags_set: [clementine_waiting]}
```

**[NO ROMANCE]**:
**[LADY SERAPHINA, soaked, hat lost, on the church steps. SIR TERTIUS, beside her, examining his
barometer with deep satisfaction.]**
> **SIR TERTIUS:** *(to Clementine, very kindly)* Lady Clementine. I think we can agree the pressure has
> been... conclusive. *(beat)* I don't want to marry you. I want to open a barometer shop in this town.
> They seem to need one.
> **LADY SERAPHINA:** *(to Clementine, a long cold look, then, for the first time, something else)* ...You
> were standing on the roof of a moving church with a rifle. *(beat)* Your grandmother did that once. In
> a war. I've never told you.

```choice
id: ep_engagement_party.free
prompt: "CLEMENTINE: (to Cash, low) Well. It's ruined. What now?"
condition: "!romance_clementine"
witnesses: [chr_lettie]
options:
  - key: a
    label: "Ride. Right now."
    tag: rough
    line: "CASH: Your horse is on the bank. Go."
    reply:
      - "CLEMENTINE: (pulling her boots on) You've learned something. You used to say 'stay'."
      - "CASH: I never said stay."
      - "CLEMENTINE: You said it with your face. (she jumps from the roof into the shallows and wades for her horse, laughing)"
    effects: {flags_set: [clementine_rode_off]}
  - key: b
    label: "Talk to your mother."
    tag: kind
    line: "CASH: Talk to her. She just told you about your grandmother. That's a door."
    reply:
      - "CLEMENTINE: (looking down at the dowager, dripping on the church steps) ...She's never told me anything."
      - "CASH: Mine hadn't either. Till she stood on a horse."
      - "CLEMENTINE: (climbing down, slowly) If she tries to engage me again, I'm shooting the barometer."
    effects: {honor: 3, flags_set: [clementine_talked_mother, amends_clementine]}
  - key: c
    label: "Hunt bounties together."
    line: "CASH: Partners. Every bounty in the Hollows, split down the middle."
    reply:
      - "CLEMENTINE: (eyebrow) Except yours."
      - "CASH: Mine's not for sale."
      - "CLEMENTINE: Everything's for sale, darling. Yours is just very expensive. (offering a hand) Partners."
    effects: {flags_set: [clementine_partner]}
```

- **Mabel's tie-off** (all states): MABEL, on the sandbar, packing her clipboard, says she's leaving the
  agency. **MABEL:** "Thirty-one captures. Every one a theme. *(beat)* I've never once planned a party where
  nobody got lassoed at the end. *(she looks at the church in the river)* Well. I still haven't. But I'm
  going to *try*. Tuttle and Daughters, Events." **CASH:** "You don't have daughters." **MABEL:** "It's
  *aspirational*, Mr. Harrowgate."
- **Mission complete.** Text: *R.S.V.P. was not required.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| Clementine downed | Fail: "She'd have hated being shot at her own party. She'd have hated more that it was by Leander." Restart at Objective 5. |
| Three or more guests downed | Fail: "Mabel will never forgive you. She has a list." Restart at Objective 5. |
| Church reaches the river with Bray's men holding the roof | Fail: "Two-Hats collects." Restart at Phase 3. |
| Cash downed | Standard. |

## Optional and ambient lines
- **REVEREND TIDWELL** *(afterwards, on the sandbar)*: "We'll leave it here. On reflection. It's a better view."
- **LADY SERAPHINA** *(to Honoria, if Honoria was met; they are old enemies)*: "Honoria." **HONORIA:** "Seraphina. Your daughter stood on a church." **LADY SERAPHINA:** "Your son *rolled* it."
- **BARTY** *(still in icing, to every guest)*: "Did you know it was me? Did you? *Honestly?*" *(Everyone says yes. He is radiant.)*
- **GOLDIE** *(disappointed, unlit stick in hand)*: "Nobody let me do the feelings."
- **ODETTE** *(Chairman endings)*: "Sir, for the minutes: the Chairman attended an engagement party and the venue relocated." **CASH:** "On reflection." **ODETTE:** "On reflection."
- **SIR TERTIUS** *(NO ROMANCE; later, at his new shop, "DULLINGHAM-PRYCE BAROMETERS: KNOW WHAT'S COMING")*: "Business is wonderful. Nobody here knows what's coming. They come in every day to check."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Collect: pay / wrists / ask | | 0 / 0 / +2 |
| Seating chart refined | -2 | |
| Guests shielded (each) | | +2 |
| Romance end: ask / forever / bite | | +2 / 0 / 0 |
| `[CHAIRMAN-]` disengagement: let go / offer / wait | | +5 / -3 / +2 |
| No romance: ride / mother / partners | | 0 / +3 / 0 |

## Rewards
- **The Ashbury Rifle** (Clementine's spare: a long-range hunting rifle with a silver forend) if
  `clementine_engaged_*`, `clementine_partner` or `clementine_talked_mother`.
- Bounty hunting with Clementine as a repeatable activity (`clementine_partner` or any romance state
  except `clementine_gone`).
- The Sandbar Church becomes a landmark and a fishing spot (Reverend Tidwell sells bait).
- `clementine_fate` for `ep_last_invitation`.

## Notes for builders
- The rolling church is a rigid-body building on a rail-like spline down Upper Hill's main street, speed
  rising from 2 to 9 m/s. Interior props are loose physics objects. The roof is walkable.
- The Plunkett quartet is invulnerable and never stops playing; tempo rises with the church's speed.
