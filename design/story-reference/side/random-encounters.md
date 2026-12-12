# Off the Rails: Random Roadside Encounters

Owner: side-content writer (`story-v2/side/`). Canon: `repo-canon/BRIEF.md`, `bible.md`, `characters.md`. Companion file: `strangers.md` (stranger questlines S01 to S50).

## How to read this file
- **Random encounters** are short events (30 to 90 seconds) that fire on roads and trails in the listed region. Each has a few lines and one quick ```choice block (same YAML subset as `bible.md` section 10; ids `re_<slug>.<choice>`).
- **When:** the earliest chapter it can fire. "Once" means it never repeats; otherwise each encounter can fire at most once per in-game day and at most three times per playthrough, with its lines rotating where alternatives are given.
- **Cover:** encounters only touch Cover when a gang member is riding with Cash (systems: companion rides). Those encounters list `witnesses` as `[companion]`, meaning the current riding companion's id; builders substitute it at runtime. If Cash rides alone, `witnesses` is empty and the Cover delta is ignored, per bible 6.1.
- **After the reveal** (Chapter 6 on), Cover effects are ignored; honor effects still apply.
- **Enemies** in combat encounters are generic and use one bark each; only named strangers get ids.
- Combat barks double as callouts (positions, reloads, flanks).

## Index

| # | id | Title | Region | When | Kind |
|---|---|---|---|---|---|
| R01 | `re_warm_rails` | Warm Rails | Big Lonesome | Ch1 | herding / heist bait |
| R02 | `re_penny_a_cup` | A Penny a Cup | Big Lonesome | Ch1 | coins gag |
| R03 | `re_bone_structure` | Bone Structure | Big Lonesome | Ch1 | wanted poster gag |
| R04 | `re_christening_sunday` | Christening Sunday | Big Lonesome | Ch1 | help / rob |
| R05 | `re_sign_my_hat` | Sign My Hat | Big Lonesome | Ch1 | rival gang fan |
| R06 | `re_the_heir_on_a_barrel` | The Heir on a Barrel | Buttermilk Valley | Ch2 | fake heir |
| R07 | `re_my_nephew` | My Nephew | Buttermilk Valley | Ch2 | old money mistaken identity |
| R08 | `re_apple_cart` | The Apple Cart | Buttermilk Valley | Ch2 | chase |
| R09 | `re_the_hunt_meet` | The Hunt Meet | Buttermilk Valley | Ch2 | Habit Check |
| R10 | `re_twenty_six_years` | Twenty-Six Years | Buttermilk Valley | Ch2, once | sincere |
| R11 | `re_timber` | Timber | The Whisperpines | Ch3 | rescue |
| R12 | `re_orphan_cub` | The Orphan Cub | The Whisperpines | Ch3 | wildlife |
| R13 | `re_flume_rider` | The Flume Rider | The Whisperpines | Ch3 | rescue |
| R14 | `re_scrip_for_supper` | Scrip for Supper | The Whisperpines | Ch3 | sincere |
| R15 | `re_through_the_graveyard` | Through the Graveyard | The Whisperpines | Ch3 | H.T. surveyors |
| R16 | `re_frostbitten_agent` | The Frostbitten Agent | Hollerhorn | Ch4 | Plunkett |
| R17 | `re_mule_four` | Mule Four | Hollerhorn | Ch4 | help / rob |
| R18 | `re_snow_hermit` | The Snow Hermit | Hollerhorn | Ch4 | sincere |
| R19 | `re_avalanche_dog` | The Avalanche Dog | Hollerhorn | Ch4 | rescue |
| R20 | `re_the_miners_choir` | The Miners' Choir | Hollerhorn | Ch4 | Habit Check |
| R21 | `re_rattler` | Rattler | The Scorch | Ch5 | help |
| R22 | `re_water_seller` | The Water Seller | The Scorch | Ch5 | coins gag |
| R23 | `re_name_for_myself` | A Name for Myself | The Scorch | Ch5 | duel |
| R24 | `re_spa_tourists_lost` | Lost in Bathrobes | The Scorch | Ch5 | rescue |
| R25 | `re_the_map` | The Map | The Scorch | Ch5, once | sincere / treasure |
| R26 | `re_stuck_skiff` | The Stuck Skiff | Mudcat Bayou | Ch6 | help |
| R27 | `re_bitten_ironside` | Bitten | Mudcat Bayou | Ch6 | moral |
| R28 | `re_wherever_he_is` | Wherever He Is | Mudcat Bayou | Ch6 | telegram |
| R29 | `re_resting_savagery` | Resting His Savagery | Mudcat Bayou | Ch6 | comedy |
| R30 | `re_hymn_boat` | The Hymn Boat | Mudcat Bayou | Ch6 | ambush |
| R31 | `re_lifted` | Lifted | The Gilded Delta | Ch7 | pickpocket |
| R32 | `re_lost_delegate` | The Lost Delegate | The Gilded Delta | Ch7 | Convention gag |
| R33 | `re_sandwich_board` | The Sandwich Board | The Gilded Delta | Ch7 | heir gag |
| R34 | `re_shade` | Shade | The Gilded Delta | Ch7 | horse care |
| R35 | `re_picket_line` | The Picket Line | The Gilded Delta | Ch7 | sincere |
| R36 | `re_revenue_man` | The Revenue Man | Hickory Hollows | Ch2 / Ep | moral |
| R37 | `re_jug_in_the_road` | A Jug in the Road | Hickory Hollows | Ch2 / Ep | comedy |
| R38 | `re_coal_cough` | The Cough | Hickory Hollows | Ch2 / Ep, once | sincere |
| R39 | `re_banjo_duel` | The Banjo Duel | Hickory Hollows | Ch2 / Ep | minigame |
| R40 | `re_mail_order` | Mail Order | Hickory Hollows | Ch2 / Ep | Plunkett gag |
| R41 | `re_grisewood_on_leave` | Grisewood on Leave | any region | Ch2, once per chapter | canon recurring (bonus) |

Hickory Hollows encounters follow the gating note in `strangers.md` (free roam from Ch2, or Epilogue if the region is locked).

---

# BIG LONESOME

### R01. `re_warm_rails`: Warm Rails (Ch1+)
*Forty head of cattle are standing on the H.T. mainline. A drover, Esau Tull, is trying to move them with a hat. A train whistle sounds, far off.*
- **ESAU:** "They like the rails. Warm. I tell 'em it's a railroad. They don't care. They're cows."
- **CASH:** "How long till the train?"
- **ESAU:** "Six minutes. It'll stop. They always stop for cows. Takes 'em twenty minutes to start again."
```choice
id: re_warm_rails.cows
prompt: "ESAU: You gonna help or just sit there looking like a picture?"
witnesses: [companion]
options:
  - key: a
    label: "Herd them off."
    tag: kind
    line: "CASH: Get the far side. I'll take the near."
    reply:
      - "(Herding minigame: 90 seconds. The train goes by on time. Esau tips his hat.)"
    effects: {honor: 1, money_usd: 2}
  - key: b
    label: "Leave them. Wait for the train."
    tag: rough
    line: "CASH: Leave them. A stopped train's a sitting train."
    reply:
      - "(The train stops for the cows. For twenty minutes, the mail car is unguarded. A small robbery opportunity opens: systems spawn a light express job.)"
      - "ESAU: (watching Cash ride toward the train) ...I didn't see nothing. I was looking at cows."
    effects: {cover: 2}
```

### R02. `re_penny_a_cup`: A Penny a Cup (Ch1+)
*A girl, Posy Haskins, has a lemonade stand at a crossroads. A penny a cup.*
- **POSY:** "Penny a cup! Lemons came all the way from Grand Terminus! On the *train*!"
- *Cash pays with a five-dollar gold piece.*
- **POSY:** *(staring at it)* "I don't have change for that. I don't have change for that in my whole *life*."
```choice
id: re_penny_a_cup.change
prompt: "POSY: Do you want me to run home for change? It's two miles."
witnesses: [companion]
options:
  - key: a
    label: "Keep it."
    tag: kind
    line: "CASH: Keep it. Buy more lemons."
    reply:
      - "POSY: (whispering) I'm gonna buy ALL the lemons."
      - "(If a gang member is present:) LETTIE / HOB / PIP: Five dollars for a lemonade, Cash?"
    effects: {honor: 1, money_usd: -5, cover: -2}
  - key: b
    label: "Count it out properly."
    line: "CASH: (very carefully) A penny is one of the brown ones. So I want... four dollars and ninety-nine brown ones back."
    reply:
      - "POSY: That's a *lot* of brown ones, mister."
      - "(She comes back an hour later with her family's entire savings jar. Cash takes back one penny and leaves the rest. It took an hour.)"
    effects: {honor: 1, money_usd: -5}
```

### R03. `re_bone_structure`: Bone Structure (Ch1+)
*A deputy, Arlo Speck, is sitting on a fence with a sketchbook, redrawing the Cash Calloway wanted poster (`joke_poster_01`, the potato).*
- **ARLO:** "Marshal says the poster's no good. Says nobody looks like a potato. Say, mister, you've got the kind of face I need. Would you sit for a minute? Just for the bone structure."
- **CASH:** "My bone structure."
- **ARLO:** "Noble. Melancholy. Like a man who's lost a horse race on purpose."
```choice
id: re_bone_structure.sit
prompt: "ARLO: Five minutes. I'll give you a dime."
witnesses: []
options:
  - key: a
    label: "Sit for it."
    line: "(CASH sits. Arlo draws. It's very good.)"
    reply:
      - "ARLO: (holding it up) Now that's an outlaw! (The new poster, joke_poster_02, goes up map-wide: Cash's real face.)"
    effects: {flags_set: [noble_poster]}
  - key: b
    label: "Pull faces."
    tag: rough
    line: "(CASH sits and squints, puffs his cheeks and lets his jaw hang.)"
    reply:
      - "ARLO: (looking from the sketch to the potato) ...Huh. Marshal was wrong. He *does* look like a potato."
    effects: {flags_set: [potato_poster]}
```

### R04. `re_christening_sunday`: Christening Sunday (Ch1+)
*An elderly couple, Ruth and Walter Pemberton, with a cracked wagon wheel and a crate of preserves.*
- **RUTH:** "We're going to our granddaughter's christening. First one."
- **WALTER:** "Wheel's cracked. I'd lift it myself, but I'm eighty-one and it weighs more than I do."
```choice
id: re_christening_sunday.wheel
prompt: "RUTH: Could you help, young man? Or are you the other kind?"
witnesses: [companion]
options:
  - key: a
    label: "Fix it."
    tag: kind
    line: "CASH: I'll lift. You guide it on."
    reply:
      - "(Wheel minigame, 30 s. Ruth gives Cash a jar of quince preserves.)"
      - "RUTH: (as they go) Christening's Sunday. Wear a tie. You look like a man who owns one."
    effects: {honor: 2}
  - key: b
    label: "Rob them."
    tag: cruel
    line: "CASH: I'm the other kind."
    reply:
      - "WALTER: (handing over $4 and the preserves) Your mother'd be ashamed of you."
      - "CASH: She would. She'd write."
    effects: {honor: -3, money_usd: 4, cover: 1}
```

### R05. `re_sign_my_hat`: Sign My Hat (Ch1+)
*A Tallgrass Boy, Dewitt Puckett (Orville's cousin, 17), steps into the road with a pistol and a hat.*
- **DEWITT:** "Hold it! This is a robbery! *(squinting)* Wait. You're Cash Calloway! Orville's gonna *die*. Sign my hat?"
- **CASH:** "Are you robbing me or meeting me?"
- **DEWITT:** "Can I do both?"
```choice
id: re_sign_my_hat.hat
prompt: "DEWITT: (holding out the hat and a pencil stub) Make it out to 'Dewitt, the Second-Best Puckett'."
witnesses: [companion]
options:
  - key: a
    label: "Sign it."
    line: "(CASH signs. Out of habit, in copperplate, with a flourish.)"
    reply:
      - "DEWITT: (staring at it) That's the prettiest writing I ever saw on a hat."
    effects: {cover: -2}
  - key: b
    label: "Sign it with a bullet."
    tag: rough
    line: "(CASH shoots a neat hole through the crown.)"
    reply:
      - "DEWITT: (putting a finger through it, ecstatic) ORVILLE'S GONNA DIE."
    effects: {cover: 2}
```

---

# BUTTERMILK VALLEY

### R06. `re_the_heir_on_a_barrel`: The Heir on a Barrel (Ch2+)
*Outside a Humble Pie tavern, a drunk man, Noah Kimbrell, is standing on a cider barrel.*
- **NOAH:** "I am Cornelius Harrowgate the Fourth! The heir! Bow before my... my... what do rich people have?"
- **CASH:** *(before he can stop himself)* "Accountants."
- **NOAH:** "BOW BEFORE MY ACCOUNTANTS!"
```choice
id: re_the_heir_on_a_barrel.noah
prompt: "(A small crowd is gathering. Noah is wobbling.)"
witnesses: [companion]
options:
  - key: a
    label: "Help him down. Coffee."
    tag: kind
    line: "CASH: Come down, Your Grace. Coffee."
    reply:
      - "NOAH: (allowing himself to be helped) You're very good at this. Have you handled heirs before?"
      - "CASH: One."
    effects: {honor: 1}
  - key: b
    label: "Bow."
    line: "(CASH bows. Perfectly. From the waist, heel turned, hat to the heart.)"
    reply:
      - "(The crowd, confused, starts bowing too. NOAH weeps.)"
      - "(If a gang member is present:) That's a real good bow, Cash. Where'd you learn a bow like that?"
    effects: {cover: -5}
```

### R07. `re_my_nephew`: My Nephew (Ch2+)
*A carriage stops. An old lady with a lorgnette, Mrs. Beatrix Cholmondeley-Rant, leans out.*
- **BEATRIX:** "Reginald! Reginald, you naughty boy, you've grown a *beard*. Get in. Your mother's beside herself."
- **CASH:** "I'm not Reginald, ma'am."
- **BEATRIX:** *(peering)* "No. Reginald has his father's chin. You have the Harrowgate chin. Which is worse."
```choice
id: re_my_nephew.chin
prompt: "BEATRIX: Well? Are you getting in or not?"
witnesses: [companion]
timer_s: 5
default: a
options:
  - key: a
    label: "\"Wrong man, ma'am.\""
    tag: deflect
    line: "CASH: Wrong man, ma'am. Wrong chin."
    reply:
      - "BEATRIX: (sitting back) Everybody's the wrong man these days. Drive on, Parks."
    effects: {}
  - key: b
    label: "Get in."
    tag: refined
    line: "(CASH gets in. The carriage smells of violets and dog.)"
    reply:
      - "(Two kilometres of gossip about the Harrowgate Harvest Ball. Beatrix gives him a lemon drop and drops him at a crossroads.)"
      - "BEATRIX: Give my love to your mother, whoever you are. She was a wonderful horsewoman. Before."
    effects: {cover: -10, flags_set: [beatrix_gossip]}
```
`beatrix_gossip`: unlocks one rumour about the Harvest Ball's guard rota (a small advantage in `ch2_harvest_ball`).

### R08. `re_apple_cart`: The Apple Cart (Ch2+)
*A runaway apple cart is careering downhill toward the Hall road. A farmer, Abel Grange, is running after it.*
- **ABEL:** "MY APPLES! MY WHOLE YEAR'S APPLES!"
```choice
id: re_apple_cart.cart
prompt: "(The cart is gathering speed. A bend and a ditch are coming.)"
witnesses: []
timer_s: 4
default: b
options:
  - key: a
    label: "Chase it down."
    tag: kind
    line: "(CASH spurs after it, gets alongside, and grabs the shaft.)"
    reply:
      - "(Short chase. The cart stops at the lip of the ditch. One apple rolls in.)"
      - "ABEL: (arriving, gasping) That one was a bad apple anyway."
    effects: {honor: 1}
  - key: b
    label: "Let it go."
    line: "(CASH watches the cart go into the ditch.)"
    reply:
      - "(Apples across the road for a kilometre. For one in-game day, Biscuit stops to eat one at every chance and won't be moved.)"
    effects: {}
```

### R09. `re_the_hunt_meet`: The Hunt Meet (Ch2+)
*Twenty riders in scarlet coats. The Master, Sir Montague Prowse, reins in beside Cash.*
- **MONTAGUE:** "You, sir! Have you seen the fox?"
`[HABIT CHECK: refined ("Gone away, Master. North covert, ten minutes since, running the wind.") / rough ("What fox?") | -5, witness companion]`
```choice
id: re_the_hunt_meet.fox
prompt: "MONTAGUE: (after the answer) You have a seat on a horse, sir. Will you ride with us?"
witnesses: [companion]
options:
  - key: a
    label: "Ride with the hunt."
    tag: refined
    line: "CASH: (touching his hat) Just to the first fence."
    reply:
      - "(A cross-country gallop with the field: three fences, a brook. CASH leaves at the first check, having led the field. MONTAGUE, behind: 'Who WAS that?')"
    effects: {cover: -5, flags_set: [rode_with_hunt]}
  - key: b
    label: "Send them the wrong way."
    tag: rough
    line: "CASH: Fox went south. Toward the swamp."
    reply:
      - "(The hunt thunders south. Somewhere north, a fox is having a lovely day.)"
    effects: {honor: 1}
```

### R10. `re_twenty_six_years`: Twenty-Six Years (Ch2+, once)
*A woman, Lorna Quill, sits in the road beside her horse, which has lain down and died of old age. No combat, no joke.*
- **LORNA:** "He was twenty-six. That's old, for a horse."
- **CASH:** "That's a long life."
- **LORNA:** "Long enough to carry me through all of it. Now I have to walk the rest."
```choice
id: re_twenty_six_years.lorna
prompt: "(LORNA is holding the bridle. She doesn't seem to know she is.)"
witnesses: []
options:
  - key: a
    label: "Help bury him."
    tag: kind
    line: "CASH: Let's not leave him in the road."
    reply:
      - "(Digging, quiet. Biscuit stands beside the grave without being asked. Afterward, Cash puts his forehead to Biscuit's for a long moment.)"
      - "CASH: (quietly, in French) Not yet. Not for a long time."
    effects: {honor: 2}
  - key: b
    label: "Ride her to town."
    tag: kind
    line: "CASH: Let me take you home, ma'am."
    reply:
      - "(Lorna rides behind him. She doesn't speak. At her gate she squeezes his shoulder once.)"
    effects: {honor: 2}
```

---

# THE WHISPERPINES

### R11. `re_timber`: Timber (Ch3+)
*A felled pine has come down across a skid road and pinned a logger, Anders Bråten, by the legs.*
- **ANDERS:** "Not broken. Just *stuck*. Very stuck. Could you lift a tree, please?"
```choice
id: re_timber.lift
prompt: "ANDERS: The horse could drag it, if she's not too fine for work."
witnesses: [companion]
options:
  - key: a
    label: "Biscuit drags it."
    tag: kind
    line: "CASH: (hitching the trunk) Ma chère. Pull."
    reply:
      - "(Biscuit pulls, offended but magnificent. ANDERS rolls free.)"
      - "ANDERS: She pulled like a draught horse and looked like a duchess doing it."
    effects: {honor: 2, cover: -2}
  - key: b
    label: "Lever it."
    line: "(CASH finds a pole and a stone and levers the trunk six inches.)"
    reply:
      - "ANDERS: (crawling out) Archimedes! My father used to say that. Never knew what it meant."
      - "CASH: (automatically) Give me a place to stand— (stops) It's a Swede thing."
    effects: {honor: 2, cover: -2}
```

### R12. `re_orphan_cub`: The Orphan Cub (Ch3+)
*A girl, Linnea Moe, 11, is sitting with a bear cub in her lap by a trapper's empty snare.*
- **LINNEA:** "His mother didn't come back. I'm going to keep him. I've called him Pastor."
- **CASH:** "He'll be the size of a wagon in two years."
- **LINNEA:** "Then I'll need a bigger wagon."
```choice
id: re_orphan_cub.pastor
prompt: "LINNEA: Will you help me get him home? He bites."
witnesses: []
options:
  - key: a
    label: "Take him to the ranger."
    tag: kind
    line: "CASH: There's a game warden at Splinter who raises cubs till they can go back. He'll let you visit."
    reply:
      - "LINNEA: (sniffing) Every Sunday?"
      - "CASH: Every Sunday."
    effects: {honor: 2}
  - key: b
    label: "Help her take him home."
    line: "CASH: Wrap him in your coat. Walk slowly. Don't tell your mother till he's asleep."
    reply:
      - "(Two weeks later, a newspaper item in the Splinter Ledger: GIRL'S BEAR EATS PORCH.)"
    effects: {}
```

### R13. `re_flume_rider`: The Flume Rider (Ch3+)
*A boy, Benny Hask, 13, is riding a log down the Splinter flume for a dare. He has lost his nerve halfway, at 40 km/h.*
- **BENNY:** *(going past, very fast)* "HELP! I DON'T WANT TO BE BRAVE ANYMORE!"
```choice
id: re_flume_rider.benny
prompt: "(The flume runs alongside the trail for 600 m before the drop.)"
witnesses: []
timer_s: 5
default: a
options:
  - key: a
    label: "Ride alongside and grab him."
    tag: kind
    line: "(CASH gallops along the flume trestle path and plucks Benny off the log by his collar.)"
    reply:
      - "BENNY: (dangling) Are you gonna tell my ma?"
      - "CASH: No. You are."
    effects: {honor: 2}
  - key: b
    label: "Shoot the log."
    line: "(CASH shoots the flume gate lever ahead of the log. The gate drops; the log stops; Benny doesn't.)"
    reply:
      - "(Benny lands in the catch-pond, unhurt, very wet.)"
      - "BENNY: (surfacing) AGAIN!"
    effects: {honor: 1}
```

### R14. `re_scrip_for_supper`: Scrip for Supper (Ch3+)
*Outside the Splinter company store, a mother, Ilse Varga, is counting company scrip in front of three children. It isn't enough.*
- **ILSE:** "Flour went up. Again. Company store's the only store. Company scrip's the only money. Company says that's freedom."
```choice
id: re_scrip_for_supper.ilse
prompt: "(The children are looking at the store window. There's a cake in it.)"
witnesses: [companion]
options:
  - key: a
    label: "Buy their week's groceries."
    tag: kind
    line: "(CASH buys flour, lard, beans and, after a moment, the cake.)"
    reply:
      - "ILSE: (not taking it yet) Why?"
      - "CASH: It's company money. They owe you."
      - "ILSE: (taking it) They do."
    effects: {honor: 2, money_usd: -6}
  - key: b
    label: "Rob the company store."
    tag: rough
    line: "CASH: Wait here. Count to a hundred."
    reply:
      - "(A quick in-and-out robbery of the company store; the clerk does not resist. 'I'm paid in scrip too.' Cash leaves the sack on Ilse's step.)"
    effects: {honor: 1, cover: 2}
```

### R15. `re_through_the_graveyard`: Through the Graveyard (Ch3+)
*Two H.T. surveyors, Rupert Oakley and Silas Fallow, are staking a spur line through a loggers' graveyard.*
- **OAKLEY:** "Company says the spur goes through here."
- **FALLOW:** "Through the *graveyard*?"
- **OAKLEY:** "Company says."
```choice
id: re_through_the_graveyard.stakes
prompt: "FALLOW: (to Cash) You think that's right, mister?"
witnesses: [companion]
options:
  - key: a
    label: "Move the stakes."
    tag: kind
    line: "(CASH pulls up the stakes and re-drives them in a neat curve round the graveyard fence.)"
    reply:
      - "OAKLEY: That's a perfectly good curve. Six-degree. Who taught you curves?"
      - "CASH: Cows. They go round things."
    effects: {honor: 2, cover: -2}
  - key: b
    label: "Scare them off."
    tag: rough
    line: "(CASH puts a round through Oakley's theodolite.)"
    reply:
      - "OAKLEY: That was COMPANY PROPERTY!"
      - "FALLOW: (already running) So's your neck, Rupert!"
    effects: {honor: 1, cover: 2}
```

---

# HOLLERHORN MOUNTAINS

### R16. `re_frostbitten_agent`: The Frostbitten Agent (Ch4+)
*A Plunkett agent, Agent Wilfred Plover, is half-buried in a drift, still holding a silver tray with an engraved invitation on it.*
- **PLOVER:** *(through blue lips)* "M-Mr. Harrowgate. You are c-cordially— *(teeth chattering)* —invited."
```choice
id: re_frostbitten_agent.plover
prompt: "PLOVER: I c-can't feel my... I can't feel my everything."
witnesses: []
options:
  - key: a
    label: "Dig him out. Warm him."
    tag: kind
    line: "(CASH digs him out, builds a fire, and wraps him in his own coat.)"
    reply:
      - "PLOVER: (thawing) Th-thank you. (He offers the invitation again.)"
      - "CASH: No, thank you."
      - "PLOVER: (writing it down with a frozen pencil) Declined. Very kindly."
    effects: {honor: 3, flags_set: [plover_saved]}
  - key: b
    label: "Take the invitation, leave."
    tag: cruel
    line: "(CASH takes the invitation and rides on.)"
    reply:
      - "(Another Plunkett team finds Plover an hour later. He's fine. He files a report that ends: 'Mr. Harrowgate accepted the invitation. Technically.')"
    effects: {honor: -2}
```
`plover_saved`: the next systemic Plunkett squad in the Hollerhorns leaves a thermos of cocoa where Cash camps. No note. (Rule 2: discretion.)

### R17. `re_mule_four`: Mule Four (Ch4+)
*A mule train of twelve, stuck on an icy switchback. The skinner, Dolly Rask, is pushing the lead mule.*
- **DOLLY:** "Forty pounds of dynamite on mule four, mister. Don't shoot near mule four."
```choice
id: re_mule_four.mules
prompt: "DOLLY: Lend a hand, or are you the sort that robs mule trains?"
witnesses: [companion]
options:
  - key: a
    label: "Help on the ice."
    tag: kind
    line: "CASH: Sand. Have you got sand? Throw it under the hooves."
    reply:
      - "(Traction minigame: guide 12 mules across the ice. Mule four slips and recovers. Nobody breathes.)"
      - "DOLLY: (handing over two sticks) For your trouble. From mule four. He won't miss them."
    effects: {honor: 2}
  - key: b
    label: "Take mule four."
    tag: rough
    line: "CASH: I'll be taking mule four."
    reply:
      - "DOLLY: (handing over the lead, unbothered) He bites."
      - "(Mule four becomes a temporary pack animal carrying dynamite. He bites.)"
      - "(If Goldie is the companion:) GOLDIE: (in love) Cash. CASH. A MULE OF DYNAMITE."
    effects: {honor: -2, cover: 3}
```

### R18. `re_snow_hermit`: The Snow Hermit (Ch4+)
*Smoke from a dugout in the snow. A hermit, Barnabas Teague, calls out.*
- **BARNABAS:** "Haven't talked to anybody in six years. You can sit. You don't have to talk."
- **CASH:** "I can talk."
- **BARNABAS:** "You look better at sitting."
```choice
id: re_snow_hermit.sit
prompt: "BARNABAS: Stew's on. It's marmot. Don't make a face."
witnesses: []
options:
  - key: a
    label: "Sit. Don't talk."
    tag: kind
    line: "(CASH sits by the fire. Neither man speaks for an hour. It is the most restful hour of Chapter 4.)"
    reply:
      - "BARNABAS: (at the end) Good talk."
    effects: {honor: 1, flags_set: [rested_well]}
  - key: b
    label: "Critique the stew."
    tag: refined
    line: "CASH: It wants juniper. And a bay leaf. And to not be marmot."
    reply:
      - "BARNABAS: (after a long pause) ...Six years. First person I see. And he's a *cook*."
    effects: {}
```
`rested_well`: full health and stamina, and the next Habit Check this chapter auto-succeeds as rough (Cash is too calm to be fussy).

### R19. `re_avalanche_dog`: The Avalanche Dog (Ch4+)
*A shaggy dog is barking at a fresh avalanche slope and digging. Under the snow, a voice: Ansel Krupp, a mail carrier.*
- **ANSEL:** *(muffled)* "Good dog. GOOD dog. Tell the man to dig HERE."
```choice
id: re_avalanche_dog.dig
prompt: "(The dog is digging at one spot. The slope above is groaning.)"
witnesses: []
timer_s: 6
default: a
options:
  - key: a
    label: "Dig where the dog digs."
    tag: kind
    line: "(CASH digs beside the dog.)"
    reply:
      - "(ANSEL comes out blue and grinning, the mailbag still on his shoulder.)"
      - "ANSEL: Three of these are for Pickaxe. One's for 'Master Cornelius, care of any post office'. Know him?"
      - "CASH: (taking it) I'll see he gets it."
    effects: {honor: 2, flags_set: [extra_honoria_letter]}
  - key: b
    label: "Wait for the slope to settle."
    line: "(CASH waits. The slope slides again, harmlessly, to one side.)"
    reply:
      - "(The dog digs Ansel out alone and looks at Cash with deep contempt.)"
    effects: {honor: -1}
```

### R20. `re_the_miners_choir`: The Miners' Choir (Ch4+)
*Outside a Pickaxe chapel, a miners' choir is rehearsing under choirmaster Emrys Bevan. The piece: a waltz. The Harrowgate Quadrille.*
- **EMRYS:** "From the top, gentlemen. *Sostenuto*. It's a christening waltz. Imagine a very rich baby."
`[HABIT CHECK: refined (hum along, correctly, including the bit everyone gets wrong) / rough (keep walking) | -2, witness companion]`
```choice
id: re_the_miners_choir.quadrille
prompt: "EMRYS: (turning) You know it! Nobody knows the third bar. Would you join us? We're a tenor short."
witnesses: [companion]
options:
  - key: a
    label: "Sing the third bar."
    tag: refined
    line: "(CASH sings it. It is the bar written for his christening. He sings it perfectly.)"
    reply:
      - "EMRYS: (with tears in his eyes) Duw. Where did you learn that?"
      - "CASH: My mother hummed it."
      - "(If a gang member is present:) That's the song you hum, Cash. That's the one."
    effects: {cover: -5, honor: 1}
  - key: b
    label: "\"Can't sing.\""
    tag: rough
    line: "CASH: Voice like a mule with a grievance, I'm told."
    reply:
      - "EMRYS: Mules are underrated tenors."
    effects: {cover: 1}
```

---

# THE SCORCH

### R21. `re_rattler`: Rattler (Ch5+)
*A young cowhand, Lonnie Frisch, sits on a rock clutching his ankle.*
- **LONNIE:** "Rattler got me! Am I gonna die? I never even been to Grand Terminus!"
- **CASH:** "You're not missing much."
```choice
id: re_rattler.lonnie
prompt: "LONNIE: Do something! Do something with your face less calm!"
witnesses: []
options:
  - key: a
    label: "Treat it."
    tag: kind
    line: "CASH: Hold still. Don't look. Think about Grand Terminus."
    reply:
      - "(Treat with a snakebite kit or the knife-and-tourniquet method. LONNIE lives.)"
      - "LONNIE: What's it like? Grand Terminus?"
      - "CASH: Loud. Everyone's late. The pastries are good."
    effects: {honor: 2}
  - key: b
    label: "Point him to town."
    line: "CASH: Doc's in Last Resort. Ride slow. Keep it below your heart."
    reply:
      - "LONNIE: (limping off) You coulda been nicer about it!"
    effects: {}
```

### R22. `re_water_seller`: The Water Seller (Ch5+)
*A man with a mule and two barrels, Zebulon Aske, at a dry crossroads.*
- **ZEBULON:** "Water! Pure as a preacher! Two dollars a canteen!"
- **CASH:** *(handing over two dollars without a flicker)* "Fill it."
- **ZEBULON:** *(staring at the money)* "Nobody's ever *paid* that. That's my opening price. You're supposed to say a nickel and look hurt."
```choice
id: re_water_seller.haggle
prompt: "ZEBULON: Do you want to try that again?"
witnesses: [companion]
options:
  - key: a
    label: "Haggle. Badly."
    tag: rough
    line: "CASH: (with enormous effort) ...A nickel. (He looks hurt. It's a very convincing hurt.)"
    reply:
      - "ZEBULON: (giving back the two dollars minus a nickel, approving) Now you're living."
    effects: {cover: 2}
  - key: b
    label: "Overpay. Keep going."
    tag: refined
    line: "CASH: Keep it. Fill the horse too."
    reply:
      - "ZEBULON: (filling Biscuit's nosebag) Mister, I don't know who you are, but you shouldn't be let out alone."
      - "(If a gang member is present:) Two dollars for WATER, Cash?"
    effects: {cover: -5, money_usd: -4}
```

### R23. `re_name_for_myself`: A Name for Myself (Ch5+)
*A young gunslinger, Rowan Petch, blocks the trail.*
- **ROWAN:** "You're Cash Calloway. I'm gonna be the man who beat Cash Calloway."
- **CASH:** "Wouldn't you rather be the man who had a nice afternoon?"
- **ROWAN:** "No."
```choice
id: re_name_for_myself.duel
prompt: "(ROWAN's hand is over his holster. It's shaking, very slightly.)"
witnesses: []
options:
  - key: a
    label: "Duel. Disarm him."
    tag: kind
    line: "(Duel. CASH shoots the pistol out of Rowan's hand.)"
    reply:
      - "ROWAN: (holding his stinging hand) ...Will you teach me that?"
      - "CASH: No. Go home."
    effects: {honor: 2}
  - key: b
    label: "Talk him down."
    line: "CASH: Here's the thing nobody tells you. You win, and the next boy comes for you. Every town. Forever. You want that?"
    reply:
      - "ROWAN: (after a while) ...My ma wants me to be a clerk."
      - "CASH: Be a clerk. Clerks run the world. I've met them."
    effects: {honor: 1}
  - key: c
    label: "Duel. Wound him."
    tag: cruel
    line: "(Duel. CASH puts one in Rowan's shoulder.)"
    reply:
      - "(ROWAN goes down, alive. He'll never draw with that arm again.)"
    effects: {honor: -2}
```

### R24. `re_spa_tourists_lost`: Lost in Bathrobes (Ch5+)
*Two Grand Terminus spa guests, Mrs. Adelaide Burrage and her husband, are lost in the desert in bathrobes and slippers, holding parasols.*
- **ADELAIDE:** "We were told it was a short walk to the Healing Rocks. That was yesterday. Is this the Healing Rocks?"
- **CASH:** "This is the desert, ma'am."
- **ADELAIDE:** "It's very *dry* for a spa."
```choice
id: re_spa_tourists_lost.rescue
prompt: "ADELAIDE: Could you take us back? We'll pay. We'll pay *anything*. Hubert is turning into a raisin."
witnesses: []
options:
  - key: a
    label: "Escort them back."
    tag: kind
    line: "CASH: Up on the horse, ma'am. Your husband walks beside."
    reply:
      - "(Escort to Last Resort: 6 km. Adelaide gossips about Grand Terminus society the whole way. Cash corrects one genealogy, silently, in his head, and it nearly kills him.)"
      - "ADELAIDE: (at the spa) You have such lovely manners for a ruffian."
    effects: {honor: 2, money_usd: 10}
  - key: b
    label: "Charge them first."
    tag: rough
    line: "CASH: Ten dollars. Each. In advance."
    reply:
      - "ADELAIDE: (paying instantly) Is that all? How very reasonable. Hubert, he's *reasonable*."
    effects: {money_usd: 20}
```
(Mr. Hubert Burrage does not speak. He nods, slowly, like a raisin.)

### R25. `re_the_map`: The Map (Ch5+, once)
*An old prospector, Jonah Steele, very near the end of a long life and at peace about it, sits under a mesquite.*
- **JONAH:** "Take it, son. *(holds out a hand-drawn map)* Silver. Never went back for it."
- **CASH:** "Why not?"
- **JONAH:** "Liked looking at the map more than I'd have liked the silver."
```choice
id: re_the_map.jonah
prompt: "JONAH: Sit a while, if you like. Sun's going down. Good one tonight."
witnesses: []
options:
  - key: a
    label: "Sit with him."
    tag: kind
    line: "(CASH sits. They watch the sunset over the mesas. Neither says anything until the stars.)"
    reply:
      - "JONAH: (at last) There. That's the good part. Now go get your silver."
    effects: {honor: 2, flags_set: [jonah_map]}
  - key: b
    label: "Take the map and go."
    line: "CASH: Thank you, sir."
    reply:
      - "JONAH: (closing his eyes, content) Go on, then."
    effects: {flags_set: [jonah_map]}
```
`jonah_map`: a treasure map (the silver is real: $150 cache in a canyon in the southern Scorch).

---

# MUDCAT BAYOU

### R26. `re_stuck_skiff`: The Stuck Skiff (Ch6+)
*A trapper, Remy Ancelet, is stuck on a mudbar in a skiff full of muskrat traps, poling uselessly.*
- **REMY:** "Tide's out. Tide's always out when I need it in. You got a rope?"
```choice
id: re_stuck_skiff.rope
prompt: "REMY: Throw it here. Mind the gators. Not that one. That one's Bartlett. He's fine."
witnesses: []
options:
  - key: a
    label: "Tow him off."
    tag: kind
    line: "(CASH throws the rope and tows the skiff off the bar with his own.)"
    reply:
      - "REMY: (free) You pole like a gondolier. You been to Venice?"
      - "CASH: (exiled, beyond caring) Twice."
    effects: {honor: 1}
  - key: b
    label: "Take his traps."
    tag: cruel
    line: "CASH: I'll take the traps for the rope."
    reply:
      - "REMY: (handing them over) Business is business. (He spits.) Even out here, eh."
    effects: {honor: -2, money_usd: 6}
```

### R27. `re_bitten_ironside`: Bitten (Ch6+)
*An Ironside man, Duff Garrow, alone, has been bitten by a cottonmouth. His rifle is in the water. He knows who Cash is.*
- **DUFF:** "You're him. Go on, then. Coldwell'd do it to you."
```choice
id: re_bitten_ironside.duff
prompt: "DUFF: (sweating, leg swelling) What're you waiting for?"
witnesses: []
options:
  - key: a
    label: "Treat the bite."
    tag: kind
    line: "CASH: Coldwell would. That's the difference."
    reply:
      - "(CASH treats the bite and hauls him to dry ground.)"
      - "DUFF: (when it's done, not looking at him) ...Coldwell's got men at Pirogue Point. Thursday. That's all I'm saying."
    effects: {honor: 3, flags_set: [dutch_tip]}
  - key: b
    label: "Leave him."
    line: "(CASH rides on.)"
    reply:
      - "(Behind him, DUFF starts to crawl toward the road. He'll probably make it.)"
    effects: {honor: -1}
```
`dutch_tip`: reveals one Ironside ambush on the Ch6 map before `ch6_stiltwater` (mission writers: removes one surprise squad).

### R28. `re_wherever_he_is`: Wherever He Is (Ch6+)
*A telegraph boy, Tad Mulvey, 12, is poling a pirogue through the swamp with a yellow envelope.*
- **TAD:** "Says 'TO MASTER CORNELIUS HARROWGATE, WHEREVER HE IS.' I been everywhere he is for three days. He's not anywhere."
- **CASH:** "...Here. Give it here."
- *Telegram:* "DARLING. HEARD ABOUT THE GANG. I AM SORRY. EAT SOMETHING HOT. STOP. DO NOT STOP. MOTHER."
```choice
id: re_wherever_he_is.tip
prompt: "TAD: Is there a reply? Reply's a nickel a word."
witnesses: []
options:
  - key: a
    label: "Reply: \"EATING. THANK YOU.\""
    tag: kind
    line: "CASH: 'Eating. Thank you.' Three words."
    reply:
      - "TAD: Fifteen cents."
      - "(CASH counts out three nickels. Correctly. Tad watches him do it like a man defusing a bomb.)"
    effects: {honor: 1, money_usd: -1, flags_set: [replied_mother_ch6]}
  - key: b
    label: "Tip him a dollar. No reply."
    line: "CASH: No reply. This is for you."
    reply:
      - "TAD: A DOLLAR? (beat) Who ARE you?"
      - "CASH: Nobody, wherever he is."
    effects: {money_usd: -1}
```

### R29. `re_resting_savagery`: Resting His Savagery (Ch6+)
*A riverbank stage. A showwoman, Ruby Fontaine, is wrestling a sleepy alligator for an audience of four.*
- **RUBY:** "Ladies and gentlemen, the FEROCIOUS BEAST OF THE BAYOU! *(The gator yawns.)* He's resting his savagery."
```choice
id: re_resting_savagery.volunteer
prompt: "RUBY: A volunteer! You, the tall sad one. Five cents if you last ten seconds."
witnesses: []
options:
  - key: a
    label: "Wrestle the gator."
    tag: rough
    line: "(CASH steps up. The gator looks at him. He looks at the gator.)"
    reply:
      - "(A 10-second hold minigame. The gator, roused for the first time in years, is very much awake. The crowd of four goes wild.)"
      - "RUBY: (handing over a nickel, thrilled) He hasn't done that in years! You must have *offended* him."
    effects: {money_usd: 0}
  - key: b
    label: "Politely decline."
    tag: refined
    line: "CASH: No, thank you, ma'am. He looks tired."
    reply:
      - "RUBY: (to the gator, softly) He's right. You are tired. (to the crowd) Show's over. The beast needs a nap."
    effects: {honor: 1}
```

### R30. `re_hymn_boat`: The Hymn Boat (Ch6+)
*A flatboat revival with a little organ. The preacher, Reverend Josiah Plum, waves Cash aboard. Then river pirates come out of the cypress.*
- **JOSIAH:** "Brother! Come aboard and be saved! Ah. And also, if you would, save *us*."
- *Barks:* **PIRATE:** "The organ! Take the organ!" / **JOSIAH** *(still playing)*: "Not the organ, brother. Over my body, and I'm a *large* man."
```choice
id: re_hymn_boat.after
prompt: "JOSIAH: (after the fight, organ intact) Brother. A hymn? You choose."
witnesses: []
options:
  - key: a
    label: "Choose a hymn."
    tag: refined
    line: "CASH: The old one. Number forty. The one they sing in the cathedral at Grand Terminus on Founder's Day."
    reply:
      - "JOSIAH: (looking at him over his spectacles) That's not a river hymn, brother. That's a *Harrowgate* hymn."
      - "CASH: It's still a good hymn."
      - "(Josiah plays it. On a flatboat organ it sounds better than it ever did in the cathedral.)"
    effects: {honor: 1}
  - key: b
    label: "\"Something loud.\""
    tag: rough
    line: "CASH: Something loud."
    reply:
      - "(Josiah plays something very loud. Birds leave. Cash, for a moment, is happy.)"
    effects: {honor: 1}
```

---

# THE GILDED DELTA

### R31. `re_lifted`: Lifted (Ch7+)
*In a crowd near Union Terminal, a street kid, Ollie Marrin, lifts Cash's wallet. Ten metres away, he opens it, finds nothing but a calling card, and reads it.*
- **OLLIE:** *(reading)* "'Cornelius P. Harrowgate the Fourth.' *(He looks up. Cash is standing over him.)* ...Did I just rob the *heir*?"
```choice
id: re_lifted.ollie
prompt: "OLLIE: There's no money in it, mister. You're the brokest rich man in the world."
witnesses: []
options:
  - key: a
    label: "Hire him."
    tag: kind
    line: "CASH: How'd you like a dollar a day to watch for grey coats?"
    reply:
      - "OLLIE: (pocketing the card, saluting) Grey coats. Done. And the dove-grey ones?"
      - "CASH: Those you can wave at."
    effects: {honor: 1, flags_set: [ollie_lookout]}
  - key: b
    label: "Take the card back."
    line: "CASH: The card. Please."
    reply:
      - "OLLIE: (handing it over) Shame. Could've sold it to the papers for a quarter."
      - "CASH: (pocketing it) That's all I'm worth?"
      - "OLLIE: Today."
    effects: {}
```
`ollie_lookout`: for the rest of Ch7, Ironside patrols within 150 m of Cash are marked on the minimap (Ollie's street kids).

### R32. `re_lost_delegate`: The Lost Delegate (Ch7+)
*A railroad delegate in a frock coat with a Convention badge, Mr. Bancroft Lyle of the Pacific & Gulf, is lost and late.*
- **BANCROFT:** "The Palace of Progress, sir? I'm a delegate. I've been walking in circles. Every street is named after a Harrowgate."
- **CASH:** "Left on Cornelius, right on the other Cornelius, straight down the third Cornelius."
```choice
id: re_lost_delegate.bancroft
prompt: "BANCROFT: You know the city very well. Are you a delegate too?"
witnesses: []
options:
  - key: a
    label: "\"Just a guide.\""
    line: "CASH: Just a guide, sir."
    reply:
      - "BANCROFT: (pressing a dollar on him) For your trouble. They say the Harrowgate heir won't turn up, you know. Nine to one."
      - "CASH: Take the bet."
      - "BANCROFT: Which way?"
      - "CASH: (walking off) Yes."
    effects: {money_usd: 1}
  - key: b
    label: "Ask about the vote."
    tag: refined
    line: "CASH: How's the Pacific & Gulf voting on the Harrowgate succession?"
    reply:
      - "BANCROFT: (surprised) With whoever turns up, frankly. Nobody likes Thaddeus. He seats people next to the Colonel on purpose."
    effects: {flags_set: [pacific_gulf_neutral]}
```

### R33. `re_sandwich_board`: The Sandwich Board (Ch7+)
*A man in a sandwich board, Wally Gorse, walks the Esplanade. Front: HAVE YOU SEEN THIS HEIR? Back: 9 TO 1 AGAINST, PETTIGREW'S.*
- **WALLY:** "Have you seen the heir, sir?"
- **CASH:** "Every morning."
- **WALLY:** "Lucky man. I've never seen him. I'm told he's handsome. *(He looks at the sketch on his board, then at Cash.)* Huh."
```choice
id: re_sandwich_board.wally
prompt: "WALLY: You'd make a good heir, sir. Ever thought of applying?"
witnesses: []
options:
  - key: a
    label: "Swap boards for an hour."
    tag: rough
    line: "CASH: Let me wear that a while. Go and get a sandwich."
    reply:
      - "(For one in-game hour, Cash walks the Esplanade in a sign that says HAVE YOU SEEN THIS HEIR? Ironside and lawmen ignore him entirely. Plunkett agents stop and stare and then, very slowly, applaud.)"
    effects: {flags_set: [wore_the_board]}
  - key: b
    label: "Buy him lunch."
    tag: kind
    line: "CASH: Take a break. Lunch is on me."
    reply:
      - "WALLY: (taking off the board) First lunch I've had sitting down since the Convention was announced."
    effects: {honor: 1, money_usd: -1}
```

### R34. `re_shade`: Shade (Ch7+)
*A hansom-cab horse has collapsed in the shafts on a hot street. The cabbie, Fergus Moyle, is about to use the whip.*
- **FERGUS:** "Get UP, you lazy—"
```choice
id: re_shade.horse
prompt: "(The horse is lathered and shaking. FERGUS raises the whip.)"
witnesses: []
timer_s: 4
default: a
options:
  - key: a
    label: "Stop the whip."
    tag: kind
    line: "(CASH catches Fergus's wrist.)"
    reply:
      - "CASH: She's not lazy. She's dry. Water, shade, and loosen the girth."
      - "(Horse-care minigame: water, unbuckle, sponge. The horse gets up.)"
      - "FERGUS: (shamed) Twelve hours a day. Same as me. Company rate."
      - "CASH: Then give her the shade you'd want."
    effects: {honor: 2}
  - key: b
    label: "Buy the horse."
    tag: refined
    line: "CASH: How much for her? All of it, cab and all."
    reply:
      - "FERGUS: (staring) Forty dollars?"
      - "(CASH pays. Then, not knowing what to do with a cab, gives it back to Fergus and keeps the horse. She's sent to Stiltwater / camp. Hob, later: 'Friend. Who's this lady? She's lovely. She's TIRED.')"
    effects: {honor: 2, money_usd: -40, flags_set: [bought_cab_horse]}
```

### R35. `re_picket_line`: The Picket Line (Ch7+)
*H.T. freight-yard workers on a picket line. A striker, Nora Callan, holds a sign: PAID ON FRIDAYS OR NOT AT ALL.*
- **NORA:** "Three Fridays now. Company says the money's 'tied up in Convention expenses'. A thousand-dollar seating chart and we can't get our wages."
```choice
id: re_picket_line.nora
prompt: "NORA: You going to cross the line, mister?"
witnesses: []
options:
  - key: a
    label: "Stand with them."
    tag: kind
    line: "(CASH takes a sign and stands on the line for an hour.)"
    reply:
      - "NORA: You've got a face like you're paying a debt."
      - "CASH: Something like that."
      - "(When Ironside come to break the line, CASH is still there. They take one look at him and leave. Nobody knows why.)"
    effects: {honor: 3, flags_set: [stood_the_line]}
  - key: b
    label: "Walk round it."
    line: "CASH: I'm not crossing. I'm going round."
    reply:
      - "NORA: Same thing to the company."
    effects: {}
```
`stood_the_line`: the freight-yard workers help in `ch7_union_terminal` (one switch thrown in Cash's favour; mission writers: optional).

---

# HICKORY HOLLOWS

### R36. `re_revenue_man`: The Revenue Man (Ch2+ free roam, or Epilogue)
*A federal revenue agent, Mr. Spencer Hurd, has a moonshiner's mule by the bridle and a jug as evidence.*
- **HURD:** "Mister, you're a witness. This is untaxed liquor."
- **MULE:** *(nothing; it's a mule)*
- **HURD:** "I've been in these hills a year. That's the first jug I've ever caught. It was on a mule. With no owner. I'm told that's *suspicious*."
```choice
id: re_revenue_man.hurd
prompt: "HURD: Will you sign as witness?"
witnesses: [companion]
options:
  - key: a
    label: "Sign. Fake name."
    tag: rough
    line: "(CASH signs 'A. Prussian'.)"
    reply:
      - "HURD: (reading it) Thank you, Mr. Prussian."
      - "(A day later, a jug appears on Cash's saddle, from the hills. A note: 'FOR MR PRUSSIAN, WHO SAW NOTHING.')"
    effects: {cover: 2}
  - key: b
    label: "Taste the evidence."
    tag: refined
    line: "CASH: May I? (He sips.) This isn't liquor. It's medicinal. Sorrow's Bend, Tuesday's run. Corn, a little rye. Ask any doctor."
    reply:
      - "HURD: (lost) ...Is it?"
      - "CASH: Very medicinal."
      - "(HURD lets the mule go. He is not sure what happened.)"
    effects: {cover: -5}
```

### R37. `re_jug_in_the_road`: A Jug in the Road (Ch2+ free roam, or Epilogue)
*A girl, Effie Lusk, 10, is sitting on a stump next to a jug, guarding it with a slingshot.*
- **EFFIE:** "This is my granny's jug. It fell off the wagon. If you take it, I'll put a rock in your eye. I've done it to a revenue man."
```choice
id: re_jug_in_the_road.effie
prompt: "EFFIE: Well? You a taker or a carrier?"
witnesses: []
options:
  - key: a
    label: "Carry it home for her."
    tag: kind
    line: "CASH: Carrier. Hop up. Point the way."
    reply:
      - "(Effie rides in front, slingshot ready, directing Cash with great authority. At the homestead, her granny gives Cash a cup from the jug.)"
      - "EFFIE: Don't sip it like a lady. Drink it like a man who's had a long day."
    effects: {honor: 1}
  - key: b
    label: "Take it."
    tag: cruel
    line: "CASH: Taker."
    reply:
      - "(A rock hits CASH in the forehead. A small, sharp, professional rock. The jug stays where it is.)"
      - "EFFIE: Told you."
    effects: {}
```

### R38. `re_coal_cough`: The Cough (Ch2+ free roam, or Epilogue; once)
*A boy, Davey Rees, 11, is sitting outside a coal-camp cabin coughing. His father is down the mine. He's a breaker boy: he picks slate from coal for 40 cents a day. No joke here.*
- **DAVEY:** "Doc says the dust. Company says it's a cold. Company has a lot of opinions about colds."
```choice
id: re_coal_cough.davey
prompt: "DAVEY: Can you take a letter to the doctor in Second Thoughts? It's free if she does it. Ma says."
witnesses: []
options:
  - key: a
    label: "Take him to the doctor."
    tag: kind
    line: "CASH: I'll take *you*. Get your coat."
    reply:
      - "(A ride to Dr. Whitlock's surgery, S46. She keeps him a week. He comes out still coughing, but less.)"
      - "DAVEY: (at the end) I'm going to be a doctor. Or a robber. Whichever lets you ride a horse like that."
    effects: {honor: 3}
  - key: b
    label: "Take the letter."
    line: "CASH: Give it here. I'll see she gets it."
    reply:
      - "(She does. She rides up the next day.)"
    effects: {honor: 1}
```

### R39. `re_banjo_duel`: The Banjo Duel (Ch2+ free roam, or Epilogue)
*On a porch, a banjo player, Clovis Mabry, is playing to nobody. He sees Cash and squints.*
- **CLOVIS:** "You've got a musician's hands. Don't deny it. Long fingers, soft as a christening. Play me something."
```choice
id: re_banjo_duel.clovis
prompt: "CLOVIS: (holding out a second banjo) One tune. Loser buys the jug."
witnesses: [companion]
options:
  - key: a
    label: "Play the Quadrille."
    tag: refined
    line: "(CASH has never played a banjo. He plays the Harrowgate Quadrille on it anyway, from memory, correctly, by working it out as he goes.)"
    reply:
      - "CLOVIS: (very quiet) ...That's a waltz. On a banjo. You made a banjo *waltz*."
      - "(If Amos or Absalom is the companion:) AMOS / ABSALOM: That's the tune he HUMS. That's the TUNE."
    effects: {cover: -5}
  - key: b
    label: "Lose on purpose."
    tag: rough
    line: "(CASH plays three chords badly and very loudly.)"
    reply:
      - "CLOVIS: (delighted) Worst I ever heard. You're buying."
    effects: {cover: 2, money_usd: -1}
```
(Rhythm minigame either way; the choice sets the style.)

### R40. `re_mail_order`: Mail Order (Ch2+ free roam, or Epilogue)
*At a crossroads, a nervous man in a new suit, Ephraim Toft, is holding flowers and waiting for the stage.*
- **EPHRAIM:** "My intended's on the stage. We've written for a year. I've never met her. The stage is four days late."
- **CASH:** "Why?"
- **EPHRAIM:** "Plunkett agents keep stopping it to check if the heir's on board. Every stage in the Territory. *(beat)* If I ever meet that heir, I'll— well, I'll be very cross."
```choice
id: re_mail_order.ephraim
prompt: "EPHRAIM: Do you think she'll still want me? After four days?"
witnesses: [companion]
options:
  - key: a
    label: "Wait with him."
    tag: kind
    line: "CASH: I'll wait with you."
    reply:
      - "(The stage arrives. A Plunkett agent steps down first, looks at Cash for one long second, and says: 'Clear. No heir aboard.' Then a woman with a carpetbag steps down. Ephraim drops the flowers. She picks them up.)"
    effects: {honor: 2}
  - key: b
    label: "Apologise for the heir."
    tag: half_truth
    line: "CASH: On behalf of the heir. I'm sorry. He's thoughtless."
    reply:
      - "EPHRAIM: (moved) That's very kind of you to say about a stranger."
      - "CASH: He's a stranger to me too, mostly."
    effects: {honor: 1}
```

---

# BONUS (canon recurring stranger)

### R41. `re_grisewood_on_leave`: Grisewood on Leave (Ch2+, once per chapter, any region)
*Canon (`characters.md`): Grisewood, the Harrowgate butler, takes annual leave and travels the Territory. He appears in random encounters, always impeccably dressed for the region, always delighted, always unable to stop himself.* No new id: `chr_grisewood`.

Regional variants (one plays per chapter):
- **Whisperpines:** in a tweed shooting suit, sitting on a stump, with a hamper. "Master Corn— Mister. Mister Person. I have brought a hamper. I didn't know where you'd be. I brought it to several stumps."
- **Hollerhorn:** at a snowbound inn, warming Cash's gloves on the stove before Cash arrives. "I took the liberty."
- **Scorch:** under a parasol at a dry well, with a pitcher of lemonade with ice in it. Nobody knows where the ice came from. Nobody asks.
- **Bayou:** in a rowboat, in full livery, rowing past with great dignity. "Good afternoon, sir. I am on holiday. I am not here."
- **Gilded Delta:** at a Grand Terminus tea room, already seated at Cash's table. "Your usual, sir. I assumed you'd still have a usual."
```choice
id: re_grisewood_on_leave.tea
prompt: "GRISEWOOD: (pouring) Lemon or milk, Master— Mister?"
witnesses: [companion]
timer_s: 6
default: a
options:
  - key: a
    label: "\"Lemon.\""
    tag: refined
    line: "CASH: Lemon, Grisewood. Thank you."
    reply:
      - "GRISEWOOD: (overjoyed that he remembered) Lemon. Of course. (Cash turns to check Biscuit. When he turns back, Grisewood is gone. The cup is still warm.)"
    effects: {cover: -10}
  - key: b
    label: "\"Never met you.\""
    tag: rough
    line: "CASH: (loudly, for the companion) Never seen this man in my life."
    reply:
      - "GRISEWOOD: (gravely) Quite right, sir. Nor I you. (He pours anyway. Lemon.)"
    effects: {cover: -2}
```
If Cash rides alone, no Cover cost. The tea fully restores health and stamina either way.

---

## Counts
- Random roadside encounters: **41** (R01 to R40, plus R41 bonus using a canon character).
- Per region: Big Lonesome 5, Buttermilk Valley 5, the Whisperpines 5, Hollerhorn 5, the Scorch 5, Mudcat Bayou 5, the Gilded Delta 5, Hickory Hollows 5, any region 1.
- Choice blocks: 41. Once-only encounters: 3 (R10, R25, R38), plus R41 once per chapter.
- New named speaking characters in this file: **42** (table below). Canon characters appearing: Grisewood (R41); Plunkett agents and Ironside men in R16, R27 and R40 are generic except Plover and Garrow.

## New characters (random encounters)

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_esau_tull` | Esau Tull | cattle drover | Big Lonesome, H.T. mainline | patient, fatalistic about cows | R01 |
| `chr_posy_haskins` | Posy Haskins | lemonade seller, 9 | Big Lonesome crossroads | breathless entrepreneur | R02 |
| `chr_arlo_speck` | Deputy Arlo Speck | deputy and amateur sketch artist | Big Lonesome, near Adequate | earnest, artistic, bad at police work | R03 |
| `chr_ruth_pemberton` | Ruth Pemberton | grandmother en route to a christening | Big Lonesome roads | brisk, judging, kind | R04 |
| `chr_walter_pemberton` | Walter Pemberton | Ruth's husband, 81 | Big Lonesome roads | dry, resigned | R04 |
| `chr_dewitt_puckett` | Dewitt Puckett | Tallgrass Boy, Orville's cousin, 17 | Big Lonesome | starstruck, robbing and fanboying at once | R05 |
| `chr_noah_kimbrell` | Noah Kimbrell | drunk who claims to be the heir | Humble Pie | grandiose, wobbly | R06 |
| `chr_beatrix_cholmondeley_rant` | Mrs. Beatrix Cholmondeley-Rant | old-money dowager with a lorgnette | Buttermilk Valley roads | imperious gossip | R07 |
| `chr_abel_grange` | Abel Grange | apple farmer | Buttermilk Valley | panicked, then philosophical | R08 |
| `chr_montague_prowse` | Sir Montague Prowse | Master of the Buttermilk Hunt | Buttermilk Valley | booming, hearty | R09 |
| `chr_lorna_quill` | Lorna Quill | widow whose old horse has died | Buttermilk Valley roads | quiet, plain | R10 |
| `chr_anders_braten` | Anders Bråten | logger pinned by a tree | Whisperpines skid roads | cheerful under pressure | R11 |
| `chr_linnea_moe` | Linnea Moe | girl with a bear cub, 11 | Whisperpines | stubborn, practical | R12 |
| `chr_benny_hask` | Benny Hask | flume-riding boy, 13 | Splinter flume | bravado collapsing loudly | R13 |
| `chr_ilse_varga` | Ilse Varga | logger's wife, mother of three | Splinter company store | tired, sharp | R14 |
| `chr_rupert_oakley` | Rupert Oakley | H.T. surveyor | Whisperpines | company man, by rote | R15 |
| `chr_silas_fallow` | Silas Fallow | H.T. surveyor's assistant | Whisperpines | uneasy conscience | R15 |
| `chr_wilfred_plover` | Agent Wilfred Plover | Plunkett agent, frostbitten | Hollerhorn passes | polite through chattering teeth | R16 |
| `chr_dolly_rask` | Dolly Rask | mule skinner | Hollerhorn switchbacks | unbothered, dry | R17 |
| `chr_barnabas_teague` | Barnabas Teague | snow hermit | Hollerhorn | silent, then wry | R18 |
| `chr_ansel_krupp` | Ansel Krupp | mail carrier, buried in an avalanche | Hollerhorn | muffled optimism | R19 |
| `chr_emrys_bevan` | Emrys Bevan | miners' choirmaster | Pickaxe chapel | musical, emotional, Welsh lilt | R20 |
| `chr_lonnie_frisch` | Lonnie Frisch | young cowhand, snakebitten | The Scorch | panicky, wistful | R21 |
| `chr_zebulon_aske` | Zebulon Aske | desert water seller | Scorch crossroads | huckster with a conscience | R22 |
| `chr_rowan_petch` | Rowan Petch | would-be gunslinger | Scorch trails | brittle bravado | R23 |
| `chr_adelaide_burrage` | Mrs. Adelaide Burrage | lost spa tourist | Scorch, near Last Resort | genteel, oblivious | R24 |
| `chr_jonah_steele` | Jonah Steele | dying prospector | Scorch, under a mesquite | serene | R25 |
| `chr_remy_ancelet` | Remy Ancelet | muskrat trapper | Mudcat Bayou | easy-going, fatalistic | R26 |
| `chr_duff_garrow` | Duff Garrow | Ironside rifleman, snakebitten | Mudcat Bayou | hard, then grudging | R27 |
| `chr_tad_mulvey` | Tad Mulvey | telegraph boy, 12 | Mudcat Bayou | exasperated professional | R28 |
| `chr_ruby_fontaine` | Ruby Fontaine | gator-show performer | Mudcat Bayou riverbank | showbiz, tender to her gator | R29 |
| `chr_josiah_plum` | Reverend Josiah Plum | flatboat revival preacher | Mudcat Bayou | big voice, bigger organ | R30 |
| `chr_ollie_marrin` | Ollie Marrin | street pickpocket, 12 | Grand Terminus, Union Terminal | quick, cynical, fair | R31 |
| `chr_bancroft_lyle` | Mr. Bancroft Lyle | Pacific & Gulf delegate | Grand Terminus | flustered, gossipy | R32 |
| `chr_wally_gorse` | Wally Gorse | sandwich-board man | Grand Terminus Esplanade | weary, friendly | R33 |
| `chr_fergus_moyle` | Fergus Moyle | hansom cabbie | Grand Terminus streets | overworked, ashamed | R34 |
| `chr_nora_callan` | Nora Callan | H.T. freight-yard striker | Grand Terminus freight yards | steady, unafraid | R35 |
| `chr_spencer_hurd` | Mr. Spencer Hurd | federal revenue agent | Hickory Hollows | bewildered officialdom | R36 |
| `chr_effie_lusk` | Effie Lusk | moonshiner's granddaughter, 10, slingshot | Hickory Hollows | fierce, bossy | R37 |
| `chr_davey_rees` | Davey Rees | breaker boy, 11 | Hickory Hollows coal camp | matter-of-fact, coughing | R38 |
| `chr_clovis_mabry` | Clovis Mabry | porch banjo player | Hickory Hollows | lazy drawl, sharp ear | R39 |
| `chr_ephraim_toft` | Ephraim Toft | waiting for a mail-order bride | Hickory Hollows crossroads | nervous, decent | R40 |
