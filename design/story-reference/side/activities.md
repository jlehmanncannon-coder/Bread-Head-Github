# OFF THE RAILS: Activities

Owner: side-content (story). Sits under `repo-canon/bible.md` (6.1 Cover, 6.2 honor, 6.4 Plunketted,
6.5 FOCUS) and `plot.md` (feature introductions). Systems and the minigame owners own rules, odds,
prices and upgrade stats; this file owns every word said at the table, the track, the river and the
counter.

## 0. The one rule of activities: Cash is too good at the wrong things

Every activity here has the same comic engine. Cash was raised to be excellent at gentlemen's pastimes
(cards, fencing, riding to hounds, shooting at a country house, fly-fishing on a private river, knowing
which fork). He is terrible at the frontier versions of the same things only when they involve money,
dirt, or knowing what a nickel is. So:

- **Winning too well near the gang costs Cover.** Each activity lists its *tell*: the moment where his
  skill looks like an upbringing. Writers: price them with bible 6.1 sizes (tiny -2, slip -5, big
  -10). Losing on purpose, convincingly, is roughing it (+1 to +3) and costs whatever was bet.
- **Money talk is a Cover hazard in every activity.** "Is that a lot?" (tiny -2, or slip -5 when the
  sum is large) is the house gag. Virgil's canon "We're four dollars short" has rubbed off on Cash:
  he says "I'm four dollars short" whenever he counts out a price, and only Virgil knows why that's funny.
- **After the reveal** (Chapter 5 on), the tells become *Trust* moments instead: the gang now watches
  him win and laughs. Post-reveal lines are marked **(after reveal)**.
- **Strangers don't count** for Cover unless a gang member is in earshot. Every activity can be played
  solo; the gang-present variants are listed where the gang can join.
- **Choice blocks** use ids `act_<activity>.<slug>`. Where a block says `witnesses: [table]` or
  `[party]`, systems substitute the ids of whichever gang members are present (empty when solo, so no
  Cover deltas fire).
- **Shopkeepers** whose names belong to the regional cast files (`cast/townsfolk-*.md`) are referred to
  here by shop. Their lines below are additional pooled lines for the shop; the cast file's named
  character speaks them.

---

## 1. Poker

### Where to play
| Table | Region | Stakes | Dealer / host | Notes |
|---|---|---|---|---|
| Camp table, Coyote Elbow (and every camp after) | all | pennies, matches, chores | Virgil (pre-Ch5); Pratt (after) | introduced in `ch1_penny_ante`; Cover's home ground |
| The Reasonable Saloon, Adequate | Big Lonesome | low | Elias Tubb | "It'll do" stakes |
| Applejack cider house tables, Humble Pie | Buttermilk Valley | low to medium | the cider house landlord | the table is a barrel |
| The Short Plank, Splinter | Whisperpines | scrip and dollars | the saloon's dealer | company scrip is accepted at 60 cents on the dollar; Cash's first-ever exchange-rate joke |
| The Last Candle, Pickaxe | Hollerhorn | medium | the saloon's dealer | played in coats; gloves allowed |
| The Grand Pump Room, Last Resort | the Scorch | high | spa croupiers | the old spa's card room; marble, sand in everything |
| Ophelia's raft, Mudcat Bayou | Mudcat Bayou | medium | Bottomfeeder dealers | Ophelia reads his tells (canon: "You got about nine") |
| The *Delta Dawdler* card salon | Mudcat Bayou to Grand Terminus | high | the riverboat's steward | Bounty 19's table (bounties-and-wanted.md) |
| The Railway Club card room, Grand Terminus | Gilded Delta | very high | club servants | members recognise him; Ch7 only |

### Cash's habits at the table (tells)
| Tell | When | Cover (gang at table) | Rescue line |
|---|---|---|---|
| Shuffles like a croupier: riffle, bridge, cascade | systemic, his deal | tiny -2 | "Learned off a riverboat man. He had three fingers. I've got all of mine; I'm showing off." (+5) |
| Doesn't know what a chip is worth | first hand each session | tiny -2 | "Is that a lot?" (it is the slip) / blame: "I've been robbing, not counting." (+5) |
| Calls the pot odds aloud, in fractions | when he's winning big | slip -5 | deflect: "Lettie taught me." **LETTIE:** "I did not." (0) |
| Says "I believe you're bluffing, old man" | when he catches a bluff | slip -5 | half_truth: "I read it in a book." **PRATT:** "Which book?" "...A book about bluffing." (+5) |
| Stacks his winnings in neat columns, by denomination, faces aligned | end of session | tiny -2 | rough: knocks them over (+1) |
| Folds a winning hand to let Pip win | any | +3 roughing it, -money | none needed |

### The camp table (gang barks during poker)
- **VIRGIL** (dealing, pre-Ch5): "Ante up. Matches are matches, money's money. Cash, a nickel is the big one with the buffalo... no. No, it isn't. Never mind. Put in what Hob puts in."
- **VIRGIL:** "You don't play like a farm boy."
- **VIRGIL:** *(watching him lose)* "You lost that on purpose." *(beat)* "Good. Do it again tomorrow, just as well." *(Cover 0; Virgil notes it. Flag `virgil_saw_lose`.)*
- **PRATT:** "*Alea iacta est.* That means I've got two pair."
- **PRATT** (dealing, after Ch5): "The Harrowgate heir has a full house. The Harrowgate heir always had a full house. That's the problem with the Harrowgate heir."
- **HOB:** "I don't know what beats what, friend, I just like being at the table."
- **HOB:** *(winning by accident)* "Is that good? It's got a lot of the same picture on it."
- **DEE:** "Deal me in. I'll lose. I like losing. It's the only time anybody gives me anything back."
- **RUFUS:** "Four aces! Four aces! I've got— oh. Oh, that's two aces and two of something else that looks like aces."
- **RUFUS:** *(drawing a royal flush, then the lantern falls on the cards)* "...Did anyone see it?"
- **PIP:** "Are we playing for keeps? Can I play for keeps? I've got a good rock."
- **LETTIE:** "He's bluffing. His left boot moved." **CASH:** "My boot doesn't— " **LETTIE:** "It did."
- **GOLDIE:** "If I lose, I'm putting a fuse under the table. Just a little one. For drama."
- **DEACON:** "Cards are the devil's prayer book." *(beat)* "Raise you two."
- **CORNY:** *(asleep, holding a full house)* "...we never nap..." **NELL:** *(taking his cards)* "He folds."
- **NELL:** "I'm not cheating. I'm just holding a few spare cards in case the deck runs out."
- **WICK:** "In 'forty-four I lost a whole stagecoach on a pair of sixes. Got it back the next day on a pair of fives. Never did find out what was in it."
- **HEN:** "I'll play one hand. I'll win it. Then I'll go." *(She does. She does. She goes.)*
- **AMOS / ABSALOM:** "Don't let him deal, he deals from the bottom." "I deal from the MIDDLE."
- **CAPTAIN:** *(watching, not playing)* "I don't play, children. I've lost everything I can bear to once already."

```choice
id: act_poker.big_pot
prompt: "VIRGIL: (pushing a pile of coins across) That's twelve dollars and forty, Cash. You in or out?"
witnesses: [table]
options:
  - key: a
    label: "\"Is that a lot?\""
    line: "CASH: Is that a lot?"
    reply:
      - "VIRGIL: (a long look) It's twelve dollars and forty cents."
      - "HOB: That's a lot, friend. That's a pair of boots."
    effects: {cover: -2}
  - key: b
    label: "Call. Win."
    tag: refined
    line: "CASH: Call. (lays down a straight flush, squared perfectly to the table edge)"
    reply:
      - "PRATT: Who squares their cards to the table edge?"
      - "CASH: I like things neat."
      - "PRATT: You live in a ditch."
    effects: {cover: -5, money_usd: 12.40}
  - key: c
    label: "Call. Lose, well."
    tag: rough
    line: "CASH: Call. (lays down a pair of threes, swears convincingly)"
    reply:
      - "VIRGIL: (raking it in) Pair of threes. Brave."
      - "DEE: Unlucky, sweetheart. Have some stew."
    effects: {cover: 3, money_usd: -12.40}
  - key: d
    label: "Fold and give Pip the pot."
    tag: kind
    condition: "present(chr_pip)"
    line: "CASH: I'm out. (slides his cards under Pip's, which are better than Pip knows)"
    reply:
      - "PIP: I WON? I won! I won twelve dollars! Hob, I won!"
      - "HOB: (to Cash, quietly) That was a kindness, friend."
    effects: {cover: 2, honor: 1, money_usd: -12.40, loyalty: {chr_pip: 2}}
```

### Saloon opponents (pooled archetype barks)
| Archetype | Join | Winning | Losing | Accusing |
|---|---|---|---|---|
| Old prospector | "Deal me in. I've got a nugget. It's mostly rock." | "Heh. Heh heh. Heh." | "Well. There goes the mule." | "Them cards got a smell to 'em." |
| Cattle buyer | "Five-dollar ante. I buy cows, I don't count pennies." | "Like buying a herd at a funeral." | "Should've bought cows." | "You're no drover. Drovers can't shuffle." |
| H.T. clerk | "Is this table... sanctioned?" | "Ha! Ha. Sorry. I'm not supposed to have fun." | "That's a week's wages. The company will want an explanation." | "I'll report you. To... someone." |
| Gambler in a brocade vest | "Gentlemen. Lady. Fresh deck, if you please." | "*(says nothing; stacks chips)*" | "The cards are a river, friend. Tonight it ran your way." | "I've played Grand Terminus. I know a club player when I see one." *(Cover -5 if gang at table)* |
| Logger | "Scrip or dollars?" | "Ha! Timber!" | "Don't tell the foreman." | "You've got soft hands for a man who works." *(Cover -2)* |
| Miner | "Shut the door, it's snowing in the pot." | "Hah! Hot coffee for everybody!" | "There goes my candle money." | "You play like a fella who's had heat all his life." |
| Riverboat widow | "I'll sit in. My late husband taught me. That's why he's late." | "Oh dear. Oh dear me. I appear to have won." | "Well, aren't you clever." | "You were *raised*, weren't you, dear? Not grown. *Raised*." *(Cover -5)* |
| Plunkett agent (off duty, any table, 3+ hats) | "May I? We're permitted cards on Thursdays." | "I'm so sorry, sir." | "Well played, sir. Do give my regards to your luck." | Never accuses. Pays exactly. Leaves a card under the last chip: *You are cordially invited to cash out.* |

### Recurring rival: "Professor" Thackeray Voyle (`chr_thackeray`)
A travelling card sharp who claims a chair in "the Mathematics of Chance" at a university nobody can
name. Turns up at a table once per region (systems). He cheats beautifully; he loses to Cash
gracefully; he cannot work out where Cash learned.
- **Ch1 (Adequate):** "A pleasure, sir. I am Professor Voyle. My field is probability. I have a chair. It's in my wagon."
- **Ch2 (Humble Pie):** "You again. You play like a man who learned at a club and forgot it at a campfire. Which club?"
- **Ch3 (Splinter):** "I've been thinking about your shuffle all summer. I've a theory. You won't like it."
- **Ch4 (Pickaxe):** "My theory: you were educated. Expensively. Am I warm?" *(Cover -5 if gang at table; blame: "Educated at a prison, Professor. Long sentences." +5.)*
- **Ch5 (Last Resort, after reveal):** "Harrowgate! I knew it. I had money on it. I had money on it with *myself*. I've won and lost at once."
- **Ch6 (*Delta Dawdler*):** "Madame Fauchon cheats with a teapot. I cheat with a theory. You cheat with breeding, which is the oldest method there is."
- **Ch7 (Railway Club):** "They let me in! As your guest! *(looking round)* Good Lord, the stakes. I could die here, happily, a pauper."
- **Losing to Cash (pooled):** "Splendid. Splendid! Teach me that. No. Don't. I'd stop enjoying it."
- **Caught cheating:** "Sir, I prefer to call it *applied probability*. Shall we split the difference? I applied it to you."

```choice
id: act_poker.voyle_cheat
prompt: "VOYLE: (a fifth ace slides from his cuff and lands, face up, on the felt) ...Ah. Well. That's embarrassing for the ace."
witnesses: [table]
options:
  - key: a
    label: "Laugh it off."
    line: "CASH: Keep your ace, Professor. Deal again. Honest this time."
    reply:
      - "VOYLE: Honest? (genuinely curious) How does that go?"
    effects: {honor: 1}
  - key: b
    label: "Take the pot and his cuff."
    tag: rough
    line: "CASH: The pot's mine. The ace is mine. The cuff's mine."
    reply:
      - "VOYLE: (rolling up his sleeve, handing over a hidden card-holder) Do take care of it. It's been in the family. Several families."
    effects: {money_usd: 30, flags_set: [voyle_holdout]}
  - key: c
    label: "Call the sheriff."
    line: "CASH: (standing) Sheriff!"
    reply:
      - "VOYLE: (already at the window) A pleasure as always, sir! Next region!"
      - "(He's gone. He leaves his hat. The hat has three more aces in the band.)"
    effects: {honor: 1, flags_set: [voyle_fled]}
```
**Reward:** `voyle_holdout` is a cosmetic and a once-per-session "cheat" option at any table (systems:
with Cover risk if caught near gang: Nell is impressed, everybody else isn't).

---

## 2. Dominoes

Dominoes ("bones", "the tiles") is the old-timers' game: played at Coyote Elbow by Old Wick and the
Captain on quiet nights, in the Last Resort Pump Room by retired prospectors, and at the Crawdad
Landing store porch every evening. It's a game of counting and patience, which Cash learned at
Harrowgate Hall from his grandmother's butler on wet afternoons. He's very good. He also *slaps* the
tiles down properly, which is the one thing that makes the old-timers love him.

### Who plays
| Table | Players | Style |
|---|---|---|
| Coyote Elbow and every camp | Old Wick, the Captain, sometimes Deacon | slow, silent, ten-minute turns; the Captain always plays the double-blank last |
| Last Resort, Grand Pump Room porch | retired prospectors ("the Porch Council") | they argue about the score, never the game |
| Crawdad Landing store porch | river men, Ophelia's Bottomfeeders off duty | fast; tiles slammed; the porch shakes |
| Second Thoughts courthouse steps (epilogue) | jurors on break | they keep changing their minds |

### Champion: Cordula "Double-Six" Merridew (`chr_cordula`)
Eighty-one, the undefeated dominoes champion of the Territory, travels with a felt-lined box of ivory
tiles and a folding stool. Appears at a different table each chapter. Beating her is a 5-match side
chain; she gets more delighted each time she loses.
- "Sit. Shuffle. Don't talk. The tiles hear you."
- "You count like a clerk and slap like a stevedore. Where on earth were you raised?"
- "Domino." *(She says it like a verdict.)*
- (on losing, first time) "Well! Well. Sixty years. Do that again."
- (on losing, fifth time) "I'm retiring. I'm giving you my box. Don't let Wick touch it. Wick plays the double-five early, like a heathen."
- (after the reveal) "Harrowgate. Of course. Your grandmother beat me in 'forty-nine. She cheated. I'll tell you how one day. Not today."

### Gang and table barks
- **WICK:** "Bones! Sit down, boy. I'll show you how they played it on the old cattle trail, when the trail was a mile wide and the cattle were wider."
- **WICK:** "In 'fifty-two I played a man for his saddle. He played me for my teeth. We both lost. Neither of us knew what game it was."
- **CAPTAIN:** "Dominoes is the only game where everyone can see your hand and you still lose. Like politics."
- **CAPTAIN:** *(playing the double-blank)* "Nothing and nothing. My favourite tile. It's honest."
- **DEACON:** "Twenty-eight tiles. Twenty-eight days in the month that matters." *(nobody knows what he means)*
- **PORCH COUNCIL MAN 1:** "That's fifteen." **PORCH COUNCIL MAN 2:** "That's twenty." **MAN 1:** "You can't count." **MAN 2:** "I can count, I just don't agree with it."
- **BOTTOMFEEDER:** *(slamming a tile so hard a cup jumps)* "DOMINO! Somebody catch the coffee!"

### Cover tells
- He counts the boneyard aloud in his head and says the remaining pips *before* anyone has played:
  slip -5. Rescue (blame): "Wick taught me." **WICK:** "I did! Did I? I did." (+5)
- He says "your play, sir" to Old Wick: tiny -2. Wick: "Sir? *SIR?* Hah! I like it. Do it again."
  (0 after the first time; Wick likes it.)

```choice
id: act_dominoes.cordula_final
prompt: "CORDULA: (one tile left each; she can't see his) Well? Sixty years. Are you going to end it?"
witnesses: [table]
options:
  - key: a
    label: "Play it. Domino."
    tag: refined
    line: "CASH: (slapping it down, the old way) Domino."
    reply:
      - "CORDULA: (very quietly, delighted) ...There it is. There's the slap. Somebody taught you right."
    effects: {cover: -2, money_usd: 25, flags_set: [cordula_beaten]}
  - key: b
    label: "Knock. Pretend you can't."
    tag: kind
    line: "CASH: (knocking on the table) Can't go."
    reply:
      - "CORDULA: (playing her last tile, looking at him) You could go. I saw your face. Never do that again, boy. Not to me."
      - "(She beats him. She's furious about it. She makes him play again tomorrow.)"
    effects: {honor: 1, flags_set: [cordula_insulted]}
```

---

## 3. "Mind Your Manners" (the etiquette knife game)

An original game for the Territory, not a borrowed one. The player's hand is laid flat on a table on
top of a **place setting drawn in charcoal**: outlines of the fish fork, dinner fork, salad fork,
soup spoon, dessert spoon, butter knife, dinner knife and the oyster fork. The caller calls a course;
the player must stab the gap between fingers *where that course's implement sits*, faster and faster.
Wrong gap: "faux pas" (a miss, a jeer, a forfeit). Finger: nobody's allowed to say.

Saloon toughs play it as a test of nerve; they don't know the place setting, so they learn it by rote
from the charcoal and still get it wrong. Cash knows it in his sleep. **That's the hazard.** He can
win this game blindfolded, and if the gang is watching he has to choose how well to win.

### How the call goes (caller's rhythm, speeds up each round)
> "SOUP... *(stab)* ...fish... *(stab)* ...SALAD... *(stab)* ...meat... *(stab)* ...cheese... *(stab)* ...DESSERT! *(stab)* ...and NAPKIN!"

"Napkin" is the trap call: the napkin isn't a gap; it's on the lap. The correct response is to not
stab at all and put your free hand in your lap. Only Cash and Brother Mercy ever get it right.

### Hosts
| Where | Host | Style |
|---|---|---|
| The Reasonable Saloon, Adequate; the Short Plank, Splinter; any rough saloon | **Clancy "Nine-Fingers" Merriwether** (`chr_clancy`), travelling champion of the rough version; has nine fingers and insists it isn't from this game | brawling, rapid, mispronounces every course |
| Wherever Brother Mercy is preaching | **Brother Mercy** (canon `chr_mercy`) runs "the Courses" as a ministry: a butter knife, no blades | ecstatic, holy, devastating for Cover |
| The Railway Club, Grand Terminus (Ch7) | club members after dinner, with real silver | bored, drunk, very good |

### Nine-Fingers' calls and barks
- "Lay your hand flat! Fingers spread! I'm calling the courses! You ready? You ain't."
- "SOOOOUP! ...FISH! ...SAL-ADD! ...MEAT! ...CHEESE, which nobody eats! ...PUDDIN'!"
- "Napkin! Hah! Got you! Everybody stabs on napkin! NOBODY knows where the napkin goes!"
- "That's a faux pas! A FOE PAH! Drink!"
- "Lost this one to a man in 'seventy-nine." *(holds up nine fingers)* "Not that. That was a door. Don't ask about the door."
- (Cash wins) "Who taught you where the fish fork lives? Nobody knows where the fish fork lives!"
- (Cash wins on the napkin call) "...He put his hand in his LAP. Boys, he put his hand in his lap. Is that... is that *right*?"
- (Ch7, after reveal, at the Railway Club) "They play it here? With REAL forks? With REAL fish?"

### Brother Mercy's "Courses"
- "Brethren! A fork is a prayer you hold! Let us *set the table*!"
- "Oyster fork! *Outside* the soup spoon, brother! Rejoice in the outside!"
- "Napkin, brethren! NAPKIN!" *(Cash's hand goes to his lap)* "...HALLELUJAH! At LAST! A SOUL WHO KNOWS THE NAPKIN!"
- (to the gang, if present) "Behold this outlaw! He knows where the fish knife *lives*! Who raised you, my son? Who RAISED you?" *(big slip -10 unless rescued)*

### Gang reactions (pre-reveal)
- **PRATT:** "Why do you know where the oyster fork goes? I don't know where the oyster fork goes, and I've read about oysters."
- **DEE:** "I put one fork on the table. One. You eat with it, you lick it, you give it back."
- **HOB:** *(flat hand on the charcoal, gently)* "I'd rather not stab near my fingers, friend. I use 'em for horses."
- **GOLDIE:** "Can I play it with dynamite? Same rules. You call 'napkin', I light it."
- **LETTIE:** "You never looked down. Not once. You looked at *me*."
- **RUFUS:** *(stabs his own hat)* "...I was aiming for the salad."
- **NELL:** "I'm not playing. I've seen him play cards. I'm not playing anything with him again."
- **(after reveal) NELL:** "Of course you know where the fork goes. You *own* the forks. Can I have one?"

```choice
id: act_manners.napkin
prompt: "NINE-FINGERS: (fast, fourth round, the saloon chanting) ...MEAT! ...CHEESE! ...DESSERT! ...NAPKIN!"
timer_s: 3
default: b
witnesses: [party]
options:
  - key: a
    label: "Hand in lap."
    tag: refined
    line: "(CASH lifts his hand off the table and places it, flat and correct, in his lap.)"
    reply:
      - "NINE-FINGERS: (staring) ...He's right. Is he right? Somebody tell me he's not right."
      - "PRATT: (if present) He's right. Why is he right?"
    effects: {cover: -5, money_usd: 10, flags_set: [manners_napkin]}
  - key: b
    label: "Stab the table."
    tag: rough
    line: "(CASH stabs where a napkin would be, if napkins were on tables.)"
    reply:
      - "NINE-FINGERS: FOE PAH! Everybody stabs on napkin! Drink!"
      - "(He drinks. The gang cheers. He's one of them.)"
    effects: {cover: 2}
  - key: c
    label: "Tuck the napkin into your collar."
    line: "(CASH grabs a bar rag, tucks it into his collar like a bib, and grins.)"
    reply:
      - "NINE-FINGERS: (after a long pause) ...That's not the rules. That should be the rules. Somebody write that down!"
      - "HOB: (if present, delighted) That's how my pa did it."
    effects: {cover: 1, money_usd: 5}
```
**Tournament reward:** beat Nine-Fingers in three regions to win his **Champion's Bowie**, a
cosmetic knife with nine notches on the handle. "One for every finger I didn't lose at this."

---

## 4. Horse racing

Biscuit is an Akhal-Teke with papers and a coat that shines like money. She is the fastest horse in
the Territory and she knows it. **Racing her is a Cover hazard:** winning by too much makes people
look at the horse, and looking at the horse means looking at the papers. Muddying her before a race
helps (bible: Cash muddies her to look cheap); it costs a little speed and all of her dignity.

### Tracks and events
| Race | Where | Chapter | Type | Caller |
|---|---|---|---|---|
| The County Dash | Adequate fairground | Ch1 | flat oval, 6 runners | **Rutherford Bellows** (`chr_rutherford`), fair announcer; megaphone; no inside voice |
| The Sweetbriar Cup | Sweetbriar Stud, Buttermilk Valley | Ch2 | turf, old money, top hats; *registered* horses only | **the Hon. Cecily Ormerod-Pryce** (`chr_cecily`), race steward; reads every horse's full registered name |
| The Skid Road Scramble | Splinter to Sawdust Hollow | Ch3 | point to point along log skid roads, jumps over felled timber | Rutherford Bellows (he follows the fair circuit) |
| The Frostbite Downhill | Pickaxe to the Brace Yourself pass road | Ch4 | downhill in snow, slides | a deputy with a flag who just shouts "GO" and then "OH NO" |
| The Gypsum Flats Salt Run | the Scorch, Gypsum Flats | Ch5 | straight line, 10 miles, salt flat | Mr. Sextus Mold, Last Resort (he's paid either way) |
| The Bayou Pirogue Race | Crawdad Landing | Ch6 | not horses: pirogues through the channels (boats, `ch6_crawdad_landing` mechanics) | the Landing's own caller (cast); the undefeated pirogue racer is in the south-east cast |
| The Exposition Derby | Grand Terminus, Exchange Park course | Ch7 | grand turf race during Convention week; bookmakers | Rutherford Bellows, at last on a grand stage; and the bookmakers of Exchange Street |

### Rutherford Bellows (caller) lines
- "LADIES AND GENTLEMEN AND COWHANDS! The County Dash! Six horses! Six riders! One winner! Five people who'll tell you the ground was soft!"
- "And they're OFF! Well, five of them are off. One's eating."
- "Leading on the rail it's Dandelion! Then Pickles! Then a GOLD horse I haven't got on my card! WHO entered the gold horse?"
- "The gold horse is pulling away! The gold horse is pulling away from the OTHER horses and from REALITY!"
- "Ladies and gentlemen, I've called races for nineteen years and I have never seen a horse look BORED while winning!"
- (Cash wins by a lot) "The winner is... the gold horse! Rider, what's her name?" **CASH:** "...Biscuit." **BELLOWS:** "BISCUIT! Ladies and gentlemen, the fastest horse in the Territory is called BISCUIT!"
- (Ch7, Exposition Derby) "Ladies and gentlemen of GRAND TERMINUS! I'm told the gold horse is entered under her REGISTERED name! I'm told it's... *(reading, slowing)* ...Harrowgate's... Imperial... Consequence." *(the crowd goes silent; then roars)*

### The Hon. Cecily Ormerod-Pryce (Sweetbriar Cup) lines
- "Runners and riders. Number one: *Sweetbriar's Gracious Afterthought*, ridden by the stable lad. Number two: *Lady Pennywhistle's Overdue Correspondence*, ridden by..."
- "Number seven. Entered as... 'Biscuit'?" *(she lowers her lorgnette)* "There's no registered horse called Biscuit." **CASH:** "She's very modest." **CECILY:** "She's an Akhal-Teke, young man, and I want to see her *papers*."
  - *(This is the race's Cover gate. The player can enter under the registered name, which wins the
    race with no questions and costs Cover -10 if any gang member reads the race card; or refuse and
    race as an "unregistered entrant" in the separate "Farmers' Plate".)*
- "And they're away. *(polite applause)* Oh, how vulgar, number seven is *trying*."
- (if Cash wins the Cup) "The Sweetbriar Cup is awarded to *Harrowgate's Imperial Consequence*, owned by... it says 'C. Calloway.' How very odd. How very, very odd."

### Rival riders
| Rival | Where | Line on start | Line on losing | Line on winning |
|---|---|---|---|---|
| **Orville Puckett** (canon, Tallgrass Boys) | Ch1 to 3 | "Race you, Cash Calloway! Loser gets robbed by the winner!" | "Aw! You're even faster than the stories! Sign my horse!" | "I BEAT CASH CALLOWAY! Somebody write it down! Somebody who can write!" |
| **Consolata "Dust Devil" Reyes** (`chr_consolata`), salt-flat racer, rides a grey mustang called Tuesday | Ch5 Salt Run | "Ten miles of salt and no shade. Hope your pretty horse can drink sweat." | "Your horse didn't even breathe hard. What IS she?" | "Tuesday, my love, we did it. Tuesday doesn't like gold." |
| **Clementine Ashbury** (canon) | Ch3 to 7, any race she appears at | "Cornelius! We raced at eleven. I won. You cried. Shall we?" | "You've been *practising*. On *dirt*. How dreadful. How delicious." | "Ha! Tell your mother I won. She'll be thrilled. She always liked me better." |
| **Sweetbriar jockeys** (generic) | Ch2 | "Mind the rail, cowboy." | "Who taught you to sit like that?" *(Cover -2 if gang hears)* | "Better luck at the Farmers' Plate." |

### Gang at the races (pre-reveal)
- **HOB:** "Look at her go. Look at her GO. Friend, that horse is wasted on robbery."
- **HOB:** "She's got bloodlines, Cash. I keep saying. Hob knows bloodlines."
- **VIRGIL:** "You've got the fastest horse in the Territory and you rob mail trains? Enter her. Every race. That's a living." *(seed: Virgil and money)*
- **LETTIE:** "She won by six lengths and you were holding her back. I saw your hands."
- **PIP:** "Can I ride her? Just once? Just round the ring? Just round half the ring?"
- **RUFUS:** *(bet on the other horse)* "I bet on Pickles. Nobody ever bets on Pickles. Now I know why."
- **TWINS:** "Bet you a dollar he wins." "I'm not betting against Cash's horse, I'm not stupid." "You're a LITTLE stupid."

```choice
id: act_racing.sweetbriar_entry
prompt: "CECILY: (lorgnette raised; Hob and Pip are beside Cash) Papers, young man. Or the Farmers' Plate."
witnesses: [party]
options:
  - key: a
    label: "Show the papers."
    tag: refined
    line: "CASH: (taking a folded document from the saddlebag) Her registered name is Harrowgate's Imperial Consequence."
    reply:
      - "CECILY: (reading; then looking at him for a long time) ...Of course it is. Number seven. Go and win."
      - "HOB: (very quiet) Friend, why've you got her papers?"
    effects: {cover: -10, flags_set: [sweetbriar_papers_shown]}
  - key: b
    label: "The Farmers' Plate."
    tag: rough
    line: "CASH: The Farmers' Plate. She's a farm horse."
    reply:
      - "CECILY: (looking at Biscuit, who is looking at her) She doesn't think so."
      - "(The Farmers' Plate is a mud race against plough horses. Biscuit wins by a furlong and sulks all evening.)"
    effects: {cover: 2, money_usd: 15}
  - key: c
    label: "Blame Hob's horse-trading."
    tag: blame
    line: "CASH: Hob traded for her papers. Hob trades for everything."
    reply:
      - "HOB: (beat; then, loyally) ...I trade for everything."
      - "CECILY: (dry) Then Mr. Hob has a very good eye. Number seven. Go."
    effects: {cover: 5, loyalty: {chr_hob: -1}}
```

### Betting (bookmakers)
At the Ch7 Exposition Derby (and at any race with a bookie stand), Cash can bet. The Grand Terminus
bookmakers are in the south-east cast and `ch7_odds_on` (where the city bets on the heir himself).
Pooled bookie lines for systems:
- "Gold horse is evens. Evens! I've never had a horse at evens. I've never WANTED a horse at evens."
- "Putting money on your own horse, sir? That's either confidence or fraud. I'm fine with either."
- "You want odds on the HEIR? The heir's at four to one to turn up at the Convention. Yourself, sir? Would you like a piece of yourself?" *(Ch7, after reveal; a joke for ch7_odds_on to echo)*
- Cash: "Is that a lot?" Bookie: "It's YOUR money, sir. Or it's your *family's* money. Either way it's a lot."

---

## 5. Shooting contests

Introduced by Lettie's bottle contest (`ch1_bottles_and_manners`). Cash shoots with **FOCUS**, which
is fencing composure (bible 6.5): side-on stance, elbow "a gentleman", Maître Fontcourt's voice in his
head. Shooting well costs no Cover. *Standing like a fencer* while shooting well in a contest, in front
of a crowd and the gang, is a tiny slip the first time each chapter: "Why do you stand sideways?"

### Events (any contest pulls from these)
| Event | Description | Caller's line | Cash's tell |
|---|---|---|---|
| **Bottles on a Fence** | six bottles, six shots, timed | "Six bottles! Six shots! Six reasons for the glazier to love you!" | shoots them in order of size, smallest first, "for elegance" |
| **The Tossed Coin** | a coin thrown in the air; hit it | "Whose coin is it? It's always whose coin is it." | can't tell which coin is a nickel; asks "is that a lot?" about the coin he's meant to shoot (tiny -2) |
| **Cards Edge-On** | split a playing card set edgewise at twenty paces | "Edge-on! You'll need a thin bullet and a thinner excuse!" | splits it, then reflexively checks which suit (the Ace of Spades; he's pleased) |
| **The Candle Snuff** | put out a candle flame without hitting the candle | "Snuff it! Don't shoot it! The candle's on loan from the church!" | none: he snuffs it and says "goodnight" to it, quietly |
| **The Hat Trick** | shoot a thrown hat three times before it lands | "Whose hat? Nobody's ever volunteered their hat twice." | throws his own hat with a flourish from the wrist (tiny -2; Pratt: "Why do you throw hats like a duke?") |
| **The Moving Rider** | hit targets from horseback at a gallop | "Riders up! Shoot the boards, not the judges!" | none: Biscuit makes it easy; that's the tell (gang: "That horse aims for you.") |
| **The Long Shot** | a bell on a far hill (Hollerhorn and Scorch only) | "Ring the bell! The bell's half a mile off! It's the sheriff's bell! He wants it back!" | adjusts for wind using a lick of a finger and an Old World phrase (tiny -2) |

### Contests by region
| Contest | Region | Chapter | Host |
|---|---|---|---|
| The Founders' Shoot, Adequate | Big Lonesome | Ch1 | **Sheriff Fitch** (canon), who amends the rules in pencil during the contest |
| The Harvest Fair gallery | Buttermilk Valley | Ch2 | the fair's shooting-gallery operator (north-west cast) |
| The Logrollers' Turkey Shoot | Whisperpines | Ch3 | the Short Plank's proprietor; prize is a turkey, alive, which follows the winner home |
| The Snowline Shoot | Hollerhorn | Ch4 | Pickaxe miners' committee; shooters wear mittens; "trigger mittens" are extra |
| The Heat Shimmer Open | the Scorch | Ch5 | the Last Resort spa management; targets wobble in the heat-haze (systems: aim sway) |
| The Exposition Marksmanship Cup | Grand Terminus | Ch7 | the Palace of Progress; brass targets on clockwork; Ironside officers compete (a Cover-free, tension-heavy contest) |

### Rival: Isolde "Deadeye" Strode (`chr_isolde`)
Travelling exhibition sharpshooter with a painted wagon ("ISOLDE STRODE: THE TERRITORY'S FINEST.
CHALLENGERS WELCOME. GLAZIERS ALERTED."). Enters every contest Cash enters from Ch2 on. She's
genuinely as good as he is; she's better with a rifle; he's better with a pistol and a bad mood.
- "Isolde Strode. I'll be winning today. You can have second. I'll sign it for you."
- "You stand like a fencer. I used to shoot with a fencer. He was very good until he wasn't."
- (Cash wins a round) "Hm. Lucky. Do it again. *(he does)* ...Hm. *Not* lucky."
- (she wins a round) "Don't feel bad. Everybody comes second to me. Some people come second very *beautifully*."
- (final, Ch7) "It's always you and me at the last target. One day we'll have to find out who's better without a crowd."
- (after the reveal) "Harrowgate! Your father bought my show in 'seventy-nine for a garden party. He clapped at the wrong times. You stand like him. You shoot nothing like him."

### Fitch's Founders' Shoot (Ch1)
- **FITCH:** "Ordinance twenty-two: contestants will not shoot the judges. That's me. Ordinance twenty-two-A: or the judges' hats."
- **FITCH:** *(pencilling)* "New rule. No shooting while humming."
- **FITCH:** "The prize is five dollars and a handshake. The handshake is from me. It's quite firm."
- **FITCH:** (Cash wins) "Five dollars and a handshake. *(shakes)* Soft hands. You moisturise? There's an ordinance about that. There isn't. There will be."

### Gang at contests
- **LETTIE:** "Six for six. You blinked between four and five. I'm not saying it to be nice."
- **LETTIE:** (if she's competing) "I'll beat you this time. Stand still while I do it."
- **GOLDIE:** "Could I enter with a stick of dynamite? It's ammunition. It's just very wide ammunition."
- **PIP:** *(slingshot)* "I hit the bottle! I hit it! It was the wrong bottle! I still hit it!"
- **RUFUS:** *(the bottle he shoots at falls off the fence before he fires)* "...That counts."
- **PRATT:** "*Sagittarius*. Means archer. Close enough."
- **VIRGIL:** "Win the purse, Cash. Don't win the crowd. Crowds remember faces."

```choice
id: act_shooting.final_target
prompt: "ISOLDE: (one target left, the crowd silent; Lettie watching from the rail) Your shot. Last bell on the hill. Don't hurry."
witnesses: [party]
options:
  - key: a
    label: "FOCUS. Side-on. Ring it."
    tag: refined
    line: "(CASH turns side-on, lifts the elbow, and the world slows. The bell rings half a mile away.)"
    reply:
      - "ISOLDE: (very quietly) Fencer."
      - "LETTIE: (from the rail) Why do you stand like that?"
    effects: {cover: -2, money_usd: 50, flags_set: [isolde_beaten]}
  - key: b
    label: "Square up, cowboy style. Ring it."
    tag: rough
    line: "(CASH squares up like a man who learned on fence posts. It costs him half a breath of aim. The bell rings anyway.)"
    reply:
      - "ISOLDE: Huh. Uglier than I expected. Just as good."
      - "LETTIE: That's more like it."
    effects: {cover: 2, money_usd: 50, flags_set: [isolde_beaten]}
  - key: c
    label: "Miss on purpose."
    line: "(CASH fires a hair wide.)"
    reply:
      - "ISOLDE: (not looking at the bell; looking at him) You missed on purpose. Why?"
      - "CASH: You've got a wagon to pay for."
      - "ISOLDE: (beat) Don't do that again. (beat) Thank you."
    effects: {honor: 2, money_usd: 10}
```

---

## 6. Fishing

Cash was taught fly-fishing on the Harrowgate trout stream by a ghillie, with a split-cane rod and a
box of hand-tied flies. Frontier fishing is a stick, a string and a worm. He's good at both, but he
*talks* like the first: "a dry fly", "the rise", "a tidy cast". Fishing alone is peaceful and free of
Cover; fishing with Hob or Pip or Corny is lovely and full of small slips.

### Mentor: Grandmother Juno Stillwell (`chr_juno`)
Ninety, sits on a bucket at a different river each chapter, has caught every legendary fish once and
put them all back. Gives the legendary-fish chain. Doesn't hold with fly rods.
- "Sit. Not there. The fish can see you there. There."
- "Fly rod? Huh. Pretty. Fish don't care about pretty. Fish care about *worm*."
- "You cast like you were taught by a man in a tweed hat who was paid to stand behind you." *(no Cover effect when solo)*
- "That one's not for keeping. That one's for *knowing*."
- (each legendary fish released) "Good. Now he knows you too."
- (after the reveal, Ch6 or 7) "Harrowgate. Hm. Your grandfather dammed my river in 'fifty-eight for a trout pond. Nice trout. Took me eleven years to get it back. Fish don't hold grudges. I do."

### Legendary fish (one per region)
| Fish | Water | Region | Juno's description | Catch line (Cash) |
|---|---|---|---|---|
| **Old Grumbletooth**, a giant channel catfish | Coyote Creek, under Coyote Bridge | Big Lonesome | "Older than the bridge. Ate the first bridge." | "Hello, old man. You've been here longer than the Territory." |
| **The Reverend**, a solemn black bass | the mill pond below Applejack Orchard | Buttermilk Valley | "Takes one bite a week. On Sundays." | "It's Sunday. I checked." |
| **Lady Silversides**, a huge rainbow trout | Whisper Lake | Whisperpines | "She's seen fishermen like you before. She's eaten their flies." | "...Beautiful. Sorry. Sorry, you're beautiful." *(puts her back without being told)* |
| **The Bishop**, a lake trout big as a canoe | the tarn above Frostbite Ridge, through the ice | Hollerhorn | "Through the ice. Patience. More patience. No, more." | "I've waited longer for a dessert course." *(tiny -2 if Hob is there)* |
| **Dry Bones**, a desert pupfish (tiny, ancient, the last one in its spring) | Last Resort's one natural spring | the Scorch | "It's the smallest legend. It's the oldest. Be gentle." | "...Oh. Oh, you're tiny. Go on. Go home." |
| **Mother Mudcat**, a monstrous alligator gar | the deep channel below Stiltwater | Mudcat Bayou | "She's got teeth like a picket fence and a temper like my sister." | "I'm going to need a bigger skiff. I'm going to need a bigger *Corny*." |
| **The Alderman**, an enormous carp in the Grand Terminus municipal fountain | Exchange Square fountain | Gilded Delta | "City fish. Fat on bread and wishes." | "There's a coin in his mouth. Is that a— is that a lot?" |

### Gang fishing lines
- **HOB:** "Fishing's just sitting with a reason, friend."
- **HOB:** *(watching Cash's cast)* "That's a pretty cast. Too pretty. Fish'll think you're showing off."
- **PIP:** "I caught one! It's a boot! It's a good boot, though!"
- **CORNY:** *(asleep with a rod in his hand; the rod bends double)* "...mm. Five more minutes."
- **WICK:** "In 'forty-one I caught a fish that told me the future. Said I'd catch it again. I never did. Lying fish."
- **DEE:** "Catch six. Not five. Six. Rufus eats two."
- **RUFUS:** *(his line tangles in a tree, then a bird, then his own hat)* "I'm fishing for compliments. Don't give me any, I'll drop 'em."
- **DEACON:** "Fishers of men. *(beat)* Fishers of catfish'll do."

### Cover tells
- He calls a fish "a fine specimen" or uses "the rise", "a dry fly", "a tidy cast": tiny -2. Rescue
  (blame): "Juno says that. The old woman on the bucket." (+5)
- He fillets a fish with the speed of a cook trained in a great house: slip -5 if Dee is watching.
  **DEE:** "Where'd you learn to do it *like that*?" Rescue (half_truth): "Worked a kitchen. Big one.
  Got fired for being too good." **DEE:** "...That's not a thing." (+5)

```choice
id: act_fishing.keep_or_release
prompt: "PIP: (Cash has landed Old Grumbletooth; Pip's eyes are enormous) That's the biggest fish in the world. We could eat for a WEEK!"
witnesses: [party]
options:
  - key: a
    label: "Keep him. Feed the camp."
    line: "CASH: A week, Pip. Get Dee."
    reply:
      - "DEE: (at camp, impressed despite herself) Now that's a fish."
      - "(Juno, at the bridge the next day, doesn't speak to him. She's not angry. She just won't speak.)"
    effects: {cover: 2, honor: -1, money_usd: 0, flags_set: [grumbletooth_eaten]}
  - key: b
    label: "Let him go."
    tag: kind
    line: "CASH: Some fish are for knowing, Pip. (lowers him back into the creek)"
    reply:
      - "PIP: (watching him go, quiet) ...Okay. That's better. That's better than eating him, isn't it."
      - "JUNO: (from her bucket) Good."
    effects: {honor: 2, loyalty: {chr_pip: 1}, flags_set: [grumbletooth_released]}
```

---

## 7. Hunting challenges

Hunting is introduced in `ch3_the_bear_facts` (Opaline wants a bear) and deepened by Hen in
`ch4_snow_tracks`. Hen reads tracks; Cash reads tracks like a man who rode to hounds, calling things
"quarry" and "the line", which Hen notices. Challenges come from **Elwood "Two-Hats" Malloy**
(`chr_elwood`), a fur trader who wears two hats in winter and one in summer and runs the Territory
Trappers' Ledger (a book of challenges with a prize for each page completed).

### Elwood Malloy lines
- "Two hats. Because one hat is a hat and two hats is a *plan*."
- "The Ledger's got ten pages. Every page is a job. Every job's a story. Every story's a lie when I tell it."
- "You skin like a man who's never had to. Which is to say, you skin very neatly. Too neatly."
- "Good pelt. Clean shot. I'll give you four dollars." **CASH:** "I'm four dollars short." **ELWOOD:** "You're not short, you're *getting* four. Are you all right?"
- (after the reveal) "Harrowgate? You hunted foxes in red coats with forty dogs. Here, you hunted a bear with a bad hat and a girl who reads snow. Which was better?" **CASH:** "This one." **ELWOOD:** "Correct answer. Have a hat."

### The Trappers' Ledger (10 challenges)
| # | Challenge | Region | Elwood's brief | Completion line |
|---|---|---|---|---|
| 1 | Track a pronghorn without startling it | Big Lonesome | "Get close enough to read its mind. Don't shoot. Just look." | "You got close? How close?" "It sneezed on me." |
| 2 | Bring back three rabbits, no gun (snares only) | Big Lonesome | "Snares. Quiet. Patience. The rabbit's smarter than you, so be *slower* than you." | "Three! Clean necks! Who taught you snares?" (if Hen: "I did." Elwood: "That explains it.") |
| 3 | Photograph-quality kill: a turkey with one shot, no damage to the tail feathers | Buttermilk Valley | "The milliners want the tail. The milliners always want the tail." | "Perfect fan. The milliner'll weep." |
| 4 | The bear, *properly* (after `ch3_the_bear_facts`) | Whisperpines | "Opaline's bear was a man in a coat. Bring me a real one. Or don't. I'd understand." | "...You came back. I didn't think you'd come back." |
| 5 | Follow a wolf pack for a day without being seen | Hollerhorn | "Hen says you can't. I say you can. Prove one of us wrong." | **HEN** (if present): "He did it. Don't tell him I said so." |
| 6 | A bighorn ram from the high crags | Hollerhorn | "Up. Then up again. Then shoot. Then *down*, carefully, or you're the next pelt." | "You climbed like a goat. A goat in a nice coat." |
| 7 | A rattlesnake, alive, in a sack, for the Last Resort spa's "Serpent Therapy" | the Scorch | "Don't ask what Serpent Therapy is. I asked. I'm still upset." | "Alive. In a sack. I'll take it from here. With a stick. A long one." |
| 8 | A cougar that's been taking Stiltwater's goats | Mudcat Bayou edge | "Not for the pelt. For the goats. Goats got feelings." | "The goats send their regards. Well. They're goats. They send noise." |
| 9 | The heron challenge: photograph a great blue heron with the dime novelist's camera (Opaline) | Mudcat Bayou | "Opaline wants a picture for her cover. Don't shoot it. With the *gun*. Shoot it with the *camera*." | **OPALINE:** "Magnificent! I'm putting it on the cover with you wrestling it!" |
| 10 | The White Elk of Frostbite Ridge: find it. Don't kill it. | Hollerhorn (Ch4 to Ep) | "Every trapper's seen its tracks. Nobody's seen it. If you see it, you tell nobody. That's the job." | "...You saw it. I can tell. Your face is different. Don't tell me. Don't tell anybody." |

```choice
id: act_hunting.white_elk
prompt: "(The White Elk stands in the snow at forty paces. It looks at Cash. The rifle is up.)"
options:
  - key: a
    label: "Lower the rifle."
    tag: kind
    line: "(CASH lowers the rifle. The elk watches him a long time, then walks into the trees.)"
    reply:
      - "CASH: (to nobody) ...Good morning."
    effects: {honor: 3, flags_set: [white_elk_seen]}
  - key: b
    label: "Take the shot."
    tag: cruel
    line: "(CASH fires.)"
    reply:
      - "(The pelt is worth $400. Elwood won't buy it. Nobody in Pickaxe will. Hen, if she hears, never hunts with him again.)"
      - "ELWOOD: Put that in your house, Harrowgate. Next to the foxes."
    effects: {honor: -10, money_usd: 0, flags_set: [white_elk_killed], loyalty: {chr_hen: -5}}
```

### Hen on hunting (pre-reveal, Cover)
- **HEN:** "You said 'quarry'. Nobody says 'quarry' unless they had a horn and a red coat."
  (slip -5; rescue, half_truth: "I read it in Opaline's book." **HEN:** "Opaline can't spell 'quarry'." +5)
- **HEN:** "You walk downwind without thinking. Somebody drilled that into you when you were small."
- **HEN:** "Good shot. Clean. *(beat)* You've done this with dogs."

---

## 8. Dr. Lucan Quell's Tonics

**Dr. Lucan Quell** (`chr_lucan`), purveyor of remedies. Not a doctor. Possibly not called Lucan. A
tall, serene man in a plum coat with a painted wagon: *DR. LUCAN QUELL'S REMARKABLE RESTORATIVES &
SUNDRY ASSURANCES. Established Yesterday, and Every Day Since.* He sells from his own wagon (which
moves region to region with the chapters) and through travelling salesmen (see the regional cast
files), who believe in the product more than he does. First appears in `cq_rufus_2` (companions.md),
where he sells Rufus the Guaranteed Fortune Set.

He never lies outright. He just phrases things. He is the Plunkett Agency's opposite: all pitch and no
punctuality.

### Quell's patter (pooled)
- "Ladies! Gentlemen! Undecided! Gather! Do you suffer from tiredness, sadness, or teeth?"
- "Each bottle is guaranteed. Guaranteed to *exist*, at minimum."
- "I make no claims. I make *suggestions* in a loud voice."
- "My tonics are made from the finest ingredients available at the time of mixing."
- "Side effects are effects. Effects are good. Ergo, side effects are good. That's logic. I'm a logician."
- "Don't drink it all at once. Unless you want to. Then do."
- "Am I a doctor? Sir, I have *doctored* things. That's the main thing doctors do."
- (to Cash, first meeting) "You, sir! You look like a man who has *had* a tonic. A real one. In a little glass. On a tray. Am I right?" *(tiny -2 if gang in earshot)*
- (to Cash, after the reveal) "Harrowgate! Your family's railway delivers my wagon wheels. Late. Always late. I'd like to complain. I'd like a tonic for complaining."
- (caught out) "Refund? Certainly. Less the bottle. The bottle is real."

### The 30 tonics
Effects are systems' to tune; the comic effect column is the story contract (barks, Cover, and
visible side effects). Prices in dollars.

| # | Tonic | Price | Effect | Pitch |
|---|---|---|---|---|
| 1 | **Remarkable Restorative** *(canon catalogue)* | 0.75 | restores a little health. Makes your teeth whistle for an hour (Cash's dialogue gets a whistle sound on every S). | "Cures nothing! Makes your teeth whistle! Seventy-five cents!" |
| 2 | **Vigour Tonic** *(canon catalogue)* | 1.00 | stamina boost. Temporary yodelling: Cash yodels in his next dialogue (tiny -2 if gang hear: "Where did you learn to yodel?") | "Side effects: yodelling. Main effects: also yodelling, but with *vigour*." |
| 3 | Quell's Tincture of Courage | 1.50 | brief damage resistance; Cash narrates his own actions aloud in the third person ("Cash advances!") | "For the timid! For the shy! For the man who needs to hear himself be brave!" |
| 4 | Essence of Early Night | 0.50 | sleep anywhere instantly; Corny drinks these like water | "Sleep like a baby! A baby who's been robbing trains!" |
| 5 | Old Wick's Patent Liniment (licensed from Wick, who's never been paid) | 0.90 | heals the horse; Biscuit glows slightly in the dark for a night | "Endorsed by a legend! A legend who wants royalties! Ignore him!" |
| 6 | Dr. Quell's Calming Draught | 1.25 | reduces aim sway; Cash speaks extremely slowly for a minute | "Slows the heart! Steadies the hand! Lengthens the sentences!" |
| 7 | Hair of the Prairie Dog | 0.60 | cures a hangover; Cash grows a moustache for one in-game day (counts as the false-moustache disguise, see bounties-and-wanted.md section 10) | "For the morning after! The morning after *that*, you'll have a moustache!" |
| 8 | Nerve-and-Sinew Bitters | 1.10 | stamina regen; tastes so bitter that the next three gang barks are about Cash's face | "Bitter? Life is bitter, sir. This is *concentrated* life." |
| 9 | Snake Oil (Genuine) | 2.00 | does nothing at all; the label is honest; Quell is proud of it | "This one's the real snake oil. From a real snake. He's fine. He volunteered." |
| 10 | Fragrant Gentleman Pomade | 0.80 | makes Cash smell like a ballroom; cancels mud's Cover bonus; Scrubbed-adjacent (-2 at camp) | "For the outlaw who wants to be smelled *before* he's seen!" |
| 11 | Essence of Mud (for the Discerning Fugitive) | 0.40 | instant "roughing it" look and smell; clears Scrubbed status | "Smell like you've been somewhere! Smell like you've been *everywhere*!" |
| 12 | Elixir of Eloquence | 1.75 | +persuasion for one dialogue; Cash speaks only in iambic pentameter for that dialogue (Cover -2 with Pratt: "Is that *poetry*? Are you doing *metre* at me?") | "Speak like a poet! Possibly too much like a poet!" |
| 13 | Quell's Reliable Purgative | 0.35 | cures poison; Cash must sprint to the nearest outhouse (timed objective, comic) | "Reliable! Ask anyone who's had it! From a distance!" |
| 14 | Heat-Beater Salts | 0.70 | temperature resistance (hot); Cash's sweat smells of peppermint | "For the Scorch! For the summer! For the man whose armpits are a battleground!" |
| 15 | Frost-Beater Syrup | 0.70 | temperature resistance (cold); Cash's breath steams in the shape of little clouds that last too long | "For the Hollerhorn! For the winter! For the man who wants to see his own thoughts!" |
| 16 | Gator-Be-Gone | 1.00 | alligators avoid you for an hour; so does everybody else | "Smells like something an alligator is afraid of. I've never found out what." |
| 17 | Lucky Draught | 1.50 | improves card luck slightly; Rufus can't drink it (it turns his tongue blue and does nothing) | "Luck in a bottle! Luck is mostly sugar, as it turns out!" |
| 18 | Tonic of Forgetting | 2.50 | removes one "suspicion" bark from the gang's pool for a day (systems: suppresses one Fraying-tier bark); also forgets where he left his horse | "Forget your troubles! Forget your debts! Forget, briefly, your own *name*!" |
| 19 | Quell's Revitalising Snuff | 0.30 | brief FOCUS refill; Cash sneezes on cue in the next cutscene | "Snort the future!" |
| 20 | Spirit of Hartshorn (for Fainting Ladies, Gentlemen and Bankers) | 0.60 | revives a knocked-out companion; they wake up shouting the last thing they were thinking | "Revives the faint! Revives the dead-tired! Does not revive the dead! Don't ask!" |
| 21 | Dr. Quell's Bear Grease Hair Restorer | 0.90 | cosmetic: thicker hair; bears follow Cash for a day | "Grows hair! Grows confidence! Grows a following, mostly of bears!" |
| 22 | Clear-Eye Drops | 0.85 | improves long-range aim; everything looks slightly pink for an hour | "See further! See clearer! See *pinker*!" |
| 23 | Cordial of Kindness | 1.00 | +1 honor on the next good deed; Cash says "bless you" to every animal he passes | "Be nicer! Effortlessly! Annoyingly!" |
| 24 | The Iron Constitution | 2.00 | large health boost; Cash clanks faintly when he walks for an hour (sound effect) | "Strong as iron! Slightly *made* of iron, for a while!" |
| 25 | Quell's Patent Voice Lowerer | 0.75 | Cash's voice drops an octave; useful for disguises; Hob thinks he's someone else | "Sound like a man of authority! Sound like a man who owns a *bass drum*!" |
| 26 | Essence of Gentility | 3.00 | social stealth bonus at Grand Terminus events; also a guaranteed Cover slip at camp (-5): it makes him *more* refined | "Pass for quality! Mix with the swells! Never, ever drink near your friends!" |
| 27 | Quell's Anti-Plunkett Powder | 1.25 | claims to repel detectives; Plunkett agents *are* briefly repelled, out of politeness, because it smells of lavender and they assume he's bathing | "Keep the bowler hats away! Works on bowler hats! Mostly the hats!" |
| 28 | Dr. Quell's Truth Serum | 2.00 | when given to a target, makes them tell the truth for one dialogue; when Cash drinks it by mistake, a Cover hazard: he answers the next gang question honestly unless the player picks fast (timed, 3 s) | "Truth in a bottle! Please don't drink it yourself! I did, once! Long story! True story!" |
| 29 | Guaranteed Fortune Set *(not a tonic; charms: rabbit's foot, horseshoe, four-leaf clover in a locket, a brass bell; see `cq_rufus_2`)* | 11.00 | none; the bell is real | "Or your money back, should misfortune occur within seven days!" |
| 30 | **Quell's Ultimate Panacea** (one bottle in the world; sold only after all other 29 are bought) | 25.00 | full restore of everything and a permanent +1 to max health; the label, read closely, says only *"Water. Very good water. From a spring. With my apologies and my thanks. — L.Q."* | "This one, sir, is the real thing. I've been saving it for a customer who'd earn it. That's you. That's sadly you." |

### Quell's chain (light, five beats across the game)
1. **Ch1 to 2:** first meeting; Cash buys a Restorative; whistling teeth at camp (`teeth_whistle`
   bark set: **PRATT:** "Your *teeth* are whistling." **CASH:** "It's a hymn.").
2. **Ch3:** `cq_rufus_2` (the Fortune Set; companions.md).
3. **Ch5, Last Resort:** Quell is the spa's last "medical consultant". He admits to Cash, over a
   bottle of Panacea he hasn't labelled yet, that he was a pharmacist's apprentice once, in a city he
   won't name, and the pharmacist sold real medicine to people who couldn't afford it, at prices they
   couldn't pay. "I sell water to people who can, at prices they can. It's the most honest thing I
   know how to do."
4. **Ch6:** Quell's wagon is in the bayou; he gives real quinine to the Stiltwater families at cost
   and tells everyone it's a tonic so they'll take it.
5. **Ep:** if Cash bought all 29, the Panacea; Quell's farewell: "You were my best customer, sir. My
   *only* customer, really, who knew exactly what he was buying."

```choice
id: act_tonics.panacea
prompt: "QUELL: (holding out the last bottle, unlabelled) Twenty-five dollars, sir. The Ultimate Panacea. Guaranteed."
options:
  - key: a
    label: "Pay."
    line: "CASH: (counting it out) ...I'm four dollars short."
    reply:
      - "QUELL: (smiling, taking twenty-one) Of course you are. Everybody who deserves it is."
    effects: {money_usd: -21, flags_set: [panacea_bought]}
  - key: b
    label: "\"What's really in it?\""
    line: "CASH: What's really in it, Doctor?"
    reply:
      - "QUELL: (beat) Read the label when I've gone."
      - "(He gives it to him for nothing. The label says: Water. Very good water.)"
    effects: {honor: 1, flags_set: [panacea_bought, panacea_asked]}
  - key: c
    label: "Buy it for someone else."
    tag: kind
    line: "CASH: Give it to the next person who can't afford the quinine."
    reply:
      - "QUELL: (putting the bottle away, very carefully) ...Sir, that's exactly what it's for. I never told anybody that."
    effects: {honor: 3, money_usd: -25, flags_set: [panacea_given]}
```

---

## 9. Gunsmiths

Gun upgrades are introduced in `ch1_fine_craftsmanship` (Ottilie Brandt finds the filed-off crest:
"Somebody filed the crest off this. Badly. With love.") and peak in `ch7_the_big_city` with the master
gunmaker **Isidore Quarrender**, who engraved Cash's revolver in 1884 for his twenty-first birthday
(ch7 mission cast). Between them, each region has a gunsmith whose name belongs to the regional cast
file. Every gunsmith reacts to the same three things: the revolver's quality, the crest, and how Cash
talks about the parts.

### Upgrade categories (story names; gunplay agent owns stats)
| Category | Story name at the counter | Tell |
|---|---|---|
| Barrel | "a longer barrel", "a rifled liner", "the target barrel" | Cash says "the bore" correctly; tiny -2 if Pip is with him |
| Sights | "sights", "a fine bead", "the express sight" | Cash asks for "a platinum line", which is what his father's guns had: slip -5 with gang; nobody on the frontier has heard of platinum lines |
| Grip | "walnut", "bone", "ivory", "pearl", "plain wood, wrapped" | picking pearl is a Cover slip at camp (-2: "Pearl? You?"), plain wrapped is +1 |
| Cylinder and action | "a smoother action", "a quick-spring", "the hair trigger" | none |
| Finish | "blued", "case-hardened", "nickel", "engraved" | engraving is the big one: see Ch7 |
| Engraving (tier 3 only) | scrolls, initials, a motto | putting the Harrowgate motto back is a choice in `ch7_the_big_city`; any motto chosen pre-reveal at a regional shop costs Cover -5 if gang sees it |

### Ottilie Brandt (canon), Brandt's Gunsmithing, Adequate
Shop sign (canon): "No drunks, no children, no 'shooting irons'."
- "Put it down. Slowly. Don't call it a shooting iron. I'll know."
- "You keep this gun like a man who was taught to and then forgot why."
- "Walnut grip? You've got the hands for walnut. Hob's got the hands for a shovel. I sell to everybody."
- "New sights. I filed them myself. Don't thank me, pay me."
- (Pip asks for a gun) "No children. *(Pip glares.)* ...You can hold a screwdriver. That's a start."
- (high honor) "I heard you gave the widows back the payroll. I'll do the barrel at cost. Don't spread it around."
- (low honor) "I'll fix it. I'll charge you for the fixing and for the reasons you need it fixed."
- (the crest, recurring once per chapter while the crest is still filed) "Still filed. Still badly. Still with love. You could let me fix it." **CASH:** "Not yet." **OTTILIE:** "Not yet's a start."
- (after the reveal) "Harrowgate. Hm. I knew it was money. I didn't know it was *the* money. Same gun. Same price."

### Isidore Quarrender (ch7 cast), master gunmaker, Grand Terminus
Additional pooled counter lines (his named scenes are in `ch7_the_big_city`):
- "Sit. Don't touch anything. Everything here is either loaded or temperamental. Sometimes both. Like a family."
- "I engraved this frame. 1884. I remember your hand on the counter. It was smaller and it shook less."
- "Upgrades? Young man, I don't *upgrade*. I *continue*."
- "Pearl grips are for men who never fire. Walnut is for men who do. Bone is for men who want you to ask."
- "Is that a lot? It's a Quarrender. It's exactly the right amount. It's always been exactly the right amount."

### Regional gunsmith counter lines (pooled per shop; cast files own the names)
| Shop | Region | Greeting | On the revolver | On the crest | On being paid |
|---|---|---|---|---|---|
| Thorley & Daughter, Humble Pie (engravers) | Buttermilk Valley | "Engraving, mending, scrolls. No mermaids." | "Somebody paid for this gun twice: once for the metal, once for the name." | "Filed. With a farrier's rasp. You can still see the stag's leg." *(Cover -2 if gang)* | "Pay the girl. I don't touch money, it tarnishes." |
| Splinter stock-maker and gunsmith | Whisperpines | "You want a stock? I make stocks. From the trees the company hasn't stolen yet." | "That's city walnut. You don't get city walnut out here. You get pine and regret." | "Filed? I'd have planed it. Neater." | "Real dollars. Company scrip I use to light the stove." |
| Brambilla Mountain Arms, Pickaxe | Hollerhorn | "Cold-weather oil! The only oil! Everything else freezes, like the heart of a tax man!" | "Beautiful. Beautiful! It sings! A gun should sing, not shout!" | "*Che peccato.* A crest is a song you're ashamed of. I understand." | "Twelve dollars, and you'll listen to me sing. No, you will." |
| Last Resort spa armoury (the old "gentlemen's shooting room" turned shop) | the Scorch | "The shooting room's closed. Has been since the water went. I sell what's left." | "This would have hung on the wall here, when there were walls worth hanging on." | "We had a lot of filed crests here once. Rich men losing at cards." | "Cash. *(beat)* Not you. I mean money." |
| Crawdad Landing gunsmith (works from a boat) | Mudcat Bayou | "Mind the step, it's water." | "You keep it dry. In the bayou. How? *How?*" | "Filed, and the damp's been at the filing. It's coming back, a little. The stag's coming back." | "I'll take eggs. Everybody pays in eggs here." |

```choice
id: act_gunsmith.crest
prompt: "OTTILIE: (Ch4 or later, Pip beside him, looking at the filed frame through her loupe) Last time I'll ask. You want this crest back, or do you want it gone for good?"
witnesses: [party]
options:
  - key: a
    label: "\"Gone for good.\""
    tag: rough
    line: "CASH: Gone. Grind it flat."
    reply:
      - "OTTILIE: (grinding; then, quieter) There. Now it's just a gun. That what you wanted?"
      - "CASH: That's what I wanted."
      - "PIP: (if present) What was on it?"
      - "CASH: A deer. A very pleased deer."
    effects: {cover: 3, flags_set: [crest_ground]}
  - key: b
    label: "\"Not yet.\""
    line: "CASH: Not yet."
    reply:
      - "OTTILIE: Not yet's a start. I'll be here."
    effects: {}
  - key: c
    label: "\"Put it back.\""
    tag: refined
    condition: "cover_tier <= fraying or revealed"
    line: "CASH: Put it back. Properly."
    reply:
      - "OTTILIE: (looking at him over the loupe a long time) ...That'll be a few days. And a few dollars. And you'll have to look at it."
      - "PIP: (if present) It's a DEER. With a CROWN. Cash, why's your gun got a deer with a crown?"
    effects: {cover: -10, flags_set: [crest_restored_early]}
```

---

## 10. Tailors

Clothing is a Cover instrument. Rough clothes help (+1 to +3 when changing into them at camp after a
slip); evening dress at camp is a big slip (-10, bible 6.1). Tailors are where Cash's body betrays him:
he stands for a fitting like a boy who's had a hundred, arms out at exactly the right angle, and every
tailor in the Territory notices.

### Sloane & Sons, Tailors, Grand Terminus (canon; ch7 cast)
Shop sign (canon): "Everything shows in the inseam." The firm (Erasmus Sloane and his sons) is in
`ch7_measured`; additional pooled counter lines here, for free-roam visits after that mission:
- "Arms out, sir. *(Cash's arms are already out.)* ...Of course they are."
- "Six years in a saddle. It shows in the inseam. Everything shows in the inseam."
- "We still have your measurements from the christening gown, sir. We've made allowances."
- "A trail coat? Certainly, sir. We'll make it look as though it's never seen a trail. No? You want it to look as though it HAS? *(a long pause)* ...We can do that. It will be the most expensive thing we've ever done."
- "Is that a lot, sir? It's Sloane & Sons. It's always been a lot. Your grandfather paid it in gold and your father paid it late."
- "We do disguises, sir. We call them *occasional dress*."

### Regional outfitters (pooled per shop; cast files own the names)
| Shop | Region | Greeting | During the fitting | On rough clothes | On evening dress |
|---|---|---|---|---|---|
| Haverty's General Store, Adequate (ready-made, from the catalogue) | Big Lonesome | "Page forty-one: trousers. Page forty-two: more trousers." | "You stand very still for a man buying ready-made." | "Canvas. Wears like iron. Smells like a tent. Bestseller." | "We've got one tail-coat. It's been in the window since the mayor's wedding. The mayor's divorced." |
| Humble Pie dressmaker and gentlemen's outfitter | Buttermilk Valley | "Harvest Ball season! Everybody wants to look like money!" | "Oh, you know how to be measured. Arms *exactly* there. Who taught you that?" *(tiny -2 if gang)* | "Farm clothes? Before the Ball? You'll be the only honest man in the room." | "That fit. *That fit.* Have you been to Sloane's?" *(slip -5 if gang)* |
| Splinter tailor (tin pants: canvas soaked in paraffin, stiff as boards) | Whisperpines | "Tin pants. They stand up on their own. You can leave them in the corner and they'll wait for you." | "You stand like the pants already." | "These *are* the rough clothes. There are no other clothes." | "In Splinter? Who'd see it? The trees?" |
| Pickaxe Outfitters (furs, mittens, trigger mittens) | Hollerhorn | "Cold? You're cold. I can see it. Buy the coat." | "Your shoulders were made by somebody expensive. Your coat wasn't. Let me fix that." | "Buffalo coat. Smells like buffalo. Warm like buffalo. Very popular with buffalo." | "Evening dress? Here? Somebody's getting married. *(beat)* Or buried." |
| Last Resort spa haberdashery (remainder stock from the boom years) | the Scorch | "Linen! Panamas! Parasols for gentlemen! Twenty years out of date and half price!" | "You have a *spa* posture, sir. You've *taken the waters*." *(tiny -2)* | "Dust-coat. Keeps the sun off and the Plunketts guessing." | "We have twelve evening suits from 1871. One of them will fit. They're all haunted." |
| Crawdad Landing slop shop (second-hand river clothes) | Mudcat Bayou | "Second-hand, third-hand, fourth if you count the gator." | "You're too clean for this shop. Here, sit in the mud for a minute." | "Oilskin. Smells like the river. *Is* the river, partly." | "We had a tail-coat. A man drowned in it. It's very good quality." |

### Disguise kits
Sold at tailors (and at Sloane's as "occasional dress"). Full reactions are in
bounties-and-wanted.md, section 10.
| Kit | Where | Tailor's line |
|---|---|---|
| False moustache | Haverty's, Humble Pie, Sloane's | "Moustaches! Walrus, handlebar, pencil, or 'distinguished'? You're a 'distinguished'. You can't help it." |
| Eyepatch | any | "Left or right? Choose carefully. Men forget, and then they're wearing it on the wrong eye at the bank." |
| Sheepherder's smock and crook | Humble Pie | "Comes with a sheep smell. No extra charge." |
| Preacher's collar | Humble Pie, Last Resort | "I don't ask. I just sell collars." |
| Mourning veil | Humble Pie, Sloane's | "For widows, widowers, and people in a hurry." |
| Plunkett grey coat and bowler (counterfeit) | Crawdad Landing, Sloane's (under the counter) | "This is not a Plunkett coat. It's a grey coat. The pin's extra." |
| Ironside grey coat (counterfeit) | Last Resort | "Iron badge is tin. Nobody looks closely at Ironside. They're scared to." |
| Muddy farmhand | Splinter, Pickaxe | "Pre-muddied. Saves time." |

```choice
id: act_tailor.fitting
prompt: "OUTFITTER (Humble Pie): (tape measure out; Pratt is in the shop, idly reading a pattern book) Arms out, please, sir."
witnesses: [party]
options:
  - key: a
    label: "Arms out, perfectly."
    tag: refined
    line: "(CASH lifts his arms to precisely the angle he's held for fittings since he was four, chin up, weight even.)"
    reply:
      - "OUTFITTER: Oh! Oh, you've done this. Hundreds of times."
      - "PRATT: (lowering the book) Hundreds?"
    effects: {cover: -5}
  - key: b
    label: "Flap about."
    tag: rough
    line: "(CASH sticks his arms out like a scarecrow, then scratches, then drops one.)"
    reply:
      - "OUTFITTER: (sighing) Like measuring a windmill."
      - "PRATT: (back to his book) Typical."
    effects: {cover: 2}
  - key: c
    label: "Ask Pratt to be measured first."
    tag: deflect
    line: "CASH: Do him first. He's got the important engagement."
    reply:
      - "PRATT: (delighted, already standing) I do, rather. A reading. Of my own work. To a mule."
      - "(The outfitter measures Pratt for twenty minutes. Pratt is very happy. Nobody watches Cash.)"
    effects: {cover: 1, loyalty: {chr_pratt: 1}}
```

---

## 11. Barbers and baths

The barber's chair is the most dangerous seat in the Territory for Cash. He tilts his head at exactly
the angle a valet would want. He tips. He says "a little off the back, and leave the sideburns" in an
accent that slips. And a bath in a barbershop (rather than a river or trough) makes him **Scrubbed**
(bible 6.4) just as surely as being Plunketted: he comes out smelling of bay rum and French soap.

**The barbershop rule (systems):** a barbershop bath grants Scrubbed for the rest of the day. River,
creek and trough baths clear it. Shaves and haircuts are cosmetic, with one Cover tell each.

### Adequate Barber & Bath (canon sign: "Hot Baths 25¢. Very Hot Baths 30¢. Agency Not Responsible.")
Pooled lines for the barber and bath attendant (named in the north-west cast):
- **BARBER:** "Shave and a haircut? Or shave, haircut, and the gossip? The gossip's free. The gossip's *better*."
- **BARBER:** "Head back. Bit more. ...Lord, you lie back like a man who's had a valet."
- **BARBER:** "You've got a crown on your head. No, I mean the hair. A double crown. Means you'll be lucky or a duke."
- **BARBER:** "Bay rum or plain? Bay rum's ten cents extra and makes your horse suspicious."
- **ATTENDANT:** "Hot or very hot?" **CASH:** "Very hot." **ATTENDANT:** "*Very* very, or just very?" **CASH:** "...As hot as you can make it." **ATTENDANT:** "Nobody's ever said that. I'll need more buckets."
- **ATTENDANT:** "The agency's paid for your bath, sir. In advance. For the year. *(beat)* That's what the sign means."
- **ATTENDANT** (after the reveal): "The agency's stopped paying for your baths. Your mother has started."

### Regional barbers (pooled per shop; cast files own the names)
| Barbershop | Region | Greeting | Cover tell line | Bath line |
|---|---|---|---|---|
| Splinter barber and bath-keeper (pine-tar soap) | Whisperpines | "Pine-tar soap. Cleans you, kills lice, makes you smell like a fence." | "You've had your hair cut in a city. It grows out in a city way." *(tiny -2)* | "Pine-tar bath clears Scrubbed: you smell of tar, not money. (A Splinter bath is the only barbershop bath in the game that *doesn't* Scrub him.)" |
| Pickaxe barber and dentist | Hollerhorn | "Haircut, shave, or tooth? I do all three. Not at once. Usually." | "Lovely teeth. Who did your teeth? Nobody out here has teeth like that." *(slip -5 with gang)* | "Bath's in the hot spring out back. Bring a friend for warmth. Or a dog." |
| Last Resort barber and dentist (south-east cast) | the Scorch | "Shave first, then the tooth, so you're too relaxed to run." | "Your tip's too big. Nobody tips like that. Are you sick?" | "Spa bath, sir! From the *last* spring! It's mostly sand now. Very exfoliating." |
| Crawdad Landing barber (south-east cast) | Mudcat Bayou | "Sit, sit! I talk, I scrape, I talk!" | "You sit like a gentleman in a chair. Most men out here sit like the chair owes them money." | "Bath's the river. I give you soap. The gators give you motivation." |
| Grand Terminus barbers (Cathedral Square, Merchants' Quarter) | Gilded Delta | "Hot towel, sir? Cold towel? Club towel? We do the Railway Club's towels." | "Your usual, sir? ...Forgive me. I thought you were someone. You look like someone." *(after the reveal: "Your usual, Mr. Harrowgate.")* | "Marble bath, sir. With a newspaper and a man to turn the pages." |
| Second Thoughts barber (south-east cast; epilogue) | Hickory Hollows | "Short? Long? Short. No. Long. Hm. Medium." | "On reflection, you've been here before. On further reflection, you haven't." | "Bath? On reflection, yes." |

### Cash in the chair (pooled; his lines)
- "A little off the back. Leave the sideburns. *(beat)* ...And whatever you'd do to a cowboy."
- "No bay rum. No, I'll smell. I'll smell like... like a nice person."
- "Is that a lot? For a shave? *(beat)* It's ten cents. I know it's ten cents. I'm making a joke."
- *(relaxing completely under the hot towel)* "...Mm. Mm, Pomfrey, the left side—" *(stops)*. *(If any gang member is in the shop: slip -5. Rescue, blame: "Pomfrey's my horse." "Your horse is called Biscuit." "My OTHER horse." +5, and Hob will ask about the other horse for a week.)*

### Gang in the barbershop
- **HOB:** "I just get the beard trimmed, friend. The horses like it short."
- **RUFUS:** *(the barber's razor slips; Rufus is fine; the barber faints)* "...Is he all right?"
- **DEACON:** "Shave me, brother. Not too close. A man should keep some of his sins on his face."
- **PIP:** "Can I get a shave? I've got a hair. Look. There. *There.* You're not looking."
- **GOLDIE:** "Don't light anything near me, I've got powder in my hair." **BARBER:** "...Gunpowder?" **GOLDIE:** "Face powder. Also gunpowder."
- **WICK:** "In 'thirty-eight I got a shave from the best barber in the Territory. He's dead now. So's the Territory, the way it was."
- **LETTIE** (waiting outside): "You smell like a widow's parlour. Roll in something."

---

## 12. The camp upgrade ledger

Camp upgrades are bought from the gang's common fund. The fund is the **ledger**: Virgil keeps it
until he leaves (Chapter 5); after that, **Dee** keeps the money and **Pratt** keeps the book (they
argue). Each upgrade has a ledger entry written in the keeper's voice, a line when it's bought, and a
Cover note where the purchase itself is a tell. Prices are systems'; the ledger entries are the story
contract and appear in the UI as handwritten lines.

### Keepers and their voices
- **Virgil (Ch1 to 5):** exact, aggrieved, every entry ends with a deduction. Each entry carries a
  hidden 4% "rounding" that systems can surface after the betrayal as `virgil_skim_total`.
- **Dee (Ch5 on, money):** "We have what we have. We spend it on stew."
- **Pratt (Ch5 on, book):** Latin headings, footnotes, a margin doodle of a mule.
- **The Captain** signs every page at the end of a chapter with "Step ___" and the number.

### Upgrades
| # | Upgrade | Camp(s) | Virgil's entry (pre-Ch5) | Pratt and Dee's entry (Ch5 on) | Purchase line | Cover note |
|---|---|---|---|---|---|---|
| 1 | Bigger stew pot | all | "Pot, iron, larger. $4. Less the old pot (sold to Haverty, $0.40). Net $3.60. Rufus eats too much." | "*Olla maior.* A bigger pot. Dee says it's a smaller pot that's been to school." | **DEE:** "Now I can make more of the same stew. That's progress." | none |
| 2 | Medicine chest | all | "Medicine chest. $8. Contents: bandages, iodine, a saw. I asked about the saw. I was told not to ask about the saw." | "*Arca medica.* Pip has labelled every bottle with drawings." | **HOB:** "Good. I'll stop using whiskey on the horses. Some of the whiskey on the horses." | none |
| 3 | Ammunition crate | all | "Ammunition, bulk. $12. Bulk is cheaper. Not cheaper enough." | "*Munitiones.* Goldie asked if it could be dynamite. Dee said no. Goldie bought her own." | **GOLDIE:** "Bullets. Cute. Tiny little explosions with no ambition." | none |
| 4 | Horse line and feed trough | all | "Horse line, rope, posts, trough. $10. Hob wanted a better trough. Hob always wants a better trough." | "*Equile.* Hob named the trough." | **HOB:** "Thank you, friend. They'll sleep better. So will I." | Cash suggests a stall for Biscuit "away from the others, she's particular": tiny -2 |
| 5 | Lookout post | all | "Lookout platform. $15. Lettie will use it. Corny will sleep in it." | "*Specula.* Corny has not slept in it since we wrote this down. Corny reads the ledger." | **LETTIE:** "Finally. I can see further than the creek." | none |
| 6 | Map table | all | "Map table, with lamp. $9. The Captain's old one was a door." | "*Mensa geographica.* Still partly a door." | **CAPTAIN:** "A table for planning. Step Six, children. Measure twice." | none |
| 7 | Better bedrolls | all | "Bedrolls, wool, ten. $20. Everyone wanted one. Nobody wanted to pay." | "*Lecti.* Cash said 'eiderdown'. Pratt wrote it in the margin." | **RUFUS:** "Mine's got a hole. Of course mine's got a hole." | Cash suggests eiderdown: tiny -2 (**DEE:** "Eider WHAT?") |
| 8 | Pip's school corner (slate, chalk, three books) | all | "Slate and books. $3. Pratt insisted. Pratt will be teaching, apparently. God help the boy." | "*Schola.* Pip can now spell 'ledger'. Pip has corrected the ledger." | **PRATT:** "*Sapere aude!* Dare to know! Sit down, boy." **PIP:** "I am sitting down." | Cash donates the books and they're *very* good editions: slip -5 if Pratt sees the bindings |
| 9 | Music corner (for the Twins) | all | "Fiddle strings and harmonica reeds. $2.50. Separate purchases. They insisted on separate purchases." | "*Musica.* They play separately at the same time. We have accepted this." | **AMOS:** "Mine's the good corner." **ABSALOM:** "There's one corner." | Cash tunes the fiddle by ear perfectly: tiny -2 |
| 10 | Wagon repairs (for moving camp) | Ch1 to 3 | "Wagon wheels, two. $14. The H.T. owns the wheelwright. We pay the H.T. for wheels to run from the H.T. I note the irony at no charge." | (n/a) | **CAPTAIN:** "Wheels, children. Wheels are freedom with spokes." | none |
| 11 | Cider press (Applejack Orchard) | Ch2 | "Cider press. $18. It will pay for itself. That's what everyone says about everything." | (n/a) | **DEE:** "We'll make cider. It'll be bad. We'll drink it anyway." | Cash identifies the apple varieties by taste: slip -5 |
| 12 | Stove for the cookhouse (Sawdust Hollow) | Ch3 | "Iron stove, salvaged. $6. The previous owners left in a hurry. I'm told it was a bear." | (n/a) | **DEE:** "A STOVE. A real stove. I could cry. I won't. But I could." | none |
| 13 | Stamp-mill shelter and stoves (Frostbite Ridge) | Ch4 | "Stoves, two. Fuel. Blankets. $40. Winter is expensive. Dying is cheaper but harder to budget." | (n/a) | **HEN:** "Two stoves. Good. One for us. One for Corny to sleep against." | none |
| 14 | The canyon vault (Mild Peril) | Ch5 | "A vault. In a canyon. With a door. $25. A vault for the gang's money, which I will be keeping, as always." *(last Virgil entry before the bank job; read after the betrayal, it's chilling)* | "*Thesaurus.* Virgil kept the key. We changed the lock." | **VIRGIL:** "A door, at last. Money needs a door." | none |
| 15 | The canyon spring (Mild Peril) | Ch5 | (n/a: bought after Virgil leaves) | "*Fons.* We found it. It was free. It's the first free thing in this book." | **WICK:** "I told you there was a spring. I dug this canyon." **HEN:** "With what?" **WICK:** "Patience." *(canon)* | none |
| 16 | The stilt houses (Stiltwater) | Ch6 | (n/a) | "*Domus in palis.* Houses on legs. Dee says the houses walk at night. Pratt has not denied it." | **DEE:** "Floors that move. Fine. Stew that moves, I'll fight." | none |
| 17 | The Captain's chair | any, Ch1 to 7 | "A chair for the Captain. $5. She refused it. Then sat in it. Then refused it again. It is still in the ledger." | "*Sella.* She sits in it now. She says it's for Step Twelve." | **CAPTAIN:** "I don't need a chair. *(sits)* ...I needed a chair." | none |
| 18 | A pardon fund (hidden upgrade) | Ch5 on, after the reveal | (n/a) | "*Venia.* For lawyers. Cash asked. We all put in. Hob put in a horseshoe." | **CASH:** "For anybody who wants to stop running. After." | none (post-reveal: Trust +2 with everyone who contributes) |

### Ledger running gags
- **Virgil, every time the fund is counted:** "We're four dollars short. I don't know how. I never know how." *(canon)*
- **Pratt, the first time he counts it after Virgil leaves:** "We're... not four dollars short. We're *exactly* right. We've never been exactly right. *(beat)* Oh."
- **Dee, at the same moment:** "Four dollars a week for six years. I can do sums, Ignatius. That's twelve hundred and forty-eight dollars. That's a lot of stew."
- **Cash contributing (pre-reveal):** giving more than his share is a tiny slip (-2) every time ("It's only money" is the canon dangerous sentence, `ch1_where_have_you_been`).
- **Cash contributing (after reveal):** the gang won't take his family's money at first. **DEE:** "We'll take *yours*. The money you stole. That's yours. The other money's theirs. I don't want their money in my pot." *(Systems: post-reveal ledger accepts only money flagged as earned or stolen in play.)*

```choice
id: act_ledger.after_virgil
prompt: "PRATT: (the ledger open on the map table, Virgil's handwriting stopping halfway down a page) Who's going to write the next line?"
witnesses: [chr_pratt, chr_dee, chr_captain]
condition: "chapter >= 5 and virgil_departed"
options:
  - key: a
    label: "\"You do, Pratt.\""
    line: "CASH: You do, Pratt. In Latin. With the mule."
    reply:
      - "PRATT: (taking the pen) *Incipit liber novus.* Here begins a new book."
      - "DEE: Write down 'stew'. Write it down first."
    effects: {trust: 2, loyalty: {chr_pratt: 1}}
  - key: b
    label: "\"Dee does.\""
    line: "CASH: Dee keeps the money. Dee keeps everything that matters."
    reply:
      - "DEE: (taking the pen from Pratt, then giving it back) I'll keep the money. You write. My hand's for the ladle."
    effects: {trust: 2, loyalty: {chr_dee: 1}}
  - key: c
    label: "Tear out his pages."
    tag: cruel
    line: "(CASH tears Virgil's last page out of the book.)"
    reply:
      - "CAPTAIN: (quietly) Put it back. We don't tear out the parts we don't like. Step Four. We leave receipts."
      - "(He puts it back.)"
    effects: {trust: -2}
```

---

## 13. New characters

Named characters introduced in this file. Shopkeepers referred to by shop belong to the regional cast
files and are not listed. Canon characters used (the gang, Brother Mercy, Opaline Fairbanks, Ottilie
Brandt, Elias Tubb, Sheriff Fitch, Clementine Ashbury, Orville Puckett, Ophelia Gristle, Lady
Pennywhistle, Fontcourt, Pomfrey) and mission-cast characters (Isidore Quarrender, the Sloanes) are not
listed.

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_lucan` | Dr. Lucan Quell | travelling tonic seller (canon catalogue name, first speaking role) | wagon, moves with the chapters | serene, phrasing not lying; "I make suggestions in a loud voice" | `cq_rufus_2` (companions.md); tonic counter Ch1 |
| `chr_thackeray` | "Professor" Thackeray Voyle | travelling card sharp, recurring poker rival | one table per region | delighted, theorising, cheats beautifully | Poker, Ch1 (Adequate) |
| `chr_cordula` | Cordula "Double-Six" Merridew | undefeated dominoes champion, 81 | a different table each chapter | terse at the table, delighted in defeat | Dominoes, Ch1 |
| `chr_clancy` | Clancy "Nine-Fingers" Merriwether | travelling champion of the rough etiquette knife game | rough saloons, Adequate and Splinter first | brawling caller, mispronounces every course | Mind Your Manners, Ch1 |
| `chr_rutherford` | Rutherford Bellows | race caller on the fair circuit | Adequate, Splinter, Grand Terminus | megaphone, no inside voice, superlatives | County Dash, Ch1 |
| `chr_cecily` | the Hon. Cecily Ormerod-Pryce | race steward, Sweetbriar Cup | Sweetbriar Stud, Buttermilk Valley | lorgnette, full registered names, appalled by trying | Sweetbriar Cup, Ch2 |
| `chr_consolata` | Consolata "Dust Devil" Reyes | salt-flat racer; grey mustang Tuesday | Gypsum Flats, the Scorch | dry, tough, loves her horse | Salt Run, Ch5 |
| `chr_isolde` | Isolde "Deadeye" Strode | exhibition sharpshooter, recurring contest rival | painted wagon, every contest from Ch2 | proud, honest, competitive | Harvest Fair gallery, Ch2 |
| `chr_juno` | Grandmother Juno Stillwell | fisherwoman, legendary-fish mentor, 90 | a different river each chapter | blunt, patient, worm over fly | Coyote Bridge, Ch1 |
| `chr_elwood` | Elwood "Two-Hats" Malloy | fur trader; keeper of the Trappers' Ledger challenges | Big Lonesome to Hollerhorn | genial tall-tale teller | Trappers' Ledger, Ch1 |

**Animals (no ids):** Tuesday (Consolata's grey mustang); Dandelion and Pickles (County Dash
runners); legendary fish Old Grumbletooth, the Reverend, Lady Silversides, the Bishop, Dry Bones,
Mother Mudcat, the Alderman; the White Elk of Frostbite Ridge; the Splinter turkey (prize, unnamed,
follows the winner home).

**Places named here (for the world agent):** Exchange Park course and Exchange Square fountain (Grand
Terminus); the Grand Pump Room (Last Resort); Whisper Lake tarn and the Frostbite Ridge tarn (fishing);
the Gypsum Flats (shared with bounties-and-wanted.md).

## 14. Counts

- Activities: **12** sections (poker, dominoes, the etiquette knife game, horse racing, shooting,
  fishing, hunting, tonics, gunsmiths, tailors, barbers and baths, camp ledger).
- Choice blocks: **12** (`act_*`).
- Poker: 9 tables, 6 tells, 17 gang barks, 8 opponent archetypes (4 lines each), Voyle 9 lines.
- Dominoes: 4 tables, Cordula 6 lines, 7 table barks, 2 tells.
- Mind Your Manners: 3 hosts, Nine-Fingers 8 lines, Brother Mercy 4, 8 gang reactions; one tournament reward.
- Horse racing: 7 races, Bellows 7 lines, Cecily 4, 4 rival riders (3 lines each), 7 gang lines, 4 bookie lines.
- Shooting: 7 events, 6 contests, Isolde 6 lines, Fitch 4, 7 gang lines.
- Fishing: 7 legendary fish, Juno 6 lines, 8 gang lines, 2 tells.
- Hunting: 10 Trappers' Ledger challenges, Elwood 5 lines, Hen 3.
- Tonics: **30** (two canon catalogue items, the canon Fortune Set, 27 new), Quell 10 patter lines, a 5-beat light chain.
- Gunsmiths: 2 named (Ottilie, Quarrender) plus 5 regional shops (5 lines each), 6 upgrade categories.
- Tailors: Sloane's 6 lines, 6 regional shops (5 lines each), 8 disguise kits.
- Barbers: Adequate 7 lines, 6 regional shops, Cash 4 chair lines, 7 gang lines.
- Camp ledger: **18** upgrades with two keepers' entries each, 5 running-gag lines.
- New named characters: **10** (all speaking), plus 12 named animals.
- Canon additions for the canon owner: barbershop baths grant Scrubbed (river baths clear it; Splinter's
  pine-tar bath doesn't Scrub); Pratt keeps the book and Dee the money after Virgil; Virgil's total skim
  stated as $1,248 by Dee (4 dollars a week for six years); post-reveal ledger refuses Harrowgate money;
  Juno's grudge (Cash's grandfather dammed her river in 'fifty-eight).
