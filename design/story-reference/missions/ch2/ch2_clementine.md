# ch2_clementine: The Bounty Hunter

| Field | Value |
|---|---|
| Chapter | 2, mission 7 of 9 (plot.md order); 11 of 15 with the new Chapter 2 missions |
| Giver | none (ambush) |
| Start | Applejack Orchard camp, dawn, the morning after the Ball |
| Prerequisites | `ch2_harvest_ball` |
| Unlocks | `ch2_finishing_school` (new mission), which leads to `ch2_a_civic_donation` |
| Gang present | Pip (at the start, if he follows); Lettie and Hob at camp at the end |
| Teaches | **horseback chase through tight terrain** (ducking, threading, jumps), **being lassoed** (the rope struggle from the other end: the player is the one roped), **stand-off** (a talk-with-guns-drawn scene), romance flag |
| Length | 15 to 20 minutes |
| Reason to exist | Introduces the only romance in the game as a mirror: the one person in the Territory who ran away from the same life, did it without hiding, and is enjoying it more. Seeds the warning about Ironside before it lands. |
| Best laugh | Clementine: "We were promised to each other at six. I bit you. You cried. It was the happiest day of my life." |

## Location: Applejack Orchard
An abandoned cider orchard on a south-facing slope, 40 hectares of old apple trees in long rows, 6 m
apart, branches low and tangled from twenty years without a pruner. The gang's camp sits in a clearing at
the top. Downhill: the **pickers' lanes** (wider rows, ladder carts left to rot), an **irrigation ditch**
(jumpable), a line of **old bee skeps**, a **pond**, and at the bottom the **cider house**: a stone barn
with a great wooden screw press, two storeys, a hay loft, a loading door, and fifty empty barrels.

---

## Objectives

### 1. Dawn
**[CUTSCENE. Grey light. Mist in the rows. The camp asleep in its silver: Virgil is snoring with his
arms round a tureen. CASH has not slept. He sits on the cider press stone at the camp's edge with the
two halves of the clay horse in his hand. He puts them away as PIP comes up the row, yawning, with two
buckets.]**

> **PIP:** Dee says water. Dee says you're up anyway so you can carry. *(beat)* Dee says you didn't sleep. How'd she know you didn't sleep?
> **CASH:** Dee knows things.
> **PIP:** She knows *everything*. She knew I took a fork last night. *(produces a silver fork)* It's for the fish. I'm keeping it for when I'm a duke.

- Objective: **Walk Pip down to the pond.** A slow walk through the rows. Pip talks. (Ambient lines below.)
- Halfway down, Biscuit, tethered at the top of the orchard, whinnies, high and sharp, and won't stop.
  **CASH:** *(stopping)* That's not a horse noise. That's a *horse-has-seen-a-horse* noise.
- **[Down the row, in the mist, a tall black horse stands under the apple trees with a rider on it. A
  woman in a riding habit cut by an excellent tailor and then ridden through a great deal of mud. A
  coiled lasso on her pommel. She is peeling an apple with a knife, in one long ribbon, without looking
  at it. LADY CLEMENTINE ASHBURY.]**

**Stealth beat (8 s).** Pip has not seen her yet; he is looking at the pond. The player can:
- `[SEND AWAY]`: "Pip. Run up and get the other bucket." (Pip: "There *is* no other buck— fine.") Pip
  leaves. No Cover change.
- Step in front of Pip to block his view, and walk him the long way round (a short escort-stealth path
  behind the skeps).
- Do nothing: Pip sees her (sets `pip_saw_clementine`). Cover -5 (plot standard), then the choice below.

```choice
id: ch2_clementine.who_is_she
prompt: "PIP: (staring) Cash. Who's the lady? She's peeling an apple in one go. Nobody can do that."
witnesses: [chr_pip]
condition: "pip_saw_clementine"
timer_s: 6
default: c
options:
  - key: a
    label: "\"Bounty hunter.\""
    tag: half_truth
    line: "CASH: Bounty hunter. After me."
    reply:
      - "PIP: (thrilled beyond words) A BOUNTY HUNTER? After YOU? A LADY one?"
      - "CASH: Go back to camp. Walk. Don't run."
      - "PIP: (walking, very fast, which is nearly running) She's so fancy. Bounty hunters are fancy now. I'm gonna be a bounty hunter. Or a duke."
    effects: {cover: 5}
  - key: b
    label: "\"Corny's sweetheart.\""
    tag: blame
    line: "CASH: That's Corny's sweetheart. Don't tell anybody. He's shy."
    reply:
      - "PIP: (gasping) Corny's got a SWEETHEART?"
      - "CASH: Everybody's got somebody."
      - "PIP: (looking at her, then up the hill toward where Corny is asleep in a chair) ...Corny? *Our* Corny?"
      - "CASH: He's got hidden depths."
      - "PIP: (as he goes, to himself, deeply shaken) Corny's got depths."
    effects: {cover: 2, flags_set: [corny_sweetheart_rumour]}
  - key: c
    label: "\"Never seen her.\""
    tag: deflect
    line: "CASH: Never seen her. Probably lost. Go on up."
    reply:
      - "CLEMENTINE: (calling, pleasantly, through the mist) Oh, Cornelius, don't be *tiresome*."
      - "PIP: (looking up the hill toward Corny's chair, then at Cash) ...She wants Corny?"
      - "CASH: Must do."
      - "PIP: She said it to YOU, though."
      - "CASH: I'm closer. Go."
    effects: {cover: -2}
```

- `corny_sweetheart_rumour`: at camp tonight, Pip asks Corny about "your lady with the rope". Corny,
  who has no idea, says "Certainly," and then, after a long pause, "She's very private." (Corny is
  covering; he has seen Clementine's file. Decoy line; Cover +2 when it plays.)

### 2. "Hello, Cornelius"
**[CLEMENTINE finishes the apple. The peel drops in one piece. She feeds the apple to her horse.]**

> **CLEMENTINE:** Hello, Cornelius. You owe me an engagement party and four hundred dollars of bounty.
> **CASH:** I don't know who—
> **CLEMENTINE:** Please don't. You did that last night. Twice. Once in a waltz. *(She unhooks the lasso, not hurrying.)* The Marshal's posted you at five hundred. I'm told your cheekbones have improved. I've come to see.
> **CASH:** Clementine. Go home.
> **CLEMENTINE:** *(smiling for the first time)* Oh, darling. I *did*. You saw it. Wasn't it awful?

**[She puts her heels to the horse. CASH turns and sprints up the row for Biscuit. The rope sings out
behind him and lands in the grass a foot short.]**

> **CLEMENTINE:** *(gathering it)* Merde. You're faster poor.

### 3. The chase through the rows
- **Mount Biscuit** (she's at the top; Clementine is between you and the bottom of the orchard; the
  only way out of the orchard that doesn't lead past camp is through the bottom, past the cider house).
  The player must lead her *away* from camp: a **"Don't Lead Her Home"** rule. If Cash rides within
  60 m of the camp clearing with Clementine in pursuit, the camp wakes (see Fail conditions).
- **Tight terrain.** At gallop the rows are 6 m wide with low branches every 10 to 15 m:
  - `[DUCK]` prompts under heavy limbs (a miss = knocked out of the saddle, 3 s recovery, Clementine
    closes).
  - Cut across rows through gaps (scripted gaps marked by fallen trees; Biscuit jumps them on `[JUMP]`).
  - The **ladder carts** in the pickers' lanes can be shot loose (one shot at the chock) to roll across
    her path.
  - The **irrigation ditch**: jump it. Her horse refuses the first time. **CLEMENTINE:** "Oh, *now* you
    have opinions."
  - The **bee skeps**: riding through them is a choice the player can make. Bees cause both riders to
    lose 2 s. Nobody is badly stung. **CLEMENTINE:** "Cornelius! You absolute *peasant!*"
- **Her lasso.** Every 15 to 20 s Clementine throws (an audible whirr, then a shadow). The player
  avoids by swerving into a row, ducking, or shooting the loop in the air (FOCUS: **FONTCOURT:** "Ah, the
  young lady Ashbury. She always fenced dirty. Admirable. Parry.").
- **If the rope lands** (on the third throw at the latest, scripted, unless the player has shot two
  loops): **the rope struggle from the wrong end.** Cash is roped round the chest; she dallies the rope
  on her saddle horn. A tug-of-war QTE: alternate inputs to stay in the saddle, then `[DRAW]` to cut
  the rope with a knife.
  - **Win:** the rope parts. She tumbles the loose end over her pommel. **CLEMENTINE:** "That was a
    *good* rope. It was a gift. From me."
  - **Lose:** Cash is pulled off Biscuit into the long grass and rolls; Biscuit, without being asked,
    stops, turns, and stands over him like a wall. **CLEMENTINE:** "...She was always a snob, that
    horse." Cash runs for the cider house on foot.
- **Chase barks (Clementine):**
  - "You used to ride like a sack of very expensive potatoes!"
  - "Do you know how long I've waited to chase you through a fruit orchard? Since we were *seven!* You hid in the Pennywhistles' pear trees!"
  - "Is that the Imperial Consequence? She's *muddy!* What have you done to her!"
  - "If you're going to be an outlaw, Cornelius, do it with your elbows *in!*"
- **Cash barks:** "Go home, Clem!" / "Biscuit, left! Left! Your other left!" / "She's not muddy, it's a disguise!" / *(ducking a branch)* "Pruning. Nobody prunes anymore."

### 4. The cider house (stand-off)
**[The cider house. Cash rides in through the loading door (or runs in, if pulled down), and turns.
Dust and old apple smell. The great press stands in the middle like an altar: an oak screw as thick as
a man, the beam, the stone bed. CLEMENTINE rides in through the other door and stops. They face each
other across the press. Both have revolvers drawn. Nobody fires.]**

- `[HABIT CHECK: refined (step forward and offer a hand to help her down from the saddle, revolver still drawn in the other hand) / rough (stay where you are) | 0, no gang witnesses]`
  - **Refined:** she takes the hand, steps down, and does not let go of her own gun either. **CLEMENTINE:** "You still do that." **CASH:** "Do what?" **CLEMENTINE:** "Help a lady down while pointing a revolver at her. It's very *you*."
  - **Rough:** she swings down alone. **CLEMENTINE:** "Good. You've learned *something* out here."

> **CLEMENTINE:** *(gun steady)* Well. Here we are.
> **CASH:** You're not going to shoot me.
> **CLEMENTINE:** Certainly not. The Marshal pays the same either way, but I want you *conscious* at the trial. I've bought a hat for it.
> **CASH:** Why the Marshal? Plunkett pays more. Plunkett pays *everyone* more.
> **CLEMENTINE:** Plunkett would deliver you to a chair. *(walking slowly round the press; he turns with her)* The Marshal would deliver you to a cell. Cornelius Phineas Harrowgate the Fourth, in the dock, for robbing his mother's spoons. I find the second *so* much funnier.
> **CASH:** You haven't changed.
> **CLEMENTINE:** I have entirely changed. I'm *paid* now. *(beat)* We were promised to each other at six. Do you remember?
> **CASH:** I remember.
> **CLEMENTINE:** I bit you. You cried. *(fondly)* It was the happiest day of my life.

**[They have gone all the way round the press. Each is now where the other started. She lowers her gun
a little. So does he.]**

> **CLEMENTINE:** You left the night before your first board meeting. *(beat)* I left the night before the wedding they arranged for me instead. To a Mr. Hollis Brassington, who calls dividends love letters. I climbed out over the conservatory roof in my going-away dress and I sold the pearls in Doily and bought a rope.
> **CASH:** *(quietly)* Why?

```choice
id: ch2_clementine.why_run
prompt: "CLEMENTINE: Why did you go, Cornelius? Truly. I've always wanted to ask."
witnesses: []
options:
  - key: a
    label: "\"I wanted to have fun.\""
    line: "CASH: I wanted to have fun, Clem. Just once. I'd never once had any. Then I found out I could have it every day."
    reply:
      - "CLEMENTINE: (a long look) That's the most honest thing anyone from Buttermilk Valley has ever said aloud."
      - "CASH: Is it a good reason?"
      - "CLEMENTINE: It's a wonderful reason. It's a terrible excuse. (beat) It's mine too."
    effects: {flags_set: [clem_why_fun]}
  - key: b
    label: "\"The board meeting.\""
    line: "CASH: I read the agenda. Item one was me."
    reply:
      - "CLEMENTINE: (a startled laugh) Item one!"
      - "CASH: They'd minuted my opinions. In advance. I'd agreed with everything."
      - "CLEMENTINE: My mother had minuted my children. Names, dates. A boy called Ambrose."
      - "CASH: (wincing) Ambrose."
      - "CLEMENTINE: I know."
    effects: {flags_set: [clem_why_agenda]}
  - key: c
    label: "\"Same reason you did.\""
    line: "CASH: Same reason you did."
    reply:
      - "CLEMENTINE: (pausing; the gun lowers the rest of the way) ...You don't know my reason."
      - "CASH: You climbed over the conservatory roof in your going-away dress. You didn't take the stairs. Nobody who wants to be found takes the roof."
      - "CLEMENTINE: (very quietly) No. They don't."
    effects: {flags_set: [clem_why_same]}
```

**[A sound outside: the far-off clank of camp waking. CLEMENTINE holsters her revolver, and picks a
piece of apple-tree bark out of her hair.]**

> **CLEMENTINE:** There was a man on the terrace with your uncle last night. Grey coat. Iron badge. He didn't drink. *(beat)* Men who don't drink at balls are working, Cornelius. I've only seen that sort once before, in the Scorch, and the man he was working for wasn't alive at the end of the month.
> **CASH:** Who was he?
> **CLEMENTINE:** They call themselves Ironside Protective Services. Railroad police, with the police taken out.
> **CASH:** Railroad police don't get invited to balls.
> **CLEMENTINE:** He wasn't invited. He was *brought*. *(She swings up into the saddle.)* I'm going to let you go.
> **CASH:** Why?
> **CLEMENTINE:** Because you being convicted is funnier if I'm there to see it. And because if those men get you first, there won't be a trial, and I've already bought the hat.

```choice
id: ch2_clementine.parting
prompt: "CLEMENTINE: (gathering the reins) Well? Anything to say to your fiancée before she goes?"
witnesses: []
options:
  - key: a
    label: "\"Nice hat?\""
    tag: refined
    line: "CASH: What's the hat like?"
    reply:
      - "CLEMENTINE: (delighted; leaning down from the saddle) Grey. Small. A veil. One very cruel feather."
      - "CASH: You'll look wonderful at my hanging."
      - "CLEMENTINE: (straightening, smiling) I'll look wonderful at your *trial*. Nobody's hanging you, darling. Not while I've a rope. (She turns her horse. At the door, without looking back:) Elbows in."
    effects: {flags_set: [romance_clementine]}
  - key: b
    label: "\"Go home, Clem.\""
    tag: deflect
    line: "CASH: Go home, Clementine. Go anywhere. Just not where I am."
    reply:
      - "CLEMENTINE: (looking down at him for a long moment) There it is. The Harrowgate gift. You can say 'go away' in a way that sounds like 'thank you for coming'."
      - "CASH: I meant it."
      - "CLEMENTINE: I know you did. That's the gift. (She rides out.) À tout à l'heure!"
    effects: {flags_set: [romance_clementine_false]}
  - key: c
    label: "Offer her a cut."
    tag: rough
    line: "CASH: Take something and go. There's a crate of silver up the hill. Take the gravy boat. It's worth three hundred. Nine, to the right buyer."
    reply:
      - "CLEMENTINE: (genuinely impressed) Cornelius. You're bribing me."
      - "CASH: I'm doing business."
      - "CLEMENTINE: (holding out a gloved hand) Then shake on it like business. (He does. She doesn't let go at once.) The gravy boat. And I'll still come to the trial."
      - "CASH: That's not what I'm paying for."
      - "CLEMENTINE: No. That one's free."
    effects: {money_usd: 0, flags_set: [romance_clementine_business, gravy_boat_given]}
```

- `romance_clementine` is the true branch; `romance_clementine_false` and `romance_clementine_business`
  are the other two values (systems may store `romance_clementine` as an enum: `true | false |
  business`; the plot's choice is three-way).
- If `gravy_boat_given`: Cash must sneak the gravy boat out of the silver crates at camp before he
  leaves (a 30 s stealth beat past Virgil, who is asleep but "counts in his sleep": **VIRGIL:**
  *(eyes shut)* "One hundred and thirty-nine... *one hundred and thirty-nine*?"). It is delivered to a
  hollow tree. Later, at camp: **VIRGIL:** "We're three hundred and four dollars short." **EVERYONE:**
  "*Of WHAT, Virgil?*" **VIRGIL:** "*A gravy boat.*"

### 5. Back at camp
**[The horse line. HOB is brushing Turnip. LETTIE is cleaning her rifle on an upturned crate. Cash rides
in. There is a red rope burn round his chest, under the collar, if the lasso landed; there is bark in
his hair either way.]**

> **LETTIE:** *(not looking up)* You went for water.
> **CASH:** I did.
> **LETTIE:** Where's the water?
> **CASH:** *(beat)* ...Pond's dry.
> **HOB:** *(gently, still brushing)* Pond's full, friend. Rained Tuesday.

**[If Pip saw Clementine (any option), PIP arrives running from the cook fire, delighted, with a
mouthful of stew.]**

> **PIP:** Lettie! Cash got chased by a *lady*! A *bounty hunter* lady! She had a rope and she peeled an apple all in one go and she talked like Cash talks when he's tired!
> **LETTIE:** *(the rag stops)* Like Cash talks when he's tired.
> **PIP:** You know. All the words in the right order.

```choice
id: ch2_clementine.lettie
prompt: "LETTIE: (setting the rifle down) A bounty hunter who talks like you when you're tired."
witnesses: [chr_lettie, chr_pip, chr_hob]
condition: "pip_saw_clementine"
timer_s: 7
default: b
options:
  - key: a
    label: "\"She's from back east.\""
    tag: half_truth
    line: "CASH: She's from back east. Where I'm from. Small place. Everybody talks like that there."
    reply:
      - "LETTIE: (considering) Small place."
      - "CASH: Tiny."
      - "LETTIE: And everybody talks in the right order and peels apples in one go."
      - "CASH: Not much else to do."
      - "LETTIE: (picking the rifle back up; dry) Sounds awful. (beat) Did she get a shot off?"
      - "CASH: She doesn't shoot. She ropes."
      - "LETTIE: (scornful, relieved) Ropes. (She goes back to cleaning.) Forty-four to forty-three, by the way. I'm counting her as a miss."
    effects: {cover: 5}
  - key: b
    label: "\"She's after the bounty.\""
    tag: deflect
    line: "CASH: She's after the Marshal's five hundred. Same as every fool with a rope this week."
    reply:
      - "LETTIE: Five hundred. (beat) You know you're worth more than that to us, Cash."
      - "CASH: (a little too quickly) I'm worth exactly five hundred."
      - "LETTIE: (frowning at that, then letting it go) I meant the shooting."
    effects: {cover: 0}
  - key: c
    label: "\"Old flame. She bit me.\""
    tag: half_truth
    line: "CASH: Old flame. We were sweethearts once. She bit me."
    reply:
      - "PIP: (scandalised and thrilled) She BIT you?"
      - "CASH: We were six."
      - "LETTIE: (a long, odd look; then a short laugh that isn't quite one) Good for her."
      - "HOB: (to Turnip, quietly) Biting's how a mare says she means it, friend."
    effects: {cover: 2, loyalty: {chr_lettie: -1}, flags_set: [lettie_knows_old_flame]}
```

- If Pip did **not** see her, the scene ends after Hob's line, with Lettie picking bark out of Cash's
  hair without comment, and putting it in her pocket.

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Cash leads Clementine within 60 m of the camp clearing | Fail: "She found the camp. She found the silver. She found Virgil, who asked her for a receipt." Restart at Objective 3. |
| Cash shoots Clementine | Fail: "You were engaged. Try talking." Restart at Objective 3. (Her rope and her saddle tack are valid targets; she is not.) |
| Cash shoots Clementine's horse | Fail: "Hob would never forgive you. Neither would the horse." |
| Clementine gets more than 300 m ahead (the player rode the wrong way) | She waits by the cider house, bored, peeling another apple. No fail. |

## Optional and ambient lines
- **PIP** (on the walk down): "Cash, if you were a duke, what would you have? I'd have a castle and a horse with a hat." / "Do dukes rob people? I bet they rob people. I bet they do it in gloves." / "Lettie says you don't snore. Hob says you sleep like a dead man. Which is it?" *(Cash: "Both.")*
- **CLEMENTINE** (if the player waits instead of fleeing at Objective 2): "I'm going to count to three, Cornelius, and then I'm going to throw this rope. One." *(throws)*
- **CLEMENTINE** (if Cash ducks every branch perfectly): "Oh, you've *practised*."
- **CASH** (to Biscuit, after the chase, if nobody is near): "Ma chère. You stood over me. *Merci.*" *(Biscuit noses his pocket for an apple. There is a perfect peel in it. Clementine put it there.)*
- **HEN** (if Cash passes her after the mission): "Rider came through the bottom rows at dawn. Thoroughbred. Shod in Grand Terminus. Woman. *(beat)* She was humming the same tune you do."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Pip sees Clementine | -5 | |
| Who is she: bounty hunter / Corny's sweetheart / never seen her | +5 / +2 / -2 | |
| Corny's "She's very private" decoy (if rumour) | +2 (at camp, later) | |
| Helping her dismount (Habit Check; no gang witnesses) | 0 | |
| Lettie: back east / the bounty / old flame | +5 / 0 / +2 | |
| Parting: hat / go home / a cut | | 0 / 0 / 0 |

## Rewards
- `romance_clementine` set (true / false / business).
- If the lasso landed and the player cut it: **Clementine's Rope** (a lasso; it is better than the
  store-bought one: +15% throw range).
- Collectible: **An Apple Peel, Unbroken** (in Biscuit's saddlebag). Pointless. Kept forever.
- Clementine becomes a **systemic rival** in Buttermilk Valley and later regions (systems: a bounty
  hunter encounter type with her own lasso behaviour; she never kills, and leaves if Cash is downed:
  "Not like this. I've a *hat*.").

## Notes for builders
- The orchard needs **dense, low collision** (branches at 1.6 to 2.2 m above saddle height) to make the
  chase feel tight. Branch hits should knock the rider down, not kill.
- This mission is the first time the **player** is lassoed with a full struggle from the roped end;
  reuse the Plunkett lasso-struggle QTE, mirrored.
- Clementine is non-lethal and non-damageable in this mission (bullets aimed at her miss by script and
  count toward the fail only if the player persists for 3 shots: give a warning bark first,
  **CLEMENTINE:** "Was that *at* me? How *common*.").
- Biscuit standing over Cash is a scripted horse-bond moment; at max bond the line changes to Hob's
  later at camp: "She stood over you? Friend, that horse would die for you. Don't let her."
