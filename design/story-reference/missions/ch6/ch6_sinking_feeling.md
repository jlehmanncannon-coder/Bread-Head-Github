# ch6_sinking_feeling: Sinking Feeling

| Field | Value |
|---|---|
| Chapter | 6, mission 9 of 14 (new; slots after `ch6_the_prosperity`) |
| Giver | Hob Gallagher |
| Start | The edge of the Gumbo Flats, 3 km south-west of Crawdad Landing (Hob finds Cash at the livery at dawn) |
| Prerequisites | `ch6_the_prosperity` |
| Unlocks | `ch6_rain_check` (Hob mentions Lettie has been gone two days and the rain is coming) |
| Teaches / showcases | horse rescue physics (mud sink states, brush mats, block-and-tackle rope rigging, a two-horse pull timed with the stuck horse's own efforts), calming a panicking horse, a gator calmed by humming, holding rope tension while returning fire at snipers, horse-pulled sledge |
| Length | 20 to 25 minutes |
| Reason to exist | Hob's mend. Hob never suspected Cash and never cared; he suspected Biscuit. The only thing that matters to Hob is a horse in trouble. This is the mission where Cash and Hob save the gang's horse together, Cash finally hums the waltz out loud and says what it's for, and Hob asks the one question he's always wanted to ask. It is also the last chance to warn the gang about Stiltwater before the siege. |
| Best laugh | Hob, on the Harrowgate Quadrille: "They wrote you a song when you were born?" Cash: "They wrote me a song." Hob: "Huh. Turnip got a carrot." |

---

## Part 1: The livery

**[Dawn. Crawdad Landing livery. Cash is brushing Biscuit (he does it properly now; nobody to muddy
her for). The door opens. HOB, two metres of gentle, soaked to the knees, hat in his hands.]**

> **HOB:** Morning, friend. *(to Biscuit)* Morning, ma'am. *(looking at her coat, gleaming)* You're letting her shine.
> **CASH:** Nobody to hide her from.
> **HOB:** *(nodding slowly; he approves of this more than anything Cash has done in five years)* Good. *(beat)* Mrs. Doyle's in the Gumbo Flats. Up to her belly. She went for clover. There's no clover in the Gumbo Flats, but she's an optimist. I can't pull her alone and Turnip won't pull with anybody but a horse he respects.
> **CASH:** Turnip respects Biscuit?
> **HOB:** Turnip's scared of Biscuit. Comes out the same on a rope.
> **CASH:** Why me, Hob? There's sixteen of you.
> **HOB:** *(simply)* You'd come without asking why. *(beat)* You're asking why. But you'd have come.

### 1. Ride to the Gumbo Flats
- Ride out with Hob (3 km). Biscuit and Turnip side by side. Turnip tries to bite Biscuit once and
  thinks better of it.
- Ride ambient, triggered on the way:

> **HOB:** Nobody's said your name at camp. Not either name. Captain said not to. *(beat)* Dee says it at the pot when she thinks nobody's there. "Cornelius, eat." To the stew.
> **HOB:** Pip came back from the Landing with onions and a bow. Bowed at Dee. She hit him with a spoon. He said, "Which spoon?" and she laughed so hard she sat down. *(if `pip_manners_right_people`)*
> **HOB:** Pratt came back with money and wouldn't say where from. Goldie says he smells like a chandelier. *(if Pratt's mission done)*

---

## Part 2: Mrs. Doyle

**[The Gumbo Flats: a grey-brown plain of soft mud and standing water, dotted with stumps and a few
cypress, under a low sky. Forty metres out, alone, a vast Shire mare sunk to the belly, chewing,
looking calmly at the horizon. MRS. DOYLE CATHERINE. She is not panicking. She is not doing
anything. She is waiting to be asked.]**

> **HOB:** *(softly)* There she is. Mrs. Doyle Catherine. Stuck as a church.

### 2. Reach her
- **Mud physics on foot:** the Flats have three surface types, shown only by colour and sheen:
  firm (dark, matte), soft (glossy, ankle-deep, 60% speed), and **sink** (grey, smooth, fatal
  slowly: you sink 0.1 m/s while moving and 0.03 m/s while still). A man in sink gets out by going
  flat (`[SPREAD]`) and crawling. Horses don't know that trick.
- Lay a path: there's a stack of cut brush at the old hermit's shack nearby (see 3). Without it, the
  player can reach Mrs. Doyle by reading the firm ground, which zigzags.

### 3. The hermit
**[A shack on stilts at the Flats' edge, made from a beached keelboat. BARACHIEL "LOW TIDE" MUMBRY, seventy,
bearded to the belt, in hip waders made of two different boots, sits on the porch whittling a duck.]**

> **LOW TIDE:** Shire in the sink. Seen her yesterday. Didn't go out. Horse that big don't come out for one man. Don't come out for two. Comes out for three things: brush under the belly, a rope on a tree, and the right words.
> **HOB:** What words?
> **LOW TIDE:** Whatever she likes. Every horse likes different. I had a mule only come out for hymns.
> **HOB:** *(to Cash)* She likes to be asked.
> **LOW TIDE:** *(pointing his knife past them, at a ripple in the far water)* And there's ol' Pew. Gator. Four metre. He's been watching her like she's Sunday dinner.
> **CASH:** Pew?
> **LOW TIDE:** He sleeps on one. Church pew, washed down in the flood of '68. Big fella. Likes music. Sing to him, he'll stop and listen.
> **HOB:** Then what?
> **LOW TIDE:** Then he eats you. But he stops first. That's manners, for a gator.

- Low Tide trades **brush bundles** (as many as you can carry, 4 at a time) and **a pulley block** for
  whatever the player offers. Any offer works.

```choice
id: ch6_sinking_feeling.hermit
prompt: "LOW TIDE: What've you got for a pulley block and all the brush you can carry?"
witnesses: [chr_hob]
options:
  - key: a
    label: "My honest cents."
    tag: kind
    line: "CASH: (emptying his honest-cents pocket into Low Tide's palm) All I've earned. Ferry and boil."
    reply:
      - "LOW TIDE: (counting) Eleven cents. (beat) You earned these?"
      - "CASH: Every one."
      - "LOW TIDE: (pocketing them with great care) Then they're worth more'n eleven. Take the good block."
    effects: {honor: 2, flags_set: [lowtide_paid_honest]}
  - key: b
    label: "Offer him a fortune."
    tag: refined
    line: "CASH: Mr. Mumbry. On my word as a Harrowgate, I'll send you a cheque for a thousand dollars."
    reply:
      - "LOW TIDE: (whittling, unbothered) What's a cheque?"
      - "CASH: It's a piece of paper that becomes money."
      - "LOW TIDE: Got paper. (He gestures at a stack of old newspapers.) Never seen it turn into nothing. Take the block. Pay me in a story sometime."
    effects: {flags_set: [tried_to_buy_bog]}
  - key: c
    label: "Hob trades a pair."
    tag: half_truth
    line: "HOB: (taking the notebook from his breast pocket, tearing out a page carefully) Breeding pair. Your mule and a Percheron mare I know in Humble Pie. Twenty years I've had them down. They'd throw a good strong foal."
    reply:
      - "LOW TIDE: (reading it for a long time) Huh. That's a good pair. (He folds it into his hat.) Take the block. Take the good block."
      - "CASH: (quietly) You've never torn a page out of that book."
      - "HOB: Never had a horse in the sink before."
    effects: {loyalty: {chr_hob: 1}, flags_set: [hob_traded_pair]}
```

---

## Part 3: The pull

### 4. Brush, rope, block
- **Brush under the belly:** carry bundles out along the firm path and pack them around Mrs. Doyle
  (`[PACK]`). Each bundle reduces her suction. Four bundles minimum; eight is ideal. While you pack,
  she leans on you (heavy; a stamina drain if you stand on her downhill side).
- **Rig the block:** climb the nearest cypress (14 m from her) and hang the pulley block on a limb at
  4 m (`[CLIMB]`, `[RIG]`). Run the rope from her chest harness (Hob fits it) through the block and
  back to Biscuit's and Turnip's traces on firm ground. The block halves the force each horse needs and
  changes the pull angle upward, which is the whole trick.
- **Poor rigging is possible.** Rigging from a low limb pulls her forward into deeper sink. Hob will
  say so, once: "Up, friend. Pull her *up*, not along. You don't drag a lady out of a chair."

### 5. The gator
**[While the rope's being run, a long ridge of water slides toward Mrs. Doyle. THE PEW, four
metres of scarred gator. Mrs. Doyle looks at him with mild interest.]**

- Shooting the gator is possible (it takes many rounds; it thrashes and sprays mud over Mrs. Doyle,
  who sinks 0.2 m from fright; honor -2, Low Tide: "He was older than this swamp, and the swamp's real old.").
- **The song.** Prompt: `[HUM]`. Cash can hum any of three tunes (radial): the Ballad of Cash Calloway,
  a hymn, or the Harrowgate Quadrille. The gator stops for the Ballad (6 s) and the hymn (6 s). For the
  Quadrille he stops, raises his head, and sways (25 s). He likes a waltz.

[HABIT CHECK: refined / rough | trust 0] *hum the Quadrille in full, in tune, conducting slightly with
one hand* / *whistle it badly through your teeth.* (Both work on the gator. Refined lasts 25 s and the
gator leaves. Rough lasts 10 s and he has to be hummed at twice more during the pull.)

> **HOB:** *(watching the gator sway)* That's a nice tune. You hum it when you're nervous.
> **CASH:** I know.
> **HOB:** What is it?
> **CASH:** The Harrowgate Quadrille. They wrote it for my christening. A man came from Vienna. *(beat)* I've been humming it in front of you for five years.
> **HOB:** *(after a while)* They wrote you a song when you were born?
> **CASH:** They wrote me a song.
> **HOB:** Huh. *(beat)* Turnip got a carrot.

### 6. Pull (and the snipers)
- **The pull minigame:** three channels at once.
  1. **Biscuit and Turnip's traces:** `[DRIVE]` from behind them, on foot. Pulling too hard snaps the
     rope (a 1.2 s red flash on the tension gauge warns). Too soft, nothing.
  2. **Mrs. Doyle's effort:** she heaves in a slow rhythm (every 4 s). A pull that lands *with* her heave
     moves her 3x further than one against it.
  3. **Calm:** Hob is at her head. When her panic gauge rises (it rises when the snipers start), the
     player must go to her (`[CALM]`, on foot, in soft mud) or tell Hob to (`[ASK HOB]`, slower).
- **The snipers.** At 40% progress, rifle cracks from a tree line 200 m east: **CORPORAL DACRE KNAPP**
  and four Ironside scouts, who have followed Hob's tracks from Stiltwater and now have the heir in
  the open.

> **KNAPP:** *(shouted across the Flats)* That's the heir! In the mud! With a HORSE! Mr. Coldwell's going to give us a raise!
> **HOB:** *(not looking up from Mrs. Doyle)* Not now, friend. We're busy.

  - **The core tension:** stop driving the horses to fire back, and the rope goes slack and Mrs. Doyle
    loses ground. Keep pulling, and the scouts close in. The player juggles: Biscuit can be left in a
    `[HOLD]` (she leans into the traces and holds tension on her own for 8 s; Turnip will not); Cash
    takes cover behind the horses (they are cover; hitting them is blocked, Hob yells "NOT THE
    HORSES!" as in Chapter 1) and fires from the saddle-bag side; FOCUS lets him clear a scout in
    one window.
  - **Scout tactics:** they spread out on firm ground and try to flank on the north. The northern flank
    is mostly sink. Scouts who walk into it get stuck and wave their rifles over their heads, cursing.
    (Low Tide, from his porch: "Read the ground, boys! Read the GROUND!")
  - **The Pew returns** if not sent away by the refined hum, and he does not care who he eats.
    He goes for the stuck scouts. (Hob: "Somebody hum! Somebody HUM for them!" Knapp, stuck: "WHAT
    SONG?")
- **Barks:**
  - **HOB:** "Easy, ma'am. Easy. He's not mad at you. He's mad at the world." / "Turnip Augustine, if you
    bite Biscuit now I'll never forgive you." / "Up, ma'am! Up! Like a church!"
  - **KNAPP:** "Flank him! Flank the... why are you sinking, Private?" / "Don't shoot the horses! Coldwell
    says horses are *assets*!"
  - **IRONSIDE SCOUT** (stuck): "I'm in to my belt, Corporal!" / "Read the ground, he says. It's all
    *ground*!"
  - **CASH:** "Hold, Biscuit. Tiens. Tiens bon, ma chère." *(Nobody to hear the French but Hob. Hob
    nods at Biscuit as if she's been addressed correctly.)*

**[At 100%, Mrs. Doyle comes out of the sink with a sound like the world's largest boot leaving the
world's largest puddle, staggers onto the brush, shakes, and plods past both men to the firm ground,
where she begins to eat a bush. She does not look back.]**

> **HOB:** *(laughing out loud, wet to the chest)* There she is. There she is.

---

## Part 4: The question

**[After. The scouts are down or fled. Low Tide has gone back to whittling. Mrs. Doyle eats. Biscuit and
Turnip stand together, steaming. Hob sits on a stump and wipes the mud off his notebook with his
sleeve. Cash sits on the next one.]**

**If `heard_stiltwater`** (Cash heard Thaddeus and Virgil to the end aboard the *Prosperity*),
this choice comes first:

```choice
id: ch6_sinking_feeling.warn
prompt: "(Hob is going back to Stiltwater tonight. Ironside is coming for it. Hob doesn't know.)"
witnesses: [chr_hob]
condition: "has_flag(heard_stiltwater)"
options:
  - key: a
    label: "Tell Hob to warn them."
    tag: confess
    line: "CASH: Hob. Virgil sold Stiltwater. Ironside's coming by boat. Days, not weeks. Tell the Captain."
    reply:
      - "HOB: (very still) Virgil."
      - "CASH: For a title."
      - "HOB: (after a long time) Captain won't believe it from you. Not yet. (beat) But Hen will believe it from me. And Hen'll make the Captain believe it from her."
    effects: {trust: 2, loyalty: {chr_hob: 1}, flags_set: [stiltwater_forewarned]}
  - key: b
    label: "Bring them out."
    tag: kind
    line: "CASH: Get them out, Hob. All of them. Tonight. Bring them to the Landing. I'll find boats."
    reply:
      - "HOB: (shaking his head) She won't move, friend. Not for you. Not yet."
      - "CASH: Why?"
      - "HOB: (nodding at Mrs. Doyle) Same as her. Captain don't come out of a sink till she's asked right. And you haven't got the words yet. (beat) I'll tell Hen, though."
    effects: {trust: 1, flags_set: [stiltwater_forewarned]}
  - key: c
    label: "Say nothing. Go yourself."
    tag: deflect
    line: "(CASH says nothing. He looks east, toward Stiltwater, and decides something.)"
    reply:
      - "HOB: (watching his face) You've got a look like you're going somewhere."
      - "CASH: Not yet."
      - "HOB: Well. When you do. Bring Biscuit. She's good on a rope."
    effects: {flags_set: [stiltwater_silent]}
```
- `stiltwater_forewarned`: in `ch6_stiltwater`, the gang has raised two extra rope bridges and moved
  the powder to the high houses before the first Ironside boat. Hen's opening line changes to "Hob
  said you said. I said Hob was right. Don't make me wrong."

**[Hob opens the notebook to a page near the back. An old page, the pencil faded. It's headed in
careful block capitals: HARROWGATE STABLES (IF EVER).]**

> **HOB:** I don't care what you are, friend. Never did. I care what she is. *(nodding at Biscuit)* Akhal-Teke. Gold. I never seen one before her. Never will again, likely. *(beat)* I only ever had the one question, and it's not about you.
> **CASH:** Ask it.
> **HOB:** *(not looking at him)* Could I see them? The stables. Where she came from. One day. Not to stay. Just to walk down the row and look.

```choice
id: ch6_sinking_feeling.stables
prompt: "HOB: Could I see them? The stables. Just to walk down the row and look."
witnesses: [chr_hob]
options:
  - key: a
    label: "Give him Biscuit's papers."
    tag: kind
    line: "(CASH opens his saddlebag and takes out a folded document in a leather wallet, embossed with a winged locomotive over a capital H: Biscuit's registry papers. Harrowgate's Imperial Consequence. He holds them out.) CASH: Better. Put her in your book. Properly. With her real name. Any pair you like."
    reply:
      - "HOB: (not taking them yet) These are her papers."
      - "CASH: I hid them for six years. They were the most dangerous thing I owned."
      - "HOB: (taking them like they might bruise) Harrowgate's Imperial Consequence. (beat) Biscuit Imperial Consequence. (He writes it in the book. He's crying a little. So is Cash. Neither mentions it.)"
    effects: {trust: 4, loyalty: {chr_hob: 2}, honor: 3, flags_set: [hob_has_biscuit_papers]}
  - key: b
    label: "Promise him the front door."
    tag: half_truth
    line: "CASH: Not the back way, Hob. Front door. Grisewood will announce you. He'll get your middle name wrong on purpose and then right, and you'll walk the whole row, a hundred and forty stalls, and I'll name every one."
    reply:
      - "HOB: (very quietly) A hundred and forty."
      - "CASH: Some of them have middle names already."
      - "HOB: (smiling at the mud) I'll need a bigger book."
    effects: {trust: 3, loyalty: {chr_hob: 2}, flags_set: [hob_stables_promise]}
  - key: c
    label: "Buy him a stud farm."
    tag: refined
    line: "CASH: Hob, I can do better than a visit. A stud farm. Your own. Pick the land, pick the stock, and I'll sign for it."
    reply:
      - "HOB: (closing the notebook, gently) No, friend."
      - "CASH: Why not?"
      - "HOB: I don't want a farm I didn't build. I want the book to be right. (He pats the pocket.) Twenty years of pairs. Some of 'em were only ever going to be on paper. That's alright. That's what the book's for."
    effects: {trust: -2, loyalty: {chr_hob: -1}, flags_set: [tried_to_buy_hob]}
```

### 7. Home
- Hob rigs a mud sledge from Low Tide's brush and three planks for the wounded scouts (if any were
  captured rather than killed: "Can't leave 'em for the Pew. Wouldn't be manners."). Optional; honor
  +2 if done. Mrs. Doyle pulls the sledge to Crawdad Landing at her own pace, which is slow, with the
  scouts on it, complaining.
- At the fork where Hob turns for Stiltwater:

> **HOB:** Lettie's been gone two days. Took the rifle and the hat. *(beat)* The hat's the worrying part. She don't take the hat unless she's going to keep score.
> **CASH:** Where?
> **HOB:** Don't know. *(looking at the sky, which is darkening in the west)* Rain's coming. Thursday, Low Tide says, and Low Tide's never wrong about water. She always liked shooting in the rain. Says it's honest. The rain doesn't care who you are.

**[Hob rides off toward Stiltwater, leading Mrs. Doyle, Turnip trying once more to bite Biscuit in
farewell and missing. Cash rides back to the Landing alone. The first drops hit the brim of his hat.]**

**Mission complete.** `ch6_rain_check` unlocks (Thursday afternoon, in the rain).

---

## Fail conditions
| Trigger | Result |
|---|---|
| Mrs. Doyle sinks to the neck (pull reversed, or her panic gauge maxed for 20 s) | Fail: "Mrs. Doyle Catherine went down like a church. Hob will never recover." Restart at Objective 6, with brush and rigging kept. |
| Rope snaps twice | Fail: "The rope's done. So's Mrs. Doyle's patience." Restart at Objective 6. |
| Cash sinks completely (stood in sink too long) | Fail: "The Gumbo Flats keep what they're given." Restart at the last checkpoint. |
| Hob downed | Fail. Restart at Objective 6. |
| Biscuit or Turnip downed | Standard horse-downed rules (horse agent); mission fails if either is lost mid-pull. |

## Optional and ambient lines
- **LOW TIDE** (porch, if revisited later in Ch6): "That big mare came by. On her own. Ate my porch. I don't mind. It was a bad porch."
- **LOW TIDE:** "Folk think the Flats are empty. They ain't empty. They're *patient*."
- **HOB** (riding home, if `hob_has_biscuit_papers`): "Biscuit Imperial Consequence and Sir Reginald of Sweetbriar. That's done. That's a pair that happened. *(beat)* What about Biscuit Imperial Consequence and Turnip Augustine?" / CASH: "No." / HOB: "No. No, you're right. He'd bite the foal."
- **KNAPP** (if captured, on the sledge): "This is the worst day of my career. I was going to get a *raise*." / **HOB:** "Hush now, friend. Mrs. Doyle's working."
- **Biscuit** (horse emote): nuzzles Mrs. Doyle once after the pull. Mrs. Doyle ignores her completely.

## Trust / honor
| Event | Trust | Honor |
|---|---|---|
| Low Tide: honest cents / fortune / Hob's page | | +2 / 0 / 0 |
| Shoot the Pew | | -2 |
| Warn: tell Hob / bring them out / silent | +2 / +1 / 0 | |
| Stables: papers / front door / stud farm | +4 / +3 / -2 | +3 / 0 / 0 |
| Sledge the captured scouts home | | +2 |

## Rewards
- Mrs. Doyle saved; Hob's per-member loyalty (per choices).
- Horse bond +1 with Biscuit (the `[HOLD]` under fire counts as a bond event).
- New horse command: `[HOLD]` (Biscuit leans into traces or a lasso on her own for 8 s; usable in free
  roam for wagons, lassoed targets and stuck carts).
- If `hob_has_biscuit_papers`: Biscuit's papers leave Cash's inventory (the last Cover item he
  carried). In Chapter 7 camp, Hob's breeding book has a new page with Biscuit's registered name and
  a list of pairs; the breeding system (horse agent) lets the player act on any of them.
- Low Tide's pulley block (camp item; with it the player can rig a block on any tree to pull out a stuck
  wagon or horse in free roam).

## Notes for builders
- **Mud model:** three surface materials on the Gumbo Flats terrain splat (firm / soft / sink) with
  sink depth as a per-actor state. Horses sink by mass per hoof area (a Shire in sink goes down fast;
  an Akhal-Teke on soft is fine). Brush bundles are placeable props that convert a 2 m radius of sink
  to soft.
- **Pull physics:** one rope through one pulley, two horse forces combined, a tension gauge with a
  snap threshold, Mrs. Doyle's heave as an oscillating force. The pulley height changes the force
  vector; rigging below 2.5 m should visibly drag her forward into the sink.
- **Gator humming:** the `[HUM]` radial uses Cash's three existing hums. Track usage of the Quadrille
  in free roam after this mission: it has no Cover cost now, and humming it near Biscuit calms her
  (bond tick), because she has heard it for six years.
- **Flag dependencies:** `heard_stiltwater` is set by `ch6_the_prosperity` when the player listens to
  the end.
- `tried_to_buy_bog` does **not** count toward `bought_count` (Low Tide isn't gang). `tried_to_buy_hob` does.
- Knapp has one more sighting: if he escaped, he is on Coldwell's launch in `ch6_stiltwater` and shouts
  "THAT'S THE MUD MAN!" when he sees Cash.

## New named characters (first appear here)

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_lowtide` | Barachiel "Low Tide" Mumbry | hermit of the Gumbo Flats | Mudcat Bayou / Gumbo Flats keelboat shack | whittles ducks; slow, certain swamp wisdom; "Folk think the Flats are empty. They're patient." | `ch6_sinking_feeling` |
| `chr_dacre` | Corporal Dacre Knapp | Ironside scout leader | Mudcat Bayou / Gumbo Flats (recurs at Stiltwater) | eager for a raise; terrible at reading ground | `ch6_sinking_feeling` |
