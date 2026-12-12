# ep_under_the_track: Under the Track

| Field | Value |
|---|---|
| Chapter | Epilogue, mission 8 of 10 (new) |
| Giver | the Captain ("Step Thirteen") |
| Start | Turnback Hollow camp; then by rail (or horse) to Thorne's Crossing, Big Lonesome |
| Prerequisites | `ep_the_jug_line` |
| Unlocks | `ep_due_process` (with `ep_one_big_bang`) |
| Gang present | the Captain, Deacon, Hob (with a work team: Mrs. Doyle), Dee, Lettie, and every member at Trust >= 40 |
| Characters | Mr. Cyprian Sallow-Brink (land speculator), the Big Lonesome track workers (if `wages_delivered` from Ch1), Odette (Chairman endings), Winnie (`[COUSIN]`/`[HORSE]`) |
| Showcases | track-gang minigame (spikes, rails, the curve), a defensive gunfight on open prairie with handcars and a speculator's private train, the chapter's straight beat |
| Length | 20 to 25 minutes |
| Reason to exist | The game's grievance, answered in the only way that matters: the track comes off Jacob Thorne's grave. Ties off the Captain (the coffee can, the farm, the Plan's last Step) and Deacon (his two secrets, both of them). |
| Best laugh | Sallow-Brink, watching a 63-year-old man with a stick pull his railroad up by hand: "Is he *allowed* to do that?" Deacon: "Son, I'm the one who put it down." |

Ending tags as defined in `ep_second_thoughts`. **This mission contains the epilogue's straight beat
(bible 2.2, comedy rule 6). Objective 5 is played completely straight. No jokes in it.**

## Thorne's Crossing (by ending)
The Big Lonesome Branch crosses what was the Thorne farm. In 1888 the H.T. called the mortgage, laid
track across the family plot, and sold the land on to an eastern speculator, **Mr. Cyprian
Sallow-Brink**, who has never lived on it. The grave marker, beside the ballast, reads: *JACOB THORNE.
HUSBAND. FARMER. UNDER THE TRACK.*

| Ending | Who owns the track | Is this legal? |
|---|---|---|
| `[CHAIRMAN+]` | the H.T. (Cash) | yes; he has signed the order; the Captain wants to do it by hand anyway |
| `[CHAIRMAN-]` | the H.T. (Cash) | no; his own order of March sold the right-of-way to Sallow-Brink "to reduce exposure" |
| `[COUSIN]` / `[HORSE]` | the H.T. (Winnie) | yes; Winnie has returned the farm and sent a crew; the Captain sent the crew home |
| `[PEOPLE]` | the People's Line (the gang) | yes; it is *their* track. Sallow-Brink still owns the land either side and claims the grave |
| `[WALKOUT+L]` | the H.T. (Thaddeus, for a few more weeks) | no. They're stealing a curve of railroad |
| `[WALKOUT-L]` | the H.T. (Thaddeus) | no. They'll have to do it again every time he relays it. The Captain is fine with that |

---

## Objectives

### 1. Step Thirteen
**[CUTSCENE: the Captain's tent at dawn. The coffee can on the map table. The CAPTAIN stands with her
officer's hat in her hands, which she never does.]**
> **CAPTAIN:** Children. Step Thirteen.
> **GANG:** *(waiting)*
> **CAPTAIN:** There isn't a speech. *(beat)* We're going to Thorne's Crossing. We're going to take up the
> track that runs over my husband, and we're going to lay it again somewhere he isn't. *(beat)* That's the
> whole step.
**[Nobody chants. DEACON, at the back, in the seat he always takes, says it for all of them, quietly.]**
> **DEACON:** Step Thirteen.

Ending lines (Captain to Cash, outside the tent):
- `[CHAIRMAN+]` **CAPTAIN:** "You signed the order. I read it. It was very kind. *(she hands it back)* I'm
  doing it with my hands. You can come. You can't send anybody."
- `[CHAIRMAN-]` (only offered if `amends_captain` is set; otherwise she leaves without him and he must
  follow on his own, arriving at Objective 3): **CAPTAIN:** "You sold the right-of-way. To *him*. *(beat)*
  Come if you're coming. Bring your arms. Leave your secretary."
- `[COUSIN]` / `[HORSE]` **CAPTAIN:** "Your cousin sent a crew of forty and a band. I sent them home. I
  kept the band." `[HORSE]` adds: "And a letter, signed with a hoof. I kept that too."
- `[PEOPLE]` **CAPTAIN:** "It's our railroad, and it still runs over him. A year I've let it. *(beat)* I
  wanted it to be ours before I touched it. It's ours."
- `[WALKOUT±]` **CAPTAIN:** "It's your uncle's railroad. We're going to steal a quarter-mile of it. *(the
  smallest smile)* Is that a lot?"

### 2. The ride (Deacon)
- Rail to the Big Lonesome junction (or ride; 6 minutes cinematic, player-controlled). Deacon rides in
  the wagon with Mrs. Doyle, Cash alongside.
> **DEACON:** That reminds me of a man I knew.
> **CASH:** Is it you?
> **DEACON:** *(a long time)* It's me. *(beat)* Two things, son. I've been carrying 'em both. One's light
> and one isn't.
> **DEACON:** The light one. Your father came to a line opening. Shook my hand. Said "Thank you, Mr.
> Moss." By name. I never told anyone, because it got in the way of hating him. *(beat)* Your mother told
> me at dinner he had a book. Every man who laid track for him. *(beat)* I was in his book.
> **CASH:** He practised names. He never practised mine.
> **DEACON:** *(nodding slowly)* Now the heavy one. *(He looks ahead at the prairie for a while.)* Summer of
> 'eighty-eight I was on the gang that laid the Big Lonesome Branch. Last summer before the rail fell on
> me. We came to a farm with a little fenced plot and a cross. Foreman said lay it straight. *(beat)* I
> laid it straight.
**[CASH looks at him. DEACON doesn't look back.]**
> **DEACON:** She doesn't know. Five years I've sat at the back of her tent. *(beat)* That's why I sit at the
> back, son. Not for the name. So I can see the door.

```choice
id: ep_under_the_track.deacon
prompt: "DEACON: Should I tell her?"
witnesses: [chr_deacon]
options:
  - key: a
    label: "Tell her. Today."
    tag: kind
    line: "CASH: Tell her. You told me once you can't carry a secret and a person both."
    reply:
      - "DEACON: (a breath that goes on a long time) I did say that."
      - "CASH: You were right."
      - "DEACON: I usually am. I just never had to be right at myself."
    effects: {honor: 3, trust: 2, flags_set: [deacon_tells, amends_deacon]}
  - key: b
    label: "Let me tell her."
    line: "CASH: Let me. She already has one man to hate for that track. Let it be me."
    reply:
      - "DEACON: (turning to look at him for the first time) No, son. (beat) That's kind. That's a rich man's kindness, buying it off me. (gently) It's mine. I'll carry it in."
    effects: {honor: 1, flags_set: [deacon_tells, amends_deacon]}
  - key: c
    label: "Some things stay buried."
    tag: half_truth
    line: "CASH: You followed an order. She's had enough. Some things stay buried."
    reply:
      - "DEACON: (looking at the prairie) That's what I told myself in 'eighty-eight."
      - "(He says nothing else for the rest of the ride.)"
    effects: {honor: -2, flags_set: [deacon_silent]}
```

### 3. Thorne's Crossing
**[The open prairie of Big Lonesome, tallgrass gone gold, a long steel line running straight across it.
A rotten fence around a small plot. A cross. The ballast runs straight across the plot's corner. The
grave marker beside the rail. Wind.]**
**[On a private siding a hundred metres off: a gleaming two-car train, and on its platform, under a
parasol held by a servant, MR. CYPRIAN SALLOW-BRINK, in a white linen suit, holding a deed.]**
> **SALLOW-BRINK:** Good morning! I own everything you can see, and several things you can't. *(he
> waves the deed)* Including that little plot. It's mine. I paid for it. Fair and square, at auction, from
> a very reasonable railroad.
> **CAPTAIN:** *(not looking at him)* That's my husband.
> **SALLOW-BRINK:** And he's very welcome to stay. *(beat)* At my discretion.
- `[CHAIRMAN-]`: **SALLOW-BRINK:** *(seeing Cash)* "Mr. Chairman! You came yourself! I'll have the papers
  for the right-of-way countersigned— why are you holding a spike maul, sir?"
- `[CHAIRMAN+]`: **ODETTE**, arriving by handcar: "Mr. Sallow-Brink, the Chairman's order of the
  fourteenth returns the plot and the right-of-way to Mrs. Thorne." **SALLOW-BRINK:** "I'll *contest* it."
  **ODETTE:** "Judge Stroud said you would. He's looking forward to it."

### 4. The work (track-gang minigame)
**[DEACON climbs down from the wagon with his stick. He looks at the rails for a long time. Then he puts
the stick down.]**
> **DEACON:** Twenty years I put these down. I'll show you how they come up.

Deacon instructs; the player and the gang do it. Each stage is a rhythm minigame with Deacon calling
the beat (and a work song the twins pick up on fiddle and harmonica):
1. **Pull spikes** (claw bar; hold and heave on Deacon's "Now"). Too early and the spike bends.
2. **Unbolt the fishplates** (wrench, timing).
3. **Lift the rail** (six people on tongs; the player calls "Lift"; Hob carries one end alone).
4. **Dig the new bed** round the plot in a gentle curve (Mrs. Doyle drags the scraper; she cannot be
   hurried and does not need to be).
5. **Lay the curve and drive the spikes** (spike maul; three blows each; Deacon's rhythm).
- `[HABIT CHECK: refined (drive the spike with perfect form, as he was taught at fencing: Fontcourt
  murmurs "The wrist, young master") / rough (just hit it) | trust -2, witnesses: Deacon, Captain]` If
  refined: **DEACON:** *(watching)* "Huh. That's a better swing than mine was." **CASH:** "I had a fencing
  master." **DEACON:** "Tell him he made a fine track-layer."
- **If `wages_delivered` (Ch1):** at stage 3, twenty Big Lonesome track workers walk in across the
  prairie with their own tools. Their foreman says only: "Heard you were short-handed." The minigame gets
  faster and easier.

**SALLOW-BRINK interrupts at stage 4:**
> **SALLOW-BRINK:** *(watching Deacon, now on his knees at the ballast with a claw bar)* Is he *allowed* to
> do that?
> **DEACON:** *(not looking up)* Son, I'm the one who put it down.
> **SALLOW-BRINK:** *(to his men, irritated)* Well. Stop them.

### 5. Sallow-Brink's men (defend the work)
- **Gunfight on the open prairie.** Sallow-Brink's hired guns (eastern detectives in bowler hats, the
  kind with no invitations) come from the private train, from a draw to the south, and along the line on
  two handcars. The prairie has almost no cover: the gang uses the lifted rails on their tongs as moving
  cover, the wagon, the ballast embankment, and the tallgrass (crouched, hidden, until you shoot).
- The work must keep going: a gang member must stay at the curve. The player can call who works and who
  fights (Hob and Deacon always work; Lettie on the wagon with a rifle; Dee with her shotgun "for the
  stew"; the Captain fights from the grave fence and does not move from it).
- Finale: Sallow-Brink's private train steams down the main line to block the curve's join. Stop it at
  the points: shoot the engineer's whistle cord (he panics and brakes) or throw the switch so the train
  goes up the old, now-disconnected straight line and stops where the rails end, gently, in the grass.
  `[WALKOUT-L]` and `[CHAIRMAN-]`: the train carries H.T. Railway Police too.

**Barks.**
- **CAPTAIN:** "Keep laying, children! Keep laying! They can shoot. We can *build*!"
- **DEE:** "You want stew, you get in line! You want THIS, you get closer!"
- **LETTIE:** "Bowler, tallgrass, forty metres. Gone. Forty-six to forty-five."
- **HOB:** *(carrying a rail under fire, to Mrs. Doyle)* "Easy, friend. They're not shooting at you. They're shooting at the world."
- **DEACON** *(driving a spike between shots)*: "Two. Three. *Next.*"
- **SALLOW-BRINK:** "I *own* that grass! Stop hiding in my grass!"

### 6. The grave (straight beat)
**[The last spike. The new curve bends gently around the plot. The old rails lie in the grass. The
prairie is quiet. The wind. The CAPTAIN steps over the empty ballast where the track used to be, into
the plot, for the first time in five years. She stands at the cross.]**
**[Nobody follows her. The music stops.]**
**[After a long time, if `deacon_tells`: DEACON walks to the fence, slowly, with his stick. He doesn't
go in.]**
> **DEACON:** Augusta.
> **CAPTAIN:** *(not turning)* I know, Ezekiel.
> **DEACON:** *(a long silence)* You know.
> **CAPTAIN:** You always sit by the door. *(beat)* You told me your back was hurt at Thorne's Crossing,
> the first night you came. You forgot you said it. I didn't.
> **DEACON:** Five years.
> **CAPTAIN:** I was waiting to see if you'd tell me. *(she turns)* You were waiting to see if I'd ask. We'd
> have waited forever. *(beat)* Come in.
**[DEACON steps over the fence. They stand together at the cross. The camera holds. Fade.]**
- If `deacon_silent`: the Captain stands alone. Deacon stays at the wagon. Cash walks to the fence and
  stays outside it. The Captain says only: "Thank you." Fade.

**[FADE IN: evening. A new stone beside the cross, set by Hob. The coffee can, empty, on the wagon seat.]**
**[The stone: JACOB THORNE. HUSBAND. FARMER. BESIDE THE TRACK.]**
> **CAPTAIN:** Four hundred and twelve dollars. *(she taps the stone)* I saved it six years to buy the
> farm back. *(beat)* Turned out it was the right price for a stone.

### 7. The farm
The Captain's tie-off, by ending, and the last choice.
- `[CHAIRMAN+]`:
> **CAPTAIN:** You're going to give me the farm. Don't. I'll buy it.
> **CASH:** You just spent the can.
> **CAPTAIN:** Then name a price I can pay, Mr. Chairman, and look me in the eye while you do it.
- `[CHAIRMAN-]`: Sallow-Brink holds the deed. The H.T. sold it to him. Cash can buy it back from him on
  the spot (any price; he gouges), or leave it. The choice below plays with that framing.
- `[COUSIN]` / `[HORSE]`: Winnie returned the deed. **CAPTAIN:** "It came by post. *Return of property
  wrongfully called*, it said. Signed W.H. *(beat)* What do I do with a farm, Cash? I've been angry so long
  I forgot I was a farmer."
- `[PEOPLE]`: the farm is the People's Line's Thorne's Crossing station and Hob's stud. Sallow-Brink owns
  the land either side. **CAPTAIN:** "He'll sue. Let him. We'll run trains past his lawyer."
- `[WALKOUT+L]`: **CAPTAIN:** "Your uncle will put it back. Bligh says he won't be Chairman long enough."
- `[WALKOUT-L]`: **CAPTAIN:** "He'll put it back. *(cheerful)* We'll take it up again. Every year. Step
  Thirteen's an annual step."

```choice
id: ep_under_the_track.the_farm
prompt: "CAPTAIN: (looking at the plot, the stone, the curve) What now, Cash?"
witnesses: [chr_captain, chr_deacon, chr_dee, chr_lettie, chr_hob]
options:
  - key: a
    label: "Name a price: one dollar."
    tag: kind
    line: "CASH: One dollar."
    reply:
      - "CAPTAIN: (looking him dead in the eye, as instructed) That's a lie."
      - "CASH: It's what the People's Line cost."
      - "CAPTAIN: (taking a single dollar from her boot, slapping it into his hand) Then it's what this costs. Receipt."
      - "(CASH writes a receipt on the back of a wanted poster.)"
    effects: {honor: 3, trust: 3, money_usd: 1, flags_set: [captain_farm_dollar]}
    condition: "ending == 'chairman_high' || ending == 'chairman_low'"
  - key: b
    label: "Buy it from Sallow-Brink."
    tag: refined
    line: "CASH: (to Sallow-Brink, who is sitting in the grass beside his stopped train) Your price. Now. Before I think about it."
    reply:
      - "SALLOW-BRINK: (sensing a fortune) Ten thousand dollars!"
      - "CASH: (writing the cheque without blinking) Done."
      - "SALLOW-BRINK: (staring) ...I should have said more."
      - "CASH: You should have said less. You'd have kept your dignity."
      - "CAPTAIN: (quietly) You bought it."
      - "CASH: I bought it from him. Not for you. It's yours. It always was."
    effects: {money_usd: -10000, honor: 2, trust: 2, flags_set: [captain_farm_bought, amends_captain]}
    condition: "ending == 'chairman_low'"
  - key: c
    label: "Plant something."
    line: "CASH: Plant something. Next spring. We'll all come."
    reply:
      - "CAPTAIN: (a long time) Jacob grew sorghum. Terrible crop. Sticky. Everybody hated it."
      - "DEE: I'll cook it."
      - "CAPTAIN: (the first real laugh of the mission) Nobody can cook sorghum, Dolores."
      - "DEE: I'll make a different stew."
    effects: {trust: 3, flags_set: [captain_farm_sorghum, amends_captain]}
  - key: d
    label: "Ask what Step Fourteen is."
    line: "CASH: What's Step Fourteen?"
    reply:
      - "CAPTAIN: (putting her hat back on, at last) Step Fourteen, children."
      - "GANG: (waiting)"
      - "CAPTAIN: We go home and eat."
      - "GANG: (with total, overwhelming enthusiasm, the loudest they have ever said a Step) STEP FOURTEEN!"
    effects: {trust: 2, flags_set: [step_fourteen]}
```
- **Mission complete.** Text: *Beside the track.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| The Captain downed | Fail: "Not here. Not at this fence." Restart at Objective 5. |
| No one at the curve for 30 s during the fight | Fail: "The work stopped. It's stopped before." Restart at Objective 5. |
| Sallow-Brink's train reaches the join | Fail: "Laid straight. Again." Restart at the train phase. |
| Cash downed | Standard. |

## Optional and ambient lines
- **SALLOW-BRINK** *(afterwards, sitting in the grass by his stopped train)*: "I've never actually been to Big Lonesome before. *(looking around)* It's very big. And lonesome."
- **TRACK WORKER FOREMAN** *(if `wages_delivered`)*: "Mister, you rode our wages out to Mile 40 yourself once. We remember things out here."
- **WINNIE** *(`[COUSIN]`/`[HORSE]`, arriving at the end with the band she sent, which has walked from the junction)*: "I'm not here. I'm a band." *(She stays at the back and doesn't speak to the Captain. She doesn't need to.)*
- **ODETTE** *(Chairman endings)*: "Sir, for the minutes. Do I describe this as an engineering works?" **CASH:** "Describe it as a funeral." **ODETTE:** *(writing, slowly, for once not quickly)* "A funeral."
- **AMOS and ABSALOM** *(work song, ambient, stages 1 to 5)*: "Pull it up, pull it up, lay it down again, / every rail's a man's back and every spike's a when..."

## Cover / honor
| Event | Trust | Honor |
|---|---|---|
| Deacon: tell today / let me / stay buried | +2 / 0 / 0 | +3 / +1 / -2 |
| Spike Habit Check refined | -2 | |
| Farm: one dollar / buy from Sallow-Brink / plant / Step Fourteen | +3 / +2 / +3 / +2 | +3 / +2 / 0 / 0 |

## Rewards
- **Deacon's Spike Maul** (melee weapon; heavy; one-hit knockdown).
- Thorne's Crossing becomes a fast-travel point and, in `[PEOPLE]`, a station.
- Gravestone collectible updated: `joke_grave_14` gains a second state, *BESIDE THE TRACK*.

## Notes for builders
- Objective 6: no music, no barks, no ambient wildlife calls except wind and one meadowlark. Do not add
  a joke here. It is the epilogue's straight beat.
- Track-gang minigame uses the rail-laying tools from the world kit; the curve is a pre-authored spline
  that the player "fills" piece by piece.
- `wages_delivered` is the Chapter 1 wage-envelope flag set in `ch1_wages_of_sin` (envelopes delivered by hand).
