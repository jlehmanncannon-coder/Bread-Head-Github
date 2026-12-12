# OFF THE RAILS: Bounties and Wanted

Owner: side-content (story). Sits under `repo-canon/bible.md` (5.5 pursuers, 6.1 Cover, 6.2 honor,
6.4 Plunketted) and `characters.md`. Systems owns the numbers (wanted-level thresholds, decay, payouts);
this file owns every word said about them, and the 25 bounty contracts.

## 0. How it works (for writers and builders)

- **Three pursuers, three intents** (bible 5.5). Every line in this file belongs to exactly one:
  | Pursuer | Wants | Tools | Capture result | Voice |
  |---|---|---|---|---|
  | **Lawmen** (town sheriffs, posses, the Territory Marshal Service under Federal Marshal Temperance Bligh) | to arrest the outlaw "Cash Calloway" | guns, posses, bounties, counts read aloud | jail (systemic) | procedural, aggrieved, honest |
  | **Plunkett agents** | to deliver the heir, washed and dressed | nets, lassos, invitations, chamomile, string quartets | **Plunketted** (wake aboard the Courtesy) | polite, logistical, never raised |
  | **Ironside Protective Services** | to make the heir go away | rifles, dynamite, no invitations | death / fail state | short, cold, contemptuous of Plunkett |
- **Wanted level (lawmen):** 1 to 5 stars per region, from witnessed crimes. Bounty in dollars accrues
  per region. Paying off, escaping and outlasting the search lower it (systems).
- **Plunkett Interest:** a separate track, shown as 1 to 5 small grey bowler hats. It rises with
  chapter progress and with "heir-like" behaviour seen by agents (Scrubbed status, evening dress,
  spending a lot of money at once, Habit Check refined actions in towns), never with crimes. Interest
  decides which rung of the **Invitation Ladder** (section 9) the agency is on. Agents never raise
  their voices, never lie, never shoot, and never blow Cash's Cover in front of the gang (bible 5.4).
- **Ironside Heat:** Ironside engage only when Cash is identified near H.T. property (trains, depots,
  banks, the Savings & Trust, company stores) from `ch2_a_civic_donation` on, and anywhere from
  Chapter 5 on. Shown as 1 to 5 iron badges. Ironside is the only pursuer that can kill Cash.
- **Cover in this file:** wanted and pursuit content only costs Cover if a gang member is in earshot
  (bible 6.1). Plunkett pursuit near the gang is the main Cover hazard; deltas are given per line.
  After the reveal, Plunkett lines switch to post-reveal variants and Cover costs vanish.
- **Witnesses in this file:** bounty choice blocks use `witnesses: [posse]`, meaning the gang ids of
  whoever is riding with Cash on that contract (systems substitute the ids at runtime; empty if he rides
  alone, so Cover deltas never fire solo). Posse lines that cost Cover are listed under each contract.
- **Bounties:** Cash can also *take* contracts from bounty boards. The Captain's ruling (Chapter 1,
  first board interaction) defines which: only people who prey on folk with less. Honor: bringing a
  target in alive gives honor, killing costs a little, and most contracts have a third **mercy or
  angle** option with its own effect. A bounty target is never a sympathetic worker; the comedy
  punches up or sideways.

### The Captain's ruling (first bounty board, Adequate, Chapter 1)

> **CAPTAIN:** *(reading the board over Cash's shoulder)* We don't hunt people for the law, Cash.
> **CASH:** This one robs widows.
> **CAPTAIN:** *(reading)* ...Hm. *(beat)* We don't hunt people for the law. We hunt people for the widows. The law can have what's left. *(beat)* Step Four, children. Leave a receipt.

```choice
id: bounty_board.first_ruling
prompt: "CAPTAIN: You want to do it, you do it right. Alive, where you can."
witnesses: [chr_captain]
options:
  - key: a
    label: "\"Alive where I can.\""
    tag: kind
    line: "CASH: Alive where I can. Dead where I must."
    reply:
      - "CAPTAIN: (nodding) That's the whole of the law, and the law's never managed it."
    effects: {honor: 1, flags_set: [bounty_rule_alive]}
  - key: b
    label: "\"Money's money.\""
    tag: rough
    line: "CASH: Money's money, Captain. Alive weighs more."
    reply:
      - "CAPTAIN: (a long look) Virgil's rubbed off on you."
      - "VIRGIL: (from across the street) Less camp. Less ammunition."
    effects: {cover: 1, flags_set: [bounty_rule_money]}
  - key: c
    label: "\"I'll leave receipts.\""
    line: "CASH: I'll leave receipts."
    reply:
      - "CAPTAIN: (almost smiling) Then you're doing it right."
    effects: {flags_set: [bounty_rule_receipts]}
```

## 1. Bounty boards and their clerks

Every region has a board outside its anchor town's law office. Each clerk has a take line, a turn-in
line for alive, one for dead, and a line for mercy. Lines are pooled per clerk.

| Region | Board | Clerk | Take | Alive | Dead | Mercy |
|---|---|---|---|---|---|---|
| Big Lonesome | Adequate sheriff's office | **Deputy Linden Haddon**, Sheriff Fitch's deputy, reads every contract aloud including the ordinance numbers | "Contract fourteen. Ordinance nine applies. That's 'no hogties on the boardwalk'. Use the alley." | "Alive. Good. The sheriff likes alive. Alive fills out the form properly." | "Dead. Hm. That's form twelve. Form twelve's longer." | "You let him go? There's no form for that. I'll write it on the back of form twelve." |
| Buttermilk Valley | Humble Pie constable's office | **Constable Alder Prentiss**, apologetic, part-time, also the town's beekeeper | "Mind the hives on your way out. They know about the bounty." | "Oh, well done. Alive. The bees will be pleased." | "Oh dear. I'll tell his mother. Somebody has to tell his mother." | "Mercy. That's very Buttermilk of you." |
| Whisperpines | Splinter, the company jail | **Deputy Wynona Clegg**, the only lawman in Splinter not paid in scrip | "Company bulls'll tell you this is their business. It isn't. Nothing's their business but the stumps." | "Alive. In real dollars. Not scrip. I insisted." | "Dead pays half. The company wanted it the other way round. I said no." | "Let him go? Good. Our cells are full of loggers who were late." |
| Hollerhorn | Pickaxe sheriff's office | **Sheriff Winthrop Gallow**, a snowbound, gloomy man in three scarves | "Cold out. Colder where he is. Take a scarf." | "Alive. He'll thaw in the cell. They all do." | "Dead. Ground's frozen. He'll have to wait for spring like the rest of us." | "Mercy, in Pickaxe. Write that down. It'll be the first time." |
| The Scorch | outside Plumb & Son, the Last Resort undertaker's (the board is on the coffin rack) | **Mr. Sextus Mold**, Plumb & Son's bookkeeper and the town's bounty clerk; the firm is paid either way | "Either way, I get paid. I just get paid different." | "Alive. Pity. I'd measured him." | "Ah. Pine or oak? Oak's nicer. He'd never have paid for oak himself." | "Let him go. Hm. I'll keep the measurements. People come back." |
| Mudcat Bayou | Crawdad Landing constable's stilt house | **Constable Hyacinthe Lessard**, a gentle giant who poles a skiff to crime scenes | "Bayou bounties pay on delivery. Delivery's by boat. Mind the gators, they think they're in on it." | "Alive! Bon. Put him in the cell. The cell's a boat." | "Dead. The gators will be very disappointed." | "Mercy. The bayou remembers. Mostly it remembers who fed it." |
| The Gilded Delta | Grand Terminus Municipal Police, Precinct 4 | **Sergeant Hortensia Blewitt**, brisk, ledger-bound, not impressed by anybody's family | "Precinct Four. Contracts on the left. Your own bounty's on the right. I'd start with that one." | "Alive. Sign here. In ink. You've a nice hand. Too nice." | "Dead. Coroner's in the basement. He'll want a word. He always wants a word." | "Released? Precinct Four doesn't release. I'll note you did." |
| Hickory Hollows | Second Thoughts courthouse steps (epilogue) | **Deputy Ozzie Kimber**, who revises the charges as you read them | "Wanted for robbery. On reflection, burglary. On further reflection, rudeness." | "Alive. Good. Or is it? Yes. Good." | "Dead. On reflection, that's final." | "Let go. On reflection, fair. On further reflection, I'd have done the same." |

**Running gag: the gentleman's poster.** Every board, in every region, always carries the Plunkett
notice `joke_poster_9`: *REWARD for the SAFE RETURN of a GENTLEMAN, aged 30, answering to "Cornelius".
"He may be dressed as a cowboy. He is not a cowboy."* Interacting with it gives a random line, with
Cover effects only if a gang member is beside him:
- "He may be dressed as a cowboy. He is not a cowboy." *(beat)* "Rude."
- "Aged thirty. They could have said 'in his prime'." (-2 if Pratt is present: "Since when do you care how heirs are described?")
- *(He straightens it.)* "Somebody ought to find him. Poor devil." (0)
- *(He draws a moustache on it with a pencil.)* "There. Now he's anybody." (+2 with any gang member present)
- (Chapter 3 on, the poster adds "Last seen with a gold horse.") "...Lots of people have gold horses." *(Biscuit, behind him, gleams.)* (-2)
- (after the reveal) *(He takes it down, folds it, and puts it in his pocket.)* "Mine."

---

## 2. Contract summary

| # | Target | Region | Unlock | Alive / Dead ($) | Hook |
|---|---|---|---|---|---|
| 1 | Peverell "Silverware" Pendleworth | Big Lonesome | Ch1 | 60 / 30 | Etiquette duel at a rancher's dinner |
| 2 | Eglantine Mudge, the Ribbon Thief | Big Lonesome | Ch1 | 40 / 15 | Chase through the stock show |
| 3 | The Gripp Brothers (Jody, Cal and Ada Gripp) | Big Lonesome | Ch1 | 150 / 75 | Three targets, one wagon |
| 4 | Mercer "Crater" Dunwiddie | Buttermilk Valley | Ch2 | 90 / 45 | Quarry fight, shoot the dynamite in the air |
| 5 | Mrs. Rosalba Quillfeather | Buttermilk Valley | Ch2 | 190 / 95 | Social stealth at a ball; a bigamist |
| 6 | Opal "Corkscrew" Ainsley | Buttermilk Valley | Ch2 | 80 / 40 | Cider-house crawl (drunk effect stacks) |
| 7 | Aubrey "Needles" Dorrance | Whisperpines | Ch3 | 120 / 60 | Silent sniper duel in the canopy |
| 8 | "Reverend" Eldon Crumb | Whisperpines | Ch3 | 110 / 55 | A painted church on two poles |
| 9 | Big Anton Raske | Whisperpines | Ch3 | 130 / 65 | Fight on a river log-drive |
| 10 | Amias Spink, Spike Loosener | Big Lonesome (H.T. mainline) | Ch3 | 150 / 75 | Fight on a moving freight; defend the railroad |
| 11 | Old Man Jeremiah Haverill | Hollerhorn | Ch4 | 160 / 80 | A "haunted" mining camp |
| 12 | "Whiteout" Bettany Crowe | Hollerhorn | Ch4 | 140 / 70 | Blizzard robber; track by sound |
| 13 | Fergal "Ore Cart" Bain | Hollerhorn | Ch4 | 130 / 65 | Mine-cart chase |
| 14 | Peg and Polly Ruddle | The Scorch | Ch5 | 180 / 90 | Twins who swap hats |
| 15 | Horton Cadogan and the Brass Mule | The Scorch | Ch5 | 220 / 110 | Ironside bagman; capture the mule |
| 16 | "Wind Wagon" Etta Mae Hawley | The Scorch | Ch5 | 170 / 85 | Sail-wagon chase across a dry lake |
| 17 | Ellis "Never-Shows" Tibbett | The Scorch | Ch5 | 300 / 150 | A duel with a man who never turns up |
| 18 | Gaspard "the Fog" Babineaux | Mudcat Bayou | Ch6 | 130 / 65 | Fog piracy; track by sound |
| 19 | Madame Sabine Fauchon | Mudcat Bayou | Ch6 | 200 / 100 | Card-cheat on a riverboat; non-violent option |
| 20 | Elzéar "Gatorback" Batiste | Mudcat Bayou | Ch6 | 160 / 80 | Gator poacher who rides one |
| 21 | "Lamplighter" Rafferty Gurney | Gilded Delta | Ch7 | 210 / 105 | Rooftop chase among gaslamps |
| 22 | Leland Tremlett, the Patent Kid | Gilded Delta | Ch7 | 170 / 85 | Gadget thief at the Exposition |
| 23 | "Mother" Mehetabel Halloran | Gilded Delta | Ch7 | 260 / 130 | Dock gang boss; crane fight |
| 24 | "Taxman" Lowell Throssel | Hickory Hollows | Epilogue | 180 / 90 | Crooked revenue man shaking down stills |
| 25 | "Ma" Dorrit Dunkle and the Dunkle Collectors | any (Hickory Hollows board) | Epilogue (or 4 stars twice) | 400 / 200 | The bounty hunters who hunt you |

Completing all 25 unlocks the **Receipt Hat** (cosmetic: a hat with 25 receipts tucked in the band)
and a letter from Marshal Bligh: *"Calloway. Twenty-five fugitives delivered. I've added a count:
'Doing my job better than my deputies.' Not a crime. Annoying. Noting it. — T. Bligh."*

---

## 3. The contracts

Each contract: wanted for, where, gameplay, capture scene, choice. Gang members may be in the posse
(systems: up to two); their lines are given where they matter, with Cover effects.

### Bounty 1: Peverell "Silverware" Pendleworth
- **Wanted for:** robbing dinner parties by being invited to them. Leaves with the silver in his
  trouser legs. Has eaten at nine ranches; robbed nine.
- **Where:** the ranch of Mrs. Adelina Brockway, Big Lonesome, a Sunday dinner. **Unlock:** Ch1.
- **Gameplay:** Pendleworth will only surrender "to a gentleman, in the gentlemanly way": an **etiquette
  duel** across four courses (pick the right implement before he does; a timed choice per course).
  Cash cannot lose. The danger is the gang member in the posse watching him win.

> **PENDLEWORTH:** You're no gentleman. You've got trail dust in your eyebrows.
> **CASH:** *(taking the oyster fork without looking)* And you're holding a dessert spoon for soup.
> **PENDLEWORTH:** *(horrified, dropping it)* Who ARE you?
> **CASH:** A well-raised drifter.

`[HABIT CHECK: refined (win all four courses) / rough (win three, lose the fish course on purpose) | -5 per course won beyond three, any gang witness]`

```choice
id: bounty_01.pendleworth
prompt: "PENDLEWORTH: (dabbing his mouth) I yield. To a gentleman. Which you are not. Which you are. Which ARE you?"
witnesses: [posse]
options:
  - key: a
    label: "\"Finish your soup.\""
    tag: kind
    line: "CASH: Finish your soup. Then hands out."
    reply:
      - "PENDLEWORTH: Thank you. One must never be arrested on an empty stomach."
      - "(He finishes. He hands over nine sets of silver from his trouser legs, one ranch at a time.)"
    effects: {honor: 2, money_usd: 60}
  - key: b
    label: "Take him dead."
    line: "(Pendleworth goes for a derringer in his napkin. CASH is faster.)"
    reply:
      - "MRS. BROCKWAY: (staring at the table) ...Well. He never did use the right fork."
    effects: {honor: -2, money_usd: 30}
  - key: c
    label: "Return the silver; let him go."
    line: "CASH: Every ranch gets its silver back by Sunday. Then you're free. On your honour."
    reply:
      - "PENDLEWORTH: I haven't got one. (beat) I'll borrow yours."
      - "(Nine ranches get their silver back, polished. Each set comes with a thank-you note in a beautiful hand. The notes are better than the silver.)"
    effects: {honor: 3, money_usd: 0, flags_set: [pendleworth_reformed]}
```
- **Posse lines:** **PRATT:** "Cash. Cash. You knew the oyster fork." (Cover -5 unless the player
  blames Pendleworth: "He told me. Under his breath. Gentlemen do that." +5.) **HOB:** "I used my hands,
  friend. Nobody said anything." **LETTIE:** "That was four forks. I counted. Why do you know four forks?"

### Bounty 2: Eglantine Mudge, the Ribbon Thief
- **Wanted for:** stealing every blue ribbon from three stock shows. Not the prizes. The ribbons.
- **Where:** the Adequate stock show (Ch1, the same fairground as `cq_lettie_1`).
- **Gameplay:** a foot chase through pens, pie tables and a sheep-judging ring. Knocking over a pie
  costs $1 each; knocking over a sheep costs your dignity.

> **EGLANTINE:** You don't understand! I've never won a ribbon! Forty years! Forty years of the second-best marrow!
> **CASH:** That's the saddest villain speech I've ever heard.
> **EGLANTINE:** *(clutching an armful of ribbons, sobbing)* They're very blue.

```choice
id: bounty_02.mudge
prompt: "EGLANTINE: (cornered in the sheep pen, ribbons everywhere) Take me in, then. Take me in in front of everybody's marrow."
witnesses: [posse]
options:
  - key: a
    label: "Bring her in. Gently."
    tag: kind
    line: "CASH: Come on, Mrs. Mudge. Bring the ribbons."
    reply:
      - "EGLANTINE: (walking out with him, head high, ribbons fluttering) Everybody's looking."
      - "CASH: Wave."
      - "(She waves. Somebody claps. Then everybody does. She's never been clapped at before.)"
    effects: {honor: 1, money_usd: 40}
  - key: b
    label: "Draw on her."
    line: "(CASH draws.)"
    reply:
      - "EGLANTINE: (dropping everything) Over RIBBONS?"
      - "(The crowd turns on Cash. Adequate wanted +1. She surrenders. It's still form twelve.)"
    effects: {honor: -3, money_usd: 15}
  - key: c
    label: "Enter her marrow."
    line: "CASH: Next year. Enter your marrow under another name. I'll judge it."
    reply:
      - "EGLANTINE: You're not a judge."
      - "CASH: I've judged marrows. (beat) At a... fête."
      - "(Epilogue, any ending: a newspaper readable: MYSTERIOUS GROWER TAKES BLUE RIBBON; JUDGE 'A TALL MAN WITH VIEWS ON MARROWS'.)"
    effects: {honor: 2, money_usd: 0, cover: -2, flags_set: [mudge_marrow]}
```
- **Posse line:** **PIP:** "Cash, what's a fête?" **CASH:** "A fight." (Cover +0.)

### Bounty 3: The Gripp Brothers (Jody, Cal and Ada Gripp)
- **Wanted for:** cattle rustling, ruckus, and refusing to correct a poster that calls Ada a brother.
- **Where:** a sod house on the Big Lonesome, Ch1. **Gameplay:** three targets, one getaway wagon.
  Hogtie all three alive for the full bonus.

> **JODY:** You'll never take the Gripp Brothers!
> **ADA:** I keep TELLING you, I'm a SISTER!
> **CAL:** The poster says brothers, Ada. You want to argue with the poster?
> **CASH:** I'll correct the poster.
> **ADA:** *(lowering her gun)* ...You'd do that?

```choice
id: bounty_03.gripp
prompt: "ADA: (rifle half-lowered) You'd really fix the poster?"
witnesses: [posse]
options:
  - key: a
    label: "All three, alive. Fix it."
    tag: kind
    line: "CASH: All three of you come in alive, and the poster says 'The Gripp Siblings'. In ink."
    reply:
      - "ADA: (dropping the rifle) Deal."
      - "JODY: Ada!"
      - "ADA: It's about RESPECT, Jody."
      - "(Deputy Haddon re-letters the poster while she watches. She thanks him on the way to the cell.)"
    effects: {honor: 2, money_usd: 150}
  - key: b
    label: "Shoot it out."
    line: "CASH: Poster says dead or alive."
    reply:
      - "(A fight around the sod house and the wagon.)"
      - "HADDON: (at turn-in) Form twelve. Times three."
    effects: {honor: -3, money_usd: 75}
  - key: c
    label: "Take the brothers. Not Ada."
    line: "CASH: The poster says brothers. You're not on it, Ada."
    reply:
      - "ADA: (slowly) ...I'm not on it."
      - "JODY: That's not FAIR."
      - "ADA: (already riding away) It's ACCURATE, Jody."
      - "(Ada reappears in Chapter 7 among the Big Lonesome riders who help at the switch, if wages were returned.)"
    effects: {honor: 1, money_usd: 100, flags_set: [ada_gripp_free]}
```

### Bounty 4: Mercer "Crater" Dunwiddie
- **Wanted for:** blowing up four outhouses "by accident" and one bank "on purpose". **Where:** Bellwether
  Quarry, Buttermilk Valley, Ch2. **Gameplay:** a fight across quarry terraces while Crater lobs
  dynamite; shoot lit sticks in the air. If Goldie is in the posse, she calls every throw.

> **GOLDIE:** *(if present)* Lit stick, high arc, coming your way! Shoot it! Not near me! NEAR HIM!
> **CRATER:** You got a dynamite lady with you? I always wanted to meet one. What's your fuse rate?
> **GOLDIE:** *(shouting across the quarry)* Two feet a minute, slow-burn, crimped!
> **CRATER:** *(delighted)* CRIMPED!
> **CASH:** Could you two do this later?

```choice
id: bounty_04.crater
prompt: "CRATER: (out of sticks, satchel empty) All right. All right. You win. Don't tell my mother I ran out."
witnesses: [posse]
options:
  - key: a
    label: "Shoot the satchel strap."
    tag: kind
    line: "(CASH shoots the satchel strap off his shoulder. The empty satchel falls. CRATER sits down on it.)"
    reply:
      - "CRATER: Neat shot. (beat) Crimped, she said. I've never heard a woman say crimped."
    effects: {honor: 1, money_usd: 90}
  - key: b
    label: "Take him dead."
    line: "(Crater has one last stick in his boot. He reaches.)"
    reply:
      - "(It's the last thing he reaches for.)"
    effects: {honor: -2, money_usd: 45}
  - key: c
    label: "Community service."
    line: "CASH: The Otterburn farm has thirty-nine stumps. And the quarry owner wants a road blasted. You'll do both. Free."
    reply:
      - "CRATER: Free? (beat) Will the crimped lady supervise?"
      - "GOLDIE: (if present) I'll supervise. You'll hate it. Stand further back. Further."
      - "(Crater blasts the Otterburn stumps and the quarry road. The quarry owner pays Cash $40 for the road.)"
    effects: {honor: 2, money_usd: 40, flags_set: [crater_community]}
```
- **Posse line (Goldie, if Cash said anything technical):** "You said 'brisance'. To a criminal.
  Cash." (Cover -2 unless Goldie is In the Know.)

### Bounty 5: Mrs. Rosalba Quillfeather
- **Wanted for:** marrying three rich men in three towns in one month, and taking the silver from all
  three wedding breakfasts. **Where:** the Michaelmas Ball at the Fairweather assembly rooms, Buttermilk
  Valley, Ch2 (before `ch2_harvest_ball`). **Gameplay:** social stealth at a ball. Dance with three
  guests to learn which gentleman is her current fiancé; expose her before the engagement toast. Cash
  dances flawlessly; every dance near a gang member is a Habit Check.

> **ROSALBA:** You waltz like old money, cowboy.
> **CASH:** You waltz like new money pretending to be old money.
> **ROSALBA:** That's the best kind, darling. It's had to *try*.

`[HABIT CHECK: refined (lead the waltz perfectly) / rough (step on her foot, on purpose) | -2 per dance, any gang witness]`

```choice
id: bounty_05.quillfeather
prompt: "ROSALBA: (on the terrace, caught, still smiling) What will it be, darling? The constable, or a scene?"
witnesses: [posse]
options:
  - key: a
    label: "The constable. Quietly."
    line: "CASH: The constable. Out the side gate. No scene. Your fiancé gets to remember a nice evening."
    reply:
      - "ROSALBA: (taking his arm as if he were escorting her to supper) How very well brought-up of you."
      - "CASH: I was brought up by wolves."
      - "ROSALBA: Expensive wolves."
    effects: {honor: 2, money_usd: 190}
  - key: b
    label: "Expose her at the toast."
    tag: rough
    line: "(CASH taps a glass with a spoon. The ballroom goes silent. He reads out three marriage lines.)"
    reply:
      - "ROSALBA: (to the room, unbothered) He's quite right. I'm very busy."
      - "(Her hired footmen draw. A fight on the terrace. She is taken alive or dead depending on the fight.)"
    effects: {honor: 0, money_usd: 95}
  - key: c
    label: "Return the rings; let her go."
    tag: kind
    line: "CASH: Three rings back to three men, and you leave Buttermilk Valley by morning."
    reply:
      - "ROSALBA: (pulling three rings off one finger) If you're ever rich, darling, do look me up."
      - "CASH: I'll keep it in mind."
      - "ROSALBA: (looking at him for a long moment) ...Oh. Oh, you ARE. Never mind. I wouldn't have the energy."
    effects: {honor: 2, money_usd: 0}
```
- **Posse line:** **LETTIE:** "You danced with four ladies and a dowager and you never trod on any of
  them. You tread on ME." **CASH:** "You lead." **LETTIE:** "...I do lead." (Cover 0.)

### Bounty 6: Opal "Corkscrew" Ainsley
- **Wanted for:** watering the cider in every cider house in Buttermilk Valley. She owns none of them.
  **Where:** six cider houses along the valley road, Ch2. **Gameplay:** a cider-house crawl: taste the
  cider in each (drunk effect stacks: aim sway, slurred barks), ask the landlord, follow her trail. In
  the sixth, she's behind the bar in a false beard.

> **OPAL:** I'm doing this valley a FAVOUR. Six cider houses on one road? Somebody had to slow you people down.
> **CASH:** *(very drunk; and, alarmingly, very precise)* That's a... that's a public service. And it's a 'eighty-nine pressing, you've cut it with well water, the iron's coming through, it's a crime against the apple.
> **OPAL:** *(beat)* How drunk are you?
> **CASH:** Very. I'm also arresting you.

```choice
id: bounty_06.corkscrew
prompt: "OPAL: (beard askew) Go on, then. Arrest me. If you can find the door."
witnesses: [posse]
options:
  - key: a
    label: "Arrest her."
    line: "CASH: (finding the door on the third attempt) After you."
    reply:
      - "(Constable Prentiss, at turn-in, sniffing Cash) 'Have you been tasting the evidence?' 'Professionally.'"
    effects: {honor: 1, money_usd: 80}
  - key: b
    label: "Shoot it out."
    line: "(Opal pulls a corkscrew-handled pistol. Both of them are drunk. The fight is mostly misses.)"
    reply:
      - "(Whoever wins, nobody in the cider house stops drinking.)"
    effects: {honor: -2, money_usd: 40}
  - key: c
    label: "Let her water one house."
    tag: rough
    line: "CASH: Water one. The one the H.T. land agents drink in. Leave the other five alone."
    reply:
      - "OPAL: (straightening the beard) Now that's a public service."
      - "(For the rest of Chapter 2, H.T. land agents in Humble Pie are slightly slower and much more cheerful.)"
    effects: {honor: -1, money_usd: 0, flags_set: [corkscrew_targeted]}
```
- **Posse line (Pratt):** "Cash, you said 'eighty-nine pressing'. You've never pressed anything." **CASH:**
  "*(hic)* I've been pressed." (Cover -5; drunk Habit Checks auto-fail on refined, so the player cannot
  avoid this one if Pratt is with him. Drunk Cash is a Cover disaster: that's the joke.)

### Bounty 7: Aubrey "Needles" Dorrance
- **Wanted for:** ambushing payroll riders from the pine canopy without ever being seen. **Where:**
  the Whisperpines old growth, Ch3. **Gameplay:** a silent sniper duel. He fires once, then moves.
  Track by glints, falling needles and startled birds, not sound. Hen in the posse narrates.

> **HEN:** *(if present)* "He moves after every shot. Watch for needles falling where there's no wind."
> **NEEDLES:** *(cornered on a platform eighty feet up, whispering)* Please. Lower your voice. I have a condition. Noise gives me headaches.
> **CASH:** *(whispering back)* You shoot people for a living.
> **NEEDLES:** *(whispering)* With a very quiet rifle.

```choice
id: bounty_07.needles
prompt: "NEEDLES: (whispering, eighty feet up) Will you bring me down quietly? Please. The ladder creaks."
witnesses: [posse]
options:
  - key: a
    label: "Bring him down quietly."
    tag: kind
    line: "CASH: (whispering) Quietly. One rung at a time."
    reply:
      - "(They climb down together in complete silence, which takes nine minutes. At the bottom NEEDLES whispers 'thank you' and holds out his wrists.)"
    effects: {honor: 1, money_usd: 120}
  - key: b
    label: "Shoot him off the platform."
    line: "(CASH fires.)"
    reply:
      - "(It is very loud.)"
    effects: {honor: -2, money_usd: 60}
  - key: c
    label: "Rifle for freedom."
    line: "CASH: (whispering) Throw the rifle down. Find quieter work."
    reply:
      - "NEEDLES: (whispering) Such as?"
      - "CASH: (whispering) Library."
      - "(He becomes, in the epilogue, the assistant at the Second Thoughts lending library. He shushes Pratt.)"
    effects: {honor: 2, money_usd: 0, flags_set: [needles_library]}
```

### Bounty 8: "Reverend" Eldon Crumb
- **Wanted for:** founding seven churches, collecting seven building funds, and building zero churches.
  **Where:** a logging-camp clearing outside Splinter, where his "church" is a painted backdrop on two
  poles, Ch3. **Gameplay:** attend his sermon and heckle (dialogue choices that rile the congregation),
  then a shootout with his "ushers"; the painted church falls over if its poles are shot.

> **CRUMB:** Brothers and sisters, give, and it shall be given!
> **CASH:** Given to *whom*, Reverend?
> **CRUMB:** ...Unto... the fund.
> **CASH:** *(automatically)* "Whom." It's the object of the preposition.
> **CRUMB:** *(sweating)* Unto the fund... whom.

`[HABIT CHECK: refined (correct his grammar) / rough (just heckle) | -2, witness any gang]`

```choice
id: bounty_08.crumb
prompt: "CRUMB: (behind the fallen backdrop, clutching the collection box) The fund is sacred, son!"
witnesses: [posse]
options:
  - key: a
    label: "Alive; money to the loggers."
    tag: kind
    line: "CASH: Alive. And the fund goes back to the people who put it in."
    reply:
      - "(Cash hands it out at the camp, coin by coin, from the backdrop's pulpit. A logger asks if he's the new preacher. He says no. They ask him to say grace anyway.)"
    effects: {honor: 3, money_usd: 110}
  - key: b
    label: "Dead."
    line: "(Crumb pulls a pistol from the collection box.)"
    reply:
      - "(Afterwards, the painted church lies flat in the clearing like a stage set after the show.)"
    effects: {honor: -2, money_usd: 55}
  - key: c
    label: "Alive; keep the fund."
    tag: rough
    line: "CASH: Alive. The fund comes with me."
    reply:
      - "(The loggers watch him ride off with their money. Nobody says anything. Splinter prices rise 10% for him for the rest of the chapter.)"
    effects: {honor: -5, money_usd: 310}
```
- **Posse line:** **DEACON** *(if recovered and present)*: "Painted a church on a board. Took their
  money. *(beat)* That reminds me of a man I knew. No. It doesn't. I never knew a man that low."

### Bounty 9: Big Anton Raske
- **Wanted for:** timber piracy: cutting the company brand off logs on the spring drive and selling
  them downstream. Not a crime against the loggers; a crime against the company, which pays the
  bounty. The loggers *like* him. **Where:** the Whisperpines river drive, Ch3. **Gameplay:** a fight
  on floating logs in a moving river (balance: Cash's dancing lessons make this easy; it's a log-rolling
  callback to `ch3_splinter`).

> **RASKE:** *(on a log, with a pike pole)* The company owns every tree in this valley, friend. I'm only taking back the ones that float.
> **CASH:** The company pays the bounty.
> **RASKE:** Then you're the company's man.
> **CASH:** *(a long beat, on a spinning log)* ...I really am not.

```choice
id: bounty_09.raske
prompt: "RASKE: (in the water, holding a log, laughing) Go on, then. Haul me in for the company."
witnesses: [posse]
options:
  - key: a
    label: "Haul him in."
    line: "CASH: The law's the law, Anton."
    reply:
      - "RASKE: (climbing out) The law's the company, friend. You'll learn."
      - "(The loggers on the bank turn their backs as he's taken. Splinter morale drops.)"
    effects: {honor: -1, money_usd: 130}
  - key: b
    label: "Shoot him."
    line: "(CASH fires.)"
    reply:
      - "(The loggers on the bank will not speak to him for the rest of the chapter.)"
    effects: {honor: -5, money_usd: 65}
  - key: c
    label: "Help him rebrand them."
    tag: kind
    line: "CASH: How many logs?"
    reply:
      - "RASKE: (grinning) Four hundred."
      - "(A minigame: Cash and Raske re-brand logs on the drive with a hot iron: 'P.L.' for the People's Line, though nobody knows what that means yet. The logs float to a mill that pays the loggers directly.)"
      - "RASKE: P.L.? What's that?"
      - "CASH: A railroad. It doesn't exist."
      - "RASKE: Good. I'd hate for it to own trees."
    effects: {honor: 3, money_usd: 0, flags_set: [raske_pl_logs]}
```

### Bounty 10: Amias Spink, Spike Loosener
- **Wanted for:** loosening spikes on H.T. track. Not for a cause. He likes the sound they make when
  the train goes over. **Where:** a freight on the Big Lonesome mainline (reachable from the
  Whisperpines line), Ch3. **Gameplay:** fight along moving freight cars, ducking under bridges.

> **SPINK:** You're defending the RAILROAD? You're an outlaw!
> **CASH:** I'm defending the people on it. The railroad can defend itself. It has lawyers.
> **SPINK:** How would YOU know?
> **CASH:** *(beat)* I've met them.

```choice
id: bounty_10.spink
prompt: "SPINK: (pinned on a flatcar, a spike puller in his hand) The sound, though. You've never heard it. Ping. Ping. Like a bell."
witnesses: [posse]
options:
  - key: a
    label: "Alive."
    line: "CASH: You can listen to the cell door. That pings."
    reply:
      - "(Spink comes quietly. He hums the whole way.)"
    effects: {honor: 2, money_usd: 150}
  - key: b
    label: "Dead."
    line: "(Spink swings the spike puller.)"
    reply:
      - "(He goes over the side at a bridge. The posse doesn't look.)"
    effects: {honor: -2, money_usd: 75}
  - key: c
    label: "Hire him as an inspector."
    tag: half_truth
    line: "CASH: You've got an ear for loose spikes. The H.T. should pay you to find them."
    reply:
      - "SPINK: Who'd hire ME?"
      - "CASH: I know a man in transport."
      - "(Epilogue, any ending that seats a Harrowgate or Winnie: Spink is head track inspector, Big Lonesome district. He tightens everything. He's never been happier. Walk-Out ending: he's in jail, humming.)"
    effects: {honor: 1, money_usd: 0, cover: -2, flags_set: [spink_inspector]}
```
- **Posse line (any gang, pre-reveal):** "Since when do we save H.T. trains?" **CASH:** "There were
  people on it." (Cover 0 if said; that's the right answer and the gang accepts it.)

### Bounty 11: Old Man Jeremiah Haverill
- **Wanted for:** "haunting" the Glory Hole Mine's played-out east camp to scare off claim-holders, then
  working their seams at night. Sheets, chains, a speaking trumpet, and a very good wail.
- **Where:** the abandoned east camp above Pickaxe, Hollerhorn, Ch4, at night.
- **Gameplay:** a "ghost" investigation: follow chain-rattle sounds, find trip-wires and a bellows that
  makes the moan. Rufus in the posse is terrified throughout; Wick in the posse knew Haverill.

> **HAVERILL:** *(through the speaking trumpet, from somewhere in the rock)* LEEEEAVE THIS PLAAAACE.
> **RUFUS:** *(if present)* Cash, I'm leaving this place.
> **CASH:** It's a man with a trumpet, Rufus.
> **HAVERILL:** *(trumpet)* I AM NOT A MAN WITH A TRUMPET.
> **CASH:** *(gently)* Mr. Haverill. Your trumpet's showing.

```choice
id: bounty_11.haverill
prompt: "HAVERILL: (sheet off, seventy, defiant) Those claims were mine first. Paper says different. Paper's wrong."
witnesses: [posse]
options:
  - key: a
    label: "Bring him in."
    line: "CASH: You frightened families off their claims, Mr. Haverill. Come on."
    reply:
      - "HAVERILL: (folding his sheet neatly) I was a good ghost, though."
      - "CASH: The best I've met."
    effects: {honor: 1, money_usd: 160}
  - key: b
    label: "Dead."
    line: "(Haverill reaches for a pickaxe.)"
    reply:
      - "(Pickaxe miners tell the story for years. The camp really is haunted now, they say. It isn't. It's just sad.)"
    effects: {honor: -4, money_usd: 80}
  - key: c
    label: "Check the paper."
    tag: half_truth
    line: "CASH: Show me your paper. The original one."
    reply:
      - "(Haverill's 1849 claim deed is real. The newer claims were sold over it by an H.T. land office. Cash files a counter-claim with Sheriff Gallow.)"
      - "GALLOW: First honest claim dispute I've had in Pickaxe. You'll want a scarf for the hearing."
      - "(Haverill keeps one seam, and the families keep the rest. He stops haunting. He misses it.)"
    effects: {honor: 3, money_usd: 0, flags_set: [haverill_claim]}
```
- **Posse line (Wick):** "Jeremiah! You old fraud! You haunted me in 'fifty-one!" **HAVERILL:** "You
  never left, Wick!" **WICK:** "I was asleep!"

### Bounty 12: "Whiteout" Bettany Crowe
- **Wanted for:** robbing supply sleds only during blizzards, when nobody can see her. Then robbing
  the rescue parties. **Where:** the Frostbite Ridge passes, Hollerhorn, Ch4, a scripted blizzard.
- **Gameplay:** visibility near zero. Track by sound: her sled bells (she forgot to take them off),
  then by her complaints. Lettie in the posse reads the snow even here.

> **LETTIE:** *(if present)* Sled. Two dogs. Bells. She's left the bells on.
> **CROWE:** *(somewhere in the white)* I CAN HEAR YOU. Nobody's supposed to be out in this!
> **CASH:** You are!
> **CROWE:** I'm a PROFESSIONAL!

```choice
id: bounty_12.crowe
prompt: "CROWE: (dragged out of a snowdrift by the collar, blue-lipped) Fine. Fine! Just get me somewhere warm."
witnesses: [posse]
options:
  - key: a
    label: "Get her warm. Then in."
    tag: kind
    line: "CASH: (wrapping his coat round her) Pickaxe. The cell has a stove."
    reply:
      - "CROWE: (teeth chattering) You're a strange outlaw."
      - "CASH: I'm a cold outlaw."
      - "(Gallow, at turn-in) 'You gave her your coat. In Pickaxe. Write that down.'"
    effects: {honor: 2, money_usd: 140}
  - key: b
    label: "Leave her to the snow."
    line: "CASH: You robbed the rescue parties. The snow can have you."
    reply:
      - "(He rides away. The bounty pays dead when she is found in the thaw.)"
    effects: {honor: -5, money_usd: 70, flags_set: [crowe_left]}
  - key: c
    label: "Make her the rescue party."
    line: "CASH: You know every pass in a whiteout. You'll guide the next sled. And the one after."
    reply:
      - "CROWE: For free?"
      - "CASH: For not being in a cell."
      - "(For the rest of Chapter 4, supply sleds to Pickaxe arrive on time. The camp's provisions improve.)"
    effects: {honor: 3, money_usd: 0, flags_set: [crowe_guide]}
```

### Bounty 13: Fergal "Ore Cart" Bain
- **Wanted for:** stealing silver ore by riding out of the Glory Hole Mine in the ore carts, sitting on
  it. Nobody looks in an ore cart. **Where:** the Glory Hole Mine (Ch4; locked during
  `ch4_glory_hole` itself, available after).
- **Gameplay:** a mine-cart chase down the old haulage tracks. Switch points, low beams ("DUCK" prompt),
  Bain throwing lumps of ore. The last stretch ends at a broken trestle: brake or jump.

> **BAIN:** *(in the cart ahead, ducking)* You're on the wrong line, outlaw! That one ends at the trestle!
> **CASH:** *(in the cart behind, reading the switch plates at speed)* So does yours!
> **BAIN:** *(looking ahead)* ...Ah.

```choice
id: bounty_13.bain
prompt: "BAIN: (both carts hurtling at the broken trestle; he's holding out a hand) Brake's jammed! Mine is! Is yours?"
timer_s: 6
default: b
witnesses: [posse]
options:
  - key: a
    label: "Grab his hand, brake both."
    tag: kind
    line: "(CASH reaches across, takes his wrist, and hauls on his own brake with the other hand.)"
    reply:
      - "(Both carts stop a yard from the edge. BAIN looks down at a very long drop.)"
      - "BAIN: ...I'll come quiet."
    effects: {honor: 2, money_usd: 130}
  - key: b
    label: "Brake. Let him go."
    line: "(CASH brakes. Bain's cart doesn't.)"
    reply:
      - "(The bounty pays dead. The silver is never recovered. Somewhere down there it's still sitting in a cart.)"
    effects: {honor: -3, money_usd: 65}
  - key: c
    label: "Jump to his cart."
    line: "(CASH jumps, lands in Bain's cart, kicks the jammed brake free.)"
    reply:
      - "(It stops so hard they both go over the front, onto the trestle's last good beam.)"
      - "BAIN: (clinging) You're mad."
      - "CASH: I was taught to ride by a man who'd say exactly that."
    effects: {honor: 2, money_usd: 130, flags_set: [bain_trestle_jump]}
```

### Bounty 14: Peg and Polly Ruddle
- **Wanted for:** stage robbery. Peg robs the stage; Polly, identical, has an alibi in the saloon. Then
  they swap hats. Nobody has ever convicted either. **Where:** Last Resort and the road out, the
  Scorch, Ch5. **Gameplay:** a deduction scene. Both sisters claim to be Polly. Ask three questions,
  watch tells (Pip in the posse notices hands; Hen notices dust; Twins in the posse are useless and
  delighted).

> **PEG:** I'm Polly.
> **POLLY:** I'm Polly.
> **CASH:** Then which of you robbed the stage?
> **BOTH:** Peg.
> **AMOS:** *(if the Twins are in the posse)* We do this! We do exactly this!
> **ABSALOM:** Only he does it worse.
> **AMOS:** I do it BETTER.
> **PEG and POLLY:** *(together, fascinated)* ...Do you two hate each other too?

```choice
id: bounty_14.ruddle
prompt: "CASH: (to the one with saddle sores she's trying not to show) You. Sit down."
witnesses: [posse]
options:
  - key: a
    label: "Take Peg. Leave Polly."
    line: "CASH: Peg robbed it. Polly lied for her. Lying for your sister's not a bounty."
    reply:
      - "POLLY: (to Peg, hugging her) I'll bring you a cake with a file in it."
      - "PEG: Bring a cake with a CAKE in it. They'll check."
    effects: {honor: 2, money_usd: 180}
  - key: b
    label: "Take both."
    tag: rough
    line: "CASH: Both. I can't tell you apart and neither can the judge."
    reply:
      - "(Mr. Mold, at turn-in) 'Two for the price of one. And they're the same size. That's a saving.'"
    effects: {honor: -1, money_usd: 240}
  - key: c
    label: "Shoot it out."
    line: "(Both sisters draw. Identically.)"
    reply:
      - "(The fight is confusing. The payout is not.)"
    effects: {honor: -3, money_usd: 90}
```
- **Posse line (Pip):** "The real Polly bites her nails. That one's been biting them since we sat down. The other's been sitting like it hurts." (No Cover effect.)


### Bounty 15: Horton Cadogan and the Brass Mule
- **Wanted for:** nothing, officially. The notice is pinned to Mr. Mold's coffin rack by Mr. Mold
  himself: Cadogan is an Ironside bagman who carries the H.T.'s money to Scorch claim-jumpers. Scorch
  law allows a bounty on stolen *property*, and the mule, Mr. Mold has established, was stolen from
  the Last Resort livery. The bounty is on the **Brass Mule** (a pack mule in riveted armour).
- **Where:** the Mild Peril road, Ch5 (from `ch5_the_bank_job` on; Ironside Heat active).
- **Gameplay:** catch the mule, not the man. Two Ironside guards, **Sergeant Dace Stagg** and
  **Private Ord Burr**, ride escort. Shooting the mule is impossible (armour) and costs honor if
  attempted. Lasso it; it drags; Biscuit wins the tug.

> **STAGG:** Ironside business. Ride on.
> **CASH:** I'm here for the mule.
> **STAGG:** *(beat)* The mule.
> **CADOGAN:** *(sweating, from the saddle)* He's here for the MULE, Sergeant!
> **BURR:** Coldwell said the heir'd be smart. Didn't say he'd want the mule.
> **STAGG:** Shut up, Burr.

**Cover note:** if Cash is identified by Ironside in front of gang members (pre-reveal), the guards'
line is "Coldwell wants the *rich boy* alive enough to sign. Rest of you, nobody's paying for." Cover
-10 unless Cash immediately says one of the three standard answers (blame: "Rich boy? Look at my
boots."; deflect: draw and shoot first; half_truth: "Coldwell thinks everyone's rich. He's never been
poor long enough to tell.").

```choice
id: bounty_15.cadogan
prompt: "CADOGAN: (the guards down or fled, the mule lassoed, saddlebags full of H.T. banknotes) That's company money! That's Mr. Harrowgate's money!"
witnesses: [posse]
options:
  - key: a
    label: "Mule to Mold. Money to the claims."
    tag: kind
    line: "CASH: The mule goes back to the livery. The money goes back to the claims it was meant to steal."
    reply:
      - "(Cash rides the Scorch handing banknotes to the very claim-holders the jumpers were paid to run off. One old prospector looks at the H.T. seal and laughs until he sits down.)"
      - "MOLD: (at turn-in) A live mule. And a live bagman. I'm being starved out of business."
    effects: {honor: 3, money_usd: 220, flags_set: [cadogan_redistributed]}
  - key: b
    label: "Keep the money."
    tag: rough
    line: "CASH: The mule goes back. The saddlebags come with me."
    reply:
      - "(It's $600. It's the Plan of Consolidation's money. Virgil, at camp, approves. Nobody else is told.)"
    effects: {honor: -3, money_usd: 820, flags_set: [cadogan_kept]}
  - key: c
    label: "Send Cadogan home with a message."
    line: "CASH: Ride back to Coldwell. Tell him Mr. Harrowgate's mule has been returned to its rightful owner."
    reply:
      - "CADOGAN: He'll kill me."
      - "CASH: Then don't ride back. Ride on."
      - "(Cadogan rides on. Systems: `cadogan_route_closed` drops Scorch Ironside Heat by one badge; the bagman route is closed.)"
    effects: {honor: 2, money_usd: 220, flags_set: [cadogan_route_closed]}
```

### Bounty 16: "Wind Wagon" Etta Mae Hawley
- **Wanted for:** robbing stagecoaches from a wagon with a sail on it. She can't be caught on a horse
  across the Gypsum Flats, a dry lake bed where the wind always blows west. **Where:** the Scorch,
  Ch5. **Gameplay:** a chase across the flat. A horse can't catch her downwind; Cash must cut across
  the wind, use the flat's salt ridges, or (option) build his own sail from a tent and a camp cot
  (Goldie or Dee in the posse helps).

> **ETTA MAE:** *(tacking past at forty miles an hour, hair everywhere)* Wind's mine, cowboy! Always has been!
> **CASH:** *(at a gallop, losing)* You're going to run out of lake!
> **ETTA MAE:** Lake's thirty miles long!
> **CASH:** ...That's a lot of lake.

```choice
id: bounty_16.windwagon
prompt: "ETTA MAE: (her mast snapped, sitting on the salt with her chin in her hands) Well. Go on. I'm not running. I can't run. I only sail."
witnesses: [posse]
options:
  - key: a
    label: "Bring her in."
    line: "CASH: Up you get. I'll tow the wagon."
    reply:
      - "ETTA MAE: Tow it gentle. She's never been towed."
    effects: {honor: 1, money_usd: 170}
  - key: b
    label: "Dead."
    line: "(Etta Mae pulls a flare pistol. It's a bad idea on a dry lake.)"
    reply:
      - "(The bounty pays dead. The wind wagon sits on the flat for the rest of the game, its sail slowly fraying. Players tend to stand next to it.)"
    effects: {honor: -3, money_usd: 85}
  - key: c
    label: "Hire the wagon."
    tag: half_truth
    line: "CASH: The People's Line will need a fast way across the Flats for messages. You'll carry them."
    reply:
      - "ETTA MAE: The what?"
      - "CASH: A railroad. On paper."
      - "ETTA MAE: (looking at her sail) A railroad's just a wagon that's afraid of the wind."
      - "(Unlocks a one-time Ch7 courier option: Etta Mae carries a message to the Scorch riders in half the time.)"
    effects: {honor: 2, money_usd: 0, flags_set: [etta_courier]}
```

### Bounty 17: Ellis "Never-Shows" Tibbett
- **Wanted for:** challenging gunmen to noon duels and robbing their houses while they wait in the
  street. Has never fired a shot. Has never been caught. **Where:** Last Resort main street, Ch5 (after
  `ch5_high_noon_ish`, which the joke deliberately echoes).
- **Gameplay:** Cash accepts the challenge, then goes *to Tibbett's house* instead. Tibbett is there,
  robbing Cash's room at the hotel he assumes Cash is staying at. The "duel" happens in a hotel
  corridor at ten paces, with room-service trolleys.

> **TIBBETT:** *(caught in the corridor, Cash's saddlebag over his shoulder)* You're supposed to be in the street!
> **CASH:** I've waited in streets before. *(beat)* I didn't have a good time.
> **TIBBETT:** It's NOON. That's the rule. The street at noon!
> **CASH:** What's in the bag?
> **TIBBETT:** *(looking inside)* ...A letter from your mother, eleven ties and a book on etiquette. Who ARE you?

`[COVER: if any gang member is in the posse, the bag's contents cost -5 Cover unless Cash says "Stole it. All of it. Off a dandy in Adequate." (blame, +5).]`

```choice
id: bounty_17.tibbett
prompt: "TIBBETT: (at ten paces, a hotel trolley between them) Well? It's noon. Draw, if you're going to."
timer_s: 5
default: c
witnesses: [posse]
options:
  - key: a
    label: "Draw. Shoot the bag strap."
    line: "(CASH draws. The saddlebag drops. TIBBETT, who has never been shot at, faints.)"
    reply:
      - "(He wakes in the cell. 'Did I lose?' 'You fainted.' 'Is that worse?')"
    effects: {honor: 1, money_usd: 300}
  - key: b
    label: "Draw. Shoot him."
    line: "(CASH draws. Tibbett doesn't, because Tibbett never has.)"
    reply:
      - "(The corridor goes quiet. The posse doesn't look at Cash for a while. The bounty pays dead.)"
    effects: {honor: -8, money_usd: 150}
  - key: c
    label: "Don't draw."
    tag: kind
    line: "(CASH stands there. TIBBETT stands there. Noon passes. Five past noon.)"
    reply:
      - "TIBBETT: (finally, quietly) Nobody's ever not drawn."
      - "CASH: Nobody's ever stayed. Put the bag down."
      - "(He does. He comes in. On the way out he asks Cash who taught him to wait. 'A very boring tutor,' Cash says.)"
    effects: {honor: 3, money_usd: 300}
```

### Bounty 18: Gaspard "the Fog" Babineaux
- **Wanted for:** fog piracy: he robs barges only in morning fog, from a skiff with muffled oars, and
  is gone before it lifts. **Where:** the channels below Crawdad Landing, Mudcat Bayou, Ch6.
- **Gameplay:** a pursuit by canoe in thick fog. Track by sound only (the screen whitens; audio
  panning). His tell: he hums. Badly. Dee or Hen in the posse identify the tune.

> **HEN:** *(if present, whispering)* He's humming. Left channel. He's humming the dirge from the Crawdad Landing funeral band, and he's flat.
> **BABINEAUX:** *(somewhere in the white)* I am NOT flat!
> **CASH:** *(automatically)* You're a quarter-tone under on the third bar.
> **BABINEAUX:** *(offended, louder)* WHO said that?

`[HABIT CHECK: refined (the quarter-tone) / rough ("You're flat.") | -2 if gang]`

```choice
id: bounty_18.babineaux
prompt: "BABINEAUX: (his skiff nosed into the reeds, fog lifting, oars up) Bon. You found me by ear. I respect an ear."
witnesses: [posse]
options:
  - key: a
    label: "Alive, by canoe."
    line: "CASH: Paddle ahead of me. Hum if you like. In tune."
    reply:
      - "(He hums all the way to the Landing. In tune. Constable Lessard is moved.)"
    effects: {honor: 1, money_usd: 130}
  - key: b
    label: "Dead."
    line: "(Babineaux reaches under the thwart.)"
    reply:
      - "(The fog closes again. When it lifts, the skiff is empty.)"
    effects: {honor: -2, money_usd: 65}
  - key: c
    label: "Fog work for the Bottomfeeders."
    line: "CASH: Ophelia Gristle could use a man who moves in fog. Against Ironside barges, not farmers'."
    reply:
      - "BABINEAUX: Ophelia? She'll drown me."
      - "CASH: Tell her I sent you."
      - "BABINEAUX: She'll drown me SLOWER."
      - "(If Bottomfeeders allied: +1 to the Ch6 bayou ambush odds; Ophelia, at camp: 'You sent me the Fog. He hums. I love him.')"
    effects: {honor: 2, money_usd: 0, flags_set: [babineaux_bottomfeeders]}
```

### Bounty 19: Madame Sabine Fauchon
- **Wanted for:** cheating at cards on the riverboat *Delta Dawdler*, then cheating the men she cheated
  out of their right to complain by marrying one. (She's a widow now. He choked on a winning hand.
  Probably.) **Where:** aboard the *Delta Dawdler*, Mudcat Bayou to Grand Terminus run, Ch6.
- **Gameplay:** sit at her table (uses the poker system in activities.md, section 1). Catch her
  cheating three times (holdout sleeve, marked deck, mirror in the teapot). Non-violent route: beat her
  at her own table *without cheating*, then accuse her in front of the passengers.

> **SABINE:** You play like a man who learned at a club, chéri. All those manners. All that money. None of it yours, I think.
> **CASH:** I learned in a stable.
> **SABINE:** *(smiling)* A very well-kept stable.

`[COVER: Ophelia Gristle (if present as an ally) or any gang member at the table: Sabine's reads cost -2 each unless deflected: "I learned from a riverboat dealer. Ask Ophelia."]`

```choice
id: bounty_19.fauchon
prompt: "SABINE: (holdout sleeve exposed in front of the whole saloon, perfectly calm) Well. What now, stable boy?"
witnesses: [posse]
options:
  - key: a
    label: "Hand her to the purser."
    line: "CASH: The purser has a cabin with a lock. Then the constable at the landing."
    reply:
      - "SABINE: (rising, offering her arm) Walk me, then. If I'm to be arrested, I'll be arrested by someone with posture."
    effects: {honor: 1, money_usd: 200}
  - key: b
    label: "Return every pot."
    tag: kind
    line: "CASH: Everyone at this table gets back what she took from them tonight. Then the purser."
    reply:
      - "(The saloon cheers. The cheated passengers tip Cash. One old farmer won't take his money back: 'It was worth it to see her face.')"
    effects: {honor: 3, money_usd: 200, flags_set: [fauchon_returned]}
  - key: c
    label: "Let her go at the next landing."
    tag: half_truth
    line: "CASH: Off at the next landing. Never board the Dawdler again. And you owe me one."
    reply:
      - "SABINE: (amused) One what?"
      - "CASH: Read. You read people. One day I'll need someone read."
      - "(Ch7: Sabine can be hired at the Railway Club to read a Board member. She reads Thaddeus in four seconds and leaves.)"
    effects: {honor: 0, money_usd: 0, flags_set: [fauchon_owes]}
```

### Bounty 20: Elzéar "Gatorback" Batiste
- **Wanted for:** poaching alligators on a scale that has offended the alligators. Rides one, named
  Forbearance, to check his traps. **Where:** the Stiltwater backwaters, Ch6.
- **Gameplay:** a swamp pursuit; Batiste riding Forbearance through channels too narrow for a skiff. Then
  a standoff on a hide-drying platform. Shooting Forbearance is not an option the game offers.

> **BATISTE:** *(astride an eleven-foot alligator)* Forbearance don't like strangers!
> **CASH:** Forbearance doesn't like YOU. Look at her eyes.
> **BATISTE:** *(looking down)* ...She's been looking at me like that for a week.

```choice
id: bounty_20.batiste
prompt: "BATISTE: (on the platform; Forbearance circling below, very interested) Take me in! Take me in quick, before she figures out the platform's low!"
witnesses: [posse]
options:
  - key: a
    label: "Take him in. Free the traps."
    tag: kind
    line: "CASH: Every trap, opened. Then the Landing."
    reply:
      - "(Cash and the posse open thirty traps. Forbearance watches. When they leave, she leaves the other way.)"
    effects: {honor: 2, money_usd: 160, flags_set: [batiste_traps_freed]}
  - key: b
    label: "Dead."
    line: "(Batiste draws on Cash. On the platform. Over the water.)"
    reply:
      - "(He goes in. Forbearance makes the decision for the posse.)"
      - "LESSARD: (at turn-in) The gators will be... less disappointed than usual."
    effects: {honor: -3, money_usd: 80}
  - key: c
    label: "Leave him on the platform."
    tag: rough
    line: "CASH: You and Forbearance have things to talk about."
    reply:
      - "BATISTE: You can't LEAVE me!"
      - "(Cash leaves him. A day later Batiste walks into the Landing on his own, soaked, and turns himself in. The bounty pays to whoever brought him: the clerk decides that's Forbearance, and puts it in the town's gator-feeding fund.)"
    effects: {honor: -1, money_usd: 0, flags_set: [batiste_patience]}
```

### Bounty 21: "Lamplighter" Rafferty Gurney
- **Wanted for:** burgling the townhouses of the Grand Terminus Heights while doing his rounds as a
  municipal lamplighter. He lights the lamp outside, goes in through the window above it, lights the
  next. Precinct Four has known for a year; they can't catch him on the roofs.
- **Where:** the Heights, Grand Terminus, Ch7, dusk. **Gameplay:** a rooftop chase along the lamp
  route. He's lighting as he goes, so the route is visible; Cash must get ahead by guessing the next
  street (Pratt or Wick in the posse can read the lamp schedule). At the last house he's mid-burglary
  in a drawing room Cash recognises.

> **GURNEY:** *(caught in a drawing room, holding a silver inkstand)* How'd you get ahead of me? Nobody gets ahead of me!
> **CASH:** *(looking round the room, quietly)* This is the Fitzwalter-Vane house. The inkstand's plate. The real one's in the study, behind the false shelf, third from the left.
> **GURNEY:** *(beat)* ...How do you know that?
> **CASH:** I was at a dinner here. *(beat)* I was the waiter.

`[COVER: -10 if a gang member is in the posse unless the player chooses deflect ("I robbed it last spring. Didn't you read about it?") +5, or the reveal has happened.]`

```choice
id: bounty_21.gurney
prompt: "GURNEY: (taper still lit, smoke curling) So? You taking me in, or are we both robbing the colonel?"
witnesses: [posse]
options:
  - key: a
    label: "Take him in."
    line: "CASH: Precinct Four. Light the way."
    reply:
      - "(Gurney lights every lamp on the walk to the precinct, out of habit. Sergeant Blewitt watches them come up the street like a procession.)"
      - "BLEWITT: A year. A year I've been after him. You did it in one evening, in a borrowed coat. I'm noting it."
    effects: {honor: 2, money_usd: 210}
  - key: b
    label: "Rob the colonel. Then take him in."
    tag: rough
    line: "CASH: Third shelf from the left."
    reply:
      - "(They open it together. The real inkstand, and $300 in bonds. Cash takes the bonds. Then takes Gurney in.)"
      - "GURNEY: (at the precinct door) That's hypocrisy."
      - "CASH: That's Grand Terminus."
    effects: {honor: -3, money_usd: 510}
  - key: c
    label: "Dead."
    line: "(Gurney throws the lit taper at the curtains and runs for the window.)"
    reply:
      - "(Cash puts out the curtains first. Then fires. The bounty pays dead. The house does not burn.)"
    effects: {honor: -2, money_usd: 105}
```

### Bounty 22: Leland Tremlett, the Patent Kid
- **Wanted for:** stealing inventions from the Palace of Progress exhibits and patenting them before
  their inventors. He is nineteen. He holds forty-one patents, including one for "a pocket", which is
  being contested. **Where:** the Palace of Progress, Grand Terminus, Ch7 (before the Convention).
- **Gameplay:** a chase through the exhibition halls among working machines: a steam loom, a moving
  staircase that only goes down, a "Self-Rocking Cradle" and an electric fan the size of a barn door.
  Winnie, if met at the Palace, gives directions over a speaking tube.

> **WINNIE:** *(over a speaking tube, if Cash has met her at the Palace)* He's heading for the agricultural hall. Don't let him reach the threshing engine; he'll patent it.
> **TREMLETT:** *(running)* Everything's patentable if you're quick!
> **CASH:** *(running)* You patented a POCKET!
> **TREMLETT:** And it's PENDING!

```choice
id: bounty_22.tremlett
prompt: "TREMLETT: (pinned against the barn-door fan, which is off, thankfully) Fine! Fine! Arrest me! I'll patent the arrest!"
witnesses: [posse]
options:
  - key: a
    label: "Patents back to the inventors."
    tag: kind
    line: "CASH: Every patent you filed. Signed back to the person who built the thing. Then Precinct Four."
    reply:
      - "(Tremlett signs forty transfers. The pocket he keeps. Nobody else wants it.)"
      - "(Over the following days, at the Palace: thirty grateful inventors. One of them, an old woman with a better threshing engine, pins a brass medal on Cash: 'For Services to the Pocket.')"
    effects: {honor: 3, money_usd: 170, flags_set: [tremlett_patents_returned]}
  - key: b
    label: "Just the precinct."
    line: "CASH: Precinct Four. The courts can sort out the patents."
    reply:
      - "BLEWITT: (at turn-in) The courts. Hm. They'll sort them out in about nine years."
    effects: {honor: 1, money_usd: 170}
  - key: c
    label: "Turn the fan on."
    tag: cruel
    line: "(CASH reaches for the lever.)"
    reply:
      - "TREMLETT: (screaming, hair vertical) ALL RIGHT! ALL RIGHT! I CONFESS! I CONFESS TO THE POCKET!"
      - "(He's taken alive, windblown and very cooperative. The fan's inventor files a complaint about misuse.)"
    effects: {honor: -1, money_usd: 170}
```

### Bounty 23: "Mother" Mehetabel Halloran
- **Wanted for:** running the Grand Terminus waterfront through the Lading Street Mothers, a dock
  gang that extorts "insurance" from longshoremen and fishwives. She calls every one of her thugs
  "my boy". She is fifty-eight. She has broken a man's arm with a ledger.
- **Where:** the Long Wharf, Grand Terminus, Ch7. **Gameplay:** an assault on her counting-house on
  the wharf: brawl through a warehouse of crates, then a fight on the swinging arm of a cargo crane
  over the water. Hob in the posse fights alongside; Nell in the posse knows the wharf.

> **MOTHER HALLORAN:** *(from the crane cab)* You're hurting my boys!
> **CASH:** Your boys break fishwives' carts!
> **MOTHER HALLORAN:** *(scandalised)* Only the carts! Never the WIVES! I raised them RIGHT!
> **HOB:** *(if present, laying one of her boys gently on a crate)* There you go, friend. Have a sit.

```choice
id: bounty_23.halloran
prompt: "MOTHER HALLORAN: (on the crane arm, over the water, ledger clutched to her chest) You'll not take my ledger! Forty years of insurance is in this book!"
witnesses: [posse]
options:
  - key: a
    label: "Alive; the ledger to the wharf."
    tag: kind
    line: "CASH: You're coming in alive. And every name in that ledger gets read out on the wharf, and every one gets their money back."
    reply:
      - "MOTHER HALLORAN: (lowering the ledger, oddly moved) ...You'd read it OUT? Every one?"
      - "CASH: Every one."
      - "MOTHER HALLORAN: Nobody's ever read my book. (beat) My handwriting's lovely."
      - "(He reads it out at the wharf. It takes an hour. Fishwives cheer each name. Her handwriting is lovely.)"
    effects: {honor: 4, money_usd: 260, flags_set: [halloran_ledger_read]}
  - key: b
    label: "Swing the crane."
    line: "(CASH throws the crane lever. The arm swings out.)"
    reply:
      - "(She goes into the harbour. She is fished out, alive and furious, by the fishwives she extorted. They take their time. The bounty pays alive.)"
    effects: {honor: 0, money_usd: 260}
  - key: c
    label: "Dead."
    line: "(She draws a pocket pistol from the ledger's hollowed spine.)"
    reply:
      - "(The ledger goes into the harbour with her. The wharf's money goes with it. Nobody cheers.)"
    effects: {honor: -4, money_usd: 130}
```
- **Posse line (Nell):** "Ledgers. Every crook in this city keeps one. Your uncle's got the biggest."
  *(Pre-reveal: Cover -5. Nell isn't supposed to know he has an uncle; she's guessing from his face,
  and she's right. Answer half_truth: "Everybody's got an uncle, Nell." +5.)*

### Bounty 24: "Taxman" Lowell Throssel
- **Wanted for:** posing as a Territory revenue officer and collecting "still duty" from every
  moonshiner in Hickory Hollows. There is no still duty. There may be, after statehood. He's getting in
  early. **Where:** Hickory Hollows, Epilogue (Second Thoughts board; Deputy Kimber).
- **Gameplay:** follow his collection round from still to still, watching each moonshiner pay him.
  Granny Sorrow knows exactly what he is and has been paying him in a special batch. The capture is
  at her still, where he's drunk the special batch.

> **GRANNY SORROW:** Oh, he pays his respects every month, sugar. And I pay him mine. *(she pats a jug)* In the Number Nine.
> **THROSSEL:** *(on his back in the leaves, holding a ledger, very happy)* I am the TAX. I am the Territory's TAX.
> **CASH:** How much Number Nine did he have?
> **GRANNY SORROW:** Oh, a sip. Number Nine's a sip.

```choice
id: bounty_24.throssel
prompt: "THROSSEL: (seeing three of Cash) Which one of you is arresting me? I'll go with the middle one."
witnesses: [posse]
options:
  - key: a
    label: "Alive; refund the hollows."
    tag: kind
    line: "CASH: Alive. And every still gets its duty back."
    reply:
      - "(A tour of the Hollows giving money back to moonshiners, each of whom offers Cash a jug. Accepting all of them is possible. It is not advised.)"
      - "KIMBER: (at turn-in) Alive. On reflection, good. On further reflection, how much has he had?"
    effects: {honor: 3, money_usd: 180}
  - key: b
    label: "Keep the duty."
    tag: rough
    line: "CASH: Alive. The satchel stays with me. Call it a duty on duties."
    reply:
      - "GRANNY SORROW: (watching him go) Takes one to know one, sugar. You come back for Number Nine."
    effects: {honor: -2, money_usd: 420}
  - key: c
    label: "Leave him to Granny."
    line: "CASH: Granny Sorrow can keep him. Till he's sober."
    reply:
      - "GRANNY SORROW: Oh, sugar. Number Nine. That could be Thursday."
      - "(Throssel is delivered to the courthouse steps on Thursday by two Hollow Jug boys, very polite and very sober. The bounty is paid to Granny Sorrow, who gives Cash half.)"
    effects: {honor: 1, money_usd: 90, flags_set: [throssel_granny]}
```

### Bounty 25: "Ma" Dorrit Dunkle and the Dunkle Collectors
- **Wanted for:** collecting bounties on people who weren't wanted, by putting up posters for them
  first. The Collectors are Ma and her sons **Boyd** and **Ewan** and nine-year-old granddaughter
  **Lorrie**, who keeps the books.
- **How it unlocks:** posted on the Second Thoughts board in the epilogue, *or* earlier if Cash reaches
  four stars twice in any region (the Dunkles come for him; see section 5, bounty hunters). The Dunkles
  are the recurring systemic bounty-hunter crew in this file. Their contract is the payoff.
- **Gameplay:** they've put up a poster for Cash with a $1,000 bounty in their own handwriting. The
  contract is a three-stage ambush in reverse: Cash baits them with his own poster, lets them "capture"
  him, and turns it round in their camp.

> **MA DUNKLE:** *(tying Cash to a chair, delighted)* A thousand dollars! Boys, we're rich!
> **CASH:** *(tied)* Who's paying?
> **MA DUNKLE:** The poster says a thousand.
> **CASH:** Who printed the poster?
> **LORRIE:** *(nine, at a little desk, not looking up from the ledger)* We did, Gran.
> **MA DUNKLE:** *(beat)* ...Don't tell him that, Lorrie.

```choice
id: bounty_25.dunkle
prompt: "MA DUNKLE: (the chair empty, the ropes on the floor, Cash behind her holding her gun) How'd you— I tied that myself!"
witnesses: [posse]
options:
  - key: a
    label: "All of them. Alive."
    tag: kind
    line: "CASH: All of you. Alive. Lorrie brings the ledger."
    reply:
      - "LORRIE: (closing it, sighing) I told you this would happen, Gran. I said 'the tall one reads'."
      - "(At the courthouse, Lorrie's ledger convicts her own family. Deputy Kimber offers her a job. On reflection, she accepts.)"
    effects: {honor: 3, money_usd: 400, flags_set: [dunkles_jailed]}
  - key: b
    label: "Dead."
    line: "(Boyd and Ewan come through the door with shotguns.)"
    reply:
      - "(A short, ugly fight in a small cabin. Lorrie hides under the desk. Cash takes her to Second Thoughts afterwards. Nobody speaks the whole ride.)"
    effects: {honor: -6, money_usd: 200}
  - key: c
    label: "Make them print the truth."
    line: "CASH: You've got a press. Print a poster for every man you lied about. 'NOT WANTED.' Big letters."
    reply:
      - "MA DUNKLE: (aghast) That's not a living!"
      - "CASH: It's a printing business. The Second Thoughts Gazette needs one. They revise a lot."
      - "(Epilogue: the Dunkles become printers. Their NOT WANTED posters go up on every board in the Territory; one of them is for Corny Webb, and he has it framed.)"
    effects: {honor: 3, money_usd: 0, flags_set: [dunkles_printers]}
```

---

## 4. Lawmen at each wanted level

Lawmen want "Cash Calloway" for crimes. They have no idea he is an heir, and if told, they don't care
(Bligh: "I don't care whose son you are."). Lines are pooled per star level; systems pick by context
(`spotted`, `pursuit`, `combat`, `lost_him`, `search`). Local sheriffs' named lines take priority in
their own towns. Bligh and Gage appear in person only at 4 and 5 stars, and never in a town where a
scripted mission is running.

### 1 star: "Somebody saw something"
Town deputies, a sheriff on foot. Curious, not committed.
- `spotted`: "You there. Yes, you. The tall one with the... posture."
- `spotted`: "Hold up, friend. Somebody said a man of your description did something. I'll be honest, I didn't write down what."
- `spotted`: "Sheriff wants a word. Just a word. Possibly a few words. Possibly a fine."
- `pursuit`: "Don't run! Running's a separate thing!"
- `pursuit`: "Oh, come ON. I just sat down."
- `search`: "He went thataway. Or thataway. I was looking at his hat."
- `lost_him`: "Well. He's not here. That's something to put in the report. 'Not here.'"
- `lost_him`: "I'll tell the sheriff he got away. He'll ask how. I'll say 'quickly'."

**Sheriff Fitch (Adequate) at 1 star:**
- "Ordinance three. No loitering with intent. Now I don't know your intent, but you're loitering *at* me."
- "Mister, I've got you for a twenty-five-cent fine and a frown. Don't make it a fifty-cent fine."
- "Adequate's a quiet town. It's in the bylaws. Bylaw one, in fact."

### 2 stars: "Wanted in town"
Sheriff and deputies on horses. Guns out, not yet fired.
- `spotted`: "That's him! That's the fella from the thing!"
- `spotted`: "Hands where I can see 'em! No, the other way up!"
- `pursuit`: "He's heading for the livery! Somebody tell Crump not to rent him anything!"
- `pursuit`: "Cut him off at the general store! No, don't go IN the general store!"
- `combat`: "He's shooting! Why does he shoot so tidy?"
- `combat`: "Get down behind the water trough! It's the only thing in this town that's bulletproof!"
- `search`: "Check the saloon. Check the barber's. Check the bath, he looks like a bath man."
- `lost_him`: "Lost him. Sheriff's gonna make me do the forms."

**Sheriff Fitch at 2 stars:**
- "That's assault on an ordinance, mister! I mean an officer! It's both!"
- "Ordinance eleven: no discharging firearms on a Sunday. It's Tuesday, but I'm counting it in advance."
- *(pencilling as he runs)* "I'm writing a new ordinance. Right now. 'No being you.'"

**Sheriff Gallow (Pickaxe) at 2 stars:**
- "You'll freeze before I catch you. I'll catch you after. I'm patient. Winter's patient."
- "Running in snow. Very clever. You've left the clearest tracks in the Territory."

**Deputy Clegg (Splinter) at 2 stars:**
- "I don't care what you did to the company. I care what you did in my street."
- "Company bulls want you. I want you first. Real dollars. Not scrip."

### 3 stars: "Wanted in the region"
Posses: six to ten riders, a deputy with a list. Shots fired.
- `spotted`: "Posse! Posse, he's here! Somebody blow the... we don't have a horn. SHOUT!"
- `spotted`: "That's Cash Calloway. I know the face from the poster. It's a better face than the poster."
- `spotted`: "That's him. Potato in a hat. ...No, wait, they did the new poster. Cheekbones."
- `pursuit`: "Spread out! Flank him! No, the OTHER flank!"
- `pursuit`: "He's riding a gold horse! How do you lose a man on a GOLD HORSE?"
- `pursuit`: "That horse is faster than the law allows!"
- `combat`: "He's not even aiming! He's not even— OW!"
- `combat`: "He's got a lady with dynamite! Everyone get back from the lady!" *(if Goldie present)*
- `combat`: "He's got a man reading Latin at us!" *(if Pratt present)*
- `search`: "Fan out by the creek. Check under the bridge. Check behind the bridge. Check the bridge."
- `search`: "He'll be in the hills. They're always in the hills. Why are there so many hills?"
- `lost_him`: "Somebody tell the marshal we lost him. Not me. I told her last time."

### 4 stars: "Marshal Service"
Federal Marshal Temperance Bligh's task force arrives. Bligh reads counts aloud. Gage keeps the
ledger and gets the count wrong.

**Bligh:**
- `spotted`: "Cash Calloway. I have your list right here. It's a long list. Stand still while I read it."
- `spotted`: "Count one: robbery of the mail. Count two: robbery of the express. Count three: running away from me, which isn't a crime, but I'm noting it."
- `pursuit`: "You can run, Calloway. I've got a horse and a ledger. One of them doesn't get tired."
- `pursuit`: "I chased the Pocket Creek gang for eleven years. You're not even my longest."
- `combat`: "Count nine: shooting at a federal officer. Count ten: missing. On purpose. That's insulting."
- `combat`: "Hold your fire, men! I want him to hear count eleven!"
- `combat`: "Somebody is paying for my posse, Calloway. When I find out who, you'll both be in the same cell."
- `search`: "Check the river. He likes rivers. He washes in them. Most outlaws don't."
- `lost_him`: "Gone again. Gage, write it down. 'Calloway, gone again.' Underline 'again'."
- `lost_him`: "I'll get him. Not today. Today's for paperwork."

**Gage:**
- `spotted`: "Marshal! It's him! Count... count four? Or are we on five?"
- `pursuit`: "Marshal says stop or she'll read you the whole list!"
- `pursuit`: "That's a count! Riding away is a... it's not a count, is it, Marshal?"
- `combat`: "Marshal, he shot my hat! Is shooting my hat a count?"
- `combat`: "He's whistling while he shoots! Marshal, is it a waltz? It sounds like a waltz!"
- `lost_him`: "I've got him down for nineteen counts, Marshal. Or twenty-one. I dropped the page."

**Bligh, after Chapter 6 (she has read the Ledger):**
- "Calloway. I know who paid for my posse now. It doesn't mean I've stopped chasing you. It means I've started chasing him too."
- "Count twenty-six: being right about your uncle. Not a crime. Still noting it."
- "I'll arrest you after the Convention. Don't make me arrest you during."

### 5 stars: "Dead or Alive"
The full task force; hired guns; roadblocks; riflemen on rooftops. In Chapter 5 and after (when the
Article XII conviction matters), Bligh uses the poster's own words.
- `spotted`: "It says dead or alive, Calloway. I'd rather alive. I'm the only one here who would."
- `spotted`: "Every man on this street has your face in his pocket. Most of them are hoping."
- `pursuit`: "Roadblock at the bridge! Roadblock at the ford! Roadblock at the other bridge!"
- `pursuit`: "There's two hundred men in the Territory with your poster and a rifle! Come in!"
- `combat`: "Riflemen on the rooftops! Don't hit the townsfolk! Don't hit the horse! The horse is evidence!"
- `combat`: *(Bligh, reloading)* "Count thirty. Count thirty-one. Calloway, I'm running out of page."
- `search`: "Dogs. Get the dogs. Not the Plunkett dogs, those ones are washed. Our dogs."
- `lost_him`: *(Bligh, quietly)* "...Where does a man like that learn to run like that? That's not a farm boy. That's a fox-hunt boy."
  *(No Cover effect: no gang in earshot. The line seeds her Ch6 realisation.)*

### Townsfolk reactions to wanted levels
Barks for non-combatants. Systems use these in place of `wanted_spotted` townsfolk barks where the
region bounty is above zero.
- (1 star) "Isn't that the man the sheriff was asking about? He looks nice."
- (1 star) "I'd not have guessed he was wanted. I'd have guessed he was *invited*."
- (2 stars) "Lock the shop, dear! Lock the shop! No, let him in, he might buy something!"
- (2 stars) "My wife says he's handsome. I say he's wanted. She says those aren't opposites."
- (3 stars) "There's a poster of him in the post office. I took one home. For safety."
- (3 stars) "Don't look at him. Don't look at him. ...Oh, he waved."
- (4 stars) "The Marshal's in town. That means he's in town. That means I'm going indoors."
- (4 stars) "I've seen the poster. He's taller than the poster."
- (5 stars) "Dead or alive, it says. I'd take him alive. He'd have stories."
- (5 stars) "Five hundred dollars. I could buy a cow. I could buy six cows. I don't want six cows. I want to go indoors."

---

## 5. Bounty hunters

At 3 stars and above in a region, bounty hunters join the lawmen (systems). They want the Marshal's
money, not the agency's delivery. Two kinds:

### The Dunkle Collectors (systemic crew)
Ma Dorrit Dunkle, Boyd, Ewan, and Lorrie (who keeps the books from the wagon). They appear at 3+
stars from Chapter 2, at most once per region per chapter, and escalate; Bounty 25 is the payoff.
- **MA:** "There he is, boys! That's a thousand dollars in a hat!"
- **MA:** "Gently, Boyd! He's worth more if he can stand up!"
- **MA:** "I've got a net, a rope, and a skillet. Choose, dearie."
- **MA:** "Don't you run from Ma! Nobody runs from Ma! Ewan ran from Ma in 'sixty-eight and look at him!"
- **BOYD:** "He's faster than the poster said, Ma!"
- **BOYD:** "Is he the rich fella or the outlaw fella? The poster's got both."
- **EWAN:** "I've got him! I've got... his hat. I've got his hat, Ma."
- **EWAN:** "Ma says come quiet or she'll come loud."
- **LORRIE:** *(from the wagon, not looking up)* "Gran, he's worth two hundred in Adequate, four hundred in Pickaxe, and minus fifty if Boyd breaks him."
- **LORRIE:** "Gran, the bounty's 'alive'. Stop throwing the skillet."
- **MA (escape):** "You'll keep, Calloway! Ma's got a long memory and a short temper and a wagon!"
- **MA (defeated):** "Ow. Ow. Boys, we're going home. Lorrie, write down 'next time'."

### Lady Clementine Ashbury (systemic cameo)
After her Chapter 2 introduction, Clementine can appear as a 4-star bounty hunter in any region
(systems: once per chapter, not during her own missions). She's in it for the Marshal's money and the
comedy of seeing him convicted. Her presence near gang members is a Cover hazard (bible: walking Cover
disaster).
- `spotted`: "Cornelius! Darling! Hold still, I've got a rope and four hundred dollars of opinions."
- `spotted`: "Oh, look at you. All dusty. It's like seeing a swan in a coal scuttle."
- `pursuit`: "Mon Dieu, you were never this fast at the Hunt Ball. You were never this fast at anything."
- `pursuit`: "I am going to convict you, Cornelius, and I am going to sit in the front row and eat a pear."
- `combat`: "You hold that revolver like a cake fork. Fontcourt would weep."
- `combat`: *(something filthy in French, then)* "...and your mother agrees with me."
- `lost_him`: "Run, then! It's very good for your complexion!"
- `lost_him`: "Fine! Next time I'm bringing a better horse and a worse temper!"
- **Cover lines (if a gang member is in earshot):** "*Cornelius?*" said by Clementine: -5. The player
  gets the standard three answers:
  - blame: "She's mad. She calls everybody Cornelius. She called a mule Cornelius." (+5; Clementine, if she hears: "The mule was *also* better company.")
  - deflect: "Ride!" (0; ends the scene; no gain, no loss beyond the -5)
  - half_truth: "Old flame. Very old. Very on fire." (+5; Lettie, later: "You had a flame? You?")

---

## 6. Plunkett at each Interest level

Plunkett agents never raise their voices, never lie, never shoot, and never blow Cover in front of the
gang (bible 5.4). They do not care about crimes. They care about the heir being late. Interest is shown
as grey bowler hats. Pre-reveal lines use "sir" and avoid the name "Harrowgate" when any gang member
is in earshot (systems: `gang_in_earshot` switches every line below to its *gang variant*, given in
square brackets). Post-reveal, agents use his name freely.

### 1 hat: "A gentleman of interest"
A single agent in grey watches from a distance, writes something down, tips a bowler.
- "Good afternoon, sir. Don't mind me. I'm merely noting the weather. And you."
- "The agency sends its compliments. And a map of the nearest bathhouse."
- "No, no, carry on, sir. I'm only here to be here."
- *(to a passer-by)* "Is that gentleman with the gold horse a local? Thank you. Lovely day."
- [gang variant] "Good afternoon, gentlemen. And lady. Just admiring the horse."

### 2 hats: "A gentleman of note"
Two agents. One has a lasso; one has a clipboard.
- "Sir, the agency respectfully requests that you remain exactly where you are. Thank you. Oh. You're not remaining."
- "Sir, you're expected. Not urgently. But expected."
- "If you'd like to come quietly, sir, we have a carriage. If you'd like to come loudly, we have a different carriage."
- `pursuit`: "No running in the street, sir! Well. Running in the street is perfectly legal. Do mind the pie."
- `pursuit`: "Agent Pipit, the lasso! No, Agent Pipit, the loop goes AROUND."
- **AGENT AUGIE PIPIT** (junior agent, earnest, keen, net-gun trainee, appears from 2 hats): "I've got him, Agent Wainscot! I've got— I've got a goat. I've got a goat, Agent Wainscot."
- **AGENT DELPHINE WAINSCOT** (Pipit's supervisor, tired, kind): "Put the goat down, Augie. Gently. Write 'goat' in the log."
- [gang variant] "Excuse us. Just passing. We're looking for a lost gentleman. Have you seen one?" (No Cover cost; the agent is looking straight at Cash, and that's the joke.)

### 3 hats: "The Tuttle teams"
A full lasso squad (six agents) led by a Mabel lieutenant, with a theme.
- "Positions! Positions, everyone! Tonight's theme is Spring Meadow! Pastel ropes only!"
- "Lassos up! Remember: around the *shoulders*, not the neck. We are not Ironside."
- "He's dodging! Wonderful! Agent Mabel says dodging is just dancing for people who haven't been taught."
- "Net cannon to the north exit! No, Mr. Quiet's already at the north exit. He's always at the north exit."
- `combat` (Cash fights back): "Oh dear. Oh dear, sir. That was my good bowler."
- `combat`: "Please don't punch Agent Wainscot, sir, she's just had her tea."
- `lost_him`: "We've lost him. Note for the itinerary: lost him, 3:14. Tea, 3:15."
- [gang variant] "Ladies and gentlemen of the... *outdoor profession*, the agency apologises for this intrusion. We'll only be a moment. We're here for the tall one." (Cover -5 per incident, max once per day. The gang hears "the tall one". Cash answers with the standard three:)
  - blame: "They've got me confused with a duke I robbed." (+5)
  - deflect: "Who cares! RIDE!" (0)
  - half_truth: "Plunketts chase anybody with money. I had money last Tuesday." (+5)

### 4 hats: "Senior Agent Wren is aware"
Wren himself, or Mabel, or Quiet, with the full kit: nets, lassos, string quartet in an alley,
chamomile, guest list. The **Invitation Ladder** (section 9) runs at this level.
- **WREN:** "Good evening, Mr. Harrowgate. You are cordially invited. You are, in fact, surrounded."
- **WREN:** "No hurry, sir. I've had the train held. And the next one. And the one after that, as a precaution."
- **WREN:** "Do give my regards to [last cover story Cash told]." *(systems: insert the flag text, e.g. "your dentist", "the Prussian", "the dog")*
- **WREN:** "I've taken the liberty of reserving a table. And an exit. And an alternative exit."
- **MABEL:** "Lassos UP! Tonight's theme is Midsummer Fête! Somebody start the quartet!"
- **MABEL:** "Oh, he's going over the roof! Lovely! Roof pursuits are SO romantic!"
- **MABEL:** "Agents, he's heading for the river. Ready the towels!"
- **QUIET:** *(card)* "MR. QUIET IS AT THIS EXIT."
- **QUIET:** *(card)* "AND THAT ONE."
- **QUIET:** *(card, at a window Cash is climbing out of)* "MR. QUIET ADMIRES YOUR INITIATIVE."
- **BARTY:** "I am not Agent Finch! I am a local hay bale! Please don't sit on me, sir, it compresses the disguise."
- **BARTY:** "I am not Agent Finch. I am a local... *(looks down at his costume)* ...I've forgotten, sir. I think I'm a bishop."
- [gang variant, Wren] "Good evening to you all. Please, don't let me disturb your robbery." (He tips his hat to Cash. Cover -2, tiny: "Why'd he tip his hat to YOU?" Blame: "He tips it to everybody. I saw him tip it at a mule." +5.)

### 5 hats: "Mrs. Plunkett has been informed"
The agency's whole regional office: balloon net, retrieval wagon, brass band, Mr. Quiet at every
exit simultaneously (systems: Quiet may appear at up to three exits at once; nobody explains this).
- "This is the Plunkett National Detective Agency. We never nap. You are surrounded. You are also, we're told, overdue for a haircut."
- "Mr. Harrowgate, Mrs. Plunkett has asked me to tell you she's *disappointed*. She asked me to tell you in exactly that voice."
- "Balloon crew, descend! Sir, please hold your arms up. The net's very soft. It's eiderdown."
- "Brass band, strike up the Harrowgate Quadrille! He can't resist the Quadrille!"
  *(Cash must pass a refined/rough Habit Check: refined, he stops and corrects their tempo, and is
  netted; rough, he keeps running. Pre-reveal with gang present: the refined result is a -5 slip as
  well as a capture.)*
- "Retrieval wagon to the crossroads! Pillows in position! Chamomile at the ready!"
- `lost_him`: "He's gone. Note for Mrs. Plunkett: he's gone, and he took a sandwich from the retrieval wagon. He took the *cucumber*. He's well, then."
- [gang variant] "Ladies and gentlemen, this is a lawful recovery. Please stand aside. No, not you, sir. You stand still." (Cover -10. This is the one big systemic Cover hit in the pursuit system, and it only fires if the player lets Plunkett Interest reach 5 near camp. Standard three answers:)
  - blame: "They think I'm a runaway duke. I robbed one. Kept his coat. They track the coat." (+5; the gang makes him burn the coat. He has to burn a coat.)
  - deflect: "You want to argue with a balloon, or ride?" (0)
  - half_truth: "Somebody's paying a lot to have me found. Ain't that a compliment." (+5; Virgil, pre-Ch5: "Who?" A seed of his suspicion.)

### Post-reveal Plunkett (Chapter 5 on)
The mask is off. Agents now speak to him as a client's son in front of anyone.
- "Mr. Harrowgate! Your friends are welcome to come too. We have a carriage for the gang. It's slightly smaller."
- "Good afternoon, Miss Crane. Mr. Pratt. Miss Ruiz. The agency sends its regards, and soap."
- "Mr. Harrowgate, your mother sends her love and asks you to stop being shot at."
- "Sir, after the Convention, you may be shot at as much as you like. Until then, please indulge us."
- (Ch6, after `ch6_tea_with_wren`) "Senior Agent Wren has asked us to escort you, not capture you. We're not entirely sure of the difference. Neither is he."
- (Ch7) "Mrs. Plunkett would like you to know that she has never once been late. Please don't make her start now."

---

## 7. Ironside at each Heat level

Ironside Protective Services are the impolite mirror of Plunkett. They never invite. They never
apologise. They want the heir gone, and they want the gang gone with him. Ironside is the only
pursuer that can kill Cash. Their men have short, hard, one-syllable surnames; officers named here:
**Lieutenant Wex Stark** (field commander, Ch2 on) and **Marksman Cole Drabb** (rifleman, Ch4 on).

### 1 badge: "A property concern"
Two grey coats at a depot, watching.
- "Move along. Railroad property."
- "You. With the posture. Move along."
- "This is H.T. property. Everything is H.T. property. Including where you're standing."
- [to a gang member] "Your friend's got a nice horse. Too nice. We'll be talking about that horse."

### 2 badges: "Cleared for removal"
A patrol. Weapons drawn.
- "That's him. Coldwell wants a description. Give him one: dead."
- "Ironside! Hands up. Or don't. Either's fine with me."
- "No invitations, rich boy. No carriages. No tea."
- `combat`: "Plunkett would've brought a cello. We brought a shotgun."
- `lost_him`: "Gone. Coldwell'll want to know which way. Tell him 'away'. He hates that."

### 3 badges: "Ironside detachment"
Mounted riflemen, a supply wagon of dynamite. They burn things.
- "Burn the barn. If he's in it, that's settled. If he's not, that's a barn."
- "Fan out. Shoot what moves. Shoot what doesn't move, too; it might be him being clever."
- "Don't hit the bowler-hats. Coldwell says it's paperwork."
- `combat`: "He fights like an officer. Who taught him to fight like an officer?"
- `combat`: **STARK:** "Hold the line! He's one man with a fancy horse!"
- `combat`: **STARK:** "Plunkett's got him on a list of people to *invite*. We've got him on a different list."
- `lost_him`: **STARK:** "Next time, we bring dogs. Not washed dogs. Hungry dogs."

### 4 badges: "Coldwell's men"
Drabb on a ridge with a long rifle. Stark with a squad. Glints on hilltops.
- **DRABB** (one shot, then a line, across the valley, by speaking-trumpet): "That one was close on purpose. Next one isn't."
- **DRABB:** "You duck like you were taught to fence. Bad habit. Fencers stand side-on. Easier target."
- **STARK:** "Coldwell sends his regards. He sends them in lead."
- **STARK:** "Your Plunketts aren't here, rich boy. Nobody's here but us and the buzzards."
- `combat`: "Dynamite on the left! Flush him out! Flush the gold horse out, it's worth more than he is!"
- `lost_him`: **DRABB:** "Gone. I'll find him on the next ridge. There's always a next ridge."

### 5 badges: "Superintendent Coldwell"
Coldwell in person (Chapter 5 on; never in a scripted mission's open world outside its window).
- **COLDWELL:** "Plunkett sends invitations. I send men."
- **COLDWELL:** "You and me both know how this ends, rich boy. One of us stops being a problem."
- **COLDWELL:** "Your uncle pays me by the week. I'd like to finish early. I've got a garden."
- **COLDWELL:** "Every time you run, somebody you know gets hurt. That's not a threat. That's how I do the arithmetic."
- **COLDWELL:** *(to Plunkett agents who arrive in the same fight)* "Get your bowlers out of my field of fire."
- **WREN:** *(replying, if present)* "Superintendent. The young gentleman is under the agency's protection."
- **COLDWELL:** "Then the agency can bury him."
- **WREN:** *(not raising his voice)* "Do give my regards to your garden, Superintendent."

**Three-way encounters:** when Plunkett and Ironside are both on the field (systems), agents throw
nets over *Ironside men* to protect the heir ("Sir, we've netted your assassin. You're welcome. Please
also hold still; we're netting you next.") and Ironside shoot at the nets. Lawmen, if present, try to
arrest everyone, and Gage gets the counts wrong for all three parties.
- **GAGE:** "Marshal! Plunketts are netting the Ironsides, and the Ironsides are shooting the Plunketts, and Calloway's stealing a horse! Which count is that?"
- **BLIGH:** "All of them, Lyman. Write 'all of them'."
- **AGENT WAINSCOT:** "Marshal Bligh! Lovely to see you. Do you take sugar?"
- **BLIGH:** "Not while I'm shooting."

---

## 8. Escaping, paying off, and capture

### Escaping (losing the search)
Cash's own lines when he breaks a pursuit. Pre-reveal, gang members riding with him add theirs.
- (lawmen) "Sorry, Sheriff. Tell the ordinance I said hello."
- (lawmen) "Gentlemen, it's been a pleasure. Mostly yours."
- (Plunkett) "Do give my regards to the agency. All of it."
- (Plunkett) *(under his breath)* "Not today. Not ever. Possibly Thursday."
- (Ironside) "That's three. Coldwell'll send four." *(no joke: Ironside escapes are never played light)*
- (Biscuit outran them) "Good girl. Good, expensive girl. Shh. You're a cheap horse. You're a cheap horse."
- **LETTIE:** "Riders gone. Two east, tired. One west, lost his hat."
- **PRATT:** "*Fugit irreparabile tempus.* That means we've lost them."
- **RUFUS:** "We lost 'em! I can't believe it! Something went right! *(a branch falls on him)* ...Right."
- **GOLDIE:** "Shame. I had a nice one ready."
- **HOB:** "Everybody all right? Horses all right? Good. Good."
- **DEE:** "That's how my mother left church."
- **PIP:** "Did you see that, Cash? Did you see? I jumped the fence! I jumped it!"
- **TWINS:** **AMOS:** "We lost 'em because of my fiddle." **ABSALOM:** "We lost 'em DESPITE your fiddle."
- **WICK:** "In 'forty-seven we lost a posse by hiding in a church. The posse was also hiding in the church. Long afternoon."
- **NELL:** "Lost 'em. Now let's lose the tracks too."
- **HEN:** "They'll be back. They always come back. You don't, though, and that's the trick."

**Hiding spots (Cash lines when entering):**
- (haystack) "It's fine. Hay is just a mattress for the brave."
- (water trough) "Lord, give me a deep trough."
- (outhouse) *(long pause)* "...I've been in worse. No. No, I haven't."
- (church) "Hello. Bit of an emergency. I'll be quiet."
- (under a boardwalk) "There's a cat. Hello, cat. Don't you tell."

### Paying off a bounty
At any post office (systems) Cash can pay a region's bounty to clear lawman wanted status. The clerk
lines are pooled; the bounty-board clerks above add their own when the office is theirs.
- **POSTMASTER:** "Paying off your own bounty? Well. That's... honest. I think. Sign here."
- **POSTMASTER:** "$212.40, please. The forty cents is for the poster paper. They made a lot of posters."
- **POSTMASTER:** "You're paying in coins. Smallest coins I've ever seen. Did you rob a church collection? ...Don't answer that."
- **HADDON:** "Paying it off? There's a form. Form nine. Form nine is quite long. The sheriff likes it long."
- **BLEWITT:** "Paid. Your bounty's cleared in Precinct Four. You're still on my list. Different list."
- **MOLD:** "Paying it off. Hm. I'll take my tape measure off you, then."
- **LESSARD:** "Paid! Bon. The gators will be told."
- **Cash:** "Is that a lot?" *(Gang members within earshot: tiny slip -2; reply: "Is that a— it's two hundred dollars, Cash." Blame: "It's a lot of *poster*." +5.)*
- **Cash (four dollars short, every time the amount is not round):** "I'm four dollars short." *(canon gag; the postmaster, at 3+ bounties paid: "You're always four dollars short. How?")*

**What can't be paid off:**
- **Plunkett Interest:** never. "Sir, the agency doesn't accept payment from the gentleman. The gentleman's *family* is the client. You can't bribe a summons with the client's money." *(If Cash tries at a Plunkett office:)* "We'll put it on your account. Your account is very large. It's your account."
- **Ironside Heat:** never. Ironside take no money. **STARK:** "Keep your money. We'll take it off you after."

### Capture: lawmen (jail)
When lawmen subdue Cash (systems), he wakes in the nearest jail. A short escape or a fine. Cash keeps
his horse (impounded at the livery; small fee) and loses a portion of carried money.
- **TURNKEY NATHANIEL PURVIS** (Adequate jail; old; the jail's only furniture is his rocking chair, and he won't move it): "Breakfast is beans. Lunch is beans. If you're still here for dinner, that's my fault."
- **PURVIS:** "You can pay the fine, or you can wait for the circuit judge. He comes through every other month. Or every other year. Depends on the judge."
- **PURVIS:** "Don't bother with the window. The bars are fine. The wall around them isn't, but don't tell the sheriff."
- **FITCH:** *(through the bars)* "Ordinance twelve. No sleeping in public. A jail cell is public. Wake up."
- **GALLOW:** "Here's a blanket. There's two. Don't tell anyone in Pickaxe I gave you two."
- **CLEGG:** "Company wants you in its own lockup. You're in mine. Be grateful."
- **LESSARD:** "The cell is a boat. Please don't escape the boat. It's very hard to bring back."
- **BLEWITT:** "Precinct Four's cells have a view of the opera house. You can hear it from here. On Tuesdays, it's very bad."
- **Cash, on waking (pooled):** "...Not again." / "That's a jail. That's definitely a jail." / "Beans. Of course." / "I'd like to speak to the... no. No, I wouldn't."
- **Gang, if Cash returns to camp after jail (pre-reveal):** **CAPTAIN:** "You were in jail." **CASH:** "Briefly." **CAPTAIN:** "Good. Briefly's the right length." (Cover +2: roughing it.)
- **Bail by a gang member** (systems, if loyalty high): **HOB:** *(at the door with the fine in coins)* "Came as soon as I heard, friend. Pip counted it twice."

### Capture: Plunkett (Plunketted)
The capture card **PLUNKETTED.** Then the Courtesy. Mr. Pomfrey's wake lines are in barks.json
`courtesy_wake`. Here, the **capture lines** (spoken as the screen fades) and Pomfrey's **parting
item throws** for the escape (new variants; the canon gag: he always throws one last item).

**Capture lines (pooled; the agent who made the capture speaks):**
- **WREN:** "There we are, sir. No harm done. A little damp."
- **WREN:** "Steady, sir. It's only a net. It's a very good net. Imported. From somewhere that takes nets seriously."
- **MABEL:** "GOT him! Everyone, cake! And somebody tell the quartet they can stop!"
- **MABEL:** "Oh, look at him in the net. Like a lovely big fish at a lovely big wedding."
- **QUIET:** *(card, pinned to the net)* "MR. QUIET REGRETS NOTHING. MR. QUIET REGRETS THE INCONVENIENCE."
- **BARTY:** "I got him! I got him in disguise! I was the bush! He didn't— oh, he did know. He's smiling. He knew."
- **PIPIT:** "I got him! Agent Wainscot, I got him and not a goat!"
- **WAINSCOT:** "Well done, Augie. Now the chamomile."

**Pomfrey's parting throws (as Cash escapes the Courtesy; one per capture, no repeats until all are used):**
1. "Sir! Your gloves!" *(throws gloves; they hit Cash in the back of the head)*
2. "Sir! A sandwich! It's cucumber. Your favourite. It was."
3. "Sir! Your mother's letter. The forty-first this month."
4. "Sir! An umbrella! It looks like rain. It looks like rain in a way that would ruin the jacket."
5. "Sir! Your revolver, oiled! Not the bullets this time, sir! I've learned!"
6. "Sir! Your cravat! No. Please. The other one. *(throws a second cravat)*"
7. "Sir! A clothes brush! For the horse!"
8. "Sir! Your *hat!*" *(throws hat. Mind the river.)*
9. "Sir! A toothbrush! It's yours. It's from when you were twelve. I kept it. I don't know why I kept it."
10. "Sir! Your claim ticket! For the horse! She's at the next station and she bit Agent Dove again!"
11. "Sir! The bill! I'm afraid there's always a bill. I've marked it 'paid by your mother'."
12. "Sir! *(nothing in his hands; he just waves)* ...Good luck, sir."
   *(The twelfth is used only once, the last Plunketted capture before Chapter 7. Pomfrey doesn't explain it.)*

**Return to camp after being Plunketted (pre-reveal):** Scrubbed status and evening dress cost Cover
(bible 6.4). The gang's lines:
- **LETTIE:** "Why do you smell like a lilac?"
- **PRATT:** "Is that a *cummerbund?*"
- **DEE:** "You're clean. You're very clean. Sit down. Sit DOWN. Who washed you?"
- **RUFUS:** "Cash got to have a bath? Why don't I get to have a bath?"
- **VIRGIL:** "Where've you been?" *(flat; Virgil asks and looks, and the look is the threat)*
- **CAPTAIN:** "Cash. You're wearing tails."
- **Cash, standard three (each scene: Scrubbed -5 / evening dress -10):**
  - blame: "Robbed a wedding. They were very insistent I stay for the dancing." (+5)
  - deflect: *(walks straight into the creek fully dressed)* (+2 roughing; clears Scrubbed)
  - half_truth: "Got caught. By some very polite people. They washed me. I don't want to talk about it." (+5; Hob: "That's the worst thing I ever heard, friend.")

### Capture: Ironside (death)
Ironside capture is death. Cards and lines are short; this is the one pursuer the game does not play
for laughs.
- Fail card: **"CLEARED."** *(the H.T. word for removal, from Thaddeus's memoranda)* Restart at the
  last checkpoint.
- **STARK (over the body):** "Tell Coldwell. He'll want it in writing."
- **DRABB:** "Should've stood front-on."
- **COLDWELL:** "There. Arithmetic."
- **Restart quote (pooled, from Cash's memory):** **FONTCOURT (voice):** "Again, young master. The elbow is a gentleman." / **CAPTAIN (voice):** "Step Four, children. Leave a receipt. Not a body." / **HONORIA (voice):** "I don't want you home, darling. I want you alive."

---

## 9. The Plunkett Invitation Ladder

Plunkett tactics escalate by Interest level and chapter. Each rung is a systemic event (or a scripted
one in the mission noted). Rungs 1 to 5 can happen at 1 to 2 hats; 6 to 10 at 3 hats; 11 to 15 at 4
hats; 16 to 18 at 5 hats or by script. Wren's canon schemes (characters.md) are rungs 1, 4, 8, 11, 13,
16 and 18, written fully in their missions; this table gives the systemic versions around them.

| Rung | Name | When | What happens | Lines |
|---|---|---|---|---|
| 1 | **The Engraved Invitation** | Ch1 | A card on a silver tray, at a bar. | **WREN:** "You are cordially invited. You are, in fact, surrounded." |
| 2 | **The Polite Inquiry** | Ch1 | An agent asks bystanders about "a lost gentleman" while looking at Cash. | **PIPIT:** "Excuse me, have you seen a lost gentleman? About so high? About exactly this high?" |
| 3 | **The Pamphlet** | Ch1 | Pamphlets left on his saddle: *"So You've Run Away: A Gentle Guide Home."* Contents include "Step One: Admit You Miss Your Bed." | **CASH:** "There are eleven steps." **CAPTAIN** (if present): "That's my number." |
| 4 | **The Invitation by Pie** | Ch2 | A pie from Humble Pie with the card baked in. | **CASH:** "There's a card in my pie." **DEE:** "There's a WHAT in my— did you put that in? Did someone put that in MY pie?" (Cover -2) |
| 5 | **The Bath Bait** | Ch2 | A hot bath left steaming in the open, with soap, towels and a newspaper. A net overhead. | **CASH:** *(standing over it, very tempted)* "...No. No. No. Five minutes. No." (Habit Check: refined = gets in = netted.) |
| 6 | **The Lasso Line** | Ch2 to 3 | Six agents with ropes in a line across a road. | **MABEL'S LIEUTENANT:** "Theme: Country Dance! On my count! And a-one!" |
| 7 | **The Bola** | Ch3 | Weighted cords at the horse's legs (padded). Biscuit dislikes this. | **WAINSCOT:** "Sorry, horse. Sorry. Sorry, sir. Mostly sorry, horse." |
| 8 | **The Invitation in the Safe** | Ch3 | The card at the bottom of a safe Cash is robbing (`joke_agency_8`). | **CASH:** "They put it on *top.*" |
| 9 | **The Sleepy Darts** | Ch3 to 4 | Darts tipped with chamomile essence. They do nothing. Agents are told they do something. | **PIPIT:** "Hit him! He should be feeling drowsy... now. Now? ...Sir, are you feeling drowsy?" **CASH:** "I'm feeling *insulted*." |
| 10 | **The Tailor's Ambush** | Ch3 to 4 | A fitting room in a town tailor's. The tailor is an agent. The tape measure is a lasso. | **AGENT (tailor):** "Arms up, sir. Bit higher. Lovely. *(click)* Perfect fit." |
| 11 | **The Invitation in the Mine** | Ch4 | Carved into a mine wall in copperplate. | **CASH:** "Who carved this? How long did this TAKE?" **QUIET** *(card)*: "MR. QUIET HAD TIME." |
| 12 | **The Retrieval Wagon** | Ch4 | A padded wagon with pillows, chamomile and a hot water bottle, parked at crossroads with its door open. | **WAINSCOT:** "It's not a trap, sir, it's a wagon. It's a trap shaped like a wagon. Mostly it's a wagon." |
| 13 | **The Invitation in the Vault** | Ch5 | Waiting in the Savings & Trust vault. | **CASH:** "You were here first." **WREN:** "I'm always here first, sir. It's the only thing I'm good at." |
| 14 | **The Guilt Gramophone** | Ch5 | A gramophone on a fence post playing a cylinder of Honoria reading his school report aloud. | **HONORIA (cylinder):** "'Cornelius shows promise in Latin and in leaving the room.' — Your mother, who misses you, and has paid for this recording." |
| 15 | **The Mother's Letter, Delivered** | Ch5 to 6 | A Plunkett agent stands in his path holding a letter and won't move until he takes it. | **AGENT:** "Sir, I'm instructed not to move until you've read it." **CASH:** *(reading)* "...She says she's proud of me." **AGENT:** "Sir, I'm instructed to say she's *also* proud of me. For delivering it. I'd like that noted." |
| 16 | **Tea, No Invitation** | Ch6 | `ch6_tea_with_wren`. No capture. Rung reset to 12 afterwards (systems): the agency is now *escorting* him. | **WREN:** "There's no invitation today, sir. Only tea." |
| 17 | **The Brass Band and the Balloon** | Ch7 | A band strikes up the Harrowgate Quadrille below; an eiderdown balloon net descends from above. | **MABEL:** "Theme: Grand Finale! Balloon, DESCEND!" **CASH:** *(running)* "Your tempo's WRONG!" |
| 18 | **The Convention Itself** | Ch7 | The Convention brought to Cash (scripted). Then, epilogue, `joke_agency_18`: a picnic. | **WREN:** "You are cordially invited to a picnic. You are, for once, not surrounded." |

**Agent's notes on each rung (found in Plunkett offices and on captured agents; collectibles):**
- *Rung 3, the Pamphlet: Subject read the whole thing. Subject corrected the grammar. In pencil. Our pamphlet came back to us improved.*
- *Rung 5, the Bath Bait: Subject stood over the bath for four minutes. Agent Pipit wept. Recommend a deeper bath.*
- *Rung 9, the Sleepy Darts: The darts do nothing. Do not tell the field agents. Their confidence is the dart.*
- *Rung 10, the Tailor's Ambush: Subject corrected the tailor on the inseam. Tailor (Agent Wainscot) was so flustered she let go of the tape. Note: subject is unusually sensitive about inseams.*
- *Rung 12, the Retrieval Wagon: Subject climbed in, took the hot water bottle, and climbed out. We consider this partial progress.*
- *Rung 14, the Guilt Gramophone: Subject listened to the whole cylinder. Subject's horse listened to the whole cylinder. Subject then shot the gramophone, gently.*
- *Rung 17, the Brass Band: The tempo was correct. Mabel checked. Mrs. Plunkett has asked us not to discuss it.*

---

## 10. Disguises

Disguises lower lawman recognition (systems). They do **nothing** against Plunkett, who always
recognise him, and they have unpredictable effects on Cover. Each disguise has a put-on line, a
lawman reaction, a Plunkett reaction, and a gang reaction.

| Disguise | Put-on line | Lawman | Plunkett | Gang (pre-reveal) |
|---|---|---|---|---|
| **False moustache** | "Distinguished. Too distinguished." | "Morning, Colonel." (they salute) | **WREN:** "A moustache, sir. Very becoming. Do give my regards to your barber." | **PRATT:** "You've put it on straight. Nobody puts a false moustache on straight." (-2) |
| **Eyepatch** | "Arr. No. No 'arr'." | "Lost an eye in the war, friend?" "Lost it in a... card game." | **MABEL:** "Oh, an eyepatch! Pirate night! We did pirate night in Ch3!" | **RUFUS:** "I lost an eye once. Got it back. Long story." (0) |
| **Sheepherder's smock and crook** | "I am a man who knows sheep." | "Afternoon, shepherd." | **BARTY:** *(also a sheepherder)* "...I am not Agent Finch. I am a local sheepherder." "So am I." "...Sir, this is awkward." | **HOB:** "You look like my uncle. He was a sheep." (+1; roughing it) |
| **Preacher's collar** | "Bless you. Bless you all. Mostly the ones with guns." | Lawmen tip their hats and step aside. | **BROTHER MERCY** (if encountered): "A man of the cloth! How do you hold your *fish knife*, Father?" (Cash fails, refined; -2 if gang) | **DEACON:** "Take it off. Now." (-2, loyalty -1 with Deacon unless removed) |
| **Mourning veil (widow)** | "Oh. Oh my. I'm a widow." | "Sorry for your loss, ma'am." | **POMFREY** (if aboard the Courtesy): "Sir, the veil is on backwards. Allow me." | **NELL:** "That's a good veil. Where'd you get a good veil?" (-2) |
| **Plunkett bowler and grey coat** | "Good afternoon. I'm from the agency. I never nap." | Lawmen ignore him completely. | Real agents greet him warmly and ask him to help search for himself. **WAINSCOT:** "Oh, you're new! Have you seen the gentleman? Tall. Posture." **CASH:** "He went that way." | **VIRGIL:** "Why do you look so comfortable in that?" (-5) |
| **Ironside grey coat** | "Move along. Railroad property." | Lawmen salute. | Agents throw a net over him on principle. | **GOLDIE:** "Take that off or I'll blow it off." (0) |
| **Evening dress and top hat** | *(he just looks right)* | Lawmen don't recognise him; they ask him for directions to the opera. | Every agent in sight walks towards him with a carriage. | Cover -10 (bible 6.1, returns in formal wear). |
| **Muddy farmhand** | "Howdy. I'm a farmhand. I hand farms." | "Get out of the road, you." | **WREN:** "Sir, there is mud on your face in a *pattern*." | **DEE:** "Now you look like somebody." (+2) |
| **Cactus (borrowed from Barty)** | "...This is beneath me. This is beneath everybody." | A deputy leans on him. | **BARTY:** "That's MY cactus! I'm a local cactus! You're— you're ALSO a local cactus!" | (Unused: the gang never sees this; if they do, Cover is unaffected and Pip laughs for a minute.) |

**Disguise kits** are sold by tailors (activities.md, section 10) and found in Velvet Hand stashes.
**Biscuit** cannot be disguised. Mud helps for a day (bible: Cash muddies her to look cheap).
Lawmen: "That's the gold horse. Somebody's put a moustache on the gold horse." *(Only if the player
puts a false moustache on Biscuit, which the game allows once, for one line.)*

---

## 11. Wanted-poster captions

### Cash's poster by bounty level
The sketch improves as the bounty rises (canon: `joke_poster_1`, `joke_poster_2`). Systems pick the
caption by bounty in the region.

| Bounty | Sketch | Caption |
|---|---|---|
| $0 to 49 | A blur in a hat | **WANTED: A MAN.** "Description: a man. Possibly tall. Hat." |
| $50 to 199 | A potato in a hat (`joke_poster_1`) | **WANTED: CASH CALLOWAY.** Robbery. Insolence. |
| $200 to 399 | A potato with a jaw | **WANTED: CASH CALLOWAY.** $200. Robbery, Insolence, "Correcting a Deputy's Grammar." |
| $400 to 699 | Noble cheekbones (`joke_poster_2`) | **WANTED: CASH CALLOWAY.** $500. "Doesn't look like an outlaw." "They never do." |
| $700 to 999 | Full portrait, melancholy, three-quarter profile, a hint of lace | **WANTED: CASH CALLOWAY.** "Approach with caution. He will correct your posture." |
| $1,000+ | An actual engraving, by a professional; a portrait anyone would hang | **WANTED, DEAD OR ALIVE: CASH CALLOWAY.** "The artist has asked us to note that he would like to paint the subject again, under better circumstances." |

### Witness descriptions (a footer line on posters; rotates)
- "Tall, grim, smells of lavender." (witness: a train guard) *(canon `joke_poster_12`)*
- "Holds tin cup oddly." (witness: Sheriff Fitch) *(canon)*
- "Said 'pardon' when he robbed me." (witness: a bank teller)
- "Refused my whiskey. Asked if I had a '74." (witness: Elias Tubb, barman)
- "Tipped the stagecoach driver. During the robbery." (witness: the stagecoach driver)
- "Waltzed with my wife. Then robbed me. In that order. She'd like to know if he's free Saturday." (witness: a rancher)
- "Knew which fork." (witness: anonymous)
- "Has a gold horse. The horse looked down at me." (witness: a livery boy)
- "Apologised to the safe." (witness: a night watchman)
- "Hummed something with violins in it." (witness: a mail clerk)
- "Seemed to know my late husband." (witness: a widow at the Harvest Ball) *(Cover note: none; it's a poster)*

### Chapter strips (a coloured strip pasted across the top of every poster)
| Chapter | Strip |
|---|---|
| Ch1 | **NEW!** |
| Ch2 | **NOW ALSO WANTED IN BUTTERMILK VALLEY** |
| Ch3 | **REWARD INCREASED** *(by hand, under it: "again")* |
| Ch4 | **REWARD INCREASED AGAIN** *(by a different hand: "he robbed my cousin")* |
| Ch5 | **ARTICLE XII: CONVICTION SOUGHT** *(official H.T.-funded strip, very glossy)* |
| Ch6 | **STILL AT LARGE** *(somebody has written under it: "good")* |
| Ch7 | **LAST CHANCE** *(nobody knows who printed this one; it's Thaddeus)* |
| Ep | **PARDONED / STILL WANTED / ELECTED** *(depending on ending)* |

### Honor doodles (graffiti on Cash's posters in the world)
High honor (60+): someone has drawn a halo; a child has added "HE GAVE MY MA HER COW BACK"; a flower
tucked in the board's frame.
Low honor (-60 and below): someone has drawn horns; "MURDERER" in charcoal; a bullet hole through the
sketch's hat. Neutral: a moustache, always a moustache.

### The heir's poster (Plunkett, `joke_poster_9`) as the game goes on
| Stage | Poster |
|---|---|
| Ch1 | **REWARD for the SAFE RETURN of a GENTLEMAN, aged 30, answering to "Cornelius".** "He may be dressed as a cowboy. He is not a cowboy." |
| Ch2 | Adds: "Answers also to 'Master Cornelius', 'Corny' (please don't), and a whistle (the Harrowgate Quadrille)." |
| Ch3 | Adds: "Last seen with a gold horse. The horse is called Biscuit. The horse is called *Harrowgate's Imperial Consequence.* Either is fine." |
| Ch4 | Adds a sketch: an excellent one, by a society portraitist, and his mother's handwriting: *"Please."* |
| Ch5 (after the reveal) | The poster is replaced by: **THE AGENCY THANKS THE PUBLIC. THE GENTLEMAN IS KNOWN.** "Please continue to report sightings. He is still very hard to keep." |
| Ch7 | **CORDIALLY INVITED.** *(no reward; only a date: the Convention)* |
| Ep | **FOUND.** *(If he takes the Chair or the People's Line.)* **NOT LOST.** *(If he walks out.)* |

### Gang posters (new captions for systemic use; canon ones are jokes.md 3 to 8)
- **WANTED: LETTIE CRANE.** "She has already seen you reading this."
- **WANTED: HOB GALLAGHER.** "Approach. He'll probably help you with your bags."
- **WANTED: DOLORES "DEE" RUIZ.** "For stew-related offences." *(no reward listed; the deputy didn't want to be the one)*
- **WANTED: PIP LOCKWOOD.** $3. "For slingshot. Please just send him home to his mother."
- **WANTED: VIRGIL STOKES.** "Dangerous. Quiet. Always counting." *(Ch5 on: someone has torn it down. Systems: it reappears on H.T. boards with "REWARD WITHDRAWN.")*
- **WANTED: AMOS AND ABSALOM HART.** "For disturbing the peace with a fiddle and a harmonica, separately, at the same time."
- **WANTED: NELL BARLOW.** "If your purse feels lighter, it is."
- **WANTED: HENRIETTA "HEN" OKAFOR.** "She'll find you before you find her."
- **WANTED: EZEKIEL "DEACON" MOSS.** "For sermons."

---

## 12. New characters

Every named character introduced in this file. None reuses a first name from `characters.md` or from
other story-v2 files at the time of writing. Canon characters used here (Bligh, Gage, Fitch, Coldwell,
Wren, Mabel, Barty, Quiet, Pomfrey, Clementine, Granny Sorrow, Ophelia Gristle, Winnie, Brother Mercy,
Elias Tubb, the gang) are not listed.

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_linden` | Deputy Linden Haddon | bounty clerk, Sheriff Fitch's deputy | Adequate, Big Lonesome | reads ordinance numbers aloud; loves forms | Bounty board, Ch1 |
| `chr_alder` | Constable Alder Prentiss | bounty clerk, part-time constable and beekeeper | Humble Pie, Buttermilk Valley | apologetic, gentle; consults the bees | Bounty board, Ch2 |
| `chr_wynona` | Deputy Wynona Clegg | bounty clerk, the only Splinter lawman not paid in scrip | Splinter, Whisperpines | flat, anti-company, fair | Bounty board, Ch3 |
| `chr_winthrop` | Sheriff Winthrop Gallow | sheriff and bounty clerk | Pickaxe, Hollerhorn | gloomy, three scarves, secretly kind | Bounty board, Ch4 |
| `chr_sextus` | Mr. Sextus Mold | bookkeeper at Plumb & Son (undertaker, `chr_mordecai`) and bounty clerk | Last Resort, the Scorch | paid either way; measures everyone | Bounty board, Ch5 |
| `chr_hyacinthe` | Constable Hyacinthe Lessard | constable and bounty clerk | Crawdad Landing, Mudcat Bayou | gentle giant; the cell is a boat | Bounty board, Ch6 |
| `chr_hortensia` | Sergeant Hortensia Blewitt | Precinct Four desk sergeant | Grand Terminus, Gilded Delta | brisk, ledger-bound, unimpressed by families | Bounty board, Ch7 |
| `chr_ozzie` | Deputy Ozzie Kimber | bounty clerk | Second Thoughts, Hickory Hollows | revises everything he says, "on reflection" | Bounty board, Ep |
| `chr_hezron` | Turnkey Hezron Purvis | jailer | Adequate jail | old; beans; won't move his rocking chair | Lawman capture, Ch1 |
| `chr_peverell` | Peverell "Silverware" Pendleworth | bounty target: dinner-party thief | Big Lonesome ranches | fussy, genteel, horrified by bad cutlery | Bounty 1 |
| `chr_adelina` | Mrs. Adelina Brockway | rancher, dinner host | Big Lonesome | dry | Bounty 1 |
| `chr_eglantine` | Eglantine Mudge | bounty target: ribbon thief | Adequate stock show | forty years of second-best marrows | Bounty 2 |
| `chr_jody` | Jody Gripp | bounty target, eldest Gripp | Big Lonesome | blustering | Bounty 3 |
| `chr_cal` | Cal Gripp | bounty target, middle Gripp | Big Lonesome | defers to the poster | Bounty 3 |
| `chr_ada` | Ada Gripp | bounty target, the Gripp sister | Big Lonesome | wants the poster corrected | Bounty 3 |
| `chr_mercer` | Mercer "Crater" Dunwiddie | bounty target: dynamiter | Bellwether Quarry, Buttermilk Valley | delighted by fuses; "CRIMPED!" | Bounty 4 |
| `chr_rosalba` | Mrs. Rosalba Quillfeather | bounty target: serial bride | Buttermilk Valley ballrooms | "darling"; new money with effort | Bounty 5 |
| `chr_opal` | Opal "Corkscrew" Ainsley | bounty target: cider waterer | Buttermilk Valley cider houses | self-righteous, false beard | Bounty 6 |
| `chr_aubrey` | Aubrey "Needles" Dorrance | bounty target: canopy sniper | Whisperpines old growth | whispers; noise gives him headaches | Bounty 7 |
| `chr_eldon` | "Reverend" Eldon Crumb | bounty target: fake church-builder | near Splinter | pulpit bluster, bad grammar | Bounty 8 |
| `chr_anton` | Big Anton Raske | bounty target: timber pirate | Whisperpines river drive | laughing, anti-company, a logger's logger | Bounty 9 |
| `chr_amias` | Amias Spink | bounty target: spike loosener | H.T. mainline | dreamy; likes the "ping" | Bounty 10 |
| `chr_jeremiah` | Old Man Jeremiah Haverill | bounty target: "ghost" miner | above Pickaxe | defiant old prospector; good wail | Bounty 11 |
| `chr_bettany` | "Whiteout" Bettany Crowe | bounty target: blizzard robber | Frostbite Ridge | shouts in snowstorms; "I'm a PROFESSIONAL" | Bounty 12 |
| `chr_fergal` | Fergal "Ore Cart" Bain | bounty target: ore thief | Glory Hole Mine | cocky until the trestle | Bounty 13 |
| `chr_peg` | Peg Ruddle | bounty target: stage robber | Last Resort | identical to Polly; says "I'm Polly" | Bounty 14 |
| `chr_polly` | Polly Ruddle | Peg's alibi twin | Last Resort | identical to Peg; also says "I'm Polly" | Bounty 14 |
| `chr_horton` | Horton Cadogan | Ironside bagman | Mild Peril road | sweating, clerkish | Bounty 15 |
| `chr_dace` | Sergeant Dace Stagg | Ironside escort sergeant | the Scorch | curt; "Shut up, Burr." | Bounty 15 |
| `chr_ord` | Private Ord Burr | Ironside escort private | the Scorch | slow, literal | Bounty 15 |
| `chr_etta` | "Wind Wagon" Etta Mae Hawley | bounty target: sail-wagon robber | Gypsum Flats, the Scorch | wind-whipped, joyful | Bounty 16 |
| `chr_ellis` | Ellis "Never-Shows" Tibbett | bounty target: duel no-show burglar | Last Resort | indignant about the rules of noon | Bounty 17 |
| `chr_gaspard` | Gaspard "the Fog" Babineaux | bounty target: fog pirate | below Crawdad Landing | hums, badly; vain about his ear | Bounty 18 |
| `chr_sabine` | Madame Sabine Fauchon | bounty target: riverboat card cheat | the *Delta Dawdler* | "chéri"; reads people | Bounty 19 |
| `chr_elzear` | Elzéar "Gatorback" Batiste | bounty target: alligator poacher | Stiltwater backwaters | boastful, then nervous of Forbearance | Bounty 20 |
| `chr_rafferty` | "Lamplighter" Rafferty Gurney | bounty target: rooftop burglar | the Heights, Grand Terminus | quick, proud of never being caught | Bounty 21 |
| `chr_leland` | Leland Tremlett, the Patent Kid | bounty target: invention thief | Palace of Progress | nineteen; everything is patentable | Bounty 22 |
| `chr_mehetabel` | "Mother" Mehetabel Halloran | bounty target: dock gang boss | Long Wharf, Grand Terminus | maternal menace; "my boys" | Bounty 23 |
| `chr_lowell` | "Taxman" Lowell Throssel | bounty target: fake revenue man | Hickory Hollows | officious, then very drunk | Bounty 24 |
| `chr_dorrit` | "Ma" Dorrit Dunkle | bounty hunter, head of the Dunkle Collectors | anywhere (3+ stars) | loud, maternal, skillet | Section 5, Ch2 |
| `chr_boyd` | Boyd Dunkle | Dunkle Collector | anywhere | slow, honest | Section 5, Ch2 |
| `chr_ewan` | Ewan Dunkle | Dunkle Collector | anywhere | gets the hat, not the man | Section 5, Ch2 |
| `chr_lorrie` | Lorrie Dunkle | the Collectors' bookkeeper, age nine | the Dunkle wagon | dry, numerate, already disappointed | Section 5, Ch2 |
| `chr_augie` | Agent Augie Pipit | junior Plunkett agent, net-gun trainee | anywhere (2+ hats) | earnest; keeps catching goats | Section 6, Ch1 |
| `chr_delphine` | Agent Delphine Wainscot | Plunkett field supervisor | anywhere (2+ hats) | tired, kind, offers sugar to everyone | Section 6, Ch1 |
| `chr_wex` | Lieutenant Wex Stark | Ironside field commander | H.T. property, Ch2 on | hard, arithmetic | Section 7, Ch2 |
| `chr_cole` | Marksman Cole Drabb | Ironside long rifleman | ridges, Ch4 on | one shot, one sentence | Section 7, Ch4 |

**Animals (no ids):** Forbearance (an eleven-foot alligator, Bounty 20); the Brass Mule (armoured pack
mule, Bounty 15).

**Places named here (for the world agent):** Bellwether Quarry (Buttermilk Valley), the Gypsum Flats
(the Scorch), the riverboat *Delta Dawdler* (Mudcat Bayou to Grand Terminus), the Heights and the Long
Wharf and Lading Street (Grand Terminus), the Fairweather assembly rooms (Buttermilk Valley).

## 13. Counts

- Bounty contracts: **25** (one per section 3 heading), each with a capture scene and a
  dead / alive / mercy-or-angle choice block (25 blocks), plus the Captain's ruling block: **26 choice
  blocks**.
- Bounty clerks: 8 regions, 7 lines each (take, alive, dead, mercy, plus pooled extras).
- Lawman lines by star level: 1 to 5 stars, about 75 lines including Fitch, Gallow, Clegg, Bligh
  (pre- and post-Ledger) and Gage; 10 townsfolk reactions.
- Bounty hunters: Dunkle Collectors 12 lines; Clementine 8 lines plus a Cover set.
- Plunkett lines by Interest level: 1 to 5 hats plus post-reveal, about 60 lines with gang variants.
- Ironside lines by Heat level: 1 to 5 badges plus three-way encounters, about 35 lines.
- Escape lines 19, hiding spots 5, pay-off lines 12, jail lines 13, Plunkett capture lines 8, Pomfrey
  parting throws 12, return-to-camp lines 9, Ironside death lines 6.
- Invitation Ladder: **18 rungs** plus 7 agent's notes.
- Disguises: **10**, each with put-on, lawman, Plunkett and gang reactions.
- Poster captions: 6 bounty tiers, 11 witness lines, 8 chapter strips, 3 honor doodle sets, 7 heir
  poster stages, 9 gang posters.
- New named characters: **47** (all speaking), plus 2 named animals.
- Canon additions for the canon owner: the Captain's bounty ruling ("We hunt people for the widows");
  Plunkett Interest and Ironside Heat as separate tracks (systems to confirm); the Ironside fail card
  "CLEARED."; Pomfrey's twelfth throw (nothing, a wave) as the last pre-Ch7 capture; Clementine as a
  systemic 4-star hunter.
