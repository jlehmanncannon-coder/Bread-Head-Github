# OFF THE RAILS: Plot

Seven chapters and an epilogue. Each chapter moves the gang to a new canon region, asks one dramatic
question, and ends with a set piece that forces the move to the next. Chapter 1 is fully scripted in
`missions/ch1/`. Everything else here is outline at the level a mission scripter can build from.

Legend for mission blocks:
- **Showcases:** gunfight, heist, chase, stealth, horse, social, minigame, train, traversal.
- **Cover / honor:** deltas use the sizes in `bible.md` 6.1 (tiny -2, slip -5, big -10, disaster -20).
- ★ **SET PIECE** marks the big ones.

## Overview

| # | Title | Region | Hub / camp | Dramatic question | Missions |
|---|---|---|---|---|---|
| 1 | It'll Do | Big Lonesome | Adequate / Coyote Elbow camp | Can Cash get his life back as if nothing happened? | 10 |
| 2 | Old Money | Buttermilk Valley | Humble Pie / Applejack Orchard camp | Can he stop his gang robbing his own mother without telling them why? | 9 |
| 3 | Tall Timber | The Whisperpines | Splinter / Sawdust Hollow camp | Should he help the Captain rob his own family, now that he knows what his family did? | 10 |
| 4 | The Deep Dark | Hollerhorn Mountains | Pickaxe / Frostbite Ridge camp | Who already knows, and who can he trust underground? | 8 |
| 5 | Dry Spell | The Scorch | Last Resort / Mild Peril hideout | What will the one last job cost? | 8 |
| 6 | Low Water | Mudcat Bayou | Crawdad Landing / Stiltwater | Without the gang, who is Cash, and can he earn them back? | 9 |
| 7 | Roll Call | The Gilded Delta | Grand Terminus | What kind of man answers the roll? | 10 |
| E | Second Thoughts | Hickory Hollows | Second Thoughts | What did he do with it? | 3 |

Total main missions: 67.

### Story introductions for core systems
| System | Introduced in | How |
|---|---|---|
| Walking, stealth, capture-and-escape | `ch1_rude_awakening` | Wakes aboard the Courtesy; escapes. |
| Riding | `ch1_overdressed` | Reclaims Biscuit from Adequate livery. |
| Looting | `ch1_overdressed`, `ch1_wages_of_sin` | Pawns his own cufflinks; loots the payroll coach. |
| Camp | `ch1_where_have_you_been` | Return to Coyote Elbow. |
| Cover | `ch1_where_have_you_been` | Explaining the evening dress. |
| Shooting, the Gilded Hour | `ch1_bottles_and_manners` | Lettie's bottle contest. |
| Horse care and bonding | `ch1_horse_sense` | Hob's lesson, then a rustler chase. |
| Gun upgrades | `ch1_fine_craftsmanship` | Adequate gunsmith repairs his engraved revolver. |
| Systemic agency capture | `ch1_cordially_invited` | Wren and the Lasso Brigade. |
| Trains (heists) | `ch1_the_mail_must_go` | Boarding a moving train at Halfway Tank. |
| **Horse breeding** | `ch2_the_stud_book` | Hob wants to breed Biscuit at Sweetbriar Stud. |
| Advanced gun upgrades (engraving, custom parts) | `ch2_harvest_ball` reward + Grand Terminus gunsmith in `ch7_the_big_city` | Family armoury loot; city master gunsmith. |
| Driving a locomotive | `ch3_footplate` | Nell steals a logging Shay. |
| Hunting | `ch3_the_bear_facts` | The dime novelist wants a bear. |
| Duels | `ch5_high_noon_ish` | Old Wick's lesson, then the Parch duel. |
| Boats | `ch6_crawdad_landing` | Exile, poling a crawfish skiff. |

---

## Backstory (before the game)

- 1863: Cornelius Phineas Harrowgate IV born at Harrowgate Hall, Buttermilk Valley.
- 1887: the night before his first board meeting, aged 24, he rides out on Biscuit (then a two-year-old
  filly) with a revolver and no money.
- 1888: Thaddeus, as Vice-Chairman, runs the first Consolidation in Big Lonesome. The Thorne farm at
  Thorne's Crossing is seized; track is laid through a family grave. Augusta Thorne forms the Grim
  Particulars. That autumn, Cash is a passenger on a coach they rob. He helps. They keep him.
- 1891: Plunkett, retained privately by Honoria to "keep an eye", places Agent Cornelius Webb in the
  gang. Webb confirms the identity once and goes silent.
- 1893, early summer: Cornelius Harrowgate III dies. Thaddeus becomes Acting Chairman. The Board and
  Honoria jointly retain Plunkett to deliver the heir before the closing gavel of the Convention
  (autumn, Grand Terminus).
- Three days before the game: Cash, sent into Adequate for coffee and cartridges, stops for a bath at the
  Adequate bathhouse. Agent Tuttle's Lasso Brigade nets him in the tub.

---

## Chapter 1: It'll Do
**Region:** Big Lonesome. **Hub:** Adequate. **Camp:** Coyote Elbow (a bend of Coyote Creek 5 km
north-east of Adequate).
**Dramatic question:** Can Cash get his life back as if nothing happened?
**Chapter shape:** escape, return, re-earn his place, a first look at what the agency will do, and a
first real job that shows him the gang's next target is his own home.
**Full scripts:** `missions/ch1/<mission_id>.md`.

#### `ch1_rude_awakening`: A Rude Awakening
- **Giver:** none (cold open). **Start:** aboard the Courtesy, coupled to the H.T. 9:40 Express, Big Lonesome mainline.
- **Summary:** Cash wakes to Mr. Pomfrey shaving him. He has been Plunketted, bathed, and dressed for
  dinner, and is four hours from Grand Terminus. He sneaks through the train past a vigilant (napping)
  agent, recovers his laundered gun belt from the luggage van, climbs to the roof, and jumps into the
  river at Coyote Bridge. Pomfrey throws him his top hat.
- **Showcases:** walking, crouch-stealth, climbing, interacting, traversal on a moving train.
- **Set piece:** running along the roof of a moving express toward a river bridge.
- **Cover / honor:** none (no gang present). Applies **Evening Dress** and **Scrubbed** statuses.
- **Best joke:** "Your mother sends her love and a list."

#### `ch1_overdressed`: Overdressed
- **Giver:** none. **Start:** riverbank below Coyote Bridge.
- **Summary:** Soaked, in white tie, Cash walks into Adequate. He has no money (he never does), so he
  loots his own outfit and pawns his gold cufflinks at the general store. Sheriff Fitch fines him under
  Ordinance 14 (no evening dress before evening). He pays Biscuit's livery bill and rides out. The
  player can buy work clothes before leaving; this matters next mission.
- **Showcases:** walking/sprint/stamina, looting, shop, horse call, riding tutorial.
- **Cover / honor:** sets up the first Cover choice (change clothes or not). Optional honor: pay the
  livery boy a tip (+2).
- **Best joke:** shopkeeper on the cufflinks: "These are real." "They're not." "They are. I can tell by
  how they're making me feel."

#### `ch1_where_have_you_been`: Where Have You Been?
- **Giver:** the Captain. **Start:** Coyote Elbow camp.
- **Summary:** Cash rides into camp three days late. The gang turns to look at him. He must explain
  where he's been (and, if he didn't change, why he's in white tie). A tour of camp re-introduces the
  gang through their stations. Dinner at the fire is the first Habit Check (napkin vs. sleeve). The
  Captain names the next job: the H.T. payroll coach.
- **Showcases:** camp, social dialogue choices, Cover, Habit Check.
- **Cover / honor:** cover story choice (+5 / -5 / -10); returning in evening dress -10; Scrubbed -2.
- **Best joke:** Pip: "Why do you smell like a lady's hankie?" Cash: "Fell in a bath." Pip: "Whose?"

#### `ch1_bottles_and_manners`: Bottles and Bad Manners
- **Giver:** Lettie. **Start:** Coyote Elbow camp, ride to Dry Wash.
- **Summary:** Lettie needs to know he can still shoot. A bottle contest teaches aiming, firing,
  reloading and ducking behind things. Then six bottles at once, and the Gilded Hour: time slows and Cash hears his fencing master.
  Lettie, beaten, asks where a man learns to shoot like that. The answer is a Cover prompt.
- **Showcases:** gunplay tutorial, Gilded Hour tutorial, social.
- **Cover / honor:** "Touché" slip -5 unless the player picks the rough line.
- **Best joke:** Fontcourt's voice: "Posture, young master. The elbow is a gentleman."

#### `ch1_horse_sense`: Horse Sense
- **Giver:** Hob. **Start:** the horse line at camp.
- **Summary:** Hob teaches brushing, feeding and calming, and notices Biscuit has had better dental care
  than anyone in the gang. Then the Tallgrass Boys run off six of the gang's horses. A horseback chase
  across the prairie, shooting from the saddle, ends at their sod-house hideout where Orville Puckett
  asks Cash to sign his hat.
- **Showcases:** horse care/bonding, mounted chase, mounted gunplay, honor choice.
- **Cover / honor:** muddy Biscuit before returning (+2) or don't (-2). Tie up the Tallgrass Boys for the
  sheriff (honor +5, $20 bounty) or let them go (Orville's gratitude unlocks a side chain).
- **Best joke:** Orville: "We ain't rustlers. We're horse relocators."

#### `ch1_wages_of_sin`: The Wages of Sin
- **Giver:** the Captain. **Start:** Coffin Bend, on the stage road east of Adequate.
- **Summary:** The gang ambushes the H.T. paymaster's coach carrying wages for the Big Lonesome track
  gangs. Gunfight with company guards, a coach chase, then looting the strongbox. The pay ledger is
  signed "T. Harrowgate, Acting Chairman" and Cash nearly says "Uncle". Deacon, who laid track for
  twenty years, asks what happens to the men who don't get paid. The player chooses.
- **Showcases:** ambush gunfight, coach chase, looting, honor choice.
- **Cover / honor:** "Uncle—" slip (rescued by dialogue choice, -5 or 0). Return the wage envelopes to the
  track camp: honor +10, Deacon loyalty, Virgil -; keep them: honor -5, $ +.
- **Best joke:** Cash, over the ledger: "Uncle— ...Sam. Uncle Sam won't see a cent of this."

#### `ch1_fine_craftsmanship`: Fine Craftsmanship
- **Giver:** Pip (tags along). **Start:** Brandt's Gunsmithing, Adequate.
- **Summary:** Cash's revolver jammed at Coffin Bend. Ottilie Brandt, gunsmith, takes one look and asks
  why a man in a moth-eaten coat carries presentation-grade work by a Grand Terminus engraver with a
  crest filed off. Upgrade tutorial (barrel, sights, grip, cylinder). Pip wants a gun and gets a
  slingshot. Outside, Pip notices a man in a bowler watching them.
- **Showcases:** gun upgrade system, shop, social.
- **Cover / honor:** the gun's provenance is a Cover prompt in front of Pip (-5 / +5).
- **Best joke:** Ottilie: "Somebody filed the crest off this. Badly. With love."

#### `ch1_cordially_invited`: You Are Cordially Invited
- **Giver:** none (ambush). **Start:** the Reasonable Saloon, Adequate.
- **Summary:** Senior Agent Horace Wren sits down at Cash's table and presents an engraved invitation on
  a silver tray, while Scholar Pratt is at the bar fetching drinks. Cash has to keep the conversation
  below Pratt's hearing. He introduces Wren as his dentist; Wren plays along. Then Agent Tuttle's Lasso
  Brigade closes in. A foot and horse chase through Adequate. If caught: Plunketted, and the player
  plays a short Courtesy escape variant. The mission completes either way when Cash reaches camp.
- **Showcases:** social minigame, chase, agency evasion, systemic capture loop.
- **Cover / honor:** Pratt witnessing the lassos (-5 unless the "polite bounty hunters" story is told).
  Returning Plunketted adds Evening Dress and Scrubbed again.
- **Best joke:** Wren, leaving: "Do give my regards to your dentist."

#### `ch1_penny_ante`: Penny Ante
- **Giver:** Virgil. **Start:** Coyote Elbow camp, night.
- **Summary:** Poker night. Cash is a brilliant card player who cannot tell a nickel from a dime, and
  must lose convincingly. The twins sing the Ballad of Cash Calloway (verse one). Later, by the fire,
  Deacon tells the story the Captain won't: Thorne's Crossing, the grave under the track. Cash finds
  Corny asleep on watch, murmuring "We never nap."
- **Showcases:** poker minigame, camp social, Cover.
- **Cover / honor:** "Is that a lot?" coin slip -5; deliberately losing well +3. No honor.
- **Best joke:** Cash, looking at a nickel: "And this is... five of the small ones?"

#### ★ `ch1_the_mail_must_go`: The Mail Must Go (SET PIECE: first train heist)
- **Giver:** the Captain. **Start:** Halfway Tank, H.T. Big Lonesome Branch.
- **Summary:** The gang hits the mail-and-express at the water stop. The engineer spots the ambush and
  pulls out early, so Cash rides Biscuit alongside, jumps aboard, and fights car to car. Goldie blows the
  express safe. In the mail car, Pip finds a sack of 212 letters addressed to "Master Cornelius, c/o Any
  Post Office, The Territory", and Cash must get them away from him. At the back of the train is a
  private car, and Pomfrey opens the door: "Sir. Back so soon?" Marshal Bligh's posse arrives on a
  pursuit engine; running escape. Back at camp, the Captain reads from a looted newspaper:
  HARROWGATE HARVEST BALL TO DAZZLE BUTTERMILK VALLEY. "Step Four, children."
- **Showcases:** horseback train chase, boarding a moving train, car-to-car gunfight, Marshal intro.
- **Set piece:** riding alongside the express under fire and leaping onto the vestibule as it crosses
  Dry Creek trestle; the gunfight along the roofs as the pursuit engine closes.
- **Cover / honor:** the letters (disaster -20 if Pip opens one; scripted escape lets the player prevent
  it). Pomfrey's line is heard by Lettie: -5 unless covered ("Train staff. They're all like that.").
- **Best joke:** Pomfrey, holding the door: "Sir. Back so soon? I've drawn you a bath."

**Chapter close:** Bligh in Adequate pins up a new wanted poster. The sketch artist has given Cash
noble cheekbones. The Captain loves it. Cash rides north toward Buttermilk Valley with the gang to a
sad fiddle. Title card: **"It'll do."**

---

## Chapter 2: Old Money
**Region:** Buttermilk Valley. **Hub:** Humble Pie. **Camp:** Applejack Orchard (abandoned cider
orchard). **Key location:** Harrowgate Hall.
**Dramatic question:** Can Cash stop his gang robbing his own mother without telling them why?
**Chapter shape:** the gang settles among the old-money farms. Everyone here might recognise him. The
Captain's Step Four is the Harvest Ball heist. It goes brilliantly, then the uncle's men arrive with
real bullets, and the chapter ends in fire.

#### `ch2_greener_pastures`: Greener Pastures
- **Giver:** the Captain. **Start:** Coyote Elbow.
- **Summary:** The gang breaks camp and moves north in a wagon convoy, with Bligh's posse a few hours
  behind. Cash rides escort; Nell drives the lead wagon. On the road into Buttermilk Valley, everything
  becomes green and expensive. Cash narrates the scenery like a tour guide before catching himself.
- **Showcases:** convoy escort, horse, mounted gunfight with a posse outrider group.
- **Set piece:** a covered-bridge crossing with a posse on the far bank; Goldie drops the bridge behind them.
- **Cover / honor:** naming the families who own each estate (-2 each, three opportunities); Hen notes it.
- **Best joke:** Cash: "That's the Pennywhistle place. Eleven pugs. Lovely drainage." Hen: "How do you know about the drainage?"
- **Main choice:** At the covered bridge: drop it behind you (Goldie's charge; strands a farmer's wagon on the far side, honor -2) or hold the posse off by gunfire (harder, honor +2).

#### `ch2_humble_pie`: Humble Pie
- **Giver:** Dee. **Start:** Humble Pie town green, Harvest Fair.
- **Summary:** Harrowgate Hall is hiring extra kitchen staff for the Ball from the winners of the Humble
  Pie Harvest Fair bake-off, judged by the Hall's housekeeper, Mrs. Abernethy. If Dee wins, the gang is
  inside. Cash knows Mrs. Abernethy hates nutmeg and loves a lattice, which he cannot explain. He helps
  Dee through a baking minigame and must keep away from a large pie that is Agent Barty Finch.
- **Showcases:** baking minigame, social, agency comedy encounter.
- **Cover / honor:** knowing the judge's taste (-5, or +5 if he attributes it to "a cook I robbed").
  Barty's invitation arrives baked into the winning pie (-10 if Dee cuts it in front of the gang; the
  scripted fix is Cash eating the slice, invitation and all).
- **Best joke:** Barty, from inside the pie: "I am not Agent Finch. I am a regional pie."
- **Main choice:** Barty's pie slice: eat it whole, invitation and all (Cover safe, health -), blame the baker, or hand it to Dee ('Is this paper, Cash?').

#### `ch2_the_stud_book`: The Stud Book (horse breeding intro)
- **Giver:** Hob. **Start:** Sweetbriar Stud, south of Humble Pie.
- **Summary:** Hob wants to breed Biscuit to Sweetbriar's champion stallion, Sir Reginald, to raise money
  and because he has dreamed of it for twenty years. The stud's owner, the Widow Fairweather, checks
  Biscuit against the Territory Stud Book and finds her listed as *Harrowgate's Imperial Consequence*.
  Cash must steal the page while Hob walks him through the breeding system: lineage, traits, the foal
  forecast, and the stable.
- **Showcases:** breeding system tutorial, stable, stealth (stealing the page), social.
- **Cover / honor:** the stud book page (-20 if Hob reads it; scripted stealth lets you prevent it).
- **Best joke:** Widow Fairweather: "Imperial Consequence. What a name. What on earth was the consequence?" Cash: "Me."
- **Main choice:** When the Widow reads out 'Imperial Consequence': claim Biscuit was stolen from the Harrowgates (+5), claim it's a common name, or ask Hob about his book (deflect).
- **Mechanics assumed:** breeding produces a foal later (horse agent decides timescale); Hob's foal
  forecast UI is introduced here.

#### `ch2_casing_the_hall`: Casing the Hall
- **Giver:** the Captain. **Start:** ridge above Harrowgate Hall.
- **Summary:** The Captain, Hen and Cash scout the estate through spyglasses and on foot along the park
  wall. Cash is supposed to be guessing. He is not guessing. The Captain is delighted by his instinct.
  A gardener's boy, now old, nearly recognises him. The Captain finalises the plan: in through the
  kitchens as caterers, up to the strongroom during the fireworks.
- **Showcases:** stealth scouting, spyglass marking, social.
- **Cover / honor:** "guessing" the layout correctly (-2 each guess; three guesses; answering wrong on
  purpose +2 each, but the plan then has a dead end Cash must fix himself during the Ball).
- **Best joke:** the Captain: "You've a gift for houses, Cash." Cash: "I've robbed a lot of houses." Captain: "You've robbed four." Cash: "I've looked at a lot of houses."
- **Main choice:** Each of three layout 'guesses': answer right (impress the Captain, Cover -2) or wrong on purpose (Cover +2, creates a dead end to fix in the Ball).

#### `ch2_below_stairs`: Below Stairs
- **Giver:** none (Cash alone, night). **Start:** Harrowgate Hall kitchen garden.
- **Summary:** Cash sneaks into the Hall at night to get to Grisewood, the butler, before the gang
  does. Grisewood is overjoyed and appalled. Cash recruits him to quietly steer the heist: the gang gets
  the silver, the fireworks, a good night, and nobody gets hurt. Grisewood shows him the servants'
  passages. On the way out, Cash passes the gallery and his own portrait at age twelve.
- **Showcases:** stealth (night, house guards, dogs who know him), social.
- **Cover / honor:** no gang present. Honor +5 for keeping the gang safe.
- **Best joke:** Grisewood: "I have laid out your riding things, sir. I didn't know where you'd be. I laid them out in several places."
- **Main choice:** Grisewood asks if he should tell Mrs. Harrowgate: yes (sets `mother_forewarned`, she covers him at the Ball), no, or 'tell her I'm well and to stop writing' (she writes more).

#### ★ `ch2_harvest_ball`: The Harvest Ball (SET PIECE: gala heist)
- **Giver:** the Captain. **Start:** Harrowgate Hall, servants' entrance, evening.
- **Summary:** The gang works the Ball as caterers. Cash, in a borrowed waiter's coat, must run the
  heist while avoiding: his mother, his cousin Winnie, Lady Clementine Ashbury, two Plunkett agents and
  Grisewood's helpfulness. A dance minigame when a dowager grabs him. Winnie catches him in the
  strongroom and, instead of shouting, asks him to steal her father's correspondence too. His mother sees
  him across the ballroom, walks up, and says "Have we met?" Then the fireworks, the getaway, and the
  silver.
- **Showcases:** social stealth (disguise, suspicion meters for named NPCs), dance minigame, heist,
  getaway carriage chase. Running gag through the Ball: every time something breaks (a vase, a
  champagne tower, an ice swan), Cash murmurs its price without meaning to ("Four hundred."
  "Eleven hundred." "That was a wedding gift. Nine."), and Pratt starts keeping a list.
- **Set piece:** the strongroom during the fireworks; the getaway down the poplar avenue with Nell
  driving a stolen landau and Plunkett carriages in pursuit.
- **Cover / honor:** the most Cover-dangerous mission in the game. Per-NPC suspicion: mother (scripted
  safe), Grisewood (can slip: -10), Clementine (-10 if she reaches him in front of a gang member),
  Pratt (Latin inscriptions in the library: Habit Check). Honor: leave the servants' wage box (+5).
- **Reward:** the Harrowgate armoury: a family heirloom rifle (engraved, unlocks engraving upgrades;
  also a Cover item).
- **Best joke:** Honoria, offering her hand: "Have we met?" Cash: "No, madam." Honoria: "Pity. You look like someone who'd write to his mother."
- **Main choice:** Honoria's 'Have we met?': say no, say 'Not since you last stood me in a corner', or kiss her hand (Grisewood weeps audibly; Cover -10 if Pratt is near).

#### `ch2_clementine`: The Bounty Hunter
- **Giver:** none (ambush). **Start:** Applejack Orchard, morning after.
- **Summary:** Lady Clementine Ashbury tracked him from the Ball and wants the Marshal's bounty.
  A running chase through the orchard rows on horseback, then a stand-off in a cider press where they
  realise they both ran away. She lets him go, for now, "because you being convicted is funnier if I'm
  there to see it."
- **Showcases:** horse chase through tight terrain, lasso (Clementine uses one), social.
- **Cover / honor:** if Pip sees her (scripted risk in the orchard): -5.
- **Best joke:** Clementine: "We were promised to each other at six. I bit you. You cried. It was the happiest day of my life."
- **Main choice:** In the cider press: flirt, deflect, or offer her a cut of the silver to go away (sets `romance_clementine` true / false / 'business').
- **Flags:** opens `romance_clementine` (choice at the end: flirt / deflect).

#### `ch2_a_civic_donation`: A Civic Donation
- **Giver:** none (cutscene then ambush). **Start:** cutscene at the H.T. office in Humble Pie; gameplay on the river road.
- **Summary:** Cutscene: Thaddeus hands Marshal Bligh a "civic donation" for her task force and
  introduces Ezra Coldwell of Ironside "to protect railroad property". Bligh takes the money and doesn't
  like it. Gameplay: Cash and Hob are fencing the silver in a river town when Ironside men open fire
  without warning. The first fight in which the enemy uses lethal force in earnest and the player
  notices: no nets, no invitations.
- **Showcases:** gunfight in a riverside town, cover-based shooting, escape.
- **Cover / honor:** none. Introduces Ironside enemy type.
- **Best joke:** Coldwell, to an agent who protests: "Plunkett sends invitations. I send men."
- **Main choice:** Ironside corners Hob: draw on them in the open (protect Hob, honor +5) or run for the silver (keep the loot, Hob is wounded, loyalty -).

#### `ch2_orchard_fire`: The Orchard Fire
- **Giver:** the Captain. **Start:** Applejack Orchard, night.
- **Summary:** Ironside attacks camp at night and sets the orchard alight. A chaotic defence among
  burning trees, saving horses, getting the wagons out. Deacon is shot covering Pip. The gang flees
  north-west to the Whisperpines. On the ride, Dee watches Cash hold a bandage like a man who has seen
  a proper surgeon work. She says nothing. (Flag: `dee_knows`.)
- **Showcases:** camp defence, fire, horses panicking (horse calming), escort.
- **Cover / honor:** honor +5 per gang horse saved (6). This is the chapter's straight beat: no joke in
  the final scene.
- **Best joke (earlier in the fight):** Rufus, on fire, briefly: "It's fine! It's fine. It's out. I'm lucky."
- **Main choice:** Deacon is down and the horse line is burning: go to Deacon first (he insists you didn't need to) or to the horses (he insists you were right). Both are right; it sets who thanks you on the ride.

**Chapter close:** in Splinter's direction, the gang rides through the dark. The twins don't play.
Title card: **"Old money burns slow."**

---

## Chapter 3: Tall Timber
**Region:** The Whisperpines. **Hub:** Splinter. **Camp:** Sawdust Hollow (an abandoned logging camp).
**Dramatic question:** Should Cash help the Captain rob his own family, now that he knows what his
family did?
**Chapter shape:** Deacon needs rest; the gang needs money; the Captain plans the biggest job of their
lives, the **Gilded Comet**, the H.T.'s luxury express, carrying the Consolidation deeds to the
Convention. Cash, for once, *wants* to rob his family. Corny's secret comes out to Cash. Virgil starts
counting.

#### `ch3_splinter`: Splinter
- **Giver:** Hob. **Start:** Splinter, the Lumber Days fair.
- **Summary:** To earn credit with the loggers (and a doctor for Deacon), Cash enters the Lumber Days:
  axe throw, log rolling, the two-man saw with Hob. He wins the log rolling because twelve years of
  dancing lessons give a man astonishing balance. The doctor is paid in prize money.
- **Showcases:** minigames (axe throw, log roll, sawing rhythm), social.
- **Cover / honor:** a waltz step on the log (-2, Pip copies it at camp: another -2).
- **Best joke:** logger: "Where'd you learn feet like that?" Cash: "Fights." Logger: "What kind?" Cash: "...Cotillions."
- **Main choice:** The log-rolling final against a champion logger: win with the waltz step (Cover -2), lose on purpose to keep the loggers sweet, or push him off (honor -2, prize money).

#### `ch3_company_town`: Company Scrip
- **Giver:** Deacon (from his sickbed). **Start:** the H.T. company store, Splinter.
- **Summary:** Splinter's loggers are paid in H.T. scrip, good only at the company store, which charges
  triple. Deacon asks Cash to help them. Cash learns what scrip is and is genuinely appalled; it's the
  first time his privilege and the gang's grievance meet in his face. The gang robs the store and
  hands the stock out. Company bulls fight back.
- **Showcases:** gunfight in a store and lumberyard, honor choice.
- **Cover / honor:** honor +10 for giving out the goods; a logger says "God bless you, sir" (tiny slip
  -2 if Cash answers "You're welcome, my good man").
- **Best joke:** Cash, reading the scrip: "This is... a promise to pay you in more of this?" Deacon: "Now you're learning economics."
- **Main choice:** A logger says 'God bless you, sir': 'You're welcome, my good man' (Cover -2), 'Don't thank me, thank the Captain' (loyalty +), or say nothing and tip your hat.

#### `ch3_flume_ride`: The Flume
- **Giver:** none (agency ambush). **Start:** the high flume above Splinter.
- **Summary:** Agent Tuttle's Lasso Brigade, theme "Rustic Woodland", corners Cash at the flume
  head. He escapes by riding a log down the two-kilometre log flume, with agents in pursuit on their own
  logs and a string trio on a raft.
- **Showcases:** high-speed traversal set piece, shooting ropes, agency evasion.
- **Set piece:** the flume ride through trestles and a waterfall drop.
- **Cover / honor:** if caught: Plunketted (Courtesy variant: the car is on a logging spur). If Pip
  sees the agents' banner ("WELCOME HOME MR. HARROWGATE") at the bottom: -10 unless Cash shoots it down
  in time (timed shot).
- **Best joke:** Mabel, sailing past on a log: "Lovely form, Mr. Harrowgate! Knees soft!"
- **Main choice:** At the bottom, Mabel's 'WELCOME HOME' banner: shoot it down, ride through it, or let Pip read it while you say it's for a different Harrowgate.

#### `ch3_the_timetable`: The Timetable
- **Giver:** the Captain. **Start:** Splinter depot.
- **Summary:** The Captain needs the Gilded Comet's sealed timetable from the depot safe. A stealth
  mission at night through the depot and the dispatcher's office. The old stationmaster catches Cash,
  stares, then salutes and goes back to bed.
- **Showcases:** stealth, lockpicking (systems), telegraph room.
- **Cover / honor:** Pratt is lookout: if the salute is seen (-10). The player can avoid the
  stationmaster entirely for a quieter run.
- **Best joke:** stationmaster, saluting: "Never saw you, sir. Never saw you at your christening, either. Lovely day."
- **Main choice:** Caught by the stationmaster: return his salute (Cover -10 if Pratt sees), tie him up (honor -2), or ask him to go back to bed (he does).

#### `ch3_footplate`: The Footplate (driving a train)
- **Giver:** Nell. **Start:** the logging railway yard at Sawdust Hollow.
- **Summary:** Nell needs to practise driving a locomotive before the Comet job, and drags Cash along
  to steal a logging Shay engine for a night. Train-driving tutorial: regulator, brake, whistle, water.
  Nell is the happiest anyone has ever been. Cash knows too much about locomotives (he was given a
  scale model of every H.T. engine as a child).
- **Showcases:** train driving, light gunfight with yard watchmen.
- **Cover / honor:** "That's a Class Four, it'll prime if you over-fill it" (-5 unless Nell is too happy to notice: she is; deltas halved this mission).
- **Best joke:** Nell, at full regulator, weeping: "Don't talk to me. I'm in church."
- **Main choice:** Nell asks if she can drive the Comet in the heist: promise her (she drives the Shay block well; flag), say 'one day', or tell her women aren't allowed on the footplate as a joke (she doesn't laugh; loyalty -2).

#### `ch3_corny_on_watch`: Corny on Watch
- **Giver:** none (night, camp). **Start:** Sawdust Hollow lookout post.
- **Summary:** Cash relieves Corny on watch and finds a Plunkett codebook and a half-written
  telegram under his blanket. A quiet stand-off in the dark. Corny confesses: deep placement, two
  years, one telegram, then silence. He liked it here. He's been covering Cash's slips the whole time.
  Cash can threaten, forgive, or laugh. They agree to keep each other's secrets.
- **Showcases:** social, a short stealth tail (follow Corny to the telegraph line first).
- **Cover / honor:** Corny becomes In the Know (+10 Cover: he starts actively helping). Honor +5 for forgiveness.
- **Best joke:** Corny: "I'm awake. I'm resting my eyes in a vigilant manner." Cash: "You're a Plunkett." Corny: "...Certainly not. We never nap."
- **Main choice:** Corny's confession: threaten him, forgive him, or laugh. Sets Corny's loyalty tone for Chapters 3 to 6.

#### `ch3_the_bear_facts`: The Bear Facts (hunting intro)
- **Giver:** Miss Opaline Fairbanks (dime novelist). **Start:** Splinter boarding house.
- **Summary:** Opaline is writing *Cash Calloway, Terror of the Rails* and needs him to wrestle a bear
  for the cover. He refuses. She hires a bear. Cash and Pip go into the old-growth forest to find a
  real one instead (tracking, hunting, skinning tutorial), then must escape Opaline's hired bear, which
  is Agent Finch in a bear suit.
- **Showcases:** hunting, tracking, skinning, comedy chase.
- **Cover / honor:** Opaline's serial (if bought later) prints "the Prussian Prince theory" (+5: decoy).
- **Best joke:** Barty, in the bear suit: "I am not Agent Finch. I am a local bear. Grr. Please come with me."
- **Main choice:** Opaline asks for 'your tragic secret': consumption, gambling, a lost love, or gout. Her serial prints whichever you pick.

#### ★ `ch3_gilded_comet`: The Gilded Comet (SET PIECE: grand train heist)
- **Giver:** the Captain. **Start:** Widowmaker Trestle.
- **Summary:** The gang hits the H.T.'s finest train on the 600-metre Widowmaker Trestle, high over the
  Whisperpines gorge. Goldie blows the trestle's switch to divert the Comet onto a logging spur; Nell
  drives the stolen Shay up behind to block retreat. Cash fights through Ironside guards car by car:
  the dining car, the observation car, the library car, the parlour car (his portrait hangs over the
  piano; he turns it face to the wall mid-fight), to the express safe in the strongroom car. The
  Courtesy is coupled at the back; Mabel's brigade emerges. The rear cars are uncoupled on the trestle
  and roll back into the fog.
- **Showcases:** train heist, close-quarters gunfight, traversal outside a moving train, the Gilded Hour.
- **Set piece:** fighting along the roof as the train crosses the trestle in fog; uncoupling the
  Courtesy at speed.
- **Cover / honor:** the portrait (disaster -20 if a gang member reaches the parlour first; scripted so
  Cash can always get there first if fast). Honor +5 for sparing the passengers' valuables.
- **Best joke:** a steward, as bullets fly: "Will the gentleman be dining with us, sir? There's a sole."
- **Main choice:** In the parlour car, the steward offers the sole: decline, accept (eat at speed in a gunfight; health +, Cover risk if Pratt arrives), or tip him (honor +1).

#### `ch3_receipts`: Receipts
- **Giver:** the Captain. **Start:** Sawdust Hollow.
- **Summary:** The safe holds gold, and a portfolio: the Consolidation deeds. One is the deed to Thorne's
  Crossing. The Captain reads it alone by the fire (straight beat; no joke). Cash watches. Virgil asks
  each member to sign for their share; Cash signs "C. P. H." by reflex and scratches it out. Virgil
  sees. In the safe's bottom, under the gold, is an engraved invitation addressed to Cash.
- **Showcases:** camp, social, ledger UI.
- **Cover / honor:** "C.P.H." slip (-5; flag `virgil_suspects`). The invitation (-10 unless Corny
  pockets it first: decoy, if Corny is In the Know he always does).
- **Best joke:** Virgil: "Initials, Cash? Since when do you have *three*?" Cash: "...Cash Pays Half." Virgil: "You've never paid half of anything."
- **Main choice:** Virgil: 'Initials, Cash? Three?' Answer 'Cash Pays Half', 'Cash, Plain and Honest', or blame Pratt's encyclopaedia ('it's how scholars sign').

#### `ch3_sawmill`: The Sawmill
- **Giver:** Hen (warning). **Start:** Splinter's great sawmill.
- **Summary:** Ironside and Bligh's posse close in on Splinter together. The gang fights a retreat through
  the town's giant water-driven sawmill: spinning blades, log carriages, catwalks. Bligh reads the
  gang's charges aloud between volleys. They escape up the old ore road into the Hollerhorn Mountains.
- **Showcases:** large-arena gunfight with environmental hazards, vertical combat.
- **Set piece:** riding a log carriage through the mill toward the head saw while shooting Ironside on
  the catwalks.
- **Cover / honor:** honor +5 for not shooting Bligh's deputies (non-lethal takedowns, systems).
- **Best joke:** Bligh, through a megaphone: "Count nine: robbery of a scrip store. Count ten: that was actually decent of you. Not a crime. Noting it."
- **Main choice:** Bligh is pinned under a log carriage: free her (honor +10, `bligh_owes`) or leave her to her deputies.

**Chapter close:** the gang climbs into snow. Title card: **"Timber."**

---

## Chapter 4: The Deep Dark
**Region:** Hollerhorn Mountains. **Hub:** Pickaxe. **Camp:** Frostbite Ridge (an abandoned stamp mill).
**Dramatic question:** Who already knows, and who can Cash trust underground?
**Chapter shape:** cold, enclosed, paranoid. People from his old life multiply. Hen confronts him.
Everything builds to the Glory Hole, a mine where Ironside and the Marshal trap the gang.

#### `ch4_pickaxe`: Salve, Corneli
- **Giver:** Pratt. **Start:** Pickaxe.
- **Summary:** Pratt wants to con the mining company's engineer. The engineer is Dr. Aldous Penhallow,
  Cash's Latin tutor, who greets him across a crowded mine office: "Salve, Corneli!" Cash has to finish
  Pratt's con (a fake assay report) while Penhallow keeps "helpfully" speaking Latin to him.
- **Showcases:** social con minigame, Habit Checks in Latin (respond in Latin = slip; respond badly = success).
- **Cover / honor:** "Corneli" heard by Pratt (-5; Pratt's theory: "a defrocked professor!" is a +5 decoy).
- **Best joke:** Penhallow: "The vocative, Cornelius! Even in danger! *Especially* in danger!"
- **Main choice:** Penhallow says 'Salve, Corneli!': answer in perfect Latin (Cover -5), in Pratt's Latin ('Salve, vamoose'), or pretend he's speaking to Corny.

#### `ch4_snow_tracks`: Snow Tracks
- **Giver:** Hen. **Start:** Frostbite Ridge, tracking an elk.
- **Summary:** Hen takes Cash hunting in the snow. Reading tracks, she reads his: the handmade boots,
  the posture, the Latin, the horse. She doesn't ask. She waits. The player can confess (Hen In the Know)
  or lie (she accepts it, sadly). Then a snowstorm and wolves.
- **Showcases:** tracking, hunting, survival (cold), wolf fight, social.
- **Cover / honor:** confess: Hen In the Know (+10 effective, Trust bonus later). Lie: +5 Cover, but
  Hen's Chapter 5 trial line is "He lied to me in the snow."
- **Best joke:** Hen: "Your boots were handmade. Five years ago. Resoled since, badly. By you."
- **Main choice:** Hen waits for the truth: confess (Hen In the Know), lie, or say 'Ask me in the spring' (she will, in Chapter 5).

#### `ch4_avalanche_season`: Avalanche Season
- **Giver:** Rufus (by being buried). **Start:** the high pass.
- **Summary:** An avalanche buries Rufus on a supply run. Cash digs, dodges a second slide, and drags him
  out on a sled. In the shelter of a rock, half-frozen, Rufus says the most sincere thing anyone says in
  the chapter: "Everybody here's hiding something, Cash. Except me. You know why? Nothing's ever gone
  right enough for me to have anything to hide." It plays straight.
- **Showcases:** traversal, rescue, cold survival, sled.
- **Cover / honor:** honor +5.
- **Best joke:** Rufus, dug out: "Oh good. I was worried it'd be a bear again."
- **Main choice:** Rufus asks what Cash is hiding: deflect, tell him a true small thing (that he can't wash a shirt), or tell him everything (Rufus forgets by morning).

#### `ch4_dead_latin`: Dead Latin
- **Giver:** Penhallow. **Start:** Penhallow's office.
- **Summary:** Penhallow attempts blackmail (eleven years' back pay). He is very bad at it. Cash agrees
  to pay him by robbing the mining company's assay office, which Penhallow helps plan because he hates
  his employer. A heist with Pratt where Pratt's Latin password is wrong and Cash must "accidentally"
  say it right.
- **Showcases:** heist (stealth or loud), safe-cracking.
- **Cover / honor:** the password (Pratt hears: -5). Virgil overhears "back pay" (flag
  `virgil_suspects` +1; no Cover change, but Virgil's barks get sharper).
- **Best joke:** Penhallow: "I'm not blackmailing you. I'm merely observing I'm owed eleven years' back pay and you're standing right there."
- **Main choice:** Penhallow's price: pay with the assay heist, pay with a promise (he laughs; he remembers your promises), or offer him a job on the People's Line (flag for endings).

#### `ch4_mabels_wedding`: A Winter Wedding
- **Giver:** an invitation (not engraved for once; it's a wedding invitation from a Pickaxe couple).
- **Start:** Pickaxe chapel.
- **Summary:** The gang is invited to a miner's wedding. It is a Plunkett trap: Agent Tuttle has
  arranged the entire wedding, real couple included (she found two people who wanted to marry and paid
  for everything). The trap is the "first dance" with the groom's "aunt" (Mabel). Cash has to dance, then
  escape through the reception while the gang enjoys the free buffet and doesn't notice. If caught:
  Plunketted (Courtesy variant: snowbound car).
- **Showcases:** dance minigame, stealth escape through a crowded party, agency evasion.
- **Cover / honor:** being seen dancing too well (-5 per round); the gang's reaction to the cake topper
  (it's him, in sugar) -10 if not destroyed.
- **Best joke:** Mabel: "Tonight's theme is Winter Wonderland, and you are the wonder, Mr. Harrowgate."
- **Main choice:** Mabel asks for the first dance: dance well (Cover -5 per round), dance terribly on purpose (Mabel: 'You're doing that on PURPOSE'), or bolt before the music.

#### `ch4_hard_currency`: Hard Currency
- **Giver:** the Captain. **Start:** the Glory Hole Mine head-frame.
- **Summary:** Step Seven: the Glory Hole Mine's company vault, a kilometre underground. The Captain,
  Goldie and Cash scout it, riding the cage down and an ore cart through the main haulage. Mine-cart
  tutorial. They learn the layout: galleries, an underground lake, the old crystal caves.
- **Showcases:** mine-cart traversal, scouting, light stealth.
- **Cover / honor:** none. Sets up the arena.
- **Best joke:** Goldie, in the dynamite store: "Oh, this is the happiest I've been since the bridge."
- **Main choice:** Goldie wants to test a charge in the vault gallery: let her (it opens a shortcut used in the battle), or forbid it.

#### ★ `ch4_glory_hole`: The Glory Hole (SET PIECE: the cave battle)
- **Giver:** the Captain. **Start:** Glory Hole Mine, night shift.
- **Summary:** The vault job goes well for nine minutes. Then Ironside and the Marshal seal the mine.
  A multi-stage running battle through the cave system: (1) the vault gallery, holding against Ironside
  in the dark by lamp-light; (2) the main haulage, fighting from runaway ore carts; (3) the crystal
  caves, where every gunshot echoes three times, Ironside men shout "WHO SAID THAT?" at the echoes,
  and Cash can throw his voice off the crystals to split them up; (4) the underground lake, crossing on
  a barge under fire; (5) the flooded lower workings, where a cave-in splits the gang. **The choice:**
  Cash can reach Hob and Pip (trapped by rising water) or Virgil and Goldie (pinned by Ironside). The
  group he doesn't reach is captured by the Marshal. Throughout, a Plunkett invitation is carved into a
  gallery wall, beautifully, because Agent Quiet got there first.
- **Showcases:** cave gunfight, cart combat, darkness and lamp mechanics, swimming, branching rescue.
- **Set piece:** the whole mission; the climax is the lake barge under fire with the roof falling.
- **Cover / honor:** honor +5 for either rescue (both are right). Choice flag `cave_saved` =
  `hob_pip` or `virgil_goldie`. If Virgil is left behind, he meets Thaddeus in custody (his betrayal is
  sealed earlier; his Chapter 5 dialogue changes). If Pip is left behind, Pip's Chapter 5 jailbreak line
  is "You came. You always come. Why do you always come?"
- **Best joke:** Mr. Quiet's carved wall: "MR. QUIET REGRETS THE INCONVENIENCE. RSVP."
- **Main choice:** The cave-in: reach Hob and Pip, or Virgil and Goldie (`cave_saved`).

#### `ch4_down_the_mountain`: Down the Mountain
- **Giver:** Nell. **Start:** Glory Hole lower adit.
- **Summary:** The remaining gang escapes through the lower adit onto an ore train descending the far
  side of the Hollerhorns toward the Scorch. A running gunfight against Ironside on handcars and
  horseback along the switchbacks. Nell drives. Somewhere in the descent, snow turns to sand.
- **Showcases:** train escape, gunfight from a moving train, handcar enemies.
- **Cover / honor:** none.
- **Best joke:** Nell, as they drop 400 metres in ninety seconds: "She's not braking. She's thinking about braking."
- **Main choice:** The ore train's brakes fail: let Nell try the regulator trick, or uncouple the rear ore cars onto the pursuing Ironside handcars.

**Chapter close:** two of them are in irons. Title card: **"Down."**

---

## Chapter 5: Dry Spell
**Region:** The Scorch. **Hub:** Last Resort (the failed spa town). **Camp:** Mild Peril (canyon hideout).
**Dramatic question:** What will the one last job cost?
**Chapter shape:** a rescue, a duel, an old nanny, a last job. The chapter of the genre's "one last
job" and "the bank job that goes wrong". It ends with the reveal.

#### `ch5_mild_peril`: Mild Peril
- **Giver:** the Captain. **Start:** Mild Peril.
- **Summary:** The gang sets up in the canyon hideout. Old Wick knows it well (he claims he dug it). The
  Captain announces Step Eleven, the last job: the Harrowgate Savings & Trust in Last Resort, where the
  Consolidation fund was moved after the Comet. "After this, children, we buy back the land." Camp
  upgrades (the hideout has a vault, a lookout, and a natural spring).
- **Showcases:** camp, canyon traversal, social.
- **Cover / honor:** Cash's reaction to "Harrowgate Savings & Trust" (Habit Check: flinch vs. spit).
- **Best joke:** Wick: "I dug this canyon." Hen: "With what?" Wick: "Patience."
- **Main choice:** The Captain announces the Savings & Trust: flinch (Cover -5), spit (Cover +2), or say 'Banks are where the money sleeps' (Pratt writes it down).

#### `ch5_fort_contrition`: Fort Contrition
- **Giver:** the Captain. **Start:** Fort Contrition, the Marshal's desert stockade.
- **Summary:** Break out whichever pair was captured in the Glory Hole. Stealth approach or full assault.
  Inside, the captured pair's dialogue depends on `cave_saved`. Marshal Bligh is absent (in Last Resort,
  meeting "a donor"); her deputy Gage tries to read the charges and loses his place.
- **Showcases:** stealth or assault, jailbreak, wagon escape.
- **Cover / honor:** honor +5 for no deputy deaths.
- **Best joke:** Gage: "Count four, Marshal? Or are we on five?" (the Marshal isn't there.)
- **Main choice:** Gage, holding the keys: knock him out, talk him into handing them over (he's very bad at saying no), or tie him up and read him his own charges.

#### `ch5_taking_the_waters`: Taking the Waters
- **Giver:** Pratt. **Start:** the Last Resort Grand Thermal Spa (mostly empty).
- **Summary:** Pratt and Cash pose as spa guests to case the bank next door. Cash is a natural: he knows
  how to be massaged, which towel is which, and how to complain about the temperature. The spa's steam
  tunnels run under the bank. The spa manager, desperate for guests, becomes an accomplice.
- **Showcases:** social stealth, exploring the steam tunnels.
- **Cover / honor:** spa expertise (-2 per Habit Check fail; 3 checks).
- **Best joke:** Cash, to the attendant: "It's a degree too warm. Not for me. For the... principle of the thing."
- **Main choice:** The spa manager asks if the water's to sir's liking: complain like a lord (Cover -2, he trusts you completely), say it's fine, or ask about the tunnels directly.

#### `ch5_nanny`: Elbows
- **Giver:** none (agency scheme). **Start:** Last Resort main street.
- **Summary:** Plunkett deploys its secret weapon: Nanny Prudence Oakes, 80. She walks toward Cash down
  the street. He runs. She keeps walking. A chase through the spa hotel's staircases in which an
  octogenarian never hurries and is always ahead of him. Escape via the laundry chute. If caught:
  Plunketted, and the Courtesy wake-up line is Nanny's.
- **Showcases:** comic chase (inverted: you sprint, she strolls, and pathing guarantees she cuts you off).
- **Cover / honor:** if a gang member sees her say "Cornelius, elbows" (-10).
- **Best joke:** Nanny: "I have outlived four husbands and a war, young man. I can outlast you on a staircase."
- **Main choice:** Cornered on the stairs, Nanny says 'Elbows': fix your elbows (she lets you go, out of pride), run, or hug her (she lets you go, out of shock).

#### `ch5_high_noon_ish`: High Noon, Roughly
- **Giver:** Elroy Parch (challenge). **Start:** Last Resort main street.
- **Summary:** The Parch Brothers challenge Cash to a duel (Delroy will shoot; Elroy speaks). Old Wick
  gives the duel lesson. Cash insists on proper dueling protocol: seconds, a chosen ground, the
  exchange of cards. The Parches find this terrifying. Duel minigame. Cash wins regardless of whether
  the player kills or disarms (disarm: honor +10).
- **Showcases:** duel mechanic tutorial, social.
- **Cover / honor:** "Name your second" (slip -5; the gang thinks it's the coolest thing they've ever
  seen: net 0 if Lettie is his second, scripted).
- **Best joke:** Elroy: "Delroy says that was a fair fight. Delroy nodded. That's a nod."
- **Main choice:** Name your second: Lettie, Old Wick, or Pip. Then: kill Delroy or disarm him.

#### `ch5_dynamite_run`: Dynamite Run
- **Giver:** Goldie. **Start:** Red Shelf Quarry.
- **Summary:** Goldie, Virgil and Cash steal blasting powder from a quarry. Virgil volunteers, which he
  never does. Midway, he rides off "to telegraph my sister" in Last Resort. Goldie: "Virgil hasn't got a
  sister. Virgil hasn't got a mother. I think Virgil was assembled." A wagon chase with unstable
  cargo (drive smoothly or explode).
- **Showcases:** careful-driving wagon mission, quarry gunfight.
- **Cover / honor:** Hen (or Corny, if present) can tail Virgil: if the player follows him instead of
  finishing, they see him enter the telegraph office but cannot stop the message (fixed). It plants doubt.
- **Best joke:** Goldie: "Little stick for the lock, big stick for the feelings."
- **Main choice:** Virgil rides off 'to telegraph my sister': let him go, follow him (miss the wagon timing), or send Corny/Hen.

#### ★ `ch5_one_last_job`: One Last Job (SET PIECE: the bank job that goes wrong)
- **Giver:** the Captain. **Start:** Last Resort Grand Thermal Spa steam tunnels.
- **Summary:** The gang enters the Harrowgate Savings & Trust vault from below. It goes perfectly for
  four minutes. The bank manager, held at gunpoint, looks at Cash and faints with joy: "Master Cornelius!
  We've been holding your trust fund for six years!" The vault's inner door opens to show it: a room of
  gold labelled C.P.H. IV, a portrait, a christening silver set. The gang stares. Then the doors upstairs
  open and Ironside is there: Virgil sold the plan. A brutal shootout through the bank, the steam baths
  (boiling-pipe hazards, fog), and the empty grand hotel; a horse chase out of town with the gang
  shooting beside a man none of them now know.
- **Showcases:** heist, large shootout, steam/fog combat, horse chase.
- **Set piece:** the spa: fighting through steam rooms and pools as Ironside floods the tunnels.
- **Cover / honor:** **the reveal. Cover is retired.** Trust is computed (bible 6.1). Virgil is missing
  at the rendezvous.
- **Best joke:** the manager: "Shall I have the trust fund brought up, sir, or will you be robbing it yourself?"
- **Main choice:** The manager offers the trust fund: refuse in front of the gang, take it all, or say 'Give it to them'. All fail to stop the reveal; each changes the trial lines.

#### `ch5_the_long_ride`: The Long Ride
- **Giver:** the Captain. **Start:** outskirts of Last Resort.
- **Summary:** The ride back to Mild Peril in silence. Every gang member rides at a different distance
  from Cash according to their Trust (In the Know members ride beside him). A sad song plays: the twins'
  Ballad, slowed down, without the funny verses. At camp, a trial by the fire. Each member speaks once;
  lines vary by Cover history and In the Know flags. The Captain asks how much Thorne's Crossing cost.
  Cash knows the number. The vote exiles him. Corny stands up: "I'm a Plunkett agent." He's exiled too.
  Dee gives Cash a wrapped bowl of stew for the road.
- **Showcases:** horse ride (cinematic, player-controlled), social trial.
- **Cover / honor:** Trust established. This is the chapter's straight beat; the only joke allowed is
  Corny's confession, which lands as both.
- **Best joke:** Corny, standing: "While we're doing this, I'm a Plunkett agent." Silence. Wick: "I knew your father."
- **Main choice:** At the trial, the Captain asks the price of Thorne's Crossing: say the number, say 'I don't know' (a lie; Trust -), or say 'Too much.'

**Chapter close:** Cash and Corny ride east into the dark. Title card: **"Dry."**

---

## Chapter 6: Low Water
**Region:** Mudcat Bayou. **Hub:** Crawdad Landing. **Gang hideout (late chapter):** Stiltwater, a
stilt village in the deep swamp.
**Dramatic question:** Without the gang, who is Cash, and can he earn them back?
**Chapter shape:** exile, honest work, the truth from the agency, the evidence, Lettie, Virgil's second
betrayal, and the gang's choice. The play: Trust rises through what Cash *does*, not what he says.

#### `ch6_crawdad_landing`: Honest Work
- **Giver:** Corny. **Start:** Crawdad Landing.
- **Summary:** Cash and Corny, penniless, take the only job going: crawfishing on a skiff. Boat
  tutorial, trapping minigame, selling the catch. Cash's first honest wage: forty cents. He stares at it
  for a long time.
- **Showcases:** boats, fishing/trapping, economy.
- **Cover / honor:** Trust +2 (word gets back). Honor +2.
- **Best joke:** Cash, holding forty cents: "Is that a lot?" Corny: "No, sir." Cash: "It feels like a lot."
- **Main choice:** Your first forty cents: keep them, give them to Corny, or put them in a church box.

#### `ch6_tea_with_wren`: Tea with Mr. Wren
- **Giver:** Wren. **Start:** Wren's houseboat at Crawdad Landing.
- **Summary:** Wren finds him and, with no invitation, pours tea. He lays out what Plunkett knows:
  Article XII, Thaddeus's funding of Bligh, Ironside's orders, the Consolidation Ledger aboard the
  Ironside riverboat *Prosperity*. "You do not have to want it, sir. But someone will have it." He offers
  help, not capture. The player can accept the agency's alliance or refuse (it helps anyway).
- **Showcases:** social; a short boat ride to the meeting.
- **Cover / honor:** none.
- **Best joke:** Wren: "I have pursued forty-one heirs, sir. Forty enjoyed their inheritance. I suspect you might be the one who deserves it."
- **Main choice:** Wren offers the agency's help: accept, refuse (it helps anyway, more politely), or ask him to stop pursuing you (he can't; it's in the Handbook).

#### `ch6_bottomfeeders`: The Bottomfeeders
- **Giver:** Ophelia Gristle. **Start:** the Bottomfeeders' flatboat camp.
- **Summary:** To get near the *Prosperity* Cash needs the swamp pirates. Ophelia makes him play cards
  for it; she reads nine rich-man tells and he has to beat her anyway. Then a gator-infested fight
  against Ironside patrol boats to prove himself.
- **Showcases:** card minigame, boat gunfight.
- **Cover / honor:** none (there's nothing left to hide). Honor + for fair play.
- **Best joke:** Ophelia: "I know a rich man's tell. You got about nine."
- **Main choice:** Ophelia's last hand: play honest and lose a little, cheat and win (honor -5; she knows), or fold and challenge her to a fight instead.

#### `ch6_the_prosperity`: The Prosperity
- **Giver:** Wren / Winnie (who has arrived with her father's travel itinerary). **Start:** the bayou channel.
- **Summary:** A stealth infiltration of the Ironside riverboat to steal Thaddeus's Consolidation Ledger.
  Clementine (if `romance_clementine`) or Agent Finch (disguised as a deckhand, recognised) provides the
  distraction. Cash crosses the paddle wheel, the boiler deck, the card salon. Thaddeus is aboard; Cash
  overhears him with Virgil.
- **Showcases:** stealth, optional loud escape on boats.
- **Cover / honor:** honor +5 for a no-kill run.
- **Best joke:** Thaddeus, to Virgil: "Vice-President of Relocations. It's a real title. I made it this morning."
- **Main choice:** Overhearing Virgil and Thaddeus: reveal yourself now (loud escape, honor neutral) or listen to the end (learn Stiltwater is the target; stealth).

#### `ch6_rain_check`: Rain Check
- **Giver:** Lettie. **Start:** a flooded cemetery on the edge of the bayou.
- **Summary:** Lettie rides in alone. She doesn't want to talk. She wants a shooting contest, in the
  rain, like the first time. Between rounds, they talk: about her father, about his, about the river,
  about the luggage tag. She admits she can read. He admits he can't wash a shirt. The scene is the
  emotional climax of the game; the shooting is the frame.
- **Showcases:** shooting minigame, social.
- **Cover / honor:** Trust +15. The final score on her hat band is the player's real result.
- **Best joke:** Lettie: "Forty-one to forty. Don't say it was the rain." Cash: "It's raining." Lettie: "Don't say it."
- **Main choice:** Lettie asks why he never told her: 'I was scared you'd stop', 'I was having fun', or tell her the name of the river (the true answer; Trust highest).

#### `ch6_bligh`: The Marshal's Ledger
- **Giver:** Cash. **Start:** Bligh's camp at the bayou crossing.
- **Summary:** Cash walks unarmed into Marshal Bligh's camp with the Consolidation Ledger, which records
  her task force's funding. She reads it, by lantern, in silence. Then she reads him his charges. Then
  she lets him go. Choice: give her the Ledger (`ledger_delivered = true`) or keep it as leverage (it
  can still be delivered in `ch7_the_courthouse`).
- **Showcases:** social, tense walk-in.
- **Cover / honor:** honor +10 for delivering.
- **Best joke:** Bligh: "Count fourteen: walking into a Marshal's camp unarmed. Not a crime. Very stupid. Noting it."
- **Main choice:** Give Bligh the Ledger (`ledger_delivered`) or keep it as leverage.

#### ★ `ch6_stiltwater`: Stiltwater (SET PIECE: bayou siege)
- **Giver:** Hen (or Corny's agency contact). **Start:** Crawdad Landing, then Stiltwater.
- **Summary:** Virgil has sold the gang's bayou hideout. Ironside is moving on Stiltwater by boat. Cash
  races in and defends the stilt village alongside the gang that exiled him: rooftops, rope bridges,
  collapsing shacks, a fire, and a boat chase through the channels to rescue the Captain from Coldwell's
  launch. The Bottomfeeders arrive if `ch6_bottomfeeders` was won fairly.
- **Showcases:** defence, vertical gunfight, boat chase.
- **Set piece:** the stilt village collapsing shack by shack while the gang retreats across rope bridges.
- **Cover / honor:** Trust +15. Honor +5 per gang member personally protected.
- **Best joke:** Dee, firing a shotgun from a stilt house: "It's a different stew tonight! It's got LEAD in it!"
- **Main choice:** Coldwell's launch has the Captain and a burning boathouse has Dee and Pip: choose the order (both survive; who reaches safety first changes one trial-vote line in ch6_the_vote).

#### `ch6_the_vote`: The Second Vote
- **Giver:** the Captain. **Start:** the burnt-out Stiltwater dock.
- **Summary:** The gang votes again. Cash speaks. The player chooses: confess everything honestly (the
  name, the money, the farm, why he ran); or offer to buy them back (a cheque; the gang takes it, Trust
  drops, Lettie's last line changes); or say nothing and leave (the gang follows if Trust >= 60). If
  accepted, the Captain sets the final Plan: "Step Twelve, children. We deliver the heir." The gang will
  escort him to the Convention themselves. Wren, overhearing, offers the Courtesy. The Captain says
  they'll take their own horses, thank you.
- **Showcases:** social.
- **Cover / honor:** Trust outcome. Honest confession honor +10.
- **Best joke:** the Captain: "Step Twelve: we take the rich boy to his party. I can't believe I'm saying Step Twelve."
- **Main choice:** Confess everything, offer to buy them back, or say nothing and leave.

#### `ch6_settling_accounts`: Settling Accounts
- **Giver:** Hen. **Start:** Virgil's hiding place, a sunken paddle steamer.
- **Summary:** Hen has tracked Virgil. A gunfight through a half-submerged wreck. Virgil, cornered with
  his ledger, explains himself in sums. Choice: spare him (he testifies at the Convention), kill him
  (honor -15), or hand him to Bligh (she switches sides sooner; she joins in Ch7).
- **Showcases:** gunfight in a wreck, moral choice.
- **Cover / honor:** see choices.
- **Best joke:** Virgil: "We're four dollars short. It was me. It was always me. I'm sorry. Here." *(hands over four dollars)*
- **Main choice:** Virgil's fate: spare him, kill him, or hand him to Bligh.

**Chapter close:** the gang rides out of the swamp together. The twins play. Title card: **"Low water. Rising."**

---

## Chapter 7: Roll Call
**Region:** The Gilded Delta. **Hub:** Grand Terminus.
**Dramatic question:** What kind of man answers the roll?
**Chapter shape:** the big city. The gang, Plunkett, and assorted allies must get Cash to the
Convention floor before the closing gavel, while Thaddeus has him indicted (Article XII) and Ironside
holds the city. Two great city shootouts, a train through a wall, and the choice.

#### `ch7_the_big_city`: The Big City
- **Giver:** the Captain. **Start:** the Grand Terminus canal docks, arriving by Bottomfeeder flatboat.
- **Summary:** The gang enters the biggest city most of them have ever seen. Cash, for once, is the one
  who knows his way around, and is the one most scared. City tour on foot and by tram; the master
  gunsmith (advanced upgrades); a Velvet Hand pickpocket lifts Pip's slingshot; Madame Séverine Lisle
  clocks Cash as old money in four seconds.
- **Showcases:** city traversal, trams, shops, gun upgrades tier 3.
- **Cover / honor:** none.
- **Best joke:** Séverine: "You hold a revolver like a fish knife, darling."
- **Main choice:** Séverine offers to fence the family heirlooms you still carry: sell (money), refuse, or give them to Pip.

#### `ch7_the_velvet_hand`: The Velvet Hand
- **Giver:** Séverine. **Start:** the Velvet Hand's base in the shuttered Imperial Opera House.
- **Summary:** Convention credentials are kept at the Railway Club. Séverine will forge passes if the
  gang helps her burgle the Club's members' lounge during a dinner. A society heist where Cash is
  recognised by every member and plays the drunk heir openly as a distraction.
- **Showcases:** social stealth, heist.
- **Cover / honor:** none; honor neutral.
- **Best joke:** club member: "Harrowgate! Haven't seen you since school. You look *awful*." Cash: "Thank you."
- **Main choice:** A schoolfriend at the Club asks if you're really an outlaw now: say yes and rob him on the spot, say no, or say 'only on weekdays'.

#### `ch7_measured`: Measured
- **Giver:** Wren. **Start:** Sloane & Sons, Tailors.
- **Summary:** Cash needs a suit for the Convention. His tailor, who made his christening gown, measures
  him while the gang waits in the shop in a row, and Mabel's team, having given up capturing him,
  brings the Convention to him: a delegation of minor directors arrives to "pre-seat" him in the fitting
  room. Cash escapes them (out of politeness, not need) and Ironside attacks the shop.
- **Showcases:** social comedy, short gunfight.
- **Cover / honor:** none.
- **Best joke:** the tailor: "Your inseam has changed, sir. You've been riding. It shows in the inseam. Everything shows in the inseam."
- **Main choice:** The minor directors ask to pre-seat you: sit (they weep with joy; nothing changes), refuse politely, or seat them instead (Mabel is delighted).

#### `ch7_mother`: Mother
- **Giver:** Honoria. **Start:** the Harrowgate townhouse.
- **Summary:** Cash visits his mother. She tells him the truth: she sent Plunkett not to bring him home
  but to bring him alive; she was a circus rider; she always knew why he ran. She doesn't ask him to
  take the seat. She asks him to choose, rather than run. Straight scene.
- **Showcases:** social; a horse ride with his mother through the city park (she rides better than he does).
- **Cover / honor:** none.
- **Best joke:** Honoria: "Your father wrote me memoranda. You write me nothing. I'm not sure which is worse."
- **Main choice:** Honoria asks what he wants: 'the seat', 'the gang', or 'I don't know yet' (she says that's the first honest thing he's told her in six years).

#### ★ `ch7_terminus_by_night`: Terminus by Night (SET PIECE: city shootout 1)
- **Giver:** none (ambush). **Start:** leaving the townhouse.
- **Summary:** Ironside springs a city-wide ambush. A running gunfight across Grand Terminus at night:
  the boulevard, a moving tram, the rooftops of the Merchants' Quarter, the Exposition fireworks
  rehearsal, and the canal docks where the Bottomfeeders pick them up. Barty Finch, disguised as Cash,
  draws fire and nearly dies for it; nobody notices until he's back.
- **Showcases:** urban gunfight, tram fight, rooftop traversal, boat extraction.
- **Set piece:** fighting from a runaway tram down the Grand Boulevard into the Exposition rehearsal
  fireworks.
- **Cover / honor:** honor +5 for protecting civilians (systemic).
- **Best joke:** Barty, staggering back in Cash's clothes: "Sir. I've done it. I'm *you*. Nobody looked at me *at all*."
- **Main choice:** On the tram, Ironside threaten the driver: jump to save him (honor +5, harder route) or ride on.

#### `ch7_the_courthouse`: In Absentia
- **Giver:** Bligh (if she joined) or Winnie. **Start:** Territory Courthouse.
- **Summary:** Thaddeus has rushed a trial in absentia; a conviction before the closing gavel triggers
  Article XII. Cash breaks into the courthouse to stop it: stealth through the records hall, then a
  shootout in the courtroom itself. Judge Stroud of the Board presides and is very proud of Article XII.
  If the Ledger wasn't delivered in Ch6, it can be delivered here (to Bligh in the gallery).
- **Showcases:** stealth, courtroom gunfight.
- **Cover / honor:** `ledger_delivered` last chance.
- **Best joke:** Judge Stroud: "Order! Order! I'll have order or I'll have lunch."
- **Main choice:** Judge Stroud offers to dismiss the case if Cash swears to take the Chair: swear (binding; locks out The Walk-Out), refuse, or object on a point of charter law (he's thrilled).

#### ★ `ch7_union_terminal`: Union Terminal (SET PIECE: city shootout 2)
- **Giver:** the Captain. **Start:** Grand Terminus Union Terminal.
- **Summary:** Ironside takes Lettie and the Captain as bait in the great iron-and-glass rail station.
  A huge shootout among platforms, moving trains, the concourse clock and the glass roof. The gang
  splits by role (Goldie's charges, Lettie's rifle once freed, Hob with the horses through the concourse).
  Nell steals the H.T.'s biggest locomotive, the display engine *Iron Sovereign*.
- **Showcases:** multi-level gunfight, rescue, train boarding.
- **Set piece:** fighting across the concourse roof as the station clock strikes, then dropping onto the
  *Iron Sovereign* as it pulls out.
- **Cover / honor:** honor +5 per hostage saved without collateral.
- **Best joke:** station announcer, calm, over the gunfire: "The 4:15 to Humble Pie is delayed due to an heir on the line."
- **Main choice:** Hostages: Lettie or the Captain first (both survive; first-freed fights beside you for the rest of the mission).

#### `ch7_through_the_wall`: Through the Wall
- **Giver:** Nell. **Start:** aboard the *Iron Sovereign*.
- **Summary:** The Exposition's Palace of Progress has a display spur running into the hall. The gates
  are closed and guarded. Nell drives the *Iron Sovereign* through the city on the exhibition line with
  Ironside on pursuing engines; Goldie prepares a charge for the Palace wall. A rail-chase set piece
  ending with the engine bursting into the Convention hall. In the cab, Cash finds a brass plate on
  the brake stand: *Presented to Master Cornelius on his ninth birthday, with the compliments of the
  Board.* He drove this engine once, on temporary track around the Harrowgate lawn, aged nine. Nell
  has never been so jealous of anything.
- **Showcases:** train chase, train-to-train combat.
- **Cover / honor:** none.
- **Best joke:** Nell, aiming at a wall: "Someday, I said. Someday."
- **Main choice:** The Palace wall: let Goldie blow it (big bang) or tell Nell to just go through (bigger bang; Nell's line of the game).

#### ★ `ch7_roll_call`: Roll Call (SET PIECE: the Convention finale)
- **Giver:** none. **Start:** the Palace of Progress, Convention floor.
- **Summary:** The engine stops among the Exposition's display locomotives. Every railroad in the
  country is in the room. Coldwell and the last Ironside men fight it out among the engines (final
  duel with Coldwell on the turntable). Thaddeus tries to adjourn. Mrs. Plunkett, in person, checks her
  watch. Judge Stroud calls the roll. "Cornelius Phineas Harrowgate the Fourth." The player chooses an
  ending (`bible.md` Section 7). If `ledger_delivered`, Bligh arrests Thaddeus on the floor.
- **Showcases:** final gunfight, duel, the choice.
- **Set piece:** fighting on and between the display engines; the turntable duel.
- **Cover / honor:** the ending check.
- **Best joke:** Mrs. Plunkett, as Cash, filthy, bleeding, hatless, steps off the engine: "Four minutes to spare. Somebody find him a cravat."
- **Main choice:** The ending choice (bible Section 7).

#### `ch7_the_ride`: The Ride
- **Giver:** none. **Start:** outside the Palace of Progress.
- **Summary:** The ride to a sad song, ending-dependent. Chairman: Cash rides alone to the Courtesy;
  Pomfrey runs a bath. Cousin: the gang rides out of the city at dawn. People's Line: the gang rides the
  Big Lonesome Branch home on their own train; Cash is the brakeman. Walk-Out: they ride out, laughing,
  as the newspapers roll behind them. The twins sing the final verse of the Ballad.
- **Showcases:** cinematic ride.
- **Best joke:** People's Line: Cash, braking the train two hundred metres short of the station: "Is that a lot?" Nell: "Yes."
- **Main choice:** Who rides beside him (any gang member at Trust >= 50, Clementine, or Biscuit alone).

---

## Epilogue: Second Thoughts
**Region:** Hickory Hollows. **Hub:** Second Thoughts. One year later. Content adapts to ending; the
open world unlocks fully.

#### `ep_second_thoughts`: Second Thoughts
- **Giver:** the Captain (or, Chairman ending: Cash's secretary). **Start:** Second Thoughts.
- **Summary:** A year on. Cash arrives in the hill town (on his own branch line, on a horse, or on the
  People's Line). Everyone's new life is shown in short camp or station visits. The Ballad's last verse
  is accurate.
- **Showcases:** social, free roam.
- **Best joke:** Pip, now fifteen, bows to a lady and then robs her, perfectly.
- **Main choice:** Who you visit first: the Captain, Lettie, Corny, or your mother (sets the epilogue's opening scene).

#### `ep_the_jug_line`: The Jug Line
- **Giver:** Granny Sorrow (Hollow Jug Society). **Start:** the Hollow Jug still.
- **Summary:** One more job, for fun: help the moonshiners run a jug train past revenue men (or, in the
  Chairman ending, Cash's own railroad police). Proof that the fun survives the truth.
- **Showcases:** wagon/rail chase, gunfight.
- **Best joke:** Granny Sorrow: "We don't make whiskey, son. We make decisions you regret."
- **Main choice:** When the revenue men stop the jug train: bluff as the Chairman/heir, shoot it out, or let Granny Sorrow talk.

#### `ep_last_invitation`: The Last Invitation
- **Giver:** Wren. **Start:** a hilltop above Second Thoughts.
- **Summary:** Wren is retiring. He delivers one final engraved invitation, to a picnic. No nets. Every
  agent is there, and the gang, and Pomfrey with a hamper. Mabel has a theme. Corny chooses: agency or
  gang. The credits roll over the picnic.
- **Showcases:** social; a final shooting contest with Lettie.
- **Best joke:** Wren's invitation: "You are cordially invited. You are, for once, not surrounded."
- **Main choice:** Wren's final invitation: accept, decline (he laughs for the first time in the game), or invite him to the gang.
