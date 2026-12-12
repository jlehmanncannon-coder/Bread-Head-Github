# ch1_a_different_stew: A Different Stew

| Field | Value |
|---|---|
| Chapter | 1, new mission (morning trio after `ch1_where_have_you_been`; numbering in the 14-mission chapter: 4 to 6, any order) |
| Giver | Dolores "Dee" Ruiz |
| Start | Coyote Elbow camp, washday morning; errand to the Lindqvist homestead (3 km south-east, on Coyote Creek) |
| Prerequisites | `ch1_where_have_you_been` |
| Unlocks | with `ch1_bottles_and_manners` and `ch1_horse_sense`: `ch1_wages_of_sin` |
| Teaches | **camp chores** (washing clothes, hauling water), **camp provisions** (Dee's supply list, donating), **bartering**, the **shotgun** (close range, spread, two-shot reload), **cooking** (the stew pot as a crafting station) |
| Length | 14 to 18 minutes |
| Reason to exist | Gives Dee a mission of her own, makes the camp a place you work in rather than visit, and lands the chapter's purest "rich people are useless" comedy: a brilliant man who has never once washed a shirt. |
| Best laugh | Cash, holding his wet shirt at arm's length: "Where does it go? Overnight. Where does it *go* to get clean?" Dee: "It goes to a woman, Cash. It goes to a woman like me." |

**Starting state:** any Cover. Dee is not eligible to raise suspicion in Chapter 1 (her suspicion is
scripted, bible 6.1 and `characters.md`); her reactions here are "Hm." and nothing more.

---

## Opening

**[Dawn at Coyote Elbow. Mist on the creek. CASH steps out of his tent in his undershirt. Last night,
before bed, he folded his shirt and laid it neatly on the stump outside his tent, collar up, the way
you leave a shirt for someone. It is not there.]**

**[He looks left. He looks right. SERGEANT the dog is asleep on the shirt under the supply wagon,
twenty metres away. It has been dragged through the creek and the cook ashes on the way.]**

> **CASH:** *(to the dog, quietly, with real hurt)* That was for the laundry.
> **DEE:** *(behind him, with two buckets)* What laundry?
> **CASH:** *(turning)* The... It's Monday.
> **DEE:** It is Monday. Monday's washday. *(She holds out a bucket.)* What laundry, Cash?

```choice
id: ch1_a_different_stew.what_laundry
prompt: "DEE: What laundry, Cash?"
witnesses: [chr_dee, chr_pip]
options:
  - key: a
    label: "Thought Sergeant wanted it."
    tag: blame
    line: "CASH: Left it out for the dog. He gets cold."
    reply:
      - "DEE: (looking at the shirt, folded into a perfect square before Sergeant got to it) You folded it for the dog."
      - "CASH: He likes it neat."
      - "SERGEANT: (raising his head, looking at Cash, putting it down again)"
    effects: {cover: 2}
  - key: b
    label: "Isn't it done overnight?"
    tag: refined
    line: "CASH: You put it out, and in the morning it's... done. Isn't it?"
    reply:
      - "DEE: (a very long look) Who does it?"
      - "CASH: (realising) ...Elves."
      - "DEE: Elves."
      - "PIP: (from his bedroll, delighted) Cash has ELVES?"
    effects: {cover: -5}
  - key: c
    label: "Take the bucket."
    tag: rough
    line: "(CASH takes the bucket without a word, the way a man takes a bucket he has carried a thousand times. He has carried perhaps four.)"
    reply:
      - "DEE: Good. Creek. Shirt. Bring the stew pot back full."
    effects: {cover: 1}
```

---

## Objectives

### 1. Washday (laundry minigame)
- Prompt: `Retrieve your shirt.` Sergeant growls, playfully. `[CALM]` the dog (same input as horse
  calming). Sergeant releases the shirt and brings, unasked, a velvet slipper. (Ambient Cover hazard;
  -2 if Pip sees it, which he does if he's following.)
- At the creek shallows: a washboard, a bar of brown soap, Dee on a flat rock with a basket of the
  whole gang's clothes. **Washboard minigame**: rhythm scrub (`[SCRUB]` in time), wring (`hold` and
  rotate), and hang on the line. Systems note: clean clothes remove the **Dirty** status and, in
  later chapters, the soap can be used to wash off **Scrubbed** perfume (a joke the player discovers:
  cheap soap smells less of money than expensive soap).
- **Dee's lines while he scrubs:**
  - "Up and down. It's a washboard, not a violin."
  - "Wring it. Twist. Harder. Pretend it's a rich man's neck."
- **Cash holds the wet shirt up, dripping, and stares at it.**

> **CASH:** Where does it go?
> **DEE:** What?
> **CASH:** Overnight. Where does it *go* to get clean?
> **DEE:** *(not looking up, scrubbing Hob's enormous trousers)* It goes to a woman, Cash. It goes to a woman like me.

**[A beat. CASH looks at DEE's red, cracked hands on the washboard. He looks at his own. They are
pink and soft and have never been in cold water for longer than a bath.]**

- `[HABIT CHECK: refined (fold the wet shirt into a hotel square before pegging it) / rough (sling it over the line) | -2, witness: chr_dee]`
> If refined: **DEE:** *(quietly)* Hm. *(She says nothing else. She starts folding Hob's trousers the same way.)*
> If rough: **DEE:** Good. It'll dry crooked. Everybody's does.

- Then, unprompted, Cash picks up the next shirt in Dee's basket (Rufus's, burnt in three places) and
  starts scrubbing it. **Dee stops.** This is not a prompt; it's a beat. If the player keeps scrubbing
  for 10 s, Dee speaks:
> **DEE:** You don't have to do mine.
> **CASH:** I know.
> **DEE:** *(going back to scrubbing, softer)* Up and down. Not like a violin.
- Optional: scrub all six shirts in the basket. Honor +1. Dee loyalty +1.

### 2. Dee's list (provisions tutorial)
**[At the cook fire. DEE has a list on the back of a wanted poster (the old potato-in-a-hat one; she
uses them for kindling and lists).]**

> **DEE:** Coffee we've got, because Hob rode in for it. *(beat)* Took him an hour. Some people take three days. Flour we've got. What we haven't got is eggs, and lard, and a hen. The Lindqvist place downstream trades. Take them the coffee and the Captain's spare blanket. Don't pay money. They don't want money; money's what the bank takes.
> **CASH:** And the hen?
> **DEE:** For the stew.
> **CASH:** I thought the stew had... *(carefully)* the different thing in it.
> **DEE:** The hen is so the different thing has company.

- UI: **Camp Provisions** meter shown (systems). Tooltip: *Camp supplies feed the gang. Low supplies
  lower morale and make Dee unbearable. Higher than usual.*
- Inventory: 1 sack of coffee, 1 wool blanket (barter goods). Prompt: `Ride to the Lindqvist homestead.`

**[PIP runs up as Cash mounts.]**

> **PIP:** Can I come? I'm good with chickens. Chickens love me.
> **DEE:** Chickens are terrified of you.
> **PIP:** That's a kind of love.

- Pip rides along on Admiral (his too-small pony) if the player says yes (`[ACCEPT]` / `[DECLINE]`).
  If declined: Pip follows anyway, 200 m behind, pretending to be a tumbleweed. Either way he's
  present for Objective 4.

### 3. The Lindqvist homestead (barter)
**[A sod-and-plank house with a real glass window, a windmill, a garden fenced against rabbits, a coop
built better than the house. BIRDIE LINDQVIST, forties, widow, a farm wife who has buried a husband
and two crops and is not interested in a third, is splitting kindling. Her daughter SOLVEIG, nine,
sits on the coop roof with a slate and chalk, doing sums.]**

> **BIRDIE:** *(not stopping)* If you're from the bank, the axe is for you.
> **CASH:** Dee Ruiz sent me. For eggs.
> **BIRDIE:** *(stopping)* Oh. Dee. Why didn't you say. *(She looks him up and down.)* She sent *you*?
> **SOLVEIG:** *(from the roof)* He's got clean fingernails, Mama.
> **BIRDIE:** I see that, Sollie.

- **Barter screen** (systems: barter UI, two-column, trade goods for goods). Birdie's stock: eggs
  (dozen), lard (crock), a laying hen named **Thursday** ("She lays on Thursdays. Only Thursdays. She
  has principles."). Birdie values the coffee highly ("Real coffee? Not chicory? Not *burnt* chicory?")
  and the blanket fairly.

```choice
id: ch1_a_different_stew.barter
prompt: "BIRDIE: Coffee and a blanket for the eggs and lard. The hen's extra. What've you got for the hen?"
witnesses: [chr_pip]
options:
  - key: a
    label: "Haggle."
    tag: rough
    line: "CASH: Coffee's worth the hen and then some. The blanket's a gift."
    reply:
      - "BIRDIE: (narrowing her eyes, then laughing once) Dee taught you that."
      - "CASH: Dee taught me washing. This I learned on my own."
      - "BIRDIE: Then you learned it right. Take the hen."
    effects: {cover: 1, flags_set: [stew_has_hen]}
  - key: b
    label: "Overpay."
    tag: kind
    line: "CASH: Take the coffee, the blanket, and... (searching his pockets) this. (He offers a gold collar stud. He has no idea what it's worth.)"
    reply:
      - "BIRDIE: (holding it up to the light; very quietly) Mister. This'd pay my taxes."
      - "CASH: Good. Pay your taxes."
      - "PIP: (squinting) Where'd you get a gold thing?"
      - "CASH: (already walking to the coop) Coach job. Come on, Pip."
    effects: {honor: 3, cover: -2, flags_set: [stew_has_hen, lindqvist_taxes_paid]}
  - key: c
    label: "Ask Solveig to settle it."
    line: "CASH: (looking up at the coop roof) What's the hen worth, Miss Lindqvist?"
    reply:
      - "SOLVEIG: (instantly) Thirty-one eggs a year at a penny each, and she's three, and hens go to six, so ninety-three cents, minus what she eats, plus soup at the end. Eighty cents."
      - "CASH: (impressed, genuinely) What's eighty cents in coffee?"
      - "SOLVEIG: (scornfully) You don't know what eighty cents is?"
      - "BIRDIE: Sollie. Manners. (to Cash, kindly) It's about what you've got. Take her."
    effects: {cover: -2, flags_set: [stew_has_hen]}
```

### 4. The cellar and the coop (shotgun tutorial)
**[As the trade closes, SOLVEIG climbs down.]**

> **SOLVEIG:** Tell him about the cellar, Mama.
> **BIRDIE:** Sollie.
> **SOLVEIG:** There's snakes in the root cellar and coyotes in the coop at dusk and Mama won't go in after either because Papa's gun kicks.
> **BIRDIE:** *(tired)* It kicks. It's a ten-gauge. It kicked *him*, mostly.

- Optional but signposted (gives the shotgun permanently if done): Birdie hands over the farm
  scattergun. **Shotgun tutorial**: wide spread at short range, falls off fast beyond ~15 m, two
  barrels then reload. Gunplay team owns the handling; this script needs a heavy, slow, satisfying
  double gun.
- **a) The root cellar.** Lantern in one hand (auto), gun in the other. Three rattlesnakes among the
  potato sacks. Close quarters; sound cue (rattle) tells direction. If the player shoots a sack of
  potatoes: "Those were the potatoes." (Birdie, from the doorway.) Cash, after the first snake, if
  the player lingers in the doorway:
  > **CASH:** *(to the dark)* I do apologise. *(BOOM.)*
  > **PIP:** *(from the top of the steps)* You said sorry to a snake.
  > **CASH:** It was in its own home.
  Tiny slip, -2, witness Pip (only if Pip is at the cellar door).
- **b) The coop at dusk (time skip to evening).** Five coyotes come out of the tallgrass in two
  waves. Defend the coop from the porch. The coyotes are fast and low; the spread rewards waiting
  until they're close. Pip, with a pocketful of rocks and an arm (his slingshot comes later, in
  `ch1_fine_craftsmanship`), pelts them from the roof with Solveig.
  - **PIP** (barks): "Got one! I got one on the EAR!" / "Solveig says I'm doing it wrong!" / "I'm a gentleman outlaw!" (only if the flag exists; it won't, before `ch1_fine_craftsmanship`. Builders: use "I'm a outlaw!" here.)
  - **SOLVEIG** (barks): "Left one's the mother! She's the clever one!" / "That's four. Mama, that's four, we're going to have so many eggs."
  - **BIRDIE** (from the doorway, with a frying pan): "Mind the window! It's the only one!"
- Coyotes flee on taking any hit or after two of the pack go down (systems: wildlife morale).
  Shooting the glass window costs $2 off the reward and a look from Birdie that lasts all night.

**[After. BIRDIE gives CASH a second crock of lard and keeps looking at him.]**

> **BIRDIE:** My Anders used to say there's two kinds of men out here. Ones who were born to it, and ones who came out to it.
> **CASH:** Which was he?
> **BIRDIE:** Born. *(beat)* He was no good with that gun either. *(She takes the scattergun back, then, after a moment, holds it out again.)* Keep it. It reminds me. I'd rather have the eggs.

- The **farm scattergun** is added to Cash's arsenal (gunplay team: a period ten-gauge double, with a
  plain stock and one replaced hammer; upgradeable at Brandt's).

### 5. The hen escapes (physics chase)
**[Cash puts THURSDAY in a crate on Biscuit's saddle. Biscuit looks at the hen. The hen looks at
Biscuit. Biscuit sneezes. The crate lid pops. THURSDAY is gone into the tallgrass at a dead run.]**

- **Chicken chase.** On foot. Thursday dodges, doubles back, goes under the coop, under Admiral, up
  the windmill's lowest strut, and across the garden. Cash's dive (`[TACKLE]`) is the input: a
  ragdoll-ish full-length dive that's satisfying even when it misses. Systems/physics: Thursday uses
  the small-animal flee AI with a 0.3 s juke; she cannot leave a 40 m radius.
- **Barks on a missed dive:**
  - **PIP:** "You nearly had her! You had her in your *heart*!"
  - **SOLVEIG:** "She always goes left. She's always gone left. Everybody knows that."
  - **CASH:** *(face down in the garden)* ...Left.
- **Habit Check, on the third miss:** `[HABIT CHECK: refined (stand, brush off the knees, straighten the cuffs, re-set the hat at the correct angle before continuing) / rough (keep chasing, filthy) | -2, witness: chr_pip]`
  > If refined: **SOLVEIG:** *(to Pip)* Why's he tidying? The chicken's *getting away*. **PIP:** *(with total admiration)* That's how he does it.
- Catch her. Crate her. Pip sits on the crate for the ride home "for security".

### 6. The stew (cooking)
**[Night. Coyote Elbow. DEE's cook fire. The big pot bubbling. The hen is not in it; Dee has
looked at Thursday, and Thursday has looked at Dee, and Thursday is now in a crate by the supply
wagon with a name and a future.]**

> **DEE:** She lays on Thursdays?
> **CASH:** Only Thursdays. She has principles.
> **DEE:** *(to the hen)* So do I. *(to Cash)* Fine. She stays. Eggs on Thursdays. *(handing him the long spoon)* You stir. I'm going to see why Rufus is screaming.
> **RUFUS:** *(distant, cheerful)* IT'S FINE! IT'S A BADGER! IT'S JUST VERY ANGRY!

**[DEE leaves. CASH is alone with the pot. A shelf of tins and jars behind him: salt, Dee's dried
chilies, a bottle of the Captain's brandy, an onion, a sprig of something that might be wild
thyme, and a small, unlabelled tin that Dee keeps on its own.]**

- **Cooking UI** (systems: the stew pot accepts one ingredient from the player per meal). The
  player chooses what Cash adds. The outcome plays when the gang eats.

```choice
id: ch1_a_different_stew.seasoning
prompt: "(The stew bubbles. Dee is gone. The shelf is right there.)"
witnesses: []
options:
  - key: a
    label: "A pinch of salt."
    tag: rough
    line: "(CASH adds a pinch of salt, tastes, adds another. Reasonable.)"
    reply:
      - "(At dinner: the stew is the stew. RUFUS: 'It's different!' DEE: 'It's always different.')"
    effects: {cover: 1}
  - key: b
    label: "Do it properly."
    tag: refined
    line: "(CASH sweats the onion in a little lard in a skillet, deglazes it with a splash of the Captain's brandy, adds the thyme, reduces it by half, strains it through his handkerchief, and folds it into the pot. It takes four minutes. He does it without thinking, the way he breathes.)"
    reply:
      - "(At dinner, the gang takes a bite. Silence. HOB stops chewing. GOLDIE puts her spoon down. OLD WICK says, 'Huh.' for the first time in eleven years.)"
      - "CAPTAIN: Dee. Dolores. This is..."
      - "DEE: (looking at the pot, then, slowly, at Cash) It's a different stew."
      - "PRATT: It tastes like a restaurant. I've been in a restaurant. Once. Through the window."
      - "CAPTAIN: (to the brandy bottle, which is lighter) ...Somebody's been in my brandy."
    effects: {cover: -5, loyalty: {chr_dee: 1, chr_captain: -1}, flags_set: [cash_cooked_properly]}
  - key: c
    label: "The unlabelled tin."
    line: "(CASH reaches for the small tin. He opens it. He looks inside for a long time. He closes it and puts it back exactly where it was.)"
    reply:
      - "(DEE is standing behind him. She has been there for some time.)"
      - "DEE: Well?"
      - "CASH: I didn't see anything."
      - "DEE: (taking the spoon back) That's right. You didn't. (beat) Nobody's ever put it back exactly where it was before."
    effects: {loyalty: {chr_dee: 2}, flags_set: [saw_the_different_thing]}
  - key: d
    label: "Nothing. Stir."
    line: "(CASH stirs. Just stirs. Clockwise, then, after a moment's thought, anticlockwise.)"
    reply:
      - "(At dinner. DEE: 'Who stirred it backwards?' CASH: 'Me.' DEE: 'Hm. It's better.')"
    effects: {}
```
- `saw_the_different_thing`: the contents of the tin are **never** shown or named in any script, ever.
  Cash knows. The player doesn't. (Builders: the tin is an inspect-able prop with no description
  text; the examine prompt reads only "*No.*") Future writers may let Cash nearly say it once per
  chapter and stop himself.
- `cash_cooked_properly`: Dee asks him to "do the thing with the onion" once per chapter in later
  camps (a recurring tiny Cover hazard, -2 each time a new gang member sees it).

### 7. After dinner
**[The gang drifts away. DEE scrubs the pot. CASH brings her the plates without being asked. A long
quiet. The creek.]**

> **DEE:** I cooked in a hotel once. Big one. Back east.
> **CASH:** *(careful)* Yeah?
> **DEE:** Twelve years. The men who ate there never once came in the kitchen. *(She scrubs.)* You'd see them through the hatch. They held their spoons like they were scared the spoons would tell on them.

```choice
id: ch1_a_different_stew.hotel
prompt: "DEE: They held their spoons like they were scared the spoons would tell on them."
witnesses: [chr_dee]
options:
  - key: a
    label: "\"Were the spoons right to?\""
    tag: deflect
    line: "CASH: Would the spoons have had a lot to say?"
    reply:
      - "DEE: (a dry laugh) Every spoon in that place could've hanged somebody."
      - "CASH: Why'd you leave?"
      - "DEE: I served 'em a soup they didn't order. (beat) Ask me about it in a year."
    effects: {flags_set: [dee_mentioned_hotel]}
  - key: b
    label: "\"Sounds like rich folks.\""
    tag: rough
    line: "CASH: Sounds like rich folks. Useless, the lot of 'em."
    reply:
      - "DEE: (not looking up) Mostly. (beat) Some of them could wash a shirt, if you showed 'em. Up and down."
      - "(She hands him a dry plate. He holds it like porcelain. He notices, and holds it like a plate.)"
    effects: {cover: 1, flags_set: [dee_mentioned_hotel]}
  - key: c
    label: "\"Thank you. For today.\""
    tag: kind
    line: "CASH: Thank you, Dee. For the washing. For showing me."
    reply:
      - "DEE: (stopping) Nobody says thank you for the washing."
      - "CASH: Somebody should."
      - "DEE: (very quietly) Eat more tomorrow. You're thin as a ledger page."
    effects: {honor: 2, loyalty: {chr_dee: 1}, flags_set: [dee_mentioned_hotel]}
```

**[CASH goes to his tent. Outside it, on the stump: his shirt, dry, folded into a square. Not a
hotel square. Not quite. A Dee square. He looks at it for a long time.]**

**Mission complete.** Toast: *Camp chores unlocked. Thursday the hen has joined the gang. She lays on
Thursdays.*

---

## Fail conditions
| Trigger | Result |
|---|---|
| Thursday escapes the 40 m radius (cannot happen; radius is clamped) | n/a |
| Cash downed by coyotes | Standard down; restart at Objective 4b with Birdie's line "Again. Slower. They're dogs, not dukes." |
| Player shoots Birdie, Solveig, or Pip | Standard civilian rules; mission fails: "Dee will hear about this." Restart at Objective 3. |
| Player cooks Thursday (attempts to put the hen in the pot) | Blocked. Dee: "*Not* her. She has a name." |

## Optional and ambient lines
- **HOB** (passing the washing line): "Cash, you pegged my trousers by the knees. They're kneeling."
- **GOLDIE** (from the powder tent): "Is somebody doing laundry? Don't bring soap in here! Lye's reactive! I love it, but it's reactive!"
- **LETTIE** (if she sees Cash at the washboard): "Never thought I'd see it." **CASH:** "See what?" **LETTIE:** "You. Losing a fight to a shirt."
- **SOLVEIG** (if the player returns to the homestead later in Chapter 1): "Mama paid the taxes. The bank man cried. Not sad crying. *Confused* crying." (only if `lindqvist_taxes_paid`)
- **BIRDIE** (later visits): trades eggs, lard, and vegetables; a fair barter vendor for the camp.
- **THURSDAY** (camp ambient, any day): pecks Sergeant. Lays one egg every in-game Thursday in the
  supply wagon (+1 provisions). On other days, sits on Cash's hat.

## Cover / honor
| Event | Cover | Honor |
|---|---|---|
| What laundry: dog / elves / bucket | +2 / -5 / +1 | |
| Sergeant's slipper seen by Pip | -2 | |
| Habit Check: hotel-fold the shirt (refined) | -2 | |
| Scrub all six shirts (optional) | | +1 |
| Barter: haggle / overpay with gold stud / ask Solveig | +1 / -2 / -2 | 0 / +3 / 0 |
| "I do apologise" to the snake (Pip present) | -2 | |
| Habit Check: tidy up mid-chase (refined) | -2 | |
| Stew: salt / properly / the tin / stir | +1 / -5 / 0 / 0 | |
| Hotel talk: spoons / useless rich / thank you | 0 / +1 / 0 | 0 / 0 / +2 |

Expected net: Cover -10 to +5. Honor 0 to +6.

## Rewards
- **Farm scattergun** (ten-gauge double; the first shotgun) and 12 shells.
- Camp Provisions +30; eggs, 2 crocks of lard; **Thursday** the hen (camp pet, weekly egg).
- Camp chores unlocked (wash clothes, haul water, stir the pot).
- Birdie Lindqvist as a barter vendor.
- Flags: `stew_has_hen`, `lindqvist_taxes_paid`, `cash_cooked_properly`, `saw_the_different_thing`,
  `dee_mentioned_hotel`.

## Notes for builders
- **The laundry gag must be readable without words** in the opening shot: the folded shirt on the
  stump, collar up, then its absence. Hold on Cash's face for a full second.
- **Thursday** is a small-animal AI reused for every chicken in the game. She is the one with a name.
  If she dies in any later camp attack, Dee writes her name on the stew pot in chalk for a chapter
  (do not play this for laughs).
- **The unlabelled tin** is a permanent camp prop in every camp Dee runs. It must never display
  contents, a label, or examine text beyond "*No.*"
- `dee_mentioned_hotel` lets `ch2_orchard_fire` (or wherever Dee's In the Know beat lands) reference
  this night: "I told you about the hotel. You didn't ask which one. That's when I knew."
- Pip's "gentleman outlaw" bark depends on `pip_gentleman_outlaw` from `ch1_fine_craftsmanship`, which
  comes later; this mission must use the fallback bark.
