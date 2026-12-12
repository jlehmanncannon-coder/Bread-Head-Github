# Townsfolk of the North and West: Named Open-World Population

*Off the Rails* · Cast file: Big Lonesome (Adequate), Buttermilk Valley (Humble Pie, Harrowgate Hall
and its estate village), the Whisperpines (Splinter) and the Hollerhorn Mountains (Pickaxe).

Canon: `story-v2/repo-canon/` (BRIEF.md, bible.md, characters.md, plot.md, jokes.md, barks.json).
Salvaged and converted from the earlier draft's `story/cast/townsfolk-west.md` (hooks and lines kept
where they were the best thing on the page; every name, place and premise converted to this canon).

## How to use this file

- **Grouped by region, then by location.** Every entry gives the id, full name, job, a voice note,
  the first mission or chapter they can be met, a one-line hook, and lines.
- **Greeting** plays at neutral honor. **High honor** plays at honor +40 and above: warmer, tips,
  discounts, warnings about agents and Ironside. **Low honor** plays at honor -40 and below: cross,
  overcharging, refusing service, calling the law. Low-honor lines stay PG-13 and never cruel.
- **Cover** lines are the dangerous ones. They play only when a gang member is in earshot *or* when
  Cash is alone (alone: no Cover delta, it's just a nervous moment). Suggested deltas use bible 6.1
  sizes and are written as `[COVER -5 if gang in earshot]`. Builders: give Cash the three standard
  answers (blame / deflect / half-truth, bible 6.6) where a Cover line has a `{prompt}` tag.
- **Arc** beats name the mission id or chapter where the character's state changes (new lines, a new
  spot, a small side errand). Regions stay open after their chapter: Big Lonesome characters
  hear the news from later chapters through the *Adequate Ledger* and the telegraph.
- Ending-dependent beats use the ending names from bible 7 (Chairman, Cousin, People's Line,
  Walk-Out). Where a beat needs a flag, it names a flag already set in the Chapter 1 scripts
  (`wages_delivered`, `wages_depot`, `wages_kept`, `orville_fan`, `orville_jailed`,
  `told_undertaker_story`, `haverty_curious`, `wren_is_dentist`, `letters_*`) or proposes a new one
  marked *(new flag)*.
- Existing canon townsfolk who are **not** redefined here and must keep their names: Sheriff Dalby
  "Dab" Fitch, Elias Tubb (Reasonable Saloon), Lyle Haverty (general store), Wendell Crump (livery),
  Ottilie Brandt (gunsmith), Patrick Brennan (track foreman), Jebediah Rusk (Halfway Tank), Mrs.
  Abernethy (Harrowgate Hall housekeeper), the Widow Fairweather (Sweetbriar Stud), Grisewood,
  Dr. Aldous Penhallow, Orville Puckett. New characters here are their staff, families, customers and
  neighbours, and refer to them by name.
- **New places** invented here are in the house naming style (bible 5.1 and 9.3). The world agent
  owns coordinates; each place has a one-line placement note for them.

### Running threads that tie the north and west together (for ambient chatter)

1. **The wanted poster's cheekbones.** The Adequate sketch artist gives Cash a nobler face each
   chapter. By Chapter 5 people pin it up in kitchens.
2. **The letters.** Honoria's weekly letters to "Master Cornelius, c/o Any Post Office" pile up in
   every post office in this file. Every postmaster has a theory.
3. **The Consolidation notices.** Harrowgate Savings & Trust sends polite mortgage letters to farms in
   Big Lonesome and Buttermilk Valley ("a little reorganising"). Characters who get one are marked;
   their arcs turn on whether `ledger_delivered` is set at the end.
4. **Mabel's themes.** Plunkett crews buy local supplies for each capture's theme (rope in Adequate,
   bunting in Humble Pie, pine garlands in Splinter, sugar for a cake topper in Pickaxe). Shopkeepers
   compare notes.
5. **"Has anyone seen a golden horse?"** Biscuit sightings, always explained away.

---
## Region: Big Lonesome

Tallgrass prairie, cattle, wind and the H.T. Big Lonesome Branch. Chapter 1 country. The people here
are practical, under-impressed and kind in a way that never admits to it. Everyone has had a polite
letter from the bank.

**Places in this region** (placement notes for the world agent):

| Place | What it is | Placement |
|---|---|---|
| Adequate | canon cattle town, pop. 412 | canon |
| Coyote Elbow and Coyote Bridge | canon camp and the 9:40's river bridge | canon |
| Dry Wash | canon bottle-contest gully | canon |
| Getting By | sod-house homestead hamlet, six claims and a shared well; motto "Can't complain. Won't." | 6 km north-west of Adequate on the wagon track |
| Thorne's Crossing | canon seized farm; now an H.T. section house beside the track | canon |
| Halfway Tank and Railhead Camp Six | canon water stop; Brennan's track-gang camp 2 km down the line | canon / new |
| Passable | ford and stage stop where the stage road crosses the Lonesome River; motto "Most days." | 9 km east of Adequate, past Coffin Bend |
| Coffin Bend | canon ambush bend on the stage road | canon |
| The Even Keel Ranch | the biggest cattle outfit in the region | south of Adequate, 4 km of fence |
| Mustn't Grumble | crossroads trading post where four bad roads meet; motto "And has been." | far west of the region, near the Scorch road |
| The Soddy | canon Tallgrass Boys sod-house hideout | canon |
| The Only Tree | a single cottonwood in forty square kilometres of grass; a landmark and a quarrel | open prairie between Adequate and Getting By |
| Gaunt's Survey Camp | H.T. surveyors pegging out Consolidation phase two | moves; starts north of Thorne's Crossing |

### Adequate: Adequate Barber & Bath

#### Sophronia Dunmore · `chr_sophronia`
**Job:** bath attendant · **Voice:** flat, practical, keeps score · **First appears:** `ch1_overdressed`
**Hook:** She was holding the towels the afternoon the Lasso Brigade netted a gentleman in Tub Three, and she has charged a dollar for Tub Three ever since.
- **Greeting:** "Hot's twenty-five cents. Very hot's thirty. Tub Three's a dollar. Folks pay to sit where it happened."
- **High honor:** "You've got an honest neck, mister. Honest necks get the good towel. There's only the one."
- **Low honor:** "You can have Tub Nine. Tub Nine is mostly a bucket."
- **Cover:** "You were in Tub Three. Don't tell me you weren't. Six men with ropes, a fella with a cello in the doorway, and you said 'I beg your pardon' like you meant it." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 (`ch1_overdressed`): won't charge Cash ("You never finished the last one"). Ch2: a brass plaque goes on Tub Three: SITE OF A CAPTURE. NOT A CRIME. Ch5 (after `ch5_one_last_job`, when the poster reaches $1,000): renames it the Calloway Tub and puts the price up. Epilogue, People's Line: a sign reads HORSES BATHE FREE. Nobody has asked her to do this.

#### Homer Spelman · `chr_homer`
**Job:** barber · **Voice:** slow, soothing, unstoppable · **First appears:** Ch1 free roam
**Hook:** Gives every man the same haircut regardless of what he asks for. It's a good haircut. Pratt has a standing appointment and thinks it makes him look like a senator.
- **Greeting:** "Sit down. Don't tell me what you want. You'll want this."
- **High honor:** "On the house. You've got the face of a man who's been doing right by people. Hold still, it's also got a mole."
- **Low honor:** "I'll cut it. I'll cut it short. I'll cut it the way the sheriff likes to see it on a poster."
- **Cover:** "Someone's been at you with real scissors, friend. Recent. Gold-handled, I'd say. While you slept, by the angle." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 (`ch1_fine_craftsmanship`): Pratt is in his chair when Pip comes looking. Ch1 (`ch1_cordially_invited`): Agent Wren comes in for a shave and pays for Cash's next one in advance; the ticket is waiting whenever Cash sits down ("Gentleman left this. Said you'd know him. Said he was your dentist.") if `wren_is_dentist`.

#### Jabez "Bucket" Amberly · `chr_bucket`
**Job:** water boy for the baths, age 12 · **Voice:** breathless, mercantile · **First appears:** Ch1 free roam
**Hook:** Hauls hot water up from the copper and sells eyewitness accounts of the Tub Three capture at a penny a telling, improved each time.
- **Greeting:** "Penny a story, mister. In this one the man in the tub fought off nine of them with a loofah."
- **High honor:** "You gave me a nickel last week and didn't want a story. That's never happened. I told my ma. She said you must be sick."
- **Low honor:** "Story's two cents for you. Three if you keep looking at me like that."
- **Cover:** "Hey, you've got the same ears as the man in the tub. Most folks' ears are different. I study ears." `[COVER -2 if gang in earshot]`
- **Arc:** Ch1: the loofah version. Ch3: the tub has become a bathtub on a moving train. Ch7: the story is now true in every detail, because he read it in a dime novel.

### Adequate: The Reasonable Saloon

#### Georgiana Rundle · `chr_georgiana`
**Job:** owner of the Reasonable Saloon (Elias Tubb pours; she owns) · **Voice:** brisk, fair, allergic to excess · **First appears:** `ch1_cordially_invited`
**Hook:** Keeps the Reasonable reasonable: reasonable prices, reasonable fights (one at a time, no chairs over a dollar), reasonable hours.
- **Greeting:** "Prices are reasonable. Elias is slow. Both are on the sign."
- **High honor:** "You're good for a tab here. Not a big one. A reasonable one."
- **Low honor:** "You can drink. You can't sit. Sitting's for customers I like."
- **Cover:** "Fella in grey left you a note on a silver tray. A *tray*. In my saloon. Nobody's used a tray in here since we opened." `[COVER -5 if gang in earshot]`
- **Arc:** Ch1 (`ch1_cordially_invited`): bills the agency for the Lasso Brigade's broken window; the agency pays by return post, with interest and a thank-you card. Ch2: hangs the thank-you card over the bar. Ch5: the card has a frame now. Epilogue: "Most reasonable customers I ever had were the ones chasing you."

#### Cadmus Pardew · `chr_cadmus`
**Job:** saloon pianist · **Voice:** mournful, mumbles the tempo · **First appears:** Ch1 free roam
**Hook:** Knows exactly one tune, bought from a catalogue for ten cents: *The Harrowgate Quadrille*. Plays it at brawl speed, funeral speed and "thinking" speed.
- **Greeting:** "Requests? I can do it fast or I can do it slow."
- **High honor:** "This one's for you, friend. It's the same one. I play it kinder, though. You can hear it if you listen."
- **Low honor:** "I'm playing it at the speed for men who don't tip."
- **Cover:** *(if Cash hums along, which a Habit Check can trigger)* "You know the middle eight. Nobody knows the middle eight. It's not in the catalogue version." `[HABIT CHECK: hum along / hold your tongue | -2]`
- **Arc:** Ch1: the Quadrille, endlessly. Ch3: orders a second tune from the catalogue; it is *The Harrowgate Quadrille (Arranged for Brass)*. Ch7: is hired to play at the Exposition by an agent who heard he knows the middle eight. Epilogue: plays it at a wedding; Cash, if present, is the only one who dances it correctly.

#### Alpheus Tarrant · `chr_alpheus`
**Job:** professional sitter, stool four · **Voice:** asleep, then a judge at a county fair · **First appears:** Ch1 free roam
**Hook:** Sleeps on stool four every day of the year and wakes only for gunfire, which he scores out of ten.
- **Greeting:** "Mm. No shooting? Wake me if there's shooting."
- **High honor:** "That last fight you had in the street: eight. Clean draw, nobody dead, apologised to a horse. Eight."
- **Low honor:** "Three. Too much hollering. Shot a sign. Signs can't shoot back, son, that's a two-point deduction."
- **Arc:** Ch1 (`ch1_cordially_invited`): rates the Lasso Brigade chase a nine, "for the cello". Ch3 onward, if told about the flume: "Didn't see it. Can't score it. Sounds like a ten." Ch7: travels to Grand Terminus, his first time off the stool, to see the Convention shootout and returns to give it "a ten, and I don't give tens."

#### Lula Gorringe · `chr_lula`
**Job:** faro dealer · **Voice:** dry, quick, half-smile · **First appears:** `ch1_penny_ante` (as the woman who sold Virgil the cards)
**Hook:** Can read any tell at the table. She's never read one like Cash's: a man who plays like a duke and counts like a goose.
- **Greeting:** "Faro, poker, or a lesson in what money looks like? I've seen you count."
- **High honor:** "You lose like a gentleman and win like you're sorry about it. Sit. My table's your table."
- **Low honor:** "Not at my table. Your luck's fine. It's your company I've cut."
- **Cover:** "You bet like a man with a trust fund and pay like a man with a mule. Which one's the lie?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 (`ch1_penny_ante`): Virgil bought the gang's deck from her; she marked it "for the practice". Ch5: deals at Last Resort for a season and mentions to Cash, if met, that a quiet man called Stokes asked her what a bank vice-presidency pays. Epilogue: deals the final hand at the picnic (`ep_last_invitation`) if invited.

#### Newell Coote · `chr_newell`
**Job:** regular, about to leave · **Voice:** apologetic, already standing · **First appears:** Ch1 free roam
**Hook:** Has had his coat on and been "just off" for eight years. His wife sends his dinner to the saloon.
- **Greeting:** "Can't stop. Just off. Sit, though, I'm not using the chair. I'm leaving it."
- **High honor:** "You're a decent sort. If I wasn't just off, I'd buy you a drink."
- **Low honor:** "I'd stay and give you a piece of my mind, but I'm just off."
- **Arc:** Ch1: just off. Ch4 (news of `ch4_glory_hole`): takes his coat off for the first time to hear the story properly, then puts it back on, shaken. Epilogue: has left. Nobody knows when. His dinner still arrives.

### Adequate: Post Office and Telegraph

#### Thisbe Annersley · `chr_thisbe`
**Job:** postmistress · **Voice:** precise, conscientious, slightly too interested · **First appears:** `ch1_overdressed`
**Hook:** Holds forty-one letters addressed to "Master Cornelius, c/o Any Post Office, The Territory" and believes that a post office that cannot deliver a letter has failed as a moral institution.
- **Greeting:** "Anything for you? I'll need a name. A first name would be a great help. Any first name. Try a few."
- **High honor:** "You've the look of a man who writes to his mother. Here: a penny stamp. On me. Use it."
- **Low honor:** "No letters for you, I'm afraid. I checked. I didn't check very hard."
- **Cover:** "These come every Tuesday. Same hand, same violet ink. 'Master Cornelius.' You wouldn't know a Cornelius? Your friend there's a Cornelius. He just turned around. So did you." `[COVER -5 if gang in earshot; -2 extra if Corny is present and both men turn] {prompt}`
- **Arc:** Ch1 (`ch1_the_mail_must_go`): furious that the H.T. mail car carrying 212 of the letters was robbed; puts up a notice. If `letters_scattered`, half of Adequate is reading Honoria's letters for a week, and Thisbe goes door to door collecting them back. Ch2: opens one "to find a return address" and reads that the writer's son "hums when nervous". Starts listening to people hum. Ch5: forwards the pile, all of it, to Grand Terminus c/o the Convention. Ch7: the pile is on the Convention floor at roll call, delivered.

#### Truman Saye · `chr_truman`
**Job:** telegraph operator · **Voice:** sing-song, tapping as he talks · **First appears:** Ch1 free roam
**Hook:** Reads every telegram aloud as he taps it. He cannot help it. Half the town knows the agency's business before the agency does.
- **Greeting:** "Sending or receiving? Receiving's free if you don't mind me reading it to the room."
- **High honor:** "Wire came through for the Marshal, about you. I lost it. I lose things for people I like."
- **Low honor:** "Sending a threat? That's per word, and 'or else' is two."
- **Cover:** *(reading aloud as it arrives)* "'HEIR SIGHTED ADEQUATE STOP BOOTS HANDMADE STOP SMELLS OF LAVENDER STOP.' Huh. Who smells of lavender? ...Mister, you smell of lavender." `[COVER -5 if gang in earshot; only while Scrubbed] {prompt}`
- **Arc:** Ch1: every Plunkett wire in the region passes through him. Ch3 (`ch3_the_timetable` aftermath): reads out the Gilded Comet's change of schedule, and the gang uses it. Ch6: reads out Bligh's wire to Grand Terminus about "a civic donation"; sounds puzzled. Ch7, Cousin or People's Line: reads out the Convention result to the whole town and has to sit down.

### Adequate: The Adequate Ledger

#### Gershom Quarles · `chr_gershom`
**Job:** editor of the *Adequate Ledger* (weekly, mild) · **Voice:** gentle, measured, allergic to adjectives · **First appears:** Ch1 free roam
**Hook:** Has never printed a headline with an exclamation mark. Considers "quiet week" the highest compliment a town can pay itself.
- **Greeting:** "Ledger's out Thursday. Nothing much in it. That's the idea."
- **High honor:** "Somebody brought the paymaster's wages back to Railhead Nine. I'd like to thank them in print, mildly."
- **Low honor:** "You'll be in Thursday's paper. Page one. I'll be fair. That's the problem for you."
- **Arc:** Ch1 (`ch1_wages_of_sin`): if `wages_delivered`, prints MYSTERIOUS OUTLAW RETURNS PAYMASTER'S WAGES; if `wages_kept`, prints PAYROLL ROBBED; MEN WAIT. Ch2: prints the famous letter praising the new wanted poster (the writer is Lucian Fairlie). Ch5: is offered $200 by an Ironside man to call Cash "a mad dog"; prints the offer instead. Epilogue: his headline for whatever ending happened is the plainest sentence in the game.

#### Lucian Fairlie · `chr_lucian`
**Job:** sketch artist to the sheriff and the Marshal Service · **Voice:** rapt, connoisseur, whispers about bone structure · **First appears:** Chapter 1 close (the new poster)
**Hook:** Drew Cash's wanted poster and gave him noble cheekbones. "I draw what I see, and what I see is *breeding*."
- **Greeting:** "Hold still. No, not for a poster. For me. Purely for me."
- **High honor:** "I've been asked to make you look meaner for the new edition. I've refused. I've made you look misunderstood."
- **Low honor:** "The new poster's done. I gave you a squint. You've earned a squint."
- **Cover:** "I did a christening portrait in Grand Terminus in '63. Infant in lace, screaming at a bishop. Exactly that chin. *Exactly* that chin." `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch1 close: the cheekbones poster (`joke_poster_02`). Ch2: writes the letter to the *Ledger* praising it, anonymously, in his own handwriting, which everyone recognises. Ch4: his poster is now so flattering that Lady Clementine buys six. Ch7: exhibits "The Outlaw, Studies 1 to 9" at the Exposition's art pavilion beside a portrait of the Harrowgate heir aged twelve; the resemblance is a scripted Cover hazard if the gang tours the pavilion.

### Adequate: Sheriff's Office

#### Zenas Pettibone · `chr_zenas`
**Job:** deputy sheriff · **Voice:** earnest, pencil behind ear, eraser in pocket · **First appears:** `ch1_overdressed`
**Hook:** Carries the eraser for Sheriff Fitch's ordinance book. The ordinances change faster than the deputy can memorise them.
- **Greeting:** "Afternoon. Don't do anything. I mean, do things. Just not any of the ones in the book."
- **High honor:** "Sheriff says if a man helps an old lady across the street, I'm to note it. I've noted you twice."
- **Low honor:** "You're on the list. The sheriff's list. Not the ordinance list. The other one. With a pencil."
- **Cover:** "Ordinance fourteen, evening dress. You were the first man fined under it. Sheriff wrote that one special after the bathhouse business, you know." `[COVER -2 if gang in earshot]`
- **Arc:** Ch1: erases. Ch3: is lent to Marshal Bligh's posse and returns with a new appreciation for counts. Ch7: is the only Adequate lawman at the Convention; arrests one pickpocket and keeps it in proportion.

#### Gertrude Fitch · `chr_gertrude`
**Job:** the sheriff's wife, ironer of ordinances · **Voice:** comfortable, conspiratorial · **First appears:** Ch1 free roam
**Hook:** Irons the sheriff's ordinance book every Sunday so the pages lie flat. Has been quietly writing a few ordinances of her own.
- **Greeting:** "Dalby's not in. He's measuring a hitching rail. Can I help? I can't help. But I can listen."
- **High honor:** "Ordinance thirty-one: no fining a man who tipped the livery boy. I wrote that one. Dalby hasn't noticed."
- **Low honor:** "Ordinance thirty-two: anybody rude to me is fined a quarter. Dalby hasn't noticed that one either."
- **Arc:** Ch1 (`ch1_overdressed`): if Cash tipped the livery boy, she slips her ordinance thirty-one into the book. Ch4: writes one about evening dress *after* evening ("strongly encouraged"). Epilogue: Dalby finds them all and adopts them.

#### Zophar Quayle · `chr_zophar`
**Job:** permanent occupant of cell two · **Voice:** a landlord's satisfaction · **First appears:** Ch1 free roam
**Hook:** Has lived in cell two of the Adequate jail by choice for six years. Pays no rent. Says it's the best room in town and the only one with a lock nobody can pick.
- **Greeting:** "Visiting? Hours are whenever. Bring a cushion."
- **High honor:** "You ever need a quiet place, there's room in three. The sheriff won't mind. The sheriff likes company."
- **Low honor:** "You'll be in here soon, the way you're going. Don't take two. Two's mine."
- **Arc:** Ch1 (`ch1_horse_sense`): if `orville_jailed`, Orville is in cell three and Zophar teaches him gin rummy and patience. Ch5: if any gang member is captured (`cave_saved` outcome), Zophar sends them a letter of advice on jail etiquette. It is genuinely useful.

### Adequate: Harrowgate Savings & Trust, Adequate Branch

#### Seth Prideaux · `chr_seth`
**Job:** branch manager · **Voice:** soft, regretful, a man reading from a card · **First appears:** Ch1 free roam
**Hook:** Sends the Consolidation's mortgage letters, all of which begin "We write in the warmest possible terms." Has never once said "foreclose" aloud.
- **Greeting:** "Welcome to the Harrowgate Savings & Trust. We value you. We value everything."
- **High honor:** "Between us, I'm told to send out forty letters this month. I have sent four. The rest are... being proofread."
- **Low honor:** "You'll want to keep your hands where the guard can see them. He can't see far. Keep them close."
- **Cover:** *(under the oil portrait of the Harrowgate family in the lobby; the boy in it is twelve)* "Handsome family. The heir's run off, you know. You've the same way of not looking at it." `[COVER -5 if gang in earshot; only if Cash lingers under the portrait] {prompt}`
- **Arc:** Ch1: the letters begin; Getting By and Thorne's Crossing neighbours receive them. Ch3: is ordered to call in Getting By by Christmas; delays it with a typographical error. Ch7: if `ledger_delivered`, he is the witness who confirms the instructions came from the Acting Chairman, and later gets the branch. If not, he is "rationalised" and becomes a clerk at the Even Keel Ranch, happier.

#### Rhody Bisset · `chr_rhody`
**Job:** teller · **Voice:** rapid, metallic, counts aloud · **First appears:** Ch1 free roam
**Hook:** Counts coins at blinding speed and judges people by their coins. Cash's coins confuse her: he hands them over as if they were all the same.
- **Greeting:** "Deposit, withdrawal, or are you here to stand in the warm?"
- **High honor:** "You undercounted again, mister. I gave you back the difference. I always do, for you."
- **Low honor:** "I'm counting this twice. Then I'm counting you."
- **Cover:** "You just slid me a dime and said 'and the large one.' The large one is a nickel. Where were you raised, a mint?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 (`ch1_penny_ante` echo): if Cash had the nickel slip, she offers him a lesson; three short coin-counting tutorials, each +1 Cover once done. Ch5: robbed in a different bank by the gang, she identifies Cash to the Marshal only by his counting. Bligh writes it down as count eleven.

### Adequate: Church and Graveyard

#### Josias Plum · `chr_josias`
**Job:** reverend of the white church · **Voice:** long, patient, enjoys a pause · **First appears:** Ch1 free roam
**Hook:** Preaches three-hour sermons on patience and is genuinely patient with outlaws, who are the only people still awake at the end.
- **Greeting:** "Sunday service is at ten. It ends when it ends."
- **High honor:** "You sat through the whole sermon last week. You and a dog. The dog left at two hours."
- **Low honor:** "I'll pray for you, son. It's a long one. I'll start now."
- **Cover:** "You stood up for the bishop's procession at the Grand Terminus cathedral picture in my vestry. Nobody stands up for a picture." `[COVER -2 if gang in earshot]`
- **Arc:** Ch1: patience. Ch2 (news of `ch2_orchard_fire`): holds a service for the wounded old man "of the Particulars", mentioning no names, and it is short. Short enough that everyone is frightened. Epilogue: marries whoever wants marrying, at length.

#### Clarinda Sneed · `chr_clarinda`
**Job:** church organist · **Voice:** thin, devout, certain · **First appears:** Ch1 free roam
**Hook:** Plays *The Harrowgate Quadrille* at every wedding because she thinks it's a hymn. Nobody has corrected her. The weddings go beautifully.
- **Greeting:** "Do you sing, sir? You have a singing jaw."
- **High honor:** "I've marked your seat. Third pew. Near the warm pipe."
- **Low honor:** "I'll play something sorrowful when you leave. You won't know it's about you. It is."
- **Cover:** "You winced when I took the repeat. There *is* no repeat in the hymnal." `[HABIT CHECK: correct her tempo / say nothing | -2]`
- **Arc:** Ch1 onward: the Quadrille at weddings. Ch4: travels to Pickaxe and plays at the Plunkett-arranged miner's wedding (`ch4_mabels_wedding`), having been hired by a very cheerful large woman. Epilogue: learns it isn't a hymn and keeps playing it anyway.

#### Enos Cheever · `chr_enos`
**Job:** undertaker · **Voice:** cheerful, measuring, warm hands · **First appears:** Ch1 free roam
**Hook:** His sign says "Ask about our Evening Dress." Measures every stranger for a coffin "just to have it on file."
- **Greeting:** "Six foot one, broad in the shoulder, narrow in the conscience. Just noting it. For the file."
- **High honor:** "If you go, and I hope you don't, I'll do you in oak at pine prices."
- **Low honor:** "Pine. And I'll put you in it the wrong way round."
- **Cover:** *(only if `told_undertaker_story`)* "Heard you told your people you robbed an undertaker of a suit. I've been telling everyone it was me. Business has doubled. Please don't contradict me." `[COVER +5 the first time, if gang in earshot: decoy]`
- **Arc:** Ch1: the file. If `told_undertaker_story`, he backs it up in front of any gang member who asks, forever, and charges nothing. Ch5: after `ch5_one_last_job`, quietly prepares a box in Cash's measurements "in case the papers are right" and shows it to nobody. Epilogue: sells it to Old Wick, who fits.

### Adequate: Schoolhouse

#### Almira Crowther · `chr_almira`
**Job:** schoolteacher · **Voice:** the teacher voice; it works on everyone · **First appears:** Ch1 free roam
**Hook:** Treats outlaws like unruly students. It works. Bligh has asked her to consult.
- **Greeting:** "Hat off indoors. Thank you. Now. What can I help you with, young man?"
- **High honor:** "You'd make a lovely substitute. You'd have to stop robbing things. Think about it."
- **Low honor:** "I'm writing your name on the board. You don't want to know what goes next to it."
- **Cover:** "You corrected the spelling on my blackboard as you walked past. From the door. It was 'necessary'. Thank you. Who on earth *are* you?" `[HABIT CHECK: correct the board / walk on | -5]`
- **Arc:** Ch1: the spelling slip. Ch2: Pip, if he visits Adequate with Cash, is enrolled for one afternoon and loves it. Ch6: writes Pip a letter care of "the Grim Particulars, wherever." It reaches him at Crawdad Landing.

#### Amasa "Mouse" Tidd · `chr_mouse`
**Job:** schoolboy, age 9 · **Voice:** whisper, follows at ten paces · **First appears:** `ch1_overdressed`
**Hook:** Followed the man in evening dress the whole length of Main Street and has been following him ever since, in case he does it again.
- **Greeting:** "...You're not wearing the black coat today. I'm disappointed."
- **High honor:** "You gave my ma your change and didn't count it. She counted it. It was a lot."
- **Low honor:** "I'm not following you any more. I'm following the sheriff. He's going to follow you."
- **Cover:** "Do the bow. The one you did to Mrs. Lusk. Do it again." `[COVER -2 if gang in earshot]`
- **Arc:** Ch1 (`ch1_overdressed`): one of the children who follow at a distance. Ch2 onward: sends Cash a drawing per chapter via the post office (Thisbe forwards it to the gang's camp; Pip pins them up). Epilogue: wants to be a brakeman, People's Line or not.

#### Dorrie Haskins · `chr_dorrie`
**Job:** schoolgirl, age 11, editor of the *Adequate Junior Ledger* · **Voice:** clipped, journalistic, ruthless · **First appears:** Ch1 free roam
**Hook:** Runs a rival newspaper on one slate. Has more readers than Gershom Quarles and prints exclamation marks.
- **Greeting:** "Statement for the Junior Ledger? We go to slate at three."
- **High honor:** "Headline: LOCAL OUTLAW NICE TO DOG! I saw it. I'm printing it."
- **Low honor:** "Headline: MAN RUDE! Subhead: TO ME!"
- **Arc:** Ch1: covers the evening-dress incident before the *Ledger* does. Ch3: scoops the *Clarion* on the Gilded Comet. Ch7: hitches a ride to Grand Terminus and reports on the roll call from under a delegate's chair.

### Adequate: Main Street and Around

#### Hartwell Ames · `chr_hartwell`
**Job:** mayor of Adequate · **Voice:** speech-giver at rest · **First appears:** Ch1 free roam
**Hook:** Gives a speech at everything, including other people's speeches. Every speech ends "It'll do."
- **Greeting:** "Friend! Welcome to Adequate! It is not the best town. It is not the worst. It'll do."
- **High honor:** "I'd like to give a short speech in your honour. Too late, I've started."
- **Low honor:** "I'm told you're a ruffian. I'll be giving a speech about it Thursday. You may attend."
- **Arc:** Ch1: speeches. Ch2: proposes renaming the town "Quite Good"; it fails by one vote (his own). Epilogue, People's Line: cuts the ribbon on the Adequate stop and says "It'll do" with tears in his eyes.

#### Keturah Lusk · `chr_keturah`
**Job:** porch gossip, the Satisfactory Hotel · **Voice:** rapid, delighted, wrong · **First appears:** `ch1_overdressed`
**Hook:** Knows everything about everyone and is wrong about all of it, except Cash, about whom she is right and nobody believes her.
- **Greeting:** "There he goes. Sit down, I've got a theory about you."
- **High honor:** "I told the whole porch you're a gentleman down on his luck. They said I'm a fool. I am, but not about that."
- **Low honor:** "I told the whole porch you're a scoundrel. They agreed. It was very satisfying."
- **Cover:** "You bowed to me Tuesday. Nobody's bowed to me since I came west. You're a lord. Or a waiter. Same bow." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 (`ch1_overdressed`): Cash's reflexive bow to her is a Habit Check on the walk into town. Ch2: announces he's a lord. Ch4: announces he's a waiter. Ch5 (`ch5_the_long_ride` news): announces she always knew, and she did.

#### Benedict Hume · `chr_benedict`
**Job:** town crier · **Voice:** enormous, unhurried · **First appears:** Ch1 free roam
**Hook:** Adequate's crier rings his bell on the hour and announces that nothing has happened. On the day something does, nobody listens.
- **Greeting:** "*(bell)* Ten o'clock, and it'll do!"
- **High honor:** "*(bell)* Eleven o'clock, and a good man's in town! That's you. I'm not supposed to editorialise."
- **Low honor:** "*(bell)* Noon, and lock your doors! Sorry. That's you as well."
- **Arc:** Ch1 (`ch1_cordially_invited`): rings "Four o'clock, and there are lassos!" and nobody looks up. Ch2: is issued a second bell for emergencies; nobody can tell the difference. Ch7, if Cash takes the Chair: "Noon, and the outlaw is a railroad! It'll... I don't know. I don't know if it'll do."

#### Wystan Cole · `chr_wystan`
**Job:** lamplighter · **Voice:** territorial, poetic about wicks · **First appears:** Ch1 free roam, dusk
**Hook:** Lights Adequate's eleven lamps in a fixed order and will fight anyone who interrupts the sequence. Has been in four fights. Has won four.
- **Greeting:** "Don't step in front of lamp six. Lamp six is sensitive."
- **High honor:** "I lit yours first tonight, by the livery. Don't tell the others."
- **Low honor:** "I'm skipping the lamp by your horse. You can find it in the dark like your conscience."
- **Arc:** Ch1 (`ch1_cordially_invited`): if the agency chase goes through Main Street at dusk, he chases the Lasso Brigade for knocking over lamp four. Ch7: is horrified by Grand Terminus gaslight in a dime-novel illustration.

#### Sunniva Holm · `chr_sunniva`
**Job:** laundress · **Voice:** blunt, Nordic cadence, scolding · **First appears:** `ch1_overdressed`
**Hook:** Does Adequate's washing in a steaming yard behind the jail. Has explained to Cash three times that laundry does not happen overnight by itself. He nods each time.
- **Greeting:** "Shirt? Give. Five cents. Tomorrow. Not tonight. Tomorrow. Do you understand tomorrow?"
- **High honor:** "I mended the elbow for nothing. Don't tell. Everybody will want elbows."
- **Low honor:** "I wash it once. With cold. You'll know."
- **Cover:** "There is a crest stitched inside this collar. Somebody unpicked it with a knife. Somebody very sad, with a knife." `[COVER -10 if gang in earshot; only if Cash brings the evening shirt] {prompt}`
- **Arc:** Ch1: the evening shirt (if he launders it instead of selling it). Ch3: a Plunkett crew sends her forty identical white shirts in Cash's size "for stock". She sends them on to camp by mistake; Dee uses them as bandages. Ch6: sends Cash a parcel: one shirt, mended, no crest, and a note: "You can do this yourself now. I believe."

#### Nettie Haverty · `chr_nettie`
**Job:** catalogue clerk at Haverty's General Store (Lyle's niece) · **Voice:** encyclopaedic, page numbers · **First appears:** `ch1_overdressed`
**Hook:** Has read the mail-order catalogue forty times and recites page numbers for everything, including emotions.
- **Greeting:** "Whatever it is, it's in the catalogue. Probably page ninety."
- **High honor:** "You'll want Horse Mud, Premium. Page 212. I'll wrap it in plain paper and say it's flour."
- **Low honor:** "We're out of everything. Page one. 'Everything.' Out."
- **Cover:** *(if `haverty_curious`)* "Uncle Lyle keeps your cufflinks in a jar by the till and looks at them when he's sad. They've got an H on them, under the scratches. H for... Haverty? No." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 (`ch1_overdressed`): sells the plain work clothes. Ch2: a polite gentleman in grey buys the cufflinks back for three times the price and leaves a receipt. Ch5: orders the Monogram Remover (Stiff Brush), page 88, "for a customer who'll know who he is."

#### Darby "Dud" Crump · `chr_darby`
**Job:** livery boy at Crump's Livery (Wendell's son), age 12 · **Voice:** shy, horse-mad · **First appears:** `ch1_overdressed`
**Hook:** The livery boy Cash can tip in `ch1_overdressed`. He has spent the three days Biscuit was boarded falling in love with her.
- **Greeting:** "Is she with you? The gold one? Is she *well*?"
- **High honor:** "You tipped me. Nobody tips. I bought a brush with it. A good one. For her, if you bring her back."
- **Low honor:** "Pa says I'm not to talk to you. I'm still going to talk to the horse."
- **Cover:** "She's got a brand on her hip under the mud. A little H with wings. I washed her. Sorry. I didn't know I wasn't supposed to." `[COVER -10 if gang in earshot and Biscuit is clean] {prompt}`
- **Arc:** Ch1 (`ch1_overdressed`): tip +2 honor. Ch2 (`ch2_the_stud_book`): writes to Hob (via Cash) asking to see the foal one day. Epilogue: works in the Sweetbriar stables if the foal exists, and names every horse after a dessert.

#### Isham "Ike" Mallory · `chr_isham`
**Job:** apprentice at Brandt's Gunsmithing · **Voice:** loud, deaf-ish, cheerful · **First appears:** `ch1_fine_craftsmanship`
**Hook:** Ottilie Brandt's apprentice. Test-fires everything in the back yard without warning. Adequate has stopped flinching.
- **Greeting:** "*(bang)* SORRY. WHAT? OH. HELLO."
- **High honor:** "MISS BRANDT SAYS YOU CAN HAVE THE GOOD OIL. I'M NOT SUPPOSED TO SAY IT THIS LOUD."
- **Low honor:** "MISS BRANDT SAYS NO CREDIT. I DON'T KNOW HOW TO SAY IT QUIETER."
- **Cover:** "THAT REVOLVER'S GOT A WINGED TRAIN ON IT UNDER THE FILING. MISS BRANDT SHOWED ME WITH A MAGNIFYING GLASS. IS IT A HARROW... A HARROW-SOMETHING?" `[COVER -10 if gang in earshot; the whole street hears] {prompt}`
- **Arc:** Ch1 (`ch1_fine_craftsmanship`): ambient noise in the upgrade tutorial. Ch2 onward: Ottilie sends him to camp with upgrade parts if Cash orders by post; he shouts the delivery note. Ch7: apprenticed for a month to the Grand Terminus master gunsmith; comes back with a whisper. It's still loud.

#### Roswell Hatchett · `chr_roswell`
**Job:** H.T. stationmaster, Adequate depot · **Voice:** company man, gold watch, sad · **First appears:** Ch1 free roam
**Hook:** Loves the railroad, hates the Acting Chairman, polishes a framed photograph of the founder's first ferry every morning.
- **Greeting:** "Westbound's on time. Eastbound's on time. My heart is late."
- **High honor:** "You've been kind to the track men. The old Chairman was like that. The new one... I mustn't say. I'm in uniform."
- **Low honor:** "I've wired every depot on the Branch with your description. It's a good description. Cheekbones."
- **Cover:** "I met the young master once. He was eight. He asked me why the 4:15 had a smaller whistle than the 4:40. Nobody's asked me that since. You've got the same question on your face." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: the Courtesy is shunted through his yard (seen in the background on the walk into town). Ch3: is told the Big Lonesome Branch will close in phase two. Ch7, People's Line: is the Branch's first stationmaster under the gang; insists on keeping the gold watch and the uniform, and adds a feather to the hat.

#### Ansley Clore · `chr_ansley`
**Job:** cattle buyer at the Adequate stockyards · **Voice:** auctioneer at rest; prices everything · **First appears:** Ch1 free roam
**Hook:** Can price a steer from four hundred metres and a man from four. Has priced Cash several times and gets a different number every time.
- **Greeting:** "Eleven dollars a head and your hat's worth three. What are you selling?"
- **High honor:** "I'll buy your pelts at the top price. I like you. That's a premium."
- **Low honor:** "Fifty cents. For the lot. And I'm doing you a favour."
- **Cover:** "Funny. I priced you at forty cents when you walked in and forty million when you looked at the cattle like you were bored of owning some." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: the pelt and hunting-goods vendor for the region. Ch3: will tell Cash, unprompted, that the H.T. stockyard rates went up eleven per cent "because some uncle in Grand Terminus wants a new yacht." Epilogue, Chairman ending: sends Cash a bill for the eleven per cent.

#### Titus Ormsby · `chr_titus`
**Job:** bandmaster, the Adequate Brass Band · **Voice:** military, oompah, pompous · **First appears:** `ch1_cordially_invited`
**Hook:** Leads the town's brass band, which has a permit. Was hired by the agency for the Lasso Brigade chase, and has played at every capture attempt in Big Lonesome since.
- **Greeting:** "*(a tuba blat)* The band is available for weddings, funerals and apprehensions."
- **High honor:** "If you're ever being chased again, sir, we'll play something with a good tempo for running."
- **Low honor:** "We've been asked to play the Dead March at your hanging, if there is one. We've been rehearsing. Just in case."
- **Arc:** Ch1 (`ch1_cordially_invited`): plays through the chase (the *Ledger*'s BRASS BAND REPORTED AT ADEQUATE ROBBERY; SHERIFF CONFIRMS IT HAD A PERMIT). Ch4: is hired for the Pickaxe wedding and shares a cart with a string trio; there is friction. Ch7: plays the H.T. anthem at roll call, badly, on purpose, if Cash has high honor.

#### Lycurgus Brightwater · `chr_lycurgus`
**Job:** town doctor · **Voice:** jolly, prescriptive, wrong about medicine, right about people · **First appears:** Ch1 free roam
**Hook:** Prescribes "bed rest and a stern talking-to" for everything, including gunshot wounds. The talking-to does help.
- **Greeting:** "Bed rest and a stern talking-to. That'll be fifty cents. What's wrong with you?"
- **High honor:** "No charge. A man who brings in a stranger he shot by accident deserves a discount on the stranger."
- **Low honor:** "The stern talking-to will be extra stern. And a dollar."
- **Cover:** "You splinted that yourself? With a riding crop and a cravat? That's how they do it at the Grand Terminus hunt club. I've seen the pamphlet." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: health items, cheap. Ch2 (`ch2_orchard_fire`): can be named by Cash as the doctor to send Deacon to; Lycurgus declines ("he needs a real one") and sends them to Splinter, which is the chapter's direction anyway.

#### Pearl Dunaway · `chr_pearl`
**Job:** shoeshine, age 10 · **Voice:** sharp, sales patter, shoes-first · **First appears:** `ch1_overdressed`
**Hook:** Reads every man by his boots. Cash's boots make her go silent, then charge double.
- **Greeting:** "Shine? Two cents. Five if they're nice. Yours are ten."
- **High honor:** "Free shine. You gave Mouse your apple. Don't argue, sit."
- **Low honor:** "I'll shine them. I'll shine them so they squeak when you sneak."
- **Cover:** "Handmade. Grand Terminus last. Resoled badly by somebody who'd never done it before. That somebody was you, wasn't it?" `[COVER -5 if gang in earshot; Hen, if present, nods slowly] {prompt}`
- **Arc:** Ch1: the boot read. Ch4: if Hen has confronted Cash in `ch4_snow_tracks`, Hen visits Adequate and tips Pearl a whole dollar "for the trade".

### Coyote Creek, Coyote Bridge and Dry Wash

#### Lilias Dobbs · `chr_lilias`
**Job:** widow, goat farmer, nearest neighbour to Coyote Elbow · **Voice:** sweet, deaf to irony · **First appears:** Ch1 free roam
**Hook:** Believes the Grim Particulars are a travelling choir. Leaves goat cheese at the camp edge and requests hymns.
- **Greeting:** "There's my choir boy! You all sound lovely at night. All that hollering in harmony."
- **High honor:** "You mended my fence and didn't eat a single goat. You're a credit to music."
- **Low honor:** "Choir's been awful grumpy lately. And there were explosions. Very modern hymns."
- **Cover:** "Your tenor told me you sang in a cathedral as a boy. The fiddle one. No, the other one. They both said it was you." `[COVER -2; the twins are spreading it as a joke]`
- **Arc:** Ch1 (`ch1_where_have_you_been`): her cheese is on the camp table. Ch1 (`ch1_penny_ante`): hears the Ballad and requests "the one about the rich fella". Ch2: when the gang moves north (`ch2_greener_pastures`), she waves the convoy off with a hymn sheet. Ch5: sees a wanted poster, decides they are still a choir, "just a criminal one". Epilogue: attends any People's Line opening and demands a hymn.

#### Salathiel Ruddock · `chr_salathiel`
**Job:** fisherman under Coyote Bridge · **Voice:** slow, reverent about trout · **First appears:** `ch1_overdressed`
**Hook:** Was fishing under Coyote Bridge when a gentleman in white tie came off the 9:40 into his fishing hole. The gentleman apologised to the trout.
- **Greeting:** "Quiet, now. The big one's under the second pier. He's seen things. So have I."
- **High honor:** "Take my second rod. You've a gentle hand with a line. I saw you put that little one back."
- **Low honor:** "Fish elsewhere. You talk too loud and you shoot at things that don't need shooting."
- **Cover:** "You're him. Off the train. You said 'Do forgive me' to a trout, in French, as you went under. I've never forgotten it. Neither has the trout." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 (`ch1_rude_awakening` aftermath): the fishing tutorial giver for the region (nature agent: rod, bait, the second pier). Ch3: the big one is caught by an Ironside guard with dynamite; Salathiel grieves. Epilogue: the big one's son is under the second pier. Salathiel has named it after Cash's horse.

#### Minnie Strake · `chr_minnie`
**Job:** bottle collector at Dry Wash · **Voice:** scolding, thrifty · **First appears:** `ch1_bottles_and_manners`
**Hook:** Collects broken glass from Dry Wash and sells it by the bucket to window-makers. Considers the gang's shooting contests a criminal waste of good bottles.
- **Greeting:** "If you're going to shoot bottles, shoot them in the middle. Clean breaks. I can't sell splinters."
- **High honor:** "That last one broke in two halves. Lovely. That's craftsmanship. Here: a nickel for your trouble."
- **Low honor:** "You shot my good brown ones. The brown ones are worth double. You know that. You *know* that."
- **Arc:** Ch1 (`ch1_bottles_and_manners`): after the contest she arrives with a bucket and asks who won. If told "Lettie", she pays Lettie. If told "Cash", she asks how he shot six at once "slowly". Ch3: sells the gang's bottles as "Outlaw Glass" at the Splinter fair, with a certificate.

#### Hiel Blount · `chr_hiel`
**Job:** goose farmer, Coyote Creek · **Voice:** proud father, of geese · **First appears:** Ch1 free roam
**Hook:** Owns the goose that bit Rufus, and that goose's brother, and their entire family, all of whom are doing their jobs.
- **Greeting:** "Mind the gander. Not because he'll bite. Because he's busy."
- **High honor:** "You walked around the nest. Nobody walks around the nest. Take an egg. Take two."
- **Low honor:** "Gander's got your scent now. I'd leave."
- **Arc:** Ch1: the goose that bit Rufus is pointed out ("that's him; he's very sorry; he's not"). Ch4: one of his geese has walked, by itself, to Pickaxe, and bitten Rufus there. Nobody can explain it. Epilogue: sends a goose to the People's Line opening; it rides free.

### Getting By (sod-house homestead hamlet)

#### Cleora Kettleby · `chr_cleora`
**Job:** homesteader, keeper of the books · **Voice:** suspicious, sharp, fair · **First appears:** Ch1 free roam
**Hook:** Runs the farm, the books and her husband, and distrusts anyone with clean fingernails.
- **Greeting:** "State your business. If it's chickens, keep walking."
- **High honor:** "You've got honest dirt on you. I respect a man who's been in a ditch on purpose."
- **Low honor:** "Jotham, get the rolling pin. No. The big one."
- **Cover:** *(while Scrubbed)* "Look at your nails. Look at them. Somebody's buffed those. Somebody with a little silk cloth." `[COVER -5 if gang in earshot; only while Scrubbed] {prompt}`
- **Arc:** Ch1: has received a Harrowgate Savings & Trust letter "in the warmest possible terms". Side errand (*new flag* `kettleby_note_read`): she asks Cash to read it to her because the long words make Jotham cry; Cash understands every clause, which is itself a Cover risk if a gang member is with him. Ch3: the letter's deadline is Christmas. Ch7: if `ledger_delivered`, the letter is cancelled; she frames the cancellation. If not, Getting By is sold to an eastern speculator who never visits; the Kettlebys stay on as tenants, furious.

#### Jotham Kettleby · `chr_jotham`
**Job:** homesteader, inventor · **Voice:** gentle, distracted, hopeful · **First appears:** Ch1 free roam
**Hook:** Builds inventions that solve no problems. Currently a self-rocking chair that only rocks backward.
- **Greeting:** "Don't sit in that. Or do. Report back."
- **High honor:** "You held the other end of the windmill for an hour and didn't ask what it was for. That's friendship. It's for nothing."
- **Low honor:** "Cleora says I'm not to talk to you. I've invented a way to talk to you without talking. It's this face."
- **Arc:** Ch1: the chair. Ch3: invents a device for reading bank letters aloud; it is Cleora. Epilogue, People's Line: invents a brake for the new railroad that only brakes backward; Cash, as brakeman, is the only person who can operate it.

#### Paz Olmedo · `chr_paz`
**Job:** beekeeper · **Voice:** soft, so as not to upset the bees · **First appears:** Ch1 free roam
**Hook:** Speaks very quietly so as not to upset the bees. The bees are upset anyway.
- **Greeting:** "*(whispering)* Slowly. Slowly. They're in a mood. They're always in a mood."
- **High honor:** "*(whispering)* They didn't sting you. They know. Take some honey. They'd want you to have it."
- **Low honor:** "*(whispering)* Go now. I'm going to open the hive. I'm going to open it toward you."
- **Cover:** "*(whispering)* You stood very still and said 'Apis mellifera'. My bees have never been called anything so nice." `[COVER -2 if gang in earshot]`
- **Arc:** Ch1: honey vendor (camp provisions). Ch2: is invited to show at the Humble Pie Harvest Fair and wins a ribbon; a Plunkett agent buys her entire stock "for a theme". Ch7: a jar of her honey is on the Courtesy's breakfast tray, and Pomfrey mentions it.

#### Willard Quist · `chr_willard`
**Job:** homestead boy, age 12, publisher · **Voice:** reporter's urgency, small facts · **First appears:** Ch1 free roam
**Hook:** Writes and sells a handwritten newspaper, the *Getting By Gazette*. Circulation: three. Lead story this week: the well.
- **Greeting:** "Buy the Gazette? A penny. This week: the well. It's fine. Exclusive."
- **High honor:** "You're in the Gazette. Page one. 'Kind Stranger Carries Water.' My ma cried. She cries at the Gazette."
- **Low honor:** "You're in the Gazette. Page one. 'Rude Man Seen.' It's a small page but you're all of it."
- **Arc:** Ch1: the well. Ch2: rivalry by letter with Dorrie Haskins of the *Adequate Junior Ledger*, carried by Cash if he agrees (a two-step courier errand). Ch5: prints GETTING BY NOT SOLD YET in big letters. Epilogue: if Getting By is saved, prints it in red ink he saved up for.

#### Myra "Gallop" Ashe · `chr_myra`
**Job:** circuit schoolmistress on horseback · **Voice:** shouted spelling, wind in it · **First appears:** Ch1 free roam (on the road between Getting By and Adequate)
**Hook:** Teaches spelling to homestead children at full gallop between claims. They spell beautifully and can all ride.
- **Greeting:** "*(passing at speed)* Spell 'reconnoitre'! Too late! R-E-C-O—"
- **High honor:** "*(reining in)* You helped the Quist boy with his long division. Don't deny it. I heard 'carry the one' in a very nice accent."
- **Low honor:** "*(passing at speed)* Spell 'disgrace'! It's you! It's spelt you!"
- **Cover:** "That mare's got a dressage gait under the mud. My horse is jealous. My horse has never been jealous of anything." `[COVER -5 if gang in earshot and Biscuit is not muddied] {prompt}`
- **Arc:** Ch1: optional race (a short horse-race activity across three claims; prize: a speller). Ch3: rides with the mail to Splinter for the Lumber Days spelling bee. Epilogue: runs the People's Line's travelling school car.

### Thorne's Crossing

#### Parthenia Carrow · `chr_parthenia`
**Job:** cook at the H.T. section house (the old Thorne farmhouse) · **Voice:** low, guilty, kind · **First appears:** Ch1 free roam
**Hook:** Lives and cooks in the farmhouse the bank took. Waters the wildflowers that grow between the ties over the grave every evening, and tells nobody.
- **Greeting:** "Section house. Coffee's on. Don't ask about the flowers."
- **High honor:** "You stood by the track for a long while with your hat off. I know whose that is. I don't know who you are. I'll fetch you a cup."
- **Low honor:** "Company property. I'm to say that. I'm saying it. Please go."
- **Arc:** Ch1 (after `ch1_penny_ante`, when Deacon tells the story): a quiet ambient visit; the flowers are the only colour. **This is a straight beat: no joke.** Ch3 (`ch3_receipts`): the deed to Thorne's Crossing is in the Comet's safe. Ch7, People's Line: she gives the Captain the farmhouse key, which she has kept on a ribbon, and the Captain takes off her hat.

#### Laban Trounce · `chr_laban`
**Job:** farmer, the Thornes' old neighbour · **Voice:** taciturn, loyal, few words · **First appears:** Ch1 free roam
**Hook:** Farmed next to the Thornes for twenty years. Knows exactly who the Captain is and has never once told the Marshal.
- **Greeting:** "Mm. You one of hers? Thought so. You've got the look of somebody who listens to speeches."
- **High honor:** "Tell her the creek's up and the north field's still mine. Tell her I said that. She'll know."
- **Low honor:** "If you're one of hers, act like it."
- **Arc:** Ch1: his message for the Captain is a camp dialogue unlock (the Captain answers, "Step Twelve. We buy him a better plough."). Ch4: gets the polite letter. Ch7: if Thorne's Crossing comes home in any ending where `ledger_delivered`, he is standing at the fence when the gang rides in and says only "Gussie."

#### Yancey Dibble · `chr_yancey`
**Job:** H.T. track walker, Thorne's Crossing to Halfway Tank · **Voice:** chatty, counts ties aloud · **First appears:** Ch1 free roam
**Hook:** Walks eleven kilometres of track every day with a hammer, checking every spike. Stops at the same place each evening and takes his cap off. Says it's for the spike.
- **Greeting:** "Four thousand and six. Four thousand and seven. Evening. Four thousand and eight."
- **High honor:** "If you've a mind to rob the 9:40, don't do it on my stretch. Do it on Barney's. Barney's a terrible track walker."
- **Low honor:** "If anything happens to my rails, I'll know it was you. I know every rail. I'll know."
- **Arc:** Ch1 (`ch1_the_mail_must_go`): before the heist he can be met at Halfway Tank, where he tells Cash which rail joint is loose (an optional ambush improvement). Epilogue, People's Line: becomes the line's walker; now counts out loud in a happier key.

### Gaunt's Survey Camp (Consolidation phase two)

#### Marcellus Gaunt · `chr_marcellus`
**Job:** H.T. chief surveyor · **Voice:** loyal, sentimental, precise · **First appears:** Ch1 free roam (camp north of Thorne's Crossing; moves each chapter)
**Hook:** Pegging out the land Thaddeus plans to seize. Keeps a framed lithograph of "the young master Cornelius, aged ten, opening the Lonesome Branch" in his tent and dusts it daily.
- **Greeting:** "Mind the chain. And the pegs. And the theodolite. And my feelings about the theodolite."
- **High honor:** "I've been told to survey the Getting By claims. I've measured them very, very slowly. A man can measure slowly."
- **Low honor:** "You're in the way of progress, sir. Progress has a chain and a hundred pegs."
- **Cover:** "*(holding up the lithograph)* Look at this lad. Cut the ribbon with a sabre. Wouldn't use the scissors. Bit like you. You'd use a sabre, wouldn't you?" `[COVER -10 if gang in earshot; the lithograph is a Cover item if stolen] {prompt}`
- **Arc:** Ch1: optional stealth errand: pull up his pegs at night (honor +2, `survey_pegs_pulled` *(new flag)*). Ch2: has moved to the edge of Buttermilk Valley and the lithograph has a new frame. Ch3: realises the phase-two map includes the founder's first ferry landing and stops work in protest for a day. Ch7: if Cash is seated, presents the lithograph to him on the Convention floor, weeping.

#### Quincy Bramley-Hythe · `chr_quincy`
**Job:** agent for eastern land speculators · **Voice:** drawling, bored, old money · **First appears:** Ch1 free roam (visits the survey camp)
**Hook:** A Grand Terminus club man come west to buy seized farms for clients. Was two years below Cornelius at school and is almost certain he knows him.
- **Greeting:** "Ghastly place. Lovely value. Are you local? You don't sound local."
- **High honor:** "*(if Cash has spoiled a sale)* You've cost my clients a great deal of money. I find I don't mind. Have you met my clients?"
- **Low honor:** "Are you for sale? Everything out here seems to be for sale."
- **Cover:** "Harrowgate? No, no, you'd be... we were at Hallowmere School together. You were the boy who fenced the Latin master. *(beat)* No? Pity. He'd be about your age. Taller. Richer." `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch1: buying. Ch2: attends the Harvest Ball (`ch2_harvest_ball`) as a named suspicion NPC: if he spots Cash in the waiter's coat, he asks for "the usual, Harrowgate" without thinking (Cover -10 if a gang member is within earshot). Ch7: if `ledger_delivered`, his clients' purchases are void; he is last seen wiring for a cheaper hotel.

#### Zuleika Vesk · `chr_zuleika`
**Job:** survey chainwoman · **Voice:** literal, measures conversations · **First appears:** Ch1 free roam
**Hook:** Measures everything, including how long people talk, and tells them.
- **Greeting:** "You've been standing here forty-one seconds. Speak or move. Either is fine."
- **High honor:** "That's three minutes we've talked and none of it was wasted. Rare. I'm writing it down."
- **Low honor:** "Twelve seconds. That's all I'm giving you. Eleven. Ten."
- **Arc:** Ch1 to 3: follows the survey. Ch3: quits when Gaunt stops work, and joins the Splinter mill crew as a log scaler (she appears there from `ch3_splinter` on). Epilogue: surveys the People's Line, which runs "everywhere nobody's ever wanted to go", and says it's the best line she's ever measured.

### Halfway Tank and Railhead Camp Six

#### Docia Fenn · `chr_docia`
**Job:** telegraph clerk at Halfway Tank · **Voice:** lonely, chatty, lights up at visitors · **First appears:** `ch1_the_mail_must_go`
**Hook:** The loneliest telegraph key on the Branch. Scrapbooks every telegram about the missing heir and is running a book on whether he'll show at the Convention.
- **Greeting:** "Visitor! Sit. Nobody visits. Jebediah talks to the water tank."
- **High honor:** "I've got you at 9 to 1 for the heir to show. You look like you'd know. Want in?"
- **Low honor:** "I've tapped out your description to every station from here to the Scorch. I added 'smirks'."
- **Cover:** "You read that telegram upside down. Faster than I can right way up. Where's a cowboy learn that? A *bank*?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 (`ch1_the_mail_must_go`): tied up politely during the heist; she rates it the best day of the year. Ch3: her book stands at 7 to 1. Ch5: 3 to 1. Ch7: she rides the Courtesy (by invitation from Wren, who likes her scrapbook) to see the roll call. Epilogue: pays out.

#### Harmon Coker · `chr_harmon`
**Job:** engineer of the 9:40 mail-and-express · **Voice:** grizzled, pride wounded · **First appears:** `ch1_the_mail_must_go` (the engineer who pulls out early)
**Hook:** Spotted the Particulars' ambush and pulled out early. Has been robbed anyway. Wants a rematch.
- **Greeting:** "You. I know you. You jumped my vestibule on the Dry Creek trestle. Good jump. Terrible manners."
- **High honor:** "You told your boys not to shoot my fireman. I heard you. That's the only reason I'm not running you down where you stand."
- **Low honor:** "Next time I see you on my roof I'm going full regulator into a tunnel."
- **Cover:** "That private car at the back of my train? The grey one with the curtains? Feller in it asked me to slow down at the trestle 'for Mr. Harrowgate'. I didn't slow down. I'm not a cab." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: the engineer. Ch3: drives the Gilded Comet's pilot engine; sees Nell on the stolen stump-jumper and salutes her ("that girl can drive"). Ch7, People's Line: Nell hires him as her fireman. He is delighted to be outranked.

#### Burrell Rigsby · `chr_burrell`
**Job:** fireman on the 9:40 · **Voice:** shovelling rhythm, cheerful · **First appears:** `ch1_the_mail_must_go`
**Hook:** Has been robbed four times in his career and counts it among his hobbies. The other is shovelling.
- **Greeting:** "Afternoon! Robbing or riding? Either way, mind the shovel."
- **High honor:** "You let me keep my lunch tin last time. Pie in it. My wife says thank you. She also says don't come back."
- **Low honor:** "If you're robbing, rob quick. The fire won't stoke itself, and you smell like trouble and coal."
- **Arc:** Ch1: hands over his lunch tin if asked; Cash can refuse it (honor +1). Ch5: retires to Adequate and opens a pie stall with his wife's pies. Epilogue: back on a footplate, People's Line.

#### Lafayette Moon · `chr_lafayette`
**Job:** H.T. Railway Post Office clerk · **Voice:** devoted, aggrieved, high-minded · **First appears:** `ch1_the_mail_must_go` (in the mail car)
**Hook:** Lost a sack of 212 letters to "Master Cornelius, c/o Any Post Office" in the robbery and has taken it as a personal wound to the mails.
- **Greeting:** "The mail is sacred, sir. Neither snow, nor rain, nor... you."
- **High honor:** "Somebody posted every one of those letters back to me with a note: 'Sorry. Undeliverable. For now.' Nice handwriting. Very nice."
- **Low honor:** "I've written to the Postmaster General about you. Twice. He hasn't answered. He's busy. He'll answer."
- **Cover:** "Every one of those letters was in the same violet ink. And there's one man on this line who flinches at violet. That's you. I've seen you flinch at a pansy." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: in the mail car. If `letters_left`, he's grateful; if `letters_scattered`, he is the one walking the prairie picking them up. Ch4: transferred to the Pickaxe ore line; brings Thisbe Annersley's forwarded pile. Ch7: delivers the whole pile to the Convention, in a cart, in his best coat.

#### Joaquín Ybarra · `chr_joaquin`
**Job:** spiker, Brennan's track gang · **Voice:** wry, tired, funny about it · **First appears:** `ch1_wages_of_sin` (aftermath)
**Hook:** Has driven forty thousand spikes for the H.T. and been paid for thirty-eight thousand. Keeps a tally on the handle of his maul.
- **Greeting:** "Thirty-eight thousand paid. Forty thousand driven. You do the subtraction. I'm tired."
- **High honor:** *(if `wages_delivered`)* "The envelopes came back. All of them. Mine had an extra dollar in it. You can't count, can you? Thank you for not counting."
- **Low honor:** *(if `wages_kept`)* "You took our pay. I know your face. I'm not going to do anything about it. That's worse for you. Think about it."
- **Arc:** Ch1 (`ch1_wages_of_sin`): his state forks on the wage flags. If `wages_depot`: "They gave it to the depot. The depot gave us half. The depot's very sorry about the other half." Ch7: if `wages_delivered`, he and the Railhead Nine men walk to Grand Terminus to help the gang in the finale (the track-worker assist named in bible 7). Epilogue, People's Line: gets paid every Friday and stands there holding the envelope for a full minute.

#### Lars Ostby · `chr_lars`
**Job:** water carrier, Railhead Camp Six, age 60 · **Voice:** few words, all bitter, all funny · **First appears:** `ch1_wages_of_sin` (aftermath)
**Hook:** Came west at fifteen as the water boy. Is still the water boy.
- **Greeting:** "Water?"
- **High honor:** "Water. And a story. Deacon Moss carried water with me before his back went. Tell him Lars still has the bucket."
- **Low honor:** "No water."
- **Arc:** Ch1: gives Cash a message for Deacon. Delivering it at camp is a Deacon dialogue unlock (+1 Deacon loyalty). Ch2 (`ch2_orchard_fire`): hears Deacon was shot, sends the bucket to Splinter by mail. It arrives in Chapter 3; Deacon keeps it by his sickbed.

#### Bridey Fallon · `chr_bridey`
**Job:** cook for Railhead Camp Six · **Voice:** loud, warm, lethal ladle · **First appears:** `ch1_wages_of_sin` (aftermath)
**Hook:** Feeds sixty track men from one pot and a feud with the H.T. commissary, which sends her flour with weevils "for protein".
- **Greeting:** "You're not track. You're not company. You'll eat anyway. Sit."
- **High honor:** "Best plate's for you. You brought the envelopes. My boys bought me a new pot. Look at it. Look at the *pot*."
- **Low honor:** "You'll get the weevils."
- **Cover:** "You ate that with your elbows in like a deacon at a christening. Elbows *out* at my table. We need the room." `[HABIT CHECK: elbows in / elbows out | -2]`
- **Arc:** Ch1: forks on wage flags (new pot or no pot). Ch5: sends a sack of biscuits to Mild Peril with a track crew passing through. Dee, receiving them, says, "These are good. I hate that."

### Passable (ford and stage stop) and Coffin Bend

#### Osmund Tremayne · `chr_osmund`
**Job:** keeper of the ford at Passable · **Voice:** grave, meteorological · **First appears:** Ch1 free roam
**Hook:** Measures the Lonesome River every morning and chalks the day's verdict on a board: "Passable", "Barely Passable", or, once, in 1881, "Impassable", a day still spoken of.
- **Greeting:** "Passable today. I've been wrong. But not today."
- **High honor:** "I'll walk your horse across myself. She's too pretty to get wet. Don't tell my mule I said that."
- **Low honor:** "Passable for some. Not for you. You'll go round by the bridge, and it's twenty miles."
- **Arc:** Ch1: ferry/ford tutorial for horses in deep water (horse agent). Ch2 (`ch2_greener_pastures`): the convoy fords here if the player avoids the covered bridge; Osmund chalks "PASSABLE (FOR A CHOIR)". Ch6: the board reads "Impassable" for the first time since 1881, because Ironside has dammed it upstream; a short side job breaks the dam.

#### Velda Hooper · `chr_velda`
**Job:** proprietor, the Passable Stage House · **Voice:** "honey" every sentence, terrifying underneath · **First appears:** Ch1 free roam
**Hook:** Runs the stage house and feeds everyone like they're starving. Threatens violence with a spatula if plates aren't cleaned.
- **Greeting:** "Sit down, honey. You look like a rail. Eat or I'll make you."
- **High honor:** "Seconds, honey. Thirds. You're one of the good ones. I can tell by how you thanked the dog."
- **Low honor:** "You'll eat what I give you, honey, and you'll eat it standing."
- **Cover:** "You cut your steak and put the fork in the other hand to eat it. Only one kind of man does that, honey, and he doesn't sleep in barns." `[HABIT CHECK: switch hands / eat like a ranch hand | -5]`
- **Arc:** Ch1: meal vendor (stat boosts). Ch3: her son runs off to be a logger in Splinter; she asks Cash, if he passes through, to check he's eating. (He is not; see Oakley Hooper in the Whisperpines.)

#### Amabel "Minty" Shoal · `chr_minty`
**Job:** stagecoach driver, Adequate–Passable–Humble Pie line · **Voice:** clipped, imperious, parasol · **First appears:** Ch1 free roam
**Hook:** Drives the most-robbed road in the region with a parasol up and has never been late. Being robbed is factored into the timetable.
- **Greeting:** "Inside or on top? On top's cheaper and you can help me shoot."
- **High honor:** "You held up my coach last month and handed the old lady her knitting back. I put you in my good book. It's a small book."
- **Low honor:** "If you rob me, rob me between the second and third milepost. I've a schedule."
- **Arc:** Ch1: stage travel between towns (fast travel). Ch2 (`ch2_greener_pastures`): her coach is the one stranded on the far side if Goldie drops the covered bridge (honor -2); she sends the gang a bill. Ch6: drives Clementine to Crawdad Landing and charges her double "for the French".

#### Cobb Ruddle · `chr_cobb`
**Job:** retired stagecoach guard, lives in a tipped-over coach at Coffin Bend · **Voice:** campfire yarn, every telling different · **First appears:** `ch1_wages_of_sin`
**Hook:** Tells the story of how his coach ended up on its side, with a different villain every time. Since Chapter 1, the villain is always Cash.
- **Greeting:** "Pull up a wheel. You ever hear how this coach ended on its side?"
- **High honor:** "In this version you helped me right it after. Didn't happen. It's a better story."
- **Low honor:** "In this version you shot the horses. You didn't. But you look like you might, so it's in."
- **Arc:** Ch1 (`ch1_wages_of_sin`): watches the ambush from his coach and offers ambush tips beforehand (where the paymaster's guards sit). Ch3 onward: his version of the payroll robbery includes a bear. Epilogue: tells the true version once, if Cash sits with him, and it's the dullest one.

#### Adoniram Squibb · `chr_adoniram`
**Job:** H.T. paymaster for the Big Lonesome track gangs · **Voice:** prissy, aggrieved, ledger-clutching · **First appears:** `ch1_wages_of_sin`
**Hook:** The paymaster whose coach the gang robbed at Coffin Bend. Now carries the payroll in a hollowed-out family Bible, which has been robbed twice.
- **Greeting:** "I'm not carrying anything. This is a Bible. It's heavy because it's very good news."
- **High honor:** *(if `wages_delivered`)* "The men got their pay. The ledger balances. You've confused me professionally. I've written to the Acting Chairman asking for guidance. He hasn't replied."
- **Low honor:** "My ledger has your name in it, sir. In red. I don't use red lightly."
- **Cover:** "You looked at the signature on my ledger as if it had called you a name. 'T. Harrowgate.' Do you *know* the Acting Chairman?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: victim. Ch5: is "rationalised" out of a job by the Consolidation; turns up at Last Resort keeping the spa's books, still in the Bible. Ch7: if `ledger_delivered`, his old ledgers become supporting evidence; he testifies with enormous relish.

### The Even Keel Ranch

#### Azubah Clay · `chr_azubah`
**Job:** owner, the Even Keel Ranch · **Voice:** small woman, enormous voice · **First appears:** Ch1 free roam
**Hook:** Cattle baroness, five feet tall, audible across two sections. Hires drifters for drives and pays on Friday, which in Big Lonesome makes her a radical.
- **Greeting:** "YOU. Can you ride? Can you count cattle? Never mind the second one."
- **High honor:** "You're on my Friday list. That's the list that gets paid. It's the only list."
- **Low honor:** "Off my grass. My grass doesn't like you and neither do I."
- **Arc:** Ch1: cattle-drive activity giver (three drives: Even Keel to the Adequate stockyards). Ch3: is offered a Harrowgate handshake for her land; refuses at volume. Ch7: if Thaddeus is arrested, sends the Board a telegram reading only "HA."

#### Garrett Venn · `chr_garrett`
**Job:** ranch foreman · **Voice:** speaks entirely in cattle metaphors, even about love · **First appears:** Ch1 free roam
**Hook:** Has never said a sentence that wasn't about cattle, including his wedding vows.
- **Greeting:** "Fresh steer, are you? Let's see you walk. Hm. Bit of a stall-fed walk, that."
- **High honor:** "You're a good lead steer. The herd follows you. They don't know why. Neither do I."
- **Low honor:** "There's always one that bolts for the creek. You're that one."
- **Cover:** "You walk like a show bull. Prize-ring walk. Somebody halter-trained you young." `[COVER -2 if gang in earshot]`
- **Arc:** Ch1: drive instructions. Ch4: writes Azubah a love letter in cattle terms; asks Cash to proofread; Cash's improvements make it "too pretty", and she knows he had help.

#### Florencio "Teo" Salas · `chr_florencio`
**Job:** horse breaker · **Voice:** fearless with horses, terrified of poultry · **First appears:** Ch1 free roam
**Hook:** Rides anything with four legs. Will not cross a yard with a chicken in it.
- **Greeting:** "Is there a chicken behind me? Don't look. Tell me."
- **High honor:** "I'll break that colt for you for free. You walked the hen out of the yard for me. Nobody knows what that cost me."
- **Low honor:** "I'm not breaking your horse. I'll break your hat."
- **Arc:** Ch1: horse-breaking activity (systems). Ch2 (`ch2_the_stud_book`): rides to Sweetbriar Stud to see the famous gold mare; Sweetbriar keeps peacocks. He is not seen for a week.

#### Gwenllian Pask · `chr_gwenllian`
**Job:** travelling farrier · **Voice:** talks to horses as equals and to people as slightly lesser horses · **First appears:** Ch1 free roam
**Hook:** Shoes every horse in Big Lonesome and has an opinion about each owner, which she tells the horse.
- **Greeting:** "*(to Biscuit)* Hello, lovely. *(to Cash)* Hold her head. No, like you mean it."
- **High honor:** "*(to Biscuit)* He's a good one, isn't he. Yes he is. He brought you carrots and didn't make a speech."
- **Low honor:** "*(to Biscuit)* Blink twice if he's a scoundrel. ...Twice. I knew it."
- **Cover:** "*(lifting a hoof)* These nail holes. Somebody shod this mare in silver once. Silver nails. Who does that? *(to Biscuit)* Who did that to you, darling?" `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch1: horse shoeing service (stats). Ch2: appears at Sweetbriar Stud, where she has opinions about the Widow Fairweather's stallion. Ch4: snow shoes for horses in Pickaxe.

#### Booker Liddell · `chr_booker`
**Job:** chuck-wagon cook, the Even Keel · **Voice:** jovial, philosophical, beans · **First appears:** Ch1 free roam
**Hook:** Has served whistle berries to the same thirty men for nineteen years and considers it a ministry.
- **Greeting:** "Beans. That's the menu. The menu's beans. Sit."
- **High honor:** "I put a bit of bacon in yours. Don't tell the others. They'll want bacon. Then where are we?"
- **Low honor:** "Yours is the bottom of the pot."
- **Cover:** "You sniffed the coffee and said 'Rio, a bit stale'. It's Rio. It's stale. *Who are you?*" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: drives camp food. Ch2: swaps recipes with Dee by letter (carried by Cash). Their correspondence becomes a running ambient thread: each disagrees about the stew, politely, for five chapters.

#### Talan Kemble · `chr_talan`
**Job:** cowhand and night-rider poet · **Voice:** soft-spoken, rhyming badly on purpose · **First appears:** Ch1 free roam (night)
**Hook:** Sings to the herd at night to keep them calm. The songs are about a cow he once loved. The cows find this calming.
- **Greeting:** "*(singing)* Oh Daisy, oh Daisy, the prairie is wide... Evening."
- **High honor:** "I've written a verse about you. It's about a cow. But the cow's you."
- **Low honor:** "*(singing)* There's a man on the ridge, and he's lower than mud..."
- **Arc:** Ch1: optional night ride with the herd. Ch1 (`ch1_penny_ante`): hears the twins' Ballad from across the creek and starts a feud with them by song. Epilogue: duets with Amos at the picnic. Absalom refuses.

#### Kenelm "Silver" Dorran · `chr_silver`
**Job:** cowhand; formerly third footman at Harrowgate Hall · **Voice:** a footman's diction filed down to a drawl that keeps slipping · **First appears:** Ch1 free roam
**Hook:** Ran away from the Hall a year after the young master, inspired by him. Polished the Hall silver for nine years, which is where the nickname came from. He and Cash have silently agreed never to have met.
- **Greeting:** "Afternoon, partner. *(beat)* Sir. *(beat)* Partner."
- **High honor:** "Saw you give that drover your canteen. The young master always did that with the footmen's tea. Not that I'd know."
- **Low honor:** "Some men run away to be free. Some just run away. *(polishing his spurs, angrily)*"
- **Cover:** "Your elbow, partner. When you lift a cup. We were trained to watch for that elbow and refill. I've refilled your cup twice without thinking. Stop lifting it like that." `[COVER -5 if gang in earshot; he refills the cup in front of them] {prompt}`
- **Arc:** Ch1: meets Cash; a short dialogue where both refuse to say the obvious (choice: "Have we met?" / "No." / "Never." All three play the same reply: "Never, partner."). Ch2: writes to Grisewood, his old superior, to say he's well; Grisewood appears in Big Lonesome on annual leave in Ch3 to visit him. Epilogue: if Cash takes the Chair, Silver is the one man who doesn't come to work for him: "One of us ought to stay out, sir."

### Mustn't Grumble (crossroads trading post)

#### Flossie Bundy · `chr_flossie`
**Job:** proprietor, the Mustn't Grumble Trading Post · **Voice:** salesman's patter, bundles everything · **First appears:** Ch1 free roam
**Hook:** Sells everything in bundles. You cannot buy one thing. A box of cartridges comes with a lantern, a ladle and a small framed picture of a dog.
- **Greeting:** "What do you need? Doesn't matter. You'll get it, and a ladle."
- **High honor:** "Special bundle for you: ammunition, coffee, a blanket, no ladle. I've never done that. Don't spread it around."
- **Low honor:** "You get the big bundle. The big bundle has six ladles."
- **Arc:** Ch1: the west-edge general store (bundled prices, which systems can treat as fixed kits). Ch5: the gang passes through on the way to the Scorch; she sells the Captain a bundle that contains, by chance, a map of the Mild Peril canyons. "Could be worse," says the Captain. Flossie beams.

#### Uzziel Grell · `chr_uzziel`
**Job:** checkers champion of Mustn't Grumble · **Voice:** ancient, competitive, savouring · **First appears:** Ch1 free roam
**Hook:** Hasn't lost a game of checkers in eleven years. Hasn't played one in ten. Waits on the porch with the board set.
- **Greeting:** "Game? You'll lose. It'll be good for you."
- **High honor:** "You played fair and you lost fair and you said 'well played' like you meant it. Come back. I'll lose one. Maybe."
- **Low honor:** "I don't play cheats. I can tell. You've got cheat's hands. Smooth."
- **Cover:** "You opened with the Old Fourteenth. Nobody opens with the Old Fourteenth unless they had a tutor. With a moustache." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: checkers minigame (three games; the third is winnable only by a player who has lost the first two, for Cover +2 "roughing it"). Epilogue: plays Pratt, who wins by not knowing the rules.

#### Coral Ainsley · `chr_coral`
**Job:** bounty hunter · **Voice:** polite, procedural, ice-cold · **First appears:** Ch1 free roam (after the first poster)
**Hook:** Serves every target a written notice and a day's head start, "for fairness". Thinks the Plunkett agency is a disgrace to the trade: "Invitations? Amateurs. A notice is a *notice*."
- **Greeting:** "Mr. Calloway. Here is your notice. You have until noon tomorrow. Do use it."
- **High honor:** "I've extended your notice to forty-eight hours. Your reputation in Getting By is a mitigating factor."
- **Low honor:** "Notice is shortened to an hour. Your conduct has been noted. Run."
- **Cover:** "Lady Ashbury is also after you. She's a debutante with a rifle. She called you by a different name. I wrote it down. I always write things down." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1: a systemic bounty-hunter encounter (she always serves notice first, so the player is warned). Ch2: a rivalry with Clementine (`ch2_clementine`); they meet in the orchard and are coldly civil. Ch4: Plunkett offer her a job; she declines in writing. Ch7: collects the Marshal's bounty on Virgil instead, if he's handed to Bligh in `ch6_settling_accounts`.

#### Asahel Whitlock · `chr_asahel`
**Job:** pilgrim with no map · **Voice:** hopeful, lost, polite · **First appears:** Ch1 free roam (anywhere on the Mustn't Grumble road)
**Hook:** Has been looking for Grand Terminus for three years. Is heading west. Grand Terminus is south-east.
- **Greeting:** "Pardon me. Is this the way to Grand Terminus?"
- **High honor:** "You drew me a map. With a compass rose. And little trees. I'll frame it, if I ever get somewhere with walls."
- **Low honor:** "You told me it was west. It's not west, is it. I've just walked into a cactus."
- **Cover:** "You know the cathedral? You described the steps. Twenty-two. Nobody counts the steps of a cathedral unless they've been carried up them in a christening gown." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch1 to 6: appears in a new region each chapter, always heading the wrong way. Ch7: arrives in Grand Terminus, on the day of the roll call, by accident, and is in the gallery. Epilogue: wants to go home. Can't remember where it was.

#### Fausto Robles · `chr_fausto`
**Job:** travelling tamale-cart man · **Voice:** grand, meteorological, generous · **First appears:** Ch1 free roam
**Hook:** Pushes his cart across all of Big Lonesome and claims the wind steers it. Every tamale comes with a weather forecast. The forecasts are right.
- **Greeting:** "Tamale? Pork or beans. Rain by Thursday."
- **High honor:** "Two for one. And for you a special forecast: a man in grey is coming from the north. Bring an umbrella. Bring a horse."
- **Low honor:** "No tamales. Storm coming. Over your head, specifically."
- **Arc:** Ch1: food vendor; his forecasts are also accurate tips about agency patrols (a systemic hint for the player). Ch3: turns up in Splinter, cart pushed by "a very strong wind". Epilogue: sells tamales on the People's Line platform; the wind has nothing to do with it.

### The Soddy and Tallgrass Country

#### Lorinda Puckett · `chr_lorinda`
**Job:** Orville Puckett's mother · **Voice:** worried, proud, sharp · **First appears:** `ch1_horse_sense` (after the chase)
**Hook:** Keeps the Soddy, feeds the Tallgrass Boys, and knows perfectly well they're horse thieves. Calls it "a phase".
- **Greeting:** "If you're here about a horse, I don't know anything. If you're here about pie, sit."
- **High honor:** *(if `orville_fan`)* "You let my boy go. He hasn't stopped talking. He's taken up practising his signature."
- **Low honor:** *(if `orville_jailed`)* "You put my boy in Adequate jail. He likes it. That's what I can't forgive."
- **Arc:** Ch1 (`ch1_horse_sense`): her state depends on Orville's flag. (If Orville is killed, the `ch1_horse_sense` script's mother-in-black beat is hers; she asks strangers if they knew her boy; no other lines.) Ch4: writes to Cash c/o the Particulars asking him to "keep an eye on Orville" because Orville has gone to Pickaxe to be famous. Epilogue: if `orville_fan`, Orville is a deputy somewhere and she is unbearable about it.

#### Delano Puckett · `chr_delano`
**Job:** Tallgrass Boy (Orville's cousin) · **Voice:** slow, loyal, literal · **First appears:** `ch1_horse_sense`
**Hook:** The Tallgrass Boy who was knocked flat in the chase and called it "the best day of my life". Wants it to happen again.
- **Greeting:** "Hey! You knocked me flat! Could you do it again? Gentle. Like last time."
- **High honor:** "We give back a horse a week now. Orville's idea. Well, your idea. Orville says it was his."
- **Low honor:** "You shot my hat. I liked that hat. I'm not mad. I'm going to tell Ma."
- **Arc:** Ch1: in the chase. Ch2 onward (if `orville_fan`): runs the Tallgrass Boys' side chain errands for Orville. Ch4: follows Orville to Pickaxe and gets lost in a mine; side rescue.

#### Lorenzo "Lonzo" Puckett · `chr_lonzo`
**Job:** Tallgrass Boy (another cousin), "the brains" · **Voice:** fast-talking, lawyerly, wrong · **First appears:** `ch1_horse_sense`
**Hook:** Invented the phrase "horse relocation" and wants credit for it.
- **Greeting:** "We don't steal horses. We relocate them. Legally, it's a grey area. Literally, the horse is often grey."
- **High honor:** "Professional courtesy: if one of your horses ever needs relocating, we'll relocate it *back*. No charge."
- **Low honor:** "I'm writing your name down. In case we ever need to relocate *you*."
- **Arc:** Ch1: in the chase. Ch3: writes a pamphlet, *Relocation: A Philosophy*, and sends it to the Marshal; she adds it to their count. Epilogue: runs the People's Line stables, at a fair rate, with receipts.

### The Open Prairie

#### Amzi Mold · `chr_amzi`
**Job:** keeper (self-appointed) of the Only Tree · **Voice:** territorial, reverent, paranoid · **First appears:** Ch1 free roam
**Hook:** Guards the only tree in forty square kilometres of grass. Charges a penny for shade. The tree belongs to nobody, which he considers a technicality.
- **Greeting:** "That's my tree. You can look at it. Looking's free. Shade's a penny."
- **High honor:** "Sit under it, friend. Free. You watered it last week when I wasn't looking. I was looking."
- **Low honor:** "No shade for you. Stand in the sun and think about it."
- **Arc:** Ch1: landmark and collectible (carved initials on the trunk include a faint "C.P.H. 1873"; examining it is a Cover item if photographed by Tilley). Ch3: an H.T. survey peg appears beside the tree; he guards it from Gaunt for a whole chapter. Epilogue: the People's Line routes around the tree "by request of the Company".

#### Archibald Dunn · `chr_archibald`
**Job:** retired cavalry bugler · **Voice:** brassy, nostalgic, sleeps late · **First appears:** Ch1 free roam (a crumbling army waystation on the Getting By road)
**Hook:** Lives alone at a decommissioned waystation and plays reveille at noon because he likes to sleep in.
- **Greeting:** "*(bugle, noon)* Morning! It's morning somewhere. It's morning here when I say."
- **High honor:** "If the Marshal's posse comes through, I'll play 'Retreat'. Out of habit, they'll turn round."
- **Low honor:** "*(plays 'Charge' at you, badly)*"
- **Cover:** "You came to attention at 'Colours'. Heels and all. You've had a drill sergeant. Or a dancing master. Same footwork." `[COVER -2 if gang in earshot]`
- **Arc:** Ch1: optional: he'll trade a bugle call (a usable item that confuses posse AI for 10 s, once per day) for a jar of honey. Ch5: Hen, if In the Know, visits him; they were at the same fort. Neither says which side of the laundry tub they stood on.

#### Lucien Tope · `chr_lucien`
**Job:** salesman for Dr. Lucan Quell's Remarkable Restorative · **Voice:** patter, sincerity, a little desperation · **First appears:** Ch1 free roam
**Hook:** Sells Dr. Quell's catalogue remedies from a cart and believes in them, which is the saddest thing on the prairie.
- **Greeting:** "Friend! Do you suffer from tiredness, sadness, or teeth? I've got the bottle."
- **High honor:** "Have a bottle on me. It doesn't work. I'm starting to think it doesn't work. Have one anyway."
- **Low honor:** "For you, the Vigour Tonic. Side effects: yodelling. Good luck."
- **Arc:** Ch1: sells consumables with comic side effects (the yodelling tonic makes Cash yodel in his next dialogue: Cover -2 if gang hear it; "Where did you learn to yodel?"). Ch5: meets Dr. Quell himself at Last Resort and is crushed. Epilogue: sells honest tea.


---

## Region: Buttermilk Valley

Farmland, orchards, poplar avenues and old money. Chapter 2 country, and the most dangerous region in
the game for Cover: Cash grew up here. Half the valley has met him. The other half has met his
portrait. The rule for writers: *everybody almost knows*, and good manners stop them saying so.

Humble Pie's town motto is "We were wrong about a lot of things." Its people apologise constantly,
revise their opinions in public, and are proud of it.

**Places in this region** (placement notes for the world agent):

| Place | What it is | Placement |
|---|---|---|
| Humble Pie | canon farm town; Harvest Fair on the green | canon |
| Harrowgate Hall | canon family estate: house, park wall, poplar avenue, kitchen garden, stables, the Ornamental Water | canon |
| Much Obliged | the Hall's estate village: twenty tenant cottages, a pub, a church with the family vault; motto "Thank you kindly." | at the Hall's south gate, 1.5 km down the poplar avenue |
| Sweetbriar Stud | canon stud farm (the Widow Fairweather) | canon, south of Humble Pie |
| Applejack Orchard | canon abandoned cider orchard and camp | canon |
| Twiss's Press | working cider press and farm next to Applejack | 800 m east of Applejack, across a lane |
| The Pennywhistle Place | Lady Pennywhistle's country house, kennels and celebrated drains | west of the Hall, on the valley's best slope |
| Churnwood (expanded; canon in `ch2_a_civic_donation`) | river town on the Dawdle: creamery, cider house, chain ferry, Ira Pound's mill, and Wendover Kestle's shop at the landing; motto "Could have been worse. Was, once." | on the Dawdle, downstream of Humble Pie |
| The Notwithstanding Bridge | covered bridge on the road in from Big Lonesome (canon set piece in `ch2_greener_pastures`) | the valley's south entrance |

### Humble Pie: The Town Green and Harvest Fair

#### Leonidas Pettifer · `chr_leonidas`
**Job:** town clerk of Humble Pie, who drafts Mayor Lowe's apologies · **Voice:** contrite, ceremonial, sincere · **First appears:** `ch2_humble_pie`
**Hook:** Writes every apology Mayor Cuthbert Lowe delivers, and a few the Mayor hasn't thought of yet. This year's Harvest Fair apology runs to four pages and has footnotes.
- **Greeting:** "Welcome to Humble Pie. We're sorry about the road. And the smell from the tannery. And, in a general sense, 1879."
- **High honor:** "On behalf of the town, I'd like to apologise to *you*, for not thanking you sooner. There. Thank you. Sorry."
- **Low honor:** "On behalf of the town, I'd like you to leave. We're sorry it came to this. We're not, really."
- **Cover:** "Have we met? You've a look of the Harrowgate boy who cut the ribbon on our bandstand in '75. Pushed me in the duck pond. I drafted the Mayor's apology to him for being in it." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_humble_pie`): stands behind Mayor Lowe at the Fair, mouthing the apology along with him and correcting his page order. Ch2 (`ch2_orchard_fire`, aftermath): drafts the town's letter of regret for not sending the fire wagon to Applejack ("We didn't know who you were. Well. We knew. We're sorry."), which the Mayor signs twice by mistake. Ch7: if Cash is seated, sends a telegram on the Mayor's behalf: "SORRY ABOUT THE DUCK POND STOP CONGRATULATIONS STOP SORRY AGAIN".

#### Ianthe Crisp · `chr_ianthe`
**Job:** bake-off runner-up, eleven years running (always to Mrs. Imogen Vetch) · **Voice:** silky, competitive, devastating · **First appears:** `ch2_humble_pie`
**Hook:** Can taste fear in a crust. Has come second to Mrs. Vetch eleven years in a row and will not now come *third* to "that Mrs. Ruiz from nowhere".
- **Greeting:** "You're with the stew woman? How brave. How *rustic*."
- **High honor:** "I'll admit your friend's lattice was honest. Honest lattices are rare. I'll still beat you. Second place is *mine*."
- **Low honor:** "If anything happens to my pie I'll know. I'll know by the crumbs."
- **Cover:** "You knew Mrs. Abernethy hates nutmeg. *Nobody* knows that. I found out by losing in '79, and '80, and every year since. Imogen Vetch still hasn't found out. Who told you?" `[COVER -5 if gang in earshot; the canon slip in ch2_humble_pie, in her mouth] {prompt}`
- **Arc:** Ch2 (`ch2_humble_pie`): Dee's rival in the baking minigame. If Dee wins, Ianthe congratulates her through her teeth; if Dee loses, Ianthe sends a consolation pie to Applejack, which is excellent, which is worse. Ch3: the two women start a correspondence about lard that outlasts the gang's time in the valley.

#### Hortense Pellow · `chr_hortense`
**Job:** bake-off contestant, a new secret spice every year · **Voice:** bright, doomed, cardamom · **First appears:** `ch2_humble_pie`
**Hook:** Has entered the bake-off nineteen times, each year with a different daring spice (this year: cardamom). Has lost nineteen times. Refuses to learn why. Is furious that Mrs. Vetch gets away with nutmeg.
- **Greeting:** "Smell that? Cardamom. This is the year. I can feel it in my pestle."
- **High honor:** "You didn't tell me to leave out the cardamom. Everyone tells me. You just said 'it's a brave pie'. I'll take brave."
- **Low honor:** "You told me the judge loves cardamom. She's never *tasted* cardamom. Neither have you. *Have you?*"
- **Arc:** Ch2 (`ch2_humble_pie`): optional honor choice: tell her Mrs. Abernethy likes a plain apple pie (honor +2, but Cover -2 if overheard, because how would he know) or let her bake. Ch7: wins a cardamom prize at the Exposition's food hall, where the judges are from somewhere else entirely.

#### Theron Mudge · `chr_theron`
**Job:** proprietor, Humble Pie Bakery · **Voice:** modest to the point of mumbling · **First appears:** Ch2 free roam
**Hook:** His sign reads "Our pies are good. We don't like to say. You say." He can't hear praise without leaving the room.
- **Greeting:** "Pie? They're... fine. They're good. I'm not going to say. *(goes red)*"
- **High honor:** "*(handing over a pie, eyes down)* On the house. You said it was good last time. I had to lie down."
- **Low honor:** "We're out. We're not out. We're out for you."
- **Arc:** Ch2: food vendor (provisions). Ch2 (`ch2_humble_pie`): rents his oven to Dee for practice. Ch4: is sent a single snowflake-iced cake order from Pickaxe "for a wedding"; the order is signed with a lasso doodle.

#### Dempsey Bowyer · `chr_dempsey`
**Job:** tinsmith · **Voice:** craftsman, puzzled by his customers · **First appears:** `ch2_humble_pie`
**Hook:** Made a pie tin one point eight metres across for a gentleman in a bowler, with breathing holes "for steam". Is still thinking about the breathing holes.
- **Greeting:** "Pots, pans, tins. Any size. *Any* size. I've proved it."
- **High honor:** "I'll mend your tin cup for free. Little dent by the handle. Like somebody holds it very carefully."
- **Low honor:** "No credit. Last fellow on credit paid me in engraved invitations. Can't eat those."
- **Cover:** "The bowler gent who ordered the big tin asked me to stamp it 'For C.P.H.' on the bottom. Who's C.P.H.? You went pale. You go pale often?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_humble_pie`): the giant pie tin Barty hides in. Ch4: makes a giant cake tin for Pickaxe, same customer service, larger breathing holes. Ch7: is commissioned to make the gilt roll-call bell for the Convention and is asked, again, to stamp "C.P.H." on it.

#### Gamaliel Grange · `chr_gamaliel`
**Job:** Harvest Fair announcer · **Voice:** megaphone, superlatives, no off switch · **First appears:** `ch2_humble_pie`
**Hook:** Introduces everything as "the most astonishing spectacle in the valley", including the privies.
- **Greeting:** "Step up, step up, to the most astonishing *you* in the valley!"
- **High honor:** "Ladies and gentlemen, the most astonishingly decent man at this fair! He gave a child his prize goose!"
- **Low honor:** "Ladies and gentlemen, watch your purses! The most astonishing scoundrel in the valley is among us! That one!"
- **Arc:** Ch2 (`ch2_humble_pie`): announces the bake-off and Barty's pie as "a regional pie of astonishing size". Ch7: hired to announce the Exposition's engine parade; announces the engine through the wall as "unscheduled, but astonishing".

#### Astrid Sollie · `chr_astrid`
**Job:** shooting-gallery operator · **Voice:** flat, Scandinavian, impressed by nothing · **First appears:** `ch2_humble_pie`
**Hook:** Every target in her gallery is rigged slightly. She respects anyone who wins anyway, which happens once a year.
- **Greeting:** "Five shots, two cents. Prize is a goose. Nobody wins the goose."
- **High honor:** "You won the goose and gave it to the little Ashdown girl. Next year I rig it worse, for everyone except you."
- **Low honor:** "No more shots. Go. The goose is frightened of you."
- **Cover:** "You fired on the exhale. All five. Elbow down. Somebody very expensive taught you that." `[COVER -5 if gang in earshot; FOCUS line from Fontcourt plays if used] {prompt}`
- **Arc:** Ch2: fairground shooting minigame (a goose; Cover +2 if Cash misses on purpose in front of Lettie). Ch5: is running a gallery at Last Resort; the goose has a successor.

#### Hamlin Valance · `chr_hamlin`
**Job:** fair strongman · **Voice:** booming, tearful, emotionally fluent · **First appears:** `ch2_humble_pie`
**Hook:** Lifts anvils while talking openly about his feelings. Everyone in the valley knows about his father.
- **Greeting:** "*(lifting an anvil)* I'm fine. I'm fine. *(sets it down)* I'm not fine. How are you?"
- **High honor:** "You listened to the whole thing about my father. Arm wrestle? I'll let you win. That's growth."
- **Low honor:** "You've got a hard heart, friend. I can lift a lot of things. Not that."
- **Arc:** Ch2: arm-wrestling minigame. Ch2 (`ch2_orchard_fire`): turns up at Applejack in the night with a wagon to carry the wounded and cries the whole way. Epilogue: runs a boxing school where the first lesson is crying.

#### Zinnia Marsh · `chr_zinnia`
**Job:** fortune teller, Harvest Fair · **Voice:** hushed, specific, embarrassed by accuracy · **First appears:** `ch2_humble_pie`
**Hook:** Her fortunes are real and awkwardly specific. She charges extra *not* to tell you.
- **Greeting:** "Cross my palm. Two cents to hear it. Five cents for me to keep it to myself."
- **High honor:** "I see a long table. Lots of chairs. One empty. They'll keep it for you. That's all I'll say for free."
- **Low honor:** "I see a cell. A nice one. Sorry. Five cents."
- **Cover:** "I see a large house. Ninety-six rooms. You're in none of them. *(beat)* That'll be five cents. Your friend heard. Ten." `[COVER -5 if gang in earshot unless Cash pays the extra five cents] {prompt}`
- **Arc:** Ch2: optional fortune (pay to keep it quiet: Cover protected). Ch5: her tent is at Last Resort; the fortune is "a bank, a bad day, a long ride". She refunds him. Ch7: "A roll call. You'll say a word. I'm not telling you which. That's free."

#### Tillie Dandridge · `chr_tillie`
**Job:** candied-apple seller · **Voice:** sugar-sweet, ferociously competitive · **First appears:** `ch2_humble_pie`
**Hook:** Grows, picks, dips and sells her own apples, and wages a cold war with the candy-floss stall.
- **Greeting:** "Candied apple? Better than floss. Floss is air. Air with ideas."
- **High honor:** "On the house! You told the floss man his floss was 'mostly theoretical'. I'll love you till I die."
- **Low honor:** "Two cents. Three cents. Leave. Four cents."
- **Cover:** "These are Harrowgate Russets. Only grow at the Hall. You said so before I did. You're the first customer who ever *named* an apple." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: food vendor. Ch2 (`ch2_orchard_fire`): her stock of russets is the only fruit that survives the fire; she gives it all to the gang's wagons as they flee.

#### Avis Hollyoak · `chr_avis`
**Job:** arm-wrestling champion of the Harvest Fair · **Voice:** genteel; sips tea while winning · **First appears:** `ch2_humble_pie`
**Hook:** Undefeated for nine years. Arm-wrestles with a cup of tea in her free hand. Has never spilled.
- **Greeting:** "Do sit. Milk? Right arm or left?"
- **High honor:** "You held on for forty seconds and apologised when you lost. Lovely boy. Have a biscuit."
- **Low honor:** "I'll take it slowly. I want you to remember it."
- **Cover:** *(if Cash also holds a teacup during the match, a Habit Check)* "Saucer *under* the cup while you wrestle. Your mother raised you right, whoever she is." `[HABIT CHECK: saucer / mug grip | -2]`
- **Arc:** Ch2: arm-wrestling (the hardest of the fair's three). Ch7: is the Exposition's women's champion and beats Coldwell's second-in-command in a sideshow, which delights the Velvet Hand.

#### Aengus Coyne · `chr_aengus`
**Job:** tethered-balloon ride operator · **Voice:** wind-burned, salesman, slightly shifty · **First appears:** `ch2_humble_pie`
**Hook:** Takes fairgoers thirty metres up in a tethered balloon for a nickel. Has sold his old tethering ropes, by the mile, to "some very polite fellas in bowlers".
- **Greeting:** "Up she goes! Nickel a ride! See the whole valley! See the Hall! Everybody wants to see the Hall."
- **High honor:** "Free ride. From up there you'll see where the bowler gents have parked their wagons. Thought you'd want to know."
- **Low honor:** "No rides. I don't take up men who look like they'd cut the rope."
- **Cover:** *(at the top, if a gang member rides along)* "There's the Hall. Ninety-six rooms. And there, on the lawn, look: someone's laid out a gentleman's riding clothes. On the grass. In a neat row. Who does that?" `[COVER -2 if gang in earshot; Grisewood has laid out the young master's things "in several places"]`
- **Arc:** Ch2: a view-point activity that reveals map markers (Plunkett wagons, Ironside patrols). Ch4: his ropes reappear in the Lasso Brigade's snow-camp at Pickaxe, stamped "COYNE". Ch7: the agency hires his balloon for a theme ("Up, Up and Home").

#### Nanette Grubb · `chr_nanette`
**Job:** proprietor, Grubb's Dry Goods & Notions · **Voice:** haggler, heart of gold · **First appears:** Ch2 free roam
**Hook:** Every price is a negotiation, including the price of saying hello. She enjoys losing to people who haggle well.
- **Greeting:** "Hello's a penny. I'll take a ha'penny. Fine, it's free. What do you want?"
- **High honor:** "I'll knock a quarter off. Don't argue. I'll knock another quarter off if you argue. Argue."
- **Low honor:** "Prices just went up. They're climbing as I speak. Look at them go."
- **Cover:** "You don't haggle. You just... pay. With a face like you're doing the shop a kindness. Only one kind of man pays like that and it's not the kind that robs coaches." `[COVER -5 if gang in earshot; Virgil, if present, is furious] {prompt}`
- **Arc:** Ch2: general store. A haggling minigame: Cash is bad at it (he offers more). Pip, if along, takes over and wins; Pip's haggling tutorial gives Cover +2 ("roughing it").

#### Eldred Toft · `chr_eldred`
**Job:** postmaster of Humble Pie · **Voice:** stately, discreet, fond · **First appears:** Ch2 free roam
**Hook:** Every Tuesday for six years, Mrs. Honoria Harrowgate has come into his office in person to post a letter to "Master Cornelius, c/o Any Post Office". He weighs each one as though it were a crown.
- **Greeting:** "Post office. Stamps, parcels, and discretion. The discretion's free."
- **High honor:** "Mrs. Harrowgate asked me, last Tuesday, whether I thought her letters ever got anywhere. I said yes, madam. I don't know why. You've a face that makes me want to have been right."
- **Low honor:** "Nothing for you. And if there were, I'd be very slow about it."
- **Cover:** "She signs them 'Mama'. Not 'Mother'. Mama. With a little horse drawn after it, every time. A circus horse, rearing." *(Cash goes still.)* "...You've gone a colour." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_below_stairs`): if `mother_forewarned` is set, Honoria's next letter, posted here, is the shortest she's ever written: "SO. —Mama". Eldred remarks on it. Ch6: forwards a letter to Crawdad Landing marked "PLEASE ACTUALLY DELIVER". Ch7: attends the roll call in Honoria's party, by her invitation, and weeps into his postal ledger.

#### Fulbert Dalloway-Pike · `chr_fulbert`
**Job:** junior clerk under district agent Kester Pollard, H.T. office, Humble Pie · **Voice:** nervous, scrupulous, damp · **First appears:** `ch2_a_civic_donation` (cutscene, background)
**Hook:** Was in the room, holding the inkwell for Mr. Pollard, when the "civic donation" changed hands. Has not slept properly since.
- **Greeting:** "H.T. Humble Pie office. Timetables, freight, and... nothing else happens here. Nothing."
- **High honor:** "You seem like an honest sort. Can I tell you something about a cheque? No. No, I can't. Can I? No."
- **Low honor:** "The company office is closed. To you. For ever. Please go. I've got a bell."
- **Arc:** Ch2 (`ch2_a_civic_donation`): background in the cutscene, holding the inkwell. Ch3: writes an anonymous letter to the *Terminus Clarion*, which the *Clarion* (H.T.-owned) prints as a crossword. Ch6 (`ch6_bligh`): his carbon copy of the donation receipt is a supporting document for the Marshal, if Cash finds him (optional errand back in the valley: *new flag* `dalloway_receipt`). Ch7: testifies, damply.

#### Junius Ambler · `chr_junius`
**Job:** rector of All Souls-in-the-Orchard, Humble Pie · **Voice:** mild, Latin-loving, wistful · **First appears:** Ch2 free roam
**Hook:** Was curate to the Harrowgate family chaplain for ten years and prepared young Cornelius for confirmation. The boy asked questions about the Latin that he still can't answer.
- **Greeting:** "Pax vobiscum. That means 'peace be with you'. Mostly it means 'please don't rob the poor box'."
- **High honor:** "You put a dollar in the poor box and took nothing out. In this valley that's practically a miracle. I'll write to the bishop."
- **Low honor:** "Pax vobiscum. Ite. That one means 'go'."
- **Cover:** "*Ite, missa est* — and you said '*Deo gratias*' under your breath, with the long *a*. The confirmation class of '76 said it that way. I *taught* it that way." `[HABIT CHECK: answer the response / stay silent | -5 if Pratt present, else -2]`
- **Arc:** Ch2: Latin Habit Checks around the church (Pratt bait). Ch2 (`ch2_orchard_fire`): rings the bell for Applejack and leads the bucket line. Ch5: his letter to Nanny Oakes ("he still says the long *a*") is how Plunkett knows to send the nanny (`ch5_nanny`).

#### Marjorie Pell · `chr_marjorie`
**Job:** cook at the Second Helping Inn (for landlady Maudie Harker) · **Voice:** generous, scolding, maternal · **First appears:** Ch2 free roam
**Hook:** Every plate at the Second Helping comes with a second helping, whether you want it or not. Refusing is the only rude thing you can do in Humble Pie.
- **Greeting:** "Maudie does the rooms. I do the suppers. Second supper's included. Don't argue."
- **High honor:** "I've told Maudie to give you the good mattress. And here's a third helping. Don't tell the others."
- **Low honor:** "No second helping for you. Maudie's charging you double, and I'm not arguing with her. You'll feel it."
- **Cover:** "Plunkett gentlemen have taken my whole top floor. They're very tidy. They've put a gentleman's evening dress out on the bed in number four 'in case he drops by'. It's about your size, dear." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: inn (sleep, save, bath). The agency rents room four for the whole chapter; entering it is a Courtesy-style trap (a mini Plunketting scene, no Courtesy wake). Ch3: room four is still kept, "paid to Christmas".

#### Corentin Duvernay · `chr_corentin`
**Job:** dancing master, Humble Pie Academy of Deportment · **Voice:** French, wounded, theatrical, counting · **First appears:** Ch2 free roam
**Hook:** Taught the young master to dance for twelve years. Now teaches farmers' daughters the quadrille in a room above the feed store, and grieves.
- **Greeting:** "*Un, deux, trois.* Ah. A customer. Do you dance? You *stand* like you dance."
- **High honor:** "*Monsieur*, you carried Madame Bole's shopping and did not drop the eggs. This is a kind of dancing. I approve."
- **Low honor:** "*Non.* Your feet are lying. Your face is lying. Out."
- **Cover:** "*(very quietly, not looking at him)* The left foot is still late on the turn, young master. I told you in 1879. I am telling you again. Do not look at me. Your friends are watching." `[COVER -10 if gang in earshot and Cash answers in French; 0 if he says nothing] {prompt}`
- **Arc:** Ch2: optional dance-lesson activity that improves the `ch2_harvest_ball` dance minigame (fewer missed steps) at the cost of Cover -2 per lesson if anyone sees him go in. Ch3 (`ch3_splinter`): the log-rolling waltz step is his; a letter from him arrives at Sawdust Hollow: "I heard. The left foot was on time. Bravo." Ch4 (`ch4_mabels_wedding`): Mabel has hired him to choreograph the first dance. Epilogue: dances with Honoria at the picnic.

#### Konstantin Albrecht · `chr_konstantin`
**Job:** retired composer · **Voice:** grumpy, Germanic, wronged · **First appears:** Ch2 free roam
**Hook:** Wrote *The Harrowgate Quadrille* for the heir's christening in 1863. The catalogue sells it for ten cents. He receives nothing. He has opinions about this, and about everyone who hums it.
- **Greeting:** "If you hum anything near me, I will hit you with this cane. It is not personal. It is the catalogue."
- **High honor:** "You did not hum. Thank you. Sit. I will play you something I wrote that nobody has stolen yet."
- **Low honor:** "I hear you are an outlaw. You have stolen my song too, I suppose. Everyone has."
- **Cover:** "You hummed it in the original key. D major. The catalogue prints it in C for amateurs. Only one person ever heard the original, and he was in a font, screaming." `[COVER -5 if gang in earshot; triggered by Cash's nervous-hum Habit Check] {prompt}`
- **Arc:** Ch2: the hum. Ch3: Cash can write to the catalogue company on his behalf (a letter-writing choice: sign it "C. Calloway" or "C. P. Harrowgate IV"; the second gets the royalties paid and costs Cover -5 if anyone sees the letter). Ch7: if the royalties are paid, he conducts the Quadrille at the Convention himself, in D.

#### Violet Ashdown · `chr_violet`
**Job:** farm girl, age 8 · **Voice:** solemn, romantic, determined · **First appears:** Ch2 free roam
**Hook:** Intends to marry the missing heir. Keeps a portrait of him (aged twelve) cut from the *Clarion* under her pillow.
- **Greeting:** "I'm going to marry Cornelius Harrowgate. He's lost. When he's found I'll be ready."
- **High honor:** "You won me the goose. I've named her Cornelia. I'll show her to my husband."
- **Low honor:** "My husband's going to be rich and you'll be sorry."
- **Cover:** "*(holding up the clipping beside his face)* ...You've got his nose. You've got his nose *exactly*. Are you his *uncle*?" `[COVER -5 if gang in earshot; the clipping is a portrait, so a gang member seeing it side by side is -10] {prompt}`
- **Arc:** Ch2: ambient and the goose. Ch7: travels to Grand Terminus with her father to see the heir; if Cash is seated, she sees him and says, with withering disappointment, "Oh. It's *you*." Epilogue: has moved on to Barty Finch.

#### Murray Corrie · `chr_murray`
**Job:** editor, the *Humble Pie Correction* · **Voice:** scrupulous, apologetic, ink-stained · **First appears:** Ch2 free roam
**Hook:** The town paper prints nothing but corrections of last week's paper. Last week's paper was also corrections.
- **Greeting:** "Correction: good morning. I said good afternoon. It's morning. Apologies."
- **High honor:** "We printed that an outlaw robbed the Hall. Correction: an outlaw *returned* the servants' wage box. We regret the error."
- **Low honor:** "Correction: you are not 'a gentleman of the road'. You are just a man on the road. We regret the gentleman."
- **Arc:** Ch2 (`ch2_harvest_ball`): if the servants' wage box was left (honor +5), the *Correction* prints it. Ch5 onward: every *Clarion* story about the gang is corrected in the *Correction* the following week, often accurately. Epilogue: prints CORRECTION: HE WAS HERE ALL ALONG.

#### Rosetta Chalke · `chr_rosetta`
**Job:** country doctor · **Voice:** brisk, unshockable, fond · **First appears:** Ch2 free roam
**Hook:** Was the Hall's physician for twenty years. Set the young master's broken arm when he was ten and fell out of the cedar trying to reach a kite. She remembers the arm better than the boy.
- **Greeting:** "Sit. Show me where it hurts. Don't be brave, it slows me down."
- **High honor:** "No charge. You brought that boy in yourself and held his hand while I set it. The arm will heal. So will he."
- **Low honor:** "Full price. And I'll use the cold instruments."
- **Cover:** "*(examining his forearm)* There's an old break here. Clean set. Ten years old when it happened, I'd say. I know that set. I did that set." `[COVER -10 if gang in earshot; only if Cash is treated in front of a gang member] {prompt}`
- **Arc:** Ch2: doctor (health items). Ch2 (`ch2_orchard_fire`): rides out to Applejack in the night and treats Deacon first; she is the reason he survives to Splinter. She says nothing about the arm in front of the gang, and Dee sees her not say it.

#### Micajah Fairhurst · `chr_micajah`
**Job:** town constable, Humble Pie · **Voice:** apologetic arrests · **First appears:** Ch2 free roam
**Hook:** Apologises before every arrest, during it, and after. Clearances are excellent; people feel bad for him.
- **Greeting:** "Afternoon. Sorry. Didn't mean to startle you. Constable. Sorry."
- **High honor:** "I'm meant to watch you. I'm sorry. I've been watching you be decent. It's very confusing for the report."
- **Low honor:** "I'm going to have to ask you to come with me. I'm so sorry. Please. Please come."
- **Arc:** Ch2: the valley's systemic lawman (wanted-level responses are apologies first, then whistles). Ch2 (`ch2_a_civic_donation`): is overruled by Ironside in his own district and is not sorry about the complaint he files.

#### Cressida Wolsey-Pargeter · `chr_cressida`
**Job:** society hostess and matchmaker · **Voice:** relentless, delighted, tiara-level · **First appears:** Ch2 free roam (and the Ball)
**Hook:** Has been trying to marry off Cornelius Harrowgate since he was fourteen. The heir's disappearance has not slowed her; she has simply widened the field to "anyone who looks like him".
- **Greeting:** "You, young man. You're tall. Are you married? Never mind, I have a list."
- **High honor:** "I've moved you up the list. You helped Lady Pennywhistle's pug out of a ha-ha. Character, my dear, is so rare in a man with that jaw."
- **Low honor:** "You're off the list. I'm putting you on a different list."
- **Cover:** "Turn your head. To the left. Now smile. No, the *sad* smile. ...Good heavens. I had you seated next to the Ashbury girl in 1884." `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_harvest_ball`): a named suspicion NPC; she will try to introduce "the waiter" to three young ladies, one of whom is Clementine. Ch4: sends Clementine a letter: "Have you considered *him*?" Ch7: seats herself at the Convention next to Mrs. Marchbanks and redraws the seating chart around the heir; the two women become allies.

#### Judah Thorley · `chr_judah`
**Job:** gun engraver and gunsmith, Thorley & Daughter · **Voice:** quiet, magnifying-glass, perfectionist · **First appears:** after `ch2_harvest_ball`
**Hook:** Engraved half the guns in the Harrowgate armoury thirty years ago. Unlocks engraving upgrades in Buttermilk Valley, and recognises his own work.
- **Greeting:** "Engraving, chasing, inlay. Bring me something worth the trouble."
- **High honor:** "I'll do the inlay for the cost of the silver. You've kept the barrel clean. A man who cleans his barrel respects the next man."
- **Low honor:** "I don't put pretty pictures on murder. Try Churnwood. They'll do anything there."
- **Cover:** *(on the heirloom rifle from the Ball)* "That's my scrollwork. 1861. The winged train's been taken off the stock plate, but the acanthus is mine. I'd know it in the dark. Where did you get it?" `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_harvest_ball` reward): the engraving-upgrade vendor (systems: engraving tree, inlays, grips). The rifle's provenance is a Cover prompt the first time. Ch7: has a stall at the Exposition's arms hall next to the Grand Terminus master gunsmith; they argue about acanthus.

#### Calista Dimmock · `chr_calista`
**Job:** reigning Harvest Queen · **Voice:** gracious, practised, wistful · **First appears:** `ch2_humble_pie`
**Hook:** At nine she was promised the first dance with the Harrowgate heir at the Harvest Ball. He ran away the year she came of age. She has been Harvest Queen every year since, waiting.
- **Greeting:** "Good day. I'm the Harvest Queen. It's mostly waving."
- **High honor:** "You danced with old Mrs. Bole at the fair. She'll talk about it till Christmas. That was kind."
- **Low honor:** "The Queen doesn't speak to the likes of you. *(beat)* That's in the rules. I didn't write them."
- **Cover:** "I was promised a dance. In 1887. He never came. I'm not bitter. You hold your arm out exactly the way he would have. *(beat)* I'm a little bitter." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_harvest_ball`): she is the young lady the dowager tries to push him toward; a dance choice: dance with her (Cover -5 if Pratt is watching; honor +2), decline gracefully, or hand her to Pip, who bows perfectly and is a sensation (Cover -2 later when Pip copies it at camp). Epilogue: is crowned, finally, by Cash or by the Chairman's representative, and chooses to abdicate.

#### Lady Melisande Thistlewood-Gant · `chr_melisande`
**Job:** dowager, neighbour, dancer · **Voice:** booming, grabby, ninety, unstoppable · **First appears:** `ch2_harvest_ball`
**Hook:** Lady Pennywhistle's oldest rival for any available dance partner, and always one step slower. She danced with his grandfather, his father, and him (aged seven). She is working through the generations.
- **Greeting:** "You. Waiter. You'll do. Hold me like you mean it, I bruise like a peach."
- **High honor:** "A gentleman. In this day and age. Where's your mother, young man? I'd like to congratulate her."
- **Low honor:** "You dance like a Pennywhistle. Go and dance with one. You deserve each other."
- **Cover:** "*(mid-dance)* You lead from the shoulder. The Harrowgate men all lead from the shoulder. Your grandfather nearly put mine out in '41." `[COVER -5 if a gang member is serving within earshot; only if Cash dances with her] {prompt}`
- **Arc:** Ch2 (`ch2_harvest_ball`): arrives at the waiter a beat after Lady Pennywhistle has claimed him, and waits, glaring, for the next dance; if Cash escapes before it, she tells the room he was "the best one". Optional ambient dance partner in free-roam society events. Ch7: at the Convention in a wheeled chair pushed by two nephews; at roll call, before the heir answers, she is heard to say loudly, "Lead from the shoulder, boy."

### Harrowgate Hall: Below Stairs

The Hall's household runs on Grisewood (butler) and Mrs. Abernethy (housekeeper), both canon and not
redefined here. Everyone below stairs has a version of the same problem: they loved the boy, they
would know him anywhere, and it would be unforgivably rude to say so.

#### Hyacinth "Mrs. B." Brough · `chr_hyacinth`
**Job:** pastry cook, Harrowgate Hall (under Mrs. Bridie Coyle) · **Voice:** floury, motherly, ferocious · **First appears:** `ch2_humble_pie`
**Hook:** Has made the Hall's pastry for thirty-one years. Made the young master's nursery suppers on Mrs. Coyle's nights off, including the boiled egg with toast "soldiers" he demanded until he was nineteen.
- **Greeting:** "Out of my kitchen. Unless you're hungry. Then sit, and *then* out of my kitchen."
- **High honor:** "*(sliding a plate)* Egg and soldiers. Don't ask why. I've a feeling about you."
- **Low honor:** "Nothing for you. Not even the burnt bits. The burnt bits go to the dogs and the dogs have standards."
- **Cover:** "*(in the crowd at the bake-off, watching Dee's lattice go on, not looking at Cash)* No nutmeg. Lattice. Somebody told her. Somebody who sat in my kitchen eating the trimmings for fifteen years." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_humble_pie`): a spectator (Hall staff may not enter); she claps for Dee one beat before anyone else. Ch2 (`ch2_below_stairs`): if met in the kitchen at night, she feeds him in silence, then hits him with a spoon, then hugs him. Ch2 (`ch2_harvest_ball`): works the pastry end of Mrs. Coyle's kitchen while the gang cater, and slides Dee the good rolling pin. Dee recognises a fellow professional; Mrs. B. recognises Dee's soup spoon grip as Grand Terminus hotel training. They never speak of it.


#### Medard Stainforth · `chr_medard`
**Job:** under-butler · **Voice:** anxious, eager, whispering protocol · **First appears:** `ch2_below_stairs`
**Hook:** Joined the Hall the year after the young master left. Has heard about him every day for six years and has never met him. Would give anything to.
- **Greeting:** "Good evening. Are you expected? Nobody's expected. Mr. Grisewood expects *everyone*. It's exhausting."
- **High honor:** "Mr. Grisewood says the young master was kind to the staff. I hope he's like you. I hope he's exactly like you."
- **Low honor:** "Tradesmen's entrance is round the back. Further round. Keep going. That's the river."
- **Cover:** "Mr. Grisewood has just laid out a set of riding things on the servants' stair, and the scullery table, and the boot room. He said they were for 'whoever needs them'. He looked at you. Why did he look at you?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_below_stairs`): the servant Cash must sneak past on the way to Grisewood. Ch2 (`ch2_harvest_ball`): realises who the waiter is mid-Ball and has to sit down on a tray of meringues. Ch7: comes to Grand Terminus with Grisewood; when Cash answers "Present", he is the only one in the gallery who applauds, alone, and doesn't stop.

#### Huldah Marlow · `chr_huldah`
**Job:** scullery maid · **Voice:** quick, cheeky, chapped hands · **First appears:** `ch2_humble_pie` (comes to collect the new kitchen hires)
**Hook:** Twenty, sharp, and the only person below stairs who never knew the young master and doesn't care. She thinks the caterers from Applejack are the most interesting people she's ever met.
- **Greeting:** "You with the new lot? Good. Grab a pot. They don't scrub themselves, whatever the gentry think."
- **High honor:** "I've hidden a cold chicken for your lot in the ice house. Don't say I never."
- **Low honor:** "I'll tell Mrs. B. you've been at the cream. You haven't. I'll tell her anyway."
- **Cover:** "Here, you knew where the scullery tap was. In the dark. The tap that sticks. You gave it the knock. Who taught you the knock?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_harvest_ball`): the gang's inside contact among the staff (befriends Pip). Ch2 (`ch2_orchard_fire`): hears about the fire and walks four kilometres in the night with bandages from the Hall linen press. Ch6: has left service and turns up at Crawdad Landing asking if the Particulars are hiring. Epilogue, People's Line: a conductor.

#### Elihu Fernleigh · `chr_elihu`
**Job:** keeper of the Hall glasshouses and orangery (answers to old Septimus Rowe) · **Voice:** horticultural, Latin plant names, gruff · **First appears:** `ch2_casing_the_hall`
**Hook:** Has kept the Hall's glasshouses for forty years and speaks to people in the binomial names of plants. Considers the gang's spyglasses on the park wall "an infestation".
- **Greeting:** "*Taraxacum officinale.* Dandelion. That's what you look like, standing on my lawn."
- **High honor:** "*Rosa* 'Harrowgate Blush'. Bred it myself. Take a cutting. You've got a gardener's patience. I've seen you wait."
- **Low honor:** "*Urtica dioica.* Stinging nettle. Mind where you stand."
- **Cover:** "You stepped over the *Buxus* edging without looking. Nobody steps over the box without looking unless they've tripped on it as a boy. Repeatedly." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_casing_the_hall`): one of the hazards along the park wall. Pratt hears the Latin and tries to answer it ("*Dandelio vamoosicus*"); Cash's urge to correct is a Habit Check. Epilogue: sends a cutting of Harrowgate Blush to the People's Line station at Thorne's Crossing, where it climbs the water tank.

#### Jem Harker · `chr_jem`
**Job:** keeper of the south gate lodge, Harrowgate Hall, 61 · **Voice:** slow, squinting, nearly · **First appears:** `ch2_casing_the_hall`
**Hook:** Opened the south gate for the young master's pony every morning for twelve years and taught him to climb the cedar by the lodge. Nearly recognises Cash on the road past the park wall and, by luck, doesn't. (Not the gardener's boy: that is Fennimore Quill.)
- **Greeting:** "Afternoon. Don't I... no. No, I don't. Afternoon."
- **High honor:** "You've got a kind face. Kinder than it was. ...What? I don't know why I said that."
- **Low honor:** "Get off the wall. Master Cornelius used to sit on that wall. *(squints)* Get off it anyway."
- **Cover:** "That's how he sat. One leg over, heel tapping. Master Cornelius. Sat just like that, waiting for his father's carriage. *(squints harder)* ...Nah. Too scruffy." `[COVER -5 if gang in earshot; +2 decoy if Cash scratches himself vigorously] {prompt}`
- **Arc:** Ch2 (`ch2_casing_the_hall`): the near-recognition. Ch2 (`ch2_harvest_ball`): realises halfway through the fireworks, says "Oh!" out loud, and is shushed by Grisewood. Ch7: has a place in the Hall's party in the gallery; brings a cedar cone.

#### Joel Bramwell · `chr_joel`
**Job:** head groom, Harrowgate stables · **Voice:** horse-quiet, devoted, Biscuit's first friend · **First appears:** `ch2_casing_the_hall`
**Hook:** Foaled *Harrowgate's Imperial Consequence* in a snowstorm in 1885 and has not stopped missing her. He whistles a particular two notes at the gate every evening, out of habit.
- **Greeting:** "Stables are private. Unless you're a horse. Are you a horse?"
- **High honor:** "That's a well-kept mare you ride. Under all that mud. You've done right by her. *(quietly)* Thank you."
- **Low honor:** "Keep your animal away from my yard. I can tell a horse that's been kicked."
- **Cover:** *(the two-note whistle; if Biscuit is in earshot she whinnies and trots to him)* "...Hello, darling. Hello, my girl. *(looking up at Cash, eyes wet)* I'd know her in the dark." `[COVER -10 if gang in earshot; Hob, if present, says "She's never come to anybody like that. Not even me."] {prompt}`
- **Arc:** Ch2 (`ch2_casing_the_hall`): the whistle is the Cover hazard on the park-wall scout. Ch2 (`ch2_the_stud_book`): writes to the Widow Fairweather confirming Imperial Consequence's line, which is why the stud book page exists. Ch2 (`ch2_harvest_ball`): leaves the stable gate open and the landau unharnessed-but-ready, on purpose. Epilogue: visits the foal from `ch2_the_stud_book` and declares it "a credit to the family", meaning both of them.

#### Robin Teasdale · `chr_robin`
**Job:** stable lad · **Voice:** fast, horse-proud, gossip · **First appears:** Ch2 free roam
**Hook:** Has heard the legend of the gold mare from Joel so many times he thinks she was a unicorn.
- **Greeting:** "Is that a gold horse under that mud? No. Couldn't be. Gold horses are a story."
- **High honor:** "I've seen how you water her. Before yourself. Mr. Bramwell says only the good ones do that."
- **Low honor:** "Don't come round the yard. Mr. Bramwell's got a pitchfork and a memory."
- **Arc:** Ch2: rumour-spreader (feeds the "golden horse" running thread). Ch2 (`ch2_harvest_ball`): holds the landau horses while Nell steals the landau, because Nell asks nicely and he's in love with her driving. Ch3: runs off to Splinter to learn to drive a log train; Nell, if asked, takes him on as a stoker for one night.

#### Gaius Strutt · `chr_gaius`
**Job:** gamekeeper · **Voice:** terse, outdoorsy, a little proud · **First appears:** Ch2 free roam
**Hook:** Taught the young master to shoot a rifle at eight, at targets painted like board members. Has kept the painted targets.
- **Greeting:** "Private woods. Unless you're poaching. Then they're very private."
- **High honor:** "You shot that fox clean and left the pheasants. A gentleman's choice. Or a poacher's with good sense."
- **Low honor:** "You've been in my coverts. I've got your boot print. I've got everybody's boot print."
- **Cover:** "You lead the bird by a hand and a half. I taught one boy that. One. *(beat)* He shot my hat off at nine. Never apologised. You look like a man who never apologised for a hat." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: hunting activity in the Hall woods (pheasants; a legendary stag). Ch2 (`ch2_harvest_ball`): the painted targets are in the armoury next to the heirloom rifle; one is labelled "MR. BRASSINGTON (MOVING)". Ch7: is at the Convention as one of the Hall's party, and stands very still behind Coldwell during the duel, with a hand in his coat.

#### Malachi Spurr · `chr_malachi`
**Job:** coachman · **Voice:** pompous, horsy, wounded · **First appears:** `ch2_harvest_ball`
**Hook:** His beloved landau is the one Nell steals in the getaway. He has never got over the way she drove it: "Better than me. *Better.*"
- **Greeting:** "If you've come about the landau, I don't want to talk about it."
- **High honor:** "The landau came back. Clean. Someone had waxed the wheels. A man appreciates a waxed wheel."
- **Low honor:** "If I ever see that driver of yours I'll challenge her. To a race. I'll lose. I'll still challenge her."
- **Arc:** Ch2 (`ch2_harvest_ball`): the getaway. If the gang returns the landau (*new flag* `landau_returned`, honor +2), he softens. Ch7: drives Honoria's carriage to the Palace of Progress and, if Nell is driving the engine through the wall, stands up on his box and cheers.

#### Ruhamah Annable · `chr_ruhamah`
**Job:** head laundress · **Voice:** steam, starch, verdicts · **First appears:** Ch2 free roam
**Hook:** Has laundered every Harrowgate shirt for twenty-five years and could identify any member of the family by a collar. She has a ghastly instinct for monograms.
- **Greeting:** "Mind the coppers. And the steam. And your manners."
- **High honor:** "Here, your shirt's torn. Give it. I'll have it back by dawn. Don't tell Mrs. Abernethy I do outside work."
- **Low honor:** "Not touching that shirt. I don't wash crimes."
- **Cover:** "This collar's had a crest unpicked from it. Badly. Our crest. I stitched that crest. I'd know my own stitches on the moon." `[COVER -10 if gang in earshot; only if Cash gives her his shirt] {prompt}`
- **Arc:** Ch2: optional laundry service (removes Scrubbed? No: she makes him *cleaner*; Scrubbed +1 day; a trap for careless players). Ch2 (`ch2_harvest_ball`): she is the reason the waiter's borrowed coat fits: she took it in by eye.

#### Lily Gosford · `chr_lily`
**Job:** housemaid · **Voice:** dreamy, sighs, feather duster · **First appears:** `ch2_below_stairs`
**Hook:** Dusts the gallery's portrait of the young master aged twelve every morning and has fallen slightly in love with it.
- **Greeting:** "Oh! I didn't hear you. I was dusting. I'm always dusting."
- **High honor:** "You held the door for me with a tray. Nobody holds the door. Except in the portrait, he's holding a door. It's a painted door."
- **Low honor:** "I'll scream. I'm very good at it. I practise on the mice."
- **Cover:** "*(looking from the portrait to Cash and back)* ...He'd be thirty now. He'd have a beard, maybe. He'd look tired. Like you. Exactly like you." `[COVER -10 if gang in earshot; only in the gallery during the Ball] {prompt}`
- **Arc:** Ch2 (`ch2_below_stairs`): Cash passes the portrait on the way out; Lily is asleep in a chair beside it, duster in hand. Ch2 (`ch2_harvest_ball`): her dusting round passes the gallery at a scripted time; the player can turn the portrait (as in `ch3_gilded_comet`) or distract her. Ch7: is engaged to Medard Stainforth.

#### Zeb Nunn · `chr_zeb`
**Job:** boot boy, age 14 · **Voice:** earnest, polish-stained · **First appears:** `ch2_below_stairs`
**Hook:** Has polished the young master's riding boots every Thursday for three years, in case he comes back. They are the shiniest boots in the Territory.
- **Greeting:** "Boots? I can do boots. I'm the best at boots. Ask anybody. Ask the boots."
- **High honor:** "I'll do yours for nothing. They're handmade. I've only ever done one pair of handmade. I'll do them proud."
- **Low honor:** "I'll do yours. I'll do them so they squeak."
- **Cover:** "Hold on. These were made on the same last as the young master's. Same maker's nail pattern. Mr. Grisewood! *Mr. Grisewood!*" `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_below_stairs`): his boot room is on the stealth route; the young master's boots stand polished by the door. Cash can take them (a Cover item: heirloom boots, better stamina, -2 Cover per day worn at camp). Ch2 (`ch2_harvest_ball`): if the boots were taken, Zeb tells Grisewood, who says, "Good."

#### Isaure Fauré · `chr_isaure`
**Job:** lady's maid to Mrs. Honoria Harrowgate · **Voice:** French, discreet, dry as a biscuit · **First appears:** `ch2_below_stairs`
**Hook:** Has dressed Mrs. Harrowgate for thirty years and is the only person alive who knows exactly why she married. Carries Honoria's letters to the Humble Pie post office when Honoria can't face it.
- **Greeting:** "*Monsieur.* You are in the wrong corridor. All of them are the wrong corridor for you."
- **High honor:** "Madame would like you. She would not say so. She would correct your posture, which is how she says so."
- **Low honor:** "*Non, monsieur.* Madame does not receive persons. Madame receives *people*."
- **Cover:** "*(in French, quietly)* She keeps your first pony's bridle in her dressing table. She takes it out on Tuesdays, when she writes. Don't make her keep doing it." `[COVER -10 if gang in earshot and Cash answers in French] {prompt}`
- **Arc:** Ch2 (`ch2_below_stairs`): if Cash chooses "tell her I'm well and to stop writing", Isaure is the one who carries the message, and reports back: "She laughed for the first time since June. Then she wrote you four letters." Ch7 (`ch7_mother`): opens the door. Epilogue: tells Cash, at the picnic, about the circus: "She rode standing up, *monsieur*. On two horses. You come by it honestly."

#### Gethin Ashcombe · `chr_gethin`
**Job:** first footman · **Voice:** immaculate, cold, competitive · **First appears:** `ch2_harvest_ball`
**Hook:** Six foot three, perfectly matched to the second footman, and the only member of staff who thinks the young master was spoiled. He's right, and it doesn't help him.
- **Greeting:** "Can I help you. That was not a question."
- **High honor:** "You carry a tray tolerably. For a temporary. I've seen worse. I've *trained* worse."
- **Low honor:** "If I see you near the silver again I shall call Mr. Grisewood. And then I shall call the constable. And then I shall call you a name."
- **Cover:** "You served from the left and cleared from the right. Temporaries never know that. *Who trained you?*" `[HABIT CHECK: serve correctly / serve from the wrong side | -2 if Gethin is in the room]`
- **Arc:** Ch2 (`ch2_harvest_ball`): background colour in the servery. He is busy despising Osborne Quale's posture and never looks properly at the temporaries, which is the only reason the gang get away with it. Ch7: has left service for the Velvet Hand, where his footwork is valued.

#### Artemas Pinch · `chr_artemas`
**Job:** librarian of Harrowgate Hall · **Voice:** whispered, precise, Latin-mad · **First appears:** `ch2_harvest_ball`
**Hook:** Keeps eleven thousand books, four of which have been read. The library's Latin inscriptions are his life's work and Pratt's ruin.
- **Greeting:** "*Sh.* Even if nobody's here. *Especially* if nobody's here."
- **High honor:** "You put the book back on the right shelf. In the right order. I'd like to adopt you."
- **Low honor:** "You're holding a first edition with jam on your hands. *Out.*"
- **Cover:** "*(as Pratt mistranslates the inscription over the fireplace)* No— *(sees Cash wince)* —you know what it says. You winced at the ablative. Nobody winces at the ablative." `[HABIT CHECK: correct Pratt / let it go | -5; the canon library Habit Check in ch2_harvest_ball]`
- **Arc:** Ch2 (`ch2_harvest_ball`): the library Habit Check. Ch2: the library has *Little Tom Trot, the Pony Who Ran Away* on the nursery shelf, with a child's signature inside: "C.P.H., mine". Taking it is a Cover item. Ch4: writes to Dr. Penhallow at Pickaxe: "He's alive and still winces." Which is why Penhallow is ready.

#### Simeon Clegg · `chr_simeon`
**Job:** clock-winder · **Voice:** ticking, punctual, obsessive · **First appears:** `ch2_below_stairs`
**Hook:** Winds the Hall's 140 clocks on a fixed round, and knows where every person in the house will be at any minute by which clock they're nearest.
- **Greeting:** "Eleven fourteen. You're early for eleven fifteen. Wait."
- **High honor:** "If you're going where I think you're going, the dogs will be at the east lodge at twenty past. You have four minutes. That's a gift."
- **Low honor:** "Every clock in this house will tell Mr. Grisewood where you've been. I set them to."
- **Arc:** Ch2 (`ch2_below_stairs`): optional ally who gives the stealth timing (a route with fewer guards). Ch2 (`ch2_harvest_ball`): the fireworks are timed to his clocks; if Cash talks to him first, he sets the strongroom clock four minutes slow, buying time.

#### Roderick Vail · `chr_roderick`
**Job:** estate steward (land agent) · **Voice:** smooth, clipboard, the Acting Chairman's man · **First appears:** Ch2 free roam
**Hook:** Runs the Hall's tenancies on Thaddeus's instructions. Is serving Much Obliged's tenants with "reorganisation" notices while Mrs. Harrowgate is kept busy with the Ball.
- **Greeting:** "Can I help? I'm afraid I can't. I can only *reorganise*."
- **High honor:** "You're well-liked in the village. I'll note it. It won't help them. But I'll note it."
- **Low honor:** "You're precisely the sort of person the reorganisation is for."
- **Cover:** "Mr. Thaddeus said to watch for a tall man with the family jaw. Everybody here has a jaw. I've been watching jaws for a month." `[COVER -2 if gang in earshot]`
- **Arc:** Ch2: serves notices to Much Obliged (see Jared Haddow). Optional heist: rob his strongbox of the notices (honor +5, *new flag* `notices_burned`); Winnie, if met later, says "Oh, good, I was going to." Ch6: his correspondence with Thaddeus is in the Ledger pages. Ch7: if `ledger_delivered`, Honoria dismisses him in person, and that's all she says.

#### Hannah Tregear · `chr_hannah`
**Job:** dairymaid · **Voice:** country-bright, cheerful, cream · **First appears:** Ch2 free roam
**Hook:** Runs the Hall dairy and sings to the cows. Thinks every stranger is a lost cowman and directs them to the wrong farm.
- **Greeting:** "Lost? Everybody's lost. You want the Haddows'. Third lane. No, fourth."
- **High honor:** "Have some cream. Straight from Clover. She likes you. She doesn't like anybody."
- **Low honor:** "Clover has kicked better men than you. Well. Not better. Taller."
- **Arc:** Ch2: provisions (cream, butter; stat boosts). Ch2 (`ch2_orchard_fire`): sends the dairy cart to Applejack at dawn for the wounded.

#### Festus Oakham · `chr_festus`
**Job:** boatman on the Ornamental Water · **Voice:** salty, inland, wistful · **First appears:** Ch2 free roam
**Hook:** Has rowed Harrowgate guests across a fourteen-acre ornamental lake for forty years and tells sea stories, though he has never seen the sea.
- **Greeting:** "Ahoy. Across or round? Round's longer. I recommend round."
- **High honor:** "You rowed back for that girl's hat. That's seamanship, that is. Real sea stuff."
- **Low honor:** "You'll swim."
- **Cover:** "You feather your oars like a boy I taught. He capsized me in '73. Laughed so hard he swallowed half the lake. You've got that laugh in you somewhere." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: rowing tutorial (introduces small boats ahead of `ch6_crawdad_landing`). Ch2 (`ch2_harvest_ball`): the gang's alternative escape across the lake, if the landau route is blocked.

#### Nahum Pargiter · `chr_nahum`
**Job:** night watchman, with three mastiffs · **Voice:** sleepy, slow, gentle · **First appears:** `ch2_below_stairs`
**Hook:** Patrols the Hall grounds at night with three enormous dogs who were puppies when the young master left, and who adore him anyway because their mother did.
- **Greeting:** "Who's there? *(the dogs wag)* ...Oh. Well, they like you. That's good enough for me. Who's there?"
- **High honor:** "The dogs have told me you're all right. The dogs know. I go by the dogs."
- **Low honor:** "*(the dogs growl)* I go by the dogs."
- **Cover:** "Look at them. They've never done that. Belly up for a stranger. All three. Their mother used to do that for one boy, and her name was Lady Bracken, and he named her." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_below_stairs`): the "dogs who know him"; stealth is easier because the dogs won't bark at Cash (Sergeant-style gag). Ch2 (`ch2_orchard_fire`): two of the mastiffs turn up at Applejack and help herd the panicking horses; nobody can explain it but Cash.

#### Zebedee Flint · `chr_zebedee`
**Job:** pyrotechnist hired for the Harvest Ball · **Voice:** gleeful, technical, singed · **First appears:** `ch2_harvest_ball`
**Hook:** Has done the Hall's Harvest Ball fireworks for twenty years. Is delighted to meet Goldie, who recognises in him a kindred spirit and a man with all ten fingers, for now.
- **Greeting:** "Don't smoke. Don't sneeze. Don't stand there. Lovely evening."
- **High honor:** "I'll add a rocket in your honour. Green. Green's for luck. Or copper salts. Same thing."
- **Low honor:** "Stand closer to the rack. Closer. Bit closer."
- **Cover:** "You said 'strontium' when the red ones went. Waiters don't say strontium. *Goldie* says strontium." `[COVER -5 if Goldie hears; she is thrilled] {prompt}`
- **Arc:** Ch2 (`ch2_harvest_ball`): the fireworks are the heist clock. Goldie can "help" him, adding a charge that opens the strongroom wall at the bang (alternative entry). Ch7: Goldie writes to him for advice before the Exposition wall; his reply is one word: "More."

#### Eugenia Brack · `chr_eugenia`
**Job:** society columnist, the *Terminus Clarion* · **Voice:** quick, purring, pencil-sharp · **First appears:** `ch2_harvest_ball`
**Hook:** Has written "IS THE HEIR DEAD, MAD, OR MERELY INDISPOSED? (PART 14)". Has come to the Ball to write Part 15.
- **Greeting:** "Eugenia Brack, *Clarion*. Quote? No? A face? You've given me a face."
- **High honor:** "I'll leave you out of the column. You told me the truth about the canapés. Nobody tells me the truth about canapés."
- **Low honor:** "You'll be in Thursday's. As a waiter with 'shifty eyes'. I'll be fair."
- **Cover:** "I covered the heir's eighteenth. He told me my hat was a crime against ostriches. You just looked at my hat the same way." `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_harvest_ball`): a named suspicion meter; the only threat who carries a notebook. Ch3: writes Part 15: "A WAITER WITH CHEEKBONES". Ch7: covers the roll call; her final column, in any ending, is called "MERELY INDISPOSED: AN APOLOGY".

### Much Obliged (the estate village)

#### Hedvig Strand · `chr_hedvig`
**Job:** retired governess, now village schoolmistress · **Voice:** crisp, impatient, secretly delighted · **First appears:** Ch2 free roam
**Hook:** Taught the young master arithmetic for six years and failed entirely. He could do bond yields at eleven and could not tell her what a nickel was worth. She has never forgiven herself.
- **Greeting:** "Hat. Off. Thank you. What's seven times eight? Don't count on your fingers. Everybody in this valley counts on their fingers."
- **High honor:** "You helped the little Lamb girl with her sums. You were wrong, but you were *kind*. One out of two."
- **Low honor:** "I've taught worse boys than you. Not many. Not recently."
- **Cover:** "*(holds out a nickel and a dime)* Which is worth more? *(beat)* ...Oh, for heaven's *sake*. Thirteen years. *Thirteen years* and still." `[COVER -5 if gang in earshot; if Cash answers correctly she bursts into tears, which is worse: -10] {prompt}`
- **Arc:** Ch2: the coin test. Ch5: Nanny Oakes stays with her on the way to the Scorch (`ch5_nanny`); the two old women compare notes on him for a night and arrive at a strategy. Epilogue: sends him a slate and a single coin of each denomination, labelled.

#### Jared Haddow · `chr_jared`
**Job:** tenant farmer · **Voice:** stubborn, low, proud · **First appears:** Ch2 free roam
**Hook:** His family has farmed the same Harrowgate tenancy for three generations. He has just received a "reorganisation" notice from the steward.
- **Greeting:** "Mind the gate. It's still my gate. For now."
- **High honor:** "You've been decent to us. More than the big house has lately. The old man would never have let this happen. *(spits)* The old man's dead."
- **Low honor:** "Get off my land. While it's mine. Which isn't long. Get off anyway."
- **Cover:** "Young master used to ride through here on a gold pony and give us apples from our own trees. Didn't know they were ours. Never knew. You've the look of a man who didn't know a lot of things." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: the notice (see Roderick Vail). If `notices_burned`, he is reprieved until Ch7. Ch7: if `ledger_delivered`, the notice is void. If not, the Haddows are tenants of an eastern speculator and the farm is renamed. In the Chairman ending (high honor), Cash visits and returns the apples.

#### Martha Haddow · `chr_martha`
**Job:** tenant farmer's wife, village midwife · **Voice:** practical, warm, final · **First appears:** Ch2 free roam
**Hook:** Has delivered half the babies in Much Obliged. Holds the whole village together, including her husband's temper.
- **Greeting:** "If you're selling something, I've got no money. If you're hungry, I've got bread. Which is it?"
- **High honor:** "Jared won't say thank you. I will. Thank you."
- **Low honor:** "There's nothing for you here. There's barely anything for us."
- **Arc:** Ch2: provisions. Ch2 (`ch2_orchard_fire`): delivers a foal by lamplight at Applejack in the middle of the fire, because someone has to; this is part of the chapter's straight beat.

#### Bernard Quaife · `chr_bernard`
**Job:** landlord, the Much Obliged (formerly the Harrowgate Arms) · **Voice:** jovial, careful, a publican's memory · **First appears:** Ch2 free roam
**Hook:** Renamed his pub when the Consolidation notices started coming. The old sign, with the winged locomotive, is in his cellar, face to the wall.
- **Greeting:** "Welcome to the Much Obliged. Ale's local, cider's local, opinions are local. Don't start any."
- **High honor:** "On the house. You stood a round for the Haddows and didn't make a speech about it. Speeches are extra here."
- **Low honor:** "Drink up and drink off."
- **Cover:** "The old sign's in my cellar. Come down and see it sometime. No? Most men want to. You're the first who went white." `[COVER -2 if gang in earshot]`
- **Arc:** Ch2: tavern (cards, rumour board). Ch7: rehangs the old sign in the Cousin or People's Line ending, saying "It's not their fault it's a nice sign."

#### Dinah Prynne · `chr_dinah`
**Job:** village shopkeeper and sub-postmistress · **Voice:** gossipy, kind, faintly sinister · **First appears:** Ch2 free roam
**Hook:** Sells everything the village needs and sees everything the village does. Keeps a jar of barley sugar under the counter that the young master used to steal from, and still refills it.
- **Greeting:** "Barley sugar? Help yourself. Everybody does. One person did more than everybody."
- **High honor:** "I've put you on the slate. Pay when you can. Pay when you're rich, if you like. *(looking hard at him)* Which you might be."
- **Low honor:** "Not on the slate. Cash only. That was a joke, dear, but also not."
- **Cover:** "You took two barley sugars and tucked one in your cheek and one in your hatband. There's one boy I ever knew did that." `[HABIT CHECK: two sweets / one sweet | -2]`
- **Arc:** Ch2: shop. Epilogue: the barley-sugar jar is on the counter of the People's Line refreshment car, gifted, labelled "C.P.H. — RESTOCKED".

#### Halvor Esk · `chr_halvor`
**Job:** village blacksmith · **Voice:** huge, gentle, metal-wise · **First appears:** Ch2 free roam
**Hook:** Shoes the Hall's horses and forges everything else. Talks to his anvil. Made the young master's first pair of spurs and, at the boy's request, left the rowels blunt "so they wouldn't hurt the pony".
- **Greeting:** "*(to the anvil)* We have a visitor. *(to Cash)* She says hello."
- **High honor:** "I'll make you blunt spurs. You've the look of a man who'd want them."
- **Low honor:** "*(to the anvil)* She doesn't like him. *(to Cash)* She doesn't like you."
- **Cover:** "Blunt rowels on those spurs. Filed by hand. I filed a pair like that once, for a little boy who cried when the pony flinched." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: horse equipment vendor (spurs, shoes). Epilogue: makes the first coupling pins for the People's Line, by hand, and stamps each one with a pony.

#### Susannah "Sukey" Lamb · `chr_sukey`
**Job:** village child, age 9 · **Voice:** bossy, imaginative, organising · **First appears:** Ch2 free roam
**Hook:** Runs the village children's favourite game, "Runaway Heir", in which one child hides and the others are Plunketts with skipping ropes.
- **Greeting:** "You can play if you're a Plunkett. Everybody wants to be the heir. You have to *earn* heir."
- **High honor:** "You can be the heir. You've earned it. You hid in the duck house for an hour. That's dedication."
- **Low honor:** "You can be the horse."
- **Cover:** "You're very good at being the heir. Too good. You did the face. The sad, rich face. How do you know the face?" `[COVER -2 if gang in earshot; Pip, if present, plays too, and is a Plunkett]`
- **Arc:** Ch2: optional minigame (hide from the children; Pip joins in). Ch7: the game is played in the streets of Grand Terminus on the day of the roll call; the children all want to be the heir. Sukey wins.

#### Hedrek Penhale · `chr_hedrek`
**Job:** captain of the Much Obliged Base Ball Nine · **Voice:** sporting, tactical, hopeless · **First appears:** Ch2 free roam
**Hook:** The village base ball nine has lost every match for eleven years. The young master pitched for them once, at fifteen, and they won. They have never recovered.
- **Greeting:** "You've got an arm. I can tell from here. Ever pitched?"
- **High honor:** "Saturday. Against Humble Pie. We'll lose. Come anyway. It's better losing with friends."
- **Low honor:** "No. You'd cheat. You've got a cheating arm. A *good* cheating arm, but."
- **Cover:** "That throw. The little hitch before release. *(very quietly)* We won the 1878 match with that hitch." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: base ball minigame (throwing; pitching a full match against Humble Pie). If Lettie or Hen watches, winning is Cover -2 ("where'd you learn to pitch?"); losing on purpose is +2. Epilogue: the People's Line fields a nine and plays Much Obliged annually. Cash is not allowed to pitch.

#### Elmore Grimsby · `chr_elmore`
**Job:** sexton of the village church · **Voice:** slow, wry, earthy · **First appears:** Ch2 free roam
**Hook:** Keeps the Harrowgate family vault. There is a new name on the door this summer: Cornelius Harrowgate III. There's a blank space under it, already cut.
- **Greeting:** "Visiting? Most people come here to visit. A few come to stay."
- **High honor:** "I'll show you the old Chairman's stone, if you like. They say he thanked the men who laid his track by name. They say a lot."
- **Low honor:** "There's room for you in the paupers' corner. I'll keep it weeded."
- **Arc:** Ch2: the vault is an optional visit. **Straight beat, no joke:** the father's new inscription, "He kept the timetable." Cash can stand there; holding the interact button removes his hat. No Cover cost (no gang present; scripted to be solo). Deacon, if he later learns the truth, asks Cash whether he went. Epilogue: the blank space is still blank. Elmore says, "Plenty of time."

#### Pleasance Bole · `chr_pleasance`
**Job:** widow, cottager · **Voice:** grateful, chatty, sharp memory · **First appears:** Ch2 free roam
**Hook:** When the young master was eleven he paid for her cottage roof out of his pocket money, which was the entire roof. She's told everybody, every day, for nineteen years.
- **Greeting:** "Have you seen my roof? Come and see my roof. A boy paid for my roof."
- **High honor:** "You carried my shopping. Like he would have. Have I told you about my roof?"
- **Low honor:** "My roof has seen better men than you go under it. Well. One."
- **Cover:** "*(peering up at him)* You've got his habit of looking at the roof before you look at the person. Like you're checking it's still up." `[COVER -2 if gang in earshot]`
- **Arc:** Ch2: the roof story (ambient). Ch2 (`ch2_harvest_ball`): she is one of the village women hired to wash up; if Cash passes her she says "Thank you for the roof" without looking, and goes on washing. Epilogue: the roof leaks. Cash, in any ending, pays for it, and in the People's Line ending fixes it himself, badly.

#### Jeptha "Snare" Gully · `chr_snare`
**Job:** poacher · **Voice:** sly, cheerful, unrepentant · **First appears:** Ch2 free roam
**Hook:** Has poached the Harrowgate woods for thirty years and been caught by the gamekeeper every time. He and Strutt are, in their way, devoted.
- **Greeting:** "You never saw me. I'm a tree. A tree with rabbits."
- **High honor:** "Here: a brace of pheasant for your camp. From the Hall. They'll never miss 'em. They're rich. You'd know."
- **Low honor:** "Go on, shout for Strutt. He'll come. He always comes. He'll arrest you first, though; he's bored of me."
- **Cover:** "You know the way through the bracken to the lake without the gate. Nobody knows that but me and a boy who used to run away to fish. *(grinning)* You running away from something, friend?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: hunting vendor (sells illicit game cheap), and teaches the quiet route into the park, which is an alternative approach in `ch2_casing_the_hall`. Ch7: has come to Grand Terminus to see the sights and is arrested by Bligh's deputies for poaching a swan; Cash can pay his fine.

#### Ottavia Rinaldi · `chr_ottavia`
**Job:** retired wire-walker, lives in a Hall cottage rent-free · **Voice:** Italian, theatrical, conspiratorial · **First appears:** Ch2 free roam
**Hook:** The village thinks she's an old aunt of the housekeeper's. She is Honoria Harrowgate's oldest friend from the circus, and the only person in the valley who knows what Honoria was before she married.
- **Greeting:** "*Caro.* Sit. I am old. Old women need young men to sit with them for no reason."
- **High honor:** "You are kind. Your mother was kind. In the ring she was not kind. In the ring she was *magnificent*."
- **Low honor:** "*Basta.* Your mother would box your ears. She would do it standing on a galloping horse."
- **Cover:** "*(producing a faded handbill: LA BELLA HONORIA, EQUESTRIENNE)* You don't know this, *caro*. Nobody knows this. You have her balance. On the log, I hear, in the north. You will need it." `[no Cover delta; she only speaks of it when Cash is alone]`
- **Arc:** Ch2: optional visit; she gives Cash the handbill (a collectible; the bible's secret about Honoria, planted early). Ch3 (`ch3_splinter`): "the log balance" pays off; Cash, if he has the handbill, can think of her during the log-rolling. Ch7 (`ch7_mother`): Honoria, seeing the handbill in his pocket, says only, "Ottavia always did talk too much."

### Sweetbriar Stud

#### Declan Gale · `chr_declan`
**Job:** stud groom to Sir Reginald of Sweetbriar · **Voice:** courtly, proud, protective · **First appears:** `ch2_the_stud_book`
**Hook:** Speaks of Sir Reginald as though the stallion were a duke and he the duke's secretary.
- **Greeting:** "Sir Reginald is not receiving. Sir Reginald is resting. Sir Reginald is very tired of being looked at."
- **High honor:** "Sir Reginald has expressed an interest in your mare. I mean that formally. He's written nothing down, but he's looked."
- **Low honor:** "Sir Reginald will not be standing to your mare. He has standards. So do I. Mine are about you."
- **Arc:** Ch2 (`ch2_the_stud_book`): the breeding handler (horse agent: breeding UI dialogue host alongside Hob). Epilogue: reports on the foal in the same tone: "The young gentleman is thriving. He has bitten Agent Dove."

#### Evadne Lisk · `chr_evadne`
**Job:** inspector for the Territory Stud Registry, auditing Sweetbriar's copy of the Stud Book · **Voice:** archival, scandalised by gaps · **First appears:** `ch2_the_stud_book`
**Hook:** Rides from stud to stud checking the Widow Fairweather's and everyone else's Stud Book against the Registry's master copy, in a hand so small it needs a lens. Considers an unregistered horse a moral failing and a mustang a personal insult.
- **Greeting:** "Name. Dam. Sire. Breeder. Year. In that order. Don't tell me 'just a horse'."
- **High honor:** "I've entered your mare's foal provisionally. Under 'father: excellent; mother: mysterious'."
- **Low honor:** "Your horse doesn't exist. Not in my book. Neither do you."
- **Cover:** "*Harrowgate's Imperial Consequence*, golden Akhal-Teke, foaled 1885, Harrowgate stables. Page 212. The page is... *where is page 212?*" `[after ch2_the_stud_book: she has just noticed it's gone; COVER -5 if Hob is there] {prompt}`
- **Arc:** Ch2 (`ch2_the_stud_book`, aftermath): arrives at Sweetbriar the week after, finds page 212 missing, and audits everyone in the valley who owns a golden horse. A short free-roam errand: keep Biscuit out of her lens. Ch7: re-enters page 212 in the Registry master copy, from the copy the agency kept, in full, and sends Cash a bill for the ink.

#### Petra Laidlaw · `chr_petra`
**Job:** peacock keeper · **Voice:** shrieking alarm, then calm · **First appears:** `ch2_the_stud_book`
**Hook:** Sweetbriar keeps thirty peacocks for "tone". She keeps the peacocks. They are the stud's alarm system and her life's sorrow.
- **Greeting:** "Don't run. If you run, they scream. If they scream, *I* scream."
- **High honor:** "They didn't scream at you. They scream at everyone. You must be very calm inside. Or very rich."
- **Low honor:** "*(a peacock screams)* Well, now you've done it."
- **Arc:** Ch2 (`ch2_the_stud_book`): the peacocks are a stealth hazard (noise alerts) during the page theft. Teo Salas from the Even Keel has come to see the gold mare and is stuck on top of a water butt because of a peacock; freeing him is an optional side beat.

#### Sabin Merriman · `chr_sabin`
**Job:** horse dealer · **Voice:** silver tongue, horse-trading charm · **First appears:** Ch2 free roam (at Sweetbriar's sale yard)
**Hook:** Swears every horse he sells is "a racehorse in disguise". One of them actually is.
- **Greeting:** "Looking? Course you are. This one's a racehorse in disguise. Don't tell her, she's very shy about it."
- **High honor:** "For you, the real one. Third stall. Grey. Don't tell the others she's real."
- **Low honor:** "For you, the donkey. It's a donkey in disguise. Disguised as a donkey."
- **Cover:** "You looked at her teeth, her hocks and her pedigree papers, in that order. Only gentlemen and horse thieves do it in that order. You're not a horse thief, are you?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: horse vendor for the valley (one genuinely fast grey; systems: a hidden high-stat horse at a cheap price). Ch5: is at Last Resort selling "desert racehorses in disguise" which are camels.

#### Hollyhock "Holly" Tamsett · `chr_holly`
**Job:** stable girl, Sweetbriar (works under Osric Penn, which she resents), age 12 · **Voice:** horse gossip, trades for candy · **First appears:** `ch2_the_stud_book`
**Hook:** Knows every horse's name and opinion. Trades horse gossip for candy. Considers Biscuit the most famous horse in the world.
- **Greeting:** "Sir Reginald thinks you're too tall. Got any candy?"
- **High honor:** "Your mare says you talk to her in French. She likes it. I like it. Say something."
- **Low honor:** "Your mare says you're cross with her. She says you're cross with everyone. Candy or I'm telling."
- **Cover:** "Your mare's *famous*. She's in the book. *Imperial Consequence.* She told me." `[COVER -5 if gang in earshot; Hob hears it as "imperial consequence, that's a good one, friend"] {prompt}`
- **Arc:** Ch2 (`ch2_the_stud_book`): an extra Cover hazard on the way to the stud book. Epilogue: is the foal's groom, and has taught it French.

### Applejack Orchard and Twiss's Press

#### Persis Twiss · `chr_persis`
**Job:** cider-maker, owner of the press next to Applejack · **Voice:** tart, salty, generous · **First appears:** `ch2_greener_pastures` (as the gang arrives)
**Hook:** Has pressed cider beside the abandoned Applejack Orchard for thirty years and considers the new "pickers" camping there the best neighbours she's had.
- **Greeting:** "You're the new pickers? You pick like pirates. Cider's a nickel. Hard cider's a dime. Regret's free."
- **High honor:** "I've put a cask by your wagons. Don't argue. It's last year's. Last year's was the good year."
- **Low honor:** "Stay off my press. And out of my trees. And away from my cask, which I've counted."
- **Arc:** Ch2: provisions and the press itself (the location of Clementine's stand-off in `ch2_clementine`; she arrives at the end and charges them both for the cider they spilled). Ch2 (`ch2_orchard_fire`): she fights the fire from her side of the lane with buckets and saves the gang's spare horses in her barn. Epilogue: sends a cask of the good year to whatever railroad car Cash is in.

#### Abijah Gorse · `chr_abijah`
**Job:** caretaker of the abandoned Applejack Orchard · **Voice:** absent-minded, kindly, deaf · **First appears:** `ch2_greener_pastures`
**Hook:** Paid by an absentee owner to look after the orchard. Hasn't been paid in four years. Still looks after it. Believes the gang are cider pickers and keeps offering them wages he doesn't have.
- **Greeting:** "Pickers? Good. You start at dawn. Pay's on Fridays. Well. Pay's on a Friday. Eventually."
- **High honor:** "You fixed the pump. And the gate. And my hat. You're the best pickers I've had."
- **Low honor:** "You're terrible pickers. You've picked nothing. You've *shot* things."
- **Arc:** Ch2: the gang's landlord, sort of. Ch2 (`ch2_orchard_fire`): **straight beat.** He walks the burned rows at dawn and touches the stumps. He tells Cash, "Trees come back, son. Slower than you'd like." Epilogue: the orchard is replanted; the absentee owner turns out to be the H.T. In the Chairman ending, Cash finally pays him four years' wages and he asks what for.

#### Rosa Delgado · `chr_rosa`
**Job:** boss of a travelling picking crew · **Voice:** commanding, quick, funny · **First appears:** Ch2 free roam
**Hook:** Leads a crew of thirty pickers up and down the valley at harvest. Knows every farm's wages, which ones cheat, and which ones are H.T.
- **Greeting:** "You're not pickers. Pickers have calluses. You've got gun calluses. Different finger."
- **High honor:** "If you're the ones who left the wage box at the big house, my crew owes you a drink. All thirty of them."
- **Low honor:** "My crew doesn't talk to you. My crew talks *about* you."
- **Arc:** Ch2: rumour giver (which estates pay late). Ch2 (`ch2_orchard_fire`): her crew forms the bucket line that saves the horse lines. Ch7: thirty pickers turn up in Grand Terminus for the finale's crowd and are on the side of whoever paid their wages.

### The Pennywhistle Place

#### Tristram Budge · `chr_tristram`
**Job:** kennel master to Lady Pennywhistle's eleven pugs · **Voice:** harassed, devoted, Arthurian · **First appears:** `ch2_greener_pastures` (as the convoy passes)
**Hook:** Exercises eleven pugs named for the Round Table. Lancelot is the favourite. Gawain is unwell, usually in a hat.
- **Greeting:** "Galahad! *Galahad!* Sorry. Have you seen a small knight? Fat. Snorts."
- **High honor:** "You carried Lafayette back from the ha-ha. Her ladyship would knight you if she remembered you."
- **Low honor:** "The dogs don't like you. Well. Bors likes you. Bors likes everybody. Bors is not a reliable witness."
- **Cover:** "Lancelot's sitting on your foot. He only does that to family. Lady Pennywhistle's family, I mean. And the Harrowgates', at Christmas." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_greener_pastures`): the pugs are visible on the lawn as Cash narrates "eleven pugs, lovely drainage". Ch2: lost-pug side errand (eleven, one per visit). Ch7: brings all eleven to the Convention; Lady Pennywhistle votes "however Galahad votes", and Galahad is sitting on Cash's foot.

#### Chauncey Snell · `chr_chauncey`
**Job:** butler, the Pennywhistle Place · **Voice:** rival-butler froideur · **First appears:** Ch2 free roam
**Hook:** Has been Grisewood's rival for thirty years. They exchange Christmas cards with a single word on each ("Noted.").
- **Greeting:** "The Pennywhistle household is not at home. To you. To anyone. To pugs, occasionally."
- **High honor:** "I am instructed to offer you tea. I'm not. I'm offering it anyway. Don't tell Grisewood. *Especially* don't tell Grisewood."
- **Low honor:** "If you are a guest of Grisewood's you may leave by the tradesmen's door. If you are not, you may leave by the window."
- **Cover:** "Grisewood has been *smiling*. In public. For a week. I'd like to know why, and I believe, sir, that you are why." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2: ambient Cover pressure. Ch2 (`ch2_harvest_ball`): lends Grisewood four footmen for the Ball; one of them is Barty Finch. Ch7: sends Grisewood a card reading "Congratulations." Grisewood frames it.

#### Bedelia Ord · `chr_bedelia`
**Job:** drainage engineer · **Voice:** delighted, technical, starved of praise · **First appears:** Ch2 free roam
**Hook:** Designed the Pennywhistle Place's celebrated drains. Has been waiting eleven years for someone to compliment them. Cash did, from a moving wagon.
- **Greeting:** "Did you see the culverts? Did you *see* them? Most people walk right over."
- **High honor:** "You said 'lovely drainage'. A woman at the stud heard you and told me. Nobody has *ever*. I'll drain anything for you. Anything."
- **Low honor:** "You walked across the lawn after rain. Do you know what that does to the subsoil? *Do you?*"
- **Cover:** "Hold on. You knew the fall on the west culvert was one in forty. That's in my *report*. Which went to the Harrowgates. Which was *never read*." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch2 (`ch2_greener_pastures`): the canon drainage joke has a person on the other end. Ch3: gets her first commission from Winnie Harrowgate (the H.T. sidings at Splinter flood). Ch7: Winnie names her chief engineer in the Cousin and People's Line endings.

### Churnwood (river town on the Dawdle)

#### Selden Ravel · `chr_selden`
**Job:** pawnbroker, Humble Pie (Wendover Kestle's respectable rival) · **Voice:** velvet, appraising, unflappable · **First appears:** `ch2_a_civic_donation`
**Hook:** Buys anything, asks nothing. Asks nothing *out loud*.
- **Greeting:** "Selling? Buying? Both? Neither, and you're just in for the warm? Stay."
- **High honor:** "I'll give you the honest price. I don't do that. Don't spread it around; I'll lose my reputation."
- **Low honor:** "Half. Take it or take it."
- **Cover:** "This is the Harrowgate Rose pattern. Sterling, 1851. Only one family ever ordered it. And you handled the fish fork by the stem, which no thief does, because no thief knows which one is the fish fork." `[COVER -5 if Hob is there] {prompt}`
- **Arc:** Ch2: free-roam fence for small loot (pays better than Kestle, asks more). Ch2 (`ch2_a_civic_donation`, aftermath): heard Kestle sold "a Harrowgate Rose fish fork" and wants to know where the rest went. Ch7: the Velvet Hand uses him as a reference.

#### Orpah "Ma" Lightfoot · `chr_orpah`
**Job:** river barge-woman · **Voice:** knitting, rowing, unhurried · **First appears:** Ch2 free roam
**Hook:** Poles a flat barge up and down the river while knitting. Has never dropped a stitch or a passenger.
- **Greeting:** "Going down? Going up? Mind the wool."
- **High honor:** "Free passage. You took your hat off to my mother. She's been dead nine years. You took it off to her picture."
- **Low honor:** "You can ride with the cargo. The cargo's pigs."
- **Arc:** Ch2: river fast travel. Ch2 (`ch2_a_civic_donation`, aftermath): saw the whole thing from mid-river and tells it as a knitting pattern ("knit two, Ironside, purl one, ferry"). Ch6: her sister poles a skiff at Crawdad Landing and has heard of Cash ("the one who took his hat off").

#### Ira Pound · `chr_ira`
**Job:** miller · **Voice:** grinding, slow, floury · **First appears:** Ch2 free roam
**Hook:** Runs the mill that gives Churnwood its living. His mortgage is held by the Harrowgate Savings & Trust, and he's had the letter.
- **Greeting:** "Mill's working. Wheel's turning. For now."
- **High honor:** "If you're the man the Haddows talk about, you're welcome here. Flour for your camp. No charge."
- **Low honor:** "Keep your trouble on the river. The mill's got enough."
- **Arc:** Ch2: free-roam errand: the Savings & Trust man comes to measure the mill wheel; Cash can lose his tape measure for him (honor +2). Ch7: if `ledger_delivered`, the letter is void; if not, the mill is "consolidated" and becomes a warehouse.

#### Lew Brannock · `chr_lew`
**Job:** barkeep, the Small Mercy · **Voice:** wry, philosophical, sticky counter · **First appears:** `ch2_a_civic_donation`
**Hook:** Runs the town's one saloon, named for the town's one comfort. Has seen every kind of trouble come up the river, and keeps a list of which ones tipped.
- **Greeting:** "Small Mercy. That's the saloon and the drink and the general mood."
- **High honor:** "Grey coats were in asking after a tall man with a gold horse. I said I'd never seen a tall man. I've a terrible memory for tall."
- **Low honor:** "Drink and go. You've got grey coats on your back like fleas."
- **Arc:** Ch2 (`ch2_a_civic_donation`): the place Cash and Hob wait for Selden. Lew's warning, if honor is high, gives the player a few seconds' warning before the Ironside opening volley.

#### Eli Ostrander · `chr_eli`
**Job:** river boy, age 10 · **Voice:** wide-eyed, shaky, then brave · **First appears:** `ch2_a_civic_donation`
**Hook:** Saw the grey coats open fire on Main Street with no warning. Has not stopped thinking about it. Wants to know why men who work for a railroad shoot people.
- **Greeting:** "Are you with the grey coats? You're not. You don't walk like them."
- **High honor:** "You stood in front of me. When they shot. I'm going to be like that."
- **Low honor:** "You're just like them. Different coat."
- **Arc:** Ch2 (`ch2_a_civic_donation`): an optional protect-the-child beat during the gunfight (honor +5). Ch6: writes to Marshal Bligh (spelled with Tamar Moorcock's help) describing the grey coats; his letter is one of the documents in the Marshal's pile at `ch6_bligh`.

#### Druce Kell · `chr_druce`
**Job:** dock loafer, Ironside informer · **Voice:** wheedling, nervous, money-twitchy · **First appears:** `ch2_a_civic_donation`
**Hook:** Sold the grey coats the word that a tall man was fencing silver at Ravel's. Is now trying to sell the tall man the word that he did that.
- **Greeting:** "Psst. Information. Fifty cents. Some of it's about you."
- **High honor:** "I'll tell you for free. I don't know why. You've got a face like a bishop. It makes me honest. I hate it."
- **Low honor:** "Two dollars. And I'll tell them you asked."
- **Arc:** Ch2 (`ch2_a_civic_donation`): the informer (an optional pre-fight interrogation; intimidate him for honor -2, or pay him, or let him go). Ch5: is seen in the Scorch near Virgil, which the player may notice and Virgil will explain away.

#### Tamar Moorcock · `chr_tamar`
**Job:** Churnwood nurse · **Voice:** steady, unbudging, rolled sleeves · **First appears:** `ch2_a_civic_donation`
**Hook:** Patched up three townsfolk after the Ironside volley and wrote down the name on the officer's badge. She wants it on the record.
- **Greeting:** "If you're bleeding, sit. If you're not, carry something."
- **High honor:** "You carried the Pound boy here before you fixed your own arm. I've written that down too."
- **Low honor:** "I'll treat you. I treat everybody. I'll just be thinking things."
- **Arc:** Ch2 (`ch2_a_civic_donation`): if Hob is wounded (the "run for the silver" choice), she treats him and is very cold to Cash. Ch6 (`ch6_bligh`): her written record of the Churnwood volley is in the Marshal's pile.

### The Notwithstanding Bridge

#### Elisha Pardoe · `chr_elisha`
**Job:** carpenter who keeps the Notwithstanding Bridge in repair (Linus Gant takes the tolls) · **Voice:** ruminative, long pauses, deliberate · **First appears:** `ch2_greener_pastures`
**Hook:** Takes a long pause before every sentence and every nail. Has re-shingled the Notwithstanding Bridge one shingle at a time for twenty years and is nearly at the end.
- **Greeting:** "*(pause)* Mind the plank. *(pause)* No. The other plank."
- **High honor:** "*(pause)* You walked round my wet tar. *(long pause)* Nobody does that. *(pause)* I like your horse."
- **Low honor:** "*(very long pause)* No."
- **Arc:** Ch2 (`ch2_greener_pastures`): the set-piece bridge. If the bridge goes into the Churn, Elisha is on the far bank and says, after a long pause, "*Well.*" Ch3: is rebuilding it, slowly, one shingle at a time, starting with the last one. Epilogue: the People's Line crosses on a trestle beside it; he waves every train, after a pause.

#### Warren Haymes · `chr_warren`
**Job:** farmer with a wagon of turnips · **Voice:** stoic, put-upon, fond of turnips · **First appears:** `ch2_greener_pastures`
**Hook:** The farmer whose wagon is stranded on the far bank behind Seldom Pruitt's, if the Notwithstanding Bridge goes into the Churn. He was already behind Seldom Pruitt before that.
- **Greeting:** "Turnips. Fresh. Not very fresh. They've been waiting a while. So have I."
- **High honor:** *(if the bridge was held)* "You held that bridge so a man with turnips could cross. I'll never forget it. Here. Turnips."
- **Low honor:** *(if the bridge was dropped)* "Three days I've been on the wrong side of the river. *Three days.* Do you know what that does to a turnip?"
- **Arc:** Ch2 (`ch2_greener_pastures`): state forks on the bridge choice. If stranded, a later errand lets Cash ferry the turnips across on Orpah Lightfoot's barge for honor +2. Epilogue: sells turnips on the People's Line. Rides free, because Company Rule One is about horses and the conductor has decided turnips count.


---

## Region: The Whisperpines

Giant conifers, fog, flumes, sawdust, and the H.T.'s company scrip. Chapter 3 country. Loggers are
paid in paper that only buys things at the company store, and this is where Cash first sees what his
family does with a signature. The people are big, loud, tired, generous and fed up. The forest is
quiet enough that everyone lowers their voice in it without being asked.

**Places in this region** (placement notes for the world agent):

| Place | What it is | Placement |
|---|---|---|
| Splinter | canon logging town: company store, depot, the great sawmill, log pond, boarding house | canon |
| Sawdust Hollow | canon camp (abandoned logging camp) with a logging-railway yard | canon |
| The High Flume | canon two-kilometre log flume above Splinter | canon |
| Widowmaker Trestle | canon 600 m trestle over the Whisperpines gorge | canon |
| Fair Shake | a breakaway timber co-op of loggers who quit the company and pay each other in money; motto "Paid in money." | 6 km north of Splinter on an old skid road |
| Far Enough | the end-of-line company logging camp; motto "That'll do. Turn round." | at the end of the logging spur, deep north-west |
| Mind Your Head | a shingle-makers' hamlet built under the Leaning Giant, a 90 m fir at a 20-degree angle | 4 km west of Sawdust Hollow |
| Quiet Please | a naturalist's cabin, a charcoal camp, and a sign | in the old growth, between Splinter and the Hollerhorn foothills |
| Whisper Lake Lodge | the family's summer hunting lodge, shut up since 1887 | on the north shore of Whisper Lake |
| Whisper Lake | long cold lake with a little steamer | north of Quiet Please |

### Splinter: Lumber Days and the Town

#### Cephas Ashdale · `chr_cephas`
**Job:** timekeeper of the Lumber Days fair (under MC Thurlow Bigsby) · **Voice:** booming, ceremonial, sawdust in the moustache · **First appears:** `ch3_splinter`
**Hook:** Keeps the Lumber Days stopwatch and a spare speaking trumpet for when Thurlow Bigsby loses his voice, which is every year by noon. Believes the axe throw is the oldest sport in the world and the two-man saw the most romantic.
- **Greeting:** "Entrant? Spectator? Casualty? We've got forms for all three."
- **High honor:** "The doctor's paid. Out of your purse. Not a word to anybody. I'll put it down as 'a donation from the log-rolling'."
- **Low honor:** "You're disqualified. From everything. Including spectating. Stand behind that tree."
- **Arc:** Ch3 (`ch3_splinter`): times the minigames (axe throw, log roll, two-man saw) and reads out the splits nobody asked for. Ch3 (`ch3_sawmill`): announces the gunfight through his trumpet as if it were an event: "In the left lane, Ironside! In the right lane, the Marshal!" Epilogue: invites Cash back as a judge.

#### Steinar "Birl" Rask · `chr_birl`
**Job:** log-rolling runner-up (eleven years behind Ingeborg "Undertow" Lund) · **Voice:** huge, cheerful, competitive, Nordic · **First appears:** `ch3_splinter` 
**Hook:** Has finished second to Undertow Lund for eleven straight years and considers it an honour. Has never seen a *man* with feet like those. He wants to know where they came from.
- **Greeting:** "You want to birl? Good. Come. Fall in the pond. Everybody falls in the pond."
- **High honor:** "You lost to me on purpose. I saw. I won't tell. Next year, no purpose. Real."
- **Low honor:** *(if Cash pushed him off)* "You *pushed*. Nobody pushes. On the log there's rules, little man. There's *rules*."
- **Cover:** "Where'd you learn feet like that?" *(Cash: "Fights.")* "What kind?" `[the canon ch3_splinter joke; Cash's "...Cotillions" is the punchline: COVER -2 if Pratt is there]`
- **Arc:** Ch3 (`ch3_splinter`): the semi-final opponent before Undertow. Win (waltz step, Cover -2), lose on purpose (loggers like the gang), or push (honor -2; he becomes cold). Ch3 (`ch3_sawmill`): if friendly, rides a log carriage beside Cash, shouting rules. Epilogue: wants a rematch; Cash's feet have only got better.

#### Calliope Breck · `chr_calliope`
**Job:** faller, axe-throw runner-up (to Calvin "Notch" Overby, three years running) · **Voice:** laconic, precise, bored of men · **First appears:** `ch3_splinter`
**Hook:** Fells trees for a living and throws axes for fun. Has never missed. Notch has never missed either, and he is twenty-two, and she would like him to grow up and move away. Has never seen the point of a man who stands up every time she walks into the cookhouse.
- **Greeting:** "Sit down. You keep standing up. It's a cookhouse, not a cathedral."
- **High honor:** "You stood up for me in front of the company bulls. Literally. I meant sit down *in general*."
- **Low honor:** "I can put an axe through a playing card at twenty paces. I'm telling you that for no reason."
- **Cover:** "Every time I come in you stand. Every time I sit, you sit. Like a jack-in-the-box with a mother." `[HABIT CHECK: stand when she enters / keep eating | -2]`
- **Arc:** Ch3 (`ch3_splinter`): heckles from the rail during the axe throw; if Cash beats Notch, she buys him a drink and tells him how. Ch3 (`ch3_company_town`): leads the loggers in carrying the store's goods out. Ch7: comes to Grand Terminus with the Splinter loggers for the finale crowd.

#### Molly Ferrall · `chr_molly`
**Job:** loggers' organiser · **Voice:** rapid, rousing, numbers-heavy · **First appears:** `ch3_company_town`
**Hook:** Has been organising the Splinter loggers for two years with a pamphlet, a tin whistle and a list of exactly what the company store charges for flour (three times the Splinter price; four times on Fridays).
- **Greeting:** "Read this. It's about you. It's about everybody. It's about flour."
- **High honor:** "Somebody emptied the company store and handed it out. The men think it was the Lord. I think it was a tall man with a gang and a *very* posh face."
- **Low honor:** "I've seen men like you. They rob the store, and the company raises prices, and the men pay. Rob something that matters."
- **Arc:** Ch3 (`ch3_company_town`): the honest grievance behind the mission; she gives Cash the numbers. Ch3: founds Fair Shake (the co-op, see below) with the stock the gang hands out. Ch7: in the People's Line ending, the Splinter co-op is the line's first freight customer.

#### Aksel Hedberg · `chr_aksel`
**Job:** logger, Hester Gowan's neighbour · **Voice:** soft-spoken, devout, grateful · **First appears:** `ch3_company_town` (aftermath)
**Hook:** Six children, a scrip debt of eleven years, and a wall shared with Hester Gowan, whose "God bless you, sir" he heard through it and has been repeating to everyone since.
- **Greeting:** "God keep you. That's not just a thing I say. I say it to people I mean it to."
- **High honor:** "My girl had shoes this winter. Real shoes, paid in money. Hester said you'd mind being thanked. I'm thanking you anyway."
- **Low honor:** "I'll still pray for you. I'll pray *harder*."
- **Cover:** "Hester said you answered her like a man in a club. 'My good woman.' I've never heard anybody in Splinter say 'my good woman'. Say it again. Go on." `[COVER -2 if gang in earshot] {prompt}`
- **Arc:** Ch3 (`ch3_company_town`, aftermath): tells the story of the store to anyone in Splinter, getting it wrong in Cash's favour. Ch3: joins Fair Shake. Epilogue: sends the gang a carved wooden train, one car per Particular, with Cash's car painted gold "by accident".

#### Cadoc Scrope · `chr_cadoc`
**Job:** scrip accountant, H.T. Lumber Division (keeps the district's scrip books) · **Voice:** oily, ledger-proud, nervous · **First appears:** `ch3_company_town`
**Hook:** Keeps the books behind Everard Vail's store, where "All Prices in Scrip. All Scrip in Debt." Explains the scrip system with a kind of pride, as if he'd invented weather.
- **Greeting:** "Cash? No, no. We don't take cash. We take *scrip*. Do you have scrip? Would you like some? It's very reasonable."
- **High honor:** "*(after the robbery)* The company's asked me to raise prices to cover the losses. I've... mislaid the instruction. Don't tell anyone I've got a conscience. It's not in my contract."
- **Low honor:** "I'll have the bulls on you. The bulls are paid in scrip too. They're *very* motivated."
- **Cover:** "You read the scrip note aloud: 'redeemable at the Company's discretion'. You said 'discretion' like you've heard it in a boardroom. Have you been in a boardroom, friend?" `[COVER -5 if Deacon or Pratt hear] {prompt}`
- **Arc:** Ch3 (`ch3_company_town`): upstairs with the books while the store is emptied below; comes down at the end to ask who is going to *write this up*. Ch3: is demoted and sent to Far Enough's company store, where prices are worse and he is miserable. Ch7: if `ledger_delivered`, scrip is abolished on the H.T. lines by the new Chair; he sends a telegram asking what he's supposed to do now. Answer: "SELL FLOUR."

#### Thirza Vosper · `chr_thirza`
**Job:** company-store clerk · **Voice:** wry, quick, ink-thumbed · **First appears:** `ch3_company_town`
**Hook:** Rings up scrip all day and keeps a private ledger of what each family really owes, in money. It's much less.
- **Greeting:** "Company store. I'm sorry. I mean welcome."
- **High honor:** "I left the back door off the latch the night before you came. I don't know why. Probably the wind."
- **Low honor:** "Prices just went up. For you. Don't look at me like that; I've only got the one pencil."
- **Arc:** Ch3 (`ch3_company_town`): an optional inside contact for a quieter version of the robbery. Ch3: becomes Fair Shake's bookkeeper. Her honest ledger is one of the documents in `ch6_bligh` if Cash collected it (*new flag* `vosper_ledger`).

#### Oakley Hooper · `chr_oakley`
**Job:** greenhorn logger · **Voice:** boyish bravado, homesick, hungry · **First appears:** Ch3 free roam
**Hook:** Velda Hooper's son from the Passable Stage House. Ran off to be a logger. Isn't eating. Writes his mother that he's eating.
- **Greeting:** "I'm fine. I'm a logger. I'm eating. I'm eating loads."
- **High honor:** "You bought me supper and didn't tell Ma. Then you told Ma. She sent pie. Everyone's laughing at me. I'm so full."
- **Low honor:** "Tell Ma I'm dead. Tell her I died eating."
- **Arc:** Ch3: Velda's errand (from Big Lonesome, see `chr_velda`). Buy him a meal and send word: honor +2, and Velda's next visit gives free meals for life. Ch3 (`ch3_sawmill`): he is on a catwalk during the fight; an optional rescue.

#### Zadok Fawley · `chr_zadok`
**Job:** porter, Splinter depot (under stationmaster Ptolemy Lanyard) · **Voice:** old, courtly, sleepy, utterly loyal · **First appears:** Ch3 free roam
**Hook:** Has carried bags for Ptolemy Lanyard for thirty years, first at the Harrowgate Hall private halt and now at Splinter. Remembers every Harrowgate trunk by its scuffs. Sleeps on the luggage cart in his nightcap.
- **Greeting:** "Evening. Last train's gone. Next one's tomorrow. I'll be here. I'm always here."
- **High honor:** "If a man wanted to know when the Comet came through, he'd want to look at the blue book in the safe, not the red one. I'm only saying. I'm old. I say things."
- **Low honor:** "I'll tell Mr. Lanyard, and I'll tell him slowly, but I'll tell him."
- **Cover:** "*(lifting Cash's saddlebag)* Pigskin, double-stitched, the H worn off the buckle. I carried this up the steps at the Hall halt in '82. Wasn't so heavy then. Mind, neither were you." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3 (`ch3_the_timetable`): ambient; asleep on the cart while the gang work, and genuinely asleep. Ch7: retired to Grand Terminus, and is at Union Terminal on the day of `ch7_union_terminal`; carries one bag, slowly.

#### Valeria Starke · `chr_valeria`
**Job:** day dispatcher, Splinter depot (Verity Vosburgh has the night key) · **Voice:** clipped, clicky, sharp · **First appears:** `ch3_the_timetable`
**Hook:** Dispatches every log train and passenger train on the Whisperpines branch from one desk. Knows every timetable by heart. Thinks the Gilded Comet is a waste of good track.
- **Greeting:** "Dispatch. If you're not a train, you're in the way."
- **High honor:** "The Comet's running eleven minutes early on Thursday. I'm not telling you. I'm telling the room. You're in it."
- **Low honor:** "I've telegraphed the Marshal. Twice. She'll get the second one first. I sent it faster."
- **Cover:** "You read the timetable the way the board does. Upside down and from the bottom. 'Where's the money in this?' Only board men read like that." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3 (`ch3_the_timetable`): has gone home; her day sheets on the desk are what tell the gang which book to look for. Ch3 (`ch3_footplate`): if Nell meets her, they discuss Class Four priming for an hour and become friends. Ch7, People's Line: is the line's dispatcher.

#### Arvid Tollefsen · `chr_arvid`
**Job:** second sawyer at the Great Splinter Mill (under head sawyer Sigurd Brandvold) · **Voice:** shouted, deaf, delighted by blades · **First appears:** Ch3 free roam
**Hook:** Runs the second saw and has wanted Sigurd Brandvold's head saw for nineteen years. Has been deafened by it, and enjoys it. Speaks to the saw more tenderly than to his wife; his wife says this is fair.
- **Greeting:** "*WHAT?* OH. HELLO. *(to the saw)* SHE SAYS HELLO."
- **High honor:** "YOU PULLED THE HOOPER BOY OFF THE CARRIAGE. SHE SAW. *(pats saw)* SHE LIKES YOU."
- **Low honor:** "GET OUT OF MY MILL. SHE DOESN'T LIKE YOU. SHE'S NEVER WRONG."
- **Arc:** Ch3: sawmill tour (introduces the arena of `ch3_sawmill` early). Ch3 (`ch3_sawmill`): if Cash has visited him, Arvid shuts the head saw down at the key moment so the log-carriage ride is survivable; if not, the player has to shoot the belt. Epilogue: "SHE MISSES YOU."

#### Peter "Dogger" Rawle · `chr_dogger`
**Job:** log-carriage dogger · **Voice:** fast, reckless, laughing · **First appears:** Ch3 free roam
**Hook:** Rides the log carriage into the head saw a hundred times a day, setting the dogs that hold the log. Is the bravest and dumbest man in Splinter and knows it.
- **Greeting:** "Want a ride? Everybody wants a ride. Nobody wants the second one."
- **High honor:** "You rode it like a pro. Hands soft, knees soft, didn't scream. I screamed my first time. I still scream."
- **Low honor:** "You can ride it. Once. On the way out of town."
- **Arc:** Ch3: the log-carriage tutorial (for `ch3_sawmill`). Ch3 (`ch3_sawmill`): rides beside Cash and shouts the dogs. Ch7: is at the Exposition operating a display sawmill. It's very loud in the Palace of Progress.

#### Uel Cardew · `chr_uel`
**Job:** general manager, Splinter Timber Company (an H.T. subsidiary) · **Voice:** clubby, booming, terrified of the Acting Chairman · **First appears:** Ch3 free roam
**Hook:** Runs the mill, the store and the town for the H.T. Dined with the late Chairman and his son once, in 1886. Talks about it constantly.
- **Greeting:** "Cardew. General manager. I run things. Well. I'm told what to run, and then I run it."
- **High honor:** "Between us, the Acting Chairman's instructions on scrip are... severe. The old man wouldn't have. The boy wouldn't have. *Lovely* boy. Asked about the workers' privies at dinner. Mortifying."
- **Low honor:** "The company will see you hanged. Not by me. I don't do that. I have people. I'll have *people* do it."
- **Cover:** "You know, I dined with the young Harrowgate in '86. He asked me, at the fish course, how much we paid a faller. I *told* him. He went white. *(squinting)* You've gone white." `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch3: ambient H.T. management. Ch3 (`ch3_company_town`): writes to Thaddeus blaming "agitators"; the letter is in the Comet's safe in `ch3_gilded_comet`. Ch7: if Cash is seated, he is the first manager summoned; he arrives having already abolished scrip "on my own initiative, sir".

#### Matilda Ruckle · `chr_matilda`
**Job:** keeper of Ruckle's Boarding House · **Voice:** firm, kind, rule-bound · **First appears:** `ch3_the_bear_facts`
**Hook:** House rules: no boots on the beds, no guns at breakfast, no bears in the parlour. The third rule is new, and was written for Miss Fairbanks.
- **Greeting:** "Room? Rules are on the door. Read them. Then read them again."
- **High honor:** "You wiped your boots, you made your bed, you said grace. I've given you the room with the view."
- **Low honor:** "Rule eleven: no outlaws. I wrote it just now."
- **Cover:** "You made your bed. Hospital corners. Hospital corners! I've had men stay twenty years who never found the corners." `[COVER -2 if gang in earshot]`
- **Arc:** Ch3 (`ch3_the_bear_facts`): Opaline's lodgings; the mission's start. Ch3: when Barty's bear suit arrives in a crate addressed to "Mr. B. Finch, Local Bear", she adds rule twelve.

#### Felix Amory · `chr_felix`
**Job:** company doctor, H.T. Lumber Division, Splinter · **Voice:** young, overworked, honest · **First appears:** `ch3_splinter`
**Hook:** The company's doctor, paid in scrip like everyone he treats. Has set more logging injuries than anyone in the Territory and still can't get used to it. Sends his hard cases across the street to Dr. Philomena Sorrel, who is better and knows it.
- **Greeting:** "If it's not bleeding, wait. If it is, don't wait. Sit."
- **High honor:** "Your old man's going to be all right. Slower. But all right. He's asked me three times who paid. I've said 'the log'. He doesn't believe me."
- **Low honor:** "I'll treat you. I treat everybody. I've treated men I've wanted to hit."
- **Arc:** Ch3 (`ch3_splinter`): lends Dr. Sorrel his good forceps for Deacon and asks for them back three times. Ch3 (`ch3_company_town`): quits the company the day the store is emptied and goes into practice with Dr. Sorrel, at a discount. Ch4: posts a parcel of medicine up to Frostbite Ridge for the cold.

#### Niamh Kilbride · `chr_niamh`
**Job:** proprietor, the Short Plank saloon · **Voice:** sharp, funny, fast · **First appears:** Ch3 free roam
**Hook:** The Short Plank is called that because its bar is a single board three metres too short for the room. The loggers drink in a queue.
- **Greeting:** "Plank's full. Stand behind somebody and look thirsty."
- **High honor:** "Front of the plank. You've earned it. Don't let it go to your head; the plank's crooked."
- **Low honor:** "Back of the queue. The queue goes outside. Outside's raining."
- **Arc:** Ch3: saloon (cards, arm wrestling, rumours). Ch3 (`ch3_company_town`): if scrip is the only money a logger has, she takes it at face value, and has been quietly ruined by this for years. If the gang hands out the stock, she gets a crate of whiskey she didn't order and serves it free for a night.

#### Alvin Gaskell · `chr_alvin`
**Job:** retired timber cruiser · **Voice:** measures everything in board feet · **First appears:** Ch3 free roam
**Hook:** Spent forty years walking the woods estimating the timber in standing trees. Now estimates everything in board feet: people, horses, sermons.
- **Greeting:** "You're about forty board feet, friend. Good straight grain. Some knots."
- **High honor:** "I'd put you at fifty board feet now. Clear. No knots. That's a compliment from me. That's the best one I give."
- **Low honor:** "Firewood. Wet firewood. Won't light."
- **Arc:** Ch3: lore giver about the old growth. Ch3: tells Cash, unprompted, that the Leaning Giant at Mind Your Head is "eleven thousand board feet and leaning at a man who won't move". Epilogue: estimates the People's Line in board feet; it's a lot.

#### Thankful Rouse · `chr_thankful`
**Job:** pastor of the Splinter Loggers' Chapel · **Voice:** big, warm, practical; preaches in a cookhouse voice · **First appears:** Ch3 free roam
**Hook:** Preaches on Sunday in the cookhouse because the chapel roof came off in a gale and the company won't fix it. Sermons are timed to end before the beans.
- **Greeting:** "Service is Sunday at six. Ends at quarter past. Beans at twenty past. The Lord understands."
- **High honor:** "I've seen what you did at the store. I'm not going to say anything from the pulpit. I'm going to say it from the bean line."
- **Low honor:** "There's a seat for you on Sunday. At the back. Facing the door. I'm hoping you'll use the door."
- **Arc:** Ch3: ambient. Ch3 (`ch3_company_town`): blesses the handed-out goods. Ch3: if Cash pays for the chapel roof (an optional donation; honor +5, and Cover -5 if Virgil sees him hand over that much), the roof goes on by `ch3_sawmill`, and the gunfight goes past it.

#### Wilda Krantz · `chr_wilda`
**Job:** stock-maker and gunsmith · **Voice:** woodworker's reverence, blunt · **First appears:** Ch3 free roam
**Hook:** Carves rifle stocks from Whisperpines burl and considers walnut "a southern affectation". The Whisperpines' gun upgrade vendor.
- **Greeting:** "Wood. That's what you're holding. Wood and metal. Most people only look at the metal."
- **High honor:** "I'll do the burl for the price of the walnut. You held the stock like it was alive. It is. Sort of."
- **Low honor:** "No. I don't put my wood in the hands of men who use it for that."
- **Cover:** "That stock on your rifle is burl walnut from over the sea. Grown two hundred years. Somebody paid for that in a currency I've never seen." `[COVER -5 if gang in earshot; the heirloom rifle from ch2_harvest_ball] {prompt}`
- **Arc:** Ch3: upgrades (stocks, grips, handling). Ch7: is invited to the Exposition's arms hall, where she and Judah Thorley of Humble Pie, whom she has never met, argue about walnut by letter beforehand and in person for two days.

#### Azariah Stack · `chr_azariah`
**Job:** company bull (under foreman Rafe Kreel) · **Voice:** gruff, tired, conflicted · **First appears:** `ch3_company_town`
**Hook:** Walks the lumberyard for Rafe Kreel with a club he doesn't like. Was a logger for twenty years until his knee went; the company gave him a badge and a club instead of a pension.
- **Greeting:** "Move along. That's all. Just... move along. Please."
- **High honor:** "I'm supposed to stop you. I'm going to take a very long time to find my club."
- **Low honor:** "You're the reason they doubled the guard. You're the reason I don't sleep."
- **Arc:** Ch3 (`ch3_company_town`): the company bulls fight back; if honor is high (+40), Azariah and two men stand aside (the fight is smaller). Ch3: quits after the Ironside men arrive in Splinter, saying "I hit loggers with sticks. I don't shoot them." Joins Fair Shake as its watchman.

#### Rollin "Sawdust" Kinney · `chr_sawdust`
**Job:** sawmill sweeper, age 11 · **Voice:** breathless, flume-mad · **First appears:** Ch3 free roam
**Hook:** Sweeps sawdust at the mill and dreams of riding the High Flume. Has been told he's too small. Has a log picked out.
- **Greeting:** "Have you ridden the flume? Was it fast? How fast? Faster than a train? Faster than *two* trains?"
- **High honor:** "You told Ma I'm too small. Then you told me I'm brave. I'm going to wait till I'm big. And then I'm going to *go*."
- **Low honor:** "You're not even scared of the flume. Nobody who's not scared of the flume is nice."
- **Arc:** Ch3 (`ch3_flume_ride`): watches the flume chase from the bottom and helps Pip read the banner if it isn't shot down. Ch7: is the youngest member of the Splinter crowd at the Convention and swears he saw Cash ride a log down the Palace staircase. He didn't. He nearly did.

#### Helga Brandvold · `chr_helga`
**Job:** cook, the Splinter company cookhouse · **Voice:** silent at mealtimes, enormous otherwise · **First appears:** `ch3_splinter`
**Hook:** Runs the cookhouse under the old logging rule: no talking at the table. Two hundred men eat in total silence. Cash cannot eat in silence without saying "please" and "thank you".
- **Greeting:** "(outside the cookhouse) Eat. Inside. No talk. Out here you can talk. Talk now."
- **High honor:** "You passed the salt before he asked. In silence. That's manners. Real manners. The quiet kind."
- **Low honor:** "You talked at my table. You know the rule. You get the end of the bench by the door."
- **Cover:** *(at table)* `[HABIT CHECK: say "thank you" when passed the bread / nod | -2; in the cookhouse silence everyone hears it]`
- **Arc:** Ch3: cookhouse meals (big stamina boost). Ch3 (`ch3_receipts`): sends a sack of doughnuts to Sawdust Hollow; Dee is furious and eats four.

#### Darius Plaskett · `chr_darius`
**Job:** illustrator for Miss Opaline Fairbanks's serial · **Voice:** artistic despair · **First appears:** `ch3_the_bear_facts`
**Hook:** Draws the covers of *Cash Calloway, Terror of the Rails*. Has never seen Cash. Draws him as a Prussian prince, with a sabre, wrestling a bear, on a train.
- **Greeting:** "Hold still. You're not him, but you're close. Could you be more him?"
- **High honor:** "I've given you a kinder face on the new cover. Miss Fairbanks says it doesn't sell. I said it's *true*."
- **Low honor:** "On the new cover you're *losing* to the bear."
- **Cover:** "Turn. Chin up. Oh. Oh, that's it. You've *posed* before. For oils. Haven't you. For *oils*." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3 (`ch3_the_bear_facts`): optional pose for the cover; the cover becomes a collectible (Prussian prince decoy: +5 Cover later per canon if bought). Ch5 onward: covers improve in accuracy; Ch7: the final cover is just a man at a roll call, and it outsells the bear.

#### Corisande Pew · `chr_corisande`
**Job:** director of the Splinter Thespian Society · **Voice:** grand, projecting, hurt · **First appears:** `ch3_the_bear_facts`
**Hook:** Rented the society's bear costume to "a very sincere young man in a bowler" who promised to return it clean. It came back with a lasso round it.
- **Greeting:** "Are you here for the auditions? You have a *profile*. Tragedy or farce?"
- **High honor:** "You'd be wonderful as the noble outlaw in our winter piece. You'd barely have to act."
- **Low honor:** "You'd be the villain. Typecasting. I'm so sorry. I'm not."
- **Cover:** "You recited the prologue from memory. In the *original*. With the proper stresses. Where did you train? *Where did you train?*" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3 (`ch3_the_bear_facts`): the bear suit's owner. Optional: the Society's winter play needs a lead; Cash can play the part (a short performance minigame; Cover -2 per perfect line if a gang member is in the audience, +2 for "wooden"). Epilogue: stages *The Ballad of Cash Calloway* with the twins' approval and against their rhyme scheme.

#### Seraphin Vachon · `chr_seraphin`
**Job:** fur buyer · **Voice:** French, elegant, mercantile · **First appears:** `ch3_the_bear_facts`
**Hook:** Buys pelts for a Grand Terminus furrier and speaks French to anyone who looks like they might answer. Nobody in Splinter does. Then Cash walks in.
- **Greeting:** "*Bonjour.* Pelts? I pay well. For clean ones. You shoot clean?"
- **High honor:** "*Pour vous*, the best price. You do not haggle like a peasant or a banker. You haggle like a *gentleman*. It is very irritating."
- **Low honor:** "*Non.* Your pelts are holes with fur around them."
- **Cover:** "*(in French)* Your accent is from the capital. The good quarter. With a tutor. *(in English, loudly, to Pip)* Your friend speaks very good French!" `[COVER -5 if gang in earshot and Cash answers in French; the hunting tutorial's sale] {prompt}`
- **Arc:** Ch3 (`ch3_the_bear_facts`): the pelt vendor after the hunting tutorial. Ch7: is in Grand Terminus at the furrier's; recognises Cash at the Convention and shouts "*Bravo, le chasseur!*"

### Sawdust Hollow and the Logging-Railway Yard

#### Wyatt Holt · `chr_wyatt`
**Job:** yard watchman, logging railway · **Voice:** drowsy, defensive · **First appears:** `ch3_footplate`
**Hook:** Day watchman at the logging yard. Sleeps on duty. The night is the Bedloes' problem. Is the only man in the region who naps more than Corny, and they have a silent rivalry.
- **Greeting:** "I'm awake. I'm watching. Through my eyelids. They're thin."
- **High honor:** "If anybody borrowed the stump-jumper last night, they brought it back cleaner. I'm not reporting a crime that improved things."
- **Low honor:** "I'm watching *you*. With both eyes. I'm going to have a lie down after."
- **Arc:** Ch3 (`ch3_footplate`, aftermath): slept through the theft at home; next day tells everyone he'd have caught them. Ch3 (`ch3_corny_on_watch`): Corny, relieved by Cash, says "Holt at the yard sleeps worse than I do. Badly. No discipline." Epilogue: is hired by the agency as an example of what not to do.

#### Asaph Banning · `chr_asaph`
**Job:** engineer of stump-jumper No. 3 · **Voice:** proud, fussy, motherly about his engine · **First appears:** `ch3_footplate` (aftermath)
**Hook:** His engine is the stump-jumper Nell steals for a night. It comes back polished, oiled and lightly in love with somebody else.
- **Greeting:** "Don't touch her. Don't even look at her. Well. You can look."
- **High honor:** "Somebody drove her the other night. She's never run so sweet. Tell whoever it was... tell her I'd like to talk. Driver to driver."
- **Low honor:** "If I find who took her, I'll run them over. Slowly. In third."
- **Arc:** Ch3 (`ch3_footplate`): ambient. Ch3 (`ch3_gilded_comet`): his stump-jumper is the blocking engine; he has been given a holiday and doesn't know. Ch7, People's Line: Nell sends for him to be the line's first mechanic. He brings the stump-jumper.

#### Zerelda "Zee" Cross · `chr_zerelda`
**Job:** trapper · **Voice:** wiry, cheerful, gossipy about animals · **First appears:** Ch3 free roam
**Hook:** Traps the hills around Sawdust Hollow. Knows the forest by its smells and its gossip. Considers the gang "the new animals" and tracks them for fun.
- **Greeting:** "You're the new animals at the Hollow. I've been tracking you. You leave a lot of tin cans."
- **High honor:** "Two bowlers and a cello case up on the east ridge, last night. Thought you'd want to know. The cello case was walking funny."
- **Low honor:** "I've been tracking you. So's somebody else. I told them where you went. They tipped."
- **Arc:** Ch3: trapping activity (nature agent). Ch3 (`ch3_the_bear_facts`): tells Pip the real bear's den location, saving the player a tracking step. Ch4: has gone up to Frostbite Ridge and is tracking the wolves in `ch4_snow_tracks`; Hen respects her and says so in four words.

#### Bartlett "Sockeye" Moran · `chr_sockeye`
**Job:** old logger who worked the Hollow before it was abandoned · **Voice:** campfire ghost-story voice · **First appears:** `ch3_splinter` (comes to the Hollow to see who's moved in)
**Hook:** Worked Sawdust Hollow for twenty years before the company abandoned it for richer stands. Tells everyone the camp is haunted by "the Bull Cook", whose ghost still rings the breakfast triangle.
- **Greeting:** "You heard it yet? The triangle? Four in the morning. Breakfast for nobody."
- **High honor:** "You've kept the old place tidy. The Bull Cook would've liked you. He liked anybody who scraped their plate."
- **Low honor:** "The Bull Cook doesn't like you. You'll hear him louder."
- **Arc:** Ch3: camp lore; a breakfast triangle rings faintly at 4 a.m. at Sawdust Hollow every night. It is Corny's alarm, rigged with a string to his boot so that he wakes for his watch (a Plunkett habit he can't break). After `ch3_corny_on_watch`, Cash can take the string off or leave it. If he takes it off, the ringing stops and Sockeye is heartbroken ("He's moved on. They do that.").

#### Una Merrow · `chr_una`
**Job:** telegraph lineman · **Voice:** practical, aggrieved, squirrel-obsessed · **First appears:** Ch3 free roam (on the line near Sawdust Hollow)
**Hook:** Keeps finding a neat tap on the telegraph line half a mile from Sawdust Hollow. Blames squirrels. Very clever squirrels.
- **Greeting:** "Have you seen a squirrel with a pair of pliers? Don't laugh. I've got evidence."
- **High honor:** "I've stopped mending that tap. If the squirrels want to talk to someone that badly, who am I?"
- **Low honor:** "I've reported the tap to the company. And you. You look like a squirrel."
- **Arc:** Ch3 (`ch3_corny_on_watch`): the tap is Corny's; following him to it is the mission's first step, and Una's complaints are the in-world clue. After the mission, if Corny is forgiven, he removes the tap and leaves Una an apology note "from the squirrels".


### Splinter: Post, Pond and Hotel

#### Roxana Teel · `chr_roxana`
**Job:** postmistress of Splinter · **Voice:** tidy, superstitious, keeps everything · **First appears:** Ch3 free roam
**Hook:** Has never thrown away a letter. Has eighty-one in violet ink for "Master Cornelius, c/o Any Post Office", and has started answering them, kindly, to stop the sender worrying.
- **Greeting:** "Post's in. Nothing for you. I can tell by your face. Nobody writes to that face."
- **High honor:** "You look like a man whose mother worries. I'll post you a stamp. Write to her. Somebody should."
- **Low honor:** "I've no letters for you and I'll lose any that come."
- **Cover:** "The lady with the violet ink says her son 'speaks to his horse in French'. You were just speaking to your horse in French. Were you." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3: she has been replying to Honoria's letters "on behalf of the Territory's postal service", assuring her that Master Cornelius is surely well. Honoria has replied to *her*. Ch7 (`ch7_mother`): Honoria mentions "a very sweet postmistress in Splinter" who writes every week. Epilogue: Roxana is invited to the picnic.

#### Tove "Pondie" Larkspur · `chr_pondie`
**Job:** pond monkey (log-pond worker) · **Voice:** wet, cheerful, balance-proud · **First appears:** `ch3_splinter`
**Hook:** Works the Splinter log pond with a pike pole, running across floating logs all day to steer them to the mill. Taught Birl Rask to birl. Has never fallen in.
- **Greeting:** "Don't step on that one. Or that one. Or that one. Step on *that* one."
- **High honor:** "You crossed the whole pond without falling in. Do you know how long it took me? Four years. Four *years*."
- **Low honor:** "*(nudges your log with her pole)* Whoops."
- **Cover:** "You cross the logs like you've been taught to cross a ballroom. Heel, toe, never look down. Somebody's governess would be proud." `[COVER -2 if gang in earshot]`
- **Arc:** Ch3 (`ch3_splinter`): practice for the log roll (she coaches; each lesson makes the final easier). Ch3 (`ch3_sawmill`): the pond is part of the escape route; she steers the logs to make a bridge if she likes him.

#### Iolo Fairlow · `chr_iolo`
**Job:** manager, the Timberline Hotel (for H.T. visitors) · **Voice:** snooty, gloved, frightened of the register · **First appears:** Ch3 free roam
**Hook:** Runs the one hotel in Splinter fit for company men. Insists on proper registration, and pales when a scruffy outlaw signs the register in a suspiciously elegant copperplate.
- **Greeting:** "The Timberline is for company guests and their... guests. Are you a guest? Of a guest?"
- **High honor:** "You may have the river room. At the logger's rate. I don't know why I said that. Your penmanship is very persuasive."
- **Low honor:** "We're full. We're full of people who aren't you."
- **Cover:** "*(reading the register)* 'C. Calloway.' What a beautiful hand. A fine Spencerian. Taught, not learned. You'll have had a writing master." `[COVER -5 if gang in earshot; the signature Habit Check: write neatly / scrawl | -5] {prompt}`
- **Arc:** Ch3: hotel (save, bath; a "proper" bath here makes Scrubbed worse). Ch3 (`ch3_gilded_comet` aftermath): Plunkett agents take the whole second floor and fill it with flowers. Ch7: moves to the Grand Terminus Grand Hotel and is on the desk the night of `ch7_terminus_by_night`.

#### Seraphine Adair · `chr_seraphine`
**Job:** schoolteacher, Splinter · **Voice:** kind, firm, overworked · **First appears:** Ch3 free roam
**Hook:** Teaches sixty logger children in one room on company-scrip wages. Uses sawdust for sums. Has asked the company for slates eleven times.
- **Greeting:** "Come in, come in. Don't step on the arithmetic."
- **High honor:** "Somebody left a crate of slates on the step. Sixty. Exactly sixty. I'm not going to ask how anyone knew."
- **Low honor:** "The children have been asking about you. I've told them to stay away from men with guns. I've pointed at you as an example."
- **Arc:** Ch3: optional good deed: steal slates from the company store's back room in `ch3_company_town` (honor +5). Ch3: the children write thank-you letters, which Pip reads aloud at camp, with feeling. Epilogue: runs the Fair Shake school, which is paid in money.

### The High Flume and Widowmaker Trestle

#### Orvis Swank · `chr_orvis`
**Job:** walker of the lower flume (below Zillah Hoyle's flume head) · **Voice:** old, nervous, hates speed · **First appears:** `ch3_flume_ride`
**Hook:** Walks the lower two kilometres of the Gallows Ridge flume with a mallet and a bucket of pitch and has never once ridden it. Considers anyone who does "a log with ideas".
- **Greeting:** "Don't. Whatever you're thinking. Don't."
- **High honor:** "If you're going to ride it, ride it in the middle and keep your knees soft. And then *never tell me about it*."
- **Low honor:** "Ride it. Go on. I'll open the sluice extra."
- **Arc:** Ch3 (`ch3_flume_ride`, aftermath): finds an agent's cushion jammed in a joint of his flume and is still angry about it ("Cushions! In a *flume*!"). Ch3: keeps the cushion.

#### Greer "Shingle" Ruhl · `chr_shingle`
**Job:** flume rider and log driver · **Voice:** wild, joyful, wet · **First appears:** Ch3 free roam
**Hook:** Rides logs down the flume for a living, to clear jams. Has ridden it nine hundred times and still screams the whole way.
- **Greeting:** "Ride with me! It's terrifying! It's *wonderful*! It's both, mostly terrifying!"
- **High honor:** "That run you did? With the agents behind you and a string trio on a raft? Best run I've ever seen. I cried."
- **Low honor:** "You rode it ugly. Elbows everywhere. The flume doesn't like ugly."
- **Arc:** Ch3: a flume-riding time-trial activity (practice for `ch3_flume_ride`). Ch3 (`ch3_flume_ride`): if met before, she is at the waterfall drop and helps (cuts a lasso). Epilogue: rides the flume one last time with Sawdust Kinney, who is now big enough.

#### Cubert Bright · `chr_cubert`
**Job:** fire-bucket man on the Widowmaker Trestle (day shift; Halvard Sturgis walks it at night) · **Voice:** quavering, brave anyway · **First appears:** Ch3 free roam
**Hook:** Refills the fire barrels along the 600-metre Widowmaker Trestle every day. Is terrified of heights. Has done it for fourteen years and envies Halvard Sturgis, who does it at night, when you can't see the bottom.
- **Greeting:** "*(clinging to a rail)* Evening. Don't look down. I don't. I've never seen the bottom."
- **High honor:** "You walked me back to the end when my lantern blew out. I won't forget it. I'll forget the walk. I'll remember you."
- **Low honor:** "If you're planning something on our trestle, I'll tell Halvard. He'll... he'll be very upset."
- **Arc:** Ch3: lore and a scouting opportunity for `ch3_gilded_comet` (he knows the switch, and which barrels are empty). Ch3 (`ch3_gilded_comet`, aftermath): heard it from Halvard and tells it as a ghost story; if honor is high, the ghost lent him a coat. Ch7: is at the Convention with the Splinter crowd and stands at the very back, by a wall.

#### Cyrenius Pembridge · `chr_cyrenius`
**Job:** dining-car head waiter, the Gilded Comet (under chief steward Thornton Garrick) · **Voice:** silken, unflappable, terrifyingly courteous · **First appears:** `ch3_gilded_comet` 
**Hook:** Served the Harrowgate family car for twenty years before the Comet. Has never let gunfire interfere with a fish course.
- **Greeting:** "Will the gentleman be dining with us, sir? There's a sole."
- **High honor:** "The gentleman tipped me in a gunfight. I shall dine out on it, sir. I shall dine out on it for *years*."
- **Low honor:** "The gentleman will not be dining with us. The gentleman will be dining *on* us, it seems."
- **Cover:** "Sir prefers the sole meunière, no capers, as he did when he was nine. I took the liberty. *(beat)* Sir has gone a colour. Shall I open a window?" `[COVER -10 if Pratt arrives in the dining car; canon choice in ch3_gilded_comet] {prompt}`
- **Arc:** Ch3 (`ch3_gilded_comet`): the sole. If tipped (honor +1), he gives Cash the observation-car key, a shortcut. Ch7: is in charge of catering at the Convention, and at the gala dinner he serves a sole, no capers, to the seat with Cash's name on Mrs. Marchbanks's chart.

#### Louisa Penrith · `chr_louisa`
**Job:** pianist, the Gilded Comet's parlour car · **Voice:** world-weary, show-must-go-on · **First appears:** `ch3_gilded_comet`
**Hook:** Plays the parlour-car piano under a portrait of the Harrowgate heir. Keeps playing through anything.
- **Greeting:** "Request? I do everything. I do it while being robbed, if necessary."
- **High honor:** "You turned his portrait to the wall. I've been wanting to do that for a year. He has such *disappointed* eyes."
- **Low honor:** "I'm playing something sad. It's for the train."
- **Cover:** "*(as the gunfight starts, she modulates into the Quadrille without thinking)* ...Sorry. Habit. They always want that one in this car. *(looks at Cash, who is humming)* Oh." `[COVER -5 if a gang member is in the car; Habit Check: hum / don't | -2]`
- **Arc:** Ch3 (`ch3_gilded_comet`): the piano keeps going through the parlour-car fight. Ch7: plays the Palace of Progress ballroom and refuses to play the Quadrille, out of loyalty, until roll call.

#### Einar Lindgren · `chr_einar`
**Job:** hermit, under the Widowmaker Trestle · **Voice:** gleeful scavenger · **First appears:** Ch3 free roam (gorge floor)
**Hook:** Lives on the gorge floor and furnishes his cabin with what falls off trains. Has a dining chair, a bathtub, a mail sack and half a piano.
- **Greeting:** "Did you drop something? Everybody drops something. I've got a bishop's hat."
- **High honor:** "You dropped a gold watch last week. I kept it safe. Here. I wound it. It's a nice watch. Engraved. 'C.'"
- **Low honor:** "Whatever you drop, I keep. That's the rule. Drop something nice."
- **Cover:** "After the big job, a whole car rolled back down the spur in the fog. Grey car. I went through it. There's a wardrobe full of your size. Evening coats. A *bath*." `[COVER -5 if gang in earshot; only if the Courtesy was uncoupled in ch3_gilded_comet] {prompt}`
- **Arc:** Ch3 (`ch3_gilded_comet` aftermath): the Courtesy rolled back into the fog. Einar has looted it. A side errand: recover Mr. Pomfrey's things (the sandwich basket, the razor, the cravat iron). Return them to Pomfrey at the next Plunketting for a unique wake line ("Sir found my *razor*. Sir is a *saint*."). Epilogue: sells his half-piano to Cadmus Pardew.

#### Jairus Okeke · `chr_jairus`
**Job:** sleeping-car porter, the Gilded Comet · **Voice:** dignified, dry, sees everything · **First appears:** `ch3_gilded_comet`
**Hook:** Has made up the berths of every board member on the H.T. and could tell the Marshal more than any ledger. Nobody has ever asked him.
- **Greeting:** "Evening, sir. Berth's made. Mind the gunfire."
- **High honor:** "You told the passengers to get down before you told your own people. That's a passenger man. I'll remember."
- **Low honor:** "I'll make your berth. I'll make it lumpy."
- **Cover:** "Your uncle snores in B-major and tips in buttons. Your father tipped in silver and said my name. *(beat)* I'm only talking, sir. I'm a talker. Your friends aren't listening." `[COVER -5 if a gang member is within earshot] {prompt}`
- **Arc:** Ch3 (`ch3_gilded_comet`): if Cash protects the passengers (honor +5), Jairus hides the strongroom car's spare key in a berth for him. Ch6 (`ch6_bligh`): if found again (Grand Terminus, `ch7_the_big_city` hub), he gives the Marshal a list of every night Thaddeus and Coldwell shared a car. Epilogue, People's Line: the line's head conductor. He insists on the title "Mister".

### Fair Shake (the loggers' co-op)

#### Leif Haugstad · `chr_leif`
**Job:** chairman of the Fair Shake co-op · **Voice:** slow, democratic, never finishes a vote · **First appears:** after `ch3_company_town`
**Hook:** Elected chairman of the new co-op by a show of hands. Has called a vote on everything since, including whether to call votes.
- **Greeting:** "Welcome to Fair Shake. We're paid in money. We're voting on what kind."
- **High honor:** "The co-op has voted. You're an honorary member. Forty to nothing. Two abstained; they were asleep."
- **Low honor:** "The co-op has voted. You're not welcome. Forty to nothing. The two who were asleep would have voted the same."
- **Arc:** Ch3: Fair Shake is founded with the goods the gang handed out in `ch3_company_town` (only if the store was robbed and distributed, which is the main path). Ch7, People's Line: Fair Shake votes to ship its timber on the line, 42 to nothing.

#### Karin Moe · `chr_karin`
**Job:** co-op sawyer · **Voice:** loud, joyful, proud · **First appears:** after `ch3_company_town`
**Hook:** Runs the co-op's one small sawmill, which used to be a company mill nobody wanted. It runs on a creek and her temper.
- **Greeting:** "First board's sold! In money! Real money! I'm going to frame the money!"
- **High honor:** "Here: a board. Cut it for you myself. It's a good board. Don't use it for anything. Just have it."
- **Low honor:** "If you're company, get out. If you're not, get out anyway, I'm busy."
- **Arc:** Ch3: the co-op's first sale is a short side job (deliver a wagon of boards to Splinter past the company bulls). Epilogue: the People's Line's cars are built from her boards.

#### Torben Sandvik · `chr_torben`
**Job:** co-op blacksmith · **Voice:** quiet, careful, burns the candle at both ends · **First appears:** after `ch3_company_town`
**Hook:** Used to shoe company mules for scrip. Now shoes co-op mules for money and charges them less.
- **Greeting:** "Shoes, nails, chains. All honest. All paid for."
- **High honor:** "Your horse is shod for nothing. Your gang made this place happen. A horse is the least we can do."
- **Low honor:** "Not for you. Go to the company smith. He'll overcharge you. He'll overcharge you in *scrip*."
- **Arc:** Ch3: horse services. Ch4: forges the climbing irons the gang needs for the Hollerhorns, as a gift; they arrive at Frostbite Ridge on a mule.

#### Sigrid Waverly · `chr_sigrid`
**Job:** co-op cook and mother of seven · **Voice:** generous, laughing, no-nonsense · **First appears:** after `ch3_company_town`
**Hook:** Runs the Fair Shake cookhouse, which allows talking at the table, as a political position.
- **Greeting:** "Sit, eat, talk! We talk here! We *voted*!"
- **High honor:** "You said grace like a bishop and ate like a logger. That's the best kind of man. We voted on it."
- **Low honor:** "Eat quick and say nothing. We still talk. We just don't talk to *you*."
- **Arc:** Ch3: provisions (cheap, big portions). Ch3 (`ch3_sawmill`): sends food to the gang as they flee up the ore road; Pip carries the basket all the way to Frostbite Ridge.

#### Pernille Ask · `chr_pernille`
**Job:** co-op scaler (log measurer) · **Voice:** strict, fair, square · **First appears:** after `ch3_company_town`
**Hook:** Measured logs for the company and was told to under-count every load by a tenth. She kept the real numbers in her boot. Now she gives the co-op the real numbers, out loud.
- **Greeting:** "Ninety-two board feet. That's the real number. Write it down."
- **High honor:** "I kept the real numbers for three years. Seven thousand dollars short. To these men. I'll give you the book; you'll know who to give it to."
- **Low honor:** "You'd be short. I can tell. You've got short written all over you."
- **Arc:** Ch3: gives Cash her boot book (*new flag* `scaler_book`), proof of the company's under-counting, if honor is high. Ch6 (`ch6_bligh`): the book is a supporting document for the Marshal. Ch7: testifies in the gallery if `ledger_delivered`.

#### Reidun Holte · `chr_reidun`
**Job:** Fair Shake co-op schoolteacher and ledger-keeper's sister · **Voice:** careful, earnest, hopeful · **First appears:** after `ch3_company_town`
**Hook:** Came to Fair Shake from the company town with nothing but a box of books and a pupil list. Has sixty pupils and nine books.
- **Greeting:** "If you've got a book you don't need, I've got sixty children who need it."
- **High honor:** "The crate of books on our step. Sixty-one. One for each child and one for me. Who counts like that?"
- **Low honor:** "Please don't bring guns near the school. Please."
- **Arc:** Ch3: an optional good deed (books: from the Whisper Lake Lodge library, if Cash visited; honor +5, and Cover -2 if any gang member saw him load the books, because they're in Latin). Epilogue: the Fair Shake school is in Whisper Lake Lodge in the People's Line ending (see `chr_ivar`).

### Far Enough (end-of-line logging camp)

#### Hildegard "Hilde" Sorensen · `chr_hilde`
**Job:** camp boss · **Voice:** commanding, flat, end-of-the-world calm · **First appears:** Ch3 free roam
**Hook:** Runs the last camp on the line. The company sends the men it doesn't want to Far Enough. She sends them home better men, or doesn't send them at all.
- **Greeting:** "This is Far Enough. You've come too far. Everybody has. Sit down."
- **High honor:** "You can stay. The men like you. Well. They don't hate you. That's liking, out here."
- **Low honor:** "Turn round. The road out is the same as the road in. Use it."
- **Arc:** Ch3: Far Enough is the deepest logging camp, and a place to lie low from Ironside (a systemic hideout: wanted level drains faster). Ch3: when Cadoc Scrope is demoted here after `ch3_company_town`, she gives him the job of washing dishes. He improves.

#### Lachlan Bain · `chr_lachlan`
**Job:** high climber (tree topper) · **Voice:** shouts from 60 metres up, calm on the ground · **First appears:** Ch3 free roam
**Hook:** Climbs the tallest firs and saws off their tops. Lives up there most of the day. Has a better view of the Whisperpines than any map.
- **Greeting:** "*(from very high)* HELLO! *(climbs down, slowly)* Hello."
- **High honor:** "From the top of the big spruce I saw grey coats on the Splinter road, a dozen. Thought you'd want to know before they got here."
- **Low honor:** "*(from very high)* I CAN SEE YOU. EVERYONE CAN SEE YOU."
- **Arc:** Ch3: a climbing activity; a viewpoint that reveals Ironside and agency markers. Ch3 (`ch3_sawmill`): his warning (high honor) gives Hen's warning an extra minute. Ch4: is hired to top the head-frame at the Glory Hole Mine and waves from it.

#### Luther Tapley · `chr_luther`
**Job:** chore boy, age 15 · **Voice:** shy, worshipful, hard worker · **First appears:** Ch3 free roam
**Hook:** Fetches, carries, chops, sweeps and dreams. Wants to be an outlaw because outlaws, from what he's read, don't have to sweep.
- **Greeting:** "Do outlaws sweep? Be honest."
- **High honor:** "I told Hilde I want to be like you. She said 'which part?' I said 'the nice part'. She said that's allowed."
- **Low honor:** "I don't want to be an outlaw any more. I'll sweep."
- **Arc:** Ch3: an apprentice-errand chain (three small tasks); Pip becomes friends with him and teaches him "outlaw manners" (Cash's manners). Ch5: has run away to the Scorch to join the gang and must be talked into going home (`ch5_mild_peril` ambient).

#### Rebekah Tolliver · `chr_rebekah`
**Job:** bullwhacker (ox teamster) · **Voice:** sing-song to oxen, scorching to people · **First appears:** Ch3 free roam
**Hook:** Drives a team of eight oxen named for the virtues. Patience is the leader. Charity bites.
- **Greeting:** "Mind Charity. She'll have your sleeve. Patience, *walk on*."
- **High honor:** "Temperance likes you. Temperance doesn't like anybody. Not even the Marshal, and she's named after her."
- **Low honor:** "Prudence, Fortitude, *stand*. Charity... go on. Go on, girl."
- **Arc:** Ch3: skid-road hauling activity. Note the ox named Temperance: Bligh, if she ever passes, asks whether it's a joke. Ruby says it's an ox.

#### Ithamar Polwhele · `chr_ithamar`
**Job:** saw filer · **Voice:** precise, tender, sings to steel · **First appears:** Ch3 free roam
**Hook:** Files every crosscut saw in camp by ear. Can hear a dull tooth across the clearing. Thinks of saws as instruments, which they are.
- **Greeting:** "Hear that? Tooth eleven's tired. Excuse me."
- **High honor:** "I'll sharpen your knife. And your spurs. And your wit, if you'll sit still."
- **Low honor:** "Dull. All of you. Dull."
- **Arc:** Ch3: weapon-maintenance vendor (knives, axes). Ch3 (`ch3_splinter`): sharpens the two-man saw Cash and Hob use, if asked, making the minigame easier.

#### Cathal Shea · `chr_cathal`
**Job:** camp fiddler · **Voice:** wicked grin, competitive · **First appears:** Ch3 free roam
**Hook:** Plays the fiddle in the bunkhouse every night and has heard there's a fiddler in the Grim Particulars who thinks he's good.
- **Greeting:** "You're with the fiddler? Tell him I'm better. Tell him in those words."
- **High honor:** "Tell your fiddler I learned his tune off the wind. The rich-fella one. It's good. Tell him it's good. Don't tell him I said."
- **Low honor:** "I've written a reel about you. It's short and it ends badly."
- **Arc:** Ch3: challenges Amos to a fiddle duel (a camp event at Sawdust Hollow if Cash delivers the challenge; Absalom refuses to judge and then judges). Epilogue: plays at the picnic with Amos; they still don't agree.

#### Isla Haig · `chr_isla`
**Job:** camp clerk and timekeeper · **Voice:** dry, bookish, sideways · **First appears:** Ch3 free roam
**Hook:** Keeps the time book and the scrip book at Far Enough. Reads Latin to herself at night from a grammar she found in a dead surveyor's pack.
- **Greeting:** "Name for the time book? Real or the one you use?"
- **High honor:** "You helped me with the third declension. Don't worry; I won't tell your scholar friend. He's been at me with 'carpe per diem'."
- **Low honor:** "You're in the book. Under 'trouble'. In Latin. It sounds worse."
- **Cover:** "You read the inscription in my grammar's flyleaf aloud. *Correctly.* Nobody's ever read it correctly. Not even the dead surveyor." `[COVER -5 if Pratt is present; HABIT CHECK: read it / mumble | -5]`
- **Arc:** Ch3: optional tutoring (Latin; Pratt-adjacent). If Pratt is In the Know (Hard Questions), he and Isla study together in Ch4 by letter.

### Mind Your Head (under the Leaning Giant)

#### Manasseh Nutley · `chr_manasseh`
**Job:** shingle-maker, founder of Mind Your Head · **Voice:** serene, stubborn, faith in trees · **First appears:** Ch3 free roam
**Hook:** Built his house under a ninety-metre fir leaning at twenty degrees, on the grounds that it has leaned for two hundred years and isn't going to start falling now.
- **Greeting:** "Mind your head. It's in the name. It's not a warning. It's just good advice."
- **High honor:** "You're welcome under the tree. The tree likes you. I can tell; it hasn't fallen on you."
- **Low honor:** "The tree doesn't like you. I'd move."
- **Arc:** Ch3: lore. Ch4 (offscreen): a gale. Epilogue: the tree is still standing. It's leaning a little more. Manasseh says it's "settling".

#### Patience Nutley · `chr_patience`
**Job:** Manasseh's daughter, shingle-maker · **Voice:** nervous, scientific, has measured the lean · **First appears:** Ch3 free roam
**Hook:** Has measured the Leaning Giant every day for six years. It leans one hair more per year. She has calculated when it will fall and she won't tell anyone, because her father would be insufferable either way.
- **Greeting:** "Don't stand there. Or there. Stand here. *Here* is fine. For about forty years."
- **High honor:** "You checked my sums. They were right. Thank you. Now I can be frightened properly."
- **Low honor:** "Stand under it. Go on. Stand right there."
- **Cover:** "You did the trigonometry in your head. In your *head*. Where did a cowboy learn cosines?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3: optional puzzle errand: check her measurements (a short spyglass task). Epilogue: Winnie, in the Cousin or People's Line ending, hires her as a surveyor.

#### Imelda Fairgrieve · `chr_imelda`
**Job:** mushroom forager · **Voice:** hushed, enthusiastic, slightly alarming · **First appears:** Ch3 free roam
**Hook:** Knows every mushroom in the Whisperpines. Eats most of them. Is fine. Mostly.
- **Greeting:** "Try this. No, *that* one. Not the other one. The other one is for enemies."
- **High honor:** "These are chanterelles. The best. I only give them to people I'd mind losing."
- **Low honor:** "Try this one."
- **Cover:** "You said 'cèpes' instead of 'boletes'. With the accent. You've eaten these off a silver plate, haven't you." `[COVER -2 if gang in earshot]`
- **Arc:** Ch3: foraging activity (nature agent). Ch3: sells Dee chanterelles; Dee's stew is, briefly, a different stew. Nobody believes her.

#### Ole Brisk · `chr_ole`
**Job:** shingle splitter · **Voice:** rhythmic, one word per stroke · **First appears:** Ch3 free roam
**Hook:** Splits cedar shingles all day with a froe and mallet and speaks only on the downstroke.
- **Greeting:** "*(thock)* Morning. *(thock)* Nice. *(thock)* Horse."
- **High honor:** "*(thock)* Good. *(thock)* Man. *(thock)* You."
- **Low honor:** "*(thock)* Go. *(thock)* Away. *(thock)* Now."
- **Arc:** Ch3: ambient. Ch3: if Cash pays for the Splinter chapel roof (see Thankful Rouse), Ole splits every shingle for it and says, in one stroke each, "Roof. For. God. Paid. By. Who?"

#### Lettice Thursby · `chr_lettice`
**Job:** postwoman on the skid roads, by mule · **Voice:** gossipy, efficient, reads postcards · **First appears:** Ch3 free roam
**Hook:** Carries the mail from Splinter out to Mind Your Head, Fair Shake and Far Enough on a mule named Tuesday. Reads every postcard aloud "for quality control".
- **Greeting:** "Post! Nothing for you. There's a postcard for Mr. Nutley from his sister. She's well. Her knee isn't."
- **High honor:** "There's a letter for the Hollow in violet ink. I didn't read it. I'm lying, I read the envelope. It's lovely handwriting."
- **Low honor:** "No letters for you. And Tuesday doesn't like you."
- **Arc:** Ch3: carries Honoria's letters to the Hollow (`letters_*` thread). If Cash intercepts her before she reaches camp, he can take the letter (no Cover loss); if not, Pip collects it (Cover -5 if Pip reads the "Master Cornelius" line). Ch4: carries the post as far as the Hollerhorn foothills and passes it to a Pickaxe carrier.


### Splinter: More Townsfolk

#### Barnet Oddie · `chr_barnet`
**Job:** barber and bath-keeper, pine-tar soap specialist · **Voice:** gruff, proud of his soap · **First appears:** Ch3 free roam
**Hook:** His pine-tar soap removes sap, grease, bear smell and, as it turns out, the smell of lavender. The only bath in the Territory that makes a man *less* clean-looking.
- **Greeting:** "Bath? It'll sting. It's meant to. That's how you know it's working."
- **High honor:** "Have a bar on me. You'll smell like a logger for a week. Some men pay extra for that."
- **Low honor:** "Cold water. And the soap's the old batch. Good luck."
- **Cover:** "You smell like a lady's dressing table, friend. Bowler fellas bring men in smelling like that. Get in the tub. Quick, before your people notice." `[a cure for Scrubbed: COVER +2 the first time, as a decoy]`
- **Arc:** Ch3: the region's Scrubbed cure (systems: bath removes Scrubbed and adds a logger smell that counts as "roughing it", +1 Cover). Ch3 (`ch3_flume_ride`): if Cash is Plunketted, Barnet is on the logging spur when the Courtesy stops, waving a bar of soap.

#### Fern Ashby · `chr_fern`
**Job:** garland-maker and florist · **Voice:** sweet, mercantile, curious · **First appears:** Ch3 free roam
**Hook:** Makes pine garlands for weddings and funerals. Has just had the biggest order of her life: two hundred metres of garland, "rustic woodland theme", for a very cheerful large lady with a lasso on her hat.
- **Greeting:** "Garland? Wreath? I've got two hundred metres spoken for, but I can spare a sprig."
- **High honor:** "The cheerful lady asked me where the outlaws camp. I told her the other side of the river. You're not on the other side of the river."
- **Low honor:** "I told the cheerful lady exactly where you are. She tipped. Garlands are a hard business."
- **Arc:** Ch3: running thread 4 (Mabel's themes). Ch3 (`ch3_flume_ride`): the flume-bottom banner is wrapped in her garlands. Ch4: Mabel has ordered snow-white garlands for Pickaxe; Fern sends them with a note: "Good luck with whoever it is. He seemed nice."

#### Stellan Voss · `chr_stellan`
**Job:** tailor, maker of logger's "tin pants" · **Voice:** precise, measuring, aghast · **First appears:** Ch3 free roam
**Hook:** Makes the waxed-canvas trousers loggers wear, so stiff they stand up by themselves. Has never had a customer who knew his own inseam to the eighth of an inch.
- **Greeting:** "Tin pants? Stand still. They're stiffer than you are. For now."
- **High honor:** "I've put a double seat in yours. No charge. You're going to be sitting on a log a great deal, I imagine."
- **Low honor:** "I'll make them a size small. They'll stand up without you."
- **Cover:** "*(measuring)* Thirty-three and seven-eighths. You *said* thirty-three and seven-eighths before I measured. Nobody knows their inseam to the eighth unless a man in Grand Terminus has been saying it to them since they were four." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3: clothing vendor (logger outfit: a Cover-positive outfit that counts as "roughing it"). Ch7: the Grand Terminus tailors Sloane & Sons (canon shop sign) have his inseam note on file, forwarded by the agency, which he considers "a breach of confidence between a man and his trousers".

#### Biddy Kinney · `chr_biddy`
**Job:** logger's daughter, age 9, Sawdust Kinney's sister · **Voice:** suspicious, sticky, sharp · **First appears:** Ch3 free roam
**Hook:** Collects the brass casings Ironside men leave behind. Has a jar of them. She knows exactly which men shot at Splinter and keeps a list.
- **Greeting:** "Are you a grey coat? Show me your bullets. Grey coats have shiny ones."
- **High honor:** "I gave the Marshal my jar. She said 'thank you, deputy'. I'm a deputy. Don't tell Rollin."
- **Low honor:** "You're on my list. Not the grey-coat list. The other list. It's shorter. It's worse."
- **Arc:** Ch3 (`ch3_sawmill`): after the fight she collects Ironside casings; if Cash brings her one with the Ironside stamp, she gives him her jar. Ch6 (`ch6_bligh`): the jar is in the Marshal's pile (count fifteen against Ironside). Bligh, reading, says "Somebody's raised that child right."

### Sawdust Hollow and the Logging-Railway Yard (continued)

#### Lemoyne Tuckett · `chr_lemoyne`
**Job:** mule-skinner who supplies Sawdust Hollow · **Voice:** cheerful, deaf to his mules' complaints · **First appears:** `ch3_splinter`
**Hook:** Brings flour, coffee and cartridges to the Hollow on six mules, each of whom has filed a grievance.
- **Greeting:** "Supply train! Mind Gertie, she's in a mood. They're all in a mood. It's a mood train."
- **High honor:** "Extra coffee in the bottom sack. Don't tell Virgil. He'll want to account for it."
- **Low honor:** "Prices up. The mules voted."
- **Arc:** Ch3: camp provisions delivery (systems: if Dee's supplies are low, Lemoyne restocks). Ch3: the agency sends a crate of fine soap disguised as flour on his mules; opening it in camp is a Cover hazard (-5 if a gang member opens it; Corny, if In the Know, intercepts it).

### The Widowmaker Trestle (continued)

#### Fabian Reed · `chr_fabian`
**Job:** conductor of the Gilded Comet · **Voice:** precise, punctual, unshakeable · **First appears:** `ch3_gilded_comet`
**Hook:** Has never once punched a ticket late. Punches tickets during the robbery because the passengers are still passengers.
- **Greeting:** "Ticket, please. *(bullets)* Ticket, please."
- **High honor:** "You let me finish the carriage. Very few robbers let me finish the carriage."
- **Low honor:** "You haven't got a ticket. I'm noting it. I'm noting *all* of it."
- **Arc:** Ch3 (`ch3_gilded_comet`): ambient during the fight. Ch7 (`ch7_union_terminal`): conducts the train in the station shootout, punching tickets. Epilogue, People's Line: refuses to work on a line where horses ride free. Then rides it on his day off.

### Far Enough (continued)

#### Tadhg Ruark · `chr_tadhg`
**Job:** bunkhouse storyteller and retired faller · **Voice:** tall-tale grandeur · **First appears:** Ch3 free roam
**Hook:** Tells the bunkhouse every night about Old Grandmother, the tallest tree in the Whisperpines, which he claims to have felled in 1861 and which is still standing.
- **Greeting:** "Did I ever tell you about Old Grandmother? I felled her. She didn't fall. She's polite like that."
- **High honor:** "You listened to the whole thing. You laughed in the right place. The right place is nowhere. You found it."
- **Low honor:** "No story for you. You'll have to make up your own. You've got the face for it."
- **Arc:** Ch3: Old Grandmother is a landmark (see Hieronymus Peel). Ch3: if Cash and Old Wick ever meet Tadhg (Old Wick visits Far Enough in camp chatter), they agree they were both at the same felling in 1861. Neither was. Both were.

### Mind Your Head (continued)

#### Elspeth Tregunna · `chr_elspeth`
**Job:** tree-sitter (she lives in the Leaning Giant's lower branches) · **Voice:** serene, high above, slightly smug · **First appears:** Ch3 free roam
**Hook:** Moved into the Leaning Giant's first branch fifteen years ago "to save the tree from the company". The company forgot about the tree. She didn't come down.
- **Greeting:** "*(from a branch)* Morning. Don't stand there. Manasseh's opinions about the lean are wrong."
- **High honor:** "You sent up a basket of bread. On a rope. Without being asked. I've decided you can visit."
- **Low honor:** "*(drops a pine cone, accurately)*"
- **Arc:** Ch3: a climbing viewpoint. Ch7, if `ledger_delivered`: the Leaning Giant and the old growth around Quiet Please are named a reserve by the new Chair, at Winnie's suggestion; Elspeth comes down, for the first time, to read the notice, and goes back up.

### Quiet Please (in the old growth)

#### Hieronymus Peel · `chr_hieronymus`
**Job:** naturalist · **Voice:** whispers, all the time, furious when others don't · **First appears:** Ch3 free roam
**Hook:** Has spent eleven years recording "the whisper of the pines" in notebooks. Put up a sign at the edge of the old growth reading QUIET PLEASE. The settlement is named after the sign.
- **Greeting:** "*(whispering)* Shh. *(whispering)* Listen. *(whispering)* That's the forest saying 'go away'."
- **High honor:** "*(whispering)* You walked through without breaking a stick. I've added you to the list of quiet things. You're between the owl and the moss."
- **Low honor:** "*(not whispering, for once)* OUT."
- **Cover:** "*(whispering)* You whispered back. In Latin. 'Pinus ponderosa.' I've been alone eleven years and nobody's ever whispered back in Latin." `[COVER -5 if Pratt or Pip is present] {prompt}`
- **Arc:** Ch3: stealth-training ground (he scores your footsteps). Leads to Old Grandmother, the oldest tree in the Territory (landmark; a hidden collectible in its hollow: a tin box with a child's note, "C.P.H. was here 1874. So was a bear."). Ch3 (`ch3_the_bear_facts`): he is appalled by the dime novelist and helps Cash find the bear first.

#### Katherine "Bruin Kate" Dunstable · `chr_kate`
**Job:** bear hunter and guide · **Voice:** gravel, unhurried, respects bears more than people · **First appears:** `ch3_the_bear_facts`
**Hook:** Has hunted bears in the Whisperpines for thirty years. Has refused to guide the dime novelist. Will guide Cash, if he promises not to wrestle it.
- **Greeting:** "If you're here to wrestle a bear, go home. If you're here to understand one, sit down."
- **High honor:** "You let the sow and her cubs go. That's the right call. I'd have shot you for the wrong one."
- **Low honor:** "You hunt like a man with a cover to sell. No guiding for you."
- **Arc:** Ch3 (`ch3_the_bear_facts`): the optional expert who makes tracking easier. When Barty arrives in the bear suit, she looks at him for a long time and says: "That's not a bear. That's a cry for help." Epilogue: hunts a legendary bear with Hen, if Hen is In the Know, and they never say a word all day.

#### Wat Hebden · `chr_wat`
**Job:** charcoal burner · **Voice:** coughing, cheerful, invisible under soot · **First appears:** Ch3 free roam
**Hook:** So black with charcoal dust that nobody recognises him. He recognises everybody.
- **Greeting:** "Don't know me? Nobody does. I know you, though. You've been here before."
- **High honor:** "If a man wanted to hide his face, a bit of my dust would do it. Here. Rub it on. You'll look like nobody."
- **Low honor:** "I know who you are. I know who you *were*. Shall I say it loud?"
- **Cover:** "You came through here when you were thirteen, with your father's hunting party, and you were the only one who said good morning to me. I'm only saying. *(winks, invisibly)*" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3: sells charcoal-dust disguise (systems: a consumable that lowers recognition by agents for one hour). Ch3 (`ch3_sawmill`): appears on the old ore road and points the gang the right way. Ch4: Barty Finch buys a sack of dust and comes as a chimney sweep to Pickaxe.

#### Ragnhild Narum · `chr_ragnhild`
**Job:** Territory forest warden · **Voice:** stern, precise, lonely · **First appears:** Ch3 free roam
**Hook:** The Territory's only forest warden, with a badge, a horse and four hundred square kilometres. Is trying to stop the H.T. from clear-cutting the old growth. Has been sending reports to Grand Terminus for six years. They come back unopened.
- **Greeting:** "Warden. Territory Forest Service. It's just me. I'm the Service."
- **High honor:** "If the old growth ever comes up at a meeting in Grand Terminus, I'd be grateful if someone mentioned the warden. Just mentioned her."
- **Low honor:** "You cut a living tree for a camp fire. I'm writing you a fine. I'll send it to Grand Terminus. They won't open it, but I'll send it."
- **Arc:** Ch3: hunting and fishing licences (systems: legal hunting tags). Ch7: in the Chairman (high honor), Cousin or People's Line endings, her unopened reports are opened, by Winnie, who reads all six years in a night and sends one word: "Yes."

#### Quillon Fitt · `chr_quillon`
**Job:** botanist's assistant and moss collector · **Voice:** gentle, delighted, damp · **First appears:** Ch3 free roam
**Hook:** Assists Hieronymus Peel. Has catalogued two hundred and eleven mosses. Has given each a nickname.
- **Greeting:** "*(whispering)* Careful. That's Gerald. He's a moss."
- **High honor:** "*(whispering)* I've named a moss after you. It's a quiet one. It grows where nobody looks."
- **Low honor:** "*(whispering)* Gerald doesn't like you. Gerald doesn't like anyone, but especially you."
- **Arc:** Ch3: a collectible chain (moss samples, nature agent). Epilogue: the moss named after Cash is published as *Hypnum calloway*; the Latin is wrong; Pratt is credited.

### Whisper Lake Lodge (shut up since 1887)

#### Ivar Holloway · `chr_ivar`
**Job:** caretaker of Whisper Lake Lodge · **Voice:** slow, faithful, gruff, crying easily · **First appears:** Ch3 free roam
**Hook:** Has kept the family's summer hunting lodge aired, dusted and stocked for six years in case anyone comes. Nobody has. He still lays the fire every Friday.
- **Greeting:** "Private. This is a private lodge. Unless... no. No. Private."
- **High honor:** "If you need a bed, there's a hunting lodge with forty beds and nobody in them. Don't tell the family. They'd only be glad."
- **Low honor:** "Off. Off the porch. The young master carved his name in that rail, and I won't have you leaning on it."
- **Cover:** "*(sees him, stops, sits down on the step)* ...Your rods are where you left them. I re-strung them in '89, and again this spring. I didn't know what else to do." `[COVER -10 if gang in earshot; the lodge is scripted to be visited alone unless the player brings someone] {prompt}`
- **Arc:** Ch3: an optional safe house (a bed, a bath, a full gun cabinet; using it is a Cover risk: returning to camp from the lodge carries Scrubbed). The porch rail has "C.P.H." carved in it. Ch3 (`ch3_sawmill`): if Cash has visited, Ivar hides two gang horses in the lodge stables during the retreat. Epilogue: in the People's Line ending, Cash gives the lodge to the Fair Shake co-op as a school; Ivar stays on, and lays the fire every Friday for forty children.

#### Bronwen Holloway · `chr_bronwen`
**Job:** housekeeper of Whisper Lake Lodge (Ivar's wife) · **Voice:** brisk, warm, scolding · **First appears:** Ch3 free roam
**Hook:** Has kept a jar of the young master's favourite huckleberry jam on the larder shelf for six years. It is a very old jar of jam.
- **Greeting:** "Boots off. Hat off. Sit down. You look half-starved. They all do, out here."
- **High honor:** "You'll take this jam. It's old. It's still good. It was always going to be for somebody."
- **Low honor:** "Out of my kitchen. You've got a face like you'd take the spoons."
- **Cover:** "You went straight to the third shelf. For the jam. Nobody but one boy ever knew the jam was on the third shelf." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3: the lodge's kitchen (a full health/stamina meal). Ch7: sends the jar of jam to the Convention care of the Plunkett agency, labelled "FOR THE YOUNG MASTER, WHICHEVER HE IS". Pomfrey delivers it on a tray.

#### Haakon Dahl · `chr_haakon`
**Job:** lodge hunting guide, retired · **Voice:** spare, outdoor, one-word sentences · **First appears:** Ch3 free roam
**Hook:** Guided the late Chairman's hunting parties for thirty years. Taught a thirteen-year-old boy to track elk. The boy cried at his first kill and Haakon told nobody, then or since.
- **Greeting:** "Elk. North ridge. Three. Want them?"
- **High honor:** "You track good. Better than good. Somebody taught you right. *(beat)* I'm glad."
- **Low honor:** "You track like a bear in a china shop. No."
- **Cover:** "You crouched to read that print the way I teach. Left knee. Glove off. *(very quietly)* I only ever taught one boy left knee." `[COVER -5 if Hen is present; Hen, hearing, looks at Cash for a long time] {prompt}`
- **Arc:** Ch3: elk hunting activity (nature agent; a legendary elk). Ch4 (`ch4_snow_tracks`): if Cash went hunting with Haakon, Hen opens the mission with "You've tracked elk before. With somebody who taught you left knee."

#### Maisie Corbel · `chr_maisie`
**Job:** lodge maid, age 17 · **Voice:** romantic, ghost-story-prone, whispering · **First appears:** Ch3 free roam
**Hook:** Hired the year after the family stopped coming. Believes the lodge is haunted by the young master, who she assumes is dead, because "nobody would leave all this on purpose".
- **Greeting:** "*(whispering)* Did you hear that? That was him. The young master's ghost. He plays billiards at night."
- **High honor:** "You're kind. Like the ghost. The ghost always puts the cue back in the rack."
- **Low honor:** "*(whispering)* The ghost doesn't like you. The ghost told me."
- **Cover:** "*(as Cash racks the billiard balls without thinking)* ...That's how the ghost does it. With the red at the front. *(she screams)*" `[COVER -2 if gang in earshot; HABIT CHECK at the billiard table: rack them correctly / leave them | -2]`
- **Arc:** Ch3: the "ghost" is a Plunkett agent (Barty) practising disguise in the empty lodge; Cash can catch him at night (a short comic stealth beat: "I am not Agent Finch. I am the ghost of a young gentleman."). Ch7: Maisie, at the Convention, sees Cash answer "Present" and faints, because he's alive.

### Whisper Lake

#### Haskell Drummond · `chr_haskell`
**Job:** fishing guide · **Voice:** patient, laconic, mournful about trout · **First appears:** Ch3 free roam
**Hook:** Guides on Whisper Lake. Says the lake's biggest trout, the Bishop, has been caught by a nine-year-old with a bent pin in 1872 and never since.
- **Greeting:** "Fishing? Lake's deep. Fish are smarter than you. Get in the boat."
- **High honor:** "You put the Bishop's grandson back. He'll remember. Trout remember."
- **Low honor:** "You used dynamite. Off my lake. Off my lake and out of my sight."
- **Cover:** "Fella who caught the Bishop in '72 was a boy from the lodge. Little fella. Bent pin. Said 'merci' to the fish. *(beat)* You just said 'merci' to that fish." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch3: legendary fish (the Bishop's grandson; nature agent). Salathiel Ruddock in Big Lonesome has heard of the Bishop; the two men correspond about it.

#### Mathilde Olin · `chr_mathilde`
**Job:** captain of the lake steamer *Little Comfort* · **Voice:** salty, proprietorial, small-boat grandeur · **First appears:** Ch3 free roam
**Hook:** Captains a twelve-metre steamer on a lake you can see across, and runs her as if she were an ocean liner, with a ship's bell and a manifest.
- **Greeting:** "Welcome aboard the *Little Comfort*. Passengers forward. Luggage aft. Outlaws midships, where I can see you."
- **High honor:** "You'll dine at the captain's table. It's the only table. But you'll be at the head of it."
- **Low honor:** "You'll sit on the luggage. You *are* the luggage."
- **Arc:** Ch3: lake fast travel to Whisper Lake Lodge and the north shore. Ch6: she has heard about bayou boats and is contemptuous.

#### Albertine Fairleigh-Moncrieff · `chr_albertine`
**Job:** Grand Terminus heiress "roughing it" at Whisper Lake · **Voice:** breathless, delighted, very rich · **First appears:** Ch3 free roam
**Hook:** Has run away from her family for a week to "live like a woodsman" with eleven trunks, a maid, a cook and a tent with a chandelier. She is having the time of her life. She danced with Cornelius at a cotillion in 1882.
- **Greeting:** "Isn't it *wonderful* out here? No servants! Well. Two. Well. Four. But no *butler*!"
- **High honor:** "You showed me how to make a fire. I made one. It went out. But I *made* it. I've never made anything."
- **Low honor:** "You're a ruffian. How thrilling. Go away, I'm frightened, in a lovely way."
- **Cover:** "Have we— no. *Have* we? The Merriwether cotillion, '82? You trod on my foot and apologised in three languages." `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch3: a comic mirror of Cash (a rich runaway who has no idea, and is happy). Side errand: teach her to fish, fire, cook; each lesson, a gang member watching sees Cash teaching "roughing it" and Cover +1. Ch3 end: she goes home, ecstatic: "Back to the cotillions. I'll tell them about you. Not your *name*." Ch7: she is at the Convention gala and says, loudly, "It *was* you!"

#### Oriana Brask · `chr_oriana`
**Job:** Miss Fairleigh-Moncrieff's lady's maid · **Voice:** long-suffering, efficient, quietly furious · **First appears:** Ch3 free roam
**Hook:** Is doing all of the roughing-it on her mistress's behalf: chopping the wood, carrying the water, and setting up the chandelier.
- **Greeting:** "If you're another adventure for her, please be a short one."
- **High honor:** "You carried the water up from the lake. For me. Not for her. I noticed. *She* didn't."
- **Low honor:** "If you're robbing us, take the chandelier. I'd consider it a favour."
- **Cover:** "You knew which trunk was the dressing trunk. They're all the same trunk. You looked at the *hinges*." `[COVER -2 if gang in earshot]`
- **Arc:** Ch3: Albertine's chain. Ch3 end: Oriana doesn't go home with her mistress. She joins Fair Shake. Albertine has to work out the chandelier herself.


---

## Region: The Hollerhorn Mountains

Snow line, head-frames, stamp mills, avalanche chutes and the deepest mine in the Territory. Chapter 4
country: cold, enclosed and paranoid. People from Cash's old life multiply here, because the
mountains are where the rich come to be cured, to climb, and to own holes in the ground. The
miners are the opposite: Cornish, Welsh, Norwegian, Mexican, Irish, every accent in the Territory
underground together, and nobody up here cares who your father was unless he owns the mine.

**Places in this region** (placement notes for the world agent):

| Place | What it is | Placement |
|---|---|---|
| Pickaxe | canon mining-camp town; mine office, assay office, chapel | canon |
| The Glory Hole Mine | canon: head-frame, cage, haulage, vault gallery, crystal caves, underground lake, lower adit | canon, above and under Pickaxe |
| Frostbite Ridge | canon camp (abandoned stamp mill) | canon |
| Brace Yourself | summit refuge and roadhouse at the top of the high pass, above the canon hamlet of Thin Air; motto "You'll want a hat." | the high pass, 3 km above Thin Air |
| Small Comfort | hot-spring hamlet where the rich take the waters; motto "It helps a little." | a side valley 7 km east of Pickaxe |
| Hard Going | waystation on the ore-road switchbacks down to the Scorch; motto "Nearly there. (Not really.)" | the south face, halfway down toward the Scorch |
| The Old Ore Road | canon escape route up from Splinter | canon (Whisperpines to Pickaxe) |

### Pickaxe: Main Street

#### Morwenna Tregarthen · `chr_morwenna`
**Job:** keeper of the Last Candle saloon · **Voice:** Cornish lilt, sharp, kind · **First appears:** `ch4_pickaxe`
**Hook:** Named the saloon for the miners' rule: when your last candle gutters, you come up. Every man who comes in lights a candle on the bar. She snuffs it when he leaves, or when he doesn't come back.
- **Greeting:** "Light one, my lover. Then I'll know you're here."
- **High honor:** "I've kept your candle lit a night longer than I had to. Don't ask me why. Folk like you are rare up here."
- **Low honor:** "I'll light your candle. I'll light it short."
- **Arc:** Ch4 (`ch4_pickaxe`): the saloon where Pratt plans the con. Ch4 (`ch4_glory_hole`): **straight beat**: the morning after, she snuffs the candles of the men who don't come up, Ironside's included, without comment. If any gang member was captured, she leaves theirs lit. Epilogue: there is a candle on the bar with no name on it, lit. She says it's for "the one who keeps coming back".

#### Dafydd Pryce · `chr_dafydd`
**Job:** miner, best man at the winter wedding · **Voice:** Welsh, sing-song, besotted, baffled · **First appears:** `ch4_mabels_wedding`
**Hook:** Silas Pennock's best man and shift-mate. Has wanted to marry the bride's sister, Borghild Brunvoll, for three years and couldn't afford it. Is now taking notes on how a cheerful large woman paid for everything, including a cake shaped like a stranger.
- **Greeting:** "Wedding Saturday! Not mine! Somebody's paying! I don't know who! Isn't it *marvellous*?"
- **High honor:** "You stood up for us when the bowler people tried to rearrange the chapel. That's a friend, that is. Come to *my* wedding. There'll be one. Eventually."
- **Low honor:** "You ran out of Silas's wedding through the cake. Through the *cake*, boyo."
- **Cover:** "The cake's got a little man on top. Tall, in a top hat. Cash, it looks just like you. Silas, doesn't it look like— where's he gone?" `[COVER -2 if gang in earshot; the canon topper scene is in ch4_mabels_wedding] {prompt}`
- **Arc:** Ch4 (`ch4_mabels_wedding`): the best man; loses the ring twice. Ch4 (`ch4_glory_hole`): working the night shift; Cash can make sure he's out of the vault gallery before the shooting (honor +2). Epilogue: has married Borghild on his own money and named his son after the agency, by mistake, thinking it was the cheerful lady's surname.

#### Borghild Brunvoll · `chr_borghild`
**Job:** laundress, maid of honour (the bride Freya's elder sister) · **Voice:** Norwegian, practical, unromantic about romance · **First appears:** `ch4_mabels_wedding`
**Hook:** Has been courted by Dafydd Pryce for three years and is waiting for him to afford it. Watches a stranger pay for her little sister's wedding and wants to know what the catch is.
- **Greeting:** "Laundry's a dime a bundle. Wedding's Saturday. Both are hot work."
- **High honor:** "The cheerful lady says you're a guest of honour. I said, of course he is, he gave Dafydd his good boots. You didn't know that, did you? He took them off a mule."
- **Low honor:** "If you spoil my sister's wedding I'll wash your shirts in lye."
- **Cover:** "The cheerful lady's planning a first dance with you. The first dance is supposed to be *Freya's*. Why is the first dance yours?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4 (`ch4_mabels_wedding`): maid of honour, and the only guest who asks Mabel the right question. After Cash escapes, she says, "So it was never really about Freya?" and Mabel, sincerely, says "It was *always* about her, dear; he was the theme." Epilogue: runs the Pickaxe laundry with Sunniva Holm's methods, by post, and has married Dafydd.

#### Lowenna Couch · `chr_lowenna`
**Job:** baker; made the wedding cake · **Voice:** Cornish, perfectionist, sugar on her eyebrows · **First appears:** `ch4_mabels_wedding`
**Hook:** Was commissioned to make a five-tier wedding cake topped with a sugar figure "from this lithograph" of a tall young man in evening dress. She's very proud of the cheekbones.
- **Greeting:** "Pasty or cake? Pasty's for miners. Cake's for weddings. You look like a man between the two."
- **High honor:** "I gave the sugar man a kind face. Kinder than the picture. It suited him better."
- **Low honor:** "If you so much as breathe on that cake I'll bake you into a pasty."
- **Cover:** "*(holding the sugar topper beside Cash's face)* ...I *knew* the lithograph was flattering. It wasn't flattering *enough*." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4 (`ch4_mabels_wedding`): the cake. Destroying the topper is a mission objective; she is heartbroken and then, seeing Cash eat its head, delighted. Ch4: pasties are the region's stamina food (her pasties survive the cold; systems).

#### Kenver Pascoe · `chr_kenver`
**Job:** surface captain, the Glory Hole Mine (above ground; Nils Brekke has the night shift below) · **Voice:** Cornish, rumbling, shouting down shafts · **First appears:** `ch4_hard_currency`
**Hook:** "Cap'n Kenver" has run the Glory Hole head-frame for fifteen years and hasn't lost a man on his watch. He won't let the mine company lose one either, whatever the company says.
- **Greeting:** "Who's this, then? New man? You've got hands like a choir boy."
- **High honor:** "I've seen you carry a man up the ladder that weren't yours. That's a miner, that is. Whatever else you are."
- **Low honor:** "You go down my mine with that look on you, you'll come up in a box."
- **Arc:** Ch4 (`ch4_hard_currency`): his crew is on the cage when the scouting party rides down; he can be talked into lending lamps. Ch4 (`ch4_glory_hole`): at the head-frame when Ironside seals the mine, shouting down the shaft to Nils Brekke. If honor is high, he keeps the surface lamps lit an hour longer than ordered, which helps the gang too. If honor is low, he lights only for his men.

#### Steren Vellacott · `chr_steren`
**Job:** proprietor, the Pickaxe Assay Office · **Voice:** dry, disappointing, precise · **First appears:** `ch4_pickaxe`
**Hook:** Her sign reads "Is it gold? Probably not. 50¢ to find out for certain." She has said "Probably not" eleven thousand times.
- **Greeting:** "Probably not."
- **High honor:** "That one's actually silver. I'm as surprised as you are. Half price."
- **Low honor:** "Probably not. Definitely not. Go away."
- **Cover:** "You said 'iron pyrites' before I'd looked. Not 'fool's gold'. *Iron pyrites.* Only schoolmasters and the rich say that." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4 (`ch4_pickaxe`): Pratt's con needs a fake assay report on her letterhead; she can be bribed, fooled, or (high honor) recruited, because she hates the mining company too. Ch4 (`ch4_dead_latin`): the assay office heist is on *her* office; the company's ore samples are kept there. If recruited, she leaves the back window open and stays very late at the Last Candle.

#### Piran Trelawny · `chr_piran`
**Job:** powder monkey (blasting man) · **Voice:** cheerful, half-deaf, technical · **First appears:** `ch4_hard_currency`
**Hook:** Has blasted the Glory Hole for twenty years. Runs the powder store where the groom, Silas Pennock, works for him. Meets Goldie there and the two become instantly, loudly, best friends.
- **Greeting:** "*WHAT?* Oh, hello. Don't smoke."
- **High honor:** "*Your* Goldie's the best I've ever seen. Tell her. No, don't, she'll get a big head. *Tell her*."
- **Low honor:** "Don't come in my powder store. You've got a face like a spark."
- **Arc:** Ch4 (`ch4_hard_currency`): Goldie's scene in the dynamite store; Piran tells her which gallery would take a test charge (the choice). Ch4 (`ch4_glory_hole`): if Goldie made the shortcut, Piran is the one who shows the gang it on the night. Ch5: sends Goldie a box of blasting caps "as a love letter, professionally".

#### Mirela Danescu · `chr_mirela`
**Job:** proprietor, the Pickaxe Outfitters (general store) · **Voice:** brisk, Romanian, overstocked · **First appears:** Ch4 free roam
**Hook:** Sells everything a person needs to survive the mountains, and a great many things they don't, like silk scarves. The silk scarves are for the rich invalids at Small Comfort, and Cash keeps looking at them.
- **Greeting:** "Coat, boots, snowshoes, lamp oil. You need all of it. I can see you need all of it."
- **High honor:** "You bought snowshoes for the Pascoe boy. I'll give you the good lamp. The one that doesn't go out when you're frightened."
- **Low honor:** "Double for you. Mountain prices. Outlaw prices."
- **Cover:** "You touched the silk and said 'over-the-water silk, 1880s, hand-rolled hem'. They *are*. *Hand-rolled.* Who are you?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4: the region's general store (cold-weather gear: systems). Ch4: the agency buys forty metres of white bunting and a box of sugar for "a wedding" (running thread 4).

#### Idris Rees · `chr_idris`
**Job:** choirmaster, Pickaxe chapel (Reverend Silvanus Lumley preaches) · **Voice:** Welsh, hymn-singing, booming bass · **First appears:** `ch4_mabels_wedding`
**Hook:** Leads the choir at the wedding the agency arranged and has never had such a well-catered service. Suspects nothing until a string quartet starts playing in the vestry.
- **Greeting:** "Croeso! Welcome! Sing with us. Everybody sings. You look like a baritone."
- **High honor:** "You sang the second verse like you meant it. Come Sunday. There's a seat. And a solo."
- **Low honor:** "The Lord sees you. So do I. I see you from up here."
- **Cover:** "You've sung that hymn in a cathedral. You *know* where the descant goes. Miners don't know where the descant goes." `[HABIT CHECK: sing the descant / sing the tune | -2]`
- **Arc:** Ch4 (`ch4_mabels_wedding`): conducts the choir. After the escape: "Lovely wedding. Very long dance. The Reverend will be preaching on it." Ch4 (`ch4_glory_hole`): leads the chapel choir at the head-frame through the night, as Pickaxe always does when the mine is sealed.

#### Ebrel Hocking · `chr_ebrel`
**Job:** telegraph and post, Pickaxe · **Voice:** Cornish, quick, nosy, careful · **First appears:** Ch4 free roam
**Hook:** Has received fifty-two letters in violet ink for "Master Cornelius". Has noticed that Dr. Penhallow keeps asking whether "any come in Latin".
- **Greeting:** "Post or wire? Wire's dear in the mountains. Words are heavier up here."
- **High honor:** "There's a wire for the Marshal about a gang in a stamp mill on the ridge. I'm sending it via Splinter. Via the *long* way."
- **Low honor:** "I've wired your description to the Marshal. I spelled your name right. Both of them."
- **Cover:** "Dr. Penhallow came in and asked if any letters had come for 'Corneli' with an *i*. I said it's 'Cornelius'. He said 'not when you're talking *to* him'. What does that mean?" `[COVER -5 if Pratt is present, who will explain the vocative at length] {prompt}`
- **Arc:** Ch4: the letters thread; Lafayette Moon arrives on the ore line with Adequate's forwarded pile (see `chr_lafayette`). Ch4 (`ch4_glory_hole`): her slow wire buys the gang four minutes, only if honor is high.

#### Bryok Angove · `chr_bryok`
**Job:** editor, the *Pickaxe Prospect* · **Voice:** breathless, optimistic, wildly wrong · **First appears:** Ch4 free roam
**Hook:** Has announced a gold strike every week for nine years. None of them has happened. Next week's will.
- **Greeting:** "Have you heard? *Gold!* Probably! Next week!"
- **High honor:** "I'm printing you as 'a mysterious friend to the miners'. It's not a gold strike, but it's good news."
- **Low honor:** "I'm printing you as 'a menace'. Then I'm printing a gold strike. Nobody reads past the gold strike."
- **Arc:** Ch4: newspaper (rumours, collectibles). Ch4 (`ch4_glory_hole`): prints PICKAXE MINE SEALED; NIGHT SHIFT SAFE THANKS TO "UNKNOWN PARTY" IN EVENING DRESS? QUESTION MARK INTENTIONAL. Epilogue: a real gold strike happens. He doesn't print it. He's out fishing.

#### Elowen Trist · `chr_elowen`
**Job:** keeper of the Pickaxe boarding house · **Voice:** stern, tired, motherly, keeps a slate of debts · **First appears:** Ch4 free roam
**Hook:** Boards sixty miners in bunks stacked four high. Keeps the debts on a slate and wipes them clean every Christmas, without telling the company.
- **Greeting:** "Bunk's a quarter. Top one's twenty cents. Top one's warm. Top one's also near the ceiling, which drips."
- **High honor:** "I wiped your slate. Don't argue. It's nearly Christmas somewhere."
- **Low honor:** "Bottom bunk. By the door. Where the draught goes."
- **Cover:** "Sixty men in this house and you're the only one ever folded the blanket into a square with the corners tucked. Hotel corners. *Grand* hotel corners." `[COVER -2 if gang in earshot]`
- **Arc:** Ch4: lodging (save point). Ch4 (`ch4_glory_hole`): boards the families of the night shift through the siege; feeds them all for free and sends the bill to the mining company, who pay, because she's terrifying.

#### Cador Jago · `chr_cador`
**Job:** Pickaxe's oldest miner, age 74 · **Voice:** cheerful, rattling, deaf · **First appears:** Ch4 free roam
**Hook:** Has been underground for sixty years and is convinced the crystal caves sing. They do. Nobody believes him.
- **Greeting:** "You been down to the crystals? They sing. They sang to me in '51. I sang back."
- **High honor:** "You listened. Nobody listens. Next time you're in the crystals, hum. They like a hum."
- **Low honor:** "The crystals don't sing for you. They told me."
- **Arc:** Ch4: lore for `ch4_glory_hole` stage 3 (the echoes). His hint ("hum, they like a hum") teaches the voice-throwing mechanic. Cash humming *The Harrowgate Quadrille* in the crystals is a hidden achievement; the crystals sing it back. If Pratt hears: Cover -2.

#### Tegan Eddy · `chr_tegan`
**Job:** child, age 10, lamp-carrier at the head-frame · **Voice:** sharp, serious, brave · **First appears:** Ch4 free roam
**Hook:** Fills and trims the lamps for the night shift. Knows every lamp's owner by its dents. Her father is on the night shift.
- **Greeting:** "Lamp? You're not on the shift. Why do you want a lamp?"
- **High honor:** "I've given you my father's spare. It's the best one. Bring it back with him."
- **Low honor:** "No lamp for you. You'll have to see in the dark like a rat."
- **Arc:** Ch4 (`ch4_hard_currency`): lamp tutorial (systems: lamp oil, light radius). Ch4 (`ch4_glory_hole`): if Cash gets the night shift out (with Kenver), her father comes up and she hands Cash back his lamp, trimmed. If he doesn't, her father still comes up, but late, and she says nothing to Cash at all. Optional honor +5.

#### Lanyon Bray · `chr_lanyon`
**Job:** mule boss underground · **Voice:** gentle, sad, mule-loyal · **First appears:** `ch4_hard_currency`
**Hook:** Looks after the pit mules, who live underground for years and are brought up once a summer to see the sun. Talks to them like Hob talks to horses, and Hob, meeting him, nearly cries.
- **Greeting:** "Quiet now. They don't like loud. They don't like sun, either, after a while."
- **High honor:** "You stopped to scratch Bessemer's ear. Nobody stops. He'll remember. Mules remember everything."
- **Low honor:** "Keep away from my mules. They know what you are."
- **Arc:** Ch4 (`ch4_hard_currency`): the haulage-mule stables underground. Ch4 (`ch4_glory_hole`): optional: free the pit mules before the flood (honor +5 each, three mules). Hob, if Hob is saved in the cave choice, asks Cash about the mules first.

#### Treeve Pendarves · `chr_treeve`
**Job:** cage tender (winding engineman) · **Voice:** clipped, steady, counting bells · **First appears:** `ch4_hard_currency`
**Hook:** Lowers and raises the cage by bell signals alone and hasn't seen the bottom of the shaft in twenty years. Considers it rude to ask what's down there.
- **Greeting:** "One bell up, two bells down, three bells stop. Don't ring four."
- **High honor:** "If you ring four, I'll know it's you, and I'll come down slow. Four's for trouble. I'll come anyway."
- **Low honor:** "Ring all you like. I'm going for my dinner."
- **Arc:** Ch4 (`ch4_hard_currency`): the cage ride down (traversal). Ch4 (`ch4_glory_hole`): Ironside takes the winding house; if honor is high, Treeve sabotages the brake so the cage can't bring more Ironside down (one fewer wave in stage 1).

#### Jennet Rowse · `chr_jennet`
**Job:** bal maiden (surface ore-sorter) · **Voice:** loud, mocking, warm · **First appears:** Ch4 free roam
**Hook:** Leads the women who break and sort ore at the surface, with hammers, in all weathers, and roasts every man who passes.
- **Greeting:** "Look at *him*. Look at his *hands*. Has he ever held a hammer, girls? He's held a *teacup*."
- **High honor:** "He's all right, girls. He stopped to carry the barrow. He's allowed past."
- **Low honor:** "Throw a rock at him. A small one. Small ones sting."
- **Cover:** "Your little finger came out when you held that mug. All the way out. Like a flag. Girls, he's flying a *flag*." `[HABIT CHECK: little finger out / grip the mug like a hammer | -2; -5 if a gang member is laughing with them]`
- **Arc:** Ch4: ambient roasting. Ch4: Pip, if along, copies Cash's teacup grip in front of the bal maidens and is adored.

#### Faustina Ochoa · `chr_faustina`
**Job:** cook, the Pickaxe Mexican cookhouse · **Voice:** commanding, warm, scorching chili · **First appears:** Ch4 free roam
**Hook:** Feeds the Mexican and Cornish crews from the same pot and has made them agree on one thing: her chili.
- **Greeting:** "Sit. Eat. It's hot. Not the temperature. The other hot."
- **High honor:** "For you, the good chili. With the chocolate. Don't tell the Cornish, they'll want chocolate in their pasties."
- **Low honor:** "Mild. For you, mild. You'll be ashamed."
- **Arc:** Ch4: cold-resistance food (systems: a warmth buff). Ch4: corresponds with Dee about chili; Dee's stew acquires heat for one week. Pratt says it's "*vindaloo*". Nobody knows what that means.

### Pickaxe: Penhallow's Mine Office

Dr. Aldous Penhallow is canon (Cash's old Latin tutor, mine engineer). These are the people around him.

#### Bersaba Arkwright · `chr_bersaba`
**Job:** Penhallow's clerk · **Voice:** precise, Latin-weary, long-suffering · **First appears:** `ch4_pickaxe`
**Hook:** Has taken dictation from Dr. Penhallow for four years. All memos are in Latin. She has learned Latin out of spite.
- **Greeting:** "Dr. Penhallow is in. *Intus est.* He'll want me to say that. I'm saying it."
- **High honor:** "He's been talking about a 'Cornelius' for a week. Excitedly. He's never excited. If that's you, please be kind to him. He's very lonely."
- **Low honor:** "He's out. *Foris est.* That's a lie. *Mendacium est.*"
- **Cover:** "He's written your name in the margin of every memo since Tuesday. In the vocative. *Corneli. Corneli. Corneli.* Like a schoolboy." `[COVER -5 if Pratt is present] {prompt}`
- **Arc:** Ch4 (`ch4_pickaxe`): the mine office's gatekeeper. Ch4 (`ch4_dead_latin`): she is the one who supplies the *correct* Latin password, privately, to Cash, because she's had enough. Epilogue: Penhallow, in the endings where he joins the People's Line, takes her with him; she negotiates his salary for him in Latin and wins.

#### Ludovic Sallow · `chr_ludovic`
**Job:** resident director of the Hollerhorn Consolidated Mining Co. · **Voice:** a Grand Terminus banker's son, languid, cruel by accident · **First appears:** `ch4_pickaxe`
**Hook:** Sent out from Grand Terminus to "learn the business". Has never been underground. Thinks the miners are "frightfully sporting". Went to dancing class with Cornelius.
- **Greeting:** "Oh, hello. Are you a miner? You don't look like a miner. You look like a person."
- **High honor:** "I say, the men seem to like you. Do you think they'd like me if I did whatever it is you do? Carry things?"
- **Low honor:** "I've been told to sack anybody who causes trouble. You cause trouble, I'm told. I'll have to ask somebody how to sack."
- **Cover:** "Harrowgate! Old thing! Remember Monsieur Duvernay's class, the polka, you threw up on my shoes— no. No, you're not. Are you? *Are* you?" `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch4 (`ch4_pickaxe`): the con's mark alongside Penhallow (Pratt wants to sell *him* the fake assay). Ch4 (`ch4_glory_hole`): authorises Ironside to seal the mine, not understanding what that means; afterwards, learning there were men down there, goes very pale and resigns. Epilogue: he's working in the Pickaxe laundry with Inge, happily, and has never been so tired.

### The Glory Hole Mine (underground)

#### Jenkin Carne · `chr_jenkin`
**Job:** timberman (shores up the galleries) · **Voice:** grave, listening, knocks on wood · **First appears:** `ch4_hard_currency`
**Hook:** Can hear a beam about to fail from fifty metres away. Knocks on every timber he passes and listens to the answer.
- **Greeting:** "*(knock)* Fine. *(knock)* Fine. *(knock)* ...Not that one. Don't stand by that one."
- **High honor:** "Gallery seven's going to come down within the month. I'm only telling the people I'd miss."
- **Low honor:** "*(knock)* That one'll hold. Stand right there. *(it won't)*"
- **Arc:** Ch4 (`ch4_hard_currency`): his knock tells the player which galleries will collapse in `ch4_glory_hole` stage 5 (a hint for the cave-in choice: which route is faster to which group). He is the only person who could have predicted the split, and did.

#### Kerra "Canary" Polglaze · `chr_canary`
**Job:** canary keeper · **Voice:** whispered, bird-tender, worried · **First appears:** `ch4_hard_currency`
**Hook:** Keeps the mine's canaries, which go down ahead of the men to warn of bad air. She has named every one and cried at every funeral.
- **Greeting:** "Shh. Pip's asleep. Not your Pip. My Pip. The yellow one."
- **High honor:** "Take Pip down with you. He'll keep you safe. Bring him back. *Bring him back.*"
- **Low honor:** "No bird for you. You'd use him as a sandwich."
- **Arc:** Ch4 (`ch4_glory_hole`): if honor is high, Cash carries a canary in the battle (a gas-warning mechanic for the flooded lower workings). Bringing it out alive: honor +5, and Hattie names a new canary "Cash". If Pip (the boy) is with Cash, he and Pip (the bird) are inseparable for the rest of the chapter.

#### Nankivell Pengelly · `chr_nankivell`
**Job:** pump man at the underground lake · **Voice:** wet, philosophical, lonely · **First appears:** `ch4_hard_currency`
**Hook:** Has run the great pump at the underground lake for nineteen years. If he stops, the lower workings flood. He has never stopped. He talks to the water.
- **Greeting:** "Mind the edge. She's deep. She's patient. She's waiting for me to have a day off."
- **High honor:** "If you ever need the lower workings flooded, I could have a day off. Just the one."
- **Low honor:** "Stand on the edge. Go on. She's waiting."
- **Arc:** Ch4 (`ch4_hard_currency`): the lake barge tutorial. Ch4 (`ch4_glory_hole`): Ironside shoots the pump; the flood in stage 5 is his pump failing. If Cash has high honor and met him, Nankivell restarts the pump by hand, under fire, buying the rescue an extra 30 seconds. He survives. He takes the next day off.

#### Kitto Hambly · `chr_kitto`
**Job:** miner and Ironside's unwilling guide · **Voice:** frightened, decent, trapped · **First appears:** `ch4_glory_hole`
**Hook:** Ironside force him at gunpoint to guide them through the galleries. He guides them slowly, and wrong.
- **Greeting:** "*(whispering)* I'm leading them the long way. The *very* long way. Don't shoot me."
- **High honor:** "*(whispering)* They're splitting at the crystals. Go left. Left's yours. Right's theirs, and right floods."
- **Low honor:** "*(whispering)* I'm not helping you either. You're all the same with a gun."
- **Arc:** Ch4 (`ch4_glory_hole`): a mid-battle rescue (honor +5): freeing him gives a route hint. Epilogue: testifies, if `ledger_delivered`, that Ironside sealed men underground on company orders.

#### Inocencio Valdés · `chr_inocencio`
**Job:** foreman of the Mexican crew, night shift · **Voice:** dry, steady, ironic · **First appears:** `ch4_hard_currency`
**Hook:** Runs the deepest crew in the Glory Hole and has an alliance with Kenver Pascoe built on twelve years of mutual rescue and one argument about pasties.
- **Greeting:** "*Buenas.* You're not a miner. You look like a man who's been told about mines."
- **High honor:** "Kenver says you're good. I say Kenver's a romantic. But I'll show you the back way up. Just in case Kenver is right."
- **Low honor:** "Stay out of my galleries. They're deep and you're shallow."
- **Arc:** Ch4 (`ch4_glory_hole`): with Kenver, gets the night shift out; with high honor he holds a ladderway open for the gang under fire. Epilogue: his crew are the first miners to ride the People's Line to Pickaxe, on a Friday, paid.

#### Ysolde Marrack · `chr_ysolde`
**Job:** geologist studying the crystal caves · **Voice:** rapturous, distracted, licks rocks · **First appears:** `ch4_hard_currency`
**Hook:** Identifies minerals by taste and is right every time. Is studying why the crystal caves echo three times. Considers gunfire "an excellent experiment I'd never have been allowed to do".
- **Greeting:** "*(licking a rock)* Calcite. Don't touch that one. That one's *mine*."
- **High honor:** "If you shout in the third chamber, it comes out of the fifth. If you whisper, it comes out of the first. Use that. For science."
- **Low honor:** "*(licking a rock, glaring)* You taste of trouble. Metaphorically. I haven't licked you."
- **Arc:** Ch4 (`ch4_hard_currency`): her notes teach the voice-throwing mechanic of `ch4_glory_hole` stage 3 alongside Cador Jago's "hum" hint. Ch4 (`ch4_glory_hole`): is still in the caves when the shooting starts and keeps taking notes; rescuing her is optional (honor +2). Afterwards: "Three echoes. Four, with screaming. I'll publish."

#### Bryher Trounson · `chr_bryher`
**Job:** ore-cart driver, main haulage · **Voice:** speed-mad, Cornish, competitive · **First appears:** `ch4_hard_currency`
**Hook:** Holds the lap record on the main haulage (four minutes nine, loaded). Has heard about a getaway driver called Nell and intends to beat her.
- **Greeting:** "Ride? Hold on to everything. Including your hat. Including your opinions."
- **High honor:** "You leaned into the bends. Nobody leans into the bends. I'll show you the shortcut through the old stope."
- **Low honor:** "You can push."
- **Arc:** Ch4 (`ch4_hard_currency`): the mine-cart tutorial host. Ch4 (`ch4_glory_hole`): stage 2's runaway carts are hers; if befriended, she rides one alongside and blocks an Ironside cart. Nell, hearing about her, times the haulage in her head and says "Three fifty. Easily."

#### Caradoc Vyvyan · `chr_caradoc`
**Job:** underground manager, the Glory Hole (under Superintendent Aurelian Lyle-Ransome) · **Voice:** hard, practical, company-first, then broken · **First appears:** `ch4_hard_currency`
**Hook:** Runs the Glory Hole underground for the Superintendent. Agrees to let Ironside seal the mine with men inside, because the Superintendent signed it and he has always done what the paper says.
- **Greeting:** "Company property. State your business, then leave it here and go."
- **High honor:** "I've been told you got my night shift out. I didn't. I signed the paper. I'd like to shake your hand and I don't think I'm allowed to."
- **Low honor:** "Get off my mine. I don't care who's chasing you."
- **Arc:** Ch4 (`ch4_glory_hole`): orders the seal on Ironside's word. Afterwards (if the night shift was saved), he resigns with Ludovic Sallow; Kenver Pascoe takes his job and does it properly. Ch6 (`ch6_bligh`): his signed copy of the sealing order, if Cash takes it from his office in Ch4 free roam (*new flag* `sealing_order`), is a supporting document.

#### Ruan Tregenza · `chr_ruan`
**Job:** miner, night shift · **Voice:** jokey, scared underneath · **First appears:** `ch4_glory_hole`
**Hook:** Was working the vault gallery's back stope when the gang came in, and has decided to have no opinion about it whatsoever, out loud.
- **Greeting:** "I haven't seen anything. I'm a miner. We work in the dark. It's very dark."
- **High honor:** "You told me to get out before the shooting. I'm out. I'm *out*. I owe you a pint. I owe you a *barrel*."
- **Low honor:** "You lot brought the grey coats down on us. I'll remember. In the dark. I'll remember in the dark."
- **Arc:** Ch4 (`ch4_glory_hole`): one of the night-shift men Cash can warn out of the vault gallery (honor +2). Epilogue: buys the barrel.

#### Lowena Chegwidden · `chr_lowena`
**Job:** lamp-room keeper at the head-frame · **Voice:** maternal, firm, counts lamps · **First appears:** `ch4_hard_currency`
**Hook:** Hands out the lamps and counts them back. If a lamp isn't back by dawn, she rings the bell. She has rung it eleven times in thirty years.
- **Greeting:** "Lamp number? You haven't got one. Here. Forty-four. Bring it back."
- **High honor:** "Forty-four came back. That's all I ask. That's all anyone up here asks."
- **Low honor:** "If forty-four doesn't come back, I'll know whose fault."
- **Arc:** Ch4 (`ch4_hard_currency`): issues the lamp (systems tie-in with Tegan). Ch4 (`ch4_glory_hole`): **straight beat**: at dawn she counts the lamps back. Number forty-four is Cash's; if he's out, it's on the board. The two captured gang members' lamps are missing. She rings the bell twice, and Pickaxe goes quiet.

### Frostbite Ridge

#### Abiah Stannard · `chr_abiah`
**Job:** last watchman of the *other* abandoned stamp mill on Frostbite Ridge (Hollerhorn Reduction Co. No. 4, across the gully) · **Voice:** creaky, territorial, competitive · **First appears:** Ch4 free roam (Frostbite Ridge)
**Hook:** Guards Mill No. 4 for wages nobody pays, out of spite. His great rival is Caleb Quarle, who guards Mill No. 3 across the gully, for wages nobody pays, out of duty. They have not spoken since 1882. They shout.
- **Greeting:** "*(across the gully)* QUARLE! YOU'VE GOT VISITORS! *(to Cash)* He's got visitors. I've got *better* visitors. Come in."
- **High honor:** "You brought me a blanket. Quarle's never had a blanket brought. I'll mention it. Loudly. *(across the gully)* QUARLE! BLANKET!"
- **Low honor:** "Go and stay at Quarle's. You deserve each other."
- **Cover:** "You said 'good evening' to my mill. Out loud. Gentlemen do that to houses. I knew a family did that. Big house, east." `[COVER -2 if gang in earshot] {prompt}`
- **Arc:** Ch4: a comic neighbour to the gang's camp at Frostbite Ridge; brings over news of Quarle that Quarle brings over the next day, corrected. Ch4 (`ch4_glory_hole`, aftermath): he and Caleb Quarle keep a fire lit on each side of the gully for the captured pair, and for the first time agree on something. Epilogue: they share one mill. They still shout.

#### Solace Mabry · `chr_solace`
**Job:** ridge hermit and winter trapper · **Voice:** silent mostly; speaks in weather · **First appears:** `ch4_snow_tracks`
**Hook:** Lives in a hut above the ridge. Says only the weather. The weather is always correct, and always a warning.
- **Greeting:** "Snow by dark."
- **High honor:** "Snow by dark. Wolves by midnight. Fire on the north side of the hut, not the south."
- **Low honor:** "Snow."
- **Arc:** Ch4 (`ch4_snow_tracks`): her hut is where Hen and Cash can shelter from the storm (an alternative to the cave). Her three-line forecast foreshadows the wolves. If Hen and Solace meet, they communicate entirely in nods.

#### Casimiro Sandoval · `chr_casimiro`
**Job:** sled-dog freighter (parcels, coal oil, anything Agnes Haverstock can't carry on skis) · **Voice:** jolly, booming, dog-proud · **First appears:** Ch4 free roam
**Hook:** Freights by dog sled from Pickaxe to Thin Air, Brace Yourself and the ridge camps. The letters go by Agnes Haverstock's Ski Post; the heavy things go by him. Has twelve dogs, each with a job title.
- **Greeting:** "Freight! Mush! *Not you*, Postmaster! That's the lead dog. He's called Postmaster."
- **High honor:** "Postmaster likes you. That means a lift, if you need one. Hold on and don't talk to the dogs; they're working."
- **Low honor:** "Postmaster doesn't like you. Walk."
- **Arc:** Ch4: winter fast travel (systems: dog-sled ride between Pickaxe, Frostbite Ridge and Brace Yourself). Carries the parcels that go with Honoria's letters (`letters_*` thread): socks, mostly. Ch4 (`ch4_avalanche_season`): his dogs find the edge of the slide, which is how Cash knows where to dig.

#### Mattias Kold · `chr_mattias`
**Job:** wolfer (bounty hunter for wolves) · **Voice:** quiet, conflicted, thinks too much · **First appears:** `ch4_snow_tracks`
**Hook:** Has tracked the ridge pack for three winters to collect the county wolf bounty. Has never shot one. He likes them too much. He's very poor.
- **Greeting:** "Wolves? North of here. Six. I know them all. I've named them. Don't tell the county."
- **High honor:** "You drove them off without killing any. That's what I'd have done if I'd been brave enough to be poor on purpose."
- **Low honor:** "You shot the grey bitch. She had cubs. I'll never forgive you. I'll still tell you where the others are, because I'm a fool."
- **Arc:** Ch4 (`ch4_snow_tracks`): the wolves Hen and Cash face are his pack; a non-lethal option (fire, noise) earns honor +5 and his gratitude. Hen says, if he's met: "He's soft. Good tracker. Soft."

#### Morvoren Pollard · `chr_morvoren`
**Job:** widow, snowbound homesteader on the ridge · **Voice:** isolated, chatty, ferociously independent · **First appears:** Ch4 free roam
**Hook:** Has wintered alone on the ridge since her husband died, with a goat, a stove and a rifle. Is glad of visitors for exactly one hour.
- **Greeting:** "Visitor! Sit! Talk! You've got an hour. Then I'll want my quiet back."
- **High honor:** "You split my wood without asking. All of it. I've got more wood than winter. Come back in spring and I'll give you a whole afternoon."
- **Low honor:** "You've had your hour. You had it before you got here."
- **Arc:** Ch4: a firewood and supplies errand; she gives warm clothing (systems: cold resistance). Ch4 (`ch4_glory_hole` aftermath): sees the gang ride past toward the lower adit and leaves a basket of hot potatoes on the track.


### Pickaxe: Around Town

#### Kerensa Nance · `chr_kerensa`
**Job:** mine doctor · **Voice:** Cornish, unsentimental, fast hands · **First appears:** Ch4 free roam
**Hook:** Treats crushed hands, frostbite, black lung and broken hearts, in that order of frequency. Charges the company, never the miners.
- **Greeting:** "Hands? Feet? Lungs? Heart? I can fix three of those."
- **High honor:** "No charge. And I'll write the company a bill for you anyway. They'll pay it. They pay everything I send. They're frightened of me."
- **Low honor:** "I'll treat you. I'll do it without the brandy."
- **Arc:** Ch4: doctor (frostbite cures; systems). Ch4 (`ch4_avalanche_season`): treats Rufus, who thanks her for his "best frostbite yet". Ch4 (`ch4_glory_hole`): treats the night shift at the head-frame all night; any wounded gang member who reaches her survives.

#### Silvio Brambilla · `chr_silvio`
**Job:** gunsmith, Brambilla Mountain Arms · **Voice:** Italian, operatic, cold-weather fanatic · **First appears:** Ch4 free roam
**Hook:** Builds guns that work at thirty below. Considers lubrication a moral question. The Hollerhorns' gun-upgrade vendor.
- **Greeting:** "*Freddo!* Cold! Your gun is cold. Your gun is *sad*. Give it to me."
- **High honor:** "I winterise your revolver for free. You protected the Pascoe girl's lamp. A man who protects a lamp, his gun should not freeze."
- **Low honor:** "No. Your gun can freeze. Your gun can freeze *in your hand*."
- **Cover:** "This rifle. over-the-sea walnut, Thorley engraving, a crest taken off. *(kissing his fingers)* This is a gun for a *duke*. Why is a duke in Pickaxe?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4: upgrades (cold-weather actions, lamp mounts, cave-fighting sights). Ch7: is in Grand Terminus to buy parts and is in the gallery at the duel among the display engines, shouting about Coldwell's lubrication.

#### Wenna Rodda · `chr_wenna`
**Job:** proprietor, the Pickaxe dance hall (the Shaft & Shovel) · **Voice:** brassy, fast, loves a good dancer · **First appears:** Ch4 free roam
**Hook:** Runs the only dance hall above the snow line. Has never seen a man dance like the one who escaped the wedding.
- **Greeting:** "Dance? Ten cents a dance. Free if you're good. Nobody's free."
- **High honor:** "You can dance here free any night. I saw the wedding. You led a lasso champion round a chapel like a feather."
- **Low honor:** "Ten cents. And you'll dance with Big Hendy. Big Hendy treads."
- **Cover:** "You did the Viennese turn. The *reverse* Viennese turn. Up here! In boots!" `[COVER -5 per round if a gang member watches; dance minigame practice for ch4_mabels_wedding]`
- **Arc:** Ch4: dance minigame practice before `ch4_mabels_wedding` (a player who practises dances "terribly on purpose" better, which is the joke). Epilogue: has named a dance "the Runaway".

#### Tristan Carlyon · `chr_tristan`
**Job:** barber and dentist · **Voice:** cheerful, humming, pliers · **First appears:** Ch4 free roam
**Hook:** Cuts hair in the front chair and pulls teeth in the back one. Hums the whole time. Has heard there's a dentist going about the Territory claiming Cash as a patient.
- **Greeting:** "Front chair or back chair? Front's hair. Back's teeth. Don't sit in the back unless you mean it."
- **High honor:** "Lovely teeth. *Lovely.* Somebody's looked after these since you were small. Somebody with *gold instruments*."
- **Low honor:** "Back chair. I'm joking. Am I? Sit down."
- **Cover:** *(only if `wren_is_dentist`)* "A tall grey gentleman came in and asked if I'd seen 'a patient of his'. Said he was your dentist. I said, sir, I'm the dentist up here. He said 'Not *his*.'" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4: barbershop (appearance). Running gag hand-off from Ch1's "dentist" cover story: Wren keeps the dentist story alive up here, gravely.

#### Lowdy Hosken · `chr_lowdy`
**Job:** undertaker · **Voice:** practical, quiet, kind · **First appears:** Ch4 free roam
**Hook:** In a mining town, the undertaker is the busiest man after the doctor, and the gentlest. Keeps a book of every man the mountain kept.
- **Greeting:** "I'm not measuring you. Not today. Sit if you're tired."
- **High honor:** "If you ever find a man underground who's mine, bring him up. I'll do the rest. I'll do it right."
- **Low honor:** "There's a page in my book for you. I hope I don't need it. I've written the date in pencil."
- **Arc:** Ch4: **straight beat**: after `ch4_glory_hole`, his book has new names in it; Cash can read it. If any Ironside men died, he's written their names too: "The mountain doesn't care what coat you wore." Enos Cheever of Adequate is his correspondent; they swap coffin designs.

#### Hedda Lindahl · `chr_hedda`
**Job:** ski-runner and avalanche lore keeper · **Voice:** brisk, Norwegian, fearless · **First appears:** Ch4 free roam
**Hook:** Came over the Hollerhorns on twelve-foot skis with the winter mail years ago and stayed to teach Pickaxe's children to ski. Reads snow like Hen reads tracks.
- **Greeting:** "Skis? You need skis. Everybody up here needs skis. Most of them are too proud."
- **High honor:** "The high pass will slide by Friday. Don't send anybody up there you'd miss."
- **Low honor:** "Go up the pass. It's lovely. Go up on foot. Go up on Friday."
- **Cover:** "You've skied before. Not here. Somewhere with *chalets*. You stop like a man who's had an instructor with a moustache shouting in German." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4: ski traversal tutorial (systems: downhill, stopping). Her Friday warning is the foreshadowing for `ch4_avalanche_season`; if Cash heard it and the player sends Rufus anyway, Rufus says: "Somebody did say Friday. I thought they meant a different Friday."

#### Reto Ruegg · `chr_reto`
**Job:** Alpine guide (from the old country), retired · **Voice:** Swiss-German, formal, delighted · **First appears:** Ch4 free roam
**Hook:** Guided the Harrowgate family over the high passes of the old country on their 1879 grand tour. Retired to the Hollerhorns "because they are like home, but nobody yodels properly".
- **Greeting:** "*Grüezi.* You are a climber? You stand like a climber. Feet apart. Shoulders soft."
- **High honor:** "I guide you up the north face for nothing. It is good to climb with someone who says thank you at the top."
- **Low honor:** "*Nein.* I do not rope myself to such a man."
- **Cover:** "*(very quietly)* At the high hut, on the grand tour, you were sixteen. You were sick on my boots. You apologised in three languages. I have kept the boots." `[COVER -10 if gang in earshot and Cash answers in German; 0 if he only nods] {prompt}`
- **Arc:** Ch4: climbing activity (a summit with a collectible: the H.T.'s survey benchmark for a tunnel that was never built). Ch4 (`ch4_avalanche_season`): if befriended, he joins the rescue with a rope and probe. If Lucien Tope's yodelling tonic has ever made Cash yodel, Clemens corrects his technique.

#### Avice Polkinghorne · `chr_avice`
**Job:** proprietor, the Hollerhorn House (Pickaxe's one good hotel) · **Voice:** grand, proud, tight-laced · **First appears:** Ch4 free roam
**Hook:** Runs the hotel where mining directors and agency men stay. Has given the Plunkett party the whole east wing and a dumbwaiter, and has never been so well tipped.
- **Greeting:** "The Hollerhorn House. You'll be wanting the side door. Everyone like you wants the side door."
- **High honor:** "There's a room for you. Not the east wing. The east wing is full of very tidy gentlemen who've asked after you by description."
- **Low honor:** "We're full. Full of better."
- **Cover:** "The tidy gentlemen have asked me to keep a bath drawn in room nine at all times. For whom, I asked. 'For when he's ready.' Are you *ready*, sir?" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4: hotel; the agency base for the chapter (systems: agency patrol density is higher near it). Ch4 (`ch4_mabels_wedding`): the reception is in her ballroom. Ch4: if Plunketted, the Courtesy variant here is "snowbound car" beside her siding.

#### Merryn Pascoe · `chr_merryn`
**Job:** child, age 9, Kenver's daughter · **Voice:** loud, fearless, bossy · **First appears:** Ch4 free roam
**Hook:** Wants to go down the mine like her father. Is not allowed. Goes down the mine anyway, every Saturday, and comes up with a different rock.
- **Greeting:** "Is this gold? Don't say probably not. Mrs. Vellacott says probably not."
- **High honor:** "You said my rock was 'a lovely bit of quartz'. You said it like it was gold. I'm keeping it."
- **Low honor:** "My dad says you're trouble. I like trouble. I'm still not talking to you."
- **Arc:** Ch4: a rock-collecting errand (finds a lost gang item: a Cover item if it's the card case). Ch4 (`ch4_glory_hole`): has sneaked into the old workings that night; finding her is an optional rescue (honor +5) that Kenver thanks him for in the chapter close.

#### Pendar Moyle · `chr_pendar`
**Job:** prospector · **Voice:** gleeful, conspiratorial, forgetful · **First appears:** Ch4 free roam
**Hook:** Has found the mother lode four times and forgotten where each time. Comes down to Pickaxe once a month to tell everyone, then goes back up to look.
- **Greeting:** "I've found it. *It.* Don't tell anyone. Where was I? That's the trouble."
- **High honor:** "If I ever remember where it is, half's yours. You listened. Nobody listens."
- **Low honor:** "If I ever remember where it is, I'll forget again on purpose."
- **Arc:** Ch4: a treasure-map chain (four torn maps; the fourth leads to a real gold vein, which is in the crystal caves and is exactly where Ironside will fight in `ch4_glory_hole`). Epilogue: has remembered. Has filed a claim. It's under the People's Line's Pickaxe station.

#### Senara Opie · `chr_senara`
**Job:** schoolteacher, Pickaxe · **Voice:** bright, cold-fingered, indomitable · **First appears:** Ch4 free roam
**Hook:** Teaches the miners' children by lamplight all winter, because the sun sets at four. Holds a spelling bee every Friday; the prize is a whole candle.
- **Greeting:** "Spell 'avalanche'. Everybody up here should be able to spell what's going to kill them."
- **High honor:** "You gave the Pascoe girl your gloves. She's wearing them to spell in. She won the candle."
- **Low honor:** "The children are learning about the Territory's outlaws this week. You're the example of what not to be. You're page nine."
- **Arc:** Ch4: a spelling bee Cash can judge (Cover -2 if Pratt watches him correct the spelling of "ablative"). Ch4 (`ch4_glory_hole`): keeps the night-shift children at the school through the siege, telling stories, until every lamp is counted.

#### Hedley Spry · `chr_hedley`
**Job:** company paymaster's clerk, Hollerhorn Consolidated · **Voice:** prim, ashamed, brass-jingling · **First appears:** `ch4_hard_currency`
**Hook:** Pays the miners in brass company tokens redeemable only at company stores, exactly like the scrip in Splinter. Has heard what happened in Splinter. Sleeps badly.
- **Greeting:** "Brass checks. Not money. Well. *Like* money. For here. Only here."
- **High honor:** "If someone were to rob the vault, I'd hope they'd leave the tokens and take the real money, and maybe give the men a bit of the real money. I'm hoping out loud."
- **Low honor:** "You'll be paid in tokens like everyone. Oh, you don't work here. Then you'll be *arrested* in tokens."
- **Arc:** Ch4 (`ch4_hard_currency`): explains the brass checks; Deacon's absence is felt (Cash says, "Deacon would know what to call this." Hedley: "Robbery, sir. He'd call it robbery."). Ch4 (`ch4_glory_hole`): if the vault job succeeds before the seal, a choice later (optional, camp): send part of the take to the night shift as money (honor +5, Virgil -).

#### Gerens Keverne · `chr_gerens`
**Job:** justice of the peace · **Voice:** fruity, judicial, candle-fining · **First appears:** Ch4 free roam
**Hook:** Holds court in the Last Candle every Monday and fines in candles, which Morwenna sells, which makes them both a living.
- **Greeting:** "Court's Monday. Fines are in candles. Bring your own or buy them from the bar."
- **High honor:** "Case dismissed. Character witness: the entire night shift. I've never seen so many miners agree on anything."
- **Low honor:** "Guilty. Of what? We'll decide later. Twelve candles."
- **Arc:** Ch4: systemic law in Pickaxe (fines are paid in candles; the bounty system is lenient). Ch5: if a gang pair is captured in `ch4_glory_hole`, he refuses to try them ("not my mountain, not my candles"), which is why they're taken south to Fort Contrition.

#### Jowan Tregembo · `chr_jowan`
**Job:** first cornet, Pickaxe Miners' Brass (under bandmaster Gustav Ahlberg) · **Voice:** puffed, proud, competitive about brass · **First appears:** `ch4_mabels_wedding`
**Hook:** First cornet in the oldest miners' band in the Territory, and thinks Gustav Ahlberg takes the hymns too slow. Was hired by "a cheerful lady" for the wedding, and then learned she had also hired a brass band from Adequate. There has been friction.
- **Greeting:** "Pickaxe Miners' Brass, est. 1861. We play loud because we work deep."
- **High honor:** "We'll play you out of town if you ever need it. We'll play so loud nobody hears the horses."
- **Low honor:** "We'll play your funeral. Gladly. Uptempo."
- **Arc:** Ch4 (`ch4_mabels_wedding`): the two bands (his and Titus Ormsby's from Adequate) duel through the reception; the noise is cover for Cash's escape, if he times it. Epilogue: the two bands merge for the People's Line opening, and nobody can agree on the key.

#### Ebba Sundqvist · `chr_ebba`
**Job:** winter sleigh-stage driver, Pickaxe to Small Comfort · **Voice:** hearty, bells-and-fur, unbothered · **First appears:** Ch4 free roam
**Hook:** Drives the winter sleigh between the mine town and the spa, carrying miners one way and millionaires the other. Charges both the same and enjoys their faces.
- **Greeting:** "In! Fur's on the seat. Bells are on the horses. Complaints are in the snow."
- **High honor:** "No charge. You gave the fur to the miner's wife and sat in the wind. I saw."
- **Low honor:** "You can ride on the runner."
- **Arc:** Ch4: fast travel between Pickaxe and Small Comfort (a sleigh, with an optional chase if agents are aboard: a short sleigh-pursuit activity).

#### Pellam Yeo · `chr_pellam`
**Job:** Ironside's unwilling landlord in Pickaxe · **Voice:** jittery, resentful, honest · **First appears:** Ch4 free roam
**Hook:** Rents rooms above his feed store to twelve Ironside men, who pay in advance and break everything. He keeps a list of everything they've broken and what they've said.
- **Greeting:** "Feed, seed, rooms. The rooms are full. Of men I don't like."
- **High honor:** "They talk at night. About the mine. About 'sealing' something. I've written it down. You can have it. You'll know who to give it to."
- **Low honor:** "You're no better than them. Different coat. Same boots on my stairs."
- **Arc:** Ch4: his notes (*new flag* `yeo_notes`) give a warning before `ch4_glory_hole` (the player knows the seal is coming; systems: one extra supply cache in the vault gallery). Ch6 (`ch6_bligh`): the notes are a supporting document: Ironside planned the sealing, on orders.

#### Jacca Bolitho · `chr_jacca`
**Job:** Pickaxe's town drunk turned teetotaller · **Voice:** loud about lemonade · **First appears:** Ch4 free roam
**Hook:** Gave up drinking last spring and is now addicted to lemonade, equally loudly.
- **Greeting:** "Lemonade! Lemonade's the thing! I've had nine. I feel *wonderful*. I feel *acidic*."
- **High honor:** "Have a lemonade on me. You don't drink much either. I've noticed. A man who doesn't drink notices."
- **Low honor:** "You smell of whiskey and wickedness. Have a lemonade. It'll *help*."
- **Arc:** Ch4: comic ambient. In the Last Candle he insists on lighting a candle with lemonade "in it". Ch5: sends lemonade to the Scorch. It arrives as syrup. Dee uses it in the stew.

### Brace Yourself (the high pass)

#### Morgan Whittle · `chr_morgan`
**Job:** keeper of the Brace Yourself Roadhouse · **Voice:** grim cheer, prepared for anything · **First appears:** `ch4_avalanche_season`
**Hook:** Runs the roadhouse at the summit of the pass, three kilometres above Thin Air. Has rebuilt it three times after slides. The fourth version is built into the rock and has a shovel by every bed.
- **Greeting:** "Brace yourself. That's not the name of the town. Well, it is. It's also advice."
- **High honor:** "Your room's the one under the overhang. It'll hold. I hope. It's held twice."
- **Low honor:** "Your room's the one on the slope. With the view. Of the slope."
- **Arc:** Ch4 (`ch4_avalanche_season`, aftermath): Rufus convalesces a day in the roadhouse's warm room and eats it out of bacon. Ch4: in the roadhouse visitor book, a page from 1879 is signed by the Harrowgate family; tearing it out is a Cover item and honor -1.

#### Hamlyn Tresize · `chr_hamlyn`
**Job:** avalanche watchman (with a horn) · **Voice:** cautious, solemn, horn-proud · **First appears:** `ch4_avalanche_season`
**Hook:** Watches the chutes above the pass and blows a great horn when the snow moves. The horn is also what sets the snow moving, sometimes. He doesn't like to talk about it.
- **Greeting:** "Don't shout. Don't sneeze. Don't sing. I'm the only one who's allowed to make a noise up here."
- **High honor:** "If you hear the horn, run *across*, not *down*. Everybody runs down. Everybody's wrong."
- **Low honor:** "If you hear the horn, run *down*."
- **Arc:** Ch4 (`ch4_avalanche_season`): his horn warns of the second slide; if met before, the player gets the "across, not down" hint (a mechanical tip). Ch4: after the rescue, he and Rufus agree that Rufus is "the luckiest unlucky man" either has met.

#### Cosmas Rosewarne · `chr_cosmas`
**Job:** lay brother ("Brother Cosmas"), keeper of the pass refuge, with two enormous rescue dogs · **Voice:** monkish, merry, wine-cellared · **First appears:** `ch4_avalanche_season`
**Hook:** Runs a stone refuge for travellers on the pass with two huge rescue dogs who carry small barrels of beef tea. He takes no money and accepts all wine.
- **Greeting:** "Peace, traveller. Sit by the fire. The dogs will bring you beef tea. Don't drink from Thomasina's barrel; she's been at it."
- **High honor:** "You brought the dogs back a pie. They will remember. They will find you in any snow."
- **Low honor:** "Peace, traveller. Even you. The dogs disagree, but I overrule them."
- **Cover:** "You blessed yourself coming in. The old way. With the little bow first. I've not seen that bow since a family came over the pass with seven servants in '79." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4 (`ch4_avalanche_season`): his dogs find Rufus (if the player is slow). Epilogue: the dogs ride the People's Line free; Rule One is interpreted generously.

#### Wolfram Ecker · `chr_wolfram`
**Job:** pack-train boss · **Voice:** shouted, mule-wise, profane in German · **First appears:** Ch4 free roam
**Hook:** Runs mule trains over the pass with food for Pickaxe. Swears in German at mules who understand only German swearing.
- **Greeting:** "*Himmel!* Not you. The mule. Hello."
- **High honor:** "You helped me reload the brown mule after the slide. She bites. She didn't bite you. She thinks you are German."
- **Low honor:** "*Donnerwetter.* That is also you."
- **Cover:** "You laughed at that. You laughed at the *German*. Nobody laughs at the German. It's very rude German." `[COVER -2 if gang in earshot]`
- **Arc:** Ch4 (`ch4_avalanche_season`): the supply run joins his train. Ch4: carries the gang's supplies up to Frostbite Ridge after the Splinter retreat; Virgil disputes the invoice in two languages, badly.

#### Kenwyn Tonkin · `chr_kenwyn`
**Job:** snow-road gang foreman · **Voice:** hearty, weary, shovel-philosopher · **First appears:** `ch4_avalanche_season`
**Hook:** Keeps the pass open with forty shovels and a philosophy: "Snow's just water that's made a decision."
- **Greeting:** "Grab a shovel or get off the road. Both if you like."
- **High honor:** "You dug for an hour for a man who wasn't yours. That's road gang. You can have my good shovel."
- **Low honor:** "No shovel for you. Dig with your hat."
- **Arc:** Ch4 (`ch4_avalanche_season`): his crew joins the dig (systems: fewer seconds to find Rufus if Cash has helped the road gang before). Ch4 (`ch4_down_the_mountain`): his crew has dug the switchbacks out for the ore train; if they like Cash, they leave one cut-off open.

#### Branwen Lloyd · `chr_branwen`
**Job:** rescue-sled driver · **Voice:** Welsh, brisk, gallows humour · **First appears:** `ch4_avalanche_season`
**Hook:** Drives the pass's rescue sled. Has hauled out forty-one people. Thirty-nine walked away. She keeps count of both.
- **Greeting:** "Hurt? No? Good. Get on anyway. It's downhill."
- **High honor:** "You got your man out before I even got here. Forty-two. I'll put him in my book as yours."
- **Low honor:** "If it's you under the snow next time, I'll come. I'll come slowly."
- **Arc:** Ch4 (`ch4_avalanche_season`): the sled Cash drags Rufus out on is hers (left at the refuge); she finds them and takes over. Rufus asks to be number forty-two. He is.

#### Theophil Brand · `chr_theophil`
**Job:** observatory keeper (a small Territory weather station on the pass) · **Voice:** pedantic, wind-mad, gentle · **First appears:** Ch4 free roam
**Hook:** Records the wind every hour for the Territory Weather Bureau. Nobody reads the records. He reads them aloud to the snow.
- **Greeting:** "North-north-west, nine knots. And you?"
- **High honor:** "Tomorrow is clear. The day after, not. If you're going down the far side, go tomorrow."
- **Low honor:** "Fifty knots. Tomorrow. Right where you'll be standing. *(it isn't)*"
- **Arc:** Ch4: weather forecasting (a systems hint for the chapter: storm timings). Ch4 (`ch4_down_the_mountain`): his station is where the ore train switchbacks begin; he waves the flag for clear weather if he likes Cash.

#### Annis Hext · `chr_annis`
**Job:** snowshoe maker · **Voice:** cackling, ancient, lacing · **First appears:** Ch4 free roam
**Hook:** Has laced snowshoes for sixty winters. Can tell from a man's walk what size he needs and what he's running from.
- **Greeting:** "Size eleven. Wide. Running from your family. Sit down, I'll measure you anyway."
- **High honor:** "Here: my best pair. Ash frame, rawhide, made for a man who's going to come back up the mountain one day for someone."
- **Low honor:** "You'll get the old pair. They squeak. Wolves like a squeak."
- **Arc:** Ch4: snowshoe vendor (systems: snow movement). Ch4 (`ch4_avalanche_season`): snowshoes from her make the dig faster.

#### Petroc "Big" Hendy · `chr_petroc`
**Job:** cook at the Brace Yourself Roadhouse, dance-hall regular · **Voice:** huge, delighted, enthusiastic stomper · **First appears:** Ch4 free roam
**Hook:** Cooks the best stew above the snow line and dances every Saturday at the Shaft & Shovel, where his partners pay extra not to dance with him.
- **Greeting:** "Stew? It's a stew. It's a different stew every day. *(it isn't)*"
- **High honor:** "Dance with me Saturday! You'll be the first who didn't limp after!"
- **Low honor:** "No stew for you. I'll dance with you though. I'll dance *on* you."
- **Arc:** Ch4: food. His stew line ("a different stew every day") is overheard by Dee, if she visits the pass, and she is quietly devastated to learn the joke is universal.

#### Tressa Nankervis · `chr_tressa`
**Job:** goat-herder · **Voice:** shrewd, sing-song, trusts goats over people · **First appears:** Ch4 free roam
**Hook:** Grazes her goats on the slopes above the pass and knows a slide is coming when the goats come down on their own. They have never been wrong.
- **Greeting:** "Goats are up. Snow's sound. When the goats come down, you come down. Quick."
- **High honor:** "The goats came down this morning. I came to tell you. They told me to."
- **Low honor:** "The goats came down. I wasn't going to tell you. I'm telling you because the goats would."
- **Arc:** Ch4 (`ch4_avalanche_season`): her goats coming down is an ambient tell before the slide (and before the second slide: a mechanical warning cue). Rufus, rescued, is licked by a goat and calls it "a sign".

### Small Comfort (the hot springs)

#### Selina Kellow · `chr_selina`
**Job:** proprietor, the Small Comfort Springs · **Voice:** serene, salesy, warm as the water · **First appears:** Ch4 free roam
**Hook:** Runs a hot spring the rich come to for their joints and their nerves. Promises only that "it helps a little". It does.
- **Greeting:** "Welcome to Small Comfort. The water's warm. The prices aren't. It helps a little."
- **High honor:** "The spring's free to you. Don't tell the gentry. They pay double and they enjoy it more."
- **Low honor:** "The spring's closed to you. There's a cold one round the back. It helps less."
- **Cover:** "Lady Ingleby asked whether 'the tall young man in the plunge' was 'one of the Harrowgates'. I said he's a *cowboy*, my lady. She said, 'So were they, once.'" `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4: hot springs (systems: heals; warming). Using the spring makes Cash Scrubbed; Barnet Oddie's pine soap (Splinter) is the cure, or the cold spring.

#### Lady Iseult Ingleby · `chr_iseult`
**Job:** invalid dowager taking the waters · **Voice:** wheezing, imperious, sharp as a pin · **First appears:** Ch4 free roam
**Hook:** Has taken the waters at Small Comfort for twenty winters "for her nerves". Her nerves are steel. She comes for the gossip, which she supplies herself.
- **Greeting:** "You. Young man. Hand me that rug. No, the *other* rug. Who are your people?"
- **High honor:** "You fetched my rug and my pills and you didn't once call me 'old girl'. You'll go far. You've *been* far, by the look of you."
- **Low honor:** "Footman! *Footman!* There's a ruffian. Oh, there's no footman. Very well. *Go away.*"
- **Cover:** "You have Honoria's ears. Honoria Harrowgate. She had them pinned back as a girl, you know. Circus ears. Never mind. I'm old. I see ears everywhere." `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch4: gossip giver (she knows every old-money secret in the Territory, including the Board's hobbies). Ch5: wires Honoria: "SAW HIM STOP EARS STOP HE LOOKS WELL STOP THIN". Honoria's next letter mentions it.

#### Austol Treffry · `chr_austol`
**Job:** spa physician · **Voice:** soothing, Latin-prescribing, harmless · **First appears:** Ch4 free roam
**Hook:** Prescribes the waters for everything and writes every prescription in Latin "so the patient feels it". Has never had a patient read one.
- **Greeting:** "*Aqua calida, bis in die.* Warm water, twice a day. That'll be a dollar."
- **High honor:** "No charge. You translated my prescription for the miner's wife. Correctly. In the margins. In *pencil*. I was touched."
- **Low honor:** "*Abi.* That means 'go'. That'll be a dollar."
- **Cover:** "*(handing a prescription)* ...You've corrected my grammar. In the margin. *Calidam*, accusative. You're right. You're *right*. Who on earth—" `[HABIT CHECK: correct the Latin / leave it | -5 if Pratt is present]`
- **Arc:** Ch4: a Latin Habit Check stop; also sells "the cure" (a Scrubbed-causing heal). Ch4 (`ch4_dead_latin`): Penhallow consults him on the password; they argue about the ablative for an hour.

#### Endelyn Carthew · `chr_endelyn`
**Job:** bath attendant at the springs · **Voice:** teasing, steam-voiced · **First appears:** Ch4 free roam
**Hook:** Handles towels for the rich and gossip for the poor. Knows who's been in the water with whom, and what it cost.
- **Greeting:** "Towel? Robe? A story about the banker in the corner? Towel's free."
- **High honor:** "There's a grey gentleman in the plunge pool who's asked me to tell him if a tall man comes in. I won't. You tipped me in a real coin."
- **Low honor:** "There's a grey gentleman in the plunge pool who's asked me to tell him if a tall man comes in. Back in a moment."
- **Arc:** Ch4: the springs are a systemic agency hotspot; Endelyn is the warning (high honor) or the alarm (low honor).

#### Petronella Varcoe · `chr_petronella`
**Job:** invalid heiress, taking the cure; Clementine's cousin · **Voice:** languid, bored, sudden laughter · **First appears:** Ch4 free roam
**Hook:** Has been at Small Comfort two years with "a weak chest". Her chest is fine. She is avoiding a marriage. She knows exactly who Cash is and thinks he's a role model.
- **Greeting:** "Oh, it's you. Don't look like that. I won't tell. I'm doing the same thing, only sitting down."
- **High honor:** "I've written to cousin Clementine to say you're well and nice and thin. She'll be livid. Lovely."
- **Low honor:** "You've got coarse. Running away was supposed to make you *interesting*, not coarse."
- **Cover:** "*(loud enough to carry)* Cornelius— *(sees a gang member)* —ius. Cornelius-ius. It's a... spa exercise. For the throat." `[COVER -5 if gang in earshot; +2 decoy if Cash plays along with "for the throat"] {prompt}`
- **Arc:** Ch4: a fellow runaway who stays put. Clementine arrives in Ch4 free roam (if `romance_clementine` is anything) to visit her; the two cousins and Cash in one steam room is a Cover hazard scene. Epilogue: has bolted from the cure for real and joined the Bottomfeeders.

#### Nicodemus Sleep · `chr_nicodemus`
**Job:** professional invalid · **Voice:** groaning, cheerful underneath · **First appears:** Ch4 free roam
**Hook:** Has been taking the waters at Small Comfort for eleven years and complaining every day. Is the happiest man in the mountains.
- **Greeting:** "*Oh*, my back. *Oh*, my knees. *Oh*, the view. Isn't it marvellous? *Oh*, my back."
- **High honor:** "Sit, young fellow. I'll tell you about my liver. It's a wonderful story. It has a twist."
- **Low honor:** "*Oh*, my *nerves*. *(he means you)*"
- **Arc:** Ch4: ambient. He is the only guest at Small Comfort whom Plunkett agents cannot keep awake: he naps loudly through every capture attempt, and Corny, if passing, regards him with professional envy.

#### Tamsyn Quick · `chr_tamsyn`
**Job:** errand girl, age 13 · **Voice:** fast, mercenary, trustworthy · **First appears:** Ch4 free roam
**Hook:** Runs messages between Small Comfort and Pickaxe for the rich. Charges by the word and by the scandal.
- **Greeting:** "Message? Penny a word. Two pennies if it's a secret. Three if it's about someone here."
- **High honor:** "Carrying yours free. You told Lady Ingleby I was 'an asset to the commonwealth'. I looked it up."
- **Low honor:** "I'll carry yours. I'll read it on the way."
- **Arc:** Ch4: a courier service (systems: send items to camp). Carries Petronella's letter to Clementine.

#### Otis Stanhope-Rudge · `chr_otis`
**Job:** retired H.T. director, taking the waters · **Voice:** ancient, courtly, forgetful, then suddenly sharp · **First appears:** Ch4 free roam
**Hook:** Sat on the H.T. board for thirty-one years beside the late Chairman and voted with him every time. Has forgotten most things. Has not forgotten Article XIV.
- **Greeting:** "Eh? Is it the vote? I vote with Harrowgate. Always have. Which one is Harrowgate now?"
- **High honor:** "Your father— no, I don't know your father. *Somebody's* father had a clause put in. Fourteen. The Chair may name a successor of sound character. He made us all read it. Nobody has since. Remember it, would you? I won't."
- **Low honor:** "You remind me of Thaddeus. That's not a compliment. I've never paid Thaddeus a compliment."
- **Cover:** "*(peering)* Cornelius? No... Cornelius is dead. The *third* is dead. The fourth is... you're very like the fourth." `[COVER -10 if gang in earshot] {prompt}`
- **Arc:** Ch4: a lore beat that plants Article XIV (bible 5.2) early, in case the player meets him. Ch7: is wheeled onto the Convention floor and, at roll call, wakes up long enough to second an Article XIV nomination if one is made.

#### Kristoffer Bang · `chr_kristoffer`
**Job:** masseur at the springs · **Voice:** merciless, Swedish, cheerful · **First appears:** Ch4 free roam
**Hook:** Has massaged three senators, two bishops and a railroad director, all of whom screamed. He considers this evidence of success.
- **Greeting:** "Lie down. This will hurt. Then it will help. Then it will hurt again."
- **High honor:** "Your shoulders: a man who carries other people's things. Your knees: a man who kneels to horses. You are not a bad man. Lie down."
- **Low honor:** "Lie down. This will only hurt."
- **Cover:** "Fencing shoulder. Right side. Twenty years of it. Only rich boys fence for twenty years." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4: a temporary stamina/health buff. Ch4: Rufus, after `ch4_avalanche_season`, is massaged by him and describes it at camp as "the second-best avalanche of the week".

#### Sidney Fenby-Hartop · `chr_sidney`
**Job:** sickly rich boy, age 10, taking the cure with his governess · **Voice:** pale, precise, aching for adventure · **First appears:** Ch4 free roam
**Hook:** Has spent half his life at spas being kept warm and still. Reads dime novels under the covers. Thinks Cash is the most wonderful thing he has ever seen. He is what Cash was at ten.
- **Greeting:** "Are you an outlaw? A *real* one? Have you ever been *wet*? On purpose?"
- **High honor:** "You taught me to throw a stone. Four skips. Miss Treloar fainted. It was the best day of my life."
- **Low honor:** "You're horrid. Outlaws in books are nice. *(beat)* Some of them."
- **Cover:** "Miss Treloar says I mustn't talk to you because you're common. I said you hold your spoon the right way. She looked at you for a long time." `[COVER -5 if gang in earshot] {prompt}`
- **Arc:** Ch4: a short chain: teach him to skip stones, ride, and get muddy (each honor +2; and a camp conversation with the Captain if she hears of it: "You were good with that boy. Like you knew what he needed." Cash: "...Mud. He needed mud."). Epilogue: he has run away for one afternoon, to the People's Line, and Cash puts him on the next train home with a sandwich, exactly the way Pomfrey would.

### Hard Going (the ore-road switchbacks)

#### Mawgan Laity · `chr_mawgan`
**Job:** keeper of the Hard Going waystation · **Voice:** wry, sun-and-snow-burned · **First appears:** `ch4_down_the_mountain`
**Hook:** Keeps the waystation where the switchbacks turn from snow to sand. Has a stove on one side and a fan on the other.
- **Greeting:** "Nearly there. Not really. Coffee?"
- **High honor:** "If you're the lot coming down on the ore train with grey coats behind you, I'll throw the switch to the old siding. They'll go the long way."
- **Low honor:** "I'll throw the switch to wherever you're not going."
- **Arc:** Ch4 (`ch4_down_the_mountain`): her switch is the option that splits the pursuing handcars (high honor). Ch5: the waystation is a fast-travel point between the Hollerhorns and the Scorch.

#### Alun Prothero · `chr_alun`
**Job:** ore-train brakeman on the Persistence (off duty, the one night it mattered) · **Voice:** Welsh, hair-raising calm · **First appears:** `ch4_down_the_mountain`
**Hook:** Has ridden ore trains down the switchbacks for twelve years. Every brake on the line is his personal enemy.
- **Greeting:** "She's not braking. She's thinking about braking. She'll decide in a minute."
- **High honor:** "Your driver's good. Tell her. Tell her an old brakeman said so. She'll know what it's worth."
- **Low honor:** "You've got the look of a man who'd cut the rear cars loose. Don't. One day I'll be in them."
- **Arc:** Ch4 (`ch4_down_the_mountain`): asleep in the Hard Going waystation when his train goes by without him. Afterwards he rides a handcar down after it, out of pride, and arrives at Not Far Now to find Wence Hruby and Nell trading brake theory. Joins in. Ch7, People's Line: Nell hires him.

#### Sidony Keast · `chr_sidony`
**Job:** signal-woman on the switchbacks · **Voice:** flag-sharp, terse · **First appears:** `ch4_down_the_mountain`
**Hook:** Works a signal box on a ledge with a hundred-metre drop on one side and a mountain on the other. Has never once let two trains meet.
- **Greeting:** "Red flag. That means stop. You're not a train. Stop anyway."
- **High honor:** "Green flag. For you. Don't make me regret it."
- **Low honor:** "Red flag. For you. Permanently."
- **Arc:** Ch4 (`ch4_down_the_mountain`): she flags the ore train through; with high honor she flags the Ironside handcars to a stop.

#### Joachim Mertz · `chr_joachim`
**Job:** handcar repairman · **Voice:** grumbling, technical, proud · **First appears:** `ch4_down_the_mountain`
**Hook:** Repairs the handcars Ironside uses to patrol the ore line. Doesn't like Ironside. Has left a bolt loose on each one.
- **Greeting:** "Handcars. Ironside's. I fix them. I fix them *well*. Mostly."
- **High honor:** "Third car, front left wheel. If you shoot it there, it'll come off. I'm not telling you. I'm talking to the wheel."
- **Low honor:** "I fix everything perfectly for Ironside. *Everything*."
- **Arc:** Ch4 (`ch4_down_the_mountain`): his hint marks weak points on enemy handcars (systems: highlighted critical spot).

#### Cyrene Paull · `chr_cyrene`
**Job:** rockfall clearer · **Voice:** blunt, dusty, unafraid · **First appears:** Ch4 free roam
**Hook:** Clears rockfalls from the ore road with a crowbar, a mule and no fear. Has opinions on dynamite, which are low.
- **Greeting:** "Don't use dynamite near me. I'll know."
- **High honor:** "You moved that boulder by hand. With a lever. Like a *civilised* person. I like you."
- **Low honor:** "You blew the last one. I'm still finding bits."
- **Arc:** Ch4: a road-clearing side activity (physics puzzles: levers). Goldie meets her in Ch4 free roam and they have a long, loud, unresolved argument about dynamite that both enjoy.

#### Diggory Spargo · `chr_diggory`
**Job:** muleteer on the switchbacks · **Voice:** slow, mule-ish, wise · **First appears:** Ch4 free roam
**Hook:** Takes his string of mules down the switchbacks in the same time every day: eleven hours. Has been passed by every train, every rider and every avalanche. Has never been late.
- **Greeting:** "Slow down. Everybody's in a hurry going down. Down's not going anywhere."
- **High honor:** "If you're in trouble, ride with the mules. Nobody looks at a man walking with mules. Nobody looks at the mules, either. It hurts their feelings."
- **Low honor:** "Pass me, then. Everybody does."
- **Arc:** Ch4: hiding in a mule string (systems: a disguise that lowers wanted level). Ch5: appears at the bottom of the switchbacks in the Scorch: "Told you. Eleven hours."

#### Madern Penberthy · `chr_madern`
**Job:** water-tower man at Hard Going, on the Glory Hole Ore Line · **Voice:** shovel-rhythm, gallows cheer · **First appears:** `ch4_down_the_mountain`
**Hook:** Fills every ore train's tender at Hard Going and has watched every one of them go down the switchbacks faster than he'd like. Was a fireman for twenty years; quit "the bit where I don't need to shovel and I pray instead".
- **Greeting:** "Water stop. Going down? Everybody goes down. Grab a handrail. Grab two."
- **High honor:** "Your driver's mad, I hear. Mad's good, on this line. Tell her to fill up here next time."
- **Low honor:** "If you're stealing this train, I'm getting off. Where? Anywhere. Here. *(looks down)* Not here."
- **Arc:** Ch4 (`ch4_down_the_mountain`): the Persistence comes through Hard Going without stopping for water; Madern stands with his hose and watches Wence Hruby wave at him from the footplate. Afterwards: "No water. Downhill. With *her* driving. They'll be fine. They'll be *something*." Ch5: is the man who tells the posse which way the train went, wrongly, out of loyalty to Wence.

#### Farid Nassar · `chr_farid`
**Job:** travelling peddler of two climates · **Voice:** expansive, salesman, delighted by contradiction · **First appears:** Ch4 free roam
**Hook:** Sells snowshoes and sun hats from the same cart at the switchback where snow turns to sand. Business is excellent in both directions.
- **Greeting:** "Going up? Snowshoes. Going down? Sun hat. Going nowhere? Both, for the indecisive."
- **High honor:** "For you, a sun hat *and* snowshoes, one price. You'll need both. You look like a man whose life goes up and down."
- **Low honor:** "For you, a sun hat. In the snow. Good luck."
- **Arc:** Ch4 (`ch4_down_the_mountain`): sees the ore train come down with the gang and Ironside on handcars, and sells sun hats to everybody at the bottom. Ch5: sells the gang their Scorch gear, and a snowshoe "for nostalgia".

### The Old Ore Road (Whisperpines to Pickaxe)

#### Gwithian Rule · `chr_gwithian`
**Job:** keeper of the ore-road toll gate · **Voice:** officious, cold-handed, decent · **First appears:** `ch3_sawmill` (the gang's escape up the road)
**Hook:** Collects tolls on the old ore road, which nobody uses any more, so he has a lot of time to think. Has thought about everything.
- **Greeting:** "Toll. A nickel a horse. A dime a wagon. A thought, if you've got one. I'm short of thoughts."
- **High honor:** "I'll lift the bar. No toll. There's a posse two miles back. I'll ask *them* for a toll. In detail."
- **Low honor:** "Toll's a dollar a horse. Just went up. Inflation."
- **Arc:** Ch3 (`ch3_sawmill`): the escape route passes his gate at the end of Chapter 3; with high honor he slows the pursuing posse by demanding a toll and a receipt from every rider.

#### Ozanne Tremain · `chr_ozanne`
**Job:** abandoned-mine hermit on the ore road · **Voice:** whispery, eerie, kindly · **First appears:** Ch4 free roam
**Hook:** Lives in an old adit beside the road and gives every traveller a candle "for the way down". Everyone thinks she's a ghost. She thinks so too, some days.
- **Greeting:** "*(holding out a candle)* For the way down. Everybody goes down eventually."
- **High honor:** "*(two candles)* One for you. One for the one you're going to bring back."
- **Low honor:** "*(blows out the candle)*"
- **Arc:** Ch4: her two candles foreshadow the cave choice in `ch4_glory_hole` (one group is brought back later). Ch5: if a gang pair was captured, she lights a candle at her adit every night until they're broken out, and Morwenna at the Last Candle does the same.

---

## Notes for other writers and builders

### Roles from plot.md that this file names (mission writers may keep or rename the person; the id is reserved)

| Role in plot.md or a mission script | Named here as | id |
|---|---|---|
| The engineer who pulls out early (`ch1_the_mail_must_go`) | Harmon Coker | `chr_harmon` |
| Orville's mother in black (`ch1_horse_sense` fail branch) | Lorinda Puckett | `chr_lorinda` |

Everyone else here works around the people the chapter scripts already name, and defers to them:
Mayor Cuthbert Lowe, Mrs. Imogen Vetch, the Widow Fairweather and Osric Penn, Fennimore Quill,
Septimus Rowe, Mrs. Bridie Coyle, Osborne Quale, Kester Pollard, Wendover Kestle, Keziah Bream,
Linus Gant and Seldom Pruitt (Ch2); Thurlow Bigsby, Notch Overby, Undertow Lund, Dr. Philomena
Sorrel, Everard Vail, Rafe Kreel, Hester Gowan, Zillah Hoyle, Ptolemy Lanyard, Verity Vosburgh, the
Bedloes, Sigurd Brandvold, Halvard Sturgis and Thornton Garrick (Ch3); Agnes Haverstock, Freya
Brunvoll and Silas Pennock, Reverend Silvanus Lumley, Gustav Ahlberg, Nils Brekke, Wence Hruby,
Superintendent Lyle-Ransome and Caleb Quarle (Ch4). Where an entry here meets one of them, the entry
says so in its Job line.

### Proposed new flags (none are required by existing scripts)

`dalloway_receipt`, `kettleby_note_read`, `landau_returned`, `notices_burned`, `scaler_book`, `sealing_order`, `survey_pegs_pulled`, `vosper_ledger`, `yeo_notes`.

Supporting documents for `ch6_bligh` that this file seeds (each optional; the Marshal's case is
stronger with each one, which systems may use for the ending's epilogue text): Fulbert Dalloway-Pike's
receipt (`dalloway_receipt`), Thirza Vosper's honest ledger (`vosper_ledger`), Pernille Ask's scaler book
(`scaler_book`), Pellam Yeo's notes (`yeo_notes`), Caradoc Vyvyan's sealing order (`sealing_order`),
plus Eli Ostrander's letter, Tamar Moorcock's record and Biddy Kinney's jar of Ironside casings.

### New places named in this file

Getting By, Passable, Mustn't Grumble, the Only Tree, the Even Keel Ranch, Railhead Camp Six and
Gaunt's Survey Camp (Big Lonesome); Much Obliged, Twiss's Press and the Pennywhistle Place grounds
(Buttermilk Valley), plus more detail for the canon river town of Churnwood and the Notwithstanding
Bridge; Fair Shake, Far Enough, Mind Your Head and the Leaning Giant, Quiet Please, Old Grandmother,
Whisper Lake Lodge (the Harrowgate summer lodge; not the Harrowgate Lodge in the Hickory Hollows) and
Whisper Lake (the Whisperpines); Brace Yourself (the summit refuge above the canon hamlet of Thin Air),
Small Comfort and Hard Going (the Hollerhorn Mountains). Establishments: the Satisfactory Hotel
(Adequate), All Souls-in-the-Orchard and the *Humble Pie Correction* (Humble Pie), the Much Obliged
pub, the Small Mercy saloon (Churnwood), the Short Plank and the Timberline Hotel (Splinter), the Last
Candle, the Shaft & Shovel and the Hollerhorn House (Pickaxe), the *Little Comfort* lake steamer.

---

## Named characters introduced

| id | Name | Role | Region / location | Voice note | First appears |
|---|---|---|---|---|---|
| `chr_sophronia` | Sophronia Dunmore | bath attendant | Big Lonesome / Adequate: Adequate Barber & Bath | flat, practical, keeps score | `ch1_overdressed` |
| `chr_homer` | Homer Spelman | barber | Big Lonesome / Adequate: Adequate Barber & Bath | slow, soothing, unstoppable | Ch1 free roam |
| `chr_bucket` | Jabez "Bucket" Amberly | water boy for the baths, age 12 | Big Lonesome / Adequate: Adequate Barber & Bath | breathless, mercantile | Ch1 free roam |
| `chr_georgiana` | Georgiana Rundle | owner of the Reasonable Saloon (Elias Tubb pours; she owns) | Big Lonesome / Adequate: The Reasonable Saloon | brisk, fair, allergic to excess | `ch1_cordially_invited` |
| `chr_cadmus` | Cadmus Pardew | saloon pianist | Big Lonesome / Adequate: The Reasonable Saloon | mournful, mumbles the tempo | Ch1 free roam |
| `chr_alpheus` | Alpheus Tarrant | professional sitter, stool four | Big Lonesome / Adequate: The Reasonable Saloon | asleep, then a judge at a county fair | Ch1 free roam |
| `chr_lula` | Lula Gorringe | faro dealer | Big Lonesome / Adequate: The Reasonable Saloon | dry, quick, half-smile | `ch1_penny_ante` (as the woman who sold Virgil the cards) |
| `chr_newell` | Newell Coote | regular, about to leave | Big Lonesome / Adequate: The Reasonable Saloon | apologetic, already standing | Ch1 free roam |
| `chr_thisbe` | Thisbe Annersley | postmistress | Big Lonesome / Adequate: Post Office and Telegraph | precise, conscientious, slightly too interested | `ch1_overdressed` |
| `chr_truman` | Truman Saye | telegraph operator | Big Lonesome / Adequate: Post Office and Telegraph | sing-song, tapping as he talks | Ch1 free roam |
| `chr_gershom` | Gershom Quarles | editor of the *Adequate Ledger* (weekly, mild) | Big Lonesome / Adequate: The Adequate Ledger | gentle, measured, allergic to adjectives | Ch1 free roam |
| `chr_lucian` | Lucian Fairlie | sketch artist to the sheriff and the Marshal Service | Big Lonesome / Adequate: The Adequate Ledger | rapt, connoisseur, whispers about bone structure | Chapter 1 close (the new poster) |
| `chr_zenas` | Zenas Pettibone | deputy sheriff | Big Lonesome / Adequate: Sheriff's Office | earnest, pencil behind ear, eraser in pocket | `ch1_overdressed` |
| `chr_gertrude` | Gertrude Fitch | the sheriff's wife, ironer of ordinances | Big Lonesome / Adequate: Sheriff's Office | comfortable, conspiratorial | Ch1 free roam |
| `chr_zophar` | Zophar Quayle | permanent occupant of cell two | Big Lonesome / Adequate: Sheriff's Office | a landlord's satisfaction | Ch1 free roam |
| `chr_seth` | Seth Prideaux | branch manager | Big Lonesome / Adequate: Harrowgate Savings & Trust, Adequate Branch | soft, regretful, a man reading from a card | Ch1 free roam |
| `chr_rhody` | Rhody Bisset | teller | Big Lonesome / Adequate: Harrowgate Savings & Trust, Adequate Branch | rapid, metallic, counts aloud | Ch1 free roam |
| `chr_josias` | Josias Plum | reverend of the white church | Big Lonesome / Adequate: Church and Graveyard | long, patient, enjoys a pause | Ch1 free roam |
| `chr_clarinda` | Clarinda Sneed | church organist | Big Lonesome / Adequate: Church and Graveyard | thin, devout, certain | Ch1 free roam |
| `chr_enos` | Enos Cheever | undertaker | Big Lonesome / Adequate: Church and Graveyard | cheerful, measuring, warm hands | Ch1 free roam |
| `chr_almira` | Almira Crowther | schoolteacher | Big Lonesome / Adequate: Schoolhouse | the teacher voice; it works on everyone | Ch1 free roam |
| `chr_mouse` | Amasa "Mouse" Tidd | schoolboy, age 9 | Big Lonesome / Adequate: Schoolhouse | whisper, follows at ten paces | `ch1_overdressed` |
| `chr_dorrie` | Dorrie Haskins | schoolgirl, age 11, editor of the *Adequate Junior Ledger* | Big Lonesome / Adequate: Schoolhouse | clipped, journalistic, ruthless | Ch1 free roam |
| `chr_hartwell` | Hartwell Ames | mayor of Adequate | Big Lonesome / Adequate: Main Street and Around | speech-giver at rest | Ch1 free roam |
| `chr_keturah` | Keturah Lusk | porch gossip, the Satisfactory Hotel | Big Lonesome / Adequate: Main Street and Around | rapid, delighted, wrong | `ch1_overdressed` |
| `chr_benedict` | Benedict Hume | town crier | Big Lonesome / Adequate: Main Street and Around | enormous, unhurried | Ch1 free roam |
| `chr_wystan` | Wystan Cole | lamplighter | Big Lonesome / Adequate: Main Street and Around | territorial, poetic about wicks | Ch1 free roam, dusk |
| `chr_sunniva` | Sunniva Holm | laundress | Big Lonesome / Adequate: Main Street and Around | blunt, Nordic cadence, scolding | `ch1_overdressed` |
| `chr_nettie` | Nettie Haverty | catalogue clerk at Haverty's General Store (Lyle's niece) | Big Lonesome / Adequate: Main Street and Around | encyclopaedic, page numbers | `ch1_overdressed` |
| `chr_darby` | Darby "Dud" Crump | livery boy at Crump's Livery (Wendell's son), age 12 | Big Lonesome / Adequate: Main Street and Around | shy, horse-mad | `ch1_overdressed` |
| `chr_isham` | Isham "Ike" Mallory | apprentice at Brandt's Gunsmithing | Big Lonesome / Adequate: Main Street and Around | loud, deaf-ish, cheerful | `ch1_fine_craftsmanship` |
| `chr_roswell` | Roswell Hatchett | H.T. stationmaster, Adequate depot | Big Lonesome / Adequate: Main Street and Around | company man, gold watch, sad | Ch1 free roam |
| `chr_ansley` | Ansley Clore | cattle buyer at the Adequate stockyards | Big Lonesome / Adequate: Main Street and Around | auctioneer at rest; prices everything | Ch1 free roam |
| `chr_titus` | Titus Ormsby | bandmaster, the Adequate Brass Band | Big Lonesome / Adequate: Main Street and Around | military, oompah, pompous | `ch1_cordially_invited` |
| `chr_lycurgus` | Lycurgus Brightwater | town doctor | Big Lonesome / Adequate: Main Street and Around | jolly, prescriptive, wrong about medicine, right about people | Ch1 free roam |
| `chr_pearl` | Pearl Dunaway | shoeshine, age 10 | Big Lonesome / Adequate: Main Street and Around | sharp, sales patter, shoes-first | `ch1_overdressed` |
| `chr_lilias` | Lilias Dobbs | widow, goat farmer, nearest neighbour to Coyote Elbow | Big Lonesome / Coyote Creek, Coyote Bridge and Dry Wash | sweet, deaf to irony | Ch1 free roam |
| `chr_salathiel` | Salathiel Ruddock | fisherman under Coyote Bridge | Big Lonesome / Coyote Creek, Coyote Bridge and Dry Wash | slow, reverent about trout | `ch1_overdressed` |
| `chr_minnie` | Minnie Strake | bottle collector at Dry Wash | Big Lonesome / Coyote Creek, Coyote Bridge and Dry Wash | scolding, thrifty | `ch1_bottles_and_manners` |
| `chr_hiel` | Hiel Blount | goose farmer, Coyote Creek | Big Lonesome / Coyote Creek, Coyote Bridge and Dry Wash | proud father, of geese | Ch1 free roam |
| `chr_cleora` | Cleora Kettleby | homesteader, keeper of the books | Big Lonesome / Getting By (sod-house homestead hamlet) | suspicious, sharp, fair | Ch1 free roam |
| `chr_jotham` | Jotham Kettleby | homesteader, inventor | Big Lonesome / Getting By (sod-house homestead hamlet) | gentle, distracted, hopeful | Ch1 free roam |
| `chr_paz` | Paz Olmedo | beekeeper | Big Lonesome / Getting By (sod-house homestead hamlet) | soft, so as not to upset the bees | Ch1 free roam |
| `chr_willard` | Willard Quist | homestead boy, age 12, publisher | Big Lonesome / Getting By (sod-house homestead hamlet) | reporter's urgency, small facts | Ch1 free roam |
| `chr_myra` | Myra "Gallop" Ashe | circuit schoolmistress on horseback | Big Lonesome / Getting By (sod-house homestead hamlet) | shouted spelling, wind in it | Ch1 free roam (on the road between Getting By and Adequate) |
| `chr_parthenia` | Parthenia Carrow | cook at the H.T. section house (the old Thorne farmhouse) | Big Lonesome / Thorne's Crossing | low, guilty, kind | Ch1 free roam |
| `chr_laban` | Laban Trounce | farmer, the Thornes' old neighbour | Big Lonesome / Thorne's Crossing | taciturn, loyal, few words | Ch1 free roam |
| `chr_yancey` | Yancey Dibble | H.T. track walker, Thorne's Crossing to Halfway Tank | Big Lonesome / Thorne's Crossing | chatty, counts ties aloud | Ch1 free roam |
| `chr_marcellus` | Marcellus Gaunt | H.T. chief surveyor | Big Lonesome / Gaunt's Survey Camp (Consolidation phase two) | loyal, sentimental, precise | Ch1 free roam (camp north of Thorne's Crossing; moves each chapter) |
| `chr_quincy` | Quincy Bramley-Hythe | agent for eastern land speculators | Big Lonesome / Gaunt's Survey Camp (Consolidation phase two) | drawling, bored, old money | Ch1 free roam (visits the survey camp) |
| `chr_zuleika` | Zuleika Vesk | survey chainwoman | Big Lonesome / Gaunt's Survey Camp (Consolidation phase two) | literal, measures conversations | Ch1 free roam |
| `chr_docia` | Docia Fenn | telegraph clerk at Halfway Tank | Big Lonesome / Halfway Tank and Railhead Camp Six | lonely, chatty, lights up at visitors | `ch1_the_mail_must_go` |
| `chr_harmon` | Harmon Coker | engineer of the 9:40 mail-and-express | Big Lonesome / Halfway Tank and Railhead Camp Six | grizzled, pride wounded | `ch1_the_mail_must_go` (the engineer who pulls out early) |
| `chr_burrell` | Burrell Rigsby | fireman on the 9:40 | Big Lonesome / Halfway Tank and Railhead Camp Six | shovelling rhythm, cheerful | `ch1_the_mail_must_go` |
| `chr_lafayette` | Lafayette Moon | H.T. Railway Post Office clerk | Big Lonesome / Halfway Tank and Railhead Camp Six | devoted, aggrieved, high-minded | `ch1_the_mail_must_go` (in the mail car) |
| `chr_joaquin` | Joaquín Ybarra | spiker, Brennan's track gang | Big Lonesome / Halfway Tank and Railhead Camp Six | wry, tired, funny about it | `ch1_wages_of_sin` (aftermath) |
| `chr_lars` | Lars Ostby | water carrier, Railhead Camp Six, age 60 | Big Lonesome / Halfway Tank and Railhead Camp Six | few words, all bitter, all funny | `ch1_wages_of_sin` (aftermath) |
| `chr_bridey` | Bridey Fallon | cook for Railhead Camp Six | Big Lonesome / Halfway Tank and Railhead Camp Six | loud, warm, lethal ladle | `ch1_wages_of_sin` (aftermath) |
| `chr_osmund` | Osmund Tremayne | keeper of the ford at Passable | Big Lonesome / Passable (ford and stage stop) and Coffin Bend | grave, meteorological | Ch1 free roam |
| `chr_velda` | Velda Hooper | proprietor, the Passable Stage House | Big Lonesome / Passable (ford and stage stop) and Coffin Bend | "honey" every sentence, terrifying underneath | Ch1 free roam |
| `chr_minty` | Amabel "Minty" Shoal | stagecoach driver, Adequate–Passable–Humble Pie line | Big Lonesome / Passable (ford and stage stop) and Coffin Bend | clipped, imperious, parasol | Ch1 free roam |
| `chr_cobb` | Cobb Ruddle | retired stagecoach guard, lives in a tipped-over coach at Coffin Bend | Big Lonesome / Passable (ford and stage stop) and Coffin Bend | campfire yarn, every telling different | `ch1_wages_of_sin` |
| `chr_adoniram` | Adoniram Squibb | H.T. paymaster for the Big Lonesome track gangs | Big Lonesome / Passable (ford and stage stop) and Coffin Bend | prissy, aggrieved, ledger-clutching | `ch1_wages_of_sin` |
| `chr_azubah` | Azubah Clay | owner, the Even Keel Ranch | Big Lonesome / The Even Keel Ranch | small woman, enormous voice | Ch1 free roam |
| `chr_garrett` | Garrett Venn | ranch foreman | Big Lonesome / The Even Keel Ranch | speaks entirely in cattle metaphors, even about love | Ch1 free roam |
| `chr_florencio` | Florencio "Teo" Salas | horse breaker | Big Lonesome / The Even Keel Ranch | fearless with horses, terrified of poultry | Ch1 free roam |
| `chr_gwenllian` | Gwenllian Pask | travelling farrier | Big Lonesome / The Even Keel Ranch | talks to horses as equals and to people as slightly lesser horses | Ch1 free roam |
| `chr_booker` | Booker Liddell | chuck-wagon cook, the Even Keel | Big Lonesome / The Even Keel Ranch | jovial, philosophical, beans | Ch1 free roam |
| `chr_talan` | Talan Kemble | cowhand and night-rider poet | Big Lonesome / The Even Keel Ranch | soft-spoken, rhyming badly on purpose | Ch1 free roam (night) |
| `chr_silver` | Kenelm "Silver" Dorran | cowhand; formerly third footman at Harrowgate Hall | Big Lonesome / The Even Keel Ranch | a footman's diction filed down to a drawl that keeps slipping | Ch1 free roam |
| `chr_flossie` | Flossie Bundy | proprietor, the Mustn't Grumble Trading Post | Big Lonesome / Mustn't Grumble (crossroads trading post) | salesman's patter, bundles everything | Ch1 free roam |
| `chr_uzziel` | Uzziel Grell | checkers champion of Mustn't Grumble | Big Lonesome / Mustn't Grumble (crossroads trading post) | ancient, competitive, savouring | Ch1 free roam |
| `chr_coral` | Coral Ainsley | bounty hunter | Big Lonesome / Mustn't Grumble (crossroads trading post) | polite, procedural, ice-cold | Ch1 free roam (after the first poster) |
| `chr_asahel` | Asahel Whitlock | pilgrim with no map | Big Lonesome / Mustn't Grumble (crossroads trading post) | hopeful, lost, polite | Ch1 free roam (anywhere on the Mustn't Grumble road) |
| `chr_fausto` | Fausto Robles | travelling tamale-cart man | Big Lonesome / Mustn't Grumble (crossroads trading post) | grand, meteorological, generous | Ch1 free roam |
| `chr_lorinda` | Lorinda Puckett | Orville Puckett's mother | Big Lonesome / The Soddy and Tallgrass Country | worried, proud, sharp | `ch1_horse_sense` (after the chase) |
| `chr_delano` | Delano Puckett | Tallgrass Boy (Orville's cousin) | Big Lonesome / The Soddy and Tallgrass Country | slow, loyal, literal | `ch1_horse_sense` |
| `chr_lonzo` | Lorenzo "Lonzo" Puckett | Tallgrass Boy (another cousin), "the brains" | Big Lonesome / The Soddy and Tallgrass Country | fast-talking, lawyerly, wrong | `ch1_horse_sense` |
| `chr_amzi` | Amzi Mold | keeper (self-appointed) of the Only Tree | Big Lonesome / The Open Prairie | territorial, reverent, paranoid | Ch1 free roam |
| `chr_archibald` | Archibald Dunn | retired cavalry bugler | Big Lonesome / The Open Prairie | brassy, nostalgic, sleeps late | Ch1 free roam (a crumbling army waystation on the Getting By road) |
| `chr_lucien` | Lucien Tope | salesman for Dr. Lucan Quell's Remarkable Restorative | Big Lonesome / The Open Prairie | patter, sincerity, a little desperation | Ch1 free roam |
| `chr_leonidas` | Leonidas Pettifer | town clerk of Humble Pie, who drafts Mayor Lowe's apologies | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | contrite, ceremonial, sincere | `ch2_humble_pie` |
| `chr_ianthe` | Ianthe Crisp | bake-off runner-up, eleven years running (always to Mrs. Imogen Vetch) | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | silky, competitive, devastating | `ch2_humble_pie` |
| `chr_hortense` | Hortense Pellow | bake-off contestant, a new secret spice every year | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | bright, doomed, cardamom | `ch2_humble_pie` |
| `chr_theron` | Theron Mudge | proprietor, Humble Pie Bakery | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | modest to the point of mumbling | Ch2 free roam |
| `chr_dempsey` | Dempsey Bowyer | tinsmith | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | craftsman, puzzled by his customers | `ch2_humble_pie` |
| `chr_gamaliel` | Gamaliel Grange | Harvest Fair announcer | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | megaphone, superlatives, no off switch | `ch2_humble_pie` |
| `chr_astrid` | Astrid Sollie | shooting-gallery operator | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | flat, Scandinavian, impressed by nothing | `ch2_humble_pie` |
| `chr_hamlin` | Hamlin Valance | fair strongman | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | booming, tearful, emotionally fluent | `ch2_humble_pie` |
| `chr_zinnia` | Zinnia Marsh | fortune teller, Harvest Fair | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | hushed, specific, embarrassed by accuracy | `ch2_humble_pie` |
| `chr_tillie` | Tillie Dandridge | candied-apple seller | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | sugar-sweet, ferociously competitive | `ch2_humble_pie` |
| `chr_avis` | Avis Hollyoak | arm-wrestling champion of the Harvest Fair | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | genteel; sips tea while winning | `ch2_humble_pie` |
| `chr_aengus` | Aengus Coyne | tethered-balloon ride operator | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | wind-burned, salesman, slightly shifty | `ch2_humble_pie` |
| `chr_nanette` | Nanette Grubb | proprietor, Grubb's Dry Goods & Notions | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | haggler, heart of gold | Ch2 free roam |
| `chr_eldred` | Eldred Toft | postmaster of Humble Pie | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | stately, discreet, fond | Ch2 free roam |
| `chr_fulbert` | Fulbert Dalloway-Pike | junior clerk under district agent Kester Pollard, H.T. office, Humble Pie | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | nervous, scrupulous, damp | `ch2_a_civic_donation` (cutscene, background) |
| `chr_junius` | Junius Ambler | rector of All Souls-in-the-Orchard, Humble Pie | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | mild, Latin-loving, wistful | Ch2 free roam |
| `chr_marjorie` | Marjorie Pell | cook at the Second Helping Inn (for landlady Maudie Harker) | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | generous, scolding, maternal | Ch2 free roam |
| `chr_corentin` | Corentin Duvernay | dancing master, Humble Pie Academy of Deportment | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | French, wounded, theatrical, counting | Ch2 free roam |
| `chr_konstantin` | Konstantin Albrecht | retired composer | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | grumpy, Germanic, wronged | Ch2 free roam |
| `chr_violet` | Violet Ashdown | farm girl, age 8 | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | solemn, romantic, determined | Ch2 free roam |
| `chr_murray` | Murray Corrie | editor, the *Humble Pie Correction* | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | scrupulous, apologetic, ink-stained | Ch2 free roam |
| `chr_rosetta` | Rosetta Chalke | country doctor | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | brisk, unshockable, fond | Ch2 free roam |
| `chr_micajah` | Micajah Fairhurst | town constable, Humble Pie | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | apologetic arrests | Ch2 free roam |
| `chr_cressida` | Cressida Wolsey-Pargeter | society hostess and matchmaker | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | relentless, delighted, tiara-level | Ch2 free roam (and the Ball) |
| `chr_judah` | Judah Thorley | gun engraver and gunsmith, Thorley & Daughter | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | quiet, magnifying-glass, perfectionist | after `ch2_harvest_ball` |
| `chr_calista` | Calista Dimmock | reigning Harvest Queen | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | gracious, practised, wistful | `ch2_humble_pie` |
| `chr_melisande` | Lady Melisande Thistlewood-Gant | dowager, neighbour, dancer | Buttermilk Valley / Humble Pie: The Town Green and Harvest Fair | booming, grabby, ninety, unstoppable | `ch2_harvest_ball` |
| `chr_hyacinth` | Hyacinth "Mrs. B." Brough | pastry cook, Harrowgate Hall (under Mrs. Bridie Coyle) | Buttermilk Valley / Harrowgate Hall: Below Stairs | floury, motherly, ferocious | `ch2_humble_pie` |
| `chr_medard` | Medard Stainforth | under-butler | Buttermilk Valley / Harrowgate Hall: Below Stairs | anxious, eager, whispering protocol | `ch2_below_stairs` |
| `chr_huldah` | Huldah Marlow | scullery maid | Buttermilk Valley / Harrowgate Hall: Below Stairs | quick, cheeky, chapped hands | `ch2_humble_pie` (comes to collect the new kitchen hires) |
| `chr_elihu` | Elihu Fernleigh | keeper of the Hall glasshouses and orangery (answers to old Septimus Rowe) | Buttermilk Valley / Harrowgate Hall: Below Stairs | horticultural, Latin plant names, gruff | `ch2_casing_the_hall` |
| `chr_jem` | Jem Harker | keeper of the south gate lodge, Harrowgate Hall, 61 | Buttermilk Valley / Harrowgate Hall: Below Stairs | slow, squinting, nearly | `ch2_casing_the_hall` |
| `chr_joel` | Joel Bramwell | head groom, Harrowgate stables | Buttermilk Valley / Harrowgate Hall: Below Stairs | horse-quiet, devoted, Biscuit's first friend | `ch2_casing_the_hall` |
| `chr_robin` | Robin Teasdale | stable lad | Buttermilk Valley / Harrowgate Hall: Below Stairs | fast, horse-proud, gossip | Ch2 free roam |
| `chr_gaius` | Gaius Strutt | gamekeeper | Buttermilk Valley / Harrowgate Hall: Below Stairs | terse, outdoorsy, a little proud | Ch2 free roam |
| `chr_malachi` | Malachi Spurr | coachman | Buttermilk Valley / Harrowgate Hall: Below Stairs | pompous, horsy, wounded | `ch2_harvest_ball` |
| `chr_ruhamah` | Ruhamah Annable | head laundress | Buttermilk Valley / Harrowgate Hall: Below Stairs | steam, starch, verdicts | Ch2 free roam |
| `chr_lily` | Lily Gosford | housemaid | Buttermilk Valley / Harrowgate Hall: Below Stairs | dreamy, sighs, feather duster | `ch2_below_stairs` |
| `chr_zeb` | Zeb Nunn | boot boy, age 14 | Buttermilk Valley / Harrowgate Hall: Below Stairs | earnest, polish-stained | `ch2_below_stairs` |
| `chr_isaure` | Isaure Fauré | lady's maid to Mrs. Honoria Harrowgate | Buttermilk Valley / Harrowgate Hall: Below Stairs | French, discreet, dry as a biscuit | `ch2_below_stairs` |
| `chr_gethin` | Gethin Ashcombe | first footman | Buttermilk Valley / Harrowgate Hall: Below Stairs | immaculate, cold, competitive | `ch2_harvest_ball` |
| `chr_artemas` | Artemas Pinch | librarian of Harrowgate Hall | Buttermilk Valley / Harrowgate Hall: Below Stairs | whispered, precise, Latin-mad | `ch2_harvest_ball` |
| `chr_simeon` | Simeon Clegg | clock-winder | Buttermilk Valley / Harrowgate Hall: Below Stairs | ticking, punctual, obsessive | `ch2_below_stairs` |
| `chr_roderick` | Roderick Vail | estate steward (land agent) | Buttermilk Valley / Harrowgate Hall: Below Stairs | smooth, clipboard, the Acting Chairman's man | Ch2 free roam |
| `chr_hannah` | Hannah Tregear | dairymaid | Buttermilk Valley / Harrowgate Hall: Below Stairs | country-bright, cheerful, cream | Ch2 free roam |
| `chr_festus` | Festus Oakham | boatman on the Ornamental Water | Buttermilk Valley / Harrowgate Hall: Below Stairs | salty, inland, wistful | Ch2 free roam |
| `chr_nahum` | Nahum Pargiter | night watchman, with three mastiffs | Buttermilk Valley / Harrowgate Hall: Below Stairs | sleepy, slow, gentle | `ch2_below_stairs` |
| `chr_zebedee` | Zebedee Flint | pyrotechnist hired for the Harvest Ball | Buttermilk Valley / Harrowgate Hall: Below Stairs | gleeful, technical, singed | `ch2_harvest_ball` |
| `chr_eugenia` | Eugenia Brack | society columnist, the *Terminus Clarion* | Buttermilk Valley / Harrowgate Hall: Below Stairs | quick, purring, pencil-sharp | `ch2_harvest_ball` |
| `chr_hedvig` | Hedvig Strand | retired governess, now village schoolmistress | Buttermilk Valley / Much Obliged (the estate village) | crisp, impatient, secretly delighted | Ch2 free roam |
| `chr_jared` | Jared Haddow | tenant farmer | Buttermilk Valley / Much Obliged (the estate village) | stubborn, low, proud | Ch2 free roam |
| `chr_martha` | Martha Haddow | tenant farmer's wife, village midwife | Buttermilk Valley / Much Obliged (the estate village) | practical, warm, final | Ch2 free roam |
| `chr_bernard` | Bernard Quaife | landlord, the Much Obliged (formerly the Harrowgate Arms) | Buttermilk Valley / Much Obliged (the estate village) | jovial, careful, a publican's memory | Ch2 free roam |
| `chr_dinah` | Dinah Prynne | village shopkeeper and sub-postmistress | Buttermilk Valley / Much Obliged (the estate village) | gossipy, kind, faintly sinister | Ch2 free roam |
| `chr_halvor` | Halvor Esk | village blacksmith | Buttermilk Valley / Much Obliged (the estate village) | huge, gentle, metal-wise | Ch2 free roam |
| `chr_sukey` | Susannah "Sukey" Lamb | village child, age 9 | Buttermilk Valley / Much Obliged (the estate village) | bossy, imaginative, organising | Ch2 free roam |
| `chr_hedrek` | Hedrek Penhale | captain of the Much Obliged Base Ball Nine | Buttermilk Valley / Much Obliged (the estate village) | sporting, tactical, hopeless | Ch2 free roam |
| `chr_elmore` | Elmore Grimsby | sexton of the village church | Buttermilk Valley / Much Obliged (the estate village) | slow, wry, earthy | Ch2 free roam |
| `chr_pleasance` | Pleasance Bole | widow, cottager | Buttermilk Valley / Much Obliged (the estate village) | grateful, chatty, sharp memory | Ch2 free roam |
| `chr_snare` | Jeptha "Snare" Gully | poacher | Buttermilk Valley / Much Obliged (the estate village) | sly, cheerful, unrepentant | Ch2 free roam |
| `chr_ottavia` | Ottavia Rinaldi | retired wire-walker, lives in a Hall cottage rent-free | Buttermilk Valley / Much Obliged (the estate village) | Italian, theatrical, conspiratorial | Ch2 free roam |
| `chr_declan` | Declan Gale | stud groom to Sir Reginald of Sweetbriar | Buttermilk Valley / Sweetbriar Stud | courtly, proud, protective | `ch2_the_stud_book` |
| `chr_evadne` | Evadne Lisk | inspector for the Territory Stud Registry, auditing Sweetbriar's copy of the Stud Book | Buttermilk Valley / Sweetbriar Stud | archival, scandalised by gaps | `ch2_the_stud_book` |
| `chr_petra` | Petra Laidlaw | peacock keeper | Buttermilk Valley / Sweetbriar Stud | shrieking alarm, then calm | `ch2_the_stud_book` |
| `chr_sabin` | Sabin Merriman | horse dealer | Buttermilk Valley / Sweetbriar Stud | silver tongue, horse-trading charm | Ch2 free roam (at Sweetbriar's sale yard) |
| `chr_holly` | Hollyhock "Holly" Tamsett | stable girl, Sweetbriar (works under Osric Penn, which she resents), age 12 | Buttermilk Valley / Sweetbriar Stud | horse gossip, trades for candy | `ch2_the_stud_book` |
| `chr_persis` | Persis Twiss | cider-maker, owner of the press next to Applejack | Buttermilk Valley / Applejack Orchard and Twiss's Press | tart, salty, generous | `ch2_greener_pastures` (as the gang arrives) |
| `chr_abijah` | Abijah Gorse | caretaker of the abandoned Applejack Orchard | Buttermilk Valley / Applejack Orchard and Twiss's Press | absent-minded, kindly, deaf | `ch2_greener_pastures` |
| `chr_rosa` | Rosa Delgado | boss of a travelling picking crew | Buttermilk Valley / Applejack Orchard and Twiss's Press | commanding, quick, funny | Ch2 free roam |
| `chr_tristram` | Tristram Budge | kennel master to Lady Pennywhistle's eleven pugs | Buttermilk Valley / The Pennywhistle Place | harassed, devoted, Arthurian | `ch2_greener_pastures` (as the convoy passes) |
| `chr_chauncey` | Chauncey Snell | butler, the Pennywhistle Place | Buttermilk Valley / The Pennywhistle Place | rival-butler froideur | Ch2 free roam |
| `chr_bedelia` | Bedelia Ord | drainage engineer | Buttermilk Valley / The Pennywhistle Place | delighted, technical, starved of praise | Ch2 free roam |
| `chr_selden` | Selden Ravel | pawnbroker, Humble Pie (Wendover Kestle's respectable rival) | Buttermilk Valley / Churnwood (river town on the Dawdle) | velvet, appraising, unflappable | `ch2_a_civic_donation` |
| `chr_orpah` | Orpah "Ma" Lightfoot | river barge-woman | Buttermilk Valley / Churnwood (river town on the Dawdle) | knitting, rowing, unhurried | Ch2 free roam |
| `chr_ira` | Ira Pound | miller | Buttermilk Valley / Churnwood (river town on the Dawdle) | grinding, slow, floury | Ch2 free roam |
| `chr_lew` | Lew Brannock | barkeep, the Small Mercy | Buttermilk Valley / Churnwood (river town on the Dawdle) | wry, philosophical, sticky counter | `ch2_a_civic_donation` |
| `chr_eli` | Eli Ostrander | river boy, age 10 | Buttermilk Valley / Churnwood (river town on the Dawdle) | wide-eyed, shaky, then brave | `ch2_a_civic_donation` |
| `chr_druce` | Druce Kell | dock loafer, Ironside informer | Buttermilk Valley / Churnwood (river town on the Dawdle) | wheedling, nervous, money-twitchy | `ch2_a_civic_donation` |
| `chr_tamar` | Tamar Moorcock | Churnwood nurse | Buttermilk Valley / Churnwood (river town on the Dawdle) | steady, unbudging, rolled sleeves | `ch2_a_civic_donation` |
| `chr_elisha` | Elisha Pardoe | carpenter who keeps the Notwithstanding Bridge in repair (Linus Gant takes the tolls) | Buttermilk Valley / The Notwithstanding Bridge | ruminative, long pauses, deliberate | `ch2_greener_pastures` |
| `chr_warren` | Warren Haymes | farmer with a wagon of turnips | Buttermilk Valley / The Notwithstanding Bridge | stoic, put-upon, fond of turnips | `ch2_greener_pastures` |
| `chr_cephas` | Cephas Ashdale | timekeeper of the Lumber Days fair (under MC Thurlow Bigsby) | The Whisperpines / Splinter: Lumber Days and the Town | booming, ceremonial, sawdust in the moustache | `ch3_splinter` |
| `chr_birl` | Steinar "Birl" Rask | log-rolling runner-up (eleven years behind Ingeborg "Undertow" Lund) | The Whisperpines / Splinter: Lumber Days and the Town | huge, cheerful, competitive, Nordic | `ch3_splinter`  |
| `chr_calliope` | Calliope Breck | faller, axe-throw runner-up (to Calvin "Notch" Overby, three years running) | The Whisperpines / Splinter: Lumber Days and the Town | laconic, precise, bored of men | `ch3_splinter` |
| `chr_molly` | Molly Ferrall | loggers' organiser | The Whisperpines / Splinter: Lumber Days and the Town | rapid, rousing, numbers-heavy | `ch3_company_town` |
| `chr_aksel` | Aksel Hedberg | logger, Hester Gowan's neighbour | The Whisperpines / Splinter: Lumber Days and the Town | soft-spoken, devout, grateful | `ch3_company_town` (aftermath) |
| `chr_cadoc` | Cadoc Scrope | scrip accountant, H.T. Lumber Division (keeps the district's scrip books) | The Whisperpines / Splinter: Lumber Days and the Town | oily, ledger-proud, nervous | `ch3_company_town` |
| `chr_thirza` | Thirza Vosper | company-store clerk | The Whisperpines / Splinter: Lumber Days and the Town | wry, quick, ink-thumbed | `ch3_company_town` |
| `chr_oakley` | Oakley Hooper | greenhorn logger | The Whisperpines / Splinter: Lumber Days and the Town | boyish bravado, homesick, hungry | Ch3 free roam |
| `chr_zadok` | Zadok Fawley | porter, Splinter depot (under stationmaster Ptolemy Lanyard) | The Whisperpines / Splinter: Lumber Days and the Town | old, courtly, sleepy, utterly loyal | Ch3 free roam |
| `chr_valeria` | Valeria Starke | day dispatcher, Splinter depot (Verity Vosburgh has the night key) | The Whisperpines / Splinter: Lumber Days and the Town | clipped, clicky, sharp | `ch3_the_timetable` |
| `chr_arvid` | Arvid Tollefsen | second sawyer at the Great Splinter Mill (under head sawyer Sigurd Brandvold) | The Whisperpines / Splinter: Lumber Days and the Town | shouted, deaf, delighted by blades | Ch3 free roam |
| `chr_dogger` | Peter "Dogger" Rawle | log-carriage dogger | The Whisperpines / Splinter: Lumber Days and the Town | fast, reckless, laughing | Ch3 free roam |
| `chr_uel` | Uel Cardew | general manager, Splinter Timber Company (an H.T. subsidiary) | The Whisperpines / Splinter: Lumber Days and the Town | clubby, booming, terrified of the Acting Chairman | Ch3 free roam |
| `chr_matilda` | Matilda Ruckle | keeper of Ruckle's Boarding House | The Whisperpines / Splinter: Lumber Days and the Town | firm, kind, rule-bound | `ch3_the_bear_facts` |
| `chr_felix` | Felix Amory | company doctor, H.T. Lumber Division, Splinter | The Whisperpines / Splinter: Lumber Days and the Town | young, overworked, honest | `ch3_splinter` |
| `chr_niamh` | Niamh Kilbride | proprietor, the Short Plank saloon | The Whisperpines / Splinter: Lumber Days and the Town | sharp, funny, fast | Ch3 free roam |
| `chr_alvin` | Alvin Gaskell | retired timber cruiser | The Whisperpines / Splinter: Lumber Days and the Town | measures everything in board feet | Ch3 free roam |
| `chr_thankful` | Thankful Rouse | pastor of the Splinter Loggers' Chapel | The Whisperpines / Splinter: Lumber Days and the Town | big, warm, practical; preaches in a cookhouse voice | Ch3 free roam |
| `chr_wilda` | Wilda Krantz | stock-maker and gunsmith | The Whisperpines / Splinter: Lumber Days and the Town | woodworker's reverence, blunt | Ch3 free roam |
| `chr_azariah` | Azariah Stack | company bull (under foreman Rafe Kreel) | The Whisperpines / Splinter: Lumber Days and the Town | gruff, tired, conflicted | `ch3_company_town` |
| `chr_sawdust` | Rollin "Sawdust" Kinney | sawmill sweeper, age 11 | The Whisperpines / Splinter: Lumber Days and the Town | breathless, flume-mad | Ch3 free roam |
| `chr_helga` | Helga Brandvold | cook, the Splinter company cookhouse | The Whisperpines / Splinter: Lumber Days and the Town | silent at mealtimes, enormous otherwise | `ch3_splinter` |
| `chr_darius` | Darius Plaskett | illustrator for Miss Opaline Fairbanks's serial | The Whisperpines / Splinter: Lumber Days and the Town | artistic despair | `ch3_the_bear_facts` |
| `chr_corisande` | Corisande Pew | director of the Splinter Thespian Society | The Whisperpines / Splinter: Lumber Days and the Town | grand, projecting, hurt | `ch3_the_bear_facts` |
| `chr_seraphin` | Seraphin Vachon | fur buyer | The Whisperpines / Splinter: Lumber Days and the Town | French, elegant, mercantile | `ch3_the_bear_facts` |
| `chr_wyatt` | Wyatt Holt | yard watchman, logging railway | The Whisperpines / Sawdust Hollow and the Logging-Railway Yard | drowsy, defensive | `ch3_footplate` |
| `chr_asaph` | Asaph Banning | engineer of stump-jumper No. 3 | The Whisperpines / Sawdust Hollow and the Logging-Railway Yard | proud, fussy, motherly about his engine | `ch3_footplate` (aftermath) |
| `chr_zerelda` | Zerelda "Zee" Cross | trapper | The Whisperpines / Sawdust Hollow and the Logging-Railway Yard | wiry, cheerful, gossipy about animals | Ch3 free roam |
| `chr_sockeye` | Bartlett "Sockeye" Moran | old logger who worked the Hollow before it was abandoned | The Whisperpines / Sawdust Hollow and the Logging-Railway Yard | campfire ghost-story voice | `ch3_splinter` (comes to the Hollow to see who's moved in) |
| `chr_una` | Una Merrow | telegraph lineman | The Whisperpines / Sawdust Hollow and the Logging-Railway Yard | practical, aggrieved, squirrel-obsessed | Ch3 free roam (on the line near Sawdust Hollow) |
| `chr_roxana` | Roxana Teel | postmistress of Splinter | The Whisperpines / Splinter: Post, Pond and Hotel | tidy, superstitious, keeps everything | Ch3 free roam |
| `chr_pondie` | Tove "Pondie" Larkspur | pond monkey (log-pond worker) | The Whisperpines / Splinter: Post, Pond and Hotel | wet, cheerful, balance-proud | `ch3_splinter` |
| `chr_iolo` | Iolo Fairlow | manager, the Timberline Hotel (for H.T. visitors) | The Whisperpines / Splinter: Post, Pond and Hotel | snooty, gloved, frightened of the register | Ch3 free roam |
| `chr_seraphine` | Seraphine Adair | schoolteacher, Splinter | The Whisperpines / Splinter: Post, Pond and Hotel | kind, firm, overworked | Ch3 free roam |
| `chr_orvis` | Orvis Swank | walker of the lower flume (below Zillah Hoyle's flume head) | The Whisperpines / The High Flume and Widowmaker Trestle | old, nervous, hates speed | `ch3_flume_ride` |
| `chr_shingle` | Greer "Shingle" Ruhl | flume rider and log driver | The Whisperpines / The High Flume and Widowmaker Trestle | wild, joyful, wet | Ch3 free roam |
| `chr_cubert` | Cubert Bright | fire-bucket man on the Widowmaker Trestle (day shift; Halvard Sturgis walks it at night) | The Whisperpines / The High Flume and Widowmaker Trestle | quavering, brave anyway | Ch3 free roam |
| `chr_cyrenius` | Cyrenius Pembridge | dining-car head waiter, the Gilded Comet (under chief steward Thornton Garrick) | The Whisperpines / The High Flume and Widowmaker Trestle | silken, unflappable, terrifyingly courteous | `ch3_gilded_comet`  |
| `chr_louisa` | Louisa Penrith | pianist, the Gilded Comet's parlour car | The Whisperpines / The High Flume and Widowmaker Trestle | world-weary, show-must-go-on | `ch3_gilded_comet` |
| `chr_einar` | Einar Lindgren | hermit, under the Widowmaker Trestle | The Whisperpines / The High Flume and Widowmaker Trestle | gleeful scavenger | Ch3 free roam (gorge floor) |
| `chr_jairus` | Jairus Okeke | sleeping-car porter, the Gilded Comet | The Whisperpines / The High Flume and Widowmaker Trestle | dignified, dry, sees everything | `ch3_gilded_comet` |
| `chr_leif` | Leif Haugstad | chairman of the Fair Shake co-op | The Whisperpines / Fair Shake (the loggers' co-op) | slow, democratic, never finishes a vote | after `ch3_company_town` |
| `chr_karin` | Karin Moe | co-op sawyer | The Whisperpines / Fair Shake (the loggers' co-op) | loud, joyful, proud | after `ch3_company_town` |
| `chr_torben` | Torben Sandvik | co-op blacksmith | The Whisperpines / Fair Shake (the loggers' co-op) | quiet, careful, burns the candle at both ends | after `ch3_company_town` |
| `chr_sigrid` | Sigrid Waverly | co-op cook and mother of seven | The Whisperpines / Fair Shake (the loggers' co-op) | generous, laughing, no-nonsense | after `ch3_company_town` |
| `chr_pernille` | Pernille Ask | co-op scaler (log measurer) | The Whisperpines / Fair Shake (the loggers' co-op) | strict, fair, square | after `ch3_company_town` |
| `chr_reidun` | Reidun Holte | Fair Shake co-op schoolteacher and ledger-keeper's sister | The Whisperpines / Fair Shake (the loggers' co-op) | careful, earnest, hopeful | after `ch3_company_town` |
| `chr_hilde` | Hildegard "Hilde" Sorensen | camp boss | The Whisperpines / Far Enough (end-of-line logging camp) | commanding, flat, end-of-the-world calm | Ch3 free roam |
| `chr_lachlan` | Lachlan Bain | high climber (tree topper) | The Whisperpines / Far Enough (end-of-line logging camp) | shouts from 60 metres up, calm on the ground | Ch3 free roam |
| `chr_luther` | Luther Tapley | chore boy, age 15 | The Whisperpines / Far Enough (end-of-line logging camp) | shy, worshipful, hard worker | Ch3 free roam |
| `chr_rebekah` | Rebekah Tolliver | bullwhacker (ox teamster) | The Whisperpines / Far Enough (end-of-line logging camp) | sing-song to oxen, scorching to people | Ch3 free roam |
| `chr_ithamar` | Ithamar Polwhele | saw filer | The Whisperpines / Far Enough (end-of-line logging camp) | precise, tender, sings to steel | Ch3 free roam |
| `chr_cathal` | Cathal Shea | camp fiddler | The Whisperpines / Far Enough (end-of-line logging camp) | wicked grin, competitive | Ch3 free roam |
| `chr_isla` | Isla Haig | camp clerk and timekeeper | The Whisperpines / Far Enough (end-of-line logging camp) | dry, bookish, sideways | Ch3 free roam |
| `chr_manasseh` | Manasseh Nutley | shingle-maker, founder of Mind Your Head | The Whisperpines / Mind Your Head (under the Leaning Giant) | serene, stubborn, faith in trees | Ch3 free roam |
| `chr_patience` | Patience Nutley | Manasseh's daughter, shingle-maker | The Whisperpines / Mind Your Head (under the Leaning Giant) | nervous, scientific, has measured the lean | Ch3 free roam |
| `chr_imelda` | Imelda Fairgrieve | mushroom forager | The Whisperpines / Mind Your Head (under the Leaning Giant) | hushed, enthusiastic, slightly alarming | Ch3 free roam |
| `chr_ole` | Ole Brisk | shingle splitter | The Whisperpines / Mind Your Head (under the Leaning Giant) | rhythmic, one word per stroke | Ch3 free roam |
| `chr_lettice` | Lettice Thursby | postwoman on the skid roads, by mule | The Whisperpines / Mind Your Head (under the Leaning Giant) | gossipy, efficient, reads postcards | Ch3 free roam |
| `chr_barnet` | Barnet Oddie | barber and bath-keeper, pine-tar soap specialist | The Whisperpines / Splinter: More Townsfolk | gruff, proud of his soap | Ch3 free roam |
| `chr_fern` | Fern Ashby | garland-maker and florist | The Whisperpines / Splinter: More Townsfolk | sweet, mercantile, curious | Ch3 free roam |
| `chr_stellan` | Stellan Voss | tailor, maker of logger's "tin pants" | The Whisperpines / Splinter: More Townsfolk | precise, measuring, aghast | Ch3 free roam |
| `chr_biddy` | Biddy Kinney | logger's daughter, age 9, Sawdust Kinney's sister | The Whisperpines / Splinter: More Townsfolk | suspicious, sticky, sharp | Ch3 free roam |
| `chr_lemoyne` | Lemoyne Tuckett | mule-skinner who supplies Sawdust Hollow | The Whisperpines / Sawdust Hollow and the Logging-Railway Yard (continued) | cheerful, deaf to his mules' complaints | `ch3_splinter` |
| `chr_fabian` | Fabian Reed | conductor of the Gilded Comet | The Whisperpines / The Widowmaker Trestle (continued) | precise, punctual, unshakeable | `ch3_gilded_comet` |
| `chr_tadhg` | Tadhg Ruark | bunkhouse storyteller and retired faller | The Whisperpines / Far Enough (continued) | tall-tale grandeur | Ch3 free roam |
| `chr_elspeth` | Elspeth Tregunna | tree-sitter (she lives in the Leaning Giant's lower branches) | The Whisperpines / Mind Your Head (continued) | serene, high above, slightly smug | Ch3 free roam |
| `chr_hieronymus` | Hieronymus Peel | naturalist | The Whisperpines / Quiet Please (in the old growth) | whispers, all the time, furious when others don't | Ch3 free roam |
| `chr_kate` | Katherine "Bruin Kate" Dunstable | bear hunter and guide | The Whisperpines / Quiet Please (in the old growth) | gravel, unhurried, respects bears more than people | `ch3_the_bear_facts` |
| `chr_wat` | Wat Hebden | charcoal burner | The Whisperpines / Quiet Please (in the old growth) | coughing, cheerful, invisible under soot | Ch3 free roam |
| `chr_ragnhild` | Ragnhild Narum | Territory forest warden | The Whisperpines / Quiet Please (in the old growth) | stern, precise, lonely | Ch3 free roam |
| `chr_quillon` | Quillon Fitt | botanist's assistant and moss collector | The Whisperpines / Quiet Please (in the old growth) | gentle, delighted, damp | Ch3 free roam |
| `chr_ivar` | Ivar Holloway | caretaker of Whisper Lake Lodge | The Whisperpines / Whisper Lake Lodge (shut up since 1887) | slow, faithful, gruff, crying easily | Ch3 free roam |
| `chr_bronwen` | Bronwen Holloway | housekeeper of Whisper Lake Lodge (Ivar's wife) | The Whisperpines / Whisper Lake Lodge (shut up since 1887) | brisk, warm, scolding | Ch3 free roam |
| `chr_haakon` | Haakon Dahl | lodge hunting guide, retired | The Whisperpines / Whisper Lake Lodge (shut up since 1887) | spare, outdoor, one-word sentences | Ch3 free roam |
| `chr_maisie` | Maisie Corbel | lodge maid, age 17 | The Whisperpines / Whisper Lake Lodge (shut up since 1887) | romantic, ghost-story-prone, whispering | Ch3 free roam |
| `chr_haskell` | Haskell Drummond | fishing guide | The Whisperpines / Whisper Lake | patient, laconic, mournful about trout | Ch3 free roam |
| `chr_mathilde` | Mathilde Olin | captain of the lake steamer *Little Comfort* | The Whisperpines / Whisper Lake | salty, proprietorial, small-boat grandeur | Ch3 free roam |
| `chr_albertine` | Albertine Fairleigh-Moncrieff | Grand Terminus heiress "roughing it" at Whisper Lake | The Whisperpines / Whisper Lake | breathless, delighted, very rich | Ch3 free roam |
| `chr_oriana` | Oriana Brask | Miss Fairleigh-Moncrieff's lady's maid | The Whisperpines / Whisper Lake | long-suffering, efficient, quietly furious | Ch3 free roam |
| `chr_morwenna` | Morwenna Tregarthen | keeper of the Last Candle saloon | The Hollerhorn Mountains / Pickaxe: Main Street | Cornish lilt, sharp, kind | `ch4_pickaxe` |
| `chr_dafydd` | Dafydd Pryce | miner, best man at the winter wedding | The Hollerhorn Mountains / Pickaxe: Main Street | Welsh, sing-song, besotted, baffled | `ch4_mabels_wedding` |
| `chr_borghild` | Borghild Brunvoll | laundress, maid of honour (the bride Freya's elder sister) | The Hollerhorn Mountains / Pickaxe: Main Street | Norwegian, practical, unromantic about romance | `ch4_mabels_wedding` |
| `chr_lowenna` | Lowenna Couch | baker; made the wedding cake | The Hollerhorn Mountains / Pickaxe: Main Street | Cornish, perfectionist, sugar on her eyebrows | `ch4_mabels_wedding` |
| `chr_kenver` | Kenver Pascoe | surface captain, the Glory Hole Mine (above ground; Nils Brekke has the night shift below) | The Hollerhorn Mountains / Pickaxe: Main Street | Cornish, rumbling, shouting down shafts | `ch4_hard_currency` |
| `chr_steren` | Steren Vellacott | proprietor, the Pickaxe Assay Office | The Hollerhorn Mountains / Pickaxe: Main Street | dry, disappointing, precise | `ch4_pickaxe` |
| `chr_piran` | Piran Trelawny | powder monkey (blasting man) | The Hollerhorn Mountains / Pickaxe: Main Street | cheerful, half-deaf, technical | `ch4_hard_currency` |
| `chr_mirela` | Mirela Danescu | proprietor, the Pickaxe Outfitters (general store) | The Hollerhorn Mountains / Pickaxe: Main Street | brisk, Romanian, overstocked | Ch4 free roam |
| `chr_idris` | Idris Rees | choirmaster, Pickaxe chapel (Reverend Silvanus Lumley preaches) | The Hollerhorn Mountains / Pickaxe: Main Street | Welsh, hymn-singing, booming bass | `ch4_mabels_wedding` |
| `chr_ebrel` | Ebrel Hocking | telegraph and post, Pickaxe | The Hollerhorn Mountains / Pickaxe: Main Street | Cornish, quick, nosy, careful | Ch4 free roam |
| `chr_bryok` | Bryok Angove | editor, the *Pickaxe Prospect* | The Hollerhorn Mountains / Pickaxe: Main Street | breathless, optimistic, wildly wrong | Ch4 free roam |
| `chr_elowen` | Elowen Trist | keeper of the Pickaxe boarding house | The Hollerhorn Mountains / Pickaxe: Main Street | stern, tired, motherly, keeps a slate of debts | Ch4 free roam |
| `chr_cador` | Cador Jago | Pickaxe's oldest miner, age 74 | The Hollerhorn Mountains / Pickaxe: Main Street | cheerful, rattling, deaf | Ch4 free roam |
| `chr_tegan` | Tegan Eddy | child, age 10, lamp-carrier at the head-frame | The Hollerhorn Mountains / Pickaxe: Main Street | sharp, serious, brave | Ch4 free roam |
| `chr_lanyon` | Lanyon Bray | mule boss underground | The Hollerhorn Mountains / Pickaxe: Main Street | gentle, sad, mule-loyal | `ch4_hard_currency` |
| `chr_treeve` | Treeve Pendarves | cage tender (winding engineman) | The Hollerhorn Mountains / Pickaxe: Main Street | clipped, steady, counting bells | `ch4_hard_currency` |
| `chr_jennet` | Jennet Rowse | bal maiden (surface ore-sorter) | The Hollerhorn Mountains / Pickaxe: Main Street | loud, mocking, warm | Ch4 free roam |
| `chr_faustina` | Faustina Ochoa | cook, the Pickaxe Mexican cookhouse | The Hollerhorn Mountains / Pickaxe: Main Street | commanding, warm, scorching chili | Ch4 free roam |
| `chr_bersaba` | Bersaba Arkwright | Penhallow's clerk | The Hollerhorn Mountains / Pickaxe: Penhallow's Mine Office | precise, Latin-weary, long-suffering | `ch4_pickaxe` |
| `chr_ludovic` | Ludovic Sallow | resident director of the Hollerhorn Consolidated Mining Co. | The Hollerhorn Mountains / Pickaxe: Penhallow's Mine Office | a Grand Terminus banker's son, languid, cruel by accident | `ch4_pickaxe` |
| `chr_jenkin` | Jenkin Carne | timberman (shores up the galleries) | The Hollerhorn Mountains / The Glory Hole Mine (underground) | grave, listening, knocks on wood | `ch4_hard_currency` |
| `chr_canary` | Kerra "Canary" Polglaze | canary keeper | The Hollerhorn Mountains / The Glory Hole Mine (underground) | whispered, bird-tender, worried | `ch4_hard_currency` |
| `chr_nankivell` | Nankivell Pengelly | pump man at the underground lake | The Hollerhorn Mountains / The Glory Hole Mine (underground) | wet, philosophical, lonely | `ch4_hard_currency` |
| `chr_kitto` | Kitto Hambly | miner and Ironside's unwilling guide | The Hollerhorn Mountains / The Glory Hole Mine (underground) | frightened, decent, trapped | `ch4_glory_hole` |
| `chr_inocencio` | Inocencio Valdés | foreman of the Mexican crew, night shift | The Hollerhorn Mountains / The Glory Hole Mine (underground) | dry, steady, ironic | `ch4_hard_currency` |
| `chr_ysolde` | Ysolde Marrack | geologist studying the crystal caves | The Hollerhorn Mountains / The Glory Hole Mine (underground) | rapturous, distracted, licks rocks | `ch4_hard_currency` |
| `chr_bryher` | Bryher Trounson | ore-cart driver, main haulage | The Hollerhorn Mountains / The Glory Hole Mine (underground) | speed-mad, Cornish, competitive | `ch4_hard_currency` |
| `chr_caradoc` | Caradoc Vyvyan | underground manager, the Glory Hole (under Superintendent Aurelian Lyle-Ransome) | The Hollerhorn Mountains / The Glory Hole Mine (underground) | hard, practical, company-first, then broken | `ch4_hard_currency` |
| `chr_ruan` | Ruan Tregenza | miner, night shift | The Hollerhorn Mountains / The Glory Hole Mine (underground) | jokey, scared underneath | `ch4_glory_hole` |
| `chr_lowena` | Lowena Chegwidden | lamp-room keeper at the head-frame | The Hollerhorn Mountains / The Glory Hole Mine (underground) | maternal, firm, counts lamps | `ch4_hard_currency` |
| `chr_abiah` | Abiah Stannard | last watchman of the *other* abandoned stamp mill on Frostbite Ridge (Hollerhorn Reduction Co. No. 4, across the gully) | The Hollerhorn Mountains / Frostbite Ridge | creaky, territorial, competitive | Ch4 free roam (Frostbite Ridge) |
| `chr_solace` | Solace Mabry | ridge hermit and winter trapper | The Hollerhorn Mountains / Frostbite Ridge | silent mostly; speaks in weather | `ch4_snow_tracks` |
| `chr_casimiro` | Casimiro Sandoval | sled-dog freighter (parcels, coal oil, anything Agnes Haverstock can't carry on skis) | The Hollerhorn Mountains / Frostbite Ridge | jolly, booming, dog-proud | Ch4 free roam |
| `chr_mattias` | Mattias Kold | wolfer (bounty hunter for wolves) | The Hollerhorn Mountains / Frostbite Ridge | quiet, conflicted, thinks too much | `ch4_snow_tracks` |
| `chr_morvoren` | Morvoren Pollard | widow, snowbound homesteader on the ridge | The Hollerhorn Mountains / Frostbite Ridge | isolated, chatty, ferociously independent | Ch4 free roam |
| `chr_kerensa` | Kerensa Nance | mine doctor | The Hollerhorn Mountains / Pickaxe: Around Town | Cornish, unsentimental, fast hands | Ch4 free roam |
| `chr_silvio` | Silvio Brambilla | gunsmith, Brambilla Mountain Arms | The Hollerhorn Mountains / Pickaxe: Around Town | Italian, operatic, cold-weather fanatic | Ch4 free roam |
| `chr_wenna` | Wenna Rodda | proprietor, the Pickaxe dance hall (the Shaft & Shovel) | The Hollerhorn Mountains / Pickaxe: Around Town | brassy, fast, loves a good dancer | Ch4 free roam |
| `chr_tristan` | Tristan Carlyon | barber and dentist | The Hollerhorn Mountains / Pickaxe: Around Town | cheerful, humming, pliers | Ch4 free roam |
| `chr_lowdy` | Lowdy Hosken | undertaker | The Hollerhorn Mountains / Pickaxe: Around Town | practical, quiet, kind | Ch4 free roam |
| `chr_hedda` | Hedda Lindahl | ski-runner and avalanche lore keeper | The Hollerhorn Mountains / Pickaxe: Around Town | brisk, Norwegian, fearless | Ch4 free roam |
| `chr_reto` | Reto Ruegg | Alpine guide (from the old country), retired | The Hollerhorn Mountains / Pickaxe: Around Town | Swiss-German, formal, delighted | Ch4 free roam |
| `chr_avice` | Avice Polkinghorne | proprietor, the Hollerhorn House (Pickaxe's one good hotel) | The Hollerhorn Mountains / Pickaxe: Around Town | grand, proud, tight-laced | Ch4 free roam |
| `chr_merryn` | Merryn Pascoe | child, age 9, Kenver's daughter | The Hollerhorn Mountains / Pickaxe: Around Town | loud, fearless, bossy | Ch4 free roam |
| `chr_pendar` | Pendar Moyle | prospector | The Hollerhorn Mountains / Pickaxe: Around Town | gleeful, conspiratorial, forgetful | Ch4 free roam |
| `chr_senara` | Senara Opie | schoolteacher, Pickaxe | The Hollerhorn Mountains / Pickaxe: Around Town | bright, cold-fingered, indomitable | Ch4 free roam |
| `chr_hedley` | Hedley Spry | company paymaster's clerk, Hollerhorn Consolidated | The Hollerhorn Mountains / Pickaxe: Around Town | prim, ashamed, brass-jingling | `ch4_hard_currency` |
| `chr_gerens` | Gerens Keverne | justice of the peace | The Hollerhorn Mountains / Pickaxe: Around Town | fruity, judicial, candle-fining | Ch4 free roam |
| `chr_jowan` | Jowan Tregembo | first cornet, Pickaxe Miners' Brass (under bandmaster Gustav Ahlberg) | The Hollerhorn Mountains / Pickaxe: Around Town | puffed, proud, competitive about brass | `ch4_mabels_wedding` |
| `chr_ebba` | Ebba Sundqvist | winter sleigh-stage driver, Pickaxe to Small Comfort | The Hollerhorn Mountains / Pickaxe: Around Town | hearty, bells-and-fur, unbothered | Ch4 free roam |
| `chr_pellam` | Pellam Yeo | Ironside's unwilling landlord in Pickaxe | The Hollerhorn Mountains / Pickaxe: Around Town | jittery, resentful, honest | Ch4 free roam |
| `chr_jacca` | Jacca Bolitho | Pickaxe's town drunk turned teetotaller | The Hollerhorn Mountains / Pickaxe: Around Town | loud about lemonade | Ch4 free roam |
| `chr_morgan` | Morgan Whittle | keeper of the Brace Yourself Roadhouse | The Hollerhorn Mountains / Brace Yourself (the high pass) | grim cheer, prepared for anything | `ch4_avalanche_season` |
| `chr_hamlyn` | Hamlyn Tresize | avalanche watchman (with a horn) | The Hollerhorn Mountains / Brace Yourself (the high pass) | cautious, solemn, horn-proud | `ch4_avalanche_season` |
| `chr_cosmas` | Cosmas Rosewarne | lay brother ("Brother Cosmas"), keeper of the pass refuge, with two enormous rescue dogs | The Hollerhorn Mountains / Brace Yourself (the high pass) | monkish, merry, wine-cellared | `ch4_avalanche_season` |
| `chr_wolfram` | Wolfram Ecker | pack-train boss | The Hollerhorn Mountains / Brace Yourself (the high pass) | shouted, mule-wise, profane in German | Ch4 free roam |
| `chr_kenwyn` | Kenwyn Tonkin | snow-road gang foreman | The Hollerhorn Mountains / Brace Yourself (the high pass) | hearty, weary, shovel-philosopher | `ch4_avalanche_season` |
| `chr_branwen` | Branwen Lloyd | rescue-sled driver | The Hollerhorn Mountains / Brace Yourself (the high pass) | Welsh, brisk, gallows humour | `ch4_avalanche_season` |
| `chr_theophil` | Theophil Brand | observatory keeper (a small Territory weather station on the pass) | The Hollerhorn Mountains / Brace Yourself (the high pass) | pedantic, wind-mad, gentle | Ch4 free roam |
| `chr_annis` | Annis Hext | snowshoe maker | The Hollerhorn Mountains / Brace Yourself (the high pass) | cackling, ancient, lacing | Ch4 free roam |
| `chr_petroc` | Petroc "Big" Hendy | cook at the Brace Yourself Roadhouse, dance-hall regular | The Hollerhorn Mountains / Brace Yourself (the high pass) | huge, delighted, enthusiastic stomper | Ch4 free roam |
| `chr_tressa` | Tressa Nankervis | goat-herder | The Hollerhorn Mountains / Brace Yourself (the high pass) | shrewd, sing-song, trusts goats over people | Ch4 free roam |
| `chr_selina` | Selina Kellow | proprietor, the Small Comfort Springs | The Hollerhorn Mountains / Small Comfort (the hot springs) | serene, salesy, warm as the water | Ch4 free roam |
| `chr_iseult` | Lady Iseult Ingleby | invalid dowager taking the waters | The Hollerhorn Mountains / Small Comfort (the hot springs) | wheezing, imperious, sharp as a pin | Ch4 free roam |
| `chr_austol` | Austol Treffry | spa physician | The Hollerhorn Mountains / Small Comfort (the hot springs) | soothing, Latin-prescribing, harmless | Ch4 free roam |
| `chr_endelyn` | Endelyn Carthew | bath attendant at the springs | The Hollerhorn Mountains / Small Comfort (the hot springs) | teasing, steam-voiced | Ch4 free roam |
| `chr_petronella` | Petronella Varcoe | invalid heiress, taking the cure; Clementine's cousin | The Hollerhorn Mountains / Small Comfort (the hot springs) | languid, bored, sudden laughter | Ch4 free roam |
| `chr_nicodemus` | Nicodemus Sleep | professional invalid | The Hollerhorn Mountains / Small Comfort (the hot springs) | groaning, cheerful underneath | Ch4 free roam |
| `chr_tamsyn` | Tamsyn Quick | errand girl, age 13 | The Hollerhorn Mountains / Small Comfort (the hot springs) | fast, mercenary, trustworthy | Ch4 free roam |
| `chr_otis` | Otis Stanhope-Rudge | retired H.T. director, taking the waters | The Hollerhorn Mountains / Small Comfort (the hot springs) | ancient, courtly, forgetful, then suddenly sharp | Ch4 free roam |
| `chr_kristoffer` | Kristoffer Bang | masseur at the springs | The Hollerhorn Mountains / Small Comfort (the hot springs) | merciless, Swedish, cheerful | Ch4 free roam |
| `chr_sidney` | Sidney Fenby-Hartop | sickly rich boy, age 10, taking the cure with his governess | The Hollerhorn Mountains / Small Comfort (the hot springs) | pale, precise, aching for adventure | Ch4 free roam |
| `chr_mawgan` | Mawgan Laity | keeper of the Hard Going waystation | The Hollerhorn Mountains / Hard Going (the ore-road switchbacks) | wry, sun-and-snow-burned | `ch4_down_the_mountain` |
| `chr_alun` | Alun Prothero | ore-train brakeman on the Persistence (off duty, the one night it mattered) | The Hollerhorn Mountains / Hard Going (the ore-road switchbacks) | Welsh, hair-raising calm | `ch4_down_the_mountain` |
| `chr_sidony` | Sidony Keast | signal-woman on the switchbacks | The Hollerhorn Mountains / Hard Going (the ore-road switchbacks) | flag-sharp, terse | `ch4_down_the_mountain` |
| `chr_joachim` | Joachim Mertz | handcar repairman | The Hollerhorn Mountains / Hard Going (the ore-road switchbacks) | grumbling, technical, proud | `ch4_down_the_mountain` |
| `chr_cyrene` | Cyrene Paull | rockfall clearer | The Hollerhorn Mountains / Hard Going (the ore-road switchbacks) | blunt, dusty, unafraid | Ch4 free roam |
| `chr_diggory` | Diggory Spargo | muleteer on the switchbacks | The Hollerhorn Mountains / Hard Going (the ore-road switchbacks) | slow, mule-ish, wise | Ch4 free roam |
| `chr_madern` | Madern Penberthy | water-tower man at Hard Going, on the Glory Hole Ore Line | The Hollerhorn Mountains / Hard Going (the ore-road switchbacks) | shovel-rhythm, gallows cheer | `ch4_down_the_mountain` |
| `chr_farid` | Farid Nassar | travelling peddler of two climates | The Hollerhorn Mountains / Hard Going (the ore-road switchbacks) | expansive, salesman, delighted by contradiction | Ch4 free roam |
| `chr_gwithian` | Gwithian Rule | keeper of the ore-road toll gate | The Hollerhorn Mountains / The Old Ore Road (Whisperpines to Pickaxe) | officious, cold-handed, decent | `ch3_sawmill` (the gang's escape up the road) |
| `chr_ozanne` | Ozanne Tremain | abandoned-mine hermit on the ore road | The Hollerhorn Mountains / The Old Ore Road (Whisperpines to Pickaxe) | whispery, eerie, kindly | Ch4 free roam |

## Count of named characters

| Region | Locations | Named speaking characters |
|---|---|---|
| Big Lonesome | 19 | 81 |
| Buttermilk Valley | 8 | 81 |
| The Whisperpines | 15 | 80 |
| The Hollerhorn Mountains | 9 | 82 |
| **Total** | 51 | **324** |

Per location:

| Region | Location | Count |
|---|---|---|
| Big Lonesome | Adequate: Adequate Barber & Bath | 3 |
| Big Lonesome | Adequate: The Reasonable Saloon | 5 |
| Big Lonesome | Adequate: Post Office and Telegraph | 2 |
| Big Lonesome | Adequate: The Adequate Ledger | 2 |
| Big Lonesome | Adequate: Sheriff's Office | 3 |
| Big Lonesome | Adequate: Harrowgate Savings & Trust, Adequate Branch | 2 |
| Big Lonesome | Adequate: Church and Graveyard | 3 |
| Big Lonesome | Adequate: Schoolhouse | 3 |
| Big Lonesome | Adequate: Main Street and Around | 13 |
| Big Lonesome | Coyote Creek, Coyote Bridge and Dry Wash | 4 |
| Big Lonesome | Getting By (sod-house homestead hamlet) | 5 |
| Big Lonesome | Thorne's Crossing | 3 |
| Big Lonesome | Gaunt's Survey Camp (Consolidation phase two) | 3 |
| Big Lonesome | Halfway Tank and Railhead Camp Six | 7 |
| Big Lonesome | Passable (ford and stage stop) and Coffin Bend | 5 |
| Big Lonesome | The Even Keel Ranch | 7 |
| Big Lonesome | Mustn't Grumble (crossroads trading post) | 5 |
| Big Lonesome | The Soddy and Tallgrass Country | 3 |
| Big Lonesome | The Open Prairie | 3 |
| Buttermilk Valley | Humble Pie: The Town Green and Harvest Fair | 27 |
| Buttermilk Valley | Harrowgate Hall: Below Stairs | 22 |
| Buttermilk Valley | Much Obliged (the estate village) | 12 |
| Buttermilk Valley | Sweetbriar Stud | 5 |
| Buttermilk Valley | Applejack Orchard and Twiss's Press | 3 |
| Buttermilk Valley | The Pennywhistle Place | 3 |
| Buttermilk Valley | Churnwood (river town on the Dawdle) | 7 |
| Buttermilk Valley | The Notwithstanding Bridge | 2 |
| The Whisperpines | Splinter: Lumber Days and the Town | 25 |
| The Whisperpines | Sawdust Hollow and the Logging-Railway Yard | 5 |
| The Whisperpines | Splinter: Post, Pond and Hotel | 4 |
| The Whisperpines | The High Flume and Widowmaker Trestle | 7 |
| The Whisperpines | Fair Shake (the loggers' co-op) | 6 |
| The Whisperpines | Far Enough (end-of-line logging camp) | 7 |
| The Whisperpines | Mind Your Head (under the Leaning Giant) | 5 |
| The Whisperpines | Splinter: More Townsfolk | 4 |
| The Whisperpines | Sawdust Hollow and the Logging-Railway Yard (continued) | 1 |
| The Whisperpines | The Widowmaker Trestle (continued) | 1 |
| The Whisperpines | Far Enough (continued) | 1 |
| The Whisperpines | Mind Your Head (continued) | 1 |
| The Whisperpines | Quiet Please (in the old growth) | 5 |
| The Whisperpines | Whisper Lake Lodge (shut up since 1887) | 4 |
| The Whisperpines | Whisper Lake | 4 |
| The Hollerhorn Mountains | Pickaxe: Main Street | 18 |
| The Hollerhorn Mountains | Pickaxe: Penhallow's Mine Office | 2 |
| The Hollerhorn Mountains | The Glory Hole Mine (underground) | 10 |
| The Hollerhorn Mountains | Frostbite Ridge | 5 |
| The Hollerhorn Mountains | Pickaxe: Around Town | 17 |
| The Hollerhorn Mountains | Brace Yourself (the high pass) | 10 |
| The Hollerhorn Mountains | Small Comfort (the hot springs) | 10 |
| The Hollerhorn Mountains | Hard Going (the ore-road switchbacks) | 8 |
| The Hollerhorn Mountains | The Old Ore Road (Whisperpines to Pickaxe) | 2 |
