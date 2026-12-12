# ch2_humble_pie: Humble Pie

| Field | Value |
|---|---|
| Chapter | 2, mission 2 of 9 (plot.md order) |
| Giver | Dee |
| Start | Humble Pie town green, the Harvest Fair, mid-morning |
| Prerequisites | `ch2_greener_pastures` |
| Unlocks | `ch2_casing_the_hall` (sets `hall_kitchen_hired`) |
| Gang present | Dee (baking), Pip (fetching), Pratt (wandering the fair). Rufus appears briefly. |
| Teaches / showcases | the **Bake-Off** minigame (crust, filling, lattice, oven timing), **Out of Sight** crowd stealth against a named NPC, agency comedy encounter |
| Length | 15 to 22 minutes |
| Reason to exist | Gets the gang inside Harrowgate Hall's kitchens for the Ball, introduces the Hall's housekeeper, and delivers Wren's Chapter 2 invitation the only way it could be: by pie. |
| Best laugh | Barty, from inside the pie: "I am not Agent Finch. I am a regional pie." |

## Location: Humble Pie town green
A village green with a bandstand, a duck pond, a church whose spire was rebuilt shorter "after some
discussion", and the town-line sign: *HUMBLE PIE. "We were wrong about a lot of things."* For the
Harvest Fair: bunting, a greased-pole climb, a prize-marrow tent, and the **Bake-Off Pavilion**, a long
white marquee with twelve trestle ovens. Sign on the bakery: *"Our pies are good. We don't like to say.
You say."*

---

## Part 1: The handbill

**[Applejack Orchard, morning. DEE sits on an upturned crate peeling sour orchard apples with a knife
the size of a forearm. She holds out a handbill to Cash without looking up.]**

**[INSERT: the handbill. HARROWGATE HALL REQUIRES ADDITIONAL KITCHEN HANDS FOR THE HARVEST BALL. Engagements
to be offered to the WINNER and the RUNNER-UP of the HUMBLE PIE HARVEST FAIR BAKE-OFF. Judge: Mrs. A.
Abernethy, Housekeeper. Pies to be APPLE. No exceptions. No nutmeg discussion.]**

> **DEE:** Captain wants us inside that house. That's the door.
> **CASH:** *(reading it twice)* You're entering a bake-off.
> **DEE:** I'm *winning* a bake-off. You're carrying the flour. Pip's fetching water. Pratt's keeping everybody else away from my oven.
> **CASH:** I don't bake, Dee.
> **DEE:** I know. I've seen you look at an egg. Like it was going to ask you to dance. *(she stands, wiping the knife)* You can carry. You can stir. You can keep your mouth shut while I win.

### 1. Ride to Humble Pie
- Ride with Dee (on the chuck wagon, Mrs. Doyle in the traces) and Pip. 2.5 km. Pip practises a bow
  on the wagon bed; Dee tells him to sit down.
- **PIP:** "Cash, if I win a ribbon, do I bow? Or do I tip my hat? Or do I tip my hat *while* I bow?"
- **CASH:** "You don't bow to a pie, Pip." **PIP:** "You'd bow to a pie." **DEE:** "He would."

---

## Part 2: The fair

**[The green. Bunting, a brass band of four, a man on the greased pole who has been there since nine.
MAYOR CUTHBERT LOWE, a small man in a sash, is on the bandstand with a speaking trumpet.]**

> **MAYOR CUTHBERT:** Welcome! Welcome to the forty-fourth Humble Pie Harvest Fair. Apologies for the weather. *(It is a beautiful day.)* Apologies in advance for the marrows. Apologies to last year's marrow, which was very large, and which we did not appreciate at the time.

### 2. Register
- Walk Dee to the Bake-Off Pavilion and register (a clerk table). Twelve ovens; eleven bakers plus Dee.
- **Rivals at their ovens (ambient intros as the player passes):**
> **MRS. IMOGEN VETCH:** *(eleven-time champion, eleven rosettes pinned to her bosom like a general's medals)* New, pet? How lovely. *(she pats Dee's hand)* Don't be upset when it's me. It's always me. I put a little something in. *(she taps a tin)* It's a family secret. *(the tin says NUTMEG in large letters)*
> **LORNE KETTERING:** *(slamming dough onto a board, a meat pie already in his oven)* Apple. APPLE. Every year, apple. A pie should have a *beast* in it.
> **CLERK:** Sir, it says apple.
> **LORNE:** *(very low)* It'll have apples in it. And a beast.

**[At oven twelve, between Dee and the tent wall: an entry with no baker. A pie the size of a cartwheel,
golden, perfect, on a trestle all by itself. Its label reads: *"ENTERED BY: A LOCAL BAKER."* The crust
rises. Then falls. Then rises.]**

> **PIP:** Cash. That pie's breathing.
> **CASH:** *(not looking at it)* Pies do that.

### 3. The judge
**[A hush. Through the tent flap comes MRS. AGATHA ABERNETHY: tall, black bombazine, a chatelaine of keys
at her waist that clanks like a jailer's, and a face that has disapproved of things for sixty years
without once needing to change expression.]**

**[CASH sees her. The camera does a slow push on his face. Something in him is nine years old and
has tracked mud across a marble floor.]**

> **MRS. ABERNETHY:** Bakers. You have one hour. I will taste each pie once. I do not taste twice. I do not discuss nutmeg. *(Mrs. Vetch smiles sweetly.)* Begin.

**Out of Sight (mechanic).** Mrs. Abernethy walks the pavilion on a slow patrol between ovens for the
rest of the mission. She has a vision cone and a **Recognition** meter (not Cover: it's per-NPC).
If Cash is in her cone, unobstructed, within 12 m for 3 s, Recognition fills. Hats down, standing
behind Lorne (who is large), holding up a flour sack, or ducking below the trestle all break her line.
Full Recognition does not fail the mission: it triggers the "Have we met?" beat in Objective 7 at its
worst (see 7). Dee doesn't notice the dodging. Pip does, and copies it.

> **DEE:** *(low)* What are you doing behind the flour?
> **CASH:** Flour's heavy. I'm resting it.

### 4. Taste and talk
**[Dee has her apples sliced. She tastes one, considers, and reaches for the spice box.]**

> **DEE:** Cinnamon. Cloves. A touch of nut—
> **CASH:** *(too fast)* No nutmeg.
> **DEE:** *(hand frozen)* What?
> **CASH:** She hates nutmeg. And she loves a lattice. A proper one, woven, not laid on. Eight strips each way, egg wash, sugar on the top. She'll cut the lattice first to see if it holds its shape.

**[Dee looks at him. Pip looks at him. Rufus, passing with a toffee apple stuck to his sleeve, stops to
look at him.]**

```choice
id: ch2_humble_pie.judge_taste
prompt: "DEE: (very quietly) How do you know what that woman likes in a pie?"
witnesses: [chr_dee, chr_pip, chr_rufus]
timer_s: 7
default: b
options:
  - key: a
    label: "A cook I robbed."
    tag: blame
    line: "CASH: Robbed a cook once. Off a coach. She was going to work at a big house. Talked about the housekeeper the whole way. Nutmeg this. Lattice that."
    reply:
      - "DEE: (slowly) You robbed a cook."
      - "CASH: She didn't have much. I gave most of it back. She gave me a recipe."
      - "PIP: (awed) You get recipes when you rob people?"
      - "CASH: If you're polite."
      - "DEE: (turning back to the apples, putting the nutmeg away) ...Eight strips each way."
    effects: {cover: 5}
  - key: b
    label: "Just a hunch."
    line: "CASH: Hunch. She looks like a lattice woman."
    reply:
      - "DEE: (looking across at Mrs. Abernethy, then back at him) She looks like a lattice woman."
      - "CASH: Rigid. Structured. Likes to see what's underneath."
      - "RUFUS: (nodding seriously) He's right. I'm scared of her and I've never met her."
      - "DEE: (putting the nutmeg away, watching Cash a moment too long) Hm."
    effects: {cover: -5}
  - key: c
    label: "Ask Dee about her old kitchen."
    tag: deflect
    line: "CASH: You ever cook for people like her, Dee? Before?"
    reply:
      - "DEE: (stops; sets down the knife) Twelve years."
      - "CASH: Where?"
      - "DEE: Somewhere with a lot of forks. (beat) Don't ask me about my kitchen and I won't ask you about her lattice. Get the flour."
    effects: {flags_set: [dee_old_kitchen_mentioned]}
```

### 5. The Bake-Off (minigame)
Four stages. Dee directs, Cash executes. Score out of 100 across stages; Mrs. Vetch's pie scores 82
(or 90 if `vetch_improved`, below). Lorne's scores 40 (it has a beast in it).

1. **Crust (rhythm).** Rub cold butter into flour on a beat. Too slow and the butter melts (Cash's hands
   are warm; Dee: "You've got rich hands. Hot. Run them under the pump."). Pip fetches water.
2. **Filling (timing).** Stir sugar and apples on a heat gauge; pull at the amber band.
3. **Lattice (weave).** Over-under strip weaving, eight by eight. **Cash is very, very good at this.**
   The strips go down like plaiting a mane for the show ring.
   [HABIT CHECK: plait the strips in a tight show-ring plait and finish with a little rosette / weave them plain | -2]
   - Refined: the lattice is breathtaking; +10 to the score. **PIP:** "How'd you get it to do *that*?" **CASH:** *(too absorbed)* "Same as a mane. Under, over, tuck, and you never let the groom see you sweat." **PIP:** "What's a groom?" **CASH:** "...Fella who marries a horse."
   - Rough: plain weave, no bonus.
4. **Oven (judgement).** The trestle oven runs hot. Turn the pie twice; pull it when the crust colour
   hits the band. Overbaking costs points.

**During the minigame, Abernethy's patrol continues.** The player has to break line of sight between
stages (stages pause when Cash ducks; Dee does not).

**Mid-minigame interruption: Mrs. Vetch.** Between stages 2 and 3, Mrs. Vetch drifts over with a
spoonful of her filling.

> **MRS. VETCH:** Taste, pet. Go on. Tell me it's not perfect.

**[It is good. It has, unmistakably, nutmeg in it. A great deal of nutmeg.]**

```choice
id: ch2_humble_pie.vetch
prompt: "MRS. VETCH: Tell me it's not perfect."
witnesses: [chr_dee, chr_pip]
options:
  - key: a
    label: "Tell her the truth."
    tag: kind
    line: "CASH: It's very good, ma'am. Lose the nutmeg and it's the best pie in this tent."
    reply:
      - "MRS. VETCH: (her smile frozen) Lose... the nutmeg."
      - "CASH: The judge'll mark you down for it. She always— she'd have to. It's very strong."
      - "MRS. VETCH: (long pause; then, quietly, with real feeling) Eleven years, pet. Nobody's ever told me. (She walks back to her oven and, with trembling hands, leaves the tin closed.)"
      - "DEE: (not looking up) You just made it harder."
      - "CASH: I know."
    effects: {honor: 2, flags_set: [vetch_improved]}
  - key: b
    label: "Say it's perfect."
    line: "CASH: Perfect, ma'am."
    reply:
      - "MRS. VETCH: (delighted) I KNEW it. (she adds another pinch of nutmeg on the way back, for luck)"
      - "PIP: (whispering) It wasn't perfect, was it."
      - "CASH: It was perfectly nutmeg."
    effects: {}
  - key: c
    label: "Slip extra nutmeg in hers."
    tag: cruel
    line: "(As she turns away, CASH tips half her tin into her bowl.)"
    reply:
      - "MRS. VETCH: (not noticing) Good luck, pet!"
      - "PIP: (scandalised, thrilled) CASH."
      - "DEE: (who saw) ...That's dirty pie, Cash."
      - "CASH: It's a dirty business."
    effects: {honor: -2, flags_set: [vetch_sabotaged]}
```
- `vetch_improved`: Vetch's score rises to 90. `vetch_sabotaged`: it falls to 60.

---

## Part 3: The judging

### 6. Mrs. Abernethy tastes
**[The hour bell. Twelve pies on twelve trestles. Mrs. Abernethy walks the line with a silver cake slice
and a fork, taking one bite from each. She says one word per pie.]**

> **MRS. ABERNETHY:** *(Lorne's pie; a long chew)* Beast.
> **LORNE:** *(proudly)* Badger.
> **MRS. ABERNETHY:** *(moving on)* Disqualified.
> **MRS. ABERNETHY:** *(Vetch's pie, default)* Nutmeg. *(If `vetch_improved`: she pauses; she takes, for the first time in living memory, a second bite. The pavilion gasps. Mrs. Vetch bursts into tears.)* *(If `vetch_sabotaged`: she chews; she puts down the fork; she looks at Mrs. Vetch for a long time.)* Mrs. Vetch. We have spoken about this.

**[She reaches oven twelve. The cartwheel pie with no baker. She raises the cake slice. The crust flinches.]**

> **MRS. ABERNETHY:** Who entered this pie?
> **PIE:** *(muffled, from within)* A local baker.
> **MRS. ABERNETHY:** Where is the baker?
> **PIE:** Out. Baking. Elsewhere. Locally.

**[Cash, behind a flour sack two trestles away, closes his eyes.]**

> **CASH:** *(very quietly)* Barty.
> **PIE:** *(a small, indignant voice)* I am not Agent Finch. I am a regional pie.

**[Mrs. Abernethy considers the pie for a long moment. She has run a house of forty servants for thirty
years. She has seen things.]**

> **MRS. ABERNETHY:** Disqualified. For being occupied.

**[She moves on. The pie sighs and, with tremendous dignity, waddles out of the back of the tent on a
pair of grey-trousered legs. Nobody but Cash and Pip watches it go.]**

> **PIP:** Cash. *Cash.* The pie left.
> **CASH:** Lot of pies leave. It's the fair.

### 7. Dee's pie
**[Dee's trestle. Mrs. Abernethy looks at the lattice for a long time. If the refined plait was done,
she touches the little rosette with one fingertip. Then she cuts.]**

- **Score resolution:** Dee's score vs. Vetch's. Dee wins if her score is higher; if not, she places
  second. Both outcomes set `hall_kitchen_hired` (the handbill hires winner and runner-up). Winning
  additionally sets `dee_won_bakeoff` (Dee's rosette appears on the chuck wagon for the rest of the
  game; Ball writer: Mrs. Abernethy gives Dee the senior pastry station).

> **MRS. ABERNETHY:** *(chewing; a silence that goes on long enough for the band to stop)* ...No nutmeg.
> **DEE:** No, ma'am.
> **MRS. ABERNETHY:** And the lattice. Who wove the lattice?

**[Dee's eyes go, for half a second, to the flour sacks. Cash is behind them. Recognition check: if
Mrs. Abernethy's Recognition meter is above 60%, play 7b; otherwise 7a.]**

**7a.** > **DEE:** I did.
> **MRS. ABERNETHY:** *(a beat; she does not believe it, but she respects a lie well told)* Then you have very good hands, Mrs. Ruiz. I'll take them.

**7b.** **[Mrs. Abernethy steps round the trestle. She looks straight at the flour sacks. At the man behind
them, crouched, hat down, holding the flour like a shield.]**
> **MRS. ABERNETHY:** You. Stand up straight.

[HABIT CHECK: stand up straight at once, heels together, chin level, exactly as taught / stay slouched and mumble | -5]

- Refined: Cash snaps up like a footman on inspection. Mrs. Abernethy looks at him for a very long time.
  **MRS. ABERNETHY:** "...Name." **CASH:** "Calloway, ma'am." **MRS. ABERNETHY:** "Calloway. *(beat)* No. You have a look of a boy I used to send to bed without supper. He grew up. I assume. *(She turns away.)* Mrs. Ruiz. You and your assistants report to the kitchen yard on the morning of the Ball. Not him. He stands like a footman. I have enough footmen." (Sets `abernethy_suspects`; the Ball writer may use it. Dee, Pip and Pratt look at Cash. Cover cost is the Habit Check's.)
- Rough: **CASH:** *(slouching harder)* "Back's bad, ma'am." **MRS. ABERNETHY:** "So is your posture. It's a mercy, really." Recognition resets.

### 8. The winning slice
**[The ribbons. The Mayor apologises for the ribbons. Then the custom: the winning (or runner-up) baker
cuts the first slice of their own pie for their own table. Dee cuts. The slice comes up. Something
stiff and white is folded into the apples, edged with gilt.]**

**[An engraved card. Through the cooked apple, legible: *The Plunkett National Detective Agency
requests—*]**

**[Cash sees it. Dee hasn't, yet. She's turning to hand the plate to him, as the man who carried the
flour. Pip is at her elbow. Pratt, arriving with a toffee apple, is two steps away.]**

> **WREN:** *(somewhere in the crowd, unseen, a familiar mild voice to nobody)* Lovely crust.

**Main choice.**

```choice
id: ch2_humble_pie.pie_slice
prompt: "(Dee holds out the first slice. The invitation is in it.)"
witnesses: [chr_dee, chr_pip, chr_pratt]
timer_s: 6
default: c
options:
  - key: a
    label: "Eat it. All of it."
    tag: rough
    line: "(CASH takes the slice and eats it in four huge bites, card and all, staring straight ahead.)"
    reply:
      - "PIP: (in awe) He didn't even use a fork."
      - "DEE: (watching him chew something that crunches) ...Good?"
      - "CASH: (chewing, eyes watering) Crisp."
      - "PRATT: (respectfully) The man eats like a wolf. A wolf with a quarterly appetite."
      - "(CASH swallows. A small gilt corner remains on his lip. He removes it with his thumb like a man brushing off a crumb of history.)"
    effects: {cover: 2, flags_set: [ate_invitation, invitation_3_eaten]}
  - key: b
    label: "Blame the baker."
    tag: blame
    line: "CASH: (pulling the card out with two fingers and holding it up to the crowd) Who put PAPER in this pie?"
    reply:
      - "MAYOR CUTHBERT: (rushing over, mortified) Oh, no. Oh, I'm so sorry. That'll be the paper. We apologise for the paper."
      - "CASH: (folding it away fast) Some fool's love letter."
      - "PRATT: (peering) It had gilt edges."
      - "CASH: Rich fool."
      - "MAYOR CUTHBERT: We apologise to the rich fool also."
    effects: {cover: 5, flags_set: [has_invitation_3]}
  - key: c
    label: "Hand it to Dee."
    line: "(CASH freezes. Dee looks down at the slice in her own hand.)"
    reply:
      - "DEE: (lifting the card out of the apples between finger and thumb) Is this paper, Cash?"
      - "CASH: Looks like paper."
      - "DEE: (reading. A long, unreadable moment. Then she folds it once, wipes it on her apron, and puts it in her pocket.) It says 'eat'. (She hands the plate on to Pip.) Eat."
      - "PIP: What else does it say?"
      - "DEE: Says the pie's for children who don't ask questions."
    effects: {cover: -5, flags_set: [dee_has_invitation]}
```
- `ate_invitation`: Cash suffers **Card Stock** (health core -25% until he eats Dee's stew; Dee: "You look grey. Eat something that isn't stationery." She does not explain how she knows it was stationery).
- `dee_has_invitation`: Dee's private suspicion rises; she keeps the card. It reappears in `ch2_orchard_fire` (the orchard writer may use it as the moment she decides). Plot-safe: Dee never shows it to anyone.
- The outline's -10 (Dee cuts it open in front of the gang) is avoided in every branch, because Cash
  sees it first. Builders: if the player somehow lets the timer default, option `c` plays; it is the
  intended worst case (-5).

### 9. Home
- Ride back to camp with Dee, Pip and the ribbon. Pip wears the ribbon on his hat.
> **DEE:** *(on the wagon box, after a long silence)* You did good with the lattice.
> **CASH:** Thank you.
> **DEE:** Where'd you learn to plait like that?
> **CASH:** Horses.
> **DEE:** *(nodding, eyes on the road)* Must have been very fancy horses.

**[Camp. The CAPTAIN reads the hiring note from Mrs. Abernethy, tapping it against her palm.]**
> **CAPTAIN:** Kitchen hands. In the kitchen. Of the house. *(she looks round at them, and grins)* Children, we have a door. Step Four, part two.
> **GANG:** Step Four, part two.
> **VIRGIL:** Is part two extra?

**Mission complete.**

---

## Fail conditions
| Trigger | Result |
|---|---|
| Dee's pie scores below 40 (burnt or collapsed) | Fail: "Humble Pie. Eaten." Restart at Objective 5. |
| Cash draws a weapon in the pavilion | Fail: "The Bake-Off has rules. You've broken all of them." Restart at Objective 3. |
| Barty is attacked | No fail. Honor -5, Barty: "Ow! I'm a PIE!" The pie leaves early. |

## Optional and ambient lines
- **MAYOR CUTHBERT** (on the bandstand, through the trumpet, periodically): "Apologies to the greased-pole man. We forgot to put a prize on top." / "The duck pond is not a pie-cooling area. We apologise for not saying so sooner. We apologise to the ducks."
- **GREASED-POLE MAN** (Fair ambient, halfway up): "I've been up here since nine. I like it now."
- **LORNE** (after disqualification, carrying his pie out): "Next year: two beasts."
- **MRS. VETCH** (if `vetch_improved`, any later visit to Humble Pie): "Pet! I've thrown out all my nutmeg. The whole house smells of nothing. It's *wonderful*."
- **PRATT** (wandering the fair): "Cash, the prize marrow tent. I have entered a marrow. *(beat)* It is not mine. It was the largest one in the tent."
- **PIP** (copying Cash's dodging, behind a smaller sack): "I'm resting the flour too."
- **TOWNSFOLK:** "Mrs. Abernethy's judging again? I'm going home." / "She once disqualified a pie for being *ambitious*."
- **AGENT** (dove grey, at the toffee-apple stall, to Cash if he passes): "Afternoon, sir. Lovely fair. We are not here."

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Judge's taste: cook I robbed / hunch / Dee's kitchen | +5 / -5 / 0 | |
| Lattice Habit Check (refined) | -2 | |
| Vetch: truth / perfect / sabotage | | +2 / 0 / -2 |
| Stand-up-straight Habit Check (7b only, refined) | -5 | |
| Slice: eat / blame / hand to Dee | +2 / +5 / -5 | |
| Attack Barty | | -5 |

## Rewards
- `hall_kitchen_hired` (always). `dee_won_bakeoff` (if Dee's score beats Vetch's).
- Bake-Off rosette (camp decoration) or runner-up ribbon (Pip's hat).
- Engraved Invitation No. 3 (if `has_invitation_3`; a Cover item: -10 if found in Cash's things).
- $15 prize money (winner) or $5 (runner-up), paid to Dee, who gives it to Virgil, who deducts flour.
- Collectible: *Humble Pie Harvest Fair Programme*, back page: "The Committee apologises for everything in this programme."

## Notes for builders
- The Recognition meter is per-NPC and should be general: the Ball reuses it for Honoria, Winnie,
  Clementine and Grisewood (plot.md: "suspicion meters for named NPCs").
- Barty's pie is a walking costume prop (cartwheel pie body, grey trouser legs). It reappears as a
  background sight gag in Humble Pie for the rest of Chapter 2, slowly crossing the green at dusk.
- Flags for the Ball writer: `hall_kitchen_hired`, `dee_won_bakeoff`, `abernethy_suspects`,
  `dee_has_invitation`, `vetch_improved`.
