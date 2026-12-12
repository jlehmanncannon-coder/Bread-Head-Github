# ch2_hard_cider: Hard Cider

| Field | Value |
|---|---|
| Chapter | 2, mission 14 of 15 (new; slots after `ch2_a_civic_donation`) |
| Giver | Augusta "the Captain" Thorne |
| Start | Applejack Orchard camp, night, the old cider press |
| Prerequisites | `ch2_a_civic_donation` |
| Unlocks | `ch2_orchard_fire` (which begins the following night) |
| Teaches / showcases | camp activity (cider pressing), night stealth through orchard rows (lantern light, dog cues), silent takedowns, a short night gunfight against Ironside where muzzle flashes give positions away, interrogation; dread |
| Length | 15 to 20 minutes |
| Reason to exist | The Captain and Cash alone, once, before everything burns. She asks him the chapter's question without knowing it. Then the player finds the men who will burn the orchard, a night early, and can do nothing that stops it. |
| Best laugh | Wilfred Marlow, surveyor, at gunpoint: "I'm not with *them*. I'm with the *ruler*. They're with the ruler too, but they hold it differently." |

---

## Opening: the press

**[Night. Camp is quiet after the river-town fight. If Hob was wounded in `ch2_a_civic_donation`, he
sleeps in the chuck wagon with Dee sitting beside him. Whatever silver came back from the river town is buried under the third row. The
twins aren't playing. THE CAPTAIN is at the old cider press at the edge of the orchard, alone, with a
lamp, a barrel of windfall apples and two tin cups.]**

> **CAPTAIN:** Cash. Come and turn this. My arms are forty-seven.

### 1. Press the cider (activity)
- The press has a big iron screw and a cross-bar. Crank in rhythm (same rhythm minigame as
  `ch2_the_long_furrow`'s press; if the player did that mission, Cash is visibly better at it:
  **CAPTAIN:** "You've done this." **CASH:** "Once. For a man with pigs.").
- The Captain shovels apples into the hopper and talks while he cranks.

> **CAPTAIN:** This was somebody's orchard. Family called Haldane. Savings & Trust took it in eighty-nine. Nobody's picked it since. Banks don't pick. *(she drops an apple in)* So we will. Step Five. Cider.
> **CASH:** What's Step Five for?
> **CAPTAIN:** Morale. *(beat)* And it'll be ready in a month, which means we have to still be somewhere in a month, which is a plan.

- When the jug is full, she pours two cups.

`[HABIT CHECK: refined (hold the cup to the lamp, swirl, nose it: "Too young. Needs a winter. Mostly Russet, and something wild got into the barrel.") / rough (drink it) | -2, witness chr_captain]`

- If refined: **CAPTAIN:** *(drinking hers, slowly)* "Something wild got into the barrel." *(she looks at him over
  the cup)* "It's always the way."

### 2. The Captain's question
**[They sit on the edge of the press. Harrowgate Hall is a dark shape on its hill now, the Ball's
lanterns gone. The Captain looks at it.]**

> **CAPTAIN:** The lady of the house. At the Ball. She spoke to you.
> **CASH:** *(very still)*
> **CAPTAIN:** I was in the kitchen door with a tray. Saw her cross the whole room. Two hundred people and she walked straight through 'em to a waiter. What did she say?

```choice
id: ch2_hard_cider.the_lady
prompt: "CAPTAIN: She walked straight through two hundred people to a waiter. What did she say?"
witnesses: [chr_captain]
options:
  - key: a
    label: "Asked for more champagne."
    tag: blame
    line: "CASH: Said her glass was empty and I was the nearest coat."
    reply:
      - "CAPTAIN: (dry) Crossed two hundred people for a glass."
      - "CASH: Rich people. They'll walk a mile not to reach."
      - "CAPTAIN: (half a smile) That's true. That's the truest thing you've said about 'em."
    effects: {cover: 5}
  - key: b
    label: "She asked if we'd met."
    tag: half_truth
    line: "CASH: She asked if we'd met."
    reply:
      - "CAPTAIN: Had you?"
      - "CASH: She said I looked like somebody who'd write to his mother."
      - "CAPTAIN: (a long pause; then, unexpectedly, gently) Do you? Write to her?"
      - "CASH: No."
      - "CAPTAIN: (looking at the Hall) Hm. You should. Before you can't."
    effects: {cover: -2, flags_set: [captain_asked_about_mother]}
  - key: c
    label: "Ask about her farm."
    tag: deflect
    line: "CASH: Captain. You never told me about your farm."
    reply:
      - "CAPTAIN: (her face closes like a door) No. I never did."
      - "(She drinks. She does not answer. After a while she gets up to refill the jug, and the subject is gone, and so is the other one.)"
    effects: {}
```

- Whatever the answer, the Captain then does a thing Cash has never seen: she takes a battered
  coffee can from under the press, drops two coins in it, and puts it back.

> **CASH:** What's that?
> **CAPTAIN:** Step Zero.
> **CASH:** What's Step Zero?
> **CAPTAIN:** The one that comes before all the others. *(she pushes the can back into the dark)* Don't ask me twice, Cash. I like you too much to lie to you, and I'm not ready to not.

**[Cash looks at the Hall. Then at her. The chapter's question sits there between them: he could tell
her he can buy back any farm in the Territory with his signature. He doesn't. The player has no
prompt here. Let the silence run three full seconds.]**

### 3. Sergeant growls
- **[SERGEANT, the camp dog, who has been asleep at the Captain's feet, stands up. Stiff. Growling at
  the far rows. Not at an agent: Sergeant doesn't growl at agents, he barks. This is a different
  sound.]**

> **CAPTAIN:** *(very quietly, setting down her cup)* He doesn't growl at the Plunketts.
> **CASH:** No.
> **CAPTAIN:** *(taking her rifle from beside the press)* Lamp out. Quiet as you know how.

- Prompt: `[LAMP]` to douse it. The orchard drops into moonlight.

### 4. Through the rows (night stealth)
- The far end of Applejack Orchard: 300 m of overgrown rows, tall grass between, windfalls underfoot
  (stepping on a rotten apple makes a soft noise; stepping on a dry branch makes a loud one).
- **Lights:** three hooded lanterns moving in the far rows. Men in grey coats. **Ironside.**
- **Stealth notes:** moonlight is bright enough to see silhouettes at 30 m; lanterns light a 6 m
  circle. Crouch-walk is silent on grass, loud on windfall. Sergeant pads alongside and stops dead
  when a man is near (a free cue). The Captain moves one row over, parallel, and signals with a raised
  fist when she wants Cash to stop.
- **What they're doing (the reveal by observation):** the men are walking the rows with a surveyor's
  chain, and at every tenth tree one of them paints a grey ring around the trunk. A fourth man in a
  civilian coat writes in a book by lantern light. Barrels sit on a handcart at the end of a row.
- **Overheard (approach the first lantern to 10 m):**

> **IRONSIDE MAN:** —every tenth tree, he says. Why every tenth?
> **SECOND MAN:** Because the clerk's got a book with "every tenth" in it. Paint.
> **IRONSIDE MAN:** Seems a lot of trouble for something that's all going up anyway.
> **SECOND MAN:** *(sharp)* Shut it.

**[The Captain, one row over, hears that. She looks at Cash through the branches.]**

### 5. Takedowns
- Three Ironside men are spread across the rows. The player can take them silently (`[TAKEDOWN]`
  from behind: a choke hold, the man is "laid out", cartoon-violence rules) or skip them.
  - Each silent takedown: the Captain nods once.
  - Being spotted triggers the gunfight early (Objective 6).
- **The handcart:** if the player reaches it, the barrels are lamp oil. Six of them. The H.T. maroon
  stencil on each: PROPERTY OF HARROWGATE TRANSCONTINENTAL. CLEARANCE STORES.
  **CASH** *(to himself, quietly)*: "...Clearance."
- **Option:** tip the barrels into the irrigation ditch (`[TIP]`, 3 s each, noisy on the third). Each
  barrel tipped is one fewer that can be used tomorrow (`ch2_orchard_fire` reads the count: fewer
  barrels, a smaller first wave of fire, easier horse rescue).

### 6. The gunfight
- Triggered when the player is spotted, or when the fourth man (the surveyor) is approached, at
  which point **SERGEANT VOSS**, the Ironside squad leader, comes back from the road with two more men.
- Enemies: Voss and up to five Ironside men (whoever wasn't taken down), rifles and revolvers. They
  shoot to kill. No nets, no invitations, no apologies.
- **Night gunplay notes:** muzzle flashes light the shooter for 0.2 s and reveal position on the
  enemy AI's map and the player's. Firing gives you away too; the Captain's barks teach it. The rows
  make natural lanes; trunks are hard shelter, foliage is soft. Lanterns can be shot to plunge a man
  into darkness. FOCUS at night drains a little slower (moonlight, still air: gunplay agent may tune).
- **Captain barks:**
  - "Don't shoot from the same tree twice, Cash. They're counting flashes."
  - "Grey coats. Real bullets. Remember that. These ones don't send a card."
  - *(after a kill shot nearby)* "Step Five. *(working the lever)* Step Five, you sons of guns."
- **Voss barks:**
  - "Two of 'em! Woman with a rifle! Keep low!"
  - "Mr. Coldwell said the camp's tomorrow! Who brought the camp *tonight*?"
  - *(retreating)* "Pull back! Pull back to the road! Leave the clerk!"
- **Voss escapes.** He is scripted to reach the road and ride off whatever the player does (a horse
  waiting behind a hedge; shooting at him while he flees: the horse bolts into the dark). He returns
  in `ch2_orchard_fire`.

### 7. The surveyor
**[In the grass under a tree, clutching his book and a long brass ruler: WILFRED MARLOW, H.T. land
surveyor, fifties, spectacles, a man who has never been in a gunfight and is in the middle of one.
The Captain stands over him with the rifle. Cash picks up the book.]**

> **WILFRED:** I'm not with *them*. I'm with the *ruler*. *(he holds it up)* They're with the ruler too, but they hold it differently.
> **CAPTAIN:** What's the paint for?
> **WILFRED:** Clearance marks. Every tenth tree. For the record. So the Bank can say afterwards which trees were here. *(beat, realising)* ...Before.
> **CAPTAIN:** Before what?
> **WILFRED:** *(very small)* The orchard's scheduled for clearance.
> **CASH:** *(reading the book by moonlight)* "Applejack, lots one to nine. Clearance: the twentieth." *(he looks up)* What's today?
> **WILFRED:** *(after a long moment, quietly)* The nineteenth.

**[Silence. The Captain looks at the barrels. Then at the camp, where the cook fire is a small orange
eye in the dark.]**

> **CAPTAIN:** They were going to come tomorrow night. With oil. Into a camp with children in it.
> **WILFRED:** I just measure. I've got a girl at home. I just measure.

```choice
id: ch2_hard_cider.fenwick
prompt: "WILFRED: I just measure. I've got a girl at home. I just measure."
witnesses: [chr_captain]
options:
  - key: a
    label: "Let him go. Take the book."
    tag: kind
    line: "CASH: Go home to your girl, Mr. Marlow. Leave the book. Leave the ruler."
    reply:
      - "WILFRED: (scrambling up, then stopping) The ruler's mine. My father's."
      - "CASH: (handing it back) Then measure something else."
      - "CAPTAIN: (watching him run, rifle lowered) You're soft, Cash."
      - "CASH: He's a clerk."
      - "CAPTAIN: So's Virgil. (beat) So's the man who wrote that book."
    effects: {honor: 3, flags_set: [wilfred_freed, have_clearance_book]}
  - key: b
    label: "Tie him up. Hand him to the law."
    line: "CASH: Captain. Rope."
    reply:
      - "WILFRED: (as she ties him to the press) The law? The law's paid for by the same— (he stops)"
      - "CAPTAIN: (very still) By the same what?"
      - "WILFRED: (looking at the ground) I just measure."
      - "CAPTAIN: (finishing the knot, hard) Then measure how long it takes the Marshal to find you."
    effects: {honor: 1, flags_set: [wilfred_tied, have_clearance_book]}
  - key: c
    label: "Send him back with a message."
    tag: rough
    line: "CASH: Run back to the man who sent you, and tell him the Grim Particulars say: come and get it."
    reply:
      - "WILFRED: (fleeing) I'm not going to say THAT, I'm going to say I fell in a ditch!"
      - "CAPTAIN: (almost laughing despite everything) That's the first sensible thing anybody's said tonight."
    effects: {cover: 2, flags_set: [wilfred_messenger, have_clearance_book]}
```

### 8. Stay or go
**[Back at the press. The Captain re-lights the lamp and sits. She turns the clearance book over in
her hands. She looks at the camp, where everyone is asleep, and Deacon is snoring, and Pip's
diploma (if any) hangs on the chuck wagon.]**

> **CAPTAIN:** There's silver under the third row, Cash. If Hob's hurt he can't ride far. Deacon's back's bad. If we move tonight we leave a trail a child could follow, and the silver with it.
> **CASH:** If we stay, they come with oil.
> **CAPTAIN:** If we stay, we *know* they're coming. *(she taps the book)* That's the first time in five years I've known when the railroad was coming. *(beat)* Thorne's Crossing, I didn't know.

**[It's the most she's ever said about it. She doesn't say more.]**

```choice
id: ch2_hard_cider.stay_or_go
prompt: "CAPTAIN: If we stay, we know they're coming."
witnesses: [chr_captain]
options:
  - key: a
    label: "Move the camp. Tonight."
    tag: kind
    line: "CASH: Wake them. We dig up the silver and we're gone by moonset. Leave the orchard to the oil."
    reply:
      - "CAPTAIN: (a long look) And go where?"
      - "CASH: North-west. The pines."
      - "CAPTAIN: (shaking her head slowly) We can't outrun them with wagons, Cash. Not with Deacon. (beat) But I'll pack the wagons. I'll have every horse saddled by tomorrow dusk. If they come, we'll be quick."
    effects: {flags_set: [camp_prepared], loyalty: {chr_captain: 1}}
  - key: b
    label: "Stay. Make them pay for it."
    tag: rough
    line: "CASH: Then we stay. And when they come, they find us waiting."
    reply:
      - "CAPTAIN: (slowly, like a promise) Rifles at every row end. Goldie's sticks at the gate. Hen in the tall tree. (she stands) Step Six."
      - "CASH: You skipped a step."
      - "CAPTAIN: I'll come back for it."
    effects: {flags_set: [camp_fortified]}
  - key: c
    label: "Tell her. Not who you are. Something."
    tag: half_truth
    line: "CASH: Captain. I know people. In the Hall. I could get word to someone. Tell them to stop it."
    reply:
      - "CAPTAIN: (looking at him for a long, long time) You know people in the Hall."
      - "CASH: Servants. From before."
      - "CAPTAIN: (quietly) Before what, Cash?"
      - "(He doesn't answer. She doesn't push. She has an orchard to defend and no time to find out who her enforcer is.)"
      - "CAPTAIN: (turning back to the book) Servants don't stop railroads. Pack the wagons."
    effects: {cover: -5, flags_set: [camp_prepared, cash_offered_hall_word]}
```

- `camp_prepared`: in `ch2_orchard_fire`, wagons are half-loaded and the horse line is saddled; horse
  rescue is easier and two more horses can be saved.
- `camp_fortified`: in `ch2_orchard_fire`, the opening wave of Ironside meets prepared fire positions;
  the first fight is shorter, but the fire still comes.
- Neither prevents the fire. This is by design: nothing the player chooses here saves the orchard.

### 9. Last cup
**[The Captain pours what's left of the jug into the two cups. They drink. Below them, camp sleeps.
Across the valley the Hall is dark.]**

> **CAPTAIN:** You know what the worst of it is? *(she looks at the cider)* It would've been good. Give it a winter. It would've been the best thing we ever made.

**[No joke. She sets the cup down on the press and leaves it there, full, and goes to wake Goldie.
Cash stays a moment. Fade out on the cup.]**

**Mission complete.** Time skips to the next evening (`ch2_orchard_fire`).

---

## Fail conditions
| Trigger | Result |
|---|---|
| The Captain is downed | Standard companion-downed rules; if not revived in 30 s, fail and restart at Objective 6. |
| Player kills Wilfred | Not a fail. Honor -10. The Captain says nothing at all for the rest of the mission; the final scene plays with no dialogue. |
| Player wakes the camp by firing before Objective 6 (e.g. shooting a lantern from range at the start) | Not a fail: the gunfight starts early, and the camp is awake for the final scene (the Captain's last lines are spoken over Dee asking what in God's name is going on). |

## Optional and ambient lines
- **CAPTAIN** (while pressing): "My mother made cider every autumn. Every autumn it was terrible. She said that was the point. You drink the terrible one so you know the good one when it comes."
- **CAPTAIN** (if the player cranks too fast): "Slow. It's not a train."
- **IRONSIDE MAN** (patrolling, unaware): "Mr. Coldwell says it's a property matter. I've never set fire to property before. I've set fire to a man's barn. That was property, I suppose."
- **WILFRED** (if tied, as they walk away): "If anyone asks, I measured it very accurately! Nine lots! Every tenth tree! Nobody can say I didn't do my job!" *(beat, much smaller)* "...Nobody can say that."
- **SERGEANT** (after the fight): *(lies down across the path to the camp and will not move until morning)*

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| Nose the cider (Habit Check refined) | -2 | |
| The lady: champagne / "have we met" / her farm | +5 / -2 / 0 | |
| Wilfred: free / tie / messenger | 0 / 0 / +2 | +3 / +1 / 0 |
| Stay or go: move / fortify / "I know people in the Hall" | 0 / 0 / -5 | |
| Kill Wilfred | | -10 |

## Rewards
- **The Clearance Book** (key item): Wilfred's survey book, with the Applejack clearance order signed
  by E. Coldwell "on the authority of the Acting Chairman". It is the first written evidence linking
  Thaddeus to Ironside violence. (Note for `ch6`/`ch7` writers: this can be one page of the evidence
  that makes the Consolidation Ledger credible to Bligh, if useful. It is not the Ledger.)
- Flags: `camp_prepared` / `camp_fortified`, barrels tipped count (0 to 6), `captain_asked_about_mother`,
  `cash_offered_hall_word`, Wilfred's fate.
- Camp: the cider jug stays at the press until the fire (Dee: "Leave it. She'll want it.").

## Notes for builders
- The coffee can is the Captain's canon secret (`characters.md`: she is saving to buy back Thorne's
  Crossing). It is **seen, not explained** here. Do not show its contents or let any line say what it
  is for.
- Fire is never seen in this mission. Barrels, paint and a date. The dread is the point.
- The Captain's last line is the chapter's emotional hinge into the fire. Score it with nothing: crickets
  and the press creaking as it settles.
- Sergeant's growl (not bark) is a new dog bark state: "threat, not agent". Systems may reuse it for
  Ironside proximity at camp for the rest of the game.
